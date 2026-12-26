#!/usr/bin/env python3
"""Where the plots of neighbouring homes meet. Writes city/plot-lines.js, from which city/plot-walls.js builds the walls between the houses.

    pip install shapely numpy requests
    python3 tools/plot_lines.py          run it again after tools/city.py

The source is the City of Cape Town's map of Land Parcels, readable without a key. It is free for non-commercial use, with
acknowledgement, like the heights in tools/building_heights.py. Only the lines are kept: no erf numbers, addresses or owners.

A line is kept where there is a home on both sides of it, and where the plot of a home meets something else that is not a street, so that a
garden is closed at the back too. What stands in the way (houses, streets, fences built by hand) is left to the game, which knows it exactly.

The downloads are kept in CITY_CACHE (/tmp/city). The server drops about every second connection.
"""
import collections, concurrent.futures as futures, glob, json, math, os, re, sys, threading, time
import numpy as np, shapely
from shapely import LineString, Polygon, STRtree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

HERE = os.path.dirname(os.path.abspath(__file__))
CITY = os.path.join(HERE, '..', 'city')
CACHE = os.path.join(os.environ.get('CITY_CACHE', '/tmp/city'), 'plots')
PARCELS = 'https://citymaps.capetown.gov.za/agsext/rest/services/Theme_Based/ODP_SPLIT_4/FeatureServer/0/query'
STEP = .0054, .0045  # degrees: a square of about 500 m
MOST = 1000  # with this many or more in one answer the square is asked for again in quarters
SIZE = 500
lonlat = lambda x, z: (18.385 + x / 92400, -33.916 - z / 110920)
world = lambda c: np.column_stack(((np.asarray(c)[:, 0] - 18.385) * 92400, (-33.916 - np.asarray(c)[:, 1]) * 110920))


HOMES = {'yes', 'house', 'residential', 'apartments', 'detached', 'semidetached_house', 'terrace', 'bungalow', 'dormitory', 'villa'}
SMALLEST = 40  # square metres: anything smaller is a shed or a garage
STRIP = 2.6  # metres
LARGEST = 6000  # a home on more ground than this is an estate, a school or a park keeper's house
SIGNS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_'


def homes():
    """The outline of every home in the squares of the city and in the old part in index.html."""
    from building_heights import tables
    s = open(os.path.join(CITY, 'uses.js'), encoding='utf-8').read(); kinds, _, rest = s[s.index('kinds:') + 6:].partition(',at:'); known = json.JSONDecoder().raw_decode(re.sub(r',\s*}', '}', rest))[0]
    out = []
    for key, rows in tables():
        use = known.get(key, []); other = {(a, b) for a, b in zip(use[::3], use[1::3])}
        for b in rows:
            kind = b[5] if len(b) > 5 and b[5] else 'yes'
            if kind not in HOMES or len(b[2]) < 3 or (round(b[2][0][0] * 10), round(b[2][0][1] * 10)) in other: continue
            p = Polygon(b[2]).buffer(0)
            if p.area >= SMALLEST: out.append(p)
    return out


def streets():
    """The tar of every street."""
    import green_point as gp
    rows = []
    for path in glob.glob(os.path.join(CITY, '*.js')):
        s = open(path, encoding='utf-8').read()
        if s.startswith('CITY.area('): rows += json.JSONDecoder().raw_decode(s[len('CITY.area('):])[0].get('R', [])
    html = open(gp.GAME, encoding='utf-8').read(); mark = 'curbs,railing,lamps:posts}='
    rows += json.JSONDecoder().raw_decode(html[html.index(mark) + len(mark):])[0]['R']
    return [LineString(p).buffer(w / 2, cap_style='flat') for _, w, p, *_ in rows if len(p) > 1 and w >= 3]


