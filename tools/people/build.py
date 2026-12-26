# Builds morphed, dressed, relaxed-pose people from MakeHuman CC0 assets -> out/<name>.npz + atlas png
import numpy as np, json, os, sys, re
from PIL import Image, ImageFilter
D=sys.argv[1]; OUT=sys.argv[2]; only=sys.argv[3:] 
base=np.load(D+'/3dobjs/base.npz'); TG=np.load(D+'/targets.npz'); TF=set(TG.files)
sk=json.load(open(D+'/rigs/default.mhskel')); W=json.load(open(D+'/rigs/default_weights.mhw'))['weights']
BN=list(sk['bones']); NV=len(base['coord'])
WM=np.zeros((NV,len(BN)),np.float32)
for i,b in enumerate(BN):
    if b in W and len(W[b]): a=np.array(W[b]); WM[a[:,0].astype(int),i]=a[:,1]
s=WM.sum(1); WM[s==0,BN.index('root')]=1; WM/=WM.sum(1,keepdims=True)
BONES=['pelvis','chest','head','uarmR','farmR','handR','uarmL','farmL','handL','thighR','shinR','footR','thighL','shinL','footL']
def group(b):
    L=b.endswith('.L'); sd='L' if L else 'R'
    r=b.split('.')[0]
    if r in('root','spine05','spine04','pelvis'): return [('pelvis',1)]
    if r=='spine03': return [('pelvis',.5),('chest',.5)]
    if r in('spine02','spine01','breast','clavicle','shoulder01'): return [('chest',1)]
    if r=='neck01': return [('chest',.6),('head',.4)]
    if r.startswith('upperarm'): return [('uarm'+sd,1)]
    if r.startswith('lowerarm'): return [('farm'+sd,1)]
    if r=='wrist' or r.startswith('finger') or r.startswith('metacarpal'): return [('hand'+sd,1)]
    if r.startswith('upperleg'): return [('thigh'+sd,1)]
    if r.startswith('lowerleg'): return [('shin'+sd,1)]
    if r=='foot' or r.startswith('toe'): return [('foot'+sd,1)]
    return [('head',1)]
GM=np.zeros((len(BN),15),np.float32)
for i,b in enumerate(BN):
    for g,w in group(b): GM[i,BONES.index(g)]+=w
G15=WM@GM
def tgt(v,name,w):
    k='targets/'+name
    if k+'.vector' not in TF: raise KeyError(name)
    v[TG[k+'.index']]+=TG[k+'.vector'].astype(np.float32)*1e-3*w
def morph(c):
    v=base['coord'].astype(np.float32).copy(); g=c['g']; age=c.get('age','young'); ow=c.get('old',0)
    ages=[('young',1-ow),('old',ow)]
    mus=c.get('mus',.5); wt=c.get('wt',.5)
    def tri(x,a,b,d): return [(a,max(0,1-2*x)),(b,1-abs(2*x-1)),(d,max(0,2*x-1))]
    for an,aw in ages:
        for r,rw in c['race'].items(): tgt(v,f'macrodetails/{r}-{g}-{an}',rw*aw)
        for m,mw in tri(mus,'minmuscle','averagemuscle','maxmuscle'):
            for w,ww in tri(wt,'minweight','averageweight','maxweight'):
                k=aw*mw*ww
                if k>0: 
                    tgt(v,f'macrodetails/universal-{g}-{an}-{m}-{w}',k)
                    h=c.get('ht',0)
                    if h: tgt(v,f'macrodetails/height/{g}-{an}-{m}-{w}-'+('maxheight' if h>0 else 'minheight'),k*abs(h))
    for n,w in c.get('t',{}).items(): tgt(v,n,w)
    units={'mouth-corner-puller':c.get('smile',.35),'mouth-elevation':.1,'eyebrows-left-inner-up':.55,'eyebrows-right-inner-up':.55,'eyebrows-left-extern-up':.12,'eyebrows-right-extern-up':.12,'eye-left-closure':.16,'eye-right-closure':.16,**c.get('face',{})}
    for r,rw in c['race'].items():
        for n,w in units.items(): tgt(v,f'expression/units/{r}/{n}',w*rw)
    return v
class Proxy:
    def __init__(s,path,ext='mhclo'):
        z=np.load(path+'.npz'); s.f=z['fvert'].astype(int); s.fu=z['fuvs'].astype(int); s.uv=z['texco']; n=len(z['coord'])
        s.ref=np.zeros((n,3),int); s.w=np.zeros((n,3)); s.o=np.zeros((n,3)); s.sc=[None]*3; s.dele=np.zeros(NV,bool)
        mode=None;i=0
        for l in open(path+'.'+ext):
            p=l.split()
            if not p or p[0][0]=='#': continue
            if p[0] in('x_scale','y_scale','z_scale'): s.sc['xyz'.index(p[0][0])]=(int(p[1]),int(p[2]),float(p[3]))
            elif p[0]=='verts': mode='v'
            elif p[0]=='delete_verts': mode='d'
            elif re.match(r'^-?\d',p[0]):
                if mode=='v' and i<n:
                    if len(p)==1: s.ref[i]=int(p[0]); s.w[i]=[1,0,0]
                    else: s.ref[i]=[int(x) for x in p[:3]]; s.w[i]=[float(x) for x in p[3:6]]; s.o[i]=[float(x) for x in p[6:9]] if len(p)>=9 else 0
                    i+=1
                elif mode=='d':
                    q=0
                    while q<len(p):
                        if q+2<len(p) and p[q+1]=='-': s.dele[int(p[q]):int(p[q+2])+1]=True; q+=3
                        elif p[q]!='-': s.dele[int(p[q])]=True; q+=1
                        else: q+=1
            else: mode=mode if p[0].endswith('_file') or p[0] in('material','uvLayer','tag') else None
        assert i==n,(path,i,n)
    def fit(s,v):
        m=np.ones(3)
        for k in range(3):
            if s.sc[k]: a,b,d=s.sc[k]; m[k]=abs(v[a][k]-v[b][k])/d
        return (v[s.ref]*s.w[...,None]).sum(1)+s.o*m
    def weights(s,A):
        r=(A[s.ref]*s.w[...,None]).sum(1); r=np.clip(r,0,None); return r/np.maximum(r.sum(1,keepdims=True),1e-6)
