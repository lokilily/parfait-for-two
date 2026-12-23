// 杯子、一层一层的馅、挤的奶油、弯的巧克力带
(()=>{const P=window.P,{V,Q,Mesh,ns,fbm,sm,cl,lerp,rng}=P,T=Math.PI*2;
// 单调插值
const curve=pts=>{const n=pts.length,x=pts.map(p=>p[0]),y=pts.map(p=>p[1]),d=[],m=[];for(let i=0;i<n-1;i++)d.push((y[i+1]-y[i])/(x[i+1]-x[i]));m[0]=d[0]*1.6;m[n-1]=d[n-2];for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:2/(1/d[i-1]+1/d[i]);
 return t=>{if(t<=x[0])return y[0];if(t>=x[n-1])return y[n-1];let i=0;while(t>x[i+1])i++;const h=x[i+1]-x[i],s=(t-x[i])/h,a=s*s,b=a*s;return y[i]*(2*b-3*a+1)+h*m[i]*(b-2*a+s)+y[i+1]*(3*a-2*b)+h*m[i+1]*(b-a)}};
const GL={
 tulip:{n:'郁金香杯',in:[[4.7,0],[4.95,.5],[5.7,1.1],[7.2,2.05],[9.2,3.15],[11.2,4.0],[12.8,4.35],[14.4,4.2],[15.8,3.78],[16.5,3.55]],foot:3.35},
 wine:{n:'红酒杯',in:[[6.2,0],[6.35,.9],[6.8,1.9],[7.8,2.85],[9.4,3.5],[11.2,3.7],[13.2,3.5],[14.8,3.22]],foot:3.5},
 trumpet:{n:'喇叭杯',in:[[3.0,0],[3.2,.75],[4.2,1.35],[7,2.15],[10,2.95],[13,3.75],[15,4.35],[15.8,4.7]],foot:3.6},
 coupe:{n:'香槟碟',in:[[7.2,0],[7.35,1.4],[7.9,3.0],[8.9,4.3],[10.2,5.0],[11.4,5.2]],foot:3.6},
 tall:{n:'直身杯',in:[[.9,0],[.95,2.1],[1.2,2.55],[4,2.8],[8,3.05],[12,3.3],[14.6,3.5]],foot:0},
 ruffle:{n:'花口杯',in:[[4.4,0],[4.6,.9],[5.4,1.8],[7,2.6],[9.5,3.2],[12,3.5],[13.6,4.0],[14.6,4.9]],foot:3.5,ruf:.32}};
class Glass{constructor(k){const g=GL[k];this.k=k;this.g=g;const c=curve(g.in),y0=this.y0=g.in[0][0],y1=this.y1=g.in[g.in.length-1][0];// 轮廓磨顺，反光才不会打折
  const K=300;let tb=new Float32Array(K+1);for(let i=0;i<=K;i++)tb[i]=Math.max(0,c(lerp(y0,y1,i/K)));for(let k=0;k<260;k++){const n=tb.slice();for(let i=14;i<K;i++)n[i]=(tb[i-1]+2*tb[i]+tb[i+1])/4;tb=n}this.r=y=>{const f=cl((y-y0)/(y1-y0))*K,i=Math.min(K-1,f|0);return lerp(tb[i],tb[i+1],f-i)};this.R=g.in[g.in.length-1][1];this.max=Math.max(...g.in.map(p=>p[1]));this.ruf=g.ruf||0;
  const N=this.N=400;this.vt=new Float32Array(N+1);let v=0;for(let i=1;i<=N;i++){const y=lerp(y0,y1,(i-.5)/N);v+=Math.PI*this.r(y)**2*(y1-y0)/N;this.vt[i]=v}this.vol=v}
 vy(v){const t=this.vt;let a=0,b=this.N;while(b-a>1){const m=a+b>>1;t[m]<v?a=m:b=m}const f=(v-t[a])/Math.max(1e-6,t[b]-t[a]);return lerp(this.y0,this.y1,(a+cl(f))/this.N)}
 yv(y){const f=cl((y-this.y0)/(this.y1-this.y0))*this.N,i=Math.min(this.N-1,f|0);return lerp(this.vt[i],this.vt[i+1],f-i)}
 wob(y,a){return this.ruf?1+this.ruf*.5*Math.cos(a*8)*Math.pow(sm(lerp(this.y0,this.y1,.72),this.y1,y),1.5):1}
 mesh(){const g=this.g,p=[],w=.105,wall=y=>w+.42*Math.exp(-(y-this.y0)/.30);const y0=this.y0,y1=this.y1;const o=g.foot?y=>this.r(y)+wall(y):y=>{const t=cl((y-.3)/3.7),e=this.r(4)+w;return y<4?Math.max(this.r(y)+w,lerp(2.62,e,t*t*(3-2*t)*.55+t*.45)):this.r(y)+w};
  // 脚和杆：脚是一片薄的、慢慢拱起来的圆，杆中间最细
  if(g.foot){const F=g.foot,q=[[F-.02,.105],[F-.12,.135],[F*.86,.165],[F*.7,.215],[F*.52,.30],[F*.36,.45],[F*.24,.70],[F*.155,1.08],[.38,1.6],[.325,2.2]],ys=y0-1.35;for(let i=1;i<=6;i++){const t=i/6,y=lerp(2.2,Math.max(2.4,ys),t);q.push([.325-.03*Math.sin(t*Math.PI),y])}for(let i=1;i<=6;i++){const t=i/6;q.push([lerp(.325,.60,t*t*(3-2*t)),lerp(Math.max(ys,2.4),y0-.02,t)])}for(let i=1;i<=4;i++){const y=y0+.1*i;q.push([Math.max(o(y),.62),y])}
   // 均匀取点再磨顺
   const L=[0];for(let i=1;i<q.length;i++)L.push(L[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));const N=96,T0=L[L.length-1];let k=0,z=[];for(let i=0;i<=N;i++){const l=T0*i/N;while(k<L.length-2&&L[k+1]<l)k++;const f=(l-L[k])/(L[k+1]-L[k]);z.push([lerp(q[k][0],q[k+1][0],f),lerp(q[k][1],q[k+1][1],f)])}for(let t=0;t<34;t++)z=z.map((c,i)=>i<2||i>N-2?c:[(z[i-1][0]+2*c[0]+z[i+1][0])/4,(z[i-1][1]+2*c[1]+z[i+1][1])/4]);
   for(const c of[[0,.15],[F*.35,.125],[F*.7,.07],[F-.22,.014],[F-.10,0],[F-.035,.012],[F-.004,.045],[F-.002,.075]])p.push(c);p.push(...z)}
  else for(const q of[[0,.20],[1.2,.19],[1.8,.14],[2.15,.05],[2.34,.01],[2.46,.005],[2.55,.04],[2.60,.11],[2.62,.22],[2.622,.4]])p.push(q);
  const n=54,st=g.foot?y0+.45:.7;for(let i=g.foot?1:0;i<=n;i++){const y=lerp(st,y1,i/n);p.push([Math.max(o(y),g.foot?.62:2.6),y,1])}for(let i=1;i<8;i++){const a=i/8*Math.PI;p.push([this.r(y1)+w/2+Math.cos(a)*w*.5,y1+Math.sin(a)*w*.55,1])}this.pi=p.length;
  for(let i=0;i<=90;i++){const y=lerp(y0,y1,Math.pow(1-i/90,1.7));p.push([this.r(y),y,2])}this.pf=p;
  const M=new Mesh(),na=this.ruf?256:112;M.grid(na,p.length-1,(u,v)=>{const q=p[Math.round(v*(p.length-1))],a=u*T,k=q[2]?this.wob(q[1],a):1,r=[Math.cos(a)*q[0]*k,q[1],Math.sin(a)*q[0]*k];r[3]=[q[2]||0,u,v,0];return r},true,true);M.weld=1;return M.done()}}
// —— 层 ——
/* 杯底最浅的那层：靠杯壁的地方放平 */const 在底=L=>{if(L.底!=null)return L.底;const l=window.P.S&&P.S.layers[0];return!!l&&l.seed===L.seed};
const topY=(L,a,k)=>{const w=L.wave;return L.h1+w*(ns(Math.cos(a)*1.5*k+L.seed*3.1,Math.sin(a)*1.5*k,L.seed)*1.0+ns(Math.cos(a)*4*k+L.seed,Math.sin(a)*4*k,L.seed+4)*.35)*Math.min(1,(L.h1-L.h0)*1.6)*(在底(L)?1-.62*k*k:1)+(L.men||0)*Math.pow(k,12)};
const layerMesh=(gl,L,prev,gy)=>{const M=new Mesh(),na=gl.ruf?160:72,nw=7,nt=12,ins=L.t==='j'?.012:L.t==='g'?.30:.02;const bot=a=>prev?topY(prev,a,1)-.01:gl.y0+.01;const sp=prev&&L.sp!=null&&L.sp<1.3?L.sp:0,F=k=>sp?1-sm(sp*.45,sp,k):1;// 刚倒下去：从中间摊开
 M.grid(na,nw,(u,v)=>{const a=u*T,b=bot(a),t=b+.002+Math.max(0,topY(L,a,1)-b-.002)*F(1),y=lerp(b,t,v),r=Math.max(0,gl.r(y)*gl.wob(y,a)-ins),p=[Math.cos(a)*r,y+gy,Math.sin(a)*r];p[3]=[0,u,v,0];return p},true,false);
 const tp=(a,k)=>{let y=topY(L,a,k);if(sp){const q=topY(prev,a,k)-.02;y=q+Math.max(0,y-q)*F(k)*1.0+(F(k)>.02?.10*F(k)*(1.3-sp):0)}return Math.max(y,prev?topY(prev,a,k)-.02:gl.y0)};
 M.grid(na,nt,(u,v)=>{const a=u*T,k=1-v,ye=tp(a,1),r=Math.max(0,gl.r(ye)*gl.wob(ye,a)-ins)*k,p=[Math.cos(a)*r,tp(a,k)+gy,Math.sin(a)*r];p[3]=[1,u,v,0];return p},true,false);
 return M.done()};
// 颗粒：贴着杯壁、铺在面上；看得见的才放
// 每一颗按它真的大小离开玻璃：碟形的杯底很平，照水平方向退会退到杯子另一头去
const 离璃=(p,R)=>{const D=P.玻璃距;for(let k=0;k<9;k++){const d=D(p[0],p[1],p[2]);if(d>=R-.004)break;const ro=Math.hypot(p[0],p[2]),c=ro>1e-4?p[0]/ro:1,s=ro>1e-4?p[2]/ro:0,e=.04,a=(D(c*(ro+e),p[1],s*(ro+e))-D(c*Math.max(0,ro-e),p[1],s*Math.max(0,ro-e)))/(ro<e?ro+e:2*e),b=(D(p[0],p[1]+e,p[2])-D(p[0],p[1]-e,p[2]))/(2*e),l=Math.hypot(a,b)||1,m=(R-d)*.9+.004,r2=Math.max(0,ro+a/l*m);p=[c*r2,p[1]+b/l*m,s*r2]}return p};
const grains=(gl,L,prev,gy,cov,mk,Rg=0)=>{const 实=s=>Rg?Math.min(Rg*s,.62)*.93+.012:(L.gr||.40)*s,out=[],sz=L.gs||.42,bot=prev?prev.h1-prev.wave*.4:gl.y0,h1=L.h1;for(let b=Math.floor(bot/(sz*.62));;b++){const y=b*sz*.62;if(y>h1)break;if(y<bot+sz*.2)continue;const r0=gl.r(y)-sz*.36;if(r0<=.05)continue;const n=Math.max(1,Math.round(T*r0/(sz*.68))),r=rng(b*77+L.seed*991+5);for(let i=0;i<n;i++){const a=(i+(b&1)*.5+(r()-.5)*.5)/n*T,yy=y+(r()-.5)*sz*.4,dR=(gl.r(yy+.1)-gl.r(yy-.1))/.2,s=.62+r()*.62,r1=r(),片=L.geo==='flake',厚=片?.36*s:(L.gr||.40)*s,rr=Math.max(0,gl.r(yy)-(.04+厚+r1*.05)*Math.min(3,Math.sqrt(1+dR*dR))),q0=[r()-.5,r()-.5,r()-.5,r()-.5],q=片?Q.mul(Q.to([0,0,1],(l=>[Math.cos(a)/l,-dR/l,Math.sin(a)/l])(Math.sqrt(1+dR*dR))),Q.mul(Q.ax([q0[0]*2,q0[1]*2,.01],.30),Q.ax([0,0,1],q0[2]*12))):Q.n(q0),sd=r();/* 一片片的脆片，贴着杯壁躺 */if(yy>topY(L,a,1)+sz*.2)continue;const p=离璃([Math.cos(a)*rr,yy+gy,Math.sin(a)*rr],片?.40*s:实(s));if(p[1]-gy>topY(L,a,1)+实(s)*.8)continue;out.push(mk(p,q,s,sd,0))}}
 const r=rng(L.seed*313+9),dT=(gl.r(h1+.1)-gl.r(h1-.1))/.2,坡=Math.sqrt(1+dT*dT),R=Math.max(.1,gl.r(h1)-(L.gr||.40)*1.10/坡-.05)/* 杯壁越平，越能铺到边上：离璃会把它顺着坡托上来 */,n=Math.round(R*R/(sz*sz)*2.1);for(let i=0;i<n;i++){const k=Math.sqrt((i+.5)/n),a=i*2.39996;if(cov&&k<.72){r();r();r();r();r();r();r();continue}const q=Q.n([r()-.5,r()-.5,r()-.5,r()-.5]),s=.8+r()*.55,sd=r();const 边=L.geo==='flake'&&k>.62;out.push(mk(离璃([Math.cos(a)*R*k*(边?.90:1),topY(L,a,k)+gy+(r()-.2)*sz*.3,Math.sin(a)*R*k*(边?.90:1)],L.geo==='flake'?(L.gr||.4)*1.5*s:实(s)),q,s,sd,1))}return out};
// —— 挤奶油：沿路径扫一个花嘴 ——
const TIP={star:{n:8,d:.40,p:1.15,tw:.8},french:{n:15,d:.19,p:1.2,tw:.5},round:{n:0,d:0,tw:0},rose:{n:5,d:.44,p:1.25,tw:1.7}};
const rope=(pts,R,tip,seed=0,sauce)=>{// pts: 位置数组；尾巴收尖
 const TP=TIP[tip]||TIP.star,M=new Mesh();if(pts.length<2)pts=[pts[0],V.a(pts[0],[.02,.25,0])];
 // 重采样
 const st=sauce?.13:Math.max(.11,R*.20),P0=[pts[0]];let acc=0;for(let i=1;i<pts.length;i++){let a=pts[i-1],b=pts[i],l=V.l(V.s(b,a));if(l<1e-5)continue;let t=st-acc;while(t<=l){P0.push(V.mix(a,b,t/l));t+=st}acc=l-(t-st)}if(P0.length<3)P0.push(V.a(P0[P0.length-1],[.01,.12,0]),V.a(P0[P0.length-1],[.02,.24,0]));
 const pp=P0.map((p,i)=>{const a=P0[Math.max(0,i-2)],b=P0[Math.max(0,i-1)],c=P0[Math.min(P0.length-1,i+1)],d=P0[Math.min(P0.length-1,i+2)];return[0,1,2].map(k=>(a[k]+2*b[k]+3*p[k]+2*c[k]+d[k])/9)});
 const n=pp.length,seg=TP.n?TP.n*(TP.n>10?4:7):sauce?9:36,L=(n-1)*st;let N=null;const fr=[];for(let i=0;i<n;i++){const t=V.n(V.s(pp[Math.min(n-1,i+1)],pp[Math.max(0,i-1)]));N=N?V.n(V.ma(N,t,-V.d(N,t))):V.n(V.x(t,Math.abs(t[1])<.9?[0,1,0]:[1,0,0]));fr.push([t,N,V.x(t,N)])}
 const tail=Math.min(1.1*R/.5,L*.6);M.grid(seg,n-1,(u,v)=>{const i=Math.round(v*(n-1)),[t,a,b]=fr[i],s=i*st,ph=u*T,tw=s*TP.tw/R*.5+seed;let r=R*(.96+.05*ns(s*1.6+seed,seed,2)+.07*Math.sin(s*3.2/R*.6+seed));const e0=cl(s/(R*.75)),e1=cl((L-s)/tail);if(sauce){const w=L-s,b=Math.exp(-Math.pow((w-R*1.25)/(R*1.3),2)),st=Math.exp(-s/(R*3));r=R*(.62+.75*b*(sauce>1?1:.35)+.45*st+.16*ns(s*1.1+seed*5,seed,1))*Math.sqrt(cl(1-Math.pow(1-cl(s/(R*.9)),2)))*Math.sqrt(cl(1-Math.pow(1-cl(w/(R*1.5)),2)))}else r*=Math.sqrt(Math.max(.0,1-(1-e0)*(1-e0)))*Math.pow(e1,.62);
  let k=1;if(TP.n){const c=Math.pow(Math.abs(Math.cos(TP.n*ph/2)),TP.p);k=1-TP.d+TP.d*1.35*c+.085*ns(Math.cos(ph)*3+seed,s*2.6,Math.sin(ph)*3)*c+.030*ns(Math.cos(ph)*7+seed,s*6.5,Math.sin(ph)*7)*c}else if(!sauce)k=1+.045*ns(Math.cos(ph)*2.2+seed,s*1.9,Math.sin(ph)*2.2)+.016*Math.cos(ph*9+seed*3)*sm(-.2,.5,ns(s*.9,seed,Math.cos(ph)))+.012*ns(Math.cos(ph)*8,s*7,Math.sin(ph)*8);
  const q=V.a(pp[i],V.a(V.m(a,Math.cos(ph+tw)*r*k),V.m(b,Math.sin(ph+tw)*r*k)));q[3]=[1,u,v,0];return q},true,true);M.weld=1;return M.done()};
// —— 巧克力带：手画的路径，带宽度方向 ——
const ribbon=(pts,W,view,seed=0,直)=>{let l=pts;if(!直){l=[pts[0]];for(const p of pts)if(V.l(V.s(p,l[l.length-1]))>.12)l.push(p);if(l.length<3)return null;for(let k=0;k<4;k++)l=l.map((p,i)=>i&&i<l.length-1?V.m(V.a(V.a(l[i-1],V.m(p,2)),l[i+1]),.25):p)}if(l.length<3)return null;
 const len=[0];for(let i=1;i<l.length;i++)len.push(len[i-1]+V.l(V.s(l[i],l[i-1])));const L=len[len.length-1],n=直?l.length-1:Math.max(12,Math.min(260,L/.12|0)),at=s=>{let i=1;while(i<l.length-1&&len[i]<s)i++;return V.mix(l[i-1],l[i],cl((s-len[i-1])/Math.max(1e-6,len[i]-len[i-1])))};
 const C=[];if(直)C.push(...l);else for(let i=0;i<=n;i++)C.push(at(i/n*L));const fr=[];for(let i=0;i<=n;i++){const t=V.n(V.s(C[Math.min(n,i+1)],C[Math.max(0,i-1)]));const w=P.带向(t,view,len[Math.min(i,len.length-1)],seed);fr.push([t,w,V.x(t,w)])}
 const M=new Mesh(),th=.055;const f=(sg,u,v)=>{const i=Math.round(v*n),[t,w,nn]=fr[i],e=Math.min(1,Math.min(v,1-v)*L/.10),p=V.a(C[i],V.a(V.m(w,(u-.5)*W),V.m(nn,sg*th)));p[3]=[1,u,v,sg];return p};
 M.grid(5,n,(u,v)=>f(1,u,v));M.grid(5,n,(u,v)=>f(-1,u,v),false,true);for(const u0 of[0,1])M.grid(2,n,(u,v)=>f(u*2-1,u0,v),false,u0<.5);for(const v0 of[0,1])M.grid(5,2,(u,v)=>f(v*2-1,u,v0),false,v0>.5);return M.done()};
// 杯底到杯口的射线求交（内壁）
const hitWall=(gl,gy,ro,rd,near=true)=>{let best=null;for(let t=10;t<140;t+=.12){const p=V.ma(ro,rd,t),y=p[1]-gy;if(y<gl.y0||y>gl.y1)continue;const r=Math.hypot(p[0],p[2]);if(r<gl.r(y)){return p}}return best};
Object.assign(P,{Glass,GL,layerMesh,grains,rope,ribbon,topY,hitWall,TIP});
})();
