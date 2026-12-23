# 扫描件底下常常是空的：找出破口，照破口边上的颜色补一块底。用法：capbase.py 目录 [写回目录]
import sys,os,struct,numpy as np
from collections import defaultdict
def rd(p):
    b=open(p,'rb').read();nv,nf=struct.unpack('<II',b[:8]);sc=struct.unpack('<f',b[8:12])[0];o=12
    ps=np.frombuffer(b,'<i2',nv*3,o).reshape(-1,3);o+=nv*6;o+=o%4;uv=np.frombuffer(b,'<u2',nv*2,o).reshape(-1,2);o+=nv*4;nn=np.frombuffer(b,'i1',nv*3,o).reshape(-1,3);o+=nv*3;o+=(4-o%4)%4
    ix=np.frombuffer(b,'<u4',nf*3,o).reshape(-1,3);return ps,uv,nn,ix,sc,len(b)-(o+nf*12)
def wr(p,ps,uv,nn,ix,sc):
    nv,nf=len(ps),len(ix);b=struct.pack('<IIf',nv,nf,sc)+ps.astype('<i2').tobytes();b+=b'\0'*(len(b)%4);b+=uv.astype('<u2').tobytes()+nn.astype('i1').tobytes();b+=b'\0'*((4-len(b)%4)%4);b+=ix.astype('<u4').tobytes();open(p,'wb').write(b)
def loops(ps,ix):
    k={};w=np.zeros(len(ps),int)
    for i,q in enumerate(map(tuple,ps)):w[i]=k.setdefault(q,i)
    E=defaultdict(int);D={}
    for t in ix:
        a=[w[t[0]],w[t[1]],w[t[2]]]
        if len(set(a))<3:continue
        for i in range(3):
            u,v=a[i],a[(i+1)%3];E[(min(u,v),max(u,v))]+=1;D[(u,v)]=(t[i],t[(i+1)%3])
    nx=defaultdict(list)
    for (u,v),r in D.items():
        if E[(min(u,v),max(u,v))]==1:nx[u].append((v,r))
    out=[];used=set()
    for u0 in list(nx):
        for v0,r0 in nx[u0]:
            if (u0,v0) in used:continue
            L=[];u,v,r=u0,v0,r0
            while (u,v) not in used:
                used.add((u,v));L.append(r);n=[x for x in nx.get(v,[]) if (v,x[0]) not in used]
                if not n:break
                u,(v,r)=v,n[0]
            out.append(L)
    return out
from PIL import Image
src=sys.argv[1];dst=sys.argv[2] if len(sys.argv)>2 else None
for f in sorted(os.listdir(src)):
    if not f.endswith('.bin'):continue
    ps,uv,nn,ix,sc,left=rd(os.path.join(src,f));L=loops(ps,ix);P=ps*(sc/32767.);R=np.linalg.norm(P,axis=1).max();rep=[];aP,aU,aN,aI=[],[],[],[];n0=len(ps)
    img=os.path.join(dst or src,f[:-4]+'_c.jpg');tx=np.asarray(Image.open(img).convert('RGB')).astype(float) if dst and os.path.exists(img) else None
    def smp(uv1):
        h,w=tx.shape[:2];return tx[np.clip((uv1[:,1]/65535*h).astype(int),0,h-1),np.clip((uv1[:,0]/65535*w).astype(int),0,w-1)]
    for l in L:
        i=np.array([a for a,_ in l]);q=P[i];c=q.mean(0);r=np.linalg.norm(q-c,axis=1).max()
        if len(l)<8 or r<.12*R:continue
        nm=np.zeros(3)
        for a,b in l:nm+=np.cross(P[a]-c,P[b]-c)
        nl=np.linalg.norm(nm);rep.append('%d边 半径%.2f 朝%s 面%.2f'%(len(l),r,np.round(-nm/(nl+1e-9),1),nl/2))
        if dst:
            d=-nm/(nl+1e-9);N=np.clip(np.round(d*127),-127,127)
            # 往里收两圈再到中心，颜色跟着边走
            # 颜色：挑破口边上最「平常」的那一点（偏亮的烤色，别挑到发黑的缝），整块底都用它附近那一小片，不许拉成放射条纹
            if tx is not None:
                k=smp(uv[i]);lum=k.mean(1);t=np.percentile(lum,62);m=np.median(k[np.abs(lum-t)<18],axis=0) if (np.abs(lum-t)<18).any() else k[np.argsort(lum)[len(lum)//2]];j=i[np.argmin(np.abs(k-m).sum(1))];u0=uv[j].astype(float);rep[-1]+=' 底色 %s'%np.round(smp(uv[j:j+1])[0]).astype(int)
                e1=P[l[0][0]]-c;e1/=np.linalg.norm(e1)+1e-9;e2=np.cross(d,e1)
                U=lambda s:np.clip(u0+np.array([np.dot(s-c,e1),np.dot(s-c,e2)])/r*0*65535,0,65535)
            for a,b in l:
                b0=n0+len(aP);pa,pb=P[a],P[b]
                rings=[(pa,pb),(pa+(c-pa)*.12-d*0,pb+(c-pb)*.12),(c,)]
                for s in rings[0]+rings[1]+rings[2]:aP.append(np.clip(np.round(s/sc*32767),-32767,32767));aN.append(N)
                aU+= [U(s) for s in rings[0]+rings[1]+rings[2]] if tx is not None else [uv[a],uv[b],uv[a],uv[b],uv[a]]
                aI+=[[b0+1,b0,b0+2],[b0+1,b0+2,b0+3],[b0+3,b0+2,b0+4]]
    if rep or not dst:print(f,len(ps),len(ix),'剩',left,'| 破口',len(L),'|',' ; '.join(rep[:5]))
    if dst and aP:wr(os.path.join(dst,f),np.vstack([ps,np.array(aP)]),np.vstack([uv,np.array(aU)]),np.vstack([nn,np.array(aN)]),np.vstack([ix,np.array(aI)]),sc)
