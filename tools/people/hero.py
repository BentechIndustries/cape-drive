# The player as others see them: a MakeHuman body at full detail, dressed and with a skeleton of its own.
# Run as hero.py <MakeHuman data> <out>. Writes <out>/hero-look-data.js, which goes into city/. The pullover hangs on the
# body until it falls in folds, which takes most of the time. It is kept in <out>/pullover.pkl for the next run.
import sys, os, io, json, gzip, base64, pickle, numpy as np
import build as B, cloth, scipy.ndimage as nd
from PIL import Image
from build import Proxy, J, vnorm, base, WM, BN, D, OUT

A,C,S='african','caucasian','asian'
RACE={A:.4,C:.35,S:.25}
HERO=dict(g='male',race=RACE,mus=.65,wt=.47,ht=.03,smile=.15,t={f'expression/units/{r}/eyebrows-{s}-{n}':k*w for r,w in RACE.items() for s in('left','right') for n,k in(('inner-up',-.5),('down',.22),('extern-up',.10))})

# ---- skeleton: fewer bones than MakeHuman has, with one half way at shoulders, elbows and knees, so that they bend round
SIDES='RL'
BONES=['pelvis','spine1','spine2','chest','neck1','neck2','head']+[b+s for s in SIDES for b in
 ['clav','shoulder','upper1','upper2','elbow','fore1','fore2','hand']+[f'f{f}{k}' for f in range(1,6) for k in(1,2,3)]+['thigh1','thigh2','knee','shin','foot','toe']]
AT={b:i for i,b in enumerate(BONES)}
def bone_of(b):
    r,_,s=b.partition('.'); a=lambda n:n+s
    if r in('root','spine05','pelvis'): return 'pelvis'
    if r=='spine04': return 'spine1'
    if r=='spine03': return 'spine2'
    if r in('spine02','spine01','breast'): return 'chest'
    if r=='neck01': return 'neck1'
    if r in('neck02','neck03'): return 'neck2'
    for k,n in dict(clavicle='clav',shoulder01='shoulder',upperarm01='upper1',upperarm02='upper2',lowerarm01='fore1',lowerarm02='fore2',wrist='hand',upperleg01='thigh1',upperleg02='thigh2',lowerleg01='shin',lowerleg02='shin',foot='foot').items():
        if r==k: return a(n)
    if r.startswith('metacarpal'): return a('hand')
    if r.startswith('finger'): return a('f'+r[6]+r[8])
    if r.startswith('toe'): return a('toe')
    return 'head'
GROUP=np.zeros((len(BN),len(BONES)),np.float32)
for i,b in enumerate(BN): GROUP[i,AT[bone_of(b)]]=1
def halves(w):
    """hands what two neighbours share equally over to the bone half way between them"""
    for s in SIDES:
        for a,b,h in(('upper2','fore1','elbow'),('thigh2','shin','knee')):
            m=np.minimum(w[:,AT[a+s]],w[:,AT[b+s]]); w[:,AT[a+s]]-=m; w[:,AT[b+s]]-=m; w[:,AT[h+s]]+=2*m
    return w
W0=WM@GROUP

def joints(v):
    """places in metres that the game needs to know of the standing body"""
    j={}
    for s in SIDES:
        t='.'+s
        j|={'hip'+s:J(v,'upperleg01'+t),'knee'+s:J(v,'lowerleg01'+t),'ankle'+s:J(v,'foot'+t),'ball'+s:J(v,'toe3-1'+t),'clav'+s:J(v,'clavicle'+t),'shoulder'+s:J(v,'upperarm01'+t),'elbow'+s:J(v,'lowerarm01'+t),'wrist'+s:J(v,'wrist'+t),'eye'+s:J(v,'eye'+t)}
        for f in range(1,6):
            for k in(1,2,3): j[f'f{f}{k}{s}']=J(v,f'finger{f}-{k}'+t)
            j[f'f{f}4{s}']=J(v,f'finger{f}-3'+t,'tail')
    for s,k in(('L',1),('R',-1)): j['ear'+s]=np.array([k*.745,j['eye'+s][1]+.125,.36]) # where the arm of a pair of glasses lies on it
    j|=dict(spine1=J(v,'spine04'),spine2=J(v,'spine03'),chest=J(v,'spine02'),neck1=J(v,'neck01'),neck2=J(v,'neck02'),head=J(v,'head'),crown=J(v,'head','tail'))
    return {k:p*.1 for k,p in j.items()}
def unit(a): return a/np.linalg.norm(a)

class Part:
    """vertices in metres, faces, where each corner lies in the picture (in texels of the atlas, y down), weights"""
    def __init__(s,name,v,f,uv,fu,w,n=None): s.name,s.v,s.f,s.uv,s.fu,s.w,s.n=name,v,f,uv,fu,w,n
    def trim(s):
        """drops the points that no face uses"""
        a=np.unique(s.f); b=np.unique(s.fu); x=np.full(len(s.v),-1); x[a]=np.arange(len(a)); y=np.full(len(s.uv),-1); y[b]=np.arange(len(b)); return Part(s.name,s.v[a],x[s.f],s.uv[b],y[s.fu],s.w[a],None if s.n is None else s.n[a])
    def mirrored(s):
        w=s.w[:,MIRROR]; n=None if s.n is None else s.n*[-1,1,1]; return Part(s.name,s.v*[-1,1,1],s.f[:,::-1],s.uv,s.fu[:,::-1],w,n)
MIRROR=[AT[b[:-1]+{'R':'L','L':'R'}[b[-1]]] if b[-1] in 'RL' else i for i,b in enumerate(BONES)]

# ---- one picture for everything, 2048 texels wide. For each piece: its corner, its size, and the part of the source it shows
SIZE=2048
PLACE=dict(head=(0,0,1024,1924),cloth=(1024,0,1024,1024),hand=(1024,1024,540,519),fore=(1572,1024,250,260),mouth=(1572,1290,32,32),nape=(1520,1690,520,287),shoe=(1024,1552,488,488),eye=(1830,1024,200,200),rib=(1830,1232,200,72),wrap=(1830,1312,200,100),twist=(1830,1420,64,128),glass=(1910,1420,120,60),lash=(1520,1552,256,128))
SHOWS=dict(head=(1305,365,2043,1751),cloth=(0,0,2048,2048),hand=(1160,1638,1571,2033),fore=(1336,256,1548,476),nape=(520,46,1040,333),mouth=(0,0,2048,2048),shoe=(0,0,2048,2048),eye=(0,0,2048,2048),lash=(0,0,2048,2048))
def laid(uv,place):
    """texture points of a source to texels of the atlas"""
    X,Y,W,H=PLACE[place]; x0,y0,x1,y1=SHOWS[place]; return np.stack([X+(uv[:,0]*2048-x0)/(x1-x0)*W,Y+((1-uv[:,1])*2048-y0)/(y1-y0)*H],1)

