(()=>{const P=window.P;
const HEAD=`#version 300 es
precision highp float;precision highp int;precision highp sampler3D;precision highp sampler2DShadow;precision highp sampler2D;precision highp sampler2DArray;
#define NL 16
`;
// 顶点：实例 = 三行矩阵 + 三组参数 + (弯度, 种类, 透明感, 编号)
const VS_IN=`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aA;
layout(location=3)in vec4 m0;layout(location=4)in vec4 m1;layout(location=5)in vec4 m2;layout(location=6)in vec4 i0;layout(location=7)in vec4 i1;layout(location=8)in vec4 i2;layout(location=9)in vec4 i3;
void inst(out vec3 wp,out vec3 lp,out vec3 ln){lp=aP;ln=aN;vec3 p=aP,n=aN;
 if(i3.x!=0.){float k=i3.x,a=p.x*k;float s=sin(a),c=cos(a),r=1./k+p.z;p=vec3(s*r,p.y,c*r-1./k);n=vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z);}
 wp=vec3(dot(m0,vec4(p,1.)),dot(m1,vec4(p,1.)),dot(m2,vec4(p,1.)));ln=n;}
`;
const VS=HEAD+VS_IN+`uniform mat4 uVP;uniform int uBase;invariant gl_Position;out vec3 vW,vL,vN;out vec4 vA;flat out int vI;
void main(){vec3 lp,ln;inst(vW,lp,ln);vL=lp;vN=ln;vA=aA;vI=uBase+gl_InstanceID;gl_Position=uVP*vec4(vW,1.);}`;
const VSD=HEAD+VS_IN+`uniform mat4 uVP;uniform vec4 uCell;void main(){vec3 w,l,n;inst(w,l,n);vec4 p=uVP*vec4(w,1.);p.xy=p.xy*uCell.x+uCell.yz;gl_Position=p;}`;
const FSD=HEAD+`void main(){}`;
const VSP=HEAD+VS_IN+`uniform mat4 uVP;out vec3 vW,vN;flat out float vid;void main(){vec3 l,n;inst(vW,l,n);vN=vec3(dot(m0.xyz,n),dot(m1.xyz,n),dot(m2.xyz,n));vid=i3.w;gl_Position=uVP*vec4(vW,1.);}`;
const FSP=HEAD+`in vec3 vW,vN;flat in float vid;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=n;o0=vec4(vW,vid);o1=vec4(n,1.);}`;
// 光、环境、噪声：公用
const LIB=`uniform mat4 uLV[NL];uniform vec4 uLD[NL];uniform vec3 uLC[NL];uniform sampler2D tSh;uniform sampler2DShadow tShC;uniform sampler3D tN,tC;uniform sampler2D tDust;
uniform vec3 uEye;uniform float uJ,uNight,uTime;uniform vec3 uSky,uHor,uGnd,uWinC,uStripC,uTopC,uBounce,uFog;uniform vec2 uRes,uRot;uniform int uNL;
vec3 rotY(vec3 d){return vec3(uRot.x*d.x-uRot.y*d.z,d.y,uRot.y*d.x+uRot.x*d.z);}
const float PI=3.14159265;
float sat(float x){return clamp(x,0.,1.);}
vec4 nz(vec3 p){vec4 t=texture(tN,p*.125);return vec4(t.x*2.-1.,(t.yzw*2.-1.)*4.);}
vec4 ce(vec3 p){return texture(tC,p*.125);}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float boxl(vec3 d,vec3 n,vec3 u,vec3 v,float hw,float hh,float b){float t=dot(d,n);if(t<=.02)return 0.;vec2 q=abs(vec2(dot(d,u),dot(d,v))/t)-vec2(hw,hh);return smoothstep(b,-b,q.x)*smoothstep(b,-b,q.y)*smoothstep(.02,.2,t);}
// 环境：真拍的全景，五级粗糙度拼在一张图里
uniform sampler2D tEnv;uniform vec3 uLow;uniform float uSpot;
vec3 dc(vec3 v_i){vec3 v=v_i;v=min(pow(v,vec3(2.2)),vec3(.9965));return v/(1.-v);}
vec3 eL(vec2 uv,int l){vec4 b=l==0?vec4(0.,0.,1024.,512.):l==1?vec4(0.,512.,512.,256.):l==2?vec4(512.,512.,256.,128.):l==3?vec4(512.,640.,128.,64.):vec4(512.,704.,64.,32.);vec2 p=clamp(uv*b.zw,vec2(.5),b.zw-.5)+b.xy;return dc(textureLod(tEnv,p/vec2(1024.,768.),0.).rgb);}
vec3 envL(vec3 d_i,float r){vec3 d=d_i;d=rotY(d);vec2 uv=vec2(fract(atan(d.x,d.z)/6.2831853),acos(clamp(d.y,-1.,1.))/PI);float x=r<.22?r/.22:r<.42?1.+(r-.22)/.2:r<.66?2.+(r-.42)/.24:3.+min((r-.66)/.29,.999);int a=int(x);return mix(eL(uv,a),eL(uv,min(a+1,4)),fract(x));}
vec3 envKey(vec3 d,float r){return vec3(0.);}vec3 envRest(vec3 d,float r){return envL(d,r);}
struct Li{vec3 E;float key;float sky;float top;};
float SO=0.;Li light(vec3 wp,vec3 N,float s,vec3 rad){Li o;o.E=vec3(0);float kv=0.,kw=0.,sv=0.,sw=0.;float j=ign(gl_FragCoord.xy+uJ*5.588)*6.2832;o.top=1.;
 for(int i=0;i<uNL;i++){bool key=uLD[i].w>50.;vec3 L=uLD[i].xyz;float ndl=dot(N,L);vec3 q=(uLV[i]*vec4(wp+N*(.035+SO*sqrt(max(0.,1.-ndl*ndl))),1.)).xyz*.5+.5;/* 光斜着擦过去的面，多让开一点，不然自己的影子印在自己身上 */vec2 cell=vec2(float(i&3),float(i>>2));float a=j+float(i)*2.4;vec2 of=vec2(cos(a),sin(a))*(uNL<9?.0085:.0032);
  vec2 uv=(cell+clamp(q.xy+of,.004,.996))*.25;float vis=texture(tShC,vec3(uv,q.z-.0011));if(uNL<9){vec2 op=vec2(-of.y,of.x);vis+=texture(tShC,vec3((cell+clamp(q.xy-of,.004,.996))*.25,q.z-.0011));if(key)vis+=texture(tShC,vec3((cell+clamp(q.xy+op*.55,.004,.996))*.25,q.z-.0011))+texture(tShC,vec3((cell+clamp(q.xy-op*.55,.004,.996))*.25,q.z-.0011));vis*=key?.25:.5;}vec3 f=vec3(max(ndl,0.)*vis);
  if(s>0.){float d=texture(tSh,uv).r,th=max(0.,(q.z-d)*46.-.03);vec3 T=exp(-th/rad);f=mix(f,T*mix(.16,.92,sat(ndl*.62+.38)),s);}
  o.E+=uLC[i]*f;float w=max(ndl,0.);float lw=dot(uLC[i],vec3(.33));if(key){kv+=vis*lw*(w+.12);kw+=lw*(w+.12);}sv+=vis*(w+.12);sw+=w+.12;}
 o.key=(kv+sv)/max(kw+sw,.001);o.sky=mix(sv/max(sw,.001),o.key,.35);return o;}
vec3 fr(vec3 f0,float c,float r){return f0+(max(vec3(1.-r),f0)-f0)*pow(1.-c,5.);}
`;
const FS=HEAD+LIB+`in vec3 vW,vL,vN;in vec4 vA;flat in int vI;uniform sampler2D tI;vec4 vi0,vi1,vi2,vi3;vec3 R0,R1,R2;void inst(){ivec2 b=ivec2((vI&63)*7,vI>>6);vec3 a=texelFetch(tI,b,0).xyz,c=texelFetch(tI,b+ivec2(1,0),0).xyz,d=texelFetch(tI,b+ivec2(2,0),0).xyz;R0=cross(c,d);R1=cross(d,a);R2=cross(a,c);vi0=texelFetch(tI,b+ivec2(3,0),0);vi1=texelFetch(tI,b+ivec2(4,0),0);vi2=texelFetch(tI,b+ivec2(5,0),0);vi3=texelFetch(tI,b+ivec2(6,0),0);}out vec4 O;uniform sampler2D tCard,tRefl;uniform float uReflOn,uAl,uPap,uCat;uniform int uDbg;uniform float uMat;uniform vec2 uCardR;
uniform highp sampler2DArray tSc,tSn;uniform sampler2D tTb,tTr,tFar;uniform float uFarOn;

#define NTX 1.
#define FRN 0.
float jc=0.;float jf=0.;float jh=0.;
struct S{vec3 c;vec3 n;float r;vec3 f0;float s;vec3 rad;float coat;float cr;float ao;float metal;};
vec3 bump(vec3 n,vec3 g,float a){return normalize(n-a*(g-n*dot(g,n)));}
vec3 hb(vec3 n,float h,float a){vec3 dx=dFdx(vW),dy=dFdy(vW),r1=cross(dy,n),r2=cross(n,dx);float d=dot(dx,r1);if(abs(d)<1e-12)return n;vec3 g=(dFdx(h)*r1+dFdy(h)*r2)/d;float l=length(g);g*=min(1.,1.6/max(l*a,1e-4));return normalize(n-a*g);}
// 酥粒顶面的高低：一粒一粒，高的亮、缝里暗
float grn(vec2 p_i,float sd,out float id){vec2 p=p_i;p*=1.95;vec4 w=nz(vec3(p*1.9,sd));vec2 q=p+w.yz*.035;vec4 a=ce(vec3(q.x*2.7,sd,q.y*2.7)),b=ce(vec3(q.x*5.9+3.,sd+1.,q.y*5.9));id=a.z;/* 挤在一起的碎粒，粒和粒之间是暗缝 */float g=smoothstep(.0,.20,a.y)*(.42+.58*a.z),f=smoothstep(.0,.22,b.y)*(.4+.6*b.z);return clamp(g*.70+f*.34+w.x*.05,0.,1.);}
// 一层碎粒的顶面，立体的：从 o 沿 d 往下走，撞到哪一粒。o.y 是离底面多高。返回 [明暗, 哪一粒, 走了多远]
vec3 crb(vec3 o,vec3 d,float sd,float H){const float K=3.3;float T=o.y/max(-d.y,.03),st=min(T,6.)/18.,jt=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+FRN*.6180340),t=st*jt;vec4 c=vec4(0.);vec3 q=vec3(0.);bool h=false;for(int i=0;i<18;i++){vec3 p=o+d*t;if(p.y<=0.)break;q=p*K+sd;vec4 wn=nz(p*3.1+sd);q+=wn.yzw*.085;c=ce(q);float th=.47-.10*p.y/H+wn.x*.09;if(c.x<th&&c.z>p.y/H*.92-.12){h=true;break;}t+=st;}
 if(!h){vec3 p=o+d*T;c=ce(vec3(p.x,0.,p.z)*K+sd);return vec3(.34+.22*c.z,c.z,T);}
 float e=.07;vec3 g=vec3(ce(q+vec3(e,0.,0.)).x,ce(q+vec3(0.,e,0.)).x,ce(q+vec3(0.,0.,e)).x)-c.x;g=normalize(g+vec3(0.,1e-4,0.));{vec4 n1=nz(q*1.7),n2=nz(q*4.);g=normalize(g+n1.yzw*.20+n2.yzw*.09);}float up=clamp((o.y+d.y*t)/H,0.,1.);return vec3((.40+.72*max(dot(g,normalize(vec3(-.42,.74,.52))),0.)+.10*g.y)*(.70+.34*up),c.z,t);}
// 一层随便撒的杏仁片：[盖住没有, 厚, 离边多远, 编号]
vec4 alm(vec2 p,float sd,float dens){vec2 ip=floor(p);vec4 o=vec4(0.);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c=ip+vec2(i,j);vec3 h=fract(sin(vec3(dot(c,vec2(127.1,311.7)),dot(c,vec2(269.5,183.3)),dot(c,vec2(419.2,371.9)))+sd*vec3(3.,5.,7.))*43758.5453);if(h.z>dens)continue;vec2 d=p-c-.5-(h.xy-.5)*.55;float a=h.z*47.;d=mat2(cos(a),-sin(a),sin(a),cos(a))*d;float w=.29+.06*h.x;d.y/=.50+.08*h.y;d.x/=w*(1.-.45*max(0.,d.y)*max(0.,d.y));float r=length(d),m=smoothstep(1.02,.94,r);if(m>0.&&h.x+.01>o.w){o=vec4(max(o.x,m),(.6+.4*h.x)*sqrt(max(0.,1.-r*r*.8)),1.-r,h.x+.01);}}return o;}
vec3 g2(vec3 p,float f){return nz(p*f).yzw*f;}
void berry(inout S s,vec3 p,vec4 A,vec3 c1,float slab){float H=3.5,t=sat(.5-p.y/H),a=atan(p.z,p.x)/6.2831853+.5;
 float rows=11.,rv=pow(t,.86)*rows,row=floor(rv),tr=pow((row+.5)/rows,1./.86);float Rr=(1.02-.42*pow(tr,1.5))*sqrt(max(0.,1.-pow(abs(1.-2.*tr),2.3)))*1.36;float n=max(3.,floor(Rr*13.));
 float jt=fract(sin(row*7.13+floor(a*n+mod(row,2.)*.5)*3.7+vi1.w)*917.3)-.5;float cu=a*n+mod(row,2.)*.5,cx,cy=(fract(rv)-.5+jt*.22)*H/rows;cx=(fract(cu)-.5+jt*.16)*6.2832*Rr/n;if(slab>.5)cx=p.z*1.0+(fract(row*.618)-.5)*.12;
 vec3 tu=normalize(vec3(-p.z,0.,p.x)+vec3(1e-4));if(slab>.5)tu=vec3(0,0,1);vec3 tv=cross(tu,s.n);if(tv.y>0.)tv=-tv;
 float d=length(vec2(cx,cy*.82));vec2 q=vec2(cx,cy);float pit=exp(-d*d/.016);float ok=smoothstep(.03,.1,t)*smoothstep(.985,.95,t);pit*=ok;
 float seed=smoothstep(1.,.72,length(vec2(cx/.042,(cy+.01)/.072)))*ok;
 s.n=normalize(s.n+(tu*q.x+tv*q.y)*(-2.3*pit)*(1.-seed)+(tu*q.x/.05+tv*q.y/.09)*.75*seed);
 vec4 k=nz(p*1.1+7.),k2=nz(p*5.);vec3 deep=c1*vec3(.80,.55,.55),hi=mix(c1,vec3(.95,.34,.16),.35);s.c=mix(deep,hi,sat(.5+k.x*.9));s.c=mix(s.c,vec3(.95,.62,.42),smoothstep(.17,.0,t+k.x*.04)*.8);s.c*=1.-pit*.28;
 s.n=bump(s.n,k2.yzw*5.,.004);vec3 sc=mix(vec3(.78,.50,.14),vec3(.56,.32,.08),fract(row*.37+floor(cu)*.61));s.c=mix(s.c,sc,seed);s.r=mix(.27,.42,seed);s.s=.42*(1.-seed*.6);s.rad=vec3(.62,.12,.08);s.coat=.75;s.cr=.12;s.ao=1.-pit*.3;}
void berryCut(inout S s,vec3 p,vec4 A,vec3 c1,float sd){float u=A.y,th=A.z*6.2831853;vec3 cs=vec3(cos(th),sin(th),0.);vec4 k=nz(p*.7+sd),k2=nz(p*2.3+sd*3.);vec4 st=nz(vec3(cs.xy*7.,u*1.1+sd)),st2=nz(vec3(cs.xy*17.,u*1.7+sd)),st3=nz(vec3(cs.xy*41.,u*2.2+sd));
 float e=u+k.x*.16+k2.x*.05;float pw=smoothstep(.45,.75,c1.g+c1.b*.5),dkr=smoothstep(.55,.32,c1.r);vec3 core=mix(mix(vec3(.84,.38,.24),vec3(.78,.24,.17),dkr),vec3(.97,.88,.80),pw),flesh=mix(mix(vec3(.80,.115,.060),vec3(.52,.030,.026),dkr),vec3(.93,.62,.53),pw),rim=mix(mix(vec3(.64,.018,.016),vec3(.32,.006,.010),dkr),vec3(.86,.33,.27),pw);s.c=mix(core,flesh,smoothstep(.06,.52,length(vec2(p.x*1.55,(p.y+.08)*.80))/1.15+k.x*.12));s.c=mix(s.c,rim,smoothstep(.70,.985,e+st2.x*.06));
 s.c*=1.+.16*nz(p*3.1+sd).x+.10*nz(p*11.+sd).x;s.c=mix(s.c,vec3(.93,.52,.40),smoothstep(.22,.62,nz(p*4.3+sd*2.).x)*smoothstep(.85,.35,u)*.34);float ray=smoothstep(.16,.50,st2.x*.55+st3.x*.75+nz(p*5.+sd).x*.35)*smoothstep(.30,.52,u)*smoothstep(.95,.74,u);s.c=mix(s.c,vec3(.90,.47,.34),ray*.30);s.c*=1.+.10*k2.x+.06*nz(p*7.).x;float dk=smoothstep(.15,.6,-st2.x*.7-st3.x*.5)*smoothstep(.3,.6,u);s.c*=1.-dk*.20;
 float ring=exp(-pow((u-.36-k.x*.13)/.06,2.));s.c=mix(s.c,vec3(.80,.21,.12),ring*.42*sat(.5+st.x*1.4));float hol=smoothstep(.34,.03,length(vec2(p.x*1.25+k.x*.35,p.y*.50-.06))+k2.x*.07);s.c=mix(s.c,vec3(.93,.66,.52),hol*.50);s.c=mix(s.c,vec3(.62,.17,.10),hol*smoothstep(.1,.45,k2.x)*.5);
 s.n=bump(s.n,st2.yzw*2.5+nz(p*6.).yzw*4.,.007);s.r=.22+.12*sat(st2.x+.3);s.coat=1.;s.cr=.07;s.s=.55;s.rad=mix(vec3(.75,.26,.16),vec3(.5,.09,.05),smoothstep(.4,.95,u));}
void main(){inst();S s;vec3 p=vL;vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;s.n=n;s.c=vi0.rgb;s.r=vi2.x;s.s=vi2.y;s.f0=vec3(.04);s.rad=vec3(.5);s.coat=0.;s.cr=.1;s.ao=1.;s.metal=0.;
 vec3 c1=vi0.rgb,c2=vi1.rgb;float seed=vi1.w,ex=vi2.w;int K=int(vi3.y+.5),pt=int(vA.x+.5);vec3 ps=p+seed*vec3(3.1,1.7,5.3);
 if(pt==2)K=15;
 if(K==0){// 巧克力
  vec4 a=nz(ps*1.4),b=nz(ps*9.);s.n=bump(n,a.yzw*1.4,.012);s.n=bump(s.n,b.yzw*9.,.0009);s.c=c1*(1.+a.x*.05);s.r=.30+a.x*.05;s.s=vi2.y;s.rad=max(c1,vec3(.05))*.22;s.coat=.35;s.cr=.22;
  if(pt==9){vec2 uv=vec2(p.x/5.8+.5,p.y/1.96+.5);float g=texture(tCard,vec2(uv.x,uv.y*.25)).a*step(.5,ex)*step(0.,n.z);s.c=mix(s.c,vec3(.95,.68,.28),g);s.metal=g;s.r=mix(s.r,.28,g);s.f0=mix(s.f0,vec3(.95,.68,.30),g);}
  if(ex>1.5){// 片上撒一点冻干莓果碎，偏在一头
   {vec4 bw=nz(vec3(p.xy*.30,seed));s.n=normalize(s.n+vec3(p.x*.13+bw.y*.16,p.y*.05+bw.z*.16,0.)*step(.5,abs(n.z)));s.r=.17;s.coat=.95;s.cr=.10;/* 光面上一道宽宽的亮、背光那头沉下去：薄片微弯，才看得出是一片巧克力 */vec3 Vs=normalize(uEye-vW),Rs=reflect(-Vs,s.n),k1=normalize(vec3(Vs.x-Vs.z*.75,.62,Vs.z+Vs.x*.75));float sh=smoothstep(.30,.98,dot(Rs,k1)),dn=smoothstep(.35,-.55,dot(Rs,k1)),fl=step(.5,abs(n.z));s.c=mix(s.c,min(s.c*1.12+vec3(.13,.125,.12)*(.35+dot(s.c,vec3(.33))),vec3(1.)),sh*.85*fl);s.c*=1.-.34*dn*fl;s.c*=1.+.08*bw.x;{vec4 m0=nz(vec3(p.xy*.55+bw.yz*.5,seed+2.)),m1=nz(vec3(p.xy*1.5+m0.yz*.9,seed+4.));float mv=smoothstep(.10,.0,abs(m1.x+m0.x*.6-.05))*.05+smoothstep(.05,.75,m0.x+m1.x*.3)*.42;s.c=mix(s.c,mix(s.c,vec3(.94,.90,.80),.62),mv*fl*step(.18,dot(c1,vec3(.333))));s.c=mix(s.c,s.c*s.c*1.25,mv*.35*fl*step(dot(c1,vec3(.333)),.18));}s.c=mix(s.c,s.c*1.10+.02,(1.-fl)*.8);}vec4 e=ce(vec3(p.xy*2.3,4.)+seed),e2=ce(vec3(p.xy*5.2,2.)+seed);float de=smoothstep(-2.2,2.6,p.y+a.x*1.6);float m=smoothstep(.23,.17,e.x+b.x*.05)*step(1.-.60*de,e.z),m2=smoothstep(.21,.14,e2.x+b.x*.03)*step(1.-.62*de,e2.z),k=max(m,m2)*step(0.,n.z);vec3 rb=mix(vec3(.42,.012,.035),vec3(.80,.20,.22),e2.z);if(c1.r>.4&&c1.g<.12)rb=vec3(.95,.72,.70);s.c=mix(s.c,rb*(.85+.3*b.x),k);s.n=hb(s.n,k*.5+a.x*.12*(1.-k),.05);s.coat*=1.-k;}
 }else if(K==1){if(pt==3)berryCut(s,p,vA,c1,seed);else berry(s,p,vA,c1,ex);
 }else if(K==2){// 树莓、黑莓
  float id=vA.y;if(pt==4){s.c=c1*.25;s.r=.6;}else{vec4 a=nz(ps*2.);s.c=mix(c1,c2,sat(.45+a.x*.7+(id-.5)*.5));s.r=.24;s.s=.62;s.rad=c1*vec3(.5,.35,.35)+.02;s.coat=ex;s.cr=.13;vec4 b=nz(ps*11.);s.n=bump(n,b.yzw*11.,.0022);s.c=mix(s.c,s.c+vec3(.10,.07,.07),pow(1.-sat(dot(n,normalize(p+vec3(0,.2,0)))),2.)*.5);}
 }else if(K==3){// 樱桃这类光皮
  if(pt==3){float u=vA.y;vec4 st=nz(vec3(cos(vA.z*6.283)*10.,sin(vA.z*6.283)*10.,u*2.));if(vA.w>.5){s.c=c1*.35+vec3(.03,0,0);s.r=.35;}else{s.c=mix(c2,c1,smoothstep(.55,1.,u+st.x*.10));s.c*=1.+st.x*.28;s.r=.2;}s.coat=.9;s.cr=.1;s.s=.5;s.rad=vec3(.5,.07,.06);s.n=bump(n,st.yzw*2.,.012);}
  else{vec4 a=nz(ps*.9);s.c=mix(c1,c2,sat(.35+a.x*.9));vec4 b=nz(ps*7.);s.c+=vec3(.05,.03,.015)*smoothstep(.45,.6,b.x);s.r=.18;s.s=.35;s.rad=c1*.5+.02;s.coat=1.;s.cr=.05;}
  if(pt==5){s.c=vec3(.08,.05,.03);s.r=.7;s.coat=0.;}
 }else if(K==4){// 葡萄
  vec4 a=nz(ps*1.);s.rad=vec3(1.5,1.6,.75)*(c1+.25);if(pt==3){float u=vA.y,th=vA.z*6.283;vec4 st=nz(vec3(cos(th)*5.,sin(th)*5.,u*2.));s.c=mix(mix(c1,vec3(.90,.92,.72),.45),mix(c1,vec3(.80,.86,.5),.18),smoothstep(.1,.85,u+a.x*.1));s.c=mix(s.c,s.c*1.12+.04,smoothstep(.15,.55,st.x)*smoothstep(.2,.4,u)*smoothstep(.95,.7,u)*.6);float sl=smoothstep(.13,.03,abs(p.x+st.x*.05))*smoothstep(.62,.35,abs(p.y));s.c=mix(s.c,vec3(.95,.95,.84),sl*.55);s.c=mix(s.c,c1*.72,smoothstep(.95,.985,u));s.s=.85;s.r=.15;s.coat=1.;s.cr=.07;s.n=bump(n,st.yzw,.03);}
  else{float th=atan(p.z,p.x),yy=p.y/1.36;vec4 v1=nz(vec3(cos(th)*5.,sin(th)*5.,p.y*.55+seed*3.)),v2=nz(vec3(cos(th)*11.,sin(th)*11.,p.y*1.3+seed*5.)),b=nz(ps*3.1),d=nz(ps*9.);s.r=.16;s.coat=1.;s.cr=.05;s.s=.85;
   if(ex<-.5){// 醋栗：皮薄得像灯笼，几道经线，里面的籽影
    s.c=c1*(1.+a.x*.10);float ln=smoothstep(.055,.0,abs(v1.x))*.55+smoothstep(.05,.0,abs(v2.x))*.25;s.c=mix(s.c,c2,ln*.55);vec4 sdv=ce(vec3(p.x*2.2,p.y*1.8,p.z*2.2)+seed);s.c*=1.-.45*smoothstep(.34,.12,sdv.x)*step(.35,sdv.z);}
   else{s.c=mix(c1,c2,smoothstep(-.7,.9,a.x*.55+yy*.45));float ln=smoothstep(.05,.0,abs(v1.x))*.6+smoothstep(.05,.0,abs(v2.x))*.35;s.c=mix(s.c,mix(c2,vec3(.92,.95,.72),.35),ln*.16*(1.-ex));
    s.c*=1.-.20*smoothstep(.62,.68,d.x)*step(ex,.3);// 细斑
    vec4 bg=nz(ps*vec3(.62,.45,.62)+3.);float bl=ex*(.50+.50*smoothstep(-.45,.55,bg.x+b.x*.18))*(.90+.10*d.x)*smoothstep(-1.05,.2,yy);s.c=mix(s.c,mix(vec3(.30,.33,.47),c2,.45),bl*.40);s.r+=bl*.35;s.coat=1.-bl*.55;
    float cap=smoothstep(.985,.999,yy);s.c=mix(s.c,vec3(.36,.27,.10),smoothstep(.955,.975,yy)*.5);s.c=mix(s.c,vec3(.10,.06,.03),cap);}
   if(pt==5){s.c=ex<-.5&&c1.g>.25?vec3(.30,.19,.09):vec3(.09,.05,.03);s.s=0.;s.coat=0.;s.r=.7;}}
 }else if(K==5){// 猕猴桃
  if(pt==3){float u=vA.y,th=vA.z*6.283;vec4 st=nz(vec3(cos(th)*7.,sin(th)*7.,u*1.));vec4 st2=nz(vec3(cos(th)*18.,sin(th)*18.,u*2.));vec3 g=mix(c1*1.0,c1*.62,smoothstep(.25,.62,u));s.c=mix(g,c1*1.18,smoothstep(.62,.9,u));s.c=mix(s.c,s.c*1.5+.03,smoothstep(.05,.5,st.x+st2.x*.4)*smoothstep(.2,.35,u)*smoothstep(1.,.7,u)*.55);
   s.c=mix(s.c,vec3(.90,.92,.70),smoothstep(.27,.19,u+st.x*.03));float n2=19.;float a=vA.z*n2;float best=0.;for(int k=0;k<3;k++){float o=float(k),aa=a+o*.33;float i=floor(aa),h=fract(sin(i*12.9+o*78.2)*4375.5);float du=u-(.36+o*.085+h*.05),dv=(fract(aa)-.5)*6.283/n2*u;best=max(best,smoothstep(1.,.7,length(vec2(du/.040,dv/.022))));}
   s.c=mix(s.c,vec3(.015,.012,.01),best);s.r=mix(.18,.25,best);s.coat=1.;s.cr=.07;s.s=.75*(1.-best);s.rad=vec3(.45,.75,.14);s.n=bump(n,st2.yzw*2.,.014);}else{s.c=c1*.8;s.r=.3;s.s=.6;s.rad=vec3(.4,.6,.12);s.coat=.7;s.cr=.12;}
 }else if(K==6){// 橘瓣：一粒粒汁胞从里往外排，隔着一层薄膜
  vec2 q=p.xy-vec2(0.,-.94);float ra=length(q),an=atan(q.x,q.y);vec4 w=nz(p*1.3+seed);vec3 cp=vec3(an*8.2+w.y*.25,ra*1.05+w.z*.30,p.z*4.2+w.w*.25);vec4 c=ce(cp+seed),a=nz(ps*1.2);float e=smoothstep(.0,.13,c.y);
  s.c=mix(c1,c2,sat(.35+a.x*.7+(c.z-.5)*.45));s.c=mix(mix(c1,c2,.75),s.c,mix(1.,e,.42));{float pi0=smoothstep(1.06,.88,ra),po=smoothstep(1.98,2.2,ra);s.c=mix(s.c,vec3(.97,.86,.74),pi0*.45+po*.10);}s.c*=.80+.34*c.z;float mem=smoothstep(.35,.95,abs(p.z)/.62)*.0+smoothstep(.55,-.2,vA.w)*.10;s.c=mix(s.c,mix(c2,vec3(1.,.96,.86),.6),mem*(.6+.4*w.x));
  s.n=hb(n,e*.30+sqrt(max(0.,c.y))*.75,.085);s.r=.12;s.coat=1.;s.cr=.06;s.s=.9;s.rad=c1*vec3(1.1,.9,.6)+.05;
 }else if(K==7||K==21){// 果肉块；无花果
  if(K==21&&pt==3){float R=abs(vA.y),t=vA.z;vec4 a=nz(vec3(vA.y*3.,t*7.,seed)),c=ce(vec3(vA.y*6.,t*13.,seed+.3)),e=nz(vec3(vA.y*9.,t*20.,seed));float ed=min((1.-R)*1.15,min(t*1.5,(1.-t)*2.2))+a.x*.035;
   vec3 meat=mix(vec3(.62,.10,.09),vec3(.80,.30,.20),sat(.5+e.x));meat=mix(meat,vec3(.90,.62,.36),smoothstep(.20,.10,c.x)*step(.35,c.z));meat=mix(meat,vec3(.86,.55,.42),smoothstep(.40,.16,R)*.5);s.c=mix(vec3(.93,.84,.66),meat,smoothstep(.15,.27,ed));s.c=mix(c2,s.c,smoothstep(.0,.035,ed));s.n=bump(n,e.yzw*4.,.03*smoothstep(.15,.3,ed));s.r=.26;s.coat=.8;s.s=.5;s.rad=vec3(.6,.18,.12);}
  else if(pt==6){vec4 a=nz(ps*.8);vec4 b=nz(ps*6.);s.c=mix(c2,vi1.rgb*vec3(1.1,1.25,1.1),sat(a.x*.8+.3));s.c+=.05*smoothstep(.3,.5,b.x);s.r=.3;s.s=.35;s.rad=c2*.4+.05;s.coat=.4;}
  else{int kd=int(ex+.5);vec4 a=nz(vec3(ps.x*.9,ps.y*3.1,ps.z*3.1)),b=nz(vec3(ps.x*2.6,ps.y*8.,ps.z*8.)),d=nz(ps*1.1),f=nz(ps*17.);s.r=.18;s.coat=.95;s.cr=.10;s.s=.8;s.rad=c1*vec3(1.1,.95,.8)+.1;s.c=c1;
   if(kd==1||kd==6){// 芒果、木瓜：顺着一个方向的细丝
    vec4 fb=nz(vec3(ps.x*1.5,ps.y*15.,ps.z*15.));s.c=mix(c1*vec3(.97,.88,.74),c2,smoothstep(-.8,.9,d.x*.8+a.x*.25));s.c*=1.-.05*smoothstep(.05,.4,-b.x)+.05*fb.x;s.c=mix(s.c,c2*1.05,smoothstep(.07,.0,abs(fb.x))*.12);s.n=hb(n,a.x*.55+b.x*.20+fb.x*.10,.040);}
   else if(kd==2){// 白桃：靠核那头一抹红
    float r=smoothstep(.15,.75,p.y*.8+.12+d.x*.55+b.x*.12);s.c=mix(c1,c2,smoothstep(-.3,.6,a.x)*.30);s.c=mix(s.c,vec3(.74,.13,.15),r*(.62+.30*smoothstep(-.3,.4,b.x)));s.n=hb(n,a.x*.7+b.x*.2+f.x*.05,.036);}
   else if(kd==3){// 蜜瓜：一头青一头黄
    s.c=mix(c1*vec3(.86,.96,.78),c2,smoothstep(-.8,.8,p.y+d.x*.8));s.c*=1.+.05*a.x-.035*smoothstep(.1,.5,-b.x)+.04*f.x;s.n=hb(n,a.x*.6+b.x*.25+f.x*.06,.038);}
   else if(kd==4){// 西瓜：起沙，几颗黑籽
    vec4 g=ce(ps*2.7+nz(ps*1.7).yzw*.10),sg=nz(ps*vec3(5.,8.,5.)),s2=nz(ps*13.);s.c=mix(c1*vec3(.90,.60,.58),c2,smoothstep(-.7,.7,d.x+a.x*.35)*.85);s.c=mix(s.c,vec3(.97,.52,.42),smoothstep(.12,.0,g.y)*.20+smoothstep(.25,.7,sg.x)*.16);s.c*=1.+.07*sg.x+.05*s2.x;s.n=hb(n,sqrt(max(0.,g.y))*.45+sg.x*.32+s2.x*.12,.045);s.r=.20;s.coat=.9;
    vec3 zp=vec3(p.x*1.75,p.y*1.15,p.z*1.75)+seed*1.7+4.+nz(ps*2.).yzw*.02;vec4 z=ce(zp);float sd=smoothstep(.190,.150,z.x)*step(.52,z.z);float ha=smoothstep(.34,.17,z.x)*step(.52,z.z);s.c=mix(s.c,vec3(.80,.36,.30),ha*.45);s.c=mix(s.c,vec3(.020,.012,.010),sd);s.n=normalize(mix(s.n,n,sd));}
   else if(kd==5){// 洋梨：细石粒，水润
    vec4 g=ce(ps*8.);s.c=mix(c1,c2,smoothstep(-.5,.6,d.x)*.7);s.c*=1.-.10*smoothstep(.12,.0,g.x)+.05*f.x;s.c=mix(s.c,vec3(.98,.95,.80),smoothstep(.05,.0,abs(b.x))*.22);s.n=hb(n,g.x*.35+a.x*.65,.016);}
   else if(kd==7){// 火龙果：满是黑芝麻籽
    s.c=mix(c1*vec3(.90,.70,.95),c2,smoothstep(-.5,.7,d.x+a.x*.4)*.6);vec4 z=ce(ps*4.6),z2=ce(ps*6.3+7.);float sd=max(smoothstep(.230,.185,z.x),smoothstep(.225,.18,z2.x)*step(.25,z2.z));s.c=mix(s.c,s.c*1.25+vec3(.06,.02,.05),smoothstep(.27,.17,z.x)*(1.-sd)*.4);s.c=mix(s.c,vec3(.018,.012,.016),sd);s.n=hb(n,a.x*.5+b.x*.3+sd*.25,.045);}
   else if(kd==8){// 香蕉片：中间三瓣、一圈小籽、靠边一圈水印
    if(pt==3){float u=vA.y,th=vA.z*6.2831853;float tri=.5+.5*cos(3.*th+.6);vec4 st=nz(vec3(cos(th)*6.,sin(th)*6.,u*1.6));s.c=mix(c1,c2,smoothstep(.2,1.,u)*.35+st.x*.10);float co=smoothstep(.46+.10*tri,.30+.08*tri,u+st.x*.03);s.c=mix(s.c,vec3(.86,.70,.36),co*.42);s.c=mix(s.c,vec3(.97,.90,.68),smoothstep(.05,.0,abs(sin(1.5*th+.3))*u)*smoothstep(.44,.10,u)*.7);
     float n2=15.,aa=vA.z*n2,ii=floor(aa),h=fract(sin(ii*12.9)*4375.5);float du=u-(.235+.07*h),dv=(fract(aa)-.5)*6.283/n2*u;float sd=smoothstep(1.,.55,length(vec2(du/.036,dv/.018)))*step(.12,h);s.c=mix(s.c,vec3(.17,.10,.04),sd*.85);s.c=mix(s.c,c2*.94,smoothstep(.035,.0,abs(u-.86-st.x*.02))*.55);s.n=hb(n,st.x*.6+b.x*.4,.013);}
    else{s.c=mix(c1,c2,.55+.3*a.x);s.n=hb(n,b.x,.03);}}
   else{s.c=c1*(1.+a.x*.12);s.c=mix(s.c,mix(c1,c2,.5),smoothstep(.1,.7,a.x)*.35);if(K==7&&pt==3){float u=vA.y;s.c=mix(s.c,c2,smoothstep(.45,.2,u)*.6);}s.n=bump(n,a.yzw*3.+b.yzw*2.,.012);}}
 }else if(K==8){// 冰淇淋：光滑、细气孔；雪芭：细冰沙、湿亮
  vec4 a=nz(ps*1.4),b=nz(ps*7.),c=nz(ps*23.);vec4 e=ce(ps*7.5),e2=ce(ps*15.);bool sb=ex>3.5;s.n=bump(n,b.yzw*7.,sb?.0085:.0034);s.n=bump(s.n,c.yzw*23.,sb?.0125:.0030);s.c=c1*(1.+a.x*.05+b.x*.05+c.x*.06);s.r=.5;s.s=.7;s.rad=vec3(.6,.48,.4)*(.3+c1);
  float pt1=smoothstep(.11,.04,e.x)*step(.80,e.z)+smoothstep(.12,.05,e2.x)*step(.86,e2.z)*.7;s.c*=1.-pt1*(sb?.10:.16);s.ao=1.-pt1*.32;s.coat=.24+.34*smoothstep(-.4,-1.9,p.y);s.cr=.22;
  if(sb){float gr=e2.x;s.n=normalize(s.n+(e2.yyy-.5)*.0+c.yzw*.10);s.c=c1*(.80+.34*smoothstep(.06,.40,gr)+b.x*.14+c.x*.16);s.r=.20;s.coat=.75;s.cr=.12;s.s=.85;s.rad=c1*vec3(1.1,.9,.85)+.08;}
  if(ex>.5&&ex<1.5){vec4 q=ce(ps*2.2+3.);float m=smoothstep(.20,.17,q.x+a.x*.05)*step(.35,q.z);s.c=mix(s.c,c2,m);s.s*=1.-m*.8;s.r=mix(s.r,.3,m);}
  else if(ex>1.5&&ex<2.5){vec4 w=nz(ps*.5+2.);vec4 w2=nz(ps*vec3(.55,1.1,.55)+w.yzw*.35);float wd=.105+.05*w.y*.25;float dw=abs(w2.x-.02)-wd,m=smoothstep(.15,-.07,dw)*smoothstep(-.18,.34,w.x);/* 果酱拌进去的宽纹，不要一根根细红线 */s.n=hb(s.n,smoothstep(.10,-.09,dw)*m,.022);s.c=mix(s.c,c2,.14*smoothstep(.35,.0,abs(w2.x-.02)));s.c=mix(s.c,mix(c1*c2*1.30,c2,smoothstep(.35,.98,m)),m*.70);s.r=mix(s.r,.14,m);s.coat=mix(s.coat,1.,m);}
  else if(ex>2.5&&ex<3.5){vec4 q=ce(ps*9.);vec4 q5=ce(ps*16.);float m=smoothstep(.22,.12,q.x)*step(.70,q.z),m5=smoothstep(.24,.12,q5.x)*step(.62,q5.z);if(ex>3.3){vec4 z1=ce(ps*5.6),z2=ce(ps*9.5+3.);m=max(smoothstep(.24,.15,z1.x)*step(.42,z1.z),smoothstep(.25,.15,z2.x)*step(.35,z2.z)*.85);m5=0.;s.c*=1.+.16*a.x+.10*b.x;}s.c=mix(s.c,c2,max(m*.88,m5*.55));s.c*=1.+.05*c.x;}
 }else if(K==9){// 奶油
  vec4 a=nz(ps*1.3),b=nz(ps*vec3(6.,9.,6.));s.n=bump(n,a.yzw*1.3,ex>1.5?.006:.010);s.n=bump(s.n,b.yzw*7.,.0022);s.c=c1*(1.+a.x*.03);s.r=.40;s.s=.66;s.rad=vec3(.75,.62,.5)*(.3+c1*.9);s.coat=.22;s.cr=.24;
  if(ex>1.5){vec4 q=ce(ps*3.4),q2=ce(ps*7.7);vec4 q3=ce(vec3(ps.x*2.3,ps.y*2.7,ps.z*2.3)+a.yzw*.06);float bg=smoothstep(.20,.10,q3.x+b.x*.06)*step(.80,q3.z),m=max(bg,smoothstep(.15,.10,q.x)*step(.60,q.z)+smoothstep(.16,.10,q2.x)*step(.66,q2.z)*.7);s.c*=1.-m*.17;s.ao*=1.-m*.28;s.n=hb(s.n,-m*.6,.035);s.n=bump(s.n,b.yzw*3.,.006);}
  if(ex>.5&&ex<1.5){vec4 q=ce(ps*8.);float m=smoothstep(.2,.1,q.x)*step(.74,q.z);s.c=mix(s.c,c2,m*.85);}
 }else if(K==10){// 饼干、蛋糕、酥粒
  vec4 a=nz(ps*1.6),b=nz(ps*6.),c=nz(ps*15.);s.r=.78;s.s=.18;s.rad=c1*.3+.05;
  if(ex>.8){// 蛋糕：大小气孔，切口是绒的
   vec4 e=ce(ps*3.1),e2=ce(ps*6.7),e3=ce(ps*14.);float q1=smoothstep(.27,.10,e.x)*step(.58,e.z),q2=smoothstep(.30,.10,e2.x)*step(.45,e2.z),q3=smoothstep(.32,.12,e3.x)*step(.35,e3.z);float ho=max(q1,max(q2*.85,q3*.55));s.c=mix(c1,c2,sat(.22+a.x*.35+b.x*.20));s.c*=1.+c.x*.10;s.c=mix(s.c,c2*vec3(.80,.72,.66),ho*.62);s.ao=1.-ho*.42;s.n=hb(n,(1.-ho)*.8+c.x*.12+b.x*.10,.055);}
  else if(ex>.25&&ex<.35){// 黄油饼干：烤到边上一圈焦，扎了一圈小孔
   float ra=length(p.xy)/1.75,an=atan(p.y,p.x),pv=smoothstep(.2,.6,abs(p.z)/.25);vec2 h0=vec2(cos(floor(an/1.0472+.5)*1.0472),sin(floor(an/1.0472+.5)*1.0472))*.78;float d0=min(length(p.xy-h0),length(p.xy)),ho=smoothstep(.095,.060,d0)*pv,rg=smoothstep(.16,.10,d0)*pv;
   s.c=mix(c1*1.03,c2,smoothstep(.60,1.03,ra+a.x*.10+b.x*.03)*.95);s.c=mix(s.c,c2*vec3(.82,.70,.58),smoothstep(.95,1.04,ra)*.6);s.c*=1.+b.x*.05+c.x*.06;s.c=mix(s.c,c2*vec3(.62,.48,.38),ho);vec4 e=ce(ps*9.);s.c*=1.-.14*smoothstep(.16,.06,e.x)*step(.6,e.z);s.ao=1.-ho*.5;s.n=hb(n,a.x*.25+b.x*.16+c.x*.07-rg*.55-smoothstep(.16,.06,e.x)*step(.6,e.z)*.14,.050);}
  else if(ex>=.70&&ex<.80){// 姜饼：烤得边上深、面上一点细孔；糖霜是白的、扣子是红的
   if(pt==5){s.c=vec3(.88,.85,.80)*(1.+a.x*.03);s.r=.34;s.coat=.55;s.cr=.18;s.s=.55;s.rad=vec3(.5,.45,.4);s.n=bump(n,b.yzw*6.,.004);}
   else if(pt==6){s.c=vec3(.42,.012,.022);s.r=.14;s.coat=1.;s.cr=.05;s.s=.4;s.rad=vec3(.5,.05,.04);}
   else if(pt==7){s.c=vec3(.022,.010,.007);s.r=.2;s.coat=.9;s.cr=.08;s.s=.0;}
   else{vec4 e=ce(ps*4.6),e2=ce(ps*10.5);float ed=smoothstep(.70,1.01,vA.y),ho=smoothstep(.24,.08,e.x)*step(.62,e.z)*.8+smoothstep(.26,.10,e2.x)*step(.55,e2.z)*.55;s.c=mix(c1,c2,sat(.22+a.x*.42+b.x*.22+ed*.70));s.c*=1.+c.x*.12;s.c=mix(s.c,c2*.42,ho*.62);s.ao=1.-ho*.4;s.r=.62;s.coat=.10;s.cr=.4;s.n=hb(n,a.x*.20+b.x*.17+c.x*.08-ho*.45,.050);}}
  else if(ex>.55&&ex<.70){// 布朗尼：薄脆的裂皮、湿润的切面、几块巧克力
   if(pt==5){s.c=vec3(.016,.006,.0035)*(1.+a.x*.3);s.r=.24;s.coat=.85;s.cr=.12;s.s=.02;s.n=bump(n,b.yzw*6.,.010);}
   else{float tp=vA.y;vec3 w=p+a.yzw*.05+nz(ps*2.6).yzw*.05;vec4 k1=ce(vec3(w.x*.78,seed*1.7+.3,w.z*.78)),k2=ce(vec3(w.x*1.9+3.,seed*2.3+.7,w.z*1.9));float g1=smoothstep(.060,.022,k1.y+b.x*.022+c.x*.010),g2=smoothstep(.055,.020,k2.y+b.x*.024+c.x*.010)*step(.30,k2.z),cr=max(g1,g2*.75)*tp,li=max(smoothstep(.20,.09,k1.y)*(1.-g1),smoothstep(.16,.07,k2.y)*(1.-g2)*step(.38,k2.z)*.7)*tp;
    vec4 e=ce(ps*3.4),e2=ce(ps*7.2);float ho=max(smoothstep(.28,.10,e.x)*step(.55,e.z),smoothstep(.30,.10,e2.x)*step(.42,e2.z)*.8);
    vec3 fu=mix(c1*vec3(.62,.66,.70),c2*.80,sat(.50+a.x*.7+b.x*.5))*(1.+c.x*.16);fu=mix(fu,c2*.30,ho*.80);
    vec3 pi0=mix(vec3(.112,.053,.029),vec3(.058,.025,.014),sat(.5+a.x*.8+(k1.z-.5)*.9))*(1.+c.x*.14+b.x*.14);pi0=mix(pi0,vec3(.215,.125,.080),li*.60);
    s.c=mix(fu,pi0,tp);s.c=mix(s.c,vec3(.009,.0035,.002),cr*.95);s.ao=1.-.6*cr-.40*ho*(1.-tp);s.r=mix(.56,.50,tp*(1.-cr));s.coat=mix(.16,.20,tp)*(1.-cr);s.cr=.34;s.s=.12;s.n=hb(n,(1.-tp)*((1.-ho)*.7+c.x*.10+b.x*.14)+tp*(-cr*1.0+li*.42+a.x*.08+b.x*.05+c.x*.07),.055);}}
  else if(ex<.05){// 蛋卷：斜着一圈圈的焦痕
   float an=atan(p.z,p.x)/6.2831853,t=p.y*.62+an+a.x*.06;float f=abs(fract(t)-.5)*2.;s.c=mix(c1,c2,smoothstep(.55,.95,f)*.85+.12*a.x);s.c*=1.+b.x*.08+c.x*.05;s.c=mix(s.c,c2*.7,smoothstep(3.35,3.7,abs(p.y))*.6);float gr=abs(fract(p.y*3.2+an*2.)-.5)*2.;s.n=hb(n,smoothstep(.3,.9,f)*.3+b.x*.18+gr*.10,.05);s.r=.6;s.coat=.12;if(dot(n.xz,p.xz)<0.){float dp=smoothstep(3.7,2.2,abs(p.y));s.c*=mix(.55,.10,dp);s.ao=mix(.6,.15,dp);}}
  else{vec4 e=ce(ps*(4.+ex*2.));s.c=mix(c1,c2,sat(.45+a.x*.55+b.x*.45));float por=smoothstep(.30,.08,e.x)*step(.4,e.z);s.c*=1.-por*.45*sat(ex);s.ao=1.-por*.5*sat(ex)-sat(-b.x)*.25;s.n=bump(n,b.yzw*6.,.022);s.n=bump(s.n,c.yzw*15.,.006);s.n=bump(s.n,(e.x-.4)*normalize(p+1e-3),por*.9*sat(ex));}
 }else if(K==11){// 千层：面上一片一片起皮，边上焦；侧面是薄脆的断口
  if(pt==8){vec4 a8=nz(ps*1.6),b8=nz(ps*7.);s.c=vec3(.955,.835,.56)*(1.+a8.x*.04);s.n=hb(n,a8.x*.5+b8.x*.08,.05);s.r=.34;s.s=.6;s.rad=vec3(.7,.55,.3);s.coat=.35;s.cr=.2;}else{  vec4 a=nz(vec3(ps.x*.8,seed+vA.z*9.,ps.z*.8)),b=nz(ps*vec3(4.,18.,4.)),c=nz(ps*13.);float top=smoothstep(.45,.85,abs(n.y));
  vec4 wa=nz(vec3(ps.x*5.5,seed,ps.z*5.5)),wb=nz(vec3(ps.x*1.3,seed+3.,ps.z*1.3));float hh=a.x*1.1+wb.x*.7+wa.x*.22+nz(ps*vec3(14.,1.,14.)).x*.07,lv=floor(hh*2.1),fr2=fract(hh*2.1),br=smoothstep(-.15,.35,wb.y*.25+wa.x*.5);float ed=smoothstep(.10,.0,fr2)*br,un=smoothstep(.93,1.,fr2)*br;float id=fract(sin(lv*12.9+vA.z*37.)*4375.5);
  vec4 bl=ce(vec3(ps.x*1.5,seed+vA.z*5.,ps.z*1.5));float bub=smoothstep(.34,.10,bl.x)*step(.55,bl.z);
  vec3 tc=mix(c1*vec3(.98,.86,.70),c2,clamp(.36+.22*id+a.x*.30+wa.x*.22,0.,1.));tc=mix(tc,c2*vec3(.66,.48,.34),un*.34);tc=mix(tc,c1*1.04,ed*.22);tc=mix(tc,c2*vec3(.68,.48,.32),bub*.48);tc=mix(tc,c1*vec3(1.,.93,.82),smoothstep(.35,.7,wa.x)*.22);float rim=smoothstep(.80,1.02,max(abs(p.x)/2.3,abs(p.z)/1.42)+a.x*.05);tc=mix(tc,c2*vec3(.58,.40,.26),rim*.75);tc*=1.+c.x*.07;
  vec3 sc=mix(c1*vec3(1.0,.93,.82),c2*vec3(.82,.66,.50),sat(.42+b.x*1.1+c.x*.3));sc*=(.70+.36*sat(.5+b.x*1.6))*(.80+.34*fract(sin(vA.z*91.7)*437.5));
  s.c=mix(sc,tc,top);s.n=hb(n,top*(ed*.35-un*.30+bub*.7+c.x*.05)+(1.-top)*b.x*.35,.055);s.r=mix(.7,.30,top);s.s=.25;s.rad=vec3(.35,.2,.08);s.coat=.55*top;s.cr=.25;s.ao=1.-un*.25*top;}
 }else if(K==12){// 焦糖坚果片：透亮的焦糖里嵌着杏仁片
  vec4 a=nz(ps*1.5),b=nz(ps*5.),z=ce(vec3(p.xy*4.2,1.3+seed)),bu=ce(vec3(p.xy*6.5,2.7+seed));vec4 A1=alm(p.xy*1.22+seed,seed,.86),A2=alm(p.xy*1.22+seed+7.4,seed+2.,.62);if(ex<.5){A2=vec4(0.);}vec4 A=A2.x>.5?A2:A1;float m=A.x,sk=smoothstep(.13,.03,A.z)*m;
  s.c=c1*(1.+a.x*.30+b.x*.12);s.c=mix(s.c,c1*c1*1.1,smoothstep(.1,.7,-a.x)*.5);vec3 nu=mix(c2,vec3(.93,.78,.52),.45)*(.92+.12*b.x+.10*A.w);s.c=mix(s.c,nu,m);s.c=mix(s.c,vec3(.42,.19,.075),sk*.42);s.c*=1.-.22*m*smoothstep(.55,.0,A.z)*.6;
  float se=smoothstep(.15,.11,z.x)*step(.58,z.z)*(1.-m)*step(.5,ex),bb=smoothstep(.16,.10,bu.x)*step(.5,bu.z)*(1.-m);s.c=mix(s.c,vec3(.90,.74,.45),se);s.c=mix(s.c,s.c*1.35,bb*.6);
  s.n=hb(n,m*(.55+A.y*.35)+se*.35-bb*.25+a.x*.22+b.x*.05,.085);s.r=mix(.16,.42,m);s.coat=mix(1.,.35,m);s.cr=.07;s.s=.5;s.rad=vec3(.6,.25,.05);
 }else if(K==13){// 糖片、糖网
  vec4 a=nz(ps*3.);s.c=c1;s.n=bump(n,a.yzw*3.,.02);s.r=.1;s.coat=1.;s.cr=.04;s.s=.95;s.rad=vec3(2.);s.f0=vec3(.05);if(c1.b>c1.r){vec4 g=ce(ps*5.5),g1=ce(ps*11.);float gz=mix(g.z,g1.z,.45);s.n=normalize(s.n+(vec3(fract(gz*7.3),fract(gz*13.7),fract(gz*23.1))-.5)*.85);s.c=vec3(.80,.85,.92)*(.66+.34*smoothstep(.0,.16,g.y))*(.84+.22*gz);s.r=.22;s.coat=.8;s.cr=.12;s.s=.55;s.rad=vec3(.9,1.,1.15);}
 }else if(K==14){// 金、银
  vec4 a=nz(ps*(2.+ex*5.)),b=nz(ps*14.);s.f0=c1;s.c=c1*.12;s.metal=1.;s.r=vi2.x;s.n=bump(n,a.yzw*(2.+ex*5.),.004+ex*.03);s.n=bump(s.n,b.yzw*14.,ex*.004);
 }else if(K==15){// 叶子
  float mid=exp(-pow(vA.y*7.,2.)),v=vA.z,ve=abs(fract(v*7.-abs(vA.y)*1.3)-.5)*2.;vec4 a=nz(ps*3.);vec3 g=vA.w>.4?(K==15&&int(vi3.y+.5)==15?c1:vec3(.12,.27,.05)):vec3(.24,.40,.09);if(int(vi3.y+.5)==1)g=vec3(.085,.17,.03);if(int(vi3.y+.5)==3&&vA.w<.1)g=mix(vec3(.30,.36,.08),vec3(.30,.16,.05),v);
  s.c=g*(1.+a.x*.35);s.c=mix(s.c,g*1.6+.02,mid*.6+smoothstep(.86,1.,ve)*.32);s.n=bump(n,a.yzw*3.,.03);s.r=.46;s.s=.45;s.rad=vec3(.07,.13,.02);s.coat=.12;s.cr=.3;
 }else if(K==16){// 花瓣
  float u=vA.y,v=vA.z;vec4 st=nz(vec3(u*11.,v*1.5,seed));s.c=mix(c1,c2,vA.w>.75?0.:(vA.w<.25?1.:.55));s.c*=1.+st.x*.12;float eye=smoothstep(.42,.08,v);if(ex>.5){s.c=mix(s.c,vec3(.95,.66,.06),smoothstep(.2,.06,v));vec4 s2=nz(vec3(u*26.,v*2.2,seed+3.));if(vA.w<.75){float bt=smoothstep(.50,.26,v+st.x*.13+s2.x*.10)*smoothstep(.0,.10,v);float fan=smoothstep(.30,.06,abs(fract(u*9.+.5+s2.x*.10)-.5)+.22*smoothstep(.28,.60,v+st.x*.10));s.c=mix(s.c,mix(c1*c1*.35,vec3(.035,.008,.06),.55),max(bt*.34,fan*smoothstep(.66,.30,v+st.x*.10)*smoothstep(.02,.12,v)*.86));}float ln=smoothstep(.06,.0,abs(fract(u*13.+.5+s2.x*.09)-.5))*smoothstep(.98,.40,v)*smoothstep(.12,.3,v);s.c=mix(s.c,c1*c1*.6,ln*.34);s.c*=1.+.10*nz(vec3(u*5.,v*5.,seed+7.)).x;s.c=mix(s.c,vec3(.93,.62,.08),smoothstep(.21,.06,v+st.x*.05+s2.x*.04));s.c*=1.-.10*smoothstep(.80,1.,v);if(pt==1)s.c=vec3(.62,.60,.10);}else s.c=mix(s.c,vec3(1.,.96,.82),eye*.5);s.n=bump(n,st.yzw*3.,.03);s.r=.6;s.s=.8;s.rad=vec3(.4)+c1*.3;
 }else if(K==17){// 瓷
  s.c=c1;s.r=.22;s.f0=vec3(.045);s.coat=.85;s.cr=.045;s.s=.25;s.rad=vec3(.35,.33,.3);float R=length(p.xz);if(R<6.){float q=(R-3.42)/.34;s.ao*=1.-.17*exp(-q*q)*(1.-.4*uNight);s.c*=1.+.05*smoothstep(3.2,2.4,R);}
  if(ex>.5&&ex<1.5){float g=smoothstep(.10,.06,abs(R-11.55))*step(0.,n.y+.3);float g2=smoothstep(.022,.012,abs(R-8.1));float dots=smoothstep(.3,.5,.5+.5*cos(atan(p.z,p.x)*220.));float gg=max(g*mix(.65,1.,dots),g2);s.c=mix(s.c,vec3(.12,.08,.02),gg);s.metal=gg;s.f0=mix(s.f0,vec3(.95,.70,.34),gg);s.r=mix(s.r,.24,gg);s.s*=1.-gg;}
  else if(ex>1.5&&ex<2.5){float w=smoothstep(8.3,8.8,R)*smoothstep(11.9,11.4,R);vec4 q=nz(vec3(atan(p.z,p.x)*22.,R*.9,1.));s.n=bump(n,q.yzw*vec3(1.,0.,1.),.018*w);s.c=mix(s.c,c2,w*.9);}
  else if(ex>2.5){float an=atan(p.z,p.x);float w=smoothstep(8.6,9.,R);float g=smoothstep(.55,.95,.5+.5*cos(an*110.+floor(R*4.)*3.1416))*smoothstep(.2,.4,abs(fract(R*4.)-.5))*w;s.c=mix(s.c,c2,g*.85);float r1=smoothstep(.09,.05,abs(R-11.6));s.metal=r1;s.c=mix(s.c,vec3(.1,.07,.02),r1);s.f0=mix(s.f0,vec3(.95,.70,.34),r1);}
 }else if(K==18){// 桌面
  vec3 q=rotY(vec3(vW.x,0.,vW.z));vec2 uv=q.xz/c2.x+vec2(.37,.12)+vec2(0.,vW.y/c2.x);vec3 t=texture(tTb,uv).rgb;s.c=pow(t,vec3(2.2))*c1;s.r=clamp(texture(tTr,uv).r*c2.y+c2.z,.04,.9);s.f0=vec3(.045);s.n=n;
 }else if(K==19){SO=.11;// 蛋白霜、马卡龙
  vec4 a=nz(ps*2.),b=nz(ps*13.);s.c=c1*(1.+a.x*.04);s.r=.62;s.s=.4;s.rad=vec3(.4)*(.4+c1);s.n=bump(n,b.yzw*13.,.0018);s.coat=.12;s.cr=.3;
  if(pt==1){vec4 e=ce(ps*7.5),e2=ce(ps*13.);float sp=smoothstep(.13,.06,e.x)*step(.72,e.z)+smoothstep(.13,.06,e2.x)*step(.70,e2.z)*.6;s.c=mix(s.c,s.c*s.c*.75,sp*.38);s.c*=1.-.10*smoothstep(1.25,1.72,length(p.xz));s.n=hb(n,a.x*.10+nz(ps*5.).x*.05,.05);}
  if(pt==7){vec4 e=ce(ps*vec3(4.2,5.5,4.2)),e2=ce(ps*10.);float f=smoothstep(.36,.10,e.x),f2=smoothstep(.34,.10,e2.x)*step(.4,e2.z);s.c=mix(c1*vec3(.98,.95,.90),c1*c1*.9,f*.40+f2*.25);s.n=hb(n,-f*.8-f2*.4+b.x*.08,.075);s.ao=1.-.45*f-.2*f2;s.r=.8;s.coat=0.;}if(pt==8){s.c=c2;s.r=.4;s.s=.6;s.coat=.3;}
  if(ex>.5){vec4 e=ce(ps*5.);float m=smoothstep(.16,.1,e.x)*step(.7,e.z);s.c=mix(s.c,c2,m);}
 }else if(K==34){// 画里的果冻、果酱：干净的一块颜色
  // 光穿过去多长，颜色就吃掉多少：中间厚、边上薄。里面浮着果肉，零星几颗气泡
  {vec3 Vw=normalize(uEye-vW);vec2 vh=normalize(Vw.xz+1e-5);float r0=length(vW.xz-(vW.xz-vL.xz)*0.);float side=1.-step(.5,vA.x);vec2 nh=vL.xz/max(length(vL.xz),.01);float R=length(vL.xz),ch=side>.5?2.*R*max(dot(nh,vh),0.):min(2.*R+1.5,5.);float ab=max(c2.r,max(c2.g,c2.b)),k=ab<2.8?.20:ab<4.5?.075:.115;
   vec4 lo=nz(vL*.55+seed);ch*=1.+lo.x*.10;
   // 往里看：先碰到底下那层的面，还是一直穿到背后
   float hz=max(length(Vw.xz),.05),down=max(vW.y-vi2.w,0.),hf=Vw.y>.01?down/Vw.y*hz:99.;float fl=side>.5?smoothstep(vi0.b+.05,vi0.b-.06,length(vL.xz-vh*hf))*step(.001,Vw.y):0.;fl=max(fl,side*smoothstep(.26,.04,vW.y-vi2.w)*step(.001,Vw.y));/* 挨着底下那层的地方，看到的就是底下那层 */float ln=mix(ch,max(hf,.52*ch),fl);// 一杯果冻就是一kc透镜：光在背光那侧收成一道、在底下收成一弯
   vec2 rt=vec2(vh.y,-vh.x);float xn=dot(nh,rt),ca=side*(.80*exp(-pow((down-.20-.36*xn*xn)/.15,2.))*smoothstep(1.,.62,abs(xn))+.55*exp(-pow((xn+.68)/.13,2.))+.40*exp(-pow((xn-.85)/.07,2.)));vec3 T=exp(-c2*((ab<2.8?max(ln,ch*.92):ln)*k*(1.-.60*min(ca,1.)*(ab<2.8?1.:.55))*mix(1.,ab<.36?1.9:1.2,fl)+.05));
   vec4 b1=ce(vL*1.9+seed);float bb=smoothstep(.060,.050,b1.x)*step(.80,b1.z),bi=smoothstep(.044,.034,b1.x)*step(.80,b1.z);T=mix(T,min(T*1.35+.20,vec3(1.)),(bb-bi*.80)*(ab<2.8?.85:.35)*side);
   vec3 flc=abs(vi2.rgb)*(.80+.20*smoothstep(0.,.8,hf));if(vi2.x<0.){float H=.46,y0=min(H,down),sl=max(abs(Vw.y),.03);vec3 dd=vec3(-Vw.x,-sl,-Vw.z);vec3 o=vec3(vL.x,down,vL.z);o+=dd*max(0.,(down-y0)/sl);vec3 cr=crb(o,dd,seed,H);flc=abs(vi2.rgb)*cr.x*(.86+.30*cr.y)*1.10;if(ab<2.8)flc=pow(flc,vec3(.80,.90,1.))*vec3(1.42,1.22,1.02);}T*=mix(vec3(1.),flc,fl);if(ab<2.8){float hz3=1.-exp(-min(ln,4.)*.17);T=mix(T,exp(-c2*2.2)*.62,hz3*fl*(vi2.x<0.?.12:ab<.36?.46:.30));}else T+=vec3(.034,.013,.0055)*(1.-exp(-ln*.8))*step(5.5,ab);s.s=.5;s.ao=1.;s.metal=0.;s.coat=0.;s.f0=vec3(.04);s.rad=vec3(1.);jf=fl;jc=min(ca,1.);
   if(side<.5){// 从上面往里看：光进去折一下，看得见底下那层
    float sy=sqrt(1.-(1.-Vw.y*Vw.y)*.556),hz2=sqrt(max(0.,1.-sy*sy)),len=down/sy;vec3 fc=abs(vi2.rgb);if(vi2.x<0.){float H=.46;vec3 dd=vec3(-vh.x*hz2,-sy,-vh.y*hz2),o=vec3(vL.x,down,vL.z)+dd*max(0.,(down-H)/sy);o.y=min(o.y,H);vec3 cr=crb(o,dd,seed,H);float cf=mix(1.,ab<.36?.34:.70,smoothstep(.3,1.8,len));fc*=mix(.82,cr.x*(.86+.30*cr.y)*1.10,cf);}vec3 tc=exp(-c2*(len*k*(ab<.36?5.2:ab<2.8?1.7:3.6)+(ab<2.8?.05:.14))),dk=exp(-c2*(ab<.36?6.2:ab<2.8?3.2:1.1));float hzt=ab<.36?smoothstep(.1,1.8,down):0.;T=tc*fc*mix(1.12,.62,hzt)+dk*(ab<2.8?.085+.12*smoothstep(.2,2.2,down)+.12*hzt:.045);if(ab<2.8)T=mix(T,exp(-c2*(ab<.36?2.6:1.5))*.74,smoothstep(.36,.06,Vw.y)*.80);if(NTX<.5)T=mix(T,dk*.92,.38);
    vec4 rp=nz(vec3(vL.x*.9,seed,vL.z*.9));vec3 Nw=normalize(vec3(rp.y*.022,1.,rp.w*.022)+vec3(-nh.x,0.,-nh.y)*pow(smoothstep(.74,1.,1.-vA.z),1.6)*1.1),Rw=reflect(-Vw,Nw),kw=normalize(vec3(-.34,.80,-.50)),w1=normalize(cross(vec3(0.,1.,0.),kw)),w2=cross(kw,w1);vec2 wq=vec2(dot(Rw,w1),dot(Rw,w2));float wn=smoothstep(.30,.22,abs(wq.x))*smoothstep(.17,.11,abs(wq.y))*step(0.,dot(Rw,kw));float Fw=.03+.6*pow(1.-Vw.y,5.);if(ab>=2.8)T+=ab>5.5?vec3(.105,.040,.017):exp(-c2*.55)*.10;T*=.90+.16*rp.x;{/* 挨着杯壁那一圈：液面往上爬一点，里侧沉下去、边上一道亮 */float ke=1.-vA.z;T*=mix(1.,.66,smoothstep(.62,.93,ke)*smoothstep(1.,.95,ke));T+=(T*.5+.035)*smoothstep(.945,.985,ke);}T+=vec3(1.,.97,.93)*(wn*(.24+Fw*.5)+smoothstep(.45,.95,dot(Rw,kw))*(ab<2.8?.06:.022)+pow(max(dot(Rw,kw),0.),42.)*.22);jf=1.;}
   if(uNight>.5&&ab<2.8&&side>.5)T*=mix(.84,1.,.4*fl)*(1.-.16*smoothstep(.70,1.,abs(xn)));s.c=T;
   // 冻在里头的果子：整颗的和切开的，多半贴着杯壁
   float kd=floor(vi1.w/10.);if(kd>.5){float sdd=fract(vi1.w/10.)*10.,h1=vi0.r,h0=vi2.w,Rm=floor(vi0.g/100.)/100.,Rt=vi0.g-floor(vi0.g/100.)*100.,Rb=vi0.b;vec3 n0=side>.5?vec3(nh.x,0.,nh.y):vec3(0.,1.,0.),D=refract(-Vw,n0,.90),Oo=vec3(vL.x,vW.y,vL.z);bool cut=kd>1.5&&kd<2.5,kc=kd>3.5&&kd<4.5;
    float sz=kd<1.5?.27:kd<2.5?.62:kd<3.5?.36:kd<4.5?.42:kd<5.5?.44:.46;int N=kd<1.5?13:kd>2.5&&kd<3.5?12:kd>3.5&&kd<4.5?13:kd>1.5&&kd<2.5?7:kd>5.5?6:10;float tb=1e9,ib=0.,fc0=0.;vec3 cb=vec3(0.),nb=vec3(0.),ub=vec3(0.),vb=vec3(0.);
    vec4 occA[13];int occN=0;for(int i=0;i<13;i++){if(i>=N)break;float f=float(i);vec3 r=fract(sin(vec3(f*12.99+sdd,f*78.23+sdd*2.1,f*37.7+sdd*3.3))*43758.545);float zr=sz*(.70+.52*r.z);float zh=zr,lo=h0+zh*.95+.20,up=h1-zh*1.12;if(up<lo){if(h1-h0<zh*1.5)continue;lo=up=(h0+h1)*.5+.05;}float yy=mix(lo,up,fract(f*.37+.11+.34*r.y)),uy=clamp((yy-h0)/max(h1-h0,.1),0.,1.),RR=Rb*(1.-uy)*(1.-2.*uy)+Rm*4.*uy*(1.-uy)+Rt*uy*(2.*uy-1.);RR=min(RR,mix(Rb,Rt,uy)+.02);float a=f*2.39996+sdd*2.7+r.x*.62;
     float deep=cut?(fract(f*.382)<.72?0.:.55):fract(f*.382+r.x*.25);float rr=max(0.,RR-(cut?.10+deep*zr*1.6:zr*.92+deep*RR*.45));if(RR<zr*.6)continue;vec3 C=vec3(cos(a)*rr,yy,sin(a)*rr);{/* 冻里的果子互相不许嵌进去：跟前面摆好的碰上就不摆 */bool bump1=false;for(int j=0;j<occN;j++)if(distance(occA[j].xyz,C)<(occA[j].w+zr)*.95){bump1=true;break;}if(bump1)continue;occA[occN]=vec4(C,zr);occN++;}
     bool qk=cut||kc&&r.y>.30;vec3 cn=normalize(vec3(cos(a+(r.x-.5)*(kc?2.6:.9)),(r.y-.5)*(kc?1.9:.7),sin(a+(r.x-.5)*(kc?2.6:.9)))),ax=normalize(vec3(r.x-.5,r.y*.6+.3,r.z-.5));if(qk)ax=normalize(ax-cn*dot(ax,cn));float el=kd<1.5||kd>2.5&&kd<3.5?1.:kc?.66+.30*r.x:kd>5.5?.97:.80;
     vec3 oc=Oo-C,o2=oc+ax*dot(oc,ax)*(el-1.),d2=D+ax*dot(D,ax)*(el-1.);float A=dot(d2,d2),B=dot(o2,d2),q=B*B-A*(dot(o2,o2)-zr*zr);if(q<0.)continue;q=sqrt(q);float t0=(-B-q)/A,t1=(-B+q)/A;if(t1<0.)continue;float t=max(t0,0.),fa=0.;
     if(qk){float dn=dot(D,cn),h=dot(oc,cn)-(kc?zr*(.05+.40*fract(r.z*5.)):0.);if(h+dn*t>0.){if(dn>=-1e-4)continue;t=-h/dn;if(t<0.||t>t1)continue;fa=1.;}}
     if(t<tb){tb=t;cb=C;ib=r.z;fc0=fa;vec3 pn=o2+d2*t;nb=fa>.5?cn:t<=0.?n0:normalize(pn+ax*dot(pn,ax)*(el-1.));ub=ax;vb=cross(cn,ax);}}
    if(tb<1e8){vec3 pp=Oo+D*tb-cb,pq=pp/sz+ib*7.;vec4 m=nz(pq*1.3),m2=nz(pq*4.);vec3 fc;vec2 q=vec2(dot(pp,ub)*.80,dot(pp,vb))/(sz*(.70+.52*ib));float ro=length(q),th=atan(q.y,q.x);vec4 ry=nz(vec3(cos(th)*5.,sin(th)*5.,ro*1.2+ib*9.)),r2=nz(vec3(cos(th)*12.,sin(th)*12.,ro*2.+ib*5.));
     if(kd<1.5){fc=mix(vec3(.42,.008,.012),vec3(.72,.045,.03),sat(.5+m.x));fc=mix(fc,vec3(.90,.42,.30),smoothstep(.05,.0,abs(m.y*.25))*.18);}
     else if(kd<2.5){if(fc0>.5){fc=mix(vec3(.72,.78,.36),vec3(.58,.66,.18),smoothstep(.15,.9,ro+ry.x*.12));fc=mix(fc,vec3(.88,.90,.62),smoothstep(.15,.5,ry.x+r2.x*.4)*smoothstep(.15,.4,ro)*smoothstep(.95,.7,ro)*.26);fc=mix(fc,vec3(.90,.91,.68),smoothstep(.12,.03,abs(q.y))*smoothstep(.62,.35,abs(q.x))*.6);vec2 sp=vec2(abs(q.x)-.20,abs(q.y)-.11);float sd=smoothstep(1.,.75,length(sp/vec2(.17,.075)));fc=mix(fc,vec3(.36,.24,.07),sd*step(.35,ib)*.85);fc=mix(fc,vec3(.40,.50,.07),smoothstep(.90,.97,ro));}else fc=mix(vec3(.36,.45,.06),vec3(.62,.66,.18),sat(.5+m.x*.8));}
     else if(kd<3.5)fc=mix(vec3(.012,.015,.05),vec3(.10,.13,.26),sat(.45+m.x*.9+m2.x*.4));
     else if(kd<4.5){/* 挖出来的小果球：桃子、芒果，黄里透橙，有的带一点红晕 */vec4 f2=nz(pp*2.2+ib*5.),f1=nz(pp*7.+ib*3.);fc=mix(vec3(.96,.44,.07),vec3(1.,.70,.24),sat(.5+f2.x*.8+(ib-.5)*.7));fc*=1.+f1.x*.07;fc=mix(fc,vec3(.84,.20,.08),smoothstep(.15,.95,dot(nb,normalize(vec3(ib-.5,.6,.4-ib)))+f2.y*.35)*step(.30,ib)*.62);fc*=1.-.16*smoothstep(.10,.55,nz(pp*15.+ib*3.).x);if(fc0>.5){float rr=length(vec2(dot(pp,ub),dot(pp,vb)))/(sz*(.70+.52*ib));float fb=smoothstep(.05,.55,ry.x*.6+r2.x*.7);fc=mix(vec3(.98,.60,.20),vec3(1.,.76,.36),fb*.8);fc=mix(fc,vec3(.93,.44,.13),smoothstep(.70,1.,rr));float pit=smoothstep(.50,.26,rr+ry.x*.07);fc=mix(fc,vec3(.80,.24,.10),smoothstep(.66,.34,rr+r2.x*.10)*.62);fc=mix(fc,vec3(.42,.12,.05),pit*.80);nb=normalize(nb+(ub*dot(pp,ub)+vb*dot(pp,vb))/max(sz*sz,.01)*smoothstep(.55,.35,rr)*.30);}}
     else if(kd<5.5){vec4 dc=ce(pq*.95);fc=mix(vec3(.50,.012,.035),vec3(.78,.09,.13),dc.z);fc*=.55+.55*smoothstep(.0,.25,dc.y);nb=normalize(nb+m2.yzw*.10);}
     else{// 整颗的酒渍樱桃：深红发黑，顶上一个小窝
      vec3 up=normalize(vec3(ib-.5,.9,.3-ib));float cp=dot(nb,up);fc=mix(vec3(.10,.003,.010),vec3(.42,.014,.026),sat(.45+m.x*.7));fc=mix(fc,vec3(.035,.002,.004),smoothstep(.90,.98,cp));fc*=1.-.25*smoothstep(.05,.0,abs(dot(nb,normalize(cross(up,vec3(.3,.2,1.))))))*smoothstep(-.2,.6,cp);nb=normalize(nb-up*smoothstep(.78,.94,cp)*.55);}
     nb=normalize(nb-m2.yzw*.030);vec3 Tt=exp(-c2*(tb*k*1.5+.04));s.c=fc*Tt;s.n=nb;s.ao=.90;jh=kd>5.5?1.:2.;}}
   }s.r=.18;if(jh>.5){s.r=.92;s.f0=vec3(.004);s.coat=0.;}
 }else if(K==33){// 玻璃层板（当成淡青的亮面）
  s.c=c1;s.r=.22;s.coat=.35;s.cr=.18;
 }else if(K==32){// 台沿的石头
  vec2 uv=vec2(vW.x,vW.y*1.+vW.z)/c2.x+vec2(.61,.33);vec3 t=texture(tTb,uv).rgb;s.c=pow(t,vec3(2.2))*c1;s.r=clamp(texture(tTr,uv).r*c2.y+c2.z,.05,.9);s.coat=.3;s.cr=.06;
 }else if(K==20){// 纸卡
  vec2 uv=vec2(p.x/uCardR.x+.5,p.y/uCardR.y+.5);vec4 t=texture(tCard,vec2(uv.x,.25+uv.y*.75));s.c=n.z>0.?mix(c1,t.rgb,t.a):c1;s.r=.55;s.coat=.25;s.cr=.25;s.s=.1;
 }else if(K==22){// 蓝莓
  vec4 a=nz(ps*2.),b=nz(ps*7.);float bl=sat(.62+a.x*.7+b.x*.25)*smoothstep(-.9,.4,n.y+.5);s.c=mix(c1,c2,bl);float cr=smoothstep(.40,.30,vA.y);s.c=mix(s.c,c1*.5,cr);s.r=mix(.28,.62,bl);s.coat=.5*(1.-bl);s.s=.12;s.rad=c1*.3+.02;s.n=bump(n,b.yzw*7.,.003);
 }else if(K==23){// 藤、松果
  vec4 a=nz(vec3(vA.y*3.,vA.z*20.,seed)),b=nz(ps*8.);s.c=mix(c1,c2,sat(.4+a.x*.6+b.x*.5));s.n=bump(n,b.yzw*8.,.02);s.r=.8;
 }
 if(K==30){// 扫描的真东西：颜色、起伏都是拍来的
  vec3 t3=vec3(vA.yz,vi1.x);vec4 t=texture(tSc,t3);vec3 nn=texture(tSn,t3).xyz*2.-1.;vec2 fw=fwidth(vA.yz);bool di=fw.x+fw.y<1e-7;/* 后补的底：贴图只有一个颜色，细孔和深浅自己长 */s.c=pow(di?textureLod(tSc,t3,0.).rgb:t.rgb,vec3(2.2))*vi0.rgb;s.n=normalize(mix(n,nn,vi1.y));if(dot(s.n,n)<0.)s.n=n;if(di){vec4 a1=nz(vL*.9),a2=nz(vL*5.),e1=ce(vL*4.2),e2=ce(vL*9.);float po=smoothstep(.17,.06,e1.x)*step(.45,e1.z)*.8+smoothstep(.15,.06,e2.x)*step(.5,e2.z)*.45;s.c*=(1.+a1.x*.22+a2.x*.13)*(1.-.42*sat(po));s.n=hb(n,a2.x*.16-po*.5+nz(vL*14.).x*.06,.05);}s.r=vi2.x;s.s=vi2.y;s.coat=vi2.z;s.cr=.10;float l=dot(s.c,vec3(.3,.6,.1));s.rad=(s.c*1.4+.05)*vi1.z;s.r=clamp(s.r+(.25-l)*.12,.08,.95);s.ao=mix(1.,smoothstep(-.05,.35,l)*.35+.65,.6);}
 vec3 N=normalize(vec3(dot(R0,s.n),dot(R1,s.n),dot(R2,s.n)));
 vec3 Ng=normalize(vec3(dot(R0,n),dot(R1,n),dot(R2,n)));vec3 V=normalize(uEye-vW);
 // 糖粉、可可
 float dz=0.;
 if(K!=18&&vi3.z>=0.){vec4 dm=texture(tDust,vW.xz/15.+.5);if(dm.a>.002){float up=smoothstep(.12,.75,N.y);vec3 q=(uLV[7]*vec4(vW+Ng*.05,1.)).xyz*.5+.5;float tv=texture(tShC,vec3((vec2(3.,1.)+clamp(q.xy,.004,.996))*.25,q.z-.002));vec4 a=nz(vW*4.),b=nz(vW*17.);vec4 g1=nz(vW*41.),g2=ce(vW*19.);float dd=dm.a*1.45*up*tv*(1.+a.x*.55);/* 粉是一颗一颗的：厚的地方连成片，薄的地方散成点 */vec4 g3=nz(vW*27.),g4=nz(vW*63.);float de=max(0.,dd*(1.+b.x*.22)-.05),gn=g3.x*.55+g4.x*.45+g1.x*.25;dz=sat(smoothstep(.05,1.5,de)*.44+smoothstep(-.05,.15,min(de,.95)*.62-.30-gn*.80)*.62*smoothstep(.02,.40,de));dz*=.72+.34*smoothstep(-.40,.35,gn);/* 过筛的粉：底下薄薄一层透着原来的颜色，上面是颗粒，越往边上越稀 */vec3 dc=dm.rgb/dm.a*(1.+g1.y*.045+g1.x*.16);s.c=mix(s.c,dc,dz);s.r=mix(s.r,.92,dz);s.coat*=1.-dz;s.metal*=1.-dz;s.f0=mix(s.f0,vec3(.03),dz);s.s=mix(s.s,.35,dz);N=normalize(N-(b.yzw-N*dot(b.yzw,N))*.10*dz-(g1.yzw-N*dot(g1.yzw,N))*.055*dz);}}
 Li L=light(vW,Ng==N?N:normalize(mix(Ng,N,.92)),s.s,s.rad);
 if(uMat>0.&&s.metal<.5&&K!=18&&K!=32&&K!=17){s.r=mix(s.r,.78,.62*uMat);s.coat*=1.-.72*uMat;s.cr=mix(s.cr,.42,uMat);float l0=dot(s.c,vec3(.3,.59,.11));s.c=mix(s.c,vec3(l0)*vec3(1.02,1.,.96),.20*uMat);s.c*=1.-.06*uMat;}
 float nv=clamp(dot(N,V),.02,.9999);vec3 R=reflect(-V,N);float ho=sat(1.+1.4*dot(R,Ng));ho*=ho;
 vec3 ao=vec3(L.sky*s.ao);vec3 aoc=max(ao,((ao*(2.0404*s.c-.3324)+(-4.7951*s.c+.6417))*ao+(2.7552*s.c+.6903))*ao);
 vec3 E=L.E*mix(vec3(1.),aoc/max(vec3(L.sky),.05),.5)*s.ao;
 float low=smoothstep(14.,0.,vW.y);E+=uBounce*(.55-.45*N.y)*(.35+.65*low)*mix(.25,1.,L.sky)*s.ao+uLow*(.5-.4*N.y)*aoc;
 {float sp0=smoothstep(34.,6.,length(rotY(vW).xz-vec2(-1.,1.)));E*=mix(1.,mix(.25,1.,sp0),uSpot);}vec3 col=s.c*(1.-s.metal)*E;
 float so=mix(L.sky*.75+.25,1.,.0)*ho*s.ao;float ks=mix(L.key,1.,.0);vec3 F=fr(s.f0,nv,s.r);
 vec3 sp=(envKey(R,s.r)*ks+envRest(R,s.r)*so)*F;if(s.metal<.5)sp*=mix(1.,.75,s.r);col+=sp;
 float dS=dot(sp,vec3(.33));if(s.coat>0.){vec3 Rc=R;float Fc=(.04+.96*pow(1.-nv,5.))*s.coat;col=col*(1.-Fc)+(envKey(Rc,s.cr)*ks+envRest(Rc,s.cr)*so)*Fc;dS+=dot((envKey(Rc,s.cr)*ks+envRest(Rc,s.cr)*so)*Fc,vec3(.33));}
 if(K==18){vec2 uv=gl_FragCoord.xy/uRes;if(uReflOn>.5){vec4 rf=textureLod(tRefl,uv,mix(.6,3.4,sat(s.r*1.6)));float Fr=.045+.95*pow(1.-nv,5.);col=mix(col,col-min(col,envRest(R,s.r)*so*F*.9)+rf.rgb*F*1.05,sat(rf.a));}
  if(uFarOn>.5){vec3 rw=rotY(vW);float fz=smoothstep(-8.5,-15.,rw.z);if(vW.y<-.01)fz=1.;vec4 f=texture(tFar,uv);col=mix(col,f.rgb,fz);}}
 O=vec4(min(col,vec3(24.)),uAl>1.5?smoothstep(8.,.3,vW.y):(uAl>.5?1.:distance(uEye,vW)));
 if(uDbg==1)O=vec4(pow(clamp(mix(s.c,s.f0,s.metal),0.,1.),vec3(1./2.2)),1.);if(uDbg==2)O=vec4(dot(E,vec3(.3,.6,.1)),dS,L.sky*s.ao,1.);
 if(K==31)O.rgb=c1;
 if(K==24){if(uDbg==1){O=vec4(1.);return;}float a=(.72*(1.-L.sky)+.22*(1.-L.key))*smoothstep(uCat,uCat*.35,length(vW.xz*vec2(1.,1.25)));a=clamp(a,0.,.8);if(uDbg==2){O=vec4(1.,0.,1.-a,1.);return;}O=uPap>=0.?vec4(vec3(uPap)*(1.-a),400.):vec4(0.,0.,0.,a);}}`;
// 杯子：薄壁玻璃
const FSG=HEAD+LIB+`in vec3 vW,vL,vN;in vec4 vA;flat in int vI;uniform sampler2D tI;vec4 vi0,vi1,vi2,vi3;vec3 R0,R1,R2;void inst(){ivec2 b=ivec2((vI&63)*7,vI>>6);vec3 a=texelFetch(tI,b,0).xyz,c=texelFetch(tI,b+ivec2(1,0),0).xyz,d=texelFetch(tI,b+ivec2(2,0),0).xyz;R0=cross(c,d);R1=cross(d,a);R2=cross(a,c);vi0=texelFetch(tI,b+ivec2(3,0),0);vi1=texelFetch(tI,b+ivec2(4,0),0);vi2=texelFetch(tI,b+ivec2(5,0),0);vi3=texelFetch(tI,b+ivec2(6,0),0);}out vec4 O;uniform sampler2D tScene;uniform float uSolidY;
void main(){vec3 N=normalize(vN);vec3 V=normalize(uEye-vW);float fl=dot(N,V);bool back=fl<0.;if(back)N=-N;float nv=clamp(dot(N,V),.001,.9999);vec3 R=reflect(-V,N);
 float F=.04+.96*pow(1.-nv,5.);vec2 uv=gl_FragCoord.xy/uRes;float so=smoothstep(uSolidY+.5,uSolidY-.35,vW.y);// 脚和底：实心
 vec3 sp=(envKey(R,.0)*1.+envRest(R,.0));
 if(so<.02){float edge=pow(1.-nv,3.2);float tr=1.-F-.38*edge;vec3 c=sp*F*(back?.55:1.);O=vec4(c,1.-clamp(tr*(back?1.:.985),0.,1.));return;}
 // 实心：真折射一次，穿到另一面近似
 vec3 T=refract(-V,N,.667);vec3 Nv=N;vec2 off=(mat2(1.)*vec2(dot(N,normalize(cross(vec3(0,1,0),V))),N.y))*(-.055)*(1.-nv*.6);vec3 sc=textureLod(tScene,uv+off*vec2(uRes.y/uRes.x,1.),0.).rgb;
 vec3 T2=normalize(refract(T,-normalize(vec3(-N.x,N.y*.3,-N.z)),1.5));if(dot(T2,T2)<.1)T2=T;vec3 ev=envRest(T2,.02)+envKey(T2,.02)*.6;float flt=smoothstep(.55,.9,abs(N.y))*smoothstep(1.2,.5,vL.y);float mixE=smoothstep(.75,.15,nv)*(1.-flt);sc=mix(sc,textureLod(tScene,uv,0.).rgb*vec3(.955,.965,.965),flt);
 vec3 c=mix(sc,ev,mixE*.72)*(1.-F)*mix(vec3(1.),vec3(.93,.965,.96),1.-nv)+sp*F;if(back){O=vec4(sp*F*.5,F*.5*so);return;}
 O=vec4(c*so,so);}`;
// 透明的层：果冻、酱、酒
const FSJ=HEAD+LIB+`in vec3 vW,vL,vN;in vec4 vA;flat in int vI;uniform sampler2D tI;vec4 vi0,vi1,vi2,vi3;vec3 R0,R1,R2;void inst(){ivec2 b=ivec2((vI&63)*7,vI>>6);vec3 a=texelFetch(tI,b,0).xyz,c=texelFetch(tI,b+ivec2(1,0),0).xyz,d=texelFetch(tI,b+ivec2(2,0),0).xyz;R0=cross(c,d);R1=cross(d,a);R2=cross(a,c);vi0=texelFetch(tI,b+ivec2(3,0),0);vi1=texelFetch(tI,b+ivec2(4,0),0);vi2=texelFetch(tI,b+ivec2(5,0),0);vi3=texelFetch(tI,b+ivec2(6,0),0);}out vec4 O;uniform sampler2D tScene;uniform float uFar;
void main(){inst();vec3 N=normalize(vN);vec3 V=normalize(uEye-vW);if(dot(N,V)<0.){if(vA.x<.5)discard;N=-N;}vec3 p=vL;float wall=1.-vA.x;vec4 a=nz(p*.9+vi1.w),b=nz(p*3.+vi1.w);if(vA.x>.5)N=normalize(N-(a.yzw*.05+b.yzw*.02)*vec3(1.,0.,1.));
 float nv=clamp(dot(N,V),.02,.9999);vec3 R=reflect(-V,N);float r=max(length(vW.xz),.05);vec2 nh=vW.xz/r;vec2 vh=-V.xz;float vl=max(length(vh),.05);float ch;
 if(vA.x>.5){float bq=dot(vW.xz,vh/vl),cq=dot(vW.xz,vW.xz)-vi2.z*vi2.z;ch=(-bq+sqrt(max(bq*bq-cq,0.)))/vl;if(V.y>.02)ch=min(ch,vi2.w/V.y);}else ch=2.*r*max(dot(nh,-vh/vl),0.)/vl;ch=min(ch,9.);
 vec2 uv=gl_FragCoord.xy/uRes;float me=distance(uEye,vW);vec2 off=vec2(dot(N,normalize(cross(vec3(0,1,0),V))),N.y)*-.012;vec4 sc=texture(tScene,uv+off);float d=sc.a-me;if(d<0.){sc=texture(tScene,uv);d=max(sc.a-me,0.);}
 float len=min(ch,d);vec4 q=ce(p*2.3+vi1.w),q2=ce(p*1.1+5.);float bub=smoothstep(.09,.05,q.x)*step(.80,q.z)*vi1.x;
 vec3 sg=vi0.rgb;vec3 T=exp(-sg*len);Li L=light(vW,N,1.,vec3(1.2)/(sg+.12));vec3 alb=exp(-sg*.55);float tur=1.-exp(-vi2.y*len);
 vec3 inn=alb*(L.E*.75+uBounce*.3)*tur;vec3 c=sc.rgb*T*(1.-tur)+inn*mix(T,vec3(1.),.55);
 c+=bub*.25*(envRest(R,.3));float F=.02+.98*pow(1.-nv,5.);if(wall<.5)c=c*(1.-F)+(envKey(R,.03)*L.key+envRest(R,.03)*(.3+.7*L.sky))*F*1.3;O=vec4(c,1.);}`;
const FSV=HEAD+`out vec2 vU;void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));vU=p;gl_Position=vec4(p*2.-1.,.99999,1.);}`;
const FSB=HEAD+LIB+`in vec2 vU;out vec4 O;uniform sampler2D tBg;uniform vec4 uBg;uniform vec3 uCamB;
void main(){vec2 p=(vU*2.-1.)*uBg.xy;p.y+=uCamB.x;float yaw=p.x,pit=p.y;vec2 uv=vec2(.5+yaw/6.2831853,.5-pit/PI);uv=(uv-vec2(.30,.10))/vec2(.40,.60);O=vec4(dc(texture(tBg,clamp(uv,.002,.998)).rgb)*uBg.z,400.);}`;
// 后景：按离焦虚化（圆光圈）
const FSD2=HEAD+`in vec2 vU;out vec4 O;uniform sampler2D tA;uniform vec2 uPx;uniform float uFoc,uK;void main(){vec4 m=texture(tA,vU);float cm=m.a>399.?1.5:clamp(abs(m.a-uFoc)/max(m.a,1.)*uK,0.,uK*.55);vec3 c=m.rgb;float w=1.;for(int i=1;i<44;i++){float f=sqrt(float(i)/44.),a=float(i)*2.39996;vec2 d=vec2(cos(a),sin(a))*f;vec4 t=texture(tA,vU+d*uPx*max(cm,1.));float ct=clamp(abs(t.a-uFoc)/max(t.a,1.)*uK,0.,uK*.55);if(t.a>399.)ct=cm;float k=smoothstep(-1.5,1.5,ct-f*cm+.5);k*=1.+.6*smoothstep(1.,4.,max(t.r,t.g));c+=t.rgb*k;w+=k;}O=vec4(c/w,400.);}`;
const FSCP=HEAD+`in vec2 vU;out vec4 O;uniform sampler2D tA;void main(){O=vec4(texture(tA,vU).rgb,400.);}`;
const FSC=HEAD+`in vec2 vU;out vec4 O;uniform sampler2D tA,tB;uniform float uK;void main(){vec4 a=texture(tA,vU),b=texture(tB,vU);O=mix(b,a,uK);}`;
const FSDN=HEAD+`in vec2 vU;out vec4 O;uniform sampler2D tA;uniform vec2 uPx;uniform float uT;void main(){vec3 c=vec3(0);for(int j=-1;j<=1;j+=2)for(int i=-1;i<=1;i+=2)c+=texture(tA,vU+vec2(i,j)*uPx).rgb;c*=.25;if(uT>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(uT,uT*2.5,l);c=min(c,vec3(6.));}O=vec4(c,1.);}`;
const FSUP=HEAD+`in vec2 vU;out vec4 O;uniform sampler2D tA;uniform vec2 uPx;uniform float uK;void main(){vec3 c=texture(tA,vU).rgb*4.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++)if(i!=0||j!=0)c+=texture(tA,vU+vec2(i,j)*uPx).rgb*((i==0||j==0)?2.:1.);O=vec4(c/16.*uK,1.);}`;
const FSO=HEAD+`in vec2 vU;out vec4 O;uniform sampler2D tA,tB;uniform float uExp,uBl,uCut,uSeed,uRaw;uniform vec2 uRes;
uniform float uWarm;
vec3 tone(vec3 x_i){vec3 x=x_i;x*=uExp;x=mat3(.842479,.0423283,.0423757,.0784336,.878469,.0784337,.0792237,.0791661,.879143)*x;x=clamp((log2(max(x,1e-6))+12.47393)/16.5,0.,1.);vec3 x2=x*x,x4=x2*x2;x=15.5*x4*x2-40.14*x4*x+31.96*x4-6.868*x2*x+.4298*x2+.1191*x-.00232;
 float l=dot(x,vec3(.2126,.7152,.0722));x=pow(max(x,0.),vec3(1.12,1.13,1.14));x=l+1.34*(x-l);x=mat3(1.19688,-.0528968,-.0529716,-.0980209,1.1519,-.0980434,-.0990297,-.0989611,1.15107)*x;return pow(clamp(x,0.,1.),vec3(2.2));}
uniform vec2 uFx;uniform float uHs;float lu(vec2 u){vec3 c=tone(texture(tA,u).rgb);return sqrt(dot(c,vec3(.299,.587,.114)));}
vec3 fx(vec2 u){// 一次性磨边（动的时候用）
 float m=lu(u),n=lu(u+vec2(0,uFx.y)),s=lu(u-vec2(0,uFx.y)),e=lu(u+vec2(uFx.x,0)),w=lu(u-vec2(uFx.x,0));float mx=max(m,max(max(n,s),max(e,w))),mn=min(m,min(min(n,s),min(e,w))),r=mx-mn;if(r<max(.035,mx*.09))return tone(texture(tA,u).rgb);
 float ne=lu(u+uFx),sw=lu(u-uFx),nw=lu(u+vec2(-uFx.x,uFx.y)),se=lu(u+vec2(uFx.x,-uFx.y));vec2 d=vec2(-((nw+ne)-(sw+se)),((nw+sw)-(ne+se)));float k=1./(min(abs(d.x),abs(d.y))+max((nw+ne+sw+se)*.03125,.0078));d=clamp(d*k,-6.,6.)*uFx;
 vec3 a=.5*(tone(texture(tA,u+d*(1./3.-.5)).rgb)+tone(texture(tA,u+d*(2./3.-.5)).rgb));vec3 b=a*.5+.25*(tone(texture(tA,u-d*.5).rgb)+tone(texture(tA,u+d*.5).rgb));float l=sqrt(dot(b,vec3(.299,.587,.114)));return l<mn||l>mx?a:b;}
void main(){vec4 a=texture(tA,vU);if(uRaw>0.){O=vec4(clamp(a.rgb*uRaw,0.,1.),1.);return;}vec3 c=a.rgb;vec3 bl=texture(tB,vU).rgb*uBl;if(uFx.x>0.){float k=uHs>.5?a.a:1.;vec3 y=tone(c+bl);c=mix(y,max(fx(vU)+y-tone(c),0.),k);}else c=tone(c+bl);c=mix(c*12.92,1.055*pow(max(c,vec3(.0031308)),vec3(1./2.4))-.055,step(.0031308,c));{vec2 v=(vU-.5)*vec2(.9,1.);c*=1.-dot(v,v)*.42*uWarm;c=mix(c,c*c*(3.-2.*c),.10);}float g=fract(sin(dot(gl_FragCoord.xy+uSeed,vec2(12.9898,78.233)))*43758.5453);c+=(g-.5)/255.;O=vec4(c,1.);if(uCut>.5)O=vec4(c*clamp(a.a,0.,1.),clamp(a.a,0.,1.));}`;
Object.assign(P,{SH:{FSD2,FSCP,VS,VSD,FSD,VSP,FSP,FS,FSG,FSJ,FSV,FSB,FSC,FSDN,FSUP,FSO}});
})();
