// 芭菲卡：一张对折的厚棉纸。水彩是照这一杯现画的，底下是他写的那一段（稿里的 他写的）
// P.卡(m) 出一张纸面；P.立卡 立在桌上；P.拿卡 拿近了看
(()=>{const P=window.P,{S}=P,r=P.r;const W=1200,H=1720;
const F={中:p=>`${p}px 'Hua-zhuque','DwCjk-sypx','Songti SC',serif`,刊:p=>`${p}px 'Hua-bodoni'`,手:p=>`${p}px 'Hua-shou','Hua-zhuque','DwCjk-sypx',serif`};
const 齐=async m=>{字量.clear();await Promise.all([document.fonts.load(F.中(40),(m.名||'')+(m.他写的||'')+'。'),document.fonts.load(F.手(40),(m.他写的||'')+'，。'),document.fonts.load(F.刊(40),m.法文||'A')])};
const 新=(w=W,h=H)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.imageSmoothingQuality='high';return[c,x]};
const 字=(x,t,X,Y,f,c,sp=0,al='left')=>{x.font=f;x.fillStyle=c;x.letterSpacing=sp+'px';x.textAlign=al;x.fillText(t,X,Y);x.letterSpacing='0px'};
const 宽=(x,t,f,sp=0)=>{x.font=f;x.letterSpacing=sp+'px';const m=x.measureText(t);x.letterSpacing='0px';return m};
// 花体的字会甩出自己的格子：量真的墨
const 墨=(x,t,f)=>{const m=宽(x,t,f);x.textAlign='left';return{l:-m.actualBoundingBoxLeft,r:m.actualBoundingBoxRight,t:-m.actualBoundingBoxAscent,b:m.actualBoundingBoxDescent,w:m.width}};
// 这一杯的样子。滤：哪些东西不画
const 杯图=(w,h,o)=>{const dd=o.dd||95,cam=P.camera({t:[o.x||0,o.c,0],yaw:0,pit:o.pit??.10,d:dd,fov:2*Math.atan(o.hh/2/dd),near:20,ox:o.ox||0,oy:o.oy||0},w,h);P.build();const ob=P.cupObs(0,null).filter(q=>q.k!==24&&!(o.滤&&o.滤(q)));r.catR=17;const yw=r.yaw;r.yaw=0;r.solidY=S.glass.y0+S.gy;const dr=P.wet.drama;P.wet.drama=o.night?1:0;const c=P.wet.shot(ob,cam,w,h,{px:h/o.hh*.060,night:o.night,alpha:1,n:o.n||24,ps:.72,vis:o.vis});P.wet.drama=dr;r.yaw=yw;c.点=(X,Y,Z=0)=>{const p=P.M.pt(cam.vp,[X,Y,Z]);return[(p[0]*.5+.5)*w,(.5-p[1]*.5)*h]};return c};
// ———— 水彩：把真的那一杯画到纸上 ————
const WC=P.画法.H+`uniform float uPx;uniform vec3 uPaper;
float idE(vec2 u,float w){vec2 d=w/uR;float e=0.,c=texture(tP,u).w;for(int i=0;i<8;i++){float a=float(i)*.7853982;vec2 o=vec2(cos(a),sin(a))*d;e+=step(.5,abs(texture(tP,u+o).w-c));}return e/8.;}
float nE(vec2 u,float w){vec2 d=w/uR;float e=0.;for(int i=0;i<4;i++){float a=float(i)*.7853982;vec2 o=vec2(cos(a),sin(a))*d;vec4 p=texture(tG,u+o),q=texture(tG,u-o);e=max(e,smoothstep(.55,1.2,1.-dot(p.xyz,q.xyz))*step(.5,texture(tP,u).w));}return e;}
void main(){vec2 px=vU*uR/uPx;
 vec2 wa=vec2(fb(px/34.),fb(px/34.+7.))*1.5+vec2(fb(px/10.),fb(px/10.+3.))*.6,wl=vec2(fb(px/52.+20.),fb(px/52.+27.))*1.2+vec2(fb(px/13.+22.),fb(px/13.+25.))*.4;
 vec2 u=vU+wa*uPx/uR,ul=vU+wl*uPx/uR;vec4 P0=texture(tP,u);float on=step(.5,P0.w);vec3 c=texture(tA,u).rgb,bl=texture(tB,u).rgb;
 float g1=fb(px/2.8),g2=nz(vec3(px/1.1,9.)),pap=g1*.5+g2*.5,n1=fb(px/60.+2.),n2=fb(px/19.+5.),n3=fb(px/7.+8.);
 float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),sat=(mx-mn)/max(mx,.03),L=lu(c);
 // 本色 → 颜料厚薄。亮面让水化开，露出纸
 vec3 d=-log(clamp(c,.02,.995));float gl=(1.-on);// 玻璃：只留一点蓝灰的水
 d=mix(d,vec3(.80,.74,.62)*pow(clamp(1.-L,0.,1.),1.35)*.62,gl*smoothstep(.35,.10,sat));
 float t=L+n2*.10+n3*.05,k=.80+.16*smoothstep(.52,.44,t)+.20*smoothstep(.27,.20,t);d*=k;
 float hi=smoothstep(.60,.90,mx+n2*.05)*smoothstep(.55,.12,sat);d*=1.-hi*.55;
 // 水迹：一块浓一块淡，淡的地方边上起一道硬痕
 float w=n1*.62+n2*.38,rg=1.-smoothstep(0.,.055,abs(w-.08));d*=1.+w*.62;d*=1.+rg*.13*(.4+sat);
 // 边上积色，离边一点又浅
 float e1=idE(u,2.1*uPx),e2=idE(u,5.5*uPx);d*=1.+on*(smoothstep(.0,.55,e1)*.42-smoothstep(.0,.5,e2)*(1.-smoothstep(0.,.4,e1))*.20);
 vec2 q=1.3*uPx/uR;vec3 gx=texture(tA,u+vec2(q.x,0.)).rgb-texture(tA,u-vec2(q.x,0.)).rgb,gy=texture(tA,u+vec2(0.,q.y)).rgb-texture(tA,u-vec2(0.,q.y)).rgb;float gr=sqrt(dot(gx,gx)+dot(gy,gy));d*=1.+smoothstep(.10,.50,gr)*.30*on;
 // 颜料颗粒落在纸窝里
 d*=1.+pap*(.26+.30*smoothstep(.2,1.2,max(d.r,max(d.g,d.b))));
 // 两笔之间漏一线白
 float gap=smoothstep(.12,.40,e1)*smoothstep(.10,.34,n2+.06);d*=1.-gap*.55*on;
 // 颜色往外洇一点
 vec3 db=-log(clamp(bl,.03,.995));d+=db*gl*.10*smoothstep(.0,.6,n1+.3);
 vec3 col=exp(-max(d,0.));float l2=lu(col);col=mix(vec3(l2),col,1.10);
 // 铅笔：细，断断续续，颜色跟着东西走
 float ln=max(smoothstep(.10,.62,idE(ul,(.62+.35*n2)*uPx)),nE(ul,.9*uPx)*.42),br=smoothstep(-.45,.10,fb(px/20.+12.)+.16)*(.55+.45*smoothstep(-.5,.5,g2));vec3 hu=texture(tB,ul).rgb,pen=mix(vec3(.36,.29,.27),pow(clamp(hu,.03,1.),vec3(1.6))*.55,.50);col=mix(col,col*pen*1.1+pen*.08,ln*br*.60);
 col*=uPaper;O=vec4(clamp(col,0.,1.),1.);}`;let 水程=null;
const 水彩=(w,h,o)=>{const cam=P.camera({t:[o.x||0,o.c,0],yaw:0,pit:o.pit??.12,d:95,fov:2*Math.atan(o.hh/2/95),near:20,ox:o.ox||0},w,h),u=杯图(w,h,{...o,pit:o.pit??.12,night:0,n:22}),[b,y]=新(w,h);y.fillStyle='#fff';y.fillRect(0,0,w,h);y.drawImage(u,0,0);P.build();const ob=P.cupObs(0,null).filter(q=>q.k!==24&&q.pass!==2),pr=P.画法.pr,旧=pr.wc;if(!水程)水程=r.prog(P.SH.FSV,WC,'card-wc');pr.wc=水程;let c;try{c=P.paint(b,ob,cam,'wc',{px:o.笔||w/430,br:o.br??.55})}finally{pr.wc=旧}c.点=u.点;c.形=u;return c};P.卡水彩=水彩;
// ———— 纸片：一张厚棉纸。上头是照这一杯画的水彩，底下是他写的话 ————
const 纸色=[249,245,241],油墨='#4b3a37';let 纸存=null;
const 纸面=()=>{if(纸存)return 纸存;const[c,x]=新();x.fillStyle=`rgb(${纸色})`;x.fillRect(0,0,W,H);
 // 棉纸：大块的浓淡、细窝、几根短纤维
 const N=512,[t,y]=新(N,N),im=y.createImageData(N,N),b=new Float32Array(N*N);let q=11;const R=()=>(q=(q*16807)%2147483647)/2147483647;const oct=(g,a)=>{const v=new Float32Array(g*g).map(()=>R());for(let j=0;j<N;j++)for(let i=0;i<N;i++){const u=i/N*g,w=j/N*g,X=u|0,Y=w|0,f=u-X,h=w-Y,X1=(X+1)%g,Y1=(Y+1)%g,sf=f*f*(3-2*f),sh=h*h*(3-2*h);b[j*N+i]+=a*((v[Y*g+X]*(1-sf)+v[Y*g+X1]*sf)*(1-sh)+(v[Y1*g+X]*(1-sf)+v[Y1*g+X1]*sf)*sh)}};oct(48,.8);oct(96,1);oct(180,1);oct(300,.8);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const d=b[((j+N-1)%N)*N+(i+N-1)%N]-b[((j+1)%N)*N+(i+1)%N],o=(j*N+i)*4,v=128+d*34;im.data[o]=im.data[o+1]=im.data[o+2]=v;im.data[o+3]=255}y.putImageData(im,0,0);x.globalCompositeOperation='soft-light';x.fillStyle=x.createPattern(t,'repeat');x.fillRect(0,0,W,H);x.globalCompositeOperation='source-over';
 {const[m,z]=新(12,17),i2=z.createImageData(12,17);for(let i=0;i<12*17;i++){const v=R();i2.data[i*4]=v>.5?255:120;i2.data[i*4+1]=v>.5?252:100;i2.data[i*4+2]=v>.5?246:92;i2.data[i*4+3]=Math.abs(v-.5)*15}z.putImageData(i2,0,0);x.drawImage(m,0,0,W,H)}
 for(let i=0;i<60;i++){const X=R()*W,Y=R()*H,a=R()*6.28,l=8+R()*20,k=(R()-.5)*14;x.strokeStyle=R()>.5?'rgba(255,255,255,.40)':'rgba(120,96,84,.09)';x.lineWidth=.9;x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+Math.cos(a)*l*.5+k,Y+Math.sin(a)*l*.5-k,X+Math.cos(a)*l,Y+Math.sin(a)*l);x.stroke()}return 纸存=c};
