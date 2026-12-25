"""Turn the paving between the two halves of a divided road into grass where a row of trees grows in it.

    python3 tools/islands.py          from the repo root, after tools/city.py and tools/street_trees.py

tools/city.py paves whatever lies beside a kerb, also the strip between two carriageways. A strip with trees in it is a planted
one, so it becomes grass, and the trees that tools/street_trees.py puts behind its kerbs stand in it. Running it again changes
nothing. A road measured by hand, such as Paradise Road, is left out (LEAVE in street_trees.py). It does not know how wide the
carriageways really are: look that up on Street View for a road that matters, and correct its width first.
"""
import collections, json, math, os, re, sys
from pathlib import Path

import numpy as np, shapely
from shapely import STRtree
from shapely.geometry import LineString, Point, Polygon, box
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import green_point as gp
from green_point import polys
from street_trees import LEAVE, TILE

FAR, NARROW = 34, 1.2  # metres: the halves of one road lie no further apart, a strip is at least this wide
EACH = 45              # metres of strip for each tree, at most
BRICK, VERGE, GRASS = 1, 4, 7  # ground layers of tools/city.py


def read(f):
    text = f.read_text(); at = text.index('{'); data, end = json.JSONDecoder().raw_decode(text, at); return text[:at], data, text[end:]


def strips(roads, tar):
    """The ground between lines of one name that run opposite ways, as polygons."""
    by = collections.defaultdict(list)
    for name, w, p, oneway, *_ in roads:
        if name and oneway and w >= 7: by[name].append((LineString(p), w))
    for name, L in by.items():
        quads = []
        for l, w in L:
            S = np.append(np.arange(0, l.length, 3), l.length); q = [l.interpolate(s) for s in S]
            for a, b in zip(q, q[1:]):
                d = a.distance(b) or 1; dx, dz = (b.x - a.x) / d, (b.y - a.y) / d; best = None
                for m, _ in L:
                    if m is l or m.distance(a) > FAR: continue
                    s, t = m.project(a), m.project(b)
                    if t >= s - .5 or s - t > 2 * d: continue  # not the other way, or not alongside
                    A, B = m.interpolate(s), m.interpolate(t)
                    if best is None or A.distance(a) < best[0]: best = A.distance(a), A, B
                if best: quads.append(Polygon([(a.x, a.y), (b.x, b.y), (best[2].x, best[2].y), (best[1].x, best[1].y)]).buffer(.05))
        if quads:
            g = shapely.union_all(quads); g = g.difference(shapely.union_all([tar.geometries[i] for i in tar.query(g, predicate='intersects')]))
            yield from ((name, p) for p in polys(g.buffer(-NARROW / 2).buffer(NARROW / 2, join_style='mitre')) if p.area > 25)


def main():
    rows = json.loads(re.search(r'\{.*\}', Path('city/street-trees.js').read_text(), re.S)[0]); total = collections.Counter(); done = 0
    for f in sorted(Path('city').glob('*.js')):
        if f.read_text()[:10] != 'CITY.area(': continue
        n = f.stem; area = read(f)[1]
        if area.get('wild'): continue
        tar = STRtree([LineString(r[2]).buffer(r[1] / 2, quad_segs=4) for r in area['R'] if len(r[2]) > 1])
        trees = STRtree([Point(v[i] / 10, v[i + 1] / 10) for k, v in rows.items() if k.split('/')[0] == n for i in range(0, len(v), 4)])
        green = []
        for name, p in strips([r for r in area['R'] if (n, r[0]) not in LEAVE], tar):
            long = p.length / 2; k = len(trees.query(p, predicate='intersects')) if len(trees.geometries) else 0
            if k >= 2 and long / k < EACH: green.append(p); total[n, name] += round(long)
        if not green: continue
        green = shapely.union_all(green)
        for q in sorted(Path('city', n).glob('*.js')):
            i, j = map(int, q.stem.split('_')); cell = box(i * TILE, j * TILE, i * TILE + TILE, j * TILE + TILE)
            if not green.intersects(cell): continue
            head, data, tail = read(q); g = data['ground']; got = []
            for k in (BRICK, VERGE):
                if not g[k][1]: continue
                flat = np.array([v / 10 for c in g[k][1] for v in g[k][0][2 * c:2 * c + 2]]).reshape(-1, 6); tri = shapely.polygons(flat.reshape(-1, 3, 2)); hit = shapely.intersects(tri, green)
                if not hit.any(): continue
                body = gp.snap(shapely.union_all(tri[hit], grid_size=.1)); inside = gp.snap(body.intersection(green, grid_size=.1))
                if inside.area < 2: continue
                g[k][:] = gp.packed([round(float(v), 1) for r in flat[~hit] for v in r] + gp.tris(body.difference(inside, grid_size=.1))); got.append(inside)
            if not got: continue
            g[GRASS][:] = gp.packed([v / 10 for c in g[GRASS][1] for v in g[GRASS][0][2 * c:2 * c + 2]] + gp.tris(shapely.union_all(got, grid_size=.1)))
            q.write_text(head + json.dumps(data, separators=(',', ':'), ensure_ascii=False) + tail); done += 1
    print(done, 'squares changed'); print('\n'.join(f'{v:5} m  {k[0]}: {k[1]}' for k, v in total.most_common()))


if __name__ == '__main__': main()
