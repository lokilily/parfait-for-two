// 手一动、一停，影子和明暗不许跳：停下来那张（叠得很细）和动着那张（灯少）的差记住，动的时候补回去；再停下来慢慢化过去
(()=>{const P=window.P,r=P.r,{SH}=P;const H=`#version 300 es
precision highp float;precision highp sampler2D;in vec2 vU;out vec4 O;uniform sampler2D tA,tC,tF,tR;uniform float uW,uV,uK;
`;
const pr={
 // 大块明暗的比例，缩得很小，镜头动了也不会拖影
 ra:r.prog(SH.FSV,H+`void main(){vec2 d=1./vec2(textureSize(tR,0));vec3 a=vec3(0),b=vec3(0);for(int j=0;j<6;j++)for(int i=0;i<6;i++){vec2 u=vU+(vec2(i,j)-2.5)/6.*d*1.6;a+=min(texture(tC,u).rgb,vec3(4.));b+=min(texture(tF,u).rgb,vec3(4.));}O=vec4(clamp((a+.02)/(b+.02),.4,2.5),1.);}`,'hist-ra'),
 co:r.prog(SH.FSV,H+`void main(){vec3 n=texture(tA,vU).rgb,c=texture(tC,vU).rgb,f=texture(tF,vU).rgb;vec3 q=n*mix(vec3(1.),texture(tR,vU).rgb,uV);vec3 e=abs(n-f)/(f+.06);float d=max(e.r,max(e.g,e.b));float w=uW*exp(-d*d*42.);O=vec4(max(mix(q,n+c-f,w),0.),1.-w);}`,'hist-co'),
 mx:r.prog(SH.FSV,H+`void main(){O=vec4(mix(texture(tC,vU).rgb,texture(tA,vU).rgb,uK),1.);}`,'hist-mx')};
const h=r.hist={on:1,show:0,ok:0,xok:0,w:0,v:0,s:1,T:null};
const mk=(w,hh)=>{const gl=r.gl,t=r.tex2d(w,hh,gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT,gl.LINEAR),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,w,h:hh}};
const run=(p,out,tx,un={})=>{const gl=r.gl;gl.useProgram(p.p);gl.bindFramebuffer(gl.FRAMEBUFFER,out.f);gl.viewport(0,0,out.w,out.h);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);let i=0;for(const k in tx)if(p.u[k]!=null){r.bind(i,tx[k]);gl.uniform1i(p.u[k],i++)}for(const k in un)if(p.u[k]!=null)gl.uniform1f(p.u[k],un[k]);r.full()};
const fit=T=>{if(h.T===T)return;const gl=r.gl;for(const x of[h.C,h.X,h.R,h.Rz])if(x){gl.deleteTexture(x.t);gl.deleteFramebuffer(x.f)}h.T=T;h.C=mk(T.w,T.h);h.X=mk(T.w,T.h);const a=Math.max(4,Math.round(T.w/28)),b=Math.max(4,Math.round(T.h/28));h.R=mk(a,b);h.Rz=mk(a,b);h.show=h.ok=h.xok=0;h.w=h.v=0;h.s=1};
h.reset=()=>{h.show=h.ok=h.xok=0;h.w=h.v=0;h.s=1};
// 从停到动：把正显示的那张收好
h.enter=()=>{if(!h.show)return;h.show=0;if(!h.ok||!r.M){h.w=h.v=0;return}run(pr.mx,h.C,{tA:h.src,tC:h.src},{uK:1});run(pr.ra,h.R,{tC:h.src,tF:r.M.a[1].t,tR:h.Rz.t});h.w=h.v=1};
// 动着的一帧
h.move=src=>{fit(r.T);run(pr.co,h.X,{tA:src,tC:h.C.t,tF:r.M.a[1].t,tR:h.R.t},{uW:h.w,uV:h.v});h.xok=1;return h.X.t};
// 停着的一帧：从刚才那张慢慢化过来
h.still=src=>{fit(r.T);if(!h.xok)h.s=1;if(h.s<1){h.s=Math.min(1,h.s+1/26);const k=h.s*h.s*(3-2*h.s);run(pr.mx,r.T.cu,{tA:src,tC:h.X.t},{uK:k});src=r.T.cu.t}h.src=src;h.show=1;return src};
// 停稳了，补一张「动着的样子」留着比
h.base=(objs,C,mv)=>{const L=r.L.slice(),lv=r.lv.slice(),B=r.B.slice(),K=r.K&&r.K.slice(),need=new Set(r.need),b=r.base,acc=r.acc,J=r.J,lk=r.lk;r.lights0();r.acc=0;h.ok=0;const M=mv();r.frame(M,objs,C,{still:true,fast:true,hold:true});const t=M.a[0];M.a[0]=M.a[1];M.a[1]=t;r.L=L;r.lv=lv;r.B=B;if(K)r.K=K;r.need=need;for(let i=0;i<8;i++)r.need.add(i);r.base=b;r.acc=acc;r.J=J;r.lk=lk;h.ok=1};
})();
