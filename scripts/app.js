'use strict';
let S=Store.settings(),MY=[],view=document.getElementById('view');
let libF={q:'',cat:'all',light:'',dif:'',soil:''},myF='all',myLoc='',calMode='month',libMax=40,calMonth=day0(new Date()),calSel=day0(new Date()),lastTab='today';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const byId=id=>PLANTS.find(p=>p.id===id);
const mine=id=>MY.find(p=>p.uid===id);
const iso=d=>{const x=day0(d);return`${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`};
const safeImg=s=>typeof s==='string'&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s);
const pic=(p,cls='')=>{const ph=p.photos&&p.photos.at(-1);if(ph&&safeImg(ph.img))return`<div class="pic ${cls}"><img src="${ph.img}" alt="${esc(p.name)}"></div>`;
 const id=p.libId??p.id;return`<div class="pic ${cls}" ${byId(id)?`data-photo="${id}"`:''}>${plantArt(p)}</div>`};
const vessel=(t,s,big)=>`<canvas class="vessel ${big?'big':''}" data-type="${t}" data-pct="${s.pct}" role="img" aria-label="${TYPES[t].name}: ${s.pct}%"></canvas>`;
const head=(title,sub,right='')=>`<header><div><div class="brand">PLANT GLASS</div><h1>${title}</h1>${sub?`<p class="sub">${sub}</p>`:''}</div><div class="hbtn">${right}<a class="round" href="#settings" aria-label="Настройки">${icon('gear')}</a></div></header>`;
const backBar=(right='')=>`<div class="backbar"><button class="round" data-act="back" aria-label="Назад">${icon('back')}</button><div class="hbtn">${right}</div></div>`;
const chips=(items,cur,act)=>`<div class="chips">${items.map(([v,n])=>`<button class="chip ${v===cur?'on':''}" data-act="${act}" data-v="${v}">${n}</button>`).join('')}</div>`;
const SEASON_TIPS={winter:['Зима','поливайте реже, подкормки на паузе, светолюбивым нужна досветка'],spring:['Весна','пора возобновлять подкормки, обрезать и пересаживать'],summer:['Лето','максимум воды, регулярные подкормки, защита от солнца'],autumn:['Осень','сокращайте полив и готовьте растения к зимовке']};
function toast(msg,undo){const t=document.getElementById('toast');t.innerHTML=`<span>${esc(msg)}</span>${undo?'<button>Отменить</button>':''}`;t.className='show';if(undo)t.querySelector('button').onclick=async()=>{await undo();t.className='';render()};clearTimeout(toast.t);toast.t=setTimeout(()=>t.className='',4500)}
async function save(p){try{await Store.put(p)}catch(e){toast('Не удалось сохранить: мало места на устройстве')}}

/* ---------- действия ухода ---------- */
async function doCare(uid,type){
 const p=mine(uid),before=JSON.stringify(p);
 if(type==='water'){const s=taskState(p,type,S.region);p.early=s&&!s.paused&&s.pct<60&&s.pct>20?(p.early||0)+1:0;p.wet=0}
 p.last[type]=iso(new Date());delete p.snooze[type];p.history.unshift({t:type,d:new Date().toISOString()});
 await save(p);if(S.sound)bubbleSound();navigator.vibrate?.(20);
 toast(`${TYPES[type].done}: ${p.name}`,async()=>{const old=JSON.parse(before);MY[MY.findIndex(x=>x.uid===uid)]=old;await save(old)});
 render();
}
async function snooze(uid,type){const p=mine(uid);p.snooze[type]=iso(addDays(new Date(),1));await save(p);toast('Отложено на завтра');render()}

