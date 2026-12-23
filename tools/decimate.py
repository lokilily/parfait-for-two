# 现算太慢的形状：把网页算好的细网格减到一万多面，存成跟扫描件一样的格式。用法：decimate.py 原网格.raw 名字 [面数]
import sys,numpy as np,fast_simplification as fs
from scipy.spatial import cKDTree
raw=open(sys.argv[1],'rb').read();n,m=np.frombuffer(raw,'<u4',2);vb=np.frombuffer(raw,'<f4',n,8).reshape(-1,10);ib=np.frombuffer(raw,'<u4',m,8+4*n).reshape(-1,3);T=int(sys.argv[3]) if len(sys.argv)>3 else 14000
V,N=vb[:,:3].astype(float),vb[:,3:6].astype(float)
v,f=fs.simplify(V.astype('f4'),ib.astype('i4'),1-T/len(ib),agg=4)
d,i=cKDTree(V).query(v,k=4);w=1/(d+1e-4);nn=(N[i]*w[...,None]).sum(1);nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9
s=np.abs(v).max();b=np.array([len(v),len(f)],'<u4').tobytes()+np.array([s],'<f4').tobytes()+np.round(v/s*32767).astype('<i2').tobytes();b+=b'\0'*(len(b)%4)
b+=np.zeros((len(v),2),'<u2').tobytes()+np.round(nn*127).astype('i1').tobytes();b+=b'\0'*((4-len(b)%4)%4);b+=f.astype('<u4').tobytes()
import os;os.makedirs('assets/geo',exist_ok=True);open(f'assets/geo/{sys.argv[2]}.bin','wb').write(b);print(sys.argv[2],len(v),len(f),len(b),'最大偏差',cKDTree(v).query(V)[0].max().round(3))
