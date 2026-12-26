"""Karbonkelberg, Suther Peak, the Sentinel, Little Lion's Head and the coast from Llandudno over Sandy Bay to Hout Bay.

    pip install pyarrow shapely numpy rasterio scipy
    python tools/karbonkelberg.py

Writes city/karbonkelberg-land.js, the outline of the ground that can be walked there, and city/karbonkelberg-data.js, the
finer ground under its cliffs and paths and the paths themselves. Run it again after a change of the outlines of Llandudno,
Victoria Road or Hout Bay, whose ground it leaves alone.

Paths, beach, dune and the cliffs of the Sentinel are from Overture Maps (OpenStreetMap contributors, ODbL), the heights from
Copernicus GLO-30. The map has no other cliffs here, so the lines in CLIFFS were traced by eye along the edges that can be seen
in Esri World Imagery, where the height model is steep. How it works is explained in tools/table_mountain.py.
"""
import base64, glob, json, os, re
import numpy as np, shapely
from shapely import LineString, Point, Polygon, STRtree, box
from shapely.geometry import shape
import area_land, city, green_point as gp
from table_mountain import squeezed

OUT = city.OUT; HX, HZ, HC, STEP, UNIT = -7440, -2500, 14, 3.5, .04
CACHE = os.environ.get('ISLAND_CACHE', '/tmp/island')
LOW = 5.9  # the game's heights are this much below those published
# Corners of the finer grids, on the points of the 14 m grid. They may touch but not overlap
GRIDS = [(-7216, 12270, -4402, 15602), (-4990, 15602, -3940, 16106), (-4150, 10912, -3632, 11430)]
LEDGE = 150  # below this the rock is granite, without beds
# Peaks at their published heights: x, z, height, how far round it the ground is held there and how steeply it falls to that
PEAKS = [(-5303, 13007, 614.7, 9, .3), (-5606, 13757, 653.4, 16, .15), (-4566, 14540, 414, 9, .5), (-4358, 15914, 330.8, 30, .75), (-3838, 11179, 436.6, 32, .5)]
# The low side is on the right. reach: how far the ground is changed on either side, flat: how steep it may be above the edge
CLIFFS = [
    ('Suther Peak, upper face', 26, .4, [(-5190, 12905), (-5250, 12955), (-5320, 12968), (-5400, 12985), (-5480, 12985), (-5600, 12960), (-5700, 12975), (-5800, 12950), (-5900, 12930), (-5960, 12915)]),
    ('Suther Peak, lower face', 24, .5, [(-5060, 12840), (-5120, 12850), (-5190, 12815), (-5290, 12805), (-5340, 12825), (-5400, 12858), (-5500, 12890), (-5600, 12895), (-5700, 12912), (-5800, 12902), (-5900, 12885)]),
    ('Suther Peak, south', 20, .35, [(-5900, 13000), (-5800, 13020), (-5700, 13020), (-5600, 13030), (-5500, 13020), (-5400, 13030), (-5350, 13020)]),
    ('Karbonkelberg, west', 34, .25, [(-5860, 13140), (-5900, 13230), (-5930, 13290), (-6000, 13365), (-6045, 13430), (-6066, 13500), (-6110, 13555), (-6190, 13600)]),
    ('buttress', 28, .5, [(-6130, 13270), (-6190, 13330), (-6200, 13400), (-6230, 13480), (-6280, 13530), (-6290, 13640)]),
    ('buttress', 28, .5, [(-6290, 13350), (-6340, 13420), (-6400, 13500), (-6420, 13560), (-6420, 13640)]),
    ('Karbonkelberg, south-west', 28, .25, [(-5930, 13598), (-5880, 13630), (-5820, 13670), (-5760, 13715), (-5700, 13750), (-5640, 13795), (-5570, 13845), (-5500, 13850)]),
    ('below it', 24, .5, [(-6046, 13912), (-5990, 13920), (-5950, 13950), (-5930, 13990)]),
    ('below it', 24, .5, [(-5790, 14005), (-5740, 14012), (-5690, 14040), (-5640, 14090), (-5602, 14130), (-5590, 14160)]),
    ('Duiker Ridge', 34, .3, [(-6460, 13846), (-6400, 13846), (-6300, 13878), (-6200, 13908), (-6115, 13938), (-6080, 13985), (-6000, 14050), (-5950, 14105), (-5905, 14125)]),
    ('above the sea in the south-west', 40, .3, [(-5500, 14690), (-5480, 14760), (-5470, 14850), (-5465, 14930), (-5440, 14985), (-5390, 15010), (-5330, 15050), (-5280, 15085), (-5230, 15130), (-5190, 15165)]),
    ('above the ravine', 24, .5, [(-5705, 14290), (-5660, 14345), (-5610, 14368), (-5560, 14375), (-5530, 14420), (-5520, 14470)]),
    ('Kapteinspiek', 22, .35, [(-4552, 14552), (-4520, 14562), (-4480, 14592), (-4430, 14592)]),
    ('over the radar road', 18, .4, [(-4915, 14785), (-4860, 14788), (-4800, 14800), (-4740, 14810), (-4695, 14832)]),
    ('over the radar road', 14, .4, [(-5060, 14905), (-5000, 14903), (-4950, 14906), (-4890, 14913), (-4860, 14916)]),
    ("Little Lion's Head, east", 18, .4, [(-3775, 11225), (-3765, 11190), (-3745, 11155)]),
    ("Little Lion's Head, south-east", 18, .4, [(-3870, 11375), (-3840, 11330), (-3820, 11285), (-3790, 11250)]),
    ("Little Lion's Head, west", 20, .35, [(-3990, 11150), (-3945, 11180), (-3915, 11230), (-3910, 11280)])]