/* ---------- экраны ---------- */
function todayTasks(){return MY.flatMap(p=>tasksOf(p,S.region).filter(s=>!s.paused&&S.types[s.type]).map(s=>({p,s}))).sort((a,b)=>a.s.days-b.s.days||b.s.pct-a.s.pct)}
function taskCard({p,s}){return`<div class="swipe" data-uid="${esc(p.uid)}" data-type="${s.type}"><div class="swipe-bg">${icon('check')} Сделано</div><div class="card task">${vessel(s.type,s)}<a href="#my/${encodeURIComponent(p.uid)}"><small>${TYPES[s.type].name}</small><b>${esc(p.name)}</b><span class="${s.days<0?'bad':''}">${whenText(s)} · ${s.pct}%</span></a><div class="tbtn"><button class="round solid" data-act="do" aria-label="Сделано">${icon('check')}</button><button class="link" data-act="snooze">+1 день</button></div></div></div>`}
function vToday(){
 const now=new Date(),all=todayTasks(),due=all.filter(x=>x.s.days<=0),soon=all.filter(x=>x.s.days>0&&x.s.days<=7).slice(0,8),[sn,tip]=SEASON_TIPS[season(now,S.region)];
 let h=head('Сегодня, '+fmtDate(now),'',due.length?`<span class="badge">${due.length}</span>`:'')+`<div class="card tip">${icon(sn==='Зима'?'temp':'sun')}<div><b>${sn} · ${REGIONS[S.region].name}</b><p>${tip}</p></div></div>`+Weather.card()+smartCards()+monthCard(now.getMonth())+`<div class="quick"><a class="card" href="#pick">${icon('leaf')}Подбор растения</a><a class="card" href="#stats">${icon('cal')}Статистика</a></div>`+prepList().map(t=>`<div class="card tip">${icon('repot')}<div><p>${esc(t)}</p></div></div>`).join('');
 if(!MY.length)return h+`<div class="hero card"><div class="hero-art">${plantArt(byId('monstera-deliciosa'))}</div><h2>Ваш сад начинается здесь</h2><p>Добавьте первое растение — сосуды начнут наполняться по мере приближения срока ухода.</p><a class="btn" href="#library">Выбрать из библиотеки</a><a class="btn ghost" href="#add">Добавить своё</a></div>`;
 const thirsty=due.filter(x=>x.s.type==='water').length;
 h+=`<h2>Нужен уход</h2>${thirsty>1?`<button class="btn ghost" data-act="waterall">Полить всё (${thirsty})</button>`:''}${due.length?due.map(taskCard).join('')+'<p class="hint">Свайп вправо — «Сделано»</p>':'<div class="card empty">Сегодня всё сделано</div>'}`;
 if(soon.length)h+=`<h2>Ближайшая неделя</h2>${soon.map(taskCard).join('')}`;
 return h;
}
function topTask(p){return tasksOf(p,S.region).filter(s=>!s.paused).sort((a,b)=>b.pct-a.pct)[0]}
function vMy(){
 const list=MY.filter(p=>(myF==='all'||(myF==='need'?status(p,S.region)[0]!=='ok':p.cat===myF))&&(!myLoc||p.location===myLoc));
 const locs=[...new Set(MY.map(p=>p.location))];if(myLoc&&!locs.includes(myLoc))myLoc='';
 return head('Мои растения',`${MY.length} ${plural(MY.length,'растение','растения','растений')}`,`<a class="round solid" href="#add" aria-label="Добавить">${icon('plus')}</a>`)+`<div class="quick"><a class="card" href="#trip">${icon('cal')}Отпуск</a><a class="card" href="#doctor">${icon('info')}Что с растением?</a><a class="card" href="#bulk">${icon('plus')}Добавить несколько</a><a class="card" href="#identify">${icon('sun')}Добавить по фото</a></div>`+
 chips([['all','Все'],['need','Требуют ухода'],['in','Комнатные'],['out','Садовые']],myF,'myf')+(locs.length>1||myLoc?`<select id="myloc" aria-label="Место"><option value="">Все места</option>${locs.map(l=>`<option ${l===myLoc?'selected':''}>${esc(l)}</option>`).join('')}</select>`:'')+
 (myLoc&&list.length?`<button class="btn ghost" data-act="waterroom">Полить всё: ${esc(myLoc)}</button>`:'')+
 (list.length?`<div class="grid">${list.map(p=>{const t=topTask(p),st=status(p,S.region);return`<a class="card tile" href="#my/${encodeURIComponent(p.uid)}">${pic(p)}<b>${esc(p.name)}</b><div class="row"><span class="st ${st[0]}">${st[1]}</span>${t?vessel(t.type,t):''}</div></a>`}).join('')}</div>`:`<div class="card empty">Пока пусто.<br><a class="btn" href="#library">Открыть библиотеку</a></div>`);
}
const CATS={succ:p=>['succ','cactus'].includes(p.profile),bloom:p=>['bloom','orchid','bulb','annual','rose'].includes(p.profile)||p.art==='flower',rose:p=>p.profile==='rose',veg:p=>p.profile==='veg',herb:p=>p.profile==='herb',fav:p=>S.fav.includes(p.id),safe:p=>petSafe(p)};
function libList(){
 const q=libF.q.toLowerCase().replace(/ё/g,'е').trim();
 return PLANTS.filter(p=>(libF.cat==='all'||libF.cat===p.cat||CATS[libF.cat]?.(p))&&(!q||(p.name+' '+p.latin).toLowerCase().replace(/ё/g,'е').includes(q))&&(!libF.dif||p.dif==libF.dif)&&(!libF.light||(libF.light==='sun'?/солнц/i:/тень|полутень/i).test(p.light))&&(!libF.soil||p.soil.toLowerCase().includes(libF.soil)));
}
const DIF=['','Начинающий','Средний','Опытный'];
const tileLib=p=>`<a class="card tile" href="#plant/${p.id}">${pic(p)}<b>${S.fav.includes(p.id)?'♥ ':''}${esc(p.name)}</b><small>${p.cat==='in'?'Комнатное':'Садовое · '+(p.z?'зона '+p.z:'сезонное')}</small><small>Полив раз в ${p.w} дн. · ${DIF[p.dif]}</small></a>`;
function libCards(){const l=libList();return`<p class="hint">Найдено: ${l.length}</p><div class="grid">${l.slice(0,libMax).map(tileLib).join('')}</div>${l.length>libMax?'<button class="btn ghost" data-act="more">Показать ещё</button>':''}`}
function vLib(){
 const sel=(k,opts)=>`<select data-filter="${k}" aria-label="Фильтр">${opts.map(([v,n])=>`<option value="${v}" ${libF[k]===v?'selected':''}>${n}</option>`).join('')}</select>`;
 return head('Библиотека',`${PLANTS.length} растений`,`<a class="round" href="#pick" aria-label="Подбор растения">${icon('leaf')}</a>`)+`<div class="quick"><a class="card" href="#identify">${icon('sun')}Узнать по фото</a><a class="card" href="#online">${icon('book')}Поиск в Perenual</a></div>`+`<input id="q" type="search" placeholder="Поиск по-русски или по-латыни" value="${esc(libF.q)}">`+
 chips([['all','Все'],['in','Комнатные'],['out','Садовые'],['fav','♥ Избранное'],['veg','Огород'],['herb','Травы'],['rose','Розы'],['succ','Суккуленты'],['bloom','Цветущие'],['safe','Для дома с питомцами']],libF.cat,'libcat')+
 `<div class="filters">${sel('light',[['','Свет'],['sun','Солнце'],['shade','Тень / полутень']])}${sel('dif',[['','Сложность'],['1','Начинающий'],['2','Средний'],['3','Опытный']])}${sel('soil',[['','Почва'],['суглинок','Суглинок'],['супесь','Супесь'],['торф','Торфяная']])}</div><div id="libres">${libCards()}</div>`;
}
const MONTHS=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
function monthPlan(p,m){
 const d=new Date(new Date().getFullYear(),m,15),a=[];
 const w=factor('water',p.cat,p.profile,d,S.region);
 a.push(w?`полив раз в ${Math.max(1,Math.round(p.w*w))} дн.`:'без полива');
 if(p.f&&factor('feed',p.cat,p.profile,d,S.region))a.push('подкормка');
 if(p.p&&factor('prune',p.cat,p.profile,d,S.region))a.push('обрезка');
 if((p.r||p.cat==='out')&&factor('repot',p.cat,p.profile,d,S.region))a.push(p.r?'пересадка':'посадка');
 return a.join(', ');
}
function toxText(p){const n=p.toxnote?` ${p.toxnote}.`:'';return p.tox==='y'?'⚠️ Токсично для детей и/или животных.'+n:p.tox==='n'?(petSafe(p)?'Есть в списке нетоксичных для кошек (ASPCA). Жевать всё равно не стоит давать.':'Обычно считается нетоксичным, но по списку ASPCA не проверено.')+n:'Надёжных данных нет — держите подальше от детей и животных.'+n}
function vPlant(id){
 const p=byId(id);if(!p)return vLib();
 const rows=[['sun','Освещённость',p.light],['water','Полив',`Раз в ${p.w} дн. в тёплый сезон. ${p.vol}`],['feed','Подкормка',p.f?`${p.feed}; раз в ${p.f} дн. в сезон`:'Обычно не нужна'],['temp','Температура',p.temp],['spray','Влажность',p.hum],['leaf','Почва',`${p.soil}; pH ${p.ph}`],['prune','Обрезка',p.prune],['repot','Пересадка',p.repot],['plus','Размножение',p.prop]];
 return backBar(`<button class="round ${S.fav.includes(p.id)?'solid':''}" data-act="fav" data-id="${p.id}" aria-label="В избранное">${icon('heart')}</button>`)+pic(p,'big')+`<p class="credit" data-credit="${p.id}"></p><h1>${esc(p.name)}</h1><p class="latin">${esc(p.latin)}</p><p class="sub">${p.cat==='in'?'Комнатное':'Садовое'+(p.z?` · зона морозостойкости USDA ${p.z}`:' · сезонная культура')} · ${DIF[p.dif]}</p>`+
 (p.z&&p.z>REGIONS[S.region].zone?`<div class="card warn">Для региона «${REGIONS[S.region].name}» (около зоны ${REGIONS[S.region].zone}) может потребоваться укрытие или выкопка.</div>`:'')+
 `<a class="btn" href="#add/${p.id}">В мой сад</a><button class="btn ghost" data-act="share" data-id="${p.id}">Поделиться</button>`+
 (NOTES[p.name]?`<div class="card info note">${icon('leaf')}<div><b>Важно именно для этого растения</b><p>${esc(NOTES[p.name])}</p></div></div>`:'')+
 sowingCard(p)+`<div class="card" data-wiki="${p.id}"><small>Загружаю описание…</small></div><button class="btn ghost" data-act="pefind" data-id="${p.id}">Данные из Perenual</button>`+
 rows.map(([i,n,t])=>`<div class="card info">${icon(i)}<div><b>${n}</b><p>${esc(t)}</p></div></div>`).join('')+
 `<div class="card info">${icon('info')}<div><b>Вредители</b><p>${p.pests.map(k=>PESTS[k][0]).join(', ')}</p></div></div><div class="card info">${icon('heart')}<div><b>Токсичность</b><p>${toxText(p)}</p></div></div><h2>Календарь по месяцам</h2><div class="card months">${MONTHS.map((n,i)=>`<div class="${i===new Date().getMonth()?'now':''}"><b>${n}</b><span>${monthPlan(p,i)}</span></div>`).join('')}</div><p class="hint">Рекомендации обобщены по группе растения. Проверяйте грунт и само растение.</p>`;
}
function intervalsForm(v){return`<fieldset class="card"><legend>Интервалы в тёплый сезон, дней (0 — не напоминать)</legend>${Object.entries(TYPES).map(([k,t])=>`<label class="int">${t.name}<input type="number" name="i_${k}" min="0" max="3650" value="${v[k]||0}"></label>`).join('')}</fieldset>`}
function lastForm(){return`<label>Последний полив<input type="date" name="lastWater" max="${iso(new Date())}" value="${iso(new Date())}"></label>`}
let prefill=null;
function vAdd(id){
 const pre=byId(id)?(prefill?.lib===id?prefill:null):prefill;
 const p=byId(id),iv=Object.fromEntries(Object.entries(TYPES).map(([k,t])=>[k,p?p[t.key]:({water:pre?.water||7,feed:30})[k]||0]));
 return backBar()+`<h1>${p?'В мой сад':'Своё растение'}</h1><form id="addform" data-lib="${p?p.id:''}">
 <label>Название<input name="name" required maxlength="80" value="${esc(p?p.name:pre?.name||'')}"></label>
 <label>Сорт<input name="variety" maxlength="80"></label>
 ${p?'':'<label>Тип<select name="cat"><option value="in">Комнатное</option><option value="out" ${pre?.cat==="out"?"selected":""}>Садовое</option></select></label>'}
 <label>Фото${pre?.photo?' (снимок для распознавания уже добавлен)':''}<input type="file" name="photo" accept="image/*"></label>
 <label>Где стоит<select name="location">${locations().map(l=>`<option ${p&&p.cat==='out'&&l==='Сад'?'selected':''}>${esc(l)}</option>`).join('')}</select></label>
 <label>Дата приобретения<input type="date" name="acquired" value="${iso(new Date())}" max="${iso(new Date())}"></label>
 <label>Возраст растения<input name="age" placeholder="например, 2 года"></label>
 <label>Диаметр горшка, см<input type="number" name="pot" min="1" max="200"></label>
 ${lastForm()}${intervalsForm(iv)}<button class="btn">Добавить</button></form>`;
}
function readPhoto(file){return new Promise((res,rej)=>{const url=URL.createObjectURL(file),im=new Image();im.onload=()=>{const k=Math.min(1,900/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(url);res(c.toDataURL('image/jpeg',.82))};im.onerror=()=>{URL.revokeObjectURL(url);rej()};im.src=url})}
let myTab='care';
function growthChart(g){
 if(g.length<2)return'<p class="hint">Добавьте два замера, чтобы увидеть график.</p>';
 const line=(k,color)=>{const pts=g.filter(x=>x[k]!=null);if(pts.length<2)return'';const max=Math.max(...pts.map(x=>x[k]))||1,a=+new Date(g[0].d),b=+new Date(g.at(-1).d)||a+1;return`<polyline fill="none" stroke="${color}" stroke-width="2" points="${pts.map(x=>`${10+280*(new Date(x.d)-a)/((b-a)||1)},${110-90*x[k]/max}`).join(' ')}"/>`};
 return`<svg class="chart" viewBox="0 0 300 120">${line('h','#78dc96')}${line('n','#ffd250')}</svg><p class="hint"><span style="color:#5cbf7a">— высота</span> · <span style="color:#d9a91f">— листья</span></p>`;
}
function vMine(uid){
 const p=mine(uid);if(!p)return vMy();
 const lib=byId(p.libId),st=status(p,S.region),ts=tasksOf(p,S.region);
 let body='';
 if(myTab==='care')body=(ts.length?ts.map(s=>`<div class="card care">${vessel(s.type,s,1)}<div><b>${TYPES[s.type].name}</b><span class="${s.days<0&&!s.paused?'bad':''}">${whenText(s)}</span><small>${s.paused?'не сезон':s.pct+'% · цикл '+s.interval+' дн.'}</small></div><button class="round solid" data-act="doMine" data-type="${s.type}" aria-label="${TYPES[s.type].done}">${icon('check')}</button></div>`).join(''):'<div class="card empty">Интервалы не заданы</div>');
 if(myTab==='care'&&p.intervals.water){const why=adjust(p,'water').why;body+=`<button class="btn ghost" data-act="wet">Грунт ещё влажный — отложить полив</button>${why.length?`<p class="hint">Интервал полива подстроен: ${why.join(', ')}. Отключается в настройках.</p>`:''}`}
 if(myTab==='care')body+=`<a class="btn ghost" href="#doctor/${encodeURIComponent(p.uid)}">Что с растением?</a><button class="btn ghost" data-act="sharemine">Поделиться растением</button>`;
 if(myTab==='harvest')body=harvestTab(p);
 if(myTab==='history')body=`<div class="card">${p.history.length?p.history.map(x=>`<div class="line"><span>${TYPES[x.t]?TYPES[x.t].done:'Действие'}${x.rain?' (дождь)':''}</span><small>${fmtDate(x.d,1)}</small></div>`).join(''):'Истории пока нет'}</div>`;
 if(myTab==='notes')body=`<form id="noteform" class="card"><label>Заметка<textarea name="text" rows="3" required></textarea></label><button class="btn">Сохранить</button></form>${p.notes.map(n=>`<div class="card"><small>${fmtDate(n.d,1)}</small><p>${esc(n.text)}</p></div>`).join('')}<h2>Рост</h2><form id="growform" class="card"><label>Высота, см<input type="number" step="0.1" min="0" name="h"></label><label>Листьев<input type="number" min="0" name="n"></label><button class="btn">Добавить замер</button></form><div class="card">${growthChart(p.growth)}</div>`;
 if(myTab==='photo')body=`<label class="btn filebtn">Добавить фото<input type="file" id="morephoto" accept="image/*"></label><div class="grid">${p.photos.map(x=>safeImg(x.img)?`<figure class="card tile"><img src="${x.img}" alt=""><small>${fmtDate(x.d,1)}</small></figure>`:'').join('')}</div>${p.photos.length>1?'<button class="btn ghost" data-act="timelapse">▶ Таймлапс</button>':''}`;
 if(myTab==='edit')body=`<form id="editform">
 <label>Название<input name="name" required value="${esc(p.name)}"></label><label>Сорт<input name="variety" value="${esc(p.variety)}"></label>
 <label>Где стоит<select name="location">${locations(p.location).map(l=>`<option ${p.location===l?'selected':''}>${esc(l)}</option>`).join('')}</select></label>
 <label>Диаметр горшка, см<input type="number" name="pot" value="${esc(p.pot)}"></label>
 ${intervalsForm(p.intervals)}<label class="switch">Напоминать об этом растении<input type="checkbox" name="notify" ${p.notify!==false?'checked':''}></label><fieldset class="card"><legend>О чём напоминать</legend>${Object.entries(TYPES).map(([k,t])=>`<label class="switch">${t.name}<input type="checkbox" name="n_${k}" ${p.mute.includes(k)?'':'checked'}></label>`).join('')}</fieldset><button class="btn">Сохранить</button><button type="button" class="btn danger" data-act="remove">Удалить растение</button></form>`;
 return backBar(lib?`<a class="round" href="#plant/${lib.id}" aria-label="Справка">${icon('info')}</a>`:'')+pic(p,'big')+(lib&&!p.photos.length?`<p class="credit" data-credit="${lib.id}"></p>`:'')+
 `<h1>${esc(p.name)}</h1>${p.variety?`<p class="sub">${esc(p.variety)}</p>`:''}${lib?`<p class="latin">${esc(lib.latin)}</p>`:''}<p class="sub"><span class="st ${st[0]}">${st[1]}</span> · ${esc(p.location)} · с ${fmtDate(p.added,1)}${p.age?' · возраст '+esc(p.age):''}${p.pot?' · горшок '+esc(p.pot)+' см':''}</p>`+
 chips([['care','Уход'],['history','История'],['notes','Заметки'],['photo','Фото'],...(canHarvest(p)?[['harvest','Урожай']]:[]),['edit','Настройки']],myTab,'mytab')+body;
}
/* будущие задачи на диапазон дат */
function plan(from,to){
 const map={};
 for(const p of MY)for(const s of tasksOf(p,S.region)){
  if(!S.types[s.type])continue;
  let d=day0(s.due);if(d<day0(new Date()))d=day0(new Date());
  for(let i=0;i<400&&d<=to;i++){
   const k=factor(s.type,p.cat,p.profile,d,S.region);
   if(!k){d=nextActive(s.type,p.cat,p.profile,d,S.region);if(!d)break;continue}
   if(d>=from)(map[iso(d)]=map[iso(d)]||[]).push({p,type:s.type});
   d=addDays(d,Math.max(1,Math.round(p.intervals[s.type]*k*adjust(p,s.type,d).k)));
  }
 }
 return map;
}
function vCal(){
 const y=calMonth.getFullYear(),m=calMonth.getMonth(),first=new Date(y,m,1,12),days=new Date(y,m+1,0).getDate(),map=plan(first,new Date(y,m,days,12));
 const off=(first.getDay()+6)%7;let cells='';
 for(let i=0;i<off;i++)cells+='<span></span>';
 for(let n=1;n<=days;n++){const d=new Date(y,m,n,12),k=iso(d),ev=map[k]||[];cells+=`<button class="day ${k===iso(new Date())?'today':''} ${k===iso(calSel)?'sel':''}" data-act="day" data-v="${k}">${n}<i>${[...new Set(ev.map(e=>e.type))].slice(0,4).map(t=>`<u style="background:${TYPES[t].color}"></u>`).join('')}</i></button>`}
 const sel=(calMode==='month'?map:plan(calSel,calSel))[iso(calSel)]||[];
 const mon=addDays(calSel,-((calSel.getDay()+6)%7)),wmap=calMode==='week'?plan(mon,addDays(mon,6)):{};
 const week=`<div class="card"><div class="calhead"><button class="round" data-act="week" data-v="-7" aria-label="Назад">‹</button><b>${fmtDate(mon)} – ${fmtDate(addDays(mon,6))}</b><button class="round" data-act="week" data-v="7" aria-label="Вперёд">›</button></div>${[0,1,2,3,4,5,6].map(i=>{const d=addDays(mon,i),ev=wmap[iso(d)]||[];return`<button class="wday ${iso(d)===iso(calSel)?'sel':''}" data-act="day" data-v="${iso(d)}"><b>${d.toLocaleDateString('ru-RU',{weekday:'short',day:'numeric'})}</b><span>${ev.length?ev.map(e=>`<u style="background:${TYPES[e.type].color}"></u>${esc(e.p.name)}`).join(' · '):'—'}</span></button>`}).join('')}</div>`;
 return head('Календарь','Планирование наперёд')+chips([['week','Неделя'],['month','Месяц']],calMode,'calmode')+(calMode==='week'?week:`<div class="card"><div class="calhead"><button class="round" data-act="month" data-v="-1" aria-label="Назад">‹</button><b>${MONTHS[m]} ${y}</b><button class="round" data-act="month" data-v="1" aria-label="Вперёд">›</button></div><div class="cal">${['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(d=>`<small>${d}</small>`).join('')}${cells}</div><div class="legend">${Object.values(TYPES).map(t=>`<span><u style="background:${t.color}"></u>${t.name}</span>`).join('')}</div></div>`)+`<h2>${fmtDate(calSel)}</h2><div class="card">${sel.length?sel.map(e=>`<a class="line" href="#my/${encodeURIComponent(e.p.uid)}"><span><u style="background:${TYPES[e.type].color}"></u>${esc(e.p.name)}</span><small>${TYPES[e.type].name}</small></a>`).join(''):'Задач нет'}</div><button class="btn ghost" data-act="ics">Добавить в календарь телефона (.ics)</button><p class="hint">Файл на 60 дней вперёд. Напоминания из календаря приходят, даже когда приложение закрыто.</p>`;
}
let guideTab='diag',gq='';
function diagList(){const words=gq.toLowerCase().replace(/ё/g,'е').split(/\s+/).filter(w=>w.length>2).map(w=>w.slice(0,5));
 const score=t=>words.filter(w=>t.toLowerCase().replace(/ё/g,'е').includes(w)).length;
 const rank=l=>!words.length?l.map(x=>x[0]):l.map(x=>[x[0],score(x[1])]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
 const spot={yellow:'<path d="M20 4C40 20 36 44 20 54C4 44 0 20 20 4Z" fill="#d6c341"/>'};
 const leafPic=k=>{const base=k==='pale'?'#b9d49a':k==='yellow'?'#d6c341':'#4f8a55',m={veins:'<path d="M20 12V50M20 24L9 16M20 24L31 16M20 36L8 29M20 36L32 29" stroke="#2f6b3a" stroke-width="2.5"/>',tips:'<path d="M20 4C28 10 30 14 31 17L9 17C11 12 14 8 20 4Z" fill="#8a5a2b"/>',spots:'<g fill="#6b3f22" stroke="#e0c84a" stroke-width="2.5"><circle cx="15" cy="22" r="4"/><circle cx="25" cy="37" r="5"/></g>',powder:'<g fill="#fff" opacity=".85"><circle cx="14" cy="22" r="5"/><circle cx="24" cy="30" r="6"/><circle cx="18" cy="41" r="4"/></g>',mold:'<g fill="#8d8d86"><circle cx="22" cy="34" r="9"/><circle cx="15" cy="40" r="6"/></g>',holes:'<g fill="var(--bg)"><circle cx="13" cy="24" r="4"/><circle cx="27" cy="34" r="5"/></g>'}[k]||'';return`<svg class="leafpic" viewBox="0 0 40 58"><path d="M20 4C40 20 36 44 20 54C4 44 0 20 20 4Z" fill="${k==='veins'?'#d9d266':base}"/>${m}</svg>`};
 const probs=rank(PROBLEMS.map(x=>[x,x[0]+' '+x[2]+' '+x[3]])),pests=rank(Object.values(PESTS).map(x=>[x,x[0]+' '+x[1]]));
 return(probs.length?'<h2>Симптомы</h2>':'')+probs.map(x=>`<details class="card"><summary>${leafPic(x[5])}<span><b>${x[0]}</b><small>${x[1]}</small></span></summary>${wikiPic(PROBLEM_WIKI[x[0]])}<p><b>Причины:</b> ${x[3]}</p><p><b>Что делать:</b> ${x[4]}</p></details>`).join('')+(pests.length?'<h2>Вредители</h2>':'')+pests.map(x=>`<details class="card"><summary><span><b>${x[0]}</b><small>${x[1]}</small></span></summary>${wikiPic(PEST_WIKI[Object.keys(PESTS).find(k=>PESTS[k]===x)])}<p>${x[2]}</p></details>`).join('')+(!probs.length&&!pests.length?'<div class="card empty">Ничего не найдено. Попробуйте другие слова.</div>':'')}
const textCards=l=>l.map(([t,b])=>`<div class="card"><b>${t}</b><p class="pre">${b}</p></div>`).join('');
function phAdvice(ph,type){
 if(!ph)return'';
 if(ph>7.5)return'Щелочная почва: вносите кислый торф или серу, не известкуйте.';
 if(ph>=5.6)return'Подходит большинству культур, известковать не нужно. Для рододендронов и пиериса подкислите.';
 const base=ph<4.5?500:ph<5.1?400:300,g=Math.round(base*{sand:.7,light:1,heavy:1.3}[type]/10)*10;
 return`Кислая почва. Ориентировочно ${g} г доломитовой муки на м² под перекопку, повторный замер через год. Не под «кислолюбы».`;
}
function vGuide(){
 let b='';
 if(guideTab==='diag')b=`<a class="btn" href="#doctor">Что с растением? Ответить на вопросы</a><input id="gq" type="search" placeholder="Опишите: пожелтели листья, белый налёт…" value="${esc(gq)}"><div id="gres">${diagList()}</div>`;
 if(guideTab==='soil')b=`<div class="card"><b>Калькулятор раскисления</b><label>pH по тесту<input id="ph" type="number" step="0.1" min="3" max="9" placeholder="5.0"></label><label>Почва<select id="phsoil"><option value="light">Лёгкий/средний суглинок</option><option value="heavy">Тяжёлый суглинок, глина</option><option value="sand">Супесь</option></select></label><p id="phres" class="hint">Введите pH</p></div>`+textCards(SOILS);
 if(guideTab==='calc')b=calcView();
 if(guideTab==='month')b=MONTHS.map((_,i)=>monthCard((i+new Date().getMonth())%12)).join('')+'<p class="hint">Сроки для средней полосы: на юге на 2–4 недели раньше, севернее позже.</p>';
 if(guideTab==='fert')b=textCards(FERT)+'<p class="hint">Дозы берите с упаковки удобрения.</p>';
 return head('Справочник','')+chips([['diag','Диагностика'],['soil','Почвы'],['fert','Удобрения'],['month','Дела по месяцам'],['calc','Калькуляторы']],guideTab,'gtab')+b;
}
function vSettings(){
 const sel=(k,opts)=>`<select data-set="${k}">${opts.map(([v,n])=>`<option value="${v}" ${String(S[k])===String(v)?'selected':''}>${n}</option>`).join('')}</select>`;
 const hours=[...Array(24)].map((_,i)=>[i,i+':00']);
 return backBar()+`<h1>Настройки</h1><div class="card"><label>Тема${sel('theme',[['dark','Тёмное стекло'],['light','Светлая']])}</label><label>Регион${sel('region',Object.entries(REGIONS).map(([k,r])=>[k,r.name]))}</label><label class="switch">Крупный шрифт<input type="checkbox" data-set="big" ${S.big?'checked':''}></label><label class="switch">Звук «бульканья»<input type="checkbox" data-set="sound" ${S.sound?'checked':''}></label></div>
 <h2>Фотографии растений</h2><div class="card"><label class="switch">Настоящие фото из Википедии<input type="checkbox" data-set="wiki" ${S.wiki?'checked':''}></label><button class="btn ghost" data-act="allphotos">Скачать все фото для офлайна</button><button class="btn ghost" data-act="alltext">Скачать описания из Википедии</button><p class="hint" id="photoprog">Без скачивания сохраняются только те фото, которые вы уже открывали. Свои снимки: папка assets/photos.</p></div>
 <h2>Онлайн-сервисы</h2><form class="card" id="keyform"><label>Ключ Perenual<input name="perenual" type="password" autocomplete="off" value="${esc(S.keys.perenual)}"></label><p class="hint">Зарегистрируйтесь на <a href="https://perenual.com/subscription-api-pricing" target="_blank" rel="noopener">perenual.com</a>. Бесплатно: 100 запросов в день, часть базы, для некоммерческого использования.</p><label>Ключ Pl@ntNet<input name="plantnet" type="password" autocomplete="off" value="${esc(S.keys.plantnet)}"></label><p class="hint">На <a href="https://my.plantnet.org/" target="_blank" rel="noopener">my.plantnet.org</a> в настройках ключа включите «Expose my API key» и добавьте в Authorized domains адрес ${esc(location.origin)}</p><button class="btn">Сохранить ключи</button><p class="hint">Ключи остаются на этом устройстве и не попадают в копию данных. Тексты для перевода отправляются сервису MyMemory, если в браузере нет своего переводчика.</p></form>
 <h2>Погода</h2><div class="card"><p>${S.city?'Город: '+esc(S.city.name)+(S.city.region?', '+esc(S.city.region):''):'Город не выбран'}</p><form id="cityform"><label>Найти город<input name="city" placeholder="Казань" required></label><button class="btn ghost">Найти</button></form><div id="cities"></div>${S.city?'<button class="btn ghost" data-act="nocity">Отключить погоду</button>':''}<p class="hint">Для прогноза название и координаты города отправляются сервису Open-Meteo.com. Бесплатный доступ рассчитан на некоммерческое использование.</p></div>
 <h2>Уведомления</h2><div class="card"><label class="switch">Включить<input type="checkbox" data-set="notify" ${S.notify?'checked':''}></label><label>Когда${sel('time',[['morning','Утром'],['evening','Вечером'],['both','Утром и вечером']])}</label><label>Тихие часы с${sel('quietFrom',hours)}</label><label>до${sel('quietTo',hours)}</label>${Object.entries(TYPES).map(([k,t])=>`<label class="switch">${t.name}<input type="checkbox" data-type-toggle="${k}" ${S.types[k]?'checked':''}></label>`).join('')}<p class="hint">Приложение без сервера: уведомление появится, пока оно открыто или свёрнуто, а в установленной версии на Android — иногда и в фоне. Для гарантированных напоминаний экспортируйте .ics из календаря. На iPhone сначала «Поделиться → На экран „Домой“».</p></div>
 <h2>Умное расписание</h2><div class="card"><label class="switch">Учитывать горшок, окно и жару<input type="checkbox" data-set="smart" ${S.smart?'checked':''}></label><label class="switch">Дома включено отопление в холода<input type="checkbox" data-set="heating" ${S.heating?'checked':''}></label><label class="switch">Дождь засчитывать как полив в саду<input type="checkbox" data-set="autoRain" ${S.autoRain?'checked':''}></label></div>
 <h2>Telegram и наклейки</h2><div class="card"><button class="btn ghost" data-act="bot">Файл для Telegram-бота</button><a class="btn ghost" href="#qr">QR-наклейки на горшки</a><p class="hint">Бот напоминает, даже когда приложение закрыто. Настройка описана в руководстве.</p></div>
 ${roomsCard()}
 <h2>Копия данных</h2><div class="card"><button class="btn" data-act="export">Экспорт в JSON</button><label class="btn ghost filebtn">Импорт из JSON<input type="file" id="import" accept=".json,application/json"></label></div>`;
}

/* ---------- маршруты ---------- */
function render(keep=true){
 let [r,a]=location.hash.slice(1).split('/'),y=scrollY;
 if(!S.onboarded&&!MY.length&&(!r||r==='today'))r='start';
 const id=a?decodeURIComponent(a):'';
 view.innerHTML=({my:()=>id?vMine(id):vMy(),library:vLib,plant:()=>vPlant(id),add:()=>vAdd(id),calendar:vCal,guide:vGuide,pick:vPick,stats:vStats,online:()=>Perenual.view(),start:vStart,bulk:vBulk,qr:vQr,doctor:()=>vDoctor(id),trip:vTrip,shared:()=>vShared(id),identify:()=>Ident.view(),settings:vSettings}[r]||vToday)();
 const tab=['plant','online','identify','pick'].includes(r)?'library':r==='add'?'my':r||'today';
 document.querySelectorAll('nav a').forEach(x=>x.classList.toggle('on',x.dataset.tab===tab));
 view.querySelectorAll('form.calc').forEach(calc);Liquid.mount(view);view.querySelectorAll('details').forEach(d=>d.ontoggle=()=>{if(d.open)Photos.mount(d)});Photos.mount(view);view.querySelectorAll('[data-wiki]').forEach(b=>Wiki.fill(b));if(tab==='today')Weather.load();scrollTo(0,keep?y:0);
}
addEventListener('hashchange',()=>{myTab='care';docPath=['start'];libMax=40;render(false)});
function download(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function exportICS(){
 const map=plan(day0(new Date()),addDays(new Date(),60)),stamp=new Date().toISOString().replace(/[-:]|\.\d+/g,'');
 const h=S.time==='evening'?19:9,clean=s=>String(s).replace(/[\\;,]/g,' ').replace(/\s+/g,' ');
 let out=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//PlantGlass//RU'];
 for(const [d,ev] of Object.entries(map))ev.forEach((e,i)=>{if(e.p.notify===false||e.p.mute.includes(e.type))return;const day=d.replace(/-/g,'');out.push('BEGIN:VEVENT',`UID:${day}-${i}-${e.p.uid}-${e.type}@plantglass`,`DTSTAMP:${stamp}`,`DTSTART:${day}T${String(h).padStart(2,'0')}0000`,'DURATION:PT15M',`SUMMARY:${TYPES[e.type].name}: ${clean(e.p.name)}`,'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Уход за растением','TRIGGER:PT0M','END:VALARM','END:VEVENT')});
 out.push('END:VCALENDAR');download('plant-glass.ics',out.join('\r\n'),'text/calendar');
}
/* копируем только известные поля с проверкой типов */
function sanitize(x){
 if(!x||typeof x.name!=='string'||typeof x.uid!=='string')return null;
 const date=d=>!isNaN(new Date(d))?d:iso(new Date()),str=v=>typeof v==='string'?v.slice(0,200):'',arr=v=>Array.isArray(v)?v:[],num=v=>v==null||v===''||isNaN(+v)?null:+v;
 const keys=Object.keys(TYPES);
 return{uid:x.uid.replace(/[^\w-]/g,''),libId:str(x.libId),name:str(x.name),variety:str(x.variety),cat:x.cat==='out'?'out':'in',profile:PROFILES[x.profile]?x.profile:'tropic',art:str(x.art)||'broad',latin:str(x.latin),location:str(x.location),added:date(x.added),age:str(x.age),pot:num(x.pot),notify:x.notify!==false,mute:arr(x.mute).filter(k=>TYPES[k]),harvest:arr(x.harvest).filter(h=>h&&num(h.kg)>0).map(h=>({d:date(h.d),kg:num(h.kg)})),wet:num(x.wet)||0,early:num(x.early)||0,
  intervals:Object.fromEntries(keys.map(k=>[k,Math.max(0,Math.min(3650,num(x.intervals?.[k])||0))])),
  last:Object.fromEntries(keys.filter(k=>x.last?.[k]).map(k=>[k,date(x.last[k])])),snooze:Object.fromEntries(keys.filter(k=>x.snooze?.[k]).map(k=>[k,date(x.snooze[k])])),
  history:arr(x.history).filter(e=>e&&TYPES[e.t]).map(e=>({t:e.t,d:date(e.d),...(e.rain?{rain:true}:{})})),notes:arr(x.notes).filter(Boolean).map(n=>({d:date(n.d),text:String(n.text??'').slice(0,4000)})),
  growth:arr(x.growth).filter(Boolean).map(g=>({d:date(g.d),h:num(g.h),n:num(g.n)})),photos:arr(x.photos).filter(f=>f&&safeImg(f.img)).map(f=>({d:date(f.d),img:f.img}))};
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-act]');if(!b)return;
 const act=b.dataset.act,v=b.dataset.v,sw=b.closest('.swipe'),uid=decodeURIComponent(location.hash.split('/')[1]||'');
 if(act==='back'){history.length>1?history.back():location.hash='today'}
 else if(act==='more'){libMax+=40;document.getElementById('libres').innerHTML=libCards();Photos.mount(view)}
 else if(act==='fav'){const i=b.dataset.id;S.fav=S.fav.includes(i)?S.fav.filter(x=>x!==i):[...S.fav,i];Store.save(S);render()}
 else if(act==='pick'){pickA[b.dataset.k]=v;render()}
 else if(act==='calmode'){calMode=v;calSel=day0(new Date());calMonth=calSel;render()}
 else if(act==='week'){calSel=addDays(calSel,+v);calMonth=calSel;render()}
 else if(act==='allphotos'){
  const out=()=>document.getElementById('photoprog');b.disabled=true;
  try{const n=await Photos.downloadAll((d,all,got)=>{if(out())out().textContent=`Загружаю: ${d} из ${all}, фото: ${got}`});if(out())out().textContent=`Готово: сохранено ${n} фото`}
  catch(err){if(out())out().textContent='Не удалось: проверьте интернет и повторите позже'}b.disabled=false}
 else if(act==='alltext'){const out=()=>document.getElementById('photoprog');b.disabled=true;const n=await Wiki.downloadAll((d,all,got)=>{if(out())out().textContent=`Описания: ${d} из ${all}, получено ${got}`});if(out())out().textContent=`Готово: ${n} описаний`;b.disabled=false}
 else if(act==='pefind'){const p=byId(b.dataset.id);Tr.prepare();location.hash='online';if(S.keys.perenual)Perenual.search(Photos.title(p.latin));else Perenual.q=Photos.title(p.latin)}
 else if(act==='peopen'){Tr.prepare();Perenual.open(b.dataset.id)}
 else if(act==='peadd'){const c=Perenual.card;prefill={name:c.name,cat:c.indoor?'in':'out',water:{frequent:4,average:7,minimum:14,none:30}[c.watering.toLowerCase()]||7};location.hash='add'}
 else if(act==='idadd'){const r=Ident.res[+b.dataset.i],lib=r.exact?r.lib:'';prefill={name:lib?byId(lib).name:r.name,lib,photo:Ident.photo};location.hash=lib?'add/'+lib:'add'}
 else if(act==='step'){startStep++;render(false)}
 else if(act==='theme'){S.theme=v;Store.save(S);applyTheme();render()}
 else if(act==='skipstart'){S.onboarded=true;Store.save(S);location.hash='today';render(false)}
 else if(act==='bulkadd'){
  if(!picked.size)return toast('Отметьте хотя бы одно растение');b.disabled=true;
  for(const id of picked){const p=newPlant(byId(id));await save(p);MY.push(p)}
  toast('Добавлено растений: '+picked.size);picked.clear();pickQ='';S.onboarded=true;Store.save(S);navigator.storage?.persist?.();
  if(location.hash==='#my')render();else location.hash='my'}
 else if(act==='accept'||act==='dismiss'){const p=mine(b.dataset.uid);if(act==='accept'){p.intervals.water=+v;toast('Интервал изменён')}p.wet=p.early=0;await save(p);render()}
 else if(act==='wet'){const p=mine(uid);p.wet=(p.wet||0)+1;p.early=0;p.snooze.water=iso(addDays(new Date(),2));await save(p);toast('Отложено на 2 дня');render()}
 else if(act==='doc'){docPath.push(v);render(false)}
 else if(act==='docback'){docPath.pop();render()}
 else if(act==='docsave'){const p=mine(uid);p.notes.unshift({d:iso(new Date()),text:'Диагностика: '+v});await save(p);toast('Записано в заметки')}
 else if(act==='delroom'){S.rooms.splice(+v,1);Store.save(S);render()}
 else if(act==='tripshare'||act==='sharemine'){
  const data=act==='tripshare'?{text:tripMemo(tripData())}:{title:mine(uid).name,url:shareLink(mine(uid))};
  try{if(navigator.share)await navigator.share(data);else{await navigator.clipboard.writeText(data.text||data.url);toast('Скопировано')}}catch(err){if(err.name!=='AbortError')toast('Не удалось поделиться')}}
 else if(act==='takeshared'){const s=readShared(uid);if(!s)return;
  const lib=byId(s.lib)||{id:'',cat:s.cat,profile:s.cat==='out'?'peren':'tropic',art:'broad',latin:''};
  const p=newPlant({...lib,name:s.name},{variety:s.variety,intervals:s.intervals});await save(p);MY.push(p);S.onboarded=true;Store.save(S);location.replace('#my/'+p.uid);toast('Растение добавлено')}
 else if(act==='bot'){MY.length?exportBot():toast('Сначала добавьте растения')}
 else if(act==='print')print()
 else if(act==='nocity'){S.city=null;Weather.data=null;Store.save(S);render()}
 else if(act==='city'){S.city=JSON.parse(b.dataset.c);S.region=regionFor(S.city.lat,S.city.lon);if(!MY.length&&!S.onboarded)startStep=2;Weather.data=null;Weather.tried=0;Store.save(S);toast('Город сохранён. Регион: '+REGIONS[S.region].name);render();Weather.load(true)}
 else if(act==='waterall'||act==='rain'||act==='waterroom'){
  const list=act==='waterroom'?MY.filter(p=>p.location===myLoc&&p.intervals.water):act==='rain'?MY.filter(p=>p.cat==='out'&&taskState(p,'water',S.region)?.days<=1):todayTasks().filter(x=>x.s.type==='water'&&x.s.days<=0).map(x=>x.p);
  const before=list.map(p=>JSON.stringify(p));
  for(const p of list){p.last.water=iso(new Date());delete p.snooze.water;p.history.unshift({t:'water',d:new Date().toISOString()});await save(p)}
  if(S.sound)bubbleSound();render();
  toast('Полито растений: '+list.length,async()=>{for(const j of before){const o=JSON.parse(j);MY[MY.findIndex(x=>x.uid===o.uid)]=o;await save(o)}})
 }
 else if(act==='do')doCare(sw.dataset.uid,sw.dataset.type);
 else if(act==='snooze')snooze(sw.dataset.uid,sw.dataset.type);
 else if(act==='doMine')doCare(uid,b.dataset.type);
 else if(act==='myf'){myF=v;render()}else if(act==='libcat'){libF.cat=v;libMax=40;render()}else if(act==='mytab'){myTab=v;render()}else if(act==='gtab'){guideTab=v;render()}
 else if(act==='month'){calMonth=new Date(calMonth.getFullYear(),calMonth.getMonth()+ +v,1,12);calSel=calMonth;render()}
 else if(act==='day'){calSel=day0(v+'T12:00');render()}
 else if(act==='ics'){MY.length?exportICS():toast('Сначала добавьте растения')}
 else if(act==='export')backup();
 else if(act==='share'){const url=location.href.split('#')[0]+'#plant/'+b.dataset.id;try{if(navigator.share)await navigator.share({title:byId(b.dataset.id).name,url});else{await navigator.clipboard.writeText(url);toast('Ссылка скопирована')}}catch(err){}}
 else if(act==='remove'){if(confirm('Удалить растение вместе с историей и фото?')){await Store.del(uid);MY=MY.filter(p=>p.uid!==uid);location.hash='my'}}
 else if(act==='timelapse'){const p=mine(uid),img=view.querySelector('.pic.big');let i=0;scrollTo({top:0});const t=setInterval(()=>{if(!img.isConnected||i>=p.photos.length)return clearInterval(t);img.innerHTML=`<img src="${p.photos[i++].img}" alt="">`},700)}
});
document.addEventListener('input',e=>{const t=e.target;
 if(t.closest('form.calc'))calc(t.closest('form.calc'));
 if(t.id==='bulkq'){pickQ=t.value;document.getElementById('bulklist').innerHTML=checkList()}
 if(t.id==='q'){libF.q=t.value;libMax=40;document.getElementById('libres').innerHTML=libCards();Photos.mount(view)}
 if(t.id==='gq'){gq=t.value;document.getElementById('gres').innerHTML=diagList()}
 if(t.id==='ph'||t.id==='phsoil')document.getElementById('phres').textContent=phAdvice(parseFloat(document.getElementById('ph').value),document.getElementById('phsoil').value)||'Введите pH';
});
document.addEventListener('change',async e=>{const t=e.target,uid=decodeURIComponent(location.hash.split('/')[1]||'');
 if(t.dataset.trip){trip[t.dataset.trip]=t.value;render()}
 if(t.dataset.bulk){t.checked?picked.add(t.dataset.bulk):picked.delete(t.dataset.bulk);document.getElementById('bulkn').textContent=picked.size}
 if(t.id==='idphoto'&&t.files[0])Ident.run(t.files[0]);
 if(t.id==='myloc'){myLoc=t.value;render()}
 if(t.dataset.todo){S.todo[t.dataset.todo]=t.checked;Store.save(S)}
 if(t.dataset.filter){libF[t.dataset.filter]=t.value;libMax=40;document.getElementById('libres').innerHTML=libCards();Photos.mount(view)}
 if(t.dataset.set){const k=t.dataset.set;S[k]=t.type==='checkbox'?t.checked:k.startsWith('quiet')?+t.value:t.value;
  if(k==='notify'&&t.checked){const ok='Notification'in window&&await Notification.requestPermission()==='granted';if(!ok){S.notify=t.checked=false;toast('Браузер не разрешил уведомления')}}
  Store.save(S);applyTheme();remind()}
 if(t.dataset.typeToggle){S.types[t.dataset.typeToggle]=t.checked;Store.save(S)}
 if(t.id==='morephoto'&&t.files[0]){try{const p=mine(uid);p.photos.push({d:iso(new Date()),img:await readPhoto(t.files[0])});await save(p);render()}catch(err){toast('Не удалось прочитать фото')}}
 if(t.id==='import'&&t.files[0]){try{const d=JSON.parse(await t.files[0].text());if(d.app!=='plant-glass'||!Array.isArray(d.plants))throw 0;const list=d.plants.map(sanitize).filter(Boolean);if(!confirm(`Импортировать ${list.length} растений? Совпадающие будут заменены.`))return;for(const p of list)await save(p);MY=await Store.all();if(Array.isArray(d.fav)){S.fav=d.fav.filter(x=>byId(x));Store.save(S)}if(Array.isArray(d.rooms)){S.rooms=d.rooms.map(x=>String(x).slice(0,40));Store.save(S)}toast('Импортировано: '+list.length);location.hash='my'}catch(err){toast('Это не файл копии Plant Glass')}t.value=''}
});
document.addEventListener('submit',async e=>{e.preventDefault();const f=e.target,d=new FormData(f),uid=decodeURIComponent(location.hash.split('/')[1]||'');
 const intervals=()=>Object.fromEntries(Object.keys(TYPES).map(k=>[k,Math.max(0,+d.get('i_'+k)||0)]));
 if(f.id==='addform'){
  const lib=byId(f.dataset.lib),acquired=d.get('acquired')||iso(new Date()),today=iso(new Date());
  const photos=[],file=d.get('photo');if(file&&file.size){try{photos.push({d:today,img:await readPhoto(file)})}catch(err){toast('Фото не удалось прочитать')}}
  if(!photos.length&&prefill?.photo&&(!lib||prefill.lib===lib.id))photos.push({d:today,img:prefill.photo});
  const cat=lib?lib.cat:d.get('cat');
  const p={uid:'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),libId:lib?lib.id:'',name:d.get('name').trim()||'Растение',variety:d.get('variety'),cat,profile:lib?lib.profile:cat==='out'?'peren':'tropic',art:lib?lib.art:'broad',latin:lib?lib.latin:'',location:d.get('location'),added:acquired,age:d.get('age'),pot:d.get('pot'),notify:true,intervals:intervals(),
   last:Object.fromEntries(Object.keys(TYPES).map(k=>[k,k==='water'?d.get('lastWater')||today:today])),snooze:{},history:[],notes:[],growth:[],photos,mute:[],harvest:[]};
  await save(p);MY.push(p);prefill=null;navigator.storage?.persist?.();location.replace('#my/'+p.uid);toast('Растение добавлено');
 }
 if(f.id==='roomform'){const r=d.get('room').trim();if(r&&!locations().includes(r)){S.rooms.push(r);Store.save(S)}render();return}
 if(f.id==='peform'){Tr.prepare();Perenual.search(d.get('q').trim());return}
 if(f.id==='keyform'){S.keys={perenual:d.get('perenual').trim(),plantnet:d.get('plantnet').trim()};Store.save(S);toast('Ключи сохранены');return}
 if(f.id==='cityform'){const box=document.getElementById('cities');box.textContent='Ищем…';try{const l=await Weather.find(d.get('city'));box.innerHTML=l.length?l.map(c=>`<button class="btn ghost" data-act="city" data-c="${esc(JSON.stringify(c))}">${esc(c.name)}, ${esc(c.region)}</button>`).join(''):'Город не найден'}catch(err){box.textContent='Нет связи с сервисом погоды'}return}
 const p=mine(uid);if(!p)return;
 if(f.id==='editform'){Object.assign(p,{name:d.get('name').trim()||p.name,variety:d.get('variety'),location:d.get('location'),pot:d.get('pot'),notify:d.has('notify'),mute:Object.keys(TYPES).filter(k=>!d.has('n_'+k)),intervals:intervals()});await save(p);myTab='care';render();toast('Сохранено')}
 if(f.id==='harvestform'){const kg=+d.get('kg');if(kg>0){p.harvest.unshift({d:iso(new Date()),kg});await save(p);render()}}
 if(f.id==='noteform'){p.notes.unshift({d:iso(new Date()),text:d.get('text')});await save(p);render()}
 if(f.id==='growform'){const n=v=>v===''?null:+v;if(d.get('h')===''&&d.get('n')==='')return;p.growth.push({d:new Date().toISOString(),h:n(d.get('h')),n:n(d.get('n'))});await save(p);render()}
});
/* свайп вправо = сделано */
let drag=null;
view.addEventListener('pointerdown',e=>{const s=e.target.closest('.swipe');if(s&&!e.target.closest('button'))drag={s,c:s.querySelector('.task'),x:e.clientX,y:e.clientY,dx:0}});
addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x;if(Math.abs(e.clientY-drag.y)>Math.abs(dx)&&!drag.dx)return drag=null;if(dx>8){drag.dx=dx;drag.s.classList.add('dragging');drag.c.style.transform=`translateX(${Math.min(dx,180)}px)`}});
const endDrag=cancel=>{if(!drag)return;const{s,c,dx}=drag;drag=null;c.style.transform='';s.classList.remove('dragging');if(dx>8){const stop=ev=>{ev.preventDefault();ev.stopPropagation()};view.addEventListener('click',stop,{capture:true,once:true});setTimeout(()=>view.removeEventListener('click',stop,true),50)}if(!cancel&&dx>110)doCare(s.dataset.uid,s.dataset.type)};
addEventListener('pointerup',()=>endDrag());addEventListener('pointercancel',()=>endDrag(true));

