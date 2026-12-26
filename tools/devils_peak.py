"""Devil's Peak, Newlands Forest and the slopes round them, written to city/devils-peak-data.js: ground 3.5 m apart in five
pieces that touch (CITY.fine, see raiseFine in city/start.js), and every path and track on it.

    pip install pyarrow shapely numpy rasterio scipy
    python tools/devils_peak.py

Run it after tools/area_land.py, because it starts from the ground of the 14 m grid. The summit of the elevation model is
rounded off, so the heights that are published are put back, each over the width of its own top. Every path is cut into the
slope, and where a square of the city draws the ground the 14 m grid stays as it is.

Sources: Overture Maps (OpenStreetMap contributors, ODbL) for the paths, Copernicus GLO-30 for the heights.
World axes are metres east and south of 18.385 E, 33.916 S.
"""
import base64, glob, json, os
import numpy as np, shapely
from shapely import LineString, Polygon, box
from shapely.geometry import shape
from shapely.ops import linemerge
import area_land, green_point as gp, table_mountain as tm

STEP = tm.STEP
# x, z, how wide and deep in cells of 14 m, and from which height steep rock lies in beds
PIECES = [(4278, 3394, 122, 114, 540),   # the mountain
          (4278, 4990, 122, 168, 540),   # the forest, down to Kirstenbosch
          (3970, 3394, 22, 50, 480),     # Oppelskop, beside the top of Table Mountain
          (5986, 3394, 66, 114, 2000),   # the King's Blockhouse and the slope to Rhodes Memorial
          (4278, 2596, 188, 57, 2000)]   # below Tafelberg Road
# Published heights above the sea, where they are, how wide the top is, and how far round it the slope is drawn up with it
TOPS = [(5128, 4030, 850, 12, 50), (5018, 4268, 986, 14, 50), (5112, 4284, 1000.5, 14, 65)]  # Minor Peak, the beacon west of the summit, the summit
CLIMBS = tm.CLIMBS + ('Dark Gorge', 'Els Buttress', 'First Waterfall Ravine', 'Ledges', 'Window Gorge')  # ropes and hands
PATHS = {'path': 0, 'footway': 0, 'steps': 2, 'track': 3}


def rows(kind):
    out = {}
    for c in (os.environ.get('CITY_CACHE', '/tmp/city'), os.environ.get('ISLAND_CACHE', '/tmp/island')):
        for r in json.load(open(f'{c}/{kind}.json')): out.setdefault(r['id'], r)
    for r in out.values(): r['w'] = gp.world(shape(r['g'])); r['name'] = (r.get('names') or {}).get('primary') or ''
    return list(out.values())


def land():
    """The heights of the 14 m grid as the game has them."""
    H = area_land.heights()
    for p in glob.glob(os.path.join(tm.OUT, '*-land.js')):
        t = open(p, encoding='utf8').read(); g = json.loads(t[t.index('{'):t.rindex('}') + 1])
        if 'h' in g: D = area_land.levels(g); H[g['j']:g['j'] + len(D), g['i']:g['i'] + g['w']] += D
    return H


def model(X, Z):
    """The elevation model itself. The 14 m grid has the mountain up to 20 m too far north-west and its ridges worn down."""
    from scipy.ndimage import map_coordinates
    f = np.load(os.environ.get('ISLAND_CACHE', '/tmp/island') + '/dem.npz'); t = f['t']
    return map_coordinates(f['a'].astype(float), [(-33.916 - Z / 110920 - t[5]) / t[4] - .5, (18.385 + X / 92400 - t[2]) / t[0] - .5], order=3) - 5.9


def squares():
    """Where the squares of the city draw the ground, with the paths on it."""
    out = []
    for p in glob.glob(os.path.join(tm.OUT, '*.js')):
        t = open(p, encoding='utf8').read()
        if t.startswith('CITY.area('): out += [Polygon(s).buffer(0) for s in json.loads(t[10:t.rindex(')')])['scene']]
    return shapely.union_all(out)


