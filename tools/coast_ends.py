"""How the streets of an area stop at the island's coast.

In the city the main roads carry on over the Black River. On the island the river is the sea, so each of them ends in a
turning circle behind the beach, and streets that lay beyond the coast road are left out."""
import math
import shapely, shapely.ops
from shapely.geometry import LineString, Point

# x, z and radius of the turning circle at the end of each main road
TURNS = {'east': [
    (8962, -106, 13),   # Koeberg Road, north end
    (9058, -50, 14),    # Section Street
    (9045, 141, 47),    # the N1, with the ramps between it and the M5
    (8838, 574, 13),    # Koeberg Road, south end
    (8610, 927, 13),    # Voortrekker Road
    (8818, 1388, 12),   # Berkley Road
    (9195, 2587, 10),   # Valkenberg's own road
    (9750, 3302, 14),   # Raapenberg Road
    (9712, 3636, 18),   # the N2, Settlers Way
    (10392, 4901, 14),  # Klipfontein Road
    (10150, 6275, 10),  # Kromboom Road
    (9893, 7629, 10),   # Imam Haron Road
    (9897, 8055, 14),   # Doncaster Road
], 'paarden': [(8083, -807, 14)]}  # Marine Drive
# Streets that would only lead to another cut street
WITHOUT = {'east': ('Royal Road', 'Glamis Close', 'Koeberg Service Road', 'Basson Street', 'Coronation Road', 'Chapel Street', 'Green Street', 'Camp Road',
                    'Golf Park Road', 'Eastman Road', 'Upper Camp Road', 'Ndoi Street', 'Kings Road', 'Princess Alice Avenue', 'Rosedon Road')}


def rounded(p):
    """A line without corners, through the middle of each stretch."""
    for _ in range(2): p = [p[0], *[(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) for a, b in zip(p, p[1:]) for t in (.25, .75)], p[-1]]
    return [(round(x, 1), round(z, 1)) for x, z in p]


# A street of our own, where the real one is cut: Beach Road still reaches Koeberg Road
LINKS = {'east': [('Beach Road', 7, [(8747, 631), (8785, 623), (8808, 606), (8826, 580)], 0),
                  ('', 10, [(9034.8, 87.7), (9049, 86.2), (9061.5, 90.6), (9068.5, 100.3)], 1),  # and the N1 to its circle
                  # The beach road goes on from Koeberg Road to the end of the N1, so that neither that nor Voortrekker Road is a dead end
                  ('Beach Road', 7, rounded([(8838, 574), (8866, 562), (8876, 525), (8874, 480), (8882, 430), (8896, 370), (8906, 310), (8922, 276), (8952, 254), (9000, 243), (9050, 232), (9096, 208), (9118, 176), (9114, 148), (9092, 141)]), 0)]}
# One way in real life, and both ways here, where it is the road along the beach
BOTH_WAYS = {'east': ('Beach Road',)}
# Circles that are not driven all the way round, as arcs from one angle to another (0 is east, 90 south). The ramp from the M5
# comes in high over the west side of the N1's circle, so from there one goes round by the east, and the ramp that passes
# under it turns off to the south.
ARCS = {(9045, 141): [(210.5, 360), (360, 461.3), (461.3, 517.5), (191.2, 157.5)]}


def land(name, ring):
    """The area with the ends of its main roads."""
    return shapely.union_all([ring, *[shapely.union(Point(x, z).buffer(r + 13), Point(x - 60, z).buffer(r + 13)).convex_hull for x, z, r in TURNS.get(name, [])], *[LineString(p).buffer(w / 2 + 12) for n, w, p, way in LINKS.get(name, [])]])


def beyond(name, ring):
    """The beach and the sea past those ends, which no area draws."""
    from shapely.geometry import box
    keep = land(name, ring); x0, z0, x1, z1 = keep.bounds
    if name == 'paarden': return box(SEAM_WEST, z0 - 999, x1 + 999, -99).difference(keep.buffer(6))
    side = [box(EAST_OF(z + 5), z, x1 + 999, z + 10) for z in range(int(z0) - 400, int(z1), 10) if EAST_OF(z + 5) < 1e8]
    return shapely.union_all(side).difference(keep.buffer(6))


