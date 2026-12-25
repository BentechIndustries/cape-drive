# blender -b --python-exit-code 1 -P lod.py -- out names...   : reduces each part for three detail levels
import bpy,sys,numpy as np
from mathutils.kdtree import KDTree
a=sys.argv[sys.argv.index('--')+1:]; OUT=a[0]
BUD=[dict(clo=1850,shoe=420,body=9999,eye=140,brow=70,hair=1250,wrap=800,beard=300,blanket=900),dict(clo=460,shoe=90,body=420,eye=28,brow=0,hair=300,wrap=190,beard=70,blanket=220),dict(clo=130,shoe=24,body=110,eye=0,brow=0,hair=70,wrap=60,beard=24,blanket=70)]
for n in a[1:]:
    z=np.load(f'{OUT}/{n}.npz'); V,F,UV,PT,WT,PI,N=(z[k] for k in('V','F','UV','PT','WT','PI','N')); has=[0,1,2,3,4]
    np_=PI.max()+1; kinds=['clo','shoe','body','eye','brow']+(['hair','wrap'] if np_==7 else [('wrap' if (PT==6).any() else 'hair')] if np_==6 else [])
    if 'KD' in z.files: kinds=[str(k) for k in z['KD']] # rough.py says itself what it made
    out={}
    for L,b in enumerate(BUD):
        P=[];I=[];off=0
        for pi,kd in enumerate(kinds):
            if not b[kd]: continue
            vs=np.where(PI==pi)[0]; o=vs[0]; fs=PI[F[:,0]]==pi; f=F[fs]-o; uv=UV[fs]
            for parts in np.unique(PT[vs]):
                sel=(PT[vs][f]==parts).all(1) if kd!='clo' else (PT[vs][f].min(1)==parts)
                if not sel.any(): continue
                ff=f[sel]; fu=uv[sel]; used=np.unique(ff); mp=np.full(len(vs),-1); mp[used]=np.arange(len(used)); ff2=mp[ff]; vv=V[vs][used]; ww=WT[vs][used]; nn=N[vs][used]
                me=bpy.data.meshes.new('m'); me.from_pydata(vv.tolist(),[],[list(dict.fromkeys(q)) for q in ff2.tolist()]); 
                assert len(me.polygons)==len(ff2)
                ul=me.uv_layers.new(name='u'); k=0
                buf=[]
                for q,u in zip(ff2.tolist(),fu.tolist()):
                    seen={}
                    for a_,t in zip(q,u):
                        if a_ not in seen: seen[a_]=1; buf+=t
                ul.data.foreach_set('uv',buf)
                ob=bpy.data.objects.new('o',me); bpy.context.collection.objects.link(ob)
                for g in range(15):
                    vg=ob.vertex_groups.new(name=str(g))
                    for i in np.where(ww[:,g]>.004)[0]: vg.add([int(i)],float(ww[i,g]),'REPLACE')
                m=ob.modifiers.new('t','TRIANGULATE'); tri=sum(len(p.vertices)-2 for p in me.polygons)
                share=b[kd]*(sel.sum()/max(fs.sum(),1)); r=min(1,share/tri)
                if r<1: d=ob.modifiers.new('d','DECIMATE'); d.ratio=r; d.use_collapse_triangulate=True
                ev=ob.evaluated_get(bpy.context.evaluated_depsgraph_get()); em=ev.to_mesh(); em.calc_loop_triangles()
                ev_v=np.array([v.co[:] for v in em.vertices]); W2=np.zeros((len(em.vertices),15))
                for i,v in enumerate(em.vertices):
                    for g in v.groups: W2[i,g.group]=g.weight
                kt=KDTree(len(vv)); [kt.insert(p,i) for i,p in enumerate(vv)]; kt.balance()
                near=[[nn[j] for _,j,_ in kt.find_n(p,1 if r==1 else 4)] for p in ev_v]
                n2=np.array([m if np.linalg.norm(m)>.35 else q[0] for q,m in((q,np.mean(q,0)) for q in near)])
                uvs=em.uv_layers[0].data
                dic={}
                for t in em.loop_triangles:
                    for li,vi in zip(t.loops,t.vertices):
                        u=uvs[li].uv; key=(vi,round(u[0]*4096),round(u[1]*4096))
                        if key not in dic: dic[key]=len(P); P.append(np.concatenate([ev_v[vi],n2[vi],[u[0],u[1]],[parts],W2[vi]]))
                        I.append(dic[key])
                ev.to_mesh_clear(); bpy.data.objects.remove(ob); bpy.data.meshes.remove(me)
        out[f'P{L}']=np.array(P,np.float32); out[f'I{L}']=np.array(I,np.uint16)
    np.savez(f'{OUT}/{n}.lod.npz',q=z['q'],**out); print('LOD',n,[(len(out[f"P{L}"]),len(out[f"I{L}"])//3) for L in range(3)],flush=True)
