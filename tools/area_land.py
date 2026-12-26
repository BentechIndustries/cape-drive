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
from shapely import LineString, Point, Polygon, box
import city, green_point as gp
from green_point import lines, polys, pts

HX, HZ, HC, HW, HN = -7440, -2500, 14, 1321, 1415  # the grid of the whole map, as in city/start.js
OX = 430                                           # the first column that city/land.js has
BEYOND = 260                                       # how far past the ring streets are looked at
MAIN = ('motorway', 'trunk', 'primary', 'secondary')


def table(name, start):
    return json.loads(open(os.path.join(city.OUT, name), encoding='utf8').read()[len(start):])


def unsqueezed(text):
    """The other way round of squeezed() in tools/island.py: metres for each point of the grid."""
    b = base64.b64decode(text); r = np.zeros(HW * HN, np.int64); k = o = 0
    while k < len(b):
        d = b[k]; k += 1
        if d == 255: o += b[k]; k += 1; continue
        if d: r[o] = d - 128
        else: r[o] = b[k] + b[k + 1] * 256 - 32768; k += 2
        o += 1
    return r.reshape(HN, HW).cumsum(0).cumsum(1) / 20 - 30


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


def eased(H, R, origin, ring, step=3.5, speed=60):
    """Take the jolts out of the streets. Between grid points the ground is flat, so a street bends upwards or downwards where
    it passes from one cell to the next. This moves the points under a street a little, all at once, until a car at `speed`
    km/h rides over every bend of it, in both lanes. Points near the edge of the area stay, for the sake of the neighbour."""
    from scipy.sparse import coo_matrix, diags, vstack
    from scipy.sparse.linalg import lsqr
    nj, ni = H.shape; bend = .12 * 9.81 / (speed / 3.6) ** 2; rows, cols, vals, n = [], [], [], 0
    def spread(x, z):
        u, v = np.clip((x - origin[0]) / HC, 0, ni - 1.001), np.clip((z - origin[1]) / HC, 0, nj - 1.001); i, j = u.astype(int), v.astype(int); f, g = u - i, v - j
        return np.stack([j * ni + i, j * ni + i + 1, (j + 1) * ni + i, (j + 1) * ni + i + 1], 1), np.stack([(1 - f) * (1 - g), f * (1 - g), (1 - f) * g, f * g], 1)
    for w, p in R:
        l = LineString(p)
        if l.length < 3 * step: continue
        q = shapely.get_coordinates(l.interpolate(np.arange(0, l.length, step))); t = np.gradient(q, axis=0); t /= np.hypot(*t.T)[:, None] + 1e-9; lanes = []
        for o in (-w / 4, w / 4):
            k, c = spread(q[:, 0] - o * t[:, 1], q[:, 1] + o * t[:, 0]); lanes.append((k, c)); m = len(k) - 2
            for a, b in ((0, 1), (1, -2), (2, 1)):
                rows.append(np.repeat(np.arange(n, n + m), 4)); cols.append(k[a:a + m].ravel()); vals.append((c[a:a + m] * b / step ** 2 / bend).ravel())
            n += m
        for (k, c), b in zip(lanes, (1, -1)): rows.append(np.repeat(np.arange(n, n + len(k)), 4)); cols.append(k.ravel()); vals.append((c * b / .3).ravel())  # not more of a slope across
        n += len(k)
    A = coo_matrix((np.concatenate(vals), (np.concatenate(rows), np.concatenate(cols))), (n, ni * nj)).tocsc()
    free = np.asarray(abs(A).sum(0)).ravel() > 0; at = np.flatnonzero(free); inside = ring.buffer(-50); shapely.prepare(inside)
    free[at] = shapely.contains(inside, shapely.points(origin[0] + HC * (at % ni), origin[1] + HC * (at // ni))); at = np.flatnonzero(free)
    B = A[:, at]; rest = -(A @ H.ravel()); weigh = np.ones(len(rest))
    for _ in range(2):  # what is still a jolt after the first go counts for more in the next
        W = diags(weigh)
        move = lsqr(vstack([W @ B, diags(np.full(len(at), 1 / .6))]).tocsr(), np.r_[W @ rest, np.zeros(len(at))], iter_lim=3000)[0]
        weigh *= np.clip(abs(B @ move - rest), 1, 2)
    out = H.ravel().copy(); out[at] += move; print('points moved to ease the streets', int((abs(move) > .05).sum()), 'most', round(float(abs(move).max()), 1), 'm')
    return out.reshape(H.shape)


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


# Terraces that the open heights are too coarse for: an outline, its height, how far round it the ground stays level, and over
# how many metres more it goes back to what it was
TERRACES = {'kirstenbosch': [(Polygon([(4541, 8177), (4501, 8152), (4477, 8190), (4517, 8215)]), 113.35, 10, 16),  # the conservatory
                             (box(6476, 8574, 6490, 8590), 127.8, 1, 14)]}  # the bank from which a footbridge crosses Edinburgh Drive

# Single points of the grid and their height, where a level court lies between slopes. What has upright sides there, such as its
# steps, is drawn by hand and kept in CITY.shelves
POINTS = {'kirstenbosch': {(4544, 8084): 111.2, (4558, 8084): 110.6, (4572, 8084): 109.8, (4530, 8098): 111.2, (4544, 8098): 110.85, (4558, 8098): 110.5, (4572, 8098): 109.6, (4530, 8112): 110.85, (4544, 8112): 110.85, (4558, 8112): 110.6,
                           (4572, 8112): 109.8, (4530, 8126): 110.85, (4544, 8126): 110.85, (4558, 8126): 110.3, (4572, 8126): 109.4, (4516, 8140): 110.9, (4530, 8140): 110.85, (4544, 8140): 110.8,
                           (4502, 8154): 113.4, (4516, 8154): 112.3, (4530, 8154): 110.85, (4544, 8154): 110.85, (4530, 8168): 112.2, (4544, 8168): 112.6,
                           (4516, 8098): 112.6, (4502, 8112): 113.4, (4516, 8112): 112.2, (4502, 8126): 113.1, (4516, 8126): 110.85, (4502, 8140): 113.2}}  # the visitors' centre, city/kirstenbosch-gate.js


# Raised roads that stand on a bank of earth and not on walls, by name: grass slopes come up to them on both sides, except where
# the map has the bridge itself and where something passes under or beside them
BANKS = {'kirstenbosch': ('Edinburgh Drive',)}
FLAT, FALL = 9, .5  # how far beyond the road the bank is level, because the grid has a point only every 14 m, and how steeply it falls
# Streets that go down into a cutting to pass under another: a place on the street, and how high it lies there. It climbs back at 1 in 20
DIPS = {'kirstenbosch': [((6271, 8942), 128.7)]}  # the link from Wynberg, under Edinburgh Drive


def dipped(H, dips, ways, X, Z):
    P = shapely.points(X, Z)
    for at, low in dips:
        l = min(ways, key=lambda l: l.distance(Point(at))); near = shapely.dwithin(l, P, 40); s = shapely.line_locate_point(l, P[near]) - l.project(Point(at))
        H = H.copy(); H[near] = np.minimum(H[near], low + .05 * np.abs(s) + .6 * np.maximum(0, shapely.distance(l, P[near]) - 3.5 - FLAT))
    return H


def banked(G, decks, area, names, X, Z, ground):
    P = shapely.points(X, Z); up, low = np.full(X.shape, -1e9), np.full(X.shape, 1e9); spans = [LineString(d[1]) for d in area['decks']]
    for w, p, _, n in decks:
        if n not in names: continue
        l = LineString([q[:2] for q in p]); at = [l.project(Point(q[:2])) for q in p]; near = shapely.dwithin(l, P, 60)
        span = min(spans, key=lambda b: l.distance(b.interpolate(.5, normalized=True)) + l.distance(Point(b.coords[0]))); a, b = sorted(l.project(Point(q)) for q in (span.coords[0], span.coords[-1]))
        s, d = shapely.line_locate_point(l, P[near]), shapely.distance(l, P[near])
        up[near] = np.maximum(up[near], np.interp(s, at, [q[2] for q in p]) - .6 * np.maximum(0, np.minimum(s - a, b - s)) - FALL * np.maximum(0, d - w / 2 - FLAT))
    for n, w, p, *_ in area['R']:
        l = LineString([q[:2] for q in p]); near = shapely.dwithin(l, P, 60) & (up > -1e8)
        if n in names or not near.any(): continue
        q = shapely.get_coordinates(shapely.line_interpolate_point(l, shapely.line_locate_point(l, P[near])))
        low[near] = np.minimum(low[near], [ground(*v) for v in q] + .6 * np.maximum(0, shapely.distance(l, P[near]) - w / 2 - FLAT))
    return np.maximum(G, np.minimum(up, low))


def short(decks, names, ground):
    """The same raised roads on the new ground, without the ends that now lie on it."""
    out = []
    for w, p, (a, b, up, down), n in decks:
        if n in names:
            p = [[x, z, y, round(max(0, y - ground(x, z)), 2)] for x, z, y, _ in p]; top = max(range(len(p)), key=lambda i: p[i][3])
            i = 0 if a else next((i for i in range(top, -1, -1) if p[i][3] < .15), 0); j = len(p) if b else next((j + 1 for j in range(top, len(p)) if p[j][3] < .15), len(p))
            p, up, down = p[i:j], max(0, up - i), max(0, down - (len(p) - j))
        out.append([w, p, [a, b, up, down], n])
    return out


def still(H, ponds, terraces, X, Z):
    """Water lies level: the ground under a pond, and one step of the grid round it, goes down to its lower shore."""
    H = H.copy(); P = shapely.points(X, Z)
    for p in ponds:
        if not 150 < p.area < 60000: continue
        far = shapely.distance(p, P); near = far < 40
        if (far < HC).sum() < 3: continue
        level = np.percentile(H[far < HC / 2] if (far < HC / 2).any() else H[far < HC], 25)
        H[near] = level + (H[near] - level) * np.clip((far[near] - HC) / 20, 0, 1)
    for p, level, flat, slope in terraces:
        far = shapely.distance(p, P); near = far < flat + slope
        H[near] = level + (H[near] - level) * np.clip((far[near] - flat) / slope, 0, 1)
    return H


def build(name, base):
    gp.CACHE = city.CACHE = city.ISLAND_CACHE; gp.BBOX = city.ISLAND_BBOX
    area = json.loads(open(f'{city.OUT}/{name}.js', encoding='utf8').read()[10:-2]); ring = city.ring_of(name); rows = city.load()
    a, b, c, d = ring.buffer(BEYOND + 60).bounds
    i0, j0, i1, j1 = max(0, int((a - HX) // HC)), max(0, int((b - HZ) // HC)), min(HW, int((c - HX) // HC) + 2), min(HN, int((d - HZ) // HC) + 2)
    X, Z = np.meshgrid(HX + HC * np.arange(i0, i1), HZ + HC * np.arange(j0, j1)); was = base[j0:j1, i0:i1]; origin = HX + HC * i0, HZ + HC * j0
    ways = streets(rows, ring.buffer(BEYOND)); row = lambda l: ['', 0, l.coords]
    H = city.benches(was, [row(l) for main, l in ways if not main], X, Z, 3, origin)
    H = city.benches(H, [row(l) for main, l in ways if main], X, Z, 10, origin)  # main roads climb evenly
    H = still(H, [x['w'].buffer(0) for x in rows['water'] if x['class'] in ('pond', 'reservoir', 'water') and x['tags'].get('covered') != 'yes' and x['w'].geom_type == 'Polygon'], TERRACES.get(name, []), X, Z)
    for (x, z), h in POINTS.get(name, {}).items(): H[(X == x) & (Z == z)] = h
    H = dipped(H, DIPS.get(name, []), [l for _, l in ways], X, Z)
    # places that lie level with the street beside them, where the height model has a slope
    for street, fall, rise, where in getattr(city.BY_HAND.get(name), 'LEVEL', []):
        way = shapely.MultiLineString([r[2] for r in area['R'] if r[0] == street]); shapely.prepare(where); before = H.copy()
        for a, b in np.argwhere(shapely.contains(where, shapely.points(X, Z))):
            p = shapely.Point(X[a, b], Z[a, b]); q = way.interpolate(way.project(p)); d = p.distance(q)
            u, v = (q.x - origin[0]) / HC, (q.y - origin[1]) / HC; i, j = int(u), int(v); f, g = u - i, v - j
            level = (before[j, i] * (1 - f) + before[j, i + 1] * f) * (1 - g) + (before[j + 1, i] * (1 - f) + before[j + 1, i + 1] * f) * g
            if fall is not None: H[a, b] = max(H[a, b], level - fall * d)
            if rise is not None: H[a, b] = min(H[a, b], level + rise * d)
    H = eased(H, [(r[1], r[2]) for r in area['R']], origin, ring)
    mine = ring.difference(shapely.union_all([city.ring_of(k).buffer(0) for k in city.AREAS if k not in city.ISLAND]).buffer(.01)); shapely.prepare(mine)
    here = shapely.contains(mine, shapely.points(X, Z)); steps = lambda H: np.where(here, np.round((H - was) * 20), 0).astype(np.int64)
    D = steps(H)
    # raised roads, on the ground as it is now
    G = was + D / 20
    def ground(x, z):
        u, v = min(max((x - origin[0]) / HC, 0), G.shape[1] - 1.001), min(max((z - origin[1]) / HC, 0), G.shape[0] - 1.001); i, j = int(u), int(v); f, g = u - i, v - j
        return float((G[j, i] * (1 - f) + G[j, i + 1] * f) * (1 - g) + (G[j + 1, i] * (1 - f) + G[j + 1, i + 1] * f) * g)
    decks = city.flyovers([area], [], ground) if area['decks'] else []
    if name in BANKS:  # the ground comes up to them, and then they are only as long as the gap they cross
        D = steps(banked(G, decks, area, BANKS[name], X, Z, ground)); G = was + D / 20; decks = short(decks, BANKS[name], ground)
    # the outline reaches a few metres into the neighbours, so that the page can join it to theirs
    edge = shapely.union_all([*[Polygon(l).buffer(4) for l in (area['limit'], *area.get('more', []))], *[LineString([q[:2] for q in p]).buffer(w / 2 + 1) for w, p, *_ in decks]]).intersection(ring.buffer(4))
    edge = [Polygon(p.exterior).simplify(1) for p in sorted(polys(edge), key=lambda p: -p.area) if p.area > 3000]
    data = dict(name=name, i=i0, j=j0, w=i1 - i0, h=base64.b64encode(squeezed(D)).decode(), decks=decks, edge=pts(edge[0].exterior.coords)[:-1], more=[pts(p.exterior.coords)[:-1] for p in edge[1:]])
    path = f'{city.OUT}/{name}-land.js'; open(path, 'w', encoding='utf8').write('CITY.ground(' + json.dumps(data, separators=(',', ':'), ensure_ascii=False) + ')\n')
    print(name, 'points levelled', int((D != 0).sum()), 'most', round(float(np.abs(D).max()) / 20, 1), 'm, bridges', len(decks), 'edge', len(data['edge']), 'corners in', len(edge), 'pieces,', os.path.getsize(path) // 1000, 'kB')


if __name__ == '__main__':
    base = heights()
    for k in sys.argv[1:] or [k for k in city.ISLAND if os.path.exists(f'{city.OUT}/{k}.js')]: build(k, base)
