"""Victoria Road from Bakoven to Suikerbossie: draws its line in one smooth curve and lays its tar as wide as the real road.

    python3 tools/victoria_road.py

The line of OpenStreetMap is a row of corners, which showed in the lane lines, the kerbs and the barrier. This smooths it
in city/victoria.js, moves the ends of side streets along with it, and lays the tar again in the squares of city/victoria/.
How wide the tar is, where a third lane runs and where there are lay-bys is in the tables of city/victoria-road.js, which
draws everything else on the road. Run it again after tools/city.py victoria. Running it twice does no harm: a line that is
smooth already stays as it is.
"""
import json, pathlib, re
import numpy as np
import shapely
from scipy.sparse import diags
from scipy.sparse.linalg import spsolve
from shapely import LineString, Polygon, box
from shapely.ops import unary_union

CITY = pathlib.Path(__file__).resolve().parent.parent / 'city'
AREAS, HERE = ('bakoven', 'victoria', 'llandudno'), 'victoria'
NAME, STEP = 'Victoria Road', 4
ROAD = 0  # the layer of tar in a square, see GROUND in index.html


def table(name):
    text = (CITY / 'victoria-road.js').read_text(encoding='utf8')
    return json.loads(re.search(r'^const ' + name + r'=(\[.*\])', text, re.M).group(1))


def read(file):
    head, body, tail = re.match(r'(CITY\.\w+\([^{]*)(\{.*\})(\);?\s*)$', file.read_text(encoding='utf8'), re.S).groups()
    return head, json.loads(body), tail


def write(file, head, data, tail):
    file.write_text(head + json.dumps(data, separators=(',', ':'), ensure_ascii=False) + tail, encoding='utf8')


def metres(p): return np.r_[0, np.hypot(*np.diff(p, axis=0).T).cumsum()]
def on(p, s, at): return np.stack([np.interp(at, s, p[:, 0]), np.interp(at, s, p[:, 1])], 1)
def ramp(rows, at, k=1): return np.interp(at, [r[0] for r in rows], [r[k] for r in rows])


def normals(p):  # towards the sea, which is on the right going south
    t = np.gradient(p, axis=0)
    return np.stack([-t[:, 1], t[:, 0]], 1) / np.hypot(*t.T)[:, None]


areas = {a: read(CITY / f'{a}.js') for a in AREAS}
# one row after the other from Bakoven to Suikerbossie, along the half that leads south where the road is split in two
chain, end, start = [], (-1039.3, 5345), 0
while (found := next(((a, i) for a in AREAS for i, r in enumerate(areas[a][1]['R']) if r[0] == NAME and (a, i) not in [c[:2] for c in chain]
                      and np.hypot(*np.subtract(r[2][0], end)) < 1.6), None)):
    a, i = found; line = np.array(areas[a][1]['R'][i][2], float)
    chain.append((a, i, start)); start += metres(line)[-1]; end = line[-1]

