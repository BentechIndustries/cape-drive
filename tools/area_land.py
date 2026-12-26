"""The ground of one area of the island: level streets, raised roads and the outline that can be driven. Each area has a
file of its own, city/<area>-land.js, so that two areas can be built at the same time without touching the same file.

    python tools/area_land.py houtbay      # after tools/city.py houtbay
    python tools/area_land.py              # every area of ISLAND that has been built

It goes on top of the heights in city/land.js and city/island.js, which stay as they are, and holds only the points of
the 14 m grid inside the ring of the area. Streets beyond the ring count too, straight from the map, so that two
neighbours find the same height where a street passes from one to the other, whichever was built first.
"""
import base64, json, os, sys
import numpy as np, shapely
from shapely import LineString, Point, Polygon
import city, coast_ends, green_point as gp
from green_point import lines, polys, pts

HX, HZ, HC, HW, HN = -7440, -2500, 14, 1321, 1415  # the grid of the whole map, as in city/start.js
OX = 430                                           # the first column that city/land.js has
BEYOND = 260                                       # how far past the ring streets are looked at
MAIN = ('motorway', 'trunk', 'primary', 'secondary')
HALLS = {'east': 1800}  # square metres from which a building on this flat ground shows in the height model as a hill
# Where a wide river runs out into the sea: half its width, and a line from the edge of the area through the beach to deep
# water. The beach is dug away along it. tools/rivers.py ends the river there, and city/water.js draws the water in the gap.
MOUTHS = {'east': [(15, [(8584.4, -108.6), (8571, -162), (8562, -199), (8556, -222)]),  # the Salt River
                   (15, [(9256.5, 2851.2), (9268, 2838), (9305, 2822), (9350, 2808)]), (15, [(9701.5, 3701.5), (9760, 3735), (9790, 3748)]), (15, [(9054.5, 2220.7), (9100, 2234), (9187, 2232), (9207, 2229)])]}  # the Black River
SEABED = -5.6  # how deep the gap is


def table(name, start):
    return json.loads(open(os.path.join(city.OUT, name), encoding='utf8').read()[len(start):])


def steps(text):
    """What squeezed() has packed, here and in tools/island.py: one number for each point of the grid."""
    b, r, k = base64.b64decode(text), [], 0
    while k < len(b):
        d = b[k]; k += 1
        if d == 255: r += [0] * b[k]; k += 1
        elif d: r.append(d - 128)
        else: r.append(b[k] + b[k + 1] * 256 - 32768); k += 2
    return np.array(r, np.int64)


def unsqueezed(text):
    """Metres for each point of the grid of tools/island.py."""
    return steps(text).reshape(HN, HW).cumsum(0).cumsum(1) / 20 - 30


def heights():
    """The ground before any area of the island is built, as raiseLand() in city/start.js puts it together."""
    H = unsqueezed(table('island.js', 'CITY.island=')['h']); land = table('land.js', 'CITY.land='); w, n = land['w'], land['n']
    known = np.frombuffer(base64.b64decode(land['h']), '<u2').reshape(n, w) / 20 - 20
    j = np.arange(n)[:, None]; u = np.arange(w)[None]; t = np.clip((j - 740 - 30 * np.clip((u * 14 - 6420) / 600, 0, 1)) / 30, 0, 1); part = H[:n, OX:OX + w].copy()
    H[:n, OX:OX + w] = np.where(j < 740, np.minimum(known, part), known * (1 - t) + part * t)
    return H


def streets(rows, near):
    """[level evenly?, line] of every street on the ground, from the map itself."""
    out = {}
    for x in rows['segment']:
        if x['subtype'] != 'road' or x['w'].geom_type != 'LineString' or not x['w'].intersects(near): continue
        c = x['class']
        if c not in city.DRIVE and not (c == 'service' and city.STREETY.search(x['name'])): continue
        if any('is_tunnel' in (f.get('values') or []) for f in x.get('road_flags') or []): continue
        for g, up in city.bridges(x):
            if not up and g.length > 1: out.setdefault((c in MAIN and x.get('subclass') != 'link', x['name'], c), []).append(g)
    for n, c, p in [q for k in city.ADDED for q in city.ADDED[k]]:
        if LineString(p).intersects(near): out.setdefault((c in MAIN, n + ' added', c), []).append(LineString(p))
    return [(k[0], l) for k, g in sorted(out.items()) for l in lines(shapely.line_merge(shapely.MultiLineString(g)).intersection(near))]


