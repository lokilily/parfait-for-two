// 接 AI 的地方：把现在这杯告诉 AI、收稿、校验、照稿做、存下来。外面用的都在 window.PARFAIT 上，写法见 docs/CONNECT.md
(()=>{const P=window.P,{S,D}=P,C=window.PARFAIT,r=P.r;
C.names=Object.assign({me:'我',ai:'TA'},C.names);C.version='1.0.0';
C.setNames=n=>{Object.assign(C.names,n);P.换称呼()};
// ———————————— 校验：不认得的料、味、样都挑出来，说清有哪些可选 ————————————
const 盘=['花藤','蕾丝','粉'],形=['圈','弹簧','心','S','弧'];
const 杯=Object.fromEntries(Object.entries(P.GL).flatMap(([k,g])=>[[k,k],[g.n,k],[g.n.replace(/杯$/,''),k]]));Object.assign(杯,{宽碟:'coupe',直身:'tall',花口:'ruffle',喇叭:'trumpet',郁金香:'tulip',红酒:'wine'});
const 名=id=>D[id].n,味们=id=>(D[id].fl||[]).map(f=>f.n).filter(Boolean),样们=id=>(D[id].forms||[]).map(f=>f.n).filter(Boolean);
const 全名=()=>[...new Set([...Object.keys(P.别名),...Object.keys(D).map(k=>D[k].n)])];
const 近=(q,L)=>{const a=new Set(q);const o=L.map(n=>[n,[...new Set(n)].filter(c=>a.has(c)).length/Math.sqrt(n.length)]).filter(x=>x[1]>0).sort((x,y)=>y[1]-x[1]).slice(0,3).map(x=>x[0]);return o.length?'，相近的有：'+o.join('、'):''};
const 对上=(q,L)=>{q=String(q).trim();return L.find(n=>n===q)||L.find(n=>n.includes(q))||L.filter(n=>q.includes(n)).sort((a,b)=>b.length-a.length)[0]||null};
const 数=(v,a,b,d)=>{v=+v;return Number.isFinite(v)?Math.min(b,Math.max(a,v)):d};
const 组=x=>x==null||x===''?[]:Array.isArray(x)?x:[x];
const 位=w=>{if(!w||typeof w!=='object')return;const o={};for(const k of['top','in'])if(Array.isArray(w[k])&&w[k].length>=2&&w[k].slice(0,2).every(v=>Number.isFinite(+v)))o[k]=[+w[k][0],数(w[k][1],0,5,0)];if(Number.isFinite(+w.wall)){o.wall=+w.wall;o.h=数(w.h,0,1,.1)}if(!o.top&&!o.in&&o.wall==null)return;for(const k of['turn','yaw','lean'])if(Number.isFinite(+w[k]))o[k]=+w[k];if(w.避)o.避=1;if(w.顶)o.顶=1;return o};
C.check=(g,o={})=>{const 错=[],提醒=[],模式=o.模式||o.mode||'整杯';if(!g||typeof g!=='object'||Array.isArray(g))return{ok:false,能做:false,错:['要一个 JSON 对象'],提醒,稿:null};
 // 一样料：where 写在哪一栏，acts 这一栏能放哪类，def 这一栏默认是什么
 const 一样=(x,where,acts,def)=>{const q=typeof x==='string'?(def&&!全名().includes(x)?{味:x}:{料:x}):{...x};if(!q.料&&def)q.料=def;if(!q.料){错.push(`${where}：没写「料」`);return null}
  const k=P.别名[q.料]?P.认({料:q.料}):{料:P.找料(q.料)},id=k.料;if(!id||!D[id]){错.push(`${where}：没有「${q.料}」这样料${近(String(q.料),全名())}`);return null}
  if(!acts.includes(D[id].act)){错.push(`${where}：「${q.料}」${({pour:'是倒进杯里的，写在「层」里',put:'是一件一件放的，写在「冰、心、陪、高、小」里',pipe:'写在「奶油」里',ribbon:'写在「高」里',dust:'写在「撒」里',drizzle:'写在「淋」里'})[D[id].act]}`);return null}
  const t={...q,料:q.料},W=味们(id),F=样们(id);
  if(q.味!=null&&q.味!==''){const w=W.length?对上(q.味,W):null;if(w)t.味=w;else if(!W.length||k.味!=null&&!W.includes(q.味))delete t.味;else{错.push(`${where}：「${名(id)}」没有「${q.味}」这个味，有：${W.join('、')}`);return null}}
  else{delete t.味;if(k.味==null&&W.length>1&&['pour','pipe','drizzle','dust'].includes(D[id].act)||id==='ice'&&q.味==null){错.push(`${where}：「${名(id)}」要写「味」，有：${W.join('、')}`);return null}}
  if(q.样!=null&&q.样!==''){const w=F.length?对上(q.样,F):null;if(w)t.样=w;else delete t.样}else delete t.样;
  if(q.花嘴!=null){const w=对上(q.花嘴,D.pipe.forms.map(f=>f.n));if(w)t.花嘴=w;else{提醒.push(`${where}：没有「${q.花嘴}」，用星形花嘴`);delete t.花嘴}}
  if(q.大小!=null)t.大小=数(q.大小,.3,1.8,1);if(q.几!=null)t.几=Math.round(数(q.几,1,12,1));if(q.份!=null)t.份=数(q.份,.1,6,1);if(q.放哪!=null){const w=位(q.放哪);if(w)t.放哪=w;else delete t.放哪}if(q.在!=null&&!(Array.isArray(q.在)&&q.在.length>=2&&q.在.every(v=>Number.isFinite(+v))))delete t.在;
  if(id==='ribbon'){if(q.形&&!形.includes(q.形)&&!q.点){提醒.push(`${where}：没有「${q.形}」这个形，用圈`);t.形='圈'}if(q.点&&!(Array.isArray(q.点)&&q.点.length>1&&q.点.length<=200&&q.点.every(p=>Array.isArray(p)&&p.length>=2&&p.every(v=>Number.isFinite(+v)))))delete t.点}
  // 只留认得的字段，数字都夹在合理的范围里
  const z={};for(const k of['料','味','样','几','大小','份','花嘴','放哪','形','点','画'])if(t[k]!=null)z[k]=t[k];for(const[k,a,b]of[['歪',-3.2,3.2],['朝',-360,360],['高',0,1],['起',-360,360],['长',.5,8],['久',.2,3],['lean',-3,3]])if(q[k]!=null&&typeof q[k]!=='object'){const v=数(q[k],a,b,null);if(v!=null)z[k]=v}if(t.在!=null)z.在=[数(t.在[0],-360,360,0),数(t.在[1],0,5,0)];if(q.宽!=null)z.宽=id==='ribbon'?(对上(q.宽,D.ribbon.forms.map(f=>f.n))||0):数(q.宽,.5,4,1.5);if(q.圈!=null)z.圈=Math.round(数(q.圈,3,20,9));if(q.几道!=null)z.几道=Math.round(数(q.几道,1,12,5));if(q.正)z.正=1;if(q.顶)z.顶=1;if(id==='plaque'&&q.刻)z.刻=String(q.刻).slice(0,12);if(z.画&&z.画!=='一圈')delete z.画;if(z.点)z.点=z.点.map(p=>p.slice(0,3).map(v=>数(v,-9,9,0)));
  return z};
 const 动=(x,i)=>{const w=`动作[${i+1}]`;if(!x||typeof x!=='object'){错.push(w+'：要一个对象');return null}const a={倒:'pour',放:'put',挤:'pipe',画:'ribbon',淋:'drizzle',撒:'dust'}[x.做];if(!a){错.push(`${w}：没有「${x.做}」这个动作，有：倒、放、挤、画、淋、撒`);return null}const def={pipe:'pipe',ribbon:'ribbon',drizzle:'drizzle',dust:'dust'}[a],t=一样(def?{...x,料:def}:x,w,[a]);if(!t)return null;t.做=x.做;if(def)delete t.料;if(x.厚!=null)t.厚=数(x.厚,.2,8,1);return t};
 const 收=(k,acts,def,max)=>{const L=组(g[k]).map((x,i,A)=>一样(x,A.length>1?`${k}[${i+1}]`:k,acts,def)).filter(Boolean);if(L.length>max)提醒.push(`${k}：写了 ${L.length} 样，只用前 ${max} 样`);return L.slice(0,max)};
 const t={},字=(k,n)=>{if(g[k]==null)return;const v=String(g[k]).trim().replace(/\s*\n\s*/g,k==='他写的'?'\n':' ');if([...v].length>n)错.push(`「${k}」有 ${[...v].length} 个字，最多 ${n} 个`);t[k]=[...v].slice(0,n).join('')};
 字('名',12);字('法文',44);字('一句话',26);字('他写的',C.wordsMax||300);字('署名',20);for(const k of['事','主意','拿掉'])if(g[k]!=null)t[k]=String(g[k]).slice(0,600);if(g.色&&typeof g.色==='object')t.色=g.色;if(Number.isFinite(+g.种))t.种=+g.种;
 if(模式==='接着做'){t.动作=组(g.动作||g.另外).map(动).filter(Boolean).slice(0,12);if(!t.动作.length&&!错.length)错.push('「动作」是空的，至少做一样');return{ok:!错.length,能做:!!t.动作.length,错,提醒,稿:t}}
 if(!t.名)错.push('没写「名」');else{P.名册.list=[...P.台上].filter(c=>!c.样).map(c=>({名:c.名,法:c.法文}));for(const c of P.名册.对(t.名,t.法文||''))(c.硬?错:提醒).push(c.话+(c.硬?'，换一个':'，能换个角度更好'))}
 if(g.杯!=null){const k=杯[g.杯];if(k)t.杯=k;else 错.push(`没有「${g.杯}」这种杯子，有：${Object.keys(P.GL).join('、')}`)}
 if(g.盘){if(盘.includes(g.盘)||/^(不用盘|无|没有)$/.test(g.盘))t.盘=g.盘;else 提醒.push(`没有「${g.盘}」这种盘，就不用盘了`)}
 if(g.动作){t.动作=组(g.动作).map(动).filter(Boolean).slice(0,40);if(!t.动作.length)错.push('「动作」是空的');return{ok:!错.length,能做:!!t.动作.length,错,提醒,稿:t}}
 if(P.轮廓[g.轮廓])t.轮廓=g.轮廓;else 错.push(`没有「${g.轮廓??''}」这个轮廓，有：${Object.keys(P.轮廓).join('、')}`);
 t.层=收('层',['pour'],null,6);if(!t.层.length)错.push('「层」一层都没有');if(g.壁)t.壁=收('壁',['put'],null,1)[0];
 for(const[k,a,d,m]of[['冰',['put'],'ice',3],['心',['put'],null,2],['陪',['put'],null,6],['高',['put','ribbon'],null,2],['小',['put'],null,4]])if(g[k]!=null)t[k]=收(k,a,d,m);
 for(const[k,a]of[['奶油','pipe'],['淋','drizzle'],['撒','dust']])if(g[k]){const x=收(k,[a],a,1)[0];if(x)t[k]=x}if(g.另外)t.另外=组(g.另外).map(动).filter(Boolean).slice(0,12);
 if(!组(t.心).length)提醒.push('没有主角（「心」是空的）');
 return{ok:!错.length,能做:!!t.层.length,错,提醒,稿:t}};
// ———————————— 告诉 AI 的那一份 ————————————
const 翻=c=>{try{return(JSON.parse(c.存||'{}').gao)||{}}catch(e){console.warn('这杯的稿没读出来',c.名,e);return{}}};
C.see=()=>P.maker.see();
C.context=(模式='整杯')=>({v:1,模式,称呼:{...C.names},时间:new Date().toLocaleString('zh-CN',{dateStyle:'full',timeStyle:'short'}),白天夜里:r.night?'夜里':'白天',现在这杯:P.空着()?'空杯子':C.see(),名册:P.台上.filter(c=>!c.样).slice(0,40).map(c=>{const g=翻(c);return{名:c.名,法文:c.法文||'',轮廓:g.轮廓,杯:g.杯,主色:g.色&&g.色.主}})});
// 现在这杯的照片（JPEG 的 data URL），w 是宽
const 照=(w,o)=>{const H=Math.round(w*1.44),h=P.hiY()+1.25,lo=S.plate?-1.4:.1,R=Math.max(S.glass.max||4,3),hh=Math.max((h-lo)/.86,R*2.3*1.44);return P.出杯(w,H,{hh,c:(h+lo)/2,pit:.10,night:r.night?1:0,n:10,...o})};
C.picture=(w=640)=>{const u=照(w),c=document.createElement('canvas');c.width=u.width;c.height=u.height;const x=c.getContext('2d');x.fillStyle=r.night?'#000':'#fdfcfa';x.fillRect(0,0,c.width,c.height);x.drawImage(u,0,0);return c.toDataURL('image/jpeg',.86)};
// 手边有什么：照着现在的料现写，加了新料这里跟着多
C.pantry=()=>{const o=[],跳=new Set(['raspberry','blueberry','kiwi','fig','tablet','plaque']),行=id=>{const W=味们(id),F=样们(id);return 名(id)+(F.length>1?`（样：${F.join('、')}）`:'')+(W.length>1?`（味：${W.join('、')}）`:'')};for(const[c,n]of P.CATS){if(c==='glass'){o.push('杯：'+Object.entries(P.GL).map(([k,g])=>k+' '+g.n).join('、'));continue}if(c==='plate'){o.push('盘：'+盘.join('、')+'（不写就不用盘）');continue}o.push(n+'：'+Object.keys(D).filter(k=>D[k].cat===c&&!跳.has(k)).map(行).join('；'))}return o.join('\n')};
// ———————————— 问 AI 要一份稿 ————————————
const 读=x=>{if(x&&typeof x==='object')return x.稿||x.draft||x;const s=String(x||''),a=s.indexOf('{'),b=s.lastIndexOf('}');if(a<0||b<a)throw Error('没有找到 JSON');const g=JSON.parse(s.slice(a,b+1));return g.稿||g.draft||g};
if(!C.ask&&C.askURL)C.ask=async(ctx,{signal})=>{const q=await fetch(C.askURL,{method:'POST',headers:{'content-type':'application/json',...C.headers},body:JSON.stringify(ctx),signal}),t=await q.text();if(!q.ok)throw Error(`后端回了 ${q.status}：${t.slice(0,200)}`);return t};
const 限时=(p,ms,sig)=>new Promise((ok,no)=>{const t=setTimeout(()=>no(Error('等太久了')),ms);sig.addEventListener('abort',()=>no(Error('不等了')),{once:true});Promise.resolve(p).then(v=>{clearTimeout(t);ok(v)},e=>{clearTimeout(t);no(e)})});
const 要=async(模式,sig,加)=>{const ctx={...C.context(模式),...加};let 末=null;for(let i=0;i<=(C.retries??2);i++){const raw=await 限时(C.ask(JSON.parse(JSON.stringify(ctx)),{signal:sig}),C.timeout||120000,sig);if(raw==null||raw==='')return null;let g,k;try{g=读(raw)}catch(e){ctx.错=['回来的不是能读的 JSON：'+e.message];ctx.上次=String(raw).slice(0,3000);console.warn('芭菲：'+ctx.错[0]);continue}if(g.留着||模式!=='整杯'&&!Object.keys(g).length)return null;k=C.check(g,{模式});if(k.ok)return k.稿;末=k;ctx.错=k.错;ctx.上次=g;console.warn('芭菲：稿里有几处不对，请 AI 改',k.错)}
 if(末&&末.能做){console.warn('芭菲：还有不对的，去掉那几样照做',末.错);if(!末.稿.名)末.稿.名='';return 末.稿}throw Error('回来的稿用不了')};
const 接=P.接={等着:0,掐:null,有:()=>typeof C.ask==='function',算了(){接.掐&&接.掐.abort()}};
const 叫=()=>{const n=P.称('ai');return n+(/[\x21-\x7e]$/.test(n)?' ':'')};
const 想着=async f=>{接.掐=new AbortController();接.等着=1;P.maker.busy=1;P.换称呼();const 说=()=>P.say(叫()+'在想'),t=setInterval(说,1900);说();try{return[await f(接.掐.signal)]}catch(e){if(接.掐.signal.aborted)P.say('好，不等了');else{console.error('芭菲：没接上',e);P.say('这次没接上，再请一次')}return null}finally{clearInterval(t);接.等着=0;P.maker.busy=0;P.换称呼()}};
接.请=async()=>{const 整=P.空着(),a=await 想着(sig=>要(整?'整杯':'接着做',sig));if(!a)return;const g=a[0];if(!g){P.say(叫()+'说这样就好');return}
 if(!整){await P.maker.run(g.动作.map(P.认),'ai',{fast:1});if(g.一句话)P.say(g.一句话);return}await P.做稿(g);
 for(let i=1;i<(C.rounds||1);i++){for(let q=0;q<80&&(P._i.pour||P.live.length);q++)await new Promise(f=>setTimeout(f,50));await new Promise(f=>setTimeout(f,400));const cv=照(300,{n:4,vis:2}),v=P.看(cv);S.稿=g;const b=await 想着(sig=>要('看一眼',sig,{图:C.picture(640),话:v.话,上次:g}));if(!b||!b[0])break;P.清杯();await P.做稿(b[0])}};
// 外面直接塞一份稿进来做（比如 AI 在聊天里写的）
C.make=async g=>{const k=C.check(读(g));if(!k.ok&&!k.能做)throw Error(k.错.join('\n'));if(k.错.length)console.warn('芭菲：去掉不对的几样照做',k.错);while(P.忙着())await new Promise(f=>setTimeout(f,200));if(!P.空着())P.清杯();await P.做稿(k.稿);return k};
// ———————————— 端上桌、放上展示台，告诉外面 ————————————
const 里=window.parent!==window,主=C.host||location.origin,寄=o=>{if(里)try{window.parent.postMessage(o,主)}catch(e){console.warn('没寄出去',e)}};
P.报=(类,m)=>{const n=m.卡[r.night]?r.night?1:0:m.卡[0]?0:1,cup={名:m.名,法文:m.法文||'',一句话:m.一句话||'',他写的:m.他写的||翻(m).他写的||'',日:m.日,存:m.存,样子:类==='serve'?C.see():undefined,卡片:()=>m.卡[n].toDataURL('image/jpeg',.9)};const f=C[类==='serve'?'onServe':'onShelf'];try{f&&f(cup)}catch(e){console.error('onServe / onShelf 里出错',e)}if(里)setTimeout(()=>寄({parfait:类,cup:{...cup,卡片:cup.卡片()}}),60)};
// ———————————— 放在 iframe 里：跟外层页面说话（只认 host 那个地址）————————————
if(里){const 信=new Map();let 号=0;addEventListener('message',e=>{if(e.source!==window.parent||e.origin!==主)return;const d=e.data||{};if(d.parfait==='config'){if(d.names)C.setNames(d.names);if(d.ask)C.ask=(ctx,{signal})=>new Promise((ok,no)=>{const id=++号;信.set(id,[ok,no]);signal.addEventListener('abort',()=>{信.delete(id);寄({parfait:'cancel',id})},{once:true});寄({parfait:'ask',id,ctx})})}else if(d.parfait==='answer'){const w=信.get(d.id);if(!w)return;信.delete(d.id);d.error?w[1](Error(d.error)):w[0](d.draft)}else if(d.parfait==='make')C.make(d.draft).catch(x=>console.error('芭菲：这份稿做不了',x));else if(d.parfait==='night')P.夜(!!d.on)})}
const 等=setInterval(()=>{if(!P.ready)return;clearInterval(等);寄({parfait:'ready'});try{C.onReady&&C.onReady(C)}catch(e){console.error('onReady 里出错',e)}},60);
})();
