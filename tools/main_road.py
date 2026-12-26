"""Main Road through Claremont as it is painted and paved, from Protea Road to Stanhope Road, measured on aerial pictures.

    python3 tools/main_road.py

tools/city.py gives it ten metres and one line in the middle, because the map does not say how wide it is. It has four lanes,
up to seven where it meets Protea Road, parking bays along the shops and wide mouths at the side streets. This lays the tar
between its real kerbs, the lane lines, stop lines, arrows and yellow boxes, and the pavements: red brick on the side of the
mountain and grey pavers by most of the shops across. Run it once after tools/city.py claremont. Running it again changes nothing.
What stands along the road is in city/claremont-main.js and city/claremont-blocks.js.
"""
import json, math, os, sys
import numpy as np, shapely, shapely.ops
from shapely.geometry import LineString, Point, Polygon, box
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import green_point as gp
from green_point import lines, polys

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'city')
# the middle of the road, as in city/claremont-main.js
P = [(7369,6775),(7366,6787),(7367,6797),(7371,6836),(7377,6897),(7387,6986),(7393,7035),(7399,7091),(7406,7149),(7411,7199),(7414,7221),(7421,7286),(7429,7354),(7435,7405),(7449,7447),
     (7463,7539),(7467,7586),(7476,7659),(7489,7724),(7507,7810),(7520,7875),(7534,7974),(7540,8032),(7545,8080),(7556,8140)]
FROM, TO, WIDE = 13, 636, 12
TAR, BRICK, REDDISH, PALE, PAVEMENT, LAWN, WILD, GREY, RED_BRICK, TAN, GRAVEL = 0, 1, 2, 3, 4, 7, 8, 20, 21, 22, 23
# Both kerbs as s, metres along the road from Protea Road, and d, metres from the middle: above zero on the side of the
# mountain. They turn into every side street, and run round every parking bay
MOUNTAIN = [(13,20),(16.5,20),(16.6,16),(18.5,13),(23,11.4),(45,10.9),(66,10.4),(70,9.2),(75,8.1),(80,7.1),(85,6.8),(100,6.4),(120,6.2),(150,6),(195,5.8),(204,5.8),(206,8.9),(226,8.9),(228,5.6),(249,5.4),(252,6.4),(254,8.4),(255,11),(256.5,20),(264.6,20),(264.4,15),(265.4,11),(268,8.4),(272,7),(277,6.5),(290,6.1),(345,6.1),(375,5.9),(412,5.7),(417,6.6),(420.5,9.2),(422,13),(423,20),(430.3,20),(431,14),(432.2,10.5),(434.4,8),(438,6.4),(453,6.2),(456,9.7),(521,9.7),(525,6.2),(529,6.3),(531,7.6),(532.2,10.5),(534.5,20),(541.3,20),(540.4,11),(542,7.8),(545,6.5),(548.5,6.4),(551,9),(560.5,9),(563.5,6.5),(600,6.8),(630,6.9),(636,7.6)]
RAILWAY = [(13,-9.4),(33,-9.4),(35,-8.3),(45,-7.9),(55,-7.2),(63,-6.7),(66,-9.4),(84,-9),(88,-5.9),(114,-5.6),(117.5,-6.6),(119.4,-9),(120,-12),(119.8,-20),(126.4,-20),(126.6,-12),(127.2,-9),(128.8,-7),(131.5,-6.1),(180,-6),(200,-6.4),(209,-7.4),(214,-9.2),(218,-12.4),(220,-16),(220.6,-20),(226.8,-20),(225.6,-13),(224.4,-9.6),(225.6,-8.5),(240,-8.6),(252,-9),(255.4,-10.6),(257.5,-14),(258.4,-20),(271.2,-20),(271.8,-14),(273.8,-10.8),(277.5,-8.4),(285,-7.3),(292,-6.6),(301,-6),(312,-5.8),(314.2,-6.8),(315.3,-9.2),(315.7,-13),(315.9,-20),(321.3,-20),(321.3,-13),(322,-9.4),(324,-6.9),(327.5,-5.9),(343,-5.8),(346,-8),(385,-8.2),(389,-5.5),(436,-5.4),(439.6,-6.6),(440.8,-9.5),(441,-20),(446,-20),(446,-13),(447.4,-9.5),(450.2,-7),(454.5,-6),(459,-5.9),(461,-8.2),(493,-8.2),(496.5,-6.2),(500,-5),(504.5,-5),(508,-6.8),(510.6,-9.8),(511.6,-13),(512,-20),(517,-20),(516.8,-10),(517.8,-6.9),(520.6,-5.9),(571,-5.6),(575,-6.3),(577.8,-8.6),(579,-12),(579.2,-20),(585,-20),(585.2,-11),(586.6,-7.4),(589,-5.8),(592,-5.4),(610,-5.5),(625,-5.8),(636,-6)]
LANE = [(318.6, -20), (318.9, -46)]  # Roscommon Street beside the Blue Whistle, which the map doesn't know as a street
# Lines of paint as s, d. The middle, the lines between lanes that are whole, and those that are broken
WHOLE = [[(23,-1.2),(45,-1.2),(52,-1),(58,-.5),(65,.4),(69,.9),(78,.9),(95,.6),(118,.3)],[(127,.2),(150,0),(200,0),(248.6,.1)],[(275.4,-2),(288,-1),(298,-.1),(315,0)],[(324,0),(350,0),(414,-.1)],[(453.4,.5),(500,.4),(574,.5)],[(587,.5),(610,.1),(634,-.5)],
         [(23,1.4),(39,1.3)],[(23,4.2),(39,4.1)],[(233,-3),(248.6,-3.1)],[(233,-5.9),(248.6,-6.1)],[(275.4,1),(283,1)],[(275.4,4.3),(283,4.2)],[(453.4,3.4),(459,3.3)],[(617,-2.2),(634,-2.8)]]
