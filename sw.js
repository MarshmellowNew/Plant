const CACHE='plant-glass-v6';
const FILES=['./','index.html','manifest.json','styles/main.css','scripts/data.js','scripts/guides.js','scripts/data-extra.js','scripts/care.js','scripts/art.js','scripts/liquid.js','scripts/store.js','scripts/photos.js','scripts/online.js','scripts/extra.js','scripts/auto.js','scripts/more.js','scripts/app.js','assets/photos/list.json','assets/icons/icon-192.png','assets/icons/icon-512.png'];
/* новая версия ждёт, пока пользователь нажмёт «Обновить» */
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'}))))));
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('plant-glass-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
 /* фото с Wikimedia: один раз скачали — дальше из кэша */
 if(r.url.startsWith('https://upload.wikimedia.org/')){e.respondWith(caches.open('pg-photos').then(async c=>await c.match(r.url)||fetch(r).then(res=>{if(res.ok)c.put(r.url,res.clone());return res})));return}
 if(!r.url.startsWith(self.registration.scope))return;
 /* список своих фото: сначала сеть, чтобы новые снимки появлялись сразу */
 if(r.url.endsWith('list.json')){e.respondWith(fetch(r).catch(()=>caches.match(r)));return}
 e.respondWith(caches.open(CACHE).then(async c=>await c.match(r,{ignoreSearch:true})||fetch(r)))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(w=>w[0]?w[0].focus():clients.openWindow('./')))});
/* фоновая проверка (только Android/Chrome): общее напоминание */
self.addEventListener('periodicsync',e=>{if(e.tag==='pg-care'&&Notification.permission==='granted')e.waitUntil(self.registration.showNotification('Plant Glass',{body:'Загляните в сад: возможно, растениям нужен уход',tag:'pg'}))});
