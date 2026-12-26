"""Build the Green Point and Mouille Point map data for index.html.

    pip install pyarrow shapely numpy rasterio
    python tools/green_point.py            # fetch once, build, write the GP line into index.html

Sources, all readable without a key:
  Overture Maps (OpenStreetMap contributors, ODbL)   streets, buildings, parks, courts, trees, shore
  Google Open Buildings 2.5D Temporal 2023 (CC BY 4.0)   height of each building

World axes are metres east and south of 18.385 E, 33.916 S, as in the game. Everything here lies on
the Green Point side of SEAM. The older Sea Point tables are read but never changed.
"""
import collections, json, math, os, re, subprocess, sys
import numpy as np, shapely
from shapely import LineString, MultiPolygon, Point, Polygon, STRtree, box
from shapely.geometry import shape
from shapely.ops import linemerge, nearest_points, substring

RELEASE = '2026-12-16.0'
BBOX = (18.390, -33.918, 18.424, -33.893)
CACHE = os.environ.get('GP_CACHE', '/tmp/green-point')
HERE = os.path.dirname(os.path.abspath(__file__))
GAME = os.path.join(HERE, '..', 'index.html')
# Sea Point is everything west of the line a-b and south of `north`. The game cuts with the same numbers.
SEAM = dict(a=(1262, -1048), b=(1238, -604), north=-1172)
# Inland edge of the drivable area, from Granger Bay clockwise to High Level Road at Glengariff Road
INLAND = [(2760, -1545), (2925, -1425), (3085, -1190), (2960, -1050), (2672, -812), (2790, -700), (2905, -500),
          (2850, -440), (2720, -400), (2640, -345), (2560, -262), (2455, -228), (2330, -270), (2060, -345),
          (1800, -440), (1690, -448), (1500, -395), (1385, -290), (1340, -300), (1225, -590)]
SHORE_END = (2700, -1610)


def world(g):
    return shapely.transform(g, lambda a: np.c_[(a[:, 0] - 18.385) * 92400, -(a[:, 1] + 33.916) * 110920])


# ------------------------------------------------------------------ fetching
def fetch(theme, kind):
    path = f'{CACHE}/{kind}.json'
    if os.path.exists(path):
        return json.load(open(path))
    import pyarrow.compute as pc, pyarrow.dataset as ds, pyarrow.fs as fs
    from shapely import wkb
    opt = {'proxy_options': os.environ['HTTPS_PROXY']} if os.environ.get('HTTPS_PROXY') else {}
    if os.environ.get('SSL_CERT_FILE'):
        opt['tls_ca_file_path'] = os.environ['SSL_CERT_FILE']
    d = ds.dataset(f'overturemaps-us-west-2/release/{RELEASE}/theme={theme}/type={kind}/',
                   filesystem=fs.S3FileSystem(anonymous=True, region='us-west-2', **opt), format='parquet')
    f = pc.field
    t = d.to_table(filter=(f('bbox', 'xmin') < BBOX[2]) & (f('bbox', 'xmax') > BBOX[0]) & (f('bbox', 'ymin') < BBOX[3]) & (f('bbox', 'ymax') > BBOX[1]))
    rows = [{'g': shapely.geometry.mapping(wkb.loads(r.pop('geometry'))), **{k: v for k, v in r.items() if k != 'bbox'}} for r in t.to_pylist()]
    os.makedirs(CACHE, exist_ok=True)
    json.dump(rows, open(path, 'w'), default=str)
    return rows


