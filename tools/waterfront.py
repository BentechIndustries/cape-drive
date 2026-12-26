"""Build the harbour itself: water, quay walls, jetties, pontoons and the edge you cannot drive past.

    python tools/waterfront.py             # writes city/harbour-data.js

Streets and buildings of the Waterfront come from tools/city.py. This file adds what only a harbour has.
Run it again after `tools/city.py port` or `tools/city.py railway`, because it leaves out what their squares draw.
Source: Overture Maps (OpenStreetMap contributors, ODbL). Axes are metres east and south of 18.385 E, 33.916 S.
"""
import glob, json, math, os, sys
import numpy as np, shapely
from shapely import LineString, MultiPolygon, Point, Polygon, box
from shapely.geometry import shape
from shapely.ops import linemerge

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import green_point as gp

OUT = os.path.join(HERE, '..', 'city', 'harbour-data.js')

# West: the limit of the Green Point table. South: the north edge of the City Bowl, corner for corner (tools/city.py).
WEST = [(2700, -1610), (2760, -1545), (2925, -1425), (3085, -1190), (2960, -1050)]
SOUTH = [(2672, -812), (2790, -700), (2905, -500), (2925, -524), (3030, -520), (3150, -497), (3240, -458), (3292, -370), (3360, -228),
         (3430, -112), (3480, -130), (3600, -240), (3750, -256), (3860, -236), (4010, -130), (4140, -32), (4310, 84)]
EAST = [(4480, 197), (4480, -900), (4480, -2400), (2700, -2400)]
RING = WEST + SOUTH + EAST
ZONE = Polygon(RING)
# The working harbour: Duncan Dock, the Eastern Mole, Ben Schoeman Dock and the N1 behind them. It meets the City Bowl and the railway corner for corner
PORT_EAST = 6960
PORT = [(4480, 197), (4650, 312), (4722, 420), (4690, 580), (4597, 655), (4700, 640), (5900, 640), (6400, 660), (6900, 640), (PORT_EAST, 632), (PORT_EAST, -2400), (4480, -2400)]
PLAY = ZONE.union(Polygon(PORT))
SCENERY = box(PORT_EAST, -2700, 8800, 640)   # what lies further east: drawn, never entered
# The old graving dock is a gap in the map. Its mouth is the mapped bridge, its length and width are published.
DOCK_MOUTH, DOCK_LENGTH, DOCK_WIDTH = ((3192, -1007), (3202, -988)), 161, 26
# So is the Sturrock Dry Dock of 1945. Its middle line is read from aerial pictures, its length and width are published.
STURROCK, STURROCK_WIDTH = ((5491, 175), (5761, 417)), 44
# The pontoons of the Royal Cape Yacht Club are not on the map either: middle lines traced from an aerial picture, with fingers set by rule
MARINA = [[(5281, 392), (5366, 282)], [(5316, 437), (5411, 307)], [(5336, 460), (5441, 337)], [(5391, 460), (5476, 362)], [(5453, 435), (5506, 392)], [(5483, 465), (5541, 412)],
          [(5561, 475), (5578, 440)]]
MARINA_WALKS = [[(5271, 400), (5336, 460)], [(5453, 435), (5453, 478)], [(5391, 460), (5388, 486)], [(5483, 465), (5483, 483)], [(5336, 460), (5290, 494)]]
r1 = lambda v: round(float(v), 1)
pts = lambda c: [[r1(x), r1(z)] for x, z in np.asarray(c)[:, :2]]
name = lambda x: (x.get('names') or {}).get('primary') or ''


def rows(kind, theme):
    out = gp.fetch(theme, kind)
    for x in out:
        x['w'] = gp.world(shape(x['g']))
    return out


def dry_dock():
    (ax, az), (bx, bz) = DOCK_MOUTH
    l = math.hypot(bx - ax, bz - az); ux, uz = (bx - ax) / l, (bz - az) / l
    mx, mz, dx, dz = (ax + bx) / 2, (az + bz) / 2, -uz, ux
    line = LineString([(mx, mz), (mx + dx * (DOCK_LENGTH - DOCK_WIDTH / 2), mz + dz * (DOCK_LENGTH - DOCK_WIDTH / 2))])
    return line.buffer(DOCK_WIDTH / 2, quad_segs=6).difference(Point(mx - dx * 13, mz - dz * 13).buffer(13.05, cap_style='square'))