data = areas[HERE][1]
tar, beside = [], {row[5]: [] for row in table('LAYBYS') if row[5] != ROAD}
for a, i, start in chain:
    row = data['R'][i] if a == HERE else None
    if row is None or row[3]: continue  # the built-up ends and the split part keep the width of the map
    old = np.array(row[2], float); old = old[np.r_[True, np.hypot(*np.diff(old, axis=0).T) > .05]]
    s = metres(old)
    if not data.get('smooth'):
        at = np.linspace(0, s[-1], round(s[-1] / STEP) + 1); line = on(old, s, at)
        line += normals(line) * ramp(table('SHIFT'), at + start)[:, None]
        # the smoothest curve that stays by the mapped one: the bend changes only slowly from one point to the next
        n = len(line); D = diags([-1., 3., -3., 1.], [0, 1, 2, 3], shape=(n - 3, n)); hold = np.ones(n); hold[[0, 1, -2, -1]] = 1e4
        new = np.stack([spsolve((diags(hold) + 400 * D.T @ D).tocsc(), hold * line[:, k]) for k in (0, 1)], 1)
        print(NAME, round(start), 'to', round(start + s[-1]), 'm: at most', round(float(np.hypot(*(new - line).T).max()), 2), 'm from the map,', round(metres(new)[-1] - s[-1], 1), 'm longer')
        curve = LineString(new); keep = LineString(new).simplify(.02)
        # side streets that end on the road, or cross it, still meet it in a point that both have
        joints = {tuple(q) for area in areas.values() for r in area[1]['R'] if r is not row for q in map(tuple, r[2]) if q in {tuple(p) for p in row[2]}}
        moved, stops = {}, [curve.project(shapely.Point(q)) for q in keep.coords]
        for q in joints:
            d = curve.project(shapely.Point(q)); p = curve.interpolate(d); moved[q] = [round(p.x, 2), round(p.y, 2)]; stops.append(d)
        stops = sorted(stops); stops = [d for k, d in enumerate(stops) if not k or d - stops[k - 1] > .5]
        row[2] = [[round(p.x, 2), round(p.y, 2)] for p in map(curve.interpolate, stops)]
        for area in areas.values():
            for r in area[1]['R']:
                if r is not row: r[2] = [moved.get(tuple(q), q) for q in r[2]]
        row[1] = 11.5
    else: new = on(old, s, np.linspace(0, s[-1], round(s[-1] / STEP) + 1))
    at = metres(new) + start; n = normals(new)
    west, east = (new - n * ramp(table('WIDE'), at, 1)[:, None]), (new + n * ramp(table('WIDE'), at, 2)[:, None])
    tar += [Polygon([*west[k:k + 11], *east[k:k + 11][::-1]]).buffer(.01) for k in range(0, len(new) - 1, 10)]
    for a0, a1, out, fade, side, layer, *_ in table('LAYBYS'):  # beside the tar, widening and narrowing over `fade` metres
        k = (at > a0) & (at < a1)
        if k.sum() > 2:
            w = np.minimum(1, np.minimum(at[k] - a0, a1 - at[k]) / fade); w = w * w * (3 - 2 * w); edge = ramp(table('WIDE'), at[k], 2 if side > 0 else 1)
            inner, far = edge - .5, edge + np.maximum(0, out - edge) * w
            (tar if layer == ROAD else beside[layer]).append(Polygon([*(new[k] + side * n[k] * inner[:, None]), *(new[k] + side * n[k] * far[:, None])[::-1]]).buffer(.01))
tar = unary_union(tar); beside = {layer: unary_union(p) for layer, p in beside.items()}; paved = unary_union(list(beside.values()))
data['smooth'] = 1
for a in AREAS: write(CITY / f'{a}.js', *areas[a])


def solid(g): return [p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'Polygon' and p.area > .3]


def shape(layer):
    v, ix = layer
    return unary_union([p for t in range(0, len(ix), 3) if (p := Polygon([(v[2 * a] / 10, v[2 * a + 1] / 10) for a in ix[t:t + 3]])).area > 0]).buffer(0)


def pack(g):
    v, ix, seen = [], [], {}
    for p in solid(g):
        for t in shapely.constrained_delaunay_triangles(p.simplify(.05).segmentize(60)).geoms:
            for x, z in t.exterior.coords[:3]:
                q = (round(x * 10), round(z * 10))
                if q not in seen: seen[q] = len(v) // 2; v += q
                ix.append(seen[q])
    return [v, ix]


for file in sorted((CITY / HERE).glob('*.js')):
    i, j = map(int, file.stem.split('_')); square = box(i * 500, j * 500, i * 500 + 500, j * 500 + 500)
    road, stones = tar.intersection(square), paved.intersection(square)
    if road.area < 1: continue
    head, d, tail = read(file); g = d['ground']; was = shape(g[ROAD]); stones = stones.difference(road).difference(was)
    changed = 0
    for k in range(len(g)):
        if not g[k][1] and k != ROAD and k not in beside: continue
        old = shape(g[k]) if g[k][1] else Polygon()
        new = old.union(road) if k == ROAD else old.difference(road).difference(stones)
        if k in beside: new = new.union(stones.intersection(beside[k]))
        if new.symmetric_difference(old).area > .5: g[k] = pack(new); changed += 1
    write(file, head, d, tail)
    print(file.name, changed, 'layers laid again, tar', round(was.area), '->', round(shape(g[ROAD]).area), 'm2, lay-bys', round(stones.area))
