"""Neighbours share one wall: takes the second one out of the finished tables of an area.

    python3 tools/share_walls.py south

tools/homes.py plans every street by itself, so where two blocks meet, back to back or at a corner, each has brought a wall
of its own, up to two metres from the other. This leaves one of the two. The walls that ended at the other go on to it, or
stop at it. On the street the wall stays that belongs to the house behind it, and elsewhere the one with an electric fence,
then the more solid one. Run it after tools/homes.py. Needs shapely.
"""
import collections, glob, json, math, os, re, sys
from shapely import LineString, Point, Polygon, STRtree, box
from shapely.ops import nearest_points
from give_way import OUT, read, write

APART = 2.2   # two walls that run side by side closer than this are one too many
WITHIN = 1.2  # the same for two walls of one block
RANK = {'wall': 4, 'panel': 3, 'fence': 2, 'bars': 2, 'hedge': 1}
STUB = {'wall': {'h': 1.8}}


def sub(a, b): return a[0] - b[0], a[1] - b[1]
def dot(a, b): return a[0] * b[0] + a[1] * b[1]
def cross(a, b): return a[0] * b[1] - a[1] * b[0]
def unit(a, b): l = math.dist(a, b); return (b[0] - a[0]) / l, (b[1] - a[1]) / l
def along(a, u, t): return a[0] + u[0] * t, a[1] + u[1] * t


class Line:
    """One line of a block in the metres of the map: points, and between them what stands there as [kind, look]."""
    def __init__(self, block, pts, what): self.block, self.pts, self.what, self.new = block, pts, what, False


