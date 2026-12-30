const CACHE="kitapligim-v2";
const SHELL=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="GET"||u.pathname.includes("/books/v1/")||u.pathname==="/search.json")return;
  e.respondWith(caches.open(CACHE).then(async c=>{
    const hit=await c.match(e.request);
    const net=fetch(e.request).then(r=>{if(r.ok||r.type==="opaque")c.put(e.request,r.clone());return r});
    /* Uygulama dosyaları: önce internet (güncellemeler hemen gelsin), yoksa kayıtlı kopya */
    if(u.origin===location.origin)return net.then(r=>r.ok?r:hit||r).catch(e=>{if(hit)return hit;throw e});
    if(hit){net.catch(()=>{});return hit}
    return net;
  }));
});
