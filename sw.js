const cacheName='wwtb-2.1.2'
const assets=['./','index.html','style.css','game.js','studio.js','practice.js','finale.js','scenes.js','campaign.js','collection.js','journey.js','learning.js','questions.js','manifest.webmanifest','icon-192.png','icon-512.png','favicon.ico']
self.oninstall=e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(assets.map(file=>new Request(file,{cache:'reload'})))).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('wwtb-')&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))
const paths=new Set(assets.map(a=>new URL(a,self.registration.scope).pathname))
self.onfetch=e=>{
 const url=new URL(e.request.url)
 if(e.request.method==='GET'&&url.origin===location.origin&&paths.has(url.pathname))
 e.respondWith(caches.open(cacheName).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))
}
