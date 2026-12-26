"""The strip between the two halves of a divided road, measured on aerial pictures and Street View.

    python3 tools/medians.py

tools/city.py gives both halves of such a road ten metres, three lanes, because the map does not say how wide they are, and so
hardly anything is left between them. For Paradise Road in Newlands this narrows both halves to their two lanes, lays the grass
strip with its noses and its gap at Fernwood Avenue, the pale gutters along the outer kerbs, the lane lines, the yellow edge
lines and the stop lines, and turns the traffic islands at its lower end into grass. Run it once after tools/city.py south and
tools/rivers.py. Running it again changes nothing. What stands along the road is in city/paradise-road.js.
"""
import json, math, os, re, sys
import numpy as np, shapely, shapely.ops
from shapely.geometry import LineString, Point, Polygon, box
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import green_point as gp
from green_point import lines, polys

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'city')
NAME, OLD, WIDE = 'Paradise Road', 10, 7.8
# Along the road from Union Avenue: how far the grass reaches to the north-east and to the south-west of the middle
GRASS = [[(21, -1, .4), (23, -2, 1), (28, -2.6, 1.2), (60, -2.9, 1.5), (120, -2.6, 1.5), (175, -2.8, 1.3), (240, -2.2, 1.4), (300, -2, 1.5), (360, -2, 1.9), (430, -2, 1.6), (466, -1.9, 1.5), (471, -1.5, 1.1), (473, -.8, .4)],
         [(497, -1.2, -.4), (499, -1.7, .1), (504, -2.1, .6), (520, -2.6, 1.2), (560, -3.3, 1.5), (590, -3.8, 2.8), (620, -4, 3.4), (625, -3.4, 2.8), (627, -2, 1.4)]]
SLIP = 7               # the short lane from the top of the road into the lower part of it
LOW_ROAD = 'Upper Paradise Road'  # it ends beside the road, a step lower, and leaves room for a pavement with a railing
SPLITTER = [(6395.5, 7203), (6397, 7202.6), (6411.6, 7215.4), (6411, 7216.2)]
ISLANDS = box(6326, 7134, 6392, 7230)  # what lies between tar in here is grass
TAR, BRICK, PAVEMENT, GRASSY, GUTTER = 0, 1, 4, 7, 14


def read(f):
    text = open(f, encoding='utf8').read(); at = text.index('{'); data, end = json.JSONDecoder().raw_decode(text, at)
    return text[:at], data, text[end:]


def write(f, head, data, tail): open(f, 'w', encoding='utf8').write(head + json.dumps(data, separators=(',', ':'), ensure_ascii=False) + tail)


def even(p, step):
    l = LineString(p); return [l.interpolate(t).coords[0] for t in np.arange(0, l.length, step)]


def aside(p, d, ease=10):
    """The line d further to the left of the way it runs, with its ends where they were."""
    L = [0]
    for a, b in zip(p, p[1:]): L.append(L[-1] + math.dist(a, b))
    out = []
    for i, q in enumerate(p):
        a, b = p[max(0, i - 1)], p[min(len(p) - 1, i + 1)]; l = math.dist(a, b); k = d * min(1, L[i] / ease, (L[-1] - L[i]) / ease)
        out.append([round(q[0] + (b[1] - a[1]) / l * k, 1), round(q[1] - (b[0] - a[0]) / l * k, 1)])
    return out


class Middle:
    """Places along the middle of the road: s metres from Union Avenue, d to the south-west."""
    def __init__(self, down, up):
        other = LineString(up); self.p, self.gap = [], []
        for q in even(down, 2):
            o = other.interpolate(other.project(Point(q))); self.p.append(((q[0] + o.x) / 2, (q[1] + o.y) / 2)); self.gap.append(math.dist(q, (o.x, o.y)))
        self.s = [0]
        for a, b in zip(self.p, self.p[1:]): self.s.append(self.s[-1] + math.dist(a, b))
        self.line, self.L = LineString(self.p), self.s[-1]
        x, z = np.array(self.p).T; k = np.ones(5) / 5; e = np.pad(np.gradient(x), 2, 'edge'), np.pad(np.gradient(z), 2, 'edge')
        t = np.array([np.convolve(v, k, 'valid') for v in e]); self.t = t / np.hypot(*t)

    def frame(self, s):
        q = self.line.interpolate(s); u = [np.interp(s, self.s, v) for v in self.t]; l = math.hypot(*u)
        return q.x, q.y, u[0] / l, u[1] / l

    def at(self, s, d):
        x, z, u, v = self.frame(s); return x - v * d, z + u * d

    def edge(self, s): return np.interp(s, self.s, self.gap) / 2 + OLD / 2  # the outer kerb

    def calm(self, s): return np.mean([self.edge(s + k) for k in range(-12, 13, 3)])  # the same without its small jumps, for the lines beside it

    def back(self, x, z):
        s = self.line.project(Point(x, z)); X, Z, u, v = self.frame(s); return s, (x - X) * -v + (z - Z) * u

    def band(self, a, b, lo, hi, step=2):
        S = [*np.arange(a, b, step), b]; return Polygon([self.at(s, lo(s)) for s in S] + [self.at(s, hi(s)) for s in S[::-1]]).buffer(0)


