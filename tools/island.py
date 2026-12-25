"""The outline of the whole map: an island. In the west and north it has the real coast. Everywhere else the sea
begins where the map ends, behind the last streets that are part of it.

    python tools/island.py            # writes city/island.js

Sources: Overture Maps (OpenStreetMap contributors, ODbL) for the coast, Copernicus GLO-30 for the heights.
World axes are metres east and south of 18.385 E, 33.916 S, as in tools/city.py.
"""
import base64, json, os
import numpy as np, shapely
from shapely import Polygon
from shapely.geometry import shape
import city, green_point as gp
from green_point import polys, world

CACHE = os.environ.get('ISLAND_CACHE', '/tmp/island')
BBOX = (18.285, -34.085, 18.52, -33.96)  # what is fetched south of Camps Bay. tools/city.py has the rest
# Where the sea takes the place of land, clockwise from the mouth of the Black River (Salt River there) to Chapman's Peak
# Drive. The M5 is the coast road of the east: the land ends in a beach beside it, and from the N2 to Klipfontein Road
# that is the bank of the Black River. In the south De Waal Road, Allen Way, Roscommon Road, Bergvliet Road and Firgrove Way
# do the same, from the M5 to Constantia. No street goes on past these, so that none ends in the sea. Left out are Milnerton, Athlone, Lansdowne, Ottery, Heathfield, Bergvliet and Tokai.
CUT = [(8040, -930), (8140, -810), (8290, -690), (8500, -290), (8570, -160), (8720, -180), (8920, -180), (9080, -70), (9110, 120), (9020, 330), (8900, 560), (8770, 760),
       (8690, 950), (8710, 1150), (8820, 1330), (8930, 1550), (8970, 1900), (9060, 2060), (9190, 2250), (9290, 2480), (9320, 2750), (9380, 2900), (9580, 2990), (9760, 3160),
       (9820, 3350), (9800, 3560), (9760, 3760), (9850, 3980), (10060, 4180), (10240, 4370), (10330, 4560), (10390, 4720), (10460, 4890), (10440, 5060), (10410, 5300), (10390, 5500),
       (10350, 5700), (10300, 5900), (10210, 6300), (10150, 6600), (10030, 6900), (9960, 7100), (9940, 7400), (9940, 7700), (9990, 7900), (10000, 8080), (9940, 8300), (9950, 8600),
       (9970, 9000), (9960, 9200), (9890, 9420), (9740, 9660), (9520, 9870), (9350, 10030), (9290, 10200), (9290, 10600), (9330, 10800), (9360, 11100), (9420, 11300), (9520, 11600),
       (9620, 11900), (9750, 12200), (9840, 12450), (9930, 12700), (10030, 12950), (10060, 13300), (10020, 13530), (9880, 13670), (9620, 13720), (9440, 13880), (9320, 14080), (9140, 14230),
       (8960, 14330), (8780, 14440), (8560, 14490), (8340, 14400), (8100, 14400), (7880, 14370), (7680, 14290), (7480, 14220), (7200, 14180), (6900, 14110), (6620, 14060), (6380, 13980), (6120, 14000),
       (5820, 14080), (5610, 14180), (5520, 14330), (5440, 14500), (5290, 14640), (5080, 14690), (4500, 14720), (3900, 14750), (3550, 14790), (3100, 14860), (2600, 14950), (1800, 15300), (1300, 16100), (500, 16800), (-500, 16950), (-1700, 16700)]
SEA = [(-9000, 16700), (-9000, -9000), (8040, -9000)]


def rows(kind, caches=(CACHE, '/tmp/city', '/tmp/city2', '/tmp/city3', '/tmp/city4')):
    out = {}
    for c in caches:
        path = f'{c}/{kind}.json'
        for r in json.load(open(path)) if os.path.exists(path) else []: out.setdefault(r.get('id') or str(r['g'])[:200], r)
    return list(out.values())