def heights(buildings, name='heights'):
    """Median measured height above ground inside each outline, in metres."""
    path = f'{CACHE}/{name}.json'
    if os.path.exists(path):
        return json.load(open(path))
    os.environ.setdefault('GDAL_DISABLE_READDIR_ON_OPEN', 'EMPTY_DIR')
    if os.environ.get('SSL_CERT_FILE'):
        os.environ.setdefault('CURL_CA_BUNDLE', os.environ['SSL_CERT_FILE'])
    import rasterio, urllib.request
    from rasterio.features import geometry_mask
    from rasterio.merge import merge
    from rasterio.warp import transform, transform_bounds
    api = 'https://storage.googleapis.com/storage/v1/b/open-buildings-temporal-data/o?prefix=v1/geotiffs/1dcc4_2023_06_30/&maxResults=1000&fields=items(name)'
    near = shapely.total_bounds([shape(x['g']) for x in buildings]) + [-1e-3, -1e-3, 1e-3, 1e-3]  # only what is needed: the whole island takes more memory than most machines have
    b = transform_bounds('EPSG:4326', 'EPSG:32734', *np.maximum(near[:2], BBOX[:2]), *np.minimum(near[2:], BBOX[2:]))
    tiles = [rasterio.open('/vsicurl/https://storage.googleapis.com/open-buildings-temporal-data/' + i['name']) for i in json.load(urllib.request.urlopen(api))['items']]
    tiles = [s for s in tiles if s.crs.to_epsg() == 32734 and s.bounds.left < b[2] and s.bounds.right > b[0] and s.bounds.bottom < b[3] and s.bounds.top > b[1]]
    a, t = merge(tiles, bounds=b, indexes=[2])
    out = {}
    for x in buildings:
        g = shapely.transform(shape(x['g']), lambda c: np.c_[transform('EPSG:4326', 'EPSG:32734', c[:, 0], c[:, 1])])
        core = g.buffer(-1.5)
        core = g if core.is_empty else core
        l, u, r, d = core.bounds
        c0, r0, c1, r1 = max(0, int((l - t.c) * 2)), max(0, int((t.f - d) * 2)), int((r - t.c) * 2) + 2, int((t.f - u) * 2) + 2
        s = a[0, r0:r1, c0:c1]
        if s.size:
            m = ~geometry_mask([core], s.shape, t * t.translation(c0, r0), all_touched=True)
            if m.any():
                out[x['id']] = round(float(np.nanmedian(s[m])), 1)
    json.dump(out, open(path, 'w'))
    return out


def storeys(h):
    # Fitted to the buildings here that have a recorded storey count: the raster reads about 3 m high.
    return max(1, min(24, round((h - 3) / 3.9)))


# ------------------------------------------------------------------ helpers
GRID = .1
solid = lambda g: MultiPolygon(polys(g))
snap = lambda g: solid(shapely.set_precision(solid(g), GRID))
r1 = lambda v: round(float(v), 1)
pts = lambda c: [[r1(x), r1(z)] for x, z in np.asarray(c)[:, :2]]


def polys(g):
    if g.is_empty: return []
    if g.geom_type == 'Polygon': return [g]
    return [q for p in getattr(g, 'geoms', []) for q in polys(p)]


def lines(g):
    if g.is_empty: return []
    if g.geom_type in ('LineString', 'LinearRing'): return [LineString(g.coords)]
    return [q for p in getattr(g, 'geoms', []) for q in lines(p)]


def keyhole(p):
    """One ring for a building with courtyards: each yard is joined to the outside by a hair-thin slit."""
    while p.interiors:
        ring = min(p.interiors, key=lambda r: r.distance(p.exterior))
        a, b = nearest_points(ring, p.exterior)
        d = math.hypot(b.x - a.x, b.y - a.y) or 1
        ux, uy = (b.x - a.x) / d, (b.y - a.y) / d
        cut = LineString([(a.x - ux * .3, a.y - uy * .3), (b.x + ux * .3, b.y + uy * .3)]).buffer(.12, cap_style='flat')
        left = [q for q in polys(p.difference(cut))]
        if not left: break
        q = max(left, key=lambda q: q.area)
        if len(q.interiors) >= len(p.interiors): return Polygon(p.exterior)
        p = q
    return p


def tris(g):
    out = []
    for p in polys(snap(g)):
        if p.area < .3: continue
        for t in shapely.constrained_delaunay_triangles(p).geoms:
            if t.area > .004: out += [r1(v) for q in t.exterior.coords[:3] for v in q]
    return out


def packed(flat):
    """Corner list and corner numbers, in decimetres: a third of the size of loose triangles."""
    index, corners, order = {}, [], []
    for x, z in zip(flat[::2], flat[1::2]):
        k = round(x * 10), round(z * 10)
        if k not in index: index[k] = len(index); corners += k
        order.append(index[k])
    return [corners, order]