def jt(v,n): return v[sk['joints'][n]].mean(0)
def J(v,b,e='head'): return jt(v,sk['bones'][b][e])
def rot(ax,a):
    ax=ax/np.linalg.norm(ax); K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]); return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
def relax(v):
    """full-rig skinning: arms hang by the sides, fingers curl"""
    par={b:sk['bones'][b]['parent'] for b in BN}; loc={}
    for S,sg in(('L',1),('R',-1)):
        d=J(v,'lowerarm01.'+S)-J(v,'upperarm01.'+S); out=np.arctan2(abs(d[0]),-d[1]); 
        loc['upperarm01.'+S]=rot(np.array([0,0,1.]),-sg*(out-np.radians(13)))
        # forearms come forward a touch
        loc['lowerarm01.'+S]=rot(np.array([1.,0,0]),-np.radians(4))
        w=J(v,'wrist.'+S); t=J(v,'finger3-1.'+S); k1=J(v,'finger2-1.'+S); k2=J(v,'finger5-1.'+S)
        ax=k2-k1  # knuckle line
        palm=np.cross(t-w,ax); 
        for f in '2345':
            for q,a in(('1',24+4*int(f)),('2',30),('3',18)): loc[f'finger{f}-{q}.{S}']=rot(ax,np.radians(a)*CURL[S])
        loc['finger1-2.'+S]=rot(ax,np.radians(14)*CURL[S])
    M={}
    def world(b):
        if b in M: return M[b]
        P=world(par[b]) if par[b] else np.eye(4)
        L=np.eye(4)
        if b in loc:
            h=J(v,b); L[:3,:3]=loc[b]; L[:3,3]=h-loc[b]@h
        M[b]=P@L; return M[b]
    A=np.stack([world(b) for b in BN])
    B=np.einsum('vb,bij->vij',WM,A)
    return np.einsum('vij,vj->vi',B[:,:3,:3],v)+B[:,:3,3]
CURL={'L':1,'R':-1}
def vnorm(v,f):
    a,b,c,d=(v[f[:,i]] for i in range(4)); n=np.cross(c-a,d-b); N=np.zeros_like(v)
    for i in range(4): np.add.at(N,f[:,i],n)
    l=np.linalg.norm(N,axis=1); bad=l<1e-10
    if bad.any(): # only folded faces meet there, as on the seam of a hood: the way the nearest ones face
        good=np.flatnonzero(~bad); U=N[good]/l[good,None]
        for i in np.flatnonzero(bad): N[i]=U[np.argsort(((v[good]-v[i])**2).sum(1))[:8]].sum(0)
        l=np.linalg.norm(N,axis=1)
    return N/np.maximum(l,1e-9)[:,None]
bodyF=base['fvert'][base['group']==0].astype(int)
bodyMask=np.zeros(NV,bool); bodyMask[bodyF]=True
def img(p): return Image.open(D+'/'+p).convert('RGBA')
def gray(im,mean,lo=.35):
    a=np.asarray(im).astype(np.float32); y=(a[...,:3]@[.3,.59,.11]); al=a[...,3]>128; return y,al
def comp(f,n):
    p=np.arange(n)
    def find(x):
        while p[x]!=x: p[x]=p[p[x]]; x=p[x]
        return x
    for q in f:
        r=find(q[0])
        for k in q[1:]: p[find(k)]=r
    return np.array([find(i) for i in range(n)])
