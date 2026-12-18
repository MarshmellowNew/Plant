'use strict';
/* Стеклянные сосуды на Canvas: волны, пузырьки, свечение */
const Liquid=(()=>{
 const live=new Set();let raf=0,last=0;
 const still=matchMedia('(prefers-reduced-motion: reduce)');
 const colors=p=>p>=100?[255,90,90]:p>=80?[255,150,60]:p>=50?[255,210,80]:[120,220,150];
 function shape(c,type,w,h){
  const P=new Path2D(),x=w/2;
  if(type==='water'){P.roundRect(x-w*.17,h*.08,w*.34,h*.86,[3,3,w*.17,w*.17])}
  else if(type==='feed'){P.moveTo(x-w*.11,h*.07);P.lineTo(x+w*.11,h*.07);P.lineTo(x+w*.11,h*.36);P.lineTo(x+w*.42,h*.84);P.quadraticCurveTo(x+w*.46,h*.94,x+w*.33,h*.94);P.lineTo(x-w*.33,h*.94);P.quadraticCurveTo(x-w*.46,h*.94,x-w*.42,h*.84);P.lineTo(x-w*.11,h*.36);P.closePath()}
  else if(type==='prune'){P.roundRect(w*.09,h*.14,w*.82,h*.8,w*.14)}
  else if(type==='repot'){P.moveTo(w*.05,h*.22);P.lineTo(w*.95,h*.22);P.lineTo(w*.95,h*.38);P.lineTo(w*.85,h*.38);P.lineTo(w*.73,h*.94);P.lineTo(w*.27,h*.94);P.lineTo(w*.15,h*.38);P.lineTo(w*.05,h*.38);P.closePath()}
  else if(type==='spray'){P.moveTo(x-w*.12,h*.08);P.lineTo(x+w*.2,h*.08);P.lineTo(x+w*.2,h*.2);P.lineTo(x+w*.1,h*.2);P.lineTo(x+w*.1,h*.34);P.quadraticCurveTo(x+w*.33,h*.4,x+w*.33,h*.52);P.lineTo(x+w*.33,h*.86);P.quadraticCurveTo(x+w*.33,h*.94,x+w*.22,h*.94);P.lineTo(x-w*.22,h*.94);P.quadraticCurveTo(x-w*.33,h*.94,x-w*.33,h*.86);P.lineTo(x-w*.33,h*.52);P.quadraticCurveTo(x-w*.33,h*.4,x-w*.1,h*.34);P.lineTo(x-w*.1,h*.2);P.lineTo(x-w*.3,h*.17);P.lineTo(x-w*.12,h*.08);P.closePath()}
  else{P.roundRect(x-w*.3,h*.1,w*.6,h*.84,[4,4,w*.18,w*.18])}
  return P;
 }
 function draw(cv,t){
  const c=cv.getContext('2d'),w=cv.clientWidth,h=cv.clientHeight,d=Math.min(devicePixelRatio||1,2);
  if(!w)return;
  if(cv.width!==Math.round(w*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}
  c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);
  const type=cv.dataset.type,target=Math.min(+cv.dataset.pct,100),pct=+cv.dataset.pct;
  cv.level=cv.level??0;cv.level=still.matches?target:cv.level+(target-cv.level)*.045;
  const P=shape(c,type,w,h),rgb=colors(pct).join(','),dark=document.documentElement.dataset.theme!=='light';
  const pulse=pct>=100?(Math.sin(t/300)+1)/2:0;
  c.save();if(pct>=100){c.shadowColor=`rgba(${rgb},${.5+pulse*.5})`;c.shadowBlur=6+pulse*10}
  c.fillStyle=dark?'rgba(255,255,255,.07)':'rgba(40,70,45,.06)';c.fill(P);c.restore();
  c.save();c.clip(P);
  const top=h*.95-h*.86*Math.max(cv.level,4)/100;
  for(const [amp,speed,alpha,off] of[[2.2,900,.45,2],[1.6,600,.85,0]]){
   const gr=c.createLinearGradient(0,top,0,h);gr.addColorStop(0,`rgba(${rgb},${alpha})`);gr.addColorStop(1,`rgba(${rgb},${alpha*.6})`);
   c.fillStyle=gr;c.beginPath();c.moveTo(0,h);
   for(let x=0;x<=w;x+=3)c.lineTo(x,top+Math.sin(x/w*7+t/speed+off)*(still.matches?0:amp));
   c.lineTo(w,h);c.fill();
  }
  if(pct>=80&&!still.matches){c.fillStyle='rgba(255,255,255,.65)';const n=pct>=100?9:5;
   for(let i=0;i<n;i++){const k=(t/(1100+i*170)+i*.37)%1,y=h*.93-(h*.93-top)*k;c.beginPath();c.arc(w/2+Math.sin(i*5+t/500)*w*.14,y,1+i%3*.6,0,7);c.fill()}}
  c.restore();
  c.strokeStyle=dark?'rgba(255,255,255,.45)':'rgba(35,60,40,.4)';c.lineWidth=1.3;c.stroke(P);
  c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=2;c.lineCap='round';c.beginPath();c.moveTo(w*.38,h*.48);c.lineTo(w*.38,h*.78);c.stroke();
  /* значок внутри сосуда */
  if(type==='prune'||type==='loosen'){c.save();c.translate(w/2-12*w/50,h*.54-12*w/50);c.scale(w/50,w/50);c.strokeStyle=dark?'#fff':'#1f3524';c.lineWidth=1.6;
   c.stroke(new Path2D(type==='prune'?'M9 6a3 3 0 1 1-6 0a3 3 0 0 1 6 0M9 18a3 3 0 1 1-6 0a3 3 0 0 1 6 0M8.5 8l11 10M8.5 16l11-10':'M14 4l6 6M17 7l-6 6M11 9l4 4-4 6c-3 3-9 0-7-4z'));c.restore()}
 }
 function frame(t){raf=requestAnimationFrame(frame);if(t-last<32)return;last=t;
  for(const cv of live){if(!cv.isConnected){live.delete(cv);io.unobserve(cv);continue}if(cv.visible)draw(cv,t)}}
 const io=new IntersectionObserver(es=>es.forEach(e=>e.target.visible=e.isIntersecting));
 return{mount(root){root.querySelectorAll('canvas.vessel').forEach(cv=>{live.add(cv);io.observe(cv)});if(!raf)raf=requestAnimationFrame(frame)}};
})();
function bubbleSound(){
 try{const A=bubbleSound.ctx||(bubbleSound.ctx=new AudioContext());A.resume();
  [0,.09,.17].forEach((d,i)=>{const o=A.createOscillator(),g=A.createGain(),t=A.currentTime+d;o.frequency.setValueAtTime(260+i*90,t);o.frequency.exponentialRampToValueAtTime(700+i*150,t+.09);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.12,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.11);o.connect(g).connect(A.destination);o.start(t);o.stop(t+.12)})}catch(e){}
}
