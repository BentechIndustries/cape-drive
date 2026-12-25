"""Give the Sea Point buildings without a recorded storey count a measured one, and write city/storeys.js.

    pip install pyarrow shapely numpy rasterio
    python tools/sea_point.py

Source, readable without a key: Google Open Buildings 2.5D Temporal, 2023 heights (CC BY 4.0). The table follows the
order of the two Sea Point building tables in index.html, one sign a building: 1 to 9, then a to o for 10 to 24 storeys,
and 0 where the count is recorded or nothing was measured. Run it again after either table changes.
"""
import json, os
import green_point as gp

gp.CACHE = os.environ.get('CITY_CACHE', '/tmp/city')
gp.BBOX = (18.376, -33.9235, 18.401, -33.905)
SIGNS = '0123456789abcdefghijklmno'


def table(html, mark):
    return json.JSONDecoder().raw_decode(html[html.index(mark) + len(mark):])[0]


def main():
    os.makedirs(gp.CACHE, exist_ok=True)
    html = open(gp.GAME, encoding='utf-8').read()
    tables = [table(html, 'curbs,railing,lamps:posts}=')['B'], table(html, 'const SEA_POINT=')['buildings']]
    ring = lambda p: [[x / 92400 + 18.385, -z / 110920 - 33.916] for x, z in p + p[:1]]
    rows = [{'id': f'{t}-{i}', 'g': {'type': 'Polygon', 'coordinates': [ring(b[2])]}} for t, B in enumerate(tables) for i, b in enumerate(B) if len(b[2]) > 2]
    high = gp.heights(rows, 'sea_point')
    # under 3 m there was no building yet in 2023
    sign = lambda t, i, b: '0' if b[0] or high.get(f'{t}-{i}', 0) < 3 else SIGNS[gp.storeys(high[f'{t}-{i}'])]
    out = [''.join(sign(t, i, b) for i, b in enumerate(B)) for t, B in enumerate(tables)]
    with open(os.path.join(gp.HERE, '..', 'city', 'storeys.js'), 'w', encoding='utf-8') as f:
        f.write('// Storeys of Sea Point buildings, worked out from measured heights by tools/sea_point.py.\n// Google Open Buildings 2.5D Temporal, CC BY 4.0. One sign a building, in the order of the two tables in index.html.\n')
        f.write('CITY.storeys=' + json.dumps(out, separators=(',', ':')) + '\n')
    print([len(o) - o.count('0') for o in out], [len(o) for o in out])


if __name__ == '__main__':
    main()
