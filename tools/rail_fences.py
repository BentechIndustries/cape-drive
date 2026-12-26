"""The fences along the railway: where they run, what they look like and where people get in.

    python tools/rail_fences.py          the line in the north, down to Harfield Road
    python tools/rail_fences.py south    the line from there to the southern end of the map

Writes city/rail-fences-data.js, which city/rail-fences.js draws. The tracks, platforms, footbridges, streets and houses are
those of the game, and paths and gates come from Overture (OpenStreetMap, ODbL). Few of the real fences are mapped, so the
line is worked out: round all the tracks that lie together, clear of streets, and from house to house where houses stand
against the line. What each stretch looks like was judged from the street (LOOKS). Run it after tools/rails.py. Either half leaves the fences of the other as they are. The southern
one takes its paths from the game, and stops where the files of the stations have fences of their own (OWN).
"""
import json, math, os, re, glob, sys
import shapely
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import linemerge, substring
import city
from city import gp, lines, polys, pts, shape, world

BESIDE, JOIN = 5.5, 13      # from the middle of a track to the fence, and half the gap between tracks that one fence goes round
CLEAR, LEAST = 2.5, 2.2     # from the kerb to a fence, and from the middle of a track where the street is too close for both
WALK, DRIVE = 3, 6          # how wide a way in is, on foot and by car
SHORT = 3                   # a piece shorter than this between two houses is left out
# The harbour's own sidings and tracks that end between houses have no fence of the railway
AREAS = [box(3700, 640, 8470, 3000), box(6480, 480, 8470, 700), box(7400, 2900, 8470, 8190)]
# Tracks that one fence does not follow: the old brewery siding and the one to the harbour under the N1
LEAVE = shapely.union_all([box(7400, 6100, 7600, 6700), box(6150, 540, 6330, 655)])
# Works and yards that lie inside the fence as a whole, with everything between their sidings
WORKS = [
    Polygon([(6300, 1090), (6440, 1000), (6750, 690), (6930, 700), (7122, 728), (7128, 815), (7215, 832), (7272, 884), (7360, 899), (7560, 925), (7870, 880), (7700, 945), (7385, 1165), (7300, 1205), (7000, 1180)]),
    Polygon([(7900, 1260), (8300, 1180), (8464, 1160), (8464, 1240), (8290, 1440), (8200, 1462), (7990, 1440), (7850, 1418)]),
    Polygon([(7825, 481), (8464, 481), (8464, 535), (7700, 700)]),
    # the green between Harfield Road and the station, fenced at the pavement
    Polygon([(7889, 7909), (7895, 7953), (7899, 7960), (7918, 7991), (7936, 8017), (7947, 8037), (7981, 8090), (8009, 8135), (8020, 8155), (8029, 8180), (8037, 8178), (8026, 8150), (8000, 8096), (7966, 8030), (7910, 7924)]),
]
# Ends that are carried on by hand: from here to a wall of the station, or to the end of another piece
JOINS = [((3903.6, 924.1), Point(3893.8, 916)), ((4198.3, 914.2), Point(4180.2, 898.6)), ((8206.8, 3473.2), (8209.5, 3478))]
# Where city/spencer-road.js has the fences: Foundry Road, its car park and the way into Salt River station
BY_HAND = LineString([(7384.5, 1290), (7385.4, 1294.6), (7383.1, 1302), (7383.3, 1305.2), (7406.7, 1316.1), (7429, 1325.1), (7498.2, 1351.2), (7517.9, 1362.1), (7539.4, 1377), (7552.5, 1388.1), (7566.9, 1402.5)]).buffer(3)
# Buildings on pillars or posts, beside which the fence goes on: Stadium on Main over Claremont Boulevard, a platform roof at Claremont
PILLARS = [Point(7540, 7050), Point(7572, 7233)]
WAYS_IN = [(Point(7573.9, 7269.2), 3.4)]  # ways in that are not on the map: beside the station building in Claremont
NO_WAY = shapely.union_all([box(7540, 6940, 7575, 7150), box(7880, 7900, 7910, 7925)])  # paths that run along the fence and only touch its line
NORTH = 481  # the harbour's side of the yards, where the map of the tracks is cut off: the fence closes them there
# [part of the map, kind, look]: the first that holds the middle of a piece counts
LOOKS = [
    (box(4335, 1090, 6000, 1160), 'dark'),      # Newmarket Street and Albert Road: dark railings
    (box(7990, 5000, 8110, 5560), 'mesh'),      # Rondebosch: wire netting under creepers
    (box(7600, 5560, 8060, 6010), 'planted'),   # White Road and Dundee Terrace: no fence, a row of agaves.
    (box(7630, 6010, 7850, 6480), 'wall'),      # the back of the rugby ground and the brewery
    (box(7500, 6690, 7620, 6940), 'hedge'),     # Claremont Boulevard
    (box(7500, 6940, 7572, 7090), 'hedge'),     # and on, creepers over the palisade
    (box(7500, 7150, 7572, 7188), 'hedge'),
    (box(7500, 7195, 7577, 7275), 'plaster'),   # the wall in front of the platform of Claremont station
    # Harfield Road: a low fence round the green, creepers past the station. Worcester Street: dark netting, then wire
    (Polygon([(7880, 7940), (7925, 7940), (7975, 8036), (7950, 8052), (7880, 7960)]), 'low'),
    (Polygon([(7950, 8052), (7975, 8036), (8040, 8160), (8046, 8200), (8000, 8200)]), 'hedge'),
    (Polygon([(7912, 7925), (7940, 7910), (8060, 8105), (8010, 8105), (7975, 8036)]), 'darkmesh'),
    (Polygon([(8010, 8105), (8060, 8105), (8090, 8200), (8046, 8200)]), 'mesh'),
]

