// 真玻璃：照杯子内外壁的轮廓，一条条光线进玻璃、出玻璃、在里头反弹。边上的明暗线、杯脚的厚、馅贴满到杯边，都是算出来的，不描线
(()=>{const P=window.P,r=P.r,gl=r.gl,wet=P.wet,{S,M,V,SH}=P;
// 轮廓：从杯底中心出发，绕过脚、杆、外壁、杯口，回到里面的杯底。点多了慢，留弯的地方
const prof=(G,mx)=>{G._pf=G._pf||{};if(G._pf[mx])return G._pf[mx];if(!G.pf)G.mesh();const p=G.pf,n=p.length,nm=p.map((q,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(n-1,i+1)],x=b[1]-a[1],y=-(b[0]-a[0]),l=Math.hypot(x,y)||1;return[x/l,y/l]});nm[0]=[0,-1];nm[n-1]=[0,1];
 const keep=new Set([0,n-1]);let tol=.0035;const rdp=(a,b)=>{if(b-a<2)return;const A=p[a],B=p[b],dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy)||1e-6;let m=0,k=-1;for(let i=a+1;i<b;i++){const t=Math.max(0,Math.min(1,((p[i][0]-A[0])*dx+(p[i][1]-A[1])*dy)/l/l)),q=nm[i][0]*(nm[a][0]*(1-t)+nm[b][0]*t)+nm[i][1]*(nm[a][1]*(1-t)+nm[b][1]*t),d=Math.hypot(p[i][0]-A[0]-dx*t,p[i][1]-A[1]-dy*t)+Math.max(0,1-q)*.16;if(d>m){m=d;k=i}}if(m>tol){keep.add(k);rdp(a,k);rdp(k,b)}};
 for(;;){keep.clear();keep.add(0);keep.add(n-1);keep.add(G.pi);rdp(0,G.pi);rdp(G.pi,n-1);if(keep.size<=mx)break;tol*=1.18}
 const ix=[...keep].sort((a,b)=>a-b),a=new Float32Array(384);ix.forEach((i,k)=>a.set([p[i][0],p[i][1],nm[i][0],nm[i][1]],k*4));const bk=new Float32Array(80);let nb=0;for(let q=0;q<ix.length-1;q+=6){let r0=1e9,r1=0,y0=1e9,y1=-1e9;for(let k=q;k<=Math.min(q+6,ix.length-1);k++){const z=p[ix[k]];r0=Math.min(r0,z[0]);r1=Math.max(r1,z[0]);y0=Math.min(y0,z[1]);y1=Math.max(y1,z[1])}const e=.004;bk.set([Math.max(0,r0-e)**2*(r0>e?1:0),(r1+e)**2,y0-e,y1+e],nb++*4)}return G._pf[mx]={a,n:ix.length,inn:ix.indexOf(G.pi),bk,nb}};