/* ---------- уведомления ---------- */
function quiet(h){const a=S.quietFrom,b=S.quietTo;return a>b?h>=a||h<b:h>=a&&h<b}
async function remind(){
 if(!S.notify||!('Notification'in window)||Notification.permission!=='granted')return;
 const now=new Date(),h=now.getHours();if(quiet(h))return;
 const slots=S.time==='both'?[[8,'m'],[18,'e']]:S.time==='evening'?[[18,'e']]:[[8,'m']];
 const slot=slots.filter(([s])=>h>=s).at(-1);if(!slot)return;
 const key=iso(now)+slot[1];try{if(localStorage.getItem('pg-last')===key)return}catch(e){}
 const list=todayTasks().filter(x=>x.p.notify!==false&&!x.p.mute.includes(x.s.type)&&x.s.days<=1);
 const extra=[];const sn=season(now,S.region);try{const was=localStorage.getItem('pg-season');if(was&&was!==sn)extra.push(SEASON_NEWS[sn])}catch(e){}
 if(now.getDay()===1)extra.push(...prepList().slice(0,2));
 try{localStorage.setItem('pg-season',sn)}catch(e){}
 if(!list.length&&!extra.length)return;
 const body=extra.concat(list.slice(0,5).map(x=>`${x.s.days<0?'Просрочено':x.s.days?'Завтра':'Сегодня'}: ${TYPES[x.s.type].name.toLowerCase()} — ${x.p.name}`)).join('\n');
 try{const reg=await navigator.serviceWorker?.getRegistration();const o={body,icon:'assets/icons/icon-192.png',tag:'pg'};if(reg)await reg.showNotification('Plant Glass',o);else new Notification('Plant Glass',o);localStorage.setItem('pg-last',key)}catch(e){}
}
function applyTheme(){document.documentElement.classList.toggle('big',!!S.big);document.documentElement.dataset.theme=S.theme;document.querySelector('meta[name=theme-color]').content=S.theme==='light'?'#f4f2ea':'#0a0f0a'}
(async()=>{
 applyTheme();
 document.querySelectorAll('nav a').forEach(a=>a.insertAdjacentHTML('afterbegin',icon(a.dataset.icon)));
 await Store.open();MY=(await Store.all()).map(sanitize).filter(Boolean);
 render();remind();setInterval(remind,6e5);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){render();remind()}});
 if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').then(async r=>{
  let asked=false;const offer=w=>{if(!navigator.serviceWorker.controller)return;const t=document.getElementById('update');t.hidden=false;t.querySelector('button').onclick=()=>{asked=true;w.postMessage('skip')}};
  if(r.waiting)offer(r.waiting);
  r.addEventListener('updatefound',()=>{const w=r.installing;w.addEventListener('statechange',()=>{if(w.state==='installed')offer(w)})});
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(asked)location.reload()});try{await r.periodicSync?.register('pg-care',{minInterval:432e5})}catch(e){}}).catch(()=>{});
})();
