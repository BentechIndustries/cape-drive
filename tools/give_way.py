"""Takes a strip that two areas both have out of the older one.

    python3 tools/give_way.py camps bakoven      # camps gives way to bakoven

Every area brings some scenery beyond its edge. When its neighbour is built later, on that same strip, everything there is
on the map twice: two rows of lampposts, parked cars and garden walls, and plain blocks inside the real houses.
tools/city.py leaves the rings of all other areas out of one it makes now, so this is only for finished tables that are
older than their neighbour. It touches nothing outside the strip, and only the squares that reach into it. Needs shapely.
"""
import json, os, re, sys
import shapely
from shapely import LineString, Point, Polygon

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'city')
SEAM = 3  # metres by which the ground and the kerbs of the two still overlap, since the newer kerbs may start a little late


def r1(v): return round(v, 1)
def shape(rings): return shapely.union_all([Polygon(p).buffer(0) for p in rings])
def polys(g): return [p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'Polygon' and p.area > 20]
def lines(g): return sorted((p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'LineString' and p.length > 3), key=lambda p: -p.length)
def pts(c): return [[r1(x), r1(z)] for x, z in c]


def read(file):
    text = open(file, encoding='utf8').read(); at = text.index('{')
    return text[:at], json.loads(text[at:text.rindex(')')]), text[text.rindex(')'):]


def write(file, head, table, tail):
    with open(file, 'w', encoding='utf8') as f: f.write(head + json.dumps(table, ensure_ascii=False, separators=(',', ':')) + tail)


def give_way(old, new):
    head, area, tail = read(f'{OUT}/{old}.js')
    strip = shape(area['scene']).intersection(shape(read(f'{OUT}/{new}.js')[1]['scene']))
    if strip.area < 1: return print(f'{old} and {new} have nothing in common')
    rest = shapely.union_all(polys(shape(area['scene']).difference(strip))); shapely.prepare(strip)
    count = {}

    def out(kind, l, test):
        keep = [x for x in l if not test(x)]
        if len(keep) < len(l): count[kind] = count.get(kind, 0) + len(l) - len(keep)
        return keep
    cut = lambda p, away=strip: [pts(l.coords) for l in lines(LineString(p).difference(away))] if len(p) > 1 and LineString(p).intersects(away) else [p]
    here = lambda r: strip.contains(Point(r[:2]))

    # Which side of a street has the parked cars goes by the number of its row, so a row that is left with nothing stays,
    # without a name and with no width.
    streets, more = [], []
    for row in area['R']:
        parts = cut(row[2])
        streets.append([row[0], row[1], parts[0], *row[3:]] if parts else ['', 0, row[2][:2], *row[3:]])
        more += [[row[0], row[1], p, *row[3:]] for p in parts[1:]]
    area['R'] = streets + more
    area['P'] = [[n, w, p, *x] for n, w, line, *x in area['P'] for p in cut(line)]
    area['G'] = [q for p in area['G'] for q in ([p] if len(p) < 3 or not strip.intersects(Polygon(p).buffer(0)) else [pts(g.exterior.coords) for g in polys(Polygon(p).buffer(0).difference(strip))])]
    area['scene'] = [pts(ring.coords) for g in polys(rest) for ring in (g.exterior, *g.interiors)]
    area['box'] = [round(v) for v in rest.bounds]
    write(f'{OUT}/{old}.js', head, area, tail)

    inner = strip.buffer(-SEAM); shapely.prepare(inner)
    for i, j in area['tiles']:
        if not strip.intersects(shapely.box(i * 500, j * 500, i * 500 + 500, j * 500 + 500)): continue
        file = f'{OUT}/{old}/{i}_{j}.js'
        head, t, tail = read(file)
        t['B'] = out('buildings', t['B'], lambda b: len(b[2]) > 2 and strip.contains(Polygon(b[2]).buffer(0).representative_point()))
        for kind in ('lamps', 'cars', 'trees', 'marks', 'signs', 'signals', 'things', 'walls'):
            if t.get(kind): t[kind] = out(kind, t[kind], here)
        t['curbs'] = [q for p in t['curbs'] for q in cut(p, inner)]
        for n, layer in enumerate(t['ground']):
            if not layer or not layer[1]: continue
            v, index = layer; new_v, new_i, at = [], [], {}
            for k in range(0, len(index), 3):
                tri = index[k:k + 3]
                if all(inner.contains(Point(v[2 * a] / 10, v[2 * a + 1] / 10)) for a in tri): count['triangles'] = count.get('triangles', 0) + 1; continue
                for a in tri:
                    if a not in at: at[a] = len(at); new_v += v[2 * a:2 * a + 2]
                    new_i.append(at[a])
            t['ground'][n] = [new_v, new_i, *layer[2:]]
        write(file, head, t, tail)
    print(f'{old} leaves {round(strip.area)} square metres to {new}:', count)


if __name__ == '__main__': give_way(*sys.argv[1:3])
