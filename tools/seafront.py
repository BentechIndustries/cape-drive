#!/usr/bin/env python3
"""The beach road. Where a road runs along the made-up edge of the island, it gets a sea front: a strip of lawn with palms, a promenade, a low
sea wall with gaps that lead down to the sand, and a beach. All of it follows the tar, bends, turning circles and slip roads too, at the
same distance everywhere. A road that lies high gets a grass bank down to the promenade.

    python3 tools/seafront.py         # for all of COASTS, or `m5` or `south` for one of them, after tools/city.py and tools/area_land.py have run once for their areas

It writes city/seafront-data.js, which holds the lines and everything that stands along them. These read it:
  tools/island.py      the shore: it takes the place of the made-up one for as far as it goes
  tools/city.py        the ground: lawn, paving and sand. No house or tree of the map stays on them
  tools/area_land.py   the heights
  city/seafront.js     draws the wall, the benches and all the things on the beach
So run island.py, then city.py and area_land.py for the area again after it, and tools/rivers.py, tree_sites.py and map_edge.py as ever.

To give another road a sea front, add its area to FRONTS with the part of the map in which the front belongs to it, and to one of COASTS. Two areas that lie side
by side get one front without a seam, because all of it is worked out at once.
"""
import json, math, os, sys

import numpy as np
import shapely, shapely.ops
from shapely.geometry import LineString, Point, Polygon, box

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import south_road
from green_point import polys, pts

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'city'); DATA = os.path.join(OUT, 'seafront-data.js')

# Whose front it is, by where it lies
FRONTS = {'east': Polygon([(8606, -700), (12000, -700), (12000, 8128), (9400, 8128), (8900, 4300), (8300, 1500), (8300, 500), (8606, 100)]),
          'kenilworth': Polygon([(9400, 8128), (12000, 8128), (12000, 9700), (9400, 9700)]), 'wynberg': box(8900, 9700, 12000, 10980), 'plumstead': box(8900, 10980, 12000, 13416), **south_road.FRONTS}
SEA = [(11500, 3000)]  # a spot in the water off each stretch of coast
# The country behind the coast road, roughly as far as its middle. What is open there is no sea
LAND = Polygon([(7000, 0), (8520, -40), (8850, 100), (8843, 340), (8848, 380), (8832, 420), (8650, 580), (8540, 780), (8510, 860), (8499, 940), (8517, 1060), (8562, 1180), (8743, 1460), (8781, 1580), (8809, 1860), (8835, 1940), (9126, 2500), (9142, 2620), (9078, 2860), (9081, 2980),
                (9383, 3740), (9446, 3860), (9511, 3940), (9957, 4340), (10080, 4500), (10141, 4660), (10261, 5260), (10252, 5500), (10004, 6620), (9954, 6780), (9849, 7020), (9819, 7140), (9766, 8100), (9765, 8158), (9772, 8289), (9838, 8984), (9839, 9031), (9837, 9083), (9819, 9180), (9802, 9237), (9780, 9289),
                (9732, 9372), (9698, 9418), (9640, 9479), (9414, 9700), (9286, 9826), (9232, 9896), (9183, 9989), (9164, 10040), (9146, 10103), (9134, 10195), (9134, 10262), (9178, 10768), (9204, 10980), (9237, 11155), (9276, 11313), (9291, 11382),
                (9314, 11458), (9465, 11871), (9676, 12404), (9697, 12490), (9720, 12645), (9732, 12692), (9771, 12781), (9822, 12878), (9848, 12935), (9868, 12994), (9882, 13050), (9891, 13108), (9896, 13177), (9895, 13224), (9891, 13272), (9882, 13334),
                (9865, 13415), (7000, 13415)])
