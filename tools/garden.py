"""The ground of the Company's Garden, Government Avenue, the garden of Tuynhuys and the squares in front of the museums.

    CITY_CACHE=/tmp/city python tools/garden.py

Writes city/garden-ground.js, which city/garden.js lays over the ground of the squares when they load, so the squares
themselves stay as tools/city.py makes them.

The outlines of the ponds, the lawns, the rose garden and the four parterres, and the lines of the main paths, are those of
OpenStreetMap (through Overture Maps, ODbL). Beds, paving and smaller paths were laid out from aerial pictures.
"""
import json, math, os, sys
import shapely
from shapely import LineString, Point, Polygon, box
from shapely.geometry import shape
import green_point as gp
from green_point import packed, tris, world

gp.CACHE = os.environ.get('CITY_CACHE', '/tmp/city')
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'city')
# The whole place is laid out on one grid. a runs down Government Avenue towards Adderley Street, b across it towards Parliament.
X, Z, U, V = 3095, 1150, .66 / math.hypot(.66, .75), -.75 / math.hypot(.66, .75)
at = lambda a, b: (X + a * U - b * V, Z + a * V + b * U)
back = lambda x, z: ((x - X) * U + (z - Z) * V, (z - Z) * U - (x - X) * V)
turn = lambda g, f: shapely.transform(g, lambda p: [f(*q) for q in p])
TAR, OCHRE, RED, PAVE, EARTH, WOOD, WATER, LAWN, CONCRETE = 0, 1, 2, 5, 13, 8, 11, 12, 14
# straight-sided pieces of ground that are laid anew: a0, a1, b0, b1
CUT = [(-345, 76, -103.3, 8.3), (-386, -345, -98, 8.3), (-267, -42.5, 8.3, 67), (-330, -267, 8.3, 101), (-712, -386, -9.5, 4.5), (76, 192, -9.5, 5.2), (-121, -13.6, 94.6, 162), (104, 142, 71, 86)]


def way(w, *p): return LineString(p).buffer(w / 2, quad_segs=3, cap_style='flat')
def ring(c, r, w): return Point(c).buffer(r + w / 2, quad_segs=10).difference(Point(c).buffer(r - w / 2, quad_segs=10))
def oval(a, b, ra, rb): return shapely.affinity.scale(Point(a, b).buffer(1, quad_segs=7), ra, rb)