const FS=`#version 300 es
precision highp float;precision highp int;in vec3 vW,vN;in vec4 vA;out vec4 O;
uniform mat4 uVP;uniform vec3 uE0,uX,uZ;uniform vec4 uPf[96];uniform int uPn,uPi,uMx,uBn;uniform vec4 uBk[20];uniform float uGy,uFill,uNt,uAo,uIor,uRuf,uY0;uniform vec2 uYr,uSz;uniform float uDs;uniform sampler2D tS,tP;
const float PI=3.14159265;float wb=1.,gT=0.;
vec3 lin(vec3 c){return pow(max(c,0.),vec3(2.2));}
float bx(float x,float a,float b,float f){return smoothstep(a-f,a+f,x)*(1.-smoothstep(b-f,b+f,x));}
// 摄影棚：0 度在相机背后，±90 在两侧，180 是杯子后面的背景
vec3 env(vec3 d){float cx=dot(d,uX),cz=dot(d,uZ),cy=d.y,az=atan(cx,cz)*57.29578,el=asin(clamp(cy,-1.,1.))*57.29578,aa=abs(az);vec3 c;
 if(uNt>.5){c=vec3(0.);// 暗场：背景全黑，灯都躲在画面外，只有边缘接得到
  c+=vec3(1.,.975,.94)*4.6*bx(az,-80.,-60.,2.2)*bx(el,-16.,52.,5.)*mix(.55,1.,smoothstep(-10.,45.,el));
  c+=vec3(.92,.96,1.)*3.4*bx(az,74.,82.,1.6)*bx(el,-6.,44.,6.);
  c+=vec3(1.,.95,.88)*(2.6*bx(aa,133.,139.,2.6)*bx(el,2.,58.,8.)+3.0*bx(aa,133.,145.,3.)*bx(el,-30.,4.,6.)+.10*bx(aa,118.,150.,9.)*bx(el,-24.,50.,12.)+.85*bx(aa,78.,128.,12.)*bx(el,-78.,-34.,9.))/* 俯着看也要看得见杯身 */;
  c+=vec3(1.,.93,.84)*mix(1.1*smoothstep(56.,66.,el)*bx(cx/max(cy,.05),-.34,-.16,.03),1.25*smoothstep(58.,70.,el),gT);
  c+=vec3(.0075,.0068,.0068)*mix(.75,1.,smoothstep(-60.,30.,el));
 }else{// 亮场：后面一大片白，两边挡黑，边缘就收成一道利落的深线
  float bk=1.-smoothstep(28.,46.,180.-aa+max(0.,abs(el)-22.)*.6);c=vec3(.80,.81,.83);c=mix(c,vec3(.115,.12,.14),bx(aa,96.,146.,8.)*bx(el,-50.,58.,9.));c=mix(c,vec3(.992,.988,.98),bk);
  c+=vec3(1.7)*bx(az,-84.,-56.,2.2)*bx(el,-14.,52.,5.);c+=vec3(1.1)*bx(az,74.,82.,1.6)*bx(el,-6.,44.,6.);c=mix(c,vec3(1.05),smoothstep(60.,76.,el));c=mix(c,vec3(.90,.89,.885),smoothstep(-24.,-44.,el)*.85);
 }return c;}
// 正对着看的那层反光：白天只留几道灯，不蒙一层灰
vec3 envR(vec3 d,float f){vec3 c=env(d);return uNt>.5?c:mix(max(c-.80,0.)*1.5+.10,c,smoothstep(.06,.30,f));}
vec2 pj(vec3 p){vec4 q=uVP*vec4(p.x*wb,p.y+uGy,p.z*wb,1.);return clamp(q.xy/q.w*.5+.5,.001,.999);}
bool hit(vec3 o,vec3 d,out float T,out vec3 N,out int I){float a2=dot(d.xz,d.xz),b2=dot(o.xz,d.xz),c2=dot(o.xz,o.xz);T=1e9;float F=0.;I=-1;const float e0=.0032;float iy=1./(abs(d.y)<1e-5?1e-5:d.y),tm=-b2/max(a2,1e-9);
 for(int b=0;b<uBn;b++){vec4 K=uBk[b];float q0=(K.z-o.y)*iy,q1=(K.w-o.y)*iy,ta=max(min(q0,q1),0.),tb=min(max(q0,q1),min(T,400.));if(ta>tb)continue;float f0=c2+ta*(2.*b2+a2*ta),f1=c2+tb*(2.*b2+a2*tb);if(max(f0,f1)<K.x)continue;float tc=clamp(tm,ta,tb);if(c2+tc*(2.*b2+a2*tc)>K.y)continue;
 for(int i=b*6,e9=min(b*6+6,uPn-1);i<e9;i++){vec4 A=uPf[i],B=uPf[i+1];float dy=B.y-A.y,dr=B.x-A.x;
  if(abs(dy)<.10*abs(dr)){if(abs(d.y)<1e-5)continue;float f=.5,t=0.;for(int k=0;k<3;k++){t=(A.y+dy*f-o.y)/d.y;f=(length(o.xz+d.xz*t)-A.x)/dr;if(k<2)f=clamp(f,-.2,1.2);}if(f>=0.&&f<=1.&&t>e0&&t<T){T=t;F=f;I=i;}}
  else{float k=dr/dy,e=A.x+k*(o.y-A.y),g=k*d.y,qa=a2-g*g,qb=b2-g*e,qc=c2-e*e,D=qb*qb-qa*qc;if(D<0.)continue;D=sqrt(D);if(abs(qa)<1e-7)continue;
   float t=(-qb-D)/qa,u=(-qb+D)/qa;if(t>u){float z=t;t=u;u=z;}float f=(o.y+d.y*t-A.y)/dy;if(t>e0&&f>=0.&&f<=1.&&e+g*t>=0.){if(t<T){T=t;F=f;I=i;}continue;}f=(o.y+d.y*u-A.y)/dy;if(u>e0&&u<T&&f>=0.&&f<=1.&&e+g*u>=0.){T=u;F=f;I=i;}}}}
 if(I<0)return false;vec3 p=o+d*T;vec2 n=mix(uPf[I].zw,uPf[I+1].zw,F);float R=max(length(p.xz),1e-4);N=normalize(vec3(p.x/R*n.x,n.y,p.z/R*n.x));return true;}
float fre(float c,float n1,float n2){float s=n1/n2;s=s*s*(1.-c*c);if(s>=1.)return 1.;float q=sqrt(1.-s),a=(n1*c-n2*q)/(n1*c+n2*q),b=(n1*q-n2*c)/(n1*q+n2*c);return .5*(a*a+b*b);}
vec2 uD0=vec2(0.);float wR0=0.;vec2 rk(vec2 u){return mix(u,uD0,wR0);}// 杯口最上面一点点：折射慢慢收掉，不然里外接不上
vec3 go(vec3 p_i,vec3 v0,vec3 N_i,float io,out float wB,out float cn){vec3 p=p_i;vec3 N=N_i;uD0=pj(p);wR0=smoothstep(uYr.y-1.0,uYr.y-.10,p.y);vec3 o0=p,col=vec3(0.),th=vec3(1.),d;wB=0.;cn=0.;float T;int I;bool in_=true,done=false;const vec3 ab=vec3(.022,.010,.014);
 gT=0.;float F=fre(-dot(N,v0),1.,io);bool eg=-dot(v0,N)<.215;/* 最外面那一线永远是玻璃边，馅的颜色不许铺到外头 */col+=F*envR(reflect(v0,N),F);gT=1.;th*=1.-F;d=refract(v0,N,1./io);int nx=0;
 for(int i=0;i<uMx;i++){vec3 o1=p;if(!hit(p,d,T,N,I)){if(in_){if(d.y<-.02&&p.y<uY0){// 从杯脚底下出去，落到桌面
     float tt=(.02-p.y)/d.y;if(tt>0.)p+=d*tt;vec3 dd=refract(d,vec3(0.,1.,0.),io);if(dot(dd,dd)<.01){d=reflect(d,vec3(0.,1.,0.));col+=th*env(d)*.9;done=true;}else{d=dd;in_=false;}}else{col+=th*env(d);done=true;}}break;}p+=d*T;if(dot(N,d)>0.)N=-N;bool iw=I>=uPi;
  if(in_){th*=exp(-ab*T*.55);
   if(iw&&!eg&&p.y<uFill&&o0.y>uY0-1.6){vec2 u=rk(pj(vec3(p.x*.984,p.y,p.z*.984)));float id=texture(tP,u).w;if(id>999.5||(id>.5&&id<900.)){vec4 s=texture(tS,u);col+=th*lin(s.rgb)*s.a*mix(.10,1.,smoothstep(uY0-.9,uY0+.10,o0.y));wB+=th.g*(1.-s.a);done=true;cn=1.;break;}}
   float c=-dot(N,d),f=fre(c,io,1.);if(f>=.999){d=reflect(d,N);continue;}
   if(nx<2)col+=th*f*envR(reflect(nx==0?v0:d,N),f)*.9;th*=1.-f;d=normalize(refract(d,N,io));in_=false;nx++;
   if(iw&&!eg&&o0.y>uY0-1.6){vec2 u=rk(pj(p+d*.30));float id=texture(tP,u).w;if(id>.5&&id<900.||id>999.5){vec4 s=texture(tS,u);col+=th*lin(s.rgb)*s.a*mix(.10,1.,smoothstep(uY0-.9,uY0+.10,o0.y));wB+=th.g*(1.-s.a);done=true;cn=1.;break;}}
  }else{float f=fre(-dot(N,d),1.,io);col+=th*f*envR(reflect(d,N),f);th*=1.-f;d=refract(d,N,1./io);in_=true;}}
 if(!done&&in_&&uNt>.5){col+=th*(env(d)*.95);done=true;}
 if(!done&&uNt>.5&&d.y<-.25&&o0.y<uY0-1.6){float rr=dot(p.xz,p.xz);col+=th*vec3(1.,.95,.88)*(.012*exp(-rr*.22)+.20*exp(-dot(p.xz-vec2(.20,-.20),p.xz-vec2(.20,-.20))*4.5)+.035*exp(-rr*1.4))*smoothstep(-.25,-.7,d.y);}
 if(!done){float f=dot(d,v0),w=smoothstep(.80,.975,f);if(d.y<0.)w=max(w,smoothstep(.72,.93,f)*smoothstep(0.,-.06,d.y));vec2 u=rk(pj(p+d*7.));if(d.y<0.&&o0.y<uY0-1.6)u=mix(u,pj(o0),smoothstep(.10,.34,-d.y));vec4 s=texture(tS,u);vec3 e=env(d);if(d.y<0.){vec2 u0=pj(o0);vec4 b0=texture(tS,u0);float i0=texture(tP,u0).w;vec3 tb=i0<.5?lin(b0.rgb)*b0.a:(uNt>.5?vec3(0.):vec3(.97,.965,.955));e=mix(e,max(tb,uNt>.5?e*.5:vec3(0.)),smoothstep(mix(.30,.16,step(o0.y,uY0-1.6)),mix(.86,.46,step(o0.y,uY0-1.6)),-d.y));}col+=th*mix(e,lin(s.rgb)*s.a,w);wB+=th.g*w*(1.-s.a);}return col;}
vec3 shell(vec3 p,vec3 v0,vec3 N,out float wB,out float cn){wB=0.;cn=1.;float c=max(-dot(N,v0),.001),F=fre(c,1.,1.515),F2=2.*F/(1.+F);vec3 col=min(F2*env(reflect(v0,N)),vec3(uNt>.5?.50:1.)),th=vec3(1.-F2);vec3 b=uNt>.5?env(refract(v0,N,1./1.515)):vec3(.26,.27,.30);float ed=smoothstep(.52,.03,c);float lip=smoothstep(uYr.y-.075,uYr.y-.015,p.y);vec2 lh=normalize(p.xz+1e-4);float lt=.5+.5*dot(lh,normalize(vec2(-.62,.78)));float LA=uNt>.5?.10+.55*pow(lt,4.)+.22*pow(1.-lt,6.):.30+.35*pow(1.-lt,2.);vec3 LC=uNt>.5?vec3(.92,.90,.87):vec3(.46,.47,.51);
 vec2 u=pj(p+v0*.25);float id=texture(tP,u).w;vec4 s=texture(tS,u);if((id>.5&&id<900.)||id>999.5){col=col*.45+th*mix(lin(s.rgb)*s.a,b,ed*.45);wB+=th.g*(1.-s.a);col=mix(col,LC,lip*LA);return col;}
 float T;vec3 N1;int I;vec3 q=p+v0*.3;if(hit(q,v0,T,N1,I)&&T<20.){q+=v0*T;if(dot(N1,v0)>0.)N1=-N1;vec2 h=normalize(q.xz+1e-4);float a=atan(q.z,q.x),k=pow(smoothstep(mix(uYr.x,uYr.y,.72),uYr.y,q.y),1.5);N1=normalize(N1+vec3(-h.y,0.,h.x)*sin(a*8.)*uRuf*1.6*k*sign(dot(N1.xz,h)+1e-4));float f=fre(max(-dot(N1,v0),.001),1.,1.515);f=2.*f/(1.+f);col+=th*f*env(reflect(v0,N1));th*=1.-f;ed=max(ed,pow(1.-max(-dot(N1,v0),0.),3.)*.6);}
 col+=th*mix(lin(s.rgb)*s.a,b,ed*.8);wB+=th.g*(1.-s.a)*(1.-ed*.8);col=mix(col,LC,lip*LA);wB*=1.-lip*LA;return col;}
void main(){vec3 v=normalize(vW-uE0),o=vW;o.y-=uGy;
 if(uRuf>.001){float a=atan(vW.z,vW.x),k=smoothstep(mix(uYr.x,uYr.y,.72),uYr.y,o.y);wb=1.+uRuf*.5*cos(a*8.)*pow(k,1.5);}
 vec3 d=normalize(vec3(v.x/wb,v.y,v.z/wb));o.xz/=wb;o-=d*1.2;
 float T;vec3 N;int I;if(!hit(o,d,T,N,I))discard;vec3 p=o+d*T;if(uRuf>.001)N=normalize(mix(N,normalize(vN),smoothstep(mix(uYr.x,uYr.y,.70),mix(uYr.x,uYr.y,.80),p.y)));if(dot(N,d)>0.)N=-N;
 float w0,w1,w2,cn,c2;vec3 v0=d;vec3 col=go(p,v0,N,uIor,w0,cn);if(uRuf>.001){float k=smoothstep(mix(uYr.x,uYr.y,.66),mix(uYr.x,uYr.y,.78),p.y);if(k>0.){float q,z;vec3 c=shell(p,v0,N,q,z);col=mix(col,c,k);w0=mix(w0,q,k);cn=1.;}}if(uDs>.5&&cn<.5){float q;col.r=go(p,v0,N,uIor-.014,w1,q).r;col.b=go(p,v0,N,uIor+.016,w2,q).b;}float wB=w0;
 {/* 杯肚接杯脚那一段玻璃厚，最外面一线的光来回折，一格一格地跳，镜头一动就闪：那一线改成平顺的一道边 */float c0=max(-dot(N,v0),0.),hy=p.y,k=smoothstep(.42,.20,c0)*smoothstep(uY0-2.4,uY0-1.4,hy)*smoothstep(uY0+4.6,uY0+2.6,hy);vec2 lh=normalize(p.xz+1e-4);float lt=.5+.5*dot(lh,normalize(vec2(-.62,.78)));vec3 e1=uNt>.5?vec3(.92,.90,.87)*mix(.10,.62,smoothstep(.30,.04,c0))*(.62+.38*lt):mix(vec3(.80,.81,.83),vec3(.40,.41,.45),smoothstep(.34,.04,c0));col=mix(col,e1,k*.94);}
 if(uNt>.5&&uRuf<.001){float lip=smoothstep(uYr.y-.05,uYr.y+.01,o.y+d.y*T);vec2 lh=normalize(p.xz+1e-4);float lt=.5+.5*dot(lh,normalize(vec2(-.62,.78)));col=mix(col,vec3(.92,.90,.87),lip*(.16+.50*pow(lt,3.)+.20*pow(1.-lt,6.)));w0*=1.-lip*.6;wB=w0;}/* 杯口那一圈接得到光，不是一根黑线 */
 float m=max(col.r,max(col.g,col.b));if(m>.82){float k=.82+.18*(1.-exp(-(m-.82)/.35));col=mix(col*k/m,vec3(k),smoothstep(.9,3.,m)*.8);}
 float al=uAo>.5?clamp(1.-wB,.003,1.):1.;if(uAo>.5)col/=al;
 if(uNt>.5&&uAo<.5)col=max(col-vec3(.0045,.0042,.0042),0.)*1.0045;col=pow(clamp(col,0.,1.),vec3(1./2.2));col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/200.;O=vec4(col,al);}`;
