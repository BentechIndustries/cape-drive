"""Find the public flights of steps between the streets and write them to city/flights.js.

Run from the repo root after tools/city.py:

    python3 tools/public_steps.py              # write them all
    python3 tools/public_steps.py -699,4336    # only say which ways lie within 60 m of a spot, in game metres

Overture Maps (OpenStreetMap contributors, ODbL) has every flight as a line, and tools/osm_tags.py adds what mappers noted
about it: its width, its handrail, what it is made of. city/public-steps.js lays them on the ground with CITY.stairs.
A line usually runs on to the middle of the street. Here it is cut back to the far side of the pavement, and to the space
that there is between the buildings. Left out are flights inside buildings, in tunnels and on bridges, the stairs of the
footbridges over the railway (tools/rails.py), those on to a station's platform, and those that are built by hand: name them
in BY_HAND or put a box round them in PLACES. Where the last step is not at a street yet, it looks for the footpath that goes
on from there, as far as the kerb. That is written as well, so that no garden wall shuts the steps off from the street.
"""
import collections, heapq, json, math, os, re, sys
from pathlib import Path

import numpy as np, shapely
from shapely import STRtree
from shapely.geometry import LineString, MultiLineString, Point, Polygon, shape

import green_point as gp

gp.CACHE = os.environ.get('CITY_CACHE', '/tmp/city')
gp.BBOX = (18.362, -33.998, 18.512, -33.892)
TILE, SHORTEST, NARROWEST, WIDEST = 500, 2, 1, 6  # metres
PAVEMENT = 1.4  # kept free between the kerb and the first step, where there is room
FARTHEST = 40  # metres from the last step to the street, along the paths of the map
ON_FOOT = {'footway', 'path', 'pedestrian', 'service', 'track', 'cycleway', 'living_street'}
# Built by hand: numbers of the ways in OpenStreetMap, and x, z, x, z round a place
BY_HAND = {30057132, 225190635,  # Lincoln Road and Sedgemoor Road to Strathmore Road, city/strathmore.js
           697755752}  # Victoria Road down beside the Blinkwater stream: a house of city/camps-bay.js stands on it for now
PLACES = [(2180, -1470, 2600, -1165),  # the square round Cape Town Stadium
          (3425, -948, 3500, -850),   # the terrace of the Silo District
          (6780, 3960, 6905, 4090),   # Rhodes Memorial
          (6985, 4500, 7195, 4705),   # upper campus of UCT: Jammie Steps and the flights below them
          (7218, 4710, 7240, 4725)]   # from its rugby fields down to the subway under the M3
LOOK = {'paving_stones': 'brick', 'sett': 'stone', 'cobblestone': 'stone', 'stone': 'stone', 'rock': 'stone', 'wood': 'wood', 'metal': 'metal', 'ground': 'earth', 'unpaved': 'earth', 'dirt': 'earth', 'clay': 'earth', 'gravel': 'earth'}


def table(path):
    t = path.read_text(); return json.loads(t[t.index('{'):t.rindex('}') + 1])


def core():
    """Streets and buildings of Sea Point and Green Point, which are in index.html."""
    t = Path('index.html').read_text(encoding='utf-8')
    base, more, green = (json.JSONDecoder().raw_decode(t[t.index(m) + len(m):])[0] for m in ('curbs,railing,lamps:posts}=', 'const SEA_POINT=', 'const GP='))
    return base['R'] + green['R'], base['B'] + more['buildings'] + green['B']


def number(v):
    m = re.match(r'\s*([\d.]+)', v or ''); return float(m[1]) if m else None


def indoors(x):
    flags = {f for r in x.get('road_flags') or [] for f in r.get('values') or []}
    return bool(flags & {'is_tunnel', 'is_indoor', 'is_covered', 'is_bridge'}) or any(r.get('value') for r in x.get('level_rules') or [])


def to_street(p, paths, kerbs, wide, tree):
    """The way on from p, where a flight ends, to the nearest kerb: points along the footpaths of the map, or nothing."""
    start = tuple(p); todo, done = [(0, start, [start])], set()
    while todo:
        far, at, way = heapq.heappop(todo)
        if at in done: continue
        done.add(at)
        if len(way) > 1 and any(wide[i].contains(Point(at)) for i in tree.query(Point(at))):
            line = LineString(way); hit = [i for i in tree.query(line, predicate='intersects')]
            rest = line.difference(shapely.union_all([kerbs[i] for i in hit])) if hit else line
            return min(gp.lines(rest), key=lambda l: l.distance(Point(start)), default=None)
        for to in paths.get(at, ()):
            step = math.dist(at, to)
            if to not in done and far + step <= FARTHEST: heapq.heappush(todo, (far + step, to, way + [to]))


