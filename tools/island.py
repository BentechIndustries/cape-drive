"""The outline of the whole map: an island. In the west and north it has the real coast. Everywhere else the sea
begins where the map ends, behind the last streets that are part of it.

    python tools/island.py            # writes city/island.js
    python tools/island.py plan       # a picture of the plan, in PLAN

Sources: Overture Maps (OpenStreetMap contributors, ODbL) for the coast, Copernicus GLO-30 for the heights.
World axes are metres east and south of 18.385 E, 33.916 S, as in tools/city.py.
"""
import json, os, sys
import numpy as np, shapely
from shapely import Polygon, box
from shapely.geometry import shape
import city, green_point as gp
from green_point import polys, world

CACHE = os.environ.get('ISLAND_CACHE', '/tmp/island')
BBOX = (18.285, -34.085, 18.52, -33.96)  # what is fetched south of Camps Bay. tools/city.py has the rest
# Where the sea takes the place of land, clockwise from Paarden Eiland to Chapman's Peak Drive. Left out are Milnerton,
# Athlone, Lansdowne, Ottery, Heathfield, Bergvliet, Tokai and Noordhoek. The M5 runs just outside, so no freeway
# follows the shore. No street that is kept comes nearer to this line than some 60 m.
CUT = [(7350, -1500), (7560, -800), (8000, -330), (8500, 120), (8900, 700), (9250, 1300), (9330, 2100), (9480, 2800), (9760, 3500), (9900, 4300), (9850, 5000), (9620, 5600), (9450, 6200), (9480, 6900),
       (9640, 7500), (9690, 8200), (9660, 8800), (9420, 9300), (9180, 9800), (9020, 10400), (9000, 11000), (9080, 11600), (9020, 12300), (8820, 13000), (8480, 13650), (7950, 14080),
       (7200, 14200), (6400, 14080), (5700, 14000), (5000, 14080), (4300, 14250), (3500, 14600), (2600, 14800), (1800, 15300), (1300, 16100), (500, 16800), (-500, 16950), (-1700, 16700)]
SEA = [(-9000, 16700), (-9000, -9000), (7350, -9000)]


def rows(kind, caches=(CACHE, '/tmp/city', '/tmp/city2', '/tmp/city3', '/tmp/city4')):
    out = {}
    for c in caches:
        path = f'{c}/{kind}.json'
        for r in json.load(open(path)) if os.path.exists(path) else []: out.setdefault(r.get('id') or str(r['g'])[:200], r)
    return list(out.values())


def outline():
    """The island as one polygon: the real coast, and CUT, broken up into coves and points."""
    sea = shapely.union_all([world(shape(r['g'])).buffer(0) for r in rows('water') if r['class'] == 'ocean'])
    line, t = shapely.LineString(CUT), 0
    rng, pts, l = np.random.default_rng(7), [], shapely.LineString(CUT).length
    s = np.arange(0, l, 25); wave = sum(a * np.sin(s / w * 2 * np.pi + p) for a, w, p in ((38, 1130, 1), (24, 470, 4), (13, 210, 2), (7, 96, 5))) * np.clip(np.minimum(s, l - s) / 300, 0, 1)
    for d, off in zip(s, wave):
        p, q = line.interpolate(d), line.interpolate(d + 1); u, v = q.x - p.x, q.y - p.y; k = np.hypot(u, v) or 1
        pts.append((p.x - v / k * off, p.y + u / k * off))
    land = Polygon([*pts, CUT[-1], *SEA]).buffer(0).difference(sea)
    main, *rest = sorted(polys(land), key=lambda p: -p.area)
    return Polygon(main.exterior), [Polygon(p.exterior) for p in rest if p.area > 400]


if __name__ == '__main__':
    main, isles = outline()
    print('island', round(main.area / 1e6, 1), 'square km, coast', round(main.length / 1000, 1), 'km, corners', len(main.exterior.coords), 'islets', len(isles), main.bounds)
    json.dump(dict(main=list(main.simplify(1).exterior.coords)), open('/tmp/island/outline.json', 'w'))
