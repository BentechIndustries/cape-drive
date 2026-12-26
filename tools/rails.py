"""The railway for the game: tracks, overhead wires, platforms, station roofs and the ways the trains run.

    python tools/rails.py

Writes city/rails.js, which city/trains.js draws. Lines, platforms and stations are the mapped ones, from the same Overture
files as tools/city.py. The portals that hold up the wires are not mapped, so they are set every 55 m across each group
of tracks. Run it after `tools/city.py join`, because it reads the areas and the raised roads.
"""
import collections, heapq, json, math, os, re, subprocess
import numpy as np, scipy.optimize, scipy.sparse, shapely, shapely.ops
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import linemerge
from shapely.strtree import STRtree
import city
from city import gp, lines, polys, pts, world, shape

ZONE_EAST = 8460  # the trains run on a little past the edge of the map
SPAN, WIDEST = 55, 34
PLATFORM, FOOT = 1.07, 6.7  # a platform above the rails' bed, a footbridge above the ground
# the trains' ways: name, where they start, places they pass, where they leave the map, then how to spot the platforms they call at
LINES = [
    ("Simon's Town line", (3770, 745), [(5600, 1040), (7340, 1262), (8000, 2467), (8214, 3400), (8144, 4300), (8070, 5120), (7620, 6511), (7585, 7260), (7975, 8030), (8137, 8835),
     (7961, 9874), (7926, 10873), (7831, 11751), (7750, 12548), (7575, 13267)], (7520, 13530)),
    ('Northern line', (3795, 725), [(5600, 1028), (7420, 1240)], (8440, 1110)),
    ('Central line', (3840, 670), [(5590, 861.1, 1), (7575, 718.3, 1)], (8335, 509), [(5590, 845.1, 1), (7575, 702.1, 1)]),
]
# Lines whose trains turn back at their last station. There they stand at the platform they came in at, and cross to the other
# track beyond it: how far the crossover begins from the end of the platform, and how long it is
TURNS = {"Simon's Town line": (25, 70)}

# where the railway crosses a road that the map has on the ground: the two edges of the bridge
OVER = [((8167, 3127), (8176, 3169))]
# (where a street dips under the line instead, the pits of city/underpasses.js, the line stays as it is)
# where rails lie in the tar of a street, level with it, as pictures from the street and the air show: Duncan Road in the harbour
# and Letterstedt Road at the brewery in Newlands, and the crossing with booms at Kenilworth station. x, z and how far that reaches. A track across any other street is a mistake
# of the map: tools/check_rails.js finds it
LEVEL = [(5154, 545, 17), (7581, 6490, 20), (8127, 8745, 14)]
# the tracks of these two sidings on the map: unused, and no wires hang over them
QUIET = {'w422945721', 'w422945702', 'w422738116', 'w66039549', 'w66039557', 'w1064228644', 'w1064228645'}
OVER_ROAD, SLOPE, BANK = 5.4, .022, 14  # from the road up to the rails' bed, and the steepest the line may climb, and how far from the line its bed reaches


def load():
    rows = {k: city.segments() if k == 'segment' else gp.fetch(t, k) for t, k in (('transportation', 'segment'), ('base', 'infrastructure'), ('buildings', 'building'))}
    for r in rows.values():
        for x in r: x['w'] = world(shape(x['g'])); x['name'] = (x.get('names') or {}).get('primary') or ''; x['tags'] = dict(x.get('source_tags') or [])
    return rows


def flags(x): return {v for f in x.get('rail_flags') or [] for v in f.get('values') or []} | ({'is_disused'} if x['sources'][0]['record_id'].split('@')[0] in QUIET else set())


def pulled(l, most=1):
    """A joined line in pieces that a train could follow: two tracks that only meet end to end at a switch are cut there."""
    c, out = list(l.coords), []; way = lambda p, q: math.atan2(q[0] - p[0], q[1] - p[1]); now = c[:1]
    for i in range(1, len(c)):
        now.append(c[i])
        if i < len(c) - 1 and abs(math.remainder(way(c[i], c[i + 1]) - way(c[i - 1], c[i]), 2 * math.pi)) > most: out.append(LineString(now)); now = [c[i]]
    return [*out, LineString(now)]


