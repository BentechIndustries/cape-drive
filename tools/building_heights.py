#!/usr/bin/env python3
"""How high every building of the tables is, and which of them have a tower on a base. Writes city/heights.js.

    pip install shapely numpy rasterio pyarrow requests
    python3 tools/building_heights.py          run it again after tools/city.py, tools/sea_point.py or tools/green_point.py

Heights are metres from the ground under the building, on average, to its roof. city/levels.js makes storeys of them, and
the steps of the houses on a slope. A table that was built again since then has another number of buildings, and the game
leaves it alone until this has been run.

Sources, all readable without a key:
  City of Cape Town, 2D Building Footprints Low Detail      the mean height of each roof, from the laser survey of 2023, right to
                                                            about 10 cm. Free for non-commercial use, with acknowledgement
  Overture Maps (OpenStreetMap contributors, ODbL)          recorded storeys, and the parts of buildings with towers
  Google Open Buildings 2.5D Temporal 2023 (CC BY 4.0)      how much higher than its mean a tall building is, and which are the
                                                            high ones in a block that the survey takes for one building

The mean is right for houses and rows of shops. It is too low for a tower, whose outline takes in balconies and a base: blocks
with ten recorded storeys have a mean of 19 m. So a recorded count goes before the survey from five storeys up, and tall ones
without a record get the height that recorded ones with the same two measurements have.

The downloads are kept in CITY_CACHE (/tmp/city). The City's server takes some ten seconds for each answer, so the first run
needs a quarter of an hour.
"""
import collections, concurrent.futures as futures, glob, json, os, re, subprocess, sys, threading, time, urllib.request
import numpy as np, shapely
from shapely import Polygon, STRtree
import green_point as gp

HERE = os.path.dirname(os.path.abspath(__file__))
CITY = os.path.join(HERE, '..', 'city')
CACHE = os.environ.get('CITY_CACHE', '/tmp/city')
SURVEY = 'https://citymaps.capetown.gov.za/agsext/rest/services/Theme_Based/ODP_SPLIT_12/FeatureServer/11/query'
STEP = .0108, .009  # degrees: a square of about 1 km
# On the mountain sides Google's pictures take the slope for height: villas of three storeys in Bantry Bay came out as towers of ten.
# There the survey stands as it is
STEEP = lambda key, x, z: key.split('/')[0] in ('bantry', 'camps', 'bakoven', 'llandudno', 'houtbay', 'kirstenbosch', 'constantia', 'signal', 'beach') or key[:4] == 'bowl' and (z > 1700 or x < 2150)
TOWER = 13  # metres: below this the mean of the survey is right as it is
MOST = 4000  # as many outlines as the server puts into one answer
SIGNS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_'
lonlat = lambda x, z: (18.385 + x / 92400, -33.916 - z / 110920)
solid = lambda p: Polygon(p).buffer(0) if len(p) > 2 else Polygon()


def tables():
    """[key, rows] of every table of buildings in the game: the squares in city/, and those in index.html."""
    out = []
    for path in sorted(glob.glob(os.path.join(CITY, '*', '*.js'))):
        m = re.fullmatch(r'(-?\d+_-?\d+)\.js', os.path.basename(path))
        if not m: continue
        s = open(path, encoding='utf-8').read(); area = os.path.basename(os.path.dirname(path)); head = f'CITY.tile("{area}",' + m[1].replace('_', ',') + ','
        i = s.find(head)
        if i < 0: continue
        rows = json.JSONDecoder().raw_decode(s[i + len(head):])[0].get('B')
        if rows: out.append((f'{area}/{m[1]}', rows))
    html = open(gp.GAME, encoding='utf-8').read()
    for key, mark, name in (('sea_point/0', 'curbs,railing,lamps:posts}=', 'B'), ('sea_point/1', 'const SEA_POINT=', 'buildings'), ('green_point/0', 'const GP=', 'B')):
        out.append((key, json.JSONDecoder().raw_decode(html[html.index(mark) + len(mark):])[0][name]))
    return out


