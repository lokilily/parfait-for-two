// 后台线程：捏形状、装三角形盒子。主线程一点都不用等
self.window=self;importScripts('m.js','geo.js','bvh.js');
onmessage=e=>{const n=e.data.n,P=self.P;try{
 if(e.data.vb){const t=P.造树(e.data.vb,e.data.ib,e.data.st);postMessage({n,t},[t.p.buffer,t.q.buffer,t.I.buffer,t.B.buffer,t.A.buffer]);return}
 const pk=m=>({vb:m.vb,ib:m.ib,r:m.r,lo:m.lo,hi:m.hi});P.lod=0;const a=pk(P.geoDef[n]().done());P.lod=1;const b=pk(P.geoDef[n]().done());P.lod=0;const t=P.造树(a.vb,a.ib),L=[a.vb.buffer,a.ib.buffer,t.p.buffer,t.q.buffer,t.I.buffer,t.B.buffer,t.A.buffer],sd=b.ib.length<a.ib.length*.7;if(sd)L.push(b.vb.buffer,b.ib.buffer);postMessage({n,a,b:sd?b:null,t},L)}catch(x){postMessage({n,err:String(x)})}};
