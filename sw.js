/* OVL light service worker: caches only the small app shell, never big test files */
const C='ovl-shell-v149';
const SHELL=['/manifest.json','/logo.png','/icon-192.png','/icon-512.png','/assets/ovl-theme.css','/assets/ovl-glass.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(u.origin!==location.origin)return;
  const p=u.pathname;
  if(p==='/data/jobs.json'||p==='/jobs.json'||p==='/jobs-lite.json'){e.respondWith(fetch(e.request).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request)));return;}
  if(p==='/assets/ovl-glass.js'||p==='/assets/ovl-unlock.js'||p==='/assets/ovl-enc-unlock.js'||p==='/assets/ovl-batch-guard.js'){e.respondWith(fetch(e.request,{cache:'no-store'}).catch(()=>caches.match(e.request)));return;}
  if(SHELL.includes(p)){e.respondWith(caches.match(e.request).then(hit=>{const net=fetch(e.request).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>hit);return hit||net;}));return;}
  if(e.request.mode==='navigate'||p==='/'||p==='/index.html'){e.respondWith(fetch(e.request,{cache:'no-store'}).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request)));}
});
