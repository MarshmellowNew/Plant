'use strict';
/* ---------- токсичность: что сверено со списком ASPCA (кошки) ---------- */
['Мята перечная','Душица (орегано)','Петрушка','Котовник'].forEach(n=>{const p=PLANTS.find(x=>x.name===n);if(p){p.tox='y';p.toxnote='Токсично для кошек и собак по данным ASPCA.'.replace(/\.$/,'')}});
const ASPCA_SAFE=new Set('Chlorophytum Chamaedorea Beaucarnea Peperomia Goeppertia Maranta Hypoestes Nephrolepis Echeveria Haworthiopsis Hoya Schlumbergera Rhipsalis Streptocarpus Camellia Sinningia Phalaenopsis Dendrobium Musa Pilea Fittonia Cissus Howea Petunia Antirrhinum Zinnia Sempervivum Phlox Tropaeolum Thymus Coreopsis Crataegus Rosa Cucurbita'.split(' '));
const petSafe=p=>p.tox==='n'&&(ASPCA_SAFE.has(p.latin.split(' ')[0])||/^Salvia (rosmarinus|officinalis)/.test(p.latin));

/* ---------- фото болезней и вредителей (статьи Википедии) ---------- */
const PEST_WIKI={aphid:'Aphid',mite:'Tetranychus urticae',scale:'Scale insect',mealy:'Mealybug',whitefly:'Whitefly',thrips:'Thrips',nema:'Root-knot nematode',springtail:'Springtail',gnat:'Sciaridae',slug:'Slug',sciarid:'Gryllotalpa gryllotalpa',colorado:'Colorado potato beetle',flea:'Flea beetle',wire:'Wireworm',cater:'Tortricidae',currant:'Cecidophyopsis ribis'};
const PROBLEM_WIKI={'Жёлтые листья, зелёные жилки':'Chlorosis','Бурые пятна с жёлтой каймой':'Leaf spot','Белый мучной налёт':'Powdery mildew','Серый пушистый налёт':'Botrytis cinerea','Вялые листья при влажном грунте':'Root rot','Фитофтороз':'Phytophthora infestans','Чёрная пятнистость роз':'Diplocarpon rosae','Вершинная гниль плодов':'Blossom end rot','Ржавчина':'Rust (fungus)','Мозаика':'Tobacco mosaic virus','Солнечный ожог':'Sunscald','Трещины коры (морозобоины)':'Frost crack'};
const wikiPic=t=>t?`<div class="pic photo-only" data-photo="x:${t}"></div><p class="credit" data-credit="x:${t}"></p>`:'';

