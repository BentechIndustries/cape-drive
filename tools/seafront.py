#!/usr/bin/env python3
"""The beach road. Where a road runs along the made-up edge of the island, it gets a sea front: a strip of lawn with palms, a promenade, a low
sea wall with gaps that lead down to the sand, and a beach. All of it follows the tar, bends, turning circles and slip roads too, at the
same distance everywhere. A road that lies high gets a grass bank down to the promenade.

    python3 tools/seafront.py         # for all of FRONTS, after tools/city.py and tools/area_land.py have run once for their areas

It writes city/seafront-data.js, which holds the lines and everything that stands along them. These read it:
  tools/island.py      the shore: it takes the place of the made-up one for as far as it goes
  tools/city.py        the ground: lawn, paving and sand. No house or tree of the map stays on them
  tools/area_land.py   the heights
  city/seafront.js     draws the wall, the benches and all the things on the beach
So run island.py, then city.py and area_land.py for the area again after it, and tools/rivers.py, tree_sites.py and map_edge.py as ever.

To give another road a sea front, add its area to FRONTS with the part of the map in which the front belongs to it. Two areas that lie side
by side get one front without a seam, because all of it is worked out at once.
"""
import json, math, os, sys

import numpy as np
import shapely, shapely.ops
from shapely.geometry import LineString, Point, Polygon, box

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from green_point import polys, pts

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'city'); DATA = os.path.join(OUT, 'seafront-data.js')

# Whose front it is, by where it lies. The sea is on the outside
FRONTS = {'east': Polygon([(8606, -700), (12000, -700), (12000, 8128), (9500, 8128), (8900, 4300), (8300, 1500), (8300, 500), (8606, 100)])}
SEA = [(11500, 3000)]  # a spot in the water off each stretch of coast
# The coast road goes on past the last area that is built: without this the front would turn away from it there
AHEAD = [(9, [(9743, 8084), (9743, 8179), (9751, 8326), (9790, 8730), (9814, 8983)]), (9, [(9766, 8099), (9765, 8158), (9772, 8289), (9805, 8636), (9838, 8984)])]
# The mouths of rivers, which the promenade crosses on a bridge: tools/area_land.py, MOUTHS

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
        a = data()['areas'][name]; _shapes[name] = {k: shapely.union_all([Polygon(p[0], p[1:]).buffer(0) for p in v]) for k, v in a.items() if k in ('lawn', 'walk', 'band', 'path', 'sand', 'sea')}
        _shapes[name]['all'] = shapely.union_all([_shapes[name][k].buffer(.02) for k in ('lawn', 'walk', 'band', 'path', 'sand')])
    return _shapes[name]


def ring(name, land):
    """The area with its front, down to the water."""
    s = shapes(name)
    return land if s is None else shapely.union_all([land, s['all']]).difference(s['sea'])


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
    reach = shapely.union_all([s['all'], *[p for p in polys(s['sea'].intersection(s['all'].buffer(70)))]]); shapely.prepare(reach); at = np.argwhere(shapely.contains(reach, P))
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


def survey():
    import area_land
    H = area_land.heights(); roads = []
    for name in FRONTS:
        land = table(f'{name}-land.js', 'CITY.ground('); D = area_land.steps(land['h']).reshape(-1, land['w']).cumsum(0).cumsum(1) / 20; H[land['j']:land['j'] + D.shape[0], land['i']:land['i'] + land['w']] += D
        area = table(f'{name}.js', 'CITY.area(')
        roads += [(r[1] + (3 if r[0] in COAST_ROADS else 0), [q[:2] for q in r[2]]) for r in area['R'] if len(r[2]) > 1] + [(b[0], [q[:2] for q in b[1]]) for b in land['decks'] if len(b) < 4 or b[3] != BRIDGE]
    X, Z = np.meshgrid(HX + HC * np.arange(HW), HZ + HC * np.arange(HN)); return roads + AHEAD, lambda x, z: _at(H, X, Z, x, z)


COAST_ROADS = ('Black River Parkway', 'Kromboom Parkway', 'Settlers Way')  # freeways, with a shoulder outside their yellow lines
BRIDGE = 'Promenade'


def smooth(v, step, wide):
    n = max(1, round(3 * wide / step)); k = np.exp(-.5 * (np.arange(-n, n + 1) * step / wide) ** 2); return np.convolve(np.pad(v, n, mode='edge'), k / k.sum(), mode='valid')


def seaward(g, whole):
    """The part of a shape that is joined to the open sea."""
    return shapely.union_all([p for p in polys(g) if any(p.contains(Point(q)) for q in SEA)])


