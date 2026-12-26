"""Take parked cars off roads with few or no homes and shops along them.

    pip install shapely numpy
    python tools/quiet_roads.py          # thin the cars in the city folder
    python tools/quiet_roads.py --dry    # only list the streets it would change

tools/city.py uses the same rule when it builds a district, so this is only needed for districts that are not rebuilt.
Running it twice changes nothing more: whether a car stays depends only on its place.

The model is the hillside part of Military Road. Esri World Imagery (viewed December 2026) shows about five cars parked
along its 1.2 km, all of them near the few houses.
"""
import collections, glob, json, math, os, re, sys
import numpy as np, shapely
from shapely import LineString, Point, Polygon, STRtree

CITY = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'city')
NEAR, FAR = 40, 150      # how far along the street to look, in metres
EMPTY, LINED = .2, .4  # share of the two sides with a building: below the first hardly a car parks, above the second nothing changes
STRAY = .04              # share of the cars that stay on an empty stretch
STEP = 5
KERBSIDE = 7             # narrower streets have no parked cars


def standing(skip=()):
    """Outlines of the buildings already in the game, without the districts in `skip`. A street on the edge of a district has homes of the next one."""
    from city import older_homes
    out = [g for g, _ in older_homes(open(os.path.join(CITY, '..', 'index.html'), encoding='utf8').read())]
    for f in glob.glob(f'{CITY}/*/*.js'):
        m = re.match(r'CITY\.tile\("(\w+)",-?\d+,-?\d+,(.*)\)\s*$', open(f, encoding='utf8').read(), re.S)
        if m and m[1] not in skip: out += [Polygon(b[2]).buffer(0) for b in json.loads(m[2]).get('B', []) if b[1]]
    return out


class Frontage:
    """How built-up the sides of each street are. streets: (name, width, points); houses: polygons."""
    def __init__(self, streets, houses):
        places, sides = collections.defaultdict(list), []
        for i, (n, w, p) in enumerate(streets):
            if w < KERBSIDE: continue
            l = LineString(p)
            for t in np.arange(STEP / 2, l.length, STEP):
                a, b, q = l.interpolate(t - .5), l.interpolate(t + .5), l.interpolate(t)
                r = math.atan2(b.x - a.x, b.y - a.y); s, c = math.sin(r), math.cos(r)
                places[n or i].append((q.x, q.y))
                sides += [(n or i, LineString([(q.x + e * d * c, q.y - e * d * s) for d in (w / 2, w / 2 + 25)])) for e in (-1, 1)]
        built = collections.defaultdict(list)
        hit = set(STRtree(houses).query([g for _, g in sides], predicate='intersects')[0].tolist()) if sides and houses else set()
        for k, (n, _) in enumerate(sides): built[n].append(k in hit)
        self.at = {n: (np.array(p), np.array(built[n], float).reshape(-1, 2).mean(1)) for n, p in places.items()}

    def share(self, street, x, z):
        """Built share of both sides round a place: the lower of the stretch at hand and the road as a whole."""
        p, built = self.at[street]; d = np.hypot(p[:, 0] - x, p[:, 1] - z)
        return min(built[d < max(r, d.min() + .1)].mean() for r in (NEAR, FAR))

    def parks(self, street, x, z):
        """Whether a car that the kerb rule puts here stays."""
        chance = max(STRAY, min(1, (self.share(street, x, z) - EMPTY) / (LINED - EMPTY)))
        return (math.sin(x * 269.5 + z * 183.3) * 43758.5453) % 1 < chance


def main(dry):
    areas, tiles = [], []
    for f in sorted(glob.glob(f'{CITY}/*/*.js')):
        s = open(f, encoding='utf8').read(); m = re.match(r'CITY\.tile\("(\w+)",-?\d+,-?\d+,(.*)\)\s*$', s, re.S)
        if m: tiles.append((f, m[1], s, json.loads(m[2])))
    names = {t[1] for t in tiles}
    for n in sorted(names):
        s = open(f'{CITY}/{n}.js', encoding='utf8').read(); areas.append(json.loads(re.match(r'CITY\.area\((.*?)\)\s*$', s, re.S)[1]))
    houses = standing()
    total = collections.Counter(); gone = collections.Counter()
    for a in areas:
        streets = [r[:3] for r in a['R']]; front = Frontage(streets, houses)
        wide = [(r[0] or i, r[1], LineString(r[2])) for i, r in enumerate(streets) if r[1] >= KERBSIDE]; tree = STRtree([l for *_, l in wide])
        for f, name, s, t in tiles:
            if name != a['name'] or not t.get('cars'): continue
            keep = []
            for c in t['cars']:
                p = Point(c[:2])
                # cars stand 1.02 m inside the edge of the street; the ones in car parks do not and are left alone
                near = min(((abs(wide[k][2].distance(p) - wide[k][1] / 2 + 1.02), k) for k in tree.query(p.buffer(12))), default=(9, 0))
                if near[0] > .3: keep.append(c); continue
                n = wide[near[1]][0]; total[name, n] += 1
                if front.parks(n, *c[:2]): keep.append(c)
                else: gone[name, n] += 1
            if len(keep) == len(t['cars']) or dry: continue
            old = '"cars":' + json.dumps(t['cars'], separators=(',', ':')); assert s.count(old) == 1, f
            with open(f, 'w', encoding='utf8') as o: o.write(s.replace(old, '"cars":' + json.dumps(keep, separators=(',', ':'))))
    for k, v in gone.most_common(): print(*k, total[k], '->', total[k] - v)
    print('all', sum(total.values()), '->', sum(total.values()) - sum(gone.values()))


if __name__ == '__main__': main('--dry' in sys.argv)
