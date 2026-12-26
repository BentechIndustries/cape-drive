#!/usr/bin/env python3
"""Makes up the homes of an ordinary street, so that it looks lived in without anybody tracing it.

  python3 tools/homes.py            for the streets listed in STREETS; run it again after tools/city.py
  python3 tools/homes.py 2          only for the second row of STREETS; what the others have made stays as it is
  python3 tools/homes.py "Albion Road" "White Road"   only for these

It adds the homes to the tables of the map squares they stand in (city/south/), so they arrive with the ground and the
trees, and lists the streets in city/homes-data.js.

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
house here says nothing about the real one, and nobody is given an electric fence.
Streets that somebody has compared with the real ones are the exception: tools/real_homes.py has the walls, gates, roofs and
colours of their plots, and the blocks of flats among the homes. Whatever it leaves out is made up like everywhere else.

city/homes.js draws the table. Needs shapely, numpy and rasterio.
"""
import collections, glob, json, math, os, random, re, sys
from shapely import STRtree, affinity, transform
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import nearest_points, unary_union
import real_homes as real

HERE = os.path.dirname(os.path.abspath(__file__))
CITY = os.path.join(HERE, '..', 'city')
# Part of the map, seed, streets by manner. The first in a list has first claim on the houses at its corners. A new suburb
# gets a row of its own, so that the streets above it stay as they are.
STREETS = [('south', 3, [
    ('leafy', ['Barmbeck Avenue', 'Ravensberg Avenue', 'Thibault Avenue', 'Avenue Grande', 'Lady Anne Avenue', 'Hiddingh Avenue', 'Broadway Avenue', 'Alster Avenue', 'Evergreen Avenue', 'Amhurst Avenue']),
    ('cottages', ['Paterson Street', 'Wheelan Street', 'Kildare Road', 'Wodin Road', 'Melba Road', 'Senan Street']),  # the lower end of Newlands
    ('bungalows', ['Akkerdal Avenue', 'Midwood Avenue', 'Heatherton Road', 'Mayfair Avenue', 'Chalfont Road', 'Hellenburgh Road', 'Middleton Road'])]),
    # Rondebosch: Victorian streets near Main Road, and the gardens east of the railway
    ('south', 11, [
        ('villas', ['Albion Road', 'White Road', 'Rouwkoop Road', 'Ednam Road', 'Harrow Road']),
        ('gardens', ['Silwood Road', 'Bonair Road', 'Canigou Avenue', 'Dumbarton Road', 'Argyle Road', 'Aberdeen Road', 'Sunnybrae Road'])]),
    # Milner Road along Rondebosch Common and on to Rosmead Avenue. city/milner-road.js has what stands along the Common
    ('east', 17, [('gardens', ['Milner Road'])]),
    ('south', 23, [('gardens', ['Milner Road'])])]
# Streets modelled on the real ones, and churches: [name or place, metres round it that stay free]
KEEP = [('Main Road', 40), ((7815, 5060), 60), ((8490, 5190), 60),
        ((9345, 4110), 130), ((9320, 4330), 130), ((9290, 4560), 130), ((9290, 4740), 125)]
HOMES = ('yes', 'house', 'residential', 'detached', 'semidetached_house', 'garage', 'garages', 'shed', 'hut')

CACHE = os.environ.get('HOMES_CACHE', '/tmp/homes')

