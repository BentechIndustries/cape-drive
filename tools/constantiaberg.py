"""Constantiaberg, Vlakkenberg, Skoorsteenberg and the part of Tokai forest that is on the island.

    pip install shapely numpy rasterio scipy
    python tools/constantiaberg.py

Writes city/constantiaberg-land.js, the ground and the outline that can be walked, and city/constantiaberg-data.js, the finer
ground under the summit, the mast road and the steep paths, with the paths themselves. Run it again after a change of the
outlines or the ground of Hout Bay, Constantia or the beach road, which it leaves alone: it needs their city/*-land.js.

The sea begins south of here where there is land in reality (CUT in tools/island.py), and tools/island.py lets the ground run
down to that shore from far away, which left 530 m of the 927 m under the mast. Here the mountain has its real height
back, and it ends in a steep flank of rock above a low strip along the shore (STRIP) where the beach road has room.
Tokai's arboretum, manor house and picnic site lie beyond that shore, so they are not in the game.

Paths and tracks are from Overture Maps (OpenStreetMap contributors, ODbL), heights from Copernicus GLO-30. How the finer
ground works is explained in tools/table_mountain.py and tools/karbonkelberg.py, whose code this uses.
"""
import base64, glob, json, os
import numpy as np, shapely
from shapely import LineString, Point, Polygon, box
from shapely.ops import linemerge
import area_land, green_point as gp, island, karbonkelberg as kk
from table_mountain import squeezed

OUT, HX, HZ, HC, STEP, UNIT = kk.OUT, kk.HX, kk.HZ, kk.HC, kk.STEP, kk.UNIT
NAME = 'constantiaberg'
BOX = (-2000, 10480, 3700, 17000)
STRIP, FLANK = 85, 1.75  # metres of low ground along the invented shore, and how steeply the mountain rises behind it
EASE = 110               # over how many metres the raised ground passes into that of a neighbour
# Corners of the finer grids, on the points of the 14 m grid. They may touch but not overlap
GRIDS = [(-1056, 14020, 1688, 16330), (-202, 12620, 1688, 14020)]
PEAK = (44, 15326, 927, 14, .12)
LEDGE = 200              # below this the rock is granite, without beds
CAVE = (923, 15995)      # Elephant's Eye. What it looks like is in city/constantiaberg.js
WIDE, OPEN, DEEP = 9, 6, 34  # half its width, how far the shelf reaches out in front of its mouth, and how deep it goes in
MAST_ROAD = ('paved', 3000)  # the only paved track of that length
FRONT = (927.5, 16000.3)   # where the paths to it arrive, so that they go in by the mouth and not over its edge
# The real trails to the cave run where the flank is now, so these take their place: from the end of a path near the first
# point to the cave, along the way that is the easiest to walk
TO_CAVE = [(748, 15868), (1069, 15771)]
PATH, TAR, STEPS, TRACK, RUTS = 0, 5, 2, 3, 4
STEEP = 1.45             # the game lets nobody walk up more than 56 degrees


def noise(x, z):
    """Ribs and gullies in the flank, in metres along the slope."""
    return 26 * np.sin(x / 61 + z / 143) + 17 * np.sin(z / 47 - x / 88 + 2) + 9 * np.sin(x / 23 + z / 31 + 4)


