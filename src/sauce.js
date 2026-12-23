// 淋的酱粘在它落的那样东西上：球挪了跟着挪，球拿走了跟着走，两样分开了酱就断开
(()=>{const P=window.P,{V,Q,S}=P;
const 看=o=>o.终||o;
// 每一点粘在谁身上：离谁的面最近就是谁
const 认主=(s,只)=>{const H=[],gy=S.gy,G=S.glass;const its=S.items.filter(i=>i.g&&!i.fx).map(i=>[i,P.料球(i)]),rs=S.strokes.filter(r=>r!==s&&!r.thin&&r.pts.length>2);
 for(const p of s.pts){let d=.42,h=null;for(const[o,b]of its){const a=看(o).p,r=o.g.r*o.s+d;if((a[0]-p[0])**2+(a[1]-p[1])**2+(a[2]-p[2])**2>r*r)continue;for(let i=0;i<b.length;i+=4){const x=b[i]-p[0],y=b[i+1]-p[1],z=b[i+2]-p[2],R=b[i+3]+d,l=x*x+y*y+z*z;if(R>0&&l<R*R){d=Math.sqrt(l)-b[i+3];h={o}}}}
  for(const r of rs){const R0=r.t==='rope'?r.R*.95:.14;for(let j=0;j<r.pts.length;j+=r.t==='rope'?2:1){const q=r.pts[j],x=q[0]+r.p[0]-p[0],y=q[1]+r.p[1]-p[1],z=q[2]+r.p[2]-p[2],R=R0+d,l=x*x+y*y+z*z;if(R>0&&l<R*R){d=Math.sqrt(l)-R0;h={r,j}}}}
  if(!h||d>.12)for(let k=S.layers.length;k>0;k--){const l=S.layers[k-1],ro=Math.hypot(p[0],p[2]),kk=Math.min(1,ro/Math.max(.1,G.r(l.h1))),e=Math.abs(p[1]-gy-P.馅面(l,p[0],p[2],kk));if(e<Math.min(.4,Math.max(.05,d)+.1)){h={l,kk,a:Math.atan2(p[2],p[0]),dy:p[1]-gy-P.馅面(l,p[0],p[2],kk)};break}}
  if(h)h.远=d;挂(h,p);H.push(h)}
 // 没着落的点跟着旁边的点走；整条都没着落，说明底下早没东西了
 if(!H.some(h=>h))return null;if(只)return H.map(h=>h&&(h.l||h.远<=.17)?h:null);/* 离得开的不算粘着 */for(let i=0;i<H.length;i++)if(!H[i]){let b=null;for(let d=1;d<H.length&&!b;d++)b=H[i-d]&&!H[i-d].借?H[i-d]:H[i+d]&&!H[i+d].借?H[i+d]:null;if(b){const p=s.pts[i],h=b.o?{o:b.o}:b.r?{r:b.r,j:b.j}:{l:b.l,kk:Math.min(1,Math.hypot(p[0],p[2])/Math.max(.1,G.r(b.l.h1))),a:Math.atan2(p[2],p[0])};if(h.l)h.dy=p[1]-gy-P.馅面(h.l,p[0],p[2],h.kk);挂(h,p);h.借=1;H[i]=h}}
 s._动=1;return 收(s,H)};
const 挂=(h,p)=>{if(h&&h.o){const a=看(h.o),qi=[-a.q[0],-a.q[1],-a.q[2],a.q[3]];h.v=V.m(Q.rot(qi,V.s(p,a.p)),1/a.s)}else if(h&&h.r){const q=h.r.pts[h.j];h.v=[p[0]-q[0]-h.r.p[0],p[1]-q[1]-h.r.p[1],p[2]-q[2]-h.r.p[2]]}};
const 去=s=>{const i=S.strokes.indexOf(s);if(i>=0)S.strokes.splice(i,1);if(s.g)P.r.free(s.g);s.g=null;P.mkDirty()};
const 印=(k,终)=>{if(k.g){const a=终?看(k):k;return[a.p,a.q,a.s]}if(k.pts)return[k.pts,k.p,0];return[S.glass,k.h1,S.gy]};
const 收=(s,H)=>{const m=new Map();for(const h of H)if(h){const k=h.o||h.r||h.l;if(!m.has(k))m.set(k,印(k))}s.附={pts:s.pts,n:s.pts.length,H,m};return s.附};
const 位=(h,p,终)=>{if(!h)return p;if(h.o){if(!S.items.includes(h.o))return null;const a=终?看(h.o):h.o;return V.a(Q.rot(a.q,V.m(h.v,a.s)),a.p)}if(h.r){if(!S.strokes.includes(h.r))return null;const q=h.r.pts[Math.min(h.j,h.r.pts.length-1)];return[q[0]+h.r.p[0]+h.v[0],q[1]+h.r.p[1]+h.v[1],q[2]+h.r.p[2]+h.v[2]]}
 if(!S.layers.includes(h.l))return null;const R=S.glass.r(h.l.h1)*h.kk,x=Math.cos(h.a)*R,z=Math.sin(h.a)*R;return[x,P.馅面(h.l,x,z,h.kk)+S.gy+h.dy,z]};
// 存杯子的时候：东西还在路上，酱按它要停的地方存
P.酱终=s=>s.附&&s.附.pts===s.pts&&s.附.H.length===s.pts.length&&s.附.H.some(h=>h&&h.o&&h.o.终)?s.pts.map((p,i)=>位(s.附.H[i],p,1)||p):s.pts;
P.酱认=()=>{for(const s of S.strokes.slice())if(s.thin&&!s.画着&&!(P.drips||[]).some(d=>d.s===s)&&!(s.附&&s.附.n===s.pts.length)&&!认主(s))去(s)};
// 底下的东西挪开以后，两头不着的那一段断掉
const 断=s=>{const F=s.附;if(!F||s.pts.length<3)return;const H0=认主(s,1);if(!H0){去(s);return}const L=[];let c=null,空=0,末=null;const n=s.pts.length;for(let i=0;i<n;){if(H0[i]){if(!c){c=[];L.push(c)}c.push(i++);continue}let j=i,l=0;while(j<n&&!H0[j]){l+=j?V.l(V.s(s.pts[j],s.pts[j-1])):0;j++}if(l<.62&&c&&j<n)for(let k=i;k<j;k++)c.push(k);else c=null;i=j}
 const G=L.filter(c=>c.length>2);if(G.length===1&&G[0].length>=n-2)return;if(!G.length){去(s);return}const P0=s.pts,H=F.H;G.forEach((c,i)=>{const t=i?P.newStroke({t:'rope',id0:s.id0,v:s.v,R:s.R,tip:s.tip,thin:s.thin,who:s.who,pts:[],层:s.层,面:s.面}):s;t.pts=c.map(k=>P0[k]);收(t,c.map(k=>H[k]));P.dressStroke(t);if(i)S.strokes.push(t)});P.mkDirty()};
P.酱跟=()=>{let 认=0;for(const s of S.strokes.slice()){if(!s.thin)continue;const F=s.附;if(!F||F.n!==s.pts.length){if(认||s.画着||(P.drips||[]).some(d=>d.s===s))continue;认=1;if(!认主(s))去(s);continue}
  let 动=false;for(const[k,a]of F.m){const b=印(k);if(b[0]!==a[0]||b[1]!==a[1]||b[2]!==a[2]||(k.g?!S.items.includes(k):k.pts?!S.strokes.includes(k):!S.layers.includes(k))){动=true;break}}if(!动){if(s._动&&!认&&!S.items.some(i=>i.滑||i.held||i._算)){s._动=0;认=1;断(s)}else if(s._动)P.wake(1);continue}s._动=1;P.wake(1);
  const np=s.pts.map((p,i)=>位(F.H[i],p)),段=[];let c=null;for(let i=0;i<np.length;i++){const p=np[i];if(!p){c=null;continue}if(!c||V.l(V.s(p,np[i-1]))>Math.max(.5,V.l(V.s(s.pts[i],s.pts[i-1]))*1.8)){c={p:[],h:[]};段.push(c)}c.p.push(p);c.h.push(F.H[i])}
  const L=段.filter(c=>c.p.length>(段.length>1?4:2));if(!L.length){去(s);continue}
  L.forEach((c,i)=>{const t=i?P.newStroke({t:'rope',id0:s.id0,v:s.v,R:s.R,tip:s.tip,thin:s.thin,who:s.who,pts:c.p,层:s.层,面:s.面}):s;t.pts=c.p;收(t,c.h);P.dressStroke(t);if(i)S.strokes.push(t)});P.mkDirty()}};
})();
