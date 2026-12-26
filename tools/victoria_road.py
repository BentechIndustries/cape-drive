"""Victoria Road from Bakoven to the lights at Suikerbossie: draws its line in one smooth curve and lays its tar as wide as
the real road.

    python3 tools/victoria_road.py

The line of OpenStreetMap is a row of corners, which showed in the lane lines, the kerbs and the barrier. This smooths it
in the files of the areas it runs through, moves the ends of side streets along with it, and lays the tar again in their
squares. How wide the tar is, where a third lane runs, where there are lay-bys and how the old track above Llandudno runs is
in the tables of city/victoria-road.js, which draws everything else on the road. Run it again after tools/city.py for one of
those areas. Running it twice does no harm: a line that is smooth already stays as it is.
"""
import json, pathlib, re
import numpy as np
import shapely
from scipy.sparse import diags
from scipy.sparse.linalg import spsolve
from shapely import LineString, Point, Polygon, box
from shapely.ops import unary_union

CITY = pathlib.Path(__file__).resolve().parent.parent / 'city'
AREAS = [a for a in ('bakoven', 'victoria', 'llandudno', 'houtbay') if (CITY / f'{a}.js').exists()]
NAME, STEP, START, LIGHTS = 'Victoria Road', 4, (-1039.3, 5345), (-3232.4, 10858)
KEPT = 'bakoven'  # built up on both sides: there the road stays as the map has it
TAR, PAVEMENT, PALE, VELD = 0, 1, 4, 8  # layers of a square, see GROUND in index.html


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
def far(p, q): return float(np.hypot(*np.subtract(p, q)))
def spot(p): return [round(float(p[0]), 2), round(float(p[1]), 2)]


def normals(p):  # towards the sea, which is on the right going south
    t = np.gradient(p, axis=0)
    return np.stack([-t[:, 1], t[:, 0]], 1) / np.hypot(*t.T)[:, None]


areas = {a: read(CITY / f'{a}.js') for a in AREAS}
rows = {a: areas[a][1]['R'] for a in AREAS}

# one row after the other from Bakoven to the lights, along the half that leads south where the map has the road in two
chain, end = [], START
while far(end, LIGHTS) > 5:
    a, row = next((a, r) for a in AREAS for r in rows[a] if r[0] == NAME and not any(r is c for _, c in chain) and far(r[2][0], end) < 1.6)
    line = np.array(row[2], float); off = np.hypot(*(line - LIGHTS).T)
    k = int(off.argmin())
    if off[k] < 5 and k < len(line) - 1:  # it goes on beyond the lights: that part becomes a row of its own
        rows[a].append([row[0], row[1], row[2][k:], *row[3:]]); row[2] = row[2][:k + 1]
    chain.append((a, row)); end = row[2][-1]

