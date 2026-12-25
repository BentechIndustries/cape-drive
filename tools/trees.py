"""Place the real trees and write the TREES line into index.html.

    pip install pyarrow shapely numpy rasterio
    python tools/trees.py            # fetch once, build, write
    python tools/trees.py --dry      # only report

Where trees stand
  1. OpenStreetMap trees and tree rows, through Overture Maps (ODbL).
  2. Every other crown in the Meta and WRI canopy height map, version 2: 1.2 m pixels,
     worldwide, CC BY 4.0. One tree is set on each local peak of 3.6 m or more. This is what fills gardens, side
     streets and hillsides, and it works for any new area: widen BBOX and AREA, and add ZONES.
What kind they are
  tools/beach_trees.json   the seafront, checked tree by tree against satellite pictures
  tags                     palm, Phoenix and Washingtonia where OpenStreetMap says so
  ZONES                    groves seen in street pictures; the first zone that holds a tree wins
  otherwise                a leafy street tree. Palms are never guessed.

Kinds:  w fan palm (Washingtonia)   p feather palm (Phoenix)   g bluegum (Eucalyptus)
        d low dark coastal evergreen (milkwood, pohutukawa)   b broad street tree (fig, plane and others)

TREES holds one flat list per kind: x, z, height, crown width, all in decimetres.
"""
import collections, json, math, os, re, sys
import numpy as np, shapely
from shapely import LineString, Point, Polygon, STRtree, box
from shapely.geometry import shape
import green_point as gp

BBOX = (18.374, -33.930, 18.424, -33.893)
CACHE = os.environ.get('TREE_CACHE', '/tmp/trees')
CANOPY = 'https://dataforgood-fb-data.s3.amazonaws.com/forests/v2/global/dinov3_global_chm_v2_ml3/chm/'
# trees are kept this close to a street, and in GROVES wherever they stand
NEAR = 60
GROVES = [  # the bluegum belt above Springbok, Ocean View and Merriman Roads
    [(1330, -420), (1500, -505), (1700, -500), (2060, -390), (2330, -310), (2560, -262), (2640, -270), (2640, -200), (2420, -170), (2180, -225), (1900, -330), (1700, -400), (1480, -380), (1330, -250)]]
ZONES = [  # kind, least height in metres, outline
    ('g', 5, GROVES[0]),
    ('g', 6, [(1560, -985), (2060, -1010), (2230, -985), (2230, -905), (2010, -900), (1560, -880)]),   # Helen Suzman Boulevard and Main Road
    ('g', 9, [(2230, -905), (2480, -905), (2900, -520), (2990, -430), (2900, -380), (2640, -640), (2230, -870)]),  # Main Road to Boundary Road
    ('g', 11, [(2400, -1180), (2560, -1290), (2780, -1010), (2640, -830), (2540, -880), (2400, -1080)]),  # around the cricket oval
    ('g', 6, [(1290, -905), (1560, -925), (1560, -868), (1290, -850)]),   # Main Road, west end
    ('b', 3, [(1130, -880), (1190, -890), (1275, -610), (1215, -600)]),   # Glengariff Road
    ('d', 3, [(1190, -1060), (1190, -1400), (1330, -1680), (2300, -1880), (2620, -1800), (2860, -1420), (2560, -1290), (2300, -1010), (1290, -985)]),  # the common, golf course and Bay Road
]


