"""The rivers and streams of the map: open channels cut into the ground, with a bridge wherever a street or path crosses.

    python tools/rivers.py              # the whole map
    python tools/rivers.py east         # only an area that was added later, after tools/area_land.py east

Writes city/rivers.js, which city/water.js draws, and takes the channels out of the ground of the
squares. The courses are OpenStreetMap's, from the same Overture files as tools/city.py. How wide and deep each stretch is,
and whether it runs between walls or grass banks, is judged from aerial pictures and street photographs (REACHES).
Run it after `tools/city.py <area>` and before `tools/city.py join`, which lays the valleys along the same courses.
An area of the island has no join: there it comes after tools/area_land.py and tools/hand_over.py, and again each time the
area is built. What the rivers of the other areas look like stays as it is. A wide river reaches the sea through a gap in
the beach, which is in MOUTHS of tools/area_land.py or comes from tools/seafront.py.
"""
import json, math, os, sys
import numpy as np, shapely
from shapely import LineString, Point, Polygon, STRtree, box
from shapely.ops import substring

STEP = 5  # metres between two cross-sections
GRASS, WALL, WEIRS, PARK_STEP = 0, 1, 2, 2.5
# (name or None, box it applies in, width of the water, depth below the banks, kind). The first that fits counts.
REACHES = [
    ('Liesbeeck River', box(6290, 7060, 6500, 7200), 5.6, 1.7, WEIRS),  # through Paradise Park, between walls and over low weirs
    ('Liesbeeck River', box(4000, 7060, 6330, 8200), 3.6, 1.3, GRASS),  # Bishopscourt
    ('Liesbeeck River', box(6400, 6120, 7480, 7150), 4.6, 1.6, GRASS),  # Newlands
    ('Liesbeeck River', box(7400, 5030, 8000, 6170), 5, 1.9, GRASS),
    ('Liesbeeck River', box(7800, 4230, 8400, 5070), 6, 2, WALL),  # the canal along Liesbeek Parkway
    ('Liesbeeck River', box(8300, 3530, 8600, 4250), 7, 2, WALL),
    ('Liesbeeck River', box(8450, 3055, 8650, 3545), 11, 1.9, WALL),  # beside Gloucester Road
    ('Liesbeeck River', box(8350, 2200, 8650, 3070), 9, 1.8, GRASS),  # the wetland at Observatory
    ('Liesbeeck River', None, 12, 1.6, GRASS), ('Liesbeeck Canal', None, 14, 1.7, GRASS),
    ('Salt River', box(8560, 1461, 8700, 1600), 30, 4.5, GRASS),  # up to the bridge of Voortrekker Road
    ('Salt River', None, 30, 6, WALL), ('Black River', box(8600, 1500, 9900, 3900), 30, 4.5, GRASS),  # both lie as low as the sea, 3.6 m below the streets
    ('Black River', None, 4, 1.6, WALL), ('Kromboom River', None, 3.4, 1.4, WALL),
    ('Blinkwater', None, 1.8, 1.2, GRASS), ('Newlands Stream', None, 1.6, 1.2, GRASS), ('Camps Bay Stream', None, 1.6, 1.2, GRASS),
    (None, box(6000, 100, 8400, 1300), 3.4, 1.4, WALL),  # storm drains between the railway and the freeway
    (None, None, 1.3, 1, GRASS)]