// 凸版：字压进纸里，下沿接着一点光
const 压=(x,f)=>{x.save();x.translate(0,1.5);f('rgba(255,255,255,.85)');x.restore();f(null)};
// 杯子的铅笔线：照轮廓描，断断续续
const 描杯=(x,点,k)=>{const G=S.glass,gy=S.gy,pf=G.pf.slice(0,G.pi),L=[],R=[];let sd=3;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;const w=(y,a)=>G.wob(y,a);for(const p of pf){L.push(点(-p[0]*w(p[1],Math.PI),p[1]+gy));R.push(点(p[0]*w(p[1],0),p[1]+gy))}const 圈=(r,y,a0=0,a1=6.2832,q)=>{const o=[];for(let i=0;i<=96;i++){const a=a0+(a1-a0)*i/96,z=r*(q?w(y,a):1);o.push(点(Math.cos(a)*z,y+gy,Math.sin(a)*z))}return o};const st=(q,al)=>{x.lineCap='round';let v=.6;for(let i=1;i<q.length;i++){v+=(rn()-.5)*.35;v=Math.max(.25,Math.min(1,v));x.strokeStyle=`rgba(92,78,76,${al*v})`;x.lineWidth=k*(.7+.5*v);x.beginPath();x.moveTo(...q[i-1]);x.lineTo(...q[i]);x.stroke()}};
 // 只描外沿：从脚边往上
 const i0=G.g.foot?7:9;st(L.slice(i0),.62);st(R.slice(i0),.62);st(圈(G.r(G.y1)+.05,G.y1,0,6.2832,1),.50);if(G.g.foot)st(圈(G.g.foot,.05),.50);else st(圈(2.6,.15,0,3.1416),.5)};