def ways(area):
    groups = {}
    for r in rows('segment'):
        if r['subtype'] != 'road' or r['class'] not in PATHS or r['name'] in CLIMBS or not r['w'].intersects(area): continue
        for g in gp.lines(r['w'].intersection(area)):
            if g.length > 3: groups.setdefault((PATHS[r['class']], r['name']), []).append(g)
    return [(k, n, l) for (k, n), ls in groups.items() for l in gp.lines(linemerge(ls) if len(ls) > 1 else ls[0]) if l.length > 6]


def main():
    H, scene = land(), squares(); shapely.prepare(scene); whole = shapely.union_all([box(x, z, x + 14 * w, z + 14 * n) for x, z, w, n, _ in PIECES])
    near = whole.difference(scene.buffer(-1)); every = ways(near); out = []
    cx, cz = [np.concatenate(v) for v in zip(*[(np.array(l.coords)[:, 0], np.array(l.coords)[:, 1]) for *_, l in every])]
    print(len(every), 'paths,', round(sum(l.length for *_, l in every)), 'm, in x', cx.min(), cx.max(), 'z', cz.min(), cz.max())
    for x, z, w, n, ledge in PIECES:
        tm.X0, tm.Z0, tm.W, tm.N = x, z, w * 4 + 1, n * 4 + 1; i, j = (x + 7440) // 14, (z + 2500) // 14
        base = tm.fine(H[j:j + n + 1, i:i + w + 1]); X, Z = np.meshgrid(x + STEP * np.arange(tm.W), z + STEP * np.arange(tm.N)); h = base.copy()
        if ledge < 1000: rim = np.minimum.reduce([X - x, Z - z, x + 14 * w - X, z + 14 * n - Z]); t = np.clip(rim / 180, 0, 1); h += (model(X, Z) - h) * t * t * (3 - 2 * t) * (z < 4990)
        for a, b, top, flat, far in TOPS * 3:
            if not (x < a < x + 14 * w and z < b < z + 14 * n): continue
            d = np.hypot(X - a, Z - b); lift = top - 5.9 - h[d < flat].max(); h += lift * np.exp(-(np.maximum(0, d - flat) / far) ** 2)
        a, b, top, *_ = TOPS[-1]; h = np.minimum(h, top - 5.9 - .13 * np.maximum(0, np.hypot(X - a, Z - b) - 5))  # and nothing on the ridge is higher than the summit
        for a, b, top, flat, _ in TOPS if ledge < 1000 and z < 4990 else ():  # each top is nearly level where people stand
            d = np.hypot(X - a, Z - b); t = np.clip((flat + 14 - d) / 14, 0, 1); t = t * t * (3 - 2 * t); h = h * (1 - t) + (top - 5.9 - .06 * d) * t
        area = box(x, z, x + 14 * w, z + 14 * n); P = shapely.points(X, Z); rim = np.minimum.reduce([X - x, Z - z, x + 14 * w - X, z + 14 * n - Z]); free = np.clip(rim / 14, 0, 1) * np.clip((shapely.distance(scene.intersection(area.buffer(60)).simplify(1), P) - 15) / 20, 0, 1)
        mine = [(k, m, g) for k, m, l in every for g in gp.lines(l.intersection(area)) if g.length > 2]
        h, _ = tm.bench(h, mine); q = np.round((h - base) * free / tm.UNIT).astype(np.int64); q[np.abs(q) < 2] = 0
        out.append(dict(x=x, z=z, w=tm.W, n=tm.N, h=base64.b64encode(tm.squeezed(q)).decode(), ledge=ledge, paths=[[k, m, gp.pts(g.simplify(.4).coords)] for k, m, g in mine]))
        print((x, z), len(mine), 'paths, highest', round((base + q * tm.UNIT).max() + 5.9, 1), 'most moved', round(np.abs(q).max() * tm.UNIT, 1))
    path = os.path.join(tm.OUT, 'devils-peak-data.js')
    open(path, 'w').write("// Devil's Peak and Newlands Forest. Made by tools/devils_peak.py from Overture Maps (OpenStreetMap contributors, ODbL) and Copernicus GLO-30.\nCITY.fine.push(" + ',\n'.join(json.dumps(p, separators=(',', ':')) for p in out) + ')\n')
    print(os.path.getsize(path) // 1000, 'kB')


if __name__ == '__main__': main()
