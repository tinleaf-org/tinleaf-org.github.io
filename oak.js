'use strict';
const $ = selector=>document.querySelector(selector);
const leaf=$('.relic'), air=$('.air'), acorn=$('.acorn'), sprout=$('.sprout'), moth=$('.moth');
const still=matchMedia('(prefers-reduced-motion: reduce)');
const random=Math.random;
const layers=[...document.querySelectorAll('canvas')];

// Local clock only. Southern live oaks stay green through the winter.
function light(date){
  const day=date.getHours()+date.getMinutes()/60;
  const daylight=(1-Math.cos(day*Math.PI/12))/2;
  const gold=Math.exp(-(((day-7)/1.6)**2))+Math.exp(-(((day-18)/1.6)**2));
  const season=(date.getMonth()+date.getDate()/31)*Math.PI/6;
  const warm=Math.cos(season-3.4);
  const autumn=Math.max(0,Math.cos(season-5))**5;
  const rgb=[33+24*daylight+31*gold+15*autumn,65+32*daylight+8*warm+9*gold,65+16*daylight-8*warm-10*autumn];
  return 'rgb('+rgb.map(Math.round).join(',')+')';
}
let lastPaint='';
function paint(){
  const W=layers[0].clientWidth,H=layers[0].clientHeight;
  if(!W||!H)return;
  const scale=Math.min(2,devicePixelRatio,2200/Math.max(W,H));
  const sky=light(new Date());
  const key=[W,H,scale,sky].join('/');
  if(key===lastPaint)return;
  lastPaint=key;
  const [base,...branches]=layers.map(c=>{
    c.width=Math.round(W*scale);c.height=Math.round(H*scale);
    const ctx=c.getContext('2d');
    ctx.scale(scale,scale);
    return ctx;
  });
  drawGrove(base,W,H,branches,sky);
}
let resizeTimer;
new ResizeObserver(()=>{
  clearTimeout(resizeTimer);
  resizeTimer=setTimeout(paint,120);
}).observe(layers[0]);
paint();
setInterval(()=>{if(!document.hidden)paint()},60000);

// A small highlight and a wider diffraction band move at different rates.
function shine(x,y){
  if(still.matches)return;
  x=Math.max(-.5,Math.min(.5,x));y=Math.max(-.5,Math.min(.5,y));
  const props={x:-y*27+'deg',y:x*34+'deg',shine:50-63*x-30*y+'%',angle:118+x*28-y*19+'deg',
    hx:50+68*x+'%',hy:47+70*y+'%'};
  for(const name in props)leaf.style.setProperty('--'+name,props[name]);
}
window.addEventListener('pointermove',e=>shine(e.clientX/innerWidth-.5,e.clientY/innerHeight-.5));
let center=null,requested=false;
function tilt(e){
  if(still.matches||e.beta==null||e.gamma==null)return;
  if(!center)center=[e.gamma,e.beta];
  const angle=(screen.orientation?.angle??window.orientation??0)*Math.PI/180;
  const x=(e.gamma-center[0])/55,y=(e.beta-center[1])/55;
  shine(x*Math.cos(angle)+y*Math.sin(angle),y*Math.cos(angle)-x*Math.sin(angle));
}
window.addEventListener('orientationchange',()=>center=null);
async function enableTilt(){
  if(requested||still.matches||!window.DeviceOrientationEvent)return;
  requested=true;
  try{
    if(DeviceOrientationEvent.requestPermission && await DeviceOrientationEvent.requestPermission()!=='granted')return;
    window.addEventListener('deviceorientation',tilt);
  }catch{ /* Dragging still works without sensor access. */ }
}
if(window.DeviceOrientationEvent&&!DeviceOrientationEvent.requestPermission)enableTilt();

function glow(parent,size){
  const dot=document.createElement('i');
  dot.style.width=size+'px';
  parent.append(dot);
  return dot;
}
function motes(){
  air.replaceChildren();
  if(still.matches)return;
  for(let i=0;i<30;i++){
    const dot=glow(air,1+random()**2*2.6);
    dot.style.left=random()*100+'%';dot.style.top=13+random()*90+'%';
    const duration=7000+random()*11000;
    dot.animate([{opacity:0},{opacity:.3+random()*.6},{opacity:0,transform:'translate('+(random()*10-5)+'vmin,-12vmin)'}],
      {duration,delay:-random()*duration,iterations:Infinity,easing:'ease-in-out'});
  }
}
function land(){
  if(still.matches||document.hidden||leaf.classList.contains('awake')||$('.landing'))return;
  const dot=glow($('.leaf'),2);
  dot.className='landing';
  const direction=random()<.5?-1:1;
  dot.animate([
   {opacity:0,transform:'translate('+direction*31+'vmin,-14vmin)'},
   {opacity:1,transform:'translate('+direction*15+'vmin,4vmin)',offset:.23},
   {opacity:.85,transform:'translate(0,0)',offset:.43},
   {opacity:1,transform:'translate(0,0)',offset:.68},
   {opacity:0,transform:'translate('+direction*-26+'vmin,-19vmin)'}
  ],{duration:7500,easing:'ease-in-out'}).onfinish=()=>dot.remove();
}
setTimeout(land,17000);
setInterval(land,54000);
motes();

