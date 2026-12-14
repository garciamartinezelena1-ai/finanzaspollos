// Service worker de Finanzas Los Pollos: permite instalar la app y abrirla sin red.
const CACHE='finanzas-v4';
const SHELL=['./','index.html','manifest.json','icon-192x192.png','icon-512x512.png','favicon.ico'];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const req=e.request,url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==location.origin)return; // Supabase y fuentes van directos a la red
  if(req.mode==='navigate'){
    // Red primero (para recibir actualizaciones); si no hay red, la copia guardada
    e.respondWith(fetch(req,{cache:'reload'}).then(r=>{const cp=r.clone();caches.open(CACHE).then(c=>c.put('index.html',cp));return r;})
      .catch(()=>caches.match('index.html').then(r=>r||caches.match('./'))));
    return;
  }
  e.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(r=>{const cp=r.clone();caches.open(CACHE).then(c=>c.put(req,cp));return r;})));
});
