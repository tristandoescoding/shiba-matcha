const key='kissa-'+self.registration.scope+'-powder4'
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(c=>c.addAll(['./','index.html','style.css','app.js','data.js','store.js','config.js','manifest.webmanifest','192.png','512.png','art.js']))))
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url)
  if(!u.href.startsWith(self.registration.scope)||e.request.method!=='GET')return
  e.respondWith(fetch(e.request).catch(()=>caches.open(key).then(c=>c.match(e.request))))
})