# The coast road goes on past the last area that is built, as [half its width, line]. Without this the front would turn away from it there
AHEAD = [(4, [(8520, -56), (8300, -30), (7900, 20)])]
# What stands between the coast road and the sea on the map, a few houses and the piece of street in front of them, makes way for the front
SWEPT = {'wynberg': [box(9204, 10855, 9245, 10895)], 'plumstead': [Polygon([(9668, 12290), (9705, 12290), (9780, 12480), (9780, 12540), (9716, 12536), (9716, 12500), (9704, 12440)])]}
COAST_ROADS = ('Black River Parkway', 'Kromboom Parkway', 'Settlers Way')  # freeways, with a shoulder outside their yellow lines
# Coasts that lie apart are worked out one by one: the areas along each, a spot in its water, the country behind it and the road ahead,
# as lines like those of AHEAD or by the name of the area that has it
COASTS = {'m5': (('east',), SEA, LAND, AHEAD + ['kenilworth']), 'prince': (('kenilworth', 'wynberg', 'plumstead'), [(11500, 10500)], LAND, ['east', 'beach']), 'south': (('beach',), south_road.SEA, south_road.LAND, south_road.AHEAD)}
BRIDGE = 'Promenade'  # the name of the footbridges over the mouths of rivers

LAWN, WALK, SAND = 6.5, 6.5, 58  # metres from the tar to the promenade, across it, and from its wall to the shore, where the ground lies 40 cm under water
BEND, BAY = 75, 150              # the tightest bends of the wall and of the shore, seen from the sea
FLAT, BANK = 1.2, 2.7            # a road higher than this many metres (the sea lies at -3.6) has a bank, 1 in 2.7, down to the promenade
GAP, EVERY = 3.6, 74             # openings in the wall
HC, HX, HZ, HW, HN = 14, -7440, -2500, 1321, 1415


# ------------------------------------------------------------------ what the other tools ask
def data():
    return json.loads(open(DATA, encoding='utf8').read()[len('CITY.seafront='):]) if os.path.exists(DATA) else {}


_shapes = {}


def shapes(name):
    """The ground of an area's front: dict of polygons, or None. `sea` is the open water off it, `all` everything between the road and that."""
    if name not in FRONTS or name not in data().get('areas', {}): return None
    if name not in _shapes:
        a = data()['areas'][name]; _shapes[name] = {k: shapely.union_all([Polygon(p[0], p[1:]).buffer(0) for p in v]) for k, v in a.items()}
        _shapes[name]['all'] = shapely.union_all([_shapes[name][k].buffer(.02) for k in ('lawn', 'walk', 'band', 'path', 'sand', 'gap')])
    return _shapes[name]


def ring(name, land):
    """The area with its front, down to the water."""
    s = shapes(name)
    return land if s is None else shapely.union_all([Polygon(p.exterior) for p in polys(shapely.union_all([land, s['all']]).difference(s['sea']))])


def open_beach(name):
    """The sand and the water, from a few metres past the wall."""
    s = shapes(name)
    return Polygon() if s is None else shapely.union_all([s['sand'], s['sea']]).difference(shapely.union_all([LineString([q[:2] for q in l]).buffer(11) for l in data()['line']]))


def under_water(name):
    """The bottom of the sea along the beach, as far out as its height is worked out here."""
    s = shapes(name)
    return [] if s is None else [s['sea'].intersection(s['sand'].buffer(75))]


def mouths(name):
    """Where wide rivers come out through the beach: [half the width, line from the wall to deep water]."""
    return data().get('mouths', {}).get(name, [])


def bridges(name, ground):
    """The footbridges there, as raised roads for tools/area_land.py. city/seafront.js draws them."""
    out = []
    for a, b in data().get('bridges', {}).get(name, []):
        p = [[round(a[k] + (b[k] - a[k]) * t, 2) for k in (0, 1, 2)] for t in (0, .5, 1)]
        out.append([WALK, [[x, z, y, round(max(3.1, y - ground(x, z)), 2)] for x, z, y in p], [0, 0, 0, 0], BRIDGE, dict(own=True)])
    return out


def layers(name):
    """What the ground is laid with, for tools/city.py: [layer, shape]."""
    s = shapes(name)
    return [] if s is None else [(3, s['walk']), (2, s['band']), (3, s['path']), (15, s['lawn']), (6, s['sand'])]