def sturrock():
    (ax, az), (bx, bz) = STURROCK
    l = math.hypot(bx - ax, bz - az); ux, uz = (bx - ax) / l, (bz - az) / l; w = STURROCK_WIDTH / 2
    at = lambda a, b: (ax + ux * a - uz * b, az + uz * a + ux * b)
    return Polygon([at(0, -w), at(l - 14, -w), at(l, -w * .45), at(l, w * .45), at(l - 14, w), at(0, w)])


def load():
    base = {k: rows(k, t) for k, t in (('water', 'base'), ('land_use', 'base'), ('land', 'base'), ('infrastructure', 'base'), ('building', 'buildings'), ('segment', 'transportation'))}
    U = lambda l: shapely.union_all([x['w'].buffer(0) for x in l if x['w'].geom_type in ('Polygon', 'MultiPolygon')] or [Polygon()])
    frame = box(2560, -2700, 8800, 1100)
    tags = lambda x: dict(x.get('source_tags') or [])
    water = U([x for x in base['water'] if x['class'] in ('ocean', 'canal', 'water') and x['w'].area > 9000 and x['w'].intersects(frame)]).intersection(frame)
    piers = [x for x in base['infrastructure'] if x['class'] == 'pier']
    # solid jetties carry people and cars, so they count as land. Floating ones are pontoons.
    solid = [x for x in piers if x['w'].geom_type == 'Polygon' and x['w'].area > 25 and tags(x).get('floating') != 'yes' and x['w'].minimum_rotated_rectangle.area < 2.2 * x['w'].area]
    decks = U(solid)
    spans = [x for x in base['infrastructure'] if x['class'] in ('bridge', 'movable') and x['w'].geom_type == 'LineString' and x['w'].intersects(water.union(dry_dock().buffer(2)))]
    roads = shapely.union_all([x['w'].buffer(4.4, cap_style='flat') for x in spans if tags(x).get('highway') in ('tertiary', 'secondary', 'primary') and x['w'].intersects(PLAY)] or [Polygon()])
    sea = water.difference(decks).difference(roads).buffer(-.4).buffer(.4)
    sea = MultiPolygon([Polygon(p.exterior, [r for r in p.interiors if Polygon(r).area > 6]) for p in gp.polys(sea) if p.area > 40]).simplify(.15)
    return base, sea, solid, piers, spans, tags, U


def water_area():
    """Everything in the harbour that is not ground: used by tools/city.py to cut streets and lawns at the quay."""
    return shapely.union_all([load()[1], dry_dock(), sturrock()])


def streamed():
    """The ground that the squares of the port, the railway and Paarden Eiland draw themselves. They reach 140 m past the edge of their areas."""
    found = []
    for area in ('port', 'railway', 'paarden'):
        for f in glob.glob(os.path.join(HERE, '..', 'city', area, '*.js')):
            text = open(f, encoding='utf8').read(); data, _ = json.JSONDecoder().raw_decode(text, text.index('{'))
            for corners, order in data['ground']:
                if order: found.append(shapely.union_all(shapely.polygons(np.array(corners, float).reshape(-1, 2)[order].reshape(-1, 3, 2) / 10), grid_size=.1))
    return shapely.union_all(found, grid_size=.1)