BROKEN = [[(28,7.2),(60,7),(80,6.6)],[(41,4.1),(80,3.7),(118,3.2),(150,3),(205,2.7),(247,2.6)],[(41,1.3),(62,1)],[(46,-4.4),(70,-3.5),(100,-3.1),(117,-3.1)],[(128,-3.1),(180,-3.2),(205,-4.5),(215,-5.3),(231,-5.8)],[(191,-.7),(205,-1.7),(220,-2.6),(231,-2.9)],
          [(285,4.2),(300,3.6),(312,3.1),(350,2.9),(413,2.9)],[(285,1),(299,1.1)],[(278,-5),(290,-4.1),(310,-3.1),(350,-2.8),(413,-2.8)],[(461,3.3),(530,3.3),(630,3.5)],[(453,-2.4),(573,-2.2)],[(588,-2.1),(615,-2.1)]]
YELLOW = [[(297,.4),(315,.42)],[(324,.42),(344,.38)],[(17,10.6),(45,10.2),(65,9.7)],[(326,-5.4),(342,-5.3)],[(390,-5),(434,-4.9)],[(519,-5.4),(570,-5.1)],[(588,-5.2),(592,-5)],[(566,6.1),(588,6.2)]]
REDS = [[(272,6.2),(290,5.5),(345,5.5),(374,5.3)],[(228,5),(248,4.9)],[(226,-7.9),(252,-8.4)],[(277,-7.7),(292,-6),(312,-5.2)],[(56,-6.6),(63,-6.1)],[(596,5.6),(620,5.5),(634,5.9)]]
ACROSS = [(23,-1.2,10.8,.3),(248.6,.1,-8.4,.3),(275.4,-2,6.2,.3),(414,-.1,-5.2,.3),(453.4,.5,5.9,.3),(574.3,.5,-5.3,.3),(523.9,.4,-5.5,.35),(543.2,.6,5.7,.35)]
WALK = [(18.5,14,-8),(249.8,5.2,-8.6),(253.2,7,-9),(271.8,6.6,-10.6),(274,6.4,-9.6),(415.6,5.9,-5.2),(418,6.4,-5.2),(449,6,-6.4),(451.8,6,-6.2)]  # the two broken lines of a crossing with lights
ZEBRAS = [(527.2, 530.9, -5.4, 5.6, 10)]  # s from, to, d of the first and the last bar, how many
# the junction with Stanhope Road and Brooke Street, line by line: from s, d to s, d, how wide, and the colour (0 white, 1 yellow, 4 the red that the crossing is painted with)
JUNCTION = [*[((638.8 + t, 7.4 + t * .5), (641.6 + t * 1.25, -5.5), .95, 4) for t in (.5, 1.35, 2.2)], ((638.8, 7.5), (641.6, -5.4), .14, 0), ((641.4, 9), (645.2, -5.1), .14, 0), ((637.9, .4), (638.6, -5.3), .35, 0),
            ((641.4, 13.7), (646.4, 15), .14, 0), ((641.7, 11.7), (647.5, 13), .14, 0), ((641.4, 9.1), (651.1, 10.9), .14, 0), ((643.7, 1), (675.4, 5.1), .14, 1), ((675.4, 5.1), (677.3, -4.8), .14, 1), ((677.3, -4.8), (645.2, -5), .14, 1), ((645.2, -5), (643.7, 1), .14, 1),
            ((680.9, -3.9), (680.9, 4.4), .14, 0), ((680.9, 7.2), (680.9, 14.4), .14, 0), ((682.4, 7.2), (682.4, 14.4), .3, 0), ((674, 13.8), (675.4, 6.4), .14, 0), ((653.2, -8.9), (676.6, -5.4), .14, 0), ((656.6, -12.2), (672.2, -10.7), .14, 0)]