def shore():
    """CUT, broken up into coves and points."""
    line = shapely.LineString(CUT); l = line.length
    s = np.arange(0, l, 25); wave = sum(a * np.sin(s / w * 2 * np.pi + p) for a, w, p in ((20, 1130, 1), (13, 470, 4), (8, 210, 2), (4, 96, 5))) * np.clip(np.minimum(s, l - s) / 300, 0, 1)
    out = []
    for d, off in zip(s, wave):
        p, q = line.interpolate(d), line.interpolate(d + 1); u, v = q.x - p.x, q.y - p.y; k = np.hypot(u, v) or 1
        out.append((p.x - v / k * off, p.y + u / k * off))
    return [*out, CUT[-1]]


def outline():
    """The island as one polygon, and the islets off its real coast."""
    sea = shapely.union_all([world(shape(r['g'])).buffer(0) for r in rows('water') if r['class'] == 'ocean'])
    main, *rest = sorted(polys(Polygon([*shore(), *SEA]).buffer(0).difference(sea)), key=lambda p: -p.area)
    return Polygon(main.exterior), [Polygon(p.exterior) for p in rest if p.area > 400]


# ------------------------------------------------------------------ the ground
HX, HZ, HC, HW, HN = -7440, -2500, 14, 1321, 1415   # the grid of the whole map, as in city/start.js and index.html
OX, OW, ON = 430, 790, 740                          # the part of it that city/land.js has: its first column, its size
TOP = 1200.                                         # a limit that changes nothing


def bare(X, Z):
    """Ground height in metres above the sea. The satellite saw the roofs, so the mean height of the buildings is taken off again."""
    import rasterio
    from rasterio.features import rasterize
    from scipy.ndimage import gaussian_filter, map_coordinates
    path = f'{CACHE}/dem.npz'
    if not os.path.exists(path):
        if os.environ.get('SSL_CERT_FILE'): os.environ.setdefault('CURL_CA_BUNDLE', os.environ['SSL_CERT_FILE'])
        part = []
        for name, lo, hi in (('S34', -34.0, -33.87), ('S35', -34.095, -34.0)):  # the two sheets meet at 34 south
            with rasterio.open('/vsicurl/' + city.DEM.replace('S34', name)) as d:
                w = d.window(18.27, lo, 18.53, hi).round_offsets().round_lengths(); part.append((d.read(1, window=w), np.array(d.window_transform(w))[:6]))
        np.savez(path, a=np.vstack([p[0] for p in part]), t=part[0][1])
    f = np.load(path); a, t = f['a'].astype(float), f['t']
    g, x0, z0 = 7, -7600, -2600
    homes = [(world(shape(r['g'])).buffer(0), min(30, r.get('height') or (r.get('num_floors') or 1.2) * 3.4 + 1)) for r in rows('building')]
    roofs = gaussian_filter(rasterize([h for h in homes if not h[0].is_empty], out_shape=(2900, 2700), transform=rasterio.Affine(g, 0, x0, 0, g, z0)).astype(float), 2.5)
    j, i = np.mgrid[:a.shape[0], :a.shape[1]]
    x, z = (t[2] + (i + .5) * t[0] - 18.385) * 92400, -(t[5] + (j + .5) * t[4] + 33.916) * 110920
    a -= .8 * map_coordinates(roofs, [(z - z0) / g - .5, (x - x0) / g - .5], order=1)
    town = np.clip(map_coordinates(gaussian_filter(roofs, 12), [(z - z0) / g - .5, (x - x0) / g - .5], order=1) / .5, 0, 1)
    a = gaussian_filter(a, .5) * (1 - town) + gaussian_filter(a, 1.3) * town  # rock stays sharp, suburbs are smoothed
    return map_coordinates(a, [(-33.916 - Z / 110920 - t[5]) / t[4] - .5, (18.385 + X / 92400 - t[2]) / t[0] - .5], order=3, mode='nearest')