def download(spots):
    import requests
    os.makedirs(CACHE, exist_ok=True); own = threading.local()

    def ask(a):
        q = dict(where='1=1', geometry=','.join(f'{v:.6f}' for v in a), geometryType='esriGeometryEnvelope', inSR=4326, outSR=4326, outFields='OBJECTID', geometryPrecision=7, f='geojson')
        for turn in range(20):
            try:
                own.s = getattr(own, 's', None) or requests.Session()
                got = own.s.get(PARCELS, params=q, timeout=40).json()
                if 'features' in got: return got['features']
            except Exception: own.s = None
            time.sleep(.4 + turn / 3)
        raise RuntimeError(f'the server does not answer for {a}')

    def square(name, a):
        path = os.path.join(CACHE, name + '.json')
        if os.path.exists(path): return
        if os.path.exists(path + '.cut') or len(got := ask(a)) >= MOST:
            open(path + '.cut', 'w').close(); x, y = (a[0] + a[2]) / 2, (a[1] + a[3]) / 2
            for k, b in dict(a=(a[0], a[1], x, y), b=(x, a[1], a[2], y), c=(a[0], y, x, a[3]), d=(x, y, a[2], a[3])).items(): square(name + k, b)
            return
        rows = [[f['properties']['OBJECTID'], [r for p in ([f['geometry']['coordinates']] if f['geometry']['type'] == 'Polygon' else f['geometry']['coordinates']) for r in p[:1]]] for f in got if f['geometry']]
        json.dump(rows, open(path + '.new', 'w')); os.replace(path + '.new', path)

    need = sorted({(math.floor((lon - 18.2) / STEP[0]), math.floor((lat + 34.3) / STEP[1])) for lon, lat in spots})
    print(len(need), 'squares to look up', flush=True)
    with futures.ThreadPoolExecutor(6) as pool:
        list(pool.map(lambda c: square(f'{c[0]}_{c[1]}_', (18.2 + c[0] * STEP[0], -34.3 + c[1] * STEP[1], 18.2 + (c[0] + 1) * STEP[0], -34.3 + (c[1] + 1) * STEP[1])), need))


def parcels():
    seen, out = set(), []
    for path in sorted(glob.glob(os.path.join(CACHE, '*.json'))):
        for k, rings in json.load(open(path)):
            if k in seen: continue
            seen.add(k)
            for r in rings:
                p = shapely.set_precision(Polygon(world(r)), .05)
                for q in getattr(p, 'geoms', [p]):
                    if q.geom_type == 'Polygon' and q.area > 60: out.append(Polygon(q.exterior))
    return out


