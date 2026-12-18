'use strict';
/* Онлайн-источники: Википедия, Perenual, Pl@ntNet и перевод на русский.
   Ключи вводит пользователь; они хранятся только на его устройстве. */
const Store2={get(k){try{return JSON.parse(localStorage.getItem(k))||{}}catch(e){return{}}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const httpsUrl=u=>typeof u==='string'&&/^https:\/\//.test(u);
async function getJSON(url,opt){const r=await fetch(url,opt);if(!r.ok){const e=new Error('HTTP '+r.status);e.status=r.status;throw e}return r.json()}
const netError=(e,who)=>e.status===401||e.status===403?`${who}: ключ не принят. Проверьте ключ в настройках.`:e.status===429?`${who}: лимит запросов исчерпан, попробуйте завтра.`:e.status===404?`${who}: ничего не найдено.`:`${who} не отвечает. Проверьте интернет; возможно, сервис не разрешает запросы из браузера.`;

/* ---------- переводчик ---------- */
const Tr={
 cache:Store2.get('pg-tr'),browser:null,model:null,waited:false,
 /* вызывать прямо из нажатия: Chrome требует действие пользователя для загрузки модели */
 prepare(){if(this.browser||!('Translator'in self))return;this.browser=Translator.create({sourceLanguage:'en',targetLanguage:'ru'}).then(m=>this.model=m).catch(()=>{this.browser=null;return null})},
 chunks(text){const size=s=>new TextEncoder().encode(s).length,out=[];let cur='';
  for(const word of text.split(/(?<=[.!?;])\s+/).flatMap(s=>size(s)>450?s.split(' '):[s])){if(cur&&size(cur+' '+word)>450){out.push(cur);cur=''}cur+=(cur?' ':'')+word}
  if(cur)out.push(cur);return out},
 /* {text, ok}: при неудаче возвращается оригинал */
 async ru(text){
  text=String(text||'').trim();if(!text||/[а-яё]/i.test(text))return{text,ok:true};
  if(this.cache[text])return{text:this.cache[text],ok:true};
  try{let out='';
   /* ждём встроенную модель только один раз: если она ещё скачивается, берём MyMemory */
   if(this.browser&&!this.model&&!this.waited){await Promise.race([this.browser,new Promise(f=>setTimeout(f,3000))]);this.waited=true}
   const local=this.model;
   if(local)out=await local.translate(text);
   else for(const part of this.chunks(text)){const d=await getJSON('https://api.mymemory.translated.net/get?langpair=en|ru&q='+encodeURIComponent(part));
     if(+d.responseStatus!==200||!d.responseData?.translatedText||/MYMEMORY WARNING/i.test(d.responseData.translatedText))throw new Error('quota');
     out+=(out?' ':'')+d.responseData.translatedText}
   this.cache[text]=out;Store2.set('pg-tr',this.cache);return{text:out,ok:true};
  }catch(e){return{text,ok:false}}
 }
};
/* готовый словарь для коротких значений: работает без сети */
const DICT={frequent:'Частый',average:'Умеренный',minimum:'Редкий',none:'Почти не нужен','full sun':'Полное солнце','part shade':'Полутень','full shade':'Тень','filtered shade':'Рассеянная тень','part sun':'Частичное солнце','part sun/part shade':'Частичное солнце, полутень','sun-part shade':'Солнце или полутень','deep shade':'Глубокая тень',low:'Низкая сложность',medium:'Средняя сложность',moderate:'Средняя сложность',high:'Высокая сложность',easy:'Простой уход',perennial:'Многолетник','herbaceous perennial':'Травянистый многолетник',annual:'Однолетник',biennial:'Двулетник',biannual:'Двулетник',tree:'Дерево',shrub:'Кустарник',flower:'Цветковое',vine:'Лиана',herb:'Трава',vegetable:'Овощ',fruit:'Плодовое',watering:'Полив',sunlight:'Освещение',pruning:'Обрезка'};
const word=v=>{const s=String(v||'').trim();return DICT[s.toLowerCase()]||s};

/* ---------- Википедия ---------- */
const Wiki={
 cache:Store2.get('pg-wiki'),
 async q(lang,params){return(await getJSON(`https://${lang}.wikipedia.org/w/api.php?`+new URLSearchParams({action:'query',redirects:1,format:'json',origin:'*',...params}))).query||{}},
 async load(p){
  if(this.cache[p.id])return this.cache[p.id];
  const title=Photos.title(p.latin);
  const en=Object.values((await this.q('en',{titles:title,prop:'langlinks',lllang:'ru'})).pages||{})[0];
  const ru=en?.langlinks?.[0]?.['*'],lang=ru?'ru':'en',name=ru||en?.title;if(!name)return null;
  const pg=Object.values((await this.q(lang,{titles:name,prop:'extracts|info',exintro:1,explaintext:1,inprop:'url'})).pages||{})[0];
  let text=(pg?.extract||'').trim();if(!text)return null;
  if(text.length>1400)text=text.slice(0,1400).replace(/[^.!?]*$/,'').trim()||text.slice(0,1400);
  let translated=false;if(lang==='en'){const t=await Tr.ru(text);if(t.ok){text=t.text;translated=true}}
  const res={text,title:pg.title,url:pg.fullurl,lang,translated};
  /* непереведённое не кэшируем, чтобы повторить позже */
  if(lang==='ru'||translated){this.cache[p.id]=res;Store2.set('pg-wiki',this.cache)}
  return res;
 },
 async fill(box){
  const p=byId(box.dataset.wiki);if(!p||box.dataset.done)return;box.dataset.done=1;
  if(!this.cache[p.id]&&!S.wiki){box.remove();return}
  try{const w=await this.load(p);if(!w){box.remove();return}
   box.innerHTML=`<b>Из Википедии: ${esc(w.title)}</b><p class="pre">${esc(w.text)}</p><small>${w.translated?'Машинный перевод с английского. ':w.lang==='en'?'Русской статьи нет, перевод сейчас недоступен. ':''}${httpsUrl(w.url)?`<a href="${esc(w.url)}" target="_blank" rel="noopener">Статья целиком</a> · `:''}CC BY-SA 4.0</small>`;
  }catch(e){box.innerHTML='<small>Описание из Википедии появится, когда будет интернет.</small>'}
 },
 async downloadAll(progress){let n=0,i=0;for(const p of PLANTS){try{if(await this.load(p))n++}catch(e){}progress(++i,PLANTS.length,n);await new Promise(f=>setTimeout(f,120))}return n}
};

/* ---------- Perenual ---------- */
const Perenual={
 q:'',list:null,card:null,msg:'',
 url(path,params={}){return`https://perenual.com/api/${path}?`+new URLSearchParams({key:S.keys.perenual,...params})},
 clean:v=>typeof v==='string'&&/upgrade|subscri/i.test(v)?'':v,
 async search(q){
  this.q=q;this.card=null;this.list=null;this.msg='Ищем…';render();
  try{let term=q;
   if(/[а-яё]/i.test(q)){const l=q.toLowerCase().replace(/ё/g,'е'),hit=PLANTS.find(p=>p.name.toLowerCase().replace(/ё/g,'е').startsWith(l));
    if(!hit){this.msg='Такого названия нет в библиотеке. Введите латинское или английское.';return render()}term=Photos.title(hit.latin)}
   const d=await getJSON(this.url('v2/species-list',{q:term}));this.list=(d.data||[]).slice(0,15);this.msg=this.list.length?'':'Ничего не найдено';
  }catch(e){this.msg=netError(e,'Perenual')}
  render();
 },
 async open(id){
  this.msg='Загружаю и перевожу…';render();
  try{const d=await getJSON(this.url('v2/species/details/'+encodeURIComponent(id)));
   let guides=[];try{guides=((await getJSON(this.url('species-care-guide-list',{species_id:id}))).data||[])[0]?.section||[]}catch(e){}
   const c=this.clean,desc=await Tr.ru(c(d.description)),name=await Tr.ru(c(d.common_name)),origin=await Tr.ru((Array.isArray(d.origin)?d.origin:[]).join(', '));
   const sections=[];let failed=!desc.ok;
   for(const g of guides){const t=await Tr.ru(c(g.description));if(!t.ok)failed=true;if(t.text)sections.push([word(g.type),t.text])}
   const yes=v=>v===true||v===1?'Да':v===false||v===0?'Нет':'';
   const sun=(Array.isArray(d.sunlight)?d.sunlight:[]).map(c).filter(Boolean).map(word).join(', ');
   const img=d.default_image||{};
   const latin=[].concat(d.scientific_name||[]).join(', ').toLowerCase(),own=PLANTS.find(p=>Photos.title(p.latin).toLowerCase()===latin);
   this.card={id,name:own?.name||name.text||d.common_name,latin:[].concat(d.scientific_name||[]).join(', '),desc:desc.text,sections,failed,
    img:[img.regular_url,img.medium_url,img.small_url].find(httpsUrl)||'',license:String(img.license_name||''),watering:String(c(d.watering)||''),indoor:!!d.indoor,
    rows:[['Полив',word(c(d.watering))],['Освещение',sun],['Сложность',word(c(d.care_level))],['Жизненный цикл',word(c(d.cycle))],['Зоны морозостойкости',d.hardiness?.min?`${d.hardiness.min}–${d.hardiness.max}`:''],['Ядовито для людей',yes(d.poisonous_to_humans)],['Ядовито для животных',yes(d.poisonous_to_pets)],['Родина',origin.text]].filter(r=>r[1])};
   this.msg='';
  }catch(e){this.msg=netError(e,'Perenual')}
  render();scrollTo(0,0);
 },
 view(){
  const head=backBar()+'<h1>Perenual</h1><p class="sub">Международная база, описания переводятся на русский</p>';
  if(!S.keys.perenual)return head+'<div class="card"><p>Нужен бесплатный ключ: зарегистрируйтесь на perenual.com и вставьте ключ в настройках.</p><a class="btn" href="#settings">Открыть настройки</a></div>';
  let h=head+`<form id="peform"><input name="q" type="search" required placeholder="Название растения" value="${esc(this.q)}"><button class="btn">Найти</button></form>${this.msg?`<div class="card empty">${esc(this.msg)}</div>`:''}`;
  const c=this.card;
  if(c)return h+`${c.img?`<div class="pic big"><img src="${esc(c.img)}" alt=""></div><p class="credit">Фото: Perenual ${esc(c.license)}</p>`:''}<h2>${esc(c.name)}</h2><p class="latin">${esc(c.latin)}</p><button class="btn" data-act="peadd">Добавить в мой сад</button><div class="card">${c.rows.map(([n,v])=>`<div class="line"><span>${n}</span><small>${esc(v)}</small></div>`).join('')}</div>${c.desc?`<div class="card"><p>${esc(c.desc)}</p></div>`:''}${c.sections.map(([n,t])=>`<div class="card"><b>${esc(n)}</b><p class="pre">${esc(t)}</p></div>`).join('')}<p class="hint">${c.failed?'Часть текста осталась на английском: переводчик недоступен или исчерпал дневной лимит. ':'Перевод машинный. '}Советы не учитывают климат России.</p>`;
  return h+(this.list||[]).map(x=>`<button class="card result" data-act="peopen" data-id="${esc(x.id)}"><b>${esc(x.common_name)}</b><small>${esc([].concat(x.scientific_name||[]).join(', '))}</small></button>`).join('');
 }
};

/* ---------- Pl@ntNet ---------- */
const Ident={
 msg:'',res:null,
 async run(file){
  this.res=null;this.msg='Распознаю…';render();
  try{this.photo=await readPhoto(file);const blob=await(await fetch(this.photo)).blob(),fd=new FormData();fd.append('images',blob,'plant.jpg');fd.append('organs','auto');
   const d=await getJSON('https://my-api.plantnet.org/v2/identify/all?lang=ru&nb-results=5&api-key='+encodeURIComponent(S.keys.plantnet),{method:'POST',body:fd});
   this.res=(d.results||[]).map(r=>{const latin=r.species?.scientificNameWithoutAuthor||'',l=latin.toLowerCase(),genus=l.split(' ')[0];
    const exact=PLANTS.find(p=>Photos.title(p.latin).toLowerCase()===l),near=exact||PLANTS.find(p=>p.latin.toLowerCase().split(' ')[0]===genus);
    return{latin,name:r.species?.commonNames?.[0]||latin,score:Math.round((r.score||0)*100),lib:near?.id,exact:!!exact}});
   this.msg=this.res.length?'':'Не удалось распознать';
  }catch(e){this.msg=e.status?netError(e,'Pl@ntNet'):'Не получилось. Проверьте интернет и что адрес сайта добавлен в Authorized domains.'}
  render();
 },
 view(){
  const head=backBar()+'<h1>Узнать по фото</h1>';
  if(!S.keys.plantnet)return head+'<div class="card"><p>Нужен бесплатный ключ с my.plantnet.org. Как настроить — в настройках приложения.</p><a class="btn" href="#settings">Открыть настройки</a></div>';
  return head+`<p class="sub">Сфотографируйте лист или цветок крупно, при дневном свете. Фото отправится сервису Pl@ntNet.</p><label class="btn filebtn">Выбрать фото<input type="file" id="idphoto" accept="image/*"></label>${this.msg?`<div class="card empty">${esc(this.msg)}</div>`:''}`+
   (this.res||[]).map((r,i)=>`<div class="card"><b>${esc(r.name)}</b><p class="latin">${esc(r.latin)}</p><small>Совпадение ${r.score}%</small>${r.lib?`<a class="btn" href="#plant/${r.lib}">${r.exact?'Открыть карточку':'Похожий род: '+esc(byId(r.lib).name)}</a>`:''}<button class="btn ghost" data-act="idadd" data-i="${i}">Добавить как своё</button></div>`).join('')+(this.res?.length?'<p class="hint">Это предположение. Не используйте его, чтобы решить, съедобно или безопасно растение.</p>':'');
 }
};