def old_tables(html):
    line = next(l for l in html.split('\n') if l.startswith('const {B,R,P,G,L,C,D'))
    js = "let o=(0,eval)('('+require('fs').readFileSync(0,'utf8')+')');process.stdout.write(JSON.stringify(o))"
    return json.loads(subprocess.run(['node', '-e', js], input=line[line.index('}=') + 2:], capture_output=True, text=True, check=True).stdout)


# ------------------------------------------------------------------ build
# Courts read off aerial photos (Esri World Imagery) where the mapped ones are out of date:
# middle, direction of the long side, sport. Colours are the surround and the playing area.
def boxed(x, z, ux, uz, l, w):
    n = math.hypot(ux, uz); u, v, c = np.array([ux, uz]) / n * l / 2, np.array([-uz, ux]) / n * w / 2, np.array([x, z])
    return Polygon([c + u + v, c + u - v, c - u - v, c - u + v])
GONE = [(1344, -1082), (1359, -1086), (1380, -1080), (2683, -825)]  # mapped courts that the photos no longer show
PHOTO = [(boxed(*q, -.257, .966, 21, 10.4), 'padel', 0xb9b5a4, 0xd6d3c4) for q in ((1344.3, -1078.6), (1356.7, -1075.7), (1369.2, -1072.4), (1381.2, -1069.4))] + \
    [(boxed(x, z, .65, .76, 20.4, 10.4), 'padel', 0xa4502f, 0xc0592f) for x, z in ((2666.6, -811.6), (2676.6, -820.2), (2688.7, -829.4), (2699.4, -838.9))] + \
    [(boxed(2695.7, -871.9, .62, .785, 20.4, 10.4), 'padel', 0xc23a33, 0xd0413a)] + \
    [(boxed(x, -1010.4, 1, 0, 13.4, 6.1), 'pickleball', 0x46505c, 0x3560a8) for x in (1681.5, 1699.8, 1718.2)]
# outlines a machine traced round paving, planting and the running track; the photos show no building there
NOT_BUILDINGS = {'28ed9f0a-4154-4754-a13f-e572d5ac3e52',
    '7aa6df49-4b26-48e9-bb85-60d259b98ef6',
    '56f744b1-eff4-4b77-b5b1-c6ec5226763e',
    '73a3711f-7e77-48f9-85b7-e3589061c5c0',
    '6d86011f-e6d1-4eba-a5a9-618d178dacaa',
    '84a75cdd-e94e-4680-9caf-9b570dfb7e65',
    '0fddaa76-8dab-4f4b-a9c4-dd12ae96c7d3',
    '3d8b2722-11b7-473e-9ca1-61b130ebb854',
    '72a78b96-3463-4eb9-b34d-d96b5ab4c9fd',
    '073abc8a-425f-428b-b6ef-0f96554654ea'}
SLAB = Polygon([(1339.5, -1103), (1394, -1091.5), (1384.5, -1056.5), (1331, -1070)])  # pale paving under the padel courts