HEADBOX=(1290,350,2048,1760) # head island in the 2048 skin map
def build(name,c):
    v=morph(c); g=c['g']; age='old' if c.get('old',0)>.6 else 'middleage' if c.get('old',0)>.25 else 'young'
    parts=[] # verts, faces, faceuv(corner uv atlas), part, weights, normals
    v=relax(v)
    atlas=np.zeros((1024,1024,4),np.uint8)
    # skin: blend light and dark scans for the tone
    gl='female' if g=='female' else 'male'
    li=np.asarray(img(f"skins/textures/{age}_lightskinned_{gl}_diffuse{c.get('sk','')}.png")).astype(np.float32)[...,:3]/255
    dk=np.asarray(img(f'skins/textures/{age}_darkskinned_{gl}_diffuse.png')).astype(np.float32)[...,:3]/255
    k=c['tone']; skin=np.exp(np.log(li+.02)*(1-k)+np.log(dk+.02)*k)-.02
    fc=skin[900:1200,1700:1960].reshape(-1,3); fc=np.median(fc,0); aim=np.array(c['skin'])/255; skin=np.clip(skin*(aim/fc),0,1); si=Image.fromarray((skin*255).astype(np.uint8))
    atlas[0:512,0:512,:3]=np.asarray(si.crop(HEADBOX).resize((512,512),Image.LANCZOS))
    atlas[0:512,512:1024,:3]=np.asarray(si.resize((512,512),Image.LANCZOS)); atlas[0:512,:,3]=255
    clo=Proxy(D+f"/clothes/{c['clo']}/{c['clo']}"); sh=Proxy(D+f"/clothes/{c['shoe']}/{c['shoe']}")
    prx=Proxy(D+'/proxymeshes/'+('female1605/female1605' if g=='female' else 'male1591/male1591'),'proxy')
    knee=J(v,'lowerleg01.L')[1]; cut=knee+c.get('cut',.5) if c.get('shorts') else None
    hid=clo.dele|sh.dele
    if cut is not None: hid=(clo.dele&(v[:,1]>cut+.25))|sh.dele
    cv=clo.fit(v)
    if c.get('wrap')=='scarf': h0=J(v,'head','head')*.4+J(v,'head','tail')*.6; hid=hid|((G15[:,2]>.5)&(v[:,2]<h0[2]+.2))
    ank=J(v,'foot.L')[1]+.12
    if c.get('nosock'): hid=(hid&~(sh.dele&(v[:,1]>ank-.25)))
    # clothes: split upper and lower garment by connected cloth pieces
    cc=comp(clo.f,len(cv)); ym={r:cv[cc==r][:,1] for r in np.unique(cc)}; hipY=J(v,'upperleg01.L')[1]
    low={r:(y.mean()<hipY+.3 ) for r,y in ym.items()}; big=max(ym,key=lambda r:len(ym[r]))
    if len(ym)==1 or c.get('onepiece'): part_v=np.where(cv[:,1]<hipY+1.0,2,1)
    else: part_v=np.where([low[r] for r in cc],2,1)
    cf=clo.f; cfu=clo.fu
    if cut is not None:
        keep=~((part_v[cf].min(1)==2)&(cv[cf][...,1].mean(1)<cut)); cf=cf[keep]; cfu=cfu[keep]
        # flare shorts a little
        lo=(part_v==2)&(cv[:,1]<hipY)
        for S in 'LR':
            hx=J(v,'upperleg01.'+S); kx=J(v,'lowerleg01.'+S); m=lo&((cv[:,0]>0)==(S=='L')); t=np.clip((hipY-cv[m][:,1])/(hipY-cut),0,1)[:,None]
            ax=hx+(kx-hx)*((hipY-cv[m][:,1])/(hipY-knee))[:,None]; d=cv[m]-ax; d[:,1]=0; cv[m]+=d*(.05+.2*t)
    if c.get('loose'): cv=loosen(v,cv,clo.f,part_v,*c['loose'])
    # cloth texture, grey so that it can be dyed per person
    ct=img(c.get('ctex') or f"clothes/{c['clo']}/{c['clo']}_diffuse.png"); a=np.asarray(ct).astype(np.float32); y=a[...,:3]@np.array([.3,.59,.11],np.float32)/255
    aop=D+f"/clothes/{c['clo']}/{c['clo']}_ao.png"
    if os.path.exists(aop): ao=np.asarray(Image.open(aop).convert('L').resize(ct.size)).astype(np.float32)/255; y=y*(.35+.65*ao)
    H,Wd=y.shape
    # paint logos out: strongly orange or grey ring texels inside the chest panels
    for (x0,y0,x1,y1) in c.get('logo',[]):
        X0,Y0,X1,Y1=int(x0*Wd),int(y0*H),int(x1*Wd),int(y1*H); dx,dy=int(c['clone'][0]*Wd),int(c['clone'][1]*H); src=y[Y0+dy:Y1+dy,X0+dx:X1+dx].copy(); reg=y[Y0:Y1,X0:X1]
        gx,gy_=np.meshgrid(np.linspace(-1,1,X1-X0),np.linspace(-1,1,Y1-Y0)); a_=np.clip((1-np.hypot(gx,gy_))/.12,0,1); ring=(a_>0)&(a_<.5); src*=np.median(reg[ring])/np.median(src[ring]); y[Y0:Y1,X0:X1]=reg*(1-a_)+src*a_
    def lum_mask(p):
        im=Image.new('L',(512,512)); from PIL import ImageDraw; d=ImageDraw.Draw(im)
        for f,q in zip(cf,cfu):
            if part_v[f].min()==p: d.polygon([(clo.uv[t][0]*512,(1-clo.uv[t][1])*512) for t in q],fill=255,outline=255)
        return np.asarray(im)>0
    ys=np.asarray(Image.fromarray((np.clip(y,0,1)*255).astype(np.uint8)).resize((512,512),Image.LANCZOS)).astype(np.float32)/255; o=ys.copy()
    from scipy import ndimage as nd
    masks={p:lum_mask(p) for p in(1,2)}
    d1=nd.distance_transform_edt(~masks[1]); d2=nd.distance_transform_edt(~masks[2]); own=np.where(d1<=d2,1,2)
    for p in(1,2):
        if masks[p].any(): m=np.median(ys[masks[p]]); sel=own==p; con=c.get('con',1); o[sel]=np.clip(.78+(ys[sel]/m-1)*.78*con,.12,1)
    # extend islands so mip levels do not bleed the background in
    un=~(masks[1]|masks[2]); idx=nd.distance_transform_edt(un,return_indices=True)[1]; o=o[tuple(idx)]
    if c.get('plain'): # no lettering: what is thinner than a hand goes out of chest and back
        at=places(cv,cf,cfu,clo.uv); m=nd.median_filter(o,45); t=(own==1)*step(-.9,-.6,at[...,1]-J(v,'spine01')[1])*step(1.8,1.55,np.abs(at[...,0])); o=o*(1-t)+m*t
    o=np.repeat(o[...,None],3,2)
    if c.get('worn'): o=worn(o,places(cv,cf,cfu,clo.uv),own,c,v)
    atlas[512:1024,0:512,:3]=(np.clip(o,0,1)*255).astype(np.uint8); atlas[512:1024,0:512,3]=255
    parts.append((cv,cf,np.stack([clo.uv[cfu][...,0]*.5,.5-clo.uv[cfu][...,1]*.5+.5],-1),part_v,clo.weights(G15),None))
    # shoes
    sv=sh.fit(v); st=img(f"clothes/{c['shoe']}/{c['shoe']}_diffuse.png").convert('RGB').resize((160,160),Image.LANCZOS)
    atlas[512:672,864:1024,:3]=np.asarray(st); atlas[512:672,864:1024,3]=255
    if c.get('nosock'): kp=sv[sh.f][...,1].min(1)<ank; sh.f=sh.f[kp]; sh.fu=sh.fu[kp]
    parts.append((sv,sh.f,np.stack([(864+sh.uv[sh.fu][...,0]*160)/1024,(512+(1-sh.uv[sh.fu][...,1])*160)/1024],-1),np.full(len(sv),3),sh.weights(G15),None))
    # body
    bv=prx.fit(v); hb=hid[prx.ref].all(1) if True else 0; bn=vnorm(v,bodyF); pn=(bn[prx.ref]*prx.w[...,None]).sum(1); ln=np.linalg.norm(pn,axis=1,keepdims=True); own_n=vnorm(bv,prx.f); pn=np.where(ln>.25,pn/np.maximum(ln,1e-6),own_n)
    keep=~hb[prx.f].all(1); bf=prx.f[keep]; bfu=prx.fu[keep]; uv=prx.uv[bfu]; px=uv[...,0]*2048; py=(1-uv[...,1])*2048
    head=(px.min(1)>=HEADBOX[0])&(py.min(1)>=HEADBOX[1])&(py.max(1)<=HEADBOX[3])
    U=np.stack([.5+uv[...,0]*.5,(1-uv[...,1])*.5],-1); U2=np.stack([(px-HEADBOX[0])/(HEADBOX[2]-HEADBOX[0])*.5,(py-HEADBOX[1])/(HEADBOX[3]-HEADBOX[1])*.5],-1); U=np.where(head[:,None,None],U2,U)
    bw=prx.weights(G15); bv=bv-pn*(.05*np.clip(1-(bw[:,2]+bw[:,5]+bw[:,8])*2,0,1))[:,None] # arms and trunk sit just inside the cloth
    parts.append((bv,bf,U,np.zeros(len(bv),int),prx.weights(G15),pn))
    # eyes, brows
    e=Proxy(D+'/eyes/low-poly/low-poly'); ev=e.fit(v); et=img(f"eyes/materials/{c.get('eye','brown')}_eye.png").resize((128,128),Image.LANCZOS)
    ea=np.asarray(et).copy(); atlas[672:800,864:992,:3]=ea[...,:3]; atlas[672:800,864:992,3]=255
    parts.append((ev,e.f,np.stack([(864+e.uv[e.fu][...,0]*128)/1024,(672+(1-e.uv[e.fu][...,1])*128)/1024],-1),np.full(len(ev),5),e.weights(G15),None))
    bp=f"eyebrows/{c.get('brow','eyebrow001')}/{c.get('brow','eyebrow001')}"; b=Proxy(D+'/'+bp); bvv=b.fit(v); 
    btex=[x for x in os.listdir(D+'/'+os.path.dirname(bp)) if x.endswith('.png')][0]; bi=np.asarray(img(os.path.dirname(bp)+'/'+btex).resize((160,160),Image.LANCZOS)).copy()
    bi[...,3]=(bi[...,3]*.92).astype(np.uint8); atlas[800:960,864:1024]=bi; atlas[800:960,864:1024,:3]=np.array([150,150,150],np.uint8)
    parts.append((bvv,b.f,np.stack([(864+b.uv[b.fu][...,0]*160)/1024,(800+(1-b.uv[b.fu][...,1])*160)/1024],-1),np.full(len(bvv),4),b.weights(G15),None))
    hc=J(v,'head','head')*.4+J(v,'head','tail')*.6
    if c.get('hair'):
        h=Proxy(D+f"/hair/{c['hair']}/{c['hair']}"); hv=h.fit(v); t=[x for x in os.listdir(D+'/hair/'+c['hair']) if x.endswith('_diffuse.png')][0]
        im=np.asarray(img(f"hair/{c['hair']}/{t}")).astype(np.float32)/255; yy=im[...,:3]@np.array([.3,.59,.11],np.float32); al=im[...,3]; m=np.median(yy[al>.5]); yy=np.clip(.6*(yy/m)**1.25,.08,1)
        prem=Image.fromarray((np.clip(yy*al,0,1)*255).astype(np.uint8)).resize((352,352),Image.BOX); A2=Image.fromarray((al*255).astype(np.uint8)).resize((352,352),Image.BOX)
        pa=np.asarray(prem)/255.; aa=np.asarray(A2)/255.; col=np.where(aa>.02,pa/np.maximum(aa,.02),0); idx=nd.distance_transform_edt(aa<=.1,return_indices=True)[1]; col=col[tuple(idx)]
        atlas[512:864,512:864,:3]=(np.clip(col,0,1)*255).astype(np.uint8)[...,None]; atlas[512:864,512:864,3]=(aa*255).astype(np.uint8)
        n=hv-hc; n/=np.linalg.norm(n,axis=1,keepdims=True); hw=h.weights(G15); hw=np.zeros_like(hw); hw[:,2]=1
        fall=np.clip((J(v,'neck01')[1]+.3-hv[:,1])/1.2,0,1)[:,None]; hw=hw*(1-fall*.7); hw[:,1]=fall[:,0]*.7
        parts.append((hv,h.f,np.stack([(512+h.uv[h.fu][...,0]*352)/1024,(512+(1-h.uv[h.fu][...,1])*352)/1024],-1),np.full(len(hv),4),hw,n))
    if c.get('wrap') in('cap','scarf'): parts.append(cover(v,c['wrap'],bn,hc))
    elif c.get('wrap'): parts.append(headgear(v,c['wrap'],hc,cv[part_v==1])); atlas[864:1024,512:864]=weave(c['wrap'])
    # assemble
    V=np.concatenate([p[0] for p in parts])*.1; off=np.cumsum([0]+[len(p[0]) for p in parts]); F=np.concatenate([p[1]+o for p,o in zip(parts,off)])
    UV=np.concatenate([p[2] for p in parts]); PT=np.concatenate([p[3] for p in parts]); WT=np.concatenate([p[4] for p in parts]); PI=np.concatenate([np.full(len(p[0]),i) for i,p in enumerate(parts)])
    N=np.concatenate([p[5] if p[5] is not None else vnorm(p[0],p[1]) for p in parts])
    gy=V[:,1].min(); V[:,1]-=gy
    def P(b,e='head'): r=J(v,b,e)*.1; r[1]-=gy; return r
    hp=(P('upperleg01.L')+P('upperleg01.R'))/2
    q=[hp,(P('upperarm01.L')+P('upperarm01.R'))/2*np.array([0,1,1])+np.array([0,.03,0]),hc*.1-np.array([0,gy,0])]
    for S in 'RL': q+=[P('upperleg01.'+S),P('lowerleg01.'+S),P('foot.'+S)]
    for S in 'RL': q+=[P('upperarm01.'+S),P('lowerarm01.'+S),P('wrist.'+S)]
    np.savez(OUT+f'/{name}.npz',V=V,F=F,UV=UV,PT=PT,WT=WT,PI=PI,N=N,q=np.array(q),K=['clo','shoe','body','eye','brow']+(['hair'] if c.get('hair') else [])+(['wrap'] if c.get('wrap') else [])); Image.fromarray(atlas).save(OUT+f'/{name}.png'); print(name,len(F),'h',round(V[:,1].max(),2),'q0',np.round(q[0],2),flush=True)
