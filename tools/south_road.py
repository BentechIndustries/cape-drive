"""The road along the south edge of the map: a beach road from the end of the M5 to the foot of Constantiaberg, and from there
a climb over the sea to the toll plaza of Chapman's Peak Drive. In reality the city goes on here, so the line of the road,
the shore and the cliffs under the climb are all made up. What stands behind the beach road is real.

tools/city.py, area_land.py, island.py and seafront.py ask this file. There are two areas: `beach` is the road on the flat,
with the front that tools/seafront.py sets out, and `peak` is the climb, a road over open ground."""
import math
import numpy as np, shapely
from shapely.geometry import LineString, Point, Polygon, box

NAME, UP = 'Baden Powell Drive', "Chapman's Peak Drive"  # the first is what the road along False Bay is called, which the M5 meets in reality too
WIDE, HIGH = 8.4, 8  # metres of tar


def curve(p, near=14):
    """A smooth line through points, by Catmull and Rom, with a corner every few metres."""
    p = [tuple(map(float, q)) for q in p]; p = [(2 * p[0][0] - p[1][0], 2 * p[0][1] - p[1][1]), *p, (2 * p[-1][0] - p[-2][0], 2 * p[-1][1] - p[-2][1])]; out = []
    for a, b, c, d in zip(p, p[1:], p[2:], p[3:]):
        t = [0]
        for u, v in ((a, b), (b, c), (c, d)): t.append(t[-1] + math.dist(u, v) ** .5)
        n = max(1, round(math.dist(b, c) / near)); mix = lambda u, v, s, e, x: tuple((e - x) / (e - s) * i + (x - s) / (e - s) * j for i, j in zip(u, v))
        for k in range(n):
            x = t[1] + (t[2] - t[1]) * k / n; A, B, C = mix(a, b, t[0], t[1], x), mix(b, c, t[1], t[2], x), mix(c, d, t[2], t[3], x)
            out.append(mix(mix(A, B, t[0], t[2], x), mix(B, C, t[1], t[3], x), t[1], t[2], x))
    return [(round(x, 1), round(z, 1)) for x, z in [*out, p[-2]]]


# From the corner of De Waal Road by the M5 westwards, 13 m outside the areas that are there already
FLAT = curve([(9865.4, 13415.4), (9860, 13462), (9835, 13520), (9770, 13575), (9645, 13630), (9555, 13700), (9462, 13800), (9395, 13905), (9325, 14000), (9200, 14085), (8975, 14232), (8790, 14318), (8600, 14385), (8480, 14375),
              (8340, 14318), (8120, 14290), (7880, 14272), (7690, 14205), (7480, 14125), (7200, 14078), (6900, 14016), (6640, 13955), (6380, 13888), (6250, 13892), (6120, 13908), (5960, 13940), (5820, 13990), (5710, 14060), (5660, 14140),
              (5640, 14230), (5605, 14340), (5545, 14450), (5460, 14540), (5330, 14630), (5200, 14690), (5050, 14732), (4900, 14748), (4600, 14754), (4250, 14762), (3900, 14762), (3576, 14760), (3300, 14762), (3000, 14790), (2650, 14862),
              (2350, 14952), (2100, 15055), (1900, 15165), (1745, 15285), (1640, 15420), (1545, 15565)])
# On along the foot of the mountain and up to where the lanes of the toll plaza run together
CLIMB = curve([(1545, 15565), (1430, 15740), (1300, 15900), (1150, 16030), (980, 16140), (800, 16210), (600, 16300), (400, 16350), (200, 16390), (0, 16420), (-200, 16410), (-400, 16430), (-600, 16430), (-800, 16405), (-1000, 16415),
               (-1110, 16427), (-1170, 16408), (-1199.9, 16372.3)])
# The sea comes close to the foot of the climb. These points end the made-up shore in tools/island.py, after (1800, 15300)
CLIFF = [(1530, 15800), (1390, 15980), (1220, 16130), (1040, 16250), (850, 16325), (650, 16415), (430, 16475), (210, 16510), (0, 16535), (-200, 16525), (-400, 16550), (-600, 16550), (-800, 16525), (-1000, 16540), (-1200, 16580), (-1400, 16640), (-1700, 16700)]


def reach(line, p):
    """The nearest place on a line."""
    l = LineString(line); q = l.interpolate(l.project(Point(p))); return round(q.x, 1), round(q.y, 1)