def ground():
    """Heights for the whole grid, in the game's metres. Where city/land.js has its own they are only an upper limit."""
    X, Z = np.meshgrid(HX + HC * np.arange(HW), HZ + HC * np.arange(HN)); P = shapely.points(X, Z)
    reach = lambda ls: shapely.STRtree([shapely.LineString(q) for l in ls for q in zip(l.coords, l.coords[1:])]).query_nearest(P.ravel(), return_distance=True, all_matches=False)[1].reshape(X.shape)
    main, isles = outline(); land = shapely.union_all([main, *isles]); shapely.prepare(land); dry = shapely.contains(land, P)
    cut = shapely.LineString(shore()); d = reach([p.exterior for p in polys(land)]); c = reach([cut])
    H = np.maximum(.3, bare(X, Z)) * np.clip(d / 20, 0, 1)
    limit = 1 + .05 * c + (c / 60) ** 2  # the ground runs down to the new shore: gently at first, and a mountain ends in a steep flank
    game = lambda h: h - 5.9 + 1.9 * np.clip(1 - h / 12, 0, 1)  # the sea of the game lies 3.6 m below the promenade
    H = np.where(dry, game(np.minimum(H, limit)), game(np.maximum(-20, -d / 10)))
    beyond = Polygon([*shore(), (-1700, 30000), (30000, 30000), (30000, -9000), (8040, -9000)]).buffer(0); shapely.prepare(beyond); out = shapely.contains(beyond, P)
    old = (slice(0, ON), slice(OX, OX + OW))
    H[old] = np.where(out, H, np.where(c < 900, game(limit), TOP))[old]
    return H


# Open ground without streets where one can walk: Table Mountain and Devil's Peak, from Tafelberg Road to the far side of the top
WALKS = {'tafelberg': [(1100, 3060), (1500, 3250), (1900, 3600), (2300, 3900), (2700, 4150), (3000, 4300), (3500, 4300), (3900, 4100), (4200, 3600), (4750, 3300), (5150, 3650), (5500, 4000),
                       (5500, 4400), (4900, 4900), (4400, 5150), (4300, 5400), (4330, 6000), (4180, 6400), (3900, 6640), (3400, 6600), (2600, 6560), (1400, 6560), (1250, 6300), (1300, 5700),
                       (1180, 5200), (1190, 4500), (1120, 4000), (1120, 3500)]}


def joined(H):
    """What the areas of ISLAND in tools/city.py need: level streets across the slopes, and the drivable edge round them.
    Returns the heights, the points inside the window of city/land.js that differ from it, and the changed part of its edge."""
    land = json.loads(open(os.path.join(city.OUT, 'land.js')).read()[len('CITY.land='):])
    areas = [json.loads(open(f'{city.OUT}/{k}.js', encoding='utf8').read()[10:-2]) for k in city.ISLAND if os.path.exists(f'{city.OUT}/{k}.js')]
    walks = [Polygon(r).buffer(0) for k, r in WALKS.items() if any(a['name'] == k for a in areas)]
    X, Z = np.meshgrid(HX + HC * np.arange(HW), HZ + HC * np.arange(HN)); n = land['n']; old = (slice(0, n), slice(OX, OX + land['w']))
    known = np.frombuffer(base64.b64decode(land['h']), '<u2').reshape(n, land['w']) / 20 - 20; share = np.frombuffer(base64.b64decode(land['s']), 'u1').reshape(known.shape)
    real = H.copy(); real[old] = np.minimum(real[old], known); before = real.copy()
    real = city.benches(real, [r for a in areas for r in a['R'] if r[1] < 9], X, Z, 3, (HX, HZ))
    real = city.benches(real, [r for a in areas for r in a['R'] if r[1] >= 9], X, Z, 10, (HX, HZ))  # main roads climb evenly
    out = np.ones(H.shape, bool); out[old] = False; H = np.where(out, real, H)
    j, i = np.nonzero(~out & (np.abs(real - before) > .02)); own = [[int(b * HW + a), round(float(real[b, a]), 2)] for a, b in zip(i, j) if share[b, a - OX] == 255]
    # the edge: the older line and the chord between its ends make a ring, which grows by the new areas. Kept are the stretches that change
    e = [tuple(p) for p in land['edge']]; extra = [*[Polygon(a['limit']).buffer(0) for a in areas], *walks]
    if not extra: return H, own, []
    whole = city.closed(shapely.union_all([Polygon(e).buffer(0), *extra]), 14); grown = shapely.union_all(extra); shapely.prepare(grown)
    c = list(Polygon(max(polys(whole), key=lambda p: p.area).exterior).exterior.coords[:-1]); rim = shapely.LinearRing(c); at = lambda p: rim.project(shapely.Point(p))
    kept = [k for k, p in enumerate(e) if rim.distance(shapely.Point(p)) < .5 and grown.distance(shapely.Point(p)) > 1]
    step = [(at(e[b]) - at(e[a])) % rim.length for a, b in zip(kept, kept[1:])]; ahead = sum(s < rim.length / 2 for s in step) > len(step) / 2  # does the ring run the way the line does?
    edge, full = [], shapely.LineString([*c, *c, c[0]])
    for a, b in zip(kept, kept[1:]):
        if grown.distance(shapely.LineString(e[a:b + 1])) > 1: continue
        p, q = (at(e[a]), at(e[b])) if ahead else (at(e[b]), at(e[a])); way = list(city.substring(full, p, q if q > p else q + rim.length).simplify(.8).coords)
        edge.append([[round(x, 1), round(z, 1)] for x, z in (way if ahead else way[::-1])])
    return H, own, edge


