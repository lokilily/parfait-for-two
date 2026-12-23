// 射线碰三角形：先把一个形状的三角形装进一层套一层的盒子里，之后问「这条线先碰到哪」就很快。主线程和后台线程都用它
(()=>{const P=window.P;
// 从网格（每个顶点 10 格：位置 3、朝向 3、别的 4）里只留位置和朝向，再装盒子
P.造树=(vb,ib,st=10)=>{const nv=vb.length/st,n=ib.length/3,p=new Float32Array(nv*3),q=new Int8Array(nv*3);for(let i=0;i<nv;i++){const o=i*st;p[i*3]=vb[o];p[i*3+1]=vb[o+1];p[i*3+2]=vb[o+2];const l=Math.hypot(vb[o+3],vb[o+4],vb[o+5])||1;q[i*3]=vb[o+3]/l*127;q[i*3+1]=vb[o+4]/l*127;q[i*3+2]=vb[o+5]/l*127}
 const C=new Float32Array(n*3),L=new Float32Array(n*3),U=new Float32Array(n*3),T=new Uint32Array(n);for(let t=0;t<n;t++){T[t]=t;const a=ib[t*3]*3,b=ib[t*3+1]*3,c=ib[t*3+2]*3;for(let k=0;k<3;k++){const x=p[a+k],y=p[b+k],z=p[c+k],lo=x<y?(x<z?x:z):(y<z?y:z),hi=x>y?(x>z?x:z):(y>z?y:z);L[t*3+k]=lo;U[t*3+k]=hi;C[t*3+k]=(lo+hi)/2}}
 const LF=5,mxn=Math.max(3,Math.ceil(n/LF)*4+3),B=new Float32Array(mxn*6),A=new Int32Array(mxn*2);let nn=1;const sk=[0,0,n];
 while(sk.length){const e=sk.pop(),s=sk.pop(),o=sk.pop();let x0=1e9,y0=1e9,z0=1e9,x1=-1e9,y1=-1e9,z1=-1e9,cx=0,cy=0,cz=0;for(let i=s;i<e;i++){const t=T[i]*3;if(L[t]<x0)x0=L[t];if(L[t+1]<y0)y0=L[t+1];if(L[t+2]<z0)z0=L[t+2];if(U[t]>x1)x1=U[t];if(U[t+1]>y1)y1=U[t+1];if(U[t+2]>z1)z1=U[t+2];cx+=C[t];cy+=C[t+1];cz+=C[t+2]}
  B[o*6]=x0;B[o*6+1]=y0;B[o*6+2]=z0;B[o*6+3]=x1;B[o*6+4]=y1;B[o*6+5]=z1;const m=e-s;if(m<=LF||nn+2>mxn){A[o*2]=s;A[o*2+1]=m;continue}
  const dx=x1-x0,dy=y1-y0,dz=z1-z0,ax=dx>dy?(dx>dz?0:2):(dy>dz?1:2),mid=(ax===0?cx:ax===1?cy:cz)/m;let i=s,j=e-1;while(i<=j){if(C[T[i]*3+ax]<mid)i++;else{const t=T[i];T[i]=T[j];T[j]=t;j--}}if(i<=s||i>=e)i=(s+e)>>1;
  const l=nn;nn+=2;A[o*2]=l;A[o*2+1]=0;sk.push(l,s,i,l+1,i,e)}
 // 三角形按盒子的次序排好，走的时候一路往后读
 const I=nv<65536?new Uint16Array(n*3):new Uint32Array(n*3);for(let t=0;t<n;t++){const a=T[t]*3;I[t*3]=ib[a];I[t*3+1]=ib[a+1];I[t*3+2]=ib[a+2]}
 return{p,q,I,B:B.slice(0,nn*6),A:A.slice(0,nn*2)}};
// 在形状自己的坐标里问：从 o 往 d 走，最近碰到哪（比 mx 近才算）。两面都算
const SK=new Int32Array(96);P.走树=(G,ox,oy,oz,dx,dy,dz,mx)=>{const{p,q,I,B,A}=G,ix=1/(dx||1e-12),iy=1/(dy||1e-12),iz=1/(dz||1e-12);let best=mx,bt=-1,bu=0,bv=0,sp=0;SK[sp++]=0;
 while(sp){const o=SK[--sp],b=o*6;let t0=(B[b]-ox)*ix,t1=(B[b+3]-ox)*ix;if(t0>t1){const z=t0;t0=t1;t1=z}let u0=(B[b+1]-oy)*iy,u1=(B[b+4]-oy)*iy;if(u0>u1){const z=u0;u0=u1;u1=z}if(u0>t0)t0=u0;if(u1<t1)t1=u1;u0=(B[b+2]-oz)*iz;u1=(B[b+5]-oz)*iz;if(u0>u1){const z=u0;u0=u1;u1=z}if(u0>t0)t0=u0;if(u1<t1)t1=u1;if(t1<0||t0>t1+1e-6||t0>best)continue;const m=A[o*2+1],l=A[o*2];
  if(!m){// 先走近的那半
   const a=l*6,c=(l+1)*6,ka=(B[a]+B[a+3]-B[c]-B[c+3])*dx+(B[a+1]+B[a+4]-B[c+1]-B[c+4])*dy+(B[a+2]+B[a+5]-B[c+2]-B[c+5])*dz;if(ka<0){SK[sp++]=l+1;SK[sp++]=l}else{SK[sp++]=l;SK[sp++]=l+1}continue}
  for(let t=l;t<l+m;t++){const a=I[t*3]*3,b1=I[t*3+1]*3,c=I[t*3+2]*3,ax=p[a],ay=p[a+1],az=p[a+2],e1x=p[b1]-ax,e1y=p[b1+1]-ay,e1z=p[b1+2]-az,e2x=p[c]-ax,e2y=p[c+1]-ay,e2z=p[c+2]-az,px=dy*e2z-dz*e2y,py=dz*e2x-dx*e2z,pz=dx*e2y-dy*e2x,det=e1x*px+e1y*py+e1z*pz;if(det>-1e-14&&det<1e-14)continue;const f=1/det,sx=ox-ax,sy=oy-ay,sz=oz-az,u=(sx*px+sy*py+sz*pz)*f;if(u<0||u>1)continue;const rx=sy*e1z-sz*e1y,ry=sz*e1x-sx*e1z,rz=sx*e1y-sy*e1x,v=(dx*rx+dy*ry+dz*rz)*f;if(v<0||u+v>1)continue;const k=(e2x*rx+e2y*ry+e2z*rz)*f;if(k>1e-6&&k<best){best=k;bt=t;bu=u;bv=v}}}
 if(bt<0)return null;const a=I[bt*3]*3,b=I[bt*3+1]*3,c=I[bt*3+2]*3,w=1-bu-bv;return[best,q[a]*w+q[b]*bu+q[c]*bv,q[a+1]*w+q[b+1]*bu+q[c+1]*bv,q[a+2]*w+q[b+2]*bu+q[c+2]*bv]};
})();
