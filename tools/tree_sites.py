"""Build the game's tree allow-list from local aerial photos and rendered surfaces.

Run from repo root after rebuilding city tiles. Supply RGB Web Mercator tiles as
17_X_Y.jpg (256 px). Only positions are published. No images or web requests
are used by the game. The areas of the island outside the city (ISLAND in
tools/city.py) go by the canopy map alone, without photos:
    tools/tree_sites.py --only victoria llandudno bakoven
Dependencies: numpy, Pillow, shapely >= 2, scipy.
"""
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import uniform_filter
import shapely as geo

# Rendered roads, sidewalks, plazas, promenades, paths, sand, courts, pools,
# tracks, water, sports fields and rail ballast. Grass and open land remain.
HARD = {0, 1, 2, 3, 4, 5, 6, 9, 10, 11, 12, 13}
# Areas that are roads over open ground, as in tools/city.py
WILD = ('signal', 'victoria', 'tafelberg')
# Enclose the two paved courts, leaving the trees on the outer school grounds.
WESTERFORD = [(7361, 5851), (7415, 5870), (7389, 5938), (7341, 5922)]
# The close aerial (zoom 18) shows two distinct crowns in the southern court.
SCHOOL_CROWNS = {(7370.4, 5903.1), (7386.3, 5904.1)}


def tables():
    decoder = json.JSONDecoder()
    old, green = None, None
    for line in Path('index.html').read_text().splitlines():
        if line.startswith('const {B,R,P,G,'):
            old = decoder.raw_decode(line.split('=', 1)[1])[0]
        if line.startswith('const GP='):
            green = json.loads(line[9:])
        if line.startswith('const TREES='):
            trees = json.loads(line[12:])
        if line.startswith('for(let [color,points] of [['):
            sea = decoder.raw_decode(line[line.index('[['):])[0]
    for k, (_, flat) in enumerate(sea):
        if k in HARD:
            yield 'ground', np.reshape(flat, (-1, 3, 2))
    for a in [old, green]:
        yield 'buildings', a['B']
        yield 'paths', a['P']
    yield 'layers', green['ground']
    for kind, flat in trees.items():
        yield 'core', [(x/10, z/10, kind, h/10, w/10) for x,z,h,w in np.reshape(flat, (-1,4)).tolist()]
    for path in sorted(Path('city').glob('*/*.js')):
        text = path.read_text()
        if not text.startswith('CITY.tile('):
            continue
        data = decoder.raw_decode(text[text.index('{'):])[0]
        # At the Waterfront, paving is only the filler where nothing is mapped (REST in tools/city.py).
        fill = 3 if path.parent.name == 'waterfront' else None
        yield 'layers', [[[], []] if k == fill else layer for k,layer in enumerate(data['ground'])]
        yield 'buildings', data['B']
        yield path.parent.name + '/' + path.stem, data.get('trees', [])
    for path in Path('city').glob('*.js'):
        text = path.read_text()
        if text.startswith('CITY.area('):
            yield 'paths', decoder.raw_decode(text[text.index('{'):])[0]['P']


def read_map():
    ground, walls, rows = [], [], []
    for name, data in tables():
        if name == 'layers':
            for k, (v, ix) in enumerate(data):
                if ix and k in HARD:
                    ground.append(np.reshape(v, (-1,2))[ix].reshape(-1,3,2)/10)
        elif name == 'ground':
            ground.append(data)
        elif name == 'buildings':
            walls.extend(geo.Polygon(b[2]) for b in data if len(b[2]) >= 3)
        elif name == 'paths':
            walls.extend(geo.LineString(p).buffer(w/2) for _,w,p in data if len(p) >= 2)
        else:
            rows.extend((name, *t[:3], *(t[3:] or [6, 5])) for t in data)
    return rows, ground, walls