def cover(v,kind,bn,hc):
    """cap or headscarf: smooth shells wrapped round this person's own head"""
    ey=J(v,'eye.L'); nk=J(v,'neck01'); B=v[bodyMask]; W8=G15[bodyMask]; sc=B[(W8[:,2]>.5)&(B[:,1]>ey[1]+.45)]
    top=sc[:,1].max(); rx=np.abs(sc[:,0]).max(); z0,z1=sc[:,2].min(),sc[:,2].max(); cz=(z0+z1)/2; rz=(z1-z0)/2
    P=[];F=[];Wt=[]
    def grid(R,closed): # R: rows x cols x 3
        o=len(P); r,c=R.shape[:2]; P.extend(R.reshape(-1,3))
        for a in range(r-1):
            for b in range(c if closed else c-1):
                F.append([o+a*c+b,o+a*c+(b+1)%c,o+(a+1)*c+(b+1)%c,o+(a+1)*c+b])
        return o
    th=np.linspace(0,2*np.pi,28,endpoint=False)
    if kind=='cap':
        yb=ey[1]+.42; H=top+.13-yb; R=[]
        for t in np.linspace(.02,1,9):
            a=t*np.pi/2; k=np.sin(a)**.8; yy=yb+H*np.cos(a)**.9; dip=-.16*np.clip(-np.cos(th),0,1)*t
            R.append(np.stack([(rx+.09)*k*np.sin(th),yy+dip,cz+(rz+.1)*k*np.cos(th)],-1))
        grid(np.array(R),True)
        fr=cz+rz+.1; 
        for sg in(1,-1):
            R=[]
            for q in np.linspace(0,1,5):
                t=np.linspace(-1,1,13); bx=(rx+.09)*np.sin(t*.95); bz=cz+(rz+.1)*np.cos(t*.95)
                R.append(np.stack([bx*(1-.12*q),yb+.05-.10*q-.13*t*t*(.3+q)-.02*(sg<0),bz+q*.72*np.sqrt(np.clip(1-(t*.98)**4,0,1))],-1))
            g=np.array(R); grid(g if sg>0 else g[:,::-1],False)
        w=np.zeros((len(P),15)); w[:,2]=1
    else:
        hd=B[(W8[:,2]>.35)]; ys=np.concatenate([np.linspace(top+.10,ey[1]+.55,7),np.linspace(ey[1]+.35,nk[1]+.25,11),np.linspace(nk[1]+.05,nk[1]-.75,6)]); chin=v[bodyMask&(G15[:,2]>.8)&(np.abs(v[:,0])<.25)&(v[:,2]>hc[2]+.5)][:,1].min()
        fcy=(ey[1]+.52+chin-.12)/2; fh=(ey[1]+.52-chin+.12)/2; R=[]
        for i_,y0 in enumerate(ys):
            f=(y0-fcy)/fh; op=np.arcsin(np.clip(.80*np.sqrt(max(0,1-f*f)),0,.97))*1.05
            u=np.linspace(op,2*np.pi-op,33)
            if y0>ey[1]+.5: e=np.clip((top+.1-y0)/(top+.1-ey[1]-.45),0,1); k=np.sqrt(1-(1-e)**2)*.99+.01; r0,r1=(rx+.12)*k,(rz+.12)*k; c0=cz
            elif y0>nk[1]+.2:
                e=(ey[1]+.5-y0)/(ey[1]+.3-nk[1]); r0=(rx+.12)*(1-.10*e); r1=(rz+.12)*(1-.12*e); c0=cz-.05*e
            else:
                e=np.clip((nk[1]+.2-y0)/.9,0,1); r0=(rx+.12)*(.90+.95*e**1.2); r1=(rz+.12)*(.88+.42*e); c0=cz-.05-.10*e
            fold=.03*np.sin(u*7+i_*.8)*np.clip((ey[1]-y0)/1.0,0,1)
            row=np.stack([(r0+fold)*np.sin(u),np.full(33,y0)-.10*np.cos(u)*(y0<nk[1]+.2),c0+(r1+fold)*np.cos(u)],-1)
            # hug the cheek at the opening
            if op>.02:
                near=B[(np.abs(B[:,1]-y0)<.13)&(B[:,2]>hc[2])&(W8[:,2]>.6)]
                for e_,sg in((0,1),(32,-1)):
                    x=row[e_,0]; n_=near[np.argsort(np.abs(near[:,0]-x))[:5]]; 
                    if len(n_): row[e_,2]=min(row[e_,2],n_[:,2].max()+.03)
                    row[(1,31)[e_>0],2]=(row[e_,2]+row[(2,30)[e_>0],2])/2+.05
            R.append(row)
        grid(np.array(R),False); p=np.array(P); w=np.zeros((len(P),15)); e=np.clip((nk[1]+.45-p[:,1])/.8,0,1); w[:,1]=e; w[:,2]=1-e
    p=np.array(P,float); f=np.array(F); n=vnorm(p,f); out=(n*(p-hc)).sum(1).mean()
    if out<0: f=f[:,::-1]; n=-n
    tx=np.stack([.20+p[:,0]*.02,.80+(p[:,1]-hc[1])*.01],-1)
    return (p,f,tx[f],np.full(len(p),6),w,n)
