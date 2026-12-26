"""Takes out of the older areas whatever they still draw inside the ring of a newer one.

An area carries 140 m of scenery past its own edge where the map ended when it was built. Once the next area is there,
that strip holds the same houses, walls, trees, streets and bridges a second time. This cuts the squares, the streets and
the bridges of every other area along the ring of the new one, which then draws all of it alone. Nothing changes the
second time it runs.

    python tools/hand_over.py east          # after tools/city.py east and tools/area_land.py east

After a merge in which the squares of an older area conflict, take either side and run it again for each newer area.
"""
import json, os, sys
import shapely
from shapely.geometry import LineString, Polygon
import city, green_point as gp, south_road
from green_point import lines, polys, pts

POINTS = ('trees', 'walls', 'lamps', 'cars', 'signs', 'signals', 'things', 'marks')  # rows that begin with x, z
dump = lambda o: json.dumps(o, separators=(',', ':'), ensure_ascii=False)


def table(path):
    """A file with one call in it: what stands before the table, the table, and what comes after."""
    text = open(path, encoding='utf8').read(); at = text.index('{'); data, end = json.JSONDecoder().raw_decode(text, at)
    return text[:at], data, text[end:]


def corners(flat):
    """The outlines that a layer of triangles covers, in metres."""
    v, k = flat
    t = [[(v[2 * i] / 10, v[2 * i + 1] / 10) for i in k[n:n + 3]] for n in range(0, len(k), 3)]
    return shapely.union_all([p for p in map(Polygon, t) if p.area > 0], grid_size=.01)


def square(data, ring, cell):
    """One square of 500 m without what lies in the ring. Gives how much went, or None if the ring does not touch it."""
    if not ring.intersects(cell): return None
    gone = 0
    inside = lambda x, z: shapely.contains_xy(ring, x, z)
    keep = [b for b in data['B'] if not ring.contains(Polygon(b[2]).buffer(0).representative_point()) and not south_road.TAR.intersects(Polygon(b[2]).buffer(0))]  # nor one that reaches onto the beach road
    gone += len(data['B']) - len(keep); data['B'] = keep
    for k in POINTS:
        if k in data:
            keep = [r for r in data[k] if not inside(r[0], r[1])]
            gone += len(data[k]) - len(keep); data[k] = keep
            if not keep: del data[k]
    for n, layer in enumerate(data['ground']):
        if not layer or not layer[1]: continue
        g = corners(layer)
        if g.intersection(ring).area < 1: continue
        data['ground'][n] = gp.packed(gp.tris(g.difference(ring))); gone += 1
    cut = [q for l in data['curbs'] if len(l) > 1 for q in outside(l, ring, 1)]
    if len(cut) != len(data['curbs']) or any(len(a) != len(b) for a, b in zip(cut, data['curbs'])): gone += 1
    data['curbs'] = cut
    return gone


def outside(line, ring, least=.5):
    """The pieces of a line past the ring, or the line as it is if they do not meet."""
    l = LineString(line)
    if not l.intersects(ring) or l.intersection(ring).length < .05: return [line]
    return [pts(q.coords) for q in lines(l.difference(ring)) if q.length > least]


def bridges(rows, ring):
    """Raised roads [width, points with heights, [start, end, filled up, filled down], name] without what the new area has.
    It has whole bridges with both their ramps, so what is left still ends on the ground."""
    out, gone = [], 0
    for w, p, flags, name, *more in rows:
        if LineString([q[:2] for q in p]).intersection(ring).length < 1: out.append([w, p, flags, name, *more]); continue
        gone += 1; run, n = [], len(p) - 1
        def end(last):
            k = len(run) - 1
            if k > 0 and LineString([q[:2] for q in run]).length > 4:
                first = run[0] == p[0]
                out.append([w, run, [flags[0] if first else 0, flags[1] if last else 0, min(k, flags[2]) if first else k, min(k, flags[3]) if last else k], name, *more])
        for k, (a, b) in enumerate(zip(p, p[1:])):
            l = LineString([a[:2], b[:2]]); L = l.length or 1; at = lambda t: [round(u + (v - u) * t, 2) for u, v in zip(a, b)]
            for q in sorted(lines(l.difference(ring)), key=lambda q: l.project(shapely.Point(q.coords[0]))):
                t, u = sorted(l.project(shapely.Point(q.coords[e])) / L for e in (0, -1))
                if t > 1e-6 or not run: end(False); run = [a if t < 1e-6 else at(t)]
                run.append(b if u > 1 - 1e-6 else at(u))
                if u <= 1 - 1e-6: end(False); run = []
        end(True)
    return out, gone