/* ---------- «Что с растением?» ---------- */
const DOC={
 start:['Что вы заметили?',[['Листья желтеют','yellow'],['Листья сохнут или в пятнах','spots'],['Растение вянет','wilt'],['Налёт','coat'],['Насекомые, паутина, дыры','bugs'],['Не растёт или не цветёт','slow']]],
 yellow:['Какие листья желтеют?',[['Нижние, грунт мокрый','r:over'],['Нижние, грунт сухой','r:under'],['Молодые, жилки остаются зелёными','r:iron'],['Один-два старых, остальное в порядке','r:age']]],
 spots:['Как это выглядит?',[['Сохнут только кончики','r:dry'],['Бурые пятна с жёлтой каймой','r:fungus'],['Светлые пятна после яркого солнца','r:burn'],['Пёстрый мозаичный узор','r:virus']]],
 wilt:['Какой грунт?',[['Сухой','r:under'],['Мокрый, пахнет гнилью','r:rot'],['Нормальный, было холодно','r:cold']]],
 coat:['Где и какой налёт?',[['Белый мучной на листьях','r:mildew'],['Серый пушистый','r:grey'],['Белые ватные комочки','p:mealy'],['Белая корка на грунте','r:salt']]],
 bugs:['Что видно?',[['Паутинка и светлые точки','p:mite'],['Зелёные или чёрные скопления','p:aphid'],['Коричневые бляшки','p:scale'],['Белые мошки над листьями','p:whitefly'],['Чёрные мошки над грунтом','p:gnat'],['Дыры и блестящие следы','p:slug'],['Серебристые штрихи','p:thrips']]],
 slow:['Что ближе?',[['Вытянулось и побледнело','r:light'],['Листья есть, цветов нет','r:nobloom'],['Корни лезут из горшка','r:pot']]]
};
const RESULTS={
 over:['Перелив','Дайте грунту просохнуть, проверьте дренажное отверстие. Если пахнет гнилью, осмотрите корни.'],
 under:['Пересушка','Пролейте весь ком или опустите горшок в воду на 15 минут, затем дайте стечь.'],
 iron:['Нехватка железа','Хелат железа по инструкции, мягкая отстоянная вода.'],
 age:['Естественное старение','Уберите старые листья. Лечение не нужно.'],
 dry:['Сухой воздух или соли','Отстоянная вода, реже подкормки, увлажнитель или поддон с мокрым керамзитом.'],
 fungus:['Пятнистость (грибок или бактерии)','Удалите поражённые листья, не мочите крону, фунгицид по инструкции.'],
 burn:['Солнечный ожог','Притените и приучайте к солнцу постепенно.'],
 virus:['Возможно, вирус','Изолируйте растение. Лечения нет, инструмент продезинфицируйте.'],
 rot:['Корневая гниль','Выньте из горшка, срежьте мягкие корни, посадите в свежий сухой грунт.'],
 cold:['Переохлаждение','Уберите от холодного стекла и сквозняка, не поливайте холодной водой.'],
 mildew:['Мучнистая роса','Уберите поражённое, проветривайте, фунгицид по инструкции.'],
 grey:['Серая гниль','Срежьте поражённое, меньше влаги, фунгицид.'],
 salt:['Соли из воды и удобрений','Снимите верхний слой, поливайте отстоянной водой.'],
 light:['Мало света','Ближе к окну, зимой фитолампа.'],
 nobloom:['Нет условий для цветения','Больше света, меньше азота, прохладный период покоя.'],
 pot:['Тесный горшок','Пересадите весной в горшок на 2–3 см шире.']
};
let docPath=['start'];
function vDoctor(uid){
 const p=mine(uid),cur=docPath.at(-1),[kind,key]=cur.split(':');let body;
 if(key){const[title,text]=kind==='p'?[PESTS[key][0],PESTS[key][2]]:RESULTS[key];
  body=`<div class="card">${kind==='p'?wikiPic(PEST_WIKI[key]):''}<small>Вероятная причина</small><h2>${title}</h2><p>${text}</p></div>${p?`<button class="btn" data-act="docsave" data-v="${esc(title)}">Записать в заметки растения</button>`:''}<p class="hint">Это предположение по симптомам. Если растению хуже, покажите фото специалисту.</p>`}
 else{const[q,o]=DOC[cur];body=`<h2>${q}</h2>${o.map(([n,v])=>`<button class="btn ghost" data-act="doc" data-v="${v}">${n}</button>`).join('')}`}
 return backBar()+`<h1>Что с растением?</h1>${p?`<p class="sub">${esc(p.name)}</p>`:''}${body}${docPath.length>1?'<button class="link" data-act="docback">← Предыдущий вопрос</button>':''}`;
}

/* ---------- отпуск ---------- */
let trip={from:iso(addDays(new Date(),1)),to:iso(addDays(new Date(),10))};
function tripData(){
 const from=day0(trip.from+'T12:00'),to=day0(trip.to+'T12:00');if(!(to>=from)||diffDays(to,from)>120)return null;
 const map=plan(from,to),need={};
 for(const[d,ev]of Object.entries(map).sort())for(const e of ev)if(e.type==='water'||e.type==='spray')((need[e.p.uid]=need[e.p.uid]||{p:e.p,water:[],spray:[]})[e.type]).push(d);
 return{from,to,list:Object.values(need).filter(x=>x.water.length)};
}
function tripMemo(t){
 return`Памятка по растениям, ${fmtDate(t.from)} – ${fmtDate(t.to)}\n\n`+(t.list.map(x=>`${x.p.name} (${x.p.location}): полить ${x.water.map(d=>fmtDate(d+'T12:00')).join(', ')}`).join('\n')||'Поливать никого не нужно.')+'\n\nПеред поливом проверьте, что грунт подсох.';
}
function vTrip(){
 const t=tripData();
 return backBar()+`<h1>Отпуск</h1><div class="card"><label>Уезжаю<input type="date" data-trip="from" value="${esc(trip.from)}"></label><label>Возвращаюсь<input type="date" data-trip="to" value="${esc(trip.to)}"></label></div>`+
 (!MY.length?'<div class="card empty">Сначала добавьте растения</div>':!t?'<div class="card empty">Проверьте даты (не больше 120 дней)</div>':`<h2>Перед отъездом</h2><div class="card"><p>Полейте растения из списка ниже. Переставьте их из-под прямого солнца и от батарей, поставьте рядом друг с другом. Не подкармливайте.</p></div><h2>Кому понадобится помощь</h2><div class="card">${t.list.length?t.list.map(x=>`<div class="line"><span>${esc(x.p.name)}</span><small>${x.water.length} ${plural(x.water.length,'полив','полива','поливов')}</small></div>`).join(''):'Все дождутся вас без полива.'}</div><h2>Памятка помощнику</h2><div class="card"><p class="pre">${esc(tripMemo(t))}</p></div><button class="btn" data-act="tripshare">Отправить памятку</button>`);
}

