# 扫描件 → 几千面 + 颜色贴图 + 物件坐标法线贴图。用法：bake.py 输入.glb 名字 [k=v…]
import sys,os,json,numpy as np,trimesh,fast_simplification as fs,xatlas
from PIL import Image
from scipy.ndimage import distance_transform_edt as edt
from trimesh.ray.ray_pyembree import RayMeshIntersector as RI
def load(f,only=None):
    s=trimesh.load(f,process=False);V=[];F=[];U=[];M=[];N=[];tex=[];n=0
    if isinstance(s,trimesh.Trimesh):s=trimesh.Scene(s)
    for i,m in enumerate(s.dump()):
        if not hasattr(m,'faces') or len(m.faces)<4:continue
        if only is not None and i not in only:continue
        mat=getattr(m.visual,'material',None);t=None;fac=np.array([1,1,1.])
        if mat is not None:
            t=getattr(mat,'baseColorTexture',None);b=getattr(mat,'baseColorFactor',None)
            if b is not None: fac=np.array(b[:3],float);fac=fac/255 if fac.max()>1.01 else fac
        tex.append((np.asarray(t.convert('RGB'),float)/255 if t is not None else np.ones((2,2,3)))*fac)
        uv=getattr(m.visual,'uv',None);uv=np.zeros((len(m.vertices),2)) if uv is None else np.asarray(uv)[:,:2]
        V.append(np.asarray(m.vertices));F.append(np.asarray(m.faces)+n);U.append(uv);N.append(np.asarray(m.vertex_normals));M.append(np.full(len(m.faces),len(tex)-1));n+=len(m.vertices)
    return np.vstack(V),np.vstack(F),np.vstack(U),np.vstack(N),np.concatenate(M),tex
