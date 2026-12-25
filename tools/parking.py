"""Build the PARKING line of index.html: real car parks with their bays.

    pip install pyarrow shapely numpy
    python tools/parking.py            # fetch once, build, write the line
    python tools/parking.py --dry      # build only

Source: Overture Maps (OpenStreetMap contributors, ODbL). Outlines are recorded, except for the few in TRACED. Where the map records
single bays those are used; everywhere else bays are laid out by rule: rows along the outline with
drivable aisles between them, kept off mapped aisles, streets, buildings and trees.

World axes are metres east and south of 18.385 E, 33.916 S, as in the game.
"""
import json, math, os, re, subprocess, sys
import numpy as np, shapely
from shapely import LineString, Point, Polygon, STRtree
from shapely.geometry import shape

RELEASE = '2026-12-16.0'
BBOX = (18.375, -33.925, 18.424, -33.893)  # widen this when the map grows
CACHE = os.environ.get('PARKING_CACHE', '/tmp/parking')
GAME = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'index.html')
BAY, DEEP, LANE = 2.5, 5.0, 6.0   # width and depth of a bay, width of the lane between two rows
# Recorded as car parks, but not open ground in the real place or already built over in the game
SKIP_TAGS = ('multi-storey', 'underground')
# Read off Esri World Imagery (viewed December 2026). `at` is a point in a recorded car park whose rows are replaced;
# `outline` is a car park the map does not have. A row is a line (points x, z) and how bays stand on it: 'both' for
# bays back to back along the line, 'mid' for one row centred on it, or a point (x, z) the bays open towards.
TRACED = [
    dict(name='Beach Road, Mouille Point', outline=[(2078, -1827), (2081, -1833), (2104, -1838.3), (2130, -1843), (2168, -1844), (2170, -1826), (2146, -1825.5), (2145, -1814), (2133, -1814), (2131, -1824), (2089, -1818.5), (2083, -1820)],
         rows=[([(2079, -1832.5), (2104, -1838.3), (2130, -1843), (2167, -1844)], (2115, -1800)), ([(2088, -1819), (2130, -1824.5)], (2110, -1850)), ([(2146, -1825.8), (2166, -1826)], (2155, -1850))]),
    dict(name='Beach Road at Bay Road', outline=[(1647, -1684), (1664, -1690), (1680, -1642), (1660, -1636)],
         rows=[([(1654.3, -1676), (1664.6, -1646)], 'mid'), ([(1659.9, -1677.5), (1670.2, -1647.5)], 'mid')]),
    dict(name='Helen Suzman Boulevard, beside the flats', loose=1, outline=[(1285.5, -1036), (1316, -1032), (1313, -1009), (1285.5, -1013)],
         rows=[([(1287, -1035.8), (1315, -1032.2)], (1300, -1020)), ([(1287, -1012.8), (1312, -1009.4)], (1300, -1020))]),
    dict(name='behind the flats at Cavalcade Road', outline=[(2160, -768), (2205, -758), (2219, -753), (2211, -736), (2208, -720), (2191, -723), (2189, -730), (2172, -728), (2160, -733)],
         rows=[([(2163, -766.5), (2214, -754.8)], (2185, -745)), ([(2176, -745.5), (2207, -739)], 'both'), ([(2167, -729), (2189, -730)], (2178, -750)), ([(2193, -723), (2207, -720.5)], (2200, -740))]),
    dict(name='Sea Point flats, brick yard', outline=[(218, 14), (240, 30), (224, 53), (218, 50), (214, 61), (207, 58), (211, 50), (209, 47)],
         rows=[([(212, 46), (225, 23.5)], 'mid'), ([(236, 33), (223.5, 49)], 'mid')]),
    dict(name='beside the pool at Avenue Fresnaye', loose=1, outline=[(24, 568), (38, 570), (39, 579), (33, 592), (29, 601), (22, 603), (17, 596), (10, 587), (10, 581), (20, 578)],
         rows=[([(28, 570), (19, 592)], 'mid'), ([(38, 574), (29, 600)], (20, 585))]),
    dict(name='Granger Bay roundabout', outline=[(2736, -1240), (2745, -1251), (2762, -1262), (2771, -1254), (2772, -1248), (2758, -1236), (2750, -1238), (2744, -1234)],
         rows=[([(2737, -1244), (2762, -1261)], (2755, -1235)), ([(2753, -1235.5), (2770, -1246.5)], (2750, -1255))]),
    dict(name='athletics stadium', at=(2075, -1074),
         rows=[([(2080, -1113), (2133, -1056)], 'both'), ([(2063, -1104), (2112, -1052)], 'both'), ([(2050, -1092), (2086, -1053)], 'both'), ([(2037, -1079), (2063, -1053)], 'both'), ([(2023, -1066), (2037, -1053)], 'both'),
               ([(2001, -1067), (2043, -1106)], (2040, -1070)), ([(2015, -1036), (2134, -1044)], (2075, -1060))]),
    dict(name='Mouille Point hotel', at=(2395, -1868),
         rows=[([(2355, -1895.8), (2391, -1892.6)], (2380, -1870)), ([(2394, -1894), (2422, -1883), (2442, -1872)], (2390, -1865)), ([(2358, -1877), (2400, -1876), (2434, -1861)], 'mid'),
               ([(2360, -1865), (2382, -1864), (2404, -1853)], 'mid'), ([(2362, -1847), (2377, -1846)], (2380, -1870)), ([(2389, -1842), (2403, -1837)], (2380, -1870))]),
    # west of x 1815 the common is trees and huts in the picture, and the rest is gravel with no painted bays
    dict(name='Green Point common', at=(1917, -958), loose=1, west=1815),
]
IN_GAME = [(100, 125)]            # the row along the promenade was already drawn in the game