def cut(name, ring, R, D):
    """Streets [name, width, points, one way, shops, class] and bridges [width, points], stopped at the turning circles."""
    from city import lines, pts
    keep, discs = land(name, ring), [Point(x, z).buffer(r, quad_segs=12) for x, z, r in TURNS[name]]
    inside = keep.difference(shapely.union_all(discs))
    streets = [[r[0], r[1], q, *r[3:]] for r in R if r[0] not in WITHOUT.get(name, ()) for q in lines(LineString(r[2]).intersection(inside)) if q.length > 1]
    spans = [[w, q] for w, p in D for q in lines(LineString(p).intersection(inside)) if q.length > 4]
    streets += [[n, w, q, way, 0, 'residential'] for n, w, p, way in LINKS.get(name, ()) for q in lines(LineString(p).intersection(inside))]
    streets = [[*s[:3], 0 if s[0] in BOTH_WAYS.get(name, ()) else s[3], *s[4:]] for s in streets]
    loose = lambda p: p.distance(keep.boundary) < .6 and min(d.distance(p) for d in discs) > 1
    while True:  # take away whatever ends at the coast without a circle, back to the last corner
        met = [s[2] for s in streets] + [s[1] for s in spans]; tree = shapely.STRtree(met)
        def bad(l):
            for k in (0, -1):
                p = Point(l.coords[k])
                if loose(p) and at_coast(name, p.x, p.y): return True
            return False
        gone = [i for i, l in enumerate(met) if bad(l)]
        if not gone: break
        cutback = []
        for i in gone:  # shortened to its last junction with another street, if there is one
            l = met[i]; end = 0 if loose(Point(l.coords[0])) else -1
            if end == 0: l = l.reverse()
            far = [l.project(Point(c)) for j in tree.query(l.buffer(1)) if j != i and j not in gone for c in (met[j].coords[0], met[j].coords[-1]) if l.distance(Point(c)) < 1]
            far += [l.project(met[j].intersection(l).centroid) for j in tree.query(l) if j != i and j not in gone and met[j].crosses(l)]
            far = [f for f in far if f > 3]
            if far:
                q = shapely.ops.substring(l, 0, max(far)); q = q.reverse() if end == 0 else q
                cutback.append((i, q))
        back = dict(cutback)
        streets = [[*s[:2], back.get(i, s[2]), *s[3:]] for i, s in enumerate(streets) if i not in gone or i in back]
        n = len(met) - len(spans)
        spans = [[s[0], back.get(n + i, s[1])] for i, s in enumerate(spans) if n + i not in gone or n + i in back]
    for x, z, r in TURNS[name]:
        for a, b in ARCS.get((x, z), [(0, 180), (180, 360)]):
            n = max(2, round(abs(b - a) / 15)); q = [math.radians(a + (b - a) * k / n) for k in range(n + 1)]
            streets.append(['', 8, LineString([(x + r * math.cos(k), z + r * math.sin(k)) for k in q]), 1, 0, 'residential'])
    # what is left hanging on its own is no part of the town
    met = [s[2] for s in streets] + [s[1] for s in spans]; tree = shapely.STRtree(met)
    seen, todo = set(), [max(range(len(met)), key=lambda i: met[i].length)]
    while todo:
        i = todo.pop()
        if i in seen: continue
        seen.add(i); todo += [int(j) for j in tree.query(met[i].buffer(1.5), predicate='intersects') if j not in seen]
    lost = [(s[0], [round(v) for v in s[2].coords[0]], round(s[2].length)) for i, s in enumerate(streets) if i not in seen]
    print('      not joined to the rest:', lost)
    n = len(streets)
    return ([[s[0], s[1], pts(s[2].coords), *s[3:]] for i, s in enumerate(streets) if i in seen or s[0] and not at_coast(name, *s[2].coords[0])],
            [[w, pts(q.coords)] for i, (w, q) in enumerate(spans) if n + i in seen])


def EAST_OF(z):
    """West of this the edge of the area is a seam with another suburb, not the coast."""
    return 8520 if z < 1000 else 8560 if z < 1700 else 8800 if z < 2700 else 9200 if z < 3700 else 9600 if z < 8110 else 1e9


SEAM_WEST = 6960  # where Paarden Eiland meets the harbour


def at_coast(name, x, z):
    """Is the edge of the area the coast here, and not a seam with another suburb?"""
    return x > SEAM_WEST + 40 and z < -99 if name == 'paarden' else x > EAST_OF(z)