def hand_over(new):
    ring = city.ring_of(new).buffer(0); shapely.prepare(ring)
    path = f'{city.OUT}/{new}-land.js'  # its bridges, whose ramps may reach over the border
    own = table(path)[1]['decks'] if os.path.exists(path) else []
    # an area without bridges of its own leaves the old ones as they are: their ramps come down inside it
    spans = shapely.union_all([*([ring] if own else []), *[LineString([q[:2] for q in p]).buffer(w / 2) for w, p, *_ in own]])
    for old in city.AREAS:
        index = f'{city.OUT}/{old}.js'
        if old == new or not os.path.exists(index): continue
        head, area, tail = table(index)
        if not any(Polygon(p).buffer(0).intersection(ring).area > 50 or new in city.SOUTH and Polygon(p).distance(south_road.TAR) < 30 for p in area['scene']): continue
        gone, tiles = 0, []
        for i, j in area['tiles']:
            path = f'{city.OUT}/{old}/{i}_{j}.js'; S = city.TILE
            if not os.path.exists(path): continue  # gone on one side of a merge, and still in the list of the other
            a, data, z = table(path)
            n = square(data, ring, shapely.box(i * S, j * S, i * S + S, j * S + S))
            if n and not data['B'] and not any(l and l[1] for l in data['ground']): os.remove(path); gone += n; continue
            tiles.append([i, j])
            if n: gone += n; open(path, 'w', encoding='utf8').write(a + dump(data) + z)
        area['tiles'] = tiles
        area['R'] = [[r[0], r[1], q, *r[3:]] for r in area['R'] for q in outside(r[2], ring, 2.5)]
        area['P'] = [[r[0], r[1], q, *r[3:]] for r in area['P'] for q in outside(r[2], ring, 2.5)]
        area['G'] = [pts(q.exterior.coords) for g in area['G'] for q in polys(Polygon(g).buffer(0).difference(ring)) if q.area > 25] if any(Polygon(g).buffer(0).intersection(ring).area > 1 for g in area['G']) else area['G']
        area['decks'] = [[d[0], q, *d[2:]] for d in area['decks'] for q in outside(d[1], spans, 4)]
        scene = shapely.union_all([Polygon(p).buffer(0) for p in area['scene']]).difference(ring)
        area['scene'] = [pts(p.exterior.coords) for p in polys(scene) if p.area > 20]; area['box'] = [round(v) for v in scene.bounds]
        open(index, 'w', encoding='utf8').write(head + dump(area) + tail)
        # the bridges of the older city stand in city/land.js, those of the island in a file for each area
        path = f'{city.OUT}/{old}-land.js' if old in city.ISLAND else None
        if path and os.path.exists(path):
            a, land, z = table(path); land['decks'], n = bridges(land['decks'], spans)
            if n: open(path, 'w', encoding='utf8').write(a + dump(land) + z)
        print(f'{old}: {gone} things taken out, {len(tiles)} squares left')
    path = f'{city.OUT}/land.js'; a, land, z = table(path); land['decks'], n = bridges(land['decks'], spans)
    if n: open(path, 'w', encoding='utf8').write(a + dump(land) + z)
    print('bridges of the older city handed over:', n)


if __name__ == '__main__':
    for k in sys.argv[1:]: hand_over(k)
