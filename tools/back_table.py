"""The back of Table Mountain, the Twelve Apostles with the Pipe Track, and Orange Kloof, written to city/back-table-data.js:
fine ground under the paths and cliffs, the five reservoirs, the outline that can be walked, huts, signs and benches.

    pip install pyarrow shapely numpy rasterio scipy
    python tools/back_table.py          # after tools/area_land.py for the neighbours

The way of working is that of tools/table_mountain.py. Sources: Overture Maps (OpenStreetMap contributors, ODbL) and
Copernicus GLO-30. World axes are metres east and south of 18.385 E, 33.916 S; heights are those of the game, 5.9 m below the real ones.
"""
import base64, glob, json, os
import numpy as np, shapely
from shapely import LineString, Point, Polygon, box
from scipy.ndimage import gaussian_filter1d, map_coordinates
import area_land, city, green_point as gp, table_mountain as tm
from green_point import lines, polys, pts

gp.BBOX = (18.345, -34.013, 18.433, -33.940)
gp.CACHE = os.environ.get('BACK_CACHE', '/tmp/back')
STEP = 3.5
# Where the ground is fine: west, north, east, south, all on the points of the 14 m grid. They may touch, not overlap
GRIDS = [(400, 3030, 1198, 5270), (-104, 5270, 1198, 6572), (-776, 6572, 1744, 8000), (1744, 6572, 4278, 8000), (-3240, 6992, -776, 9932), (-776, 8000, 400, 9008), (1478, 8000, 3690, 10100)]
# The land that this thread opens. What the neighbours have open already is taken off, see outline()
BIG = [(880, 2990), (1240, 3480), (1240, 6200), (1450, 6500), (2600, 6500), (3400, 6540), (3900, 6580), (4180, 6340), (4278, 6200), (4278, 7420), (3900, 7800), (3700, 8250), (3550, 8850), (3260, 9450), (2720, 10050), (2160, 10310), (1800, 10560),
       (900, 10560), (-250, 10200), (-700, 10420), (-3260, 10560), (-3420, 10100), (-3520, 9500), (-3480, 8350), (-2700, 7950), (-1200, 6350), (-1080, 5790), (-560, 5760), (0, 5300), (330, 4600), (420, 3950), (800, 3100)]
# (name, height of the water, the line of the wall, how high its top stands over the water). The water stands where the slopes
# round it have its outline; the walls are on the map, the one of Woodhead as the footpath over it. The low side is on the right.
DAMS = {'Woodhead Reservoir': (723.5, None, 1.6), 'Hely-Hutchinson Reservoir': (739.5, None, 1.6), 'Victoria Reservoir': (711.5, None, 1.2), 'Alexandra Reservoir': (708.5, None, 1.2), 'De Villiers Dam': (650, None, 1.4)}
STEEP = 1.25  # a path that climbs more than this after levelling, over 6 m, is one for ropes and hands: left out
CLIMBS = {'7 Buttresses Traverse', 'Kasteels Buttress B', 'Pimple Traverse', 'Lekkerwater Traverse', 'Llandudno Buttress', 'Frustration Buttress', *tm.CLIMBS}


def ground14():
    """The game's 14 m ground, with what every area levels."""
    H = area_land.heights()
    for f in sorted(glob.glob(f'{tm.OUT}/*-land.js')):
        g = json.loads(open(f, encoding='utf8').read()[12:-2]); D = area_land.levels(g); H[g['j']:g['j'] + len(D), g['i']:g['i'] + g['w']] += D
    return H


def at(H, x, z): return map_coordinates(H, [(np.asarray(z) + 2500) / 14, (np.asarray(x) + 7440) / 14], order=1)