function kindle(full){
  if(leaf.classList.contains('awake')||(!full&&leaf.classList.contains('lit')))return;
  const state=full?'awake':'lit';
  leaf.classList.add(state);
  setTimeout(()=>leaf.classList.remove(state),full?6200:1400);
  if(!full)return;
  // A few lights answer from the tree line, never a burst from the emblem.
  for(let i=0;i<12;i++){
    const dot=glow(air,1+random()*1.5);
    dot.style.left=(i%2?72+random()*24:4+random()*24)+'%';
    dot.style.top=24+random()*60+'%';
    if(still.matches){
      dot.style.opacity=.35;
      setTimeout(()=>dot.remove(),6000);
      continue;
    }
    dot.animate([
      {opacity:0,transform:'translate(0,0)'},
      {opacity:.32+random()*.27,offset:.48},
      {opacity:0,transform:'translate('+(random()*22-11)+'px,-24px)'}
    ],{duration:3300+random()*1800,delay:random()*2600,fill:'both',easing:'ease-in-out'}).onfinish=()=>dot.remove();
  }
}

// Preserve native keyboard activation. Suppress the click following a long press.
let holdTimer,active=null,held=false,touch=false;
function start(id){
  if(active!==null)return;
  active=id;held=false;
  leaf.classList.add('holding');
  holdTimer=setTimeout(()=>{
    held=true;
    leaf.classList.remove('holding');
    kindle(true);
  },3000);
}
function stop(){
  clearTimeout(holdTimer);
  leaf.classList.remove('holding');active=null;
}
leaf.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  touch=e.pointerType==='touch';
  leaf.setPointerCapture(e.pointerId);
  start(e.pointerId);
});
for(const event of ['pointerup','pointercancel','lostpointercapture']){
  leaf.addEventListener(event,e=>{if(active===e.pointerId)stop()});
}
leaf.addEventListener('contextmenu',e=>e.preventDefault());
leaf.addEventListener('keydown',e=>{
  if(e.key===' '&&!e.repeat){touch=false;start('space')}
  if(e.key==='Enter')held=false;
});
leaf.addEventListener('keyup',e=>{if(e.key===' ')stop()});
leaf.addEventListener('blur',stop);
window.addEventListener('blur',stop);
leaf.addEventListener('click',()=>{
  if(held){held=false;return}
  kindle(false);
  if(touch)enableTilt();
});

// Each new visit has an independent one percent chance. No visitor identifier.
function visit(){
  if(document.hidden)return;
  moth.hidden=false;
  if(still.matches){setTimeout(()=>moth.hidden=true,14000);return}
  moth.animate([
    {opacity:0,transform:'translate(26vw,6vh) rotate(-42deg)'},
    {opacity:1,transform:'translate(5vw,3vh) rotate(-15deg)',offset:.22},
    {opacity:1,transform:'translate(-2vw,1vh) rotate(-38deg)',offset:.43},
    {opacity:1,transform:'translate(-8vw,-5vh) rotate(-12deg)',offset:.66},
    {opacity:.9,transform:'translate(-3vw,-8vh) rotate(-60deg)',offset:.82},
    {opacity:0,transform:'translate(7vw,-21vh) rotate(-31deg)'}
  ],{duration:14500,easing:'ease-in-out'}).onfinish=()=>moth.hidden=true;
}
if(random()<.01){
  const arrive=()=>{
    if(document.hidden)return;
    document.removeEventListener('visibilitychange',arrive);
    setTimeout(visit,5500);
  };
  document.addEventListener('visibilitychange',arrive);
  arrive();
}

let restTimer,fall;
function drop(){
  if(document.hidden){
    document.addEventListener('visibilitychange',()=>setTimeout(drop,8000),{once:true});
    return;
  }
  const side=random()<.5?1:-1;
  const x=50+side*(33+random()*7);
  for(const node of [acorn,sprout])node.style.left='calc('+x+'% - '+(node===acorn?'27px':'clamp(14.5px,2.5vmin,22px)')+')';
  acorn.hidden=false;
  if(!still.matches){
    fall=acorn.animate([
      {transform:'translate('+(-side*5)+'vw,-80vh) rotate(-95deg)',opacity:0,easing:'ease-in'},
      {transform:'translate('+(-side*4)+'vw,-75vh) rotate(-68deg)',opacity:1,offset:.14,easing:'ease-in'},
      {transform:'translate(0,0) rotate(20deg)',offset:.76,easing:'ease-out'},
      {transform:'translate(0,-.65vh) rotate(-8deg)',offset:.86,easing:'ease-in'},
      {transform:'translate(0,0) rotate(0deg)'}
    ],{duration:1550});
  }
  function retire(){
    if(acorn===document.activeElement||acorn.matches(':hover')){
      restTimer=setTimeout(retire,2500);
      return;
    }
    acorn.hidden=true;
  }
  restTimer=setTimeout(retire,19000);
}
acorn.addEventListener('focus',()=>fall?.finish());
acorn.addEventListener('click',()=>{
  clearTimeout(restTimer);fall?.cancel();acorn.hidden=true;
  sprout.removeAttribute('hidden');

});
setTimeout(drop,35000+random()*40000);
still.addEventListener('change',()=>{
  stop();motes();leaf.removeAttribute('style');
  $('.landing')?.remove();
  if(still.matches){fall?.finish();moth.getAnimations().forEach(a=>a.finish())}
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)stop();
  else {center=null;paint()}
});
