/* Copia de la app para abrirla sin señal. Primero la red; si falla o tarda más de 4 segundos, la copia. Los datos de la casa no pasan por acá. */
const C='madriguera-1',BASE=['./','privacidad.html','icono.png'];
addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(BASE)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(x=>x!=C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url),propia=u.origin==location.origin,letra=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
 if(r.method!='GET'||!(propia||letra))return;
 const clave=propia?u.origin+u.pathname.replace(/index\.html$/,''):r.url;
 e.respondWith((async()=>{const c=await caches.open(C),hay=await c.match(clave);
  if(letra&&hay)return hay;
  const red=fetch(r).then(x=>{if(x.ok||x.type=='opaque')e.waitUntil(c.put(clave,x.clone()));return x});
  if(!hay)return red;
  red.catch(()=>{});return Promise.race([red.then(x=>x.ok?x:hay,()=>hay),new Promise(s=>setTimeout(s,4000,hay))])})())});
