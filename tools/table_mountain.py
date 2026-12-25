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


def slabs(area):
    """The bare rock on top, as triangles that lie on the triangles of the ground: x and z in decimetres from the corner of the grid."""
    rock = shapely.union_all([p.buffer(0) for r in rows('land', 'base') if r['class'] == 'bare_rock' for p in gp.polys(r['g'].intersection(area)) if p.centroid.x > X0 + 300])
    rock = rock.buffer(.4).buffer(-.4).simplify(.35); shapely.prepare(rock); x0, z0, x1, z1 = rock.bounds; out = []
    for i in range(int((x0 - X0) // STEP), int((x1 - X0) // STEP) + 1):
        for j in range(int((z0 - Z0) // STEP), int((z1 - Z0) // STEP) + 1):
            a, b, c, d = [(X0 + STEP * (i + u), Z0 + STEP * (j + v)) for u, v in ((0, 0), (1, 0), (0, 1), (1, 1))]
            for t in ((a, b, c), (b, d, c)):
                for p in gp.polys(rock.intersection(shapely.Polygon(t))):
                    if p.area < .15: continue
                    for q in shapely.constrained_delaunay_triangles(p).geoms if hasattr(shapely, 'constrained_delaunay_triangles') else shapely.delaunay_triangles(p).geoms:
                        if p.buffer(.01).contains(q.centroid): out += [round(v * 10) for x, z in q.exterior.coords[:3] for v in (x - X0, z - Z0)]
    return out


def barriers(area, houses, ways):
    """Low walls and railings round the upper station. One that stops in the open is carried on to what it would meet, within 4 m, or
    ends against a rock, where the map has bare rock. The rest is left out. Where a path goes
    through there is a gate: [kind, line, rock at the start, rock at the end]."""
    rock = shapely.union_all([r['g'].buffer(0) for r in rows('land', 'base') if r['class'] == 'bare_rock' and r['g'].intersects(area)])
    all_ = [(k, l) for r in rows('infrastructure', 'base') if r['class'] in ('wall', 'fence') for k in [r['class']] for l in gp.lines(r['g']) if l.within(area)]
    out = []
    for n, (k, l) in enumerate(all_):
        others = shapely.union_all([houses, *[m for i, (_, m) in enumerate(all_) if i != n]]); c = list(l.coords); ends = []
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
    ways = paths(area.buffer(-16)); h, trod = bench(h, ways)
    q = np.round((h - base) / UNIT)  # elsewhere the game's own ground stays.astype(np.int64); q[np.abs(q) < 2] = 0
    if os.environ.get('TABLE_TEST'): np.savez(os.environ['TABLE_TEST'], h=h, base=base, d=d, side=side)
    data = dict(x=X0, z=Z0, w=W, n=N, h=base64.b64encode(squeezed(q)).decode(), paths=[[k, n, gp.pts(l.simplify(.4).coords)] for k, n, l in ways])
    houses = shapely.union_all([r['g'].buffer(0) for r in rows('building', 'buildings') if r['g'].intersects(top)]); spots = [r for r in rows('infrastructure', 'base') if r['g'].within(area)]
    data.update(slabs=slabs(top), walls=barriers(top, houses, ways),
                spots=[[{'bench': 'b', 'viewpoint': 'v', 'information': 'i', 'waste_basket': 'w'}[r['class']], *gp.pts(r['g'].coords)[0]] for r in spots if r['class'] in ('bench', 'viewpoint', 'information', 'waste_basket') and r['g'].geom_type == 'Point'])
    path = os.path.join(OUT, 'table-data.js')
    open(path, 'w').write('// The top of Table Mountain. Made by tools/table_mountain.py from Overture Maps (OpenStreetMap contributors, ODbL) and Copernicus GLO-30.\nCITY.table=' + json.dumps(data, separators=(',', ':')) + '\n')
    print(len(ways), 'paths,', round(sum(l.length for *_, l in ways)), 'm,', len(lines), 'cliffs, highest', round(h.max() + 5.9, 1), 'm,', os.path.getsize(path) // 1000, 'kB')


if __name__ == '__main__': main()
