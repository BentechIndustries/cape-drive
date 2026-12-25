"""The suburbs of the map: which name belongs to which spot.

    python tools/suburbs.py

Writes city/suburbs.js, which CITY.district() in city/city.js reads. The boundaries are the City of Cape Town's official
suburbs, from its public map server (citymaps.capetown.gov.za). Well-known areas that are not official suburbs, such as
De Waterkant and University Estate, are cut out of the one they lie in. Their edges are estimates, half way between the
middles given in LOCAL, except for the university, whose grounds are mapped in Overture.
"""
import json, os, urllib.parse, urllib.request
import shapely
from shapely.geometry import MultiPoint, box
from city import AREAS, gp, polys, shape, world

LAYER = 'https://citymaps.capetown.gov.za/agsext/rest/services/Search_Layers/SL_WGDB_OFC_SBRB/MapServer/0/query?'
FRAME = box(-1500, -2600, 9100, 7500)
NAMES = {'CAPE TOWN CITY CENTRE': 'City Centre', 'BO-KAAP': 'Bo-Kaap', 'CAMPS BAY / BAKOVEN': 'Camps Bay', 'SIGNAL HILL / LIONS HEAD': 'Signal Hill', 'WYNBERG NU': 'Table Mountain'}
# official suburb: the areas inside it, with their middles
LOCAL = {
    'City Centre': [('City Centre', 3250, 700), ('De Waterkant', 2920, 60), ('Foreshore', 4000, 250)],
    'Foreshore': [('Foreshore', 4100, 350), ('V&A Waterfront', 3150, -1000)],
    'Green Point': [('Green Point', 1900, -900), ('De Waterkant', 2850, -100)],
    'Gardens': [('Gardens', 2550, 1700), ('Higgovale', 1450, 2620)],
    'Vredehoek': [('Vredehoek', 3450, 2750), ("Devil's Peak", 4000, 2350)],
    'Woodstock': [('Woodstock', 5700, 1550), ('Walmer Estate', 5100, 2100), ('University Estate', 5700, 2350)],
    'Mowbray': [('Mowbray', 8150, 3500), ('Little Mowbray', 8800, 3650)],
    'Camps Bay': [('Camps Bay', -250, 3900), ('Glen Beach', -560, 3400), ('Bakoven', -950, 5000)],
    'Signal Hill': [('Signal Hill', 1700, 200), ("Lion's Head", 370, 2108)],
}


def official():
    path = f'{gp.CACHE}/suburbs.json'
    if not os.path.exists(path):
        ask = dict(geometry=','.join(map(str, gp.BBOX)), geometryType='esriGeometryEnvelope', inSR=4326, outSR=4326, spatialRel='esriSpatialRelIntersects',
                   outFields='OFC_SBRB_NAME', returnGeometry='true', f='geojson')
        with urllib.request.urlopen(LAYER + urllib.parse.urlencode(ask)) as f: json.dump(json.load(f), open(path, 'w'))
    out = {}
    for f in json.load(open(path))['features']:
        n = f['properties']['OFC_SBRB_NAME']; n = NAMES.get(n, n.title())
        out[n] = shapely.union_all([out.get(n, box(0, 0, 0, 0)), world(shape(f['geometry'])).buffer(0)])
    return out


def main():
    campus = max((world(shape(x['g'])).buffer(0) for x in gp.fetch('base', 'land_use') if x['class'] == 'university' and 'Polygon' in x['g']['type']), key=lambda g: g.area)
    parts = [('University of Cape Town', campus)]
    for n, g in official().items():
        g = g.intersection(FRAME).difference(campus); inner = LOCAL.get(n, [(n, 0, 0)])
        cells = shapely.voronoi_polygons(MultiPoint([q[1:] for q in inner]), extend_to=FRAME.buffer(3000)).geoms if len(inner) > 1 else [FRAME]
        for name, x, z in inner:
            cell = next(c for c in cells if len(inner) < 2 or c.covers(shapely.Point(x, z)))
            parts.append((name, g.intersection(cell)))
    areas = [json.loads(open(f'city/{k}.js', encoding='utf8').read()[10:-2]) for k in AREAS]
    seen = shapely.union_all([box(-1000, -1800, 2700, 600)] + [shapely.Polygon(a['limit']).buffer(0) for a in areas]).buffer(100)  # what the map shows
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