LATTICE = [(643.7, 1), (675.4, 5.1), (677.3, -4.8), (645.2, -5)]  # the yellow box, with lines across it that nobody may stop on
SWEPT = (634, 684, -9, 16)  # where the lines of the map give way to these
PAINTED = [(537, 548.5, 5, 12)]  # kerbs painted black and white: s from, to, d from, to
# arrows: s, d, which way it points (1 south), left -1, straight 0, right 1 as the driver sees it, yellow or not
ARROWS = [(26,9.2,-1,-1,1),(27,5.6,-1,0,1),(27,2.9,-1,0,1),(27,.2,-1,1,1),(50,9,-1,-1,0),(50,5.5,-1,0,0),(50,2.6,-1,0,0),(201,-2.7,1,1,0),(238,-7.2,1,-1,1),(238,-4.5,1,0,1),(238,-1.5,1,1,1),(221.5,1.3,-1,0,1),(242,1.3,-1,0,1),(287,5.3,-1,-1,1),(287,2.6,-1,0,1),(287,-.2,-1,1,1),(316,4.5,-1,-1,0),(316,1.6,-1,1,0)]
BOXES = [(577.5,585.5,.4,-5.2),(262.8,266.5,-13.6,-19.5)]  # a cross in a frame: keep clear
GREY_SIDE = [(213, 405, -32, -4)]  # s from, to, d from, to: pavers in grey. Everywhere else the bricks are red or brown
def slab(s0, s1, d0, d1): return [(s0, d0), (s1, d0), (s1, d1), (s0, d1)]


def plaza(*px): return [(896 + x / 20, 2 - y / 20) for x, y in px]  # a place on the aerial picture of the square, 20 dots to the metre


def bands(s0, s1, d0, d1, gap, wide, layer): return [(layer, slab(s, s + wide, d0, d1)) for s in np.arange(s0, s1 - wide, gap)]


