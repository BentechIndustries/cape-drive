"""The railway yard of Paarden Eiland and the fences the map has there, for the game.

    python tools/paarden.py                # after tools/city.py paarden: writes city/paarden-data.js

The tracks behind the harbour run on over the Salt River in real life. On the island they end at buffers on its bank. The
mapped fences and walls are cut where a street or a drive goes through, at the gates and at the buildings they meet.
Source: Overture Maps (OpenStreetMap contributors, ODbL). Axes are metres east and south of 18.385 E, 33.916 S.
"""
import json, os
import shapely, shapely.ops
from shapely.geometry import LineString, Point, Polygon, box
import city, green_point as gp
from green_point import lines, pts

RIVER = 8012  # the tracks end west of this


def closed(walls, houses, ways, tracks, sea):
    """The fences that go all the way round something. An end is right at a building, at another fence or across a gateway from
    one. Any other end is led straight on to what stands close by, and a fence for which that fails is left out: the map doesn't
    say how the real one goes on."""
    barred = shapely.union_all([ways.buffer(-.6), shapely.MultiLineString(tracks).buffer(2)])
    walls = [list(map(tuple, w)) for w in walls]
    while True:
        kept = []
        for i, w in enumerate(walls):
            others = shapely.MultiLineString([o for k, o in enumerate(walls) if k != i]); tips = shapely.MultiPoint([q for k, o in enumerate(walls) if k != i for q in (o[0], o[-1])])
            w = list(w); right = True
            if Point(w[0]).distance(Point(w[-1])) > .5:
                for last in (True, False):
                    p = Point(w[-1] if last else w[0])
                    if min(houses.distance(p), others.distance(p), sea.distance(p)) < 1: continue
                    if tips.distance(p) < 11 and LineString([p, shapely.ops.nearest_points(p, tips)[1]]).intersects(ways): continue
                    goals = [shapely.ops.nearest_points(p, g)[1] for g in (houses, others)] + [Point(w[0] if last else w[-1])]
                    way = [g for g in sorted(goals, key=p.distance) if p.distance(g) < 22 and not LineString([p, g]).intersects(barred)]
                    shore = shapely.ops.nearest_points(p, sea)[1]
                    if not way and p.distance(shore) < 70 and not LineString([p, shore]).intersects(barred): way = [shore]  # down the bank to the water
                    if not way: right = False; break
                    q = (round(way[0].x, 1), round(way[0].y, 1)); w = [*w, q] if last else [q, *w]
            if right: kept.append(w)
        if kept == walls: return walls
        walls = kept


def main():
    (gp.CACHE, gp.BBOX) = city.NORTH['paarden']; city.CACHE = gp.CACHE
    rows = city.load(); ring = city.ring_of('paarden')
    area = json.loads(open(f'{city.OUT}/paarden.js', encoding='utf8').read()[10:-2])
    sea = shapely.union_all([x['w'].buffer(0) for x in rows['water'] if x['class'] == 'ocean'])
    yard = ring.difference(sea.buffer(6)).intersection(box(0, -2000, RIVER, 330))
    tracks = [pts(l.simplify(.15).coords) for t in lines(shapely.line_merge(shapely.MultiLineString([l for l in city.rails(rows) if l.intersects(yard)]))) for l in lines(t.intersection(yard)) if l.length > 25]
    ends = []
    for p in tracks:  # a buffer where a track stops at the river, facing back along it
        for a, b in ((p[-1], p[-2]), (p[0], p[1])):
            if a[0] > RIVER - 1:
                d = Point(a).distance(Point(b)); ends.append([*a, round((b[0] - a[0]) / d, 3), round((b[1] - a[1]) / d, 3)])
    houses = shapely.union_all([x['w'].buffer(.4) for x in rows['building'] if x['w'].intersects(ring)])
    ways = shapely.union_all([LineString(r[2]).buffer(r[1] / 2 + 1.9) for r in area['R']] + [LineString(r[2]).buffer(r[1] / 2 + 1.2) for r in area['P']])
    gates = shapely.union_all([x['w'].buffer(4) for x in rows['infrastructure'] if x['class'] == 'gate']); shut = ways.union(gates).union(houses).union(city.BUSWAY.buffer(5)).union(shapely.MultiLineString(tracks).buffer(2.2)).union(box(6900, 385, 7100, 560))  # the substation has its own
    walls = []
    for x in rows['infrastructure']:
        if x['class'] not in ('fence', 'wall') or x['w'].geom_type == 'Point': continue
        g = LineString(x['w'].exterior.coords) if x['w'].geom_type == 'Polygon' else x['w']
        for l in lines(g.intersection(ring.buffer(-3)).difference(shut)):
            if l.length > 40: walls.append(pts(l.simplify(.3).coords))
    walls = closed(walls, houses, ways, tracks, sea)
    dump = lambda o: json.dumps(o, separators=(',', ':'))
    open(f'{city.OUT}/paarden-data.js', 'w', encoding='utf8').write(
        '// Made by tools/paarden.py, not by hand. Overture Maps, OpenStreetMap contributors (ODbL).\n'
        f"CITY.paarden={{tracks:{dump([[1, p] for p in tracks])},buffers:{dump(ends)},fences:{dump([['industrial', 'Paarden Eiland', [l], [], l] for l in walls])}}}\nCITY.rails.tracks.push(...CITY.paarden.tracks)\n")
    print(len(tracks), 'tracks,', round(sum(LineString(p).length for p in tracks) / 1000, 1), 'km,', len(ends), 'buffers,', len(walls), 'pieces of fence,', round(sum(LineString(p).length for p in walls)), 'm')


if __name__ == '__main__': main()