def graph(tracks):
    """Track pieces between switches: node -> [(other node, points, piece)]."""
    net, key = collections.defaultdict(list), lambda q: (round(q[0], 1), round(q[1], 1))
    for x in tracks:
        g = x['w']; cuts = sorted({0, 1, *[c['at'] for c in x['connectors'] or []]})
        for a, b in zip(cuts, cuts[1:]):
            p = [tuple(q) for q in shapely.ops.substring(g, a, b, normalized=True).coords]
            if b - a < 1e-9 or len(p) < 2: continue
            net[key(p[0])].append((key(p[-1]), p, id(x), b)); net[key(p[-1])].append((key(p[0]), p[::-1], id(x), b))
    return net


def route(net, via, cost, ends, first=None):
    """The shortest way through the places in `via` that a train can take: no sharp turns. cost(track) weighs its length."""
    way = lambda p, q: math.atan2(q[0] - p[0], q[1] - p[1])
    nodes = np.array(list(net))
    near = lambda q, r: [tuple(n) for n in nodes[np.hypot(*(nodes - q).T) < r]]
    # states are directed pieces; each place in turn has to be passed within 9 m
    legs = [(Point(q[:2]), q[2] if len(q) > 2 else 26) for q in via]
    heap, seen, back, n = [], set(), {}, 0
    for node in near(ends[0], 130):
        for e in net[node]:
            if first and e[1] != first: continue
            heapq.heappush(heap, (0, n, node, e, 0, None)); n += 1
    goal = Point(ends[1])
    while heap:
        d, _, node, e, stage, prev = heapq.heappop(heap)
        k = (node, e[0], e[2], stage)
        if k in seen: continue
        seen.add(k); back[k] = (prev, e); line = LineString(e[1])
        s = stage
        while s < len(legs) and line.distance(legs[s][0]) < legs[s][1]: s += 1
        if s == len(legs) and line.distance(goal) < 25:
            out = []
            while k: prev, q = back[k]; out.append(q); k = prev
            c = []
            for q in out[::-1]: c += q[1] if not c else q[1][1:]
            return LineString(c), out[::-1]
        for f in net[e[0]]:
            turn = abs(math.remainder(way(*f[1][:2]) - way(*e[1][-2:]), 2 * math.pi))
            if turn > .5: continue
            l = LineString(f[1]).length; n += 1
            heapq.heappush(heap, (d + l * cost(f[2]), n, e[0], f, s, k))
    return None


def turned(ways, name, gap, long, rows):
    """Both ways of a line that ends at a station: trains come in and leave at the same platform. Also the crossover to the other track."""
    out, back = (next(l for n, b, l in ways if n == name and b == k) for k in (0, 1)); cut = shapely.ops.substring
    stand = [x['w'] for x in rows['infrastructure'] if x['class'] == 'platform' and x['tags'].get('railway') == 'platform' and x['w'].geom_type == 'LineString']
    end = min((p for p in stand if out.distance(p) < 5), key=lambda p: out.length - out.project(p.centroid)); s = sorted(out.project(Point(p)) for p in end.coords)
    stop = (s[0] + s[-1]) / 2 + train_length() / 2 + 4; a = s[0] - gap  # the end of the line lies just behind the train
    b = back.project(out.interpolate(a - long)); p, q = out.interpolate(a), back.interpolate(b); u = back.interpolate(b + 1)
    way = np.array([u.x - q.x, u.y - q.y]); side = np.array([q.x - p.x, q.y - p.y]); along = side @ way * way; off = side - along
    curve = LineString([(p.x + along[0] * t + off[0] * t * t * (3 - 2 * t), p.y + along[1] * t + off[1] * t * t * (3 - 2 * t)) for t in np.linspace(0, 1, 15)])
    home = LineString([*cut(out, stop, a).coords, *curve.coords[1:-1], *cut(back, b, back.length).coords])
    return [[n, k, (home if k else cut(out, 0, stop)) if n == name else l, *([1] if n == name else [])] for n, k, l in ways], curve


