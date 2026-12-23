// 形状：全部现算。顶点 = 位置3 法线3 属性4（属性0 = 部位）
(()=>{const P=window.P,{V,ns,fbm,cell,sm,cl,lerp,rng}=P,T=Math.PI*2;
class Mesh{constructor(){this.p=[];this.a=[];this.i=[]}
 v(p,a){this.p.push(p[0],p[1],p[2]);this.a.push(a?a[0]||0:0,a?a[1]||0:0,a?a[2]||0:0,a?a[3]||0:0);return this.p.length/3-1}
 // 网格面：fn(u,v)->[x,y,z,attr]
 grid(nu,nv,fn,wrap,flip){const b=this.p.length/3;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const r=fn(i/nu,j/nv);this.v(r,r[3])}
  const w=nu+1;for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=b+j*w+i,c=a+w;flip?this.i.push(a,a+1,c,a+1,c+1,c):this.i.push(a,c,a+1,a+1,c,c+1)}
  if(wrap)(this.seams=this.seams||[]).push([b,nu,nv]);return this}
 add(m,off,q,s,attr){const b=this.p.length/3,sc=typeof s==='number'?[s,s,s]:(s||[1,1,1]);for(let k=0;k<m.p.length;k+=3){let p=[m.p[k]*sc[0],m.p[k+1]*sc[1],m.p[k+2]*sc[2]];if(q)p=P.Q.rot(q,p);if(off)p=V.a(p,off);this.p.push(...p)}
  for(let k=0;k<m.a.length;k+=4){const a=[m.a[k],m.a[k+1],m.a[k+2],m.a[k+3]];if(attr)attr.forEach((x,i)=>{if(x!=null)a[i]=x});this.a.push(...a)}
  if(m.n&&this.keepN!==false){this.nn=this.nn||[];this.nn.push([b,m,q,sc])}
  for(const t of m.i)this.i.push(t+b);if(m.seams)for(const x of m.seams)(this.seams=this.seams||[]).push([x[0]+b,x[1],x[2]]);return this}
 // 位移
 disp(fn){for(let k=0;k<this.p.length;k+=3){const r=fn([this.p[k],this.p[k+1],this.p[k+2]],k/3);this.p[k]=r[0];this.p[k+1]=r[1];this.p[k+2]=r[2]}return this}
 done(){const n=new Float32Array(this.p.length),p=this.p,ix=this.i;for(let t=0;t<ix.length;t+=3){const a=ix[t]*3,b=ix[t+1]*3,c=ix[t+2]*3,ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const q of[a,b,c]){n[q]+=x;n[q+1]+=y;n[q+2]+=z}}
  if(this.seams)for(const[b,nu,nv]of this.seams)for(let j=0;j<=nv;j++){const a=(b+j*(nu+1))*3,c=(b+j*(nu+1)+nu)*3;for(let k=0;k<3;k++){const s=n[a+k]+n[c+k];n[a+k]=n[c+k]=s}}
  // 极点（同一点多份）合起来
  if(this.weld){const m=new Map();for(let k=0;k<p.length;k+=3){const key=(p[k]*2e3|0)+','+(p[k+1]*2e3|0)+','+(p[k+2]*2e3|0)+(this.weld===2?','+this.a[k/3*4]:'');let e=m.get(key);if(!e)m.set(key,e=[0,0,0,[]]);e[0]+=n[k];e[1]+=n[k+1];e[2]+=n[k+2];e[3].push(k)}for(const e of m.values())for(const k of e[3]){n[k]=e[0];n[k+1]=e[1];n[k+2]=e[2]}}
  for(let k=0;k<n.length;k+=3){const l=Math.hypot(n[k],n[k+1],n[k+2])||1;n[k]/=l;n[k+1]/=l;n[k+2]/=l}
  const N=p.length/3,o=new Float32Array(N*10);let r=0,lo=[9,9,9],hi=[-9,-9,-9];for(let k=0;k<N;k++){o.set([p[k*3],p[k*3+1],p[k*3+2],n[k*3],n[k*3+1],n[k*3+2],this.a[k*4],this.a[k*4+1],this.a[k*4+2],this.a[k*4+3]],k*10);r=Math.max(r,Math.hypot(p[k*3],p[k*3+1],p[k*3+2]));for(let c=0;c<3;c++){lo[c]=Math.min(lo[c],p[k*3+c]);hi[c]=Math.max(hi[c],p[k*3+c])}}
  return{vb:o,ib:new Uint32Array(ix),n:N,r,lo,hi}}}
const ico=(()=>{const c={};return n=>{if(c[n])return c[n];const t=(1+Math.sqrt(5))/2;let v=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(V.n),f=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
 for(let k=0;k<n;k++){const m=new Map(),mid=(a,b)=>{const q=a<b?a+'_'+b:b+'_'+a;if(!m.has(q)){m.set(q,v.length);v.push(V.n(V.a(v[a],v[b])))}return m.get(q)};f=f.flatMap(([a,b,c])=>{const x=mid(a,b),y=mid(b,c),z=mid(c,a);return[[a,x,z],[b,y,x],[c,z,y],[x,y,z]]})}
 const M=new Mesh();for(const p of v)M.v(p);M.i=f.flat();return c[n]=M}})();
const ball=(n,fn,part=0)=>{if(P.lod)n=Math.max(1,n-1);const M=new Mesh();for(let k=0,s=ico(n);k<s.p.length;k+=3){const d=[s.p[k],s.p[k+1],s.p[k+2]],r=fn(d);M.v(Array.isArray(r)?r:V.m(d,r),[part,0,0,0])}M.i=ico(n).i.slice();return M};
// 沿路径扫一根管子；rad(t)、截面 prof(phi,t) 可选
const tube=(path,rad,seg=10,part=0,cap=true)=>{const n=path.length,M=new Mesh();let N=null;const fr=[];for(let i=0;i<n;i++){const t=V.n(V.s(path[Math.min(n-1,i+1)],path[Math.max(0,i-1)]));if(!N){N=V.n(V.x(t,Math.abs(t[1])<.9?[0,1,0]:[1,0,0]))}else{N=V.n(V.ma(N,t,-V.d(N,t)))}fr.push([t,N,V.x(t,N)])}
 M.grid(seg,n-1,(u,v)=>{const i=Math.round(v*(n-1)),[,a,b]=fr[i],r=typeof rad==='function'?rad(v,u*T):rad,p=V.a(path[i],V.a(V.m(a,Math.cos(u*T)*r),V.m(b,Math.sin(u*T)*r)));p[3]=[part,u,v,0];return p},true,true);
 if(cap)for(const e of[0,n-1]){const c=M.v(path[e],[part,0,e?1:0,0]),b=e*(seg+1);for(let i=0;i<seg;i++)e?M.i.push(c,b+i,b+i+1):M.i.push(c,b+i+1,b+i)}return M};
// 平片：外轮廓 out(θ)->[x,y]，厚 th，圆边 bv；正反面属性 u=离心比例(0中心..1边) v=θ
const slab=(out,th,o={})=>{const{nr=14,na=72,bv=.06,part=0,edge=part,z=null,face}=o,M=new Mesh();const E=[];for(let i=0;i<=na;i++)E.push(out(i/na*T));
 const side=(sg)=>M.grid(na,nr,(u,v)=>{const i=Math.round(u*na),e=E[i],k=v,l=Math.hypot(e[0],e[1])||1,ins=1-bv/l*(1),x=e[0]*k*ins,y=e[1]*k*ins;let zz=sg*th/2;if(z)zz+=z(x,y,sg);const p=[x,y,zz];p[3]=[face!=null?face:part,k,u,sg];return p},true,sg>0);
 side(1);side(-1);M.grid(na,6,(u,v)=>{const i=Math.round(u*na),e=E[i],l=Math.hypot(e[0],e[1])||1,a=(v-.5)*Math.PI,c=Math.cos(a),s=Math.sin(a),k=1-bv/l*(1-c),x=e[0]*k,y=e[1]*k;const pw=Math.sign(s)*Math.pow(Math.abs(s),.6);let zz=pw*th/2;if(z)zz+=z(x,y,Math.sign(s)||1);const p=[x,y,zz];p[3]=[edge,1,u,s];return p},true);M.weld=2;return M};
