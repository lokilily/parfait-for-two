// 数学、随机、噪声
window.P={};
(()=>{const P=window.P;
const V={
 a:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], s:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], m:(a,k)=>[a[0]*k,a[1]*k,a[2]*k],
 ma:(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k], d:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 x:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], l:a=>Math.hypot(a[0],a[1],a[2]),
 n:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]}, mix:(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)};
const Q={
 id:()=>[0,0,0,1],
 ax:(a,t)=>{const s=Math.sin(t/2);a=V.n(a);return[a[0]*s,a[1]*s,a[2]*s,Math.cos(t/2)]},
 mul:(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]],
 inv:q=>[-q[0],-q[1],-q[2],q[3]], n:q=>{const l=Math.hypot(...q)||1;return q.map(x=>x/l)},
 rot:(q,v)=>{const u=[q[0],q[1],q[2]],t=V.m(V.x(u,v),2);return V.a(V.a(v,V.m(t,q[3])),V.x(u,t))},
 to:(a,b)=>{a=V.n(a);b=V.n(b);const d=V.d(a,b);if(d<-.9999){const p=Math.abs(a[0])<.9?[1,0,0]:[0,1,0];return Q.ax(V.x(a,p),Math.PI)}const c=V.x(a,b);return Q.n([c[0],c[1],c[2],1+d])},
 slerp:(a,b,t)=>{let d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3];const s=d<0?-1:1;return Q.n(a.map((x,i)=>x*(1-t)+b[i]*s*t))},
 basis:(x,y,z)=>{const m00=x[0],m11=y[1],m22=z[2],t=m00+m11+m22;let q;if(t>0){const s=Math.sqrt(t+1)*2;q=[(y[2]-z[1])/s,(z[0]-x[2])/s,(x[1]-y[0])/s,s/4]}
  else if(m00>m11&&m00>m22){const s=Math.sqrt(1+m00-m11-m22)*2;q=[s/4,(y[0]+x[1])/s,(z[0]+x[2])/s,(y[2]-z[1])/s]}
  else if(m11>m22){const s=Math.sqrt(1+m11-m00-m22)*2;q=[(y[0]+x[1])/s,s/4,(z[1]+y[2])/s,(z[0]-x[2])/s]}
  else{const s=Math.sqrt(1+m22-m00-m11)*2;q=[(z[0]+x[2])/s,(z[1]+y[2])/s,s/4,(x[1]-y[0])/s]}return Q.n(q)}};
const M={
 mul:(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o},
 persp:(f,as,n,z)=>{const t=1/Math.tan(f/2),o=new Float32Array(16);o[0]=t/as;o[5]=t;o[10]=(z+n)/(n-z);o[11]=-1;o[14]=2*z*n/(n-z);return o},
 ortho:(r,t,n,f)=>{const o=new Float32Array(16);o[0]=1/r;o[5]=1/t;o[10]=-2/(f-n);o[14]=-(f+n)/(f-n);o[15]=1;return o},
 look:(e,c,u)=>{const z=V.n(V.s(e,c)),x=V.n(V.x(u,z)),y=V.x(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-V.d(x,e),-V.d(y,e),-V.d(z,e),1])},
 inv:m=>{const a=m,o=new Float32Array(16),b=[];const s0=a[0]*a[5]-a[4]*a[1],s1=a[0]*a[6]-a[4]*a[2],s2=a[0]*a[7]-a[4]*a[3],s3=a[1]*a[6]-a[5]*a[2],s4=a[1]*a[7]-a[5]*a[3],s5=a[2]*a[7]-a[6]*a[3],
  c5=a[10]*a[15]-a[14]*a[11],c4=a[9]*a[15]-a[13]*a[11],c3=a[9]*a[14]-a[13]*a[10],c2=a[8]*a[15]-a[12]*a[11],c1=a[8]*a[14]-a[12]*a[10],c0=a[8]*a[13]-a[12]*a[9],d=1/(s0*c5-s1*c4+s2*c3+s3*c2-s4*c1+s5*c0);
  o[0]=(a[5]*c5-a[6]*c4+a[7]*c3)*d;o[1]=(-a[1]*c5+a[2]*c4-a[3]*c3)*d;o[2]=(a[13]*s5-a[14]*s4+a[15]*s3)*d;o[3]=(-a[9]*s5+a[10]*s4-a[11]*s3)*d;
  o[4]=(-a[4]*c5+a[6]*c2-a[7]*c1)*d;o[5]=(a[0]*c5-a[2]*c2+a[3]*c1)*d;o[6]=(-a[12]*s5+a[14]*s2-a[15]*s1)*d;o[7]=(a[8]*s5-a[10]*s2+a[11]*s1)*d;
  o[8]=(a[4]*c4-a[5]*c2+a[7]*c0)*d;o[9]=(-a[0]*c4+a[1]*c2-a[3]*c0)*d;o[10]=(a[12]*s4-a[13]*s2+a[15]*s0)*d;o[11]=(-a[8]*s4+a[9]*s2-a[11]*s0)*d;
  o[12]=(-a[4]*c3+a[5]*c1-a[6]*c0)*d;o[13]=(a[0]*c3-a[1]*c1+a[2]*c0)*d;o[14]=(-a[12]*s3+a[13]*s1-a[14]*s0)*d;o[15]=(a[8]*s3-a[9]*s1+a[10]*s0)*d;return o},
 pt:(m,p)=>{const w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];return[(m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/w,(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/w,(m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14])/w]}};