def main():
    names = [p.stem for p in sorted(Path('city').glob('*.js')) if p.read_text()[:10] == 'CITY.area(']
    tables = {n: table(Path(f'city/{n}.js')) for n in names}
    limits = {n: shapely.union_all([Polygon(q).buffer(0) for q in [t['limit'], *t.get('more', [])]]) for n, t in tables.items()}
    tiles = {n: {tuple(q) for q in t['tiles']} for n, t in tables.items()}
    first, built = core(); near_first = shapely.union_all([LineString(p).buffer(60) for _, _, p, *_ in first if len(p) > 1])
    def owner(x, z):
        k = (int(x // TILE), int(z // TILE)); have = [n for n in names if k in tiles[n]]
        return next((n for n in have if limits[n].contains(Point(x, z))), 'core' if near_first.contains(Point(x, z)) else have[0] if have else None)
    # streets, with the pavement along them and without
    kerbs, wide = [], []
    for _, w, p, *_ in [r for t in tables.values() for r in t['R']] + first:
        if len(p) > 1: l = LineString(p); kerbs.append(l.buffer(w / 2 + .3)); wide.append(l.buffer(w / 2 + PAVEMENT))
    at_kerb = STRtree(kerbs)
    houses = [Polygon(b[2]).buffer(0) for b in built if len(b[2]) > 2 and b[5] != 'roof']
    for n in names:
        for f in Path('city', n).glob('*.js'):
            houses += [Polygon(b[2]).buffer(0) for b in table(f).get('B', []) if len(b[2]) > 2 and b[5] != 'roof']
    walls = STRtree(houses)
    rails = table(Path('city/rails.js')); bridges = [LineString([v[:2] for v in r[1]]).buffer(3) for r in rails['foot']]
    platforms = shapely.union_all([Polygon(p).buffer(0) for p in rails['platforms']]).buffer(2)  # a railway fence stands round them
    tags = Path(gp.CACHE, 'ways.json'); tags = json.loads(tags.read_text()) if tags.exists() else {}
    counts, found = collections.Counter(), collections.defaultdict(list); paths = collections.defaultdict(set)
    near = Point(*map(float, sys.argv[1].split(','))) if len(sys.argv) > 1 else None
    for x in gp.fetch('transportation', 'segment'):
        if x.get('class') in ON_FOOT:  # a point every 2 m at least, or a long path would only be left at its next bend
            q = [tuple(round(v, 1) for v in c[:2]) for c in gp.world(shape(x['g'])).segmentize(2).coords]
            for a, b in zip(q, q[1:]): paths[a].add(b); paths[b].add(a)
        if x.get('class') != 'steps': continue
        way = next((int(m[1]) for s in x['sources'] for m in [re.match(r'w(\d+)@', s.get('record_id') or '')] if m), 0); t = tags.get(str(way), {})
        line = gp.world(shape(x['g'])); mid = line.interpolate(.5, normalized=True)
        if not owner(mid.x, mid.y): continue
        counts['in the city'] += 1
        if near and line.distance(near) < 60: print(way, f'{line.length:.0f} m from {line.coords[0][0]:.0f},{line.coords[0][1]:.0f} to {line.coords[-1][0]:.0f},{line.coords[-1][1]:.0f}', t)
        if way in BY_HAND or any(a <= mid.x <= c and b <= mid.y <= d for a, b, c, d in PLACES): counts['built by hand'] += 1; continue
        if indoors(x) or t.get('conveying') or t.get('indoor') == 'yes': counts['indoors or on a bridge'] += 1; continue
        if any(line.intersection(b).length > .5 * line.length for b in bridges): counts['footbridges'] += 1; continue
        if line.intersects(platforms): counts['on to a platform'] += 1; continue
        surface = t.get('surface') or next((s['value'] for s in x.get('road_surface') or []), None)
        rail = 'n' if t.get('handrail') == 'no' else 'm' if t.get('handrail:center') == 'yes' else 'b' if t.get('handrail:left') == t.get('handrail:right') == 'yes' else 'l' if t.get('handrail:left') == 'yes' else 'r' if t.get('handrail:right') == 'yes' else 'y' if t.get('handrail') == 'yes' else ''
        found[number(t.get('width')) or 0, LOOK.get(surface, ''), rail].append(line)
    if near: return
    rows = []
    for (width, look, rail), lines in sorted(found.items()):
        for line in gp.lines(shapely.line_merge(MultiLineString(lines), directed=rail in ('l', 'r'))):  # left and right hold for one direction only
            roads = [i for i in at_kerb.query(line, predicate='intersects')]; rest = line
            for i in roads:
                cut = rest.difference(wide[i]); rest = cut if cut.length > .6 * line.length else rest.difference(kerbs[i])
            near = [houses[i] for i in walls.query(line.buffer(4))]; body = shapely.union_all([h.buffer(NARROWEST / 2 + .15) for h in near]) if near else Polygon()
            if line.intersection(body).length > .5 * line.length: counts['no room between the buildings'] += 1; continue
            for part in gp.lines(rest.difference(body)):
                part = part.simplify(.12)
                if part.length < SHORTEST: continue
                room = 2 * min([h.distance(part) for h in near], default=9) - .4
                w = round(max(NARROWEST, min(width or 1.9, room, WIDEST)), 1)
                rows.append([w, look, rail, *(round(float(v), 1) for p in part.coords for v in p[:2])]); counts['kept'] += 1; counts['metres'] += round(part.length)
    # a flight that comes out on the side of another ends at the edge of that one
    ways = [LineString(list(zip(r[3::2], r[4::2]))) for r in rows]; near_by = STRtree(ways)
    for k, line in enumerate(ways):
        for j in near_by.query(line.buffer(WIDEST / 2)):
            other, half = ways[j], rows[j][0] / 2
            for p in (Point(line.coords[0]), Point(line.coords[-1])):
                if j != k and other.distance(p) < half and 1 < other.project(p) < other.length - 1:
                    rest = max(gp.lines(line.difference(other.buffer(half + .1))), key=lambda l: l.length, default=line)
                    if rest.length >= SHORTEST: line = ways[k] = rest; counts['end at another flight'] += 1
        rows[k][3:] = [round(float(v), 1) for p in line.coords for v in p[:2]]
    links = []
    for line in ways:
        for p in (line.coords[0], line.coords[-1]):
            p = tuple(round(v, 1) for v in p[:2])
            if any(wide[i].distance(Point(p)) < .3 for i in at_kerb.query(Point(p).buffer(PAVEMENT + 1))): continue  # at the street
            on = to_street(p, paths, kerbs, wide, at_kerb)
            if on is None: counts['ends without a street near them'] += 1; continue
            links.append([round(float(v), 1) for c in on.simplify(.2).coords for v in c[:2]]); counts['ends with a path to the street'] += 1
    at = collections.defaultdict(list)
    for k, line in enumerate(ways):
        for d in np.arange(0, line.length + 1, 2):
            p = line.interpolate(min(d, line.length)); n = owner(p.x, p.y)
            if n:
                q = at[n if n == 'core' else f'{n}/{int(p.x // TILE)}_{int(p.y // TILE)}']
                if k not in q: q.append(k)
    out = Path('city/flights.js'); dump = lambda v: json.dumps(v, separators=(',', ':'))
    out.write_text('// Written by tools/public_steps.py from Overture Maps (OpenStreetMap contributors, ODbL): the public flights of steps, each with its\n'
                   '// width, what it is made of, its handrail (l, r: left or right along the line, m: in the middle, b: both, y: yes, n: none) and x, z.\n'
                   '// at: which of them lie in a square of the city. core: Sea Point and Green Point, which are there from the start.\n'
                   '// links: the footpaths that go on from them to the street. Nothing is drawn there, only kept free.\n'
                   'CITY.flights={rows:[\n' + ',\n'.join(map(dump, rows)) + '],\nlinks:' + dump(links) + ',\nat:' + dump(dict(sorted(at.items()))) + '}\n')
    print(dict(counts), len(at), 'squares', round(out.stat().st_size / 1e3), 'kB')


if __name__ == '__main__': main()
