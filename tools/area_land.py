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
import city, coast_ends, green_point as gp, seafront, south_road
from green_point import lines, polys, pts

HX, HZ, HC, HW, HN = -7440, -2500, 14, 1321, 1415  # the grid of the whole map, as in city/start.js
OX = 430                                           # the first column that city/land.js has
BEYOND = 260                                       # how far past the ring streets are looked at
MAIN = ('motorway', 'trunk', 'primary', 'secondary')
HALLS = {'east': 1800, 'paarden': 250}  # square metres from which a building on this flat ground shows in the height model as a hill
# Where a wide river runs out into the sea: half its width, and a line from the edge of the area through the beach to deep
# water. The beach is dug away along it. tools/rivers.py ends the river there, and city/water.js draws the water in the gap.
MOUTHS = {'east': [(15, [(8584.4, -108.6), (8571, -162), (8562, -199), (8556, -222)])]}  # the Salt River. Where a coast road has a sea front, tools/seafront.py finds them
SEABED = -5.6  # how deep the gap is
EVEN = ('Tafelberg Road',)  # smaller roads that climb as evenly as those, along a steep slope
STAYS = {'tafelberg': shapely.box(1590, 3480, 1780, 3660)}  # where something is built to the height the ground has: the lower cable station
# Open ground without streets where one can walk: Table Mountain and Devil's Peak, from Tafelberg Road to the far side of the top
WALKS = {'tafelberg': [(1100, 3060), (1500, 3250), (1900, 3600), (2300, 3900), (2700, 4150), (3000, 4300), (3500, 4300), (3900, 4100), (4200, 3600), (4750, 3300), (5150, 3650), (5500, 4000),
                       (5500, 4400), (4900, 4900), (4400, 5150), (4300, 5400), (4330, 6000), (4180, 6400), (3900, 6640), (3400, 6600), (2600, 6560), (1400, 6560), (1250, 6300), (1300, 5700),
                       (1180, 5200), (1190, 4500), (1120, 4000), (1120, 3500)],
         # Devil's Peak and Newlands Forest: from the streets under the mountain up to the ridge, south to Kirstenbosch
         'newlandsforest': [(4060, 2960), (4350, 2800), (4440, 2560), (4620, 2400), (4950, 2500), (5200, 2590), (5450, 2540), (5700, 2620), (6000, 2780), (6400, 2740), (6680, 2820), (6880, 3100),
                            (6950, 3140), (7100, 3200), (7000, 3920), (6760, 3920), (6690, 4020), (6710, 4320), (6580, 4600), (6450, 4760), (6340, 4980), (6330, 5070), (6500, 5225), (6690, 5300), (6630, 5465),
                            (6340, 5745), (6040, 5985), (5810, 6185), (5730, 6350), (5770, 6535), (5475, 6635), (5415, 6855), (5030, 6845), (4875, 6905), (4805, 7205), (4300, 7360), (4270, 7000),
                            (4270, 3600), (4000, 3500)]}
# Ground beside the railway that lies lower than the height model has it, because a street comes out from under the line there
# (city/underpasses.js): where that ground is, where it is lowest, how much lower, and how fast that lessens with the distance
SUNK = {'wynberg': [
    (Polygon([(8056, 9690), (8021, 9766), (8014, 9775), (8014, 9785), (8004, 9812), (7988, 9850), (7980, 9900), (8160, 9960), (8260, 9790), (8160, 9690)]), Polygon([(8014, 9766), (8040, 9766), (8046, 9800), (8030, 9812), (8010, 9800)]), 3.6, .042),
    (Polygon([(7884, 10560), (7884, 10700), (8010, 10700), (8010, 10560)]), Polygon([(7888, 10622), (7908, 10622), (7908, 10652), (7888, 10652)]), 4.1, .06)]}


def table(name, start):
    return json.JSONDecoder().raw_decode(open(os.path.join(city.OUT, name), encoding='utf8').read(), len(start))[0]


def steps(text):
    """What squeezed() has packed, here and in tools/island.py: one number for each point of the grid."""
    b, r, k = base64.b64decode(text), [], 0
    while k < len(b):
        d = b[k]; k += 1
        if d == 255: r += [0] * b[k]; k += 1
        elif d: r.append(d - 128)
        else: r.append(b[k] + b[k + 1] * 256 - 32768); k += 2
    return np.array(r, np.int64)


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