// 圆角盒子（带不规则）
const box=(w,h,d,bv=.12,n=8,wob=0,seed=0,part=0)=>{const M=new Mesh(),S=[w/2,h/2,d/2];const F=[[0,1,2],[0,1,2,-1],[1,2,0],[1,2,0,-1],[2,0,1],[2,0,1,-1]];
 for(const f of F){const[a,b,c]=f,s=f[3]||1;M.grid(n,n,(u,v)=>{const q=[0,0,0];const e=x=>{x=x*2-1;return Math.sign(x)*Math.pow(Math.abs(x),.7)};q[a]=e(u)*S[a];q[b]=e(v)*S[b];q[c]=s*S[c];const inn=q.map((x,i)=>cl(x,-(S[i]-bv),S[i]-bv)),dd=V.s(q,inn),l=V.l(dd);let p=l>1e-6?V.a(inn,V.m(dd,bv/l)):q;if(wob)p=V.a(p,[ns(p[0]*.9+seed,p[1]*.9,p[2]*.9)*wob,ns(p[0]*.9,p[1]*.9+seed+5,p[2]*.9)*wob,ns(p[0]*.9,p[1]*.9,p[2]*.9+seed+9)*wob]);p[3]=[part,u,v,c];return p},false,s>0)}M.weld=1;return M};
const lathe=(pts,na=64,part=0)=>{const M=new Mesh();M.grid(na,pts.length-1,(u,v)=>{const q=pts[Math.round(v*(pts.length-1))],p=[Math.cos(u*T)*q[0],q[1],Math.sin(u*T)*q[0]];p[3]=[q[2]!=null?q[2]:part,u,v,0];return p},true,true);M.weld=1;return M};
const leaf=(L,W,o={})=>{const{curl=.25,ser=0,n=12,fold=.12,part=1,seed=0}=o,M=new Mesh();M.grid(8,n,(u,v)=>{const s=u*2-1,w=W/2*Math.pow(Math.sin(Math.PI*Math.pow(v*.97+.015,.8)),.8)*(1+(ser?ser*Math.abs(((v*9)%1)-.5):0)),x=s*w,y=v*L,z=-Math.abs(s)*-fold*W+curl*L*(v*v)+ns(v*3+seed,s*1.5,seed)*.08*L;const p=[x,z,y];p[3]=[part,s,v,.5];return p});const N=new Mesh();N.add(M);N.add(M,[0,-.03,0]);for(let k=M.i.length;k<N.i.length;k+=3){const t=N.i[k];N.i[k]=N.i[k+1];N.i[k+1]=t}return N};
const G={};const S={}; // 名字→生成函数
// —— 草莓 ——
const sbR=(t)=>{const y=1-2*t;return Math.sqrt(Math.max(0,1-Math.pow(Math.abs(y),2.3)))*(1.02-.42*Math.pow(t,1.5))*(1+.05*Math.sin(t*3))};// 半径（0 蒂 1 尖）
const sbH=3.5,sbW=1.36;
S.berry=(seed)=>{const M=new Mesh();M.grid(44,38,(u,v)=>{const a=u*T,t=v,r=sbR(t)*sbW,y=(.5-t)*sbH-(1-sm(0,.18,r/sbW))*(t<.3?.18:0);const k=1+ns(Math.cos(a)*1.3+seed*3,t*2.5,Math.sin(a)*1.3)*.09,p=[Math.cos(a)*r*k,y,Math.sin(a)*r*k*.94];p[3]=[1,u,v,0];return p},true,true);M.weld=1;return M};
const calyx=(M,seed,sc=1,y=sbH/2-.16)=>{const r=rng(seed+3);for(let i=0;i<9;i++){const a=i/9*T+r()*.35,l=leaf((1.15+r()*.45)*sc,.52*sc,{curl:-.12-r()*.42+(i%3==0?.5:0),fold:.12,seed:seed+i,part:2});M.add(l,[Math.cos(a)*.08,y,Math.sin(a)*.08],P.Q.ax([0,1,0],-a+Math.PI/2))}
 const s=tube([[0,y-.05,0],[.03,y+.3,.02],[.1,y+.62,.06]],.075*sc,8,2);M.add(s)};
G.strawberry=()=>{const M=new Mesh();M.add(S.berry(0));calyx(M,1);return M};
G.strawberryBare=()=>{const M=new Mesh();M.add(S.berry(1));return M};
const sbOut=(k=1)=>a=>{const s=Math.sin(a),c=Math.cos(a);let lo=0,hi=3;for(let i=0;i<22;i++){const m=(lo+hi)/2,y=.5-m*s/sbH,x=Math.abs(m*c),ins=y>0&&y<1&&x<sbR(y)*sbW;ins?lo=m:hi=m}const n=1+ns(c*1.4,s*1.4,7)*.05;return[lo*c*k*n,lo*s*k*n]};
G.strawberryHalf=()=>{const M=new Mesh(),b=S.berry(2);const B=new Mesh();B.add(b);B.disp(p=>[p[0],p[1],p[2]>0?p[2]*.0:p[2]*1.0]);// 压平一半 = 切面
 for(let k=0;k<B.p.length/3;k++){if(b.p[k*3+2]>0){const x=b.p[k*3],y=b.p[k*3+1],l=Math.hypot(x,y),e=sbOut()(Math.atan2(y,x)),m=Math.hypot(e[0],e[1]);B.a[k*4]=3;B.a[k*4+1]=cl(l/m);B.a[k*4+2]=Math.atan2(y,x)/T+.5}}
 const C=new Mesh();const keep=[];for(let t=0;t<B.i.length;t+=3){const z=[0,1,2].map(k=>b.p[B.i[t+k]*3+2]>1e-4);if(!(z[0]||z[1]||z[2]))keep.push(B.i[t],B.i[t+1],B.i[t+2])}B.i=keep;C.add(B);
 C.add(slab(sbOut(.985),.05,{part:1,face:3,bv:.05,nr:8,na:64}),[0,0,0]);return C};
G.strawberrySlice=()=>slab(sbOut(),.38,{part:1,face:3,bv:.1,nr:7,na:52});
// —— 小球拼的莓 ——
const drupe=(H,W,rows,rr,hollow,seed)=>{const M=new Mesh(),r=rng(seed);for(let j=0;j<rows;j++){const t=(j+.35)/rows,y=lerp(H/2,-H/2,t),R=W*Math.pow(Math.sin(Math.PI*Math.pow(1-t,.75)*.86+.32),.75)*.86,n=Math.max(1,Math.round(T*Math.max(R,.05)/(rr*1.62)));for(let i=0;i<n;i++){const a=(i+(j%2)*.5)/n*T+r()*.12,s=rr*(.92+r()*.2),q=[Math.cos(a)*R,y+r()*.05,Math.sin(a)*R];const b=ball(2,d=>1+ns(d[0]*2+i,d[1]*2,d[2]*2+j)*.05),o=V.n(q);b.i=b.i.filter((_,k)=>{const t=k-k%3,c=[0,1,2].map(m=>(b.p[b.i[t]*3+m]+b.p[b.i[t+1]*3+m]+b.p[b.i[t+2]*3+m])/3);return V.d(V.n(c),o)>-.12});M.add(b,q,null,[s,s*.96,s],[1,(i*7+j*13)%17/17,r(),0])}}
 M.add(ball(3,d=>1),[0,0,0],null,[W*.78,H*.44,W*.78],[4,0,0,0]);return M};
