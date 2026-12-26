"""Heights for the raised roads, so that they can be driven.

The map gives the line of every bridge and what passes under it, but no heights. They are worked out here: each road
clears what it crosses, meets the ground road at its ends on a gentle ramp and joins the other bridges it runs into.
The ramps are laid over the ground road before the bridge. `tools/city.py join` calls this and stores the result.
"""
import collections, math
import numpy as np, scipy.optimize, scipy.sparse as sp
from shapely.geometry import LineString, Point
from shapely.ops import substring
from shapely.strtree import STRtree

STEP = 6                    # metres between heights
CLEAR = 5.7                 # from a road up to the bridge deck over it
WIRES = 6.5                 # from a railway up to the bridge over it
GRADE, STEEPEST = .06, .13  # the slope aimed at, and the most
REACH = 150                 # the longest ramp laid on a ground road
UNFINISHED = 8.5            # width of the freeway stubs, two lanes


def heading(p, q):
    l = math.dist(p, q) or 1
    return (q[0] - p[0]) / l, (q[1] - p[1]) / l


def walk(node, way, streets, tree):
    """Points along the ground road that carries on from a bridge end."""
    out, at, used = [node], node, set()
    while sum(math.dist(a, b) for a, b in zip(out, out[1:])) < REACH:
        best = (.75, None, None); gap = 2 if used else 5  # the map leaves out pieces of a few metres between two bridges
        for i in tree.query(Point(at).buffer(gap)):
            if i in used: continue
            c = streets[i][2]; near = LineString(c).project(Point(at)); line = LineString(c)
            off = line.distance(Point(at))
            if off > gap or off > 2 and min(near, line.length - near) > .1: continue  # over a gap only from end to end
            for s in (1, -1):
                if (line.length - near if s > 0 else near) < 4: continue
                q = line.interpolate(near + 4 * s); d = heading(at, (q.x, q.y)); dot = d[0] * way[0] + d[1] * way[1]
                if dot > best[0]: best = (dot, i, (near, s))
        if best[1] is None: break
        i, (near, s) = best[1:]
        if used and streets[i][1] > wide + 1.5 and sum(math.dist(a, b) for a, b in zip(out, out[1:])) > 60: break  # a slip road's ramp starts on the slip road, not on the freeway
        used.add(i); wide = streets[i][1]; line = LineString(streets[i][2])
        ds = sorted((line.project(Point(q)) for q in streets[i][2]), reverse=s < 0)
        add = [q for d in ds if (d - near) * s > .5 for q in [line.interpolate(d)]]
        if not add: break
        out += [(q.x, q.y) for q in add]; way = heading(out[-2], out[-1]); at = out[-1]
    line = LineString(out) if len(out) > 1 else None
    if line and line.length > REACH: line = LineString([line.interpolate(d) for d in np.linspace(0, REACH, 60)])
    return line, used


