'use strict';
/* ---------- погода: Open-Meteo, только если пользователь выбрал город ---------- */
const Weather={
 data:null,busy:false,tried:0,
 cache(){try{const c=JSON.parse(localStorage.getItem('pg-weather'));if(c&&S.city&&c.key===S.city.lat+','+S.city.lon)return c}catch(e){}return null},
 async load(force){
  if(!S.city||this.busy)return;const c=this.cache();if(c)this.data=c;
  if(!force&&((c&&Date.now()-c.at<108e5)||Date.now()-this.tried<6e4))return;
  this.busy=true;this.tried=Date.now();
  try{const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${+S.city.lat}&longitude=${+S.city.lon}&daily=temperature_2m_min,temperature_2m_max,precipitation_sum&timezone=auto&forecast_days=5&past_days=1`);
   if(!r.ok)throw 0;const d=(await r.json()).daily;
   this.data={key:S.city.lat+','+S.city.lon,at:Date.now(),days:d.time.map((t,i)=>({d:t,min:+d.temperature_2m_min[i],max:+d.temperature_2m_max[i],rain:+d.precipitation_sum[i]||0}))};
   try{localStorage.setItem('pg-weather',JSON.stringify(this.data))}catch(e){}
   await applyRain();
   if(!location.hash||location.hash==='#today')render();
  }catch(e){}finally{this.busy=false}
 },
 card(){
  if(!S.city)return`<a class="card tip" href="#settings">${icon('sun')}<div><b>Прогноз погоды для сада</b><p>Выберите город — предупредим о заморозках, жаре и дожде</p></div></a>`;
  const days=(this.data?.days||[]).filter(x=>x.d>=iso(new Date()));
  if(!days.length)return`<div class="card tip">${icon('sun')}<div><b>${esc(S.city.name)}</b><p>Прогноз пока недоступен</p></div></div>`;
  const f=v=>(v>0?'+':'')+Math.round(v)+'°',t=days[0],frost=days.find(x=>x.min<=2),hot=days.find(x=>x.max>=28),m=new Date().getMonth();
  const warn=[];
  if(frost&&m>=3&&m<=9)warn.push(`${frost.min<=0?'Заморозок':'Риск заморозка'} ${fmtDate(frost.d)}: ${f(frost.min)}. Укройте рассаду, занесите комнатные с балкона.`);
  if(t.min<=-15)warn.push('Сильный мороз: не открывайте окно рядом с растениями, отодвиньте их от стекла.');
  if(hot)warn.push(`Жара ${fmtDate(hot.d)}: ${f(hot.max)}. Поливайте утром или вечером, притените.`);
  const wet=t.rain>=5&&MY.some(p=>p.cat==='out'&&taskState(p,'water',S.region)?.days<=1);
  return`<div class="card"><b>${esc(S.city.name)}: ${f(t.min)}…${f(t.max)}</b><div class="forecast">${days.map(x=>`<span><small>${new Date(x.d+'T12:00').toLocaleDateString('ru-RU',{weekday:'short'})}</small><b>${f(x.max)}</b><small>${f(x.min)}</small><small>${x.rain>=1?Math.round(x.rain)+' мм':'—'}</small></span>`).join('')}</div>${warn.map(w=>`<p class="bad">${w}</p>`).join('')}${wet?'<button class="btn ghost" data-act="rain">Идёт дождь: отметить садовые политыми</button>':''}<small><a href="https://open-meteo.com/" target="_blank" rel="noopener">Погода: Open-Meteo.com</a></small></div>`;
 },
 async find(name){
  const r=await fetch('https://geocoding-api.open-meteo.com/v1/search?count=6&language=ru&name='+encodeURIComponent(name));if(!r.ok)throw 0;
  return((await r.json()).results||[]).map(x=>({name:String(x.name),region:String(x.admin1||x.country||''),lat:+x.latitude,lon:+x.longitude}));
 }
};
/* ---------- дела месяца и подсказки ---------- */
const monthCard=m=>`<details class="card"><summary><span><b>Дела в саду: ${MONTHS[m].toLowerCase()}</b><small>${MONTH_TASKS[m].length} дела для средней полосы</small></span></summary><ul class="todo">${MONTH_TASKS[m].map((t,i)=>{const k=new Date().getFullYear()+'-'+m+'-'+i;return`<li><label class="switch">${t}<input type="checkbox" data-todo="${k}" ${S.todo[k]?'checked':''}></label></li>`}).join('')}</ul></details>`;
function prepList(){
 return MY.flatMap(p=>{const s=taskState(p,'repot',S.region);return s&&!s.paused&&s.days>0&&s.days<=14?[`Пересадка «${p.name}» ${fmtDate(s.due)} — подготовьте грунт и горшок`]:[]});
}
const SEASON_NEWS={spring:'Весна: пора начинать подкормки и пересадку',summer:'Лето: увеличьте полив и притените растения',autumn:'Осень: сокращайте полив и заканчивайте подкормки',winter:'Зима: поливайте реже, подкормки на паузе'};
/* ---------- подбор растения ---------- */
let pickA={place:'in',light:'mid',time:'low',pets:'no'};
const PICK=[['place','Где будет расти?',[['in','Дома'],['out','В саду']]],['light','Сколько света?',[['sun','Много солнца'],['mid','Рассеянный'],['shade','Мало']]],['time','Сколько времени на уход?',[['low','Мало'],['mid','Раз-два в неделю'],['high','Люблю возиться']]],['pets','Есть дети или животные?',[['yes','Да'],['no','Нет']]]];
function pickList(){
 const a=pickA;
 return PLANTS.filter(p=>p.cat===a.place&&(a.pets!=='yes'||petSafe(p))&&(a.time==='high'||p.dif<=(a.time==='low'?1:2))&&
  (a.light==='sun'?/солнц/i.test(p.light):a.light==='shade'?/(^|[ ,])тень|полутень/i.test(p.light):/рассеян|полутень/i.test(p.light)))
  .sort((x,y)=>a.time==='high'?y.dif-x.dif:y.w-x.w).slice(0,12);
}
function vPick(){
 const l=pickList();
 return backBar()+`<h1>Подбор растения</h1>`+PICK.map(([k,q,o])=>`<h2>${q}</h2><div class="chips">${o.map(([v,n])=>`<button class="chip ${pickA[k]===v?'on':''}" data-act="pick" data-k="${k}" data-v="${v}">${n}</button>`).join('')}</div>`).join('')+`<h2>Вам подойдут</h2>${l.length?`<div class="grid">${l.map(tileLib).join('')}</div>`:'<div class="card empty">Нет точного совпадения, измените ответы</div>'}${pickA.pets==='yes'?'<p class="hint">Показаны растения из списка нетоксичных для кошек организации ASPCA. Жевать любые растения всё равно не стоит давать.</p>':''}`;
}
/* ---------- калькуляторы ---------- */
function calcView(){
 return`<form class="card calc" data-calc="pot"><b>Горшок: грунт и полив</b><label>Диаметр, см<input name="d" type="number" min="5" max="100" value="17"></label><label>Высота, см<input name="h" type="number" min="5" max="100" value="15"></label><label>Смесь<select name="mix"><option value="uni">Универсальная</option><option value="succ">Для суккулентов</option><option value="bloom">Для цветущих</option></select></label><output class="pre"></output></form>
 <form class="card calc" data-calc="fert"><b>Разведение удобрения</b><label>Доза с упаковки, мл или г на 1 л<input name="dose" type="number" step="0.1" min="0" value="2"></label><label>Сколько раствора, л<input name="l" type="number" step="0.1" min="0" value="1.5"></label><label>Концентрация<select name="k"><option value="1">Полная</option><option value="0.5" selected>Половинная</option><option value="0.25">Четверть</option></select></label><output class="pre"></output></form>
 <form class="card calc" data-calc="bed"><b>Грядка: компост и мульча</b><label>Длина, м<input name="a" type="number" step="0.1" min="0" value="3"></label><label>Ширина, м<input name="b" type="number" step="0.1" min="0" value="1"></label><output class="pre"></output></form>`;
}
function calc(f){
 const v=n=>Math.max(0,parseFloat(f.elements[n].value)||0),out=f.querySelector('output');
 const r=x=>Math.round(x*10)/10;
 if(f.dataset.calc==='pot'){
  const vol=Math.PI*(v('d')/2)**2*v('h')*.8/1000,mix={uni:[['торф',.5],['перегной или компост',.3],['перлит',.2]],succ:[['универсальный грунт',.34],['пемза',.33],['крупный песок',.33]],bloom:[['дерновая земля',.4],['компост',.3],['торф',.2],['перлит',.1]]}[f.elements.mix.value];
  out.textContent=`Объём грунта ≈ ${r(vol)} л\n${mix.map(([n,k])=>`• ${n}: ${r(vol*k)} л`).join('\n')}\nОриентир на один полив: ${Math.round(vol*150)}–${Math.round(vol*250)} мл`;
 }
 if(f.dataset.calc==='fert')out.textContent=`Добавить ${r(v('dose')*v('l')*+f.elements.k.value)} мл (г) на ${v('l')} л воды`;
 if(f.dataset.calc==='bed'){const s=v('a')*v('b');out.textContent=`Площадь ${r(s)} м²\nКомпост: ${r(s*5)}–${r(s*10)} кг\nМульча слоем 6 см: ${Math.round(s*60)} л`}
}
/* ---------- статистика ---------- */
function vStats(){
 const h=MY.flatMap(p=>p.history.map(e=>({...e,p}))),days=new Set(h.map(e=>iso(e.d)));
 let streak=0;for(let d=days.has(iso(new Date()))?new Date():addDays(new Date(),-1);days.has(iso(d));d=addDays(d,-1))streak++;
 const month=h.filter(e=>diffDays(new Date(),e.d)<30);
 const weeks=[...Array(8)].map((_,i)=>h.filter(e=>Math.floor(diffDays(new Date(),e.d)/7)===7-i).length),max=Math.max(...weeks,1);
 const tox=MY.filter(p=>byId(p.libId)?.tox==='y');
 return backBar()+`<h1>Статистика</h1><div class="stats"><div class="card"><b>${MY.length}</b><small>растений</small></div><div class="card"><b>${month.length}</b><small>действий за 30 дней</small></div><div class="card"><b>${streak}</b><small>${plural(streak,'день','дня','дней')} подряд</small></div></div><div class="card"><b>Активность за 8 недель</b><div class="bars">${weeks.map(n=>`<span><small>${n||''}</small><i style="height:${n/max*80+2}px"></i></span>`).join('')}</div></div><div class="card">${Object.entries(TYPES).map(([k,t])=>`<div class="line"><span><u style="background:${t.color}"></u>${t.name}</span><small>${month.filter(e=>e.t===k).length}</small></div>`).join('')}</div>${tox.length?`<div class="card warn"><b>Токсичные в вашем саду</b><p>${tox.map(p=>esc(p.name)).join(', ')}</p></div>`:''}`;
}