def world(g):
    return shapely.transform(g, lambda a: np.c_[(a[:, 0] - 18.385) * 92400, -(a[:, 1] + 33.916) * 110920])


def fetch(theme, kind):
    path = f'{CACHE}/{kind}.json'
    if not os.path.exists(path):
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
    rows = json.load(open(path))
    for x in rows:
        x['w'] = world(shape(x['g']))
        x['tags'] = dict(x.get('source_tags') or [])
    return rows


def game_tables(html):
    """Streets, recorded trees and the drivable limit, as the game holds them."""
    big = next(l for l in html.split('\n') if l.startswith('const {B,R,P,G,L,C,D'))
    gp = next(l for l in html.split('\n') if l.startswith('const GP='))
    js = ("let [a,b]=require('fs').readFileSync(0,'utf8').split('\\n').map(s=>(0,eval)('('+s+')'));"
          "process.stdout.write(JSON.stringify({R:a.R.concat(b.R),trees:b.trees,edge:a.perimeter.filter((q,i)=>!a.borderFlags[i]),shore:b.shore,inland:b.inland}))")
    out = subprocess.run(['node', '-e', js], input=big[big.index('}=') + 2:] + '\n' + gp[len('const GP='):], capture_output=True, text=True, check=True)
    d = json.loads(out.stdout)
    # the inland limit west of the seam is written out in the game code
    d['inland'] += json.loads('[' + re.search(r'inland=\[\.\.\.GP\.inland,(.*)\]$', html, re.M).group(1) + ']')
    return d


polys = lambda g: [] if g.is_empty else [g] if g.geom_type == 'Polygon' else [q for p in getattr(g, 'geoms', []) for q in polys(p)]
r1 = lambda v: round(float(v), 1)


def rect(cx, cz, ux, uz, half_u, half_v):
    """Rectangle around a centre: half_u along (ux, uz), half_v across it."""
    vx, vz = -uz, ux
    return Polygon([(cx + a * half_u * ux + b * half_v * vx, cz + a * half_u * uz + b * half_v * vz) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))])


def bearings(p):
    """Directions of the outline's sides, longest first, folded to a quarter turn."""
    c, bins = np.array(p.exterior.coords), {}
    for a, b in zip(c[:-1], c[1:]):
        l, t = math.hypot(*(b - a)), math.atan2(b[1] - a[1], b[0] - a[0]) % (math.pi / 2)
        k = round(t / math.radians(4)) % 23
        s = bins.setdefault(k, [0, 0]); s[0] += l; s[1] += l * t
    best = sorted(bins.values(), reverse=True)[:3]
    return [t / l for l, t in best]