def main():
    base, sea, solid, piers, spans, tags, U = load()
    dock = dry_dock()
    rock = U([x for x in base['infrastructure'] if x['class'] == 'breakwater'])
    canal = U([x for x in base['water'] if name(x) == 'Roggebaai Canal'])
    zone = PLAY.union(canal.buffer(12)); reach = zone.union(SCENERY)   # the canal ends a little inside the City Bowl
    # quay lines: [kind, points], land always on the left. kind 0 quay wall, 1 rock slope, 2 canal
    quays = []
    for p in gp.polys(sea):
        for ring in (p.exterior, *p.interiors):
            line = LineString(ring.coords if ring.is_ccw else list(ring.coords)[::-1])
            if ring is not p.exterior: line = line.reverse()
            for l in gp.lines(line.intersection(reach.buffer(3))):
                if l.length < 2: continue
                run, kind = [l.coords[0]], None
                for a, b in zip(l.coords, l.coords[1:]):
                    m = Point((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
                    k = 1 if rock.distance(m) < 3 or m.y < -1545 and m.x < 3560 else 2 if canal.distance(m) < 1.5 else 0
                    if kind is not None and k != kind: quays.append([kind, pts(run)]); run = [a]
                    kind = k; run.append(b)
                quays.append([kind, pts(run)])
    quays = [q for q in quays if len(q[1]) > 1]

    # what stops the player: the edge of the water, open where a mapped footbridge crosses it
    foot = []
    for x in spans:
        t = tags(x)
        if t.get('highway') not in ('footway', 'pedestrian', 'path') or not x['w'].within(zone) or x['w'].length < 6: continue
        foot.append([name(x) or ('Bascule' if x['class'] == 'movable' else ''), 4 if x['class'] == 'movable' else 2.4, pts(x['w'].coords)])
    closed = sea.union(dock).union(sturrock()).union(rock.intersection(ZONE)).difference(shapely.union_all([LineString(f[2]).buffer(f[1] / 2) for f in foot] or [Polygon()]))
    stop = []
    for p in gp.polys(closed):
        for ring in (p.exterior, *p.interiors):
            for l in gp.lines(LineString(ring.coords).simplify(.25).intersection(zone.buffer(2))): stop.append(pts(l.coords))

    # pontoons and the yachts on their fingers
    floats = [x for x in piers if x not in solid and x['w'].intersects(reach)]
    pont = [pts(q.exterior.coords) for x in floats if x['w'].geom_type == 'Polygon' for q in gp.polys(x['w']) if x['w'].area > 12]
    lines_ = [[1.4 if x['w'].length < 30 else 2.4, pts(x['w'].coords)] for x in floats if x['w'].geom_type == 'LineString']
    for spine in MARINA:
        s = LineString(spine); lines_.append([2.2, pts(s.coords)]); (ax, az), (bx, bz) = spine; ux, uz = (bx - ax) / s.length, (bz - az) / s.length
        for t in np.arange(6, s.length - 1, 9.4):
            for e in (-1, 1): x, z = ax + ux * t, az + uz * t; lines_.append([.9, pts([(x + e * uz * 12.4, z - e * ux * 12.4), (x + e * uz, z - e * ux)])])
    lines_ += [[2.2, pts(w)] for w in MARINA_WALKS]
    decks = shapely.union_all([x['w'] for x in floats if x['w'].geom_type == 'Polygon'] + [LineString(l).buffer(w / 2) for w, l in lines_])
    fingers = [LineString(l) for w, l in lines_ if w < 2 and 7 < LineString(l).length < 27]
    for x in floats:   # some marinas are drawn as one outline: a finger is where the outline runs out, round and back
        if x['w'].geom_type != 'Polygon' or x['w'].area < 500: continue
        c = list(x['w'].exterior.coords)
        for a, b, d, e in zip(c, c[1:], c[2:], c[3:]):
            u, v, t = math.dist(a, b), math.dist(b, d), math.dist(d, e)
            if v < 2.6 and u > 6 and t > 6 and abs(u - t) < 5:
                m = ((b[0] + d[0]) / 2, (b[1] + d[1]) / 2); s = min(u, t); fingers.append(LineString([(m[0] + (a[0] - b[0]) / u * s, m[1] + (a[1] - b[1]) / u * s), m]))
    boats, taken = [], []
    for f in fingers:
        (ax, az), (bx, bz) = f.coords[0], f.coords[-1]
        l = f.length; ux, uz = (bx - ax) / l, (bz - az) / l; size = min(20, max(7, l * .95)); beam = size * .29 + .5
        for s in (-1, 1):
            c = Point((ax + bx) / 2 + s * uz * (beam / 2 + 1.1), (az + bz) / 2 - s * ux * (beam / 2 + 1.1))
            hull = LineString([(c.x - ux * size / 2, c.y - uz * size / 2), (c.x + ux * size / 2, c.y + uz * size / 2)]).buffer(beam / 2, cap_style='flat')
            if not sea.contains(hull) or decks.intersection(hull).area > hull.area * .06 or any(hull.intersects(t) for t in taken): continue
            taken.append(hull); boats.append([r1(c.x), r1(c.y), round(math.atan2(ux, uz), 2), r1(size)])

    armour = [pts(p.exterior.coords) for p in gp.polys(rock.intersection(box(2700, -2700, 8800, 640))) if p.area > 100]
    tanks = [[r1(x['w'].centroid.x), r1(x['w'].centroid.y), r1(math.sqrt(x['w'].area / math.pi))] for x in base['infrastructure'] if x['class'] == 'storage_tank' and x['w'].geom_type == 'Polygon' and x['w'].within(reach) and not x['w'].within(PLAY)]
    # what the container stacks have to keep clear of
    homes = [pts(x['w'].buffer(4).simplify(1.5).exterior.coords)[:-1] for x in base['building'] if x['w'].geom_type == 'Polygon' and x['w'].within(PLAY) and x['w'].centroid.x > 3690]
    # the port beyond the fence, as ground, streets and plain blocks
    tall = gp.heights(base['building'])
    inland = Polygon([(4480, 230), (4640, 330), (5108, 590), (6214, 575), (6873, 560), (7473, 480), (7100, 105), (7413, -190), (7793, -590), (8036, -790), (8400, -1300), (8400, -2700), (4480, -2700)]).buffer(0).intersection(SCENERY)
    far = inland.difference(sea).difference(streamed().buffer(-.3))   # two grounds in one place flicker, and so do two buildings
    blocks = []
    for x in base['building']:
        g = x['w'].buffer(0)
        if not far.contains(g.centroid) or g.area < 60: continue
        h = max(4, (tall.get(x['id'], 0) or 0) * .77 - 1)
        for p in gp.polys(g): blocks.append([r1(h), pts(p.simplify(.6).exterior.coords)[:-1]])
    lanes = shapely.union_all([x['w'].buffer(4 if x['class'] in ('primary', 'secondary', 'tertiary', 'residential', 'unclassified') else 2.6, quad_segs=2) for x in base['segment'] if x['subtype'] == 'road' and x['class'] not in ('footway', 'path', 'steps', 'cycleway') and x['w'].intersects(far)] or [Polygon()]).intersection(far)
    rails = [pts(l.simplify(.4).coords) for x in base['segment'] if x['subtype'] == 'rail' for l in gp.lines(x['w'].intersection(PLAY.union(far))) if l.length > 6]
    yard = far.difference(lanes)
    data = dict(sea=[[pts(p.exterior.coords), *[pts(r.coords) for r in p.interiors]] for p in gp.polys(sea)], water=gp.packed(gp.tris(sea.intersection(reach.buffer(60)))), quays=quays, stop=stop, dock=pts(dock.exterior.coords), sturrock=pts(sturrock().exterior.coords),
                foot=foot, pontoons=gp.packed(gp.tris(decks)), pontoonEdges=[pts(r.coords) for p in gp.polys(decks.simplify(.1)) for r in (p.exterior, *p.interiors)], boats=boats,
                armour=armour, tanks=tanks, homes=homes, rails=rails, yard=gp.packed(gp.tris(yard.simplify(.5))), lanes=gp.packed(gp.tris(lanes.simplify(.3))), blocks=blocks,
                chart=[pts(gp.keyhole(p).exterior.coords)[:-1] for q in gp.polys(sea.simplify(1)) for p in [Polygon(q.exterior, [r for r in q.interiors if Polygon(r).area > 60])]],   # the water again, for the street maps
                zone=[list(map(float, q)) for q in PLAY.exterior.coords[:-1]])
    text = 'const HARBOUR=' + json.dumps(data, separators=(',', ':'), ensure_ascii=False) + '\n'
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    open(OUT, 'w', encoding='utf8').write(text)
    print({k: len(v) for k, v in data.items()}, 'quay length', round(sum(LineString(q[1]).length for q in quays)), 'bytes', len(text), {k: len(json.dumps(v)) for k, v in data.items()})
    print([f[:2] + [f[2][0]] for f in foot])


if __name__ == '__main__':
    gp.CACHE = os.environ.get('HARBOUR_CACHE', '/tmp/harbour')
    gp.BBOX = (18.405, -33.926, 18.475, -33.885)
    main()