// ———— 手写：一个字挨着一个字写，字距看墨不看格子，稍微有点高低 ————
const 字量=new Map(),标点='，。、；：！？…）」』》',量字=(x,g)=>{let m=字量.get(g);if(!m){/* 自己画一个小的数墨：有的浏览器量出来只是格子 */const q=量布||(量布=(()=>{const c=document.createElement('canvas');c.width=c.height=96;return c.getContext('2d',{willReadFrequently:true})})());q.clearRect(0,0,96,96);q.font=F.手(60);q.textAlign='left';q.fillStyle='#000';q.fillText(g,18,68);const d=q.getImageData(0,0,96,96).data;let l=96,r=-1;for(let i=0;i<96*96;i++)if(d[i*4+3]>70){const X=i%96;if(X<l)l=X;if(X>r)r=X}const w=q.measureText(g).width/60;m=r<0?{l:0,r:w,w}:{l:(l-18)/60,r:(r+1-18)/60,w};字量.set(g,m)}return m};let 量布=null;
const 排手=(x,t,max)=>{const o=[];for(const p of t.split(/\n+/)){const a=[...p.trim()];if(!a.length)continue;let L=[],X=0,笔=0,前='';const 收=末=>{if(L.length)o.push({g:L,w:X,末});L=[];X=0;前=''};for(const g of a){if(/\s/.test(g)){X+=.28;笔=X;前=' ';continue}const m=量字(x,g),标=标点.includes(g),位=()=>{if(!L.length)return -m.l;if(标)return X+.07-m.l;if(标点.includes(前))return X+.30-m.l;return Math.max(X+.05-m.l,.42*笔+.58*(X+.10-m.l))};let at=位();if(L.length&&at+m.r>max+(标?.35:0)){if(标&&L.length>2){/* 标点不站行首：带上前一个字一起下去 */const[k]=L.pop(),q=量字(x,k),e=L[L.length-1];X=e[1]+量字(x,e[0]).r;收(0);L.push([k,-q.l]);X=q.r-q.l;笔=q.w-q.l;前=k}else 收(0);at=位()}L.push([g,at]);X=at+m.r;笔=at+m.w;前=g}收(1)}return o};
const 匀手=(x,t,max)=>{let o=null,短=9;for(const k of[1,.97,.94,.91,.88,.85]){const L=排手(x,t,max*k);if(o&&L.length>o.length)break;const q=L.filter((l,i)=>l.末&&i&&!L[i-1].末&&l.g.length<5).length;if(!o||q<短){o=L;短=q}if(!短)break}return o||[]};
const 画纸=async(m,o={})=>{const[c,x]=新();x.drawImage(纸面(),0,0);const G=S.glass,hi=P.hiY(),话=(m.他写的||'').trim();
 // 话先排：底下通栏。写得长，字先小一点，再多占一点地方
 let fs=56,L=[],lh=0,段=0;if(话)寻:for(const[占,小]of[[.265,46],[.32,42],[.40,38],[.50,30]])for(fs=56;fs>=小;fs--){lh=fs*1.50;L=匀手(x,话,(W-204)/fs);段=L.filter((l,i)=>l.末&&i<L.length-1).length*lh*.30;if(L.length*lh+段<=H*占)break 寻}const 话顶=话?H-118-(L.length-1)*lh-段-fs:H-96;
 // 画：靠右，脚落在话的上头
 const Rm=Math.max(G.max*(G.ruf?1.30:1),G.g.foot||0)+.1,脚=话顶-104,k=Math.min((脚-92)/(hi+.1),W*.60/(Rm*2)),hh=H/k,X=Math.max(W*.64,Math.min(W-96-Rm*k,W*.71)),cy=(脚-H/2)/k+.1;
 const u=水彩(W,H,{hh,c:cy,ox:X/W*2-1,笔:o.笔||2.3,br:.55});
 {const[fx,fy]=u.点(0,0);const[t,z]=新();z.translate(fx+Rm*k*.18,fy+4);z.scale(1,.15);const g=z.createRadialGradient(0,0,4,0,0,Rm*k*1.15);g.addColorStop(0,'rgba(132,118,138,.42)');g.addColorStop(.6,'rgba(142,128,146,.20)');g.addColorStop(1,'rgba(150,136,152,0)');z.fillStyle=g;z.fillRect(-W,-H*3,W*2,H*6);x.globalCompositeOperation='multiply';x.drawImage(t,0,0)}
 x.globalCompositeOperation='multiply';x.drawImage(u,0,0);描杯(x,u.点,1.5);x.globalCompositeOperation='source-over';
 // 名字：法文两行，中文一行，都让着画
 const d=u.形.getContext('2d').getImageData(0,0,W,H).data,左=(y0,y1)=>{let e=W;for(let j=Math.max(0,y0|0);j<Math.min(H,y1);j+=2)for(let i=0;i<e;i++)if(d[(j*W+i)*4+3]>40){e=i;break}return e};
 const ws=(m.法文||'').split(' ');let 行=[m.法文||''],bd=1e9;for(let i=1;i<ws.length;i++){const a=ws.slice(0,i).join(' '),b=ws.slice(i).join(' '),D=Math.max(宽(x,a,F.刊(100)).width,宽(x,b,F.刊(100)).width);if(D<bd){bd=D;行=[a,b]}}let p=116;/* 没起法文名的：中文名放大写在那儿 */const 光名=!m.法文,体=光名?F.中:F.刊;if(光名){const a=[...m.名],k=Math.ceil(a.length/2);p=92;行=a.length>5?[a.slice(0,k).join(''),a.slice(k).join('')]:[m.名]}for(;p>(光名?46:58);p-=2)if(行.every((t,i)=>96+墨(x,t,体(p)).r*(光名?1.08:1)<左(96+i*p*.95,96+(i+1)*p)-38))break;
 let Y=100+p*.74;压(x,e=>行.forEach((t,i)=>字(x,t,92,Y+i*p*(光名?1.22:.98),体(p),e||油墨,光名?p*.08:-p*.008)));Y+=(行.length-1)*p*.98+86;if(!光名)压(x,e=>字(x,m.名,96,Y,F.中(44),e||油墨,10));
 {let sd=5;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647-.5;x.font=F.手(fs);x.textAlign='left';let 松=0;L.forEach((l,i)=>{const y=话顶+fs*.92+i*lh+松;if(l.末)松+=lh*.30;for(const[g,at]of l.g){x.save();x.translate(100+at*fs,y+rn()*fs*.045);x.rotate(rn()*.022);x.fillStyle=`rgba(58,45,43,${(.93+rn()*.12).toFixed(2)})`;x.fillText(g,0,0);x.restore()}})}P._纸=[fs,L.length,p];c.纸=1;return c};