def step(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def cloud(p,size,seed,n=14):
    """soft random values, mostly from -1 to 1, that hang together over about `size` decimetres"""
    r=np.random.default_rng(seed); k=r.normal(size=(n,3)); k*=(r.uniform(.5,1.5,n)*np.pi/size/np.linalg.norm(k,axis=1))[:,None]
    return np.sin(p@k.T.astype(np.float32)+r.uniform(0,6.3,n).astype(np.float32)).sum(-1)/np.sqrt(n/2)
def loosen(v,cv,f,part,top,bottom):
    """clothes a size too big: they stand off the body, more so towards the hem, and fall in folds"""
    n=vnorm(cv,f); n[:,1]*=.3; hip=J(v,'upperleg01.L')[1]; neck=J(v,'neck01')[1]; foot=J(v,'foot.L')[1]
    arm=np.abs(cv[:,0])>np.abs(J(v,'upperarm01.L')[0])+.12; a=np.where(arm,.55,.25+.75*np.clip((neck-cv[:,1])/(neck-hip),0,1))*top*step(neck+.35,neck-.55,cv[:,1])
    b=(.35+.65*np.clip((hip-cv[:,1])/(hip-foot),0,1))*bottom*step(hip+1.1,hip-.2,cv[:,1])
    fold=1+.45*cloud(cv*np.array([1,.45,1]),1.1,3); return cv+n*(np.where(part==1,a,b)*fold)[:,None]
def places(cv,cf,cfu,uv):
    """for every spot of the cloth texture the point on the body where it sits"""
    at=np.full((512,512,3),np.nan,np.float32); xy=np.stack([uv[:,0]*512-.5,(1-uv[:,1])*512-.5],1)
    for q,u in zip(cf,cfu):
        for t in((0,1,2),(0,2,3)):
            p=xy[u[list(t)]]; w=cv[q[list(t)]]; lo=np.maximum(np.floor(p.min(0)-.5).astype(int),0); hi=np.minimum(np.ceil(p.max(0)+.5).astype(int),511)
            d=(p[1,0]-p[0,0])*(p[2,1]-p[0,1])-(p[2,0]-p[0,0])*(p[1,1]-p[0,1])
            if abs(d)<1e-9 or (hi<lo).any(): continue
            gx,gy=np.meshgrid(np.arange(lo[0],hi[0]+1),np.arange(lo[1],hi[1]+1)); a=((gx-p[0,0])*(p[2,1]-p[0,1])-(p[2,0]-p[0,0])*(gy-p[0,1]))/d; b=((p[1,0]-p[0,0])*(gy-p[0,1])-(gx-p[0,0])*(p[1,1]-p[0,1]))/d
            ok=(a>-.35)&(b>-.35)&(a+b<1.35); at[gy[ok],gx[ok]]=(1-a[ok]-b[ok])[:,None]*w[0]+a[ok][:,None]*w[1]+b[ok][:,None]*w[2]
    from scipy import ndimage as nd
    idx=nd.distance_transform_edt(np.isnan(at[...,0]),return_indices=True)[1]; return at[tuple(idx)]
def worn(o,at,own,c,v):
    """what years of wear do to clothes: colour gone from knees and seams, dirt in hems and cuffs, stains, an old print"""
    W=c['worn']; s=W.get('seed',1); x,y,z=(at[...,i] for i in range(3)); hip=J(v,'upperleg01.L'); knee=J(v,'lowerleg01.L'); foot=J(v,'foot.L'); neck=J(v,'neck01'); chest=J(v,'spine01')
    legs=own==2; top=own==1; o=o*(1+.035*cloud(at,1.5,s)+.03*cloud(at,.13,s+1,30))[...,None]; dirt=np.array(W.get('dirt',(.66,.57,.47)))
    def tone(t,by): nonlocal o; o=o*(1-t[...,None]*(1-np.array(by)))
    if W.get('base'): o=o*np.array(W['base'])/.78*.86
    lz=np.where(y>knee[1],hip[2]+(knee[2]-hip[2])*(hip[1]-y)/(hip[1]-knee[1]),knee[2]); ahead=step(-.15,.45,z-lz)
    tone(legs*ahead*(np.exp(-((y-knee[1]-.05)/.55)**2)+.55*np.exp(-((y-(knee[1]+hip[1])/2-.2)/.95)**2))*np.clip(.75+.35*cloud(at,.5,s+2),0,1),[1+.34*W.get('fade',1)]*3)
    tone(legs*(1-ahead)*.8*np.exp(-((y-hip[1]-.1)/.8)**2),[1+.16*W.get('fade',1)]*3)
    tone(legs*step(foot[1]+1.5,foot[1]+.1,y+.35*cloud(at,.7,s+3))*W.get('hem',.38),dirt)
    tone(legs*step(.35,.95,cloud(at,1.0,s+4))*.10,dirt) # rubbed in all over
    for S in 'LR':
        w=J(v,'wrist.'+S); d=np.sqrt(((at-w)**2).sum(-1)); tone(top*step(1.25,.35,d+.2*cloud(at,.5,s+5))*W.get('cuff',.32),dirt)
    front=z>neck[2]-.2
    tone(top*step(hip[1]+1.0,hip[1]-.3,y+.3*cloud(at,.6,s+6))*.16,dirt)
    r=np.random.default_rng(s+40)
    for i in range(W.get('stains',3)):
        p=np.array([r.uniform(-1.1,1.1),r.uniform(hip[1]+.2,chest[1]+.3)]); R=r.uniform(.14,.5); d=np.hypot(x-p[0],(y-p[1])*r.uniform(.6,1.2))+.16*cloud(at,.35,s+50+i); tone(top*(front if i%4 else ~front)*step(R,R*.55,d)*r.uniform(.12,.4),(.68,.61,.53))
    line=lambda d,wide: step(wide,wide*.4,np.abs(d))
    if W.get('hoodie'):
        # a pouch in front, a seam round hem and cuffs, and the strings of the hood
        lo,hi=hip[1]+.28,hip[1]+1.55; half=1.12-.42*np.clip((y-(lo+.55))/(hi-lo-.55),0,1); inside=front&(np.abs(x)<half)&(y>lo)&(y<hi)
        tone(top*front*np.maximum(line(np.abs(x)-half,.055)*(y>lo)*(y<hi),line(y-hi,.05)*(np.abs(x)<.72)),(.52,.52,.52)); tone((top*inside).astype(float),(1.05,1.05,1.05))
        tone(top*line(y-(hip[1]+.12),.04),(.6,.6,.6)); tone(top*step(hip[1]+.12,hip[1]+.06,y)*(.5+.5*np.sin(np.arctan2(x,z)*70)),(.82,.82,.82))
        for g in(-1,1): tone(top*front*line(x-g*(.24+.03*np.sin(y*3+g)),.05)*(y<neck[1]-.15)*(y>neck[1]-(1.5 if g>0 else 1.15)),(1.45,1.45,1.4))
        if W['hoodie']=='zip': tone(top*front*line(x,.05)*(y<neck[1]),(.42,.42,.42))
    if W.get('print'):
        # what is left of a print on the chest
        k,Y=W['print'],chest[1]-.15; X=x; d=np.hypot(X,y-Y); left=step(-.75,-.1,cloud(at,.09,s+7,24)+.5*cloud(at,.6,s+8))*.85*(np.abs(x)<1.3)
        m=(line(d-.82,.10)+(d<.70)*(np.abs(np.sin((y-Y)*7.5))>.55) if k=='ring' else sum(line(y-Y-h,w) for h,w in((.42,.10),(.16,.16),(-.20,.22))))
        tone(top*(z>neck[2])*np.clip(m,0,1)*left,W.get('ink',(1.22,1.22,1.22)))
    if W.get('bands'):
        # working clothes with strips that shine back
        d=[line(y-(knee[1]-1.0),.32)*legs]
        for S in 'LR':
            e,u=J(v,'lowerarm01.'+S),J(v,'upperarm01.'+S); t=((at-u)@(e-u))/((e-u)@(e-u)); d.append(line(t-.62,.13)*top*(np.abs(x)>np.abs(u[0])))
        d=np.clip(sum(d),0,1)[...,None]*(1-.35*step(-.2,.9,cloud(at,.4,s+9)))[...,None]; o=o*(1-d)+np.array([.74,.75,.70])*d
    for i in range(W.get('patch',0)):
        g=1 if i%2 else -1; X,Y=x-g*abs(knee[0])*1.0,y-knee[1]-.15*i; a=np.maximum(np.abs(X)/.5,np.abs(Y)/.62); tone(legs*ahead*(a<1),(1.18,1.12,1.02)); tone(legs*ahead*line(a-1,.09)*(np.sin((X+Y)*30)>-.3),(.55,.55,.55))
    return np.clip(o,.03,1)
def weave(kind):
    """352 x 160 texels of the cloth of a hood, a knitted hat or a headwrap"""
    x,y=np.meshgrid(np.arange(352)/352,np.arange(160)/160); g=np.stack([x*9,y*5,0*x],-1); L=.78*(1+.07*cloud(g,1.4,5)+.05*cloud(g,.2,6))
    if kind=='beanie': L*=.86+.20*np.abs(np.sin(x*np.pi*46))+.04*np.sin(y*np.pi*64)
    if kind=='doek':
        u,w=(x*34+(np.floor(y*15)%2)*.5)%1-.5,(y*15)%1-.5; L=L*.80+.34*(np.hypot(u,w)<.20)
    a=np.full((160,352,4),255,np.uint8); a[...,:3]=(np.clip(L,0,1)*255).astype(np.uint8)[...,None]; return a
def headgear(v,kind,hc,cloth):
    """what else people wear on their heads: a hood up or down, a knitted beanie, a headwrap"""
    ey=J(v,'eye.L'); nk=J(v,'neck01'); B=v[bodyMask]; W8=G15[bodyMask]; sc=B[(W8[:,2]>.5)&(B[:,1]>ey[1]+.45)]
    top=sc[:,1].max(); rx=np.abs(sc[:,0]).max(); z0,z1=sc[:,2].min(),sc[:,2].max(); cz=(z0+z1)/2; rz=(z1-z0)/2
    P=[];F=[];U=[]
    def grid(R,closed): # rows x columns x 3. The cloth is mirrored left and right, so it needs no seam
        o=len(P); r,c=R.shape[:2]; P.extend(R.reshape(-1,3)); t=np.arange(c)/(c if closed else c-1); u=1-np.abs(2*t-1)
        for a in range(r): U.extend(np.stack([u,np.full(c,a/(r-1))],-1))
        for a in range(r-1):
            for b in range(c if closed else c-1): F.append([o+a*c+b,o+a*c+(b+1)%c,o+(a+1)*c+(b+1)%c,o+(a+1)*c+b])
    part=6; chin=v[bodyMask&(G15[:,2]>.8)&(np.abs(v[:,0])<.25)&(v[:,2]>hc[2]+.5)][:,1].min()
    if kind=='beanie':
        th=np.linspace(0,2*np.pi,30,endpoint=False); back=np.clip(-np.cos(th),0,1); side=np.abs(np.sin(th)); yb=ey[1]+.40; R=[]
        for t in np.linspace(.02,1,10):
            a=t*np.pi/2; k=np.sin(a)**.72; low=yb-.42*back-.16*side; yy=low+(top+.20-low)*np.cos(a)**.85
            R.append(np.stack([(rx+.10)*k*np.sin(th),yy,cz-.10*(1-t)+(rz+.10)*k*np.cos(th)],-1))
        low=yb-.42*back-.16*side
        for dr,dy in((.17,.30),(.19,.16),(.17,-.02),(.08,-.04)): R.append(np.stack([(rx+dr)*np.sin(th),low+dy,cz+(rz+dr)*np.cos(th)],-1)) # turned up at the edge
        grid(np.array(R),True); w=np.zeros((len(P),15)); w[:,2]=1
    elif kind=='doek':
        th=np.linspace(0,2*np.pi,32,endpoint=False); back=np.clip(-np.cos(th),0,1); side=np.abs(np.sin(th)); yb=ey[1]+.50; low=yb-.95*back-.28*side; R=[]
        for i,t in enumerate(np.linspace(.02,1,12)):
            a=t*np.pi/2; k=np.sin(a)**.78; yy=low+(top+.26-low)*np.cos(a)**.9; fold=.035*np.sin(th*6+i*1.1)*np.sin(np.pi*t)
            R.append(np.stack([((rx+.13)*k+fold)*np.sin(th),yy+.02*np.sin(th*3+i),cz-.02+((rz+.12)*k+fold+.22*back*np.sin(np.pi*t))*np.cos(th)],-1))
        R.append(np.stack([(rx+.05)*np.sin(th),low-.03,cz+(rz+.04)*np.cos(th)],-1)); grid(np.array(R),True)
        # the knot, a little to one side
        th=np.linspace(0,2*np.pi,12,endpoint=False); m=np.array([.30,ey[1]+.62,cz+rz+.12])
        for sx,sy in((.19,.12),(-.02,.0)): grid(np.array([np.stack([m[0]+sx+.22*np.sin(a)*np.cos(th),m[1]+sy+.13*np.sin(a)*np.sin(th),np.full(12,m[2]-.02)+.10*np.cos(a)],-1) for a in np.linspace(.05,np.pi*.62,5)]),True)
        w=np.zeros((len(P),15)); w[:,2]=1
    elif kind=='hood':
        part=1; low=nk[1]-.30; up,dn=ey[1]+.74,chin-.20; ys=np.concatenate([np.linspace(top+.24,up+.02,8),[up-.004,up-.03,up-.09,up-.19],np.linspace(up-.36,chin-.05,8),np.linspace(chin-.22,low,6)]); R=[]
        for i,y0 in enumerate(ys):
            f=(y0-(up+dn)/2)/((up-dn)/2); op=np.arcsin(np.clip(.95*np.sqrt(max(0,1-abs(f)**2.8)),0,.97)); u=np.linspace(op,2*np.pi-op,35); back=np.clip(-np.cos(u),0,1); near=np.clip(np.cos(u),0,1)
            if y0>ey[1]+.5: e=np.clip((top+.24-y0)/(top+.24-ey[1]-.45),0,1); k=np.sqrt(1-(1-e)**2)*.99+.01; r0,r1=(rx+.24)*k,(rz+.27)*k; c0=cz-.02
            elif y0>chin-.12: e=(ey[1]+.5-y0)/(ey[1]+.62-chin); r0=(rx+.24)*(1-.07*e); r1=(rz+.27)*(1-.10*e); c0=cz-.02-.05*e
            else: e=np.clip((chin-.12-y0)/(chin-.12-low),0,1); r0=(rx+.24)*(.93+.30*e); r1=(rz+.27)*(.90-.16*e); c0=cz-.07-.12*e
            fold=.04*np.sin(u*5+i*.9)*np.clip((ey[1]+.4-y0)/1.2,.1,1)
            row=np.stack([(r0+fold)*np.sin(u),y0-.10*back*(y0>chin)-.30*near*np.clip((chin-y0)/.6,0,1),c0+(r1+fold)*np.cos(u)],-1)
            if op>.02: # the edge is a double seam that turns in
                a,b=row[0].copy(),row[-1].copy(); lead=[a+np.array([-.09*np.sign(a[0]),0,-.10]),a+np.array([-.01*np.sign(a[0]),0,.05])]; tail=[b+np.array([-.01*np.sign(b[0]),0,.05]),b+np.array([-.09*np.sign(b[0]),0,-.10])]
            elif y0>up+.15: lead=[row[0],row[0]]; tail=[row[-1],row[-1]]
            else: lead=[row[0]+np.array([.02,0,-.10]),row[0]+np.array([.01,0,-.01])]; tail=[row[-1]+np.array([-.01,0,-.01]),row[-1]+np.array([-.02,0,-.10])]
            R.append(np.concatenate([lead,row,tail]))
        grid(np.array(R),False); p=np.array(P); w=np.zeros((len(P),15)); e=np.clip((nk[1]+.55-p[:,1])/.8,0,1); w[:,1]=e; w[:,2]=1-e
    else: # a hood that hangs down the back
        part=1; th=np.linspace(0,2*np.pi,30,endpoint=False); back=np.clip(-np.cos(th),0,1)**.8; front=np.clip(np.cos(th),0,1); axis=nk[2]+.05; near=cloth[cloth[:,1]>nk[1]-1.0]; ang=np.arctan2(near[:,0],near[:,2]-axis); far=np.hypot(near[:,0],near[:,2]-axis); C=[]
        for t in th: # along the neckline of what they wear
            d=np.abs((ang-t+np.pi)%(2*np.pi)-np.pi)<.22; j=np.where(d)[0]; j=j[np.argsort(far[j])[:3]]; C.append(near[j].mean(0))
        C=np.array(C); C=(np.roll(C,1,0)+2*C+np.roll(C,-1,0))/4; C=C+np.stack([(.07+.16*back)*np.sin(th),.05+.10*back,(.05+.20*back)*np.cos(th)],-1); out=np.stack([np.sin(th),0*th,np.cos(th)],-1); R=[]
        for a in np.linspace(0,2*np.pi,11,endpoint=False):
            r=.10+.18*back; tall=r*(1+1.1*back); R.append(C+out*((r*np.cos(a))[:,None])+np.array([0,1,0])*((tall*np.sin(a)-.30*back*(np.sin(a)<0))[:,None])+out*((.10*back*(np.sin(a)<0))[:,None])+.03*np.sin(th*5+a*2)[:,None]*out)
        R.append(R[0]); grid(np.array(R),True); w=np.zeros((len(P),15)); w[:,1]=1
    p=np.array(P,float); f=np.array(F); n=vnorm(p,f); mid=hc if kind!='hooddown' else None
    if mid is not None and (n*(p-mid)).sum(1).mean()<0: f=f[:,::-1]; n=-n
    if mid is None:
        k=len(th); c=np.tile(C,(len(p)//k,1)); 
        if (n*(p-c)).sum(1).mean()<0: f=f[:,::-1]; n=-n
    U=np.array(U); tx=np.stack([(516+U[:,0]*344)/1024,(868+U[:,1]*152)/1024],-1); return (p,f,tx[f],np.full(len(p),part),w,n)
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cast import CAST,WORN
if __name__=='__main__':
    for n,c in {**CAST,**WORN}.items():
        if not only or n in only: build(n,c)
