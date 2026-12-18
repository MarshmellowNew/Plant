'use strict';
/* Собственные векторные иллюстрации: генерируются из названия растения */
function plantArt(p){
 let h=2166136261;for(const c of (p.latin||p.name||'x'))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;
 const rnd=()=>(h=(Math.imul(h,1664525)+1013904223)>>>0)/4294967296;
 const G=['#2f5d3a','#3f7a4a','#5a9460','#76a86c','#4b6b35'];
 const g=()=>G[rnd()*G.length|0];
 const petals=['#e98aa0','#f4f0e6','#c99bea','#f2b35b','#e86f63','#8fb3f0'];
 const pc=petals[rnd()*petals.length|0];
 let s='';
 const leaf=(x,y,len,w,a,c=g())=>s+=`<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 0C${w} ${-len*.3} ${w*.8} ${-len*.8} 0 ${-len}C${-w*.8} ${-len*.8} ${-w} ${-len*.3} 0 0Z" fill="${c}"/><path d="M0 -3V${-len*.82}" stroke="#ffffff40" stroke-width=".8"/></g>`;
 const stem=(x1,y1,x2,y2,c='#4c7045',w=2)=>s+=`<path d="M${x1} ${y1}Q${(x1+x2)/2+(rnd()-.5)*14} ${(y1+y2)/2} ${x2} ${y2}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
 const bloom=(x,y,r,c=pc)=>{for(let i=0;i<6;i++)s+=`<ellipse cx="${x}" cy="${y-r*.6}" rx="${r*.45}" ry="${r*.7}" fill="${c}" transform="rotate(${i*60} ${x} ${y})"/>`;s+=`<circle cx="${x}" cy="${y}" r="${r*.33}" fill="#f4c84a"/>`};
 const a=p.art;
 if(a==='broad'||a==='monstera'){const n=a==='monstera'?6:9;for(let i=0;i<n;i++){const ang=-70+140*i/(n-1)+(rnd()-.5)*12,len=30+rnd()*25,x=60+ang*.45,y=98-len-rnd()*8+Math.abs(ang)*.25;stem(60,100,x,y);leaf(x,y+8,a==='monstera'?38:len*.85,a==='monstera'?22:15,ang*.8);if(a==='monstera')for(const k of[10,18])s+=`<g transform="translate(${x} ${y+8}) rotate(${ang*.8})"><path d="M3 ${-k}L18 ${-k-7}M-3 ${-k}L-18 ${-k-7}" stroke="var(--art-bg)" stroke-width="2.4" stroke-linecap="round"/></g>`}}
 else if(a==='snake'){for(let i=0;i<8;i++){const x=44+i*4.5,ang=(i-3.5)*6+(rnd()-.5)*6;leaf(x,103,50+rnd()*38,8,ang,i%2?'#3d6b45':'#577f4c')}}
 else if(a==='grass'){for(let i=0;i<26;i++){const e=(rnd()-.5)*104,y=45+rnd()*50+Math.abs(e)*.3;s+=`<path d="M60 102Q${60+e*.3} ${y-50} ${60+e} ${y}" stroke="${g()}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`}}
 else if(a==='rosette'){for(let r=0;r<3;r++)for(let i=0;i<9-r*2;i++){const n=9-r*2;leaf(60,100-r*3,44-r*11,10-r*2,-100+200*i/(n-1),['#5f8f78','#79a98a','#a3c5a0'][r])}}
 else if(a==='stone'){for(const [x,y,r] of[[46,92,16],[72,88,19],[60,100,13]])s+=`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.75}" fill="${g()}"/><path d="M${x-r*.8} ${y-3}Q${x} ${y+2} ${x+r*.8} ${y-3}" stroke="#1d3324" stroke-width="2" fill="none"/>`;bloom(72,72,9)}
 else if(a==='cactus'){const c=(x,y,rx,ry)=>{s+=`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#4f8358"/>`;for(const k of[-.6,0,.6])s+=`<path d="M${x+rx*k*.3} ${y-ry}Q${x+rx*k*1.4} ${y} ${x+rx*k*.3} ${y+ry}" stroke="#e8f0d060" stroke-width="1.5" stroke-dasharray="1 5" fill="none" stroke-linecap="round"/>`};c(60,78,23,30);c(35,90,11,14);c(85,86,10,17);bloom(60,46,9)}
 else if(a==='vine'){for(let i=0;i<7;i++){const x=20+i*13+(rnd()-.5)*8,y=40+rnd()*55+(i>1&&i<5?-12:20);s+=`<path d="M60 92Q${(60+x)/2} ${50-rnd()*20} ${x} ${y+18}" stroke="#4c7045" stroke-width="1.6" fill="none"/>`;for(let j=0;j<4;j++){const t=.25+j*.24;leaf(60+(x-60)*t,92+(y-92)*t-22*Math.sin(t*3),13,8,(rnd()-.5)*220)}if(p.cat==='out'&&i%2)bloom(x,y+16,6)}}
 else if(a==='fern'){for(let i=0;i<9;i++){const e=-52+13*i,y=35+Math.abs(e)*.8+rnd()*8;stem(60,102,60+e,y,'#4c7045',1.4);for(let j=1;j<8;j++){const t=j/8,x=60+e*t,yy=102+(y-102)*t;leaf(x,yy,12-j,3,e-55);leaf(x,yy,12-j,3,e+55)}}}
 else if(a==='palm'){stem(60,104,60,48,'#8a6a45',6);for(let i=0;i<13;i++)leaf(60,50,30+rnd()*22,5,-135+22.5*i)}
 else if(a==='zz'){for(let i=0;i<5;i++){const e=(i-2)*20,y=30+Math.abs(e)*.6;stem(60,102,60+e,y,'#4c7045',3);for(let j=1;j<6;j++){const t=j/6;for(const d of[-55,55])leaf(60+e*t,102+(y-102)*t,15,6,e*.6+d)}}}
 else if(a==='orchid'){for(let i=0;i<3;i++)leaf(60,100,34,13,[-75,65,-40][i]);s+='<path d="M60 100C52 50 62 24 98 30" stroke="#5a7a45" stroke-width="2" fill="none"/>';for(const [x,y] of[[56,54],[64,36],[80,28],[96,32]])bloom(x,y,9,pc)}
 else if(a==='violet'){for(let i=0;i<10;i++)leaf(60,100,30+rnd()*10,14,-105+23*i);for(let i=0;i<6;i++)bloom(36+rnd()*48,62+rnd()*18,8)}
 else if(a==='tree'||a==='fruit'){stem(60,108,60,62,'#80603f',6);stem(60,80,42,58,'#80603f',3);stem(60,76,80,54,'#80603f',3);for(let i=0;i<34;i++){const t=rnd()*6.28,r=Math.sqrt(rnd());s+=`<circle cx="${60+Math.cos(t)*r*34}" cy="${46+Math.sin(t)*r*28}" r="${8+rnd()*5}" fill="${g()}"/>`}if(a==='fruit')for(let i=0;i<7;i++)s+=`<circle cx="${34+rnd()*52}" cy="${28+rnd()*38}" r="4" fill="#d9604c"/>`}
 else if(a==='conifer'||a==='cone'){stem(60,110,60,90,'#80603f',6);if(a==='cone')s+='<path d="M60 8C84 46 88 92 60 96C32 92 36 46 60 8Z" fill="#3f6e4a"/><path d="M60 22V92M60 46L48 36M60 64L74 50M60 80L46 66" stroke="#ffffff30" fill="none"/>';else for(let i=0;i<5;i++){const y=14+i*16,w=14+i*8;s+=`<path d="M60 ${y-8}L${60+w} ${y+20}Q60 ${y+12} ${60-w} ${y+20}Z" fill="${i%2?'#3f6e4a':'#2f5a40'}"/>`}}
 else if(a==='bush'||a==='shrub'||a==='berry'||a==='ball'){for(let i=0;i<5;i++)stem(60,104,30+i*15,60,'#6d5a3c');for(let i=0;i<40;i++){const t=rnd()*6.28,r=Math.sqrt(rnd());leaf(60+Math.cos(t)*r*38,72+Math.sin(t)*r*26,13,7,(rnd()-.5)*200)}if(a!=='shrub')for(let i=0;i<9;i++){const x=30+rnd()*60,y=45+rnd()*42;if(a==='berry')s+=`<circle cx="${x}" cy="${y}" r="4" fill="${p.name.includes('чёрн')?'#35304f':'#c8485a'}"/>`;else bloom(x,y,a==='ball'?5:7)}}
 else if(a==='rose'){for(let i=0;i<4;i++)stem(60,104,30+i*20,45);for(let i=0;i<26;i++){const t=rnd()*6.28,r=Math.sqrt(rnd());leaf(60+Math.cos(t)*r*34,74+Math.sin(t)*r*22,13,7,(rnd()-.5)*200)}for(const [x,y,k] of[[36,46,11],[64,32,13],[86,52,10]]){for(let i=0;i<7;i++)s+=`<circle cx="${x+Math.cos(i*.9)*k*.45}" cy="${y+Math.sin(i*.9)*k*.45}" r="${k*.55}" fill="${pc}"/>`;s+=`<circle cx="${x}" cy="${y}" r="${k*.6}" fill="${pc}"/><path d="M${x-k*.4} ${y}q${k*.4} ${-k*.6} ${k*.8} 0q${-k*.3} ${k*.4} ${-k*.5} 0" stroke="#0000002e" stroke-width="1.6" fill="none"/>`}}
 else if(a==='hosta'){for(let i=0;i<11;i++)leaf(60,104,32+rnd()*24,20,-90+18*i)}
 else if(a==='spike'||a==='plume'){for(let i=0;i<9;i++)leaf(60,104,25+rnd()*18,6,-80+20*i);for(let i=0;i<5;i++){const x=34+i*13+rnd()*5,y=20+rnd()*26;stem(60,102,x,y+24);for(let j=0;j<10;j++)s+=`<circle cx="${x+(rnd()-.5)*(a==='plume'?14:6)}" cy="${y+j*3}" r="${2+j*.25}" fill="${pc}"/>`}}
 else if(a==='daisy'){for(let i=0;i<12;i++)leaf(60,104,24+rnd()*24,7,-80+15*i);for(const [x,y] of[[38,50],[66,34],[86,56],[56,62]]){stem(60,102,x,y);for(let i=0;i<12;i++)leaf(x,y,12,4,i*30,pc);s+=`<circle cx="${x}" cy="${y}" r="4.5" fill="#d99a2b"/>`}}
 else if(a==='bells'){for(let i=0;i<5;i++)leaf(60,106,45+rnd()*30,9,-50+25*i);for(let i=0;i<3;i++){const x=42+i*20,y=30+rnd()*14;stem(60,104,x,y);for(let j=0;j<3;j++)s+=`<path d="M${x+j*5} ${y+j*11}q-7 3-6 11q6 4 12 0q1-8-6-11Z" fill="${p.name.match(/Пролеска|Хионо|Пушк/)?'#8fa8ee':'#f4f4ec'}"/>`}}
 else if(a==='bleeding'){for(let i=0;i<9;i++)leaf(60,104,28+rnd()*20,9,-80+20*i);s+='<path d="M50 102C40 30 70 20 108 46" stroke="#5a7a45" stroke-width="2" fill="none"/>';for(const [x,y] of[[56,36],[70,30],[84,32],[97,39]])s+=`<path d="M${x} ${y+16}C${x-18} ${y+2} ${x-4} ${y-4} ${x} ${y+3}C${x+4} ${y-4} ${x+18} ${y+2} ${x} ${y+16}Z" fill="#e47a94"/>`}
 else if(a==='tulip'){for(let i=0;i<5;i++)leaf(60,106,40+rnd()*20,9,-44+22*i);for(const [x,y] of[[40,48],[62,30],[84,52]]){stem(60,104,x,y);s+=`<path d="M${x-10} ${y-20}L${x-4} ${y-12}L${x} ${y-22}L${x+4} ${y-12}L${x+10} ${y-20}C${x+14} ${y+6} ${x-14} ${y+6} ${x-10} ${y-20}Z" fill="${pc}"/>`}}
 else if(a==='iris'){for(let i=0;i<9;i++)leaf(60,108,45+rnd()*35,5,-36+9*i);for(const [x,y] of[[46,34],[76,42]]){stem(60,104,x,y);for(const d of[0,120,240,60,180,300])leaf(x,y,d%120?13:18,7,d,d%120?'#b9a4ee':'#7866c4')}}
 else if(a==='lily'){for(let i=0;i<7;i++)leaf(60,108,40+rnd()*25,5,-60+20*i);for(const [x,y] of[[42,42],[78,34]]){stem(60,104,x,y);for(let i=0;i<6;i++)leaf(x,y,21,7,i*60,pc);s+=`<circle cx="${x}" cy="${y}" r="3" fill="#8a4b20"/>`}}
 else{for(let i=0;i<8;i++)leaf(60,100,40,14,-80+23*i);bloom(60,48,14)}
 const pot=p.cat==='out'?'<ellipse cx="60" cy="108" rx="42" ry="6" fill="#6b533a" opacity=".55"/>':a==='flower'&&!p.latin?'':'<path d="M36 96H84L78 122Q77 126 72 126H48Q43 126 42 122Z" fill="var(--pot)"/><rect x="33" y="93" width="54" height="7" rx="3" fill="var(--pot2)"/>';
 return `<svg class="art" viewBox="0 0 120 130" aria-hidden="true">${s}${pot}</svg>`;
}
const ICONS={
 water:'<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z"/>',
 feed:'<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7.500 15h9"/>',
 prune:'<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.500 8l11 10M8.500 16l11-10"/>',
 repot:'<path d="M4 9h16M6 9l2 12h8l2-12M12 9V5M12 6c-1-3-4-3-5-2 1 3 4 3 5 2zm0-1c1-3 4-3 5-2-1 3-4 3-5 2z"/>',
 spray:'<path d="M9 10h6l1 11H8zM10 10V6h4v4M10 6H7M19 4h.01M21 7h.01M19 10h.01"/>',
 loosen:'<path d="M14 4l6 6M17 7l-6 6M11 9l4 4-4 6c-3 3-9 0-7-4z"/>',
 home:'<path d="M3 11l9-7 9 7M5 10v10h14V10"/>',
 leaf:'<path d="M5 19C3 9 10 4 20 4c0 10-5 17-15 15zm0 0L14 10"/>',
 book:'<path d="M12 6c-2-2-5-2-9-1v14c4-1 7-1 9 1 2-2 5-2 9-1V5c-4-1-7-1-9 1zm0 0v14"/>',
 cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.500h.01"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
 back:'<path d="M15 5l-7 7 7 7"/>',plus:'<path d="M12 5v14M5 12h14"/>',check:'<path d="M5 13l4 4L19 7"/>',
 heart:'<path d="M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500L19 19M19 5l-1.500 1.500M6.500 17.500L5 19"/>',
 temp:'<path d="M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0z"/>'
};
const icon=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;
