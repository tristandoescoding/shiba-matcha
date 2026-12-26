import {config} from './config.js'
export const cloud = !!config
const key='kissa.demo.v1'
export let login, logout, commit

export async function connect(samples, show, lock, error){
  if(!cloud){
    commit=async rows=>{
      const data=JSON.parse(localStorage.getItem(key)||'[]')
      for(const {id,value} of rows){
        const i=data.findIndex(x=>x.id===id)
        if(i>=0)data.splice(i,1)
        if(value)data.push(value)
      }
      localStorage.setItem(key,JSON.stringify(data))
      show(data)
    }
    if(localStorage.getItem(key)===null)await commit(samples.map(value=>({id:value.id,value})))
    else show(JSON.parse(localStorage.getItem(key)))
    return
  }
  const base='https://www.gstatic.com/firebasejs/11.10.0/firebase-'
  const [sdk,a,f]=await Promise.all(['app','auth','firestore'].map(name=>import(base+name+'.js')))
  const app=sdk.initializeApp(config), auth=a.getAuth(app), db=f.getFirestore(app)
  const entries=f.collection(db,'entries')
  login=async(email,password,remember=true)=>{
    await a.setPersistence(auth,remember?a.browserLocalPersistence:a.browserSessionPersistence)
    return a.signInWithEmailAndPassword(auth,email,password)
  }
  logout=()=>a.signOut(auth)
  commit=async rows=>{
    // Keep batches below Firestore request limits, including embedded photos.
    for(let i=0;i<rows.length;i+=8){
      const batch=f.writeBatch(db)
      for(const {id,value} of rows.slice(i,i+8)){
        const ref=f.doc(entries,id)
        if(value)batch.set(ref,value)
        else batch.delete(ref)
      }
      await batch.commit()
    }
  }
  let stop
  a.onAuthStateChanged(auth,user=>{
    stop?.()
    lock(!!user)
    if(user)stop=f.onSnapshot(entries,{includeMetadataChanges:true},snap=>{
      if(!snap.metadata.fromCache&&!snap.metadata.hasPendingWrites)
        show(snap.docs.map(d=>({...d.data(),id:d.id})))
    },error)
  })
}