# What the pavements are made of where it is neither grey pavers nor red brick, one laid over the other: the layer, then the corners as s, d. Tar stays what it is.
# Last comes the paving round the square of the library in Wilderness Road, whose bands run at a slant like the streets beside it, and the way into Arderne Gardens
SURFACES = [(PAVEMENT, slab(405, 574, -20, -4)), (PALE, slab(527, 531, -7.6, -5.2)), (BRICK, slab(574, 592, -20, -4)), (RED_BRICK, slab(592, 640, -20, -4)), (PAVEMENT, slab(592, 640, -9, -4)),
            (TAN, slab(434, 494, 5, 20)), *bands(436, 494, 5, 20, 3.3, .5, GREY), (PAVEMENT, slab(494, 534, 5, 30)), (REDDISH, slab(533, 561, 5, 20)), (PAVEMENT, slab(561, 589, 5, 20)), (GREY, slab(589, 595, 5, 20)), (TAN, slab(595, 640, 5, 20)),
            *bands(597, 640, 5, 20, 4.4, .25, GREY), *[(GREY, slab(s - .9, s + .9, 8.4, 10.2)) for s in (601.6, 607.1, 612.7, 618.2, 623.8, 628.6)]]
SQUARE = [(TAN, plaza((60, 60), (1060, 60), (1250, 200), (1400, 600), (1400, 840), (230, 840), (40, 240))),
          *[(BRICK, plaza(*q)) for q in (((300, 90), (372, 90), (479, 380), (407, 380)), ((250, 600), (480, 500), (560, 640), (330, 740)), ((580, 90), (665, 90), (945, 765), (850, 800)), ((480, 455), (555, 455), (700, 820), (610, 820)))],
          *[(GREY, plaza((a - 6, b), (a + 7, b), (c + 7, d), (c - 6, d))) for a, b, c, d in ((290, 90, 336, 218), (377, 90, 470, 340), (571, 90, 636, 280), (672, 90, 722, 215), (690, 395, 850, 800), (776, 350, 945, 765), (555, 455, 700, 820))]]
CHURCHYARD = [(PAVEMENT, [(636, 7), (714, 7), (716, 17), (714.7, 18.9), (710.6, 18.7), (687, 18.1), (675, 17.9), (669.3, 17.5), (651.7, 20.8), (646.9, 22.6), (646, 28), (640, 28)]), (RED_BRICK, [(714.7, 18.9), (716, 17), (722, 16), (731, 22), (727.6, 25.6), (720.3, 27.9)])]  # tar round St Saviour's, and brick before its lychgate
GARDENS = [(GRAVEL, [(1077, 13), (1091, 13), (1089, 20), (1086, 24), (1085.4, 29), (1088, 36), (1088, 41), (1083, 41), (1082, 34), (1081, 28), (1080.8, 24), (1078.6, 20)]), (LAWN, [(998.6, 18.8), (1031, 18), (1031, 30.4), (998, 30.4)]), (PAVEMENT, slab(1031.4, 1036.2, 15, 44))]
# Old Stanhope Road beside Mazda, in metres of the game: brick up to the houses, and bays for cars on both sides
STANHOPE = [(BRICK, [(7443, 7408), (7451, 7406), (7455, 7411.6), (7499.2, 7424.2), (7504.5, 7424.4), (7518, 7428.6), (7530, 7432.4), (7530, 7446), (7500, 7437), (7471, 7428), (7461, 7424), (7446, 7420)]),
            (BRICK, [(7451.5, 7436.5), (7453.4, 7452), (7457, 7450.5), (7459.4, 7443.6), (7466.5, 7442), (7474.6, 7443.5), (7475.2, 7449.2), (7483.8, 7448.2), (7484.9, 7455), (7488.4, 7454.7), (7490, 7452.5), (7495, 7450.7), (7516.5, 7455.8), (7516.5, 7446), (7500, 7440), (7472, 7432), (7461, 7433.5)]),
            *[(TAR, q) for q in ([(7473.4, 7428), (7475.4, 7422.4), (7488.7, 7426.4), (7487.2, 7432.5)], [(7493.4, 7434.2), (7495, 7428.2), (7530, 7438.4), (7530, 7446)], [(7470, 7439), (7471.4, 7433), (7487.4, 7437.6), (7484.6, 7443.2)],
                                 [(7491.2, 7437), (7489.9, 7444.4), (7512, 7450.4), (7511.4, 7452.6), (7517, 7454.4), (7530, 7458), (7530, 7447)])]]