# ------------------------------------------------------------------ the three sources
def survey(outlines):
    """Outlines and heights of the City's survey, for every square km with buildings of ours."""
    import requests
    folder = os.path.join(CACHE, 'survey'); os.makedirs(folder, exist_ok=True); own = threading.local()

    def ask(a):
        q = dict(where='1=1', geometry=','.join(f'{v:.6f}' for v in a), geometryType='esriGeometryEnvelope', inSR=4326, outSR=4326, outFields='OBJECTID,BLD_HGHT',
                 geometryPrecision=6, f='geojson', resultType='tile', maxAllowableOffset=.000003)
        for turn in range(15):  # about every second connection is dropped
            try:
                own.s = getattr(own, 's', None) or requests.Session()
                got = own.s.get(SURVEY, params=q, timeout=60).json()
                if 'features' in got: return got['features']
            except Exception: own.s = None
            time.sleep(.5 + turn / 2)
        raise SystemExit(f'the survey does not answer for {a}')

    def square(name, a):
        path = os.path.join(folder, name + '.json')
        if os.path.exists(path): return
        if os.path.exists(path + '.cut') or len(got := ask(a)) >= MOST:
            open(path + '.cut', 'w').close(); x, y = (a[0] + a[2]) / 2, (a[1] + a[3]) / 2
            for k, b in dict(a=(a[0], a[1], x, y), b=(x, a[1], a[2], y), c=(a[0], y, x, a[3]), d=(x, y, a[2], a[3])).items(): square(name + k, b)
            return
        rows = [[f['properties']['OBJECTID'], f['properties']['BLD_HGHT'], f['geometry']['coordinates'] if f['geometry']['type'] == 'Polygon' else [r for p in f['geometry']['coordinates'] for r in p]] for f in got]
        json.dump(rows, open(path, 'w'))

    need = sorted({(int((lon - 18.2) // STEP[0]), int((lat + 34.3) // STEP[1])) for p in outlines if not p.is_empty for lon, lat in [lonlat(p.centroid.x, p.centroid.y)]})
    with futures.ThreadPoolExecutor(6) as pool:
        list(pool.map(lambda c: square(f'{c[0]}_{c[1]}_', (18.2 + c[0] * STEP[0], -34.3 + c[1] * STEP[1], 18.2 + (c[0] + 1) * STEP[0], -34.3 + (c[1] + 1) * STEP[1])), need))
    seen, shapes, high = set(), [], []
    for path in glob.glob(os.path.join(folder, '*.json')):
        for k, h, rings in json.load(open(path)):
            if k in seen or not h: continue
            seen.add(k); shapes.append(gp.world(Polygon(rings[0])).buffer(0)); high.append(h)
    return shapes, np.array(high)


def recorded():
    """[storeys, outline] of buildings and [storeys, outline] of their parts, where OpenStreetMap has them."""
    out = []
    for kind in ('building', 'building_part'):
        path = os.path.join(CACHE, f'recorded_{kind}.json')
        if not os.path.exists(path):
            import pyarrow.compute as pc, pyarrow.dataset as ds, pyarrow.fs as fs
            from shapely import wkb
            opt = {'proxy_options': os.environ['HTTPS_PROXY']} if os.environ.get('HTTPS_PROXY') else {}
            if os.environ.get('SSL_CERT_FILE'): opt['tls_ca_file_path'] = os.environ['SSL_CERT_FILE']
            d = ds.dataset(f'overturemaps-us-west-2/release/{gp.RELEASE}/theme=buildings/type={kind}/', filesystem=fs.S3FileSystem(anonymous=True, region='us-west-2', **opt), format='parquet')
            f = pc.field; a = (18.32, -34.075, 18.51, -33.892)
            t = d.to_table(columns=['num_floors', 'height', 'geometry'], filter=(f('bbox', 'xmin') < a[2]) & (f('bbox', 'xmax') > a[0]) & (f('bbox', 'ymin') < a[3]) & (f('bbox', 'ymax') > a[1]) & (f('num_floors').is_valid() | f('height').is_valid()))
            json.dump([[r['num_floors'] or max(1, round(r['height'] / 3.3)), wkb.loads(r['geometry']).wkt] for r in t.to_pylist()], open(path, 'w'))
        out.append([(n, gp.world(shapely.from_wkt(g)).buffer(0)) for n, g in json.load(open(path))])
    return out


def peaks(outlines):
    """Two heights of a roof in Google's pictures from above, the one that half of it passes and the one that a tenth of it passes. Only
    for the ones asked for: {number: (metres, metres)}."""
    path = os.path.join(CACHE, 'peaks.json'); known = json.load(open(path)) if os.path.exists(path) else {}
    name = lambda p: '%.1f,%.1f,%.0f' % (*p.representative_point().coords[0], p.area)
    todo = {name(p): p for p in outlines.values() if name(p) not in known}
    if todo:
        import rasterio
        from rasterio.features import geometry_mask
        from rasterio.warp import transform
        os.environ.setdefault('GDAL_DISABLE_READDIR_ON_OPEN', 'EMPTY_DIR')
        if os.environ.get('SSL_CERT_FILE'): os.environ.setdefault('CURL_CA_BUNDLE', os.environ['SSL_CERT_FILE'])
        api = 'https://storage.googleapis.com/storage/v1/b/open-buildings-temporal-data/o?prefix=v1/geotiffs/1dcc4_2023_06_30/&maxResults=1000&fields=items(name)'
        names = ['/vsicurl/https://storage.googleapis.com/open-buildings-temporal-data/' + i['name'] for i in json.load(urllib.request.urlopen(api))['items']]
        utm = lambda g: shapely.transform(g, lambda c: np.c_[transform('EPSG:4326', 'EPSG:32734', *lonlat(c[:, 0], c[:, 1]))])
        cells = collections.defaultdict(list)
        for k, p in todo.items():
            g = utm(p); cells[int(g.centroid.x // 500), int(g.centroid.y // 500)].append((k, g))

        def look(tile):
            got = {}
            with rasterio.open(tile) as s:
                if s.crs.to_epsg() != 32734: return got
                for cell in cells.values():
                    l, d, r, u = shapely.total_bounds([g for k, g in cell]) + [-2, -2, 2, 2]
                    if l > s.bounds.right or r < s.bounds.left or d > s.bounds.top or u < s.bounds.bottom: continue
                    w = s.window(max(l, s.bounds.left), max(d, s.bounds.bottom), min(r, s.bounds.right), min(u, s.bounds.top)).round_offsets().round_lengths()
                    if w.width < 2 or w.height < 2: continue
                    a, t = s.read(2, window=w), s.window_transform(w)
                    for k, g in cell:
                        core = g.buffer(-1.5); m = ~geometry_mask([g if core.is_empty else core], a.shape, t, all_touched=True); v = a[m]; v = v[np.isfinite(v)]
                        if v.size > 8: got[k] = [round(float(x), 1) for x in np.percentile(v, (50, 90))]
            return got

        with futures.ThreadPoolExecutor(6) as pool:
            for got in pool.map(look, names): known.update(got)
        json.dump(known, open(path, 'w'))
    return {i: known[name(p)] for i, p in outlines.items() if name(p) in known}


# ------------------------------------------------------------------ what follows from them
def main():
    T = tables(); rows = [(key, i, b) for key, B in T for i, b in enumerate(B)]; P = [solid(b[2]) for *_, b in rows]
    S, H = survey(P); q = STRtree(S).query(P, predicate='intersects'); print(len(rows), 'buildings,', len(S), 'in the survey')
    share, under = collections.defaultdict(list), collections.defaultdict(list)
    for i, k, a in zip(*q, shapely.area(shapely.intersection([P[i] for i in q[0]], [S[k] for k in q[1]]))):
        if a > .5: share[i].append((a, k)); under[k].append((a, i))
    share = {i: l for i, l in share.items() if sum(a for a, k in l) > .3 * P[i].area}
    whole, pieces = recorded(); tree = STRtree(P); count, parts = {}, collections.defaultdict(list)
    for (n, g), l in zip(whole, [tree.query(g.representative_point(), predicate='within') for n, g in whole]):
        for i in l: count[i] = max(n, count.get(i, 0))
    for (n, g), l in zip(pieces, [tree.query(g.representative_point(), predicate='within') for n, g in pieces]):
        for i in l: parts[i].append((n, g))
    # In the town the survey takes a whole block for one building, high and low together. Google's pictures tell them apart
    blocks = {k: [(a, i) for a, i in l if a > .4 * P[i].area] for k, l in under.items() if H[k] > 7 and not STEEP(rows[l[0][1]][0], *rows[l[0][1]][2][2][0]) and sum(a > 60 for a, i in l) > 1}
    rough = {i: sum(a * H[k] for a, k in l) / sum(a for a, k in l) for i, l in share.items()}
    ask = {i for i in share if rough[i] > 10 or count.get(i, 0) > 4} | {i for l in blocks.values() for a, i in l}; seen = peaks({i: P[i] for i in ask})
    own = {}
    for k, l in blocks.items():
        l = [(a, i, max(2, seen[i][0] - 2)) for a, i in l if i in seen]
        if len(l) < 2: continue
        middle = sum(a * r for a, i, r in l) / sum(a for a, i, r in l)
        for a, i, r in l: own[i, k] = H[k] * min(2.2, max(.4, r / middle))
    mean = {i: sum(a * own.get((i, k), H[k]) for a, k in l) / sum(a for a, k in l) for i, l in share.items()}; top = {i: v[1] for i, v in seen.items()}
    firm = lambda b: b[5] in ('office', 'commercial', 'retail', 'hotel', 'hospital')
    tall = lambda n, b: n * (3.5 if firm(b) else 3.05) + .4
    # what recorded blocks of flats and offices show: storeys from the mean and the top tenth
    fit = [i for i in top if count.get(i, 0) > 3 and mean.get(i, 0) > TOWER and not STEEP(rows[i][0], *rows[i][2][2][0]) and top[i] > 20]
    of = lambda i: [np.log(mean[i]), np.log(top[i]), 1]
    A = np.array([of(i) for i in fit]); n = np.log([count[i] for i in fit]); keep = np.ones(len(fit), bool)
    for _ in range(4): k, *_r = np.linalg.lstsq(A[keep], n[keep], rcond=None); off = abs(A @ k - n); keep = off < max(.4, 2.2 * np.median(off))
    print('storeys = exp', np.round(k, 3), 'from', keep.sum(), 'of', len(fit), 'recorded ones, half of them within', f'{np.expm1(np.median(off)):.0%}', 'and the survey alone', f'{np.expm1(np.median(abs(np.log([mean[i] / 3.3 for i in fit]) - n))):.0%}')
    at, towers, stat = {}, collections.defaultdict(list), collections.Counter()
    for i, (key, j, b) in enumerate(rows):
        h, c = mean.get(i, 0), count.get(i, 0)
        if c > 4 and (not h or 1.1 * c < h < 4.6 * c or h < 4.2): h = max(h, tall(c, b)); stat['recorded'] += 1
        elif h > TOWER and not STEEP(key, *b[2][0]) and top.get(i, 0) > 20 and b[5] not in ('industrial', 'warehouse', 'church'): h = max(h, tall(float(np.exp(np.array(of(i)) @ k)), b)); stat['tall, from both measurements'] += 1
        elif h: stat['survey'] += 1
        else: stat['no height'] += 1
        base = min((n for n, g in parts[i]), default=0) if i in parts else 0
        if base:  # a tower that covers nearly all of it is the building itself
            up = sorted(((n, g.intersection(P[i].buffer(-.02))) for n, g in parts[i] if n > base + 1), key=lambda q: -q[0])
            up = [(n, p) for n, g in up for p in gp.polys(g) if p.area > 40]
            if up and sum(p.area for n, p in up) < .85 * P[i].area:
                h = tall(base, b); stat['towers'] += len(up)
                for n, p in up: towers[key].append([j, round(tall(n, b), 1), gp.pts(p.simplify(.2).exterior.coords)[:-1]])
        at.setdefault(key, []).append(min(4095, round(h * 10)))
    print(dict(stat))
    code = lambda v: SIGNS[v // 64] + SIGNS[v % 64]
    with open(os.path.join(CITY, 'heights.js'), 'w', encoding='utf-8') as f:
        f.write('// Written by tools/building_heights.py: how high the buildings of each table are, two signs for each in tenths of a metre, 00 where it is\n// not known, and the towers that stand on some of them: [number, height, outline]. city/levels.js reads it.\n'
                '// Sources: City of Cape Town (2D Building Footprints Low Detail, laser survey of 2023, copyright City of Cape Town, for non-commercial use),\n// OpenStreetMap contributors by way of Overture Maps (ODbL), Google Open Buildings 2.5D Temporal (CC BY 4.0).\n')
        f.write('CITY.roofHeights={at:{\n' + ',\n'.join(f'"{k}":"{"".join(map(code, v))}"' for k, v in at.items() if any(v)) + '},\nparts:' + json.dumps(towers, separators=(',', ':')) + '}\n')


if __name__ == '__main__': main()