# ---------------------------------------------------------------- the manner of a suburb
LEAFY = {
    'electric': .72,  # how many of the homes have an electric fence, always round the whole plot
    'small': 80, 'home': 85,  # smaller outlines are sheds and garages, larger ones homes
    'joined': 130,  # two outlines that touch are one house if one of them is smaller than this
    'pools': .42,
    'verge': 2.8,  # from the kerb to the walls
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
# rows of small old cottages close to the street: iron roofs, a stoep behind a low wall or a fence, painted walls
COTTAGES = {
    'electric': .3, 'small': 42, 'home': 45, 'joined': 44, 'pools': .08, 'verge': 1.9,
    'walls': [0xf4f1ea] * 5 + [0xe8dcc0, 0xc9d3cf, 0xb9c7d1, 0xe5cfc0, 0xd9c08f, 0xbcc6ae, 0x9fb0b8, 0xd7a48c, 0xcfcac0],
    'homes': ['iron'] * 9 + ['gable'] * 2 + ['hip'] * 2 + ['double'] * 4 + ['flat'],
    'roofs': {'hip': [0x6a6864, 0x7f5140, 0x585c62], 'gable': [0x4b4744, 0x7f5140, 0x69766f],
              'iron': [0x587866, 0xaeb1ad, 0x7a4a40, 0x4d5f6b, 0xc3c6c2, 0x8f3f35, 0x5d6468, 0x3f5a4c],
              'double': [0x5d6468, 0x7a4a40, 0xaeb1ad, 0x474648], 'flat': [0x8b8b85, 0x9aa7ab]},
    'edges': ['picket'] * 4 + ['small wall'] * 5 + ['small bars'] * 6 + ['plain'] * 2 + ['bars'] * 3 + ['piers'] * 2 + ['ivy', 'hedge', 'timber', 'brick'],
    'sides': ['wall'] * 5 + ['panel'] * 3 + ['fence'],
    'drives': LEAFY['drives'], 'verges': ['lawn'] * 2 + ['green'] * 2 + ['gravel'] * 3,
}
# family homes from between the wars: tiled hipped roofs in reds and browns, face brick, a neat garden behind a wall
BUNGALOWS = {
    'electric': .6, 'small': 70, 'home': 80, 'joined': 100, 'pools': .3, 'verge': 2.8,
    'walls': [0xf1eee7] * 3 + [0xe9dfc8, 0xe6d3b3, 0xd9c7a6, 0xe8e2d4, 0xcfc6b4, 0xe4d9cf],
    'homes': ['hip'] * 9 + ['gable'] * 4 + ['iron'] + ['double'] * 4 + ['flat'],
    'roofs': {'hip': [0xa3583f, 0x8d4a38, 0x9a6248, 0x7f5140, 0xb0694c, 0x6b5a4d, 0x7a4a40], 'gable': [0x8a4f3d, 0xa3583f, 0x6b5a4d],
              'iron': [0x7a4a40, 0x587866], 'double': [0x8d4a38, 0x7f5140, 0x6d675e, 0x9a6248], 'flat': [0x8b8b85]},
    'edges': ['bars'] * 6 + ['piers'] * 5 + ['plain'] * 4 + ['brick'] * 4 + ['small wall'] * 2 + ['small bars'] * 3 + ['topped', 'hedge', 'timber'],
    'sides': ['panel'] * 8 + ['wall'] * 3,
    'drives': LEAFY['drives'], 'verges': ['lawn'] * 7 + ['green'] * 2 + ['balls', 'gravel'],
    'brick': .35,
}
# Victorian and Edwardian houses on narrow plots: iron roofs in dark greens, reds and greys, gables, a stoep, a low wall with
# railings or a hedge, and creepers
VILLAS = {
    'electric': .45, 'small': 48, 'home': 55, 'joined': 60, 'pools': .14, 'verge': 2.5,
    'walls': [0xf4f1ea] * 4 + [0xe8dcc0, 0xe6d8b8, 0xd9cfb8, 0xc9d3cf, 0xdfc9b0, 0xb9c2b4, 0xe5cfc0, 0xcfcac0],
    'homes': ['iron'] * 8 + ['gable'] * 4 + ['hip'] * 2 + ['double'] * 6 + ['flat'],
    'roofs': {'hip': [0x7f5140, 0x585c62, 0x6b5a4d], 'gable': [0x7a3a30, 0x4b4744, 0x7f5140, 0x5d6468],
              'iron': [0x3f5a4c, 0x7a3a30, 0x5d6468, 0x8d9290, 0x4d5f6b, 0x587866, 0x6a3a34, 0x474c50],
              'double': [0x7a3a30, 0x5d6468, 0x3f5a4c, 0x7f5140, 0x474648], 'flat': [0x8b8b85]},
    'edges': ['small bars'] * 6 + ['bars'] * 4 + ['picket'] * 3 + ['small wall'] * 3 + ['piers'] * 3 + ['plain'] * 2 + ['ivy'] * 3 + ['hedge'] * 3 + ['green bars'] * 2 + ['timber', 'brick'],
    'sides': ['wall'] * 5 + ['panel'] * 3 + ['fence'] * 2,
    'drives': LEAFY['drives'], 'verges': ['lawn'] * 3 + ['green'] * 4 + ['gravel'] * 2,
    'brick': .16,
}
# family homes in big gardens near the common and the schools: tiles and iron, gables, clipped hedges, many walls
GARDENS = {
    **LEAFY, 'electric': .62, 'small': 70, 'home': 75, 'joined': 110, 'pools': .4, 'verge': 3,
    'walls': [0xf1eee7] * 5 + [0xe9e4d6, 0xe6dcc4, 0xe9dfc8, 0xdcd3c0, 0xd3d0c8, 0xc6c9bd],
    'homes': ['hip'] * 6 + ['gable'] * 6 + ['iron'] * 4 + ['double'] * 6 + ['flat'],
    'roofs': {'hip': [0x7f5140, 0x8d4a38, 0x6b5a4d, 0x6a6864, 0x585c62, 0x9a6248], 'gable': [0x8a4f3d, 0x4b4744, 0x7a3a30, 0x6b5a4d, 0x55555a],
              'iron': [0x587866, 0x5d6468, 0x7a4a40, 0xaeb1ad, 0x3f5a4c], 'double': [0x7f5140, 0x57483f, 0x646b74, 0x8d4a38, 0x474648], 'flat': [0x8b8b85, 0x9aa7ab]},
    'edges': ['hedge'] * 5 + ['topped'] * 4 + ['plain'] * 4 + ['piers'] * 5 + ['bars'] * 5 + ['ivy'] * 3 + ['green bars'] * 2 + ['brick'] * 2 + ['timber', 'low', 'small wall', 'picket'],
    'verges': ['lawn'] * 7 + ['green'] * 4 + ['balls', 'gravel'],
    'brick': .22,
}
MANNERS = {'leafy': LEAFY, 'cottages': COTTAGES, 'bungalows': BUNGALOWS, 'villas': VILLAS, 'gardens': GARDENS}
GATES = [('solid', 13), ('slats', 21), ('planks', 6), ('bars', 17)]
GATECOL = {13: [0xd8d6cf, 0x4b5258, 0xeceae4], 21: [0x6b5a48, 0x41474d, 0x5b3a2c, 0xaaa294], 6: [0xe8e6df, 0x4a5560, 0x6b5a48], 17: [0x23282a, 0x23282a, 0xe4e2da]}


SHARED = 1.7  # metres: walls closer than this stand on one boundary
GREEN = ('ivy', 'hedge', 'topped', 'green bars', 'green', 'balls')  # what grows among the edges and the verges


def load(area):
    s = open(f'{CITY}/{area}.js').read()
    roads = json.JSONDecoder().raw_decode(s[s.index('{'):])[0]['R']
    rows, trees, pools, posts = [], [], [], []
    for f in sorted(glob.glob(f'{CITY}/{area}/*.js')):
        t = open(f).read()
        d = json.loads(t[t.index('{'):t.rindex('}') + 1])
        rows += d.get('B', [])
        posts += [Point(r[:2]) for k in ('signs', 'lamps', 'signals', 'things') for r in d.get(k, [])]
        trees += [r for r in d.get('trees', []) if len(r) > 4]
        v, k = d['ground'][9]  # pools and hard courts
        pools += [Polygon([(v[2 * q] / 10, v[2 * q + 1] / 10) for q in k[i:i + 3]]) for i in range(0, len(k), 3)]
    pools = unary_union([p.buffer(.05, join_style=2) for p in pools])  # whole ones, not triangles
    pools = [p for p in getattr(pools, 'geoms', [pools]) if not p.is_empty]
    return [(n, w, LineString(p)) for n, w, p, *_ in roads], rows, trees, pools, posts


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


def by_hand(what='ZONES'):
    """The blocks of Finsbury Avenue, which city/finsbury.js builds plot by plot, or its plots with an electric fence."""
    t = open(f'{CITY}/finsbury.js').read()
    O, U = (json.loads(re.sub(r'(?<![0-9])\.', '0.', re.search(k + r'=(\[[^\]]*\])', t)[1])) for k in ('const O', ',U'))
    f = Frame(O, U, 1)
    rects = json.loads(re.sub(r'(?<![0-9])\.', '0.', re.search('const ' + what + r'=(\[\[.*?\]\])', t)[1]))
    return [Polygon([f.out(a, c), f.out(b, c), f.out(b, e), f.out(a, e)]) for a, b, c, e in rects]


class Builder:
    def __init__(self, area, seed, groups, first=0):
        self.first = first  # the number of the first block
        names = self.names = [n for _, g in groups for n in g]
        self.manner = {n: MANNERS[m] for m, g in groups for n in g}
        self.m, self.rnd, self.seed, self.area = MANNERS[groups[0][0]], random.Random(seed), seed, area
        self.roads, self.rows, self.trees, self.pools, posts = load(area)
        self.posts = STRtree(posts)  # signs, lights, lampposts and bus stops, which stay where they are
        self.polys = [Polygon(r[2]).buffer(0) for r in self.rows]
        self.used = []  # what was given to whom: (x, z, kind, value)
        self.blocks, self.taken = [], set()
        self.plots, self.fences = by_hand(), []  # what is closed off already, and the lines round it
        self.electric = []  # the plots with an electric fence
        self.theirs = [LineString(e) for p in by_hand('ELECTRIC') for e in zip(p.exterior.coords, p.exterior.coords[1:])]  # fences that are there already
        t = open(f'{CITY}/rails.js').read()
        self.rails = [LineString(l).buffer(3.2) for _, l, *_ in json.JSONDecoder().raw_decode(t[t.index('{'):])[0]['tracks']]
        self.segments = []  # every straight piece of these streets
        keep = [l.buffer(w / 2 + far) for k, far in KEEP for _, w, l in ([r for r in self.roads if r[0] == k] if isinstance(k, str) else [(0, 0, Point(k))])]
        self.keep = unary_union(keep)
        self.faced = unary_union([l.buffer(w / 2 + 16) for n, w, l in self.roads if n in [k for k, _ in KEEP]])  # whoever stands here faces such a street, however deep the building is
        for name in names:
            for n, w, l in self.roads:
                if n == name:
                    pts = list(l.simplify(1.2).coords)
                    free = [LineString(e).difference(self.keep) for e in zip(pts, pts[1:])]
                    for line in [g for p in free for g in getattr(p, 'geoms', [p]) if g.length > 1]:  # from one crossing to the next
                        cuts = [0, line.length]
                        for m, _, q in self.roads:
                            if m and m != name and q.distance(line) < 1 and q.crosses(line.buffer(1)):
                                hit = line.buffer(1).intersection(q)
                                for cross in getattr(hit, 'geoms', [hit]) if 'Milner Road' in names else [hit]:  # a street can leave this one and come back to it
                                    at = line.project(cross.centroid)
                                    if all(abs(at - c) > 20 for c in cuts):
                                        cuts.append(at)
                        cuts.sort()
                        at = lambda c: tuple(line.interpolate(c).coords[0])
                        self.segments += [(name, w, at(c), at(e)) for c, e in zip(cuts, cuts[1:])]
        lines = unary_union([LineString((a, b)) for _, _, a, b in self.segments])
        near = [i for i, p in enumerate(self.polys) if p.geom_type == 'Polygon' and p.distance(lines) < 60]
        self.tall = measure(f'{area}-{len(near)}' + (f'-{seed}' if first else ''), {i: self.polys[i] for i in near})
        tree = STRtree([LineString((a, b)) for _, _, a, b in self.segments])
        self.home = {i: int(tree.nearest(self.polys[i].centroid)) for i in near}
        inside = lambda p: next((i for i in near if self.polys[i].contains(Point(p))), None)
        self.flats = {inside(p[:2]): p for p in real.FLATS}  # they stay, and get a plot of their own
        for i, (_, _, look) in self.flats.items():
            if i is not None and 'move' in look:  # the map has it in the wrong place
                self.polys[i] = affinity.translate(self.polys[i], *look['move'])
                self.rows[i][2] = [[x + look['move'][0], z + look['move'][1]] for x, z in self.rows[i][2]]
        self.left = {inside(p) for p in real.LEAVE}  # they stay, without one
        self.nothing = {inside(p) for p in real.NOTHING}  # they go
        self.facts = {n: [Point(x, z) for x, z, _ in real.PLOTS[n]] for n in names if n in real.PLOTS}
        self.known = set()  # the facts that have found their plot

    def halved(self, name, line, f):
        """The other half of a divided street lies on this side, so nobody lives there."""
        p = Point(f.out(line.length / 2, 0))
        return any(n == name and l.distance(p) < 30 and 6 < f.to(*l.interpolate(l.project(p)).coords[0])[1] for n, _, l in self.roads)

    def fixed(self, i):
        """Not an ordinary home: it stays as it is."""
        floors, _, _, name, _, kind = self.rows[i][:6]
        return bool(name) or self.keep.contains(self.polys[i].centroid) or self.faced.intersects(self.polys[i]) or kind not in HOMES or floors > 2 or self.polys[i].area > 700

    def stays(self, i):
        """Its outline is drawn as the map has it."""
        return i in self.flats or i in self.left or self.fixed(i)

    def fact(self, f, d0, d1):
        """What tools/real_homes.py says about the plot that reaches from d0 to d1."""
        name = self.block['street']
        for k, p in enumerate(self.facts.get(name, [])):
            d, q = f.to(p.x, p.y)
            if d0 < d < d1 and 2 < q < 11 and (name, k) not in self.known:
                self.known.add((name, k))
                return real.PLOTS[name][k][2]
        if name in self.facts:
            print('nothing known about the plot at', [round(v, 1) for v in f.out((d0 + d1) / 2, 6)], 'on', name, 'block', self.block['id'], 'right' if f.side > 0 else 'left', round(d0), round(d1))
        return {}

    def grown(self, options):
        """The options with fewer or more green ones among them, as the trees around have it."""
        green = [o for o in options if o in GREEN]
        return [o for o in options if o not in GREEN] + (green * 2)[:round(len(green) * self.leafy)]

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
        first, street = self.names[0], None
        for n, (name, w, a, b) in enumerate(self.segments):
            L, line = math.dist(a, b), LineString((a, b))
            if L < 24:
                continue
            self.m = self.manner[name]
            if self.first and name != street:  # a change on one street leaves the next ones as they are
                self.rnd, street = random.Random(f'{self.seed} {name}'), name
            self.kerb, self.front = w / 2, w / 2 + self.m['verge']
            self.stem = round(self.kerb + self.m['verge'] * .447, 2)  # where the trees along the street stand
            near = [i for i in self.home if self.polys[i].distance(line) < 60]
            hand = unary_union(self.plots)
            for i in near:  # outlines that the heights show nothing on: a shade net or a mistake, not a building
                low = i in self.tall and self.tall[i][2] < 1.6 and self.polys[i].area < self.m['small'] and not self.stays(i)
                if i not in self.taken and self.home[i] == n and (low or i in self.nothing):
                    self.taken.add(i)
                    self.ghosts = getattr(self, 'ghosts', []) + [i]
            U = ((b[0] - a[0]) / L, (b[1] - a[1]) / L)
            block = {'id': self.first + len(self.blocks), 'street': name, 'O': [round(v, 2) for v in a], 'U': [round(v, 6) for v in U], 'length': round(L, 1), 'width': w, 'zones': [], 'houses': [], 'lines': [], 'paved': [], 'beds': [], 'balls': [], 'pools': [], 'trees': [], 'gravel': [], 'gone': [], 'poles': []}
            self.block = block
            own = [k for k, g in enumerate(self.segments) if g[0] == name]
            if name == first:  # the street that sets the style takes every house along it
                mine = [i for i in near if min(own, key=lambda k: LineString(self.segments[k][2:]).distance(self.polys[i].centroid)) == n]
            else:
                mine = [i for i in near if self.home[i] == n]
            mine = [i for i in mine if i in self.flats or not self.stays(i) and not hand.contains(self.polys[i].centroid)]
            mine += [i for i in near if i in self.flats and self.flats[i][2].get('through') == name and i not in mine]  # it reaches from one street to the next
            looks = [[*self.flats[i][:2], {k: v for k, v in self.flats[i][2].items() if k != 'through'}] for i in self.flats if i is not None and self.home[i] == n]
            others = [(q, l) for m, q, l in self.roads if m != name and l.distance(line) < 80]
            for side in (-1, 1):
                f = Frame(a, U, side)
                if self.halved(name, line, f):
                    continue
                before = len(block['lines'])
                self.side_of_block(block, f, L, {i: f.poly(self.rows[i][2]) for i in near if i not in getattr(self, 'ghosts', [])}, mine, others)
                g = Frame(a, U, 1)
                self.fences += [LineString([g.out(*p[:2]) for p in l]) for l in block['lines'][before:]]
            if looks:
                block['flats'] = looks
            if not block['zones']:
                continue
            for i in getattr(self, 'ghosts', []):
                self.leave(i)
            self.ghosts = []
            self.blocks.append(block)
        self.clear_ways()
        self.blunt()
        self.mend()
        self.blunt()
        self.mend()
        # no fence is better than one with a gap, such as where a street or a wall of Finsbury Avenue is the boundary
        for _ in range(8):
            self.electrify()
            bad = self.audit()
            if not bad:
                open_ends = self.join_fences()
                bad = {min(self.electric, key=lambda p: p.exterior.distance(q)) for q in open_ends}
            if not bad:
                break
            self.electric = [p for p in self.electric if p not in bad]
        self.clear_pools()
        for name in self.names:
            self.put_poles([b for b in self.blocks if b['street'] == name])
        return self.blocks

    def clear_ways(self):
        """At a bend of a street what belongs to one piece of it can reach into the next: nothing stands on a road or a railway."""
        ways = [l.buffer(w / 2 + .7) for _, w, l in self.roads] + self.rails
        near = STRtree(ways)
        def free(a, b):  # the parts of a line from a to b that are clear: [from, to] as shares of it
            line = LineString((a, b))
            hit = [ways[k] for k in near.query(line, 'intersects')]
            if not hit:
                return [(0, 1)]
            rest = line.difference(unary_union(hit))
            return [(line.project(Point(g.coords[0]), normalized=True), line.project(Point(g.coords[-1]), normalized=True)) for g in getattr(rest, 'geoms', [rest]) if g.length > .4]
        cut = 0
        for b in self.blocks:
            f, lines = Frame(b['O'], b['U'], 1), []
            for l in b['lines']:
                now = []
                for p, q in zip(l, l[1:]):
                    parts = free(f.out(*p[:2]), f.out(*q[:2]))
                    cut += parts != [(0, 1)]
                    at = lambda k: [round(p[t] + (q[t] - p[t]) * k, 2) for t in (0, 1)]
                    for u, v in parts:
                        if u > 0 and now:
                            lines.append(now)
                            now = []
                        if not now:
                            now = [[*at(u), *p[2:]]] if u > 0 else [p]
                        else:
                            now[-1] = [*now[-1][:2], *p[2:]]
                        now.append(at(v) if v < 1 else q[:2])
                        if v < 1:
                            lines.append(now)
                            now = []
                    if not parts and now:
                        lines.append(now)
                        now = []
                if now:
                    lines.append(now)
            b['lines'] = [l for l in lines if len(l) > 1]
            beds = []
            for q in b['beds']:
                m = (q[2] + q[3]) / 2
                beds += [[round(q[0] + (q[1] - q[0]) * u, 2), round(q[0] + (q[1] - q[0]) * v, 2), *q[2:]] for u, v in free(f.out(q[0], m), f.out(q[1], m))]
            b['beds'] = beds
            clear = lambda d, o, m: not len(near.query(Point(f.out(d, o)), 'dwithin', m))
            for h in b['houses']:  # nor does a carport or a room added at the back
                g = Frame(h['O'], h['U'], 1)
                h['wings'] = [w for w in h['wings'] if not (w.get('post') or w.get('h') == 2.8 and w.get('roof') == 'flat' and 'front' not in w) or not len(near.query(Polygon([g.out(*c) for c in ((w['r'][0], w['r'][2]), (w['r'][1], w['r'][2]), (w['r'][1], w['r'][3]), (w['r'][0], w['r'][3]))]), 'intersects'))]
            b['houses'] = [h for h in b['houses'] if h['wings']]
            b['balls'] = [k for k in b['balls'] if clear(*k[:2], .4)]
            b['trees'] = [k for k in b['trees'] if clear(*k[:2], .4)]
        print('walls cut at a road or a railway:', cut)

    def mend(self):
        """Every wall that ends in mid-air goes on to the nearest wall or house, or shrinks back if none is near."""
        solid = []
        for b in self.blocks:
            for h in b['houses']:
                f = Frame(h['O'], h['U'], 1)
                solid += [Polygon([f.out(*c) for c in ((w['r'][0], w['r'][2]), (w['r'][1], w['r'][2]), (w['r'][1], w['r'][3]), (w['r'][0], w['r'][3]))]) for w in h['wings'] if not w.get('post')]
        hand = unary_union(by_hand())
        solid += [p.buffer(-.15) for i, p in enumerate(self.polys) if i in self.home and i not in self.taken and not hand.contains(p.centroid)]
        lines = [(b, l) for b in self.blocks for l in b['lines']]
        world = lambda b, l: LineString([Frame(b['O'], b['U'], 1).out(*p[:2]) for p in l])
        shapes = [world(b, l) for b, l in lines]
        roads = unary_union([l.buffer(w / 2 + .4) for _, w, l in self.roads])
        houses, left, let = STRtree(solid), 0, 0
        def own(b, l, end):  # the rest of the same wall, which may come back to its own end
            rest = l[2:] if end == 0 else l[:-2]
            return [world(b, rest)] if len(rest) > 1 else []
        def shorten(n, end):  # back to where another wall or a house touches it; a long one stays as it is
            b, l = lines[n]
            f, line = Frame(b['O'], b['U'], 1), shapes[n] if end == 0 else shapes[n].reverse()
            at = [line.project(nearest_points(line, o)[0]) for o in [*(o for k, o in enumerate(shapes) if k != n and not o.is_empty), *(solid[k] for k in houses.query(line, 'dwithin', .2))] if o.distance(line) < .2]
            at = [t for t in at if t > .3]
            if min(at, default=line.length) > 20:
                return
            if not at or line.length - min(at) < .3:
                l.clear()
            else:
                go, rest = min(at), l if end == 0 else l[::-1]
                while go >= (step := math.dist(rest[0][:2], rest[1][:2])) - .01 and len(rest) > 2:
                    go -= step
                    l.pop(end)
                    rest = l if end == 0 else l[::-1]
                l[-1] = l[-1][:2]
                a, c = rest[0], rest[1]
                spot = [round(a[t] + (c[t] - a[t]) * max(go, 0) / math.dist(a[:2], c[:2]), 2) for t in (0, 1)]
                l[end] = [*spot, *l[end][2:]]
            shapes[n] = world(b, l) if len(l) > 1 else LineString()
        for n, (b, l) in enumerate(lines):
            f = Frame(b['O'], b['U'], 1)
            for end in (0, -1):
                if len(l) < 2:
                    break
                here = Point(f.out(*l[end][:2]))
                if any(shapes[k].distance(here) < .2 for k in range(len(lines)) if k != n) or any(o.distance(here) < .2 for o in own(b, l, end)) or solid[houses.nearest(here)].distance(here) < .25:
                    continue
                ways = [nearest_points(o, here)[0] for o in [*(shapes[k] for k in range(len(lines)) if k != n and shapes[k].distance(here) < 16), *own(b, l, end), solid[houses.nearest(here)]]]
                ways = [w for w in sorted(ways, key=here.distance) if w.distance(here) < 16 and not LineString((here, w)).intersects(roads)]
                p, q = (f.out(*l[k][:2]) for k in ((0, 1) if end == 0 else (-1, -2)))
                back = math.atan2(q[1] - p[1], q[0] - p[0])  # never back beside itself
                ways = [w for w in ways if abs(math.remainder(math.atan2(w.y - p[1], w.x - p[0]) - back, 2 * math.pi)) > .45]
                if not ways:  # a whole side of a garden is missing: across to another end that is loose too
                    loose = [Point(shapes[k].coords[e]) for k in range(len(lines)) if k != n and not shapes[k].is_empty and shapes[k].distance(here) < 34 for e in (0, -1)]
                    loose = [w for w in loose if 16 <= w.distance(here) < 34 and sum(o.distance(w) < .2 for o in shapes if not o.is_empty) < 2 and solid[houses.nearest(w)].distance(w) > .25]
                    ways = [w for w in sorted(loose, key=here.distance) for go in [LineString((here, w))] if not go.intersects(roads) and not len(houses.query(go, 'intersects')) and sum(go.crosses(o) for o in shapes) == 0][:1]
                if not ways:
                    let = 1
                    shorten(n, end)
                    left += len(l) < 2
                    continue
                q = [round(v, 2) for v in f.to(ways[0].x, ways[0].y)]
                style = next((p[2:] for p in (l if end == 0 else l[-2::-1]) if p[2] not in ('gate', 'open')), ['wall', {'h': 1.8}])
                if end == 0:
                    l.insert(0, [*q, *style])
                else:
                    l[-1] = [*l[-1][:2], *style]
                    l.append(q)
                shapes[n] = world(b, l)
        print('walls that led nowhere and are gone:', left)
        for _ in range(3):  # a wall that was let go can leave the next one hanging
            for n, (b, l) in enumerate(lines):
                for end in (0, -1):
                    if len(l) < 2 or not let:
                        break
                    here = Point(Frame(b['O'], b['U'], 1).out(*l[end][:2]))
                    if not any(not o.is_empty and o.distance(here) < .2 for k, o in enumerate(shapes) if k != n) and not any(o.distance(here) < .2 for o in own(b, l, end)) and solid[houses.nearest(here)].distance(here) > .25:
                        shorten(n, end)
        # a last piece that lies in another wall for all its length is that wall drawn twice
        for n, (b, l) in enumerate(lines):
            for end in (0, -1):
                while len(l) > 1:
                    e = l[:2] if end == 0 else l[-2:]
                    f = Frame(b['O'], b['U'], 1)
                    piece = LineString([f.out(*p[:2]) for p in e])
                    if e[0][2] == 'gate' or not any(k != n and shapes[k].buffer(.12, cap_style=2).covers(piece) for k in range(len(lines)) if shapes[k].distance(piece) < .1):
                        break
                    if end == 0:
                        l.pop(0)
                    else:
                        l.pop()
                        l[-1] = l[-1][:2]
                shapes[n] = world(b, l) if len(l) > 1 else LineString()
        for b in self.blocks:
            b['lines'] = [l for l in b['lines'] if len(l) > 1]

    def blunt(self):
        """Where walls run together in a point, too close for a garden between them, they stop where they are 1.2 m apart and a
        short piece joins them. A wall that goes back over itself for a bit loses that bit."""
        for b in self.blocks:  # a corner that sticks out for less than a metre and a half is no corner
            for l in b['lines']:
                for i in range(len(l) - 2, 0, -1):
                    if l[i][2] not in ('gate', 'open') and l[i - 1][2] not in ('gate', 'open') and max(math.dist(l[i][:2], l[k][:2]) for k in (i - 1, i + 1)) < 1.4 and math.dist(l[i - 1][:2], l[i + 1][:2]) > .1:
                        del l[i]
            b['lines'] = [l for l in b['lines'] if any(p[2] in ('gate', 'open') for p in l[:-1]) or sum(math.dist(p[:2], q[:2]) for p, q in zip(l, l[1:])) > .5]  # nor is a scrap a wall
        solid = [p for p, *_ in self.solids()]
        houses, count = STRtree(solid), 0
        def sharp():
            lines = [(b, l, Frame(b['O'], b['U'], 1)) for b in self.blocks for l in b['lines']]
            runs = [(LineString((f.out(*p[:2]), f.out(*q[:2])))) for b, l, f in lines for p, q in zip(l, l[1:])]
            near = STRtree(runs)
            tips = collections.defaultdict(list)  # the ends of all pieces, by place
            for n, (b, l, f) in enumerate(lines):
                for i, p in enumerate(l):
                    x, z = f.out(*p[:2])
                    tips[next((k for k in ((round(x * 4) + u, round(z * 4) + v) for u in (0, -1, 1) for v in (0, -1, 1)) if k in tips), (round(x * 4), round(z * 4)))].append((n, i, x, z))
            for spot in tips.values():
                arms, ok = [], True
                for n, i, x, z in spot:
                    b, l, f = lines[n]
                    for k, piece in ((i - 1, l[i - 1] if i else None), (i + 1, l[i])):
                        if 0 <= k < len(l):
                            u, w = f.out(*l[k][:2])
                            ok &= piece[2] != 'open'
                            arms.append((math.atan2(w - z, u - x), math.hypot(u - x, w - z), n, i, k, piece[2:4]))
                if not ok or len(arms) < 2 or min(a[1] for a in arms) < .05:
                    continue
                first = arms[0][0]
                arms = sorted(((math.remainder(a[0] - first, 2 * math.pi), *a) for a in arms), key=lambda a: a[0])
                wide = arms[-1][0] - arms[0][0]
                here = Point(spot[0][2:])
                if wide > math.radians(25) or solid[houses.nearest(here)].distance(here) < .25:
                    continue
                # one that passes through holds the point
                if any(min(here.distance(Point(c)) for c in runs[k].coords) > .4 for k in near.query(here, 'dwithin', .2)):
                    continue
                far = min(1.2 / 2 / max(math.sin(wide / 2), .001), *(a[2] for a in arms))
                short = min(arms, key=lambda a: a[2])
                meet = None
                if far == short[2] and len(arms) == 2 and .15 < 2 * far * math.sin(wide / 2) < 1:  # still too close where the short one ends: go on from there
                    meet = (here.x + far * math.cos(short[1]), here.y + far * math.sin(short[1]))
                ends = []
                for turn, way, size, n, i, k, style in arms:
                    b, l, f = lines[n]
                    x, z = f.out(*l[i][:2])
                    ends.append(((x + far * math.cos(way), z + far * math.sin(way)), b, f, style))
                for n in {a[3] for a in arms}:  # the line is taken apart at the tip, and each part gives up a bit there
                    b, l, f = lines[n]
                    at = sorted({i for m, i, *_ in spot if m == n})
                    b['lines'] = [m for m in b['lines'] if m is not l]
                    for u, v in zip([0, *at], [*at, len(l) - 1]):
                        part = [list(p) for p in l[u:v + 1]]
                        if len(part) < 2 or math.dist(part[0][:2], part[-1][:2]) < .3 and len(part) < 3:
                            continue
                        for end in (0, -1):
                            if (u if end == 0 else v) in at and len(part) > 1:
                                p, q = part[end], part[1 if end == 0 else -2]
                                size = math.dist(p[:2], q[:2])
                                if size - far > .1:
                                    p[:2] = [round(p[t] + (q[t] - p[t]) * far / size, 2) for t in (0, 1)]
                                else:
                                    part.pop(end)
                        if meet and len(part) > 1:
                            for end in (0, -1):
                                if (u if end == 0 else v) in at and math.dist(f.out(*part[end][:2]), meet) < 1:
                                    part[end][:2] = [round(c, 2) for c in f.to(*meet)]
                        part[-1] = part[-1][:2]
                        if len(part) > 1:
                            b['lines'].append(part)
                for (p, b, f, style), (q, *_) in zip(ends, ends[1:]):
                    if not meet and math.dist(p, q) > .15:
                        style = next((a[6] for a in arms if a[6][0] != 'gate'), ['wall', {'h': 1.8}])
                        b['lines'].append([[*(round(v, 2) for v in f.to(*p)), *style], [round(v, 2) for v in f.to(*q)]])
                return True
        while count < 400 and sharp():
            count += 1
        for b in self.blocks:
            b['lines'] = [l for l in b['lines'] if any(p[2] in ('gate', 'open') for p in l[:-1]) or sum(math.dist(p[:2], q[:2]) for p, q in zip(l, l[1:])) > .5]
        print('sharp corners made blunt:', count)

    def solids(self):
        """What stands there as a building: [outline, storeys, height of the walls]."""
        out = []
        for b in self.blocks:
            for h in b['houses']:
                g = Frame(h['O'], h['U'], 1)
                out += [(Polygon([g.out(*c) for c in ((w['r'][0], w['r'][2]), (w['r'][1], w['r'][2]), (w['r'][1], w['r'][3]), (w['r'][0], w['r'][3]))]), w.get('f', max(1, round(w['h'] / 3))), w['h']) for w in h['wings'] if not w.get('post') and not w.get('y')]
        return out + [(self.polys[i], self.rows[i][0], 3.2) for i in self.home if i not in self.taken]

    def join_fences(self):
        """Every end of an electric fence goes on to the next one: over a garage or a shed, or across the step between two walls."""
        solid = self.solids()
        houses = STRtree([p for p, *_ in solid])
        def wires():
            for b in self.blocks:
                f = Frame(b['O'], b['U'], 1)
                for l in b['lines']:
                    for p, q in zip(l, l[1:]):
                        if len(p) > 3 and p[3].get('zap') and p[:2] != q[:2]:
                            z = p[3]['zap']
                            yield LineString((f.out(*p[:2]), f.out(*q[:2]))), z if p[2] == 'house' else p[3].get('h', 1.8) + (.06 if z == 1 else z), b
        def link(b, a, c, y):
            run = LineString((a, c))
            way = lambda e: math.atan2(e.coords[1][1] - e.coords[0][1], e.coords[1][0] - e.coords[0][0])
            if run.length > 2:  # not beside a fence that is there already
                there = [w.buffer(1.3, cap_style=2) for w, *_ in wires() if w.distance(run) < 1.3 and abs(math.sin(way(w) - way(run))) < .25]
                if there and unary_union(there).intersection(run).length > max(2, .4 * run.length):
                    return False
            f = Frame(b['O'], b['U'], 1)
            a, c = ([round(v, 2) for v in f.to(*p)] for p in (a, c))
            if a != c:
                b['lines'].append([[*a, 'house', {'zap': round(y, 2)}], c])
            return True
        def ends():
            made = list(wires())
            made += [(t, 1.9, None) for t in self.theirs]
            near = STRtree([w for w, *_ in made])
            for n, (w, y, b) in enumerate(made[:-len(self.theirs)]):
                for q in map(Point, w.coords):
                    if not any(k != n for k in near.query(q, 'dwithin', .3)):
                        yield n, q, w, y, b, made, near
        # one that runs on past the corner of its plot is cut there
        def cut():
            made = [(LineString((f.out(*p[:2]), f.out(*q[:2]))), l, i) for b in self.blocks for f in [Frame(b['O'], b['U'], 1)] for l in b['lines'] for i, (p, q) in enumerate(zip(l, l[1:])) if len(p) > 3 and p[3].get('zap') and p[:2] != q[:2]]
            near = STRtree([w for w, *_ in made])
            for n, (w, l, i) in enumerate(made):
                for back in (False, True):
                    q = Point(w.coords[-1 if back else 0])
                    if any(k != n for k in near.query(q, 'dwithin', .3)):
                        continue
                    way = lambda e: math.atan2(e.coords[1][1] - e.coords[0][1], e.coords[1][0] - e.coords[0][0])
                    at = [w.project(nearest_points(w, made[k][0])[0]) for k in near.query(w, 'dwithin', .3) if k != n and abs(math.sin(way(w) - way(made[k][0]))) > .3]
                    at = [t for t in at if (w.length - t if back else t) < 2.6]
                    if not at:
                        continue
                    t = max(at) if back else min(at)
                    p, bare = l[i], {k: v for k, v in l[i][3].items() if k != 'zap'}
                    m = [round(p[k] + (l[i + 1][k] - p[k]) * t / w.length, 2) for k in (0, 1)]
                    if p[2] == 'house' or t < .05 or w.length - t < .05:
                        l[i] = [*p[:3], bare]
                    elif back:
                        l.insert(i + 1, [*m, p[2], bare])
                    else:
                        l[i] = [*p[:3], bare]
                        l.insert(i + 1, [*m, p[2], p[3]])
                    return True
        for _ in range(3000):
            if not cut():
                break
        over = steps = 0
        for _ in range(3):  # what is joined in one round can leave an end at a garage for the next
            left = []
            # over everything low that has a fence on two sides
            meets = collections.defaultdict(list)
            for n, q, w, y, b, *_ in ends():
                for k in houses.query(q, 'dwithin', .75):
                    if solid[k][1] < 2 and solid[k][0].area < 60:
                        meets[k].append((q.coords[0], b))
            doors = [LineString((f.out(*p[:2]), f.out(*q[:2]))) for b in self.blocks for f in [Frame(b['O'], b['U'], 1)] for l in b['lines'] for p, q in zip(l, l[1:]) if p[2] == 'house' and p[3].get('zap')]
            for k, m in meets.items():
                m.sort(key=lambda e: e[0])
                mine = [w for w in doors if w.intersection(solid[k][0].buffer(.3)).length > .7 * w.length]
                if mine:  # its wires are there already
                    for a, b in m:
                        c = min((c for w in mine for c in w.coords), key=lambda c: math.dist(a, c))
                        if .3 < math.dist(a, c) < 7:
                            link(b, a, c, solid[k][2] + .35)
                    continue
                for (a, b), (c, _) in zip(m, m[1:]):
                    if math.dist(a, c) > .3:
                        link(b, a, c, solid[k][2] + .35)
                        over += 1
            # across the step from one wall to another
            for n, q, w, y, b, made, near in list(ends()):
                if len(houses.query(q, 'dwithin', .35)):
                    continue
                mine = {int(k) for k in near.query(w, 'dwithin', .3)}
                ways = [(made[k][0].distance(q), made[k][0], made[k][1]) for k in near.query(q, 'dwithin', 4.5) if int(k) not in mine]
                ways += [(solid[k][0].distance(q), solid[k][0], y) for k in houses.query(q, 'dwithin', 3)]
                ways = [e for e in ways if e[0] < 1 or not w.buffer(.1).covers(LineString(nearest_points(e[1], q)))]  # not back along the fence itself
                if ways:
                    far, to, high = min(ways, key=lambda e: e[0])
                    if link(b, q.coords[0], nearest_points(to, q)[0].coords[0], (y + high) / 2):
                        steps += 1
                    else:
                        left.append(q)
                else:
                    left.append(q)
        print('fences: taken over', over, 'garages and sheds and', steps, 'steps between walls; ends left open:', len(left))
        return left

    def audit(self):
        """Where an electric fence has a gap, and where two run side by side on one boundary."""
        wires, solid = [], [p for p, *_ in self.solids()]
        for b in self.blocks:
            f = Frame(b['O'], b['U'], 1)
            wires += [LineString([f.out(*p[:2]), f.out(*q[:2])]) for l in b['lines'] for p, q in zip(l, l[1:]) if len(p) > 3 and p[3].get('zap')]
        own = len(wires)
        wires += self.theirs
        near, houses = STRtree(wires), STRtree(solid)
        gaps, twice, bad = [], 0, []
        for p in self.electric:
            n = max(4, round(p.exterior.length * 2))
            bare = 0
            for k in range(n + 1):
                q = p.exterior.interpolate(k / n, normalized=True)
                ok = k < n and (wires[near.nearest(q)].distance(q) < SHARED + .3 or solid[houses.nearest(q)].distance(q) < .6)
                if not ok and k < n:
                    bare += 1
                elif bare:
                    if bare > 3:
                        bad.append(p)
                        m = p.exterior.interpolate((k - bare / 2) / n, normalized=True)
                        gaps.append((bare / 2, round(m.x), round(m.y), 'wall %.1f hand %.1f' % (min(LineString([Frame(b['O'], b['U'], 1).out(*q[:2]) for q in l]).distance(m) for b in self.blocks for l in b['lines']), min(z.distance(m) for z in by_hand()))))
                    bare = 0
        way = lambda l: math.atan2(l.coords[1][1] - l.coords[0][1], l.coords[1][0] - l.coords[0][0])
        for n, l in enumerate(wires[:own]):
            for k in near.query(l.buffer(1.6, cap_style=2)):
                if k > n and abs(math.sin(way(l) - way(wires[k]))) < .2:
                    side = l.buffer(1.6, cap_style=2).intersection(wires[k]).length
                    if side > 1.2:
                        twice += 1
                        if twice < 12:
                            print('  two fences', [round(v) for v in wires[k].centroid.coords[0]], round(side, 1), 'm')
        print('gaps in electric fences:', len(gaps), sorted(gaps, reverse=True)[:14], 'double:', twice, 'plots:', len(self.electric))
        return bad

    def electrify(self):
        """Wires on every wall, fence and gate round a plot that has them, whichever neighbour the wall belongs to. Where two
        walls stand side by side on one boundary only the first gets them."""
        for b in self.blocks:
            b['lines'] = [l for l in b['lines'] if l[0][2] != 'house' or 'top' in l[0][3]]  # what join_fences() put there
            for l in b['lines']:
                for p in l[:-1]:
                    p[3] = {k: v for k, v in p[3].items() if k != 'zap'}
        edges = [LineString(e) for p in self.electric for e in zip(p.exterior.coords, p.exterior.coords[1:]) if math.dist(*e) > .3]
        near = STRtree(edges)
        turn = lambda a, b: math.atan2(b[1] - a[1], b[0] - a[0])
        ways = [turn(*e.coords) for e in edges]
        def round_a_plot(q, way, short):  # along the edge of a plot, or a short piece that links two others there
            return any(short and edges[k].distance(q) < .9 or abs(math.sin(ways[k] - way)) < .4 for k in near.query(q, 'dwithin', SHARED))
        def tops(p):
            if p[2] == 'house':
                return p[3]['top']
            return p[3].get('top') or (.1 if p[2] == 'hedge' else 1)
        pieces = []  # what gets wires: [line, place in it, from, to, world line]
        for b in self.blocks:
            f = Frame(b['O'], b['U'], 1)
            for l in b['lines']:
                for i, (p, q) in enumerate(zip(l, l[1:])):
                    if p[2] == 'open' or p[2] == 'house' and 'top' not in p[3]:
                        continue
                    n = max(1, round(math.dist(p[:2], q[:2])))
                    a, c = f.out(*p[:2]), f.out(*q[:2])
                    at = lambda k: (a[0] + (c[0] - a[0]) * k / n, a[1] + (c[1] - a[1]) * k / n)
                    on = [round_a_plot(Point(at(k + .5)), turn(a, c), n < 5) for k in range(n)]
                    if p[2] in ('gate', 'house') or n < 5:
                        on = [sum(on) * 2 >= n] * n
                    else:  # a metre more or less at a corner is no change
                        on = [sum(on[max(0, k - 1):k + 2]) * 2 >= len(on[max(0, k - 1):k + 2]) for k in range(n)]
                    start = None
                    for k in range(n + 1):
                        if k < n and on[k] and start is None:
                            start = k
                        if start is not None and (k == n or not on[k]):
                            pieces.append([id(l), i, start / n, k / n, LineString((at(start), at(k)))])
                            start = None
        # the front of a plot comes first, then the longest
        pieces.sort(key=lambda e: -e[4].length)
        shown, kept = STRtree([e[4] for e in pieces]), {}
        for n, (l, i, u, v, w) in enumerate(pieces):
            way = turn(*w.coords)
            beside = [pieces[k][4].buffer(SHARED, cap_style=2) for k in shown.query(w, 'dwithin', SHARED) if k < n and kept.get(k) and abs(math.sin(turn(*pieces[k][4].coords) - way)) < .3]
            beside += [t.buffer(SHARED, cap_style=2) for t in self.theirs if t.distance(w) < SHARED and abs(math.sin(turn(*t.coords) - way)) < .3]
            rest = w.difference(unary_union(beside)) if beside else w
            kept[n] = [(u + (v - u) * w.project(Point(g.coords[0])) / w.length, u + (v - u) * w.project(Point(g.coords[-1])) / w.length) for g in getattr(rest, 'geoms', [rest]) if g.length > min(.9, w.length * .9)]
        wired = collections.defaultdict(list)
        for n, e in enumerate(pieces):
            wired[e[0], e[1]] += kept[n]
        for b in self.blocks:
            for l in b['lines']:
                out = []
                for i, (p, q) in enumerate(zip(l, l[1:])):
                    marks = sorted({0, 1, *(round(k, 4) for e in wired[id(l), i] for k in e)})
                    marks = [k for m, k in enumerate(marks) if m == 0 or k == 1 or (k - marks[m - 1]) * math.dist(p[:2], q[:2]) > .05]
                    for u, v in zip(marks, marks[1:]):
                        on = any(e[0] - .001 <= (u + v) / 2 <= e[1] + .001 for e in wired[id(l), i])
                        k = {**p[3], 'zap': tops(p)} if on else p[3]
                        if out and u > 0 and out[-1][3] == k:
                            continue
                        out.append([*(round(p[t] + (q[t] - p[t]) * u, 2) for t in (0, 1)), p[2], k])
                l[:] = [*out, l[-1]]

    def clear_pools(self):
        """No wall, house, drive or bush stands in a pool. A pool this file made up goes; one from the map goes too where the
        garden around it was laid out differently (dry), since nothing in the data says which of the two is out of place."""
        stands, plants, gone, water = [], [], 0, STRtree(self.pools)
        for b in self.blocks:  # a carport or a room that was added gives way to a pool that is really there
            for h in b['houses']:
                g = Frame(h['O'], h['U'], 1)
                wet = lambda w: len(water.query(Polygon([g.out(*c) for c in ((w['r'][0], w['r'][2]), (w['r'][1], w['r'][2]), (w['r'][1], w['r'][3]), (w['r'][0], w['r'][3]))]).buffer(.5), 'intersects'))
                h['wings'] = [w for k, w in enumerate(h['wings']) if 'front' in w or not (w.get('post') or k and (w['r'][1] - w['r'][0]) * (w['r'][3] - w['r'][2]) < 34) or not wet(w)]
            b['houses'] = [h for h in b['houses'] if h['wings']]
        for b in self.blocks:
            f = Frame(b['O'], b['U'], 1)
            stands += [LineString([f.out(*p[:2]) for p in l]).buffer(.35) for l in b['lines']]
            stands += [Polygon([f.out(*c) for c in ((q[0], q[2]), (q[1], q[2]), (q[1], q[3]), (q[0], q[3]))]) for q in b['paved']]
            for h in b['houses']:
                g = Frame(h['O'], h['U'], 1)
                stands += [Polygon([g.out(*c) for c in ((w['r'][0], w['r'][2]), (w['r'][1], w['r'][2]), (w['r'][1], w['r'][3]), (w['r'][0], w['r'][3]))]).buffer(.2) for w in h['wings']]
        made = len(stands)
        stands += [self.polys[i].buffer(.3) for i in self.home if i not in self.taken]
        near = STRtree(stands)
        busy = lambda p: any(stands[k].distance(p) < .5 for k in near.query(p, 'dwithin', .5))
        known = [p for p in self.pools if any(p.distance(LineString((b['O'], Frame(b['O'], b['U'], 1).out(b['length'], 0)))) < 70 for b in self.blocks)]
        dry = [p for p in known if any(k < made and stands[k].intersection(p).area > .2 for k in near.query(p))]
        water = [p for p in known if p not in dry]
        for b in self.blocks:
            f = Frame(b['O'], b['U'], 1)
            shape = lambda q: Polygon([f.out(*c) for c in ((q[0], q[2]), (q[1], q[2]), (q[1], q[3]), (q[0], q[3]))])
            fine = [q for q in b['pools'] if not busy(shape(q)) and not any(shape(q).buffer(.6).intersects(p) for p in water)]
            gone += len(b['pools']) - len(fine)
            b['pools'] = fine
            water += [shape(q) for q in fine]
            line = LineString((b['O'], f.out(b['length'], 0)))
            b['dry'] = [[round(v, 1) for v in p.bounds] for p in dry if p.distance(line) < 70]
        wet = unary_union([p.buffer(.5) for p in water])
        for b in self.blocks:
            f, beds = Frame(b['O'], b['U'], 1), []
            for q in b['beds']:
                n = max(1, round((q[1] - q[0]) / 1.5))
                step = (q[1] - q[0]) / n
                for i in range(n):
                    u, v = q[0] + i * step, q[0] + (i + 1) * step
                    if Polygon([f.out(*c) for c in ((u, q[2]), (v, q[2]), (v, q[3]), (u, q[3]))]).buffer(q[4] * .5).intersects(wet):
                        plants.append(b['id'])
                    elif beds and abs(beds[-1][1] - u) < .02 and beds[-1][2:] == q[2:]:
                        beds[-1][1] = round(v, 2)
                    else:
                        beds.append([round(u, 2), round(v, 2), *q[2:]])
            b['beds'] = beds
        print('pools: from the map', len(known), 'of them given up', len(dry), 'made up', len(water) - len(known) + len(dry), 'dropped', gone, 'pieces of flower bed taken out', len(plants))

    def leave(self, i):
        """The outline gives way to what this file draws."""
        c = Polygon(self.rows[i][2]).centroid
        self.taken.add(i)
        self.block['gone'].append([round(c.x, 1), round(c.y, 1)])

    def verge(self, f, low, high):
        """The trees along the street that the canopy map shows: [d, height, width]. Peaks of one crown count once."""
        out = []
        for x, z, _, h, w, *_ in sorted(self.trees, key=lambda t: -t[3]):
            d, q = f.to(x, z)
            if low < d < high and self.kerb < q < self.front + 1 and all(abs(d - e[0]) > max(3.4, .42 * (w + e[2])) for e in out):
                out.append([d, h, w])
        return out

    # ------------------------------------------------------------ one side of one block
    def side_of_block(self, block, f, L, shapes, mine, others):
        r, F = self.rnd, self.front
        shapes = {i: p for i, p in shapes.items() if p.geom_type == 'Polygon' and p.centroid.y > 0}
        roads = unary_union([LineString([f.to(*p) for p in l.coords]).buffer(w / 2 + 2.5, cap_style=2, join_style=2) for w, l in others])
        closed = [f.poly(p.exterior.coords) for p in self.plots if p.distance(LineString((f.O, f.out(L, 0)))) < 60]
        closed += [f.poly(p.exterior.coords).buffer(.8) for p in self.pools if p.area > 100 and p.distance(LineString((f.O, f.out(L, 0)))) < 60]  # courts
        closed += [f.poly(p.exterior.coords) for p in self.rails if p.distance(LineString((f.O, f.out(L, 0)))) < 60]
        closed = unary_union(closed).buffer(.02)
        fences = [transform(l, lambda c: [f.to(*p) for p in c]) for l in self.fences if l.distance(LineString((f.O, f.out(L, 0)))) < 60]
        fences = unary_union(fences) if fences else LineString()
        shut = roads.union(closed)
        def edge(q, way):  # how far the block reaches along the street at this depth
            d = L / 2
            while -14 < d < L + 14 and not shut.contains(Point(d, q)):
                d += way * .1
            return round(d, 2) if -14 < d < L + 14 else None
        if shut.contains(Point(L / 2, F)) or shut.contains(Point(L / 2, F + 2.6)):
            return
        ends = [(edge(F, -1), edge(F + 2.6, -1)), (edge(F, 1), edge(F + 2.6, 1))]
        ends = [tuple((0 if k == 0 else L) if v is None else v for v in e) for k, e in enumerate(ends)]
        turns = [roads.buffer(.3).contains(Point(e[0], F)) for e in ends]  # a corner of the block, or the plot next door
        low, high = ends[0][0], ends[1][0]
        if high - low < 9:
            return
        inside = lambda i, p: low - 3 < p.centroid.x < high + 3 and (i in self.flats or not closed.contains(p.centroid))
        shapes = {i: p for i, p in shapes.items() if inside(i, p)}
        mine = [i for i in mine if i in shapes and (i in self.flats or i not in self.taken)]
        # the homes that face the street: nothing bigger stands before them
        big = sorted((i for i in mine if shapes[i].area > self.m['home'] and shapes[i].bounds[1] < 34), key=lambda i: shapes[i].bounds[1])
        row = []
        for i in big:
            a, b = span(shapes[i])
            if all(min(b, span(shapes[j])[1]) - max(a, span(shapes[j])[0]) < .45 * min(b - a, span(shapes[j])[1] - span(shapes[j])[0]) for j in row):
                row.append(i)
        row.sort(key=lambda i: shapes[i].centroid.x)
        # two outlines that touch are one house if one of them is small
        groups = []
        for i in row:
            if groups and shapes[groups[-1][-1]].distance(shapes[i]) < .4 and min(shapes[i].area, shapes[groups[-1][-1]].area) < self.m['joined']:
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
        # how much of this side lies under trees decides how much else is green: .4 is a leafy street of Newlands
        crowns = [(f.to(x, z), w) for x, z, _, _, w, *_ in self.trees if abs(x - f.O[0]) < L + 60 and abs(z - f.O[1]) < L + 60]
        shade = sum(math.pi * w * w / 4 for (d, q), w in crowns if low < d < high and self.kerb < q < 30)
        self.leafy = min(1.2, shade / ((high - low) * (30 - self.kerb)) / .4)
        solids, backs, fronts = [], [], []
        verge = self.verge(f, low + .8, high - .8)
        self.stems = [t[0] for t in verge]
        for n, (g, (d0, d1)) in enumerate(zip(groups, plots)):
            corner = (n == 0 and turns[0], n == len(groups) - 1 and turns[1])
            extra = [i for i in mine if i not in g and i not in row and d0 < shapes[i].centroid.x < d1 and shapes[i].area < self.m['small'] and shapes[i].bounds[1] < max(shapes[j].bounds[3] for j in g) + 5]
            deep = max(shapes[i].bounds[3] for i in g + extra)
            still = any(i in self.flats for i in g)
            behind = [shapes[i].bounds[1] for i in shapes if i not in g + extra and shapes[i].bounds[2] > d0 and shapes[i].bounds[0] < d1 and shapes[i].bounds[1] > max(shapes[j].bounds[1] for j in g) + 3]
            back = deep + r.uniform(5, 9)
            if behind and min(behind) < back + 1:
                back = max(deep + .8, (deep + min(behind)) / 2)
            taken = closed.intersection(box(d0, F, d1, back))
            if taken.area > 1 and taken.bounds[1] > deep - 1:
                back = max(taken.bounds[1], F + 3)  # up to the neighbour's wall
            road = roads.intersection(box(d0 + 1, F + 4, d1 - 1, back))
            if road.area > 1:
                back = max(road.bounds[1], F + 3)  # the next street comes first
            backs.append(round(min(back, 48), 2))
            know = self.fact(f, d0, d1)
            made = (self.grounds if still else self.plot)(block, f, g, extra, shapes, d0, d1, backs[-1], ends, corner, know)
            made['unwired'] = know.get('unwired')
            solids += made['solid']
            fronts.append(made)
            for i in g + extra:
                if still:
                    self.taken.add(i)
                else:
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
        walls = unary_union([s.buffer(-.12) for s in solids] + [p.buffer(-.15) for p in rest])
        def run(points, style):  # a line that stops where a building closes it
            line = LineString(points).difference(walls).difference(closed.buffer(-.1)).difference(roads.buffer(-.3))
            for piece in getattr(line, 'geoms', [line]):
                if piece.length > .5 and piece.difference(fences.buffer(.9)).length > .3 * piece.length:
                    c = [[round(x, 2), round(y * f.side, 2)] for x, y in piece.coords]
                    block['lines'].append([[*p, *style] for p in c[:-1]] + [c[-1]])
        for n, made in enumerate(fronts):
            d0, d1 = plots[n]
            chain, pieces = [], []
            for a, b, style in made['front']:  # a house that stands on the street closes the plot itself
                seg = LineString((a, b))
                if style[0] in ('gate', 'house') or not seg.intersects(walls):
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
            if n == 0 and turns[0]:
                run([(ends[0][1], F + 2.6), (left, backs[n])], [made['style'][0], {**made['style'][1], 'face': -f.side}])
            # a row that does not end at a crossing gets a wall there like any other
            if n == 0 and not turns[0]:
                run([(d0, F), (left, backs[n])], sides)
            if n == len(fronts) - 1 and not turns[1]:
                run([(d1, F), (right, backs[n])], sides)
            if n == len(fronts) - 1 and turns[1]:
                run([(ends[1][1], F + 2.6), (right, backs[n])], [made['style'][0], {**made['style'][1], 'face': f.side}])
            elif n < len(fronts) - 1:
                run([(d1, F), (d1, max(backs[n], backs[n + 1]) + (1.2 if not closed.is_empty and closed.distance(Point(d1, max(backs[n], backs[n + 1]))) < 1.2 else 0))], sides)
            run([(left, backs[n]), (right, backs[n])], sides)
            start = ((ends[0][1], F + 2.6), (d0 + 2.6, F)) if n == 0 and turns[0] else ((d0, F),)
            stop = ((d1 - 2.6, F), (ends[1][1], F + 2.6)) if n == len(fronts) - 1 and turns[1] else ((d1, F),)
            self.plots.append(Polygon([f.out(*p) for p in (*start, *stop, (right, backs[n]), (left, backs[n]))]).buffer(0))
            if r.random() < self.m['electric'] and fronts[n]['style'][1].get('h', 1.8) >= 1.7 and not made.get('unwired'):
                self.electric.append(self.plots[-1])
        block['zones'].append(f.rect(low - 3, high + 3, self.kerb + .3, max(backs) + 1.5))
        # the trees along the street stand where the canopy map has them, or at the edge of a drive that has to pass there
        shut = [(a, b) for m in fronts for a, b in m['gaps']]
        for d, h, w in verge:
            for a, b in shut:
                if a - .8 < d < b + .8:
                    d = a - .8 if d < (a + b) / 2 else b + .8
            room = 1 if h > 7.5 else max(1, w * .4)  # the leaves of a low tree hang lower than a sign
            d = next((d + k * .5 * e for k in range(9) for e in (1, -1) if not len(self.posts.query(Point(f.out(d + k * .5 * e, self.stem)), 'dwithin', room))), None)
            if d is not None and all(d <= a - .79 or d >= b + .79 for a, b in shut) and low < d < high and not any(s.distance(Point(d, self.stem)) < .8 for s in solids + rest):
                kind = 'plane' if h > 11 else 'broad' if h > 7.5 else 'young'
                block['trees'].append([round(d, 1), round(self.stem * f.side, 2), kind, round(h, 1), round(min(max(w, h * .55), h * 1.05), 1), round(-f.side * r.uniform(-.2, .5) * h / 10, 1)])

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
            'picket': ['fence', {'h': 1.1, 'col': r.choice([0xf4f2ec, 0xf4f2ec, 0xdedbd2, 0x6b7a72])}],
            'small wall': ['wall', {'h': round(r.uniform(.8, 1.25), 2), 'col': c}],
            'small bars': ['bars', {'h': round(r.uniform(1.2, 1.6), 2), 'foot': round(r.uniform(.4, .7), 2), 'col': r.choice([0x23282a, 0xf1eee7]), 'wall': c, 'piers': round(r.uniform(2.2, 3.4), 1)}],
            'timber': ['fence', {'h': h, 'col': 0x7a6a58}],
            'brick': ['wall', {'h': h, 'brick': 1, 'col': 0xb39a86, 'cap': 0xb39a86}],
        }[kind]

    # ------------------------------------------------------------ one plot
    def plot(self, block, f, main, extra, shapes, d0, d1, back, ends, corner, know):
        r, F, m = self.rnd, self.front, self.m
        at = f.out((d0 + d1) / 2, F + 8)
        house, solid, door = self.house(f, main, shapes, d0, d1, back, know)
        block['houses'].append(house)
        body = unary_union(solid)
        gates, gaps = [], []  # openings in the front: [from, to, depth, style or None for a garage]
        drive = know.get('drive') or self.pick('drive', m['drives'], at, 45)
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
            if not garage and not shed and 14 < p.area < self.m['small'] and c < F + 8 and b - a > 2.9 and a > solidfront[0] and b < solidfront[1] and not (box(a, 3, b, c - .2).intersects(body)):
                if c < F + 1.1:
                    c = max(self.kerb + 1.5, min(c, F))
                garage = self.garage(block, f, a, b, c, max(e, c + 4.8), paint, roof, know)
                made = len(block['houses']) - 1
                solid.append(box(a, c, b, max(e, c + 4.8)))
            else:
                if shed and p.bounds[1] < F + .2:  # it stands in the plot, not over the pavement
                    p = affinity.translate(p, 0, F + .2 - p.bounds[1])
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
                block['paved'].append(f.rect(a, b, self.kerb + .1, c) + [drive])
            else:
                gates.append([a, b, 'garage', c, made])
                block['paved'].append(f.rect(a, b, self.kerb + .1, c) + [drive])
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
            way = know['way'] if know.get('way') in ways else r.choice(ways) if ways else None
            put = f.to(*know['at'])[0] if 'at' in know else None  # where the way in is, if somebody has looked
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
                    block['paved'].append(f.rect(a, a + w, self.kerb + .1, deep) + [drive])
                    if r.random() < .5 and deep - hb[1] > 4.5:
                        block['houses'].append({'O': block['O'], 'U': block['U'], 'wings': [{'r': f.rect(a - .1, a + w + .1, deep - 5, deep), 'h': 2.5, 'post': 1, 'col': r.choice([0xe9e7e0, 0x8b8b85]), **({'slats': 1} if r.random() < .5 else {})}]})
            elif way == 'new':
                w = min(know.get('wide') or r.choice([3.4, 5.8, 6.2]), solidfront[1] - solidfront[0] - 2.4)
                places = [solidfront[0] + r.uniform(.2, 1.2), solidfront[1] - r.uniform(.2, 1.2) - w]
                if put is not None:
                    places = [min(max(put - w / 2, places[0]), places[1])] * 2
                a = min(places, key=lambda x: (stems(x, w), x != places[0 if atleft else 1]))
                atleft = a == places[0]
                c = F + r.choice([0, 0, r.uniform(.3, .9)])
                garage = self.garage(block, f, a, a + w, F, F + r.uniform(5.6, 6.2), paint, roof, know)
                solid.append(box(a, F, a + w, F + 5.7))
                gates.append([a, a + w, 'garage', c, len(block['houses']) - 1])
                block['paved'].append(f.rect(a, a + w, self.kerb + .1, F) + [drive])
            elif way == 'yard':
                w = r.uniform(3.4, 4.4)
                places = [solidfront[0] + .6, solidfront[1] - .6 - w]
                if put is not None:
                    places = [min(max(put - w / 2, places[0]), places[1])] * 2
                a = min(places, key=lambda x: (stems(x, w), x != places[0 if atleft else 1]))
                atleft = a == places[0]
                gates.append([a, a + w, 'drive'])
                block['paved'].append(f.rect(a, a + w, self.kerb + .1, F) + [drive])
                block['paved'].append(f.rect(a, a + w + 2.4 if atleft else a + w, F, hb[1] - 1.1) + [drive] if atleft else f.rect(a - 2.4, a + w, F, hb[1] - 1.1) + [drive])
        if know.get('edge', [''])[0] == 'open' and setback > 1:  # cars park on an open forecourt
            block['paved'].append(f.rect(d0 + .3, d1 - .3, F + .02, hb[1] - .3) + [drive])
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
                block['paved'].append(f.rect(g - .5, g + .5, self.kerb + .1, max(F + .5, door[1] - .9)) + [path])
            else:
                turn = max(F + 1.2, door[1] - 2)
                block['paved'].append(f.rect(g - .5, g + .5, self.kerb + .1, turn) + [path])
                block['paved'].append(f.rect(min(g, want) - .5, max(g, want) + .5, turn - 1, turn) + [path])
                block['paved'].append(f.rect(want - .5, want + .5, turn, max(turn + .3, door[1] - .9)) + [path])
        # the boundary along the street
        kind = self.pick('edge', self.grown(m['edges']), at)
        style = self.boundary(kind, at)
        low = kind in ('picket', 'small wall', 'small bars')
        h = style[1]['h'] if low else max(1.7, style[1].get('h', 1.8))
        pier = style[1].get('wall', style[1].get('col', 0xf1eee7)) if kind not in ('hedge', 'green bars', 'timber', 'picket') else r.choice([0xf1eee7, None])
        if kind == 'hedge':
            h = 1.9
        gname, gtype = self.pick('gate', GATES, at, 40)
        gcol = self.rnd.choice(GATECOL[gtype])
        if know.get('gate'):
            gtype, gcol = know['gate']
        if 'edge' in know:
            style = [know['edge'][0], dict(know['edge'][1])]
            kind = {'hedge': 'hedge', 'fence': 'timber'}.get(style[0], 'brick' if style[1].get('brick') else 'plain')
            h = style[1].get('h', 1.8)
            h = max(1.7, min(h, 2)) if h > 1.6 or kind == 'hedge' else max(h, .9)
            pier = style[1].get('wall') or (style[1].get('col') if style[0] in ('wall', 'panel') else None)
        pier = know.get('pier', pier)
        def gate(small):
            if know.get('gate') == 0:
                return ['open', {}]
            k = {'h': round(h - (.05 if small else 0), 2), 'type': (gtype if not small or 'gate' in know or r.random() < .6 else r.choice([17, 7])), 'col': gcol}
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
                run.append(([a, deep[0] + .15], [b, deep[0] + .15], ['house', {'top': block['houses'][deep[1]]['wings'][0]['h'] + .4}]))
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
        a, b = d0 + (3 if corner[0] else .3), d1 - (3 if corner[1] else .3)
        verge = self.edge_of_road(block, f, a, b, at, know)
        if verge in ('green', 'balls') and b - a > 2:
            narrow = m['verge'] < 2.4  # the pavement is too narrow for more than a strip
            block['beds'].append(f.rect(a, b, F - (1.3 if verge == 'green' and not narrow else .8), F - .25) + [round(r.uniform(.45, .8) * (.6 if narrow else 1), 2), r.choice([0, 1, 2, 3])])
        if verge == 'balls':
            d = a + 1
            while d < b - 1:
                if all(d + 1 < u or d - 1 > v for u, v in gaps):
                    block['balls'].append([round(d, 1), round((F - 1.1) * f.side, 2), round(r.uniform(.8, 1.3), 2)])
                d += r.uniform(1.8, 3)
        if setback > 2.9 and b - a > 2 and r.random() < .25 + self.leafy:
            t = min(setback - 1.9, r.uniform(.6, 1.1))
            size = round(r.uniform(.7, 1.25), 2)
            block['beds'].append(f.rect(a, b, F + .3 + size * .55, F + .6 + size * .55 + t) + [size, r.choice([0, 1, 2, 3])])
        if r.random() < .15 + .4 * self.leafy:  # along the front of the house
            block['beds'].append(f.rect(hb[0], hb[2], hb[1] - .9, hb[1] - .25) + [round(r.uniform(.5, .8), 2), r.choice([0, 2, 3])])
        # a pool where there is room for one
        known = [q for q in self.pools if d0 < f.to(*q.centroid.coords[0])[0] < d1 and F < f.to(*q.centroid.coords[0])[1] < back]
        if not known and r.random() < m['pools']:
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
        beside = ['wall', {'h': 1.8, 'col': real.WHITE}] if style[0] == 'open' else style  # an open forecourt is closed towards the next street
        return {'solid': solid, 'front': run, 'style': beside, 'gaps': gaps}

    def edge_of_road(self, block, f, a, b, at, know):
        """What lies between the kerb and the wall from a to b."""
        verge = know.get('verge') or real.VERGES.get(block['street']) or self.pick('verge', self.grown(self.m['verges']), at, 40)
        if verge in ('gravel', 'tar'):
            block['gravel'].append(f.rect(a, b, self.kerb + .15, self.front - .15) + [real.TAR if verge == 'tar' else self.rnd.choice([0xb8ab95, 0xa59c8c, 0xc2b8a4])])
        return verge

    def grounds(self, block, f, main, extra, shapes, d0, d1, back, ends, corner, know):
        """The plot of a block of flats: the building of the map with a wall, a fence or nothing before it, and its car park."""
        F, solid = self.front, [shapes[i] for i in main]
        style = [know['edge'][0], dict(know['edge'][1])] if 'edge' in know else self.boundary('plain', f.out((d0 + d1) / 2, F + 8))
        gtype, gcol = know.get('gate') or (17, 0x23282a)
        pier = know.get('pier', style[1].get('wall') or (style[1].get('col') if style[0] in ('wall', 'panel') else None))
        h = max(1.7, min(style[1].get('h', 1.8), 2)) if style[1].get('h', 1.8) > 1.6 else 1.4
        swing = ['gate', {'h': round(h, 2), 'type': gtype, 'col': gcol, **({'post': 0x3a3f40} if pier is None else {'pier': pier}), **({'brick': 1} if style[1].get('brick') else {})}]
        a, b = d0 + (3 if corner[0] else .3), d1 - (3 if corner[1] else .3)
        verge = self.edge_of_road(block, f, a, b, f.out((d0 + d1) / 2, F), know)
        setback = min(p.bounds[1] for p in solid) - F
        tar = know.get('yard', real.TAR)
        gaps = []
        for x, z, w in know.get('ways', []):
            d = min(max(f.to(x, z)[0], a + .6 + w / 2), b - .6 - w / 2)
            if b - a > w + 1.2 and all(d - w / 2 > v + 1 or d + w / 2 < u - 1 for u, v in gaps):
                gaps.append((d - w / 2, d + w / 2))
        gaps.sort()
        for u, v in gaps:
            lane = box(u, F, v, back - 1)
            deep = min([p.intersection(lane).bounds[1] - .3 for p in solid if p.intersects(lane)] + [back - 1])
            block['paved'].append(f.rect(u, v, self.kerb + .1, max(deep, F + .2)) + [tar])
        if (gaps or 'yard' in know) and setback > 4:
            block['paved'].append(f.rect(a, b, F + .25, F + setback - .8) + [tar])
        elif gaps or verge == 'green':
            for u, v in zip([a] + [v for _, v in gaps], [u for u, _ in gaps] + [b]):
                if v - u > 2 and setback > 1.6:
                    block['beds'].append(f.rect(u + .4, v - .4, F + .5, F + .5 + min(setback - 1, 1)) + [.9, 2])
        if style[0] == 'open' and 'yard' in know:
            block['paved'].append(f.rect(a, b, self.kerb + .1, F + .25) + [tar])
        run, now = [], [d0, F]
        if corner[0]:
            now = [d0 + 2.6, F]
            run.append(([ends[0][1], F + 2.6], now, style))
        last = [d1 - 2.6, F] if corner[1] else [d1, F]
        for u, v in gaps:
            if u - now[0] > .02:
                run.append((now, [u, F], style))
            run.append(([u, F], [v, F], swing))
            now = [v, F]
        run.append((now, last, style))
        if corner[1]:
            run.append((last, [ends[1][1], F + 2.6], style))
        beside = ['wall', {'h': 1.8, 'col': real.WHITE}] if style[0] == 'open' else style  # an open forecourt is closed towards the next street
        return {'solid': solid, 'front': run, 'style': beside, 'gaps': gaps}

    def frame_of(self, f, p, t):
        """The house's own directions: its middle and the way it is turned."""
        x, z = f.out(p.centroid.x, p.centroid.y)
        c, s = math.cos(t * f.side), math.sin(t * f.side)
        U = (f.U[0] * c - f.U[1] * s, f.U[0] * s + f.U[1] * c)
        g = Frame((x, z), U, f.side)
        return g, {'O': [round(x, 2), round(z, 2)], 'U': [round(v, 6) for v in U]}

    def garage(self, block, f, a, b, c, e, paint, roof, know):
        r, w = self.rnd, b - a
        col = know.get('door') or self.pick('garage door', [0xeceae4, 0x4b5258, 0x6b4a34, 0xd2d3d1, 0x3a3d40, 0x59655f], f.out(a, c), 50)
        side, h = f.face('f'), round(r.uniform(2.7, 3.1), 2)
        doors = [[side, (a + b) / 2, min(w - .7, 4.9), 2.15, col]] if w < 5 or r.random() < .5 else [[side, a + w * k, min(2.5, w / 2 - .4), 2.15, col] for k in (.26, .74)]
        flat = r.random() < .68 or w > 7.5
        wing = {'r': f.rect(a, b, c, e), 'h': h, 'wall': paint, 'win': 0, 'doors': [[s, round(x, 2), round(v, 2), y, k] for s, x, v, y, k in doors]}
        wing.update({'roof': 'flat', 'rim': .3, 'col': 0x9aa19f} if flat else {'roof': r.choice(['hip', 'gable']), 'run': 'o', 'col': roof, 'over': .25})
        block['houses'].append({'O': block['O'], 'U': block['U'], 'wings': [wing]})
        return a, b, c

    # ------------------------------------------------------------ one house
    def house(self, f, ids, shapes, d0, d1, back, know):
        r, m, F = self.rnd, self.m, self.front
        main = [shapes[i] for i in ids]
        tall = self.tall.get(max(ids, key=lambda i: shapes[i].area))
        # the raster reads the ridge of a house of one storey at 5 to 7 m and of two storeys at 8 or more
        double = tall[2] >= 7.5 if tall else r.random() < .25
        double = bool(know.get('two', double or know.get('home') == 'double'))
        whole = unary_union([p.buffer(.25, join_style=2) for p in main]).buffer(-.25, join_style=2)
        if whole.geom_type != 'Polygon':
            whole = max(whole.geoms, key=lambda p: p.area)
        c, t = whole.centroid, tilt(whole)
        at = f.out(c.x, c.y)
        g, turn = self.frame_of(f, whole, t)
        flat = affinity.translate(affinity.rotate(whole, -t, origin=c, use_radians=True), -c.x, -c.y)
        rects = [list(q) for q in wings(flat)]
        kind = know.get('home') or self.pick('home', [k for k in m['homes'] if k == 'flat' or (k == 'double') == double], at, 45)
        big = max(range(len(rects)), key=lambda i: (rects[i][1] - rects[i][0]) * (rects[i][3] - rects[i][2]))
        rects.insert(0, rects.pop(big))
        roof = know.get('roof') or self.pick('roof', m['roofs'][kind], at, 75)
        paint = know.get('paint') or self.pick('paint', m['walls'], at, 32)
        brick = bool(know['brick']) if 'brick' in know else 'paint' not in know and kind in ('hip', 'gable') and r.random() < m.get('brick', .1)
        iron = kind == 'iron' or bool(know.get('tile'))
        if brick:
            paint = 0xb39a86
        two = double
        h = round(r.uniform(5.3, 6.1), 2) if two else round(r.uniform(3, 3.7) if kind != 'iron' else r.uniform(3.4, 3.9), 2)
        pitch = {'hip': r.uniform(.5, .72), 'gable': r.uniform(.62, .95), 'iron': r.uniform(.4, .62), 'double': r.uniform(.42, .62), 'flat': 0}[kind]
        if tall and pitch:  # as steep as the measured height asks for
            across = min(rects[0][1] - rects[0][0], rects[0][3] - rects[0][2])
            pitch = max(.35, min(.9, (tall[3] - .4 - h) / (across / 2)))
        if know.get('steep'):
            pitch = .9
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
                w.update(h=h, f=2 if two else 1, roof='gable' if kind == 'gable' or know.get('gable', kind == 'iron' and 'home' not in know and r.random() < .4) else 'hip', col=roof, pitch=round(min(pitch, 7.2 / thin), 2))
                if iron:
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
        room -= abs(math.sin(t)) * width / 2
        bayat = None
        if kind != 'flat' and len(rects) < 4 and width > 9 and room > 3 and t == 0 and (r.random() < .75 if 'bay' not in know else know['bay']):
            w, deep = r.uniform(3.6, min(5.4, width * .45)), r.uniform(.9, min(2.4, room - 1.8))
            places = [a for a in (q[0] + .3, q[1] - .3 - w, q[0] + r.uniform(.5, width - w - .5)) if free(a - .4, a + w + .4, q[2])]
            if places:
                a = r.choice(places)
                bayat = (a, a + w)
                x = [a, a + w, q[2] - deep, q[2] + min(3, (q[3] - q[2]) * .45)]
                out.append({'q': x, 'r': None, **base, 'win': bay, 'h': first['h'], 'f': first['f'], 'roof': 'gable' if r.random() < .7 else 'hip', 'run': 'o', 'col': roof, 'pitch': round(min(.95, pitch * 1.15), 2), **({'tile': 21} if iron else {}), **({'barge': 0x2e2b28 if dark else 0xf1eee6} if kind == 'gable' else {})})
        # a stoep under its own roof
        stoep = None
        if room > (2.6 if know.get('stoep') else 4) and kind != 'flat' and width > 7 and r.random() < know.get('stoep', .85 if kind == 'iron' else .4):
            a, b = q[0] + .2, q[1] - .2
            if bayat:
                a, b = max(((a, bayat[0]), (bayat[1], b)), key=lambda e: e[1] - e[0])
            deep = min(r.uniform(1.7, 2.4), room - .8)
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
        w['front'] = [[g.face('f'), round(x, 2), *([know['front']] if 'front' in know else [])]]
        y = w['q'][2]
        ct, st = math.cos(t), math.sin(t)
        door = (c.x + x * ct - y * st, c.y + x * st + y * ct)
        # chimneys and what lies on the roof
        stacks = []
        if kind != 'flat' and (know.get('chimneys') or r.random() < .7):
            for _ in range(know.get('chimneys') or (2 if r.random() < .3 else 1)):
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
    def put_poles(self, blocks):
        """Poles down one side of the street, where no gate is, and a wire from them to the houses."""
        r, spots, side = self.rnd, [], self.rnd.choice([-1, 1])
        tar = unary_union([l.buffer(w / 2, cap_style=2) for n, w, l in self.roads if n])  # where a street bends or another one joins at a sharp angle
        for b in blocks:
            f = Frame(b['O'], b['U'], side)
            kerb = min(abs(v) for z in b['zones'] for v in z[2:]) - .3
            shut = [(q[0], q[1]) for q in b['paved'] if (q[2] + q[3]) * side > 0 and min(abs(q[2]), abs(q[3])) < kerb + .5]
            zone = next((z for z in b['zones'] if (z[2] + z[3]) * side > 0), None)
            if not zone:
                continue
            d = zone[0] + 5
            while d < zone[1] - 4:
                if tar.distance(Point(f.out(d, kerb + .55))) > .05 and all(d < a - .7 or d > c + .7 for a, c in shut) and all(abs(t[0] - d) > 2.2 or t[1] * side < 0 for t in b['trees']):
                    spots.append((f.out(d, kerb + .55), f, b))
                    d += r.uniform(26, 36)
                else:
                    d += .6
        made = [[round(x, 2), round(z, 2), round(r.uniform(7.6, 8.4), 1), int(r.random() < .35), int(n % 2 == 0), round(math.atan2(-f.U[1] * -f.side, f.U[0] * -f.side), 3), []] for n, ((x, z), f, b) in enumerate(spots)]
        for n, (pole, (_, f, b)) in enumerate(zip(made, spots)):
            b['poles'].append(pole)
            if n and math.dist(pole[:2], made[n - 1][:2]) < 75:
                pole[6].append(made[n - 1][:3])
            homes = []
            for c in blocks:
                for h in c['houses']:
                    w = h['wings'][0]
                    if 'front' not in json.dumps(h) or math.dist(h['O'], pole[:2]) > 60:
                        continue
                    k, e = Frame(h['O'], h['U'], 1), w['r']
                    near = min((k.out(p, q) for p in e[:2] for q in e[2:]), key=lambda c: math.dist(c, pole[:2]))
                    homes.append((math.dist(near, pole[:2]), near, w['h']))
            for dist, (x, z), h in sorted(homes)[:r.choice([1, 2, 2, 3])]:
                if dist < 32:
                    pole[6].append([round(x, 1), round(z, 1), round(h - .1, 1), 0])