def walls():
    """The wall of each dam as a line with the low side on the right."""
    out = {}; water = {r['name']: r['g'] for r in tm.rows('water', 'base') if r['name'] in DAMS and r['g'].geom_type in ('Polygon', 'MultiPolygon')}
    mapped = [l for r in tm.rows('infrastructure', 'base') if r['class'] == 'dam' for l in lines(r['g'])]
    mapped += lines(shapely.line_merge(shapely.union_all([l for r in tm.rows('segment', 'transportation') if r['class'] in ('footway', 'path') for l in lines(r['g'].intersection(box(1500, 6690, 1625, 6930))) if l.distance(Point(1590, 6800)) < 12])))
    for n, p in water.items():
        l = max(mapped, key=lambda l: l.length if l.distance(p) < 6 and l.buffer(12).intersection(p.boundary).length > .6 * l.length else 0)
        c = np.array(l.coords); m = l.interpolate(.5, normalized=True); q = l.interpolate(.5 + 1 / l.length, normalized=True); d = np.array([q.x - m.x, q.y - m.y])
        r = Point(m.x - d[1] * 15, m.y + d[0] * 15)  # on the right, seen from above with z to the south
        out[n] = LineString(c[::-1] if p.contains(r) else c)
    return water, out


def side(l, X, Z):
    """Metres beside a line (over 0 on its right), and along it, for points opposite it."""
    P = shapely.points(X, Z); s = shapely.line_locate_point(l, P); a, b = (shapely.get_coordinates(shapely.line_interpolate_point(l, np.clip(s + e, 0, l.length))) for e in (-2, 2)); d = b - a; d /= np.maximum(1e-9, np.hypot(*d.T))[:, None]
    m = shapely.get_coordinates(shapely.line_interpolate_point(l, s)); X, Z = np.ravel(X), np.ravel(Z)
    return (d[:, 0] * (Z - m[:, 1]) - d[:, 1] * (X - m[:, 0])), s


def basins(h, X, Z, water, crest, H):
    """Digs the reservoirs into heights h at the points X, Z and lets the ground fall away below their walls."""
    h = h.copy()
    for n, p in water.items():
        level, _, _ = DAMS[n]; l = crest[n]; a, b, c, d = p.buffer(75).bounds; k = np.nonzero((X > a) & (X < c) & (Z > b) & (Z < d))
        if not len(k[0]): continue
        x, z, y = X[k], Z[k], h[k].copy(); P = shapely.points(x, z); inn = shapely.contains(p, P); far = shapely.distance(p.boundary, P); off, s = side(l, x, z); gap = shapely.distance(l, P)
        below = (off > 0) & (off < 60) & (np.abs(off) > gap * .9) & ~inn
        t = np.clip(far / 45, 0, 1); t = t * t * (3 - 2 * t); bank = level + .5 + np.minimum(far, 8) * .12 + (y - level - .5) * t; bank = np.maximum(bank, level + .35)
        new = np.where(inn, level - np.minimum(.25 + far * .3, 9), np.where((far < 45), bank, y))
        q = shapely.get_coordinates(shapely.line_interpolate_point(l, s)); a_, b_ = (shapely.get_coordinates(shapely.line_interpolate_point(l, np.clip(s + e, 0, l.length))) for e in (-2, 2)); u = b_ - a_; u /= np.maximum(1e-9, np.hypot(*u.T))[:, None]
        toe = np.minimum(at(H, q[:, 0] - u[:, 1] * 45, q[:, 1] + u[:, 0] * 45) + .12 * (45 - np.clip(off, 0, 45)), level + 1)
        ends = np.clip(np.minimum(s, l.length - s) / 14, 0, 1); drop = np.minimum(y, toe * ends + (level + 1) * (1 - ends))
        new = np.where(below, np.where(off < 45, drop, np.minimum(y, y * (off - 45) / 15 + drop * (60 - off) / 15)), new)
        h[k] = new
    return h