STREET = [(7443, 7408), (7451, 7406), (7530, 7430), (7530, 7458.5), (7486, 7456), (7453.4, 7452), (7451.5, 7437), (7446, 7421)]  # where its kerbs are laid again
# the lines of its bays: from the first to the last, how many there are, and how far they reach away from the road. Then the yellow boxes, corner by corner
BAYS = [((7479.6, 7429.4), (7486.8, 7431.6), 4, -4.9), ((7503.4, 7436.6), (7529, 7444.2), 11, -4.9), ((7474.4, 7434.4), (7486.2, 7437.8), 6, 4.6), ((7491.8, 7439.6), (7499, 7441.7), 4, 4.6)]
HATCHED = [[(7473.8, 7427.6), (7475.4, 7422.7), (7479.8, 7424), (7478.4, 7428.9)], [(7493.7, 7433.4), (7495.2, 7428.5), (7503.6, 7431), (7502.2, 7436)], [(7470.3, 7439), (7471.6, 7434.4), (7473.6, 7435), (7472.4, 7439.7)]]
PAVED = [(FROM, 640, -75, 95)]     # between the shops, where the map knows nothing and lets grass grow


def read(f):
    text = open(f, encoding='utf8').read(); at = text.index('{'); data, end = json.JSONDecoder().raw_decode(text, at)
    return text[:at], data, text[end:]


def write(f, head, data, tail): open(f, 'w', encoding='utf8').write(head + json.dumps(data, separators=(',', ':'), ensure_ascii=False) + tail)


def frame(s):
    for i in range(1, len(P)):
        (x, z), (u, v) = P[i - 1], P[i]; l = math.dist(P[i - 1], P[i])
        if s <= l or i == len(P) - 1: return x + s * (u - x) / l, z + s * (v - z) / l, (u - x) / l, (v - z) / l
        s -= l


def spot(s, d): x, z, u, v = frame(s); return x - v * d, z + u * d


def place(q): return tuple(q) if q[0] > 5000 else spot(*q)  # given in metres of the game, or along the road


def smooth(line, step=4):
    """The same kerb or line with a corner every few metres, so that it follows the bends of the road."""
    out = []
    for (s, d), (t, e) in zip(line, line[1:]): n = max(1, round(abs(t - s) / step)); out += [(s + (t - s) * i / n, d + (e - d) * i / n) for i in range(n)]
    return [spot(*q) for q in out + [line[-1]]]


def band(a, b, lo, hi): return Polygon(smooth([(a, lo), (b, lo)]) + smooth([(b, hi), (a, hi)])).buffer(0)


def tidy(line): return [[round(float(x), 1), round(float(z), 1)] for x, z in line]


def knit(layers):
    """Every corner that lies on a neighbour's side becomes a corner of that neighbour too, or a crack opens between them on a slope."""
    if all(p.is_empty for p in layers.values()): return layers
    pts = shapely.points(np.unique(np.concatenate([np.round(shapely.get_coordinates(p), 1) for p in layers.values() if not p.is_empty]), axis=0)); tree = shapely.STRtree(pts)
    def ring(r):
        c, out = list(r.coords), []
        for a, b in zip(c, c[1:]):
            l = LineString([a, b]); near = [pts[i] for i in tree.query(l, 'dwithin', .06)]; at = sorted((l.project(q), q.x, q.y) for q in near)
            out.append(a); out += [(x, y) for t, x, y in at if .05 < t < l.length - .05]
        return out + [c[-1]]
    return {k: shapely.MultiPolygon([Polygon(ring(p.exterior), [ring(h) for h in p.interiors]) for p in polys(g)]).buffer(0) if not g.is_empty else g for k, g in layers.items()}


