"""Work out what the buildings of unknown use are, and write city/uses.js.

    pip install pyarrow shapely numpy
    python3 tools/building_uses.py        from the repo root, after tools/city.py and before tools/shops.py

Three of four buildings in the tables have no use. The game then draws a big one as a block of flats with balconies, which is
wrong for most of a high street. Two sources tell more: the businesses listed at a place, and the zones of the land use map. One
listing in an ordinary house says little, since people work from home, so it takes more than that. A building stays unknown if
the two do not settle it: flats are the most likely then. Uses the tables have are never changed, and a building made by hand
keeps its look.

Source, readable without a key: Overture Maps places and land use, release of tools/green_point.py (CDLA Permissive 2.0,
Apache 2.0 and ODbL). Only the kind of use ends up in the game, no names or addresses.
"""
import collections, json, os
from pathlib import Path

import shapely
from shapely import STRtree
from shapely.geometry import Point, Polygon, shape
import green_point as gp

gp.CACHE = os.environ.get('CITY_CACHE', '/tmp/city')
gp.BBOX = (18.362, -33.998, 18.512, -33.892)  # as in tools/city.py
KINDS = ['office', 'retail', 'hotel', 'school', 'university', 'hospital', 'church', 'industrial']
SURE = .5   # Overture's own confidence that the place exists
BIG = 330   # m2: index.html draws nothing smaller than this as flats
ZONES = {'school': 'school', 'university': 'university', 'college': 'university', 'hospital': 'hospital', 'commercial': 'office', 'retail': 'retail', 'industrial': 'industrial', 'religious': 'church'}
HOME = {'home_service', 'building_or_construction_service', 'event_or_party_service', 'media_service', 'design_service', 'rental_service', 'atm'}  # run from a house as often as not


def sort_of(r):
    top = ((r.get('taxonomy') or {}).get('hierarchy') or [''])[0]; kind = r.get('basic_category') or ''
    if kind in HOME: return None
    if top in ('shopping', 'food_and_drink') or kind in ('personal_or_beauty_service', 'bank_or_credit_union', 'laundry_service'): return 'shop'
    if kind in ('hotel', 'hostel'): return 'stay'
    if kind == 'christian_place_of_worship': return 'pray'
    if top in ('services_and_business', 'health_care', 'community_and_government') or kind in ('gym', 'fitness_studio', 'travel_service'): return 'work'
    return None


def use(area, floors, n, zone):
    """The use of a building from what is listed in it (n) and the zone it stands in, or None."""
    big, shops, work = area >= BIG, n['shop'], n['work']
    if zone in ('school', 'university', 'hospital') and area >= 120 and shops + work < 3: return zone
    if n['pray'] and zone == 'church' and area >= 120 and floors <= 3: return 'church'
    if n['stay'] and big and floors >= 3 and work + shops <= 4: return 'hotel'
    if work >= max(3, floors * .3) and (work >= shops or floors >= 3): return 'office'  # with shops below, which tools/shops.py finds
    if zone == 'office' and (big or area >= 150 and work) and shops <= work: return 'office'
    if shops and (floors <= 2 or not n['work'] and floors <= 3) and (shops >= 2 or zone in ('retail', 'office', 'industrial') or big): return 'retail'
    if zone == 'retail' and big and floors <= 3: return 'retail'
    if work >= 2 and (big or floors >= 3): return 'office'
    if zone == 'industrial' and area >= 200 and floors <= 3: return 'industrial'


def main():
    pts, sorts, seen = [], [], set()
    for r in gp.fetch('places', 'place'):
        k = sort_of(r); name = ((r.get('names') or {}).get('primary') or '').lower()
        if not k or (r['confidence'] or 0) < SURE or r['operating_status'] not in (None, 'open'): continue
        q = gp.world(shape(r['g'])); key = name, round(q.x / 40), round(q.y / 40)
        if key not in seen: seen.add(key); pts.append(q); sorts.append(k)
    zones = [(ZONES[r['class']], gp.world(shape(r['g'])).buffer(0)) for r in gp.fetch('base', 'land_use') if r['class'] in ZONES and r['g']['type'] in ('Polygon', 'MultiPolygon')]
    zones.sort(key=lambda z: z[1].area); zt = STRtree([g for _, g in zones])
    rows, total = {}, collections.Counter(); at = STRtree(pts)
    for f in sorted(Path('city').glob('*/*_*.js')):
        t = f.read_text()
        if t[:10] != 'CITY.tile(': continue
        B = json.loads(t[t.index('{'):t.rindex('}') + 1]).get('B', []); shapes = [Polygon(b[2]).buffer(0) for b in B]; tree = STRtree(shapes); n = collections.defaultdict(collections.Counter)
        if not B: continue
        # a listing belongs to the building it is in, or else to the nearest within 6 m: many are put on the pavement in front
        for i in at.query(shapely.box(*tree.geometries[0].bounds) if len(B) == 1 else shapely.union_all([shapely.box(*g.bounds) for g in shapes]).envelope.buffer(6)):
            near = min(((shapes[k].distance(pts[i]), shapes[k].area, k) for k in tree.query(pts[i].buffer(6))), default=None)
            if near and near[0] <= 6: n[near[2]][sorts[i]] += 1
        for k, b in enumerate(B):
            if (b[5] if len(b) > 5 else None) != 'yes' or b[1] < 60 or shapes[k].is_empty: continue
            c = shapes[k].representative_point(); zone = next((zones[i][0] for i in sorted(zt.query(c, predicate='intersects'))), None)
            u = use(b[1], b[0] or 1, n[k], zone)
            if u: rows.setdefault(f'{f.parent.name}/{f.stem}', []).extend([round(b[2][0][0] * 10), round(b[2][0][1] * 10), KINDS.index(u)]); total[f.parent.name, u] += 1
    text = ',\n'.join(json.dumps(k) + ':' + json.dumps(v, separators=(',', ':')) for k, v in sorted(rows.items()))
    out = Path('city/uses.js')
    out.write_text('// Written by tools/building_uses.py: what buildings of unknown use are, for each square. First corner in decimetres and the\n// number of the use in the list below.\nCITY.uses={kinds:' + json.dumps(KINDS, separators=(',', ':')) + ',at:{\n' + text + '}}\n')
    for a in sorted({a for a, _ in total}): print(a, {u: v for (b, u), v in total.items() if a == b})
    print(sum(total.values()), 'buildings,', round(out.stat().st_size / 1e3), 'kB')


if __name__ == '__main__': main()