/* ---------- свои комнаты ---------- */
const BASE_LOC=['Подоконник север','Подоконник юг','Подоконник восток','Подоконник запад','Комната','Балкон','Сад'];
const locations=cur=>[...new Set([...BASE_LOC,...S.rooms,...(cur?[cur]:[])])];
const roomsCard=()=>`<h2>Свои места</h2><div class="card">${S.rooms.map((r,i)=>`<div class="line"><span>${esc(r)}</span><button class="link" data-act="delroom" data-v="${i}">Убрать</button></div>`).join('')}<form id="roomform"><label>Новое место<input name="room" maxlength="40" required placeholder="Кухня"></label><button class="btn ghost">Добавить</button></form></div>`;

/* ---------- поделиться своим растением ---------- */
const shareLink=p=>location.href.split('#')[0]+'#shared/'+encodeURIComponent(JSON.stringify({n:p.name,v:p.variety,l:p.libId,c:p.cat,i:p.intervals}));
function readShared(raw){
 try{const x=JSON.parse(raw),num=v=>Math.max(0,Math.min(3650,Math.round(+v)||0));
  return{name:String(x.n||'Растение').slice(0,80),variety:String(x.v||'').slice(0,80),lib:byId(x.l)?x.l:'',cat:x.c==='out'?'out':'in',intervals:Object.fromEntries(Object.keys(TYPES).map(k=>[k,num(x.i?.[k])]))};
 }catch(e){return null}
}
function vShared(raw){
 const s=readShared(raw);if(!s)return backBar()+'<div class="card empty">Ссылка повреждена</div>';
 return backBar()+`<h1>${esc(s.name)}</h1><p class="sub">С вами поделились растением${s.variety?' · сорт '+esc(s.variety):''}</p>${s.lib?pic(byId(s.lib),'big'):''}<div class="card">${Object.entries(TYPES).filter(([k])=>s.intervals[k]).map(([k,t])=>`<div class="line"><span>${t.name}</span><small>раз в ${s.intervals[k]} дн.</small></div>`).join('')}</div><button class="btn" data-act="takeshared">Добавить в мой сад</button>`;
}

/* ---------- огород: сроки и урожай ---------- */
/* средняя полоса: посев или рассада, высадка, сбор */
const SOWING={'Томат':['рассада в марте','в грунт с конца мая','июль–сентябрь'],'Перец сладкий':['рассада в феврале–марте','в начале июня','июль–сентябрь'],'Баклажан':['рассада в феврале–марте','в начале июня','июль–сентябрь'],'Огурец':['семена в мае','в конце мая — июне','июнь–сентябрь'],'Картофель':['проращивать в апреле','в мае','июль–сентябрь'],'Морковь':['семена в конце апреля — мае','','август–сентябрь'],'Свёкла':['семена в мае','','август–сентябрь'],'Капуста белокочанная':['рассада в марте–апреле','в мае','июль–октябрь'],'Брокколи':['рассада в апреле','в мае','июль–сентябрь'],'Лук репчатый':['севок в конце апреля — мае','','август'],'Чеснок озимый':['зубки в конце сентября — октябре','','июль следующего года'],'Кабачок':['семена в мае','в начале июня','июль–сентябрь'],'Тыква':['семена в мае','в начале июня','сентябрь'],'Горох':['семена в конце апреля','','июнь–июль'],'Фасоль овощная':['семена в конце мая','','июль–сентябрь'],'Редис':['семена с конца апреля','','май–июнь и сентябрь'],'Салат листовой':['семена с конца апреля','','май–сентябрь'],'Шпинат':['семена в апреле или августе','','май–июнь, сентябрь'],'Укроп':['семена с конца апреля','','июнь–сентябрь'],'Петрушка':['семена в конце апреля','','июль–октябрь'],'Базилик':['рассада в апреле','в июне','июнь–сентябрь']};
const sowingCard=p=>{const s=SOWING[p.name];return s?`<div class="card info">${icon('cal')}<div><b>Сроки для средней полосы</b><p>Посев: ${s[0]}${s[1]?'. Высадка: '+s[1]:''}. Сбор: ${s[2]}.</p></div></div>`:''};
const canHarvest=p=>p.profile==='veg'||p.profile==='herb'||['berry','fruit'].includes(p.art);
function harvestTab(p){
 const total=p.harvest.reduce((a,x)=>a+x.kg,0);
 return`<form id="harvestform" class="card"><label>Собрано, кг<input type="number" name="kg" step="0.01" min="0.01" required></label><button class="btn">Записать</button></form><div class="card">${p.harvest.length?`<div class="line"><b>Всего</b><b>${Math.round(total*100)/100} кг</b></div>`+p.harvest.map(x=>`<div class="line"><span>${x.kg} кг</span><small>${fmtDate(x.d,1)}</small></div>`).join(''):'Урожай ещё не записан'}</div>`;
}
