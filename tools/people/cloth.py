# Lets a garment settle on a body, so that it hangs in folds of its own. Lengths in metres.
import numpy as np, scipy.sparse as sp, scipy.ndimage as nd
from numba import njit, prange
from scipy.sparse import csgraph
from scipy.spatial import cKDTree

def refine(f,fu,n,nu):
    """each quad becomes four: faces, texture corners, and what every new point is a mixture of. Old points keep their number"""
    def split(f,n):
        a=f; b=np.roll(f,-1,1); e=np.sort(np.stack([a.ravel(),b.ravel()],1),1); u,ix=np.unique(e,axis=0,return_inverse=True); ix=ix.reshape(-1,4)+n; c=np.arange(len(f))+n+len(u)
        r=np.concatenate([np.arange(n),np.repeat(np.arange(len(u))+n,2),np.repeat(c,4)]); k=np.concatenate([np.arange(n),u.ravel(),f.ravel()]); w=np.concatenate([np.ones(n),np.full(len(u)*2,.5),np.full(len(f)*4,.25)])
        new=np.stack([np.stack([f[:,i],ix[:,i],c,ix[:,i-1]],1) for i in range(4)],1).reshape(-1,4)
        return new,sp.csr_matrix((w,(r,k)),(n+len(u)+len(f),n))
    F,M=split(f,n); U,K=split(fu,nu); return F,U,M,K
def edges(f):
    e=np.sort(np.concatenate([f[:,[i,(i+1)%4]] for i in range(4)]),1); u,c=np.unique(e,axis=0,return_counts=True); return u,c==1
def away(x,e,start):
    """metres along the cloth from the nearest of some points"""
    l=np.linalg.norm(x[e[:,0]]-x[e[:,1]],axis=1); return csgraph.dijkstra(sp.csr_matrix((l,(e[:,0],e[:,1])),(len(x),)*2),directed=False,indices=np.flatnonzero(start),min_only=True)
def across(f,e):
    """two points on either side of a third, with no face in common: the cloth runs straight on there"""
    n=e.max()+1; near=[[] for _ in range(n)]; faces=[set() for _ in range(n)]
    for a,b in e: near[a].append(b); near[b].append(a)
    for i,q in enumerate(f):
        for z in q: faces[z].add(i)
    return np.array([(p[i],a,p[k]) for a,p in enumerate(near) if len(p)==4 for i in range(3) for k in range(i+1,4) if not faces[p[i]]&faces[p[k]]])
def rounded(v,f,n=2):
    """evens out the corners that splitting flat quads leaves. An edge stays an edge"""
    e,rim=edges(f); on=np.zeros(len(v),bool); on[e[rim]]=True; N=len(v)
    def mean(e): a=sp.coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(N,N)).tocsr(); d=np.maximum(np.asarray(a.sum(1)).ravel(),1); return a,d
    A,d=mean(e); R,r=mean(e[rim])
    for _ in range(n): m=(A@v)/d[:,None]; q=(R@v)/r[:,None]; v=np.where(on[:,None],.5*v+.5*q,.5*v+.5*m)
    return v

class Solid:
    """how far a point is from the surface of a body, looked up in a grid"""
    def __init__(s,points,normals,lo,hi,step=.005,deep=.05):
        s.lo=np.array(lo,float); s.step=step; s.n=np.ceil((np.array(hi)-s.lo)/step).astype(int)+1
        g=np.stack(np.meshgrid(*[np.arange(k)*step for k in s.n],indexing='ij'),-1).reshape(-1,3)+s.lo; t=cKDTree(points); d,i=t.query(g,k=6,workers=-1,distance_upper_bound=deep*2)
        ok=np.isfinite(d[:,0]); i=np.minimum(i,len(points)-1); w=1/(d+1e-4)**2; w[~np.isfinite(d)]=0; n=(normals[i]*w[...,None]).sum(1); side=np.einsum('ij,ij->i',g-points[i[:,0]],n)
        s.d=np.where(ok,np.sign(side)*d[:,0],deep*2).reshape(s.n).astype(np.float32)
    def __call__(s,p): return look(s.d,s.lo,s.step,np.asarray(p,float))
@njit(cache=True,fastmath=True)
def cell(d,lo,step,x,y,z):
    a=(x-lo[0])/step; b=(y-lo[1])/step; c=(z-lo[2])/step; i=int(a); j=int(b); k=int(c)
    if a<0 or b<0 or c<0 or i>=d.shape[0]-1 or j>=d.shape[1]-1 or k>=d.shape[2]-1: return .1
    a-=i; b-=j; c-=k
    return ((d[i,j,k]*(1-a)+d[i+1,j,k]*a)*(1-b)+(d[i,j+1,k]*(1-a)+d[i+1,j+1,k]*a)*b)*(1-c)+((d[i,j,k+1]*(1-a)+d[i+1,j,k+1]*a)*(1-b)+(d[i,j+1,k+1]*(1-a)+d[i+1,j+1,k+1]*a)*b)*c