def lines(plots, houses, tar):
    """[points] of every boundary that belongs into the game."""
    tree = STRtree(plots); area = shapely.area(plots); of = [0] * len(plots)
    spot, which = tree.query([h.representative_point() for h in houses], predicate='intersects')
    best = {}
    for h, p in zip(spot, which):
        if h not in best or area[p] < area[best[h]]: best[h] = p
    for p in best.values(): of[p] += 1
    lived = np.array([n > 0 and a < LARGEST for n, a in zip(of, area)])
    print(len(plots), 'plots,', lived.sum(), 'with a home', flush=True)
    # a plot drawn twice, or one inside another: the smallest one with a home counts
    own = [plots[i] for i in np.flatnonzero(lived)]; mine = STRtree(own); size = shapely.area(own); roads = STRtree(tar)
    blocks = collections.defaultdict(list)
    for p in own: blocks[int(p.centroid.x // 1000), int(p.centroid.y // 1000)].append(p.exterior)
    pieces = set()
    for rings in blocks.values():
        for l in shapely.get_parts(shapely.unary_union(rings, grid_size=.05)):
            c = [tuple(np.round(q, 2)) for q in l.coords]
            for a, b in zip(c, c[1:]):
                if a != b: pieces.add((min(a, b), max(a, b)))
    pieces = [p for p in pieces if math.dist(*p) > .1]; P = np.array(pieces); mid = P.mean(1); d = P[:, 1] - P[:, 0]; d /= np.hypot(d[:, 0], d[:, 1])[:, None]; n = np.column_stack((-d[:, 1], d[:, 0]))
    side = []
    for e in (-1, 1):
        at = np.full(len(P), -1); i, k = mine.query(shapely.points(mid + n * e * .35), predicate='intersects')
        for a, b in zip(i, k):
            if at[a] < 0 or size[b] < size[at[a]]: at[a] = b
        side.append(at)
    both = (side[0] >= 0) & (side[1] >= 0) & (side[0] != side[1]); one = (side[0] >= 0) ^ (side[1] >= 0)
    # out of the plot of a home: is that the street, or the pavement in front of it?
    out = np.where((side[0] >= 0)[:, None], n, -n)
    front = np.zeros(len(P), bool); i, _ = roads.query(shapely.linestrings(np.stack((mid, mid + out * 9), 1)), predicate='intersects'); front[i] = True
    # a strip narrower than a path between two gardens has a wall on one side only
    rest = np.flatnonzero(one & ~front); other = STRtree(shapely.linestrings(P[rest])); far = mid + out * STRIP
    i, k = other.query(shapely.linestrings(np.stack((mid[rest] + out[rest] * .04, far[rest]), 1)), predicate='intersects')
    twin = np.zeros(len(P), bool); same = np.abs((d[rest[i]] * d[rest[k]]).sum(1)) > .97; twin[rest[i[same]]] = True
    keep = both | one & ~front & ~(twin & ((out[:, 0] > .01) | (np.abs(out[:, 0]) <= .01) & (out[:, 1] > 0)))
    print(both.sum(), 'stretches between two homes,', (one & ~front).sum(), 'between a home and something else,', (one & front).sum(), 'along a street left out', flush=True)
    merged = shapely.get_parts(shapely.line_merge(shapely.multilinestrings([p for p, k in zip(pieces, keep) if k])))
    return [l.simplify(.12) for l in merged if l.length > 1]


def write(found):
    """Each square is a string: for a line the number of its points in one sign, then x and z in decimetres in two signs each, the first
    from the corner of the square and halved, the others from the point before with 2048 in the middle."""
    n2 = lambda v: SIGNS[int(v) >> 6] + SIGNS[int(v) & 63]
    def split(c):  # no step longer than two signs can hold, and no line with more than 60 points
        out = [c[0]]
        for a, b in zip(c, c[1:]):
            n = math.ceil(max(abs(b[0] - a[0]), abs(b[1] - a[1])) / 2000)
            out += [(round(a[0] + (b[0] - a[0]) * k / n), round(a[1] + (b[1] - a[1]) * k / n)) for k in range(1, n + 1)]
        return [out[i:i + 60] for i in range(0, max(1, len(out) - 1), 59)]
    at = collections.defaultdict(list); total = 0
    for l in sorted(found, key=lambda l: l.coords[0]):
        c = [(round(x * 5) * 2, round(z * 5) * 2) for x, z in l.coords]; c = [q for i, q in enumerate(c) if not i or q != c[i - 1]]
        if len(c) < 2: continue
        total += l.length
        for c in split(c):
            c[0] = c[0][0] // 2 * 2, c[0][1] // 2 * 2; i, j = c[0][0] // (SIZE * 10), c[0][1] // (SIZE * 10)
            at[i, j].append(SIGNS[len(c)] + n2((c[0][0] - i * SIZE * 10) // 2) + n2((c[0][1] - j * SIZE * 10) // 2) + ''.join(n2(a - p + 2048) + n2(b - q + 2048) for (a, b), (p, q) in zip(c[1:], c)))
    with open(os.path.join(CITY, 'plot-lines.js'), 'w') as f:
        f.write('// Written by tools/plot_lines.py: where the plots of homes meet, from the Land Parcels of the City of Cape Town, used with thanks.\n// How to read a square is in city/plot-walls.js.\nCITY.plotLines={\n')
        f.write(',\n'.join(f'"{i}_{j}":"{"".join(at[i, j])}"' for i, j in sorted(at)) + '}\n')
    print(len(found), 'lines,', round(total / 1000), 'km,', os.path.getsize(os.path.join(CITY, 'plot-lines.js')) // 1024, 'KB')


if __name__ == '__main__':
    houses = homes(); print(len(houses), 'homes', flush=True)
    download([lonlat(h.centroid.x, h.centroid.y) for h in houses])
    write(lines(parcels(), houses, streets()))