def shore(old):
    """The made-up shore of tools/island.py with the front's own in its place, as far as there is one."""
    line = [tuple(q) for q in old]
    for new in data().get('shore', []):
        near = lambda q: min(range(len(line)), key=lambda i: math.hypot(line[i][0] - q[0], line[i][1] - q[1]))
        i, j = near(new[0]), near(new[-1])
        if i > j: new, i, j = new[::-1], j, i
        line = line[:i] + [tuple(q) for q in new] + line[j + 1:]
    return line


def level(H, X, Z, name, tar):
    """The ground with the front: level beside the road, a bank where the road lies high, a level promenade, and sand that falls evenly to the water."""
    s = shapes(name)
    if s is None: return H
    d = data(); P = shapely.points(X, Z); out = H.copy()
    reach = shapely.union_all([s['all'], *under_water(name)]); shapely.prepare(reach); at = np.argwhere(shapely.contains(reach, P))
    walls = [LineString([q[:2] for q in w]) for w in d['wall']]; tops = [np.array([q[2] for q in w]) for w in d['wall']]; run = [np.array([0, *np.cumsum(np.hypot(*np.diff(np.array([q[:2] for q in w]), axis=0).T))]) for w in d['wall']]
    coast = shapely.union_all([LineString(q) for q in d['shore']]); shapely.prepare(tar); shapely.prepare(s['sand']); shapely.prepare(s['sea'])
    for a, b in at:
        p = P[a, b]; k = min(range(len(walls)), key=lambda i: walls[i].distance(p)); w = walls[k]; m = w.project(p); top = float(np.interp(m, run[k], tops[k])); far = w.distance(p); road = tar.distance(p)
        if s['sea'].contains(p): out[a, b] = -4 - .07 * coast.distance(p)
        elif s['sand'].contains(p): e = coast.distance(p); out[a, b] = -4 + (top + 4) * (e / (e + far) if e + far else 1)
        elif road > HC + 1:  # a corner of the grid nearer than this would tilt the road
            f = max(0, far - WALK - 1); g = road - HC - 1; q = shapely.ops.nearest_points(tar, p)[0]; edge = _at(H, X, Z, q.x, q.y)
            out[a, b] = top if f + g == 0 else top + (edge - top) * f / (f + g)
        elif H[a, b] < top - .3: out[a, b] = top
    return out


def _at(H, X, Z, x, z):
    u, v = min(max((x - X[0, 0]) / HC, 0), H.shape[1] - 1.001), min(max((z - Z[0, 0]) / HC, 0), H.shape[0] - 1.001); i, j = int(u), int(v); f, g = u - i, v - j
    return float((H[j, i] * (1 - f) + H[j, i + 1] * f) * (1 - g) + (H[j + 1, i] * (1 - f) + H[j + 1, i + 1] * f) * g)


# ------------------------------------------------------------------ setting it out
def table(path, start):
    text = open(os.path.join(OUT, path), encoding='utf8').read().strip(); return json.loads(text[text.index(start) + len(start):].rstrip(';)\n'))


def opened(g, r):
    return g.buffer(-r, quad_segs=12).buffer(r, quad_segs=12)


def survey(whole, areas, ahead):
    """The roads the front follows, as [half the width of the tar, line], and the height of the ground at a place."""
    import area_land, coast_ends
    H = area_land.with_others(area_land.heights()); roads = []
    for name in [*areas, *(k for k in ahead if isinstance(k, str))]:
        if not os.path.exists(os.path.join(OUT, f'{name}-land.js')): continue
        land, area = table(f'{name}-land.js', 'CITY.ground('), table(f'{name}.js', 'CITY.area(')
        roads += [(r[1] / 2 + (area_land.city.shoulder(r[1]) if name in area_land.city.FREEWAYS and r[0] in COAST_ROADS else 0), LineString([q[:2] for q in r[2]])) for r in area['R'] if len(r[2]) > 1]
        roads += [(b[0] / 2, LineString([q[:2] for q in b[1]])) for b in land['decks'] if len(b) < 4 or b[3] != BRIDGE]
        roads += [(w / 2, LineString(p)) for _, w, p, _ in coast_ends.LINKS.get(name, [])]  # a new one is not in the tables yet
    away = shapely.union_all([g for v in SWEPT.values() for g in v]); roads = [q for q in roads if not q[1].intersects(away)]
    X, Z = np.meshgrid(HX + HC * np.arange(HW), HZ + HC * np.arange(HN)); return [(w, l) for w, l in roads + [(w, LineString(p)) for w, p in (q for q in ahead if not isinstance(q, str))] if l.intersects(whole.buffer(900))], lambda x, z: _at(H, X, Z, x, z)