G.raspberry=()=>drupe(1.75,.8,7,.27,1,5);
G.blackberry=()=>drupe(2.0,.78,7,.32,0,9);
G.blueberry=()=>{const M=ball(4,d=>{const t=Math.acos(cl(d[1],-1,1)),a=Math.atan2(d[2],d[0]);let r=.78*(1-.06*Math.abs(d[1]));const c=.42+.09*Math.cos(a*5);if(t<c)r-=.16*sm(c,.12,t);r+=.045*Math.exp(-Math.pow((t-c)/.09,2));return[d[0]*r,d[1]*r,d[2]*r,[1,t,a/T,0]]});for(let k=0,s=ico(4);k<s.p.length;k+=3){M.a[k/3*4]=1;M.a[k/3*4+1]=Math.acos(cl(s.p[k+1],-1,1))}return M};
const cherryB=(seed)=>ball(4,d=>{const t=Math.acos(cl(d[1],-1,1));const r=1.12*(1+.035*Math.cos(Math.atan2(d[2],d[0])*2))-.34*Math.exp(-t*t/.09)-.05*Math.exp(-Math.pow(Math.PI-t,2)/.05);return[d[0]*r,d[1]*r*.93,d[2]*r]},1);
G.cherry=()=>{const M=new Mesh();M.add(cherryB(0));const p=[];for(let i=0;i<=16;i++){const t=i/16;p.push([Math.sin(t*1.3)*t*1.3,.74+t*3.4,t*t*.4])}M.add(tube(p,t=>.055+.05*Math.pow(t,8)+.03*Math.pow(1-t,6),8,2));return M};
G.cherryHalf=()=>{const M=new Mesh(),na=64;const o=a=>[Math.cos(a)*1.1,Math.sin(a)*1.02-(Math.abs(a-T/4)<.5?.2*Math.exp(-Math.pow((a-T/4)/.2,2)):0)];M.grid(na,20,(u,v)=>{const e=o(u*T),c=Math.cos(v*Math.PI/2),s=Math.sin(v*Math.PI/2),p=[e[0]*c,e[1]*c,-s*1.05];p[3]=[1,u,v,0];return p},true);
 M.grid(na,20,(u,v)=>{const e=o(u*T),pit=.5*Math.pow(cl(1-Math.pow(v/.42,2)),.5),p=[e[0]*v,e[1]*v,-pit];p[3]=[3,v,u,v<.42?1:0];return p},true,true);M.weld=2;return M};
G.grape=()=>ball(4,d=>[d[0]*1.18,d[1]*1.36*(1-.02*d[1]),d[2]*1.18],1);
G.grapeHalf=()=>{const M=new Mesh(),o=a=>[Math.cos(a)*1.18,Math.sin(a)*1.36];M.grid(56,16,(u,v)=>{const e=o(u*T),c=Math.cos(v*Math.PI/2),s=Math.sin(v*Math.PI/2),p=[e[0]*c,e[1]*c,-s*1.15];p[3]=[1,u,v,0];return p},true);M.grid(56,14,(u,v)=>{const e=o(u*T),p=[e[0]*v,e[1]*v,.03*Math.sin(v*3.1)];p[3]=[3,v,u,0];return p},true,true);M.weld=2;return M};
G.currant=()=>{const M=new Mesh(),r=rng(4),st=[];for(let i=0;i<=12;i++){const t=i/12;st.push([Math.sin(t*2)*.35,2-t*3.6,Math.cos(t*2.4)*.2])}M.add(tube(st,.035,6,2));for(let i=0;i<10;i++){const t=.18+i/10*.82,k=Math.min(12,Math.round(t*12)),a=i*2.4,q=V.a(st[k],[Math.cos(a)*.52,-.12,Math.sin(a)*.52]),s=.4*(.85+r()*.25)*(1-.18*t);M.add(tube([st[k],V.mix(st[k],q,.5),V.a(q,[0,s*.9,0])],.022,5,2));M.add(ball(2,d=>1),q,null,s,[1,0,0,0]);M.add(ball(1,d=>1),V.a(q,[0,-s*.985,0]),null,[.038,.055,.038],[5,0,0,0])}return M};
// —— 切好的果肉 ——
G.kiwi=()=>slab(a=>[Math.cos(a)*2.05*(1+.015*Math.cos(3*a)),Math.sin(a)*1.85],.5,{part:1,face:3,bv:.09,nr:7,na:64});
G.citrus=()=>{// 剥好的一瓣：外圈鼓、里口薄、两头尖的月牙
 const M=new Mesh();M.grid(44,40,(u,v)=>{const t=v*2-1,A=t*1.13,R=1.52,w=Math.pow(Math.max(0,1-Math.pow(Math.abs(t),2.5)),.62),a=u*T,ra=Math.cos(a),za=Math.sin(a),th=.10+.56*sm(-1.05,.55,ra),k=1+.035*ns(t*2.4+3,a*.6,2),rr=R+ra*.66*w*k-(ra<0?.05*w:0),p=[Math.sin(A)*rr,Math.cos(A)*rr-R*.62,za*th*w*k];p[3]=[1,u,v,ra];return p},true,true);M.weld=1;return M};
G.cube=()=>box(1.55,1.45,1.6,.05,12,.055,1,1);
G.cube2=()=>box(1.75,1.15,1.45,.05,12,.08,4,1);
G.melonBall=()=>ball(4,d=>1.12*(1+.02*ns(d[0]*2,d[1]*2,d[2]*2))-(d[1]>.82?(d[1]-.82)*1.1:0),1);
G.crescent=()=>{// 桃、梨、芒果：带皮的弯片
 const M=new Mesh();M.grid(36,30,(u,v)=>{const t=v*2-1,A=t*1.12,w=Math.pow(Math.max(0,1-Math.pow(Math.abs(t),2.4)),.62),a=u*T,c=Math.cos(a),s=Math.sin(a);const out=c>0;const rr=2.35+(out?c*.5*w:c*1.0*w),th=s*(.52*w)*(out?1-.25*c:1+.62*c);const p=[Math.sin(A)*rr,Math.cos(A)*rr-2.1,th];p[3]=[out&&c>.42?6:1,u,v,c];return p},true,true);M.weld=1;return M};
G.fig=()=>{const M=new Mesh(),R=1.75,cut=T/8;const pr=(t)=>{const y=1-2*t;return R*Math.sqrt(Math.max(0,1-y*y))*(.62+.5*Math.pow(t,.7))};const H=3.9,Y=t=>H*(.5-t);M.grid(16,30,(u,v)=>{const a=(u*2-1)*cut,r=pr(v),p=[Math.sin(a)*r,Y(v),-Math.cos(a)*r];p[3]=[6,u,v,0];return p});
 for(const s of[-1,1])M.grid(18,30,(u,v)=>{const a=s*cut,r=pr(v)*u,p=[Math.sin(a)*r,Y(v),-Math.cos(a)*r];p[3]=[3,u,v,s];return p},false,s<0);M.weld=2;const C=new Mesh();C.add(M,[0,0,.95]);return C};