def solid(g): return shapely.union_all([p for p in polys(g) if p.area > .02])  # without the lines and points that cutting leaves behind


def brush():
    """A list of marks, with ways to add to it: a stroke from one place of the game to another, a line along the road that is whole or
    broken, and an arrow. turns: what the arrow shows, -1 left, 0 straight on, 1 right, or several of them."""
    marks, r3 = [], lambda v: round(float(v), 3)
    def stroke(x, z, u, v, wide, colour):
        l = math.dist((x, z), (u, v)); marks.append([r3((x + u) / 2), r3((z + v) / 2), round(math.atan2(u - x, v - z), 4), r3(l), wide, colour, 1])  # 1: placed by hand
    def along(line, colour, on, off, wide):
        path = LineString(smooth(line)); s = 0
        while s < path.length - .3:
            e = min(path.length, s + on); a, b = path.interpolate(s), path.interpolate(e); stroke(a.x, a.y, b.x, b.y, wide, colour); s = e + off
    def arrow(s, d, way, turns, colour, back=1.7):  # a shaft, and two short strokes for each head
        at = lambda f, a: spot(s + way * f, d + a); turns = turns if isinstance(turns, tuple) else (turns,)
        stroke(*at(-back, 0), *at(1.5 if 0 in turns else .4, 0), .14, colour)
        for turn in turns:
            side = -way * turn  # the driver's left lies on the side of the mountain when he drives north
            tip = (1.5, 0) if not turn else (.9, side * 1)
            if turn: stroke(*at(.35, 0), *at(*tip), .14, colour)
            for h in [(.8, -.32), (.8, .32)] if not turn else [(.95, side * .4), (.35, side * .85)]: stroke(*at(*tip), *at(*h), .13, colour)
    return marks, stroke, along, arrow


def paint():
    marks, stroke, along, arrow = brush()
    for l in WHOLE: along(l, 0, 6, 0, .13)
    for l in BROKEN: along(l, 0, 2, 2.5, .11)
    for l in YELLOW: along(l, 1, 6, 0, .11)
    for l in REDS: along(l, 2, 6, 0, .11)
    for s, a, b, w in ACROSS: stroke(*spot(s, a), *spot(s, b), w, 0)
    for s0, s1, a, b, n in ZEBRAS:
        for d in np.linspace(a, b, n): stroke(*spot(s0, d), *spot(s1, d), .6, 0)
    for p, q, w, c in JUNCTION: stroke(*spot(*p), *spot(*q), w, c)
    box_ = Polygon(LATTICE)
    for way in (1, -1):
        for s in np.arange(626, 690, 4.7):
            for l in lines(LineString([(s, -8 * way), (s + 31, 8 * way)]).intersection(box_)): stroke(*spot(*l.coords[0]), *spot(*l.coords[-1]), .12, 1)
    for s, a, b in WALK: along([(s, a), (s + .001, b)], 0, .5, .5, .11)
    for a, b, c, d in BOXES:
        for p, q in (((a, c), (b, c)), ((b, c), (b, d)), ((b, d), (a, d)), ((a, d), (a, c)), ((a, c), (b, d)), ((a, d), (b, c))): stroke(*spot(*p), *spot(*q), .12, 1)
    for (x, z), (u, v), n, far in BAYS:
        l = np.hypot(u - x, v - z)
        for t in np.linspace(0, 1, n): stroke(x + (u - x) * t, z + (v - z) * t, x + (u - x) * t - (v - z) / l * far, z + (v - z) * t + (u - x) / l * far, .1, 0)
    for a, b, c, d in HATCHED:
        for p, q in ((a, b), (b, c), (c, d), (d, a), (a, c), (b, d)): stroke(*p, *q, .12, 1)
    for s, d, way, turn, colour in ARROWS: arrow(s, d, way, turn, colour)
    return marks


