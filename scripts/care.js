'use strict';
const TYPES={
 water:{key:'w',name:'Полив',done:'Полито',color:'#63b7ff'},
 feed:{key:'f',name:'Подкормка',done:'Подкормлено',color:'#c58bff'},
 prune:{key:'p',name:'Обрезка',done:'Обрезано',color:'#ff9d6b'},
 repot:{key:'r',name:'Пересадка',done:'Пересажено',color:'#d9b08c'},
 spray:{key:'s',name:'Опрыскивание',done:'Опрыскано',color:'#6be3d0'},
 loosen:{key:'l',name:'Рыхление',done:'Взрыхлено',color:'#b5d66b'}
};
const REGIONS={
 south:{name:'Юг',spring:-1,autumn:1,water:.85,zone:6},
 middle:{name:'Средняя полоса',spring:0,autumn:0,water:1,zone:4},
 north:{name:'Север',spring:1,autumn:-1,water:1.1,zone:3},
 siberia:{name:'Сибирь',spring:1,autumn:-1,water:1,zone:2}
};
const DAY=864e5;
const day0=d=>{const x=new Date(d);x.setHours(12,0,0,0);return x};
const addDays=(d,n)=>{const x=day0(d);x.setDate(x.getDate()+n);return x};
const diffDays=(a,b)=>Math.round((day0(a)-day0(b))/DAY);
function season(date,region){
 const m=date.getMonth()+1,R=REGIONS[region];
 const sp=3+R.spring,su=6,au=9;
 if(m>=sp&&m<su)return'spring';
 if(m>=su&&m<au)return'summer';
 if(m>=au&&m<(region==='south'?12:region==='middle'?12:11))return'autumn';
 return'winter';
}
/* множитель интервала; 0 = в этот сезон не делается */
function factor(type,cat,prof,date,region){
 const s=season(date,region),out=cat==='out',R=REGIONS[region];
 if(type==='water'){
  if(out)return {winter:0,spring:1.2,summer:.8*R.water,autumn:1.8}[s];
  const dry=prof==='cactus'||prof==='succ';
  return {winter:dry?2.5:1.4,spring:1,summer:.8*R.water,autumn:dry?1.6:1.2}[s];
 }
 if(type==='feed')return (s==='spring'||s==='summer')?1:(s==='autumn'&&out&&date.getMonth()===8)?1:0;
 if(type==='prune'){if(out&&prof==='annual')return s==='summer'?1:0;if(prof==='bloom'||prof==='tropic'||prof==='humid')return s==='winter'?0:1;return (s==='spring'||s==='autumn')?1:0}
 if(type==='repot')return (s==='spring'||(prof==='bulb'&&s==='autumn'))?1:0;
 if(type==='spray')return out?(s==='summer'?1:0):(s==='winter'?.8:1);
 if(type==='loosen')return out?(s==='winter'?0:1):(s==='winter'?2:1);
 return 1;
}
function nextActive(type,cat,prof,from,region){
 let d=day0(from);
 for(let i=0;i<400;i++){if(factor(type,cat,prof,d,region)>0)return d;d=addDays(d,1)}
 return null;
}
function taskState(plant,type,region,now=new Date()){
 const base=plant.intervals[type];
 if(!base)return null;
 const last=day0((plant.last&&plant.last[type])||plant.added);
 const k=factor(type,plant.cat,plant.profile,day0(now),region);
 if(!k){
  const n=nextActive(type,plant.cat,plant.profile,now,region);
  if(!n)return null;
  return{type,paused:true,pct:0,days:diffDays(n,now),due:n};
 }
 const interval=Math.max(1,Math.round(base*k*(typeof adjust==='function'?adjust(plant,type,now).k:1)));
 let due=addDays(last,interval);
 const snooze=plant.snooze&&plant.snooze[type];
 if(snooze&&day0(snooze)>due)due=day0(snooze);
 const total=Math.max(1,diffDays(due,last));
 const pct=Math.max(0,Math.round(diffDays(now,last)/total*100));
 return{type,pct,days:diffDays(due,now),due,interval,paused:false};
}
const tasksOf=(p,region,now)=>Object.keys(TYPES).map(t=>taskState(p,t,region,now)).filter(Boolean);
function status(p,region){
 const t=tasksOf(p,region).filter(x=>!x.paused);
 const late=t.filter(x=>x.days<0);
 if(late.some(x=>x.type==='water'&&-x.days>=Math.max(3,x.interval*.4)))return['crit','Критично'];
 if(t.some(x=>x.type==='water'&&x.days<=0))return['need','Нужен полив'];
 if(t.some(x=>x.days<=0))return['need','Нужен уход'];
 return['ok','Всё хорошо'];
}
const plural=(n,a,b,c)=>{const m=n%100,d=n%10;return m>10&&m<20?c:d===1?a:d>1&&d<5?b:c};
const fmtDate=(d,y)=>day0(d).toLocaleDateString('ru-RU',y?{day:'numeric',month:'long',year:'numeric'}:{day:'numeric',month:'long'});
function whenText(s){
 if(s.paused)return'Пауза до '+fmtDate(s.due);
 if(s.days<0)return`Просрочено на ${-s.days} ${plural(-s.days,'день','дня','дней')}`;
 if(s.days===0)return'Сегодня';
 if(s.days===1)return'Завтра';
 if(s.days<15)return`Через ${s.days} ${plural(s.days,'день','дня','дней')}`;
 return fmtDate(s.due,s.days>300);
}