G.banana=()=>slab(a=>[Math.cos(a)*1.45*(1+.03*Math.cos(5*a)),Math.sin(a)*1.35],.62,{part:1,face:3,bv:.1,nr:14,na:60});
// —— 冰淇淋 ——
// 一颗真冰淇淋：勺子往前刮、卷起来的一团。不正圆；表面大体光滑，有一两道翻过来叠住的边，
// 边口是碎的、底下往里凹，凹里头松松的；背后和底下一圈不齐
const nrm=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)},crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const scoop=(sd,o)=>{const L=o.边.map(l=>{const A=nrm(l[0]),U=nrm(crs(A,l[4]||[.2,1,.1]));return{A,U,V:crs(A,U),c:l[1],h:l[2],w:l[3]}}),D=nrm(o.刮),sq=o.扁;
 return ball(6,d=>{const n1=fbm(d[0]*2.4+sd*7,d[1]*2.4,d[2]*2.4,3),n2=fbm(d[0]*7+sd,d[1]*7,d[2]*7+sd,4),n3=fbm(d[0]*17+sd,d[1]*17+2,d[2]*17,3);
  let r=2.44+.115*ns(d[0]*1.25+sd,d[1]*1.25,d[2]*1.25+sd*2)+.030*ns(d[0]*3.4+sd,d[1]*3.4,d[2]*3.4),rough=0;
  // 勺子拖过去的长纹：顺着一个方向，有的地方深有的地方没有
  const e=dot3(d,D),q=[d[0]-e*D[0],d[1]-e*D[1],d[2]-e*D[2]],st=fbm(q[0]*7+sd,q[1]*7+e*.7,q[2]*7,4);r+=.055*st*sm(-.25,.45,ns(d[0]*1.5+sd*3,d[1]*1.5,d[2]*1.5));
  for(const l of L){const u=dot3(d,l.U),v=dot3(d,l.V),h=l.c-dot3(d,l.A)+.11*n1+.045*n2+l.w*u*u,la=sm(1.05,.55,Math.abs(u))*sm(-.55,-.1,dot3(d,l.A)+.2);// h<0：翻上来的那片；h>0：露出来的里头
   const up=sm(-.62,-.05,h)*sm(.022,-.012,h),ins=sm(-.012,.030,h)*sm(l.h*3.2,l.h*.9,h);r+=la*(l.h*.62*up-l.h*.72*ins*sm(.55,.0,h/(l.h*3.6)));r+=la*.035*Math.exp(-Math.pow((h+.012)/.030,2))*(.4+n2*2.2+n3*1.5);rough=Math.max(rough,la*ins)}
  // 里头：松的大块、小碎粒、拉丝
  const c=cell(d[0]*4.6+sd,d[1]*4.6+1,d[2]*4.6),c2=cell(d[0]*10.5+sd,d[1]*10.5,d[2]*10.5);r+=rough*(.13*sm(.50,.10,c[0]+.2*n2)*(.35+c[2]*.8)+.045*sm(.42,.1,c2[0])+.10*n2+.05*n3);
  // 滑的地方：细气孔、几道小裂口
  const p=cell(d[0]*4.6+sd*2,d[1]*4.6,d[2]*4.6+3),p2=cell(d[0]*11+sd,d[1]*11+2,d[2]*11);r-=(.060*sm(.16,.04,p[0])*sm(.74,.80,p[2])+.026*sm(.20,.06,p2[0])*sm(.60,.68,p2[2]))*(1-rough);r+=(1-rough)*.010*n3;
  // 底下一圈
  const h=d[1]+.62+.16*ns(d[0]*1.9+sd,d[2]*1.9,3)+.07*n2,sk=Math.exp(-Math.pow(h/.12,2)),rg=cl(.25+fbm(d[0]*3.6+sd*5,d[1]*3,d[2]*3.6,4)*2.3,0,1.5);r+=sk*.23*rg;if(d[1]<-.55)r+=.07*n2+.03*n3;if(d[1]<-.70)r-=(-.70-d[1])*1.8;
  return[d[0]*r*sq[0],d[1]*r*sq[1],d[2]*r*sq[2]]},1)};
G.scoop=()=>scoop(1.3,{扁:[1.04,.93,1.0],刮:[.9,.25,.3],边:[[[-.55,.35,.75],.52,.20,.10,[.3,1,.2]],[[.85,-.25,.35],.55,.17,-.05]]});
G.scoop2=()=>scoop(5.1,{扁:[.98,.95,1.05],刮:[.2,.95,.25],边:[[[.62,.10,.76],.40,.26,.18,[.1,1,.5]]]});
G.scoop3=()=>scoop(9.4,{扁:[1.05,.90,.99],刮:[.75,-.2,.65],边:[[[.50,.58,.62],.46,.18,.22,[.7,-.6,.2]],[[-.55,-.20,-.80],.42,.21,.12]]});
G.quenelle=()=>ball(5,d=>{const st=fbm(d[0]*.9,d[1]*7,d[2]*7,3)*.1,L=2.75,k=Math.pow(Math.max(0,1-Math.pow(Math.abs(d[0]),2.4)),.12);let y=d[1]*1.45,z=d[2]*1.5;const e=1+st+fbm(d[0]*3,d[1]*3,d[2]*3,3)*.07;return[d[0]*L,(y+.05-.05*Math.sin(d[1]*1.5))*k*e,z*k*e]},1);
// —— 脆 ——
const rag=(R,am,fr,seed)=>a=>{const r=R*(1+am*fbm(Math.cos(a)*fr+seed,Math.sin(a)*fr,seed,4)*2);return[Math.cos(a)*r,Math.sin(a)*r]};
const poly=(pts,rough,seed)=>a=>{const d=[Math.cos(a),Math.sin(a)];let t=9;for(let i=0;i<pts.length;i++){const p=pts[i],q=pts[(i+1)%pts.length],ex=q[0]-p[0],ey=q[1]-p[1],den=d[0]*ey-d[1]*ex;if(Math.abs(den)<1e-6)continue;const k=(p[0]*ey-p[1]*ex)/den,s=(p[0]*d[1]-p[1]*d[0])/den;if(k>0&&s>=-1e-6&&s<=1+1e-6)t=Math.min(t,k)}t*=1+rough*fbm(d[0]*4+seed,d[1]*4,seed,4);return[d[0]*t,d[1]*t]};
G.florentine=()=>slab(poly([[-1.9,-1.6],[1.7,-1.9],[2.2,1.1],[-.2,2.6],[-2.1,1.0]],.16,3),.34,{na:96,nr:20,bv:.12,part:1,z:(x,y,s)=>{const c=cell(x*1.5,y*1.5,3.3);return .22*Math.sin(x*.5)+s*(.035*sm(.55,.1,c[0])+.07*fbm(x*1.6,y*1.6,2,3))}});
G.shard=()=>slab(poly([[-1.8,-2.1],[1.5,-1.8],[2.3,.6],[1.2,1.2],[1.4,2.5],[-1.3,2.7],[-2.2,.7]],.1,8),.15,{na:96,nr:18,bv:.035,part:1,z:(x,y,s)=>.46*Math.sin(x*.60+y*.26+.4)+.13*Math.sin(y*1.0-x*.3)+s*.010*fbm(x*1.3,y*1.3,5,2)});
G.lace=()=>{const M=new Mesh(),r=rng(12),pts=[];for(let k=0;k<900&&pts.length<46;k++){const x=(r()*2-1)*2.1,y=(r()*2-1)*2.6;if(x*x/4.4+y*y/6.6>1)continue;const s=.16+Math.pow(r(),2)*.5;if(pts.every(q=>Math.hypot(q[0]-x,q[1]-y)>(q[2]+s)*.98))pts.push([x,y,s])}
 for(let pass=0;pass<30;pass++)for(const q of pts){let m=9;for(const o of pts)if(o!==q)m=Math.min(m,Math.hypot(q[0]-o[0],q[1]-o[1])-o[2]);q[2]=lerp(q[2],cl(m+.02,.16,.74),.5)}
 {const ok=new Set([pts.reduce((a,b)=>b[2]>a[2]&&Math.hypot(b[0],b[1])<1.2?b:a,pts[0])]);for(let g=1;g;){g=0;for(const q of pts)if(!ok.has(q))for(const o of ok)if(Math.hypot(q[0]-o[0],q[1]-o[1])<q[2]+o[2]+.24){ok.add(q);g=1;break}}for(let i=pts.length-1;i>=0;i--)if(!ok.has(pts[i]))pts.splice(i,1)}
 const Z=(x,y)=>.35*Math.sin(x*.7)+.18*Math.cos(y*.9);for(const[x,y,s]of pts){const p=[];for(let i=0;i<=34;i++){const a=i/34*T,X0=x+Math.cos(a)*(s+.02),Y0=y+Math.sin(a)*(s+.02),X=X0+.13*ns(X0*1.7,Y0*1.7,3),Y=Y0+.13*ns(X0*1.7+9,Y0*1.7,5);p.push([X,Y,Z(X,Y)+.05*ns(X*2.4,Y*2.4,2)])}M.add(tube(p,t=>.046+.052*Math.max(-.62,ns(x*1.3+Math.cos(t*T)*s*2.2,y*1.3+Math.sin(t*T)*s*2.2,1)),6,1,false))}
 for(let i=0;i<pts.length;i++)for(let j=0;j<i;j++){const a=pts[i],b=pts[j],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d<a[2]+b[2]+.26){const p=[];for(let k=0;k<=4;k++){const t=lerp(a[2]/d,1-b[2]/d,k/4),X=lerp(a[0],b[0],t),Y=lerp(a[1],b[1],t);p.push([X,Y,Z(X,Y)])}M.add(tube(p,.07,6,1,false))}}return M};
