"""The forests on the open ground of the mountains, written to city/<name>-forest.js for city/forest.js to grow.

    pip install shapely numpy rasterio
    python tools/forest.py orangekloof         # one of AREAS

A forest is a grid of cells of 8 m, and each cell has one tree or none: how high it is, from the Meta and WRI canopy height map,
version 2 (CC BY 4.0), and what kind (KINDS), by outline. Each tree is moved a little inside its cell by the game.
To add one: a line in AREAS. `where` is the land it may stand on. The city squares have trees of their own, and the game leaves those alone.
"""
import base64, glob, json, math, os, sys
import numpy as np, shapely
from shapely import Polygon, box
import green_point as gp, south_road, trees

KINDS = {'native': 0, 'pine': 1, 'gum': 2, 'broad': 3, 'silver': 4, 'plantation': 5}
CELL, LOW = 8, 3.5  # metres; what is lower than LOW is bush
# name: where, up to which heights (`top`), the share that is kept (`keep`), the kind of most trees, other kinds by outline (the last one that holds a cell wins), the box of the canopy map in degrees and its cache
AREAS = {
    'orangekloof': dict(kind='native', also=[('gum', box(3120, 8900, 3300, 9060)), ('pine', Polygon([(-760, 9560), (-420, 9900), (-160, 9950), (-160, 10300), (-760, 10300)])),
                                             ('gum', Polygon([(-3200, 10260), (-2300, 10260), (-2300, 10560), (-3200, 10560)])), ('gum', box(-2620, 8650, -2300, 9000)), ('broad', Polygon([(560, 9700), (800, 9700), (800, 9960), (560, 9960)]))],
                        where=Polygon([(-3420, 7000), (-700, 6000), (300, 5000), (800, 4890), (1240, 4890), (1240, 6200), (1450, 6500), (3900, 6580), (4278, 6200), (4278, 7420), (3900, 7800), (3700, 8250), (3550, 8850), (3260, 9450), (2720, 10050), (2160, 10310), (1800, 10560), (-3260, 10560), (-3420, 10100)]),
                        bbox=(18.285, -34.085, 18.52, -33.96), cache=os.environ.get('ISLAND_CACHE', '/tmp/island')),
    # Newlands Forest and the slopes of Devil's Peak: pines in the old plantations between the straight tracks, gums along the reservoirs and the M3, stone pines
    # above Rhodes Memorial and under Tafelberg Road, and the forest of the ravines everywhere else
    'newlands': dict(kind='native', also=[('pine', box(4278, 2500, 7000, 4880)), ('plantation', Polygon([(5480, 5180), (5760, 5230), (5950, 5250), (6130, 5330), (5850, 5640), (5800, 5900), (5560, 5820), (5420, 5560)])),
                                          ('plantation', Polygon([(5150, 6420), (5480, 6420), (5480, 6640), (5360, 6850), (5180, 6800)])), ('plantation', Polygon([(4990, 5750), (5290, 5900), (5290, 6150), (5000, 6100)])),
                                          ('gum', Polygon([(5480, 6100), (5660, 5960), (5760, 6050), (5560, 6320), (5440, 6400)])), ('gum', Polygon([(5950, 5250), (6300, 5080), (6340, 5300), (6150, 5340)])), ('silver', Polygon([(4500, 6640), (4760, 6700), (4860, 6900), (4640, 7250), (4500, 7200)]))],
                     top=[(box(4278, 2500, 7000, 4880), 400), (box(4278, 4880, 7000, 7500), 560)], keep=.5,  # what the canopy map has higher up is shade on the rock
                     where=Polygon([(4278, 2600), (6900, 2600), (7000, 3200), (7000, 3950), (6760, 3950), (6750, 4320), (6600, 4620), (6400, 4960), (6700, 5300), (6350, 5750), (5820, 6190), (5760, 6540), (5480, 6640), (5420, 6850), (5000, 7100), (4800, 7300), (4278, 7420)]),
                     bbox=(18.428, -33.984, 18.462, -33.938), cache=os.environ.get('PEAK_CACHE', '/tmp/devils-peak')),
    # Tokai: tall rows of pine with gums along the lower tracks, the forest of the kloofs on the wet side, and stone pines above Hout Bay
    'constantiaberg': dict(kind='plantation', also=[('native', Polygon([(-2000, 10560), (900, 10560), (700, 13200), (100, 14200), (-2000, 16900)])), ('pine', box(1000, 10560, 2700, 12700)), ('gum', box(1560, 13900, 2300, 14600)),
                                                    ('native', box(700, 12700, 1300, 13500))],
                           where=Polygon([(-2000, 10560), (2100, 10560), (2700, 13500), (3400, 14620), (3400, 14900), (1800, 15350), (1300, 16150), (500, 16850), (-1700, 16750)]),
                           bbox=(18.285, -34.085, 18.52, -33.96), cache=os.environ.get('ISLAND_CACHE', '/tmp/island')),
}