LEVEL = (.8, .6, .8)  # how far below its banks the water stands, as a part of the depth. The same numbers are in city/water.js
FALL = 400  # over how many metres a stream comes down to the level of a river it runs into
COAST_ROAD = {'east': ('Black River Parkway', 'Kromboom Parkway')}  # beyond these is the beach that ends the map
ARMS = {'east': [box(9150, 2850, 9900, 3900), box(8940, 2150, 9200, 2330)]}  # but here the Black River is an arm of the sea
# Where the coast of the game is not the real one: how a river ends instead, from the sea inland. The last point lies on its real course, and
# what the map has of it for a mile before that is left out. Here the arm that would run along the new beach goes straight out through the bay
MOVED = {'Black River': [(9427, 3556), (9417, 3526), (9405, 3492), (9392, 3462), (9378.4, 3435)]}
BURIED = 100  # a longer tunnel than this shows nothing. A shorter one is a culvert that the water is seen to run into
# Paradise Park: OpenStreetMap has the lawn north of the river. The bank on the other side and the paths are drawn from aerial pictures
PARK_SOUTH = [(6352, 7145), (6391, 7103), (6399, 7099), (6420, 7096), (6446, 7112), (6476, 7112), (6478, 7124), (6440, 7142), (6412, 7150), (6381, 7159), (6361, 7143)]
PARK_PATHS = [(5, 2.2, [(6384, 7100), (6395, 7112)]), (5, 2.4, [(6340, 7133), (6349, 7125), (6361, 7119), (6374, 7111), (6385, 7101), (6390, 7096), (6392, 7086), (6388, 7078)]), (6, 3, [(6394, 7111), (6401, 7106), (6410, 7103.5), (6419, 7105), (6428, 7112), (6437, 7120), (6446, 7124)])]
PARK_BRIDGE = [(6385, 7101), (6394, 7111)]
OWN_RAILS = [(6608.7, 7000.9)]  # footbridges that are drawn by hand, here the one in city/thibault-bridge.js. They get no rails from here
BY_HAND = [(2675, 2555.7)]  # courses that are drawn by hand, here the overflow of the Molteno Reservoir in city/molteno.js


def moved(name, all_):
    if name not in MOVED: return all_
    new = MOVED[name]; q = Point(new[-1]); l = min(all_, key=q.distance); s = l.project(q)
    return [k for k in all_ if k is not l] + [k for k in (substring(l, 0, max(0, s - 1609)), LineString([*new[:-1], *substring(l, s, l.length).coords])) if k.length > 1]


def courses(gp, world, shape):
    """Every open stretch as (name, kind, width, depth, line running downstream, its culverts)."""
    from city import lines
    groups = {}
    for x in gp.fetch('base', 'water'):
        if x['subtype'] not in ('stream', 'river', 'canal') or 'String' not in x['g']['type']: continue
        tags = dict(x.get('source_tags') or []); l = world(shape(x['g'])); hidden = tags.get('tunnel') in ('yes', 'culvert')
        if x['class'] == 'canal' and l.bounds[1] < 0 or hidden and l.length > BURIED: continue
        groups.setdefault((x.get('names') or {}).get('primary'), []).append((l, hidden))
    out = []
    for name, parts in groups.items():
        culverts = shapely.union_all([l.buffer(9, cap_style='flat') for l, hidden in parts if hidden] or [Polygon()])
        for l in moved(name, lines(shapely.line_merge(shapely.multilinestrings([l for l, _ in parts]), directed=True))):
            if l.length < 12: continue
            cuts = [0, l.length]; kinds = []
            at = lambda s: next(r for r in REACHES if r[0] in (None, name) and (r[1] is None or r[1].contains(l.interpolate(s))))
            kinds = [at(s) for s in np.arange(0, l.length, 2)]; start = 0
            for i in range(1, len(kinds) + 1):  # one row for each stretch of the same make, meeting at a shared end
                if i == len(kinds) or kinds[i] is not kinds[start]:
                    end = l.length if i == len(kinds) else i * 2
                    _, _, w, d, kind = kinds[start]; out.append((name or '', kind, w, d, substring(l, start * 2, end), culverts)); start = i
    return out


def smooth(l, r):
    """A wide river has no corners. Each point becomes the middle of the stretch up to r metres either way."""
    n = max(2, round(l.length / 2)); P = np.array([l.interpolate(l.length * i / n).coords[0] for i in range(n + 1)]); k = round(r / 2)
    return LineString([P[i - m:i + m + 1].mean(0) for i in range(n + 1) for m in [min(i, n - i, k)]])


def without(row, region):
    """A river that is there already, without the part that runs through `region`."""
    P = row[3]; l = LineString([q[:2] for q in P]); s = [0, *np.cumsum([math.dist(a[:2], b[:2]) for a, b in zip(P, P[1:])])]
    if not l.intersects(region): return [row]
    at = lambda t: [round(float(np.interp(t, s, [q[k] for q in P])), 1) for k in range(5)]; out = []
    for p in shapely.get_parts(shapely.line_merge(l.difference(region))):
        a, b = sorted((l.project(Point(p.coords[0])), l.project(Point(p.coords[-1]))))
        if b - a > 5: out.append([*row[:3], [at(a), *[q for q, t in zip(P, s) if a + .5 < t < b - .5], at(b)], *row[4:]])
    return out


