"""The top of Table Mountain, written to city/table-data.js: its shape, and what stands and lies on it.

    pip install pyarrow shapely numpy rasterio scipy
    python tools/table_mountain.py

The 30 m elevation model rounds the cliffs off by some 50 m. Here they get their edge back: OpenStreetMap has the line of
every cliff round the top, with the low side on the right. The ground is worked out again so that it follows the model,
runs level up to the edge above a cliff and no steeper than a scree below it, and is free to drop at the line itself.

Sources: Overture Maps (OpenStreetMap contributors, ODbL) for cliffs, paths, walls, railings, buildings and viewpoints,
Copernicus GLO-30 for the heights. World axes are metres east and south of 18.385 E, 33.916 S.
"""
import base64, json, os, sys
import numpy as np, shapely
from shapely import LineString, STRtree, box
from shapely.geometry import shape
import area_land, green_point as gp

gp.BBOX = (18.385, -33.985, 18.445, -33.938)
gp.CACHE = CACHE = os.environ.get('TABLE_CACHE', '/tmp/tm')
OUT = os.path.join(gp.HERE, '..', 'city')
# The grid: 3.5 m, on the points of the 14 m grid of the whole map
X0, Z0, STEP, W, N = 1198, 4094, 3.5, 881, 709
UNIT = .04  # metres in one step of the packed heights
# Heights in metres above the sea that are published or on the map, and how far round them they hold
KNOWN = [(3747, 5638, 1085, 8), (1660, 4588, 1066, 24), (1698, 4675, 1067, 24), (1999, 5096, 1051, 8), (1676, 5682, 989, 8)]

# The lower station stands on a shelf cut into the slope, by eye: points of the 14 m grid behind it, heights in the game
YARD = [(1660, 3604, 338.3), (1674, 3604, 338.2), (1688, 3604, 338), (1660, 3618, 347), (1674, 3618, 345.5), (1688, 3618, 343.8)]


def rows(kind, theme):
    out = []
    for r in gp.fetch(theme, kind):
        r['g'] = gp.world(shape(r['g'])); r['name'] = (r.get('names') or {}).get('primary'); out.append(r)
    return out


def table(name):
    s = open(os.path.join(OUT, name)).read(); return json.JSONDecoder().raw_decode(s[s.index('{'):])[0]