def aerial(folder, x, z):
    # In this projection each pixel covers approximately one metre. Require
    # vegetation at the candidate, a connected-looking crown around it and
    # tonal variation (flat lawns and green roofs are not tree crowns).
    scale = 256 * 2**17
    u = np.floor((18.385 + x/92400 + 180) * scale/360).astype(int)
    v = np.floor((1-np.arcsinh(np.tan(np.radians(-33.916-z/110920)))/np.pi)*scale/2).astype(int)
    x0, y0 = u.min()//256, v.min()//256
    image = np.zeros(((v.max()//256-y0+1)*256, (u.max()//256-x0+1)*256, 3), np.uint8)
    for a,b in set(zip(u//256, v//256)):
        i,j = (a-x0)*256, (b-y0)*256
        with Image.open(folder / f'17_{a}_{b}.jpg') as im:
            image[j:j+256,i:i+256] = im.convert('RGB')
    u -= x0*256
    v -= y0*256
    result = np.zeros(len(u), bool)
    for start in range(0,len(image),512):
        mask = (v >= start) & (v < start+512)
        top = max(0, start-4)
        r,g,b = image[top:start+516].astype(np.float32).transpose(2,0,1)
        green = (g>14) & (g<153) & (g>r*1.035+2) & (g>b*1.055+2) & (2*g-r-b>16)
        at = v[mask]-top, u[mask]
        cover = green.astype(np.float32)
        # A dark centre can be the shadow between two branches.
        centre = green[at] | ((g[at]<56) & (uniform_filter(cover,3)[at]>.6))
        varied = uniform_filter(g*g,7)[at]-uniform_filter(g,7)[at]**2 > 100
        result[mask] = centre & (uniform_filter(cover,5)[at]>.47) & varied
    return result


def build(folder, only=()):
    rows, ground, walls = read_map()
    if only:
        rows = [r for r in rows if r[0].split('/')[0] in only]
    x,z,h,w = np.array([(r[1],r[2],r[4],r[5]) for r in rows]).T
    candidates = geo.points(x,z)
    blocked = np.zeros(len(rows), bool)
    def reject(shapes, distance):
        i,_ = geo.STRtree(shapes).query(candidates, predicate='dwithin', distance=distance)
        blocked[i] = True
    reject(walls, 1.05)
    for tris in np.array_split(np.concatenate(ground), 5):
        reject(geo.polygons(tris), .65)
    # Beside a road over open ground there is no pavement, and whoever cuts a bend would hit a trunk at its edge.
    for area in WILD:
        table = json.JSONDecoder().raw_decode(Path(f'city/{area}.js').read_text()[10:])[0]
        for _,width,line,*_ in table['R']:
            reject([geo.LineString([p[:2] for p in line])], width/2+2)
    matched = aerial(folder, x, z) if folder else np.ones(len(rows), bool)
    checked = {(a,b) for a,b,k in json.loads(Path('tools/beach_trees.json').read_text()) if k!='-'}
    # Street and aerial references for the seafront take priority over RGB,
    # which misses thin palm crowns. Never override the hard-surface check.
    for i,(name,a,b,*_) in enumerate(rows):
        if name=='core' and (a,b) in checked:
            matched[i] = True
    court = geo.contains_xy(geo.Polygon(WESTERFORD), x,z)
    for i in np.flatnonzero(court):
        matched[i] = (x[i],z[i]) in SCHOOL_CROWNS
    chosen = matched & ~blocked
    # Suppress multiple peaks on a single crown.
    bins, accepted, school = {}, {}, []
    for i in np.argsort(-h*w, kind='stable'):
        if not chosen[i]:
            continue
        name,a,b,kind,*_ = rows[i]
        radius = min(5,max(1.9,w[i]*.31)) if kind not in (1,'w','p') else 1.3
        col,row = int(a//10), int(b//10)
        if any((a-X)**2+(b-Z)**2 < (radius+R)**2 for c in range(col-1,col+2)
               for r in range(row-1,row+2) for X,Z,R in bins.get((c,r),())):
            continue
        if court[i]:
            school.append((a,b))
        bins.setdefault((col,row),[]).append((a,b,radius))
        accepted.setdefault(name,[]).append(round(a*10)*131072+round(b*10))
    print('Candidates',len(rows),'hard surface or wall',blocked.sum(),'photo match',matched.sum(),
          'kept',sum(map(len,accepted.values())),'Westerford courts',school)
    if only:  # the other squares keep the list they have
        text = Path('city/tree-sites.js').read_text()
        old = json.loads(text[text.index('{'):].replace(',\n}', '\n}'))
        accepted.update((k,v) for k,v in old.items() if k.split('/')[0] not in only)
    text = '// Generated by tools/tree_sites.py. Keys are exact positions in decimetres.\nCITY.treeSites={\n'
    for k,v in sorted(accepted.items()):
        text += json.dumps(k)+':['+','.join(map(str,sorted(v)))+'],\n'
    Path('city/tree-sites.js').write_text(text+'}\n')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('photos', type=Path, nargs='?', help='without them every candidate off the hard surfaces stays; goes with --only')
    parser.add_argument('--only', nargs='+', default=[], help='districts to check again, such as port waterfront')
    args = parser.parse_args()
    if not args.photos and not args.only:
        parser.error('name the photos, or the districts that do without')
    build(args.photos, args.only)