class Area:
    def __init__(self, name):
        self.name, self.files, self.blocks = name, {}, {}
        self.won = []  # at a corner of two streets: the block that gave way, the one that stayed, and where
        for file in sorted(glob.glob(f'{OUT}/{name}/*.js')):
            if not re.fullmatch(r'-?\d+_-?\d+\.js', os.path.basename(file)): continue
            head, table, tail = read(file)
            if table.get('homes'):
                self.files[file] = head, table, tail
                for b in table['homes']: self.blocks.setdefault(b['id'], b)
        self.lines = [Line(k, [self.out(b, *p[:2]) for p in l], [p[2:] for p in l[:-1]]) for k, b in self.blocks.items() for l in b['lines']]
        self.gates = {k: [Point((p[0] + q[0]) / 2, (p[1] + q[1]) / 2) for l in b['lines'] for p, q in zip(l, l[1:]) if p[2] == 'gate'] for k, b in self.blocks.items()}
        self.houses = [(Polygon([self.out(h, w['r'][i], w['r'][j]) for i, j in ((0, 2), (1, 2), (1, 3), (0, 3))]), k) for k, b in self.blocks.items() for h in b['houses'] for w in h['wings'] if not w.get('post') and not w.get('y')]
        gone = {tuple(p) for b in self.blocks.values() for p in b['gone']}
        for _, t, _ in self.files.values():  # buildings that are drawn as the map has them
            for b in t['B']:
                p = Polygon(b[2]).buffer(0)
                if p.area > 1 and not any(math.dist(p.centroid.coords[0], g) < .4 for g in gone): self.houses.append((p, None))
        self.near_house = STRtree([p for p, _ in self.houses])
        self.roads = [LineString(r[2]).buffer(r[1] / 2, cap_style=2) for r in read(f'{OUT}/{name}.js')[1]['R'] if r[1] and len(r[2]) > 1]
        self.near_road = STRtree(self.roads)

    def out(self, b, d, o): (x, z), (u, w) = b['O'], b['U']; return x + d * u - o * w, z + d * w + o * u
    def back(self, b, x, z): (a, c), (u, w) = b['O'], b['U']; x -= a; z -= c; return [round(x * u + z * w, 2), round(z * u - x * w, 2)]

    def runs(self):
        """What stands there: [line, place in it, from, to, kind]. The front of a house counts only for the wires on it."""
        return [(l, i, a, b, w[0]) for l in self.lines for i, (a, b, w) in enumerate(zip(l.pts, l.pts[1:], l.what)) if math.dist(a, b) > .02 and w[0] != 'open' and (w[0] != 'house' or w[1].get('zap'))]

    def owner(self, p):
        """At a street, the block whose house stands behind a wall there."""
        p = Point(p); road = self.roads[self.near_road.nearest(p)]
        if road.distance(p) > 5: return None
        away = sub(p.coords[0], nearest_points(road, p)[0].coords[0]); best = None
        for n in self.near_house.query(p, 'dwithin', 25):
            poly, k = self.houses[n]; q = nearest_points(poly, p)[0].coords[0]
            if dot(sub(q, p.coords[0]), away) > 0 or poly.contains(p):
                d = poly.distance(p)
                if best is None or d < best[0]: best = d, k
        return best and best[1]

    def turns(self, block, a, b):
        """Whether the wall of this block goes round the corner of the street at one end of a stretch."""
        u = unit(a, b)
        for l in self.lines:
            if l.block != block: continue
            for p, q in zip(l.pts, l.pts[1:]):
                if 1.5 < math.dist(p, q) < 6 and .4 < abs(cross(u, unit(p, q))) < .95 and any(abs(cross(u, sub(e, a))) < 1 and min(math.dist(e, a), math.dist(e, b)) < 8 for e in (p, q)): return True
        return False

    def double(self):
        """The next wall that has another beside it: what goes, from where to where, and the one that stays."""
        R = self.runs(); tree = STRtree([LineString((r[2], r[3])) for r in R]); found = []
        for n, r in enumerate(R):
            u = unit(r[2], r[3]); L = math.dist(r[2], r[3])
            for m in tree.query(LineString((r[2], r[3])), 'dwithin', 3.2):
                s = R[m]
                if m <= n or 'house' in (r[4], s[4]) or r[4] == s[4] == 'gate' or r[0] is s[0] and abs(r[1] - s[1]) < 2: continue
                if abs(cross(u, unit(s[2], s[3]))) > .2: continue
                T = [dot(sub(q, r[2]), u) for q in s[2:4]]; N = [cross(u, sub(q, r[2])) for q in s[2:4]]
                lo, hi = max(0, min(T)), min(L, max(T))
                if hi - lo < 1.5: continue
                gap = abs(N[0] + (N[1] - N[0]) * ((lo + hi) / 2 - T[0]) / (T[1] - T[0]))
                gate = 'gate' in (r[4], s[4])
                if gap > (3 if gate else APART if r[0].block != s[0].block else WITHIN): continue
                mid = along(r[2], u, (lo + hi) / 2); mine = self.owner(mid); street = mine is not None or Point(mid).distance(self.roads[self.near_road.nearest(Point(mid))]) < 5
                blocks = r[0].block, s[0].block; ends = along(r[2], u, lo), along(r[2], u, hi)
                if street and blocks[0] != blocks[1]:  # at a corner the wall that goes round it, and the same one all along
                    mine = next((w for l, w, q in self.won if {l, w} == set(blocks) and math.dist(q, mid) < 30), None) or next((k for k, o in (blocks, blocks[::-1]) if self.turns(k, *ends) and not self.turns(o, *ends)), mine)
                def worth(e):
                    look = e[0].what[e[1]][1]
                    return (e[0].block == mine) * 100 + bool(look.get('zap')) * 50 + RANK.get(e[4], 9) * 5 + min(4, look.get('h', 1.8)) + math.dist(e[2], e[3]) * .05
                lose, stay = sorted((r, s), key=worth); sure = street and blocks[0] != blocks[1] and mine == stay[0].block
                if lose[4] == 'gate' and (lose[0].block == mine or mine not in (r[0].block, s[0].block)): continue  # a wall behind a gate that belongs there
                if lose[0].block == stay[0].block and gate: continue
                a, b = along(r[2], u, lo), along(r[2], u, hi); found.append((hi - lo, round(gap, 2), lose, stay, a, b, sure))
        return max(found, key=lambda f: f[0]) if found else None

    def cut(self, line, i, t0, t1):
        """Takes a stretch out of one piece of a line, from t0 to t1 metres along it, and so makes two lines of it."""
        a, b, what = line.pts[i], line.pts[i + 1], line.what[i]; u = unit(a, b)
        first = Line(line.block, line.pts[:i + 1] + ([along(a, u, t0)] if t0 else []), line.what[:i] + ([what] if t0 else []))
        last = Line(line.block, ([along(a, u, t1)] if t1 < math.dist(a, b) else []) + line.pts[i + 1:], ([what] if t1 < math.dist(a, b) else []) + line.what[i + 1:])
        self.lines.remove(line)
        for l in (first, last):
            l.new = True
            if l.what: self.lines.append(l)

    def share(self):
        count = metres = 0
        while (f := self.double()):
            size, gap, lose, stay, a, b, sure = f; count += 1; metres += size
            if sure: self.won.append((lose[0].block, stay[0].block, along(a, unit(a, b), size / 2)))
            line, i, p, q, kind = lose; u = unit(p, q); L = math.dist(p, q)
            t0, t1 = sorted(max(0, min(L, dot(sub(e, p), u))) for e in (a, b))
            if t0 < .7: t0 = 0
            if L - t1 < .7: t1 = L
            zap = line.what[i][1].get('zap')
            if zap and not stay[0].what[stay[1]][1].get('zap'): self.wire(stay, a, b, zap)
            self.log.append((round(size, 1), gap, line.block, stay[0].block, kind, stay[4], [round(v, 1) for v in along(a, unit(a, b), size / 2)]))
            self.cut(line, i, t0, t1)
        print(f'{self.name}: {count} walls had another beside them, {round(metres)} m')
        return count

    def wire(self, run, a, b, zap):
        """The wall that stays takes over the wires of the one that goes."""
        line, i, p, q, _ = run; u = unit(p, q); L = math.dist(p, q); t0, t1 = sorted(max(0, min(L, dot(sub(e, p), u))) for e in (a, b))
        if t0 < 1.5: t0 = 0
        if L - t1 < 1.5: t1 = L
        kind, look = line.what[i]; pts, what = [], []
        for s, e, on in ((0, t0, 0), (t0, t1, 1), (t1, L, 0)):
            if e - s > .01: pts.append(along(p, u, s)); what.append([kind, {**look, 'zap': zap} if on else look])
        line.pts[i:i + 1] = pts; line.what[i:i + 1] = what; line.new = True

    def loose(self, skip=()):
        """Ends of lines that touch neither another line nor a house: (line, whether it is the last point)."""
        R = [r for r in self.runs() if r[4] != 'house']; tree = STRtree([LineString((r[2], r[3])) for r in R]); out = []
        for l in self.lines:
            for last in (False, True):
                p = Point(l.pts[-1 if last else 0])
                if l.what[-1 if last else 0][0] == 'house' and not l.what[-1 if last else 0][1].get('zap'): continue
                if any(R[k][0] is not l for k in tree.query(p, 'dwithin', .25)) or len(self.near_house.query(p, 'dwithin', .35)): continue
                out.append((l, last))
        return out

    def heal(self, old):
        """Every end that lost its wall goes on to the one that stayed, or back to it."""
        done = collections.Counter()
        for _ in range(2000):
            todo = [(l, last) for l, last in self.loose() if tuple(round(v, 2) for v in l.pts[-1 if last else 0]) not in old]
            if not todo: break
            l, last = todo[0]
            if last: l.pts.reverse(); l.what.reverse()
            e, a, (kind, look) = l.pts[0], l.pts[1], l.what[0]; u = unit(a, e); L = math.dist(a, e); l.new = True
            R = [r for r in self.runs() if r[0] is not l and r[4] != 'house']; tree = STRtree([LineString((r[2], r[3])) for r in R]); here = Point(e)
            solid = lambda way: [LineString((R[k][2], R[k][3])) for k in tree.query(way)] + [self.houses[k][0] for k in self.near_house.query(way)]
            def first(way, start):
                hits = [g.intersection(way) for g in solid(way)]; pts = [c for g in hits if not g.is_empty for part in getattr(g, 'geoms', [g]) for c in part.coords]
                return min(pts, key=lambda c: math.dist(c, start), default=None)
            move = kind != 'gate'
            back = first(LineString((along(e, u, -.02), along(e, u, -min(3, L - .3)))), e) if L > .5 and move else None
            on = first(LineString((e, along(e, u, 3.5))), e) if move else None
            if back: l.pts[0] = back; done['shorter'] += 1
            elif on: l.pts[0] = on; done['longer'] += 1
            else:
                other = [g for g in [LineString((R[k][2], R[k][3])) for k in tree.query(here, 'dwithin', 3)] + [self.houses[k][0] for k in self.near_house.query(here, 'dwithin', 3)]]
                if L < 3.2 or not other:
                    if L < 4:
                        l.pts.pop(0); l.what.pop(0); done['gone'] += 1
                        if not l.what: self.lines.remove(l)
                    else: old.add(tuple(round(v, 2) for v in e)); done['left'] += 1; print('  ends in the open:', [round(v, 1) for v in e], 'block', l.block)
                else:
                    q = nearest_points(min(other, key=here.distance), here)[0].coords[0]
                    if kind == 'gate': kind, look = 'wall', STUB['wall']
                    if math.dist(q, e) < .3: l.pts[0] = q
                    else: l.pts.insert(0, q); l.what.insert(0, [kind, look])
                    done['joined'] += 1
        print('ends:', dict(done))

    def crumbs(self):
        """What is left of a front that gave way at a corner: its gate, and the short walls beside that."""
        for lost, _, q in self.won:
            for l in [l for l in self.lines if l.block == lost and all(math.dist(p, q) < 30 for p in l.pts)]:
                near = [r for r in self.runs() if r[0].block != lost and r[4] != 'house']
                if sum(math.dist(*e) for e in zip(l.pts, l.pts[1:])) < 9 and all(any(LineString((r[2], r[3])).distance(Point(p)) < 3.2 for r in near) for p in l.pts): self.lines.remove(l)

    def save(self):
        for k, b in self.blocks.items():
            b['lines'] = [[[*self.back(b, *p), *w] for p, w in zip(l.pts, l.what)] + [self.back(b, *l.pts[-1])] for l in self.lines if l.block == k]
            gates = [Point(self.back(b, *along(p, unit(p, q), math.dist(p, q) / 2))) for l in self.lines if l.block == k for p, q, w in zip(l.pts, l.pts[1:], l.what) if w[0] == 'gate']
            for g in self.gates[k]:  # the drive to a gate that is gone
                if not gates or min(map(g.distance, gates)) > 1.5: b['paved'] = [r for r in b['paved'] if box(*r[0:4:2], *r[1:4:2]).distance(g) > 1 or any(box(*r[0:4:2], *r[1:4:2]).distance(o) < 1 for o in gates)]
        for file, (head, table, tail) in self.files.items():
            table['homes'] = [self.blocks[b['id']] for b in table['homes']]; write(file, head, table, tail)


def main(name):
    a = Area(name); a.log = []
    old = {tuple(round(v, 2) for v in l.pts[-1 if last else 0]) for l, last in a.loose()}; print('ends in the open before:', len(old))
    for _ in range(3):  # what is joined in one round can lie beside another wall in the next
        if not a.share(): break
        a.crumbs(); a.heal(set())
    if os.environ.get('LOG'): json.dump(a.log, open(os.environ['LOG'], 'w'))
    a.save()


if __name__ == '__main__': main(sys.argv[1])