G.wafer=()=>{const M=new Mesh();M.grid(40,40,(u,v)=>{const a=u*T*2.4,r=.42+.055*u*2.4,p=[Math.cos(a)*r,(v-.5)*7.4,Math.sin(a)*r];p[3]=[1,u,v,0];return p});M.grid(40,40,(u,v)=>{const a=u*T*2.4,r=.42+.055*u*2.4-.05,p=[Math.cos(a)*r,(v-.5)*7.4,Math.sin(a)*r];p[3]=[1,u,v,0];return p},false,true);return M};
G.cigar=()=>{const p=[];for(let i=0;i<=24;i++)p.push([0,(i/24-.5)*7,0]);return tube(p,(t,a)=>.3*(1+.03*Math.sin(a*2+t*30)),16,1)};
G.meringue=()=>{const p=[];for(let i=0;i<=40;i++){const t=i/40;p.push([Math.sin(t*3)*.12,(t-.5)*5,Math.cos(t*2)*.08])}return tube(p,(t,a)=>.42*(1+.08*Math.cos(a*6+t*5))*(t>.94?Math.sqrt(Math.max(0,(1-t)/.06)):t<.05?Math.sqrt(t/.05):1),24,1)};
G.pastry=()=>{// 三叠酥皮，中间两层卡仕达
 const M=new Mesh(),r=rng(31);let y=-.74,id=0;const leaf1=(top)=>{const k=id++,th=.030+r()*.035,w=4.52+(r()-.5)*.34,d=2.80+(r()-.5)*.30,b=box(w,th,d,.014,22,0,k,1),am=(top?.030:.022)+.03*r();y+=th/2;const yy=y;b.disp(p=>{const ex=Math.abs(p[0])/(w/2),ez=Math.abs(p[2])/(d/2),ed=sm(.80,1,Math.max(ex,ez));return[p[0]*(1+(.030*fbm(p[2]*2.6+k*5,k,1,4)+.016*ns(p[2]*9,k*3,2))*ex),p[1]+yy+am*fbm(p[0]*.8+k*3.1,p[2]*.8,k*2,3)+ed*(.045*fbm(p[0]*2.9+k,p[2]*2.9,k*7,3)),p[2]*(1+(.042*fbm(p[0]*2.4+k*3,k,4,4)+.020*ns(p[0]*9,k*3,7))*ez)]});M.add(b,[(r()-.5)*.09,0,(r()-.5)*.08],null,1,[1,null,k/12,null]);y+=th/2+.022+r()*.022};
 for(let g=0;g<3;g++){for(let k=0;k<4;k++)leaf1(g===2&&k===3);if(g<2){const th=.27,w=4.30,d=2.60,b=box(w,th,d,.11,26,0,g+40,8),yy=y+th/2-.015;b.disp(p=>{const ex=Math.abs(p[0])/(w/2),ez=Math.abs(p[2])/(d/2),m=Math.max(ex,ez),k=1-Math.pow(Math.abs(p[1])/(th/2),2)*.55,bu=.055*Math.abs(Math.sin(p[0]*2.9+g))*ez+.055*Math.abs(Math.sin(p[2]*2.9+g))*ex+.03*fbm(p[0]*1.7,p[2]*1.7,g*5,3);return[p[0]*(1+bu*k*sm(.7,1,ex)*.75),p[1]+yy+.018*fbm(p[0]*1.2,p[2]*1.2,g*9,3),p[2]*(1+bu*k*sm(.7,1,ez)*1.2)]});M.add(b);y+=th-.02}}return M};
G.sponge=()=>box(2.0,1.4,1.9,.055,20,.075,2,1);
G.cookie=()=>slab(a=>{const k=1+.045*Math.cos(a*16);return[Math.cos(a)*1.75*k,Math.sin(a)*1.75*k]},.5,{na:128,nr:16,bv:.14,part:1});
G.macaron=()=>{const M=new Mesh(),sh=(s)=>{const pt=[];for(let i=0;i<=14;i++){const a=i/14*Math.PI/2;pt.push([Math.pow(Math.sin(a),.92)*1.7,s*(.46+Math.pow(Math.cos(a),.80)*.50),1])}for(let i=0;i<=9;i++)pt.push([1.70+.12*Math.sin(i/9*Math.PI*.95+.1),s*(.46-i/9*.25),7]);pt.push([1.2,s*.21,7]);if(s<0)pt.reverse();return pt};
 for(const s of[1,-1]){const l=lathe(sh(s),120);l.disp((p,i)=>{const a=Math.atan2(p[2],p[0]);if(l.a[i*4]!==7){const w=1+.012*ns(Math.cos(a)*1.4+s,p[1],Math.sin(a)*1.4);return[p[0]*w,p[1]*(1+.03*ns(p[0]*.9+s*3,2,p[2]*.9)),p[2]*w]}const k=1+.035*ns(Math.cos(a)*5,s,Math.sin(a)*5)+.045*fbm(Math.cos(a)*13,p[1]*9,Math.sin(a)*13+s,3);return[p[0]*k,p[1],p[2]*k]});M.add(l)}
 M.add(lathe([[0,.24],[1.5,.24],[1.56,.1],[1.58,0],[1.56,-.1],[1.5,-.24],[0,-.24]].map(q=>[q[0],q[1],8]),64));return M};