def body():
    """the parts as MakeHuman has them, dressed"""
    v=B.morph(HERO); j=joints(v); suit=Proxy(D+'/clothes/male_casualsuit02/male_casualsuit02'); shoe=Proxy(D+'/clothes/shoes05/shoes05')
    cv=suit.fit(v); cw=halves(suit.weights(W0)); piece=B.comp(suit.f,len(cv)); low=np.zeros(len(cv),bool)
    for r in np.unique(piece): m=piece==r; low[m]=cv[m][:,1].mean()*.1<j['hipL'][1]+.03
    t=low[suit.f].all(1); P={}; uv=laid(suit.uv,'cloth')
    P['jeans']=Part('jeans',cv*.1,suit.f[t],uv,suit.fu[t],cw).trim(); P['top']=Part('top',cv*.1,suit.f[~t],uv,suit.fu[~t],cw).trim(); P['shoes']=Part('shoes',shoe.fit(v)*.1,shoe.f,laid(shoe.uv,'shoe'),shoe.fu,shoe.weights(W0))
    # skin: the head without what lies behind the lips and the eyes, what the collar leaves free, and one arm from below the cuff, with its mirror image
    F=B.bodyF; FU=base['fuvs'][base['group']==0].astype(int); uv=base['texco']; at=uv[FU].mean(1)*2048; at[:,1]=2048-at[:,1]; n=vnorm(v,F); w=halves(W0.copy()); V=v*.1
    island=B.comp(FU,len(uv))[FU[:,0]]; of=lambda x,y:island==island[np.argmin(np.hypot(at[:,0]-x,at[:,1]-y))] # a piece of the picture, by a spot in it
    trunk=of(780,600)
    seen=~(suit.dele|shoe.dele)[F].all(1); arm=w[:,[AT[b+'L'] for b in ARM]].sum(1)>.5; arc,_=along_arm(V,j,'L'); A=np.linalg.norm(j['elbowL']-j['shoulderL']); arm=(arm&(arc>A+CUFF[0]-.012))[F].all(1)
    for name,m in dict(head=of(1700,1050)&seen,nape=trunk&seen&(np.interp(V[F][...,2].mean(1),[.02,.075],[.700,.662])-.027<V[F][...,1].mean(1))&(np.abs(V[F][...,0]).max(1)<.112),mouth=of(1720,1900)&(V[F][...,2].mean(1)>.134),hand=arm&of(1365,1835),fore=arm&trunk).items():
        P[name]=Part('skin',V,F[m],laid(uv,name),FU[m],w,n).trim()
        if name in('hand','fore'): P[name+'R']=P[name].mirrored()
    eye=Proxy(D+'/eyes/low-poly/low-poly'); P['eyes']=Part('eyes',eye.fit(v)*.1,eye.f,laid(eye.uv,'eye'),eye.fu,eye.weights(W0))
    lash=Proxy(D+'/eyelashes/eyelashes01/eyelashes01'); P['lashes']=Part('lashes',lash.fit(v)*.1,lash.f,laid(lash.uv,'lash'),lash.fu,lash.weights(W0))
    return v,j,P
ARM=('upper1','upper2','elbow','fore1','fore2','hand')+tuple(f'f{f}{k}' for f in range(1,6) for k in(1,2,3))
CUFF=(.050,.092) # from the elbow, as on the arms the player sees

# ---- the pullover: MakeHuman's is smooth, so a looser one of the same cut hangs on the body until it falls in folds
def samples(v,f,every=.004):
    """points all over a surface, with the way out"""
    t=np.concatenate([f[:,[0,1,2]],f[:,[0,2,3]]]); a,b,c=v[t[:,0]],v[t[:,1]],v[t[:,2]]; n=np.cross(b-a,c-a); area=np.linalg.norm(n,axis=1)/2; n/=np.maximum(area*2,1e-12)[:,None]
    N=vnorm(v,f); k=np.maximum(1,np.ceil(area/every**2).astype(int)); i=np.repeat(np.arange(len(t)),k); g=np.random.default_rng(1); r=g.random((len(i),2)); m=r.sum(1)>1; r[m]=1-r[m]; w=np.stack([1-r.sum(1),r[:,0],r[:,1]],1)
    return (v[t[i]]*w[...,None]).sum(1),(N[t[i]]*w[...,None]).sum(1)
def along_arm(p,j,s):
    """metres down the arm from the shoulder, and the direction of the arm there"""
    a,b,c=j['shoulder'+s],j['elbow'+s],j['wrist'+s]; u=unit(b-a); w=unit(c-b); A=np.linalg.norm(b-a)
    t=(p-a)@u; q=(p-b)@w; up=np.clip(t/A,None,1); d1=np.linalg.norm(p-(a+np.outer(np.clip(t,0,A),u)),axis=1); d2=np.linalg.norm(p-(b+np.outer(np.clip(q,0,None),w)),axis=1)
    fore=(q>0)&(d2<d1+.002)|(t>A); return np.where(fore,A+np.maximum(q,0),t),np.where(fore[:,None],w,u)