# ---------------------------------------------------------------- south of Harfield Road
BORDER, SOUTH = 8190, [box(7400, 8190, 8470, 13536)]
# Streets that dip under the line, with their walls: the fence stops at the railings of city/underpasses.js
DIPS = [LineString([(7976, 9785.2), (7980.6, 9781.4), (7987, 9780.2), (8028, 9783.4), (8040, 9784.4)]).buffer(5.4), LineString([(7824, 10634.2), (7866, 10636), (7883, 10636.8), (7902, 10637.3)]).buffer(5.7),
        box(8100, 8738.8, 8160, 8751.2)]  # and the crossing on the level at Kenilworth
# Where the stations have their own fences: Kenilworth on the west side, Steurhof on both, Diep River on both
OWN = [box(8108, 8750.5, 8129.8, 8806), box(8110, 8805, 8133, 8862.5), box(7725, 12440, 7775, 12676.5), box(7535, 13188.5, 7612, 13344)]
# Pieces by hand that close what is left: beside the crossing at Kenilworth, and to the fences and buildings of the stations
JOINS_SOUTH = [
    ('palisade', [(8120.9, 8751.8), (8123.4, 8751.8), (8124.4, 8756.7)]), ('palisade', [(7979.4, 9811.8), (7979.1, 9813)]),
    ('mesh', [(7765.8, 12440), (7765.9, 12441.4)]), ('mesh', [(7748.9, 12440), (7748.8, 12440.7)]),
    ('palisade', [(7733.5, 12679.2), (7733.8, 12676.2)]), ('palisade', [(7748.3, 12680.4), (7749.6, 12666.3)]), ('mesh', [(7751.6, 12660.8), (7752.1, 12656.3)]),
    ('palisade', [(7589.5, 13183.8), (7588.5, 13188.9)]), ('palisade', [(7604, 13186.4), (7601.8, 13192.1)]), ('palisade', [(7564.5, 13344), (7563, 13344.4)]),
]
# [from z, to z, side of the line, look]
LOOKS_SOUTH = [
    (8190, 8739, 'W', 'precast'), (8190, 8739, 'E', 'low'),        # Harfield Road: concrete panels under creepers. 1st Avenue: wire between wooden posts
    (8915, 9560, 'W', 'precast'),                                  # Thomas Road
    (9990, 10312, 'E', 'precast'),                                 # Castletown Road, and south of Rockley Road palisade
    (11030, 11630, 'E', 'precast'),                                # Brampton Road
    (12030, 12440, 'W', 'precast'), (11850, 12440, 'E', 'precast'),  # Prince Avenue and Cannon Street
]


def sided(track, z0, z1, side):
    """The ground on one side of the line between two heights on the map."""
    mid = sorted((q for l in lines(track) for q in l.coords if z0 - 80 < q[1] < z1 + 80), key=lambda q: q[1]); row = []
    for z in range(int(z0) - 60, int(z1) + 61, 20):
        near = [q[0] for l in lines(track.intersection(box(7000, z - .5, 9000, z + .5))) for q in l.coords]
        if near: row.append((sum(near) / len(near), z))
    far = 7300 if side == 'W' else 8500
    return Polygon(row + [(far, row[-1][1]), (far, row[0][1])]).buffer(0).intersection(box(7000, z0, 9000, z1))


