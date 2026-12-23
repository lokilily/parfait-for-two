// 手艺：先有稿，再动手。稿里写「为什么、什么颜色、什么轮廓、谁是主角」，这里把它摆成一杯；摆完端远看一眼，说出哪里不对
(()=>{const P=window.P,{S,D,V}=P,r=P.r;
const AL=P.别名={草莓片:['strawberry','切片'],三道圈:['cage','三道圈'],一道圈:['cage','一道圈'],巧克力卷:['cage','卷'],巧克力片:['shard'],糖网:['lace'],糖丝:['thread'],金签:['stick'],银签:['stick',0,'银'],雪花:['star','雪花'],星星:['star','星星'],三色堇:['flower','三色堇'],花瓣:['flower','花瓣'],蛋卷:['wafer','蛋卷'],蛋白霜棒:['wafer','蛋白霜棒'],青提:['grape',0,'阳光玫瑰'],巨峰葡萄:['grape',0,'巨峰'],橘瓣:['orange',0,'甜橙'],葡萄柚瓣:['orange',0,'葡萄柚'],写字牌:['plaque'],巧克力带:['ribbon'],金箔:['gold'],糖珠:['bead'],马卡龙:['macaron'],桃:['flesh','厚块','白桃'],芒果:['flesh','方块','芒果']};
const find=P.找料=n=>D[n]?n:Object.keys(D).filter(k=>D[k].n===n).sort((a,b)=>(b[1]==='_')-(a[1]==='_'))[0];
// 轮廓：角度 0 朝着看的人、90 在右、-90 在左、180 在后。离中心按杯口 3.5 算，大杯自动放开
const LK=P.轮廓={
 塔尖:{满:.80,冰:[{in:[-84,1.7]},{in:[88,1.6]}],奶油:{在:[0,.1],宽:1.75},心:[0,.15],陪:[[-40,2.6],[26,2.9],[62,2.8],[118,2.5],[-104,2.5]],缩:[1,.95,.9,.9,.9],高:[172,1.1],小:[[-8,2.5],[46,2.2],[96,2.3]]},
 月牙:{满:.80,冰:[{in:[-80,1.6]},{in:[92,1.6]}],奶油:{在:[-88,1.7],宽:1.6},心:[-84,1.8],陪:[[-34,2.7],[2,2.9],[32,3.0],[62,3.0],[92,2.9]],缩:[1,.93,.86,.8,.74],高:[-146,1.7],小:[[-12,2.0],[48,2.1],[80,2.2]]},
 孤星:{满:.80,冰:[{in:[0,0]}],奶油:{在:[0,0],宽:1.4},心:[0,.1],陪:[[58,2.5]],缩:[.8],高:[160,1.0],小:[[-40,2.0]]},
 双峰:{满:.80,冰:[{in:[-90,1.8]},{in:[90,1.8]}],奶油:{在:[0,1.6],宽:1.2},心:[-84,1.8],二:[84,1.8],陪:[[0,2.9],[-150,2.2],[150,2.2]],缩:[.85,.8,.8],高:[180,1.0],小:[[-20,2.7],[22,2.7]]},
 花冠:{满:.95,冰:[{in:[0,0]}],奶油:{在:[0,0],宽:2.1},心:[0,.1],环:1,陪:[],高:[172,1.0],小:[[-30,1.9],[36,1.9]]},
 帆:{满:.82,冰:[{in:[-70,1.6]},{in:[104,1.6]}],奶油:{在:[-40,1.9],宽:1.5},心:[-34,2.1],陪:[[30,2.9],[62,2.9],[92,2.6]],缩:[1,.9,.8],高:[156,.9],高二:[-160,1.5],小:[[4,2.6],[76,2.2]]},
 垂枝:{满:.82,冰:[{in:[-84,1.6]},{in:[90,1.6]}],奶油:{在:[-76,1.6],宽:1.6},心:[-72,1.7],陪:[[34,3.2],[60,3.4],[84,3.3],[10,3.1]],缩:[1,1,.95,.9],高:[-152,1.6],小:[[66,2.0],[38,2.0]]},
 雪原:{满:.92,冰:[{in:[-70,1.4]}],奶油:{在:[62,1.9],宽:1.3},心:[-50,1.7],陪:[[20,3.0],[52,3.1],[118,2.6]],缩:[.9,.75,.65],高:[150,1.8],小:[[0,2.3],[84,3.0],[-100,2.8]]}};
const A=x=>x==null?[]:Array.isArray(x)?x:[x];
const it=P.认=o=>{const q=typeof o==='string'?{料:o}:{...o};const a=AL[q.料];if(a){q.料=a[0];if(q.样==null&&a[1])q.样=a[1];if(q.味==null&&a[2])q.味=a[2]}else if(q.料){const f=find(q.料);if(!f)(P.稿错=P.稿错||[]).push(`没有「${q.料}」这样料`);else q.料=f}return q};
P.排=(g)=>{const L=LK[g.轮廓]||LK.月牙,G=new P.Glass(g.杯||'tulip'),K=Math.min(1.45,Math.max(.88,G.r(G.y1)/3.5)),o=[];const at=(p,x={})=>({top:[p[0],p[1]*K],避:1,...x});
 // 每层只说占几份，厚薄这里算
 const ly=A(g.层).map(it),sum=ly.reduce((a,l)=>a+(l.份||1),0)||1,H=(G.y1-G.y0)*Math.min(.90,(g.满||L.满)*(A(g.冰).length>1?1.10:1.03))*(g.壁?.80:1);for(const l of ly)o.push({做:'倒',料:l.料,味:l.味,厚:+(H*(l.份||1)/sum).toFixed(2)});
 if(g.壁){const w=it(g.壁);o.push({做:'放',料:w.料,样:w.样,味:w.味,圈:w.圈||Math.max(6,Math.round(G.r(Math.min(G.y1-1,G.y0+H+1.4))*2.7)),高:w.高??.07,大小:w.大小,正:w.正})}
 const nb=A(g.冰).length,RR=G.r(G.y1),yT=G.y0+H,rT=nb>1?G.r(Math.min(G.y1,yT+1.7)):RR,R2=nb>1?Math.min(2.1,rT*.472):Math.min(2.1,RR*.53),R1=Math.min(2.45,RR*.66);A(g.冰).map(it).slice(0,3).forEach((c,i)=>{const q=(L.冰[i]||{in:[i*130,1]}).in,one=nb===1&&L!==LK.雪原;o.push({做:'放',料:c.料||'ice',样:c.样??0,味:c.味,半径:(one?R1:R2)*(c.大小||1),放哪:c.放哪||{坐:one?[0,0,0]:[q[0],R2*(nb>2?1.05:.88),i?.22:0]}})});
 if(g.奶油){const c=it(g.奶油);if(c.画==='一圈')o.push({做:'挤',味:c.味,花嘴:c.花嘴,画:'一圈'});else o.push({做:'挤',味:c.味,花嘴:c.花嘴,在:c.在||[L.奶油.在[0],L.奶油.在[1]*K],宽:(c.宽||L.奶油.宽)*Math.min(1.12,K)})}
 // 高的、薄的先立在后面，主角最后落在前面
 const hi=A(g.高).map(it);hi.forEach((c,i)=>{const p=i?(L.高二||[L.高[0]+46,L.高[1]+.5]):L.高;if(c.料==='ribbon'||c.形)o.push({做:'画',味:c.味,宽:c.宽,形:c.形||'圈',大小:c.大小||1,点:c.点,朝:c.朝||0,在:c.在||[p[0],p[1]*K]});else o.push({做:'放',料:c.料,样:c.样,味:c.味,大小:c.大小,刻:c.刻,放哪:c.放哪||at(p,{turn:c.歪,lean:c.lean})})});
 const hero=A(g.心).map(it);hero.slice(0,2).forEach((c,i)=>o.push({做:'放',料:c.料,样:c.样,味:c.味,大小:(c.大小||1)*(L.环||L.满>.7?1.08:1),刻:c.刻,心:1,放哪:c.放哪||at(i?(L.二||[L.心[0]+34,L.心[1]+1]):L.心,{turn:c.歪??(i?.25:-.3),yaw:c.朝,避:0,沉:.4})}));
 const co=[];for(const c of A(g.陪).map(it))for(let k=0;k<(c.几||1);k++)co.push(c);
 if(L.环){const n=co.length;co.forEach((c,i)=>o.push({做:'放',料:c.料,样:c.样,味:c.味,大小:(c.大小||.9),放哪:c.放哪||at([(i+.5)*360/n-180/n+((i*37)%7-3)*1.6,(G.r(G.y1)-.75)/K])}))}
 else co.forEach((c,i)=>{const p=L.陪[i]||[-150-i*23,2.5];o.push({做:'放',料:c.料,样:c.样,味:c.味,大小:(c.大小||1)*(L.缩[i]||.8),放哪:c.放哪||at(p,{turn:((i*53)%9-4)*.09})})});
 const sm=[];for(const c of A(g.小).map(it))for(let k=0;k<(c.几||1);k++)sm.push(c);sm.forEach((c,i)=>{const p=L.小[i]||[(i*137)%360-180,2.2];o.push({做:'放',料:c.料,样:c.样,味:c.味,大小:c.大小||.85,放哪:c.放哪||at(p,{顶:c.顶})})});
 if(g.淋){const c=it(g.淋);o.push({做:'淋',味:c.味||c.料,几道:c.几道||5,起:c.起??-30,长:c.长||3})}if(g.撒){const c=it(g.撒);o.push({做:'撒',味:c.味||c.料,久:c.久||.7,宽:c.宽||2.2})}
 for(const x of A(g.另外))o.push(it(x));// 稿子装不下的，直接写动作
 return o};
P.空杯=k=>P.load({gk:k||'tulip',plate:0,l:[],i:[],s:[],d:[],g:[]});
P.照稿做=async g=>{P.manual=true;P.空杯(g.杯);S.name=g.名;S.稿=g;let d=0,er=null;P.maker.run(g.动作?g.动作.map(it):P.排(g),'ai',{fast:1}).then(()=>d=1,e=>{er=e;d=1});await P.pumpUntil(()=>d,90);await P.pump(.8);if(er)throw er};
// ———— 端远看一眼 ————
const lab=c=>{const f=c.map(v=>{v/=255;return v>.04045?Math.pow((v+.055)/1.055,2.4):v/12.92});const X=(f[0]*.4124+f[1]*.3576+f[2]*.1805)/.95047,Y=f[0]*.2126+f[1]*.7152+f[2]*.0722,Z=(f[0]*.0193+f[1]*.1192+f[2]*.9505)/1.08883;const g=t=>t>.008856?Math.cbrt(t):7.787*t+16/116;return[116*g(Y)-16,500*(g(X)-g(Y)),200*(g(Y)-g(Z))]};
const hue=(a,b)=>{const h=(Math.atan2(b,a)*57.3+360)%360;return h<15||h>=345?'粉红':h<45?'红':h<70?'橙棕':h<100?'黄':h<135?'黄绿':h<190?'绿':h<265?'蓝':h<310?'紫':'粉紫'};
P.看=(cv,o={})=>{const W=cv.width,H=cv.height,x=cv.getContext('2d'),d=x.getImageData(0,0,W,H).data,v=cv.vis,say=[],by=new Map();let tot=0;const HU={};const all=[];
 for(const q of v){if(q.id===999||q.id===998)continue;let L=0,a=0,b=0,n=0;for(let i=0;i<q.a.length;i+=3){const p=q.a[i],k=((Math.min(H-1,p[1]*H|0))*W+Math.min(W-1,p[0]*W|0))*4,c=lab([d[k],d[k+1],d[k+2]]);L+=c[0];a+=c[1];b+=c[2];n++;const C=Math.hypot(c[1],c[2]);if(C>14&&c[0]>8){const h=hue(c[1],c[2]);HU[h]=(HU[h]||0)+1;tot++}}if(!n)continue;const ob=q.ob,isL=q.id>=1000&&q.id<2000;const nme=isL?'层'+(Math.round(q.id-1000)):S.items.includes(ob)?P.nm(ob.id0,ob.fm,ob.v):S.strokes.includes(ob)?P.nm(ob.t==='rope'?'pipe':'ribbon',0,ob.v):null;if(!nme)continue;all.push({n:nme,ob,isL,i:q.id-1000,s:q.n,lab:[L/n,a/n,b/n]})}
 const g0=S.稿||{},seen=new Set(all.map(z=>z.ob));for(const i of S.items)if(!seen.has(i)&&i.id0!=='gold'&&i.mode!=='wall'&&!(g0.轮廓==='花冠'))say.push(`${P.nm(i.id0,i.fm,i.v)}：从正面一点都看不见，放了等于没放，拿掉或者挪到前面`);
 const ls=all.filter(z=>z.isL).sort((p,q)=>p.i-q.i);for(let i=1;i<ls.length;i++){const p=ls[i-1],q=ls[i],e=Math.hypot(...p.lab.map((w,k)=>w-q.lab[k]));if(e<11)say.push(`第 ${p.i+1} 层和第 ${q.i+1} 层颜色太近，糊成一层了，换一层或者中间夹一道深的、浅的`)}
 const hs=Object.entries(HU).map(([h,n])=>[h,n/tot]).filter(z=>z[1]>.045).sort((p,q)=>q[1]-p[1]);const fam=h=>['粉红','红','粉紫'].includes(h)?'红粉':['橙棕','黄'].includes(h)?'暖黄':['黄绿','绿'].includes(h)?'绿':h;const fs={};for(const[h,s]of hs)fs[fam(h)]=(fs[fam(h)]||0)+s;const fl=Object.entries(fs).filter(z=>z[1]>.08).sort((p,q)=>q[1]-p[1]);
 if(fl.length>3)say.push(`颜色有 ${fl.length} 家在抢（${fl.map(z=>z[0]+Math.round(z[1]*100)+'%').join('、')}），留两家，再加一点跳的就够`);if(fl.length>1&&fl[0][1]<.42)say.push('没有哪个颜色说了算，让主色多占一点');
 const hero=S.items.filter(i=>i.心),hv=all.filter(z=>hero.includes(z.ob)),big=all.filter(z=>!z.isL&&z.ob.id0!=='ice'&&S.items.includes(z.ob)).sort((p,q)=>q.s-p.s)[0];if(hv.length&&big&&!hero.includes(big.ob)&&big.s>hv[0].s*1.35)say.push(`主角是${hv[0].n}，可是${big.n}比它还大还显眼，把那个收小，或者让它当主角`);
 const G=S.glass,top=Math.max(P.rimY(),...S.items.map(i=>i.p[1]+(i.up?i.g.hi[1]:i.g.r*.7)*i.s),...S.strokes.flatMap(s=>s.pts.map(p=>p[1]))),up=(top-P.rimY())/(P.rimY()-S.gy);if(up<.18)say.push('杯口上面太平了，没有起伏');if(up>1.05)say.push('堆得比杯子还高，看着要倒');
 const n=S.items.filter(i=>i.mode!=='wall').length;if(n>15)say.push(`杯口上摆了 ${n} 件，挤。先拿掉三件最不心疼的`);
 return{颜色:fl.map(z=>z[0]+' '+Math.round(z[1]*100)+'%').join('、'),高出杯口:+up.toFixed(2),件数:n,话:say}};
// ———— 名册：一杯一个名，不许重 ————
const RG=P.名册={list:[],
 对:(名,法='')=>{const c=[],w=名.replace(/[·，、\s的了在与和]/g,'');for(const o of RG.list){if(o.名===名)c.push({硬:1,话:`「${名}」用过了`});else{const u=o.名.replace(/[·，、\s的了在与和]/g,'');for(let i=0;i<w.length-1;i++)if(u.includes(w.slice(i,i+2))){c.push({话:`跟「${o.名}」都有「${w.slice(i,i+2)}」`});break}}if(法&&o.法&&o.法.toLowerCase()===法.toLowerCase())c.push({硬:1,话:`法文「${法}」用过了`})}return c},
 记:g=>RG.list.push({名:g.名,法:g.法文,轮廓:g.轮廓,色:g.色})};
})();
