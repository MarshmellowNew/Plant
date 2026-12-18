'use strict';
/* Автоматизация: первый запуск, умное расписание, напоминания, копии, QR */

/* ---------- этап 1 ---------- */
function regionFor(lat,lon){
 if(lat>=62||(lon<60&&lat>=59.5))return'north';
 if(lon>=60)return'siberia';
 return lat<50?'south':'middle';
}
const POPULAR=['monstera-deliciosa','dracaena-trifasciata','spathiphyllum-wallisii','epipremnum-aureum','zamioculcas-zamiifolia','ficus-benjamina','phalaenopsis-hybridus','pelargonium-zonale','aloe-vera','chlorophytum-comosum'];
let picked=new Set(),pickQ='',startStep=1;
function checkList(){
 const q=pickQ.toLowerCase().replace(/ё/g,'е').trim();
 const found=q?PLANTS.filter(p=>(p.name+' '+p.latin).toLowerCase().replace(/ё/g,'е').includes(q)).slice(0,30):POPULAR.map(byId).filter(Boolean);
 const list=[...[...picked].map(byId).filter(p=>!found.includes(p)),...found];
 return list.map(p=>`<label class="card switch"><span>${esc(p.name)}<small>${p.cat==='in'?'Комнатное':'Садовое'}</small></span><input type="checkbox" data-bulk="${p.id}" ${picked.has(p.id)?'checked':''}></label>`).join('')||'<div class="card empty">Не найдено</div>';
}
const picker=()=>`<input type="search" id="bulkq" placeholder="Поиск растения" value="${esc(pickQ)}"><div id="bulklist">${checkList()}</div><button class="btn" data-act="bulkadd">Добавить выбранные (<span id="bulkn">${picked.size}</span>)</button>`;
const vBulk=()=>backBar()+'<h1>Добавить несколько</h1><p class="sub">Интервалы возьмём из библиотеки. Дату последнего полива считаем сегодняшней.</p>'+picker();
function vStart(){
 const bar=`<p class="sub">Шаг ${startStep} из 3</p>`;
 if(startStep===1)return bar+`<h1>Где вы живёте?</h1><p class="sub">Подстроим сезоны и предупредим о заморозках. Название города уйдёт сервису Open-Meteo.</p><form id="cityform" class="card"><label>Город<input name="city" required placeholder="Казань"></label><button class="btn">Найти</button></form><div id="cities"></div><button class="btn ghost" data-act="step">Пропустить</button>`;
 if(startStep===2)return bar+`<h1>Оформление</h1><button class="btn ${S.theme==='dark'?'':'ghost'}" data-act="theme" data-v="dark">Тёмное стекло</button><button class="btn ${S.theme==='light'?'':'ghost'}" data-act="theme" data-v="light">Светлое</button><button class="btn" data-act="step">Дальше</button>`;
 return bar+'<h1>Что у вас растёт?</h1>'+picker()+'<button class="btn ghost" data-act="skipstart">Позже</button>';
}
function newPlant(lib,extra={}){
 const today=iso(new Date());
 return{uid:'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),libId:lib.id,name:lib.name,variety:'',cat:lib.cat,profile:lib.profile,art:lib.art,latin:lib.latin,location:lib.cat==='out'?'Сад':'Комната',added:today,age:'',pot:'',notify:true,intervals:Object.fromEntries(Object.entries(TYPES).map(([k,t])=>[k,lib[t.key]||0])),last:Object.fromEntries(Object.keys(TYPES).map(k=>[k,today])),snooze:{},history:[],notes:[],growth:[],photos:[],mute:[],harvest:[],...extra};
}

/* ---------- этап 2: поправки к поливу ---------- */
function adjust(p,type,date=new Date()){
 let k=1;const why=[];
 if(type!=='water'||!S.smart)return{k,why};
 const use=(x,t)=>{k*=x;why.push(t)};
 const pot=+p.pot;
 if(pot&&pot<12)use(.8,'маленький горшок сохнет быстрее');
 if(pot>25)use(1.25,'большой горшок сохнет дольше');
 if(p.location==='Подоконник юг')use(.85,'южное окно');
 if(p.location==='Подоконник север')use(1.15,'северное окно');
 const m=date.getMonth();
 if(S.heating&&p.cat==='in'&&!['cactus','succ'].includes(p.profile)&&p.location!=='Балкон'&&(m>=9||m<=3))use(.85,'отопление сушит воздух');
 const hot=Weather.data?.days?.some(d=>d.d>=iso(new Date())&&d.d<=iso(addDays(new Date(),2))&&d.max>=28);
 if(hot&&(p.location==='Сад'||p.location==='Балкон')&&diffDays(date,new Date())<3)use(.75,'жара по прогнозу');
 return{k,why};
}
/* что приложение заметило по вашим действиям */
function suggestions(){
 return MY.flatMap(p=>{const n=p.intervals.water;if(!n)return[];
  if(p.wet>=2)return[{p,to:Math.ceil(n*1.2),text:`${p.name}: грунт часто ещё влажный`}];
  if(p.early>=3&&n>1)return[{p,to:Math.max(1,Math.floor(n*.85)),text:`${p.name}: вы поливаете раньше срока`}];
  return[]});
}
function seasonalTasks(now=new Date()){
 const md=(now.getMonth()+1)*100+now.getDate(),y=now.getFullYear(),zone=REGIONS[S.region].zone,out=[];
 for(const p of MY){const lib=byId(p.libId),add=(k,t)=>out.push([`s-${y}-${k}-${p.uid}`,t]);
  if(p.cat==='in'&&p.location==='Балкон'&&md>=901&&md<=1010)add('in',`Занести с балкона: ${p.name}`);
  if(p.cat==='in'&&p.location!=='Балкон'&&md>=1101&&md<=1130&&lib&&/Прямое|солнц/i.test(lib.light))add('lamp',`Проверить досветку: ${p.name}`);
  if(!lib||p.cat!=='out')continue;
  const dig=(lib.profile==='bulb'&&lib.z>=8)||/Георгина/.test(lib.name);
  const cover=!dig&&lib.profile!=='annual'&&lib.profile!=='veg'&&lib.z>zone;
  if(dig&&md>=915&&md<=1031)add('dig',`Выкопать на зиму: ${p.name}`);
  if(cover&&md>=1015&&md<=1125)add('cover',`Укрыть на зиму: ${p.name}`);
  if(cover&&md>=401&&md<=430)add('open',`Постепенно снять укрытие: ${p.name}`);
 }
 const frost=Weather.data?.days?.find(d=>d.d>=iso(now)&&d.min<=2);
 if(frost&&now.getMonth()>=3&&now.getMonth()<=9)for(const p of MY)if(p.location==='Балкон'||(p.location==='Сад'&&['veg','annual','herb'].includes(p.profile)))out.push([`f-${frost.d}-${p.uid}`,`Заморозок ${fmtDate(frost.d)}: укрыть или занести «${p.name}»`]);
 return out;
}
async function applyRain(){
 if(!S.autoRain)return;const y=iso(addDays(new Date(),-1)),day=Weather.data?.days?.find(d=>d.d===y);
 if(!day||day.rain<5)return;let n=0;
 for(const p of MY)if(p.location==='Сад'&&p.intervals.water&&iso(p.last.water||p.added)<y){p.last.water=y;delete p.snooze.water;p.history.unshift({t:'water',d:y+'T12:00:00',rain:true});await save(p);n++}
 if(n){toast(`Вчера шёл дождь: отметил полив, растений — ${n}`);render()}
}
function smartCards(){
 const sug=suggestions().map(s=>`<div class="card"><p>${esc(s.text)}. Изменить интервал с ${s.p.intervals.water} на ${s.to} дн.?</p><button class="btn" data-act="accept" data-uid="${esc(s.p.uid)}" data-v="${s.to}">Изменить</button><button class="link" data-act="dismiss" data-uid="${esc(s.p.uid)}">Оставить как есть</button></div>`).join('');
 const tasks=seasonalTasks().map(([k,t])=>`<li><label class="switch">${esc(t)}<input type="checkbox" data-todo="${esc(k)}" ${S.todo[k]?'checked':''}></label></li>`).join('');
 const since=S.lastBackup||MY.map(p=>p.added).sort()[0];
 const backup=MY.length&&diffDays(new Date(),since)>=30?`<div class="card"><p>Копия сада давно не сохранялась.</p><button class="btn ghost" data-act="export">Сохранить копию</button></div>`:'';
 return sug+(tasks?`<div class="card"><b>Дела для ваших растений</b><ul class="todo">${tasks}</ul></div>`:'')+backup;
}

/* ---------- этап 3 ---------- */
async function backup(){
 const name=`plant-glass-${iso(new Date())}.json`,text=JSON.stringify({app:'plant-glass',v:1,plants:MY,fav:S.fav,rooms:S.rooms});
 const file=new File([text],name,{type:'application/json'});
 try{if(navigator.canShare?.({files:[file]}))await navigator.share({files:[file]});else download(name,text,'application/json')}
 catch(e){if(e.name==='AbortError')return;download(name,text,'application/json')}
 S.lastBackup=iso(new Date());Store.save(S);render();
}
function exportBot(){
 const map=plan(day0(new Date()),addDays(new Date(),90));
 const items=Object.entries(map).sort().map(([date,ev])=>({date,text:ev.filter(e=>e.p.notify!==false&&!e.p.mute.includes(e.type)).map(e=>`• ${TYPES[e.type].name}: ${e.p.name}`).join('\n')})).filter(x=>x.text);
 download('reminders.json',JSON.stringify({items},null,1),'application/json');
}
/* QR-код: байтовый режим, уровень L, версии 1–5 */
function qrMatrix(text){
 const data=[...new TextEncoder().encode(text)],caps=[19,34,55,80,108],ecs=[7,10,15,20,26];
 const v=caps.findIndex(c=>data.length+2<=c)+1;if(!v)return null;
 const cap=caps[v-1],bits=[];const push=(n,len)=>{for(let i=len-1;i>=0;i--)bits.push(n>>i&1)};
 push(4,4);push(data.length,8);data.forEach(b=>push(b,8));push(0,Math.min(4,cap*8-bits.length));
 while(bits.length%8)bits.push(0);
 const words=[];for(let i=0;i<bits.length;i+=8)words.push(parseInt(bits.slice(i,i+8).join(''),2));
 for(let i=0;words.length<cap;i++)words.push(i%2?17:236);
 const mul=(a,b)=>{let r=0;for(;b;b>>=1){if(b&1)r^=a;a<<=1;if(a&256)a^=285}return r};
 let gen=[1],root=1;for(let i=0;i<ecs[v-1];i++){const n=[...gen,0];gen.forEach((g,j)=>n[j+1]^=mul(g,root));gen=n;root=mul(root,2)}
 const rem=Array(ecs[v-1]).fill(0);for(const w of words){const f=w^rem.shift();rem.push(0);for(let i=0;i<rem.length;i++)rem[i]^=mul(gen[i+1],f)}
 const size=17+4*v,m=[...Array(size)].map(()=>Array(size).fill(null));
 const set=(r,c,x)=>{if(r>=0&&c>=0&&r<size&&c<size)m[r][c]=x?1:0};
 for(const[R,C]of[[0,0],[0,size-7],[size-7,0]])for(let r=-1;r<8;r++)for(let c=-1;c<8;c++){const d=Math.max(Math.abs(r-3),Math.abs(c-3));set(R+r,C+c,d!==2&&d<=3)}
 for(let i=8;i<size-8;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
 if(v>1)for(let r=-2;r<=2;r++)for(let c=-2;c<=2;c++)set(size-7+r,size-7+c,Math.max(Math.abs(r),Math.abs(c))!==1);
 const F=0x77C4,f=i=>F>>i&1; /* уровень L, маска 0 */
 for(let i=0;i<15;i++){
  set(i<6?i:i<8?i+1:size-15+i,8,f(i));
  set(8,i<8?size-1-i:i<9?7:14-i,f(i));
 }
 set(size-8,8,1);
 const stream=[...words,...rem].flatMap(w=>[7,6,5,4,3,2,1,0].map(i=>w>>i&1));
 let k=0,up=true;
 for(let c=size-1;c>0;c-=2){if(c===6)c--;
  for(let i=0;i<size;i++){const r=up?size-1-i:i;for(const x of[c,c-1])if(m[r][x]===null){m[r][x]=(stream[k++]||0)^((r+x)%2===0?1:0)}}
  up=!up}
 return m;
}
function qrSVG(text){
 const m=qrMatrix(text);if(!m)return'<small>Адрес слишком длинный для кода</small>';
 const n=m.length+8;
 return`<svg class="qr" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="QR-код"><rect width="${n}" height="${n}" fill="#fff"/><path fill="#000" d="${m.flatMap((row,r)=>row.map((x,c)=>x?`M${c+4} ${r+4}h1v1h-1z`:'')).join('')}"/></svg>`;
}
function vQr(){
 const base=location.href.split('#')[0];
 return backBar()+`<h1>Наклейки на горшки</h1><p class="sub">Наведите камеру на код — откроется карточка. Работает только на устройстве, где заведён этот сад. На iPhone камера открывает Safari, а не установленное приложение, и там сад может быть пустым.</p>${MY.length?`<button class="btn" data-act="print">Печать</button><div class="labels">${MY.map(p=>`<div class="label">${qrSVG(base+'#my/'+p.uid)}<b>${esc(p.name)}</b></div>`).join('')}</div>`:'<div class="card empty">Сначала добавьте растения</div>'}`;
}