let pg=null;
// o：画到哪（带深度）；Z.S：没玻璃的画面
wet.glass=(Z,fb,cam,list,x={})=>{const L=list.filter(q=>q.gls&&!q.g.死);/* 清台、换杯那一下，手里可能还是刚删掉的那只 */if(!L.length)return;if(!pg)pg=r.prog(SH.VS,FS,'glass2');const e=cam.eye,t=cam.tgt||[0,e[1]*.8,0],z=V.n([e[0]-t[0],0,e[2]-t[2]]),X=[z[2],0,-z[0]];
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,Z.w,Z.h);const u=r.use(pg,cam,Z.w,Z.h);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.disable(gl.BLEND);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);
 r.bind(9,Z.S.t);gl.uniform1i(u.tS,9);r.bind(10,Z.n);gl.uniform1i(u.tP,10);gl.uniform3fv(u.uE0,e);gl.uniform3fv(u.uX,X);gl.uniform3fv(u.uZ,z);gl.uniform1f(u.uNt,r.night?1:0);gl.uniform1f(u.uAo,x.alpha?1:0);gl.uniform1i(u.uMx,x.fast?P.uMx||9:9);
 // 停下来的时候红绿蓝分开折，边上有很淡的虹彩
 gl.uniform1f(u.uIor,1.515);gl.uniform1f(u.uDs,x.disp!=null&&!(x.disp&1)?1:0);
 const bs=r.batch(L);let i=0;for(const b of bs){const q=L.find(q=>q.g===b[0]),G=q.gls,f=prof(G,x.fast?P.uPn||76:76);gl.uniform4fv(u['uPf']??u['uPf[0]'],f.a);gl.uniform1i(u.uPn,f.n);gl.uniform1i(u.uPi,f.inn);gl.uniform1i(u.uBn,f.nb);gl.uniform4fv(u.uBk,f.bk);gl.uniform1f(u.uGy,(q.p||[0,0,0])[1]);gl.uniform1f(u.uFill,q.id0==='杯'?-9:(G===S.glass?P.topH()+.25:-9));gl.uniform1f(u.uY0,G.y0+(q.p||[0,0,0])[1]);gl.uniform1f(u.uRuf,G.ruf||0);gl.uniform2f(u.uYr,G.y0,G.y1);r.draw([b],null,u.uBase)}
 gl.disable(gl.CULL_FACE);gl.disable(gl.DEPTH_TEST)};
})();