def with_others(H, name=None):
    """The ground with what the files of all areas but one add to it."""
    H = H.copy()
    for f in sorted(os.listdir(city.OUT)):
        if not f.endswith('-land.js') or f == f'{name}-land.js': continue
        g = table(f, 'CITY.ground(')
        if not g['h']: continue
        D = levels(g); H[g['j']:g['j'] + len(D), g['i']:g['i'] + g['w']] += D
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
    for n, c, p, _ in [q for k in city.ADDED for q in city.ADDED[k]]:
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


def mouths(name):
    return [*MOUTHS.get(name, []), *seafront.mouths(name)]


def dug(H, X, Z, name, roads):
    """The ground with the gaps where rivers run out through the beach. No street comes down with it."""
    P = shapely.points(X, Z); free = ~shapely.intersects(shapely.box(X - HC, Z - HC, X + HC, Z + HC), roads)
    for half, line in mouths(name):
        H = np.where(free, np.minimum(H, SEABED + np.maximum(0, shapely.distance(P, LineString(line)) - half + 5) * .45), H)
    return H


def firm(H, X, Z, name):
    """The ground with a level place for each turning circle at the coast, as high as where the road comes in, and a slope from there down to the sea."""
    for x, z, r in coast_ends.TURNS.get(name, []):
        d = np.hypot(X - x, Z - z); west = H[(d < r + 25) & (X < x)]; low = H[d < r + 8].min(); top = max(float(np.median(west)), .4)
        if low < top - .5: print('   circle at', (x, z), 'raised from', round(float(low), 1), 'to', round(top, 1))
        H = np.where(d < r + 60, np.maximum(H, top - np.maximum(0, d - r - 9) * .11), H)
    return H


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


# raised roads that would begin before a street they cross on the level, and the x from which they are kept
LEVEL_END = {'De Waal Road': 7405}


def short(decks, names, ground):
    """The same raised roads on the new ground, without the ends that now lie on it."""
    out = []
    for w, p, (a, b, up, down), n in decks:
        if n in names:
            p = [[x, z, y, round(max(0, y - ground(x, z)), 2)] for x, z, y, _ in p]; top = max(range(len(p)), key=lambda i: p[i][3])
            i = 0 if a else next((i for i in range(top, -1, -1) if p[i][3] < .15), 0); j = len(p) if b else next((j + 1 for j in range(top, len(p)) if p[j][3] < .15), len(p))
            p, up, down = p[i:j], max(0, up - i), max(0, down - (len(p) - j))
        elif n in LEVEL_END:  # the same without banks: nothing lies over the street that it meets on the level
            i = next((i for i, q in enumerate(p) if q[0] >= LEVEL_END[n]), 0); p, up = p[i:], max(0, up - i)
        out.append([w, p, [a, b, up, down], n])
    return out


def still(H, ponds, terraces, X, Z):
    """Water lies level: the ground under a pond, and one step of the grid round it, goes down to its lower shore."""
    H = H.copy(); P = shapely.points(X, Z)
    for p in ponds:
        if not 150 < p.area < 60000: continue
        far = shapely.distance(p, P); far = np.where(H < -3.6, 1e9, far); near = far < 40  # one that reaches into the sea of the game does not pull the streets round it down there
        if (far < HC).sum() < 3: continue
        level = np.percentile(H[far < HC / 2] if (far < HC / 2).any() else H[far < HC], 25)
        H[near] = level + (H[near] - level) * np.clip((far[near] - HC) / 20, 0, 1)
    for p, level, flat, slope in terraces:
        far = shapely.distance(p, P); near = far < flat + slope
        H[near] = level + (H[near] - level) * np.clip((far[near] - flat) / slope, 0, 1)
    return H