SENTINEL = (46, .3)


def rows(name):
    for r in json.load(open(f'{CACHE}/{name}.json')):
        r['g'] = gp.world(shape(r['g'])); r['name'] = (r.get('names') or {}).get('primary') or ''; yield r


def tables(path, start):
    s = open(path, encoding='utf8').read().strip(); return json.loads(s[s.index(start) + len(start):].rstrip(';)\n'))


def lands():
    return [tables(p, 'CITY.ground(') for p in sorted(glob.glob(f'{OUT}/*-land.js')) if 'karbonkelberg' not in p]


def heights(grounds):
    """The 14 m ground as raiseLand in city/start.js makes it."""
    H = area_land.heights()
    for g in grounds:
        if g['h']: D = area_land.levels(g); H[g['j']:g['j'] + len(D), g['i']:g['i'] + g['w']] += D
    return H


class Grid:
    def __init__(self, H, x0, z0, x1, z1):
        assert not any(v % HC for v in (x0 - HX, z0 - HZ, x1 - HX, z1 - HZ)), 'off the 14 m grid'
        self.x, self.z = x0, z0; self.w, self.n = int((x1 - x0) / STEP) + 1, int((z1 - z0) / STEP) + 1; self.box = box(x0, z0, x1, z1)
        self.L = H[(z0 - HZ) // HC:(z1 - HZ) // HC + 1, (x0 - HX) // HC:(x1 - HX) // HC + 1]; self.X, self.Z = np.meshgrid(x0 + STEP * np.arange(self.w), z0 + STEP * np.arange(self.n))
        v, u = np.mgrid[:self.n, :self.w] / 4; j, i = np.minimum(v.astype(int), self.L.shape[0] - 2), np.minimum(u.astype(int), self.L.shape[1] - 2); f, g = u - i, v - j; L = self.L
        self.base = (L[j, i] * (1 - f) + L[j, i + 1] * f) * (1 - g) + (L[j + 1, i] * (1 - f) + L[j + 1, i + 1] * f) * g

    def crossed(self, tree, d, di, dj):
        out = np.zeros((self.n - dj, self.w - di), bool); q = np.argwhere(d[:self.n - dj, :self.w - di] < STEP * 1.5)
        if not len(q): return out
        a = np.stack([self.X[q[:, 0], q[:, 1]], self.Z[q[:, 0], q[:, 1]]], 1); l = shapely.linestrings(np.stack([a, a + [di * STEP, dj * STEP]], 1))
        hit = np.unique(tree.query(l, predicate='intersects')[0]); out[q[hit, 0], q[hit, 1]] = True; return out

    def sharpen(self, cliffs):
        """Solve for the ground whose slope is that of the model, limited beside a cliff, with nothing asked across one."""
        from scipy.ndimage import map_coordinates
        from scipy.sparse import coo_matrix, diags
        from scipy.sparse.linalg import cg
        near = [c for c in cliffs if LineString(c[2]).intersects(self.box)]
        if not near: return self.base.copy()
        seg = [(a, b, r, f) for r, f, l in near for a, b in zip(l, l[1:])]; tree = STRtree([LineString(s[:2]) for s in seg]); S = np.array([s[:2] for s in seg]); P = shapely.points(self.X, self.Z)
        idx, dist = tree.query_nearest(P.ravel(), return_distance=True, all_matches=False); d = dist.reshape(P.shape); s = S[idx[1]]; a, b = s[:, 0], s[:, 1]
        side = ((b[:, 0] - a[:, 0]) * (self.Z.ravel() - a[:, 1]) - (b[:, 1] - a[:, 1]) * (self.X.ravel() - a[:, 0]) <= 0).reshape(P.shape)  # above the edge
        reach, flat = (np.array([s[k] for s in seg])[idx[1]].reshape(P.shape) for k in (2, 3)); v, u = np.mgrid[:self.n, :self.w] / 4; M = map_coordinates(self.L, [v, u], order=3, mode='nearest')
        free = np.where(side, np.clip((d - reach) / (1.6 * reach), 0, 1), np.clip((d - .4 * reach) / reach, 0, 1)); limit = np.where(side, flat, .75) * (1 - free) + 4 * free ** 2
        gx, gz = np.gradient(M, axis=1), np.gradient(M, axis=0); k = np.minimum(1, limit * STEP / np.maximum(1e-6, np.hypot(gx, gz)))
        tx = np.diff(M, axis=1) * (k[:, 1:] + k[:, :-1]) / 2; tz = np.diff(M, axis=0) * (k[1:] + k[:-1]) / 2
        wx, wz = np.where(self.crossed(tree, d, 1, 0), 1e-4, 1.), np.where(self.crossed(tree, d, 0, 1), 1e-4, 1.)
        hold = .00006 + .03 * np.clip((d - reach) / (1.5 * reach), 0, 1) ** 2; want = M.copy()
        for x, z, h, r, fall in PEAKS: e = (np.hypot(self.X - x, self.Z - z) < r) & side; hold[e] = 4; want[e] = h - LOW - fall * np.hypot(self.X - x, self.Z - z)[e]
        rim = np.zeros(P.shape, bool); rim[:2] = rim[-2:] = rim[:, :2] = rim[:, -2:] = True; hold[rim] = 50; want[rim] = self.base[rim]
        n = self.n * self.w; I = np.arange(n).reshape(P.shape); r, c, a = [I.ravel()], [I.ravel()], [hold.ravel()]; b = (hold * want).ravel()
        for p, q, w, t in ((I[:, :-1], I[:, 1:], wx, tx), (I[:-1], I[1:], wz, tz)):
            p, q, w, t = (o.ravel() for o in (p, q, w, t)); r += [p, q, p, q]; c += [p, q, q, p]; a += [w, w, -w, -w]; b += np.bincount(q, w * t, n) - np.bincount(p, w * t, n)
        A = coo_matrix((np.concatenate(a), (np.concatenate(r), np.concatenate(c))), (n, n)).tocsr(); h, info = cg(A, b, M.ravel(), rtol=2e-6, maxiter=3000, M=diags(1 / A.diagonal())); assert info == 0, info
        h = h.reshape(P.shape); peak = np.min([np.hypot(self.X - x, self.Z - z) for x, z, *_ in PEAKS], 0)
        return self.base + (h - self.base) * np.clip((5 * reach - np.minimum(d, peak * .8)) / (2 * reach), 0, 1)

    def bench(self, h, ways):
        """Level the ground across every path and let it climb evenly along it."""
        from scipy.ndimage import gaussian_filter1d, map_coordinates
        from scipy.spatial import cKDTree
        P, Y = [], []
        for l in ways:
            if l.length < 4 or not l.intersects(self.box): continue
            n = max(2, round(l.length / 1.5)); p = shapely.get_coordinates(shapely.line_interpolate_point(l, np.linspace(0, l.length, n)))
            y = map_coordinates(h, [(p[:, 1] - self.z) / STEP, (p[:, 0] - self.x) / STEP], order=1, mode='nearest'); y = np.maximum(y, -2.6)
            s = gaussian_filter1d(y, 11, mode='nearest'); t = np.clip(np.minimum(np.arange(n), np.arange(n)[::-1]) / 16, 0, 1); P.append(p); Y.append(y + (s - y) * t)
        d, k = cKDTree(np.vstack(P)).query(np.c_[self.X.ravel(), self.Z.ravel()], k=4, distance_upper_bound=11); y = np.r_[np.concatenate(Y), 0][k]; w = np.where(np.isfinite(d), 1 / np.maximum(d, .3) ** 3, 0)
        near = d[:, 0].reshape(h.shape); level = (np.sum(w * y, 1) / np.maximum(w.sum(1), 1e-12)).reshape(h.shape); t = np.where(np.isfinite(near), np.clip((10 - near) / 7, 0, 1), 0)
        rim = np.minimum(np.minimum(self.X - self.x, self.Z - self.z), np.minimum(self.X.max() - self.X, self.Z.max() - self.Z)); t = t * t * (3 - 2 * t) * np.clip((rim - 3.5) / 10.5, 0, 1)
        return h + (level - h) * t


def outline(grounds):
    """All the land here that no other area has, down to the water."""
    shore = Polygon(tables(f'{OUT}/island.js', 'CITY.island=')['ring']).buffer(0)
    others = shapely.union_all([Polygon(e).buffer(0) for g in grounds for e in (g['edge'], *g.get('more', []))])
    p = max(gp.polys(shore.intersection(box(-7400, 10300, -3000, 16300)).difference(others)), key=lambda p: p.area)
    return p, others, shore


def paths(mine, others):
    """[kind, name, line]: 0 trodden, 1 paved, 2 steps. Pieces that run on from each other are joined. In a suburb they are its own."""
    from shapely.ops import linemerge
    groups = {}; where = mine.buffer(12)
    for r in rows('segment'):
        c = [tuple(q[:2]) for q in r['g'].coords] if r['g'].geom_type == 'LineString' else []
        for e in (0, -1):  # the map lets it begin in the middle of Victoria Road. It goes through the gap in the barrier there
            if c and np.hypot(c[e][0] + 3283, c[e][1] - 10530) < 3: c = c[::1 if e == 0 else -1]; r['g'] = LineString([(-3290.6, 10529.1), (-3303, 10535), *[q for q in c if q[0] < -3308]])
        if r['class'] not in ('path', 'steps', 'footway', 'track'): continue
        for g in gp.lines(r['g'].intersection(where)):
            if g.length > 3: groups.setdefault((2 if r['class'] == 'steps' else 0, r['name'], r['class'] == 'track'), []).append(g)
    return [(k, n, wide, l) for (k, n, wide), ls in groups.items() for l in gp.lines(linemerge(ls) if len(ls) > 1 else ls[0])]


def main():
    grounds = lands(); H = heights(grounds); mine, others, shore = outline(grounds); ways = paths(mine, others)
    walk = mine.union(shapely.union_all([l.buffer(5) for *_, l in ways if l.distance(shore.boundary) < 8]))
    edge = max(gp.polys(walk.union(walk.buffer(6).intersection(others)).buffer(.2)), key=lambda p: p.area); edge = Polygon(edge.exterior).simplify(.8)
    open(f'{OUT}/karbonkelberg-land.js', 'w').write('CITY.ground(' + json.dumps(dict(name='karbonkelberg', i=0, j=0, w=1, h='', decks=[], edge=gp.pts(edge.exterior.coords)[:-1]), separators=(',', ':')) + ')\n')
    cliffs = [(r, f, l) for _, r, f, l in CLIFFS] + [(*SENTINEL, [c[:2] for c in r['g'].coords]) for r in rows('land') if r['class'] == 'cliff' and r['g'].geom_type == 'LineString' and r['g'].intersects(edge)]
    lines = [l for *_, l in ways]; out, left = [], shapely.union_all([])
    pieces = lambda area: [[k + (3 if wide else 0), n, gp.pts(p.coords)] for k, n, wide, l in ways for p in gp.lines(l.intersection(area)) if p.length > 1.5 for p in [p.simplify(.4)]]
    for corners in GRIDS:
        g = Grid(H, *corners); h = g.bench(g.sharpen(cliffs), lines); q = np.round((h - g.base) / UNIT).astype(np.int64); q[np.abs(q) < 2] = 0
        if os.environ.get('TEST'): np.savez(f'{os.environ["TEST"]}{len(out)}.npz', h=h, base=g.base)
        out.append(dict(x=g.x, z=g.z, w=g.w, n=g.n, ledge=LEDGE, h=base64.b64encode(squeezed(q)).decode(), paths=pieces(g.box))); left = left.union(g.box)
        # a path steeper than the 56 degrees that somebody can walk up
        for k, n, _, l in ways:
            from scipy.ndimage import map_coordinates
            s = np.arange(0, l.length, 1.); p = shapely.get_coordinates(shapely.line_interpolate_point(l, s)); on = shapely.contains_xy(g.box.buffer(-4), p[:, 0], p[:, 1]); y = map_coordinates(h, [(p[:, 1] - g.z) / STEP, (p[:, 0] - g.x) / STEP], order=1, mode='nearest')
            bad = [i for i in range(len(s) - 3) if on[i] and on[i + 3] and abs(y[i + 3] - y[i]) > 3.9]
            if bad: print('steep', n or '-', len(bad), 'm from', p[bad[0]].round(), 'to', p[bad[-1]].round())
    path = f'{OUT}/karbonkelberg-data.js'
    open(path, 'w').write('// Karbonkelberg and the coast round it. Made by tools/karbonkelberg.py from Overture Maps (OpenStreetMap contributors, ODbL) and Copernicus GLO-30.\nCITY.fine.push(' + json.dumps(out, separators=(',', ':'), ensure_ascii=False)[1:-1] + ')\n;(CITY.trails??=[]).push(...' + json.dumps(pieces(edge.buffer(12).difference(left)), separators=(',', ':'), ensure_ascii=False) + ')\n')
    print('outline', len(edge.exterior.coords), 'corners,', round(edge.area / 1e6, 1), 'km2,', round(sum(l.length for l in lines) / 1000, 1), 'km of paths,', len(cliffs), 'cliffs,', os.path.getsize(path) // 1000, 'kB')


if __name__ == '__main__': main()
