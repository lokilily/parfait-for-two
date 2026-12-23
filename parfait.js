// 入口：建画布、按顺序装脚本。index.html 用它，直接放进你自己的页面也用它
(()=>{
const C=window.PARFAIT=window.PARFAIT||{},me=document.currentScript;
C.base=C.base||new URL('.',me&&me.src||location.href).href;
const LIST=['m','geo','bvh','glsl','gfx','fill','fast','food','phys','cols','col','band','main','ray','sauce','hist','ui','maker','compose','paint','plate','wet','fine','glass','page','card','look','open','diy','boot'];
const css=h=>new Promise((ok,no)=>{const l=document.createElement('link');l.rel='stylesheet';l.href=C.base+h;l.onload=ok;l.onerror=()=>no(Error('没下来：'+h));document.head.append(l)});
const js=n=>new Promise((ok,no)=>{const s=document.createElement('script');s.async=false;s.src=C.base+'src/'+n+'.js';s.onload=ok;s.onerror=()=>no(Error('没下来：'+n+'.js'));document.head.append(s)});
C.start=o=>C.ready=C.ready||(async()=>{
  Object.assign(C,o||{});
  // 先定白天夜里：看钟点，或者上次选的，或者网址上的 ?n=0 / ?n=1
  const h=new Date().getHours();let n=h<6||h>=18;
  try{const v=localStorage.getItem('bafei-night');if(v!=null)n=v==='1'}catch(e){console.warn('读不了本机存储',e)}
  const q=new URLSearchParams(location.search).get('n');if(q!=null)n=q==='1';
  document.documentElement.classList.toggle('night',n);
  for(const[t,id]of[['canvas','c'],['div','ld'],['div','ui']])if(!document.getElementById(id)){const e=document.createElement(t);e.id=id;document.body.append(e)}
  await Promise.all([css('fonts/fonts.css'),css('src/ui.css'),css('src/look.css'),css('src/diy.css'),...LIST.slice(0,-1).map(js)]);
  await js(LIST[LIST.length-1]);
  const P=window.P;while(!P.ready){if(P.err)throw Error(P.err);await new Promise(f=>setTimeout(f,40))}
  return C;
})();
C.ready=null;
if(C.auto!==false)C.start().catch(e=>{console.error('芭菲没开起来',e);const l=document.getElementById('ld');if(l)l.textContent='没开起来，刷新再试一次'});
})();