def sweater(v,j,top,jeans,levels=(2,3),show=1,steps=(1600,900),log=print):
    V=v*.1; x,f,uv,fu,w=top.v,top.f,top.uv,top.fu,top.w
    A=np.linalg.norm(j['elbowL']-j['shoulderL']); end=A+CUFF[1]-.006; neck=j['neck1'][1]; solid=None; Y=None; g=np.random.default_rng(3)
    F,U=f,fu; X,T,Wt=x,uv,w
    for l in range(1,max(levels)+1):
        F,U,M,K=cloth.refine(F,U,len(X),len(T)); X=cloth.rounded(M@X,F,1); T=K@T; Wt=M@Wt
        if Y is not None: Y=M@Y
        if l==show: n1,f1,u1,t1,w1=len(X),F,U,len(T),Wt
        if l not in levels: continue
        arm=Wt[:,[AT[b+s] for s in SIDES for b in('upper1','upper2','elbow','fore1','fore2','hand')]].sum(1); arc=np.zeros(len(X)); way=np.tile([0,1.,0],(len(X),1)); sleeve=np.zeros(len(X),bool)
        for s in SIDES: m=(arm>.3)&((X[:,0]>0)==(s=='L')); arc[m],way[m]=along_arm(X[m],j,s); sleeve|=m
        keepv=~(sleeve&(arc>end)); FF=F[keepv[F].all(1)]; live=np.zeros(len(X),bool); live[FF]=True # what is past the cuff goes
        if solid is None: # the body and the trousers are what it lies on
            P1,N1=samples(V,B.bodyF); P2,N2=samples(jeans.v,jeans.f); lo,hi=X[live].min(0)-[.06,.12,.06],X[live].max(0)+.06
            away,near=cloth.cKDTree(P2).query(P1); under=(away<.035)&(((P2[near]-P1)*N1).sum(1)>-.002); P1,N1=P1[~under],N1[~under] # skin under the trousers
            ok=lambda p:((p>lo-.05)&(p<hi+.05)).all(1); solid=cloth.Solid(np.concatenate([P1[ok(P1)],P2[ok(P2)]]),np.concatenate([N1[ok(P1)],N2[ok(P2)]]),lo,hi)
        # how much longer than the body the cloth is, along the limb or down the trunk, and round it. A band holds it at the hips
        e,rim=cloth.edges(FF); edge=np.zeros(len(X),bool); edge[e[rim]]=True; collar=edge&~sleeve&(X[:,1]>neck-.12); band=~sleeve&(cloth.away(X,e,edge&~sleeve&~collar)<.052)
        long=np.where(sleeve,1.04+.16*np.clip((arc-A*.5)/(A*.4),0,1),1+.08*np.clip((neck-.1-X[:,1])/.2,0,1)); wide=np.where(sleeve,1.06,1.07); long[band]=1; wide[band]=.92
        def cut(a,b):
            d=X[b]-X[a]; L=np.linalg.norm(d,axis=1); c=np.abs((d*(way[a]+way[b])/2).sum(1))/np.maximum(L,1e-9); return L*np.sqrt((c*(long[a]+long[b])/2)**2+(1-np.minimum(c,1)**2)*((wide[a]+wide[b])/2)**2)
        q=np.concatenate([FF[:,[0,2]],FF[:,[1,3]]]); over=cloth.across(FF,e)
        links=np.concatenate([e,q,over[:,[0,2]]]).astype(np.int64); length=np.concatenate([cut(*e.T),cut(*q.T),cut(over[:,0],over[:,1])+cut(over[:,1],over[:,2])])
        give=np.concatenate([np.tile([.95,.95],(len(e),1)),np.tile([.35,.25],(len(q),1)),np.tile([.02,.30],(len(over),1))]); o=g.permutation(len(links)); links,length,give=links[o],length[o],give[o]
        # held at the collar, inside the cuffs and at the hem, where it is gathered a few millimetres from what is under it
        free=live.astype(float); free[collar]=0; grips=sleeve&(arc>A+CUFF[0]+.012); free[grips]=0; hem=edge&~sleeve&~collar; free[hem]=0
        if Y is None: Y=X+g.normal(size=X.shape)*.0006*free[:,None]
        for s in SIDES:
            m=grips&live&((X[:,0]>0)==(s=='L')); b=j['elbow'+s]; w_=unit(j['wrist'+s]-b); t=(X[m]-b)@w_; axis=b+np.outer(t,w_); rad=X[m]-axis; r=np.linalg.norm(rad,axis=1,keepdims=True); un=rad/r
            for _ in range(30): r=r-(solid(axis+un*r)-.004)[:,None]*.7
            Y[m]=axis+un*r
        axis=X[hem]*[0,1,0]-[0,.012,0]; rad=X[hem]*[1,0,1]; r=np.linalg.norm(rad,axis=1,keepdims=True); un=rad/r
        for _ in range(40): r=r-(solid(axis+un*r)-.004)[:,None]*.6
        Y[hem]=axis+un*r
        thick=np.where(band,.003,.0045); size=np.median(np.linalg.norm(X[e[:,0]]-X[e[:,1]],axis=1)); log('cloth',len(X),'points',len(links),'links',round(float(size)*1000,1),'mm')
        speed=cloth.settle(Y,X,free,links,length,give,solid.d,solid.lo,solid.step,thick,np.where(sleeve,.4,1.6),1/600,steps[levels.index(l)],2,.996,.03,.005,.005); log('settled',round(float(speed),4))
    fk=keepv[f1].all(1)
    return dict(hi=(Y,FF,T,U[keepv[F].all(1)]),lo=(Y[:n1],f1[fk],T[:t1],u1[fk],w1),solid=solid,arc=arc,sleeve=sleeve,A=A,live=live)

# ---- what MakeHuman does not have: rolled cuffs, wraps round the wrists, a thicker edge at the collar, hair and glasses
def ring(name,j,skin,solid,profile,place,turns=1,around=28,even=2.5):
    """a band round the left forearm. profile: how far from the elbow and how far off the skin, from edge to edge.
    even: over how many of its corners the bones are evened out, more for what is stiffer than skin"""
    a=j['elbowL']; w=unit(j['wristL']-a); x=unit(np.cross([0,1,0],w)); y=np.cross(w,x); th=np.linspace(0,2*np.pi,around,endpoint=False); X,Y,W,H=PLACE[place]
    # the arm is not round and does not lie evenly about the line through its joints
    pts=[]; way=np.outer(np.cos(th),x)+np.outer(np.sin(th),y)
    for t,off in profile:
        c=a+w*t; r=np.full((around,1),.03)
        for _ in range(40): r-=.7*solid(c+way*r)[:,None]
        r=nd.gaussian_filter1d(r,1,axis=0,mode='wrap'); pts.append(c+way*(r+off))
    pts=np.array(pts); n=len(profile); run=np.r_[0,np.cumsum([np.hypot(b[0]-a_[0],b[1]-a_[1]) for a_,b in zip(profile,profile[1:])])]; run/=run[-1]
    f=np.array([[i*around+k,i*around+(k+1)%around,(i+1)*around+(k+1)%around,(i+1)*around+k] for i in range(n-1) for k in range(around)]); g=np.array([[i*(around+1)+k,i*(around+1)+k+1,(i+1)*(around+1)+k+1,(i+1)*(around+1)+k] for i in range(n-1) for k in range(around)])
    uv=np.array([[X+.5+(W-1)*((k*turns/around)%1.0001 if turns>1 else k/around),Y+.5+(H-1)*r] for r in run for k in range(around+1)]); v=pts.reshape(-1,3)
    _,i=cloth.cKDTree(skin.v).query(v,k=4); wt=nd.gaussian_filter1d(skin.w[i].mean(1).reshape(n,around,-1),even,axis=1,mode='wrap').reshape(len(v),-1); p=Part(name,v,f,uv,g,wt)
    if (vnorm(v,f)*(v-(a+np.outer((v-a)@w,w)))).sum()<0: p.f=p.f[:,::-1]; p.fu=p.fu[:,::-1]
    return p
def lipped(p,pick,inward=.0035,deep=.010):
    """turns the edge of a cloth inwards, so that it looks as thick as it is"""
    e,rim=cloth.edges(p.f); e=e[rim]; e=e[pick(p.v[e]).all(1)]; n=vnorm(p.v,p.f); on=np.unique(e); at={a:i+len(p.v) for i,a in enumerate(on)}
    # away from the edge along the cloth
    back={a:np.zeros(3) for a in on}
    for q in p.f:
        c=p.v[q].mean(0)
        for a in q:
            if a in back: back[a]+=c-p.v[a]
    new=np.array([p.v[a]-n[a]*inward*1.6+unit(back[a]-n[a]*(back[a]@n[a]))*deep for a in on]); uvat={}; 
    for q,u in zip(p.f,p.fu):
        for a,b in zip(q,u): uvat.setdefault(a,b)
    ways={(a,b) for q in p.f for a,b in zip(q,np.roll(q,-1))}; f=[]; fu=[]; nu={a:i+len(p.uv) for i,a in enumerate(on)}
    for a,b in e:
        if (a,b) not in ways: a,b=b,a
        f.append([b,a,at[a],at[b]]); fu.append([uvat[b],uvat[a],nu[a],nu[b]])
    return Part(p.name,np.concatenate([p.v,new]),np.concatenate([p.f,f]),np.concatenate([p.uv,p.uv[[uvat[a] for a in on]]]),np.concatenate([p.fu,fu]),np.concatenate([p.w,p.w[on]]))
