#!/usr/bin/env python3
"""Makes up the homes of an ordinary street, so that it looks lived in without anybody tracing it.

  python3 tools/homes.py            writes city/homes-data.js for the streets listed in STREETS

What is known is used as it is, and only the holes are filled in:
  known    the line of the street, the outlines of the buildings and swimming pools on the map (city/south.js, city/south/)
           the trees along the street, their places, heights and widths, from the canopy map (in the same tables)
           how high each building is, from Google Open Buildings 2.5D Temporal 2023, CC BY 4.0 (fetched once, see measure):
           one or two storeys, how steep the roof is, and which outlines are hardly there at all
  a hole   what no open source shows here. It is invented by rule from what such streets have in common: a wall, hedge
           or fence that closes every plot, a gate where the drive is, a small gate in line with the front door, a garage
           on the street where there is a small building for it, the shape and colour of roofs, and poles on the verge.
Places of note are never made up: this is for ordinary streets of homes only.
No two homes that can be seen together get the same roof, wall or boundary. The street looks like its suburb, but a
house here says nothing about the real one: no colours, gates or fences are copied, and nobody is given an electric fence.

city/homes.js draws the table. Needs shapely, numpy and rasterio.
"""
import collections, glob, json, math, os, random, sys
from shapely import affinity, transform
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union

HERE = os.path.dirname(os.path.abspath(__file__))
CITY = os.path.join(HERE, '..', 'city')
STREETS = [('south', 'Barmbeck Avenue', 'leafy', 3)]  # part of the map, street, manner, seed

KERB, SMALL, HOME = 3.5, 80, 85
CACHE = os.environ.get('HOMES_CACHE', '/tmp/homes')

# ---------------------------------------------------------------- the manner of a suburb
LEAFY = {
    'front': 6.3,  # from the middle of the street to the walls
    'walls': [0xf1eee7] * 5 + [0xe9e4d6, 0xe6dcc4, 0xdedad0, 0xd3d0c8, 0xe3d3bd, 0xc9c5ba],
    'homes': ['hip'] * 5 + ['gable'] * 3 + ['iron'] * 3 + ['double'] * 4 + ['flat'] * 3,
    'roofs': {'hip': [0x6a6864, 0x4c4648, 0x7f5140, 0x7a7266, 0x8d5f4c, 0xa3978a, 0x585c62, 0x6b5a4d],
              'gable': [0x4b4744, 0x55555a, 0x8a4f3d, 0x69766f, 0x7a7266],
              'iron': [0x587866, 0xaeb1ad, 0x77727a, 0x7a4a40, 0x4d5f6b, 0xc3c6c2],
              'double': [0x57483f, 0x646b74, 0x474648, 0x7f5140, 0x6d675e, 0x7c7f86],
              'flat': [0x8b8b85, 0x9aa7ab, 0x7f8184]},
    'edges': ['plain'] * 4 + ['piers'] * 4 + ['ivy'] * 4 + ['bars'] * 4 + ['hedge'] * 3 + ['topped'] * 3 + ['green bars'] * 2 + ['timber', 'brick', 'low'],
    'sides': ['panel'] * 5 + ['wall'] * 4 + ['fence'],
    'drives': [0x8d6f60, 0x9a958b, 0x8b5b48, 0xa7a39a, 0x6f6d6a, 0xb3aea3, 0x94786a],
    'verges': ['lawn'] * 4 + ['green'] * 5 + ['balls', 'gravel', 'gravel'],
}
MANNERS = {'leafy': LEAFY}
GATES = [('solid', 13), ('slats', 21), ('planks', 6), ('bars', 17)]
GATECOL = {13: [0xd8d6cf, 0x4b5258, 0xeceae4], 21: [0x6b5a48, 0x41474d, 0x5b3a2c, 0xaaa294], 6: [0xe8e6df, 0x4a5560, 0x6b5a48], 17: [0x23282a, 0x23282a, 0xe4e2da]}


def load(area):
    s = open(f'{CITY}/{area}.js').read()
    roads = json.JSONDecoder().raw_decode(s[s.index('{'):])[0]['R']
    rows, trees, pools = [], [], []
    for f in sorted(glob.glob(f'{CITY}/{area}/*.js')):
        t = open(f).read()
        d = json.loads(t[t.index('{'):t.rindex('}') + 1])
        rows += d.get('B', [])
        trees += [r for r in d.get('trees', []) if len(r) > 4]
        v, k = d['ground'][9]  # pools and hard courts
        pools += [Polygon([(v[2 * q] / 10, v[2 * q + 1] / 10) for q in k[i:i + 3]]) for i in range(0, len(k), 3)]
    return [(n, w, LineString(p)) for n, w, p, *_ in roads], rows, trees, pools


def measure(name, polys):
    """For each outline (in game metres) the height above ground that a quarter, half, three quarters and 95% of it stay
    under, and how surely there is a building. The raster reads up to 3 m high, see storeys in tools/green_point.py."""
    path = f'{CACHE}/{name}.json'
    if os.path.exists(path):
        return {int(k): v for k, v in json.load(open(path)).items()}
    import numpy as np, rasterio, urllib.request
    from rasterio.features import geometry_mask
    from rasterio.merge import merge
    from rasterio.warp import transform as warp
    os.environ.setdefault('GDAL_DISABLE_READDIR_ON_OPEN', 'EMPTY_DIR')
    if os.environ.get('SSL_CERT_FILE'):
        os.environ.setdefault('CURL_CA_BUNDLE', os.environ['SSL_CERT_FILE'])
    def utm(c):
        return np.c_[warp('EPSG:4326', 'EPSG:32734', 18.385 + c[:, 0] / 92400, -33.916 - c[:, 1] / 110920)]
    shapes = {i: transform(p, utm) for i, p in polys.items()}
    l, u, r, d = unary_union(list(shapes.values())).buffer(5).bounds
    api = 'https://storage.googleapis.com/storage/v1/b/open-buildings-temporal-data/o?prefix=v1/geotiffs/1dcc4_2023_06_30/&maxResults=1000&fields=items(name)'
    tiles = [rasterio.open('/vsicurl/https://storage.googleapis.com/open-buildings-temporal-data/' + i['name']) for i in json.load(urllib.request.urlopen(api))['items']]
    tiles = [s for s in tiles if s.crs.to_epsg() == 32734 and s.bounds.left < r and s.bounds.right > l and s.bounds.bottom < d and s.bounds.top > u]
    a, t = merge(tiles, bounds=(l, u, r, d), indexes=[2, 3])
    out = {}
    for i, p in shapes.items():
        core = p.buffer(-.7)
        m = geometry_mask([p if core.is_empty else core], a.shape[1:], t, invert=True)
        if m.any():
            out[i] = [round(float(v), 1) for v in np.percentile(a[0][m], [25, 50, 75, 95])] + [round(float(np.median(a[1][m])), 2)]
    os.makedirs(CACHE, exist_ok=True)
    json.dump(out, open(path, 'w'))
    return out