// 姜饼人：圆头短手短脚，鼓鼓的一片；手腕脚腕各一圈糖霜波浪，两点眼睛、一弯笑、三颗扣子
G.gingerman=()=>{const cap=(x,y,ax,ay,bx,by,r)=>{const dx=bx-ax,dy=by-ay,t=cl(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy));return Math.hypot(x-ax-dx*t,y-ay-dy*t)-r},su=(a,b,k)=>{const h=cl(.5+.5*(b-a)/k);return lerp(b,a,h)-k*h*(1-h)};
 const sd=(x0,y)=>{const x=Math.abs(x0);let d=Math.hypot(x,y-1.66)-.94;d=su(d,cap(x,y,0,.50,0,-.62,.80),.20);d=su(d,cap(x,y,.35,.42,1.50,.66,.41),.22);return su(d,cap(x,y,.36,-.70,.86,-1.92,.47),.18)};
 const out=a=>{const c=Math.cos(a),s=Math.sin(a);let r=3.4;for(let i=0;i<90;i++){const d=sd(c*r,s*r);if(d<.0015)break;r-=Math.max(.002,d*.55)}r*=1+.010*ns(c*5+2,s*5,4);return[c*r,s*r]};
 const M=new Mesh(),L=P.lod;M.add(slab(out,.46,{na:L?96:180,nr:L?10:18,bv:.17,part:1,z:(x,y,s)=>s*(.055*sm(0,-.55,sd(x,y))+.018*ns(x*1.7,y*1.7,s*3+2)+.010*ns(x*4.5,y*4.5,s*5))+.05*Math.sin(x*.7+.4)}));
 const z=(x,y)=>.23+.055*sm(0,-.55,sd(x,y))+.05*Math.sin(x*.7+.4)+.012,霜=(p,r,part=5)=>M.add(tube(p.map(q=>[q[0],q[1],z(q[0],q[1])]),(v)=>r*(.86+.14*Math.sin(v*40))*Math.min(1,Math.sqrt(Math.max(0,Math.min(v,1-v)*14))+.25),8,part));
 for(const s of[-1,1]){const w=[],k=[];for(let i=0;i<=34;i++){const t=i/34;w.push([s*(1.33-.06*(t-.5)+.075*Math.sin(t*6.283*2.5)),.30+t*.66]);const u=-.40+t*.80;k.push([s*(.77+u*.92),-1.66+u*.36*1+.075*Math.sin(t*6.283*2.5)])}霜(w,.062);霜(k,.062);M.add(ball(2,d=>[d[0]*.105,d[1]*.125,d[2]*.07]),[s*.31,1.80,z(.31,1.80)],null,1,[7,0,0,0])}
 {const c=[];for(let i=0;i<=22;i++){const a=-2.62+i/22*2.10;c.push([Math.cos(a)*.46,1.63+Math.sin(a)*.40])}霜(c,.050)}
 for(const y of[.50,.02,-.46])M.add(ball(2,d=>[d[0]*.135,d[1]*.135,d[2]*.10]),[0,y,z(0,y)],null,1,[6,0,0,0]);return M};
// 布朗尼：切下来的一块。顶上一层薄脆皮，拱起来一点、边上翘；四面是刀切的，带着碎屑；嵌着几块巧克力
G.brownie=()=>{const M=new Mesh(),n=P.lod?16:34,S=[1.70,.70,1.56],b=.10,F=[[0,1,2,1],[0,1,2,-1],[1,2,0,1],[1,2,0,-1],[2,0,1,1],[2,0,1,-1]];for(const[a,c,d,s]of F)M.grid(n,n,(u,v)=>{const q=[0,0,0],e=x=>{x=x*2-1;return Math.sign(x)*Math.pow(Math.abs(x),.8)};q[a]=e(u)*S[a];q[c]=e(v)*S[c];q[d]=s*S[d];const inn=q.map((x,i)=>cl(x,-(S[i]-b),S[i]-b)),dd=V.s(q,inn),l=V.l(dd);let p=l>1e-6?V.a(inn,V.m(dd,b/l)):q;const top=sm(.38,.62,p[1]),ro=Math.max(Math.abs(p[0])/S[0],Math.abs(p[2])/S[2]),side=sm(.86,1,ro)*(1-top*.4);
  // 顶：中间塌一点、边上鼓，皮有大的起伏
  p=[p[0],p[1]+top*(.05*ns(p[0]*.8+2,p[2]*.8,3)+.035*ns(p[0]*2.4,p[2]*2.4,7)+.05*sm(.45,.88,ro)-.05),p[2]];
  // 侧：切口不平，靠上那层皮往外探一点
  const g=side*(.055*ns(p[0]*1.3,p[1]*2.2,p[2]*1.3+4)+.045*ns(p[0]*3.6+1,p[1]*4.2,p[2]*3.6)+.022*ns(p[0]*8,p[1]*8+3,p[2]*8)+.045*sm(.42,.60,p[1])-.03),L=Math.hypot(p[0]/S[0],p[2]/S[2])||1;if(Math.abs(p[0])/S[0]>Math.abs(p[2])/S[2])p[0]+=Math.sign(p[0])*g;else p[2]+=Math.sign(p[2])*g;p[3]=[0,top*sm(-.2,.5,d===1?s:.2),0,0];return p},false,s>0);M.weld=1;
 const r=rng(11);for(const[x,y,z,k]of[[-.78,.56,.42,.24],[.66,.57,-.46,.27],[.98,.56,.80,.18],[-.30,.57,-1.02,.20],[.92,-.10,1.44,.20],[-.70,.16,1.45,.17],[1.60,.06,-.30,.20],[-1.59,-.12,.42,.19]])M.add(box(k*2,k*1.35,k*1.8,.09,5,.10,x*3),[x,y,z],P.Q.mul(P.Q.ax([0,1,0],r()*6),P.Q.ax([1,0,0],r()*.7-.35)),1,[5,0,0,0]);return M};
G.crumb=()=>ball(2,d=>{const k=.31*cl(1+.8*ns(d[0]*1.3+3,d[1]*1.3,d[2]*1.3)+.3*ns(d[0]*2.8,d[1]*2.8,d[2]*2.8+4),.5,1.2);return[d[0]*k*1.1,d[1]*k*.85,d[2]*k]},1);
G.crumb2=()=>ball(2,d=>{const k=.29*cl(1+.7*ns(d[0]*1.5+9,d[1]*1.5,d[2]*1.5)+.3*ns(d[0]*3,d[1]*3,d[2]*3),.5,1.2);return[d[0]*k,d[1]*k*.8,d[2]*k*1.1]},1);
G.flake=()=>{const M=slab(rag(.62,.22,1.4,2),.07,{na:36,nr:8,bv:.03,part:1,z:(x,y)=>.24*(x*x-y*y*.5)+.16*ns(x*3,y*3,1)});return M};
G.nut=()=>ball(2,d=>[d[0]*.62*(1+.05*ns(d[0]*3,d[1]*3,d[2]*3)),d[1]*.36,d[2]*.38],1);
G.almond=()=>slab(a=>[Math.cos(a)*.95*(1+.16*Math.cos(a)),Math.sin(a)*.55],.09,{na:40,nr:8,bv:.03,part:1,z:(x,y)=>.12*x*x});
// —— 巧克力 ——
G.tablet=()=>{const W=2.9,H=3.7,nx=60,ny=76,M=new Mesh();const top=(x,y)=>{const cx=(x/W+.5)*3,cy=(y/H+.5)*4,fx=Math.abs(cx-Math.floor(cx)-.5)*2,fy=Math.abs(cy-Math.floor(cy)-.5)*2,e=Math.max(fx*fx*fx,fy*fy*fy);return .32+.2*sm(.95,.42,e)};
 M.grid(nx,ny,(u,v)=>{const x=(u-.5)*W,y=(v-.5)*H,p=[x,y,top(x*.985,y*.985)];p[3]=[1,u,v,0];return p},false,true);M.grid(2,2,(u,v)=>{const p=[(u-.5)*W*1.03,(v-.5)*H*1.03,0];p[3]=[1,u,v,0];return p});
 const e=[[-1,-1],[1,-1],[1,1],[-1,1]];for(let i=0;i<4;i++){const a=e[i],b=e[(i+1)%4];M.grid(8,3,(u,v)=>{const k=lerp(1.03,1,v),p=[lerp(a[0],b[0],u)*W/2*k,lerp(a[1],b[1],u)*H/2*k,v*.33];p[3]=[1,u,v,0];return p},false,true)}const C=new Mesh();C.add(M,[0,0,-.2]);return C};