@njit(cache=True)
def look(d,lo,step,p):
    o=np.zeros(len(p))
    for i in range(len(p)): o[i]=cell(d,lo,step,p[i,0],p[i,1],p[i,2])
    return o
@njit(cache=True,fastmath=True)
def settle(x,flat,free,links,rest,give,d,lo,step,thick,gravity,h,steps,turns,drag,grip,own,cellsize):
    """x moves until the cloth hangs. flat: how it was cut. free: 0 where it is held. links with their length and how far they give way"""
    n=len(x); v=np.zeros_like(x); e=step*.75
    size=1<<17; head=np.empty(size,np.int64); nxt=np.empty(n,np.int64)
    for s in range(steps):
        o=x.copy()
        for i in range(n):
            if free[i]>0:
                v[i,1]-=gravity[i]*h
                for k in range(3): v[i,k]*=drag; x[i,k]+=v[i,k]*h
        if own>0 and s%8==0: # keep the folds of the cloth from passing through each other
            head[:]=-1
            for i in range(n):
                q=(int(np.floor(x[i,0]/cellsize))*73856093^int(np.floor(x[i,1]/cellsize))*19349663^int(np.floor(x[i,2]/cellsize))*83492791)&(size-1); nxt[i]=head[q]; head[q]=i
            for i in range(n):
                a=int(np.floor(x[i,0]/cellsize)); b=int(np.floor(x[i,1]/cellsize)); c=int(np.floor(x[i,2]/cellsize))
                for A in range(a-1,a+2):
                    for B in range(b-1,b+2):
                        for C in range(c-1,c+2):
                            j=head[(A*73856093^B*19349663^C*83492791)&(size-1)]
                            while j!=-1:
                                if j>i:
                                    dx=x[i,0]-x[j,0]; dy=x[i,1]-x[j,1]; dz=x[i,2]-x[j,2]; l=np.sqrt(dx*dx+dy*dy+dz*dz)
                                    if 1e-7<l<own and (flat[i,0]-flat[j,0])**2+(flat[i,1]-flat[j,1])**2+(flat[i,2]-flat[j,2])**2>9*own*own:
                                        k=(own-l)/l*.25
                                        x[i,0]+=dx*k*free[i]; x[i,1]+=dy*k*free[i]; x[i,2]+=dz*k*free[i]; x[j,0]-=dx*k*free[j]; x[j,1]-=dy*k*free[j]; x[j,2]-=dz*k*free[j]
                                j=nxt[j]
        for t in range(turns):
            for q in range(len(links)):
                i=links[q,0]; j=links[q,1]; w=free[i]+free[j]
                if w==0: continue
                dx=x[i,0]-x[j,0]; dy=x[i,1]-x[j,1]; dz=x[i,2]-x[j,2]; l=np.sqrt(dx*dx+dy*dy+dz*dz)+1e-9; k=(l-rest[q])/l/w*(give[q,0] if l>rest[q] else give[q,1])
                a=k*free[i]; b=k*free[j]
                x[i,0]-=dx*a; x[i,1]-=dy*a; x[i,2]-=dz*a; x[j,0]+=dx*b; x[j,1]+=dy*b; x[j,2]+=dz*b
        for i in range(n):
            if free[i]==0: continue
            r=cell(d,lo,step,x[i,0],x[i,1],x[i,2])
            if r<thick[i]:
                a=cell(d,lo,step,x[i,0]+e,x[i,1],x[i,2])-cell(d,lo,step,x[i,0]-e,x[i,1],x[i,2]); b=cell(d,lo,step,x[i,0],x[i,1]+e,x[i,2])-cell(d,lo,step,x[i,0],x[i,1]-e,x[i,2]); c=cell(d,lo,step,x[i,0],x[i,1],x[i,2]+e)-cell(d,lo,step,x[i,0],x[i,1],x[i,2]-e)
                l=np.sqrt(a*a+b*b+c*c)+1e-9; m=(thick[i]-r)/l
                x[i,0]+=a*m; x[i,1]+=b*m; x[i,2]+=c*m
                for k in range(3): x[i,k]+=(o[i,k]-x[i,k])*grip*(1 if k!=1 else .6) # it sticks a little
        for i in range(n):
            l=0.
            for k in range(3): v[i,k]=(x[i,k]-o[i,k])/h; l+=v[i,k]**2
            if l>.16: # never faster than 40 cm a second
                for k in range(3): v[i,k]*=.4/np.sqrt(l)
    return np.sqrt((v**2).sum()/n)

