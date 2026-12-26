"""Pulls buildings back from the railway where the map has them on the tracks.

    python tools/rail_buildings.py

Outlines on the map are up to two metres out, so some buildings beside the line reach over a track and trains run through
their walls. This compares every building in the tables of the map with city/rails.js and writes city/rail-buildings-data.js:

* the outlines that lose a strip
* buildings that a siding runs through on the map: the siding stops at their wall
* stretches of garden wall that go, because their house stands across the line, or is one that is built by hand

city/rail-buildings.js puts them into the game. Run this after `tools/city.py join` or `tools/rails.py`, then look at the
result with `node tools/check_rails.js`.
"""
import collections, glob, json, math, os
import shapely
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import substring, unary_union
from shapely.strtree import STRtree
import city

TRAIN, TRACK = 1.95, 1.65  # what stays free on both sides of the middle: where trains run, and along other tracks
LEAST = 1                  # square metres on the line that are worth a new outline
END = 2.5                  # a siding that ends at the wall of a shed goes in there: its last metres don't count
FOOTBRIDGE = 350           # city/trains.js takes away anything smaller that stands across a line with trains
HALL = (3600, 4210, 560, 960)  # Cape Town Station, which stands over the tracks and has a file of its own
BY_HAND = [LineString([(7938, 7962), (8000, 8080)]).buffer(8)]  # Harfield Road Station: city/rail-buildings.js
number = lambda x, z: round((math.sin(x * 127.1 + z * 311.7) * 43758.5453) % 1, 3)  # which house a garden wall belongs to, as tools/city.py has it
REACH = 48  # a garden wall stands no further than this from its house


def tables():
    """Every table of every area that has been built: (area, table)."""
    for name in city.AREAS:
        for f in sorted(glob.glob(f'{city.OUT}/{name}/*.js')):
            text = open(f, encoding='utf8').read(); yield name, json.loads('[' + text[text.index('(') + 1:text.rindex(')')] + ']')[3]


def beyond(rows, line, own):
    """Garden walls that belong to a house on the other side of the line, or to one of the houses built by hand."""
    houses, out = collections.defaultdict(list), []; shapely.prepare(line)
    for _, t in rows:
        for b in t.get('B', []): houses[number(*b[2][0])].append(Polygon(b[2]).buffer(0))
    for _, t in rows:
        for x, z, _, _, k, *_ in t.get('walls', []):
            p = Point(x, z); near = [h for h in houses.get(k, []) if h.distance(p) < REACH] if line.distance(p) < REACH else []
            if not near: continue
            home = min(near, key=p.distance)
            if k in own and any(q.contains(home.centroid) for q in BY_HAND) or shapely.shortest_line(p, home).intersects(line): out += [x, z]
    return out


def main():
    rails = json.loads(open(f'{city.OUT}/rails.js', encoding='utf8').read().split('=', 1)[1])
    ways = [LineString(w[2]) for w in rails['ways']]; tracks = [LineString(p) for _, p in rails['tracks']]
    way, middle = unary_union(ways), unary_union(tracks)
    line = unary_union([l.buffer(TRAIN, cap_style='flat') for l in ways] + [substring(l, END, l.length - END).buffer(TRACK, cap_style='flat') for l in tracks if l.length > 3 * END])
    parts = shapely.get_parts(line); tree = STRtree(parts); shapely.prepare(way); cuts, through, own, seen = [], [], set(), set()
    rows = list(tables())
    for area, p, size, name, kind in [(k, b[2], b[1], b[3], b[5]) for k, t in rows for b in t.get('B', [])]:
        g = Polygon(p).buffer(0); c = g.centroid
        if any(q.contains(c) for q in BY_HAND): own.add(number(*p[0])); continue
        if not len(tree.query(g, predicate='intersects')) or kind in ('roof', 'grandstand') or tuple(p[0]) in seen: continue
        if HALL[0] < c.x < HALL[1] and HALL[2] < c.y < HALL[3]: continue
        if size <= FOOTBRIDGE and way.intersects(g): continue
        seen.add(tuple(p[0])); inside = middle.intersection(g).length; over = g.intersection(line).area
        if inside > 8 and not way.intersects(g): through.append([[round(v, 1) for v in q] for q in p]); print('siding through', area, name or kind, round(c.x), round(c.y), round(inside), 'm'); continue
        if over < LEAST: continue
        rest = max(shapely.get_parts(g.difference(line)), key=lambda q: q.area)
        q = [[round(v, 2) for v in r] for r in rest.simplify(.15).exterior.coords[:-1]]
        k = min(range(len(q)), key=lambda i: math.dist(q[i], p[0])); q = q[k:] + q[:k]  # from the same corner, because a house gets its colours from that
        if rest.area < .5 * g.area: q = 0
        cuts.append([p[0], q]); print('gone' if not q else 'cut', area, name or kind, round(c.x), round(c.y), round(over, 1), 'of', round(g.area), 'square metres')
    walls = beyond(rows, unary_union([way, middle]), own)
    text = '// Made by tools/rail_buildings.py, not by hand. Outlines: OpenStreetMap contributors (ODbL), Google Open Buildings (CC BY 4.0).\n'
    text += '// cuts: [first corner of a building on the map, its outline without the strip on the tracks]; through: buildings that a siding runs through\n'
    text += '// walls: x and z of the stretches of garden wall that go, because their house is across the line or built by hand\n'
    text += 'CITY.railBuildings=' + json.dumps(dict(cuts=cuts, through=through, walls=walls), separators=(',', ':')) + '\n'
    open(os.path.join(city.OUT, 'rail-buildings-data.js'), 'w', encoding='utf8').write(text); print(len(cuts), 'outlines,', len(through), 'with a siding,', len(walls) // 2, 'stretches of garden wall')


if __name__ == '__main__': main()