def lay(squares, zone, tar, walks, yard, ground, marks, reach, swept, painted):
    """Lays part of a road again in the squares of two areas, and gives back how many of them changed. squares: name and tiles of each
    area. zone: where the ground is made new, tar: the road in it, walks: what the rest of the zone gets, as layer and place, one before
    the other. yard: the place and layer that wild grass gives way to. ground: what is laid over that, as layer, place and the layers
    that stay. reach: where the kerbs are new, swept: where the lines of the map go, painted: where kerbs are black and white."""
    changed, covered = 0, shapely.union_all([p for _, p, _ in ground]); region, layer_ = yard
    edge = shapely.union_all([box(i * 500, j * 500, i * 500 + 500, j * 500 + 500).boundary for i in (14, 15) for j in (13, 14, 15, 16)]).buffer(.3)
    loose = lambda layer: [v / 10 for n in layer[1] for v in layer[0][2 * n:2 * n + 2]] if layer[1] else []
    for name, tiles in squares:
        for i, j in tiles:
            cell = box(i * 500, j * 500, i * 500 + 500, j * 500 + 500); path = f'{OUT}/{name}/{i}_{j}.js'
            if not any(cell.intersects(q) for q in (region, covered, zone)): continue
            h, data, t = read(path); g = data['ground']; mine = cell
            tri = {k: shapely.polygons(np.array(loose(l)).reshape(-1, 3, 2)) if l[1] else np.array([]) for k, l in enumerate(g)}
            here = shapely.union_all([p for q in tri.values() for p in q], grid_size=.1).buffer(.01) # two areas share some squares: each has its own part
            while len(g) <= GRAVEL: g.append([[], []])
            Z, T_, R_, S_ = (q.intersection(here).intersection(mine) for q in (zone, tar, region, covered))
            if all(q.is_empty for q in (Z, R_, S_)): continue
            keep, whole = {}, {}
            for k, layer in enumerate(g):
                if not layer[1]: whole[k] = Polygon(); keep[k] = []; continue
                hit = shapely.intersects(tri[k], (Z if k != WILD else R_.union(Z)).union(S_)); flat = np.array(loose(layer)).reshape(-1, 6)
                keep[k] = [round(float(v), 1) for q in flat[~hit] for v in q]; whole[k] = shapely.union_all(tri[k][hit], grid_size=.1) if hit.any() else Polygon()
            walk = Z.difference(T_); grass = whole[WILD].intersection(R_).difference(Z)
            for k in whole: whole[k] = whole[k].difference(Z, grid_size=.1)
            whole[WILD] = whole[WILD].difference(grass, grid_size=.1)
            whole[TAR] = shapely.union_all([whole[TAR], T_], grid_size=.1)
            for k, p in walks: whole[k] = shapely.union_all([whole[k], walk.intersection(p)], grid_size=.1); walk = walk.difference(p)
            whole[layer_] = shapely.union_all([whole[layer_], walk, grass], grid_size=.1)
            for k, p, hold in ground:
                p = solid(p.intersection(here).intersection(mine))
                for q in (TAR, *hold): p = solid(p.difference(solid(whole[q]), grid_size=.1))
                if p.is_empty: continue
                for q in whole: whole[q] = solid(solid(whole[q]).difference(p, grid_size=.1))
                whole[k] = solid(shapely.union_all([whole[k], p], grid_size=.1))
            whole = knit({k: gp.snap(p) for k, p in whole.items()})
            for k in range(len(g)): g[k][:] = gp.packed(keep[k] + gp.tris(whole[k]))
            old = [c for c in data['curbs'] if len(c[0]) > 2]; painted_ = shapely.union_all([painted, *[LineString([q[:2] for q in c]).buffer(.4) for c in old]])  # painted before
            kerbs = [l for c in data['curbs'] for l in lines(LineString([q[:2] for q in c]).difference(reach)) if l.length > .5]
            kerbs += [l for p in polys(whole[TAR]) for r in (p.exterior, *p.interiors) for l in lines(LineString(r.coords).intersection(reach).difference(edge)) if l.length > .4]
            merged = lines(shapely.line_merge(shapely.MultiLineString(kerbs))); data['curbs'] = []
            for paint_, part in ((0, [r for m in merged for r in lines(m.difference(painted_))]), (1, [r for m in merged for r in lines(m.intersection(painted_))])):  # a third value of 1 at its first corner: a kerb painted black and white
                data['curbs'] += [[[round(x, 1), round(z, 1)] + [1] * (paint_ and not i) for i, (x, z) in enumerate(l.coords)] for m in part for l in (shapely.ops.substring(m, a, a + 40) for a in np.arange(0, max(.1, m.length - .3), 40)) if l.geom_type == 'LineString']
            shapely.prepare(Z); at = lambda q: Point(q[:2])
            data['marks'] = [q for q in data.get('marks', []) if not swept.contains(at(q))] + [q for q in marks if here.contains(at(q)) and cell.contains(at(q))]
            for k in ('trees', 'cars', 'lamps', 'signs', 'things'):
                if data.get(k): data[k] = [q for q in data[k] if not (len(q) > 1 and isinstance(q[0], (int, float)) and T_.contains(at(q)))]
            write(path, h, data, t); changed += 1
    return changed