def rot(R,*a):return [x@R.T for x in a]
def bake(f,name,out,tris=5000,res=512,size=3.,axis='y',R=None,only=None,cut=None,gain=1.,sat=1.,inflate=.03,keep=None):
    V,F,U,N,M,tex=load(f,only)
    if keep is not None:# 只留某个范围里的面（一堆里挑一颗）
        c=V[F].mean(1);k=keep(c);F=F[k];M=M[k];u=np.unique(F);mp=np.zeros(len(V),int);mp[u]=np.arange(len(u));V,U,N,F=V[u],U[u],N[u],mp[F]
    if R is not None:V,N=rot(np.array(R,float),V,N)
    lo,hi=V.min(0),V.max(0);V=(V-(lo+hi)/2)*(size/(hi-lo).max())
    hiM=trimesh.Trimesh(V,F,process=False);w=trimesh.Trimesh(V,F,process=True);w.merge_vertices(merge_tex=True,merge_norm=True)
    vv,ff=np.asarray(w.vertices,np.float32),np.asarray(w.faces,np.int32)
    if len(ff)>tris:vv,ff=fs.simplify(vv,ff,target_count=tris,agg=4)
    lowm=trimesh.Trimesh(vv,ff,process=True);vv,ff=np.asarray(lowm.vertices,np.float32),np.asarray(lowm.faces,np.uint32)
    vm,idx,uv=xatlas.parametrize(vv,ff);vv=vv[vm];ff=idx;ln=trimesh.Trimesh(vv,ff,process=False)
    lm=trimesh.Trimesh(np.asarray(lowm.vertices),np.asarray(lowm.faces),process=False);vn=np.asarray(lm.vertex_normals)[vm]
    # 逐个贴图点找回原件
    P=np.zeros((res,res,3));Q=np.zeros((res,res,3));K=np.zeros((res,res),bool);T=uv*(res-1)
    for t in ff:
        a,b,c=T[t];x0,x1=int(max(0,np.floor(min(a[0],b[0],c[0])-1))),int(min(res-1,np.ceil(max(a[0],b[0],c[0])+1)));y0,y1=int(max(0,np.floor(min(a[1],b[1],c[1])-1))),int(min(res-1,np.ceil(max(a[1],b[1],c[1])+1)))
        xx,yy=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
        if abs(d)<1e-9:continue
        l0=((b[1]-c[1])*(xx-c[0])+(c[0]-b[0])*(yy-c[1]))/d;l1=((c[1]-a[1])*(xx-c[0])+(a[0]-c[0])*(yy-c[1]))/d;l2=1-l0-l1;e=-.02;k=(l0>=e)&(l1>=e)&(l2>=e)
        if not k.any():continue
        L=np.stack([l0[k],l1[k],l2[k]],1);yk,xk=yy[k],xx[k];P[yk,xk]=L@vv[t];Q[yk,xk]=L@vn[t];K[yk,xk]=True
    p=P[K];q=Q[K];q/=np.linalg.norm(q,axis=1,keepdims=True)+1e-9;ri=RI(hiM);D=size*inflate
    col=np.zeros((len(p),3));nor=q.copy();done=np.zeros(len(p),bool)
    for mul in(1,3):
        ix=np.where(~done)[0]
        if not len(ix):break
        o=p[ix]+q[ix]*D*mul;loc,ray,tri=ri.intersects_location(o,-q[ix],multiple_hits=False)
        if not len(ray):continue
        ok=np.linalg.norm(loc-o[ray],axis=1)<D*mul*2.4;ray,tri,loc=ray[ok],tri[ok],loc[ok];g=ix[ray]
        b=trimesh.triangles.points_to_barycentric(hiM.triangles[tri],loc);b=np.clip(np.nan_to_num(b,nan=.333),0,1);b/=b.sum(1,keepdims=True)
        uu=(U[F[tri]]*b[:,:,None]).sum(1);nn=(N[F[tri]]*b[:,:,None]).sum(1);nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9;nn*=np.where((nn*q[g]).sum(1)<0,-1,1)[:,None]
        for m in range(len(tex)):
            s=M[tri]==m
            if not s.any():continue
            t=tex[m];h,wd=t.shape[:2];x=(uu[s,0]%1)*(wd-1);y=(1-uu[s,1]%1)*(h-1) if True else 0;xi,yi=x.astype(int),y.astype(int);fx,fy=(x-xi)[:,None],(y-yi)[:,None];x1=np.minimum(xi+1,wd-1);y1=np.minimum(yi+1,h-1)
            col[g[s]]=(t[yi,xi]*(1-fx)+t[yi,x1]*fx)*(1-fy)+(t[y1,xi]*(1-fx)+t[y1,x1]*fx)*fy
        nor[g]=nn;done[g]=True
    A=np.zeros((res,res,3));B=np.zeros((res,res,3));H=np.zeros((res,res),bool);yy,xx=np.where(K);A[yy[done],xx[done]]=col[done];B[yy,xx]=nor;H[yy[done],xx[done]]=True
    ii=edt(~H,return_distances=False,return_indices=True);A=A[ii[0],ii[1]];jj=edt(~K,return_distances=False,return_indices=True);B=B[jj[0],jj[1]]
    g=A.mean(2,keepdims=True);A=np.clip((g+(A-g)*sat)*gain,0,1)
    Image.fromarray((A*255+.5).astype(np.uint8)).save(f'{out}/{name}_c.jpg',quality=88);Image.fromarray(((B*.5+.5)*255+.5).astype(np.uint8)).save(f'{out}/{name}_n.jpg',quality=86)
    sc=float(np.abs(vv).max());pos=np.round(vv/sc*32767).astype('<i2');uvq=np.round(uv*65535).astype('<u2');n8=np.round(vn*127).astype('i1')
    open(f'{out}/{name}.bin','wb').write(np.array([len(vv),len(ff)],'<u4').tobytes()+np.array([sc],'<f4').tobytes()+pos.tobytes()+(b'\0\0' if len(vv)%2 else b'')+uvq.tobytes()+n8.tobytes()+b'\0'*((-3*len(vv))%4)+ff.astype('<u4').tobytes())
    ext=(vv.max(0)-vv.min(0)).round(2).tolist();print(name,len(ff),'面',len(vv),'点 尺寸',ext,'找回',round(done.mean()*100,1),'%');return ext
if __name__=='__main__':
    k=dict(a.split('=') for a in sys.argv[4:]);bake(sys.argv[1],sys.argv[2],sys.argv[3],**{a:(json.loads(b) if a in('only','R') else int(b) if a in('tris','res') else float(b)) for a,b in k.items()})