def outline():
    have = [Polygon(e).buffer(0) for f in glob.glob(f'{tm.OUT}/*-land.js') for g in [json.loads(open(f, encoding='utf8').read()[12:-2])] for e in [g['edge'], *g['more']]]
    have.append(Polygon(area_land.table('land.js', 'CITY.land=')['edge']).buffer(0))
    left = max(polys(Polygon(BIG).difference(shapely.union_all(have).buffer(.5))), key=lambda p: p.area)
    return Polygon(Polygon(left.exterior).buffer(9).intersection(Polygon(BIG)).exterior).simplify(1.5), left


def paths(area, crest):
    """As in tools/table_mountain.py, with the jeep tracks as kind 4."""
    from shapely.ops import linemerge
    groups = {}; dam = shapely.union_all([l.buffer(3.4) for l in crest.values()])
    for r in tm.rows('segment', 'transportation'):
        k = r['class']
        if k not in ('path', 'steps', 'footway', 'track', 'service', 'unknown') or r['name'] in CLIMBS or r['name'] == 'Tafelberg Road': continue
        for g in lines(r['g'].intersection(area).difference(dam)):
            if g.length > 3: groups.setdefault((2 if k == 'steps' else 4 if k in ('track', 'service', 'unknown') else 0, r['name'] or ''), []).append(g)
    return [(k, n, l) for (k, n), ls in groups.items() for l in lines(linemerge(ls) if len(ls) > 1 else ls[0])]


def climbs(H, ways):
    """Takes out the pieces that are too steep to walk: on the levelled line, over 6 m."""
    out, gone = [], []
    for k, n, l in ways:
        c = max(3, round(l.length / 1.5)); t = np.linspace(0, l.length, c); p = shapely.get_coordinates(shapely.line_interpolate_point(l, t)); y = gaussian_filter1d(at(H, p[:, 0], p[:, 1]), 11, mode='nearest')
        d = max(1, round(6 / (l.length / (c - 1)))); s = np.abs(y[d:] - y[:-d]) / (t[d:] - t[:-d]) if c > d else np.zeros(1); bad = s > STEEP
        if bad.mean() > .15: gone.append((n or k, round(l.length), round(float(s.max()), 2), [round(v) for v in l.centroid.coords[0]])); continue
        out.append((k, n, l))
    return out, gone


