// 掉下去、卡住、粘住：每样东西用几颗球顶着
(()=>{const P=window.P,{V,Q}=P;
const plateY=r=>r<7.6?.52:r<8.5?.52+(r-7.6)/.9*.1:r<11.9?.62+(r-8.5)/3.4*.68:r<12?1.3:0;P.plateY=plateY;
class Phys{constructor(w){this.w=w;this.b=[]}
 // it: {p,q,s,col:[[x,y,z,r]...]}
 static sph(it){return it.col.map(c=>{const p=V.a(Q.rot(it.q,V.m([c[0],c[1],c[2]],it.s)),it.p);p[3]=c[3]*it.s;return p})}
 add(it){if(this.b.includes(it))return;it.vl=it.vl||[0,0,0];it.wl=it.wl||[0,0,0];it.quiet=0;it.age=0;it.since=0;it.R=Math.max(.3,...it.col.map(c=>(V.l(c)+c[3])*it.s))*.75;this.b.push(it)}
 drop(it){const i=this.b.indexOf(it);if(i>=0)this.b.splice(i,1)}
 // 不动的球：别的东西 + 奶油
 stat(it){const o=[],R=it.g.r*it.s+2.4;for(const x of this.w.items())if(x!==it&&!x.held&&x.col){if(Math.hypot(x.p[0]-it.p[0],x.p[1]-it.p[1],x.p[2]-it.p[2])>R+x.g.r*x.s)continue;const m=P.陷(it,x);for(const s of Phys.sph(x))o.push([s,x.sticky?1:0,x,m])}for(const s of this.w.ropes())if(Math.hypot(s[0]-it.p[0],s[1]-it.p[1],s[2]-it.p[2])<R+s[3])o.push([s,1,null,.2]);return o}
 step(dt){const n=6,h=dt/n;for(const it of[...this.b]){const st=this.stat(it);let touch=0;for(let k=0;k<n;k++){const p0=it.p,q0=it.q;it.vl=V.ma(it.vl,[0,-98,0],h*.75);it.p=V.ma(it.p,it.vl,h);if(it.keep){const R1=this.w.rim(),m=it.hit?R1*.72:Math.max(.25,R1-it.R*1.12-.15),q=Math.hypot(it.p[0],it.p[2]);if(q>m){const k=1-(1-m/q)*.25;it.p=[it.p[0]*k,it.p[1],it.p[2]*k]}}const wl=V.l(it.wl);if(wl>1e-4)it.q=Q.n(Q.mul(Q.ax(it.wl,wl*h),it.q));
    let tc=0;for(let iter=0;iter<3;iter++){const sp=Phys.sph(it);for(const s of sp){const r=s[3],hits=[];const w=this.w.wall(s,r,it.sticky?1.17:1);for(const c of w)hits.push(c);for(const[q,sk,,mg]of st){const dx=s[0]-q[0],dy=s[1]-q[1],dz=s[2]-q[2],m=r+q[3]-mg,l2=dx*dx+dy*dy+dz*dz;if(l2>=m*m)continue;const d=[dx,dy,dz],l=Math.sqrt(l2);if(l>1e-5)hits.push([V.m(d,1/l),m-l,sk?(it.since>.9?.9:.10):(it.since>.9?.45:.12),sk])}
      for(const[nn,pen,mu,sk]of hits){tc=Math.max(tc,sk?2:1);const arm=V.s(V.ma(s,nn,-r),it.p),rn=V.x(arm,nn),I=.4*it.R*it.R,wm=1+V.d(rn,rn)/I,l=pen/wm*.8;it.p=V.ma(it.p,nn,l);const dr=V.m(rn,l/I),dl=V.l(dr);if(dl>1e-6)it.q=Q.n(Q.mul(Q.ax(dr,Math.min(dl,.2)),it.q));
       const vt=V.s(it.p,p0),tt=V.ma(vt,nn,-V.d(vt,nn));it.p=V.ma(it.p,tt,-Math.min(1,mu*.5))}}}
    it.vl=V.m(V.s(it.p,p0),1/h);const dq=Q.mul(it.q,Q.inv(q0)),sg=dq[3]<0?-1:1;it.wl=V.m([dq[0],dq[1],dq[2]],2*sg/h);const sp=V.l(it.vl);if(sp>70)it.vl=V.m(it.vl,70/sp);if(tc){it.vl=V.m(it.vl,tc===2?.90:.94);it.wl=V.m(it.wl,tc===2?.8:.9);touch=Math.max(touch,tc)}else it.wl=V.m(it.wl,.995)}
   it.age+=dt;const spd=V.l(it.vl)+V.l(it.wl)*it.R*.5;if(touch&&!it.hit){it.hit=1;this.w.onHit&&this.w.onHit(it,touch)}if(it.hit)it.since=(it.since||0)+dt;if(touch&&(spd<(touch===2?2.2:1.6)))it.quiet+=dt;else it.quiet=Math.max(0,it.quiet-dt*.5);if(it.quiet>(touch===2?.16:.25)||(it.age>5&&touch)||it.age>14||it.p[1]<-3){this.drop(it);it.hit=0;this.w.onRest(it)}}
  return this.b.length>0}}
P.Phys=Phys;
})();
