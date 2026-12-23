// 自己动手的那部分：给这杯起名字、自己写几句印在卡上、把卡和成品存成图
(()=>{const P=window.P,{S,ui}=P,C=window.PARFAIT,r=P.r;
const el=(t,c,p,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;p&&p.append(e);return e};
const 钮=(t,f,p)=>{const b=el('button','t',p,t);b.onclick=e=>{e.stopPropagation();f()};return b};
// ———— 写几句 ————
const 页=el('div','xie',ui),名=el('input','',页),话=el('textarea','',页),底=el('div','',页);
名.maxLength=12;名.spellcheck=话.spellcheck=false;话.maxLength=C.wordsMax||300;话.rows=6;
for(const e of[名,话])e.addEventListener('keydown',k=>k.stopPropagation());
let 忙=0;const 关=()=>{页.classList.remove('on');名.blur();话.blur()};
const 写=()=>{const m=P.手里();if(!m||忙)return;名.value=m.名;话.value=m.他写的||'';页.classList.add('on');话.focus()};
const 好=async()=>{const m=P.手里();if(!m||忙)return;const n=名.value.trim()||m.名,t=话.value.trim();if(n===m.名&&t===(m.他写的||'')){关();return}
 if(n!==m.名&&P.台上.some(c=>c.名===n&&!c.样)){名.select();P.say('「'+n+'」用过了');return}
 忙=1;关();S.name=n;S.稿={...(S.稿||{}),名:n,他写的:t,自己写:1};m.名=n;m.他写的=t;m.存=P.snap();P.画题();P.autosave();try{await P.重卡()}catch(e){console.error('卡没画出来',e);P.say('卡片没画出来，再试一次')}finally{忙=0}};
钮('不写了',关,底);钮('写好了',好,底);
// ———— 存图：手机上走系统的分享，存进相册；不支持的给一张能长按的；电脑上直接下载 ————
const 看=el('div','kan',ui);看.onclick=()=>{看.classList.remove('on');看.innerHTML=''};
P.存图=async(c,n)=>{const b=await new Promise(f=>c.toBlob(f,'image/jpeg',.95));if(!b){P.say('图没存成，再试一次');return}const f=new File([b],n.replace(/[\\/:*?"<>|\s]+/g,'-')+'.jpg',{type:'image/jpeg'}),手=matchMedia('(pointer:coarse)').matches;
 if(手&&navigator.canShare&&navigator.canShare({files:[f]}))try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return;console.warn('分享打不开，换成长按存',e)}
 const u=URL.createObjectURL(b);if(手){看.innerHTML='';const i=el('img','',看);i.src=u;el('p','',看,'长按图片存下来');看.classList.add('on');return}const a=el('a');a.href=u;a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(u),4e3)};
// 卡底下多一排：AI 写了话的卡不给改字
P.卡钮=(box,f)=>{const m=P.手里(),q=el('div','cdy');box.before(q);if(m&&(!m.他写的||(S.稿&&S.稿.自己写)))钮(m.他写的?'改几句':'写几句',写,q);钮('存图',()=>P.存图(f,(m?m.名:'芭菲')),q)};
// 展示台上：存一张 3:4 的，杯子和卡都在里头
P.台钮=shv=>{const b=钮('存图',()=>{const[c,i]=P.台图();c&&P.存图(c,i<0?'芭菲':P.台上[i].名)},shv);b.classList.add('cun');if(typeof C.credits==='function'){const a=el('button','chu',shv,'素材出处');a.type='button';a.onclick=C.credits}else if(C.credits!==false){const a=el('a','chu',shv,'素材出处');a.href=C.base+(C.credits||'credits.html');a.target='_blank';a.rel='noopener'}
 // 自己做的那杯，点两下拿掉；样品不给拿
 const 拿=钮('拿掉',()=>{if(!拿.真){拿.真=1;拿.textContent='真的拿掉';拿.表=setTimeout(复原,2600);return}复原();P.拿掉(P.正看()).catch(e=>{console.error('没拿掉',e);P.say('没拿掉，再试一次')})},shv),复原=()=>{clearTimeout(拿.表);拿.真=0;拿.textContent='拿掉'};拿.classList.add('na');拿.style.display='none';
 P.台变=i=>{const m=P.台上[i];if(拿.看!==m){拿.看=m;复原();拿.style.display=m&&!m.样?'':'none'}}};
P.台钮(document.querySelector('.shv'));
})();