def solve(decks, stubs, streets, ground, level, tracks=()):
    """decks: (width, line). stubs: lines that end in the air. streets: rows with name, width, line.
    tracks: railway lines on the ground.
    ground(x, z) is the height of the ground and level(x, z) the storey the map gives a bridge.
    Returns rows of (width, [x, z, height, height above the ground], 
    [does the start stop in the air, the end, points on the ramp at the start, at the end])."""
    streets = [r for r in streets if len(r[2]) > 1]
    tree = STRtree([LineString(r[2]) for r in streets]); rail = STRtree(list(tracks))
    ends = [q for _, p in decks for q in (p[0], p[-1])]
    tips = [(n, k, p[-k], heading(p[-2 if k else 1], p[-k])) for n, (_, p) in enumerate(decks) for k in (0, 1)]

    def leads(n, k):
        """Do all bridges that meet here come from the same side, like the two halves of a wide road? Then the widest takes the ramp."""
        q, way = tips[2 * n + k][2:]; met = [t for t in tips if math.dist(t[2], q) < 2]
        return max(met, key=lambda t: decks[t[0]][0])[:2] == (n, k) and all(t[3][0] * way[0] + t[3][1] * way[1] > .85 for t in met)

    roads = []
    for n, (w, p) in enumerate(decks):
        parts, taken, loose = [LineString(p)], set(), []
        for k, (q, inner) in enumerate(((p[0], p[1]), (p[-1], p[-2]))):
            if sum(math.dist(q, e) < 2 for e in ends) > 1 and not leads(n, k): loose.append(None); continue
            ramp, used = walk(tuple(q), heading(inner, q), streets, tree)
            taken |= used; loose.append(ramp)
        roads.append(dict(w=w, line=parts[0], ramps=loose, used=taken, stub=False))
    # Two bridges close together on one street: a ramp that runs into the next bridge ends there, at its height, and that
    # bridge needs no ramp of its own back. Otherwise the two ramps lie across each other and leave a step in the road.
    joined = set()
    for n, r in enumerate(roads):
        for e in (0, 1):
            ramp = r['ramps'][e]
            if not ramp: continue
            met = [(ramp.project(Point(q)), m, f, tuple(q)) for m, o in enumerate(roads) if m != n for f, q in enumerate((o['line'].coords[0], o['line'].coords[-1])) if ramp.distance(Point(q)) < 2]
            met = [t for t in met if t[0] > 1]
            if not met: continue
            d, m, f, q = min(met); r['ramps'][e] = LineString([*substring(ramp, 0, d).coords[:-1], q])
            if (m, f) not in joined: roads[m]['ramps'][f] = None  # unless that one runs on into a third bridge
            joined.add((n, e)); ends.append(q)
    # A road that joins such a ramp climbs with it from where the two come together, or it would end at the foot of a wall. A
    # slip road does so at any angle and where it crosses the ramp, any other road only where it runs into it side by side.
    raised = [(r, l) for r in roads for l in r['ramps'] if l]; ties = collections.defaultdict(list); joins = []
    for r, ramp in raised:
        foot = Point(ramp.coords[-1])
        for i in tree.query(ramp.buffer(10)):
            line = LineString(streets[i][2]); slip = not streets[i][0] and streets[i][3:4] == [1]; met = [(0, 1), (line.length, -1)]
            if slip: x = line.intersection(ramp); met += [(line.project(q), 0) for q in getattr(x, 'geoms', [x]) if q.geom_type == 'Point']
            met = [t for t in met if ramp.distance(line.interpolate(t[0])) < 2]; beside = line.project(foot)
            # a slip road that left the freeway shortly before the ramp, and still runs on its tar
            if slip and line.distance(foot) < (r['w'] + streets[i][1]) / 2 - 1 and all(abs(t - beside) > 12 for t, _ in met): met.append((beside, 1))
            for t, way in met:
                q = line.interpolate(t); d = ramp.project(q)
                if line.length < 12: continue
                a, b = (ramp.interpolate(min(max(d + k, 0), ramp.length)).coords[0] for k in (-6, 6)); u, v = heading(a, b), heading(q.coords[0], line.interpolate(t + 6 * way).coords[0])
                if slip and ramp.distance(q) < 2 or abs(u[0] * v[0] + u[1] * v[1]) > .8: ties[i].append((t, r))
    solid = [l for _, l in raised] + [r['line'] for r in roads]
    for i, met in ties.items():
        met.sort(key=lambda m: m[0]); met = [m for n, m in enumerate(met) if not n or m[0] - met[n - 1][0] > 6]; line = LineString(streets[i][2])
        parts = [(met[0], None, met[0][0], 0), (met[-1], None, met[-1][0], line.length)]
        for a, b in zip(met, met[1:]):  # a short way from one ramp to the next stays up
            m = (a[0] + b[0]) / 2; parts += [(a, b, a[0], b[0])] if b[0] - a[0] < 140 else [(a, None, a[0], m), (b, None, b[0], m)]
        for a, b, t, end in parts:
            if abs(end - t) < 12: continue
            end = t + max(-REACH, min(REACH, end - t)); l = substring(line, t, end)
            if all(any(o.distance(l.interpolate(k)) < 1.5 for o in solid) for k in (10, 30, 60) if k < l.length): continue  # that is the ramp itself
            joins.append(dict(w=streets[i][1] + .5, line=substring(l, 0, 2), ramps=[None, substring(l, 2, l.length)], used={i}, stub=False, ties=[(0, a[1])] + ([(-1, b[1])] if b else [])))
            ends.extend([l.coords[0]] * 2)
            for _, o in (a, b or a): o['used'].add(i)
    for r in joins: r['used'] = r['used'].union(*[o['used'] for _, o in r['ties']])
    roads += joins
    for p in stubs: roads.append(dict(w=UNFINISHED, line=LineString(p), ramps=[None, None], used=set(), stub=True))
    # samples
    X, seg, kind = [], [], []   # kind: 0 bridge, 1 ramp on a ground road
    for n, r in enumerate(roads):
        a, b = r['ramps']; c = list(r['line'].coords)
        full = LineString((list(a.coords)[:0:-1] if a else []) + c + (list(b.coords)[1:] if b else []))
        lead = a.length if a else 0; m = max(2, round(full.length / STEP)); r['at'] = []
        for d in np.linspace(0, full.length, m + 1):
            q = full.interpolate(d); r['at'].append(len(X)); X.append((q.x, q.y)); seg.append(n)
            kind.append(int(d < lead - .1 or d > lead + r['line'].length + .1))
        r['full'] = full
    N = len(X); G = np.array([ground(*q) for q in X]); L = [level(*q) for q in X]
    rows, rhs, cost, low, high = [], [], [1e-3] * N, list(G), [None] * N

    def slack(c):
        cost.append(c); low.append(0); high.append(None); return len(cost) - 1

    def at_least(terms, v):      # sum of terms >= v
        rows.append([(i, -k) for i, k in terms]); rhs.append(-v)

    def equal(terms, v, c):
        s = slack(c); at_least(terms + [(s, 1)], v); at_least([(i, -k) for i, k in terms] + [(s, 1)], -v)

    free = set()
    for n, r in enumerate(roads):
        I = r['at']; d = r['full'].length / (len(I) - 1)
        for i, j in zip(I, I[1:]):
            s = slack(60); 
            for a, b in ((i, j), (j, i)): at_least([(a, 1), (b, -1), (s, 1)], -GRADE * d)
            high[s] = (STEEPEST - GRADE) * d
        for i, j, k in zip(I, I[1:], I[2:]): equal([(i, 1), (j, -2), (k, 1)], 0, 4)
        for e, ramp in ((0, r['ramps'][0]), (-1, r['ramps'][1])):
            q = r['full'].coords[e]
            if (n, -e) in joined: continue
            if any(k == e for k, _ in r.get('ties', ())): continue
            if ramp: equal([(I[e], 1)], G[I[e]], 1000)
            elif r['stub'] and min(o['line'].distance(Point(q)) for o in roads if o is not r) > 7 or not r['stub'] and sum(math.dist(q, x) < 2 for x in ends) < 2: free.add(I[e])
    # the same point on two roads has one height
    for a in range(len(roads)):
        for e in (0, -1):
            i = roads[a]['at'][e]
            for b in range(a):
                for f in (0, -1):
                    j = roads[b]['at'][f]
                    if math.dist(X[i], X[j]) < 2: equal([(i, 1), (j, -1)], 0, 1000)
    # and so do bridges that share one ramp, where it begins
    for a, r in enumerate(roads):
        for k, ramp in enumerate(r['ramps']):
            if not ramp or (a, k) in joined: continue
            q = r['line'].coords[-k]; f = r['full'].project(Point(q)) / r['full'].length * (len(r['at']) - 1); j = min(int(f), len(r['at']) - 2); f -= j
            for b, o in enumerate(roads):
                for e in (0, -1):
                    if b != a and o['ramps'][e] is None and not o['stub'] and math.dist(o['line'].coords[e], q) < 2: equal([(o['at'][e], 1), (r['at'][j], f - 1), (r['at'][j + 1], -f)], 0, 1000)
    # a road that joins a ramp has its height where they meet
    for r in joins:
        for e, o in r['ties']:
            f = o['full'].project(Point(r['full'].coords[e])) / o['full'].length * (len(o['at']) - 1); j = min(int(f), len(o['at']) - 2); f -= j
            equal([(r['at'][e], 1), (o['at'][j], f - 1), (o['at'][j + 1], -f)], 0, 500)
    lines = STRtree([r['full'] for r in roads])
    way = lambda r, d: heading(*[tuple(r['full'].interpolate(min(max(d + k, 0), r['full'].length)).coords[0]) for k in (-3, 3)])
    lone = collections.defaultdict(list)
    for i, q in enumerate(X):
        n, r, p = seg[i], roads[seg[i]], Point(X[i]); mine = way(r, r['full'].project(p))
        # other bridges: alongside they join, across they pass over or under
        for m in lines.query(p.buffer(12)):
            o = roads[m]
            if m == n or o['full'].distance(p) > (r['w'] + o['w']) / 2 - .4: continue
            d = o['full'].project(p); t = way(o, d); dot = abs(mine[0] * t[0] + mine[1] * t[1]); f = d / o['full'].length * (len(o['at']) - 1)
            k = min(int(f), len(o['at']) - 2); f -= k; there = [(o['at'][k], f - 1), (o['at'][k + 1], -f)]
            lv = L[o['at'][k]]
            tips = [r['line'].coords[e] for e in (0, -1)] + [o['line'].coords[e] for e in (0, -1)]
            joint = any(p.distance(Point(q)) < 130 and max(r['line'].distance(Point(q)), o['line'].distance(Point(q))) < (6 if r['stub'] or o['stub'] else 2) for q in tips)
            other = kind[o['at'][k]]
            if dot < .85 and not joint and kind[i] != other and L[i] == lv == 1:
                at_least([(i, -1), (slack(100), 1)], -G[i]) if kind[i] else at_least([(i, 1), (slack(100), 1)], G[i] + CLEAR)
                continue
            if dot > .85 and (joint or L[i] == lv): equal([(i, 1)] + there, 0, 60)
            elif L[i] > lv: at_least([(i, 1), (slack(40), 1)] + there, CLEAR)
            elif L[i] == lv: equal([(i, 1)] + there, 0, 10)
        # streets on the ground
        for m in tree.query(p.buffer(14)):
            if m in r['used']: continue
            line = LineString(streets[m][2]); gap = line.distance(p) - streets[m][1] / 2
            if kind[i]:
                if gap < 1.5 and line.crosses(r['full']) | line.touches(r['full']) | (min(r['full'].distance(Point(streets[m][2][e])) for e in (0, -1)) < 1): at_least([(i, -1), (slack(30), 1)], -G[i])
                continue
            if gap > r['w'] / 2 - .5: continue
            if any(line.distance(Point(q)) < 3 and p.distance(Point(q)) < 45 for q in (r['line'].coords[0], r['line'].coords[-1])) and not r['stub']: continue
            at_least([(i, 1), (slack(100), 1)], G[i] + CLEAR)
        if kind[i] == 0:
            if len(rail.query(p.buffer(r['w'] / 2 + 3), predicate='intersects')): at_least([(i, 1), (slack(1000), 1)], G[i] + WIRES)
            reach_ = min([r['line'].project(p) if r['ramps'][0] else 1e9, r['line'].length - r['line'].project(p) if r['ramps'][1] else 1e9])
            if reach_ > 110: at_least([(i, 1), (slack(.5), 1)], G[i] + 6.5 + (1.5 if L[i] > 1 else 0))
    M = sp.lil_matrix((len(rows), len(cost)))
    for k, t in enumerate(rows):
        for i, v in t: M[k, i] += v
    ans = scipy.optimize.linprog(cost, A_ub=M.tocsr(), b_ub=rhs, bounds=list(zip(low, high)), method='highs')
    if ans.x is None: raise SystemExit('flyovers: ' + ans.message)
    Y = ans.x[:N]; out = []
    for r in roads:
        I = list(r['at']); h = [Y[i] - G[i] for i in I]
        if r.get('ties') and max(h) < .8: continue
        while len(I) > 2 and kind[I[0]] and h[1] < .05: I.pop(0); h.pop(0)
        while len(I) > 2 and kind[I[-1]] and h[-2] < .05: I.pop(); h.pop()
        out.append([r['w'], [[round(X[i][0], 1), round(X[i][1], 1), round(float(Y[i]), 2), round(float(Y[i] - G[i]), 2)] for i in I],
                    [int(I[0] in free) * (2 if r['stub'] else 1), int(I[-1] in free) * (2 if r['stub'] else 1), *(next((n for n, i in enumerate(o) if not kind[i]), 0) for o in (I, I[::-1]))]])
    return out
