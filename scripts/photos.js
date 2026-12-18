'use strict';
/* Настоящие фото растений.
   1) свой файл из assets/photos (список в assets/photos/list.json) — главнее всего;
   2) иначе свободное фото из Википедии по латинскому названию. */
const Photos=(()=>{
 const KEY='pg-photo-urls',BOX='pg-photos';
 let urls={},own={};const pending=new Set(),queue=new Set();let timer=0;
 try{urls=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
 const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(urls))}catch(e){}};
 const ready=fetch('assets/photos/list.json').then(r=>r.ok?r.json():{}).then(j=>{own=j||{}}).catch(()=>{});
 const TITLES={'Rosa × hybrida (Tea)':'Hybrid tea rose','Rosa Floribunda':'Floribunda (rose)','Rosa Climber':'Climbing rose','Rosa Groundcover':'Rosa','Rosa Shrub':'Shrub rose','Sedum / Hylotelephium':'Hylotelephium','Ribes rubrum \'Alba\'':'White currant','Brassica oleracea var. capitata':'Cabbage','Brassica oleracea var. italica':'Broccoli','Brassica oleracea':'Ornamental cabbage','Prunus cerasifera \'Nigra\'':'Prunus cerasifera'};
 const title=latin=>TITLES[latin]||latin.replace(/\(.*?\)|'.*?'/g,'').replace(/ spp\.| (hybridus|hybrida|hybridum|hybridum|cultorum)\b/g,'').replace(/^× /,'').trim();
 const plant=id=>id.startsWith('x:')?{latin:id.slice(2),name:''}:PLANTS.find(p=>p.id===id);
 const ok=u=>typeof u==='string'&&u.startsWith('https://upload.wikimedia.org/');
 function src(id){
  if(typeof own[id]==='string'&&/^[\w.-]+\.(jpe?g|png|webp)$/i.test(own[id]))return{url:'assets/photos/'+own[id],own:true};
  if(!S.wiki)return null;const u=urls[id];return u&&ok(u.url)?u:null;
 }
 async function api(host,params){
  const r=await fetch(`https://${host}/w/api.php?`+new URLSearchParams({...params,format:'json',origin:'*'}));
  if(!r.ok)throw new Error(r.status);return(await r.json()).query||{};
 }
 /* до 50 названий за один запрос */
 async function lookup(ids){
  const want=new Map();ids.forEach(id=>{const p=plant(id);if(p){const t=title(p.latin);want.set(t,[...(want.get(t)||[]),id])}});
  if(!want.size)return;
  const q=await api('en.wikipedia.org',{action:'query',titles:[...want.keys()].join('|'),redirects:1,prop:'pageimages',piprop:'thumbnail|name',pithumbsize:500,pilimit:50,pilicense:'free'});
  const step=Object.fromEntries([...(q.normalized||[]),...(q.redirects||[])].map(x=>[x.from,x.to]));
  const pages=Object.fromEntries(Object.values(q.pages||{}).map(x=>[x.title,x]));
  for(const[t,list]of want){let cur=t;for(let i=0;i<4&&step[cur];i++)cur=step[cur];
   const pg=pages[cur],u=pg?.thumbnail?.source;
   list.forEach(id=>urls[id]=ok(u)?{url:u,file:pg.pageimage}:{none:Date.now()})}
  keep();
 }
 const known=id=>own[id]||(urls[id]&&(urls[id].url||Date.now()-urls[id].none<6048e5));
 function put(box,id){
  const s=src(id);if(!s||!box.isConnected||box.querySelector('img'))return;
  const img=new Image();img.alt=plant(id)?.name||'';img.decoding='async';if(!s.own)img.crossOrigin='anonymous';
  img.onload=()=>box.classList.add('loaded');img.onerror=()=>img.remove();img.src=s.url;box.appendChild(img);
 }
 async function flush(){
  await ready;const ids=[...queue];queue.clear();
  const need=S.wiki?ids.filter(id=>!known(id)&&!pending.has(id)):[];need.forEach(id=>pending.add(id));
  for(let i=0;i<need.length;i+=50){try{await lookup(need.slice(i,i+50))}catch(e){}}
  need.forEach(id=>pending.delete(id));
  document.querySelectorAll('[data-photo]').forEach(b=>{if(b.seen)put(b,b.dataset.photo)});
  document.querySelectorAll('[data-credit]').forEach(el=>{if(el.offsetParent)credit(el)});
 }
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);e.target.seen=true;queue.add(e.target.dataset.photo);clearTimeout(timer);timer=setTimeout(flush,80)}),{rootMargin:'300px'});
 /* подпись с автором и лицензией под большим фото */
 async function credit(el){
  if(!el||el.dataset.done)return;
  const id=el.dataset.credit,s=src(id);if(!s||s.own||!s.file)return;el.dataset.done=1;
  const link='https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(s.file);
  let text='Фото: Wikimedia Commons';
  try{if(!s.by){const q=await api('commons.wikimedia.org',{action:'query',titles:'File:'+s.file,prop:'imageinfo',iiprop:'extmetadata'});
    const m=Object.values(q.pages)[0].imageinfo[0].extmetadata,plain=v=>(new DOMParser().parseFromString(v||'','text/html').body.textContent||'').trim().slice(0,80);
    s.by=[plain(m.Artist?.value),plain(m.LicenseShortName?.value)].filter(Boolean).join(', ');keep()}
   if(s.by)text='Фото: '+s.by+' · Wikimedia Commons'}catch(e){}
  const a=document.createElement('a');a.href=link;a.target='_blank';a.rel='noopener';a.textContent=text;el.replaceChildren(a);
 }
 /* всё сразу для офлайна */
 async function downloadAll(progress){
  await ready;const ids=PLANTS.map(p=>p.id),need=ids.filter(id=>!known(id));
  for(let i=0;i<need.length;i+=50)await lookup(need.slice(i,i+50));
  const cache=await caches.open(BOX);let done=0,got=0;
  for(const id of ids){const s=src(id);
   if(s){try{if(!(await cache.match(s.url))){const r=await fetch(s.url);if(!r.ok)throw 0;await cache.put(s.url,r);await new Promise(f=>setTimeout(f,250))}got++}catch(e){}}
   progress(++done,ids.length,got)}
  return got;
 }
 return{title,downloadAll,mount(root){root.querySelectorAll('[data-photo]').forEach(b=>io.observe(b));ready.then(()=>root.querySelectorAll('[data-credit]').forEach(el=>{if(el.offsetParent&&el.offsetHeight>=0&&!el.closest('details:not([open])'))credit(el)}))}};
})();