def strip(p):
    """One row filling a narrow outline."""
    c = np.array(p.minimum_rotated_rectangle.exterior.coords)[:4]
    a, b = c[1] - c[0], c[2] - c[1]
    if math.hypot(*a) < math.hypot(*b): a, b = b, a
    long, wide = math.hypot(*a), math.hypot(*b)
    a, mid = a / long, c.mean(0)
    along = wide < 3.6                     # cars stand nose to tail
    each = 5.6 if along else BAY
    n = int(long / each + .25)
    if n < 1 or wide < 1.9: return []
    each = min(each * 1.12, long / n)
    out = []
    for i in range(n):
        o = mid + a * (i - (n - 1) / 2) * each
        u = a if along else np.array([-a[1], a[0]])
        out.append((o[0], o[1], u[0], u[1], (each if along else min(wide, 5.4)), (min(wide, 2.4) if along else each)))
    return out


def rows(p, free, keep):
    """Best set of double rows: every direction and phase is tried, the one with most bays wins."""
    best, c = [], p.centroid
    r = math.hypot(p.bounds[2] - p.bounds[0], p.bounds[3] - p.bounds[1]) / 2 + 4
    shapely.prepare(free); shapely.prepare(keep)
    period = 2 * DEEP + LANE
    for t in bearings(p):
        for t in (t, t + math.pi / 2):
            u, v = np.array([math.cos(t), math.sin(t)]), np.array([-math.sin(t), math.cos(t)])
            for phase in np.arange(0, period, 1.):
                for shift in (0, 1.25):
                    spots = []
                    for k in range(-int(r / period) - 2, int(r / period) + 2):
                        for side in (-1, 1):
                            off = phase + k * period + side * (LANE + DEEP) / 2
                            if abs(off) > r: continue
                            for d in np.arange(-r + shift, r, BAY):
                                spots.append((c.x + u[0] * d + v[0] * off, c.y + u[1] * d + v[1] * off, -side * v[0], -side * v[1]))
                    if not spots: continue
                    s = np.array(spots)
                    # five test points keep the search quick; the winner is checked in full below
                    ok = np.ones(len(s), bool)
                    for a, b in ((0, 0), (2.4, 1.15), (2.4, -1.15), (-2.4, 1.15), (-2.4, -1.15)):
                        ok &= shapely.contains_xy(keep, s[:, 0] + a * s[:, 2] - b * s[:, 3], s[:, 1] + a * s[:, 3] + b * s[:, 2])
                    # a car needs open ground in front of the bay to turn in
                    ok &= shapely.contains_xy(free, s[:, 0] + 5 * s[:, 2], s[:, 1] + 5 * s[:, 3])
                    if ok.sum() > len(best): best = s[ok]
    return [(x, z, a, b, DEEP, BAY) for x, z, a, b in best]


def edge(p, keep, open_):
    """Bays nose-in along the outline, for car parks that bend, then rows in what is left of the middle."""
    c, bays, tree = np.array(p.simplify(.4).exterior.coords), [], []
    if p.exterior.is_ccw: c = c[::-1]
    hold = keep.buffer(.3)
    sides = sorted(zip(c[:-1], c[1:]), key=lambda s: -math.hypot(*(s[1] - s[0])))
    for a, b in sides:
        l = math.hypot(*(b - a)); n = int(l / BAY + .1)
        if not n: continue
        u = (b - a) / l; v = np.array([u[1], -u[0]])       # v points into the car park
        if not p.contains(Point(*((a + b) / 2 + v * .5))): v = -v
        for i in range(n):
            o = a + u * ((l - n * BAY) / 2 + BAY * (i + .5)) + v * DEEP / 2
            bay = rect(*o, *v, DEEP / 2 - .1, BAY / 2 - .1)
            lane = rect(*(o + v * (DEEP / 2 + 2.5)), *v, 2.4, BAY / 2)
            if not hold.contains(bay) or open_.intersection(lane).area < .9 * lane.area: continue
            if any(bay.intersects(t) or lane.intersects(t) or bay.intersects(q) for t, q in tree): continue
            tree.append((bay, lane)); bays.append((o[0], o[1], v[0], v[1], DEEP, BAY))
    if not bays: return []
    taken = shapely.union_all([t.buffer(.1) for t, _ in tree])
    room = keep.difference(shapely.union_all([taken] + [q.buffer(.5) for _, q in tree]))
    inner = max(polys(room.buffer(-1).buffer(1)), key=lambda q: q.area, default=None)
    if inner is not None and inner.area > 150: bays += rows(Polygon(inner.exterior), open_.difference(taken), room)
    return bays