@njit(cache=True)
def fill(uv,val,size,out,hit):
    """draws triangles into a picture. uv: corners in texels (n,3,2), val: what each corner carries (n,3,k)"""
    for t in range(len(uv)):
        a,b,c=uv[t,0],uv[t,1],uv[t,2]; area=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(area)<1e-9: continue
        x0=max(0,int(np.floor(min(a[0],b[0],c[0])-.5))); x1=min(size-1,int(np.ceil(max(a[0],b[0],c[0])))); y0=max(0,int(np.floor(min(a[1],b[1],c[1])-.5))); y1=min(size-1,int(np.ceil(max(a[1],b[1],c[1]))))
        for y in range(y0,y1+1):
            for x in range(x0,x1+1):
                p=x+.5; q=y+.5
                w1=((p-a[0])*(c[1]-a[1])-(c[0]-a[0])*(q-a[1]))/area; w2=((b[0]-a[0])*(q-a[1])-(p-a[0])*(b[1]-a[1]))/area; w0=1-w1-w2
                if w0>=-1e-4 and w1>=-1e-4 and w2>=-1e-4:
                    for k in range(val.shape[2]): out[y,x,k]=val[t,0,k]*w0+val[t,1,k]*w1+val[t,2,k]*w2
                    hit[y,x]=1
def corners(q): return np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]]) if q.shape[1]==4 else q
def picture(uv,fu,val,f,size,each=None):
    """a value of every point (or of every triangle, in each) as a picture, with uv in texels. Also where there is any"""
    p=uv[corners(fu)]; v=val[corners(f)] if each is None else np.repeat(each[:,None],3,1); out=np.zeros((size,size,v.shape[2])); hit=np.zeros((size,size),np.uint8); fill(p.astype(np.float64),v.astype(np.float64),size,out,hit); return out,hit>0
def spread(a,hit,n=None):
    """what lies outside the islands takes the nearest colour inside, so that nothing bleeds in from there"""
    d,i=nd.distance_transform_edt(~hit,return_indices=True); return a[tuple(i)]
def one(a): return a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-9)
def slopes(v,f,uv,fu):
    """for every triangle which way in space the picture runs to the right and up"""
    t,u=corners(f),corners(fu); a,b=v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]; p,q=uv[u[:,1]]-uv[u[:,0]],uv[u[:,2]]-uv[u[:,0]]; k=np.sign(p[:,0]*q[:,1]-q[:,0]*p[:,1])[:,None]
    return np.concatenate([(a*q[:,1:]-b*p[:,1:])*k,-(b*p[:,:1]-a*q[:,:1])*k],1)
def normal_map(lo,hi,size):
    """the folds of the fine cloth as a picture on the light one. Both: points, faces, texture points and corners"""
    from build import vnorm
    v,f,uv,fu=lo; V,F,T,U=hi; fine,_=picture(T,U,vnorm(V,F),F,size); n,hit=picture(uv,fu,vnorm(v,f),f,size); s,_=picture(uv,fu,None,f,size,slopes(v,f,uv,fu))
    n=one(n); fine=one(fine); x,y=s[...,:3],s[...,3:]; x=one(x-n*(x*n).sum(-1,keepdims=True)); y=one(y-n*(y*n).sum(-1,keepdims=True))
    return np.stack([(fine*x).sum(-1),(fine*y).sum(-1),(fine*n).sum(-1)],-1),hit

@njit(cache=True,parallel=True,fastmath=True)
def open_sky(d,lo,step,p,n,dirs,reach,lift):
    """how much of the sky each point sees past everything else, from 0 to 1"""
    o=np.zeros(len(p))
    for i in prange(len(p)):
        a=np.array([0.,1.,0.]) if abs(n[i,1])<.9 else np.array([1.,0.,0.]); u=np.cross(a,n[i]); u/=np.sqrt((u*u).sum()); v=np.cross(n[i],u); clear=0
        for k in range(len(dirs)):
            w=u*dirs[k,0]+v*dirs[k,1]+n[i]*dirs[k,2]; t=lift; ok=1
            while t<reach:
                r=abs(cell(d,lo,step,p[i,0]+w[0]*t,p[i,1]+w[1]*t,p[i,2]+w[2]*t))
                if r<step*.42: ok=0; break
                t+=max(r*.8,step*.4)
            clear+=ok
        o[i]=clear/len(dirs)
    return o
def dome(k):
    """directions over half a sphere, more of them straight up"""
    i=np.arange(k)+.5; r=np.sqrt(i/k); a=np.pi*(1+5**.5)*i; return np.stack([r*np.cos(a),r*np.sin(a),np.sqrt(1-r*r)],1)