def build(html):
    old = old_tables(html)
    (ax, az), (bx, bz) = SEAM['a'], SEAM['b']
    xs = lambda z: ax + (bx - ax) * (z - az) / (bz - az)
    west = Polygon([(-9000, SEAM['north']), (xs(SEAM['north']), SEAM['north']), (xs(3000), 3000), (-9000, 3000)])
    window = box(1000, -2350, 3600, 1500)
    east = window.difference(west)

    rows = {k: fetch(t, k) for t, k in (('buildings', 'building'), ('transportation', 'segment'), ('base', 'land_use'), ('base', 'land'), ('base', 'water'), ('base', 'infrastructure'))}
    for r in rows.values():
        for x in r:
            x['w'] = world(shape(x['g']))
            x['name'] = (x.get('names') or {}).get('primary') or ''
            x['tags'] = dict(x.get('source_tags') or [])

    # shore ---------------------------------------------------------------
    sea = shapely.union_all([x['w'].buffer(0) for x in rows['water'] if x['class'] == 'ocean' or x['name'] == 'Victoria Basin'])
    fetched = box(1000, -2350, 3600, 215)
    fresh = shapely.union_all([fetched.difference(sea), box(1000, 214, 3600, 1500)])
    land = shapely.union_all([Polygon(old['L'][0]).buffer(0).intersection(west), fresh.intersection(east).buffer(.05)])
    land = max(polys(land), key=lambda p: p.area)
    ring = pts(Polygon(land.exterior).simplify(.25).exterior.coords)[:-1]
    # the shore runs from the eastern edge of the map back to the old table's last point
    end = min(range(len(ring)), key=lambda i: math.dist(ring[i], old['C'][-1]))
    start = min((i for i in range(len(ring)) if ring[i][0] > 3599), key=lambda i: ring[i][1])
    walk = [ring[(start + s * i) % len(ring)] for s in (1, -1) for i in ([*range((s * (end - start)) % len(ring) + 1)],) for i in i]
    n1 = (end - start) % len(ring) + 1
    ways = [walk[:n1], walk[n1:]]
    C = min(ways, key=lambda w: LineString(w).distance(Point(1770, -1820)))
    landp = Polygon(ring).buffer(0)

    # drivable limit ------------------------------------------------------
    last = min(range(len(C)), key=lambda i: math.dist(C[i], SHORE_END))
    shore = [q for q in C[last:] if not west.contains(Point(q))]
    cut = next((i for i, q in enumerate(C[last:]) if west.contains(Point(q))), None)
    shore = C[last:last + cut][::-1]
    limit = Polygon(shore + INLAND + [(1238, -604), (1262, -1048), (1268, -1172)]).buffer(0)
    limit = max(polys(limit), key=lambda p: p.area)
    near, far = limit.buffer(140).intersection(east), limit.buffer(520).intersection(east)

    # streets -------------------------------------------------------------
    def width(x):
        n, c, z = x['name'], x['class'], x['w'].centroid.y
        if x.get('subclass') == 'link': return 7
        if n in ('Main Road', 'Somerset Road'): return 10
        if n == 'High Level Road': return 8
        if n in ('Helen Suzman Boulevard', 'Granger Bay Boulevard'): return 7.4
        if n == 'Beach Road': return 7.4 if z > -1124 else 12 if x['w'].centroid.x < 2560 else 8
        if c in ('primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street'): return 7
        if c == 'service' and re.search(r'Road|Way|Street|Drive|Boulevard', n): return 6
        return 0
    groups, walks = collections.defaultdict(list), collections.defaultdict(list)
    for x in rows['segment']:
        if x['subtype'] != 'road' or x['w'].geom_type != 'LineString' or not x['w'].intersects(near): continue
        if any('is_tunnel' in (f.get('values') or []) for f in x.get('road_flags') or []): continue
        w, c = width(x), x['class']
        if w: groups[x['name'], w].append(x['w'])
        elif 'Promenade' in x['name']: walks[x['name'], 7.4].append(x['w'])
        elif c in ('service', 'track'): walks[x['name'], 4].append(x['w'])
        elif c in ('pedestrian', 'cycleway'): walks[x['name'], 4 if c == 'pedestrian' else 2].append(x['w'])
        elif c in ('footway', 'path', 'steps'): walks[x['name'], 2].append(x['w'])
    def joined(d):
        out = []
        for (n, w), g in sorted(d.items()):
            for l in lines(linemerge(g) if len(g) > 1 else g[0]):
                for q in lines(l.intersection(near)):
                    if q.length > 2.5: out.append([n, w, pts(q.simplify(.12).coords)])
        return out
    R, P = joined(groups), joined(walks)
    # a dead end is drawn with a round head, so it stops half a road's width short of the house behind it
    houses = [x['w'].buffer(0) for x in rows['building'] if not x.get('is_underground') and x['w'].area > 9]
    tree = STRtree(houses)
    blocked = lambda q, d: len(tree.query(q, predicate='dwithin', distance=d)) > 0
    for row in R:
        for flip in (0, 1):
            l = LineString(row[2][::-1] if flip else row[2]); e = Point(l.coords[-1]); w = row[1]
            if any(o is not row and LineString(o[2]).distance(e) < o[1] / 2 + .5 for o in R): continue
            back = next((d for d in np.arange(0, 9, .5) if l.length > d + 6 and not blocked(l.interpolate(l.length - d), w / 2 + .5)), 0)
            if back:
                q = pts(substring(l, 0, l.length - back).coords); row[2] = q[::-1] if flip else q

    # surfaces ------------------------------------------------------------
    wide = lambda rows_, extra=0, only=None: shapely.union_all([LineString(p).buffer(w / 2 + extra, cap_style='round' if extra == 0 else 'flat', quad_segs=4) for n, w, p in rows_ if only is None or only(w)] or [Polygon()])
    oldR = [r for r in old['R'] if LineString(r[2]).distance(east) < 30]
    road = wide(R + oldR)
    kerb = wide(R + oldR, 2.2, lambda w: w >= 7)
    use = lambda *c: shapely.union_all([x['w'].buffer(0) for x in rows['land_use'] if x['class'] in c] or [Polygon()])
    pitches = [x for x in rows['land_use'] if x['class'] in ('pitch', 'track') and x['w'].geom_type == 'Polygon' and x['w'].intersects(near)]
    rows['building'] = [x for x in rows['building'] if x['id'] not in NOT_BUILDINGS]
    sport = lambda x: x['tags'].get('sport', '')
    pitches = [x for x in pitches if not (re.search('tennis|padel', sport(x)) and any(x['w'].distance(Point(q)) < 1 and x['w'].centroid.distance(Point(q)) < 9 for q in GONE))]
    pitches += [dict(w=w, tags={'sport': k}, paint=(a, b), surface=None, **{'class': 'pitch'}) for w, k, a, b in PHOTO]
    hard = [x for x in pitches if re.search('tennis|basket|skate|padel|pickleball|cricket_nets', sport(x))]
    run = [x for x in pitches if x['class'] == 'track']
    oval = [dict(x, w=Polygon(x['w'].exterior)) for x in run]  # the ends inside the bends are painted too
    rows['building'] = [x for x in rows['building'] if not any(x['w'].within(o['w']) for o in oval)]
    run = oval
    turf = [x for x in pitches if x not in hard and x['class'] != 'track' and ('sand' not in str(x['surface']) or 'bowls' in sport(x)) and 'free_flying' not in sport(x)]
    U = lambda l: shapely.union_all([x['w'].buffer(0) for x in l] or [Polygon()])
    beach = shapely.union_all([x['w'].buffer(0) for x in rows['land'] if x['class'] in ('beach', 'sand')] + [use('bunker')] + [U([x for x in pitches if 'sand' in str(x['surface']) and 'bowls' not in sport(x)])])
    pond = shapely.union_all([x['w'].buffer(0) for x in rows['water'] if x['w'].geom_type in ('Polygon', 'MultiPolygon') and x['class'] in ('water', 'canal') and x['name'] not in ('Alfred Basin', 'Victoria Basin')])
    parking = shapely.union_all([x['w'].buffer(0) for x in rows['infrastructure'] if x['class'] == 'parking' and x['w'].geom_type == 'Polygon'])
    grass = use('park', 'golf_course', 'grass', 'village_green', 'garden', 'dog_park', 'playground', 'flowerbed', 'cemetery', 'fairway')
    order = [  # first come, first served
        (0, road), (1, kerb), (3, wide(P, only=lambda w: w == 7.4)), (4, wide(P, only=lambda w: w == 4)), (5, wide(P, only=lambda w: w == 2)),
        (11, pond), (9, U(hard)), (12, U(turf).union(use('green', 'tee'))), (10, U(run)), (6, beach), (4, parking), (2, use('pedestrian')), (7, grass), (8, landp)]
    taken, layers, ponds = MultiPolygon(), collections.defaultdict(list), []
    for k, g in order:
        zone = east if k == 8 else near if k < 6 else far
        g = snap(snap(g.intersection(zone).intersection(landp)).difference(taken, grid_size=GRID))
        layers[k] += tris(g)
        if k == 11: ponds = [pts(r.coords) for p in polys(g.intersection(near)) for r in (p.exterior, *p.interiors)]
        taken = solid(shapely.union_all([taken, g], grid_size=GRID))
    curbs = [pts(l.coords) for p in polys(road.intersection(near)) for r in (p.exterior, *p.interiors)
             for l in lines(LineString(r.coords).simplify(.2).intersection(near.buffer(-1))) if l.length > 1]

    # markings on courts and fields: x, z, turn, length, width, colour
    marks = []
    def rect(g):
        c = np.array(g.minimum_rotated_rectangle.exterior.coords)[:4]
        a, b = c[1] - c[0], c[2] - c[1]
        if np.hypot(*a) < np.hypot(*b): a, b = b, a
        l, w = np.hypot(*a), np.hypot(*b)
        return c.mean(0), a / l, l, w
    def mark(c, u, a0, b0, a1, b1, wid=.08, col=0xf2f1e8):
        v = np.array([-u[1], u[0]]); p, q = c + u * a0 + v * b0, c + u * a1 + v * b1
        d = q - p
        marks.append([r1((p[0] + q[0]) / 2), r1((p[1] + q[1]) / 2), round(math.atan2(d[0], d[1]), 3), round(float(np.hypot(*d)), 2), wid, col])
    nets, pads = [], []
    def pad(c, u, l, w, col): pads.append([r1(c[0]), r1(c[1]), round(math.atan2(u[0], u[1]), 3), r1(l), r1(w), col])
    c, u, l, w = rect(SLAB); pad(c, u, l, w, 0x9d9a8b)
    for x in hard + turf:
        c, u, l, w = rect(x['w']); s = sport(x)
        if 'tennis' in s and l < 23: # padel boxes that are mapped as tennis
            x['tags'] = {'sport': 'padel'}; s = 'padel'; col = 0x2a62b8 if round(c[0] / 13.3) % 2 == 0 else 0x4d6b2c; x['paint'] = (col, col)
        if s in ('padel', 'pickleball'):
            pad(c, u, l, w, x['paint'][0]); pad(c, u, l - .8, w - .8, x['paint'][1]); L2, W2 = l / 2 - .3, w / 2 - .3; k2 = 6.95 if s == 'padel' else 2.13
            v = np.array([-u[1], u[0]])
            for k in (-1, 1):
                mark(c, u, k * k2, -W2, k * k2, W2)
                if s == 'pickleball': mark(c, u, -L2, k * W2, L2, k * W2); mark(c, u, k * L2, -W2, k * L2, W2); mark(c, u, k * k2, 0, k * L2, 0)
            if s == 'padel': mark(c, u, -k2, 0, k2, 0)
            nets.append([r1(c[0] - v[0] * W2), r1(c[1] - v[1] * W2), r1(c[0] + v[0] * W2), r1(c[1] + v[1] * W2)])
        elif 'tennis' in s:
            green = 1385 < c[0] < 1430
            pad(c, u, l, w, 0x35523f if green else 0x874334)
            if not green: pad(c, u, 24.8, 12, 0x67704b if c[1] > -1060 and c[0] > 1520 else 0x2f6a4c)
            n = max(1, round(w / 17)) if l > 30 else 1
            for i in range(n):
                o = c + np.array([-u[1], u[0]]) * ((i + .5) / n - .5) * w
                L2, W2, S2 = min(11.89, l / 2 - .5), min(5.49, w / n / 2 - .4), min(4.115, w / n / 2 - 1.2)
                for k in (-1, 1):
                    mark(o, u, -L2, k * W2, L2, k * W2); mark(o, u, -L2, k * S2, L2, k * S2)
                    mark(o, u, k * L2, -W2, k * L2, W2); mark(o, u, k * 6.4, -S2, k * 6.4, S2)
                mark(o, u, -6.4, 0, 6.4, 0)
                v = np.array([-u[1], u[0]]) * (W2 + .6)
                nets.append([r1(o[0] - v[0]), r1(o[1] - v[1]), r1(o[0] + v[0]), r1(o[1] + v[1])])
        elif re.search('soccer|rugby', s) and l > 40:
            L2, W2 = l / 2 - 3, w / 2 - 3
            for k in (-1, 1):
                mark(c, u, -L2, k * W2, L2, k * W2, .14); mark(c, u, k * L2, -W2, k * L2, W2, .14)
            mark(c, u, 0, -W2, 0, W2, .14)

    # buildings -----------------------------------------------------------
    tall = heights(rows['building'])
    streets, coast = wide(R, .4).union(wide(R)), LineString(C)
    B, stat = [], collections.Counter()
    special = {}
    athletics = shapely.union_all([x['w'].buffer(0) for x in rows['land_use'] if x['name'] == 'Green Point Athletics Stadium'])
    for x in rows['building']:
        g = x['w'].buffer(0)
        c = g.centroid
        if g.is_empty or west.contains(c) or not landp.contains(c) or x.get('is_underground'): continue
        close = g.intersects(near)
        if not close and not (g.intersects(far) and g.area > 500): continue
        if x['name'] == 'Green Point Lighthouse' or x['class'] == 'stadium': special[x['class'] or 'lighthouse'] = g; continue
        g = g.difference(streets)
        for p in polys(g):
            if p.area < 9: continue
            p = Polygon(p.exterior, [r for r in p.interiors if Polygon(r).area > 14]).simplify(.18)
            if p.interiors: stat['courtyards'] += 1; p = keyhole(p)
            q = pts(p.exterior.coords)[:-1]
            if len(q) < 3 or not Polygon(q).is_valid: q = pts(Polygon(p.exterior).buffer(0).convex_hull.exterior.coords)[:-1]; stat['hulled'] += 1
            lv, src = x['num_floors'] or 0, 'recorded'
            if not lv and x['id'] in tall and tall[x['id']] > 2: lv, src = storeys(tall[x['id']]), 'measured'
            elif not lv: src = 'unknown'
            stat[src] += 1
            kind = x['class'] or 'yes'
            if kind in ('shelter',): kind = 'roof'
            if kind in ('carport', 'parking') and lv == 1: kind = 'garage'
            if kind == 'grandstand' or p.area > 900 and athletics.contains(p.centroid): kind, lv = 'grandstand', 2
            B.append([int(lv), round(p.area), q, x['name'], r1(coast.distance(p)), kind] + ([] if limit.distance(p) < 90 else [1]))

    # chain-link round the tennis courts, with a gap to walk in; neighbouring courts share a fence
    built = shapely.union_all([Polygon(b[2]).buffer(.4) for b in B if near.intersects(Polygon(b[2]))])
    fences = []
    for p in polys(U([x for x in hard if re.search('tennis|pickleball|cricket_nets', sport(x))]).buffer(1.6, join_style='mitre').buffer(-.8, join_style='mitre')):
        if not near.contains(p): continue
        edge = LineString(p.simplify(.4).exterior.coords)
        if 'LineString' not in edge.geom_type: continue
        side = max(zip(edge.coords, edge.coords[1:]), key=lambda s: math.dist(*s)); gate = LineString(side).interpolate(3).buffer(.8)
        for l in lines(edge.difference(shapely.union_all([gate, built, road.buffer(.5)]))):
            if l.length > 1: fences.append(pts(l.coords))

    # small things --------------------------------------------------------
    walls = STRtree([Polygon(b[2]).buffer(0) for b in B])
    free = lambda p, d: not len(walls.query(p.buffer(d), predicate='intersects')) and road.distance(p) > .4
    trees = [x['w'] for x in rows['land'] if x['class'] == 'tree' and x['w'].geom_type == 'Point']
    for x in rows['land']:
        if x['class'] == 'tree_row':
            for l in lines(x['w']): trees += [l.interpolate(d) for d in np.arange(0, l.length + .1, 8)]
    trees = [[r1(p.x), r1(p.y)] for p in trees if near.contains(p) and landp.contains(p) and free(p, 1.2)]
    things = []
    centre = [(LineString(p), w) for n, w, p in R]
    for x in rows['infrastructure']:
        if x['class'] in ('bench', 'bus_stop', 'waste_basket') and x['w'].geom_type == 'Point' and limit.contains(x['w']):
            p, turn = x['w'], 0
            l = min((LineString(q) for _, w, q in P if w != 4), key=lambda l: l.distance(p))
            if x['class'] == 'bench':
                q = l.interpolate(l.project(p)); turn = math.atan2(p.x - q.x, p.y - q.y) - math.pi / 2
            elif road.distance(p) < .5:
                l, w = min(centre, key=lambda c: c[0].distance(p)); q = l.interpolate(l.project(p)); d = q.distance(p) or 1
                p = Point(q.x + (p.x - q.x) / d * (w / 2 + .8), q.y + (p.y - q.y) / d * (w / 2 + .8))
            things.append([x['class'], r1(p.x), r1(p.y), round(turn, 3)])
    lamps = []
    for n, w, p in R:
        if w not in (7.4, 12): continue
        l = LineString(p); side = 1
        for d in np.arange(16, l.length - 4, 32):
            a, b = l.interpolate(d - .5), l.interpolate(d + .5); dx, dz = b.x - a.x, b.y - a.y
            for s in (side, -side):
                q = Point(a.x + s * (w / 2 + .7) * dz, a.y - s * (w / 2 + .7) * dx)
                if limit.contains(q) and free(q, .5) and all(math.dist(q.coords[0], o[:2]) > 14 for o in lamps):
                    lamps.append([r1(q.x), r1(q.y), round(math.atan2(-s * dz, s * dx), 3)]); break
    routes = []
    for n, w, p in P:
        if w not in (2, 7.4): continue
        l = LineString(p)
        for d in np.arange(9, l.length - 9, 24 if w == 7.4 else 46):
            a, b = l.interpolate(d - .5), l.interpolate(d + .5)
            if limit.contains(a) and free(a, 1): routes.append([r1(a.x), r1(a.y), round(math.atan2(b.x - a.x, b.y - a.y), 3), 9 if w == 7.4 else 7])
    oval = special['stadium']; light = special['lighthouse']
    sc, su, sl, sw = rect(oval)
    lc, lu, ll, lw = rect(light)
    greens = [pts(p.exterior.coords) for p in polys(shapely.union_all([grass, U(turf), U(run), U(hard), pond, use('green', 'tee')]).intersection(near)) if p.area > 20]
    data = dict(seam=[ax, az, bx, bz, SEAM['north']], B=B, R=R, P=P, G=greens, L=ring, C=C,
                shore=shore, inland=[list(map(float, q)) for q in INLAND], curbs=curbs, lamps=lamps, things=things, trees=trees, ponds=ponds,
                routes=routes, marks=marks, nets=nets, pads=pads, fences=fences, glass=[pts(x['w'].exterior.coords) for x in hard if sport(x) == 'padel'], beaches=[pts(p.exterior.coords) for x in rows['land'] if x['class'] == 'beach' for p in polys(x['w'].intersection(east))],
                stadium=[r1(sc[0]), r1(sc[1]), round(math.atan2(su[0], su[1]), 3), r1(sl / 2), r1(sw / 2)], lighthouse=[r1(lc[0]), r1(lc[1]), round(math.atan2(lu[0], lu[1]), 3)],
                ground=[packed(layers.get(k, [])) for k in range(13)])
    print('buildings', len(B), dict(stat), 'streets', len(R), 'paths', len(P), 'trees', len(trees), 'things', len(things), 'lamps', len(lamps), 'routes', len(routes), 'curbs', len(curbs), 'marks', len(marks))
    print('triangles', [len(v[1]) // 3 for v in data['ground']], 'shore', len(shore), 'coast', len(C), 'stadium', data['stadium'], 'lighthouse', data['lighthouse'], round(oval.area), 'light', round(light.area))
    json.dump(data, open(f'{CACHE}/gp.json', 'w'), separators=(',', ':'))
    return data


if __name__ == '__main__':
    html = open(GAME, encoding='utf8').read()
    line = 'const GP=' + json.dumps(build(html), separators=(',', ':'), ensure_ascii=False)
    print('GP line', len(line))
    if '--dry' not in sys.argv:
        new, n = re.subn(r'^const GP=.*$', lambda m: line, html, flags=re.M)
        if n != 1: sys.exit('index.html has no GP line to replace')
        open(GAME, 'w', encoding='utf8').write(new)