def trace(rows_):
    """Bays along the lines of a TRACED car park, without the ones that would overlap."""
    out, tree = [], []
    for line, kind in rows_:
        for a, b in zip(line[:-1], line[1:]):
            a, b = np.array(a, float), np.array(b, float); l = math.hypot(*(b - a)); n = int(l / BAY + .1)
            if not n: continue
            u = (b - a) / l; v = np.array([-u[1], u[0]])
            if isinstance(kind, tuple) and np.dot(np.array(kind) - a, v) < 0: v = -v
            for side, off in {'both': ((1, DEEP / 2), (-1, DEEP / 2)), 'mid': ((1, 0),)}.get(kind if isinstance(kind, str) else '', ((1, DEEP / 2),)):
                for i in range(n):
                    o = a + u * ((l - n * BAY) / 2 + BAY * (i + .5)) + v * side * off
                    r = rect(*o, *(v * side), DEEP / 2 - .15, BAY / 2 - .15)
                    if any(r.intersects(t) for t in tree): continue
                    tree.append(r); out.append((o[0], o[1], *(v * side), DEEP, BAY))
    return out


def pack(bays):
    """Bays that stand side by side become one row: first bay, heading, count, width, depth."""
    out, left = [], [tuple(map(float, b)) for b in bays]
    while left:
        b = left.pop(0); run = [b]
        for sign in (1, -1):
            while True:
                e = run[-1] if sign > 0 else run[0]
                n = next((q for q in left if abs(q[2] - e[2]) + abs(q[3] - e[3]) < .02 and abs(q[5] - e[5]) < .02
                          and math.hypot(q[0] - e[0] + sign * e[5] * e[3], q[1] - e[1] - sign * e[5] * e[2]) < .15), None)
                if not n: break
                left.remove(n); run.append(n) if sign > 0 else run.insert(0, n)
        x, z, ux, uz, deep, wide = run[0]
        out.append([r1(x), r1(z), round(math.atan2(ux, uz), 3), len(run), round(wide, 2), r1(deep)])
    return out


