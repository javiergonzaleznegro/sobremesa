/* Sobremesa: primero internet, para tener siempre la última versión; si no hay red, la copia guardada. */
const CACHE='sobremesa-v2.0';
const ARCHIVOS=['./','./index.html','./suelto.html','./manifest.webmanifest','./icono-180.png','./icono-192.png','./icono-512.png','./icono-512-entero.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ARCHIVOS)).then(()=>self.skipWaiting()).catch(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('sobremesa-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;
  /* no-cache: pregunta siempre si hay versión nueva, en vez de fiarse de la copia del navegador */
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r&&r.ok){const c=r.clone();caches.open(CACHE).then(k=>k.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./index.html'))));
});