# Streets that ended before the edge of the map and now end at this road: name, class, width, line, and whether one way
JOINS = [(n, c, w, [*p, reach(FLAT, p[-1])], way) for n, c, w, p, way in [
    ('Prince George Drive', 'secondary', 10, [(9777.8, 13478.4), (9776, 13500)], 0),
    ('Allen Way', 'residential', 7, [(8649.1, 14311.9), (8658, 14329)], 0),
    ('Apollo Way', 'residential', 7, [(8140.2, 14254.3), (8146, 14270)], 0),
    ('Main Road', 'secondary', 9.6, [(7266.7, 14041.8), (7263, 14062)], 0),
    ('Newton Drive', 'residential', 7, [(6901.4, 13987.3), (6903, 13998)], 0),
    ('Firgrove Way', 'residential', 7, [(6529.1, 13862.9), (6528, 13885)], 0),
    ('Ladies Mile Road', 'secondary', 8.4, [(6021.0, 13876.2), (6027, 13895)], 0),
    ('Walters Way', 'residential', 7, [(5884.5, 13901.9), (5892, 13922)], 0),
    ('Simon van der Stel Freeway', 'motorway', 10, [(5468.2, 14268), (5470.4, 14277), (5481.5, 14328.1), (5499, 14406), (5512, 14446)], 1),
]] + [('Simon van der Stel Freeway', 'motorway', 10, [reach(FLAT, (5490, 14450)), (5487, 14436), (5481.3, 14406.6), (5462.7, 14324.5), (5452.4, 14277), (5450.5, 14268)], 1)]


def met(line, ends):
    """The line with a corner wherever another street ends on it."""
    l = LineString(line); at = sorted([(l.project(Point(p)), p) for p in line] + [(l.project(Point(p)), p) for p in ends if l.distance(Point(p)) < .5], key=lambda q: q[0])
    return [p for (s, p), t in zip(at, [None, *at]) if t is None or s - t[0] > .3 or p in ends]


FLAT = met(FLAT, [p for j in JOINS for p in (j[3][0], j[3][-1])])
ROADS = {'beach': [(NAME, 'secondary', FLAT, 0), *[(n, c, p, way) for n, c, w, p, way in JOINS]], 'peak': [(UP, 'secondary', CLIMB, 0)]}  # for ADDED in tools/city.py
WIDTHS = {('beach', NAME): WIDE, ('peak', UP): HIGH, **{('beach', n): w for n, c, w, p, way in JOINS}}

# ------------------------------------------------------------------ whose ground it is
BEHIND = Polygon([*FLAT, (1500, 15200), (1700, 14900), (3000, 14300), (3560, 14640), (4000, 14500), (5000, 14400), (5380, 14250), (5480, 14150), (5600, 13900), (6400, 13700), (7000, 13850), (8500, 14150), (9000, 14100), (9300, 13800), (9700, 13400)]).buffer(0)
_houses = BEHIND.intersection(box(3565, 0, 1e5, 1e5))  # from Spaanschemat River Road eastwards the ground up to the older areas goes with the road
_sea = Polygon([*CLIFF[:-3], (-1200, 16610), (-1330, 16480), (-1290, 16400), (-1224, 16381), CLIMB[-1], *CLIMB[::-1], (1700, 15620)]).buffer(0)

SEAWARD = Polygon([*FLAT, *CLIMB[1:], (-1500, 16372), (-3000, 30000), (30000, 30000), (30000, 13415.4)]).buffer(0)
TAR = shapely.union_all([*[LineString(p).buffer(WIDTHS[k, n] / 2 + 3) for k in ROADS for n, c, p, way in ROADS[k]]]); shapely.prepare(TAR)  # no building of the map stays this near

# For tools/seafront.py: the part of the map in which the front is that of the beach road, a spot in the water, the country behind, and the roads that go on at both ends
FRONTS = {'beach': Polygon([(1400, 15430), (1891, 15770), (3000, 15700), (10500, 15000), (10500, 13416), (9700, 13416), (9000, 13800), (8000, 14000), (5900, 13700), (5400, 14100), (5100, 14400), (3500, 14500), (1700, 15000)])}
SEA = [(7000, 15300)]
M5 = [(9719.6, 12644.7), (9743.2, 12722.7), (9797.3, 12828.3), (9847.9, 12934.7), (9867.6, 12994.2), (9881.9, 13049.5), (9891, 13108.4), (9895.7, 13176.6), (9895.3, 13224.1), (9890.6, 13271.8), (9882.5, 13333.8), (9868.4, 13401.9)]
LAND = Polygon([*FLAT, *CLIMB[1:40], (800, 15500), (1500, 14500), (4000, 13800), (9000, 12600), *M5]).buffer(0)
AHEAD = [(5, [*M5, (9865.4, 13415.4)]), (HIGH / 2, CLIMB[:70])]


