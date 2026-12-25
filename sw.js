// Gör att Köploggen fungerar offline. Med nät hämtas alltid senaste versionen först.
// Rör bara den egna cachen, eftersom andra appar kan ligga på samma adress.
const CACHE='koploggen-v1';
const FILES=['./','index.html','manifest.webmanifest','icons/icon-192.png','fonts/passion-one-latin-700-normal.woff2','fonts/rubik-latin-400-normal.woff2','fonts/rubik-latin-500-normal.woff2','fonts/rubik-latin-700-normal.woff2','fonts/vt323-latin-400-normal.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('koploggen-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    try{const r=await fetch(e.request);if(r.ok)c.put(e.request,r.clone());return r}
    catch(x){const r=await c.match(e.request,{ignoreSearch:true})||(e.request.mode==='navigate'&&await c.match('./'));if(r)return r;throw x}
  })());
});