def store(area, blocks):
    """Puts every block into the tables of the map squares it reaches, in place of what an earlier run put there."""
    where = collections.defaultdict(list)
    for b in blocks:
        f = Frame(b['O'], b['U'], 1)
        ps = [f.out(d, o) for z in b['zones'] for d in z[:2] for o in z[2:]]
        ps += [f.out(d, o) for d in (0, b['length']) for o in (-7, 7)]
        lo, hi = [min(p[k] for p in ps) // 500 for k in (0, 1)], [max(p[k] for p in ps) // 500 for k in (0, 1)]
        for i in range(int(lo[0]), int(hi[0]) + 1):
            for j in range(int(lo[1]), int(hi[1]) + 1):
                where[i, j].append(b)
    for path in glob.glob(f'{CITY}/{area}/*.js'):
        t = open(path).read()
        end = t.rindex('}')
        cut = t.find(',"homes":[')
        new = t[:cut if cut > 0 else end]
        mine = where.get(tuple(map(int, os.path.basename(path)[:-3].split('_'))))
        if mine:
            new += ',"homes":' + json.dumps(mine, separators=(',', ':'))
        new += t[end:]
        if new != t:
            open(path, 'w').write(new)


def main():
    listed, done = [], collections.defaultdict(list)
    only = sys.argv[1:]  # rows and streets
    for n, (area, seed, groups) in enumerate(STREETS, 1):
        names = [n for _, g in groups for n in g]
        now = names if not only or str(n) in only else [k for k in names if k in only]
        old = {}
        if now != names:  # the other streets stay as they are
            for path in glob.glob(f'{CITY}/{area}/*.js'):
                t = open(path).read()
                old.update({b['id']: b for b in json.loads(t[t.index('{'):t.rindex('}') + 1]).get('homes', []) if b['street'] in names and b['street'] not in now})
        blocks = [old[k] for k in sorted(old)]
        if now:
            builder = Builder(area, seed, groups, len(done[area]))
            blocks = sorted([b for b in builder.build() if b['street'] in now] + blocks, key=lambda b: names.index(b['street']))
            for name, places in builder.facts.items():
                for k, p in enumerate(places):
                    if (name, k) not in builder.known:
                        print('no plot found for what is known at', (p.x, p.y), 'on', name)
            if None in builder.flats or None in builder.left:
                print('a building in tools/real_homes.py is not on the map:', builder.flats.get(None))
        for k, b in enumerate(blocks):
            b['id'] = len(done[area]) + k
        done[area] += blocks
        for name in names:
            mine = [b for b in blocks if b['street'] == name]
            print(f'{name}: {len(mine)} blocks,', sum('front"' in json.dumps(h) for b in mine for h in b['houses']), 'homes,', sum(len(b['gone']) for b in mine), 'buildings replaced,', sum(len(b['trees']) for b in mine), 'trees,', sum(len(b['poles']) for b in mine), 'poles')
            listed += [[area, name, b['id'], *b['O'], *b['U'], b['length'], b['width']] for b in mine]
    for area, blocks in done.items():
        store(area, blocks)
    with open(f'{CITY}/homes-data.js', 'w') as f:
        f.write('// Made by tools/homes.py: the blocks whose homes it made, which arrive with the squares of the map. See city/homes.js.\n'
                '// part of the map, street, number, one end, direction, length, width\nCITY.homes=[\n' + ',\n'.join(json.dumps(b, separators=(',', ':')) for b in listed) + ']\n')


main()