class Frame:
    """d along the street, q away from its middle, on one side of it (side is 1 or -1)."""
    def __init__(self, O, U, side):
        self.O, self.U, self.side = O, U, side

    def to(self, x, z):
        a, b = x - self.O[0], z - self.O[1]
        return a * self.U[0] + b * self.U[1], self.side * (b * self.U[0] - a * self.U[1])

    def out(self, d, q):
        o = q * self.side
        return self.O[0] + d * self.U[0] - o * self.U[1], self.O[1] + d * self.U[1] + o * self.U[0]

    def poly(self, ring):
        return Polygon([self.to(*p) for p in ring]).buffer(0)

    def rect(self, a, b, c, e):
        return [round(v, 2) for v in (a, b, *sorted((c * self.side, e * self.side)))]

    def face(self, way):  # 'f' towards the street, 'b' away from it
        return {'f': 'o-', 'b': 'o+'}[way] if self.side > 0 else {'f': 'o+', 'b': 'o-'}[way]


def span(p):
    return p.bounds[0], p.bounds[2]


def tilt(poly):
    """The direction most of the walls run in, as an angle from the street, at most 45 degrees."""
    s = c = 0
    ring = list(poly.exterior.coords)
    for (a, b), (e, f) in zip(ring, ring[1:]):
        l, t = math.hypot(e - a, f - b), math.atan2(f - b, e - a) * 4
        s, c = s + l * math.sin(t), c + l * math.cos(t)
    t = math.atan2(s, c) / 4
    return 0 if abs(t) < math.radians(1.5) else t


def wings(poly, most=4):
    """The rectangles a house is made of: the biggest first, each adding something new."""
    def lines(vs):
        out = []
        for v in sorted(vs):
            if out and v - out[-1][-1] < 1.1:
                out[-1].append(v)
            else:
                out.append([v])
        return [sum(k) / len(k) for k in out]
    pts = list(poly.simplify(.4).exterior.coords)
    xs, ys = lines([p[0] for p in pts]), lines([p[1] for p in pts])
    n, m = len(xs) - 1, len(ys) - 1
    full = [[poly.contains(Point((xs[i] + xs[i + 1]) / 2, (ys[j] + ys[j + 1]) / 2)) for j in range(m)] for i in range(n)]
    if not any(map(any, full)):
        return [poly.bounds[0::2] + poly.bounds[1::2]]
    area = lambda i, j: (xs[i + 1] - xs[i]) * (ys[j + 1] - ys[j])
    left, out = {(i, j) for i in range(n) for j in range(m) if full[i][j]}, []
    total = sum(area(*k) for k in left)
    while left and len(out) < most:
        best = None
        for i in range(n):
            for k in range(i, n):
                for j in range(m):
                    for l in range(j, m):
                        cells = [(u, v) for u in range(i, k + 1) for v in range(j, l + 1)]
                        if all(full[u][v] for u, v in cells):
                            new, r = sum(area(*c) for c in cells if c in left), (xs[i], xs[k + 1], ys[j], ys[l + 1])
                            score = (new, (r[1] - r[0]) * (r[3] - r[2]))
                            if min(r[1] - r[0], r[3] - r[2]) > 1.8 and (not best or score > best[0]):
                                best = score, r, cells
        if not best or best[0][0] < max(5, total * .05):
            break
        out.append(best[1])
        left -= set(best[2])
    return out or [poly.bounds[0::2] + poly.bounds[1::2]]