def without_halls(H, X, Z, rows, ring, least):
    """The ground without the malls and sheds that the height model takes for hills, some of them 8 m high. Round each group
    of them a plane is laid through the lower ground, and nothing there stays more than a little above it."""
    big = shapely.union_all([x['w'].buffer(10) for x in rows['building'] if x['w'].area > least and x['w'].intersects(ring)])
    P, out = shapely.points(X, Z), H.copy()
    for g in polys(big):
        d = shapely.distance(P, g); near = (d > 5) & (d < 90)
        if near.sum() < 12: continue
        x, z, h = X[near], Z[near], H[near]; A = np.c_[np.ones(len(x)), (x - x.mean()) / 100, (z - z.mean()) / 100]; w = np.ones(len(x))
        for _ in range(40):  # the plane that a quarter of the points lie below
            c = np.linalg.solve((A * w[:, None]).T @ A + np.diag([0, .5, .5]), (A * w[:, None]).T @ h); r = h - A @ c; w = np.where(r > 0, .25, .75) / np.maximum(np.abs(r), .05)
        plane = c[0] + c[1] * (X - x.mean()) / 100 + c[2] * (Z - z.mean()) / 100
        out = np.where(d < 90, np.minimum(out, plane + .3 + d * .03), out)
    return out


def dug(H, X, Z, name, roads):
    """The ground with the gaps where rivers run out through the beach. No street comes down with it."""
    P = shapely.points(X, Z); free = ~shapely.intersects(shapely.box(X - HC, Z - HC, X + HC, Z + HC), roads)
    for half, line in MOUTHS.get(name, []):
        H = np.where(free, np.minimum(H, SEABED + np.maximum(0, shapely.distance(P, LineString(line)) - half + 5) * .45), H)
    return H


def firm(H, X, Z, name):
    """The ground with a level place for each turning circle at the coast, as high as where the road comes in, and a slope from there down to the sea."""
    for x, z, r in coast_ends.TURNS.get(name, []):
        d = np.hypot(X - x, Z - z); west = H[(d < r + 25) & (X < x)]; low = H[d < r + 8].min(); top = max(float(np.median(west)), .4)
        if low < top - .5: print('   circle at', (x, z), 'raised from', round(float(low), 1), 'to', round(top, 1))
        H = np.where(d < r + 60, np.maximum(H, top - np.maximum(0, d - r - 9) * .11), H)
    return H


def squeezed(D):
    """A byte for each point, as in tools/island.py, from steps of 5 cm."""
    p = np.zeros((D.shape[0] + 1, D.shape[1] + 1), np.int64); p[1:, 1:] = D
    r = (D - p[:-1, 1:] - p[1:, :-1] + p[:-1, :-1]).ravel(); out, k, n = bytearray(), 0, len(r)
    while k < n:
        v = int(r[k])
        if v == 0:
            e = k
            while e < n and e - k < 255 and r[e] == 0: e += 1
            out += bytes((255, e - k)) if e - k > 1 else b'\x80'; k = e; continue
        if -127 <= v <= 126: out.append(v + 128)
        else: w = v + 32768; assert 0 <= w < 65536; out += bytes((0, w & 255, w >> 8))
        k += 1
    return bytes(out)


