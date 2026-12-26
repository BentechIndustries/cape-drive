"""Bring back the trees that stand in the pavements, and write city/street-trees.js.

Run from the repo root after tools/city.py and tools/tree_sites.py: python3 tools/street_trees.py [area ...]

tools/tree_sites.py leaves out every tree whose highest point lies over paving, because that point is somewhere in the crown and
not at the trunk. Real street trees do stand in the pavement, though, and without them no street looks like itself. The canopy map
(in the tables of each square) gives their place, height and width. Here each of them gets a trunk just behind the kerb nearest to
it. A crown is left out if its street has no pavement, if it is lower than LOW, if a building, another road or a larger tree is in
the way, or if its trunk would end up more than MOVED away. Streets built by hand clear their own strip when a square loads.
"""
import collections, json, math, re, sys
from pathlib import Path

import numpy as np
from shapely import STRtree
from shapely.geometry import LineString, Point, Polygon

LOW, MOVED, BEHIND = 5, 3.2, .75  # metres: lowest tree, longest way from the highest point to the trunk, trunk behind the kerb
PAVED = lambda w: 3 if w >= 10 else 2.2 if w >= 7 else 1.5 if w >= 5 else 0  # as in tools/city.py
TILE = 500
# Planted by hand, or about to be, with trees of their own: streets by name, and x, z, x, z round a place.
LEAVE = {('claremont', 'Main Road'), ('claremont', 'Paradise Road'), ('south', 'Paradise Road'), *(('kirstenbosch', n) for n in ('Edinburgh Drive', 'Rhodes Avenue', 'Rhodes Drive'))}
PLACES = [(6985, 4580, 7185, 4700), (7110, 4420, 7290, 4840)]  # UCT: the steps with their lawns and the plaza, the fields below Rugby Road


def area(name, html):
    t = html.read_text(); return json.loads(t[t.index('{'):t.rindex('}') + 1])


def main(only):
    names = [p.stem for p in sorted(Path('city').glob('*.js')) if p.read_text()[:10] == 'CITY.area(']
    tables = {n: area(n, Path(f'city/{n}.js')) for n in names}
    sites = Path('city/tree-sites.js').read_text(); sites = json.loads(sites[sites.index('{'):].replace(',\n}', '\n}'))
    segs, half, name_of = [], [], []
    for n in names:
        for street, w, p, *_ in tables[n]['R']:
            for a, b in zip(p, p[1:]):
                if a != b: segs.append(LineString([a, b])); half.append(w / 2); name_of.append(street)
    roads = STRtree(segs); half = np.array(half)
    out = Path('city/street-trees.js'); old = json.loads(re.search(r'\{.*\}', out.read_text(), re.S)[0]) if out.exists() and only else {}
    rows, counts = {k: v for k, v in old.items() if k.split('/')[0] not in only}, collections.Counter()
    for n in only or names:
        if tables[n].get('wild'): continue
        found, houses, kept = [], [], []
        for f in sorted(Path('city', n).glob('*.js')):
            t = f.read_text(); q = json.loads(t[t.index('{'):t.rindex('}') + 1]); ok = set(sites.get(f'{n}/{f.stem}', ()))
            houses += [Polygon(b[2]).buffer(0) for b in q.get('B', []) if len(b[2]) > 2]
            for r in q.get('trees', []):
                if round(r[0] * 10) * 131072 + round(r[1] * 10) in ok: kept.append(r[:2])
                elif len(r) > 4 and r[2] in (0, 3) and r[3] >= LOW: found.append(r)
        walls = STRtree(houses); placed = collections.defaultdict(list)
        cell = lambda x, z: (int(x // 12), int(z // 12))
        for x, z in kept: placed[cell(x, z)].append((x, z, 3))
        for x, z, kind, h, w in sorted(found, key=lambda r: -r[3] * r[4]):
            p = Point(x, z); at = [i for i in roads.query(p.buffer(12)) if half[i] >= 2.5]
            if not at: continue
            i = min(at, key=lambda i: segs[i].distance(p) - half[i]); edge = segs[i].distance(p) - half[i]
            if edge > PAVED(half[i] * 2) + .4: continue
            if (n, name_of[i]) in LEAVE or any(A <= x <= C and B <= z <= D for A, B, C, D in PLACES): continue
            counts['over a street or pavement'] += 1
            (a, b), (u, v) = segs[i].coords; l = math.hypot(u - a, v - b); dx, dz = (u - a) / l, (v - b) / l
            s, o = (x - a) * dx + (z - b) * dz, (z - b) * dx - (x - a) * dz
            if not 0 <= s <= l: counts['at a corner'] += 1; continue
            far = math.copysign(half[i] + BEHIND, o)
            if abs(far - o) > MOVED: counts['over the middle of the road'] += 1; continue
            X, Z = a + s * dx - far * dz, b + s * dz + far * dx; q = Point(X, Z)
            if any(segs[k].distance(q) < half[k] + .6 for k in roads.query(q.buffer(12))): counts['beside another road'] += 1; continue
            near = [houses[k].distance(q) for k in walls.query(q.buffer(9))]; room = min(near, default=9)
            if room < 1.1: counts['no room by a building'] += 1; continue
            w = max(3, min(w, 2 * room + 2))  # the crown goes over a low roof or a canopy, not through the house
            c, r = cell(X, Z)
            if any(math.hypot(X - A, Z - B) < max(4.5, .42 * (w + W)) for i_ in (-1, 0, 1) for j_ in (-1, 0, 1) for A, B, W in placed[c + i_, r + j_]): counts['in the crown of a larger one'] += 1; continue
            placed[c, r].append((X, Z, w)); counts['kept'] += 1; counts[n] += 1
            rows.setdefault(f'{n}/{int(X // TILE)}_{int(Z // TILE)}', []).extend(round(v * 10) for v in (X, Z, h, w))
    text = ',\n'.join(json.dumps(k) + ':' + json.dumps(v, separators=(',', ':')) for k, v in sorted(rows.items()))
    out.write_text('// Written by tools/street_trees.py: trees that stand in the pavement. x, z, height and width in decimetres, for each square.\nCITY.streetTrees={\n' + text + '}\n')
    print(dict(counts), round(out.stat().st_size / 1e3), 'kB')


if __name__ == '__main__': main(sys.argv[1:])