def read(f): return open(f'{city.OUT}/{f}', encoding='utf8').read()
def table(f): s = read(f); return json.loads(s[s.index('=') + 1:].rstrip().rstrip(';'))


def main(south=False):
    areas = SOUTH if south else AREAS
    rails, index, land = table('rails.js'), [json.loads(read(k + '.js')[10:-2]) for k in city.AREAS if os.path.exists(f'{city.OUT}/{k}.js')], json.loads(read('land.js')[10:-1])
    zone = shapely.union_all(areas); shapely.prepare(zone)
    track = shapely.union_all([LineString(p) for _, p in rails['tracks']] + [LineString(w[2]) for w in rails['ways']]).intersection(zone.buffer(30)).difference(LEAVE)
    stands = [Polygon(p) for p in rails['platforms']]; near = track.buffer(60); shapely.prepare(near)
    houses = []
    for f in glob.glob(f'{city.OUT}/*/*_*.js'):
        m = re.search(r'\{.*\}', open(f, encoding='utf8').read(), re.S)
        for b in json.loads(m.group(0)).get('B', []) if m else []:
            p = Polygon(b[2]).buffer(0)
            if any(p.contains(q) for q in PILLARS): continue
            if p.intersects(near) and p.area > 12 and b[1] <= 350 or p.intersects(near) and not p.buffer(-1).intersects(track): houses.append(p)
    houses = shapely.union_all(houses)
    decks = [LineString([q[:2] for q in p]).buffer(w / 2) for w, p, *_ in land['decks']]
    streets = [LineString(r[2]).buffer(r[1] / 2 + CLEAR) for a in index for r in a['R'] if len(r[2]) > 1 and LineString(r[2]).intersects(near) and not (south and r[0] in ('Broad Road', 'Rockley Road'))]
    trains = shapely.union_all([LineString(w[2]) for w in rails['ways']]).buffer(1.9)
    under = shapely.union_all([LineString(q).buffer(12) for q in rails['over']])  # the N2 at Mowbray: the line crosses on a bridge, so the fence stops on both sides
    streets = shapely.union_all(streets); streets = streets.difference(trains.buffer(LEAST - 1.9).union(track.buffer(1.4)) if south else track.buffer(LEAST)).union(streets.intersection(under))

    # the ground that the fence goes round: tracks and platforms, and the narrow gaps between them
    inside = shapely.union_all([track.buffer(BESIDE), *[p.buffer(2.2) for p in stands], *([] if south else WORKS)]).buffer(JOIN).buffer(-JOIN)
    paved = shapely.union_all([LineString(r[2]) for a in index for r in a['R'] if len(r[2]) > 1 and LineString(r[2]).intersects(near)])
    small = lambda ring: Polygon(ring).area < 60000 and not Polygon(ring).buffer(-8).intersects(paved)
    inside = shapely.union_all([Polygon(p.exterior, [r for r in p.interiors if not small(r)]) for p in polys(inside)])  # what tracks go right round is railway land too, unless a street leads there
    roof = Polygon(rails['roof']).buffer(1)
    inside = inside.difference(streets).difference(houses).difference(roof).difference(box(6480, 0, 8600, NORTH)).buffer(-1.4, join_style='mitre').buffer(1.4, join_style='mitre')
    inside = [p for p in polys(inside) if p.intersection(track).length > 40]
    print(len(inside), 'stretches of railway land')

    # ways in: where a path or a drive crosses the line, where stairs come down on it, and mapped gates
    ins = []
    if south: ins = [(LineString(r[2]), WALK) for a in index for r in a['P'] if len(r[2]) > 1 and LineString(r[2]).intersects(near)]
    for x in [] if south else gp.fetch('transportation', 'segment'):
        if x['subtype'] != 'road' or x['class'] not in ('footway', 'path', 'steps', 'pedestrian', 'cycleway', 'service', 'track'): continue
        g = x['w'] = world(shape(x['g']))
        if not g.intersects(near): continue
        wide = DRIVE if x['class'] in ('service', 'track') else WALK
        high = city.bridges(x)
        ins += [(q, wide) for q, up in high if not up]
    stairs = [LineString([q[:2] for q in p]).buffer(w / 2 + .5, cap_style='flat') for w, p, _ in rails['foot']]
    low = [LineString([q[:2] for q in p]).buffer(w / 2 + .4) for w, p, stair in rails['foot'] if stair]
    gates = [] if south else [world(shape(x['g'])) for x in gp.fetch('base', 'infrastructure') if x['subtype'] == 'barrier' and x['class'] in ('gate', 'lift_gate', 'entrance')]

    looks = [(sided(track, *q[:3]), q[3]) for q in LOOKS_SOUTH] if south else LOOKS
    out, ways = [], []
    solid = houses.buffer(.5).union(roof.buffer(3))
    for ring in [r for p in inside for r in [p.exterior, *[r for r in p.interiors if not small(r)]]]:
        rim = LineString(ring.simplify(.35).coords)
        cuts = []
        for g, wide in ins:
            for p in points(rim.intersection(g).difference(NO_WAY)): cuts.append((rim.project(p), wide))
        for g in gates:
            if g.geom_type == 'Point' and rim.distance(g) < 5: cuts.append((rim.project(g), DRIVE))
        cuts += [(rim.project(p), wide) for p, wide in WAYS_IN if rim.distance(p) < 5]
        for s in low:
            q = rim.intersection(s)
            if not q.is_empty: cuts.append((rim.project(q.centroid), max(WALK, min(8, q.length + 1))))
        # none where the fence turns a corner, because its two ends would not face each other
        def bend(d, w):
            a, b, c, e = (rim.interpolate((d + k) % rim.length) for k in (-w / 2 - 2, -w / 2, w / 2, w / 2 + 2))
            return abs(math.remainder(math.atan2(b.y - a.y, b.x - a.x) - math.atan2(e.y - c.y, e.x - c.x), 2 * math.pi))
        cuts = sorted(c for c in cuts if bend(*c) < .8); kept = []
        for d, w in cuts:  # two ways in close together are one
            if kept and d - kept[-1][0] < (w + kept[-1][1]) / 2 + 4:
                a, b = kept[-1][0] - kept[-1][1] / 2, max(kept[-1][0] + kept[-1][1] / 2, d + w / 2)
                if b - a < 8.4: kept[-1] = ((a + b) / 2, b - a); continue
                if d - kept[-1][0] < (w + kept[-1][1]) / 2 + 1: continue
            kept.append((d, w))
        gaps = shapely.union_all([substring(rim, max(0, d - w / 2), min(rim.length, d + w / 2)).buffer(.02) for d, w in kept]) if kept else Point(-1e6, 0)
        ways += [rim.interpolate(d) for d, _ in kept]
        line = rim.difference(trains).difference(solid).difference(gaps).difference(BY_HAND).intersection(zone)
        if south: line = line.difference(shapely.union_all(DIPS + OWN))
        line = linemerge(line) if line.geom_type == 'MultiLineString' else line
        for l in lines(line):
            if l.length < SHORT: continue
            for piece in split(l, looks): out.append(piece)
    if south: out += [(k, LineString(q)) for k, q in JOINS_SOUTH]
    for a, b in [] if south else JOINS:
        a = min((Point(c) for _, l in out for c in (l.coords[0], l.coords[-1])), key=Point(a).distance)
        b = min((Point(c) for _, l in out for c in (l.coords[0], l.coords[-1])), key=Point(b).distance) if isinstance(b, tuple) else b
        out.append(('palisade', LineString([a, b]))); print('joined', pts([a.coords[0], b.coords[0]]))
    print(round(sum(l.length for _, l in out)), 'm of fence in', len(out), 'pieces,', len(ways), 'ways in')
    for p in stands:
        if zone.contains(p.centroid) and not any(p.distance(w) < 60 for w in ways): print('no way in near the platform at', [round(v) for v in p.centroid.coords[0]])
    data = [[k, pts(l.coords)] for k, l in out]
    old = [r for r in table('rail-fences-data.js') if (min(q[1] for q in r[1]) >= BORDER) != south]; data = old + data if south else data + old
    open(f'{city.OUT}/rail-fences-data.js', 'w', encoding='utf8').write('CITY.railFences=' + json.dumps(data, separators=(',', ':')) + '\n')
    return out, ways, inside


def points(g):
    if g.is_empty: return []
    return [q if q.geom_type == 'Point' else q.centroid for q in getattr(g, 'geoms', [g])]


def split(l, areas):
    """The line in pieces of one look, with both pieces reaching the same post."""
    looks = []
    for area, look in areas:
        looks.append((look, l.intersection(area))); l = l.difference(area)
    looks.append(('palisade', l))
    return [(look, q) for look, g in looks for q in lines(linemerge(g) if g.geom_type == 'MultiLineString' else g) if q.length > .05]


if __name__ == '__main__':
    main('south' in sys.argv[1:])