def tube(path,r,place,sides=8,shut=False,up=(0,1,0),w=None):
    """a bar along some points. r: half its thickness, sideways and along up"""
    path=np.asarray(path,float); n=len(path); r=np.broadcast_to(np.asarray(r,float),(n,2)); d=np.roll(path,-1,0)-np.roll(path,1,0) if shut else np.gradient(path,axis=0); v=[]; X,Y,W,H=PLACE[place]
    for p,t,q in zip(path,d,r):
        t=unit(t); s=unit(np.cross(t,up)); u=np.cross(s,t)
        for k in range(sides): a=2*np.pi*(k+.5)/sides; v.append(p+s*np.cos(a)*q[0]+u*np.sin(a)*q[1])
    f=[[i*sides+k,i*sides+(k+1)%sides,((i+1)%n)*sides+(k+1)%sides,((i+1)%n)*sides+k] for i in range(n if shut else n-1) for k in range(sides)]
    if not shut:
        for i,g in((0,1),(n-1,-1)): f+=[[i*sides+a for a in c][::g] for c in [(0,1,2,3),(0,3,4,7),(4,5,6,7)]] if sides==8 else [[i*sides+a for a in (0,1,2,3)][::g]]
    v=np.array(v); f=np.array(f); uv=np.tile([[X+W*.2,Y+H*.5]],(len(v),1)); return v,f,uv
def shades(j):
    """sunglasses that sit on the nose and reach back over the ears"""
    V=[];F=[];U=[];N=0; X,Y,W,H=PLACE['glass']
    def add(v,f,uv):
        nonlocal N
        V.append(v);F.append(f+N);U.append(uv);N+=len(v)
    e=(j['eyeL']+j['eyeR'])/2; t=np.linspace(0,2*np.pi,28,endpoint=False); far=lambda x:.0305-13*np.abs(x)**2.35 # how far in front of the eyes, less at the sides
    def outline(k,grow=0):
        cx,w,h=.0335,.0262+grow,.0208+grow; c,s=np.cos(t),np.sin(t); n=2/2.9; x=np.sign(c)*np.abs(c)**n*w; y=np.sign(s)*np.abs(s)**n*h; x=x*(1+.10*y/h); y=y+.0022*(x/w)-.0012
        X_=k*(cx+x); return np.stack([X_,e[1]-.0015+y,e[2]+far(X_)],1)
    for k in(1,-1):
        o=outline(k); v,f,uv=tube(o,(.0021,.0026),'glass',6,True,(0,0,1)); add(v,f if k>0 else f,uv)
        c=o.mean(0)+[0,0,.0016]; g=outline(k,-.0008); n=len(g); mid=(g+c)/2+[0,0,.0009]; v=np.concatenate([g,mid,[c]]); f=[[i,(i+1)%n,n+(i+1)%n,n+i] for i in range(n)]+[[n+i,n+(i+1)%n,2*n,2*n] for i in range(n)]
        lens=lambda p:np.stack([X+W*(.5+.45*np.clip((k*p[:,0]-.006)/.06,0,1)),Y+H*(.95-.9*np.clip((p[:,1]-e[1]+.024)/.048,0,1))],1); add(v,np.array(f)[:,::k],lens(v))
        side=o[np.argmax(k*o[:,0]*1+o[:,1]*.55)]; ear=j['ear'+('L' if k>0 else 'R')]
        path=[side+[k*.001,0,-.001],side+[k*.0045,.0005,-.010],*[[ear[0]+k*a,ear[1]+b,ear[2]+c] for a,b,c in((.0035,-.0035,.050),(.0042,-.0068,.018),(.0040,-.0098,.004),(.0025,-.0190,-.0065),(.0005,-.0330,-.0100))]]
        add(*tube(path,[(.0022,.0042),(.0017,.0042),(.0014,.0034),(.0014,.0030),(.0014,.0030),(.0014,.0034),(.0014,.0030)],'glass',4))
    b=np.linspace(-1,1,7); add(*tube([[.0095*q,e[1]+.0075+.0022*(1-q*q),e[2]+far(.0095*q)+.0012*(1-q*q)] for q in b],(.0019,.0023),'glass',4))
    v=np.concatenate(V); f=np.concatenate(F); w=np.zeros((len(v),len(BONES)),np.float32); w[:,AT['head']]=1; return Part('shades',v,f,np.concatenate(U),f.copy(),w)