// ———— 立着的卡：一张对折的厚纸，正面朝人、略转一点。X 正面底边中点，Y 桌面，h 卡高 ————
P.立卡=(x,c0,X,Y,h,o={})=>{/* 先缩到差不多大再一条条贴，快得多，也不起锯齿 */let c=c0;{const m=x.getTransform().a||1,t=Math.ceil(h*m*1.12);for(let k=c0.height;k>t*1.05;){k=Math.max(t,Math.ceil(k/2));const[b,z]=新(Math.round(c0.width*k/c0.height),k);z.drawImage(c,0,0,b.width,b.height);c=b}}const w=h*c.width/c.height,th=o.转??.36,D=h*4.4,cs=Math.cos(th),sn=Math.sin(th),n=o.夜,仰=.978,厚=h*.0105;x.save();x.globalAlpha=o.a??1;
 const 点=u=>{const s=1/(1+u*sn*w/2/D);return[X+u*w/2*cs*s,Y+(s-1)*h*.30,s,X+u*w/2*cs*s+h*.012*s]},L=点(-1),R=点(1),顶=v=>v[1]-h*v[2]*仰;
 // 后面那一片：从折口往后撑，露出一条
 const 后=[R[0]+h*.080,R[1]-h*.024],折=[R[0],顶(R)];
 // 影子
 if(!n){for(const[ox,oy,rx,ry,al]of[[.10,.018,.86,.085,.20],[.03,.006,.60,.030,.30],[.0,.002,.53,.010,.34]]){x.save();x.translate(X+w*ox,(L[1]+R[1])/2+h*oy);x.scale(1,ry*h/(rx*w));const g=x.createRadialGradient(0,0,0,0,0,rx*w);g.addColorStop(0,`rgba(104,82,84,${al})`);g.addColorStop(.62,`rgba(104,82,84,${al*.5})`);g.addColorStop(1,'rgba(104,82,84,0)');x.fillStyle=g;x.fillRect(-w*1.2,-w*1.2,w*2.4,w*2.4);x.restore()}}
 const 片=y=>{y.beginPath();y.moveTo(折[0]-1,折[1]);y.lineTo(后[0],后[1]);y.lineTo(R[0]-1,R[1]);y.closePath();const g=y.createLinearGradient(R[0],0,后[0],0);if(n){g.addColorStop(0,'#1f1d1d');g.addColorStop(1,'#343131')}else{g.addColorStop(0,'#c9beb7');g.addColorStop(1,'#ddd4cd')}y.fillStyle=g;y.fill()};
 const 面=(y,翻)=>{/* 一竖条一竖条贴，每条都跟着透视斜一点，边才是直的 */const N=72,m=y.getTransform(),q=u=>{const s=1/(1+u*sn*w/2/D),by=Y+(s-1)*h*.30;return[X+u*w/2*cs*s,by,h*s*仰]};{const A=q(-1),B=q(1),v=翻?-1:1;y.fillStyle=`rgb(${纸色})`;y.beginPath();y.moveTo(A[0]+.3,A[1]);y.lineTo(B[0]-.3,B[1]);y.lineTo(B[0]-.3,B[1]-v*B[2]+v*.4);y.lineTo(A[0]+.3,A[1]-v*A[2]+v*.4);y.fill()}for(let i=0;i<N;i++){const u0=-1+2*i/N,u1=u0+2/N,A=q(u0),B=q(u1),dx=B[0]-A[0],sw=c.width/N,sx=i*sw,H0=(A[2]+B[2])/2,v=翻?-1:1,t0=翻?A[1]+A[2]:A[1]-A[2],t1=翻?B[1]+B[2]:B[1]-B[2],中0=(t0+A[1])/2,中1=(t1+B[1])/2,多=i<N-1?1.5:0;y.save();y.transform(dx/sw,(中1-中0)/sw,0,v*H0/c.height,A[0],(中0+中1)/2-v*H0/2-(中1-中0)/2);y.drawImage(c,sx,0,Math.min(sw+多,c.width-sx),c.height,0,0,Math.min(sw+多,c.width-sx),c.height);y.restore()}};
 // 光：白天匀，夜里从杯子那边来，越远越暗
 const 光=y=>{y.beginPath();y.moveTo(L[0],L[1]);y.lineTo(R[0]+.6,R[1]);y.lineTo(R[0]+.6,顶(R));y.lineTo(L[0],顶(L));y.closePath();const g=y.createLinearGradient(L[0],顶(L),R[0],R[1]);y.save();y.globalCompositeOperation='multiply';if(n){g.addColorStop(0,'rgb(236,231,228)');g.addColorStop(.5,'rgb(196,190,187)');g.addColorStop(1,'rgb(122,117,116)')}else{g.addColorStop(0,'rgb(255,254,253)');g.addColorStop(1,'rgb(236,231,228)')}y.fillStyle=g;y.fill();y.restore()};
 // 纸的厚：左边一道立面、上头折口一道亮
 const 边=y=>{y.beginPath();y.moveTo(L[0],L[1]);y.lineTo(L[0]-厚*.62,L[1]-厚*.30);y.lineTo(L[0]-厚*.62,顶(L)-厚*.10);y.lineTo(L[0],顶(L));y.closePath();y.fillStyle=n?'#ece7e4':'#fffdfb';y.fill();y.lineWidth=Math.max(.5,h*.0012);y.strokeStyle=n?'rgba(20,14,12,.5)':'rgba(120,98,92,.42)';y.beginPath();y.moveTo(L[0]-厚*.62,L[1]-厚*.30);y.lineTo(L[0]-厚*.62,顶(L)-厚*.10);y.stroke();y.strokeStyle=n?'rgba(20,14,12,.35)':'rgba(120,98,92,.20)';y.beginPath();y.moveTo(L[0],L[1]);y.lineTo(L[0],顶(L));y.stroke();
  y.lineWidth=厚*.5;y.strokeStyle=n?'rgba(255,240,226,.55)':'rgba(255,255,255,.95)';y.beginPath();y.moveTo(L[0],顶(L)+厚*.2);y.lineTo(R[0],顶(R)+厚*.2);y.stroke();y.lineWidth=Math.max(.5,h*.0012);y.strokeStyle=n?'rgba(255,240,226,.28)':'rgba(120,98,92,.34)';y.beginPath();y.moveTo(L[0]-厚*.6,顶(L)-厚*.1);y.lineTo(R[0],顶(R)-厚*.05);y.stroke();y.strokeStyle=n?'rgba(255,240,226,.10)':'rgba(120,98,92,.26)';y.beginPath();y.moveTo(R[0]+.4,顶(R));y.lineTo(R[0]+.4,R[1]);y.lineTo(L[0],L[1]);y.stroke()};
 if(n){/* 黑台面上淡淡一截倒影 */const m=x.getTransform().a||1,[t,y]=新(Math.ceil(w*1.6*m),Math.ceil(h*.40*m));y.scale(m,m);y.translate(-X+w*.8,-Y+h*.03);面(y,1);y.setTransform(1,0,0,1,0,0);y.globalCompositeOperation='destination-in';const g=y.createLinearGradient(0,0,0,h*.34*m);g.addColorStop(0,'rgba(0,0,0,.17)');g.addColorStop(.45,'rgba(0,0,0,.05)');g.addColorStop(1,'rgba(0,0,0,0)');y.fillStyle=g;y.fillRect(0,0,t.width,t.height);x.drawImage(t,X-w*.8,Y-h*.03,w*1.6,h*.40)}
 片(x);面(x);光(x);边(x);x.restore();return{左:L[0],右:后[0],上:顶(L),下:L[1]}};
