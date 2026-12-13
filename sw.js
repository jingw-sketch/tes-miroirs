/* Tes miroirs : service worker. Rend l'app installable et utilisable hors connexion.
   Réseau d'abord (toujours la dernière version), copie locale si le réseau manque. */
const CACHE='tes-miroirs-v3';
const BASE=['./','index.html','hub.js','engine.js','data.js','config.js','suivi.js','fx.js','decouvre.js','astronomy.browser.min.js','outils/lieu.js','manifest.webmanifest','icones/icone-192.png','outils/zodiaque-chinois.html'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(BASE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('index.html'))))});