def step(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def source(path,place,box=None):
    """the part of a MakeHuman picture that belongs in one place of the atlas"""
    X,Y,W,H=PLACE[place]; im=Image.open(D+'/'+path); im=im.convert('RGBA' if im.mode in('RGBA','P') and path.startswith(('eye','hair')) else 'RGB'); k=im.width/2048; return np.asarray(im.resize((W,H),Image.LANCZOS,box=tuple(q*k for q in SHOWS[place]))).astype(np.float32)/255
SKINS=['skins/textures/young_lightskinned_male_diffuse2.png','skins/textures/young_darkskinned_male_diffuse.png']
def scalp():
    """where MakeHuman's dark skin has hair painted on: a picture of the head's place, 0 to 1"""
    return step(.17,.10,nd.gaussian_filter(source(SKINS[1],'head')@np.array([.3,.59,.11],np.float32),2.5))
def hairline(p,j):
    """how much hair grows at places on the head: 1 where it is dense, and less towards the ears and the neck, where it is cut short"""
    y=p[...,1]-j['eyeL'][1]; z=p[...,2]
    front=np.interp(y,[-.012,.002,.012,.022,.032,.042,.052,.059,.064,.067],[.062,.067,.071,.077,.085,.093,.103,.117,.135,.17]) # from the sideburn up over the temple to the forehead
    under=np.interp(z,[-.05,-.02,-.004,.008,.016,.024,.034,.050,.056,.066],[-.047,-.044,-.036,-.022,-.004,.013,.019,.012,-.006,-.008]) # the neck, behind the ear, over it, and the sideburn
    line=step(-.0035,.0035,front-z)*step(-.004,.006,y-under); return line,line*(.30+.70*step(-.03,.045,y-.3*np.clip(z-.03,0,.03)))
def twists(v,j,head,count=780):
    """short twists all over the top of the head: where each begins, where it points and how long it is"""
    V,F=head.v,head.f
    for _ in range(2): F,_,M,_=cloth.refine(F,F,len(V),len(V)); V=cloth.rounded(M@V,F,1)
    g=np.random.default_rng(11); p,n=samples(V,F,.0011); y=p[:,1]-j['eyeL'][1]; line,_=hairline(p,j); low=np.interp(p[:,2],[-.05,0,.05,.085],[.036,.040,.046,.050]); long=np.clip((y-low)/.030,0,1)
    ok=(line>.85)&(y>low); p,n,y,long=p[ok],n[ok],y[ok],long[ok]
    # evenly spread, closer together where they are short
    share=1/(1+.45*long); keep=g.choice(len(p),count,False,share/share.sum()); q=p[keep]
    for _ in range(12):
        _,i=cloth.cKDTree(q).query(p); m=np.bincount(i,share,count); q=np.where(m[:,None]>0,np.stack([np.bincount(i,share*p[:,k],count) for k in range(3)],1)/np.maximum(m,1e-9)[:,None],q); _,keep=cloth.cKDTree(p).query(q); q=p[keep]
    p,n,long=p[keep],n[keep],long[keep]; front=step(.07,.12,p[:,2]); side=np.stack([np.sign(p[:,0])*.0*long,-.30*(1-step(.0,1,long))-.1*(1-front),.45*front-.12*(1-front)],1)
    d=n+side+g.normal(size=p.shape)*.30; d/=np.linalg.norm(d,axis=1,keepdims=True); return p-n*.0015,d,n,(.0050+.0120*long**.8)*g.uniform(.72,1.25,len(p))

# ---- the picture: colours in the light of the day, the folds, and what lies in the shade of something else
def grain(shape,seed,size=1.):
    a=np.random.default_rng(seed).normal(size=shape).astype(np.float32); a=nd.gaussian_filter(a,size) if size else a; return a/a.std()
def srgb(c): return np.array([(c>>16&255)/255,(c>>8&255)/255,(c&255)/255],np.float32)
LOOK=dict(skin=0xa9714f,hair=0x1c1614,top=0x3c4043,wrap=0xe36539) # HERO in index.html
def painted(v,j,P,folds):
    """the atlas and its normal map. folds: the pullover's normal map and where it is"""
    a=np.full((SIZE,SIZE,3),.5,np.float32); hit=np.zeros((SIZE,SIZE),bool); flat=np.zeros((SIZE,SIZE,3),np.float32); flat[...,2]=1; tone=lambda k:srgb(LOOK[k])
    def put(place,im): X,Y,W,H=PLACE[place]; a[Y:Y+H,X:X+W]=im
    def at(place): X,Y,W,H=PLACE[place]; return np.s_[Y:Y+H,X:X+W]
    space=np.zeros((SIZE,SIZE,3),np.float32); way=np.zeros_like(space)
    for n in('head','nape','hand','fore','jeans','top','shoes'): p=P[n]; s,h=cloth.picture(p.uv,p.fu,p.v,p.f,SIZE); space[h]=s[h]; s,_=cloth.picture(p.uv,p.fu,vnorm(p.v,p.f) if p.n is None else p.n,p.f,SIZE); way[h]=s[h]; hit|=h
    e=j['eyeL']; lum=lambda q:q@np.array([.3,.59,.11],np.float32)
    # ---- skin: the light and the dark scan mixed, and brought to the colour of the hands the player sees
    face=[source(s,'head') for s in SKINS]; k=.36; X,Y,W,H=PLACE['head']; p=space[at('head')]; ok=hit[at('head')]; y=p[...,1]-e[1]; x=np.abs(p[...,0]); z=p[...,2]
    hairy=np.maximum(nd.binary_dilation(scalp()>.5,iterations=16),(z<.045)&(y>-.075)); hairy=nd.gaussian_filter((hairy&~((x>.070)&(z>.005)&(np.abs(y-.0)<.045))).astype(np.float32),9)[...,None]
    bare=[f*(1-hairy)+np.median(f[1560:1640,800:900].reshape(-1,3),0)*(1+.035*grain((H,W),20+i,5)+.02*grain((H,W),30+i,.8))[...,None]*hairy for i,f in enumerate(face)]
    mixed=lambda li,dk:np.exp(np.log(li+.02)*(1-k)+np.log(dk+.02)*k)-.02
    im=mixed(*bare); cheek=ok&(np.abs(p[...,0])>.025)&(np.abs(p[...,0])<.05)&(p[...,1]<e[1]-.02)&(p[...,1]>e[1]-.05)&(p[...,2]>.1)
    scale=tone('skin')*1.03/np.median(im[cheek],0); im=im*scale
    lips=step(.012,.05,(im[...,0]-im[...,1]*1.0)-np.median((im[...,0]-im[...,1])[cheek]))*(y<-.055)*(y>-.095)*(x<.034)*(z>.12); lips=nd.gaussian_filter(lips,2)[...,None]
    calm=lum(im)[...,None]*np.array([1.30,.93,.82],np.float32); im=im*(1-lips*.55)+calm*lips*.55 # less pink
    r,rim=cloth.edges(P['head'].f); r=P['head'].v[np.unique(r[rim])]; r=r[(np.abs(r[:,0])<.03)&(np.abs(r[:,1]-e[1]+.073)<.02)]; m=ok&(x<.032)&(np.abs(y+.073)<.02)&(z>.13); d=np.ones(im.shape[:2],np.float32); d[m]=cloth.cKDTree(r).query(p[m])[0]; im=im*(1-.72*step(.0038,.0006,d)[...,None]*np.array([.85,1,1],np.float32))
    red=np.exp(-(((x-.043)/.016)**2+((y+.030)/.014)**2))*(z>.08)+.8*np.exp(-((x/.014)**2+((y+.035)/.012)**2+((z-.168)/.012)**2))+.45*(x>.074)*(np.abs(y)<.05); im=im*(1+nd.gaussian_filter(red.astype(np.float32),6)[...,None]*np.array([.07,-.035,-.045],np.float32))
    # a day's beard on the jaw, the chin and above the lip
    jaw=step(-.040,-.060,y)*step(.055,.040,np.abs(z-.13)*.9)*step(-.150,-.128,y); jaw=jaw*(1-step(-.050,-.062,y)*step(.030,.020,x)*step(-.094,-.086,y)*step(.10,.12,z))+.75*step(.036,.024,x)*step(-.0475,-.053,y)*step(-.0665,-.060,y)*(z>.12)
    jaw=nd.gaussian_filter((jaw*(1-lips[...,0])).astype(np.float32),5); dots=np.clip(.5+.42*grain(im.shape[:2],4,.45),0,1); im=im*(1-jaw[...,None]*(.13+.13*dots[...,None])*np.array([1,.94,.88],np.float32))
    # hair cut short at the sides, darker towards the twists
    line,thick=hairline(p,j); thick=(thick*ok).astype(np.float32); bits=grain(im.shape[:2],5,.5)*.5+grain(im.shape[:2],6,2.2)*.25; cover=np.clip(thick*(1+.26*bits),0,1)[...,None]; im=np.exp(np.log(np.maximum(im,.01))*(1-cover)+np.log(tone('hair')*(1.05-.4*step(.036,.050,y)[...,None]))*cover)
    # brows, taken from the cards of MakeHuman that float in front of the skin
    b=Proxy(D+'/eyebrows/eyebrow009/eyebrow009'); bv=b.fit(v)*.1; bi=np.asarray(Image.open(D+'/eyebrows/eyebrow009/eyebrow009.png').convert('RGBA')).astype(np.float32)[...,3]/255; S=[];U=[]
    for q,u in zip(b.f,b.fu):
        s,t=np.meshgrid(np.linspace(0,1,14),np.linspace(0,1,14)); w=np.stack([(1-s)*(1-t),s*(1-t),s*t,(1-s)*t],-1).reshape(-1,4); S.append(w@bv[q]); U.append(w@b.uv[u])
    S=np.concatenate(S); U=np.concatenate(U); m=ok&(np.abs(y-.018)<.03)&(z>.09)&(x<.075); d,i=cloth.cKDTree(S).query(p[m]); hs=bi.shape[0]; al=nd.map_coordinates(bi,[(1-U[i,1])*hs-.5,U[i,0]*hs-.5],order=1); br=np.zeros(im.shape[:2],np.float32); br[m]=al*step(.0065,.003,d); br=np.clip(nd.gaussian_filter(br,.8)*1.15,0,1)[...,None]*.93; im=im*(1-br)+tone('hair')*1.25*br
    put('head',im)
    for n in('hand','fore','nape'): put(n,mixed(*[source(s,n) for s in SKINS])*scale)
    put('mouth',np.array([.13,.045,.04],np.float32))
    # ---- the pullover: grey marl. Its own picture only gives the seams
    X,Y,W,H=PLACE['cloth']; c=a[at('cloth')]; src=source('clothes/male_casualsuit02/male_casualsuit02_diffuse.png','cloth'); ao=np.asarray(Image.open(D+'/clothes/male_casualsuit02/male_casualsuit02_ao.png').convert('L').resize((W,H),Image.LANCZOS)).astype(np.float32)/255
    _,top=cloth.picture(P['top'].uv,P['top'].fu,P['top'].v,P['top'].f,SIZE); _,low=cloth.picture(P['jeans'].uv,P['jeans'].fu,P['jeans'].v,P['jeans'].f,SIZE); top=top[at('cloth')]; low=low[at('cloth')]
    marl=1+.055*grain((H,W),7,.6)+.045*grain((H,W),8,(.5,2.6))+.03*grain((H,W),9,9); m=folds[0][at('cloth')]; crease=nd.gaussian_filter(m[...,2],5)-m[...,2]; hollow=1-np.clip(crease*1.4,0,.25)
    grey=tone('top')*1.12; c[:]=(grey*(marl*hollow)[...,None])
    # ---- jeans: washed blue, greyer than MakeHuman's
    y_=lum(src); jean=src*.52+y_[...,None]*np.array([.44,.49,.57],np.float32)*1.02; jean=jean*.86*(.62+.38*ao)[...,None]; near=nd.distance_transform_edt(~low)<nd.distance_transform_edt(~top); c[near]=jean[near]
    # ---- trainers: orange, with a white sole and without the bars at the sides
    s=source('clothes/shoes05/shoes05_diffuse.png','shoe'); l=lum(s); g=space[at('shoe')]; ground=P['shoes'].v[:,1].min(); hi=g[...,1]-ground; X,Y,W,H=PLACE['shoe']; yy,xx=np.mgrid[0:H,0:W]/H; upper=yy>.24
    shell=upper&(l>.42); import_=nd.binary_closing(shell,iterations=9)&upper&(yy>.52); fillin=nd.distance_transform_edt(~shell,return_indices=True)[1]; bars=import_&~shell; soft=l.copy(); smooth=nd.gaussian_filter(np.where(shell,l,0),4)/np.maximum(nd.gaussian_filter(shell.astype(np.float32),4),.02); soft[bars]=smooth[bars]*.97
    white=shell|bars; orange=tone('wrap')*np.clip(.30+.86*soft/.78,0,1.12)[...,None]; dark=np.array([.115,.115,.125],np.float32)*np.clip(.55+l*2.2,0,1.6)[...,None]; o=np.where(white[...,None],orange,dark); lace=white&(yy>.47)&(yy<.70)&(xx>.36)&(xx<.60)&(l>.60); 
    rim=step(.030,.024,hi)*upper; pale=np.array([.86,.85,.82],np.float32)*(.90+.10*np.clip(l*3,0,1))[...,None]; o=o*(1-rim[...,None])+pale*rim[...,None]; o=np.where(upper[...,None],o,pale*.80*np.clip(.6+l*2.4,0,1.1)[...,None]); sock=(yy>.84)&(xx>.75); o=np.where(sock[...,None],np.clip(l*1.25,0,1)[...,None]*np.ones(3,np.float32),o); put('shoe',o)
    # ---- small things
    im=Image.open(D+'/eyes/materials/brown_eye.png').convert('RGB'); X,Y,W,H=PLACE['eye']; put('eye',np.asarray(im.resize((W,H),Image.LANCZOS)).astype(np.float32)/255*np.array([.93,.90,.88],np.float32))
    X,Y,W,H=PLACE['rib']; u=(np.arange(W)+.5)/W; rib=.5+.5*np.cos(u*2*np.pi*46); put('rib',(grey*1.0)[None,None]*(.80+.26*rib[None,:,None])*(1+.05*grain((H,W),12,.6))[...,None]); flat[at('rib')]=np.stack([np.tile(-.55*np.sin(u*2*np.pi*46),(H,1)),np.zeros((H,W)),np.ones((H,W))],-1)
    X,Y,W,H=PLACE['wrap']; r=(np.arange(H)+.5)/H; band=(r*3.0)%1; edge=step(0,.10,band)*step(1,.93,band); weave=.5+.5*np.cos(np.arange(W)*1.9)*np.cos(np.arange(H)*1.9)[:,None]; put('wrap',tone('wrap')*((.50+.50*edge)[:,None]*(.93+.09*weave)*(1+.05*grain((H,W),13,(1.5,.5))))[...,None]); flat[at('wrap')]=np.stack([np.zeros((H,W)),np.tile((.9*(step(.80,.98,band)-step(.14,0,band)))[:,None],(1,W)),np.ones((H,W))],-1)
    X,Y,W,H=PLACE['twist']; vv,uu=np.mgrid[0:H,0:W]; lines=.5+.5*np.sin(uu/W*2*np.pi*2+vv/H*2*np.pi*3.2+.6*grain((H,W),14,3)); put('twist',tone('hair')[None,None]*(.62+.40*lines+.10*grain((H,W),15,(2.,.6)))[...,None]); flat[at('twist')]=np.stack([-.40*np.cos(uu/W*2*np.pi*2+vv/H*2*np.pi*3.2),-.22*np.cos(uu/W*2*np.pi*2+vv/H*2*np.pi*3.2),np.ones((H,W))],-1)
    X,Y,W,H=PLACE['glass']; t=np.linspace(0,1,H)[:,None,None]; put('glass',np.broadcast_to(np.array([.030,.032,.036],np.float32)*(1+1.2*t),(H,W,3)).copy()); 
    # ---- folds
    flat[folds[1]]=folds[0][folds[1]]; jn=np.asarray(Image.open(D+'/clothes/male_casualsuit02/male_casualsuit02_normal.png').convert('RGB').resize((PLACE['cloth'][2],PLACE['cloth'][3]),Image.LANCZOS)).astype(np.float32)/127.5-1; q=flat[at('cloth')]; q[near]=(jn*[.9,.9,1])[near]
    relief=lambda h,k:np.stack([-k*nd.sobel(h,1)/8,k*nd.sobel(h,0)/8,np.ones_like(h)],-1)
    # nothing bleeds in from outside the pieces, and in the scans it has already done so along the edge. What stands out is
    # read from the picture without those edges, or every seam would show as a crease
    solid=nd.binary_erosion(hit,iterations=2); within=lambda im,n:cloth.spread(im,solid[at(n)]); cover=within(cover[...,0],'head')
    f=flat[at('head')]; f[:]=relief(nd.gaussian_filter(within(lum(a[at('head')]),'head'),.7)*(1-.8*cover),3.2)+relief(cover*(.5+.5*np.tanh(bits)),.45)*[1,1,0]
    for n in('hand','fore'): flat[at(n)]=relief(nd.gaussian_filter(within(lum(a[at(n)]),n),.8),2.6)
    flat[at('shoe')]=relief(nd.gaussian_filter(within(np.where(white,soft,l*.8),'shoe'),.9),2.2)
    flat/=np.linalg.norm(flat,axis=-1,keepdims=True)
    for n in('mouth','eye','rib','wrap','twist','glass','lash'): solid[at(n)]=True
    a=cloth.spread(a,solid); flat=cloth.spread(flat,solid); X,Y,W,H=PLACE['lash']; a[at('lash')]=tone('hair')*.7
    lash=np.asarray(Image.open(D+'/eyelashes/eyelashes01/eyelashes01.png').convert('RGBA').resize((W,H),Image.LANCZOS)).astype(np.float32)[...,3]/255; alpha=np.ones((SIZE,SIZE),np.float32); alpha[at('lash')]=lash
    return np.clip(a,0,1),flat,alpha

# ---- put together
MATTE=dict(skin=.56,top=.96,jeans=.86,shoes=.58,eyes=.10,cuff=.96,wrap=.84,shades=.18,lashes=.8)
def assemble(log=print,settled=None):
    v,j,P=body(); skin=P['head']; s=settled or sweater(v,j,P['top'],P['jeans'],log=log)
    lv,lf,lu,lfu,lw=s['lo']; hv,hf,hu,hfu=s['hi']; folds=cloth.normal_map((lv,lf,lu,lfu),(hv,hf,hu,hfu),SIZE)
    # the hem goes with the trousers under it, or a raised thigh would come through
    hem=lv[np.unique(lf)][:,1].min(); arm=lw[:,[AT[b+k] for b in ARM for k in SIDES]].sum(1); near=(1-step(hem+.05,hem+.17,lv[:,1]))*(arm<.2); _,i=cloth.cKDTree(P['jeans'].v).query(lv,k=6); lw=lw*(1-near[:,None])+P['jeans'].w[i].mean(1)*near[:,None]
    # round the armpits and the hips the bones are evened out, or the cloth would tear into fins when an arm or a thigh goes up
    e,_=cloth.edges(lf); loose=np.maximum(1-step(hem+.08,hem+.16,lv[:,1]),np.max([1-step(.11,.21,np.linalg.norm(lv-(j['shoulder'+k]-[0,.05,0]),axis=1)) for k in SIDES],0)); n=np.bincount(e.ravel(),minlength=len(lv)).clip(1)
    for _ in range(14):
        m=np.zeros_like(lw); np.add.at(m,e[:,0],lw[e[:,1]]); np.add.at(m,e[:,1],lw[e[:,0]]); lw=lw+(m/n[:,None]-lw)*(.5*loose)[:,None]
    P['top']=Part('top',lv,lf,lu,lfu,lw).trim(); neck=j['neck1'][1]; P['top']=lipped(lipped(P['top'],lambda p:(p[...,1]>neck-.12)&(np.abs(p[...,0])<.13)),lambda p:(p[...,1]<hem+.06)&(np.abs(p[...,0])<.25),deep=.004)
    # the trousers hang round the shoes, and nothing of them is left where the pullover covers them
    q=P['jeans']; p,n=samples(P['shoes'].v,P['shoes'].f); low=q.v[:,1]<P['shoes'].v[:,1].max()+.02
    for _ in range(3):
        d,i=cloth.cKDTree(p).query(q.v[low]); deep=np.maximum(0,.007-((q.v[low]-p[i])*n[i]).sum(1))*(d<.04); q.v[low]+=(n[i]*[1,0,1])*deep[:,None]
    q=P['jeans']; keep=(q.v[q.f][...,1].min(1)<hem+.085); q.f,q.fu=q.f[keep],q.fu[keep]; q=P['jeans']=q.trim(); q.v-=vnorm(q.v,q.f)*(.008*step(hem,hem+.03,q.v[:,1]))[:,None] # and under it they stay in, also when the player sits
    V=v*.1; pts,n=samples(V,B.bodyF); on=(pts[:,0]>.3); solid=cloth.Solid(pts[on],n[on],[.3,.15,-.12],[.6,.5,.4],.004); whole=Part('skin',V,B.bodyF,None,None,halves(W0.copy()))
    a,b=CUFF; L=np.linalg.norm(j['wristL']-j['elbowL'])
    P['cuff']=ring('cuff',j,whole,solid,[(a+.004,.003),(a-.001,.0065),(a+.001,.0100),(a+.007,.0118),(a+.021,.0122),((a+b)/2+.004,.0118),(b-.008,.0116),(b-.002,.0100),(b,.0068),(b-.004,.0030),(b-.012,.0005)],'rib')
    # both edges go steeply into the skin, so that a bent wrist does not come through them
    w0,w1=L-.042,L+.012; rows=[(w0+.0005,-.007),(w0,.0030)]
    for k in range(3): t=w0+(w1-w0)*k/3; e=(w1-w0)/3; rows+=[(t+.0015,.0036),(t+e*.5,.0038),(t+e-.0015,.0036),(t+e,.0024 if k<2 else .0032)]
    P['wrap']=ring('wrap',j,whole,solid,rows+[(w1-.0005,-.007)],'wrap',even=.8)
    for k in('cuff','wrap'): P[k+'R']=P[k].mirrored()
    P['shades']=shades(j); hair=twists(v,j,P['head']); log('painting'); picture=painted(v,j,P,folds)
    # what stands in the shade of something else, measured on the standing body
    log('shade'); parts=[P[k] for k in P if k not in('lashes','shades')]; cloud=[samples(p.v,p.f) for p in parts]; pts,n=[np.concatenate(c) for c in zip(*cloud)]; whole=cloth.Solid(pts,n,pts.min(0)-.05,pts.max(0)+.05,.006,.04)
    top=hair[0]+hair[1]*hair[3][:,None]; hp=np.concatenate([hair[0]+hair[1]*(hair[3][:,None]*t) for t in(.2,.6,1)]); on=np.flatnonzero(pts[:,1]>neck+.0); fine=[samples(P['head'].v,P['head'].f,.0016),samples(P['eyes'].v,P['eyes'].f,.0016)]; fp=np.concatenate([f[0] for f in fine]+[hp]); fn=np.concatenate([f[1] for f in fine]+[np.tile(hair[2],(3,1))]); detail=cloth.Solid(fp,fn,fp.min(0)-.01,fp.max(0)+.01,.0022,.02)
    sky=cloth.dome(96)
    for p in P.values():
        n=vnorm(p.v,p.f) if p.n is None else p.n; n=cloth.one(n); p.n=n; far=cloth.open_sky(whole.d,whole.lo,whole.step,p.v+n*.004,n,sky,.45,.012); p.sky=far
        if p.name in('skin','eyes') and p.v[:,1].mean()>neck+.05: p.sky=np.minimum(far,cloth.open_sky(detail.d,detail.lo,detail.step,p.v+n*.001,n,sky,.07,.0045))
    # the hem's inner edge can come out where the cloth is squeezed, so it is as light as the outside
    q=P['top']; low=q.v[:,1]<hem+.03; q.sky[low]=np.maximum(q.sky[low],.8)
    P['shades'].sky[:]=1; P['lashes'].sky[:]=1
    return j,P,hair,picture
def corners(parts):
    """one list of corners and triangles, each corner with everything the game needs"""
    O=[];I=[];N=0
    for p in parts:
        t,u=cloth.corners(p.f),cloth.corners(p.fu); ok=(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2]); t,u=t[ok],u[ok]; keys,ix=np.unique(np.stack([t.ravel(),u.ravel()],1),axis=0,return_inverse=True); a=keys[:,0]
        w=p.w[a]; top=np.argsort(-w,1)[:,:4]; w=np.take_along_axis(w,top,1); w/=w.sum(1,keepdims=True)
        O.append((p.v[a],p.n[a],p.uv[keys[:,1]]/SIZE,top,w,p.sky[a],np.full(len(a),MATTE[p.name]))); I.append(ix.ravel()+N); N+=len(a)
    return [np.concatenate(c) for c in zip(*O)],np.concatenate(I)

