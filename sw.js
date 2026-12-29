const CACHE='liftlog-v10';
const FILES=['./','index.html','manifest.json','icon.png'];
const fresh=r=>new Request(r,{cache:'reload'});
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(fresh))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('liftlog-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
// online: newest version; offline or slow (over 3 s): saved copy
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
  const net=fetch(e.request.url,{cache:'no-cache'}).then(async r=>{
    if(r.ok)await(await caches.open(CACHE)).put(e.request,r.clone());
    return r;
  });
  e.waitUntil(net.catch(()=>{}));
  const saved=()=>caches.match(e.request,{ignoreSearch:true});
  const slow=new Promise((_,no)=>setTimeout(no,3000));
  e.respondWith(Promise.race([net,slow]).then(async r=>r.ok?r:(await saved())||r).catch(async()=>(await saved())||net));
});
