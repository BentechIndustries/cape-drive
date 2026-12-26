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
import city, green_point as gp
from green_point import lines, polys, pts

HX, HZ, HC, HW, HN = -7440, -2500, 14, 1321, 1415  # the grid of the whole map, as in city/start.js
OX = 430                                           # the first column that city/land.js has
BEYOND = 260                                       # how far past the ring streets are looked at
MAIN = ('motorway', 'trunk', 'primary', 'secondary')
EVEN = ('Tafelberg Road',)  # smaller roads that climb as evenly as those, along a steep slope
STAYS = {'tafelberg': shapely.box(1590, 3480, 1780, 3660)}  # where something is built to the height the ground has: the lower cable station
# Open ground without streets where one can walk: Table Mountain and Devil's Peak, from Tafelberg Road to the far side of the top
WALKS = {'tafelberg': [(1100, 3060), (1500, 3250), (1900, 3600), (2300, 3900), (2700, 4150), (3000, 4300), (3500, 4300), (3900, 4100), (4200, 3600), (4750, 3300), (5150, 3650), (5500, 4000),
                       (5500, 4400), (4900, 4900), (4400, 5150), (4300, 5400), (4330, 6000), (4180, 6400), (3900, 6640), (3400, 6600), (2600, 6560), (1400, 6560), (1250, 6300), (1300, 5700),
                       (1180, 5200), (1190, 4500), (1120, 4000), (1120, 3500)]}


def table(name, start):
    return json.loads(open(os.path.join(city.OUT, name), encoding='utf8').read()[len(start):])


def unsqueezed(text, w=HW, n=HN, up=20, low=30):
    """The other way round of squeezed() in tools/island.py: metres for each point of the grid."""
    b = base64.b64decode(text); r = np.zeros(w * n, np.int64); k = o = 0
    while k < len(b):
        d = b[k]; k += 1
        if d == 255: o += b[k]; k += 1; continue
        if d: r[o] = d - 128
        else: r[o] = b[k] + b[k + 1] * 256 - 32768; k += 2
        o += 1
    return r.reshape(n, w).cumsum(0).cumsum(1) / up - low