def packed(a):
    """A byte for each cell, kind * 32 + metres, and 255 with a count before a run of empty ones."""
    out, k, v = bytearray(), 0, a.ravel().tolist()
    while k < len(v):
        e = k
        while e < len(v) and e - k < 255 and v[e] == 0: e += 1
        if e - k > 1: out += bytes((255, e - k)); k = e
        else: out.append(v[k]); k += 1
    return base64.b64encode(bytes(out)).decode()


def squares(where):
    """What the squares of the city draw, with their own trees."""
    out = []
    for p in glob.glob(os.path.join(gp.HERE, '..', 'city', '*.js')):
        t = open(p, encoding='utf8').read()
        if t.startswith('CITY.area('): out += [Polygon(s).buffer(0) for s in json.loads(t[10:t.rindex(')')])['scene']]
    return shapely.union_all([g for g in out if g.intersects(where)])


def build(name):
    o = AREAS[name]; where = o['where'].difference(squares(o['where'])).difference(south_road.SEAWARD); trees.BBOX, trees.CACHE = o['bbox'], o['cache']; a, t = trees.canopy()
    x0, z0, x1, z1 = where.bounds; x0, z0 = math.floor(x0 / CELL) * CELL, math.floor(z0 / CELL) * CELL; w, n = math.ceil((x1 - x0) / CELL), math.ceil((z1 - z0) / CELL)
    r, c = np.arange(a.shape[0]), np.arange(a.shape[1]); lat = np.degrees(2 * np.arctan(np.exp((t.f + (r + .5) * t.e) / 6378137)) - math.pi / 2)
    i = np.floor(((np.degrees((t.c + (c + .5) * t.a) / 6378137) - 18.385) * 92400 - x0) / CELL).astype(int); j = np.floor((-(lat + 33.916) * 110920 - z0) / CELL).astype(int)
    R, C = np.nonzero((j >= 0) & (j < n))[0], np.nonzero((i >= 0) & (i < w))[0]; a = a[R[0]:R[-1] + 1, C[0]:C[-1] + 1]; i, j = i[C], j[R]
    # first over the columns of a cell, then over its rows
    ci, cj = np.flatnonzero(np.r_[True, np.diff(i) > 0]), np.flatnonzero(np.r_[True, np.diff(j) > 0]); top = np.zeros((n, w)); full = np.zeros((n, w))
    top[np.ix_(j[cj], i[ci])] = np.maximum.reduceat(np.maximum.reduceat(a, ci, axis=1), cj, axis=0)
    many = np.add.reduceat(np.add.reduceat((a > LOW).astype(np.int32), ci, axis=1), cj, axis=0) / np.outer(np.diff(np.r_[cj, len(j)]), np.diff(np.r_[ci, len(i)])); full[np.ix_(j[cj], i[ci])] = many
    X, Z = np.meshgrid(x0 + CELL * (np.arange(w) + .5), z0 + CELL * (np.arange(n) + .5)); P = shapely.points(X, Z); kind = np.full((n, w), KINDS[o['kind']])
    for k, g in o['also']: kind[shapely.contains(g, P)] = KINDS[k]
    tree = (top > LOW + .5) & (full > .3) & shapely.contains(where, P)
    if 'top' in o:
        import devils_peak; H = devils_peak.land(); high = H[np.round((Z + 2500) / 14).astype(int), np.round((X + 7440) / 14).astype(int)]
        for g, y in o['top']: tree &= ~(shapely.contains(g, P) & (high > y))
    if 'keep' in o: tree &= np.random.default_rng(3).random(tree.shape) < o['keep']  # with a tree in every cell no sun comes through
    h = np.where(tree, np.clip(np.round(top), 1, 31) + 32 * kind, 0).astype(int)
    path = os.path.join(gp.HERE, '..', 'city', f'{name}-forest.js')
    open(path, 'w').write(f'// The trees of {name}, made by tools/forest.py from the Meta and WRI canopy height map, version 2 (CC BY 4.0)\n(CITY.forests??=[]).push({{x:{x0},z:{z0},w:{w},n:{n},h:"{packed(h)}"}})\n')
    print(name, int(tree.sum()), 'trees, half of them over', float(np.median(top[tree])), 'm,', os.path.getsize(path) // 1000, 'kB')


if __name__ == '__main__':
    for k in sys.argv[1:] or AREAS: build(k)