def smooth(v, step, wide):
    n = max(1, round(3 * wide / step)); k = np.exp(-.5 * (np.arange(-n, n + 1) * step / wide) ** 2); return np.convolve(np.pad(v, n, mode='edge'), k / k.sum(), mode='valid')


def seaward(g, spots):
    """The part of a shape that is joined to the open sea."""
    return shapely.union_all([p for p in polys(g) if any(p.contains(Point(q)) for q in spots)])


def rim(sea, wide):
    """Its edge towards the land, as one line, with the sea on the left of someone who walks along it (on a map with south at the bottom)."""
    l = sea.boundary.difference(wide.boundary.buffer(1)); l = shapely.line_merge(l) if l.geom_type == 'MultiLineString' else l
    l = max(getattr(l, 'geoms', [l]), key=lambda q: q.length); a, b = l.interpolate(l.length / 2), l.interpolate(l.length / 2 + 1)
    return l if sea.contains(Point(a.x + (b.y - a.y) * 2, a.y - (b.x - a.x) * 2)) else l.reverse()


def beyond(l, end):
    """A point far past the end of a line."""
    a, b = (l.coords[0], l.coords[3]) if end == 0 else (l.coords[-1], l.coords[-4]); d = math.hypot(a[0] - b[0], a[1] - b[1]); return a[0] + (a[0] - b[0]) / d * 1500, a[1] + (a[1] - b[1]) / d * 1500


def rivers_out(wall, sea, coast, areas):
    """Where wide rivers cross the front: [area, from, to along the wall, half the width, line from the wall to just past the shore, its bed]."""
    import city, green_point as gp, rivers
    out = []
    for name in areas:
        (gp.CACHE, gp.BBOX) = city.NORTH.get(name, (city.ISLAND_CACHE, city.ISLAND_BBOX)); city.CACHE = gp.CACHE
        for _, _, w, _, l, _ in rivers.courses(gp, gp.world, shapely.geometry.shape):
            if w < 10 or not l.intersects(wall): continue
            l = rivers.smooth(l, w * .7); c = l.intersection(wall)
            for c in getattr(c, 'geoms', [c]):
                if not FRONTS[name].contains(c): continue
                s = l.project(c); e = 1 if sea.contains(l.interpolate(s + 6)) else -1; near = shapely.ops.substring(l, max(0, s - 45), min(l.length, s + 45))
                a = next(p for t in range(1, 90) for p in [l.interpolate(s + e * t)] if wall.distance(p) > 11 or t == 89); open_ = sea.buffer(-w / 2).union(a.buffer(w))
                q = min((q for t in np.arange(0, coast.length, 10) for q in [coast.interpolate(t)] if a.distance(q) < 700 and open_.contains(LineString([a, q]))), key=a.distance); d = a.distance(q)  # the shortest way out that does not cross a headland
                at = [wall.project(Point(p)) for g in [wall.intersection(near.buffer(w / 2 + 8.5))] for g in getattr(g, 'geoms', [g]) for p in (g.coords[0], g.coords[-1])]
                out.append([name, min(at), max(at), w / 2, [[round(a.x, 1), round(a.y, 1)], [round(q.x, 1), round(q.y, 1)], [round(q.x + (q.x - a.x) / d * 14, 1), round(q.y + (q.y - a.y) / d * 14, 1)]], l.buffer(w / 2 + 9)])
    return out


