'use strict';
/* IndexedDB: растения пользователя (с фото и историей). Настройки — localStorage. */
const Store={
 db:null,memory:new Map(),
 open(){return new Promise(res=>{try{const r=indexedDB.open('plant-glass',1);
  r.onupgradeneeded=()=>r.result.createObjectStore('plants',{keyPath:'uid'});
  r.onsuccess=()=>{this.db=r.result;res()};r.onerror=()=>res()}catch(e){res()}})},
 tx(mode,fn){return new Promise((res,rej)=>{const t=this.db.transaction('plants',mode),r=fn(t.objectStore('plants'));t.oncomplete=()=>res(r&&r.result);t.onerror=t.onabort=()=>rej(t.error)})},
 all(){return this.db?this.tx('readonly',s=>s.getAll()):Promise.resolve([...this.memory.values()])},
 put(p){return this.db?this.tx('readwrite',s=>s.put(p)):Promise.resolve(this.memory.set(p.uid,p))},
 del(id){return this.db?this.tx('readwrite',s=>s.delete(id)):Promise.resolve(this.memory.delete(id))},
 settings(){const def={theme:'dark',region:'middle',time:'morning',quietFrom:22,quietTo:8,notify:false,sound:true,wiki:true,fav:[],todo:{},city:null,onboarded:false,smart:true,heating:true,autoRain:true,lastBackup:'',rooms:[],big:false,keys:{perenual:'',plantnet:''},types:{water:true,feed:true,prune:true,repot:true,spray:true,loosen:true}};
  try{const s=JSON.parse(localStorage.getItem('pg-settings')||'{}');return{...def,...s,types:{...def.types,...s.types}}}catch(e){return def}},
 save(s){try{localStorage.setItem('pg-settings',JSON.stringify(s))}catch(e){}}
};
