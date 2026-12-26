"""Writes city/houtbay-harbour-data.js: the edge of the quays, piers and breakwaters of Hout Bay harbour, the concrete behind
that edge, and the pontoons of the yacht basin. All of it is in the open map data that tools/island.py fetched.

    python tools/houtbay_harbour.py

Needs /tmp/island, see tools/ISLAND_AREAS.md. The outline of the coast there already follows every quay and pier.
"""
import base64, json, os, sys
import numpy as np, shapely
from shapely.ops import unary_union
from shapely.geometry import LineString, Point, Polygon, box, shape
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import area_land
from green_point import world

HERE = os.path.dirname(os.path.abspath(__file__))
SOURCE = os.environ.get('ISLAND_CACHE', '/tmp/island')
START, END = (-3394, 15440), (-3346, 14593)  # the edge runs from the foot of the southern breakwater to the foot of the eastern pier
LEVEL, BED = -1.4, -11  # the quays, about 2.2 m above the water, and the bottom beside them, deep enough for no surf (game heights)
SEA = -3.62
BEACH = Polygon([(-3362, 14560), (-3440, 14500), (-3300, 14160), (-2700, 14100), (-2300, 14300), (-2200, 14540), (-2215, 14680), (-2260, 14740), (-3330, 14740), (-3330, 14640), (-3350, 14606)])
DEEP = 24        # metres of concrete behind the edge. It covers the ground, which is too coarse to end at a wall
ROCKS = [box(-3412, 14990, -3150, 15360), box(-3700, 14885, -3612, 15060)]  # rubble in front of the wall: both sides of the breakwater, and the corner by the slipway
SMOOTH = [box(-3420, 15128, -3345, 15192)]  # the jetty on the inside of the breakwater has none

ring = json.load(open(f'{SOURCE}/outline.json'))['main']
near = lambda p: min(range(len(ring)), key=lambda i: Point(ring[i]).distance(Point(p)))
edge = ring[near(START):near(END) + 1]
land = Polygon(ring).buffer(0)
apron = LineString(edge).buffer(DEEP, cap_style='flat').intersection(land).intersection(box(-3800, 14560, -3150, 15445)).buffer(-.05).buffer(.05)
# the yard between the quays and Harbour Road is paved as well, and level with them, read off aerial pictures
YARD = Polygon([(-3392, 14531), (-3405, 14531), (-3440, 14564), (-3500, 14624), (-3545, 14672), (-3580, 14716), (-3615, 14775), (-3655, 14835), (-3690, 14890), (-3676, 14920), (-3640, 14960), (-3590, 14900), (-3480, 14730), (-3440, 14700), (-3345, 14640), (-3350, 14596), (-3372, 14562)])
# buildings that stand level with the yard, with their backs in the bank below Harbour Road
FLOORS = [Polygon(q).buffer(1) for q in ([(-3577.7, 14737), (-3590.1, 14753.1), (-3573.9, 14765.4), (-3561.5, 14749.3)], [(-3597.8, 14776.3), (-3611.8, 14764.7), (-3618.6, 14772.7), (-3604.6, 14784.3)],
    [(-3560.2, 14694.6), (-3578.6, 14720.1), (-3565.2, 14729.7), (-3546.8, 14704.2)], [(-3648.3, 14803.6), (-3665.7, 14834.1), (-3657.3, 14836.9), (-3637.4, 14841.8), (-3622.8, 14824.9), (-3623.5, 14818.8)], [(-3623.6, 14805.9), (-3628, 14812.4), (-3613.6, 14821.9), (-3609.2, 14815.3)])]
apron = unary_union([apron, unary_union([YARD, *FLOORS]).intersection(land)]).buffer(.05).buffer(-.05)
apron = max(getattr(apron, 'geoms', [apron]), key=lambda g: g.area).simplify(.15)

out = []
for (a, b), (c, d) in zip(edge, edge[1:]):
    l = np.hypot(c - a, d - b)
    if l < .3: continue
    m = Point((a + c) / 2, (b + d) / 2); n = np.array([(d - b) / l, -(c - a) / l])
    if land.contains(Point(m.x + n[0] * .5, m.y + n[1] * .5)): n = -n  # out over the water
    back = DEEP  # how far the concrete goes in before there is water again
    for t in (.1, .5, .9):
        p = np.array([a + (c - a) * t, b + (d - b) * t])
        for w in np.arange(1, DEEP, .5):
            if not land.contains(Point(p - n * w)): back = min(back, w - .5); break
    rock = any(r.contains(m) for r in ROCKS) and not any(r.contains(m) for r in SMOOTH)
    out.append([round(v, 1) for v in (a, b, c, d, n[0] * 10, n[1] * 10, back)] + [int(rock)])