def rings(older):
    """The two areas, without the older ones, but with the ends of the streets that are joined."""
    strip = shapely.union_all([_houses, LineString([q for q in FLAT if q[0] < 3600]).buffer(44, single_sided=True, join_style=2).union(LineString([q for q in FLAT if q[0] < 3600]).buffer(-44, single_sided=True, join_style=2)).difference(SEAWARD), LineString(FLAT).buffer(WIDE / 2 + 10, cap_style='flat')]).difference(shapely.union_all([Polygon(p).buffer(0) for p in older]))
    beach = shapely.union_all([max(getattr(strip, 'geoms', [strip]), key=lambda p: p.area), *[LineString(p).buffer(w / 2 + 6, cap_style='flat') for n, c, w, p, way in JOINS],
                                Polygon([*[q for q in FLAT if q[0] > 9500], (9560, 13800), (9990, 13700), (9990, 13415.4)]).buffer(0), LineString([q for q in FLAT if q[0] > 9500]).buffer(WIDE / 2 + 10, cap_style='flat'), Polygon([(5438, 14268), (5480, 14268), (5505, 14330), (5445, 14330)])])
    l = LineString(CLIMB); up = shapely.union_all([l.buffer(45, single_sided=True), l.buffer(-45, single_sided=True).intersection(_sea.buffer(1)), l.buffer(HIGH / 2 + 4, cap_style='flat'), _sea]).difference(beach)
    return {k: [(round(x, 1), round(z, 1)) for x, z in max(getattr(g.buffer(.01), 'geoms', [g.buffer(.01)]), key=lambda p: p.area).exterior.coords[:-1]] for k, g in dict(beach=beach, peak=up).items()}


# ------------------------------------------------------------------ the ground of the climb
UPPER = [(-1213.3, 16346.4), (-1224.1, 16317.9)]  # on up the lanes of the toll plaza, where the older ground has a fault
PLAZA = Polygon([(-1262, 16326), (-1190, 16305), (-1165, 16372), (-1235, 16400)])  # this ground is levelled again too
TO, LEVEL = 81.3, .72  # how high the climb ends, and after what share of its length it is up. It begins on the ground as it lies
SHELF, ROCK, FOOT = 16, 1.5, .22  # half the width of the level ground, how steeply the cliff falls below it, and the slope at the water



def foot(H, X, Z, ring):
    """The ground of the beach road below the mountain: the flank begins behind the road, not under it."""
    d = shapely.distance(LineString([q for q in FLAT if q[0] < 3600]), shapely.points(X, Z))
    H = np.where(d < 100, np.minimum(H, 1.6 + 1.2 * np.maximum(0, d - 16)), H); dry = ring.difference(SEAWARD); shapely.prepare(dry)
    return np.where(shapely.contains(dry, shapely.points(X, Z)), np.maximum(H, 1.2), H)  # what was sea until now lies higher than the beach


def cliffs(H, X, Z):
    """The ground of the climb: a level shelf for the road, rock that rises behind it as steeply as the mountain allows, and a cliff down to the sea."""
    import island
    line = LineString([*CLIMB, *UPPER]); P = shapely.points(X, Z); L = line.length; near = shapely.dwithin(line, P, 260) & (Z < 1e9)
    i = np.argwhere(near); p = P[near]; s = shapely.line_locate_point(line, p); d = shapely.distance(line, p); side = shapely.contains(SEAWARD, p); shore = LineString(island.shore()); shapely.prepare(shore)
    c = shapely.distance(shore, p) * np.where(shapely.contains(Polygon([*island.shore(), *island.SEA]).buffer(0), p), 1, -1)
    j = np.argmin(np.hypot(X - CLIMB[0][0], Z - CLIMB[0][1])); low = float(H.flat[j]); low = max(low, .8); t = np.clip(s / L / LEVEL, 0, 1)
    ease = .12; run = np.where(t < ease, t * t / 2 / ease, np.where(t > 1 - ease, 1 - ease - (1 - t) ** 2 / 2 / ease, t - ease / 2)) / (1 - ease); high = low + (TO - low) * run
    was = H[near]; far = np.maximum(0, d - SHELF); x, z = X[near], Z[near]
    ribs = 1 + .28 * np.sin(x / 31 + z / 57) + .2 * np.sin(x / 13 - z / 23 + 2)  # ribs and gullies
    up = np.where(was > high, np.minimum(was, high + far * 1.3 * ribs), np.maximum(was, high - far * .7))
    beach = np.where(c > 0, -3.6 + FOOT * c * ribs, -3.6 + .12 * c); down = np.maximum(np.minimum(high, high - far * ROCK * ribs), np.minimum(beach, high)); down = np.where(c < 0, np.minimum(down, beach), down)
    out = H.copy(); new = np.where(side, down, up); edge = np.clip((Z[near] - 16308) / 14, 0, 1) * np.clip((260 - d) / 60, 0, 1); keep = np.where(x < -1150, edge, 1)
    out[near] = was + (new - was) * keep; return out


def segments(rows, name):
    """The streets of the map on the made-up road's land side. East of the M3 the older areas have all of them that lead anywhere."""
    side = BEHIND.intersection(box(3565, 0, 5440, 1e5)) if name == 'beach' else Polygon(); shapely.prepare(side); out = []
    for x in rows:
        if x['subtype'] != 'road' or x['w'].geom_type != 'LineString' or x['name'] == 'Simon van der Stel Freeway' or not side.intersects(x['w']): continue
        g = x['w'].intersection(side); g = max(getattr(g, 'geoms', [g]), key=lambda q: q.length)
        if g.length > 3: out.append({**x, 'w': g})
    return out