def rim(sea, whole):
    """Its edge towards the land, as lines."""
    l = sea.boundary.difference(whole.boundary.buffer(1)); l = shapely.line_merge(l) if l.geom_type == 'MultiLineString' else l
    return [q for q in getattr(l, 'geoms', [l]) if q.length > 200]


def main():
    from area_land import MOUTHS
    roads, high = survey(); whole = shapely.union_all(list(FRONTS.values())); wide = whole.buffer(700)
    near, tar = [], []
    for w, p in roads:
        l = LineString(p)
        if not l.intersects(whole.buffer(900)): continue
        n = max(1, math.ceil(l.length / 15)); q = [l.interpolate(i / n, normalized=True) for i in range(n + 1)]; h = smooth(np.array([high(a.x, a.y) for a in q]), l.length / n or 1, 40)
        tar.append(l.buffer(w / 2, cap_style='flat', quad_segs=6))
        near += [LineString([a, b]).buffer(w / 2 + LAWN + WALK + BANK * max(0, max(s, t) - FLAT), quad_segs=12) for a, b, s, t in zip(q, q[1:], h, h[1:]) if a.distance(b) > .01]
    tar = shapely.union_all(tar); near = shapely.union_all(near); near = near.buffer(30, quad_segs=12).buffer(-30, quad_segs=12)
    sea = seaward(opened(wide.difference(near), BEND), wide)
    surf = seaward(opened(sea.buffer(-SAND, quad_segs=12), BAY), wide)
    coast = max(rim(surf, wide), key=lambda l: l.length)
    # the shore is never a straight line
    s = np.arange(0, coast.length, 12); wave = 5 * np.sin(s / 330 * 2 * np.pi + 1) + 3 * np.sin(s / 141 * 2 * np.pi + 2) + 1.6 * np.sin(s / 62 * 2 * np.pi)
    at = [coast.interpolate(t) for t in s]; to = [coast.interpolate(min(t + 1, coast.length)) for t in s]; side = 1 if surf.contains(Point(at[9].x - (to[9].y - at[9].y) * 3, at[9].y + (to[9].x - at[9].x) * 3)) else -1
    coast = LineString([(p.x - (q.y - p.y) * side * k, p.y + (q.x - p.x) * side * k) for p, q, k in zip(at, to, wave) if q.distance(p) > .5])
    cut = shapely.ops.split(wide, LineString([_past(coast, 0), *coast.coords, _past(coast, -1)])); surf = seaward(cut, wide)
    wall = max(rim(sea, wide), key=lambda l: l.length)
    if wall.coords[0][1] > wall.coords[-1][1]: wall = wall.reverse()
    land = wide.difference(sea); inner = land.buffer(-WALK, quad_segs=12); walk = land.difference(inner); sand = sea.difference(surf)
    apron = shapely.union_all([p for p in polys(inner.difference(tar.buffer(.05))) if p.distance(wall) < WALK + 1]).intersection(wall.buffer(75))
    walk = shapely.union_all([p for p in polys(walk) if p.distance(wall) < 1]); band = walk.intersection(wall.buffer(1.3)); walk = walk.difference(band)
    # how high the promenade lies: as the road beside it, or at the foot of the bank
    n = math.ceil(wall.length / 10); q = [wall.interpolate(i / n, normalized=True) for i in range(n + 1)]; tops = []
    for p in q: e = shapely.ops.nearest_points(tar, p)[0]; tops.append(min(FLAT, max(-2.2, high(e.x, e.y))))
    tops = smooth(np.array(tops), wall.length / n, 35)
    mine = {k: f for k, f in FRONTS.items()}
    print('front', round(wall.length / 1000, 1), 'km, promenade', round(float(tops.min()), 1), 'to', round(float(tops.max()), 1), 'm, beach', round(sand.intersection(whole).area / wall.intersection(whole).length), 'm wide on average')
    return dict(wall=wall, tops=tops, coast=coast, tar=tar, land=land, sea=sea, surf=surf, walk=walk, band=band, sand=sand, apron=apron, whole=whole, mouths=[m for k in FRONTS for m in MOUTHS.get(k, [])], high=high)


def _past(l, end):
    """A point far beyond the end of a line."""
    a, b = (l.coords[0], l.coords[3]) if end == 0 else (l.coords[-1], l.coords[-4]); d = math.hypot(a[0] - b[0], a[1] - b[1]); return a[0] + (a[0] - b[0]) / d * 1500, a[1] + (a[1] - b[1]) / d * 1500


if __name__ == '__main__': main()
