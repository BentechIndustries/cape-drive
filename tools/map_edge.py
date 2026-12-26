#!/usr/bin/env python3
"""Moves the edge of the map out to where the drawn streets end, and writes it to city/edge.js.

Each area draws its streets up to 140 m past its own border, as scenery for whoever stands on it. The drivable edge ran
along the border itself, so next to a suburb that is not built yet it crossed those streets as an unseen wall. This adds
the ground round them, up to the backs of their plots, wherever no area has it. Run it again after adding an area.

    python3 tools/map_edge.py        (needs the map data of tools/city.py, for the coast)
"""
import glob, json, os, sys

import shapely
from shapely.geometry import LineString, Polygon, box

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import city, island
from green_point import polys, pts

WILD = 3e6  # square metres
NOT = ('bantry', 'waterfront')  # by the older tables, which keep their own edge


def tables(path, start):
    text = open(path, encoding='utf8').read().strip()
    return json.loads(text[text.index(start) + len(start):].rstrip(';)\n'))


def main():
    land = tables(f'{city.OUT}/land.js', 'CITY.land=')
    grounds = [tables(p, 'CITY.ground(') for p in sorted(glob.glob(f'{city.OUT}/*-land.js'))]
    known = shapely.union_all([Polygon(land['edge']).buffer(0), *[Polygon(e).buffer(0) for g in grounds for e in (g['edge'], *g.get('more', []))]])
    streets, bridges = [], [d for g in grounds for d in g['decks']]
    for name in city.AREAS:
        path = f'{city.OUT}/{name}.js'
        if name in NOT or not os.path.exists(path): continue
        area = tables(path, 'CITY.area(')
        streets += [LineString([q[:2] for q in r[2]]) for r in area['R']]; bridges += area.get('decks', [])
    # the land side of the made-up coast, not only what lies between its two ends. It cuts across the harbour, which has its own shore
    coast = shapely.union_all([Polygon([*island.shore(), *island.SEA]).buffer(0).buffer(-8), box(6900, -100, 7700, 900)])
    past = shapely.union_all([*[l.buffer(30, quad_segs=3) for l in streets], *[LineString([q[:2] for q in p]).buffer(w / 2 + 1) for w, p, *_ in bridges]])
    past = city.closed(shapely.union_all([past, known]), 45)
    open_ = [Polygon(h) for p in polys(past) for h in p.interiors if Polygon(h).area > WILD]  # a mountain that nobody has built yet stays shut
    past = city.filled(past).difference(shapely.union_all(open_)).intersection(coast).difference(known)
    # a few metres into the land that is there already, so that the page can join the two lines
    found = [p for p in polys(past.buffer(-3).buffer(3)) if p.area > 250]
    found = [max(polys(p.union(p.buffer(5).intersection(known)).buffer(.2)), key=lambda q: q.area) for p in found]
    found = [Polygon(p.exterior).simplify(1) for p in found]
    out = [pts(p.exterior.coords)[:-1] for p in sorted(found, key=lambda p: -p.area)]
    open(f'{city.OUT}/edge.js', 'w', encoding='utf8').write('CITY.past=' + json.dumps(out, separators=(',', ':')) + '\n')
    print(len(out), 'pieces,', round(sum(p.area for p in found) / 1e4), 'ha, the largest', [round(p.area) for p in sorted(found, key=lambda p: -p.area)[:6]])


if __name__ == '__main__': main()
