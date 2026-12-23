// 珐琅瓷画：颜色满、边干净、高光收成小亮点、杯口描金。1 釉彩  2 掐丝描金
(()=>{const P=window.P,r=P.r,gl=r.gl,H=P.画法.H,wet=P.wet;
P.FINE=H+`uniform sampler2D tL,tLb,tGl,tGc,tHc,tHf,tBg;uniform float uPx,uNt,uAo,uHw,uSt,uBg,uDr;uniform vec3 uVd,uPaper,uGlow;uniform vec2 uGc;uniform vec4 uPl;uniform float uPa;
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
vec3 gold(float t,vec2 px){float s=.5+.5*sin(t*6.2832+px.x*.013+px.y*.017);vec3 a=vec3(.36,.205,.055),b=vec3(.80,.52,.17),c=vec3(1.,.90,.62);return mix(mix(a,b,smoothstep(0.,.55,s)),c,smoothstep(.62,1.,s));}
void main(){vec2 px=vU*uR/uPx,e=uPx/uR;vec4 P0=texture(tP,vU);float in0=step(.5,P0.w),pl=step(.5,1.-abs(P0.w-999.)),rg=step(.5,1.-abs(P0.w-998.));vec4 a4=texture(tA,vU);vec4 lb=texture(tLb,vU),l=texture(tL,vU);
 if(uHw>.001){vec4 f=texture(tHf,vU),c=texture(tHc,vU);float dd=max(abs(lb.r-f.r)/(f.r+.04),abs(lb.b-f.b)*1.4);lb+=(c-f)*uHw*exp(-dd*dd*26.);}
 float E=mix(lb.r,l.r/.6,.30*(1.-uHw)),occ=mix(lb.b,l.b,.35),dS=l.g*2.;vec3 N=normalize(P0.xyz+1e-5);float nv=clamp(dot(N,uVd),0.,1.);
 vec3 bg=uBg>.5?lin(texture(tBg,vU).rgb):lin(uPaper);if(uAo<.5&&uDr>.5){vec2 gq=(vU-uGc)*vec2(uR.x/uR.y,1.);float g=dot(gq,gq);bg+=uGlow*(exp(-g*17.)*.90+exp(-g*6.5)*.10)*smoothstep(-.02,.30,vU.y);}
 /* 俯着看的时候，黑桌面上有一团很淡的光，东西才落得了地 */if(uPa<0.){vec2 q=(vU-uPl.xy)/uPl.zw;bg*=1.+vec3(.86,1.,.97)*uPa*exp(-dot(q,q)*3.2);}if(uPa>0.){vec2 q=(vU-uPl.xy)/uPl.zw;bg+=vec3(1.,.93,.88)*uPa*exp(-dot(q,q)*2.0);}
 // 台面上的影：贴着盘子深，往外散
 float sh=(1.-in0)*clamp(1.-lb.b,0.,1.);vec3 col=bg*mix(vec3(1.),uNt>.5?vec3(.06,.10,.09):vec3(.70,.60,.63),smoothstep(.06,.80,sh)*(uNt>.5?.9:.80));float al=smoothstep(.02,.75,sh)*.55;
 if(in0>.5){vec3 c=lin(a4.rgb);float L=lu(c);float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),sat=(mx-mn)/max(mx,.001),wh=smoothstep(.34,.10,sat)*smoothstep(.42,.72,mx);c=pow(max(c,0.),vec3(mix(.76,1.,wh)));L=lu(c);c=max(mix(vec3(L),c,1.0+.34*(1.-wh)),0.);
  float lit=smoothstep(.04,.50,E);
  float dk=smoothstep(.0,.42,mx);vec3 sd=c*mix(vec3(.42,.30,.44),c/max(mx,.05),.55)*.78,md=c*1.10,hi=mix(c,vec3(1.,.965,.92),(.10+.10*sat)*mix(.10,1.,dk))*1.16;
  {vec3 hu=c/max(mx,.05);sd=mix(sd,vec3(.60,.42,.46)*mix(vec3(1.),hu*hu,.8),wh);md=mix(md,vec3(.94,.87,.86)*mix(vec3(1.),hu,.9),wh);hi=mix(hi,vec3(1.03,1.005,.98)*mix(vec3(1.),hu,.7),wh);}
  vec3 q=mix(sd,md,smoothstep(.02,.58,lit));q=mix(q,hi,smoothstep(.52,1.,lit));q*=mix(mix(vec3(.58,.38,.44),vec3(.80,.64,.68),wh),vec3(1.),smoothstep(.08,.70,occ));
  // 透出来的暖边 + 一圈瓷光
  float fr=pow(1.-nv,3.2);q+=c*vec3(1.15,.62,.55)*pow(1.-nv,1.6)*.16*(1.-wh)*lit;q=mix(q,vec3(.98,.95,1.),fr*mix(.035,.10,dk)*smoothstep(.15,.7,occ));
  // 高光：小、亮、边利落
  float h1=smoothstep(.05,.20,dS),h2=smoothstep(.20,.36,dS);q=mix(q,mix(c*1.25,vec3(1.),mix(.12,.45,dk)),h1*.26);q=mix(q,vec3(1.,.992,.97),h2*.90);
  if(pl>.5){vec3 pw=uNt>.5?vec3(.006,.022,.016):mix(vec3(.70,.61,.70),vec3(1.,.985,.97),smoothstep(.0,.8,lit)*smoothstep(.05,.7,occ));vec3 art=lin(a4.rgb/max(a4.a,.02));q=mix(pw,art*(uNt>.5?1.:mix(.62,1.06,lit*smoothstep(.05,.7,occ))),a4.a);q=mix(q,vec3(1.,.99,.97),smoothstep(.30,.75,dS)*(uNt>.5?.10:.30));if(uNt>.5)q=mix(q,q+vec3(.02,.075,.055),1.);}
  if(rg>.5){float t=dot(N,normalize(vec3(-.35,.75,.45)));q=mix(mix(vec3(.26,.135,.03),vec3(.78,.50,.16),smoothstep(-.3,.5,t)),vec3(1.,.93,.70),smoothstep(.55,.95,t));}
 bool jl=a4.a<.76&&pl<.5;if(jl){vec3 t=lin(a4.rgb);float fh=step(.575,a4.a),ca=clamp((a4.a-.40-fh*.20)/.15,0.,1.);bool nt=uDr>.5&&uDr<1.5;
   // 一杯果冻是块透镜：正中间直直看穿到背后，两侧把旁边的灯（白天是两边的暗）折进来，底下聚一弯光
   vec3 rt=normalize(vec3(uVd.z,0.,-uVd.x)+1e-5);float x=dot(N,rt),ax=abs(x);vec3 bk;
   if(nt){float ed=pow(smoothstep(.02,1.,ax),2.4)*(x>0.?.60:.46),st=exp(-pow((x+.50)/.20,2.))*.16+exp(-pow((x-.64)/.13,2.))*.12;bk=vec3(1.,.945,.88)*(mix(.12,mix(.15,.50,smoothstep(.10,.55,1.-min(t.r,min(t.g,t.b))/max(.02,max(t.r,max(t.g,t.b))))),smoothstep(.10,.70,lu(t)))+1.02*ed+st+ca*.95)+uGlow*3.;bk*=mix(1.,.80,ed);bk*=mix(1.,.62,ed*smoothstep(.42,.80,min(t.r,min(t.g,t.b))/max(.02,max(t.r,max(t.g,t.b)))));float pf=smoothstep(.42,.80,min(t.r,min(t.g,t.b))/max(.02,max(t.r,max(t.g,t.b))));/* 浅色的冻：颜色要浓一点、中间沉下去，边上才亮 */bk*=mix(vec3(1.),vec3(1.,1.04,1.10)*(1.42+.10*smoothstep(-.05,1.,ax)),pf*.9);t=max(mix(vec3(lu(t)),t,1.18),0.);{float M=max(.02,max(t.r,max(t.g,t.b)));t=mix(t,M*pow(t/M,vec3(3.1)),pf*(.95-.25*smoothstep(.3,1.,ax)));}t=mix(t,t*t/max(.05,max(t.r,max(t.g,t.b))),ed*.55);}
   else{/* 白天也要有深浅：背光那边沉下去、颜色更浓，迎光那边一道亮，底下聚光 */bk=mix(vec3(1.02,1.01,.995),vec3(.50,.485,.49),smoothstep(.50,.985,ax)*.85)*(1.+ca*.30);bk*=mix(1.,.76,smoothstep(.05,.95,x));bk+=vec3(.10,.10,.095)*exp(-pow((x+.44)/.13,2.));float dd=.30+.45*smoothstep(-.1,.95,x);t=max(mix(vec3(lu(t)),t,1.16),0.);t=mix(t,t*t/max(.05,max(t.r,max(t.g,t.b))),dd);}
   q=t*bk;if(fh>.5)q=t*(nt?(.34+.55*smoothstep(.1,.9,ax)+ca*.5):(.95-.22*smoothstep(.6,.98,ax)));q+=t*lit*(nt?.055:.02);q*=mix(.70,1.,smoothstep(.03,.45,occ));q=mix(q,vec3(1.),smoothstep(.10,.30,dS)*.75*(1.-smoothstep(.5,.8,N.y)));
   // 顶面：看得见里头；平着看才映一点周围
   if(N.y>.6){float F=.03+.26*pow(1.-nv,5.);vec3 R=reflect(-uVd,N);float hk=smoothstep(.55,.95,dot(R,normalize(vec3(-.38,.74,-.55))));vec3 ev=nt?vec3(1.,.95,.90)*(.030+.16*hk):vec3(.97,.965,.96);q=t*(nt?mix(.46,.80,nv):.98)*mix(nt?.26:.62,1.,smoothstep(.08,.85,occ));q=mix(q,ev,F*mix(.4,1.,smoothstep(.1,.8,occ)));q+=vec3(1.)*smoothstep(.20,.42,dS)*smoothstep(.25,.6,nv)*.18;}}
 if(uDr>0.&&!jl){vec3 kd=normalize(uDr>1.5?vec3(-.78,.50,.38):vec3(-.34,.80,.48));float k=smoothstep(-.42,.80,dot(N,kd))*mix(.35,1.,smoothstep(.05,.6,occ));vec3 lo=uDr>1.5?vec3(.50,.40,.42):vec3(.10,.062,.066);q*=mix(lo,uDr>1.5?vec3(1.10,1.07,1.02):vec3(1.28,1.20,1.10),k);float rk=pow(1.-nv,2.2)*smoothstep(-.1,.7,dot(N,normalize(vec3(.80,.25,-.50))));q+=vec3(1.,.90,.80)*rk*(uDr>1.5?.10:.34);}
 // 果子：光从迎光面钻进去，从背光那侧透出来；切开的面湿润、颜色是饱的
 if(a4.a>.91&&a4.a<.985&&pl<.5&&!jl){float sk=1.-step(.945,a4.a),ch=step(.927,a4.a)*sk,ci=(1.-sk)*(1.-step(.9625,a4.a));vec3 a=lin(a4.rgb);float nt=step(.5,uDr)*step(uDr,1.5);a=mix(pow(a,vec3(.80))*1.04,a,nt);vec3 kd=normalize(mix(vec3(-.44,.70,.56),vec3(-.38,.74,.55),nt)),R=reflect(-uVd,N);
  float nd=dot(N,kd),sh2=mix(smoothstep(.02,.42,E),1.,.25),ao=smoothstep(.02,.60,occ),w=clamp((nd+.40)/1.40,0.,1.);float L=w*mix(.40,1.,sh2)*mix(.40,1.,ao);
  float back=smoothstep(-.10,.95,dot(N,normalize(vec3(.46,-.60,.48)))),ed=pow(1.-nv,1.6);vec3 dp=pow(max(a,1e-4),vec3(1.38)),gl=pow(max(a,1e-4),vec3(.80));
  if(a4.a<.9157){// 糖：细的琥珀玻璃，边上透亮、里头深，处处是小亮点
   vec3 am=pow(max(a,1e-4),vec3(.70)),de=pow(max(a,1e-4),vec3(1.25));float r1=pow(1.-nv,1.1);q=mix(de*mix(.66,.42,nt),am*mix(.98,.98,nt),clamp(r1*.85+back*.35+L*.20,0.,1.));float hk=dot(R,kd);q=mix(q,vec3(1.,.985,.95),smoothstep(.84,.95,hk)*mix(.60,.85,nt));q+=vec3(1.,.93,.82)*smoothstep(.72,.93,dot(R,normalize(vec3(.85,.30,.10))))*mix(.12,.42,nt);}
  else if(sk>.5){float tr=mix(1.,.30,ch);q=dp*mix(.62,.20,nt)+a*L*mix(.62,.66,nt)+gl*back*mix(.34,.74,nt)*tr*mix(.45,1.,ao);q*=mix(1.,mix(.80,.66,nt),ed*(1.-back*tr));q+=gl*vec3(1.,.9,.75)*pow(1.-nv,3.)*back*.35*tr;
   vec3 u1=normalize(cross(vec3(0.,1.,0.),kd)),u2=cross(kd,u1);float hk=dot(R,kd),f=.04+.5*pow(1.-nv,4.)*step(.02,dot(N,uVd));vec2 wq=vec2(dot(R,u1),dot(R,u2)+.10*dot(R,u1));/* 一扇窗：竖长、上实下虚 */float win=smoothstep(.150,.118,abs(wq.x))*smoothstep(.30,.24,abs(wq.y))*step(0.,hk)*mix(.55,1.,smoothstep(-.26,.24,wq.y));float mt=smoothstep(.0,.25,dS);q=mix(q,vec3(1.,.99,.965),win*mix(.55,.70,nt)*sh2*mix(.30,1.,mt));q+=vec3(1.,.97,.93)*smoothstep(.55,.97,hk)*.055*sh2;{vec3 k2=normalize(vec3(.92,.10,-.05));vec2 w2=vec2(dot(R,normalize(cross(vec3(0.,1.,0.),k2))),R.y-.12);q+=vec3(1.,.95,.88)*smoothstep(.10,.05,abs(w2.x))*smoothstep(.55,.25,abs(w2.y))*step(0.,dot(R,k2))*.20;}q+=vec3(.95,.96,1.)*f*mix(.10,.07,nt);}
  else{vec3 lo=mix(dp*vec3(.80,.68,.66),dp*vec3(.30,.225,.21),nt),mi=mix(a*.90,a*vec3(.62,.565,.53),nt),hi=mix(a*1.02,a*vec3(1.08,1.03,.96),nt);q=mix(lo,mi,smoothstep(.03,.48,L));q=mix(q,hi,smoothstep(.38,.95,L));q+=gl*back*mix(.10,.16,nt)*(1.+ci*1.1);q+=gl*vec3(1.,.86,.70)*ed*mix(.02,.20,nt);
   q*=mix(1.,mix(.84,1.,nt),ed);float g=smoothstep(.05,.42,dS);float fl=smoothstep(.55,.95,N.y);q=mix(q,mix(min(a*1.5+.06,1.),vec3(1.,.985,.96),.50),g*mix(.42,.50,nt)*mix(1.,.38,fl));q+=vec3(1.,.98,.95)*smoothstep(.86,.985,dot(R,kd))*mix(.12,.15,nt)*sh2*mix(1.,.45,fl);}}
  // 烤出来的：不反光，颜色是闷的；光只在鼓起来的地方亮一点，暗处偏暖
 if(a4.a>=.985&&a4.a<.9945&&pl<.5&&!jl){vec3 a=lin(a4.rgb);float nt=step(.5,uDr)*step(uDr,1.5);a=mix(pow(a,vec3(.80))*1.04,a,nt);vec3 kd=normalize(mix(vec3(-.46,.66,.60),vec3(-.40,.74,.54),nt));float sh2=mix(smoothstep(.02,.44,E),1.,.18),ao=smoothstep(.02,.72,occ),w=clamp((dot(N,kd)+.30)/1.30,0.,1.);float L=w*mix(.34,1.,sh2)*mix(.35,1.,ao);
  vec3 dp=pow(max(a,1e-4),vec3(1.22,1.34,1.42)),lo=mix(dp*vec3(.66,.58,.56),dp*vec3(.21,.155,.135),nt),mi=mix(a*vec3(.86,.83,.81),a*vec3(.56,.52,.48),nt),hi=mix(a*vec3(.99,.98,.965),a*vec3(1.03,.985,.92),nt);q=mix(lo,mi,smoothstep(.02,.45,L));q=mix(q,hi,smoothstep(.36,.95,L));q+=a*vec3(1.,.88,.74)*pow(1.-nv,2.4)*smoothstep(-.2,.8,dot(N,normalize(vec3(.78,.28,-.50))))*mix(.05,.30,nt);q+=vec3(1.,.97,.93)*smoothstep(.10,.60,dS)*mix(.05,.07,nt);}
  // 调过温的巧克力：缎面，一道宽而软的光滑过去，底色始终是满的
 if(a4.a>=.9945&&a4.a<.9982&&pl<.5&&!jl){vec3 a=lin(a4.rgb);float nt=step(.5,uDr)*step(uDr,1.5);a=max(a,mix(vec3(.078,.036,.021),vec3(.066,.029,.016),nt));/* 白天的黑巧克力是深棕，不是墨 */float mxa=max(a.r,max(a.g,a.b));vec3 kd=normalize(mix(vec3(-.44,.66,.62),vec3(-.40,.70,.58),nt)),R=reflect(-uVd,N);float sh2=mix(smoothstep(.02,.44,E),1.,.22),ao=smoothstep(.02,.68,occ),w=clamp((dot(N,kd)+.32)/1.32,0.,1.),L=w*mix(.36,1.,sh2)*mix(.38,1.,ao);vec3 dp=pow(max(a,1e-4),vec3(1.20,1.28,1.32));
  q=mix(mix(dp*.62,dp*.24,nt),mix(a*.84,a*.58,nt),smoothstep(.02,.46,L));q=mix(q,mix(a*.98,a*vec3(1.02,.985,.94),nt),smoothstep(.36,.95,L));float hk=dot(R,kd);vec3 tn=mix(vec3(1.,.97,.93),a/max(mxa,.04),mix(.38,.74,smoothstep(.22,.07,mxa)));
  {float bd=.5+.5*sin((vU.y*uR.y/uR.x*1.1+vU.x*.8)*9.+N.x*4.);/* 平的片子上，光也是有一道没一道 */q*=mix(1.,.86+.22*bd,.8);q+=tn*pow(bd,5.)*smoothstep(.02,.5,L)*mix(.020,.075,smoothstep(.1,.7,mxa));}q+=tn*(smoothstep(.45,.98,hk)*mix(.030,.060,mxa)+smoothstep(.90,.985,hk)*mix(.10,.16,mxa))*sh2*mix(.8,1.,nt);q+=tn*smoothstep(.84,.97,dot(R,normalize(vec3(.88,.22,-.05))))*mix(.03,.085,nt);q+=tn*pow(1.-nv,4.)*mix(.02,.07,nt)*mix(.35,1.,smoothstep(.05,.30,mxa));}
  // 金银：自己没颜色，全靠映东西，亮的很亮、暗的很暗
 if(a4.a>.765&&a4.a<.79&&pl<.5&&!jl){vec3 a=lin(a4.rgb),R=reflect(-uVd,N);float nt=step(.5,uDr)*step(uDr,1.5);vec3 kd=normalize(vec3(-.40,.72,.56));float hk=dot(R,kd),e=smoothstep(.30,.95,hk)*.38+smoothstep(.86,.97,hk)*1.05+smoothstep(.80,.96,dot(R,normalize(vec3(.90,.20,-.10))))*.55+smoothstep(-.1,.9,R.y)*.10+mix(.42*smoothstep(-.6,.8,R.z+R.x*.4),.07+.62*pow(.5+.5*sin((vU.y*uR.y/uR.x*1.25+vU.x*.55)*17.+N.x*5.+N.y*3.),3.),nt);e*=mix(.45,1.,smoothstep(.03,.6,occ));q=pow(a,vec3(1.10))*(e+.03)+vec3(1.,.96,.88)*smoothstep(.93,.985,hk)*.22;}
  // 奶做的东西：光钻得进去，暗处是暖的、不发黑，明暗交界很宽
 if(a4.a>.79&&a4.a<.91&&pl<.5&&!jl){float sb=1.-step(.835,a4.a);vec3 a=lin(a4.rgb/1.);float nt=step(.5,uDr)*step(uDr,1.5);vec3 kd=normalize(mix(vec3(-.42,.72,.55),vec3(-.36,.78,.50),nt));float w=clamp((dot(N,kd)+.62)/1.62,0.,1.);w=w*w*(3.-2.*w)*.55+w*.45;float sh2=mix(smoothstep(.02,.42,E),1.,.22),ao=smoothstep(.02,.62,occ);float L=w*mix(.42,1.,sh2)*mix(.45,1.,ao);
  float sa=(max(a.r,max(a.g,a.b))-min(a.r,min(a.g,a.b)))/max(.02,max(a.r,max(a.g,a.b)));a=mix(a,vec3(lu(a)),.10*sa);
  vec3 deep=pow(max(a,1e-4),vec3(1.32,1.42,1.45)),lo=mix(deep*vec3(.70,.57,.54),deep*vec3(.20,.155,.140),nt),mi=mix(pow(a,vec3(1.12))*vec3(.90,.83,.81),a*vec3(.585,.545,.505),nt),hi=mix(min(a*1.02+.015,1.),a*vec3(1.07,1.04,.98),nt);
  q=mix(lo,mi,smoothstep(.04,.50,L));q=mix(q,hi,smoothstep(.36,.96,L));
  float bk=pow(1.-nv,2.2)*smoothstep(-.2,.8,dot(N,normalize(vec3(.75,.30,-.55))));q+=a*vec3(1.,.82,.70)*bk*mix(.10,.46,nt);
  q+=mix(vec3(1.,.985,.96),a,.35)*smoothstep(.50,.96,dot(reflect(-uVd,N),kd))*mix(.055,.085,nt)*sh2;float g1=smoothstep(.04,.40,dS)*smoothstep(.12,.55,nv);q=mix(q,mix(vec3(1.,.985,.96),min(a*1.6+.30,1.),sb*.6),g1*mix(.24,.30,nt)*(1.-.62*sb));}
  // 白天的馅：圆的，左边亮、右边暗，暗的那边暖一点
  if(uDr>1.5&&pl<.5&&!jl&&P0.w>999.5&&N.y<.62){vec3 rt=normalize(vec3(uVd.z,0.,-uVd.x)+1e-5);float x=dot(N,rt),k=mix(1.,.66,smoothstep(-.05,1.,x))*mix(1.,.86,smoothstep(.45,1.,-x));q*=pow(vec3(k),vec3(.86,1.05,1.12));q+=q*.10*exp(-pow((x+.42)/.20,2.));}
  // 白天：浅色的东西边上要沉一点，不然化在白纸里
  if(uDr>1.5&&pl<.5&&!jl){float wl=smoothstep(.45,.85,lu(q));q*=mix(vec3(1.),vec3(.80,.775,.77),wl*pow(1.-nv,1.25)*.85);}
  col=q;al=1.;}
 // 线
 float e1=0.,dm=0.;vec2 dl=(uSt>1.5?.62:.40)*e;for(int i=0;i<4;i++){float an=float(i)*.7853982;vec2 o=vec2(cos(an),sin(an))*dl;vec4 p=texture(tP,vU+o),q=texture(tP,vU-o);e1+=step(.5,abs(p.w-q.w))*(1.-step(997.5,max(p.w,q.w))*step(max(p.w,q.w),999.5)*.75);dm=max(dm,(1.-dot(p.xyz,q.xyz))*step(.5,p.w)*step(.5,q.w));}e1=smoothstep(0.,.75,e1/4.);float e2=smoothstep(.35,1.0,dm);
 vec3 gd=gold(dot(N.xy,vec2(.7,.9)),px);
 if(uSt>1.5){col=mix(col,gd,clamp(e1+e2*.55*(1.-pl),0.,1.)*.96);al=max(al,e1);}else{vec3 lc=lin(a4.rgb);lc=mix(lc*lc*.55,vec3(.42,.30,.36),smoothstep(.55,.9,lu(lc)));col=mix(col,lc,clamp(e1*.10+e2*.04,0.,1.)*in0);}
 col=pow(clamp(col,0.,1.),vec3(1./2.2));col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/200.;O=vec4(col,uAo>.5?al:1.);}`;
wet.addFine=()=>{wet.pf=r.prog(P.SH.FSV,P.FINE,'fine')};
})();