pontoons = []
for x in json.load(open(f'{SOURCE}/infrastructure.json')):
    if x['class'] != 'pier' or x['g']['type'] != 'LineString': continue
    w = world(shape(x['g']))
    if box(-3700, 14700, -3300, 15120).contains(w) and w.length > 2: pontoons.append([[round(v, 1) for v in p] for p in w.simplify(.2).coords])
def ground():
    """The heights as the game has them without this harbour: the island, levelled along the streets of Hout Bay."""
    H = area_land.heights().astype(float); a = json.loads(open(os.path.join(HERE, '..', 'city', 'houtbay-land.js'), encoding='utf8').read()[12:-2])
    b, r, k = base64.b64decode(a['h']), [], 0
    while k < len(b):
        if b[k] == 255: r += [0] * b[k + 1]; k += 2
        elif b[k]: r.append(b[k] - 128); k += 1
        else: r.append(b[k + 1] + b[k + 2] * 256 - 32768); k += 3
    D = np.cumsum(np.cumsum(np.array(r).reshape(-1, a['w']), 0), 1) / 20
    H[a['j']:a['j'] + D.shape[0], a['i']:a['i'] + D.shape[1]] += D
    return H


# the 14 m grid of ground heights: level behind the edge, deep in front of it. A point less than 4 m behind the edge
# counts as water, or the slope between two points would stick out of the wall
heights, line, was = [], LineString(edge), ground()


def streets():
    """Every street with its kerbs. A grid point beside one carries it as well, so there the ground stays as it is, and the bank goes down behind it."""
    rows = json.loads(open(os.path.join(HERE, '..', 'city', 'houtbay.js'), encoding='utf8').read()[10:-2])['R']
    return unary_union([LineString(q).buffer(w / 2 + 2, cap_style='flat') for _, w, q, *_ in rows if LineString(q).intersects(box(-3900, 14400, -3100, 15500))])


STREETS = streets(); shapely.prepare(STREETS)
carries = lambda x, z: STREETS.intersects(box(x - 13.9, z - 13.9, x + 13.9, z + 13.9))
for x in range(-7440 + 14 * 255, -3100, 14):
    for z in range(-2500 + 14 * 1210, 15480, 14):
        p = Point(x, z); d = line.distance(p); inland = land.contains(p) and d >= 4
        if carries(x, z): continue
        if any(q.buffer(6).contains(p) for q in FLOORS): heights.append([x, z, LEVEL]); continue
        if YARD.buffer(9).contains(p) and inland and was[(z + 2500) // 14, (x + 7440) // 14] < 3.2: heights.append([x, z, LEVEL]); continue
        if BEACH.contains(p) or not box(-3800, 14560, -3100, 15450).contains(p): continue
        if inland and d < 30: heights.append([x, z, LEVEL])
        elif inland and d < 160 and was[(z + 2500) // 14, (x + 7440) // 14] < LEVEL: heights.append([x, z, LEVEL])  # the map's heights sink below the water in places
        elif not inland and d < 50: heights.append([x, z, BED])
# the beach: the map's heights leave most of the sand under water, so it gets a gentle slope that meets the water some 30 m
# further out than the line on the map, where aerial pictures show it
shore = Polygon(ring).exterior
for x in range(-7440 + 14 * 285, -2180, 14):
    for z in range(-2500 + 14 * 1190, 14760, 14):
        p = Point(x, z); d = shore.distance(p) * (1 if land.contains(p) else -1)
        if BEACH.contains(p) and -60 < d < 160:
            y = min(SEA + 1 + .033 * d if d > -30 else SEA + .06 * (d + 30), LEVEL + .4); h = was[(z + 2500) // 14, (x + 7440) // 14]
            if y > h: heights.append([x, z, round(y, 2)])
rnd = lambda g: [[round(x, 1), round(z, 1)] for x, z in g.coords[:-1]]
data = dict(level=LEVEL, edge=out, apron=[rnd(apron.exterior)] + [rnd(r) for r in apron.interiors], pontoons=pontoons)
open(os.path.join(HERE, '..', 'city', 'houtbay-harbour-data.js'), 'w').write('// made by tools/houtbay_harbour.py from OpenStreetMap data\nCITY.houtHarbour=' + json.dumps(data, separators=(',', ':')) + '\nCITY.heights.push(...' + json.dumps(heights, separators=(',', ':')) + ')\n')
print(len(out), 'edges', len(data['apron']), 'rings', round(apron.area), 'm2', len(pontoons), 'pontoons')
