"""Takes out of an older area what a newer one draws. An area is drawn 140 m past its ring, as scenery for the edge of the map.
When a new area is built there later, those houses, walls, lamps and lane lines would stand there twice. Run it once the new area is
built, for each older one beside it:

    python3 tools/trim_area.py south kirstenbosch      # cuts city/south down to what lies outside the ring of kirstenbosch

Running it again changes nothing. After a merge conflict in the older area's files, take either side and run it again.
Needs numpy and shapely, no map data."""
import glob, json, sys
import shapely
from shapely import LineString, Point, Polygon

import city
import green_point as gp
from city import lines, polys, pts

FIELDS = ('marks', 'lamps', 'cars', 'walls', 'signs', 'signals', 'things', 'trees')


def load(path):
    text = open(path, encoding='utf8').read(); at = text.index('(')
    return text[:at], json.loads('[' + text[at + 1:text.rindex(')')] + ']')


def save(path, call, parts):
    open(path, 'w', encoding='utf8').write(call + '(' + ','.join(json.dumps(p, separators=(',', ':'), ensure_ascii=False) for p in parts) + ')\n')


def trim(name, newer):
    ring = city.ring_of(newer); shapely.prepare(ring); inside = lambda x, z: ring.contains(Point(x, z)); gone = {}
    def take(kind, rows, out):
        kept = [r for r in rows if not out(r)]; gone[kind] = gone.get(kind, 0) + len(rows) - len(kept); return kept
    def cut(rows, k):  # streets and paths, up to the ring
        return [[*r[:k], pts(l.coords), *r[k + 1:]] for r in rows for l in (lines(LineString(r[k]).difference(ring)) if LineString(r[k]).intersects(ring) else [LineString(r[k])]) if l.length > 1]
    call, (area,) = load(f'city/{name}.js'); tiles = []
    for i, j in area['tiles']:
        path = f'city/{name}/{i}_{j}.js'; cell = shapely.box(i * 500, j * 500, i * 500 + 500, j * 500 + 500)
        if not cell.intersects(ring): tiles.append([i, j]); continue
        head, (*front, data) = load(path)
        data['B'] = take('buildings', data['B'], lambda b: ring.contains(Polygon(b[2]).buffer(0).representative_point()))
        for k in FIELDS:
            if data.get(k): data[k] = take(k, data[k], lambda r: inside(r[0], r[1]))
        if data.get('homes'): data['homes'] = take('homes', data['homes'], lambda h: inside(*h['O']))
        for n, (corners, order) in enumerate(data['ground']):
            q = [(corners[2 * k] / 10, corners[2 * k + 1] / 10) for k in order]; flat = []
            for t in zip(q[::3], q[1::3], q[2::3]):
                p = Polygon(t)
                if not p.intersects(ring): flat += [v for c in t for v in c]
                elif not ring.contains(p): flat += gp.tris(p.difference(ring))
            data['ground'][n] = gp.packed(flat)
        data['curbs'] = [pts(l.coords) for c in data['curbs'] for l in lines(LineString(c).difference(ring)) if l.length > 1]
        if data.get('G'): data['G'] = [pts(p.exterior.coords) for g in data['G'] for p in polys(Polygon(g).buffer(0).difference(ring)) if p.area > 25]
        save(path, head, [*front, data]); tiles.append([i, j])
    area['R'], area['P'] = cut(area['R'], 2), cut(area['P'], 2)
    area['scene'] = [pts(p.exterior.coords) for s in area['scene'] for p in polys(Polygon(s).buffer(0).difference(ring)) if p.area > 25]
    area['G'] = [q for g in area['G'] for q in ([g] if len(g) < 3 or not Polygon(g).intersects(ring) else [pts(p.exterior.coords) for p in polys(Polygon(g).buffer(0).difference(ring)) if p.area > 25])]
    limit = Polygon(area['limit']).buffer(0)
    if limit.intersection(ring).area > 100: area['limit'] = pts(max(polys(limit.difference(ring)), key=lambda p: p.area).exterior.coords)
    save(f'city/{name}.js', call, [area])
    print(name, 'without what', newer, 'draws:', {k: v for k, v in gone.items() if v})


if __name__ == '__main__': trim(*sys.argv[1:3])