def raised(H, grounds, land):
    """How far the ground goes up, in metres, for the whole 14 m grid."""
    i0, i1, j0, j1 = ((BOX[0] - HX) // HC - 8, (BOX[2] - HX) // HC + 60, (BOX[1] - HZ) // HC, (BOX[3] - HZ) // HC)
    X, Z = np.meshgrid(HX + HC * np.arange(i0, i1), HZ + HC * np.arange(j0, j1)); P = shapely.points(X, Z)
    c = shapely.distance(LineString(island.shore()), P); shapely.prepare(land); dry = shapely.contains(land, P)
    real = island.bare(X, Z) - kk.LOW
    top = 4 + FLANK * np.maximum(0, c + noise(X, Z) * np.clip((c - STRIP) / 120, 0, 1) - STRIP)
    lift = np.where(dry, np.maximum(0, np.minimum(real, top) - H[j0:j1, i0:i1]), 0)
    others = shapely.union_all([Polygon(e).buffer(0) for g in grounds for e in (g['edge'], *g.get('more', []))]); d = shapely.distance(others, P)
    for g in grounds:  # and wherever a neighbour has levelled something
        if not g['h']: continue
        D = np.zeros(H.shape, bool); L = area_land.levels(g); D[g['j']:g['j'] + len(L), g['i']:g['i'] + g['w']] = np.abs(L) > .02
        from scipy.ndimage import distance_transform_edt
        d = np.minimum(d, distance_transform_edt(~D[j0:j1, i0:i1]) * HC)
    t = np.clip((d - 14) / EASE, 0, 1); lift *= t * t * (3 - 2 * t); lift[lift < .3] = 0
    return np.round(lift * 20).astype(np.int64), i0, j0, real


def ways(mine):
    """[kind, name, line] of every path. Pieces that run on from each other are joined."""
    groups = {}
    for r in kk.rows('segment'):
        if r['class'] not in ('path', 'steps', 'footway', 'track') or r['g'].geom_type != 'LineString': continue
        s = [q.get('value') for q in r.get('road_surface') or []]
        k = STEPS if r['class'] == 'steps' else TAR if s[:1] == ['paved'] and r['g'].length > MAST_ROAD[1] else (RUTS if not s else TRACK) if r['class'] == 'track' else PATH
        for g in gp.lines(r['g'].intersection(mine.buffer(12))):
            if g.length > 3: groups.setdefault((k, 'Constantiaberg Mast Road' if k == TAR else r['name']), []).append(g)
    return [[k, n, l] for (k, n), ls in groups.items() for l in gp.lines(linemerge(ls) if len(ls) > 1 else ls[0])]


def sample(H, p):
    from scipy.ndimage import map_coordinates
    return map_coordinates(H, [(p[:, 1] - HZ) / HC, (p[:, 0] - HX) / HC], order=1, mode='nearest')


def streets(near):
    """The tar of the streets that the areas around draw themselves: a path stops at its edge."""
    out = []
    for p in sorted(glob.glob(f'{OUT}/*.js')):
        if not open(p, encoding='utf8').read(4000).lstrip().startswith('CITY.area('): continue
        for r in kk.tables(p, 'CITY.area(')['R']:
            l = LineString(r[2]) if len(r[2]) > 1 else None
            if l is not None and l.distance(near) < 20: out.append(l.buffer(r[1] / 2 + .2, cap_style='flat'))
    return shapely.union_all(out)


def walkable(all_, H, real):
    """Paths end where the invented flank begins: what would run down it, or along it, is left out."""
    out = []
    for k, n, l in all_:
        m = max(2, int(l.length / 4)); s = np.linspace(0, l.length, m + 1); p = shapely.get_coordinates(shapely.line_interpolate_point(l, s))
        ok = np.abs(sample(real, p) - sample(H, p)) < 22; i = 0
        while i <= m:
            if not ok[i]: i += 1; continue
            e = i
            while e < m and ok[e + 1]: e += 1
            if s[e] - s[i] > 40 or (i == 0 and e == m): out.append([k, n, shapely.ops.substring(l, s[i], s[e])])
            i = e + 1
    return out


def link(H, a, b):
    """The easiest way over the ground between two points: steep pieces cost more, so that it bends to and fro or follows the slope."""
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import dijkstra
    from scipy.ndimage import map_coordinates
    s = 7; x0, z0 = min(a[0], b[0]) - 160, min(a[1], b[1]) - 160; w, n = int((max(a[0], b[0]) + 160 - x0) / s), int((max(a[1], b[1]) + 160 - z0) / s)
    X, Z = np.meshgrid(x0 + s * np.arange(w), z0 + s * np.arange(n)); Y = sample(H, np.c_[X.ravel(), Z.ravel()]).reshape(n, w); I = np.arange(n * w).reshape(n, w); r, c, v = [], [], []
    for di, dj in ((1, 0), (0, 1), (1, 1), (1, -1), (2, 1), (2, -1), (1, 2), (1, -2)):
        p = (slice(max(0, -dj), n - max(0, dj)), slice(0, w - di)); q = (slice(max(0, dj), n - max(0, -dj)), slice(di, w)); d = s * np.hypot(di, dj); g = np.abs(Y[q] - Y[p]) / d; k = d * (1 + (g / .3) ** 2 + 60 * np.maximum(0, g - .7))
        r += [I[p].ravel(), I[q].ravel()]; c += [I[q].ravel(), I[p].ravel()]; v += [k.ravel()] * 2
    at = lambda p: int(round((p[1] - z0) / s)) * w + int(round((p[0] - x0) / s)); G = coo_matrix((np.concatenate(v), (np.concatenate(r), np.concatenate(c))), (n * w, n * w)).tocsr()
    back = dijkstra(G, indices=at(a), return_predecessors=True)[1]; k = at(b); line = []
    while k >= 0 and k != at(a): line.append((X.flat[k], Z.flat[k])); k = back[k]
    l = np.array([a, *line[::-1][:-1], b], float)
    for _ in range(2): l[1:-1] = (l[:-2] + 2 * l[1:-1] + l[2:]) / 4
    return LineString(l)


def eased(l, H):
    """Outside the finer grids nothing is dug out for a path. Where one is too steep to walk there, it takes an easier way round."""
    fine = shapely.union_all([box(*g) for g in GRIDS]); s = np.arange(0, l.length, 4.); p = shapely.get_coordinates(shapely.line_interpolate_point(l, s)); y = sample(H, p)
    bad = [i for i in range(len(s) - 1) if abs(y[i + 1] - y[i]) > 4 * 1.2 and not fine.contains(Point(p[i]))]
    if len(bad) < 3: return l
    a, b = max(0, bad[0] - 8), min(len(s) - 1, bad[-1] + 9); return LineString([*p[:a], *link(H, p[a], p[b]).coords, *p[b + 1:]])


def eye(g, h):
    """Cuts the floor of the cave into the slope. Returns the ground, and for the game how the cave lies and the slope over it."""
    from scipy.ndimage import map_coordinates
    at = lambda f, x, z: map_coordinates(f, np.stack([(np.atleast_1d(z) - g.z) / STEP, (np.atleast_1d(x) - g.x) / STEP]), order=1); x, z = CAVE; r = 28
    u, v = at(g.base, x + r, z) - at(g.base, x - r, z), at(g.base, x, z + r) - at(g.base, x, z - r); u, v = float(u[0]), float(v[0]); l = np.hypot(u, v); u, v = u / l, v / l  # into the mountain
    a, b = (g.X - x) * -v + (g.Z - z) * u, (g.X - x) * u + (g.Z - z) * v; y = float(at(h, x, z)[0]); natural = g.base
    s = np.where(np.abs(a) < WIDE + 1.5 * np.sin(b * .4), 1, 0) * (b > -OPEN) * (b < DEEP); floor = y + .05 * np.maximum(0, b)
    out = np.where(s > 0, floor, h); A, C = np.meshgrid(np.arange(-20, 21, 4), np.arange(-8, 45, 4))
    return out, dict(x=x, z=z, u=round(float(u), 4), v=round(float(v), 4), y=round(y, 2), wide=WIDE, open=OPEN, deep=DEEP, over=[[round(float(q), 1) for q in row] for row in at(natural, x - A * v + C * u, z + A * u + C * v)])


def main():
    every = [g for g in kk.lands() if g['name'] != NAME]; grounds = [g for g in every if g['name'] != 'peak']; H = kk.heights(grounds)  # the climb of tools/south_road.py is cut into this ground afterwards
    land = Polygon(kk.tables(f'{OUT}/island.js', 'CITY.island=')['ring']).buffer(0)
    others = shapely.union_all([Polygon(e).buffer(0) for g in every for e in (g['edge'], *g.get('more', []))])
    mine = max(gp.polys(land.intersection(box(*BOX)).difference(others)), key=lambda p: p.area)
    D, i0, j0, real = raised(H, grounds, land); H[j0:j0 + D.shape[0], i0:i0 + D.shape[1]] += D / 20
    R = H.copy(); R[j0:j0 + D.shape[0], i0:i0 + D.shape[1]] = np.where(D > 0, real, R[j0:j0 + D.shape[0], i0:i0 + D.shape[1]])
    tar = streets(mine); paths = [[k, n, p] for k, n, l in walkable(ways(mine), H, R) for p in gp.lines(l.difference(tar)) if p.length > 4]; paths = [[k, n, eased(l, H)] for k, n, l in paths]
    for a in TO_CAVE:
        near = min((shapely.ops.nearest_points(l, Point(a))[0] for _, _, l in paths), key=lambda p: p.distance(Point(a))); paths.append([PATH, "Elephant's Eye Trail", LineString([*link(H, (near.x, near.y), FRONT).coords, CAVE])])
        l = paths[-1][2]; y = sample(H, shapely.get_coordinates(l)); print('to the cave', round(l.length), 'm, from', round(y[0]), 'to', round(y[-1]))
    # the outline reaches into the neighbours, so that the game joins it to theirs
    edge = max(gp.polys(mine.union(mine.buffer(6).intersection(others)).buffer(.2)), key=lambda p: p.area); edge = Polygon(edge.exterior).simplify(.8)
    q = np.argwhere(D); a, b = q.min(0), q.max(0) + 1; D = D[a[0]:b[0], a[1]:b[1]]
    open(f'{OUT}/{NAME}-land.js', 'w').write('CITY.ground(' + json.dumps(dict(name=NAME, i=int(i0 + a[1]), j=int(j0 + a[0]), w=D.shape[1], h=base64.b64encode(area_land.squeezed(D)).decode(), decks=[],
                                                                               edge=gp.pts(edge.exterior.coords)[:-1]), separators=(',', ':')) + ')\n')
    lines = [l for *_, l in paths]; out, left, steep = [], shapely.union_all([]), 0
    pieces = lambda area: [[k, n, gp.pts(p.coords)] for k, n, l in paths for p in gp.lines(l.intersection(area)) if p.length > 1.5 for p in [p.simplify(.4)]]
    for corners in GRIDS:
        g = kk.Grid(H, *corners); h = g.base.copy(); x, z, top, r, fall = PEAK; d = np.hypot(g.X - x, g.Z - z)
        h = np.maximum(h, (top - kk.LOW - fall * d) - np.maximum(0, d - r) * 3)
        h = g.bench(h, lines)
        if g.box.contains(Point(CAVE)): h, cave = eye(g, h)
        m = np.round((h - g.base) / UNIT).astype(np.int64); m[np.abs(m) < 2] = 0
        out.append(dict(x=g.x, z=g.z, w=g.w, n=g.n, ledge=LEDGE, h=base64.b64encode(squeezed(m)).decode(), paths=pieces(g.box))); left = left.union(g.box)
        if os.environ.get('TEST'): np.savez(f'{os.environ["TEST"]}{len(out)}.npz', h=h, base=g.base)
        from scipy.ndimage import map_coordinates
        for k, n, l in paths:
            s = np.arange(0, l.length, 1.); p = shapely.get_coordinates(shapely.line_interpolate_point(l, s)); on = shapely.contains_xy(g.box.buffer(-4), p[:, 0], p[:, 1]); y = map_coordinates(h, [(p[:, 1] - g.z) / STEP, (p[:, 0] - g.x) / STEP], order=1, mode='nearest')
            bad = [i for i in range(len(s) - 3) if on[i] and on[i + 3] and abs(y[i + 3] - y[i]) > 3 * STEEP]
            if bad: print('steep', k, n or '-', len(bad), 'm from', p[bad[0]].round(), 'to', p[bad[-1]].round())
    for k, n, l in paths:  # on the 14 m ground
        s = np.arange(0, l.length, 4.); p = shapely.get_coordinates(shapely.line_interpolate_point(l, s)); on = ~shapely.contains_xy(left, p[:, 0], p[:, 1]); y = sample(H, p)
        bad = [i for i in range(len(s) - 1) if on[i] and on[i + 1] and abs(y[i + 1] - y[i]) > 4 * .9]
        if bad: print('steep outside', k, n or '-', 4 * len(bad), 'm from', p[bad[0]].round(), 'to', p[bad[-1]].round())
    path = f'{OUT}/{NAME}-data.js'
    open(path, 'w').write('// Constantiaberg and Tokai forest. Made by tools/constantiaberg.py from Overture Maps (OpenStreetMap contributors, ODbL) and Copernicus GLO-30.\nCITY.fine.push(' + json.dumps(out, separators=(',', ':'), ensure_ascii=False)[1:-1]
                          + ')\n;(CITY.trails??=[]).push(...' + json.dumps(pieces(edge.buffer(12).difference(left)), separators=(',', ':'), ensure_ascii=False) + ')\nCITY.elephantsEye=' + json.dumps(cave, separators=(',', ':')) + '\n')
    print('outline', len(edge.exterior.coords), 'corners,', round(edge.area / 1e6, 1), 'km2,', round(sum(l.length for l in lines) / 1000, 1), 'km of paths,', [os.path.getsize(f'{OUT}/{NAME}-{f}.js') // 1000 for f in ('land', 'data')], 'kB')


if __name__ == '__main__': main()