def build(name, base):
    if name in city.SOUTH: base = with_others(base, name)  # it lies partly on ground that others have levelled, and is built last
    if name not in city.OLDER: (gp.CACHE, gp.BBOX) = city.NORTH.get(name, (city.ISLAND_CACHE, city.ISLAND_BBOX)); city.CACHE = gp.CACHE
    area = json.loads(open(f'{city.OUT}/{name}.js', encoding='utf8').read()[10:-2]); ring = city.ring_of(name); rows = city.load()
    a, b, c, d = ring.buffer(BEYOND + 60).bounds
    i0, j0, i1, j1 = max(0, int((a - HX) // HC)), max(0, int((b - HZ) // HC)), min(HW, int((c - HX) // HC) + 2), min(HN, int((d - HZ) // HC) + 2)
    X, Z = np.meshgrid(HX + HC * np.arange(i0, i1), HZ + HC * np.arange(j0, j1)); was = base[j0:j1, i0:i1]; origin = HX + HC * i0, HZ + HC * j0
    ways = streets(rows, ring.buffer(BEYOND)); row = lambda l: ['', 0, l.coords]
    level = without_halls(was, X, Z, rows, ring.buffer(BEYOND), HALLS[name]) if name in HALLS else was
    if name == 'beach': level = south_road.foot(level, X, Z, ring)
    H = city.benches(level, [row(l) for main, l, _ in ways if not main], X, Z, 3, origin) if name != 'peak' else level
    H = city.benches(H, [row(l) for main, l, _ in ways if main], X, Z, 10, origin)  # main roads climb evenly
    slopes = [l for _, l, n in ways if n in EVEN and l.length > 300]
    H = still(H, [x['w'].buffer(0) for x in rows['water'] if x['class'] in ('pond', 'reservoir', 'water') and x['tags'].get('covered') != 'yes' and x['w'].geom_type == 'Polygon'], TERRACES.get(name, []), X, Z)
    for (x, z), h in POINTS.get(name, {}).items(): H[(X == x) & (Z == z)] = h
    if name == 'peak': H = south_road.cliffs(was, X, Z)
    H = dipped(H, DIPS.get(name, []), [l for _, l, _ in ways], X, Z)
    tar = shapely.union_all([LineString(r[2]).buffer(r[1] / 2 + 3) for r in area['R'] if len(r[2]) > 1])
    if name == 'beach': H = city.benches(H, [row(LineString(south_road.FLAT))], X, Z, 10, origin)  # it runs evenly over what the streets and ponds beside it did to the ground
    if name in seafront.FRONTS: H = seafront.level(firm(H, X, Z, name), X, Z, name, tar)
    H = dug(H, X, Z, name, tar)
    if name not in seafront.FRONTS: H = firm(H, X, Z, name)
    for where, low, deep, less in SUNK.get(name, []):
        for a, b in np.argwhere(shapely.contains(where, shapely.points(X, Z))): H[a, b] -= max(0, deep - less * low.distance(Point(X[a, b], Z[a, b])))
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
    if name == 'beach': H = city.benches(H, [row(LineString(south_road.FLAT))], X, Z, 6, origin)
    mine = ring.difference(shapely.union_all([city.ring_of(k).buffer(0) for k in city.AREAS if k not in city.ISLAND]).buffer(.01))
    if name == 'peak': mine = shapely.union_all([mine, south_road.PLAZA])
    if name == 'beach': mine = mine.union(LineString(south_road.FLAT).buffer(20).intersection(shapely.box(0, 13500, 9760, 15000)))  # where the older streets lie close behind it, the corners of the grid under its edge are theirs
    mine = shapely.union_all([mine, *[LineString(l).buffer(34) for _, l in mouths(name)], *seafront.under_water(name), *[Point(x, z).buffer(r + 60) for x, z, r in coast_ends.TURNS.get(name, [])]]); shapely.prepare(mine)
    here = shapely.contains(mine, shapely.points(X, Z)); steps = lambda H: np.where(here, np.round((H - was) * 20), 0).astype(np.int64)
    if slopes:  # these are even to their ends, beyond the ring too
        H = np.where(here, H, was)
        for l in slopes: H = evened(H, l, origin, STAYS.get(name))
        steps = lambda H: np.round((H - was) * 20).astype(np.int64)
    D = steps(H)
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
    decks = (city.flyovers([area], beside, ground) if area['decks'] else []) + seafront.bridges(name, ground)
    if name in BANKS:  # the ground comes up to them, and then they are only as long as the gap they cross
        D = steps(banked(G, decks, area, BANKS[name], X, Z, ground)); G = was + D / 20; decks = short(decks, BANKS[name], ground)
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