def train_length():
    text = open(f'{city.OUT}/trains.js').read(); v = {k: float(re.search(rf'\b{k}=([\d.]+)', text)[1]) for k in ('LONG', 'PITCH', 'CARS')}
    return v['PITCH'] * (v['CARS'] - 1) + v['LONG']


def main():
    rows = load()
    index = [json.loads(open(f'{city.OUT}/{k}.js', encoding='utf8').read()[10:-2]) for k in city.AREAS if os.path.exists(f'{city.OUT}/{k}.js')]
    land = json.loads(open(f'{city.OUT}/land.js', encoding='utf8').read()[10:-1])
    zone = shapely.union_all([Polygon(p).buffer(0) for a in index if a['name'] in ('bowl', 'port', 'woodstock', 'railway', 'south', 'claremont', 'kenilworth', 'wynberg', 'plumstead') for p in a['scene']]).buffer(.5)
    zone = zone.intersection(box(3400, 480, ZONE_EAST, 14200)).difference(city.NO_RAILS); shapely.prepare(zone)
    decks = [LineString([q[:2] for q in p]).buffer(w / 2 + 2) for w, p, *_ in land['decks']]
    station = next(x['w'].buffer(0) for x in rows['building'] if x['name'] == 'Cape Town Station')
    halls = shapely.union_all(city.station_halls(station, rows))
    houses = shapely.union_all([x['w'].buffer(0) for x in rows['building'] if x['w'].intersects(zone) and x['name'] != 'Cape Town Station' and x['class'] not in ('roof',)] + [halls])
    shapely.prepare(houses)

    alive = [x for x in rows['segment'] if x['subtype'] == 'rail' and x['class'] in ('standard_gauge', 'unknown') and x['w'].geom_type == 'LineString' and 'is_abandoned' not in flags(x)]
    live = [x for x in alive if x['class'] == 'standard_gauge' and 'is_disused' not in flags(x)]
    net = graph(live)
    ways, taken = [], set(); stands = [x['w'].buffer(5.5) for x in rows['infrastructure'] if x['class'] == 'platform' and x['tags'].get('railway') == 'platform']
    for name, start, calls, end, *other in LINES:
        other = other[0] if other else calls
        a, one = route(net, calls, lambda t: 4 if t in taken else 1, (start, end)); mine = {q[2] for q in one}
        b, two = route(net, other, lambda t: 25 if t in taken or t in mine else 1, (start, end))
        p, q = a.interpolate(2500), a.interpolate(2504); o = b.interpolate(b.project(p))
        if (o.x - p.x) * (q.y - p.y) - (o.y - p.y) * (q.x - p.x) > 0: a, b, one, two, calls, other = b, a, two, one, other, calls  # trains keep left here too
        # each train goes back from the platform it came in at, so both ways have to reach the same one
        mine, theirs = {q[2] for q in one} - {q[2] for q in two}, {q[2] for q in two} - {q[2] for q in one}; best = None
        spots = {id(e[1]): (node, e) for node in net if math.dist(node, start) < 130 and len(net[node]) == 1 for e in net[node]}
        for node, e in spots.values():
            if e[2] in taken: continue
            got = [route(net, via, lambda t: 40 if t in bad or t in taken else 1, (node, end), e[1]) for bad, via in ((theirs, calls), (mine, other))]
            if None in got: continue
            c, d = (g[0] for g in got); shared = c.intersection(d.buffer(1.4)).length
            head = shapely.ops.substring(c, 5, 125)
            if not any(head.intersection(p).length > 60 for p in stands): shared += 400  # rather one beside a platform
            if best is None or shared < best[0]: best = (shared, c, d, got)
        shared, a, b, got = best; print(name, 'shares', round(shared), 'm at the station')
        taken |= {q[2] for g in got for q in g[1]}; ways += [[name, 0, a], [name, 1, b.reverse()]]
    tracks = []
    for old, some in ((0, live), (1, [x for x in alive if x not in live])):
        for l in [p for l in lines(linemerge([x['w'] for x in some])) for p in pulled(l)]:
            for q in lines(l.intersection(zone).difference(houses)):
                if q.length > 6: tracks.append((old, q.simplify(.06)))
    print(len(tracks), 'tracks', round(sum(l.length for _, l in tracks) / 1000, 1), 'km')

    # platforms: the mapped outline, or a strip as wide as the tracks leave
    for name, (gap, long) in TURNS.items(): ways, more = turned(ways, name, gap, long, rows); tracks.append((0, more))
    every = STRtree([l for _, l in tracks]); space = shapely.union_all([l.buffer(1.7) for _, l in tracks]); plat = []
    for x in rows['infrastructure']:
        if x['class'] != 'platform' or not (x['tags'].get('railway') == 'platform' or x['tags'].get('train') == 'yes') or not x['w'].intersects(zone): continue
        g = x['w']
        if g.geom_type == 'LineString':
            c = g.interpolate(.5, normalized=True); r = min(max(every.geometries[every.nearest(c)].distance(c) - 1.7, 1.2), 5); g = g.buffer(r, cap_style='flat')
        plat += [q.simplify(.1) for q in polys(g.buffer(0).difference(space).intersection(zone)) if q.area > 60]
    print(len(plat), 'platforms')

    # the deck over the platforms of Cape Town Station stands on posts between the tracks
    roof = max(polys(station.difference(halls.buffer(.1)).buffer(-2).buffer(2)), key=lambda p: p.area).simplify(.5); posts = []
    roof = max(polys(roof.difference(shapely.union_all(decks).buffer(1))), key=lambda p: p.area)
    road = shapely.union_all([LineString(r[2]).buffer(r[1] / 2 + .5) for a in index for r in a['R'] if LineString(r[2]).intersects(roof)])
    block = [p for p in plat if roof.contains(p.representative_point())]
    for p in block:
        l = p.minimum_rotated_rectangle.exterior.coords; e = max(zip(l, l[1:]), key=lambda s: math.dist(*s)); u = np.subtract(e[1], e[0]) / math.dist(*e)
        c = np.array(p.centroid.coords[0]); L = math.dist(*e) / 2
        for t in np.arange(-L + 4, L - 3, 14):
            q = c + u * t
            if p.buffer(-.6).contains(Point(q)): posts.append(q)
    wall = roof.exterior
    for t in np.arange(0, wall.length, 16):
        q = wall.interpolate(t)
        if every.geometries[every.nearest(q)].distance(q) > 2.4 and not road.contains(q): posts.append(np.array([q.x, q.y]))

    # the height of the line over the hills south of Observatory: smooth, and never below the ground
    south = max((l for name, _, l, *_ in ways if name == LINES[0][0]), key=lambda l: l.length).intersection(zone)
    south = max(lines(south), key=lambda l: l.length); a = south.project(Point(8060, 2700)); south = shapely.ops.substring(south, a, south.length if south.interpolate(a + 50).y > 2700 else 0)
    ground = surface(); D = np.linspace(0, south.length, round(south.length / 8) + 1); Q = [south.interpolate(d) for d in D]
    low = [max(ground(q.x + dx, q.y) for dx in (-3, 0, 3)) for q in Q]
    for p, q in OVER:
        s, e = sorted(south.project(Point(v)) for v in (p, q))
        for i, d in enumerate(D):
            if s - 8 < d < e + 8: low[i] = max(low[i], max(ground(*south.interpolate(t).coords[0]) for t in np.linspace(s, e, 12)) + OVER_ROAD)
    n = len(D); keep = shapely.union_all(decks)
    M, b = [], []; row = lambda *t: M.append(t)
    for i in range(n - 1):
        for s in (1, -1): row((i, s), (i + 1, -s)); b.append(SLOPE * (D[i + 1] - D[i]))
    for i in range(1, n - 1):  # n + i is how sharply the slope changes there
        for s in (1, -1): row((i - 1, s), (i, -2 * s), (i + 1, s), (n + i, -1)); b.append(0)
    cost = [25 if keep.contains(q) else 1 for q in Q] + [30] * n
    best = scipy.optimize.linprog(cost, A_ub=scipy.sparse.csr_array(([v for t in M for _, v in t], ([k for k, t in enumerate(M) for _ in t], [i for t in M for i, _ in t])), shape=(len(M), 2 * n)), b_ub=b, bounds=[*zip(low, [None] * n), *[(0, None)] * n], method='highs')
    if best.x is None: raise SystemExit('rails: ' + best.message)
    line = [[round(float(v), 2) for v in (q.x, q.y, y)] for q, y in zip(Q, best.x[:n])]
    print('highest bank', max((round(v[2] - g, 1), v[0], v[1]) for v, g in zip(line, low)), 'over the ground', round(max(v[2] - ground(*v[:2]) for v in line), 1))
    line_ = LineString([v[:2] for v in line]); far = np.cumsum([0] + [math.dist(p[:2], q[:2]) for p, q in zip(line, line[1:])])
    def bed(x, z):  # as bedAt in city/trains.js
        q = Point(x, z); d = line_.project(q)
        return max(ground(x, z), float(np.interp(d, far, [v[2] for v in line]))) if q.distance(line_) < BANK else ground(x, z)

    foot = footbridges(rows, zone, plat, bed, shapely.union_all([roof, *[d.buffer(3) for d in decks]]))
    print(len(foot), 'parts of footbridges')

    # portals over the tracks
    wired = [l for old, l in tracks if not old]; tree = STRtree(wired); portals = []; held = [[] for _ in wired]
    for k in sorted(range(len(wired)), key=lambda k: -wired[k].length):
        l = wired[k]
        for t in np.arange(SPAN / 2, l.length, SPAN):
            q = l.interpolate(t)
            if any(abs(t - o) < SPAN * .7 for o in held[k]) or roof.buffer(4).contains(q) or any(d.contains(q) for d in decks): continue
            a, b = l.interpolate(max(0, t - 2)), l.interpolate(min(l.length, t + 2)); n = math.dist((a.x, a.y), (b.x, b.y)) or 1; ux, uz = (b.x - a.x) / n, (b.y - a.y) / n
            cut = LineString([(q.x - uz * 60, q.y + ux * 60), (q.x + uz * 60, q.y - ux * 60)]); at = []
            for i in tree.query(cut, predicate='intersects'):
                c = cut.intersection(wired[i])
                for p in getattr(c, 'geoms', [c]):
                    if p.geom_type != 'Point': continue
                    s = wired[i].project(p); e, f = wired[i].interpolate(max(0, s - 2)), wired[i].interpolate(min(wired[i].length, s + 2)); m = math.dist((e.x, e.y), (f.x, f.y)) or 1
                    if abs((f.x - e.x) * ux + (f.y - e.y) * uz) / m > .93: at.append(((p.x - q.x) * uz - (p.y - q.y) * ux, i, s))
            at.sort(); j = next((j for j, o in enumerate(at) if abs(o[0]) < .5), None)
            if j is None: continue
            lo = hi = j
            while True:  # its neighbours, while there is no room for a mast between and the beam is not too long
                down = at[lo][0] - at[lo - 1][0] if lo else 99; up = at[hi + 1][0] - at[hi][0] if hi + 1 < len(at) else 99
                if min(down, up) > 6.5 or at[hi][0] - at[lo][0] + min(down, up) > WIDEST: break
                if down <= up: lo -= 1
                else: hi += 1
            side = lambda o, s, g: s * (min(2.9, g / 2) if g < 90 else 2.9)
            u = at[lo][0] - side(0, 1, down); v = at[hi][0] + side(0, 1, up)
            feet = [Point(q.x + w * uz, q.y - w * ux) for w in (u, v)]
            for o in at[lo:hi + 1]: held[o[1]].append(o[2])
            if any(houses.distance(p) < .4 or any(LineString([q[:2] for q in f[1]]).distance(p) < 2.2 for f in foot) or road_near(p, index) for p in feet): continue
            portals.append([round(q.x, 1), round(q.y, 1), round(math.atan2(ux, uz), 3), round(u, 1), round(v, 1)])
    print(len(portals), 'portals')

    out = []
    for name, back, l, *turn in ways:
        q = l.intersection(zone); l = max(lines(linemerge(q) if q.geom_type != 'LineString' else q), key=lambda g: g.length).simplify(.05)
        calls = [p for p in plat if l.distance(p) < 3.2]; stops = []
        for p in calls:
            touch = [l.project(Point(c)) for c in p.exterior.coords if l.distance(Point(c)) < 4]
            if touch and max(touch) - min(touch) > 60: stops.append((min(touch), max(touch)))
        stops.sort(); keep = []
        for a, b in stops:
            if keep and a < keep[-1][1]: keep[-1] = (min(a, keep[-1][0]), max(b, keep[-1][1]))
            else: keep.append((a, b))
        out.append([name, back, pts(l.coords), [[round(a), round(b)] for a, b in keep], *turn]); print(name, back, round(l.length), out[-1][3:])
    data = dict(tracks=[[old, pts(l.coords)] for old, l in tracks], platforms=[pts(p.exterior.coords)[:-1] for p in plat], roof=pts(roof.exterior.coords)[:-1], posts=[[round(float(v), 1) for v in q] for q in posts], portals=portals, foot=foot, ways=out, bed=line, over=OVER, level=LEVEL)
    body = 'CITY.rails=' + json.dumps(data, separators=(',', ':'), ensure_ascii=False) + '\n'
    open(f'{city.OUT}/rails.js', 'w', encoding='utf8').write(body); print(len(body) // 1000, 'kB')


def surface():
    """The height of the game's ground at a place. Runs raiseLand of city/start.js, so that it is the same ground."""
    code = """const fs=require('fs');globalThis.matchMedia=()=>({matches:false});Object.defineProperty(globalThis,'navigator',{value:{userAgent:'',platform:'',maxTouchPoints:0},configurable:true})
let s=fs.readFileSync('start.js','utf8');s=s.slice(0,s.indexOf('// Phones and tablets are played'))
let land=fs.readFileSync('land.js','utf8'),isle=fs.readFileSync('island.js','utf8')
new Function(s+land+';'+isle+';let {w,n}=CITY.grid,H=new Float32Array(w*n);CITY.raiseLand(H,w);require("fs").writeSync(1,Buffer.from(H.buffer))').call(globalThis)"""
    code = code.replace("new Function(", "new Function('require',").replace(".call(globalThis)", "(require)")
    H = np.frombuffer(subprocess.run(['node', '-e', code], cwd=city.OUT, check=True, capture_output=True).stdout, '<f4')
    grid = {k: int(v) for k, v in re.findall(r'(\w+):(-?\d+)', re.search(r'grid:\{(.*?)\}', open(f'{city.OUT}/start.js').read())[1])}; H = H.reshape(grid['n'], grid['w'])
    def at(x, z):
        u, v = (x - grid['x']) / city.HC, (z - grid['z']) / city.HC; a, b = int(u), int(v); f, g = u - a, v - b
        return float((H[b, a] * (1 - f) + H[b, a + 1] * f) * (1 - g) + (H[b + 1, a] * (1 - f) + H[b + 1, a + 1] * f) * g)
    return at


def footbridges(rows, zone, plat, bed, others):
    """The footbridges over the tracks with their stairs: rows of [width, [[x, z, height]...], is it a stair]."""
    def ground(x, z, plain=False):
        y = bed(x, z)
        return y + (PLATFORM if not plain and any(p.distance(Point(x, z)) < .8 for p in plat) else 0)
    up, down = [], []
    for x in rows['segment']:
        if x['subtype'] != 'road' or x['class'] not in ('footway', 'steps', 'path') or x.get('subclass') == 'sidewalk' or not x['w'].intersects(zone): continue
        if x['class'] == 'steps': down.append((x['w'], 1)); continue
        parts = city.bridges(x)
        for g, high in parts:
            if high: up.append(g)
            elif len(parts) > 1: down.append((g, 0))
    tracks = STRtree([x['w'] for x in rows['segment'] if x['subtype'] == 'rail' and x['w'].geom_type == 'LineString'])
    groups = [g for g in polys(shapely.union_all([g.buffer(1) for g in up])) if len(tracks.query(g, predicate='intersects')) > 1 and g.intersection(others).area < .5 * g.area]
    out, used = [], []
    for g in groups:
        c = g.centroid; top = ground(c.x, c.y, True) + FOOT; mine = [l for l in up if g.distance(l) < .1]
        if not zone.contains(c): continue
        for l in mine:
            for q in lines(l.intersection(zone)):
                if q.length > 1: out.append([3, [[r(v[0]), r(v[1]), r(top)] for v in q.simplify(.2).coords], 0])
        whole = shapely.union_all(mine)
        for l, steps in down:
            if whole.distance(l) > .8: continue
            at = l.project(shapely.ops.nearest_points(whole, l)[1]); n = l.length
            for p in ([shapely.ops.substring(l, at, 0)] if at > 3 else []) + ([shapely.ops.substring(l, at, n)] if n - at > 3 else []):
                if p.length > 30: p = shapely.ops.substring(p, 0, 30)
                if any(p.intersection(o).length > .6 * p.length for o in used): continue  # one stair between two bridges belongs to the first
                used.append(p.buffer(1)); e = p.coords[-1]; low = ground(*e[:2])
                if p.length < .8 * (top - low): continue  # only a stub is mapped, far too steep to be the stair
                short = 1.3 * (top - low) - (p.length - 1.5)
                if short > 0 and p.length < 24:  # too steep to walk up on this ground: carry on straight a little further
                    (u, v), (x_, z_) = p.coords[-2][:2], e[:2]; k = short / math.dist((u, v), (x_, z_))
                    p = LineString([*p.coords[:-1], (x_ + (x_ - u) * k, z_ + (z_ - v) * k)]); low = ground(*p.coords[-1][:2])
                level = min(p.intersection(whole.buffer(1.5)).length, p.length - 1)  # it falls from the edge of the bridge
                # a level landing at each sharp turn, as wide as the drop leaves room for, or the next flight would start with a high step
                c = p.coords; along = [math.fsum(math.dist(c[i], c[i + 1]) for i in range(k)) for k in range(len(c))]
                way = lambda i: math.atan2(c[i + 1][1] - c[i][1], c[i + 1][0] - c[i][0])
                bends = [along[i] for i in range(1, len(c) - 1) if along[i] > level and abs(math.remainder(way(i) - way(i - 1), 2 * math.pi)) > .6]
                pad = min(1, max(0, p.length - level - (top - low) / .85) / (2 * len(bends))) if bends else 0
                flat = shapely.union_all([box(max(level, d - pad), 0, d + pad, 1) for d in bends if pad > .2])
                far = sorted({min(round(d, 3), p.length) for d in along + [level] + [v for q in polys(flat) for v in q.bounds[::2]]}); fall = p.length - level - flat.area
                if steps or p.length < 24 and (top - low) / fall > .2: kind = 1
                else: kind = 0
                out.append([2.6, [[r(v.x), r(v.y), r(top + (low - top) * max(0, d - level - flat.intersection(box(0, 0, d, 1)).area) / fall)] for d in far for v in [p.interpolate(d)]], kind])
    return out


def r(v): return round(float(v), 2)


ROADS = None


def road_near(p, index):
    global ROADS
    if ROADS is None: ROADS = STRtree([LineString(r[2]).buffer(r[1] / 2 + .4) for a in index for r in a['R']])
    return len(ROADS.query(p, predicate='intersects')) > 0


if __name__ == '__main__':
    main()