def build(html):
    old = game_tables(html)
    infra, ways, houses = fetch('base', 'infrastructure'), fetch('transportation', 'segment'), fetch('buildings', 'building')
    limit = Polygon([q for q in old['edge'] if math.dist(q, old['shore'][0]) + math.dist(q, old['shore'][-1]) > 0] + old['shore'] + old['inland']).buffer(0).buffer(1)
    streets = shapely.union_all([LineString(p).buffer(w / 2 + .3) for n, w, p in old['R']])
    built = [x['w'].buffer(0) for x in houses if not x.get('is_underground') and x['class'] not in ('roof', 'carport')]
    btree = STRtree(built)
    lane = lambda x: x['class'] == 'service' and x['w'].geom_type == 'LineString'
    lanes = [x['w'] for x in ways if lane(x)]
    ltree = STRtree(lanes)
    trees = shapely.union_all([Point(p).buffer(.7) for p in old['trees']])
    single = [x['w'] for x in infra if x['class'] == 'parking_space' and x['w'].geom_type == 'Polygon' and 7 < x['w'].area < 30 and limit.contains(x['w'].centroid)]
    stree, used, out, report = STRtree(single), set(), [], []

    def from_map(g):
        # the long side gives the heading, so slanted bays stay slanted
        c = np.array(g.simplify(.2).exterior.coords)
        a = max(np.diff(c, axis=0), key=lambda e: math.hypot(*e)); l = math.hypot(*a)
        if l > 6.5: l = 5.0 if g.area > 11 else l
        return (g.centroid.x, g.centroid.y, *(a / math.hypot(*a)), l, min(2.7, g.area / l))

    done = Polygon()
    # some outlines lie inside or across a larger one: the smaller, more exact one is laid out first
    traced = [dict(w=Polygon(t['outline']), tags={}, traced=t) for t in TRACED if 'outline' in t]
    for x in traced + sorted((x for x in infra if x['class'] == 'parking'), key=lambda x: x['w'].area):
        hand = x.get('traced') or next((t for t in TRACED if 'at' in t and x['w'].geom_type == 'Polygon' and x['w'].centroid.distance(Point(t['at'])) < 12), {})
        if x['tags'].get('parking') in SKIP_TAGS or x['tags'].get('building'): continue
        if any(x['w'].distance(Point(q)) < 1 for q in IN_GAME): continue
        for p in polys(x['w'].buffer(0).difference(done)):
            if 'west' in hand: p = max(polys(p.intersection(shapely.box(hand['west'], -9e3, 9e3, 9e3))), key=lambda q: q.area)
            if p.intersection(limit).area < .5 * p.area: continue
            near = [built[i] for i in btree.query(p)]
            free = p.difference(shapely.union_all([streets] + [b.buffer(.35) for b in near]))
            if free.area < max(9, .45 * p.area): report.append(('covered', p)); continue
            p = Polygon(max(polys(free), key=lambda q: q.area).exterior).simplify(.15)
            mapped = [i for i in stree.query(p) if p.buffer(.5).contains(single[i].centroid)]
            wide = min(np.hypot(*np.diff(np.array(p.minimum_rotated_rectangle.exterior.coords)[:3], axis=0).T))
            corridors = shapely.union_all([lanes[i].buffer(2.3) for i in ltree.query(p.buffer(3))])
            if 'rows' in hand: bays, how = trace(hand['rows']), 'traced'
            elif mapped: used |= set(mapped); bays, how = [from_map(single[i]) for i in mapped], 'mapped'
            elif wide < 7.5: bays, how = strip(p), 'strip'
            else:
                keep = p.buffer(.25).intersection(free.buffer(.05)).difference(corridors).difference(trees)
                open_ = shapely.union_all([p, streets, corridors]).difference(shapely.union_all([b.buffer(.35) for b in near]))
                bays, how = rows(p, open_, keep), 'rows'
                round_ = edge(p, keep, open_) if p.area < 6000 else []
                if len(round_) > 1.05 * len(bays): bays, how = round_, 'edge'
            if how != 'mapped':
                hold = free.buffer(.45)
                bays = [b for b in bays if hold.contains(rect(*b[:4], b[4] / 2 - .1, b[5] / 2 - .1)) and not trees.intersects(rect(*b[:4], b[4] / 2, b[5] / 2))]
            report.append((how, p, len(bays), x['tags'].get('capacity')))
            runs = [q for q in pack(bays) if how in ('mapped', 'strip') or q[3] > 1]  # no lone bays in odd corners
            if not runs: continue
            done = done.union(p.buffer(.3))
            out.append([[[r1(a), r1(b)] for a, b in p.exterior.coords[:-1]], runs] + ([1] if hand.get('loose') else []))
    # single bays recorded with no car park around them
    rest = [i for i in range(len(single)) if i not in used]
    ok = [i for i in rest if not streets.intersects(single[i].buffer(-.4)) and not any(built[j].intersects(single[i].buffer(-.4)) for j in btree.query(single[i]))]
    groups = polys(shapely.union_all([single[i].buffer(.8, join_style='mitre') for i in ok]))
    for g in groups:
        g = Polygon(g.exterior)
        mine = [from_map(single[i]) for i in ok if g.contains(single[i].centroid)]
        p = max(polys(g.buffer(-.6, join_style='mitre')), key=lambda q: q.area)
        out.append([[[r1(a), r1(b)] for a, b in p.exterior.coords[:-1]], pack(mine)]); report.append(('single', p, len(mine), None))
    return out, report


if __name__ == '__main__':
    html = open(GAME, encoding='utf8').read()
    data, report = build(html)
    for r in report:
        c = r[1].representative_point(); print(r[0], round(c.x), round(c.y), round(r[1].area), 'm2', *(('bays', r[2], 'recorded', r[3]) if len(r) > 2 else ()))
    print(len(data), 'car parks', sum(q[3] for d in data for q in d[1]), 'bays')
    line = 'const PARKING=' + json.dumps(data, separators=(',', ':'))
    print('PARKING line', len(line))
    if '--dry' in sys.argv: open(f'{CACHE}/line.js', 'w').write(line); sys.exit()
    new, n = re.subn(r'^const PARKING=.*$', lambda m: line, html, flags=re.M)
    if n != 1: sys.exit('index.html has no PARKING line to replace')
    open(GAME, 'w', encoding='utf8').write(new)