def across(rail, paths):
    """The parts of a footbridge's rail that run beside its path. What stands across the path, at the ends, would shut the bridge."""
    out, now = [], []
    for a, b in zip(rail, rail[1:]):
        m = Point((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); l = min(paths, key=m.distance, default=None); shut = False
        if l is not None and m.distance(l) < 1:
            s = l.project(m); p, q = l.interpolate(max(0, s - .3)), l.interpolate(min(l.length, s + .3)); u, v = (q.x - p.x, q.y - p.y), (b[0] - a[0], b[1] - a[1])
            shut = abs(u[0] * v[0] + u[1] * v[1]) < .7 * math.hypot(*u) * math.hypot(*v)
        if shut: now = []
        elif now: now.append(b)
        else: now = [a, b]; out.append(now)
    return out


def valley(H, rows, X, Z, sample, zone):
    """The 30 m height model smears the bed of a small river, so that it seems to run uphill in places. Here the ground along
    each course is brought to a level that only falls, and the land beside it follows, less and less up to 60 m away. `zone` is the part of the country that the game shows."""
    H = H.copy(); near = {}; zone = zone.buffer(60); shapely.prepare(zone)
    for name, kind, w, d, l, _ in rows:
        s = np.arange(0, l.length, 8); q = shapely.get_coordinates(l.interpolate(s)); g = np.array([sample(H, *p) for p in q])
        level = -_rising(-g)
        for (x, z), c in zip(q, np.clip(level - g, -4, 4)):
            if not zone.contains(Point(x, z)): continue
            i, j = round((x - X[0, 0]) / 14), round((z - Z[0, 0]) / 14)
            for a in range(max(0, i - 5), min(H.shape[1], i + 6)):
                for b in range(max(0, j - 5), min(H.shape[0], j + 6)):
                    t = np.clip((math.hypot(X[b, a] - x, Z[b, a] - z) - 14) / 46, 0, 1); k = math.exp(-((X[b, a] - x) ** 2 + (Z[b, a] - z) ** 2) / 300) + 1e-9
                    e = near.setdefault((b, a), [0, 0, 1]); e[0] += k * c; e[1] += k; e[2] = min(e[2], t * t * (3 - 2 * t))
    for (b, a), (c, k, t) in near.items(): H[b, a] += c / k * (1 - t)
    print('valleys', len(near), 'grid points, moved', round(min(e[0] / e[1] for e in near.values()), 1), 'to', round(max(e[0] / e[1] for e in near.values()), 1), 'm')
    return H


def _rising(y):
    """The closest row of numbers that never falls."""
    out = []
    for v in y:
        out.append([v, 1])
        while len(out) > 1 and out[-2][0] > out[-1][0]: b, m = out.pop(); a, n = out.pop(); out.append([(a * n + b * m) / (n + m), n + m])
    return np.concatenate([[v] * n for v, n in out])


def beyond(area, roads):
    """What lies on the sea side of a coast road that runs from north to south. East of the M5 is only beach: a river that comes from there begins under the road."""
    way = shapely.union_all([LineString(p) for n, w, p, *_ in area['R'] if n in roads] + [LineString(p) for w, p in area['decks']]); a, b, c, d = way.bounds; edge = []
    for z in np.arange(b, d, 10):
        x = max((g.bounds[2] for n, w, p, *_ in area['R'] if n in roads for g in [LineString(p).intersection(LineString([(a - 1, z), (c + 1, z)]))] if not g.is_empty), default=None)
        if x is not None: edge.append((x + 8, z))
    return Polygon([(edge[0][0] + 3000, edge[0][1]), *edge, (edge[-1][0] + 3000, edge[-1][1])]).buffer(0)


def main(*only):
    """All rivers, or only those of the areas named, which were added later: the squares and the rivers of the others stay as they are."""
    import area_land, city, seafront
    from city import AREAS, OUT, gp, lines, pts, polys, rails, shape, world
    areas = [json.loads(open(f'{OUT}/{k}.js', encoding='utf8').read()[10:-2]) for k in AREAS if os.path.exists(f'{OUT}/{k}.js')]
    whole = lambda some: shapely.union_all([Polygon(p).buffer(0) for a in some for p in a['scene']]).buffer(-1)
    scene, kept = whole(areas), dict(rows=[], lids=[], sides=[], mouths=[])
    if only:
        city.CACHE, gp.BBOX = city.NORTH.get(only[0], (city.ISLAND_CACHE, city.ISLAND_BBOX)); gp.CACHE = city.CACHE
        scene = scene.difference(whole([a for a in areas if a['name'] not in only]))
        for a in areas:
            if a['name'] in only and a['name'] in COAST_ROAD: scene = scene.difference(beyond(a, COAST_ROAD[a['name']]).difference(shapely.union_all(ARMS.get(a['name'], []))))
            if a['name'] in only: scene = scene.difference(seafront.open_beach(a['name']))  # there a river runs out through the gap that tools/area_land.py digs
        old = json.loads(open(f'{OUT}/rivers.js', encoding='utf8').read()[12:]); ours = shapely.union_all([scene, *[seafront.open_beach(k) for k in only]]); shapely.prepare(scene); shapely.prepare(ours)
        kept = dict(rows=[p for r in old['rows'] for p in without(r, ours)], lids=[[how, pts(p.exterior.coords)[:-1]] for how, q in old['lids'] for p in polys(Polygon(q).buffer(0).difference(ours)) if p.area > .3],
                    sides=[[how, pts(l.coords)] for how, q in old['sides'] for l in lines(LineString(q).difference(ours)) if l.length > .3])
        kept['mouths'] = [m for m in old.get('mouths', []) if not any(LineString(m[1]).intersects(LineString(l).buffer(1)) for k in only for _, l in area_land.mouths(k)) and not any(LineString(m[1]).intersects(seafront.open_beach(k)) for k in only)]
    folder = {(a['name'], i, j): f"{OUT}/{a['name']}/{i}_{j}.js" for a in areas for i, j in a['tiles'] if not only or scene.intersects(box(i * 500 - 60, j * 500 - 60, i * 500 + 560, j * 500 + 560))}; tiles = {}
    for k, f in folder.items():
        text = open(f, encoding='utf8').read(); at = text.index('{'); data, end = json.JSONDecoder().raw_decode(text, at); tiles[k] = [f, text[:at], data, text[end:], False]
    if only:  # bridges, weirs and trees in the middle of a river that Google took for small houses
        wet = shapely.union_all([l for *_, l, _ in courses(gp, world, shape)]); shapely.prepare(wet)
        for (k, *_), t in tiles.items():
            stay = [b for b in t[2]['B'] if k not in only or b[3] or b[1] > 100 or len(b[2]) < 3 or not wet.intersects(Polygon(b[2]).buffer(0))]
            if len(stay) < len(t[2]['B']): print('not a house', [[round(v) for v in b[2][0]] for b in t[2]['B'] if b not in stay]); t[2]['B'] = stay; t[4] = True
    homes = [Polygon(b[2]).buffer(0) for t in tiles.values() for b in t[2]['B'] if len(b[2]) > 2 and b[5] != 'roof']; ht = STRtree(homes)
    pave = lambda w: 3 if w >= 10 else 2.2 if w >= 7 else 1.5 if w >= 5 else .5
    streets = [LineString(p).buffer(w / 2 + pave(w) - .05, cap_style='flat') for a in areas for _, w, p, *_ in a['R'] if len(p) > 1]
    tracks = [{**x, 'w': world(shape(x['g']))} for x in gp.fetch('transportation', 'segment') if x['subtype'] == 'rail']
    streets += [l.buffer(3.4, cap_style='flat') for l in rails({'segment': tracks})]
    road = shapely.union_all(streets); shapely.prepare(road); edge = STRtree([l for p in polys(road) for r in (p.exterior, *p.interiors) for a, b in zip(r.coords, r.coords[1:]) for l in [LineString([a, b])]])
    paths = [LineString(p) for a in areas for _, w, p in a['P'] if len(p) > 1] + [LineString(PARK_BRIDGE)]; pt = STRtree(paths)

    rows, holes, lids, sides, stat = [], [], [], [], [0, 0, 0]
    found = [(name, kind, w, depth, l, culverts) for name, kind, w, depth, whole, culverts in courses(gp, world, shape) for l in lines((smooth(whole, w * .7) if w >= 10 else whole).intersection(scene)) if l.length >= 12 and not any(l.distance(Point(q)) < 3 for q in BY_HAND)]
    for name, kind, w, depth, l, culverts in found:
        into = max([d * LEVEL[k] for n, k, v, d, o, _ in found if o is not l and o.distance(Point(l.coords[-1])) < 3], default=0) - depth * LEVEL[kind]; fall = min(FALL, l.length) if into > .3 else 0
        half, step = w / 2, PARK_STEP if kind == WEIRS else STEP; n = max(2, round(l.length / step)); P, left, right = [], [], []
        for i in range(n + 1):
            s = l.length * i / n; q, a, b = l.interpolate(s), l.interpolate(max(0, s - 2)), l.interpolate(min(l.length, s + 2)); L = math.dist(a.coords[0], b.coords[0]) or 1
            nx, nz = -(b.y - a.y) / L, (b.x - a.x) / L; reach = []; inside = road.contains(q)
            for e in (1, -1):  # the bank is as wide as a house or a street beside it lets it be
                most = half + (.35 if kind else 1.5 * (depth + (into / LEVEL[kind] * max(0, 1 - (l.length - s) / fall) if fall else 0))); ray = LineString([q, (q.x + e * nx * (most + .4), q.y + e * nz * (most + .4))])
                stop = [q.distance(homes[k].intersection(ray)) for k in ht.query(ray, predicate='intersects')]
                if not inside: stop += [q.distance(edge.geometries[k].intersection(ray)) for k in edge.query(ray, predicate='intersects')]
                m = max(.9, min([most, *[d - .3 for d in stop if d > 1]])); reach.append(round(m, 1))
            P.append([round(q.x, 1), round(q.y, 1), round(min(half, *[r - .3 for r in reach]), 1), *reach])
            left.append((q.x + nx * reach[0], q.y + nz * reach[0])); right.append((q.x - nx * reach[1], q.y - nz * reach[1]))
        hole = shapely.union_all([Polygon([left[i], left[i + 1], right[i + 1], right[i]]).buffer(.01) for i in range(n) if Polygon([left[i], left[i + 1], right[i + 1], right[i]]).is_valid] ).buffer(0)
        near = [homes[k] for k in ht.query(l, predicate='intersects')]
        if hole.difference(shapely.union_all([road, culverts])).area < 12: continue  # under a street all the way
        foot = [paths[k].intersection(l.buffer(w)).buffer(1.1, cap_style='flat') for k in pt.query(l, predicate='intersects')]
        foot = [p for p in foot if p.length and paths]
        walk = shapely.union_all(foot or [Polygon()]); hard = shapely.union_all([road.intersection(l.buffer(40)), culverts, *[h.buffer(.2) for h in near]])
        for solid, how in ((hard, 0), (walk.difference(hard), 1)):
            for p in polys(hole.intersection(solid)):
                if p.area < .3: continue
                lids.append([how, pts(p.simplify(.05).exterior.coords)[:-1]]); stat[how] += 1
                for r in lines(p.boundary.intersection(hole.buffer(-.02)).simplify(.05)):  # the free sides, where the ground ends in the air
                    if r.length <= .5 or how and any(p.distance(Point(q)) < 1 for q in OWN_RAILS): continue
                    rail = how == 1 and p.area > 6
                    sides += [[how if p.area > 6 else 2, q] for q in (across(pts(r.coords), [paths[k] for k in pt.query(p)]) if rail else [pts(r.coords)])]
        holes.append(hole.difference(shapely.union_all([hard, walk]))); rows.append([name, kind, depth, P, *([round(fall)] if fall else [])]); stat[2] += l.length
    gone = shapely.union_all(holes); shapely.prepare(gone)
    print(len(rows), 'stretches', round(stat[2] / 1000, 1), 'km, bridges and culverts', stat[0], 'footbridges', stat[1])

    # the ground of the squares --------------------------------------------
    old = shapely.union_all([world(shape(x['g'])).buffer(0) for x in gp.fetch('base', 'water') if 'Polygon' in x['g']['type'] and x['subtype'] in ('river', 'water') and x['class'] in ('river', 'water') and world(shape(x['g'])).intersects(gone) and world(shape(x['g'])).area < 3e5])
    park = shapely.union_all([Polygon(PARK_SOUTH), *[world(shape(x['g'])).buffer(0) for x in gp.fetch('base', 'land_use') if (x.get('names') or {}).get('primary') == 'Paradise Park']]).buffer(.3).difference(road)
    ways = [(k, LineString(p).buffer(w / 2, quad_segs=3)) for k, w, p in PARK_PATHS]; lanes = shapely.union_all([g for _, g in ways])
    paint = [(k, g.intersection(park)) for k, g in ways] + [(7, park.difference(lanes))]
    wide = gone.buffer(1.2); shapely.prepare(wide); changed = moved = 0
    for (name, i, j), t in tiles.items():
        cell = box(i * 500, j * 500, i * 500 + 500, j * 500 + 500); data = t[2]
        if not cell.intersects(gone.buffer(5)): continue
        here = gone.intersection(cell); extra = [(k, g.intersection(cell)) for k, g in paint] if name == 'south' and cell.intersects(park) else []
        wet = old.intersection(cell).difference(here); cut = shapely.union_all([here, *[g for _, g in extra]]); shapely.prepare(cut); more = {}
        for k, layer in enumerate(data['ground']):
            if not layer[1]: continue
            T = np.array(layer[0], float).reshape(-1, 2)[layer[1]].reshape(-1, 3, 2) / 10; tri = shapely.polygons(T)
            region = shapely.union_all([cut, wet]) if k == 11 else cut; hit = shapely.intersects(tri, region)
            if not hit.any(): continue
            body = gp.snap(shapely.union_all(tri[hit], grid_size=.1))
            if k == 11: more.setdefault(8, []).append(body.intersection(wet))  # what the older map drew as a pond becomes the bank
            t[4] = True; layer[:] = gp.packed([round(float(v), 1) for q in T[~hit] for c in q for v in c] + gp.tris(body.difference(region, grid_size=.1)))
        own = Polygon(next(a for a in areas if a['name'] == name)['scene'][0]).buffer(0)
        for k, g in extra: more.setdefault(k, []).append(g.difference(here).intersection(own))
        for k, gs in more.items():
            layer = data['ground'][k]; flat = [v / 10 for n in layer[1] for v in layer[0][2 * n:2 * n + 2]] if layer[1] else []
            layer[:] = gp.packed(flat + gp.tris(shapely.union_all(gs)))
        data['curbs'] = [pts(l.coords) for p in data.get('curbs', []) for l in lines(LineString(p).difference(gone)) if l.length > .5]
        for k in ('lamps', 'cars', 'marks', 'signs', 'walls', 'signals', 'things'):
            if k in data: data[k] = [r for r in data[k] if not wide.contains(Point(r[:2]))]
        if 'walls' in data: data['walls'] = [r for r in data['walls'] if not park.contains(Point(r[:2]))]
        data['B'] = [b for b in data['B'] if not (b[1] < 40 and Polygon(PARK_SOUTH).contains(Point(b[2][0])))]  # shapes that Google took for buildings under the trees
        trees = []
        for r in data.get('trees', []):  # crowns hang over the water, trunks stand on the bank
            p = Point(r[:2])
            if wide.contains(p):
                q = shapely.ops.nearest_points(wide.boundary, p)[0]
                if road.contains(q) or q.distance(p) > 7 or len(ht.query(q.buffer(.6), predicate='intersects')) or not cell.contains(q): continue
                r = [round(q.x, 1), round(q.y, 1), *r[2:]]; moved += 1
            if not lanes.buffer(.7).contains(Point(r[:2])): trees.append(r)
        if 'trees' in data: data['trees'] = trees
        t[4] = True
    for f, head, data, tail, dirty in tiles.values():
        if dirty: changed += 1; open(f, 'w', encoding='utf8').write(head + json.dumps(data, separators=(',', ':'), ensure_ascii=False) + tail)
    body = 'CITY.rivers=' + json.dumps(dict(rows=kept['rows'] + rows, lids=kept['lids'] + lids, sides=kept['sides'] + sides, mouths=kept['mouths'] + [[half, line] for k in (only or AREAS) for half, line in area_land.mouths(k)]), separators=(',', ':'), ensure_ascii=False) + '\n'
    open(f'{OUT}/rivers.js', 'w', encoding='utf8').write(body)
    print(changed, 'squares changed,', moved, 'trees moved to the bank, rivers.js', len(body) // 1000, 'kB')


if __name__ == '__main__': main(*sys.argv[1:])
