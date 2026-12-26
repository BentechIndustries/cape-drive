# out/*.lod.npz + atlases -> PEOPLE_PACK for index.html. With `worn` the bodies in worn clothes -> city/worn-data.js
import numpy as np,json,sys,gzip,io,base64
from PIL import Image
from cast import CAST,WORN
OUT='out';OLD='worn' in sys.argv;CAST=WORN if OLD else CAST;names=[n for n in CAST if __import__('os').path.exists(f'{OUT}/{n}.lod.npz')]
blob=bytearray();meta=[]
def put(a):
    o=len(blob); blob.extend(a.tobytes()); return o
def packed(a): # rows of integers: stored as steps from the neighbour, low bytes then high bytes
    a=np.atleast_2d(a); w=a.dtype.itemsize; u=a.astype({1:np.uint8,2:np.uint16}[w]); d=np.diff(u,axis=1,prepend=np.zeros((len(u),1),u.dtype)).astype(u.dtype)
    if w==1: return d
    z=np.where(d>=32768,(65535-d.astype(int))*2+1,d.astype(int)*2).astype(np.uint16) # small steps either way stay small
    return np.concatenate([(z&255).astype(np.uint8),(z>>8).astype(np.uint8)])
for n in names:
    z=np.load(f'{OUT}/{n}.lod.npz'); m=dict(n=n,g=CAST[n]['g'][0],q=[round(float(x),4) for x in z['q'].ravel()],l=[]); m['tag']=CAST[n].get('tag','')
    if OLD: c=CAST[n]; m.update(group=c['who'][0],skin=c['skin'],works=c.get('works',0),dyes=[c['dyes'][0],c['dyes'][1] or c['dyes'][0],c['dyes'][2],c['dyes'][3]])
    for L in range(3):
        P=z[f'P{L}'];I=z[f'I{L}']
        lo=np.array([-1,-.1,-1]);pos=np.clip((P[:,:3]-lo)/2.2*65535,0,65535).astype(np.uint16)
        nr=P[:,3:6]/np.maximum(np.linalg.norm(P[:,3:6],axis=1,keepdims=True),1e-6); nr=np.round(nr*127).astype(np.int8)
        uv=np.clip(P[:,6:8]*65535,0,65535).astype(np.uint16); w=P[:,9:].copy(); idx=np.argsort(-w,1)[:,:4]; ww=np.take_along_axis(w,idx,1); ww/=np.maximum(ww.sum(1,keepdims=True),1e-6); wb=np.round(ww*255).astype(int); wb[:,0]+=255-wb.sum(1)
        # planar layout packs far better
        o=put(packed(pos.T)); put(packed(nr.T)); put(packed(P[:,8].astype(np.uint8))); put(packed(uv.T)); put(packed(idx.astype(np.uint8).T)); put(packed(wb.astype(np.uint8).T)); put(packed(I))
        m['l'].append([o,len(P),len(I)])
    meta.append(m)
gz=gzip.compress(bytes(blob),9); tex=[]
for n in names:
    b=io.BytesIO(); Image.open(f'{OUT}/{n}.png').save(b,'WEBP',quality=76,alpha_quality=70,method=6); tex.append(b.getvalue())
print('geo',len(blob),len(gz),'tex',[len(t)//1000 for t in tex],sum(map(len,tex)))
js=('// People in worn clothes, for city/who.js. Made with tools/people: build.py, lod.py, then pack.py worn\nCITY.worn=' if OLD else 'const PEOPLE_PACK=')+'{meta:'+json.dumps(meta,separators=(',',':'))+',\ngeo:"'+base64.b64encode(gz).decode()+'",\ntex:['+',\n'.join('"data:image/webp;base64,'+base64.b64encode(t).decode()+'"' for t in tex)+']}\n'
open('worn-data.js' if OLD else 'people-pack.js','w').write(js); print('js',len(js))