// ———— 拿近了：整张纸微微斜着，看得见纸边的厚 ————
P.拿卡=(c,n,o={})=>{const M=o.边??96,k=o.缩??1,w=c.width*k,h=c.height*k,a=o.斜??-.045,cs=Math.cos(a),sn=Math.abs(Math.sin(a)),CW=Math.ceil(w*cs+h*sn+M*2),CH=Math.ceil(h*cs+w*sn+M*2),[t,x]=新(CW,CH),厚=9*k;x.translate(CW/2,CH/2);x.rotate(a);const 影=(dx,dy,b,al)=>{x.save();x.shadowColor=n?`rgba(0,0,0,${al})`:`rgba(92,70,72,${al})`;x.shadowBlur=b;x.shadowOffsetX=dx;x.shadowOffsetY=dy;x.fillStyle='#d8cec7';x.fillRect(-w/2+2,-h/2+2,w-4,h-4);x.restore()};if(!n){影(10,26,70*k,.24);影(4,10,18*k,.22)}
 // 右边和底边露出裁口
 x.fillStyle=n?'#8f8987':'#d9cfc8';x.beginPath();x.moveTo(w/2,-h/2);x.lineTo(w/2+厚*.55,-h/2+厚*.7);x.lineTo(w/2+厚*.55,h/2+厚);x.lineTo(w/2,h/2);x.fill();x.fillStyle=n?'#777170':'#c8bcb4';x.beginPath();x.moveTo(-w/2,h/2);x.lineTo(-w/2+厚*.45,h/2+厚);x.lineTo(w/2+厚*.55,h/2+厚);x.lineTo(w/2,h/2);x.fill();for(let i=1;i<4;i++){x.strokeStyle='rgba(255,252,248,.35)';x.lineWidth=.8;const f=i/4;x.beginPath();x.moveTo(-w/2+厚*.45*f,h/2+厚*f);x.lineTo(w/2+厚*.55*f,h/2+厚*f);x.lineTo(w/2+厚*.55*f,-h/2+厚*.7*f);x.stroke()}
 x.drawImage(c,-w/2,-h/2,w,h);x.save();x.globalCompositeOperation='multiply';const g=x.createLinearGradient(-w/2,-h/2,w/2,h/2);if(n){g.addColorStop(0,'rgb(246,242,240)');g.addColorStop(.5,'rgb(224,219,217)');g.addColorStop(1,'rgb(172,167,166)')}else{g.addColorStop(0,'#fff');g.addColorStop(1,'rgb(246,242,239)')}x.fillStyle=g;x.fillRect(-w/2,-h/2,w,h);x.restore();x.strokeStyle='rgba(255,255,255,.8)';x.lineWidth=1.6;x.beginPath();x.moveTo(-w/2,h/2);x.lineTo(-w/2,-h/2);x.lineTo(w/2,-h/2);x.stroke();return t};
P.杯图=杯图;
P.卡=async m=>{await 齐(m);return 画纸(m)};
})();