# the bare ground that comes back where tar of the map goes: the old line, and the other half where there are two
old = [LineString(r[2]).buffer(r[1] / 2 + .7, cap_style='flat') for a, r in chain if a != KEPT]
whole = LineString([p for _, r in chain for p in r[2]])
for a in AREAS:
    for r in [r for r in rows[a] if r[0] == NAME and r[3] and not any(r is c for _, c in chain) and whole.distance(Point(r[2][len(r[2]) // 2])) < 12]:
        old.append(LineString(r[2]).buffer(r[1] / 2 + .7)); rows[a].remove(r)

# the whole line in points some four metres apart. seam: which of them are the ends of rows
points, hold, shift, seam, start = [], [], [], [0], 0
for a, r in chain:
    p = np.array(r[2], float); p = p[np.r_[True, np.hypot(*np.diff(p, axis=0).T) > .05]]; s = metres(p)
    done = a == KEPT or areas[a][1].get('smooth')
    at = s if a == KEPT else np.linspace(0, s[-1], round(s[-1] / STEP) + 1); k = 1 if points else 0
    points += [*on(p, s, at)[k:]]; hold += [1e4 if done else 1.] * (len(at) - k); shift += [*(0 * at if done else ramp(table('SHIFT'), at + start))[k:]]
    seam.append(len(points) - 1); start += s[-1]
line = np.array(points); line += normals(line) * np.array(shift)[:, None]; hold = np.array(hold); hold[-2:] = 1e4
# the smoothest curve that stays by the mapped one: the bend changes only slowly from one point to the next
k0 = seam[sum(a == KEPT for a, _ in chain)]; part = line[k0:]; n = len(part); D = diags([-1., 3., -3., 1.], [0, 1, 2, 3], shape=(n - 3, n)); w = hold[k0:]; w[:2] = 1e4
new = np.concatenate([line[:k0], np.stack([spsolve((diags(w) + 400 * D.T @ D).tocsc(), w * part[:, k]) for k in (0, 1)], 1)])
print(NAME, 'at most', round(float(np.hypot(*(new - line).T).max()), 2), 'm from the map,', round(metres(new)[-1] - start, 1), 'm longer')
curve, at, across = LineString(new), metres(new), normals(new)
place = lambda s, o: on(new, at, [s])[0] + o * on(across, at, [s])[0]

# side streets that end on the road, or cross it, still meet it in a point that both have
others = [r for a in AREAS for r in rows[a] if not any(r is c for _, c in chain)]
corners = {tuple(q) for _, r in chain for q in r[2]}; moved = {}
for q in {tuple(q) for r in others for q in r[2]} & corners:
    d = curve.project(Point(q)); moved[q] = (d, spot(curve.interpolate(d).coords[0]))
for r in others: r[2] = [moved[tuple(q)][1] if tuple(q) in moved else q for q in r[2]]
for (a, r), i, j in zip(chain, seam, seam[1:]):
    if a == KEPT: continue
    piece = LineString(new[i:j + 1]).simplify(.02); stops = sorted([curve.project(Point(q)) for q in piece.coords] + [d for d, _ in moved.values() if at[i] < d < at[j]])
    stops = [d for k, d in enumerate(stops) if not k or d - stops[k - 1] > .5]; r[2] = [spot(curve.interpolate(d).coords[0]) for d in stops]
    r[2][0], r[2][-1] = spot(new[i]), spot(new[j]); r[1] = 11.5; r[3] = 0; areas[a][1]['smooth'] = 1

# the old track above Llandudno, narrower than the map makes it, and joining the road where it really does
tar = []
for track in table('TRACKS'):
    p = [place(s, o) for s, o in track]; shape = LineString(p)
    row = min((r for r in others if not r[0]), key=lambda r: max(LineString(r[2]).distance(Point(q)) for q in p[2:-2]))
    old.append(LineString(row[2]).buffer(row[1] / 2 + .3)); own = LineString(row[2]); last = p[-1]
    rest = [q for q in row[2] if own.project(Point(q)) > own.project(Point(last)) + 2] if abs(track[-1][1]) > 5 else []
    row[2] = [spot(q) for q in p] + rest; row[1] = 4; tar.append(LineString(row[2]).buffer(2, join_style='round'))

laid = [a != KEPT for a, _ in chain].index(True); k0 = seam[laid]; road, n, s = new[k0:], across[k0:], at[k0:]
west, east = (road - n * ramp(table('WIDE'), s, 1)[:, None]), (road + n * ramp(table('WIDE'), s, 2)[:, None])
tar += [Polygon([*west[k:k + 11], *east[k:k + 11][::-1]]).buffer(.01) for k in range(0, len(road) - 1, 10)]
beside = {row[5]: [] for row in table('LAYBYS') if row[5] != TAR}
for a0, a1, out, fade, side, layer, *_ in table('LAYBYS'):  # beside the tar, widening and narrowing over `fade` metres
    k = (s > a0) & (s < a1); w = np.minimum(1, np.minimum(s[k] - a0, a1 - s[k]) / fade); w = w * w * (3 - 2 * w); edge = ramp(table('WIDE'), s[k], 2 if side > 0 else 1)
    inner, outer = edge - .5, edge + np.maximum(0, out - edge) * w
    (tar if layer == TAR else beside[layer]).append(Polygon([*(road[k] + side * n[k] * inner[:, None]), *(road[k] + side * n[k] * outer[:, None])[::-1]]).buffer(.01))
tar = unary_union(tar); beside = {layer: unary_union(p) for layer, p in beside.items()}; paved = unary_union(list(beside.values()))


def strip(s0, s1, o0, o1):
    k = (at >= s0) & (at <= s1); return Polygon([*(new[k] + across[k] * o0), *(new[k] + across[k] * o1)[::-1]]).buffer(0)


# what goes: the old tar, and pavements and parking the map has where there is only grass. Other streets and the mouths stay
keep = unary_union([LineString(r[2]).buffer(r[1] / 2 + .3) for r in others if r[1] > 4] + [strip(*m) for m in table('MOUTHS')])
clear = unary_union([strip(*c) for c in table('CLEAR')]).difference(keep); gone = unary_union(old).difference(keep)
for a in AREAS: write(CITY / f'{a}.js', *areas[a])


def solid(g): return [p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'Polygon' and p.area > .3]


def shape(layer):
    v, ix = layer
    return unary_union([p for t in range(0, len(ix), 3) if (p := Polygon([(v[2 * a] / 10, v[2 * a + 1] / 10) for a in ix[t:t + 3]])).area > 0]).buffer(0) if ix else Polygon()


def pack(g):
    v, ix, seen = [], [], {}
    for p in solid(g):
        for t in shapely.constrained_delaunay_triangles(p.simplify(.05).segmentize(60)).geoms:
            for x, z in t.exterior.coords[:3]:
                q = (round(x * 10), round(z * 10))
                if q not in seen: seen[q] = len(v) // 2; v += q
                ix.append(seen[q])
    return [v, ix]


missing = tar
for a in AREAS:
    if a == KEPT: continue
    for file in sorted((CITY / a).glob('*.js')):
        i, j = map(int, file.stem.split('_')); square = box(i * 500, j * 500, i * 500 + 500, j * 500 + 500)
        if unary_union([tar, paved, gone, clear]).intersection(square).area < 1: continue
        head, d, tail = read(file); g = d['ground']; was = [shape(l) for l in g]
        cover = unary_union(was).buffer(1.5, join_style='mitre').buffer(-1.5, join_style='mitre').intersection(square)  # two areas can share a square
        if cover.area < 1: continue
        here = tar.intersection(cover); missing = missing.difference(cover.buffer(.1)); now = list(was)
        now[TAR] = was[TAR].difference(gone).union(here); stones = paved.intersection(cover).difference(now[TAR])
        for k in (PAVEMENT, PALE): now[k] = was[k].difference(clear)
        for k in range(1, len(g)): now[k] = now[k].difference(now[TAR]).difference(stones)
        for k in beside: now[k] = now[k].union(stones.intersection(beside[k]))
        now[VELD] = now[VELD].union(cover.intersection(unary_union([gone, clear])).difference(unary_union([p.buffer(.02) for k, p in enumerate(now) if k != VELD])))
        changed = [k for k in range(len(g)) if now[k].symmetric_difference(was[k]).area > .5]
        for k in changed: g[k] = pack(now[k])
        if d['curbs']: d['curbs'] = [[[round(x, 1), round(z, 1)] for x, z in l.coords] for p in d['curbs'] if len(p) > 1 for l in getattr(LineString(p).difference(clear), 'geoms', [LineString(p).difference(clear)]) if l.length > 1]
        write(file, head, d, tail)
        print(a, file.name, 'layers laid again:', changed, 'tar', round(was[TAR].area), '->', round(now[TAR].area), 'm2, lay-bys', round(stones.area))
if missing.area > 5: print('tar outside every square:', round(missing.area), 'm2 round', [round(v) for v in missing.bounds])