def rnd(x, z, k=0):
    return (math.sin(x * 127.1 + z * 311.7 + k * 74.7) * 43758.5453) % 1


def meets(g, whole, what, near, fade):
    """The shape or line g, bent a little so that it goes on where another coast, worked out before, ends at the border of this one."""
    ends = [Point(q[:2]) for l in data().get(what, []) if not whole.contains(Point(l[len(l) // 2][:2])) for q in (l[0], l[-1])]; edge = g.boundary if hasattr(g, 'exterior') or g.geom_type == 'MultiPolygon' else g; pulls = []
    for e in ends:
        if whole.distance(e) < 1 and edge.distance(e) < near: p = shapely.ops.nearest_points(edge, e)[0]; pulls.append((p.x, p.y, e.x - p.x, e.y - p.y))
    if not pulls: return g
    def bend(q):
        q = np.array(q); out = q.copy()
        for x, y, u, v in pulls: d = np.clip(1 - np.hypot(q[:, 0] - x, q[:, 1] - y) / fade, 0, 1); k = d * d * (3 - 2 * d); out[:, 0] += k * u; out[:, 1] += k * v
        return out
    print('goes on from', [[round(v, 1) for v in p] for p in pulls]); return shapely.transform(shapely.segmentize(g, 5), bend)


def front(areas, spots, land_, ahead):
    """Everything about one coast, as it goes into the file."""
    import coast_ends
    whole = shapely.union_all([FRONTS[k] for k in areas]); wide = whole.buffer(700).difference(land_); roads, high = survey(whole, areas, ahead)
    tar = shapely.union_all([l.buffer(w, cap_style='flat', quad_segs=6) for w, l in roads]); near = [land_]
    for w, l in roads:
        n = max(1, math.ceil(l.length / 15)); q = [l.interpolate(i / n, normalized=True) for i in range(n + 1)]; h = smooth(np.array([high(a.x, a.y) for a in q]), l.length / n or 1, 40)
        near += [LineString([a, b]).buffer(w + LAWN + WALK + BANK * max(0, max(s, t) - FLAT), quad_segs=12) for a, b, s, t in zip(q, q[1:], h, h[1:]) if a.distance(b) > .01]
    near = shapely.union_all(near).buffer(30, quad_segs=12).buffer(-30, quad_segs=12)
    sea = seaward(opened(wide.difference(near), BEND), spots); sea = meets(sea, whole, 'wall', 6, 90); wall = rim(sea, wide); land = wide.difference(sea)
    coast = rim(seaward(opened(wide.difference(land.buffer(SAND, quad_segs=12)), BAY), spots), wide)
    # the shore is never a straight line
    s = np.arange(0, coast.length, 12); wave = 5 * np.sin(s / 330 * 2 * np.pi + 1) + 3 * np.sin(s / 141 * 2 * np.pi + 2) + 1.6 * np.sin(s / 62 * 2 * np.pi)
    at, to = [coast.interpolate(t) for t in s], [coast.interpolate(min(t + 1, coast.length)) for t in s]
    coast = LineString([(p.x + (q.y - p.y) * k, p.y - (q.x - p.x) * k) for p, q, k in zip(at, to, wave) if q.distance(p) > .5])
    coast = meets(coast, whole, 'shore', 25, 160)
    surf = seaward(shapely.ops.split(wide, LineString([beyond(coast, 0), *coast.coords, beyond(coast, -1)])), spots)
    # the promenade and its height: that of the road beside it, or the foot of the bank
    inner = land.buffer(-WALK, quad_segs=12); walk = shapely.union_all([p for p in polys(land.difference(inner)) if p.distance(wall) < 1]); sand = sea.difference(surf)
    apron = shapely.union_all([p for p in polys(inner.difference(tar.buffer(.05))) if p.distance(wall) < WALK + 1]).intersection(wall.buffer(75))
    n = math.ceil(wall.length / 10); q = [wall.interpolate(i / n, normalized=True) for i in range(n + 1)]
    tops = smooth(np.array([min(FLAT, max(-2.2, high(e.x, e.y))) for p in q for e in [shapely.ops.nearest_points(tar, p)[0]]]), wall.length / n, 35)
    top = lambda m: float(np.interp(m, np.linspace(0, wall.length, n + 1), tops))
    way = lambda m: _way(wall, m)
    def spot(m, out):
        """The place m metres along the wall and `out` metres from it, towards the sea or, below zero, towards the road; and the way to the sea."""
        p, (u, v) = wall.interpolate(m), way(m); return p.x + v * out, p.y - u * out, math.atan2(v, -u)
    # openings: first where rivers come out and where roads end, then others in between
    out = rivers_out(wall, sea, coast, areas); mouths, holes = [((a + b) / 2, (b - a) / 2) for _, a, b, *_ in out], []
    for k in areas:
        for x, z, r in coast_ends.TURNS.get(k, []):
            m = wall.project(Point(x, z))
            if wall.distance(Point(x, z)) < 90 and whole.contains(wall.interpolate(m)) and all(abs(m - o) > w + 9 for o, w in mouths): holes.append(m)
    ends = holes[:]; free = lambda m, gap: all(abs(m - o) > w + gap for o, w in mouths)
    for m in np.arange(EVERY / 2, wall.length, EVERY):
        m += (rnd(m, 1) - .5) * 14
        if free(m, 9) and all(abs(m - o) > EVERY * .6 for o in holes): holes.append(m)
    holes = sorted(m for m in holes if whole.contains(wall.interpolate(m)))
    river = shapely.union_all([shapely.ops.substring(wall, m - w, m + w).buffer(WALK + .3, cap_style='flat') for m, w in mouths] or [Polygon()]); gap = river.intersection(walk); bed = shapely.union_all([g for o in out for g in (o[5], LineString(o[4]).buffer(o[3] + 13))] or [Polygon()])
    paths = [LineString([spot(m, -.5)[:2], spot(m, 3)[:2]]).buffer(GAP / 2, cap_style='flat') for m in holes]
    for m in ends:  # from the pavement round the turning circle to the promenade
        x, z, r = min((t for k in areas for t in coast_ends.TURNS.get(k, [])), key=lambda t: wall.interpolate(m).distance(Point(t[:2]))); a = spot(m, -WALK + .5)
        paths.append(LineString([a[:2], (x, z)]).buffer(2, cap_style='flat').difference(Point(x, z).buffer(r + 4)))
    paths = shapely.union_all(paths).difference(tar)
    band = walk.intersection(wall.buffer(1.3)).difference(river); walk = walk.difference(band).difference(river); lawn = apron.difference(paths); sand = sand.difference(paths)
    # the wall in pieces, with the height of the promenade
    edges = sorted([(m - GAP / 2, m + GAP / 2) for m in holes] + [(m - w, m + w) for m, w in mouths]); pieces, start = [], 0
    for a, b in [*edges, (wall.length, wall.length)]:
        if a - start > 2: pieces.append(shapely.ops.substring(wall, start, a))
        start = b
    pieces = [l for p in pieces for l in getattr(p.intersection(whole), 'geoms', [p.intersection(whole)]) if l.length > 2]
    things = furnish(wall, spot, top, holes, ends, mouths, whole, lawn.difference(shapely.union_all([bed, houses(whole, areas)])), sand.difference(bed), tar, coast)
    r1 = lambda c, *more: [round(c[0], 1), round(c[1], 1), *more]; cover = lambda g, own: [[[r1(c) for c in ring.coords] for ring in (p.exterior, *p.interiors)] for p in polys(g.intersection(own).simplify(.12)) if p.area > .5]
    grounds = {k: {n: cover(g, own) for n, g in dict(lawn=lawn, walk=walk, band=band, path=paths, sand=sand, gap=gap, sea=surf).items()} for k, own in FRONTS.items() if k in areas}
    parts = lambda l, least: [q for l in [l.intersection(whole)] for q in getattr(l, 'geoms', [l]) if q.length > least]; long = wall.intersection(whole)
    data = dict(areas=grounds, line=[[r1(l.interpolate(m).coords[0], round(top(wall.project(l.interpolate(m))), 2)) for m in np.arange(0, l.length, 8)] for l in parts(wall, 100)], shore=[[r1(c) for c in l.simplify(.4).coords] for l in parts(coast, 300)],
                wall=[[r1(c, round(top(wall.project(Point(c))), 2)) for c in l.simplify(.06).coords] for l in pieces], mouths={k: [o[3:5] for o in out if o[0] == k] for k in areas},
                bridges={k: [[r1(spot(m, -WALK / 2), round(top(m), 2)) for m in (a - 1.5, b + 1.5)] for n, a, b, *_ in out if n == k] for k in areas}, **things)
    print('front', round(long.length / 1000, 1), 'km, promenade', round(float(tops.min()), 1), 'to', round(float(tops.max()), 1), 'm high, beach', round(sand.intersection(whole).area / long.length), 'm wide on average,', len(holes), 'openings,', len(out), 'rivers with a bridge,',
          {k: len(v) for k, v in things.items()}, '')
    return data


def main(names):
    """Works out the coasts that are named. The others stay in the file as they are."""
    old, new = data(), [front(*COASTS[k]) for k in names]
    again = [k for n in names for k in COASTS[n][0]]; here = shapely.union_all([FRONTS[k] for k in again]); stays = lambda q: not here.intersects(Point(q[:2]))
    out = {k: {**{a: b for a, b in old.get(k, {}).items() if a not in again}, **{a: b for d in new for a, b in d[k].items()}} for k in ('areas', 'mouths', 'bridges')}
    for k in new[0]:
        if k in out: continue
        first = (lambda q: q[len(q) // 2]) if k in ('line', 'shore', 'wall') else lambda q: q
        out[k] = [q for q in old.get(k, []) if stays(first(q))] + [q for d in new for q in d[k]]
    open(DATA, 'w', encoding='utf8').write('CITY.seafront=' + json.dumps(out, separators=(',', ':')) + '\n'); print(os.path.getsize(DATA) // 1000, 'kB')


def houses(whole, areas):
    """What the map has for buildings there, with a little room round them."""
    out = []
    for name in areas:
        for i, j in table(f'{name}.js', 'CITY.area(')['tiles'] if os.path.exists(os.path.join(OUT, f'{name}.js')) else []:
            if whole.intersects(box(i * 500, j * 500, i * 500 + 500, j * 500 + 500)): text = open(os.path.join(OUT, f'{name}/{i}_{j}.js'), encoding='utf8').read(); out += [Polygon(b[2]).buffer(3) for b in json.JSONDecoder().raw_decode(text, text.index('{'))[0]['B']]
    return shapely.union_all(out)


def _way(l, m):
    a, b = l.interpolate(max(0, m - 1.5)), l.interpolate(min(l.length, m + 1.5)); d = a.distance(b) or 1; return (b.x - a.x) / d, (b.y - a.y) / d


def furnish(wall, spot, top, holes, ends, mouths, whole, lawn, sand, tar, coast):
    """What stands along the front: lists of [x, z, the way to the sea, more], for city/seafront.js."""
    out = {k: [] for k in ('palms', 'lamps', 'benches', 'bins', 'walks', 'kiosks', 'towers', 'shades', 'loungers', 'showers', 'nets', 'planks', 'boards', 'boats', 'rest')}; busy = []
    inside = lambda x, z: whole.contains(Point(x, z)); shapely.prepare(lawn); shapely.prepare(sand); shapely.prepare(tar)
    clear = lambda m, gap: all(abs(m - o) > w + gap for o, w in mouths)
    def put(kind, x, z, r, *more, room=0):
        if not inside(x, z) or room and any(math.hypot(x - a, z - b) < room + c for a, b, c in busy): return False
        out[kind].append([round(x, 1), round(z, 1), round(r, 2), *more])
        if room: busy.append((x, z, room))
        return True
    for i, m in enumerate(holes):
        if i % 2 == 0: x, z, r = spot(m + 4.2, 1.5); put('showers', x, z, r, room=1)
        if i % 6 == 2 or m in ends and rnd(m, 5) < .5:
            for e in (1, -1):
                x, z, r = spot(m + e * 8, -WALK - 2.6)
                if lawn.contains(Point(x, z).buffer(2)) and put('kiosks', x, z, r, int(rnd(x, z) * 5), room=4): break
        if i % 6 == 3: x, z, r = spot(m + 5, 17); sand.contains(Point(x, z)) and put('towers', x, z, r, int(rnd(x, z) * 9), room=4)
        if i % 3 == 0:  # planks over the sand, towards the water
            n = min(26, coast.distance(wall.interpolate(m)) - 22)
            if n > 8: x, z, r = spot(m, 2.6); put('planks', x, z, r, round(n, 1)); busy += [(*spot(m, 3 + k)[:2], 1.4) for k in range(0, int(n), 3)]
        if i % 6 == 5: x, z, r = spot(m + 14, 24); sand.buffer(-7).contains(Point(x, z)) and put('nets', x, z, r, room=9)
        if i % 9 == 4:
            for k in range(3): x, z, r = spot(m - 16 - k * 3.4, 31 + rnd(m, k) * 2); sand.contains(Point(x, z)) and put('boats', x, z, r + (rnd(k, m) - .5) * .5, k, room=1.6)
        if i % 6 in (2, 3): x, z, r = spot(m - 9, 13); sand.buffer(-5).contains(Point(x, z)) and put('loungers', x, z, r, 6, room=7)
        if i % 6 == 3: x, z, r = spot(m + 9.5, 15); put('boards', x, z, r, 4, room=2)
    # sunshades in loose groups, more of them near the openings, and people beside them
    for m in np.arange(4, wall.length, 9):
        close = min(abs(m - o) for o in holes) if holes else 99
        for k in range(2):
            if rnd(m, k + 11) > (.42 if close < 24 else .16): continue
            x, z, r = spot(m + (rnd(m, k + 3) - .5) * 9, 9 + 24 * rnd(m, k + 7))
            if sand.contains(Point(x, z)) and coast.distance(Point(x, z)) > 17 and put('shades', x, z, r, int(rnd(x, z, 3) * 12), room=2.6) and rnd(x, z, 9) < .6: out['rest'].append([*out['shades'][-1][:3], int(rnd(z, x) * 3)])
    # along the promenade: lamps at its inner edge, benches between them that look out to sea
    for i, m in enumerate(np.arange(6, wall.length, 32)):
        x, z, r = spot(m, -WALK + 1.4); clear(m, 1) and put('lamps', x, z, r)
        x, z, r = spot(m + 16, -WALK + .9); clear(m + 16, 2) and put('benches', x, z, r)
        if i % 3 == 0: x, z, r = spot(m + 18.4, -WALK + .7); clear(m + 18.4, 1) and put('bins', x, z, r)
        x, z, r = spot(m + 8, -2.4); clear(m + 8, 17) and put('walks', x, z, r)
    # palms: a row in the lawn, and groups where the lawn is wide
    for m in np.arange(3, wall.length, 10.5):
        x, z, r = spot(m + (rnd(m, 2) - .5) * 2, -WALK - 2.9)
        if rnd(m, 8) > .1 and lawn.contains(Point(x, z).buffer(1)) and tar.distance(Point(x, z)) > 2.2: put('palms', x, z, r, round(7 + 4.5 * rnd(x, z), 1), room=1.2)
    a, b, c, d = lawn.intersection(whole).bounds
    for u in np.arange(a, c, 11):
        for v in np.arange(b, d, 11):
            x, z = u + 8 * rnd(u, v), v + 8 * rnd(v, u); p = Point(x, z)
            if rnd(u, v, 4) < .62 and lawn.contains(p) and wall.distance(p) > WALK + 9 and tar.distance(p) > 5: put('palms', x, z, 0, round(6.5 + 5 * rnd(x, z), 1), room=2.5)
    return out


if __name__ == '__main__': main(sys.argv[1:] or list(COASTS))