def levels(area):
    """How far the file of an area moves the ground up or down, in metres."""
    b = base64.b64decode(area['h']); k = size = 0
    while k < len(b): size += b[k + 1] if b[k] == 255 else 1; k += 2 if b[k] == 255 else 3 if b[k] == 0 else 1
    return unsqueezed(area['h'], area['w'], size // area['w'], 20, 0)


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
            if not up and g.length > 1: out.setdefault((c in MAIN and x.get('subclass') != 'link' or x['name'] in EVEN, x['name'], c), []).append(g)
    for n, c, p in [q for k in city.ADDED for q in city.ADDED[k]]:
        if LineString(p).intersects(near): out.setdefault((c in MAIN, n + ' added', c), []).append(LineString(p))
    return [(k[0], l, k[1]) for k, g in sorted(out.items()) for l in lines(shapely.line_merge(shapely.MultiLineString(g)).intersection(near))]


def evened(H, line, origin, stays=None, wide=4.2):
    """A road that was cut into a steep slope. The height model is too coarse for it, so along the line of the map it goes up and down
    by 10 m within a few bends, and because a road is narrower than the grid the slope beside it shows in its lanes as waves. First
    the ground round it moves up or down until the road climbs evenly, then the points beside it get the heights that together make
    both lanes come out level, each of them as near as it can to where it was. Nothing moves at the ends and round `stays`."""
    from scipy.ndimage import gaussian_filter1d
    from scipy.sparse import coo_matrix
    from scipy.sparse.linalg import spsolve
    from scipy.spatial import cKDTree
    n, w = H.shape; s = np.arange(0, line.length, 3); p = shapely.get_coordinates(line.interpolate(s)); t = np.gradient(gaussian_filter1d(p, 1.5, axis=0, mode='nearest'), axis=0); t /= np.hypot(*t.T)[:, None]
    def corners(o):
        """The four points of the grid round each spot `o` metres to the side of the road, and how much of its height each one gives."""
        u, v = (p[:, 0] + t[:, 1] * o - origin[0]) / HC, (p[:, 1] - t[:, 0] * o - origin[1]) / HC; i, j = np.floor(u).astype(int), np.floor(v).astype(int); f, g = u - i, v - j; k = j * w + i
        return np.stack([k, k + 1, k + w, k + w + 1], 1), np.stack([(1 - f) * (1 - g), f * (1 - g), (1 - f) * g, f * g], 1)
    across = [corners(o) for o in (-wide, -wide / 2, 0, wide / 2, wide)]; high = lambda H, c: (H.ravel()[c[0]] * c[1]).sum(1)
    was = sum(high(H, c) for c in across[1:4]) / 3; free = np.clip(np.minimum(s, line.length - s) / 60, 0, 1)
    if stays is not None: free = np.minimum(free, np.clip(shapely.distance(stays, shapely.points(p)) / 120, 0, 1))
    free = free * free * (3 - 2 * free); level = was + (gaussian_filter1d(was, 40, mode='nearest') - was) * free
    z, x = np.mgrid[:n, :w] * HC; d, k = cKDTree(p).query(np.c_[x.ravel() + origin[0], z.ravel() + origin[1]], k=12); q = np.exp(-(d / 9) ** 2) + 1e-30
    move = (q * (level - was)[k]).sum(1) / q.sum(1); far = np.clip((44 - d[:, 0]) / 32, 0, 1); H = H + (move * far * far * (3 - 2 * far)).reshape(H.shape)
    share = np.outer((.5, 1, 1, 1, .5), free); K = np.concatenate([c[0] for c in across]); F = np.concatenate([c[1] * m[:, None] for c, m in zip(across, share)]); miss = np.concatenate([(level - high(H, c)) * m for c, m in zip(across, share)])
    ids, at = np.unique(K, return_inverse=True); at = at.reshape(K.shape); A = coo_matrix((F.ravel(), (np.repeat(np.arange(len(K)), 4), at.ravel())), (len(K), len(ids))).tocsr()
    out = H.ravel().copy(); out[ids] += spsolve((A.T @ A + .02 * coo_matrix((np.ones(len(ids)), (range(len(ids)), range(len(ids)))))).tocsc(), A.T @ miss); return out.reshape(H.shape)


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
    
    if name not in city.NORTH: gp.CACHE = city.CACHE = city.ISLAND_CACHE; gp.BBOX = city.ISLAND_BBOX
    area = json.loads(open(f'{city.OUT}/{name}.js', encoding='utf8').read()[10:-2]); ring = city.ring_of(name); rows = city.load()
    a, b, c, d = ring.buffer(BEYOND + 60).bounds
    i0, j0, i1, j1 = max(0, int((a - HX) // HC)), max(0, int((b - HZ) // HC)), min(HW, int((c - HX) // HC) + 2), min(HN, int((d - HZ) // HC) + 2)
    X, Z = np.meshgrid(HX + HC * np.arange(i0, i1), HZ + HC * np.arange(j0, j1)); was = base[j0:j1, i0:i1]; origin = HX + HC * i0, HZ + HC * j0
    ways = streets(rows, ring.buffer(BEYOND)); row = lambda l: ['', 0, l.coords]
    H = city.benches(was, [row(l) for main, l, _ in ways if not main], X, Z, 3, origin)
    H = city.benches(H, [row(l) for main, l, _ in ways if main], X, Z, 10, origin)  # main roads climb evenly
    slopes = [l for _, l, n in ways if n in EVEN and l.length > 300]
    # places that lie level with the street beside them, where the height model has a slope
    for street, fall, rise, where in getattr(city.BY_HAND.get(name), 'LEVEL', []):
        way = shapely.MultiLineString([r[2] for r in area['R'] if r[0] == street]); shapely.prepare(where); before = H.copy()
        for a, b in np.argwhere(shapely.contains(where, shapely.points(X, Z))):
            p = shapely.Point(X[a, b], Z[a, b]); q = way.interpolate(way.project(p)); d = p.distance(q)
            u, v = (q.x - origin[0]) / HC, (q.y - origin[1]) / HC; i, j = int(u), int(v); f, g = u - i, v - j
            level = (before[j, i] * (1 - f) + before[j, i + 1] * f) * (1 - g) + (before[j + 1, i] * (1 - f) + before[j + 1, i + 1] * f) * g
            if fall is not None: H[a, b] = max(H[a, b], level - fall * d)
            if rise is not None: H[a, b] = min(H[a, b], level + rise * d)
    mine = ring.difference(shapely.union_all([city.ring_of(k).buffer(0) for k in city.AREAS if k not in city.ISLAND]).buffer(.01)); shapely.prepare(mine)
    H = np.where(shapely.contains(mine, shapely.points(X, Z)), H, was)
    for l in slopes: H = evened(H, l, origin, STAYS.get(name))
    D = np.round((H - was) * 20).astype(np.int64)
    # raised roads, on the ground as it is now
    G = was + D / 20
    def ground(x, z):
        u, v = min(max((x - origin[0]) / HC, 0), G.shape[1] - 1.001), min(max((z - origin[1]) / HC, 0), G.shape[0] - 1.001); i, j = int(u), int(v); f, g = u - i, v - j
        return float((G[j, i] * (1 - f) + G[j, i + 1] * f) * (1 - g) + (G[j + 1, i] * (1 - f) + G[j + 1, i + 1] * f) * g)
    decks = city.flyovers([area], [], ground) if area['decks'] else []
    # the outline reaches a few metres into the neighbours, so that the page can join it to theirs
    edge = shapely.union_all([*[Polygon(l).buffer(4) for l in (area['limit'], *area.get('more', []))], *[LineString([q[:2] for q in p]).buffer(w / 2 + 1) for w, p, *_ in decks]]).intersection(ring.buffer(4))
    if name in WALKS: edge = edge.union(Polygon(WALKS[name]).buffer(0)).buffer(8).buffer(-8)
    edge = [Polygon(p.exterior).simplify(1) for p in sorted(polys(edge), key=lambda p: -p.area) if p.area > 3000]
    data = dict(name=name, i=i0, j=j0, w=i1 - i0, h=base64.b64encode(squeezed(D)).decode(), decks=decks, edge=pts(edge[0].exterior.coords)[:-1], more=[pts(p.exterior.coords)[:-1] for p in edge[1:]])
    path = f'{city.OUT}/{name}-land.js'; open(path, 'w', encoding='utf8').write('CITY.ground(' + json.dumps(data, separators=(',', ':'), ensure_ascii=False) + ')\n')
    print(name, 'points levelled', int((D != 0).sum()), 'most', round(float(np.abs(D).max()) / 20, 1), 'm, bridges', len(decks), 'edge', len(data['edge']), 'corners in', len(edge), 'pieces,', os.path.getsize(path) // 1000, 'kB')


if __name__ == '__main__':
    base = heights()
    for k in sys.argv[1:] or [k for k in city.ISLAND if os.path.exists(f'{city.OUT}/{k}.js')]: build(k, base)