G.plaque=()=>slab(a=>[Math.cos(a)*2.9*Math.pow(Math.abs(Math.cos(a)),-.0),Math.sin(a)*.98],.2,{na:96,nr:12,bv:.07,part:1,face:9});
const arc=(R,a0,a1,w,th,tw=0,part=1)=>{const M=new Mesh(),n=64;const f=(s,u,v)=>{const a=lerp(a0,a1,u),k=(v-.5)*w,r=R+s*th/2,sh=tw*(u-.5),p=[Math.cos(a)*r,Math.sin(a)*r,k+sh];p[3]=[part,u,v,s];return p};M.grid(n,4,(u,v)=>f(1,u,v),false,false);M.grid(n,4,(u,v)=>f(-1,u,v),false,true);
 for(const v0 of[0,1])M.grid(n,2,(u,v)=>{const p=f(v*2-1,u,v0);return p},false,v0<.5);for(const u0 of[0,1])M.grid(4,2,(u,v)=>f(v*2-1,u0,u),false,u0>.5);return M};
G.hoop=()=>{const M=new Mesh();M.add(arc(2.25,-T/4-.16,T*.75+.20,.60,.11,.68));return M};
G.cage=()=>{const M=new Mesh(),Q=P.Q;M.add(arc(2.35,-1.3,4.25,.7,.11,.35),[0,0,0],Q.ax([0,1,0],.25));M.add(arc(2.22,-1.35,3.9,.62,.11,-.4),[0,0,0],Q.ax([0,1,0],1.35));M.add(arc(2.05,-1.2,2.9,.55,.11,.2),[0,-.05,0],Q.mul(Q.ax([0,1,0],-.75),Q.ax([1,0,0],.18)));return M};
G.curl=()=>{const M=new Mesh();for(const s of[1,-1])M.grid(90,6,(u,v)=>{const a=u*T*2.1,r=.9-.12*u+s*.05,k=(v-.5)*.8+u*2.3-1.1,p=[Math.cos(a)*r,k,Math.sin(a)*r];p[3]=[1,u,v,s];return p},false,s<0);return M};
// —— 点缀 ——
G.mint=()=>{const M=new Mesh(),Q=P.Q;for(let i=0;i<6;i++){const a=i*Math.PI/2*(1)+Math.floor(i/2)*.0+(i>3?.78:0),sc=i>3?.6:1;M.add(leaf(1.5*sc,1.0*sc,{curl:i>3?.75:.2,ser:.14,fold:.2,seed:i,part:2,n:22}),[0,i>3?.12:0,0],Q.ax([0,1,0],a))}M.add(tube([[0,-.7,0],[.03,0,0]],.06,6,2));return M};
G.thyme=()=>{const M=new Mesh(),Q=P.Q,p=[];for(let i=0;i<=16;i++){const t=i/16;p.push([Math.sin(t*2.2)*.5,(t-.5)*4,0])}M.add(tube(p,.035,6,6));for(let i=1;i<16;i++)for(const s of[-1,1])M.add(leaf(.42*(1.15-i/20),.2,{curl:.2,part:2,n:6,seed:i}),p[i],Q.mul(Q.ax([0,0,1],-s*.9),Q.mul(Q.ax([0,1,0],i*1.4+(s>0?3.1:0)),Q.ax([1,0,0],-.5))));return M};
G.viola=()=>{const M=new Mesh(),Q=P.Q;const pet=(a,L,W,z,b)=>{const l=(()=>{const A=new Mesh();A.grid(18,16,(u,v)=>{const q=u*2-1,w=W*1.04*Math.pow(Math.sin(Math.PI*Math.min(1,Math.pow(v,.74)*.80+.012)),.80)*(1-.0*v),yy=L*(v-.10*v*v*q*q*1.6),wv=sm(.35,1,v),p=[q*w,.05*wv*Math.sin(q*7+a*3)+.035*wv*Math.sin(q*13+a*7)+.10*L*v*v-.05*Math.abs(q)*W*v,yy];p[3]=[3,q,v,b];return p});const N=new Mesh();N.add(A);N.add(A,[0,-.022,0]);for(let k=A.i.length;k<N.i.length;k+=3){const t=N.i[k];N.i[k]=N.i[k+1];N.i[k+1]=t}return N})();M.add(l,[Math.cos(a)*.015,Math.sin(a)*.015,z],Q.mul(Q.ax([0,0,1],a-Math.PI/2),Q.ax([1,0,0],-Math.PI/2)))};pet(1.15,1.25,.72,-.06,1);pet(2.0,1.25,.72,-.09,1);pet(.05,1.1,.6,0,.5);pet(3.1,1.1,.6,.02,.5);pet(-1.57,1.2,.85,.05,0);M.add(ball(2,d=>1),[0,.02,.075],null,[.085,.105,.075],[1,0,0,0]);return M};
G.petal=()=>leaf(1.7,1.5,{curl:.35,fold:.18,part:3,n:14});
G.gold=()=>{// 一小片撕下来的金箔：皱的，边不齐
 const M=new Mesh(),f=(s,u,v)=>{const x=(u-.5),y=(v-.5),ex=1+.34*fbm(y*4.2+3,s*0+1,2,4)*Math.abs(x)*2,ey=1+.34*fbm(x*4.2+7,2,5,4)*Math.abs(y)*2,X=x*1.02*ex,Y=y*.86*ey,z=.17*fbm(X*2.6+1,Y*2.6,4,4)+.10*Math.sin(X*5.2+Y*2.4)+.07*Math.abs(ns(X*5+3,Y*5,2))+s*.008,p=[X+.10*z,Y,z];p[3]=[1,u,v,s];return p};M.grid(26,26,(u,v)=>f(1,u,v));M.grid(26,26,(u,v)=>f(-1,u,v),false,true);return M};
