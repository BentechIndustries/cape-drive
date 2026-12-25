"""The suburbs of the map: which name belongs to which spot.

    python tools/suburbs.py

Writes city/suburbs.js, which CITY.district() in city/city.js reads. The boundaries are OpenStreetMap's, taken from Overture
like the rest of the map (© OpenStreetMap contributors, ODbL). Where two overlap, the smaller one counts, so De Waterkant
goes before the City Centre. A few well-known areas have no boundary there. Those in LOCAL are cut out of the suburb they
lie in, half way between the middles given, and MOUNTAIN names the slopes that belong to no suburb.
"""
import json, os
import shapely
from shapely.geometry import MultiPoint, Point, box
from city import AREAS, gp, polys, shape, world

FRAME = box(-1500, -2600, 10100, 14500)
NAMES = {"Deuvil's Peak Estate": "Devil's Peak"}
SKIP = ('Riebeek Square', 'Church Square', 'Grand Parade')
# suburb: the areas inside it, with their middles
LOCAL = {
    'City Centre': [('City Centre', 3250, 700), ('Foreshore', 4000, 250)],
    'Gardens': [('Gardens', 2550, 1700), ('Higgovale', 1450, 2620)],
    'Camps Bay': [('Camps Bay', -250, 3900), ('Glen Beach', -560, 3400), ('Bakoven', -950, 5000)],
}
MOUNTAIN = [('Signal Hill', 1700, 200), ("Lion's Head", 370, 2108), ('Table Mountain', 2300, 4300), ('Table Mountain', 4600, 3300), ('Table Mountain', 6300, 3800)]


def split(g, middles):
    """Share an area among named middles, each spot going to the nearest."""
    cells = shapely.voronoi_polygons(MultiPoint([q[1:] for q in middles]), extend_to=FRAME.buffer(3000)).geoms
    return [(n, g.intersection(next(c for c in cells if c.covers(Point(x, z))))) for n, x, z in middles]


def main():
    areas = [json.loads(open(f'city/{k}.js', encoding='utf8').read()[10:-2]) for k in AREAS if os.path.exists(f'city/{k}.js')]
    seen = shapely.union_all([box(-1000, -1800, 2700, 600)] + [shapely.Polygon(a['limit']).buffer(0) for a in areas]).buffer(100)  # what the map shows
    campus = max((world(shape(x['g'])).buffer(0) for x in gp.fetch('base', 'land_use') if x['class'] == 'university' and 'Polygon' in x['g']['type']), key=lambda g: g.area)
    rows = [(x['names']['primary'], world(shape(x['g'])).buffer(0)) for x in gp.fetch('divisions', 'division_area')
            if x['country'] == 'ZA' and x['subtype'] in ('macrohood', 'neighborhood', 'microhood') and x['class'] == 'land']
    rows = [(NAMES.get(n, n), g) for n, g in rows if n not in SKIP and ' Ward ' not in n and g.intersects(FRAME)]
    parts, taken = [], shapely.Polygon()
    for n, g in [('University of Cape Town', campus)] + sorted(rows, key=lambda r: r[1].area):
        g = g.intersection(FRAME).difference(taken); taken = shapely.union_all([taken, g])
        parts += split(g, LOCAL[n]) if n in LOCAL else [(n, g)]
    sea = shapely.union_all([world(shape(x['g'])).buffer(0) for x in gp.fetch('base', 'water') if x['class'] == 'ocean'])
    parts += split(seen.difference(taken).difference(sea).buffer(-8).buffer(8).difference(taken), MOUNTAIN)
    found = {}
    for n, g in parts:
        for p in polys(g):
            if p.area > 2000 and p.intersects(seen): found.setdefault(n, []).append(p)
    flat = [(n, p) for n, ps in found.items() for p in ps]
    small = shapely.coverage_simplify([p for _, p in flat], 3)
    rows = {}
    for (n, _), g in zip(flat, small):
        for p in polys(g): rows.setdefault(n, []).append([[round(x), round(z)] for x, z in p.exterior.coords[:-1]])
    body = 'CITY.suburbs=' + json.dumps(sorted(rows.items()), separators=(',', ':')) + '\n'
    open('city/suburbs.js', 'w', encoding='utf8').write(body); print(len(rows), 'names', len(body) // 1000, 'kB')


if __name__ == '__main__': main()