# ---- for the game
def rows(a):
    """whole numbers, a row for each kind: stored as steps from the neighbour, low bytes and then high bytes, as in pack.py"""
    a=np.atleast_2d(a); w=a.dtype.itemsize; u=a.astype({1:np.uint8,2:np.uint16}[w]); d=np.diff(u,axis=1,prepend=np.zeros((len(u),1),u.dtype)).astype(u.dtype)
    if w==1: return d.tobytes()
    z=np.where(d>=32768,(65535-d.astype(int))*2+1,d.astype(int)*2).astype(np.uint16); return (z&255).astype(np.uint8).tobytes()+(z>>8).astype(np.uint8).tobytes()
ORDER=[['jeans','top','shoes','nape'],['hand','handR','fore','foreR','cuff','cuffR','wrap','wrapR'],['head','mouth','eyes'],['shades']] # what can be left out goes last: see `parts` in city/hero-look.js
def pack(j,P,hair,picture,out):
    I=[];ends=[]; n=0
    for ks in ORDER: a,_=corners([P[k] for k in ks]); I.append(_+n); n+=len(a[0]); ends.append(sum(map(len,I))); C=a if len(I)==1 else [np.concatenate(c) for c in zip(C,a)]
    p,nn,uv,bone,w,sky,matte=C; near=lambda v:np.round((v+[1,1,1])/2.2*65535).clip(0,65535).astype(np.uint16).T; way=lambda v:np.round(cloth.one(v)*127).astype(np.int8).T
    wb=np.round(w*255).astype(int); wb[:,0]+=255-wb.sum(1); at,to,off,long=hair
    geo=rows(near(p))+rows(way(nn))+rows(np.round(uv*65535).astype(np.uint16).T)+rows(bone.astype(np.uint8).T)+rows(wb.astype(np.uint8).T)+rows(np.round(np.stack([sky,matte])*255).astype(np.uint8))+rows(np.concatenate(I).astype(np.uint16))
    o=np.lexsort((at[:,2].round(2),at[:,1].round(2))); geo+=rows(near(at[o]))+rows(way(to[o]))+rows(way(off[o]))+rows(np.round(long[o]*1e4).astype(np.uint8))
    a,flat,_=picture; colour=Image.fromarray((a*255).round().astype(np.uint8)); half=SIZE//2
    # the slopes to the right and up, side by side in grey: a picture in colours keeps only every other texel of them
    f=flat.reshape(half,2,half,2,3).mean((1,3)); f/=np.linalg.norm(f,axis=-1,keepdims=True); relief=Image.fromarray(np.concatenate([(f[...,k]*.5+.5)*255 for k in(0,1)],1).round().astype(np.uint8))
    def webp(im,q): b=io.BytesIO(); im.save(b,'WEBP',quality=q,method=6); return b.getvalue()
    tex=[webp(colour,86),webp(relief,80)]; gz=gzip.compress(geo,9)
    meta=dict(bones=BONES,joints={k:[round(float(x),4) for x in q] for k,q in j.items()},corners=len(p),ends=ends,twists=len(at),cells={k:PLACE[k] for k in('twist',)})
    js='// Made by tools/people/hero.py from parts of MakeHuman (CC0)\nconst HERO_PACK='+json.dumps(meta,separators=(',',':'))[:-1]+',\ngeo:"'+base64.b64encode(gz).decode()+'",\ntex:['+',\n'.join('"data:image/webp;base64,'+base64.b64encode(t).decode()+'"' for t in tex)+']}\n'
    open(out,'w').write(js); print('shape',len(geo)//1000,'KB, zipped',len(gz)//1000,'pictures',[len(t)//1000 for t in tex],'all',len(js)//1000,'KB,',len(p),'corners',ends[-1]//3,'triangles')
if __name__=='__main__':
    keep=OUT+'/pullover.pkl'; v,j,P=body()
    if not os.path.exists(keep): s=sweater(v,j,P['top'],P['jeans']); pickle.dump({k:s[k] for k in('hi','lo')},open(keep,'wb'))
    pack(*assemble(settled=pickle.load(open(keep,'rb'))),OUT+'/hero-look-data.js')