def main():
    f = f'{OUT}/south.js'; head, area, tail = read(f)
    halves = [r for r in area['R'] if r[0] == NAME and r[3] and len(r[2]) > 30]
    if any(r[1] != OLD for r in halves): return print(NAME, 'is done already')
    down = next(r for r in halves if r[2][0][1] < 6760); up = next(r for r in halves if r is not down)
    M = Middle(down[2], up[2]); tarmac = lambda r, w=None: LineString(r[2]).buffer((w or r[1]) / 2, quad_segs=4)
    slip = next(r for r in area['R'] if r[0] == NAME and r[1] == OLD and r[2][0] == [6315.7, 7187.9])
    rest = shapely.union_all([tarmac(r) for r in area['R'] if r is not slip and tarmac(r).intersects(ISLANDS)])
    between = M.band(0, M.L, lambda s: -M.edge(s) + OLD / 2, lambda s: M.edge(s) - OLD / 2)
    grass = shapely.union_all([*[M.band(t[0][0], t[-1][0], lambda s, t=t: np.interp(s, *zip(*[(q[0], q[1]) for q in t])), lambda s, t=t: np.interp(s, *zip(*[(q[0], q[2]) for q in t])), .5) for t in GRASS], Polygon(SPLITTER)])
    lost = tarmac(slip).difference(tarmac(slip, SLIP)).difference(rest).intersection(ISLANDS)
    grass = shapely.union_all([grass, lost])
    crossings = [(-1, 410, 424), (-1, 505, 660), (1, 471, 508), (0, -1, 24), (0, 636, 660)]  # no gutter or edge line in front of a side street
    shut = lambda s, e: any(k in (0, e) and a < s < b for k, a, b in crossings)
    runs = lambda e: [(a, b) for a, b in ((24, 410), (424, 505)) if e < 0] + [(a, b) for a, b in ((24, 471), (508, 636)) if e > 0]
    gutter = shapely.union_all([M.band(a, b, lambda s: min(e * M.edge(s), e * (M.edge(s) - .75)), lambda s: max(e * M.edge(s), e * (M.edge(s) - .75))) for e in (-1, 1) for a, b in runs(e)])

    # the streets: both halves move apart, and what ended on them comes along
    moved = {}
    for r in (down, up):
        new = aside(r[2], (OLD - WIDE) / 2); moved.update({tuple(a): b for a, b in zip(r[2], new)}); r[1], r[2] = WIDE, new
    slip[1] = SLIP
    for r in area['R']:
        if r is not down and r is not up: r[2] = [moved.get(tuple(q), q) for q in r[2]]

    low = next(r for r in area['R'] if r[0] == LOW_ROAD and r[2][-1] == [5926.9, 6882.9]); was = tarmac(low)
    a, b, c = low[2]; low[2] = [a, *[[round(float(v), 1) for v in M.at(*q)] for q in ((90, 17.4), (108, 16.4), (121, 16))]]
    path = was.union(tarmac(low)).buffer(1).intersection(M.band(60, 136, lambda s: M.edge(s), lambda s: 24)).difference(tarmac(low))

    # what is painted on them: place, direction, length, width, colour (1 is yellow), and that they are placed by hand
    marks, r3 = [], lambda v: round(float(v), 3)
    def paint(s, d, long, wide, colour=0, across=False):
        x, z = M.at(s, d); u, v = M.frame(s)[2:]; marks.append([r3(x), r3(z), r3(math.atan2(u, v) + (math.pi / 2 if across else 0)), long, wide, colour, 1])  # 1: placed by hand
    lane = lambda s, e: e * (M.calm(s) - WIDE / 2)
    for s in np.arange(27, 628, 6):
        for e in (-1, 1):
            if 474 < s < 502: continue
            for d in ([lane(s, e)] if e < 0 or s > 64 else [4.6, 7.6]): paint(s, d, 2, .11)
    for s in np.arange(26, 636, 4):
        for e in (-1, 1):
            if shut(s - 2, e) or shut(s + 2, e): continue
            (x, z), (u, v) = (M.at(t, e * (M.calm(t) - .95)) for t in (s - 2, s + 2))
            marks.append([r3((x + u) / 2), r3((z + v) / 2), r3(math.atan2(u - x, v - z)), r3(math.dist((x, z), (u, v)) + .02), .1, 1, 1])
    for s in np.arange(508, 592, 4): paint(s, -M.edge(s) + .35, 4.05, .11)
    for s, a, b, w in ((474.5, -9.6, -2, .3), (629.5, -10.8, -4, .3), (508.5, 1.4, 9.4, .3), (20, 1.8, 11, .3), (14, -11, 11, .12), (17, -11, 11, .12), (632, -9.8, 10.8, .12), (635, -9.6, 10.8, .12)): paint(s, (a + b) / 2, b - a, w, 0, True)

    sides = shapely.union_all([M.band(20, 636, lambda s: min(e * M.edge(s), e * (M.edge(s) + 3.2)), lambda s: max(e * M.edge(s), e * (M.edge(s) + 3.2))) for e in (-1, 1)])  # the pavements are tar
    zone = M.band(0, M.L, lambda s: -M.edge(s) - .5, lambda s: M.edge(s) + .5); wide = shapely.union_all([between, grass, gutter]).buffer(2); changed = 0
    tiles = {}
    for i, j in area['tiles']:
        cell = box(i * 500, j * 500, i * 500 + 500, j * 500 + 500)
        if cell.intersects(shapely.union_all([zone, ISLANDS])): tiles[i, j] = cell, *read(f'{OUT}/south/{i}_{j}.js')
    loose = lambda layer: [v / 10 for n in layer[1] for v in layer[0][2 * n:2 * n + 2]] if layer[1] else []
    shapes = lambda layer: shapely.polygons(np.array(loose(layer)).reshape(-1, 3, 2)) if layer[1] else np.array([])
    tar = shapely.union_all([gp.snap(shapely.union_all(shapes(t[2]['ground'][TAR]), grid_size=.1)) for t in tiles.values()], grid_size=.1)
    tar = gp.snap(shapely.union_all([tar, between.difference(grass)], grid_size=.1).difference(shapely.union_all([grass, path]), grid_size=.1))
    holes = [Polygon(h) for p in polys(tar.buffer(.15, join_style='mitre')) for h in p.interiors]
    green = shapely.union_all([grass, *[h.buffer(.15, join_style='mitre') for h in holes if ISLANDS.contains(h) and h.area > 20]])
    green = green.difference(tar); reach = shapely.union_all([between, green, lost, gutter, path]).buffer(.4)
    strip = shapely.union_all([grass.difference(lost).boundary]).buffer(.3)  # city/paradise-road.js draws these kerbs, higher and painted
    for (i, j), (cell, h, data, t) in tiles.items():
        g = data['ground']
        while len(g) <= GUTTER: g.append([[], []])
        lay = {TAR: between.difference(grass).difference(gutter), GRASSY: green, BRICK: path, GUTTER: gutter.intersection(tar), PAVEMENT: gp.snap(shapely.union_all(shapes(g[BRICK]), grid_size=.1)).intersection(sides).difference(shapely.union_all([tar, green, path, gutter]).buffer(.05))}; lay = {k: gp.snap(v.intersection(cell)) for k, v in lay.items()}; cut = shapely.union_all(list(lay.values())); shapely.prepare(cut)
        for k, layer in enumerate(g):
            if not layer[1]: continue
            tri = shapes(layer); hit = shapely.intersects(tri, cut)
            if not hit.any(): continue
            flat = np.array(loose(layer)).reshape(-1, 6); body = gp.snap(shapely.union_all(tri[hit], grid_size=.1))
            layer[:] = gp.packed([round(float(v), 1) for q in flat[~hit] for v in q] + gp.tris(body.difference(cut, grid_size=.1)))
        for k, p in lay.items(): g[k][:] = gp.packed(loose(g[k]) + gp.tris(p))
        kerbs = [l for c in data['curbs'] for l in lines(LineString(c).difference(reach)) if l.length > .5]
        kerbs += [l for p in polys(tar) for r in (p.exterior, *p.interiors) for l in lines(LineString(r.coords).simplify(.1).intersection(reach.difference(strip)).intersection(cell)) if l.length > .4]
        data['curbs'] = [[[round(x, 1), round(z, 1)] for x, z in l.coords] for m in lines(shapely.line_merge(shapely.MultiLineString(kerbs))) for l in (shapely.ops.substring(m, a, a + 40) for a in np.arange(0, m.length - .3, 40))]  # a kerb is drawn from where it begins, so none may be long
        def on(q, more=0):
            s, d = M.back(*q[:2]); return 1 < s < M.L - 6 and abs(d) < M.edge(s) + more
        mine = lambda q: cell.contains(Point(q[:2]))
        data['marks'] = [q for q in data.get('marks', []) if not on(q)] + [q for q in marks if mine(q)]
        data['trees'] = [q for q in data.get('trees', []) if not on(q)]
        write(f'{OUT}/south/{i}_{j}.js', h, data, t); changed += 1
    write(f, head, area, tail); print(changed, 'squares changed,', round(grass.area), 'm2 of grass strip,', len(marks), 'marks')


if __name__ == '__main__': main()
