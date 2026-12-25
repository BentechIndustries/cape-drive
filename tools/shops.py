"""Work out where along the shopping streets there really are shops, and write city/shops.js.

    pip install pyarrow shapely numpy
    python tools/shops.py

The street tables only say which streets have shops somewhere along them. This looks at each side of those streets
for places people walk into, such as shops, restaurants and hairdressers, and keeps the stretches that have them. Run it again
after tools/city.py changes a street table.

Source, readable without a key: Overture Maps places, release of tools/green_point.py (Meta, Microsoft, Foursquare and
others, CDLA Permissive 2.0 and Apache 2.0). Only the stretches end up in the game, no names or addresses.
"""
import collections, json, os
import shapely
from shapely import LineString, Point, Polygon, STRtree
from shapely.geometry import shape
import green_point as gp

gp.CACHE = os.environ.get('CITY_CACHE', '/tmp/city')
gp.BBOX = (18.362, -33.998, 18.512, -33.892)  # as in tools/city.py
CITY = os.path.join(gp.HERE, '..', 'city')
AREAS = ('bowl', 'camps', 'bantry', 'waterfront', 'woodstock', 'south', 'claremont', 'railway', 'signal', 'kenilworth', 'wynberg', 'plumstead')
WALK_IN = {'real_estate_agent', 'dental_clinic', 'travel_agent', 'tattoo_and_piercing', 'vehicle_service', 'shipping_center', 'personal_or_beauty_service', 'laundry_service', 'animal_or_pet_service', 'printing_service', 'nightlife_venue', 'bank_or_credit_union'}
SURE = .3      # Overture's own confidence that the place exists
DEEP = 25      # metres from the kerb: a place further back is not on this street
ALONE = 15     # a shop reaches this far along the street to each side of its point
JOIN = 110     # two shops no further apart than this have shops between them: outside the centre about half are missing from the source


def streets():
    """Every shopping street as (width, line), its pieces joined up so that a row of shops can run on past a junction."""
    html = open(gp.GAME, encoding='utf-8').read(); found = collections.defaultdict(list)
    line = next(l for l in html.split('\n') if l.startswith('const {B,R,P,'))
    (ax, az), (bx, bz), north = gp.SEAM['a'], gp.SEAM['b'], gp.SEAM['north']
    east = lambda z: ax + (bx - ax) * (z - az) / (bz - az)
    sea_point = Polygon([(-5000, north), (east(north), north), (east(5000), 5000), (-5000, 5000)])  # past the seam GP has its own copy
    for n, w, p, *_ in json.JSONDecoder().raw_decode(line[line.index('=') + 1:])[0]['R']:
        if w == 10: found[n, w] += gp.lines(LineString(p).intersection(sea_point))
    for n, w, p, *_ in gp_table(html)['R']:
        if w == 10: found[n, w].append(LineString(p))
    for a in AREAS:
        s = open(f'{CITY}/{a}.js', encoding='utf-8').read()
        for n, w, p, way, shop, *_ in json.JSONDecoder().raw_decode(s[s.index('{'):])[0]['R']:
            if shop: found[n, w].append(LineString(p))
    for (n, w), g in sorted(found.items()):
        for l in gp.lines(shapely.line_merge(shapely.MultiLineString(g))): yield w, l


def gp_table(html):
    line = next(l for l in html.split('\n') if l.startswith('const GP='))
    return json.JSONDecoder().raw_decode(line[line.index('=') + 1:])[0]


def walk_in(r):
    kinds = (r.get('taxonomy') or {}).get('hierarchy') or ['']
    return kinds[0] in ('shopping', 'food_and_drink') or bool(WALK_IN & set(kinds))


def main():
    R = list(streets())
    tree = STRtree([l for w, l in R])
    found = collections.defaultdict(list); used = 0
    for r in gp.fetch('places', 'place'):
        if not walk_in(r) or (r['confidence'] or 0) < SURE or r['operating_status'] not in (None, 'open'): continue
        q = gp.world(shape(r['g'])); near = [(R[i][1].distance(q) - R[i][0] / 2, i) for i in tree.query(q.buffer(DEEP + 5))]
        if not near or min(near)[0] > DEEP: continue
        i = min(near)[1]; l = R[i][1]; t = l.project(q)
        a, b = l.interpolate(max(0, t - .5)), l.interpolate(min(l.length, t + .5))
        side = 1 if (b.x - a.x) * (q.y - a.y) - (b.y - a.y) * (q.x - a.x) > 0 else -1
        found[i, side].append(t); used += 1
    out, total = [], 0
    for (i, side), at in sorted(found.items()):
        w, l = R[i]; runs = []
        for t in sorted(at):
            if runs and t - runs[-1][1] <= JOIN: runs[-1][1] = t
            else: runs.append([t, t])
        turns = [l.project(Point(c)) for c in l.coords[1:-1]]
        for a, b in runs:
            a, b = max(0, a - ALONE), min(l.length, b + ALONE); total += b - a
            cuts = [a, *[t for t in turns if a < t < b], b]
            for s, e in zip(cuts, cuts[1:]):
                p, q = l.interpolate(s), l.interpolate(e); d = p.distance(q)
                if d < .5: continue
                x, z = -(q.y - p.y) / d * side * w / 2, (q.x - p.x) / d * side * w / 2
                k = [p.x + x, p.y + z, q.x + x, q.y + z]
                out.append([round(v, 1) for v in (k if side > 0 else k[2:] + k[:2])])  # buildings on the same hand throughout
    with open(f'{CITY}/shops.js', 'w') as f:
        f.write('// Kerbs with shops behind them, as x, z, x, z. Made by tools/shops.py from the places in Overture Maps.\nCITY.shops=' + json.dumps(out, separators=(',', ':')) + '\n')
    print(used, 'places,', len(out), 'pieces,', round(total), 'm of kerb out of', round(2 * sum(l.length for w, l in R)))


if __name__ == '__main__': main()