def main():
    H = ground14(); water, crest = walls(); edge, region = outline(); area = region.buffer(14)
    # the 14 m points in and round the reservoirs, for what reads only those
    X, Z = np.meshgrid(-7440 + 14 * np.arange(H.shape[1]), -2500 + 14 * np.arange(H.shape[0])); before = H.copy(); H = basins(H, X, Z, water, crest, before)
    moved = [[int(X[j, i]), int(Z[j, i]), round(float(H[j, i]), 2)] for j, i in np.argwhere(np.abs(H - before) > .05)]
    ways, gone = climbs(before, paths(area, crest)); cliff = [LineString(g.coords) for r in tm.rows('land', 'base') if r['class'] == 'cliff' for g in lines(r['g'])]
    tm.KNOWN = []; out = []; total = 0
    for a, b, c, d in GRIDS:
        tm.X0, tm.Z0, tm.W, tm.N = a, b, round((c - a) / STEP) + 1, round((d - b) / STEP) + 1; assert (a + 7440) % 14 == (b + 2500) % 14 == (c - a) % 14 == (d - b) % 14 == 0, (a, b, c, d)
        i, j = (a + 7440) // 14, (b + 2500) // 14; L = H[j:j + (tm.N - 1) // 4 + 1, i:i + (tm.W - 1) // 4 + 1]; base = tm.fine(L); L0 = before[j:j + L.shape[0], i:i + L.shape[1]]
        x, z = np.meshgrid(a + STEP * np.arange(tm.W), b + STEP * np.arange(tm.N)); own = tm.fine(L0); here = box(a, b, c, d)
        cl = [g for l in cliff for g in lines(l.intersection(here.buffer(-50))) if g.length > 20]
        if cl: s, far, _ = tm.sharpen(L0, cl); own += (s - own) * np.clip((230 - far) / 80, 0, 1)
        h = basins(own, x, z, water, crest, before)
        mine = [(k, n, g) for k, n, l in ways for g in lines(l.intersection(here.buffer(-1))) if g.length > 4]
        h, trod = tm.bench(h, mine)
        for n, p in water.items():  # a path never fills a reservoir
            inn = shapely.contains(p, shapely.points(x, z)); h = np.where(inn, np.minimum(h, DAMS[n][0] - .3), h)
        inside = shapely.contains(area, shapely.points(x, z)); rim = np.minimum.reduce([*np.mgrid[:tm.N, :tm.W], *[q[::-1, ::-1] for q in np.mgrid[:tm.N, :tm.W]]]); h = base + (h - base) * np.clip((rim - 1) / 3, 0, 1) * inside
        q = np.round((h - base) / tm.UNIT).astype(np.int64); q[np.abs(q) < 3] = 0
        near = [[k, n, pts(l.simplify(.5).coords)] for k, n, l in mine]; text = base64.b64encode(tm.squeezed(q)).decode(); total += q.size
        out.append(dict(x=a, z=b, w=tm.W, n=tm.N, ledge=240, h=text, paths=near)); print((a, b, c, d), q.size // 1000, 'k points,', len(text) // 1000, 'kB,', len(near), 'paths,', len(cl), 'cliffs', 'off by', round(float(np.abs(h - base).max())), 'm')
    # paths on the gentle ground outside the fine grids lie on the 14 m ground
    rest = area.difference(shapely.union_all([box(*g) for g in GRIDS]))
    loose = [[k, n, pts(g.simplify(.5).coords)] for k, n, l in ways for g in lines(l.intersection(rest)) if g.length > 3]
    low = [dict(name=n, level=DAMS[n][0], top=round(DAMS[n][0] + DAMS[n][2], 2), water=pts(p.simplify(.4).exterior.coords)[:-1], wall=pts(crest[n].simplify(.2).coords)) for n, p in water.items()]
    huts = [pts(shapely.minimum_rotated_rectangle(r['g']).exterior.coords)[:4] + [r['name'] or ''] for r in tm.rows('building', 'buildings') if region.buffer(-12).contains(r['g'].centroid) and r['g'].area > 10]
    spots = [[{'bench': 'b', 'information': 'i', 'viewpoint': 'v'}[r['class']], *pts(r['g'].coords)[0], r['name'] or ''] for r in tm.rows('infrastructure', 'base') if r['class'] in ('bench', 'information', 'viewpoint') and r['g'].geom_type == 'Point' and region.contains(r['g'])]
    J = lambda v: json.dumps(v, separators=(',', ':'), ensure_ascii=False); path = f'{tm.OUT}/back-table-data.js'
    open(path, 'w', encoding='utf8').write('// The back of Table Mountain, the Twelve Apostles and Orange Kloof. Made by tools/back_table.py from Overture Maps (OpenStreetMap contributors, ODbL) and Copernicus GLO-30.\n'
        + f'CITY.heights.push(...{J(moved)})\n' + ''.join(f'CITY.fine.push({J(g)})\n' for g in out)
        + f'CITY.grounds.push({J(dict(name="back-table", i=0, j=0, w=1, h="", decks=[], edge=pts(edge.exterior.coords)[:-1], more=[]))})\n'
        + f';(CITY.trails??=[]).push(...{J(loose)})\n' + f'CITY.backTable={J(dict(dams=low, huts=huts, spots=spots))}\n')
    print(len(ways), 'paths,', round(sum(l.length for *_, l in ways) / 1000, 1), 'km;', total // 1000, 'k points,', len(moved), 'moved,', len(huts), 'huts,', len(spots), 'spots, region', round(region.area / 1e6, 1), 'km2,', os.path.getsize(path) // 1000, 'kB'); print('left out:', *gone, sep='\n  ')


if __name__ == '__main__': main()