const rng=s=>{s=(s*2654435761>>>0)||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}};
// 梯度噪声（CPU，形状用）
const G=(()=>{const r=rng(7),p=new Uint8Array(512),g=[];const a=[...Array(256).keys()];for(let i=255;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}for(let i=0;i<512;i++)p[i]=a[i&255];
 for(let i=0;i<256;i++){let x,y,z,l;do{x=r()*2-1;y=r()*2-1;z=r()*2-1;l=x*x+y*y+z*z}while(l>1||l<.01);l=Math.sqrt(l);g.push([x/l,y/l,z/l])}return{p,g}})();
const ns=(x,y,z,per)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);x-=X;y-=Y;z-=Z;const f=t=>t*t*t*(t*(t*6-15)+10),u=f(x),v=f(y),w=f(z);
 const w8=per?(n=>((n%per)+per)%per):(n=>n&255);let s=0;for(let i=0;i<8;i++){const a=i&1,b=i>>1&1,c=i>>2&1;const q=G.g[G.p[G.p[G.p[w8(X+a)]+w8(Y+b)]+w8(Z+c)]];
 s+=(a?u:1-u)*(b?v:1-v)*(c?w:1-w)*(q[0]*(x-a)+q[1]*(y-b)+q[2]*(z-c))}return s*1.5};
const fbm=(x,y,z,o=4)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=a*ns(x,y,z);x*=2.03;y*=2.03;z*=2.03;a*=.5}return s};
// 格子噪声 F1、F2
const cell=(x,y,z,per)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),w8=per?(n=>((n%per)+per)%per):(n=>n&255);let f1=9,f2=9,id=0;
 for(let k=-1;k<2;k++)for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const h=G.p[G.p[G.p[w8(X+i)]+w8(Y+j)]+w8(Z+k)],g=G.g[h],dx=X+i+.5+g[0]*.45-x,dy=Y+j+.5+g[1]*.45-y,dz=Z+k+.5+g[2]*.45-z,d=dx*dx+dy*dy+dz*dz;if(d<f1){f2=f1;f1=d;id=h}else if(d<f2)f2=d}
 return[Math.sqrt(f1),Math.sqrt(f2),id/255]};
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)}, cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), lerp=(a,b,t)=>a+(b-a)*t;
const hex=h=>{const n=parseInt(h.slice(1),16),f=c=>{c/=255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4};return[f(n>>16),f(n>>8&255),f(n&255)]};
const halton=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r};
Object.assign(P,{V,Q,M,rng,ns,fbm,cell,sm,cl,lerp,hex,halton});
})();