def layers():
    here = Polygon([(3270, 930), (3420, 1090), (2960, 1690), (2720, 1800), (2570, 1660), (3060, 1010)])
    got = lambda layer: [(r, turn(world(shape(r['g'])), back)) for r in gp.fetch('base', layer) if 'Polygon' in r['g']['type'] and world(shape(r['g'])).intersects(here)]
    use = got('land_use'); ponds = shapely.union_all([g.buffer(0) for r, g in got('water') if r['class'] == 'pond'])
    lawns = [g for r, g in use if r['class'] == 'grass' and g.area > 100]
    parterres = [g for r, g in use if r['class'] == 'garden' and 500 < g.area < 560]
    out = [(WOOD, box(-386, -104, 80, 9)), (LAWN, box(-330, 8, -40, 102)), (LAWN, box(-712, -10, -380, 5)), (WOOD, box(70, -10, 200, 6))]
    add = lambda k, *g: out.extend((k, q) for q in g)
    # lawns between the trees of the lower garden
    add(LAWN, oval(-161, -66, 9.5, 7.5), oval(-161, -40, 4.5, 9), oval(-68, -43, 9, 8), oval(-94, -36, 5.5, 8.5), oval(40, -86, 17, 4.5), oval(-17, -32, 5, 11), oval(46, -31, 6, 4), oval(-98, -75, 8, 5), oval(-356, -30, 9, 13), oval(-350, -83, 5, 12))
    # paths: the long middle path with its two round places, and the winding ones
    main = [way(4.4, (-271, -53.6), (64, -53.6)), Point(-175, -53).buffer(8, quad_segs=10), Point(-84, -53.5).buffer(7.4, quad_segs=10), way(4, (-84, -104), (-84, 0))]
    add(PAVE, *main, way(2.4, (62, -54), (63.5, -22), (77, -3)), way(3, (26, -54), (63, -21)), way(2.4, (-17, -54), (-16, -81), (7, -87), (8, -92.5), (63, -90), (62, -54)), way(2.4, (34, -92), (36, -104)),
        way(2.4, (-193, -53), (-194, -104)), way(2.2, (-175, -58), (-174, -83), (-160, -87), (-149, -85), (-134, -69), (-126, -68), (-121, -81), (-84, -83)), ring((-16, -74), 7, 2),
        Polygon([(80, -68), (72, -65), (67, -56), (66, -48), (69, -39), (76, -31), (76, -6), (80, -6)]), box(-161, -102, -145, -86), box(-125, -99, -112, -86))
    # the garden of the first settlers, with its beds of vegetables, and the path between it and the roses
    add(OCHRE, box(-261, -87.5, -211, -57)); add(PAVE, box(-271, -57, -204, -50.6))
    for a in (-257, -250, -238.5, -231.5):
        for b in (-85.3, -80, -70, -64.8): add(EARTH, box(a, b, a + 5.6, b + 3.9))
    add(WOOD, box(-261, -60.5, -243, -57.2), box(-239.5, -60.5, -222, -57.2))
    # the roses, in rings round a bush
    c = (-241, -29); add(OCHRE, box(-261, -49.6, -215, -7)); add(LAWN, box(-261, -49.6, -215, -44))
    add(PAVE, ring(c, 4.6, 1.8), ring(c, 10.4, 1.9), ring(c, 15.6, 1.7), way(1.8, (c[0], -50), (c[0], -14)), way(1.8, (-262, c[1]), (-222, c[1])), way(1.6, (-262, -43), (-215, -43)), way(1.6, (-261, -50), (-261, -7)), way(1.6, (-221.5, -43), (-221.5, -14)), way(1.6, (-262, -14), (-221, -14)))
    add(LAWN, Point(c).buffer(3.6, quad_segs=8))
    # the square of the Delville Wood memorial, on both sides of the avenue
    add(RED, box(-327, -103.3, -268.5, 82), way(5, (-343.5, -104), (-343.5, -1)), box(-347, -60, -326, -45.5), Point(-358, -52.5).buffer(13.5, quad_segs=10), box(-370, -60, -347, -45), box(-304, 80, -293, 97), box(-330, 73, -326.5, 101))
    add(LAWN, *lawns, box(-324.5, -92, -307.5, -61), box(-290.5, 13, -273.5, 34.5), box(-325, 13, -307.5, 38), box(-324.5, 43, -307.5, 67.5), box(-291.5, 46, -273.5, 67.5), Point(-299, 12.3).buffer(3.8), box(-325, 69.4, -305, 73.2), box(-293, 69.4, -274, 73.2), box(-325, 82.5, -304, 101), box(-293, 82.5, -271, 101))
    # Tuynhuys: yellow brick round four parterres, and the long path to the fountain by De Goede Hoop
    add(OCHRE, box(-118, 15.5, -42.5, 67), way(5, (-84, 1), (-84, 16)), way(2.4, (-267, 40.5), (-118, 40.5)), oval(-198, 38.7, 17, 6.5), way(2, (-121.5, 16), (-121.5, 67)))
    add(LAWN, *parterres)
    # the avenue: grey paving down to the memorial, a tarred lane with trees above it
    add(PAVE, way(8.6, (-318, -3), (193, -3)), *[box(a - 1.6, -8.5, a + 1.6, 3.5) for a in (-271, 77)]); add(TAR, way(5.4, (-713, -3), (-317, -3))); add(RED, box(-305, -7.5, -293, 1.6))
    # Stalplein, the paved square between Tuynhuys and Plein Street, with paler bands; and the forecourt towards Parliament Street
    add(PAVE, box(-121, 94, -13, 163), box(104, 70, 142, 87)); add(WOOD, box(-119, 95, -92, 111), box(-74, 95, -62, 103))
    add(CONCRETE, *[box(a, b, a + 26, b + 24).difference(box(a + 1.1, b + 1.1, a + 24.9, b + 22.9)) for a in (-118, -88, -56) for b in (113, 137)], *[box(a + 7, b + 6, a + 19, b + 18).difference(box(a + 7.9, b + 6.9, a + 18.1, b + 17.1)) for a in (-118, -88, -56) for b in (113, 137)], way(1.2, (-83, 103), (-83, 162)))
    add(WATER, ponds, Point(-175, -53).buffer(5.6, quad_segs=10), Point(-82.8, 38).buffer(2.6, quad_segs=3), oval(-199, 40.3, 3.9, 1.5))
    return out


def main():
    paint, done = {}, shapely.Polygon()
    for k, g in reversed(layers()):  # what is laid last lies on top
        paint.setdefault(k, []).append(g.buffer(0).difference(done)); done = shapely.union_all([done, g.buffer(0)], grid_size=.01)
    cut = shapely.union_all([box(a, c, b, d) for a, b, c, d in CUT]); bare = cut.difference(done).area
    paint = {k: turn(shapely.union_all(g, grid_size=.01).intersection(cut), at) for k, g in paint.items()}; region = turn(cut, at)
    x0, z0, x1, z1 = region.bounds; tiles = {}
    for i in range(int(x0 // 500), int(x1 // 500) + 1):
        for j in range(int(z0 // 500), int(z1 // 500) + 1):
            cell = box(i * 500, j * 500, i * 500 + 500, j * 500 + 500); layer = [[k, packed(t)] for k, g in sorted(paint.items()) if (t := tris(g.intersection(cell)))]
            if layer: tiles[f'{i}_{j}'] = layer
    r2 = lambda p: [[round(v, 2) for v in q] for q in p]
    ponds = [r2(p.simplify(.05).exterior.coords) for p in gp.polys(paint[WATER])]
    body = 'CITY.gardenGround=' + json.dumps(dict(cut=[r2([at(a, c), at(b, c), at(b, d), at(a, d)]) for a, b, c, d in CUT], tiles=tiles, ponds=ponds), separators=(',', ':')) + '\n'
    open(f'{OUT}/garden-ground.js', 'w', encoding='utf8').write('// Made by tools/garden.py. The ponds and the lines of the main paths: © OpenStreetMap contributors, ODbL.\n' + body)
    print(list(tiles), len(body) // 1000, 'kB, left bare', round(bare), 'm2,', len(ponds), 'ponds')


if __name__ == '__main__': main()