def main():
    f = f'{OUT}/claremont.js'; head, area, tail = read(f)
    if any(r[0] == 'Main Road' and r[1] == WIDE for r in area['R']): return print('Main Road is done already')
    road = next(r for r in area['R'] if r[0] == 'Main Road' and r[2][0] == [7384.4, 6959.1])
    south = read(f'{OUT}/south.js'); north = next(r for r in south[1]['R'] if r[0] == 'Main Road' and r[2][0] == [7384.4, 6959.0])
    road[1] = north[1] = WIDE; road[2] = tidy(smooth([(185.4, 0), (634, 0)], 20)); north[2] = tidy(smooth([(185.4, 0), (12.2, 0)], 20)); north[2][-1] = [7366.3, 6787.2]; road[2][-1] = [7435.2, 7404.7]
    area['R'].append(['Roscommon Street', 5.2, tidy([spot(318.8, 0), *[spot(*q) for q in LANE]]), 0, 0])
    lane = LineString([spot(*q) for q in LANE]).buffer(2.7, cap_style='flat')
    tar = shapely.union_all([Polygon(smooth(MOUNTAIN) + smooth(RAILWAY)[::-1]).buffer(0), lane])
    zone = shapely.union_all([band(FROM, TO, -20, 20), lane.buffer(1.6)])
    grey = shapely.union_all([band(*q) for q in GREY_SIDE] + [lane.buffer(1.6)]); red = band(FROM, 434, 3, 20)
    region = shapely.union_all([band(a, min(b, a + 100), c, d) for a0, b0, c, d in PAVED for a in range(a0, b0, 100) for b in [b0]]); marks = paint()
    laid = [(k, Polygon([place(q) for q in p]), hold) for part, hold in ((SURFACES, ()), (STANHOPE, ()), (SQUARE, (PAVEMENT,)), (GARDENS, ()), (CHURCHYARD, ())) for k, p in part]
    changed = lay((('claremont', area['tiles']), ('south', south[1]['tiles'])), zone, tar, [(GREY, grey), (RED_BRICK, red)], (region, BRICK), laid, marks,
                  zone.buffer(.3).union(Polygon(STREET)), zone.union(band(*SWEPT)), shapely.union_all([band(*q) for q in PAINTED]))
    write(f, head, area, tail); write(f'{OUT}/south.js', *south); print(changed, 'squares changed,', round(tar.area), 'm2 of tar,', len(marks), 'marks')


if __name__ == '__main__': main()