G.pearl=()=>ball(2,d=>.17,1);G.bead=()=>ball(3,d=>.3,1);
G.stick=()=>{const M=new Mesh();const w=t=>.16+.32*sm(.35,1,t);for(const s of[1,-1])M.grid(4,30,(u,v)=>{const p=[(u*2-1)*w(v),v*5.4,s*.035+.1*Math.pow(v,3)];p[3]=[1,u,v,s];return p},false,s<0);return M};
G.thread=()=>{/* 拉出来的糖丝：底下一小段直的，往上绕成松松的弹簧 */const p=[];for(let i=0;i<=120;i++){const t=i/120,k=Math.min(1,Math.max(0,(t-.10)/.22)),r=.52*k*k*(3-2*k)*(1-.28*t),a=t*3.6*Math.PI*2;p.push([Math.cos(a)*r,(t-.5)*6.4,Math.sin(a)*r])}return tube(p,.058,7,1)};
G.star=()=>{const o=a=>{const k=(a/T*5+5.75)%1,d=Math.abs(k-.5)*2,r=lerp(.52,1.15,Math.pow(d,1.0));return[Math.cos(a)*r,Math.sin(a)*r]};return slab(o,.22,{na:120,nr:10,bv:.06,part:1,z:(x,y,s)=>{const a=Math.atan2(y,x),k=(a/T*5+5.75)%1,d=Math.abs(k-.5)*2;return s*(.12*(1-Math.hypot(x,y)/1.2)*1.3)}})};
G.snowflake=()=>{const M=new Mesh();for(let i=0;i<6;i++){const a=i/6*T,d=[Math.cos(a),Math.sin(a),0],n=[-d[1],d[0],0];M.add(tube([[0,0,0],V.m(d,1.6)],.075,6,1));for(const r of[.65,1.05,1.35])for(const s of[-1,1])M.add(tube([V.m(d,r),V.a(V.m(d,r+.36*(1.6-r*.6)),V.m(n,s*.4*(1.6-r*.7)))],.055,6,1))}return M};
// —— 桌上的 ——
G.pine=()=>{const M=new Mesh(),r=rng(3);for(let i=0;i<230;i++){const t=r(),a=r()*T,b=[0,(t-.5)*2.6,0],d=V.n([Math.cos(a),.75+r()*.4,Math.sin(a)]),L=.62*(1.1-t*.5);const e=V.a(b,V.m(d,L));M.add(tube([b,V.a(V.mix(b,e,.5),[0,.02,0]),e],t=>.022*(1-t*.6),4,2,false))}M.add(tube([[0,-1.4,0],[0,1.25,0]],.05,6,6));return M};
G.holly=()=>{const M=new Mesh(),r=rng(8);for(let i=0;i<9;i++){const a=i*2.4,R=.18+.13*Math.sqrt(i);M.add(ball(2,d=>1),[Math.cos(a)*R*1.3,.2+r()*.3-.05*i*.5,Math.sin(a)*R*1.3],null,.26+r()*.05,[1,0,0,0])}return M};
G.cone=()=>{const M=new Mesh(),Q=P.Q;for(let j=0;j<9;j++){const t=j/8,R=.72*Math.sin(Math.PI*(t*.8+.16)),n=Math.round(5+R*6);for(let i=0;i<n;i++){const a=(i+j%2*.5)/n*T;M.add(ball(2,d=>1),[Math.cos(a)*R,(t-.5)*2,Math.sin(a)*R],Q.mul(Q.ax([0,1,0],-a),Q.ax([0,0,1],.55)),[.3,.07,.2],[1,t,0,0])}}return M};
// 长镊子（AI 那边伸过来的）：尖在原点，往 +y 伸
G.tong=()=>{const M=new Mesh();for(const s of[1,-1]){const p=[];for(let i=0;i<=40;i++){const t=i/40;p.push([s*(.10+.95*Math.sin(Math.PI*Math.pow(t,.62))*.62*(1-t*.25)),t*21,0])}M.grid(16,40,(u,v)=>{const q=p[Math.round(v*40)],a=u*T,w=.10+.30*sm(0,.35,v)*(1-.25*sm(.8,1,v)),h=.055+.05*sm(0,.3,v),r=[q[0]+Math.cos(a)*h*(Math.abs(Math.cos(a))**-.2>3?3:1),q[1],Math.sin(a)*w];r[3]=[1,u,v,0];return r},true,true)}M.add(ball(3,d=>1),[0,21,0],null,[.36,.7,.42],[1,0,0,0]);M.weld=1;return M};
// 长柄勺
G.spoon=()=>{const M=new Mesh();const L=19;M.grid(24,60,(u,v)=>{const a=u*T,t=v;let x,y=0,w,h;if(t<.24){const k=t/.24,e=Math.sqrt(Math.max(0,1-Math.pow(1-k*1.0,2)))*(1-.75*Math.pow(k,4));w=.95*e;h=.05;y=-.42*Math.sin(Math.PI*Math.min(1,k*.98))}else{const k=(t-.24)/.76;w=.17+.10*sm(.6,1,k);h=.10;y=.04+.5*Math.sin(k*Math.PI)*.25}const c=Math.cos(a),s=Math.sin(a),bowl=t<.24?.42*Math.pow(c,2)*(w/.95)*Math.sin(Math.PI*Math.min(1,t/.24)):0;const p=[c*w,y+s*h+bowl,(t-.5)*L];p[3]=[1,u,v,0];return p},true,true);M.weld=1;return M};
G.beaker=()=>lathe([[0,.12],[1.05,.10],[1.18,.0],[1.28,.05],[1.32,.25],[1.32,2.6],[1.38,2.95],[1.33,3.0],[1.27,2.95],[1.22,2.6],[1.22,.35],[1.1,.24],[0,.22]].map(q=>[q[0],q[1],q[1]>.4?1:0]),56);
G.beakerIn=()=>lathe([[0,.25],[1.1,.25],[1.2,.36],[1.2,1.62],[1.18,1.60],[1.1,1.57],[0,1.57]].map((q,i)=>[q[0],q[1],i>3?1:0]).reverse(),48);
G.cardG=()=>{const M=new Mesh();M.grid(10,10,(u,v)=>{const x=(u-.5)*8.6,y=(v-.5)*12.2,p=[x,y,.10*Math.pow(u*2-1,2)];p[3]=[1,u,v,0];return p});const N=new Mesh();N.add(M);N.add(M,[0,0,-.04]);for(let k=M.i.length;k<N.i.length;k+=3){const t=N.i[k];N.i[k]=N.i[k+1];N.i[k+1]=t}return N};
// 玫瑰：一圈圈花瓣，里紧外松
G.rose=()=>{const M=new Mesh(),Q=P.Q;// 花瓣：圆头、往里兜、边上翻一点
 const pet=(L,W,cup,roll,sd)=>{const m=new Mesh();m.grid(10,10,(u,v)=>{const s=u*2-1,w=W/2*Math.pow(Math.sin(Math.PI*Math.min(.985,.10+.80*Math.pow(v,.85))),.55)*(v<.16?.35+.65*v/.16:1),x=s*w,e=Math.max(0,v-.72)/.28;const y=L*(v-.10*s*s*v*v),z=cup*(s*s)*W*.42+Math.sin(v*2.1)*L*.16-roll*e*e*L*(.6+.4*s*s)+ns(s*1.6+sd,v*2,sd)*.05*L;const p=[x,y,-z];p[3]=[3,s,v,.6];return p});return m};
 [[3,.80,.95,.62,.0,.10,.02],[4,1.02,1.25,.56,.02,.26,.10],[5,1.25,1.55,.46,.10,.46,.22],[5,1.46,1.85,.36,.20,.72,.36],[7,1.62,1.95,.26,.30,1.02,.50]].forEach(([n,L,w,cup,roll,tilt,r0],k)=>{for(let i=0;i<n;i++){const a=i/n*Math.PI*2+k*.9+Math.sin(i*3.1)*.08,m=pet(L,w,cup,roll,k*7+i),t=tilt+Math.sin(i*2.3+k)*.06;const q=Q.mul(Q.ax([0,1,0],a),Q.ax([1,0,0],t));const o=[Math.sin(a)*r0,-.10*k,Math.cos(a)*r0];M.add(m,o,q);M.add(m,[o[0]*1.0,o[1]-.012,o[2]],q)}});return M};
G.roseleaf=()=>{const M=new Mesh(),Q=P.Q;for(const[a,s,x]of[[0,1,0],[.9,.78,.1],[-.9,.78,-.1]])M.add(leaf(2.1*s,1.15*s,{curl:.18,ser:.08,fold:.16,part:2,n:16,seed:a*3}),[x,0,0],Q.ax([0,1,0],a));return M};
Object.assign(P,{Mesh,geoDef:G,ball,tube,slab,box,lathe,leaf,ico,arc});
})();