def canopy():
    path = f'{CACHE}/canopy.tif'
    import rasterio
    if not os.path.exists(path):
        os.makedirs(CACHE, exist_ok=True)
        os.environ.setdefault('GDAL_DISABLE_READDIR_ON_OPEN', 'EMPTY_DIR')
        if os.environ.get('SSL_CERT_FILE'):
            os.environ.setdefault('CURL_CA_BUNDLE', os.environ['SSL_CERT_FILE'])
        from rasterio.merge import merge
        from rasterio.warp import transform_bounds
        def key(lon, lat, z=10):
            n = 2 ** z; x = int((lon + 180) / 360 * n); y = int((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n)
            return ''.join(str((x >> i & 1) + 2 * (y >> i & 1)) for i in range(z - 1, -1, -1))
        tiles = [rasterio.open(f'/vsicurl/{CANOPY}{k}.tif') for k in sorted({key(a, b) for a in BBOX[::2] for b in BBOX[1::2]})]
        merge(tiles, bounds=transform_bounds(4326, tiles[0].crs, *BBOX), dst_path=path, dst_kwds=dict(compress='deflate'))
    s = rasterio.open(path)
    return s.read(1), s.transform


def crowns(a, t):
    """One tree per local peak: x, z, height, crown width."""
    from collections import defaultdict
    h = a.astype(np.float32)
    s = np.pad(h, 1, mode='edge'); s = sum(s[1 + i:s.shape[0] - 1 + i, 1 + j:s.shape[1] - 1 + j] * w for i, j, w in [(0, 0, 4), (0, 1, 2), (0, -1, 2), (1, 0, 2), (-1, 0, 2), (1, 1, 1), (1, -1, 1), (-1, 1, 1), (-1, -1, 1)]) / 16
    s += np.random.default_rng(5).random(s.shape) * .01
    rows, cols = np.nonzero((a >= 3) & (s > 3))
    order = np.argsort(-s[rows, cols])
    owner = {}; peaks = []; cell = defaultdict(list); px = 1.0  # about a metre of ground per pixel here
    for r, c in zip(rows[order], cols[order]):
        height = s[r, c]; best = None
        reach = max(3.6, .5 * height)
        for i in (-1, 0, 1):
            for j in (-1, 0, 1):
                for k in cell[r // 12 + i, c // 12 + j]:
                    d = math.hypot(peaks[k][0] - r, peaks[k][1] - c)
                    if best is None or d < best[0]: best = (d, k)
        if best and best[0] < reach: peaks[best[1]][3] += 1; continue
        cell[r // 12, c // 12].append(len(peaks)); peaks.append([r, c, height, 1])
    out = []
    for r, c, height, n in peaks:
        if n < 10 or height < 3.6: continue
        mx, my = t.c + (c + .5) * t.a, t.f + (r + .5) * t.e
        lon, lat = math.degrees(mx / 6378137), math.degrees(2 * math.atan(math.exp(my / 6378137)) - math.pi / 2)
        out.append(((lon - 18.385) * 92400, -(lat + 33.916) * 110920, float(height), 2 * math.sqrt(n / math.pi) * 1.15))
    return out


def build(html):
    old = gp.old_tables(html)
    new = json.loads(next(l for l in html.split('\n') if l.startswith('const GP='))[9:])
    (ax, az), (bx, bz) = gp.SEAM['a'], gp.SEAM['b']
    east = lambda x, z: z < gp.SEAM['north'] or x > ax + (bx - ax) * (z - az) / (bz - az)
    mid = lambda p: np.mean(np.array(p), 0)
    B = [b[2] for b in old['B'] if not east(*mid(b[2]))] + [b[2] for b in new['B']]
    R = [r for r in old['R'] if not east(*r[2][0])] + new['R']
    walls = STRtree([Polygon(p).buffer(0) for p in B])
    streets = STRtree([LineString(p).buffer(w / 2) for _, w, p in R])
    lines = STRtree([LineString(p) for _, w, p in R])
    ways = STRtree([LineString(p).buffer(w / 2 + .3, cap_style='flat') for _, w, p in [q for q in old['P'] if not east(*q[2][0])] + new['P'] if w >= 4])
    seafront = shapely.union_all([LineString(p) for n, _, p in R if n == 'Beach Road' and not east(*p[0])]).buffer(9)
    # painted courts, and the bays of car parks: aisles and islands may keep their trees
    def slab(x, z, r, along, across, off=0):
        ux, uz, vx, vz = math.sin(r), math.cos(r), math.cos(r), -math.sin(r)
        x, z = x - off * vx, z - off * vz
        return Polygon([(x + a * along / 2 * ux + b * across / 2 * vx, z + a * along / 2 * uz + b * across / 2 * vz) for a, b in ((-1, -1), (-1, 1), (1, 1), (1, -1))])
    lots = json.loads(next(l for l in html.split('\n') if l.startswith('const PARKING='))[14:].rstrip(';'))
    bays = [slab(x, z, r, d, n * w, (n - 1) / 2 * w) for lot in lots for x, z, r, n, w, d in lot[1]]
    paved = STRtree(bays + [slab(*p[:5]) for p in new.get('pads', [])])
    grove = shapely.union_all([Polygon(g) for g in GROVES])
    land = shapely.union_all([Polygon(old['L'][0]).buffer(0), Polygon(new['L']).buffer(0)])
    blocked = lambda x, z, d: len(paved.query(Point(x, z).buffer(.3), 'intersects')) or len(walls.query(Point(x, z).buffer(d), 'intersects')) or len(streets.query(Point(x, z).buffer(.5), 'intersects'))
    zones = [(k, h, Polygon(p)) for k, h, p in ZONES]
    zone = lambda x, z, h: next((k for k, least, p in zones if h >= least and p.contains(Point(x, z))), 'b')

    gp.BBOX, gp.CACHE = BBOX, CACHE
    a, t = canopy()
    seen = crowns(a, t)
    tall = STRtree([Point(x, z) for x, z, *_ in seen])
    def measured(x, z, d=3):
        i = tall.query_nearest(Point(x, z), max_distance=d)
        return seen[int(i[0])] if len(i) else None
    checked = json.load(open(os.path.join(gp.HERE, 'beach_trees.json')))
    checks = STRtree([Point(x, z) for x, z, _ in checked])
    placed, stat, taken = collections.defaultdict(list), collections.Counter(), []
    def put(kind, x, z, h, w, src):
        placed[kind].append((x, z, h, w)); taken.append(Point(x, z)); stat[kind, src] += 1
    rnd = lambda x, z: math.sin(x * 12.99 + z * 78.23) * 43758.5453 % 1
    def size(kind, x, z, m):
        q = rnd(x, z)
        if kind == 'w': return 6.5 + 4 * q, 2.6
        if kind == 'p': return (2.6 + 1.8 * q if z < -1400 else 5 + 2.6 * q), 6
        h = m[2] if m else 4 + 1.8 * q if kind == 'd' else 5 + 3 * q
        w = m[3] if m else h * (1.15 if kind == 'd' else .8)
        return h, w

    # 1. mapped trees
    mapped = [(x, z, k) for x, z, k in checked]
    for r in gp.fetch('base', 'land'):
        if r['class'] not in ('tree', 'tree_row'): continue
        g, tag = gp.world(shape(r['g'])), dict(r.get('source_tags') or [])
        kind = 'w' if tag.get('genus') == 'Washingtonia' else 'p' if tag.get('genus') == 'Phoenix' or tag.get('leaf_type') == 'palm' or 'Arecaceae' in str(tag) else ''
        for p in [g] if g.geom_type == 'Point' else [l.interpolate(d) for l in gp.lines(g) for d in np.arange(0, l.length + .1, 8)]:
            row = g.geom_type != 'Point' and seafront.contains(p)  # the palm row down the middle of Beach Road
            if not len(checks.query(p, 'dwithin', 2 if g.geom_type == 'Point' else 5 if row else 7)): mapped.append((p.x, p.y, 'w' if row else kind))
    for x, z, kind in mapped:
        if kind == '-' or not land.contains(Point(x, z)): continue
        spot = x, z
        if len(paved.query(Point(x, z).buffer(.3), 'intersects')):  # step off the bay or court, or leave the tree out
            spot = next(((x + d * math.cos(q), z + d * math.sin(q)) for d in (1, 2, 3) for q in np.arange(0, 6.2, .785) if not blocked(x + d * math.cos(q), z + d * math.sin(q), .6)), None)
            if not spot: stat['no room', 'mapped'] += 1; continue
        # palms checked on the narrow middle of Beach Road stand closer to the lanes than the rule allows
        if len(walls.query(Point(x, z).buffer(.6), 'intersects')) if kind == 'w' and len(checks.query(Point(x, z), 'dwithin', .1)) else blocked(x, z, .6): continue
        if not (len(lines.query(Point(x, z), 'dwithin', NEAR * 5))): continue
        m = measured(x, z)
        if spot != (x, z): stat['moved', 'mapped'] += 1
        kind = kind or zone(x, z, m[2] if m else 5)
        h, w = size(kind, x, z, m)
        put(kind, *spot, h, w, 'mapped')
    # 2. crowns nobody has mapped
    known = STRtree(taken)
    for x, z, h, w in seen:
        p = Point(x, z)
        if not grove.contains(p) and not len(lines.query(p, 'dwithin', NEAR)): continue
        if not land.contains(p) or len(known.query(p, 'dwithin', 1.5 + w * .45)) or len(checks.query(p, 'dwithin', 4)): continue
        clear = lambda x, z: not blocked(x, z, .5) and not len(ways.query(Point(x, z), 'intersects'))
        if not clear(x, z):  # crowns hang over roofs and roads, trunks do not: step aside a little or leave it out
            spot = next(((x + d * math.cos(q), z + d * math.sin(q)) for d in (1.5, 3) for q in np.arange(0, 6.2, .785) if clear(x + d * math.cos(q), z + d * math.sin(q))), None)
            if not spot: stat['no room', 'canopy'] += 1; continue
            x, z = spot
        kind = zone(x, z, h)
        put(kind, x, z, h, w, 'canopy')
    print({f'{k} {s}': n for (k, s), n in sorted(stat.items())}, 'total', len(taken))
    return {k: [round(v * 10) for t in sorted(placed[k]) for v in t] for k in 'wpgdb'}


if __name__ == '__main__':
    html = open(gp.GAME, encoding='utf8').read()
    line = 'const TREES=' + json.dumps(build(html), separators=(',', ':'))
    print('TREES line', len(line))
    if '--dry' not in sys.argv:
        html, n = re.subn(r'^const TREES=.*$', lambda m: line, html, flags=re.M)
        if n != 1: sys.exit('index.html has no TREES line to replace')
        open(gp.GAME, 'w', encoding='utf8').write(html)