def land():
    """The game's own ground under this grid, as raiseLand in city/start.js makes it."""
    H = area_land.heights(); g = json.loads(open(os.path.join(OUT, 'tafelberg-land.js')).read()[12:-2]); w = g['w']
    i, j = (X0 + 7440) // 14, (Z0 + 2500) // 14; D = area_land.levels(g); H[g['j']:g['j'] + len(D), g['i']:g['i'] + w] += D
    return H[j:j + (N - 1) // 4 + 1, i:i + (W - 1) // 4 + 1]


def fine(H):
    """From 14 m to 3.5 m, straight lines in between, as the game does it."""
    v, u = np.mgrid[:N, :W] / 4; j, i = np.minimum(v.astype(int), H.shape[0] - 2), np.minimum(u.astype(int), H.shape[1] - 2); f, g = u - i, v - j
    return (H[j, i] * (1 - f) + H[j, i + 1] * f) * (1 - g) + (H[j + 1, i] * (1 - f) + H[j + 1, i + 1] * f) * g


def cliffs(lines):
    """For each point the distance to the nearest cliff and whether it lies above (1) or below (-1), and the steps of the grid that cross one."""
    seg = [(a, b) for l in lines for a, b in zip(l.coords, l.coords[1:]) if a != b]; tree = STRtree([LineString(s) for s in seg]); S = np.array(seg)
    X, Z = np.meshgrid(X0 + STEP * np.arange(W), Z0 + STEP * np.arange(N)); P = shapely.points(X, Z)
    idx, dist = tree.query_nearest(P.ravel(), return_distance=True, all_matches=False); s = S[idx[1]]; d = dist.reshape(X.shape)
    a, b = s[:, 0], s[:, 1]; side = np.where((b[:, 0] - a[:, 0]) * (Z.ravel() - a[:, 1]) - (b[:, 1] - a[:, 1]) * (X.ravel() - a[:, 0]) > 0, -1, 1).reshape(X.shape)
    def crossed(di, dj):
        out = np.zeros((N - dj, W - di), bool); q = np.argwhere(d[:N - dj, :W - di] < STEP * 1.5)
        l = shapely.linestrings(np.stack([np.stack([X[q[:, 0], q[:, 1]], Z[q[:, 0], q[:, 1]]], 1), np.stack([X[q[:, 0] + dj, q[:, 1] + di], Z[q[:, 0] + dj, q[:, 1] + di]], 1)], 1))
        hit = np.unique(tree.query(l, predicate='intersects')[0]); out[q[hit, 0], q[hit, 1]] = True; return out
    return d, side, crossed(1, 0), crossed(0, 1), X, Z


def sharpen(L, lines):
    """Solve for the ground whose slope is that of the model, limited beside a cliff, with nothing asked across one."""
    from scipy.ndimage import gaussian_filter, map_coordinates
    from scipy.sparse import coo_matrix, diags
    from scipy.sparse.linalg import cg
    d, side, cx, cz, X, Z = cliffs(lines)
    v, u = np.mgrid[:N, :W] / 4; M = map_coordinates(L, [v, u], order=3, mode='nearest')  # smooth, without the folds of the 14 m grid
    # how steep the ground may be: nearly level above an edge, scree below it, anything further away
    free = np.where(side > 0, np.clip((d - 60) / 110, 0, 1), np.clip((d - 25) / 60, 0, 1)); limit = np.where(side > 0, .12, .8) * (1 - free) + 4 * free ** 2
    gx, gz = np.gradient(M, axis=1), np.gradient(M, axis=0); k = np.minimum(1, limit * STEP / np.maximum(1e-6, np.hypot(gx, gz)))
    tx = np.diff(M, axis=1) * (k[:, 1:] + k[:, :-1]) / 2; tz = np.diff(M, axis=0) * (k[1:] + k[:-1]) / 2
    wx, wz = np.where(cx, 1e-4, 1.), np.where(cz, 1e-4, 1.)
    hold = .00004 + .02 * np.clip((d - 40) / 60, 0, 1) ** 2; want = M.copy()
    for x, z, h, r in KNOWN:
        e = np.hypot(X - x, Z - z) < r; hold[e] = 1; want[e] = h - 5.9
    rim = np.zeros((N, W), bool); rim[:2] = rim[-2:] = rim[:, :2] = rim[:, -2:] = True; hold[rim] = 50; want[rim] = fine(L)[rim]
    n = N * W; I = np.arange(n).reshape(N, W); r, c, a = [I.ravel()], [I.ravel()], [hold.ravel()]; b = (hold * want).ravel()
    for p, q, w, t in ((I[:, :-1], I[:, 1:], wx, tx), (I[:-1], I[1:], wz, tz)):
        p, q, w, t = (o.ravel() for o in (p, q, w, t)); r += [p, q, p, q]; c += [p, q, q, p]; a += [w, w, -w, -w]
        b += np.bincount(q, w * t, n) - np.bincount(p, w * t, n)
    A = coo_matrix((np.concatenate(a), (np.concatenate(r), np.concatenate(c))), (n, n)).tocsr(); D = diags(1 / A.diagonal())
    h, info = cg(A, b, M.ravel(), rtol=1e-6, maxiter=4000, M=D); assert info == 0, info
    return h.reshape(N, W), d, side


# Paths that only climbers use, with ropes or hands: the map has them, but nobody could walk them here
CLIMBS = ('Silverstream Ravine', 'Left Face B', 'Hiddingh Ascension', 'Yellowstone Gully', 'Grotto Ravine', 'Blind Gully', 'Grotto Fountain Cairn Traverse', 'Porcupine Ravine', 'Erica Buttress', 'Cairn Ravine', 'Ferny Dell')
PAVED = box(1625, 4570, 1935, 4830)  # round the upper station the paths are laid in stone and concrete


def paths(area):
    """Every path on the mountain a walker can use, as [kind, name, line]: 0 trodden, 1 paved, 2 steps. Pieces that run on from each other are joined."""
    from shapely.ops import linemerge
    groups = {}
    for r in rows('segment', 'transportation'):
        if r['class'] not in ('path', 'steps', 'footway', 'track') or r['name'] in CLIMBS: continue
        for g in gp.lines(r['g'].intersection(area)):
            if g.length > 3: groups.setdefault((2 if r['class'] == 'steps' else 1 if g.within(PAVED) else 0, r['name'] or ''), []).append(g)
    return [(k, n, l) for (k, n), ls in groups.items() for l in gp.lines(linemerge(ls) if len(ls) > 1 else ls[0])]


def tar():
    """The roads of the area as wide as the game draws them."""
    return shapely.union_all([LineString([q[:2] for q in r[2]]).buffer(r[1] / 2) for r in table('tafelberg.js')['R']])


def bench(h, ways):
    """The ground under a path climbs evenly: the model is too coarse for the way a path winds round what is steep.
    Where two legs of a zigzag lie close together each point goes by the nearer one."""
    from scipy.ndimage import gaussian_filter1d, map_coordinates
    P, Y = [], []
    for _, _, l in ways:
        n = max(2, round(l.length / 1.5)); p = shapely.get_coordinates(shapely.line_interpolate_point(l, np.linspace(0, l.length, n)))
        y = map_coordinates(h, [(p[:, 1] - Z0) / STEP, (p[:, 0] - X0) / STEP], order=1, mode='nearest')
        s = gaussian_filter1d(y, 11, mode='nearest'); t = np.clip(np.minimum(np.arange(n), np.arange(n)[::-1]) / 16, 0, 1); P.append(p); Y.append(y + (s - y) * t)
    from scipy.spatial import cKDTree
    X, Z = np.meshgrid(X0 + STEP * np.arange(W), Z0 + STEP * np.arange(N)); d, k = cKDTree(np.vstack(P)).query(np.c_[X.ravel(), Z.ravel()], k=4, distance_upper_bound=11)
    y = np.r_[np.concatenate(Y), 0][k]; w = np.where(np.isfinite(d), 1 / np.maximum(d, .3) ** 3, 0); near = d[:, 0].reshape(h.shape)
    level = (np.sum(w * y, 1) / np.maximum(w.sum(1), 1e-12)).reshape(h.shape); t = np.where(np.isfinite(near), np.clip((10 - near) / 7, 0, 1), 0); t = t * t * (3 - 2 * t)
    return h + (level - h) * t, t


def draped(shape):
    """A flat shape as triangles that lie on the triangles of the ground: x and z in decimetres from the corner of the grid."""
    shapely.prepare(shape); x0, z0, x1, z1 = shape.bounds; out = []
    for i in range(int((x0 - X0) // STEP), int((x1 - X0) // STEP) + 1):
        for j in range(int((z0 - Z0) // STEP), int((z1 - Z0) // STEP) + 1):
            a, b, c, d = [(X0 + STEP * (i + u), Z0 + STEP * (j + v)) for u, v in ((0, 0), (1, 0), (0, 1), (1, 1))]
            for t in ((a, b, c), (b, d, c)):
                for p in gp.polys(shape.intersection(shapely.Polygon(t))):
                    if p.area < .15: continue
                    for q in shapely.constrained_delaunay_triangles(p).geoms if hasattr(shapely, 'constrained_delaunay_triangles') else shapely.delaunay_triangles(p).geoms:
                        if p.buffer(.01).contains(q.centroid): out += [round(v * 10) for x, z in q.exterior.coords[:3] for v in (x - X0, z - Z0)]
    return out


def ground(area, *classes):
    return shapely.union_all([p.buffer(0) for r in rows('land', 'base') if r['class'] in classes for p in gp.polys(r['g'].intersection(area)) if p.centroid.x > X0 + 300])


# Round the upper station and the café the map has every rock and every patch of heath, so what lies between them beside the paths
# is the paving. By eye: which part of it is concrete and which is stone, and the pit where the ropes are held.
TERRACES = box(1638, 4577, 1746, 4722)
MAIN = shapely.union_all([LineString([(1666.4, 4603.7), (1665.4, 4606.1), (1671.8, 4618.2), (1672.7, 4621.5), (1672.7, 4629), (1671.9, 4642.1), (1672.2, 4651.8), (1674.5, 4657)]).buffer(1.5), shapely.Polygon([(1660, 4600), (1670, 4599.5), (1669, 4606), (1666, 4607.5), (1661, 4605.5)])])
GARDEN = shapely.Polygon([(1658, 4673), (1672, 4676), (1690, 4680), (1691, 4690), (1684, 4700), (1672, 4697), (1658, 4689)])
PIT = box(1655.4, 4632.4, 1661.4, 4639.4)


def terraces(ways, houses, low):
    """The paving, as [bricks, concrete, stone, the floor of the pit]."""
    trod = shapely.union_all([l for k, _, l in ways if k and l.intersects(TERRACES)]); rock = ground(TERRACES, 'bare_rock')
    p = trod.buffer(5.5).intersection(TERRACES).difference(shapely.union_all([rock.buffer(.2), ground(TERRACES, 'heath', 'sand').buffer(.2), houses.buffer(.05), low.buffer(.2), PIT]))
    p = shapely.union_all([q for q in gp.polys(p.buffer(-.3).buffer(.3)) if q.intersects(trod) and q.area > 3]).simplify(.2)
    return [p.difference(MAIN).difference(GARDEN), p.intersection(MAIN), p.intersection(GARDEN).difference(MAIN), PIT.difference(rock.buffer(.2))]


def boulders(rock, paved, ways, houses, low):
    """The outcrops beside the paving filled with round boulders, the largest that fit first: x, z and width in decimetres."""
    spots = shapely.union_all([r['g'] for r in rows('infrastructure', 'base') if r['class'] in ('bench', 'information', 'waste_basket', 'viewpoint') and r['g'].intersects(TERRACES)])
    trod = shapely.union_all([l for k, _, l in ways if l.intersects(TERRACES)]); rng = np.random.default_rng(5); x0, z0, x1, z1 = TERRACES.bounds
    u, v = np.meshgrid(np.arange(x0, x1, .8), np.arange(z0, z1, .8)); p = np.c_[u.ravel(), v.ravel()] + rng.uniform(-.4, .4, (u.size, 2)); q = shapely.points(p)
    far = shapely.distance(q, paved); on = shapely.contains(rock, q) & (far < 13); p, q, far = p[on], q[on], far[on]
    r = np.minimum(2.7, shapely.distance(q, rock.boundary) + .25) * rng.uniform(.7, 1, len(p))
    ok = (r > .6) & (shapely.distance(q, low) > r * .85 + .3) & (shapely.distance(q, spots) > r + .5) & (shapely.distance(q, houses) > r + .4) & (shapely.distance(q, trod) > r * .9 + 1.2) & (shapely.distance(q, PIT) > r) & ((far < 6) | (r > 1.5)); out = []
    for i in np.argsort(-r):
        if ok[i] and all((p[i][0] - a) ** 2 + (p[i][1] - b) ** 2 > (.78 * (r[i] + c)) ** 2 for a, b, c in out): out.append((*p[i], r[i]))
    return [round(w * 10) for a, b, c in out for w in (a - X0, b - Z0, c * 2)]


def bushes(paved, rock, houses, low):
    """The patches of heath beside the paving, set with low bushes: x, z and width in decimetres."""
    heath = ground(TERRACES, 'heath').difference(shapely.union_all([paved.buffer(.5), rock.buffer(.3), houses.buffer(.8), low.buffer(.7)])); rng = np.random.default_rng(6); x0, z0, x1, z1 = TERRACES.bounds
    u, v = np.meshgrid(np.arange(x0, x1, .9), np.arange(z0, z1, .9)); p = np.c_[u.ravel(), v.ravel()] + rng.uniform(-.45, .45, (u.size, 2)); q = shapely.points(p); p = p[shapely.contains(heath, q) & (shapely.distance(q, paved) < 9)]; out = []
    for x, z in rng.permutation(p):
        r = rng.uniform(.45, .95)
        if all((x - a) ** 2 + (z - b) ** 2 > (r + c) ** 2 for a, b, c in out): out.append((x, z, r))
    return [round(w * 10) for a, b, c in out for w in (a - X0, b - Z0, c * 2)]


def bare(paved, rock, ways, houses):
    """Where nothing grows, a bit for every metre: on rock, on paving and beside the paths."""
    x0, z0, x1, z1 = map(int, TERRACES.bounds); u, v = np.meshgrid(np.arange(x0, x1) + .5, np.arange(z0, z1) + .5); q = shapely.points(u, v)
    b = shapely.contains(shapely.union_all([paved.buffer(.6), rock, houses.buffer(.8), *[l.buffer(1.8) for _, _, l in ways if l.intersects(TERRACES)]]), q)
    return [x0, z0, x1 - x0, z1 - z0, base64.b64encode(np.packbits(b.ravel()).tobytes()).decode()]


def barriers(area, houses, ways):
    """Low walls and railings round the upper station. One that stops in the open is carried on to what it would meet, within 4 m, or
    ends against a rock, where the map has bare rock. The rest is left out. Where a path goes
    through there is a gate: [kind, line, rock at the start, rock at the end]."""
    rock = shapely.union_all([r['g'].buffer(0) for r in rows('land', 'base') if r['class'] == 'bare_rock' and r['g'].intersects(area)])
    all_ = [(k, l) for r in rows('infrastructure', 'base') if r['class'] in ('wall', 'fence') for k in [r['class']] for l in gp.lines(r['g']) if l.within(area)]
    out = []
    for n, (k, l) in enumerate(all_):
        others = shapely.union_all([houses, *[m for i, (_, m) in enumerate(all_) if i != n]]); c = list(l.coords); ends = []
        if len(c) > 4 and shapely.Point(c[0]).distance(shapely.Point(c[-1])) < 2: c[-1:] = [c[-1], c[0]] if c[0] != c[-1] else [c[0]]  # it goes all round, with a gate
        if c[0] == c[-1]: out.append([k[0], gp.pts(c), 0, 0]); continue
        for e in (0, -1):
            p = shapely.Point(c[e]); q = shapely.shortest_line(p, others)
            if q.length < .15: ends.append(0)
            elif q.length < 4 and shapely.LineString(q).crosses(l) is False: ends.append(0); c.insert(0, q.coords[1]) if e == 0 else c.append(q.coords[1])
            elif rock.distance(p) < 1.5: ends.append(1)
            else: ends.append(None)
        if None in ends or l.length < 2.5 and 1 in ends: continue
        out.append([k[0], gp.pts(c), *ends])
    cut = []; trod = shapely.union_all([l for *_, l in ways if l.intersects(area)])
    for k, c, a, b in out:
        l = LineString(c); at = l.intersection(trod); parts = gp.lines(l.difference(at.buffer(1.5))) if not at.is_empty else [l]
        for i, q in enumerate(parts):
            if q.length > 1.6: cut.append([k, gp.pts(q.coords), a if i == 0 else 0, b if i == len(parts) - 1 else 0])
    out = cut
    print('barriers', len(out), 'of', len(all_)); return out


def squeezed(q):
    """As in tools/island.py: a byte for each point, how far it is off the plane through three neighbours, 0 before a larger step of two bytes, 255 before a run of none."""
    p = np.zeros((q.shape[0] + 1, q.shape[1] + 1), np.int64); p[1:, 1:] = q
    r = (q - p[:-1, 1:] - p[1:, :-1] + p[:-1, :-1]).ravel(); out, k, n = bytearray(), 0, len(r)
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


def main():
    area = box(X0, Z0, X0 + STEP * (W - 1), Z0 + STEP * (N - 1)); L = land()
    lines = [LineString(g.coords) for r in rows('land', 'base') if r['class'] == 'cliff' for g in gp.lines(r['g'].intersection(area.buffer(-60)))]
    h, d, side = sharpen(L, lines); base = fine(L)
    away = np.clip((230 - d) / 80, 0, 1); h = base + (h - base) * away
    # the model puts the edge of the cliff 30 m north of the upper station, which in truth stands right on it: free way for the cabins
    X, Z = np.meshgrid(X0 + STEP * np.arange(W), Z0 + STEP * np.arange(N)); out = np.maximum(0, np.abs(X - 1660) - 9)
    h = np.where((Z < 4571) & (Z > 4500), np.minimum(h, 1060.3 - 7 - 1.25 * (4571 - Z) + out * 2.2), h)
    # nor does it know the shoulders of rock under the walls and viewpoints at the edge. raiseTable() wears the edge off, 7 m wide.
    top = box(1560, 4540, 1960, 4840)
    for r in rows('infrastructure', 'base'):
        if r['class'] not in ('wall', 'viewpoint') or not r['g'].within(top): continue
        near = shapely.distance(r['g'], shapely.points(X, Z)); under = h[near < 3.6]
        if np.ptp(h[near < 9]) > 5: h = np.maximum(h, np.median(under[under > under.max() - 4]) - np.maximum(0, near - 9) * 5)
    # a footpath ends at the edge of the road it comes to, and the road keeps the ground that tools/area_land.py made level for it
    road = tar(); ways = [(k, n, g) for k, n, l in paths(area.buffer(-16)) for g in gp.lines(l.difference(road.buffer(.2))) if g.length > 2]; h, trod = bench(h, ways)
    t = np.clip((6 - shapely.distance(road, shapely.points(X, Z))) / 4.5, 0, 1); h += (base - h) * t * t * (3 - 2 * t)
    q = np.round((h - base) / UNIT).astype(np.int64); q[np.abs(q) < 2] = 0  # elsewhere the game's own ground stays
    if os.environ.get('TABLE_TEST'): np.savez(os.environ['TABLE_TEST'], h=h, base=base, d=d, side=side)
    data = dict(x=X0, z=Z0, w=W, n=N, h=base64.b64encode(squeezed(q)).decode(), paths=[])
    houses = shapely.union_all([r['g'].buffer(0) for r in rows('building', 'buildings') if r['g'].intersects(top)]); spots = [r for r in rows('infrastructure', 'base') if r['g'].within(area)]
    walls = barriers(top, houses, ways); low = shapely.union_all([LineString(c) for _, c, *_ in walls])
    rock = ground(top, 'bare_rock').buffer(.4).buffer(-.4).simplify(.35); paving = terraces(ways, houses, low); paved = shapely.union_all(paving)
    # on the paving a path has no surface of its own: 3
    data['paths'] = [[j, n, gp.pts(p.coords)] for k, n, l in ways for j, part in ([(3, l.simplify(.4).intersection(TERRACES)), (1, l.simplify(.4).difference(TERRACES))] if k == 1 else [(k, l.simplify(.4))]) for p in gp.lines(part)]
    data.update(slabs=draped(rock), paving=[draped(p) for p in paving], boulders=boulders(rock, paved, ways, houses, low), bushes=bushes(paved, rock, houses, low), bare=bare(paved, rock, ways, houses), walls=walls,
                spots=[[{'bench': 'b', 'viewpoint': 'v', 'information': 'i', 'waste_basket': 'w'}[r['class']], *gp.pts(r['g'].coords)[0]] for r in spots if r['class'] in ('bench', 'viewpoint', 'information', 'waste_basket') and r['g'].geom_type == 'Point'])
    path = os.path.join(OUT, 'table-data.js')
    open(path, 'w').write('// The top of Table Mountain. Made by tools/table_mountain.py from Overture Maps (OpenStreetMap contributors, ODbL) and Copernicus GLO-30.\nCITY.table=' + json.dumps(data, separators=(',', ':')) + '\nCITY.heights.push(' + json.dumps(YARD, separators=(',', ':'))[1:-1] + ')\n')
    print(len(ways), 'paths,', round(sum(l.length for *_, l in ways)), 'm,', len(lines), 'cliffs, highest', round(h.max() + 5.9, 1), 'm,', os.path.getsize(path) // 1000, 'kB')


if __name__ == '__main__': main()