def squeezed(H):
    """A byte for each point: how far it is off the plane through three neighbours, in steps of 5 cm, plus 128. 0 is followed by
    the two bytes of a larger step, and 255 by the number of points that lie on the plane."""
    q = np.round((H + 30) * 20).astype(np.int64); p = np.zeros((q.shape[0] + 1, q.shape[1] + 1), np.int64); p[1:, 1:] = q
    r = (q - p[:-1, 1:] - p[1:, :-1] + p[:-1, :-1]).ravel(); out, k, n = bytearray(), 0, len(r)
    while k < n:
        v = int(r[k])
        if v == 0:
            e = k
            while e < n and e - k < 255 and r[e] == 0: e += 1
            out += bytes((255, e - k)) if e - k > 1 else b'\x80'; k = e; continue
        if -127 <= v <= 126: out.append(v + 128)
        else: w = v + 32768; assert 0 <= w < 65536; out += bytes((0, w & 255, w >> 8))
        k += 1
    return bytes(out)


def dry(main):
    """The hole in the sheet of open sea. Along the older coasts and round the harbour, which has water of its own, it follows them
    exactly. Elsewhere the sheet runs on 30 m under the beach, so that the waterline is where the ground rises out of it."""
    table = lambda f, a: json.JSONDecoder().raw_decode((s := open(os.path.join(city.OUT, f)).read())[s.index(a) + len(a):])[0]
    first = [tuple(p) for p in table('../index.html', '"C":') if p[0] < 2560]; coast = [tuple(p) for p in table('land.js', '"coast":')]
    harbour = shapely.union_all([Polygon(p[0]).buffer(.05) for p in table('harbour-data.js', '"sea":')])
    known = shapely.union_all([shapely.LineString(first + coast).buffer(60), shapely.box(2560, -2700, 8040, 508)])
    town = Polygon([(2560, -1872), *first, *coast, (0, 5440), (2560, 5440)]).buffer(0)
    fjord = main.difference(harbour.buffer(5))
    hole = shapely.union_all([main.buffer(-30).difference(known), main.intersection(known.buffer(40)).difference(shapely.LineString(first + coast).buffer(61)), town, harbour, fjord.intersection(shapely.box(2560, -2700, 8040, 508))])
    return Polygon(max(polys(hole.buffer(.6).buffer(-.6)), key=lambda p: p.area).exterior)


if __name__ == '__main__':
    main, isles = outline(); (H, own, edge) = joined(ground()); b = squeezed(H)
    ring = lambda p, t: [[round(x, 1), round(z, 1)] for x, z in p.simplify(t).exterior.coords[:-1]]
    data = dict(x=HX, z=HZ, w=HW, n=HN, h=base64.b64encode(b).decode(), ring=ring(main, 1.5), isles=[ring(p, 1.5) for p in isles], dry=ring(dry(main), .15), own=own, edge=edge)
    path = os.path.join(city.OUT, 'island.js')
    open(path, 'w').write('CITY.island=' + json.dumps(data, separators=(',', ':')) + '\n')
    print('island', round(main.area / 1e6, 1), 'square km, coast', round(main.length / 1000, 1), 'km, highest', round(H[H < 1100].max()), 'm, city/island.js', os.path.getsize(path) // 1000, 'kB')