class Street:
    def __init__(self, area, name, manner, seed):
        self.name, self.m, self.rnd, self.area = name, MANNERS[manner], random.Random(seed), area
        self.roads, self.rows, self.trees, self.pools = load(area)
        self.used = []  # what was given to whom: (x, z, kind, value)
        self.blocks, self.gone, self.poles, self.wires = [], [], [], []
        self.taken = set()

    def pick(self, kind, options, at, reach=62):
        """One of the options, but never what somebody near already has if there is another."""
        near = [v for x, z, k, v in self.used if k == kind and math.hypot(x - at[0], z - at[1]) < reach]
        options = list(options)
        fresh = [o for o in options if o not in near]
        if not fresh:
            count = collections.Counter(near)
            low = min(count[o] for o in options)
            fresh = [o for o in options if count[o] == low]
        v = self.rnd.choice(fresh)
        self.used.append((*at, kind, v))
        return v

    def build(self):
        line = next(l for n, _, l in self.roads if n == self.name)
        polys = [Polygon(r[2]).buffer(0) for r in self.rows]
        near = [i for i, p in enumerate(polys) if p.geom_type == 'Polygon' and not self.rows[i][3] and p.distance(line) < 60]
        self.tall = measure(self.name, {i: polys[i] for i in near})
        # outlines that the heights show nothing on: a shade net or a mistake, not a building
        ghosts = [i for i in near if polys[i].area < SMALL and i in self.tall and self.tall[i][2] < 1.6]
        for i in ghosts:
            self.leave(i)
        near = [i for i in near if i not in ghosts]
        self.trees = [t for t in self.trees if line.distance(Point(t[0], t[1])) < 60]
        self.pools = [p for p in self.pools if line.distance(p) < 60]
        others = [(w, l) for n, w, l in self.roads if n != self.name and l.distance(line) < 80]
        # a street that bends is one straight block after another
        pts = list(line.simplify(1.2).coords)
        print(self.name, [round(math.dist(a, b)) for a, b in zip(pts, pts[1:])])
        home = {}
        for i in near:
            c = polys[i].centroid
            home[i] = min(range(len(pts) - 1), key=lambda k: LineString(pts[k:k + 2]).distance(c))
        for k, (a, b) in enumerate(zip(pts, pts[1:])):
            L = math.dist(a, b)
            U = ((b[0] - a[0]) / L, (b[1] - a[1]) / L)
            block = {'O': [round(v, 2) for v in a], 'U': [round(v, 6) for v in U], 'length': round(L, 1), 'zones': [], 'houses': [], 'lines': [], 'paved': [], 'beds': [], 'balls': [], 'pools': [], 'trees': [], 'gravel': []}
            for side in (-1, 1):
                f = Frame(a, U, side)
                self.side_of_block(block, f, L, {i: f.poly(self.rows[i][2]) for i in near if home[i] == k or polys[i].distance(LineString((a, b))) < 45}, [i for i in near if home[i] == k], others)
            self.blocks.append(block)
        self.put_poles(line)
        return {'name': self.name, 'area': self.area, 'length': round(line.length), 'blocks': self.blocks, 'gone': self.gone, 'poles': self.poles, 'wires': self.wires}

    def leave(self, i):
        """The outline gives way to what this file draws."""
        c = Polygon(self.rows[i][2]).centroid
        self.taken.add(i)
        self.gone.append([round(c.x, 1), round(c.y, 1)])

    def verge(self, f, low, high):
        """The trees along the street that the canopy map shows: [d, height, width]. Peaks of one crown count once."""
        out = []
        for x, z, _, h, w, *_ in sorted(self.trees, key=lambda t: -t[3]):
            d, q = f.to(x, z)
            if low < d < high and KERB < q < self.m['front'] + 1 and all(abs(d - e[0]) > max(3.4, .42 * (w + e[2])) for e in out):
                out.append([d, h, w])
        return out

    # ------------------------------------------------------------ one side of one block
    def side_of_block(self, block, f, L, shapes, mine, others):
        r, F = self.rnd, self.m['front']
        shapes = {i: p for i, p in shapes.items() if p.geom_type == 'Polygon' and p.centroid.y > 0}
        roads = unary_union([LineString([f.to(*p) for p in l.coords]).buffer(w / 2 + 2.5, cap_style=2, join_style=2) for w, l in others])
        def edge(q, way):  # how far the block reaches along the street at this depth
            d = L / 2
            while -14 < d < L + 14 and not roads.contains(Point(d, q)):
                d += way * .1
            return round(d, 2) if -14 < d < L + 14 else None
        ends = [(edge(F, -1), edge(F + 2.6, -1)), (edge(F, 1), edge(F + 2.6, 1))]
        if any(v is None for e in ends for v in e):
            print('  no end to a block of', self.name, ends)
            ends = [tuple(max(0, v) if v is not None else 0 for v in ends[0]), tuple(v if v is not None else L for v in ends[1])]
        low, high = ends[0][0] , ends[1][0]
        inside = lambda p: low - 3 < p.centroid.x < high + 3
        shapes = {i: p for i, p in shapes.items() if inside(p)}
        mine = [i for i in mine if i in shapes and i not in self.taken]
        # the homes that face the street: nothing bigger stands before them
        big = sorted((i for i in mine if shapes[i].area > HOME and shapes[i].bounds[1] < 34), key=lambda i: shapes[i].bounds[1])
        row = []
        for i in big:
            a, b = span(shapes[i])
            if all(min(b, span(shapes[j])[1]) - max(a, span(shapes[j])[0]) < .45 * min(b - a, span(shapes[j])[1] - span(shapes[j])[0]) for j in row):
                row.append(i)
        row.sort(key=lambda i: shapes[i].centroid.x)
        # two outlines that touch are one house if one of them is small
        groups = []
        for i in row:
            if groups and shapes[groups[-1][-1]].distance(shapes[i]) < .4 and min(shapes[i].area, shapes[groups[-1][-1]].area) < 130:
                groups[-1].append(i)
            else:
                groups.append([i])
        if not groups:
            return
        everything = [p.bounds for p in shapes.values() if p.bounds[1] < 30]
        cuts = []
        for g, h in zip(groups, groups[1:]):
            a, b = max(shapes[i].centroid.x for i in g), min(shapes[i].centroid.x for i in h)
            busy, free, at = sorted((q[0], q[2]) for q in everything if q[2] > a and q[0] < b), [], a
            for u, v in busy:
                if u > at:
                    free.append((at, u))
                at = max(at, v)
            if free:
                u, v = max(free, key=lambda e: e[1] - e[0])
                cuts.append((u + v) / 2)
            else:
                cuts.append((max(shapes[i].bounds[2] for i in g) + min(shapes[i].bounds[0] for i in h)) / 2)
        plots = [[u, v] for u, v in zip([low, *cuts], [*cuts, high])]
        solids, backs, fronts = [], [], []
        verge = self.verge(f, low + .8, high - .8)
        self.stems = [t[0] for t in verge]
        for n, (g, (d0, d1)) in enumerate(zip(groups, plots)):
            corner = (n == 0, n == len(groups) - 1)
            extra = [i for i in mine if i not in g and i not in row and d0 < shapes[i].centroid.x < d1 and shapes[i].area < SMALL and shapes[i].bounds[1] < max(shapes[j].bounds[3] for j in g) + 5]
            deep = max(shapes[i].bounds[3] for i in g + extra)
            behind = [shapes[i].bounds[1] for i in shapes if i not in g + extra and shapes[i].bounds[2] > d0 and shapes[i].bounds[0] < d1 and shapes[i].bounds[1] > max(shapes[j].bounds[1] for j in g) + 3]
            back = deep + r.uniform(5, 9)
            if behind and min(behind) < back + 1:
                back = max(deep + .8, (deep + min(behind)) / 2)
            backs.append(round(min(back, 48), 2))
            made = self.plot(block, f, g, extra, shapes, d0, d1, backs[-1], ends, corner)
            solids += made['solid']
            fronts.append(made)
            for i in g + extra:
                self.leave(i)
        rest = [p for i, p in shapes.items() if i not in self.taken]
        # nothing is planted inside a house, on the drive of a neighbour or in a pool
        beds = []
        for q in block['beds']:
            if (q[2] + q[3]) * f.side < 0:
                beds.append(q)
                continue
            u, v = sorted((abs(q[2]), abs(q[3])))
            n = max(1, round((q[1] - q[0]) / 1.5))
            step, start = (q[1] - q[0]) / n, None
            for i in range(n + 1):
                a = q[0] + i * step
                ok = i < n and not any(box(a, u, a + step, v).intersects(s.buffer(q[4] * .5)) for s in solids + rest)
                if ok and start is None:
                    start = a
                if not ok and start is not None:
                    beds.append([round(start, 2), round(a, 2), *q[2:]])
                    start = None
        block['beds'] = beds
        block['balls'] = [k for k in block['balls'] if k[1] * f.side < 0 or not any(s.distance(Point(k[0], abs(k[1]))) < .8 for s in solids + rest)]
        walls = unary_union([s.buffer(-.12) for s in solids] + [p.buffer(.05) for p in rest])
        def run(points, style):  # a line that stops where a building closes it
            for piece in getattr(LineString(points).difference(walls), 'geoms', [LineString(points).difference(walls)]):
                if piece.length > .5:
                    c = [[round(x, 2), round(y * f.side, 2)] for x, y in piece.coords]
                    block['lines'].append([[*p, *style] for p in c[:-1]] + [c[-1]])
        for n, made in enumerate(fronts):
            d0, d1 = plots[n]
            chain, pieces = [], []
            for a, b, style in made['front']:  # a house that stands on the street closes the plot itself
                seg = LineString((a, b))
                if style[0] == 'gate' or not seg.intersects(walls):
                    pieces.append((a, b, style))
                else:
                    rest_ = seg.difference(walls)
                    pieces += [(*g.coords, style) for g in getattr(rest_, 'geoms', [rest_]) if g.length > .3]
            for a, b, style in pieces:
                style = [style[0], {**style[1], 'face': f.side}] if style[0] == 'hedge' or style[1].get('ivy') else style
                a, b = ([round(p[0], 2), round(p[1] * f.side, 2)] for p in (a, b))
                if chain and chain[-1] == a:
                    chain[-1] = [*a, *style]
                else:
                    chain = [[*a, *style]]
                    block['lines'].append(chain)
                chain.append(b)
            at = f.out((d0 + d1) / 2, F)
            sides = self.boundary(self.pick('side', self.m['sides'], at, 30), at, True)
            left = edge(backs[n], -1) if n == 0 else d0
            right = edge(backs[n], 1) if n == len(fronts) - 1 else d1
            left, right = (left if left is not None else d0), (right if right is not None else d1)
            if n == 0:
                run([(ends[0][1], F + 2.6), (left, backs[n])], [made['style'][0], {**made['style'][1], 'face': -f.side}])
            if n == len(fronts) - 1:
                run([(ends[1][1], F + 2.6), (right, backs[n])], [made['style'][0], {**made['style'][1], 'face': f.side}])
            else:
                run([(d1, F), (d1, max(backs[n], backs[n + 1]))], sides)
            run([(left, backs[n]), (right, backs[n])], sides)
        block['zones'].append(f.rect(low - 3, high + 3, KERB + .3, max(backs) + 1.5))
        # the trees along the street stand where the canopy map has them, or at the edge of a drive that has to pass there
        shut = [(a, b) for m in fronts for a, b in m['gaps']]
        for d, h, w in verge:
            for a, b in shut:
                if a - .8 < d < b + .8:
                    d = a - .8 if d < (a + b) / 2 else b + .8
            if all(d <= a - .79 or d >= b + .79 for a, b in shut) and low < d < high and not any(s.distance(Point(d, 4.75)) < .8 for s in solids + rest):
                kind = 'plane' if h > 11 else 'broad' if h > 7.5 else 'young'
                block['trees'].append([round(d, 1), round(4.75 * f.side, 2), kind, round(h, 1), round(min(max(w, h * .55), h * 1.05), 1), round(-f.side * r.uniform(-.2, .5) * h / 10, 1)])

    # ------------------------------------------------------------ boundaries
    def boundary(self, kind, at, side=False):
        r, c = self.rnd, None
        white = [0xf1eee7, 0xf1eee7, 0xe9e4d6, 0xdedad0, 0xcfccc3, 0xe3d3bd]
        h = round(r.uniform(1.75, 2.2), 2)
        if side:
            return {'panel': ['panel', {'h': 1.8}], 'wall': ['wall', {'h': round(r.uniform(1.8, 2), 2)}], 'fence': ['fence', {'h': 1.75, 'col': 0x6b5a48}]}[kind]
        c = self.pick('wall colour', white, at, 40)
        return {
            'plain': ['wall', {'h': h, 'col': c}],
            'piers': ['wall', {'h': h, 'col': c, 'piers': round(r.uniform(3.4, 5.4), 1)}],
            'ivy': ['wall', {'h': h, 'col': c, 'ivy': round(h - r.uniform(.1, .7), 2)}],
            'bars': ['bars', {'h': h, 'foot': round(r.uniform(.6, 1.1), 2), 'col': r.choice([0x23282a, 0x23282a, 0x41474d]), 'wall': c, 'piers': round(r.uniform(2.6, 4.6), 1)}],
            'green bars': ['bars', {'h': 1.9, 'ivy': 1.85}],
            'hedge': ['hedge', {'h': round(r.uniform(2, 2.9), 2), 't': 1.2}],
            'topped': ['wall', {'h': round(h - .3, 2), 'col': c, 'top': round(r.uniform(.5, 1.1), 2), 'wide': round(r.uniform(.9, 1.3), 2)}],
            'low': ['wall', {'h': 1.2, 'col': c, 'top': .7, 'wide': 1}],
            'timber': ['fence', {'h': h, 'col': 0x7a6a58}],
            'brick': ['wall', {'h': h, 'brick': 1, 'col': 0xb39a86, 'cap': 0xb39a86}],
        }[kind]

    # ------------------------------------------------------------ one plot
    def plot(self, block, f, main, extra, shapes, d0, d1, back, ends, corner):
        r, F, m = self.rnd, self.m['front'], self.m
        at = f.out((d0 + d1) / 2, F + 8)
        house, solid, door = self.house(f, main, shapes, d0, d1, back)
        block['houses'].append(house)
        body = unary_union(solid)
        gates, gaps = [], []  # openings in the front: [from, to, depth, style or None for a garage]
        drive = self.pick('drive', m['drives'], at, 45)
        roof = house['wings'][0].get('col', 0x6a6864)
        paint = house['wings'][0]['wall']
        solidfront = [round(d0 + .8, 2), round(d1 - .8, 2)]
        if corner[0]:
            solidfront[0] = d0 + 3.4
        if corner[1]:
            solidfront[1] = d1 - 3.4
        # the small buildings of the plot: a garage if it is near the street, or else a cottage or a store
        garage = None
        for i in sorted(extra, key=lambda i: shapes[i].bounds[1]):
            tall, p = self.tall.get(i), shapes[i]
            a, c, b, e = p.minimum_rotated_rectangle.bounds if tilt(p) == 0 else p.buffer(-.2).bounds
            shed = tall and tall[4] < .3 and tall[2] <= 3  # low and hard to see: a roof on posts
            if not garage and not shed and 14 < p.area < SMALL and c < F + 8 and b - a > 2.9 and a > solidfront[0] and b < solidfront[1] and not (box(a, 3, b, c - .2).intersects(body)):
                if c < F + 1.1:
                    c = max(KERB + 1.5, min(c, F))
                garage = self.garage(block, f, a, b, c, max(e, c + 4.8), paint, roof)
                solid.append(box(a, c, b, max(e, c + 4.8)))
            else:
                t = tilt(p)
                w = wings(affinity.rotate(p, -t, origin=p.centroid, use_radians=True), 2)
                h = {'O': None, 'U': None, 'wings': []}
                hh = round(r.uniform(2.5, 2.9), 2)
                g, turn = self.frame_of(f, p, t)
                pitched = p.area > 24 and r.random() < .4
                for q in w:
                    rr = [q[0] - p.centroid.x, q[1] - p.centroid.x, q[2] - p.centroid.y, q[3] - p.centroid.y]
                    wing = {'r': g.rect(*rr), 'h': hh, 'roof': 'hip' if pitched else 'flat', 'wall': paint, 'col': roof if pitched else 0x9aa7ab}
                    if not pitched:
                        wing['rim'] = r.choice([0, .3])
                    if p.area < 24:
                        wing['win'] = 0
                    if shed:
                        wing = {'r': wing['r'], 'h': 2.4, 'post': 1, 'col': 0x9aa7ab, 'wall': paint}
                    h['wings'].append(wing)
                    if not shed:
                        solid.append(affinity.rotate(box(q[0], q[2], q[1], q[3]), t, origin=p.centroid, use_radians=True))
                h.update(turn)
                block['houses'].append(h)
        front = min(s.bounds[1] for s in solid if s is not None) if solid else F + 5
        hb = body.bounds
        wide = lambda a, b: a > solidfront[0] and b < solidfront[1]
        setback = hb[1] - F
        carport = None
        if garage:
            a, b, c = garage
            if c > F + 1.1:
                gates.append([a + .1, b - .1, 'drive'])
                block['paved'].append(f.rect(a, b, KERB + .1, c) + [drive])
            else:
                gates.append([a, b, 'garage', c])
                block['paved'].append(f.rect(a, b, KERB + .1, c) + [drive])
        else:
            # a new garage in the wall where there is room before the house, or a drive beside the house, or a yard in front
            left, right = hb[0] - solidfront[0], solidfront[1] - hb[2]
            ways = []
            if max(left, right) > 3.2:
                ways += ['beside'] * 3
            if setback > 8.4 and solidfront[1] - solidfront[0] > 13:
                ways += ['new'] * 3
            if setback > 5.2 and solidfront[1] - solidfront[0] > 11:
                ways += ['yard']
            way = r.choice(ways) if ways else None
            stems = lambda a, w: sum(a - .8 < d < a + w + .8 for d in self.stems)
            atleft = left > right if way == 'beside' else (door[0] - solidfront[0] > solidfront[1] - door[0])
            if way == 'beside':
                w = min(max(left, right) - .4, r.uniform(3, 3.6))
                a = solidfront[0] + .1 if atleft else solidfront[1] - .1 - w
                room_ = max(left, right) - .4 - w  # the drive moves over for a tree, not the tree for the drive
                a = min((a + (1 if atleft else -1) * room_ * k / 8 for k in range(9)), key=lambda x: (stems(x, w), abs(x - a - (.7 if atleft else -.7) * (room_ > 1.6))))
                deep = min(back - 1, hb[1] + r.uniform(5, 9))
                lane = box(a, F, a + w, deep)
                for s in solid[1:]:
                    if s.intersects(lane):
                        deep = min(deep, s.bounds[1] - .3)
                if deep > F + 4:
                    gates.append([a, a + w, 'drive'])
                    block['paved'].append(f.rect(a, a + w, KERB + .1, deep) + [drive])
                    if r.random() < .5 and deep - hb[1] > 4.5:
                        block['houses'].append({'O': block['O'], 'U': block['U'], 'wings': [{'r': f.rect(a - .1, a + w + .1, deep - 5, deep), 'h': 2.5, 'post': 1, 'col': r.choice([0xe9e7e0, 0x8b8b85]), **({'slats': 1} if r.random() < .5 else {})}]})
            elif way == 'new':
                w = r.choice([3.4, 5.8, 6.2])
                places = [solidfront[0] + r.uniform(.2, 1.2), solidfront[1] - r.uniform(.2, 1.2) - w]
                a = min(places, key=lambda x: (stems(x, w), x != places[0 if atleft else 1]))
                atleft = a == places[0]
                c = F + r.choice([0, 0, r.uniform(.3, .9)])
                garage = self.garage(block, f, a, a + w, F, F + r.uniform(5.6, 6.2), paint, roof)
                solid.append(box(a, F, a + w, F + 5.7))
                gates.append([a, a + w, 'garage', F])
                block['paved'].append(f.rect(a, a + w, KERB + .1, F) + [drive])
            elif way == 'yard':
                w = r.uniform(3.4, 4.4)
                places = [solidfront[0] + .6, solidfront[1] - .6 - w]
                a = min(places, key=lambda x: (stems(x, w), x != places[0 if atleft else 1]))
                atleft = a == places[0]
                gates.append([a, a + w, 'drive'])
                block['paved'].append(f.rect(a, a + w, KERB + .1, F) + [drive])
                block['paved'].append(f.rect(a, a + w + 2.4 if atleft else a + w, F, hb[1] - 1.1) + [drive] if atleft else f.rect(a - 2.4, a + w, F, hb[1] - 1.1) + [drive])
        # the way to the front door
        path = r.choice([0xc9c2b4, 0xa98f72, 0xb9b2a5, 0xa7a39a, 0x8d6f60])
        want, g = door[0], None
        clear = lambda d: solidfront[0] + .6 < d < solidfront[1] - .6 and all(d + .95 < a or d - .95 > b for a, b, *_ in gates) and all(abs(d - e) > 1.1 for e in self.stems) and not any(s.intersects(box(d - .6, F, d + .6, door[1] - 1.4)) for s in solid)
        for k in range(0, 80):
            for e in (1, -1):
                if g is None and clear(want + e * k * .25):
                    g = want + e * k * .25
        if g is not None:
            gates.append([g - .5, g + .5, 'door'])
            if abs(g - want) < .3:
                block['paved'].append(f.rect(g - .5, g + .5, KERB + .1, max(F + .5, door[1] - .9)) + [path])
            else:
                turn = max(F + 1.2, door[1] - 2)
                block['paved'].append(f.rect(g - .5, g + .5, KERB + .1, turn) + [path])
                block['paved'].append(f.rect(min(g, want) - .5, max(g, want) + .5, turn - 1, turn) + [path])
                block['paved'].append(f.rect(want - .5, want + .5, turn, max(turn + .3, door[1] - .9)) + [path])
        # the boundary along the street
        kind = self.pick('edge', m['edges'], at)
        style = self.boundary(kind, at)
        h = max(1.7, style[1].get('h', 1.8))
        pier = style[1].get('wall', style[1].get('col', 0xf1eee7)) if kind not in ('hedge', 'green bars', 'timber') else r.choice([0xf1eee7, None])
        if kind == 'hedge':
            h = 1.9
        gname, gtype = self.pick('gate', GATES, at, 40)
        gcol = self.rnd.choice(GATECOL[gtype])
        def gate(small):
            k = {'h': round(h - (.05 if small else 0), 2), 'type': (gtype if not small or r.random() < .6 else r.choice([17, 7])), 'col': gcol}
            if pier is None:
                k['post'] = 0x3a3f40
            else:
                k['pier'] = pier
            if kind == 'brick':
                k['brick'] = 1
            return ['gate', k]
        run, now = [], [d0, F]
        if corner[0]:
            now = [ends[0][1], F + 2.6]
            run.append((now, [d0 + 2.6, F], style))
            now = [d0 + 2.6, F]
        last = [d1 - 2.6, F] if corner[1] else [d1, F]
        for a, b, what, *deep in sorted(gates):
            step = lambda p: run.append((now, p, style)) if math.dist(now, p) > .02 else None
            if what == 'garage':
                step([a, F])
                now = [b, F]
            else:
                recess = 1.2 if what == 'drive' and setback > 6 and r.random() < .35 else 0
                step([a, F])
                if recess:
                    run += [([a, F], [a, F + recess], style), ([a, F + recess], [b, F + recess], gate(0)), ([b, F + recess], [b, F], style)]
                else:
                    run.append(([a, F], [b, F], gate(what == 'door')))
                now = [b, F]
        run.append((now, last, style))
        if corner[1]:
            run.append((last, [ends[1][1], F + 2.6], style))
        gaps = [(a, b) for a, b, *_ in gates]
        # what grows on both sides of the wall
        verge = self.pick('verge', m['verges'], at, 40)
        a, b = d0 + (3 if corner[0] else .3), d1 - (3 if corner[1] else .3)
        if verge == 'gravel':
            block['gravel'].append(f.rect(a, b, KERB + .15, F - .15) + [r.choice([0xb8ab95, 0xa59c8c, 0xc2b8a4])])
        if verge in ('green', 'balls') and b - a > 2:
            block['beds'].append(f.rect(a, b, F - (1.3 if verge == 'green' else .8), F - .25) + [round(r.uniform(.45, .8), 2), r.choice([0, 1, 2, 3])])
        if verge == 'balls':
            d = a + 1
            while d < b - 1:
                if all(d + 1 < u or d - 1 > v for u, v in gaps):
                    block['balls'].append([round(d, 1), round((F - 1.1) * f.side, 2), round(r.uniform(.8, 1.3), 2)])
                d += r.uniform(1.8, 3)
        if setback > 2.9 and b - a > 2:
            t = min(setback - 1.9, r.uniform(.6, 1.1))
            size = round(r.uniform(.7, 1.25), 2)
            block['beds'].append(f.rect(a, b, F + .3 + size * .55, F + .6 + size * .55 + t) + [size, r.choice([0, 1, 2, 3])])
        if r.random() < .5:  # along the front of the house
            block['beds'].append(f.rect(hb[0], hb[2], hb[1] - .9, hb[1] - .25) + [round(r.uniform(.5, .8), 2), r.choice([0, 2, 3])])
        # a pool where there is room for one
        known = [q for q in self.pools if d0 < f.to(*q.centroid.coords[0])[0] < d1 and F < f.to(*q.centroid.coords[0])[1] < back]
        if not known and r.random() < .42:
            for _ in range(30):
                w, l = r.uniform(2.8, 4), r.uniform(5.5, 8)
                if r.random() < .5:
                    w, l = l, w
                x, y = r.uniform(d0 + 1.6, d1 - 1.6), r.uniform(F + 3, back - 1.6)
                p = box(x, y, x + w, y + l)
                paved = [box(q[0], min(abs(q[2]), abs(q[3])), q[1], max(abs(q[2]), abs(q[3]))) for q in block['paved'] if (q[2] + q[3]) * f.side > 0]
                if x + w < d1 - 1.6 and y + l < back - 1.6 and not any(p.buffer(1.2).intersects(s) for s in solid + paved):
                    block['pools'].append(f.rect(x, x + w, y, y + l) + ([1] if r.random() < .4 else []))
                    break
        return {'solid': solid, 'front': run, 'style': style, 'gaps': gaps}

    def frame_of(self, f, p, t):
        """The house's own directions: its middle and the way it is turned."""
        x, z = f.out(p.centroid.x, p.centroid.y)
        c, s = math.cos(t * f.side), math.sin(t * f.side)
        U = (f.U[0] * c - f.U[1] * s, f.U[0] * s + f.U[1] * c)
        g = Frame((x, z), U, f.side)
        return g, {'O': [round(x, 2), round(z, 2)], 'U': [round(v, 6) for v in U]}

    def garage(self, block, f, a, b, c, e, paint, roof):
        r, w = self.rnd, b - a
        col = self.pick('garage door', [0xeceae4, 0x4b5258, 0x6b4a34, 0xd2d3d1, 0x3a3d40, 0x59655f], f.out(a, c), 50)
        side, h = f.face('f'), round(r.uniform(2.7, 3.1), 2)
        doors = [[side, (a + b) / 2, min(w - .7, 4.9), 2.15, col]] if w < 5 or r.random() < .5 else [[side, a + w * k, min(2.5, w / 2 - .4), 2.15, col] for k in (.26, .74)]
        flat = r.random() < .68 or w > 7.5
        wing = {'r': f.rect(a, b, c, e), 'h': h, 'wall': paint, 'win': 0, 'doors': [[s, round(x, 2), round(v, 2), y, k] for s, x, v, y, k in doors]}
        wing.update({'roof': 'flat', 'rim': .3, 'col': 0x9aa19f} if flat else {'roof': r.choice(['hip', 'gable']), 'run': 'o', 'col': roof, 'over': .25})
        block['houses'].append({'O': block['O'], 'U': block['U'], 'wings': [wing]})
        return a, b, c

    # ------------------------------------------------------------ one house
    def house(self, f, ids, shapes, d0, d1, back):
        r, m, F = self.rnd, self.m, self.m['front']
        main = [shapes[i] for i in ids]
        tall = self.tall.get(max(ids, key=lambda i: shapes[i].area))
        # the raster reads the ridge of a house of one storey at 5 to 7 m and of two storeys at 8 or more
        double = tall[2] >= 7.5 if tall else r.random() < .25
        whole = unary_union([p.buffer(.25, join_style=2) for p in main]).buffer(-.25, join_style=2)
        if whole.geom_type != 'Polygon':
            whole = max(whole.geoms, key=lambda p: p.area)
        c, t = whole.centroid, tilt(whole)
        at = f.out(c.x, c.y)
        g, turn = self.frame_of(f, whole, t)
        flat = affinity.translate(affinity.rotate(whole, -t, origin=c, use_radians=True), -c.x, -c.y)
        rects = [list(q) for q in wings(flat)]
        kind = self.pick('home', [k for k in m['homes'] if k == 'flat' or (k == 'double') == double], at, 45)
        big = max(range(len(rects)), key=lambda i: (rects[i][1] - rects[i][0]) * (rects[i][3] - rects[i][2]))
        rects.insert(0, rects.pop(big))
        roof = self.pick('roof', m['roofs'][kind], at, 75)
        paint = self.pick('paint', m['walls'], at, 32)
        brick = kind in ('hip', 'gable') and r.random() < .1
        if brick:
            paint = 0xb39a86
        two = double
        h = round(r.uniform(5.3, 6.1), 2) if two else round(r.uniform(3, 3.7) if kind != 'iron' else r.uniform(3.4, 3.9), 2)
        pitch = {'hip': r.uniform(.5, .72), 'gable': r.uniform(.62, .95), 'iron': r.uniform(.4, .62), 'double': r.uniform(.42, .62), 'flat': 0}[kind]
        if tall and pitch:  # as steep as the measured height asks for
            across = min(rects[0][1] - rects[0][0], rects[0][3] - rects[0][2])
            pitch = max(.35, min(.9, (tall[3] - .4 - h) / (across / 2)))
        dark = 1 if kind == 'flat' or r.random() < .35 else 0
        bay = [round(r.uniform(2.7, 3.7), 1), round(r.uniform(.34, .56), 2), round(r.uniform(.75, 1), 2), round(r.uniform(2.15, 2.35), 2)]
        glass = [round(r.uniform(3.6, 4.6), 1), .8, .15, 2.5]
        base = {'wall': paint, **({'dark': 1} if dark else {}), **({'brick': 1} if brick else {})}
        out, tops = [], []
        def shape(q, first=False, low=False):
            u, v = q[1] - q[0], q[3] - q[2]
            thin = min(u, v)
            w = {'r': None, **base, 'win': bay}
            if kind == 'flat':
                w.update(h=h if first or not two or r.random() < .35 and not low else round(r.uniform(3, 3.4), 2), roof='flat', col=roof, win=glass if r.random() < .5 else bay)
                w['f'] = 2 if w['h'] > 4.5 else 1
            elif (low or two and not first and r.random() < .5) or thin < 3:
                w.update(h=round(r.uniform(2.7, 3.1), 2), f=1, roof='flat', rim=r.choice([0, .3]), col=0x9aa7ab, win=glass if r.random() < .5 else bay)
            else:
                w.update(h=h, f=2 if two else 1, roof='gable' if kind == 'gable' or kind == 'iron' and r.random() < .4 else 'hip', col=roof, pitch=round(min(pitch, 7.2 / thin), 2))
                if kind == 'iron':
                    w['tile'] = 21
                if w['roof'] == 'gable':
                    w['barge'] = 0x2e2b28 if dark else 0xf1eee6
            return w
        for i, q in enumerate(rects):
            w = shape(q, i == 0)
            w['q'] = q
            out.append(w)
        first = out[0]
        q = rects[0]
        room = c.y + min(x[2] for x in rects) - F  # between the wall on the street and the house
        # something that comes forward from a plain front
        free = lambda a, b, y: all(not (x[1] > a and x[0] < b and x[2] < y - .1) for x in rects)
        width = q[1] - q[0]
        bayat = None
        if kind != 'flat' and len(rects) < 4 and width > 9 and room > 3 and t == 0 and r.random() < .75:
            w, deep = r.uniform(3.6, min(5.4, width * .45)), r.uniform(.9, min(2.4, room - 1.8))
            places = [a for a in (q[0] + .3, q[1] - .3 - w, q[0] + r.uniform(.5, width - w - .5)) if free(a - .4, a + w + .4, q[2])]
            if places:
                a = r.choice(places)
                bayat = (a, a + w)
                x = [a, a + w, q[2] - deep, q[2] + min(3, (q[3] - q[2]) * .45)]
                out.append({'q': x, 'r': None, **base, 'win': bay, 'h': first['h'], 'f': first['f'], 'roof': 'gable' if r.random() < .7 else 'hip', 'run': 'o', 'col': roof, 'pitch': round(min(.95, pitch * 1.15), 2), **({'tile': 21} if kind == 'iron' else {}), **({'barge': 0x2e2b28 if dark else 0xf1eee6} if kind == 'gable' else {})})
        # a stoep under its own roof
        stoep = None
        if room > 4 and kind != 'flat' and width > 7 and r.random() < (.85 if kind == 'iron' else .4):
            a, b = q[0] + .2, q[1] - .2
            if bayat:
                a, b = max(((a, bayat[0]), (bayat[1], b)), key=lambda e: e[1] - e[0])
            deep = r.uniform(1.7, 2.4)
            if b - a > 3 and free(a, b, q[2]):
                stoep = (a, b, deep)
                out.append({'q': [a, b, q[2] - deep, q[2] + .05], 'r': None, 'wall': paint, 'h': 2.65, 'post': 1, 'col': roof if kind == 'iron' else 0xe9e7e0, **({'slats': 1} if r.random() < .3 else {})})
        # a room added at the back, often with a lot of glass
        if len(rects) < 3 and c.y + q[3] + 4.5 < back - 2 and r.random() < .6:
            w = r.uniform(4, min(8, width * .7))
            a = r.uniform(q[0], q[1] - w)
            out.append({'q': [a, a + w, q[3] - .3, q[3] + r.uniform(2.4, 3.6)], 'r': None, **base, 'h': 2.8, 'f': 1, 'roof': 'flat', 'rim': r.choice([0, .3]), 'col': 0x9aa7ab, 'win': glass})
        # the front door, on a wall that can be seen from the street and is not taken
        solid_ = [w['q'] for w in out if not w.get('post')]
        best = []
        for w in out:
            if w.get('post') or w.get('y'):
                continue
            u, v, y = w['q'][0], w['q'][1], w['q'][2]
            x = u + 1
            while x <= v - 1:
                if not any(z is not w['q'] and z[0] - .9 < x < z[1] + .9 and z[2] < y - .02 for z in solid_):
                    best.append((abs(y - q[2]) * .8 + abs(x - (u + v) / 2) * .25 + r.random() * 1.6 - (2 if stoep and stoep[0] < x < stoep[1] and w is first else 0), x, w))
                x += .5
        _, x, w = min(best, key=lambda e: e[0]) if best else (0, 0, first)
        w['front'] = [[g.face('f'), round(x, 2)]]
        y = w['q'][2]
        ct, st = math.cos(t), math.sin(t)
        door = (c.x + x * ct - y * st, c.y + x * st + y * ct)
        # chimneys and what lies on the roof
        stacks = []
        if kind != 'flat' and r.random() < .7:
            for _ in range(2 if r.random() < .3 else 1):
                a, b = r.uniform(q[0] + 1, q[1] - 1), r.uniform(q[2] + 1.5, q[3] - 1.5)
                rise = first.get('pitch', .5) * min(a - q[0], q[1] - a, b - q[2], q[3] - b)
                stacks.append([round(a, 1), round(b * f.side, 1), round(h + rise + r.uniform(.9, 1.5), 1), 0xb0705a if brick or r.random() < .2 else paint])
        if r.random() < .45 and min(width, q[3] - q[2]) > 7:
            u, v = r.uniform(2.4, 4.4), r.uniform(1.6, 2.2)
            if kind == 'flat':
                a, b = q[0] + 1.2, (q[2] + q[3]) / 2
            else:
                k = r.random() < .5
                a = (q[0] + q[1]) / 2 - u / 2 + r.uniform(-.8, .8)
                b = q[2] + .9 if k else q[3] - .9 - v
            half = min(width, q[3] - q[2]) / 2
            if width >= q[3] - q[2] or kind == 'flat':
                first['on'] = [[*g.rect(a, a + u, b, b + v), 'solar']]
        for w in out:
            w['r'] = g.rect(*w.pop('q'))
        solid = [affinity.translate(affinity.rotate(box(z[0], z[2], z[1], z[3]), t, origin=(0, 0), use_radians=True), c.x, c.y) for z in solid_]
        return {**turn, 'wings': out, **({'stacks': stacks} if stacks else {})}, [unary_union(solid)], door

    # ------------------------------------------------------------ poles and wires
    def put_poles(self, line):
        """Poles down one side of the street, where no gate is, and a wire from them to the houses."""
        r, spots, side = self.rnd, [], self.rnd.choice([-1, 1])
        for b in self.blocks:
            f = Frame(b['O'], b['U'], side)
            shut = [(q[0], q[1]) for q in b['paved'] if (q[2] + q[3]) * side > 0 and min(abs(q[2]), abs(q[3])) < 4]
            zone = next((z for z in b['zones'] if (z[2] + z[3]) * side > 0), None)
            if not zone:
                continue
            d = zone[0] + 5
            while d < zone[1] - 4:
                if all(d < a - .7 or d > c + .7 for a, c in shut) and all(abs(t[0] - d) > 2.2 or t[1] * side < 0 for t in b['trees']):
                    spots.append((f.out(d, KERB + .55), f))
                    d += r.uniform(26, 36)
                else:
                    d += .6
        for n, ((x, z), f) in enumerate(spots):
            face = math.atan2(-f.U[1] * -f.side, f.U[0] * -f.side)
            self.poles.append([round(x, 2), round(z, 2), round(r.uniform(7.6, 8.4), 1), int(r.random() < .35), int(n % 2 == 0), round(face, 3)])
            if n:
                self.wires.append([n - 1, n])
            homes = []
            for b in self.blocks:
                for h in b['houses']:
                    w = h['wings'][0]
                    if 'front' not in json.dumps(h):
                        continue
                    k = Frame(h['O'], h['U'], 1)
                    e = w['r']
                    corners = [k.out(p, q) for p in e[:2] for q in e[2:]]
                    near = min(corners, key=lambda c: math.dist(c, (x, z)))
                    homes.append((math.dist(near, (x, z)), near, w['h']))
            for dist, (a, c), h in sorted(homes)[:r.choice([1, 2, 2, 3])]:
                if dist < 32:
                    self.wires.append([n, [round(a, 1), round(c, 1), round(h - .1, 1)]])


def main():
    out = []
    for street in STREETS:
        t = Street(*street).build()
        out.append(t)
        print(' homes', sum('front"' in json.dumps(h) for b in t['blocks'] for h in b['houses']), 'buildings replaced', len(t['gone']), 'lines', sum(len(b['lines']) for b in t['blocks']), 'trees', sum(len(b['trees']) for b in t['blocks']), 'poles', len(t['poles']))
    with open(f'{CITY}/homes-data.js', 'w') as f:
        f.write('// Made by tools/homes.py. Streets whose homes are made up by rule: see there and city/homes.js.\nCITY.homes=[\n' + ',\n'.join(
            '{' + ',\n '.join(f'"{k}":' + ('[\n  ' + ',\n  '.join(json.dumps(b, separators=(',', ':')) for b in v) + ']' if k == 'blocks' else json.dumps(v, separators=(',', ':'))) for k, v in t.items()) + '}' for t in out) + ']\n')
    print(os.path.getsize(f'{CITY}/homes-data.js') // 1024, 'KB')


main()