def build(name, base):
    (gp.CACHE, gp.BBOX) = city.NORTH.get(name, (city.ISLAND_CACHE, city.ISLAND_BBOX)); city.CACHE = gp.CACHE
    area = json.loads(open(f'{city.OUT}/{name}.js', encoding='utf8').read()[10:-2]); ring = city.ring_of(name); rows = city.load()
    a, b, c, d = ring.buffer(BEYOND + 60).bounds
    i0, j0, i1, j1 = max(0, int((a - HX) // HC)), max(0, int((b - HZ) // HC)), min(HW, int((c - HX) // HC) + 2), min(HN, int((d - HZ) // HC) + 2)
    X, Z = np.meshgrid(HX + HC * np.arange(i0, i1), HZ + HC * np.arange(j0, j1)); was = base[j0:j1, i0:i1]; origin = HX + HC * i0, HZ + HC * j0
    ways = streets(rows, ring.buffer(BEYOND)); row = lambda l: ['', 0, l.coords]
    level = without_halls(was, X, Z, rows, ring.buffer(BEYOND), HALLS[name]) if name in HALLS else was
    H = city.benches(level, [row(l) for main, l in ways if not main], X, Z, 3, origin)
    H = city.benches(H, [row(l) for main, l in ways if main], X, Z, 10, origin)  # main roads climb evenly
    H = dug(H, X, Z, name, shapely.union_all([LineString(r[2]).buffer(r[1] / 2 + 3) for r in area['R'] if len(r[2]) > 1]))
    H = firm(H, X, Z, name)
    # places that lie level with the street beside them, where the height model has a slope
    for street, fall, rise, where in getattr(city.BY_HAND.get(name), 'LEVEL', []):
        way = shapely.MultiLineString([r[2] for r in area['R'] if r[0] == street]); shapely.prepare(where); before = H.copy()
        for a, b in np.argwhere(shapely.contains(where, shapely.points(X, Z))):
            p = shapely.Point(X[a, b], Z[a, b]); q = way.interpolate(way.project(p)); d = p.distance(q)
            u, v = (q.x - origin[0]) / HC, (q.y - origin[1]) / HC; i, j = int(u), int(v); f, g = u - i, v - j
            level = (before[j, i] * (1 - f) + before[j, i + 1] * f) * (1 - g) + (before[j + 1, i] * (1 - f) + before[j + 1, i + 1] * f) * g
            if fall is not None: H[a, b] = max(H[a, b], level - fall * d)
            if rise is not None: H[a, b] = min(H[a, b], level + rise * d)
    mine = ring.difference(shapely.union_all([city.ring_of(k).buffer(0) for k in city.AREAS if k not in city.ISLAND]).buffer(.01))
    mine = shapely.union_all([mine, *[LineString(l).buffer(34) for _, l in MOUTHS.get(name, [])], *[Point(x, z).buffer(r + 60) for x, z, r in coast_ends.TURNS.get(name, [])]]); shapely.prepare(mine)
    D = np.where(shapely.contains(mine, shapely.points(X, Z)), np.round((H - was) * 20), 0).astype(np.int64)
    # raised roads, on the ground as it is now
    G = was + D / 20
    def ground(x, z):
        u, v = min(max((x - origin[0]) / HC, 0), G.shape[1] - 1.001), min(max((z - origin[1]) / HC, 0), G.shape[0] - 1.001); i, j = int(u), int(v); f, g = u - i, v - j
        return float((G[j, i] * (1 - f) + G[j, i + 1] * f) * (1 - g) + (G[j + 1, i] * (1 - f) + G[j + 1, i + 1] * f) * g)
    # a ramp may run on over a street of the area next door
    around = ring.buffer(400).difference(ring); beside = []
    for k in city.AREAS:
        if k == name or not os.path.exists(f'{city.OUT}/{k}.js') or not city.ring_of(k).intersects(around): continue
        other = json.loads(open(f'{city.OUT}/{k}.js', encoding='utf8').read()[10:-2])
        beside += [[r[0], r[1], pts(l.coords), *r[3:]] for r in other['R'] for l in lines(LineString(r[2]).intersection(around)) if l.length > 1]
    decks = city.flyovers([area], beside, ground) if area['decks'] else []
    # the outline reaches a few metres into the neighbours, so that the page can join it to theirs
    edge = shapely.union_all([*[Polygon(l).buffer(4) for l in (area['limit'], *area.get('more', []))], *[LineString([q[:2] for q in p]).buffer(w / 2 + 1) for w, p, *_ in decks]]).intersection(ring.buffer(4))
    edge = [Polygon(p.exterior).simplify(1) for p in sorted(polys(edge), key=lambda p: -p.area) if p.area > 3000]
    data = dict(name=name, i=i0, j=j0, w=i1 - i0, h=base64.b64encode(squeezed(D)).decode(), decks=decks, edge=pts(edge[0].exterior.coords)[:-1], more=[pts(p.exterior.coords)[:-1] for p in edge[1:]])
    path = f'{city.OUT}/{name}-land.js'; open(path, 'w', encoding='utf8').write('CITY.ground(' + json.dumps(data, separators=(',', ':'), ensure_ascii=False) + ')\n')
    print(name, 'points levelled', int((D != 0).sum()), 'most', round(float(np.abs(D).max()) / 20, 1), 'm, bridges', len(decks), 'edge', len(data['edge']), 'corners in', len(edge), 'pieces,', os.path.getsize(path) // 1000, 'kB')


if __name__ == '__main__':
    base = heights()
    for k in sys.argv[1:] or [k for k in city.ISLAND if os.path.exists(f'{city.OUT}/{k}.js')]: build(k, base)
