"""The suburbs of the map: which name belongs to which spot.

    python tools/suburbs.py

Writes city/suburbs.js, which CITY.district() in city/city.js reads. The boundaries are OpenStreetMap's, taken from Overture
like the rest of the map (© OpenStreetMap contributors, ODbL). Where two overlap, the smaller one counts, so De Waterkant
goes before the City Centre. A few well-known areas have no boundary there. Those in LOCAL are cut out of the suburb they
lie in, half way between the middles given, those in DRAWN were outlined by hand, and MOUNTAIN names the slopes that belong
to no suburb. It covers the whole island. The downloads are kept in SUBURBS_CACHE, by default /tmp/suburbs.
"""
import json, os
import shapely
from shapely.geometry import MultiPoint, Point, box
from city import AREAS, gp, polys, shape, world
from island import outline

FRAME, BOUNDS = box(-7600, -2600, 11200, 17400), (18.27, -34.09, 18.53, -33.87)
NAMES = {"Deuvil's Peak Estate": "Devil's Peak", 'Harbour Heights': 'Hangberg'}
SKIP = ('Riebeek Square', 'Church Square', 'Grand Parade')
# suburb: the areas inside it, with their middles
LOCAL = {
    'City Centre': [('City Centre', 3250, 700), ('Foreshore', 4000, 250)],
    'Gardens': [('Gardens', 2550, 1700), ('Higgovale', 1450, 2620)],
    'Camps Bay': [('Camps Bay', -250, 3900), ('Glen Beach', -560, 3400), ('Bakoven', -950, 5000)],
}
TOWNS = ('Llandudno',)  # towns of their own, not suburbs of Cape Town
# Hout Bay has no boundary in OpenStreetMap: here it is the whole valley, and its two crowded quarters lie inside it
DRAWN = {'Imizamo Yethu': [(-2590, 12440), (-2480, 12330), (-2340, 12375), (-2225, 12290), (-2205, 12130), (-2010, 12070), (-1680, 12360), (-1680, 12470), (-2000, 12810), (-2060, 12650), (-2270, 12650), (-2280, 12790), (-2510, 12800), (-2620, 12640)],
         'Hangberg': [(-3870, 15010), (-3980, 14950), (-4330, 14960), (-4640, 15180), (-4640, 15420), (-4420, 15530), (-3900, 15860), (-3720, 15860), (-3600, 15740), (-3625, 15440), (-3700, 15400), (-3800, 15410)], 'Hout Bay': AREAS['houtbay']}
MOUNTAIN = [('Signal Hill', 1700, 200), ("Lion's Head", 370, 2108), ('Table Mountain', 2300, 4300), ('Table Mountain', 4600, 3300), ('Table Mountain', 6300, 3800), ('Table Mountain', 1900, 6400), ('Table Mountain', 3000, 7600),
            ('Twelve Apostles', -400, 6500), ('Twelve Apostles', -1700, 8100), ('Orange Kloof', 700, 9300), ('Constantia Nek', 1900, 10460), ('Cecilia Forest', 3400, 9100), ("Little Lion's Head", -3800, 11300), ('Karbonkelberg', -5900, 14000),
            ('Vlakkenberg', 460, 12370), ('Constantiaberg', 200, 14900), ("Chapman's Peak", -1500, 15800), ('Tokai Forest', 2500, 15500)]


def split(g, middles):
    """Share an area among named middles, each spot going to the nearest."""
    cells = shapely.voronoi_polygons(MultiPoint([q[1:] for q in middles]), extend_to=FRAME.buffer(3000)).geoms
    return [(n, g.intersection(next(c for c in cells if c.covers(Point(x, z))))) for n, x, z in middles]


def main():
    gp.CACHE, gp.BBOX = os.environ.get('SUBURBS_CACHE', '/tmp/suburbs'), BOUNDS; os.makedirs(gp.CACHE, exist_ok=True)
    land, _ = outline(); seen = land.buffer(100)  # what the map shows
    campus = max((world(shape(x['g'])).buffer(0) for x in gp.fetch('base', 'land_use') if x['class'] == 'university' and 'Polygon' in x['g']['type']), key=lambda g: g.area)
    rows = [(x['names']['primary'], world(shape(x['g'])).buffer(0)) for x in gp.fetch('divisions', 'division_area')
            if x['country'] == 'ZA' and (x['subtype'] in ('macrohood', 'neighborhood', 'microhood') or x['names'] and x['names']['primary'] in TOWNS) and x['class'] == 'land']
    rows = [(NAMES.get(n, n), g) for n, g in rows if n not in SKIP and ' Ward ' not in n and g.intersects(FRAME)]
    parts, taken = [], shapely.Polygon()
    for n, g in [('University of Cape Town', campus)] + sorted(rows, key=lambda r: r[1].area) + [(n, shapely.Polygon(p).buffer(0)) for n, p in DRAWN.items()]:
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
        for p in polys(g): rows.setdefault(n, []).append([[round(x), round(z)] for x, z in (gp.keyhole(p) if p.interiors else p).exterior.coords[:-1]])  # a suburb inside another one leaves a hole
    body = 'CITY.suburbs=' + json.dumps(sorted(rows.items()), separators=(',', ':')) + '\n'
    open('city/suburbs.js', 'w', encoding='utf8').write(body); print(len(rows), 'names', len(body) // 1000, 'kB')


if __name__ == '__main__': main()
