// 巧克力带。画的时候：照手指走的样子，只在前后方向上找一条谁也不碰的路（玻璃、料、奶油、别的带子、它自己）
// 松手以后：当成硬的一整条，往下落、站不稳就歪过去，直到有东西托住
(()=>{const P=window.P,{V,Q}=P,mn=Math.min,mx=Math.max,hy=Math.hypot;
const DS=.15,RB=.085,H=.12;// 中线上一格多长；横截面上的小球多大；前后一档多厚
// —— 玻璃：离玻璃表面多远（玻璃里头是负的）。剖面画成一张表，查一下就有 ——
const FAR=2;const 表=G=>{if(G._sd)return G._sd;if(!G.pf)G.mesh();const h=.05,y0=-.7,w=Math.ceil((G.max*(1+(G.ruf||0)*.5)+2.2)/h)+1,n=Math.ceil((G.y1+2.2-y0)/h)+1,F=new Float32Array(w*n).fill(FAR*FAR),p0=G.pf,近=.36;
 // 剖面先并掉差不多在一条线上的点
 const p=[p0[0]];{const 简=(a,b)=>{const A=p0[a],B=p0[b],dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy)||1e-9;let m=.0012,k=-1;for(let i=a+1;i<b;i++){const t=mx(0,mn(1,((p0[i][0]-A[0])*dx+(p0[i][1]-A[1])*dy)/l/l)),d=hy(p0[i][0]-A[0]-dx*t,p0[i][1]-A[1]-dy*t);if(d>m){m=d;k=i}}if(k<0){p.push(B);return}简(a,k);简(k,b)};简(0,p0.length-1)}
 // 贴着玻璃的一圈算细的，远处的隔几格算一个、中间匀过去（远处只用来判断「碰不着」）
 const 量=(F,w,n,h,band)=>{for(let i=0;i<p.length-1;i++){const[a0,b0]=p[i],[a1,b1]=p[i+1],ex=a1-a0,ey=b1-b0,l=1/(ex*ex+ey*ey+1e-12),X0=mx(0,(mn(a0,a1)-band)/h|0),X1=mn(w-1,Math.ceil((mx(a0,a1)+band)/h)),Y0=mx(0,(mn(b0,b1)-band-y0)/h|0),Y1=mn(n-1,Math.ceil((mx(b0,b1)+band-y0)/h));for(let j=Y0;j<=Y1;j++){const y=j*h+y0-b0;for(let k=X0,q=j*w+X0;k<=X1;k++,q++){const x=k*h-a0;let t=(x*ex+y*ey)*l;if(t<0)t=0;else if(t>1)t=1;const u=x-ex*t,v=y-ey*t,d=u*u+v*v;if(d<F[q])F[q]=d}}}};
 量(F,w,n,h,近);{const c=4,H=h*c,W=Math.ceil((w-1)/c)+2,N=Math.ceil((n-1)/c)+2,K=new Float32Array(W*N).fill(FAR*FAR);量(K,W,N,H,FAR);for(let i=0;i<K.length;i++)K[i]=Math.sqrt(K[i]);for(let j=0;j<n;j++)for(let i=0;i<w;i++){const q=j*w+i;if(F[q]<近*近)continue;const u=i/c,v=j/c,a=u|0,b=v|0,f=u-a,g=v-b,o=b*W+a,d=mx(近,(K[o]*(1-f)+K[o+1]*f)*(1-g)+(K[o+W]*(1-f)+K[o+W+1]*f)*g-.02);F[q]=d*d}}
 for(let q=0;q<F.length;q++)F[q]=Math.sqrt(F[q]);
 for(let j=0;j<n;j++){const y=j*h+y0+1e-5,X=[];for(let i=0;i<p.length-1;i++){const b0=p[i][1],b1=p[i+1][1];if((b0>y)!==(b1>y))X.push(p[i][0]+(p[i+1][0]-p[i][0])*(y-b0)/(b1-b0))}X.sort((a,b)=>b-a);for(let e=0;e<X.length;e+=2){const hi=X[e],lo=e+1<X.length?X[e+1]:-1;for(let k=mx(0,Math.ceil(lo/h));k<=mn(w-1,hi/h);k++)F[j*w+k]*=-1}}
 // 从旁边直着往下掉，掉得过去的半径
 const N=200,L=new Float32Array(N+1);let m=0;for(let i=0;i<=N;i++){const y=G.y0+(G.y1-G.y0)*i/N;m=mx(m,(G.r(y)+.12)*(1+(G.ruf?G.ruf*.5*Math.pow(mx(0,mn(1,(y-G.y0)/(G.y1-G.y0)/.28-2.571)),1.5):0)));L[i]=m}
 return G._sd={F,w,n,h,y0,落:y=>y<G.y0-.6?0:L[mn(N,mx(0,(y-G.y0)/(G.y1-G.y0)*N|0))]}};
P.玻璃表=表;const 璃=P.玻璃距=(x,Y,z)=>{const G=P.S.glass,D=表(G),y=Y-P.S.gy,u0=hy(x,z),u=(G.ruf&&y>G.y0?u0/G.wob(mn(y,G.y1),Math.atan2(z,x)):u0)/D.h,v=(y-D.y0)/D.h;if(u>=D.w-1||v<0||v>=D.n-1)return FAR;const i=u|0,j=v|0,f=u-i,g=v-j,k=j*D.w+i,F=D.F;return(F[k]*(1-f)+F[k+1]*f)*(1-g)+(F[k+D.w]*(1-f)+F[k+D.w+1]*f)*g};
// —— 一堆小球放进格子里，问「这一点有多深」只看那一格 ——
const NX=34,NY=44,格=()=>{const hd=new Int32Array(NX*NX*NY).fill(-1);let A=new Float64Array(4096),nx=new Int32Array(4096),bl=new Int32Array(4096),own=new Int32Array(1024),nb=0,nn=0;const un=[];
 return{加(x,y,z,r,o=0){if((nb+1)*4>A.length){const a=new Float64Array(A.length*2);a.set(A);A=a}if(nb>=own.length){const a=new Int32Array(own.length*2);a.set(own);own=a}A.set([x,y,z,r],nb*4);own[nb]=o;const R=r+.20,f=(v,n,b)=>mx(0,mn(n-1,Math.floor(v)+b));un.push(nn);for(let j=f(y-R,NY,4);j<=f(y+R,NY,4);j++)for(let i=f(x-R,NX,17);i<=f(x+R,NX,17);i++)for(let k=f(z-R,NX,17);k<=f(z+R,NX,17);k++){if(nn>=nx.length){let a=new Int32Array(nx.length*2);a.set(nx);nx=a;a=new Int32Array(nx.length);a.set(bl);bl=a}const c=(j*NX+i)*NX+k;bl[nn]=nb;nx[nn]=hd[c];hd[c]=nn++}nb++},
  深(x,y,z,q,skip=-1,限=1e9){const i=Math.floor(x)+17,j=Math.floor(y)+4,k=Math.floor(z)+17;if(i<0||j<0||k<0||i>=NX||j>=NY||k>=NX)return-9;let d=-9;for(let n=hd[(j*NX+i)*NX+k];n>=0;n=nx[n]){const b=bl[n];if(own[b]===skip||own[b]>限)continue;const o=b*4,X=x-A[o],Y=y-A[o+1],Z=z-A[o+2],r=A[o+3]+q,s=X*X+Y*Y+Z*Z;if(r>0&&s<r*r){const e=r-Math.sqrt(s);if(e>d)d=e}}return d},get n(){return nb}}};
// —— 带子的横截面朝哪边：宽的那边大致朝着人，慢慢扭一点 ——
const 向=P.带向=(t,view,s,seed)=>{const a=.45+.35*Math.sin(s*.28+seed);let w=V.a(V.m(view,Math.cos(a)),V.m(V.x(t,view),Math.sin(a)));w=V.ma(w,t,-V.d(w,t));const l=V.l(w);return l>.02?V.m(w,1/l):V.n(V.x(t,[.3,.9,.2]))};
const 排=W=>{const h=mx(0,W/2-.05),n=W<.2?1:W<.5?3:5;return n===1?[0]:Array.from({length:n},(_,i)=>-h+2*h*i/(n-1))};
// 整条的横向：弯得急的地方，宽边顺着弯的轴（真的巧克力带只能这么弯，平着拐会打折）；前后再匀几遍，不突然拧
const 架=P.带架=(p,view,seed,W=.5)=>{const n=p.length,o=[],t=[];let s=0;for(let i=0;i<n;i++){const d=V.s(p[mn(n-1,i+1)],p[mx(0,i-1)]);t.push(V.l(d)>1e-6?V.n(d):i?t[i-1]:[0,1,0])}
 for(let i=0;i<n;i++){if(i)s+=V.l(V.s(p[i],p[i-1]));let w=向(t[i],view,s,seed);if(i&&V.d(w,o[i-1])<0)w=V.m(w,-1);const a=mx(0,i-3),b=mn(n-1,i+3);let l=0;for(let j=a+1;j<=b;j++)l+=V.l(V.s(p[j],p[j-1]));const k=V.m(V.s(t[b],t[a]),1/mx(.05,l)),q=V.l(k)*W,g=mn(1,mx(0,(q-.28)/.55));if(g>0){let c=V.x(t[i],k);const m=V.l(c);if(m>1e-4){c=V.m(c,(V.d(c,w)<0?-1:1)/m);w=V.mix(w,c,g)}}w=V.ma(w,t[i],-V.d(w,t[i]));const m=V.l(w);o.push(m>.05?V.m(w,1/m):i?o[i-1]:V.n(V.x(t[i],[.3,.9,.2])))}
 for(let r=0;r<8;r++){let a=o[0];for(let i=0;i<n;i++){const c=o[i],b=o[mn(n-1,i+1)];let x=a[0]+2*c[0]+b[0],y=a[1]+2*c[1]+b[1],z=a[2]+2*c[2]+b[2];const T=t[i],d=x*T[0]+y*T[1]+z*T[2];x-=T[0]*d;y-=T[1]*d;z-=T[2]*d;const l=Math.sqrt(x*x+y*y+z*z);a=c;if(l>.2)o[i]=[x/l,y/l,z/l]}}return o};
// 磨顺、均匀取点。只做一次，做完打个记号，之后画出来的就是它
const 匀=(pts,k=9)=>{let l=[pts[0]];for(const p of pts)if(V.l(V.s(p,l[l.length-1]))>.10)l.push(p);if(l.length<3)return null;for(;k--;)l=l.map((p,i)=>i&&i<l.length-1?V.m(V.a(V.a(l[i-1],V.m(p,2)),l[i+1]),.25):p);const L=[0];for(let i=1;i<l.length;i++)L.push(L[i-1]+V.l(V.s(l[i],l[i-1])));const n=mx(4,Math.round(L[L.length-1]/DS)),o=[];let i=1;for(let j=0;j<=n;j++){const s=L[L.length-1]*j/n;while(i<l.length-1&&L[i]<s)i++;o.push(V.mix(l[i-1],l[i],mn(1,mx(0,(s-L[i-1])/mx(1e-6,L[i]-L[i-1])))))}return o};
P.带匀=s=>{if(s.直)return true;const q=匀(s.pts);if(!q)return false;s.pts=q;s.直=1;return true};
// 它自己的小球（别的东西碰它，也用这些）
P.带球=s=>{if(s._bp===s.pts&&s._bw===s.W)return s._bv;const p=s.pts,O=排(s.W),f=架(p,s.view,s.seed0??s.seed,s.W),v=new Float64Array(p.length*O.length*4);let k=0;for(let i=0;i<p.length;i++)for(const o of O){const q=V.ma(p[i],f[i],o);v[k++]=q[0];v[k++]=q[1];v[k++]=q[2];v[k++]=RB}s._bp=s.pts;s._bw=s.W;return s._bv=v};
// —— 杯里杯外现在都有什么 ——
const 世=(跳)=>{const S=P.S,g=格(),id=new Map();let n=1;for(const it of S.items){if(it===跳||it.held||it.fx||!it.g||!it.g.r)continue;id.set(it,n);const b=P.料球(it),k=it.sticky?.09:0;for(let i=0;i<b.length;i+=4)g.加(b[i],b[i+1],b[i+2],b[i+3]-k,n);n++}
 for(const s of S.strokes){if(s===跳||s.thin||s.pts.length<3)continue;id.set(s,n);if(s.t==='rope'){const st=mx(1,Math.round(s.R*.45/.13));for(let i=0;i<s.pts.length;i+=st){const q=s.pts[i];g.加(q[0]+s.p[0],q[1]+s.p[1],q[2]+s.p[2],s.R*.92*(i>s.pts.length-6?.6:1)-.08,n)}}else if(s.直){const b=P.带球(s);for(let i=0;i<b.length;i+=4)g.加(b[i],b[i+1],b[i+2],b[i+3],n)}n++}
 const G=S.glass,gy=S.gy,[l,抬]=P.底面(跳);
 g.id=id;g.问=(x,y,z,q,skip)=>{let d=g.深(x,y,z,q,skip);const a=q-璃(x,y,z);if(a>d)d=a;const ro=hy(x,z),e=P.台高(ro)+q-y;if(e>d)d=e;if(l&&y-gy<G.y1&&y-gy>G.y0-.2&&ro<G.r(mx(G.y0,y-gy))+.05){const f=P.topY(l,Math.atan2(z,x),mn(1,ro/mx(.1,G.r(l.h1))))+gy-抬-(l.t==='c'?.10:.03)+q-y;if(f>d)d=f}return d};return g};
P.带世=世;
// 这一点能不能待：杯肚旁边的，还得能直着掉下去，不然会卡在杯肚上
const 旁=(x,Y,z,q)=>{const G=P.S.glass,y=Y-P.S.gy;if(y>G.y1+.1||y<G.y0-.6)return false;const ro=hy(x,z);if(y>G.y0&&ro<G.r(y)*(G.ruf?G.wob(y,Math.atan2(z,x)):1))return false;return ro<表(G).落(y)+q};
// —— 找路：每个点沿着视线有一排位置可选，挑一条连得上、谁也不碰、又不乱晃的 ——
const E1=.09,E2=.40,INF=1e9;
const 路=P.带路=(w,o)=>{const{W,seed,n,lo,hi}=o,O=排(W),K=Math.ceil((hi-lo)/H)+1,跨=W*.9+.30,p=[],d=[],s=[],M0=[],C=[],Fr=[],Lv=[],pf=[];let c=-1,自=格(),偏=o.偏||(()=>0);const 横=Math.abs(n[1])<.7;
 const 面=i=>{const a=p[mx(0,i-2)],b=p[mn(p.length-1,i+1)];let t=V.s(b,a);t=V.ma(t,n,-V.d(t,n));return 向(V.l(t)>1e-4?V.n(t):V.n(V.x(n,[.2,.9,.1])),n,s[i],seed)};
 const 静=i=>{const m=new Uint8Array(K),f=面(i),b=O.map(q=>V.ma(p[i],f,q)),dd=d[i],E=P.S.glass;for(let k=0;k<K;k++){const t=lo+k*H;for(const q of b){const x=q[0]+dd[0]*t,y=q[1]+dd[1]*t,z=q[2]+dd[2]*t;if(w.问(x,y,z,RB+.05)>0||旁(x,y,z,RB+.06)){m[k]=1;break}if(!o.后&&V.d(n,[x,0,z])<-.2&&y-P.S.gy<E.y1&&hy(x,z)>E.r(mx(E.y0,y-P.S.gy))){m[k]=1;break}}}M0[i]=m;return m};
 const 推=i=>{const m0=M0[i]||静(i),D=C[i]=C[i]||new Float64Array(K),F=Fr[i]=Fr[i]||new Int16Array(K),A=i?C[i-1]:null,pr=pf[i]??(pf[i]=偏(i,s[i]));let best=INF;const dd=d[i];let b=null,j0=-1;for(let k=0;k<K;k++){D[k]=INF;if(m0[k])continue;let e=INF,f=-1;if(!A)e=0;else for(let q=-2;q<=2;q++){const z=k+q;if(z<0||z>=K||A[z]>=INF)continue;const v=A[z]+(q?q*q>1?E2:E1:0);if(v<e){e=v;f=z}}if(e>=INF)continue;const t=lo+k*H;if(自.n){if(!b){const fr=面(i);b=O.map(q=>V.ma(p[i],fr,q));j0=mn(c,i-1);while(j0>=0&&s[i]-s[j0]<跨)j0--}if(j0>=0){let hit=false;for(const q of b)if(自.深(q[0]+dd[0]*t,q[1]+dd[1]*t,q[2]+dd[2]*t,RB+.12,-1,j0)>0){hit=true;break}if(hit)continue}}D[k]=e+(o.重||.05)*(t<pr?1.5:1)*Math.abs(t-pr);F[k]=f;if(D[k]<best)best=D[k]}return best<INF};
 const 回=()=>{const N=p.length-1,L=new Int16Array(N+1);if(N<0)return L;let k=0,b=INF;for(let j=0;j<K;j++)if(C[N][j]<b){b=C[N][j];k=j}for(let i=N;i>c;i--){L[i]=k;k=Fr[i][k]}for(let i=0;i<=c;i++)L[i]=Lv[i];return L};
 const 钉=()=>{const N=p.length-1;if(c>=N||s[N]-s[c+1]<跨+.60)return;const L=回();while(s[N]-s[c+1]>=跨+.15){c++;Lv[c]=L[c];const f=面(c),t=lo+Lv[c]*H;for(const q of O){const b=V.ma(V.ma(p[c],f,q),d[c],t);自.加(b[0],b[1],b[2],RB,c)}}const D=C[c],k=Lv[c],v=D[k];D.fill(INF);D[k]=mn(v,1e6);for(let i=c+1;i<=N;i++)推(i)};
 const me={p,d,s,get n(){return p.length},加(q,dir){const N=p.length;p.push(q);d.push(dir);s.push(N?s[N-1]+V.l(V.s(q,p[N-1])):0);if(!推(N)){p.pop();d.pop();s.pop();M0.length=N;C.length=N;Fr.length=N;pf.length=N;return false}钉();return true},
  // 走不通了：先不管自己，整条重新看一遍前后怎么走，再照着走；自己绕自己绕不开，就从最里头起笔、一圈圈往外排。都不行才到杯子前面去
  重走(more,许前=true){if(more){p.push(more[0]);d.push(more[1]);const N=p.length-1;s.push(N?s[N-1]+V.l(V.s(p[N],p[N-1])):0)}const N=p.length,旧=偏,P0=p.slice(),D0=d.slice(),S0=s.slice(),M=[];for(let i=0;i<N;i++)M[i]=M0[i]||静(i);const 清=()=>{自=格();c=-1;C.length=Fr.length=Lv.length=pf.length=0};清();let 计=null,ok=true;for(let i=0;i<N&&ok;i++)ok=推(i);if(ok)计=Array.from(回(),k=>lo+k*H);const 法=[];if(计){for(const A of[0,1.2,2.2])法.push(i=>计[mn(i,N-1)]+(A?A*(2*S0[mn(i,N-1)]/mx(1,S0[N-1])-1):0))}if(许前||!计)法.push(o.前);
   for(const f of 法){清();偏=f;p.length=d.length=s.length=M0.length=0;let i=0;for(;i<N;i++){M0[i]=M[i];if(!me.加(P0[i],D0[i]))break}if(i===N){return true}}
   p.length=d.length=s.length=M0.length=0;偏=旧;return false},
  // 现在这条线。前后的台阶磨平，最多挪半档
  线(){const L=回(),N=L.length;let t=Array.from(L,k=>lo+k*H);const t0=t.slice();for(let r=0;r<24;r++)t=t.map((v,i)=>i&&i<N-1?mx(t0[i]-H*.55,mn(t0[i]+H*.55,(t[i-1]+2*v+t[i+1])/4)):v);return p.map((q,i)=>V.ma(q,d[i],t[i]))}};return me};
// —— 整条量一遍：最深碰进去多少 ——
const 深=(B,w,skip,lim=9)=>{let m=-9;for(let i=0;i<B.length;i+=4){const d=w.问(B[i],B[i+1],B[i+2],B[i+3]-.008,skip);if(d>m){m=d;if(m>lim)return m}}return m};
P.带深=(s,w)=>{w=w||世(s);return 深(P.带球(s),w,w.id.get(s)??-1)};
// —— 落稳：硬的一整条，往下掉；只有一边搭着的，往空的那边歪，直到两边都有托 ——
const 落=(s,w,skip)=>P.跑完(落_(s,w,skip));const 落_=function*(s,w,skip=-1){const B0=P.带球(s),st=B0.length>12000?2:1,O=排(s.W).length*4,m=[];for(let i=0;i<B0.length;i+=O*st)for(let k=0;k<O;k++)m.push(B0[i+k]);let X=Float64Array.from(m);const N=X.length;const c=s.pts.reduce((a,p)=>V.ma(a,p,1/s.pts.length),[0,0,0]);let p=[0,0,0],q=[0,0,0,1],com=[...c],th=0,slack=mx(.008,深(X,w,skip)+.003);const key=[[p,q]];
 const 挪=(v)=>{const Y=Float64Array.from(X);for(let i=0;i<N;i+=4){Y[i]+=v[0];Y[i+1]+=v[1];Y[i+2]+=v[2]}return Y};const 收=(Y,v)=>{X=Y;p=V.a(p,v);com=V.a(com,v)};
 const 转=(Y,ax,a,at)=>{const r=Q.ax(ax,a);for(let i=0;i<N;i+=4){const v=Q.rot(r,[Y[i]-at[0],Y[i+1]-at[1],Y[i+2]-at[2]]);Y[i]=v[0]+at[0];Y[i+1]=v[1]+at[1];Y[i+2]=v[2]+at[2]}return r};
 let 步=0;for(;步<260;步++){if(步%3===2)yield;let ok=false;for(const h of[.5,.16,.05,.015]){if(h>.3&&深(挪([0,-h/2,0]),w,skip,slack)>slack)continue;const Y=挪([0,-h,0]);if(深(Y,w,skip,slack)<=slack){收(Y,[0,-h,0]);ok=true;break}}if(ok){key.push([p,q]);continue}
  // 谁托着它
  const T=[];for(let i=0;i<N;i+=4)if(w.问(X[i],X[i+1]-.05,X[i+2],X[i+3]-.008,skip)>slack)T.push([X[i],X[i+1],X[i+2]]);if(!T.length)break;let a=0,b=0;for(const t of T){a+=t[0]/T.length;b+=t[2]/T.length}const ux=com[0]-a,uz=com[2]-b,L=hy(ux,uz),桌=T.every(t=>t[1]<P.台高(hy(t[0],t[2]))+.35),容=桌?.40:.16;if(L<.02)break;const u=[ux/L,0,uz/L];let far=null,e=-9;for(const t of T){const k=(t[0]-a)*u[0]+(t[2]-b)*u[2];if(k>e){e=k;far=t}}if(L<=e+容||th>(桌?1.55:1.05))break;
  let done=false;for(const g of[.05,.02]){const Y=Float64Array.from(X),r=转(Y,V.x([0,1,0],u),g,far);let up=0,dd=深(Y,w,skip);if(dd>slack){up=mn(.10,dd+.01);for(let i=1;i<N;i+=4)Y[i]+=up;dd=深(Y,w,skip,slack)}if(dd>slack){for(let i=0;i<N;i+=4){Y[i]+=u[0]*.05;Y[i+2]+=u[2]*.05}dd=深(Y,w,skip,slack);if(dd<=slack){X=Y;const mv=[u[0]*.05,up,u[2]*.05];q=Q.n(Q.mul(r,q));const cc=V.a(V.a(Q.rot(r,V.s(com,far)),far),mv);com=cc;p=V.s(cc,c);th+=g;done=true;break}continue}X=Y;q=Q.n(Q.mul(r,q));com=V.a(V.a(Q.rot(r,V.s(com,far)),far),[0,up,0]);p=V.s(com,c);th+=g;done=true;break}
  if(!done)break;key.push([p,q])}
 return{c,key,p,q,步}};
const 挂杆=s=>{const G=P.S.glass,c=s.pts.reduce((m,p)=>V.ma(m,p,1/s.pts.length),[0,0,0]);if(c[1]-P.S.gy>G.y1-.3)return false;const y=c[1]-P.S.gy,外=y<G.y0||hy(c[0],c[2])>G.r(y);if(!外)return false;let lo=9;for(const p of s.pts)lo=mn(lo,p[1]-P.台高(hy(p[0],p[2])));return lo>s.W*.5+.35};
const 挪前=s=>{const E=P.C.eye,n=V.n([E[0],0,E[2]]),need=mx((P.S.glass.g.foot||2.65),P.S.glass.max)+s.W*.5+.35,lo=mn(...s.pts.map(p=>V.d(n,p))),dy=mx(...s.pts.map(p=>p[1]))>P.rimY()?0:0;s.pts=s.pts.map(p=>V.a(V.ma(p,n,need-lo),[0,dy,0]));s._bp=null};
const 用=(s,r)=>{if(!r.步&&r.key.length<2)return;s.pts=s.pts.map(x=>V.a(V.a(Q.rot(r.q,V.s(x,r.c)),r.c),r.p));s.view=V.n(Q.rot(r.q,s.view))};
// 照着落下来的每一步放给人看。形状已经是落好的，画的时候倒着换算回去
const 演=(s,r,end)=>{const K=r.key,n=K.length,T=[0];let v=6,t=0;for(let i=1;i<n;i++){const dy=mx(0,K[i-1][0][1]-K[i][0][1]),ds=V.l(V.s(K[i][0],K[i-1][0])),da=1-Math.abs(K[i][1].reduce((a,x,j)=>a+x*K[i-1][1][j],0));if(dy>.01){v=Math.sqrt(v*v+196*dy);t+=mx(ds,.01)/mn(60,v)}else{v=6;t+=.012+Math.sqrt(da)*.10}T.push(t)}const D=mn(.9,mx(.10,t)),k0=t/D,qi=[-r.q[0],-r.q[1],-r.q[2],r.q[3]],c1=V.a(r.c,r.p),id=s._演=(s._演||0)+1;let i=1;s.dyn=1;
 P.animate(D,k=>{if(s._演!==id)return;const u=k*D*k0;while(i<n-1&&T[i]<u)i++;const a=K[mx(0,i-1)],b=K[mn(n-1,i)],f=n>1?mn(1,mx(0,(u-T[i-1])/mx(1e-5,T[i]-T[i-1]))):1,p=V.mix(a[0],b[0],f),q=Q.mul(Q.slerp(a[1],b[1],f),qi);s.q=q;s.p=V.s(V.a(r.c,p),Q.rot(q,c1));s.f=null;P.mkDirty()},()=>{if(s._演!==id)return;s.p=[0,0,0];s.q=null;s.f=null;P.mkDirty();end&&end()})};
// 画完了、底下的东西挪了：落稳它
P.带落=(s,end,quiet)=>{const w=世(s);let r=落(s,w);用(s,r);if(挂杆(s)){挪前(s);r=落(s,w);用(s,r)}P.dressStroke(s);if(quiet||r.key.length<2){s.p=[0,0,0];s.q=null;P.mkDirty();end&&end()}else 演(s,r,end);return r};
// 已经有一条线（AI 画的、存着的、换了杯子的）：照样子重新找一条不碰的路；挤不下就整条往上抬
P.带归=(s,x)=>P.跑完(P.带归_(s,x));P.带归_=function*(s,x={}){if(!P.带匀(s))return false;const w=x.世||世(s),n=s.view,G=P.S.glass,P0=s.pts,底=P0.map(p=>V.d(n,p)),a=mn(...底),b=mx(...底),横=Math.abs(n[1])<.7;const c0=P0.reduce((m,p)=>V.ma(m,p,1/P0.length),[0,0,0]),口=G.r(G.y1),/* 本来在杯里的：只在杯口这么宽的地方找，别绕到杯子前面去 */里=横&&hy(c0[0],c0[2])<口&&c0[1]>P.S.gy+G.y0;const 界=里?[-口+.2-a,mx(口-.2-b,-口+.5-a)]:横?[-G.max-.3-b,G.max+7-a]:[-3,8];
 for(let k=0;k<44;k++){const up=k*.45,z=路(w,{W:s.W,seed:s.seed0??s.seed,n,lo:界[0],hi:界[1],后:x.后,重:.08,前:()=>里?-(a+b)/2:横?G.max+s.W*.5+.3-(a+b)/2:5});let ok=true,cc=0;for(const p of P0){if(++cc%14===0)yield;if(!z.加([p[0],p[1]+up,p[2]],n)){ok=false;break}}yield;if(!ok&&k===43){ok=z.重走()}if(ok){s.pts=z.线();return true}}return false};
// 哪条碰着了、悬着了
// 算的时候拿一份抄本算，画面上那条先不动；算好了再一下子换上去、照着落下来的样子放
P.带复查_=function*(x={}){let n=0;for(const s of P.S.strokes.slice()){if(s.t!=='ribbon'||s.画着||s.pts.length<3||!P.S.strokes.includes(s))continue;if(!s.直){if(!P.带匀(s))continue;P.dressStroke(s)}const w=世(s),B=P.带球(s),d=深(B,w,-1),lim=x.严?.04:.05;yield;let bad=d>lim;if(!bad){let 托=false;for(let i=0;i<B.length&&!托;i+=4)if(w.问(B[i],B[i+1]-.09,B[i+2],B[i+3])>0)托=true;bad=!托}if(!bad)continue;if(!x.硬&&(s._n||0)>=4)continue;s._n=(s._n||0)+1;n++;
 const a=s.pts,c={...s,pts:s.pts,_bp:null,_bv:null};if(d>lim)yield* P.带归_(c,{世:w});const sh=V.s(c.pts[c.pts.length>>1],a[a.length>>1]);let r=yield* 落_(c,w);if(s.pts!==a&&!x.后)continue;if(V.l(sh)>.02)r.key.unshift([V.m(sh,-1),[0,0,0,1]]);用(c,r);if(挂杆(c)){挪前(c);r=yield* 落_(c,w);用(c,r)}s.pts=c.pts;s.view=c.view;const 换=()=>{P.dressStroke(s);if(x.静||r.key.length<2){s.p=[0,0,0];s.q=null}else 演(s,r,()=>P.复查());P.mkDirty()};if(x.后)x.后.push(换);else 换();yield}return n};
let 忙=0;P.带复查=(x={})=>{if(x.静)return P.跑完(P.带复查_(x));if(!P.S.strokes.some(s=>s.t==='ribbon'))return 0;if(忙){忙=2;return 0}忙=1;const 号=P._载号;(async()=>{do{忙=1;await P.分着(P.带复查_(x),null,()=>P._载号===号)}while(忙===2&&P._载号===号)})().catch(e=>console.error('带子没算完',e.message,e.stack)).finally(()=>{忙=0});return 0};
// —— 手画 ——
P.画带=(s,x,y)=>{const S=P.S,G=S.glass,E=P.C.eye,俯=P.cam&&P.cam.pit!=null?P.cam.pit:P._pit||0,横=俯<.80,n=横?V.n([E[0],0,E[2]]):[0,1,0];s.view=n;s.直=1;s.画着=1;s.pts=[];const h=P.pickAt(x,y,o=>o===s),R0=P.rayAt(x,y);
 const 面上=(x,y,D)=>{const R=P.rayAt(x,y),k=V.d(n,R.d);if(Math.abs(k)<1e-3)return null;return V.ma(R.o,R.d,(D-V.d(n,R.o))/k)};
 let 深处;if(横){深处=h&&h.id<90000?V.d(n,h.p)+.05:.5;const q=面上(x,y,0),yy=q[1]-S.gy;if(yy<G.y1-.1&&hy(q[0],q[2])>(yy>G.y0?G.r(yy)+.7:.15))深处=G.max+s.W*.5+.35}else 深处=h&&h.id<90000?h.p[1]+s.W*.4:P.rimY()+s.W*.4;
 const 外起=横&&深处>G.max,lo=横?-G.max-.3-深处:-6,hi=横?G.max+10-深处:9,w=世(s),W=s.W,rr=mx(.10,W*.34);let z,笔=null,前=null,out=false,停=0,跑前=false;const 原=[];
 const 新=()=>路(w,{W,seed:s.seed,n,lo,hi,偏:(i,a)=>mn(2.4,a*.05),前:()=>横?G.max+W*.5+.35-深处:3});z=新();
 const 向人=p=>{const v=V.s(P.C.eye,p);return V.m(v,1/V.d(n,v))};
 // 从杯里画的，手指稍微出了杯壁一点：贴着壁走，不算出去
 const 收=p=>{if(!横||外起||out)return p;const y=p[1]-S.gy;if(y>=G.y1-.1||y<=G.y0)return p;const u=V.n(V.x([0,1,0],n)),a=V.d(p,u),lim=mx(.15,(G.r(y)*(G.ruf?1-G.ruf*.35*mx(0,(y-G.y0)/(G.y1-G.y0)*2-1):1))-.20-W*.18);if(Math.abs(a)<=lim)return p;if(Math.abs(a)-lim>1.1){out=true;return null}return V.ma(p,u,Math.sign(a)*lim-a)};
 const 放=p=>{const q=收(p);if(!q){z=新();const L=原.slice();for(const o of L){if(!z.加(o,向人(o))&&!z.重走([o,向人(o)])){停=1;return}}return}if(!z.加(q,向人(q))){if(!z.重走([q,向人(q)]))停=1}};
 return{到(x,y){if(停)return false;const q=面上(x,y,深处);if(!q||!isFinite(q[0]))return false;if(!笔){笔=前=q;原.push(q);放(q);return false}const L=V.l(V.s(q,前));if(L<1e-3)return false;const m=mx(1,Math.ceil(L/.05)),n0=z.n;for(let i=1;i<=m&&!停;i++){const t=V.mix(前,q,i/m),v=V.s(t,笔),l=V.l(v);if(l>rr){笔=V.ma(笔,v,(l-rr)/l);const e=原[原.length-1];if(V.l(V.s(笔,e))>=DS){原.push(笔);if(原.length<470)放(笔);else 停=1}}}前=q;if(z.n===n0||z.n<4)return false;s.pts=z.线();return true},
  完(end){s.画着=0;if(z.n<8)return false;s.pts=z.线();跑前=横&&s.pts.some(p=>p[1]<P.rimY()&&V.d(n,p)>G.max);
   // 在杯里画的，可前面让料占满了，只好先画在杯子前面：松手以后拎起来，从杯口上面放进去
   if(横&&!外起&&!out&&跑前){const F=s.pts,p_=z.p,lo0=mn(...p_.map(p=>p[1])),up=mx(P.rimY(),P.hiY?P.S.items.reduce((m,i)=>i.held?m:mx(m,i.p[1]+i.g.r*i.s),0):0)+.6-lo0,A=p_.map(p=>[p[0],p[1]+up,p[2]]),y=路(w,{W,seed:s.seed,n,lo:-3-0,hi:8,重:.08,前:()=>2});let ok=true;for(const p of A)if(!y.加(p,n)){ok=y.重走([p,n]);if(!ok)break}if(ok){const B=y.线();if(B.length===F.length){s.pts=B;P.带匀(s);P.dressStroke(s);const mid=F.map(p=>[p[0],p[1]+up,p[2]]);s.画着=1;s.dyn=1;P.animate(.34,k=>{const a=mn(1,k/.5),b=mx(0,(k-.5)/.5),e=x=>x*x*(3-2*x);s.pts=F.map((p,i)=>k<.5?V.mix(p,mid[i],e(a)):V.mix(mid[i],B[i],e(b)));P.dressStroke(s);P.mkDirty()},()=>{s.pts=B;s.画着=0;P.带落(s,end)});return true}}}
   P.带落(s,end);return true},get 路(){return z},get 态(){return{外起,out,跑前,停,n:z.n}}}};
})();
