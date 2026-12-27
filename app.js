import {samples,fields,types} from './data.js'
import {connect,cloud,commit,login,logout} from './store.js'
import {art} from './art.js'

const $=s=>document.querySelector(s), main=$('main'), modal=$('dialog')
const powderType=3
types.push('Matcha Powder Ratings')
fields.push({brand:'Brand',origin:'Region or origin',cultivar:'Cultivar',use:'Best for',date:'Tasted on',price:'Price per tin',weight:'Tin size (g)',umami:'Umami',sweetness:'Sweetness',bitterness:'Bitterness',again:'Buy again?'})
const pages=['Home',...types,'Favorites','Settings']
const escape=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;').replaceAll('>','&gt;')
const button=(label,action,cls='')=>`<button type="button" class="${cls}" data-do="${action}">${label}</button>`
const options=arr=>arr.map((v,i)=>`<option value="${i}">${v}</option>`).join('')
const lookup=id=>rows.find(x=>x.id===id)
function today(){
 const now=new Date()
 return new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10)
}
const weightKeys=['grams','waterG','milkG','sweetG','iceG']
const previous={waterG:['water','ml'],milkG:['volume','ml'],sweetG:['amount',''],yieldG:['yield','']}
function original(r,key,factor=1){
 if(!previous[key])return ''
 const [field,unit]=previous[key]
 const value=r[field]
 if(value==null||value==='')return ''
 const amount=field==='yield'?value:Math.round(value*factor*100)/100
 return escape(String(amount)+' '+(field==='amount'?r.unit||'unit unspecified':unit))
}
const date=t=>new Date(t).toLocaleString()
let rows=[],page=0,ready=false,tick,editing=false,stale=false,current
function theme(value){
 document.documentElement.dataset.theme=value
 localStorage.setItem('kissa.theme',value)
}
theme(localStorage.getItem('kissa.theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'))
$('#mode').onclick=()=>theme(document.documentElement.dataset.theme==='dark'?'light':'dark')
$('#brand').onclick=()=>ready&&navigate(0)
function close(){
 clearInterval(tick)
 modal.close()
 modal.replaceChildren()
 current=null
 editing=false
}
function popup(html){
 close()
 modal.innerHTML=button('×','close','close')+html
 modal.showModal()
 modal.scrollTop=0
}
modal.oncancel=e=>{e.preventDefault();act('close')}
function navigate(n){
 close()
 page=n
 $('nav').innerHTML=pages.map((p,i)=>button(p,'nav:'+i,i===page?'active':'')).join('')
 $('footer').textContent=cloud?'Private notebook · Firebase':'Sample notebook · Saved only in this browser'
 if(n===6){
 main.innerHTML=`<h1>Settings</h1><section><h2>${cloud?'Private notebook':'Local sample notebook'}</h2>
 <p>${cloud?'Signed in. Changes sync through Firestore.':'This browser holds your data. Export before switching to Firebase.'}</p>
 ${cloud?button('Sign out','logout'):''} ${button('Switch light / dark','theme')}
 <h2>Backups</h2><p>JSON includes photos and previous versions. Keep this file private.</p>
 ${button('Export JSON','export')} <label class="file">Import JSON<input type="file" id="import" accept=".json"></label></section>`
 $('#import').onchange=async e=>{
 try{
 const data=JSON.parse(await e.target.files[0].text())
 if(!Array.isArray(data)||!data.length||!data.every(valid)||new Set(data.map(x=>x.id)).size!==data.length)throw Error('Invalid Shiba Matcha backup')
 if(confirm('Import '+data.length+' entries? Matching IDs will be overwritten. Other entries stay.'))await save(data.map(value=>({id:value.id,value})))
 }catch(err){alert(err.message)}
 e.target.value=''
 }
 return
 }
 const home=n===0
 main.innerHTML=`<div class="heading"><div><small>${home?'抹茶　 /　 PERSONAL COOKBOOK':'SHIBA MATCHA　 /　 0'+n}</small><h1>${home?'My matcha notebook':pages[n]}</h1></div>${button(n===4?'＋ Rate powder':'＋ New entry','new','primary')}</div>
 <div class="tools"><input type="search" placeholder="Search your notebook" aria-label="Search">
 <select aria-label="Filter" id="filter">${options(['All entries','Iced','Hot','Favorites','5 stars',...types])}</select>
 <select aria-label="Sort" id="sort">${options(['Recently edited','Name A–Z','Highest rated','Date · newest first','Date · oldest first'])}</select></div><div id="cards"></div>`
 if(n===4){
   $('#filter').innerHTML=options(['All powders','Buy again','4+ stars','Favorites','5 stars'])
   $('#sort').value='2'
   $('.tools input').placeholder='Search brands, powders or tasting notes'
 }
 $('.tools').oninput=cards
 cards()
 window.scrollTo(0,0)
}
function cards(){
 if(!$('#cards'))return
 const q=$('input[type=search]').value.toLowerCase(),f=+$('#filter').value
 const list=rows.filter(r=>(page===0||(page===5?r.favorite:r.type===page-1))&&
 [true,page===4?r.again==='Yes':r.style==='Iced',page===4?r.rating>=4:r.style==='Hot',r.favorite,r.rating==5,r.type===0,r.type===1,r.type===2,r.type===powderType][f]&&
 [r.name,r.steps,r.notes,lookup(r.link)?.name,...Object.keys(fields[r.type]).map(k=>r[k])].join(' ').toLowerCase().includes(q))
 list.sort([(a,b)=>b.updated-a.updated,(a,b)=>a.name.localeCompare(b.name),(a,b)=>(b.rating||0)-(a.rating||0),(a,b)=>String(b.date||'').localeCompare(a.date||''),(a,b)=>String(a.date||'9999').localeCompare(b.date||'9999')][$('#sort').value])
 $('#cards').innerHTML=list.map(r=>`<article><button class="card" data-do="open:${r.id}">${picture(r)}
 <span class="meta">${['Matcha','Syrup','Guide',escape(r.brand||'Powder')][r.type]}${r.style?' · '+escape(r.style):''} ${r.minutes?' · '+escape(r.minutes)+' min':''}</span>
 ${r.date?`<time style="display:block;font-size:13px;color:var(--soft)">${escape(r.date)}</time>`:''}<span class="title">${escape(r.name)}</span>${+r.rating?`<span class="rating">${'★'.repeat(+r.rating)}${'☆'.repeat(5-r.rating)}</span>`:''}</button>
 ${button(r.favorite?'♥':'♡','fav:'+r.id,'heart')}</article>`).join('')||'<p>No entries here yet. Try another search or add an entry.</p>'
 document.querySelectorAll('.heart').forEach(b=>b.setAttribute('aria-label','Toggle favorite'))
}
function picture(r){return `<img alt="" src="${escape(r.photo||art(r.type===powderType?{art:5}:r))}">`}
function valid(r){
 const scalar=v=>['string','number','boolean'].includes(typeof v)
 const entry=x=>x&&typeof x.name==='string'&&x.name.trim()&&typeof x.steps==='string'&&[0,1,2,3].includes(x.type)&&
 (!x.rating||[0,1,2,3,4,5].includes(+x.rating))&&(!x.photo||/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(x.photo))&&
 (!x.art||[1,2,3,4,5].includes(x.art))&&Object.values(x).every(scalar)
 if(!r||typeof r.id!=='string'||!/^[-a-zA-Z0-9]{1,80}$/.test(r.id))return false
 const {history,...rest}=r
 return entry(rest)&&Array.isArray(history)&&history.every(entry)&&new Blob([JSON.stringify(r)]).size<850000
}
async function save(changes){
 if(changes.some(c=>c.value&&!valid(c.value)))throw Error('Check the fields or use a smaller photo.')
 await commit(changes)
}
function version(r,old){
 const history=old?[Object.fromEntries(Object.entries(old).filter(([k])=>k!=='history')),...old.history].slice(0,5):[]
 const value={...r,updated:Date.now(),history}
 while(history.length&&new Blob([JSON.stringify(value)]).size>=850000)history.pop()
 return {id:r.id,value}
}
async function photo(file){
 const image=await createImageBitmap(file)
 const c=document.createElement('canvas')
 for(let width=960;width>=240;width-=120){
 const k=Math.min(1,width/Math.max(image.width,image.height))
 c.width=Math.max(1,image.width*k);c.height=Math.max(1,image.height*k)
 c.getContext('2d').drawImage(image,0,0,c.width,c.height)
 const data=c.toDataURL('image/jpeg',.78)
 if(data.length<115000){image.close();return data}
 }
 throw Error('Choose a smaller image.')
}
function edit(r,old){
 const schema={name:'Name',...fields[r.type],steps:'Instructions · one step per line',notes:'Personal notes',rating:'Rating'}
 if(r.type===powderType){
   delete schema.steps
   schema.name='Powder name'
   schema.notes='Tasting notes'
   schema.rating='Overall rating'
 }
 const controls=Object.entries(schema).map(([k,label])=>{
 const v=escape(r[k]), numeric=[...weightKeys,'yieldG','temp','minutes','servings'].includes(k)
 let input=`<input name="${k}" value="${v}" ${numeric?'type="number" min="0" step="any"':k==='date'?'type="date"':''}>`
 if(['ingredients','storage','steps','notes','method'].includes(k))input=`<textarea rows="3" name="${k}">${v}</textarea>`
 if(r.type===powderType){
   const choices={umami:['Low','Medium','High'],sweetness:['Low','Medium','High'],bitterness:['Low','Medium','High'],again:['Yes','Maybe','No']}
   if(choices[k])input='<select name="'+k+'"><option value="">—</option>'+choices[k].map(x=>'<option>'+x+'</option>').join('')+'</select>'
   if(k==='weight')input='<input name="weight" type="number" min="0" step="any" value="'+v+'">'
 }
 if(k==='style') input='<select name="style"><option>Iced</option><option>Hot</option></select>'
 if(k==='rating')input='<select name="rating">'+options(['Unrated',1,2,3,4,5])+'</select>'
 if(k==='link')input='<select name="link"><option value="">None</option>'+rows.filter(x=>x.type===1).map(x=>`<option value="${x.id}">${escape(x.name)}</option>`).join('')+'</select>'
 const prior=original(r,k)
 if(prior)input+=`<span>Saved: ${prior}. Enter grams to replace or <input type="checkbox" name="remove_${k}"> remove.</span>`
 return `<label class="${input.startsWith('<textarea')||k==='name'?'wide':''}">${label}${input}</label>`
 }).join('')
 popup(`<small>${types[r.type]}</small><h2>${old?'Edit entry':'New entry'}</h2><form>${controls}
 <label class="wide">Photo<input id="upload" type="file" accept="image/*"></label>
 ${r.photo?'<label><input type="checkbox" id="remove"> Remove photo</label>':''}
 <label><input type="checkbox" name="favorite" ${r.favorite?'checked':''}> Favorite</label>
 <button class="primary wide">Save entry</button></form>`)
 if(r.type===powderType){
   const rating=modal.querySelector('[name=rating]')
   rating.required=true
   rating.options[0].value=''
   rating.options[0].text='Choose 1–5 stars'
   for(let i=1;i<=5;i++)rating.options[i].text='★'.repeat(i)+' '+i+'/5'
   modal.querySelector('form button').textContent='Save rating'
 }
 current=old
 stale=false
 const form=$('form')
 form.elements.name.required=true
 if(r.type===0){form.elements.servings.min=1;form.elements.servings.step=1;form.elements.servings.required=true}
 for(const select of form.querySelectorAll('select'))if(r[select.name])select.value=r[select.name]
 form.oninput=()=>editing=true
 form.onsubmit=async e=>{
 e.preventDefault()
 if(stale&&!confirm('This entry changed elsewhere. Overwrite it?'))return
 const submit=form.querySelector('button')
 submit.disabled=true;submit.textContent='Saving…'
 try{
 const next={steps:"",...r,...Object.fromEntries(new FormData(form)),favorite:form.elements.favorite.checked}
 for(const [key,[oldKey]] of Object.entries(previous)){
   if(next[key]!==undefined&&(next[key]!==''||next['remove_'+key]))delete next[oldKey]
   delete next['remove_'+key]
 }
 if(next.amount==null)delete next.unit
 next.name=next.name.trim()
 next.rating=Number(next.rating)
 if(!next.name)throw Error('Enter a name.')
 if($('#remove')?.checked)delete next.photo
 if($('#upload').files.length)next.photo=await photo($('#upload').files[0])
 if(next.link&&!lookup(next.link))throw Error('Choose an existing syrup.')
 await save([version(next,lookup(next.id))])
 if(form.isConnected&&modal.open)close()
 }catch(err){alert(err.message)}
 finally{submit.disabled=false;submit.textContent=r.type===powderType?'Save rating':'Save entry'}
 }
}
function detail(r){
 const syrup=lookup(r.link)
 popup(`${picture(r)}<small>${types[r.type]}</small><h2>${escape(r.name)}</h2>
 <div class="actions">${button('Edit','edit:'+r.id,'primary')}${button('Duplicate','copy:'+r.id)}${button(r.favorite?'♥ Favorite':'♡ Favorite','fav:'+r.id)}</div>
 ${r.parent&&lookup(r.parent)?button('Variation of '+escape(lookup(r.parent).name),'open:'+r.parent):''}
 ${r.type===0?'<label>Servings<input id="scale" type="number" min="1" value="'+escape(r.servings)+'"></label>':''}
 <dl></dl>${syrup?button('View '+escape(syrup.name)+' syrup ↗','open:'+syrup.id):''}
 ${r.type===powderType?'<h3>Tasting notes</h3>':'<h3>Preparation</h3>'}${r.steps.split('\n').filter(Boolean).map(s=>`<label class="step"><input type="checkbox"><span>${escape(s)}</span></label>`).join('')}
 ${r.type!==1&&r.type!==powderType?'<div class="timer"><input aria-label="Whisk seconds" id="seconds" type="number" min="1" max="3600" value="30"> sec '+button('Whisk','timer')+button('Reset','reset')+'<output></output></div>':''}
 <p>${escape(r.notes)}</p><p>${+r.rating?'★'.repeat(+r.rating):''}</p>
 <details><summary>Version history (${r.history.length})</summary>${r.history.map((x,i)=>`<p>${escape(x.name)} · ${date(x.updated)} ${button('Restore','restore:'+i)}</p>`).join('')}</details>
 ${button('Delete entry','delete:'+r.id,'danger')}`)
 current=r
 function amounts(){
 const factor=($('#scale')?.value||r.servings)/r.servings
 $('dl').innerHTML=Object.entries(fields[r.type]).map(([k,label])=>{
   if(['servings','link'].includes(k))return ''
   const legacy=original(r,k,factor)
   if(legacy)return `<dt>${label.replace(' (g)','')}</dt><dd>${legacy}</dd>`
   if(r[k]==null||r[k]==='')return ''
   if(k==='ingredients')label='Ingredients'
   if(k==='ratio')label='Recommended ratio'
   const value=weightKeys.includes(k)?Math.round(r[k]*factor*1000)/1000:escape(r[k])
   return `<dt>${label}</dt><dd>${value}</dd>`
 }).join('')
 }
 if($('#scale'))$('#scale').oninput=amounts
 amounts()
}
async function act(action){
 const [cmd,id]=action.split(':'),r=lookup(id)
 switch(cmd){
 case 'nav':return navigate(+id)
 case 'theme':return $('#mode').click()
 case 'logout':return logout()
 case 'close':if(!editing||confirm('Discard changes?'))close();return
 case 'new':if(page>=1&&page<=4)return act('create:'+(page-1))
 return popup('<h2>New entry</h2>'+types.map((t,i)=>button(t,'create:'+i)).join(' '))
 case 'create':return edit({type:+id,id:crypto.randomUUID(),servings:1,date:today()})
 case 'open':return detail(r)
 case 'edit':return edit(r,r)
 case 'copy':return edit({...r,date:today(),id:crypto.randomUUID(),name:r.name+' variation',parent:id,favorite:false})
 case 'fav':await save([{id,value:{...r,favorite:!r.favorite}}]);return
 case 'delete':
 if(rows.some(x=>x.link===id))return alert('Unlink this syrup from your matcha recipes first.')
 if(confirm('Delete this entry and its history?')){await save([{id}]);close()}return
 case 'restore':
 if(confirm('Restore this version?')){
 const prior={...current.history[id],id:current.id}
 if(prior.link&&!lookup(prior.link))prior.link=''
 await save([version(prior,current)]);close()
 }return
 case 'timer':{
 const input=$('#seconds')
 if(!input.value||!input.reportValidity())return
 clearInterval(tick)
 const end=Date.now()+input.value*1000
 const update=()=>{
 const left=Math.ceil((end-Date.now())/1000)
 $('output').textContent=left>0?left+'s':'Done!'
 if(left<=0)clearInterval(tick)
 }
 tick=setInterval(update,200);update();return
 }
 case 'reset':clearInterval(tick);$('output').textContent='';return
 case 'export':{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(rows)],{type:'application/json'}))
 a.download='shiba-matcha-'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]')
 if(b)act(b.dataset.do).catch(err=>alert(err.message))
})
function lock(signed){
 ready=false;rows=[];close();modal.innerHTML='';$('nav').innerHTML='';$('footer').textContent=''
 main.innerHTML=signed?'Connecting to Firestore… '+button('Sign out','logout'):`<section><h1>My matcha notebook</h1><form><label class="wide">Email<input type="email" required autocomplete="username"></label><label class="wide">Password<input type="password" required autocomplete="current-password"></label><label class="wide"><input type="checkbox" id="remember" checked> Stay signed in on this device</label><button class="primary">Sign in</button></form></section>`
 if(!signed)$('form').onsubmit=e=>{
 e.preventDefault()
 login($('input').value,$('input[type=password]').value,$('#remember').checked).catch(err=>alert(err.message))
 }
}
function error(err){
 main.textContent='Unable to open notebook. Check your connection and Firebase configuration. '+err.message
 if(logout)main.insertAdjacentHTML('beforeend',button('Sign out','logout'))
}
connect(samples,data=>{
 rows=data
 if(!ready){ready=true;navigate(0);return}
 cards()
 if(current){
 const next=lookup(current.id)
 if(JSON.stringify(next)!==JSON.stringify(current)){
 if(modal.querySelector('form'))stale=true
 else if(next)detail(next)
 else close()
 }
 }
},lock,error).catch(error)
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js')
