"""True widths and shapes for the raised freeway of the Foreshore: Helen Suzman Boulevard, Nelson Mandela Boulevard,
their ramps and the four ends that were never finished.

    pip install numpy shapely
    python tools/foreshore_decks.py      # changes the raised roads in city/land.js, once

The map gives a line for each road and no width. `tools/city.py join` calls shape() on the rows that tools/flyovers.py
makes, so the command above is only for a land.js that was made before. The lines are OpenStreetMap's. The widths were
judged by eye from aerial pictures, to within about a metre, and the heights are estimates.

  * Each carriageway gets the width it has, and narrows gradually where it forks.
  * All of it stands LIFT higher, so that there is room under the deep concrete girders.
  * The unfinished roads don't lie on top of the finished ones. They run beside them, as bare strips of concrete that
    get narrower until they end against the other carriageway.

A point of a road can have a fifth number: the width there, where it differs from that of the whole road.
"""
import json, math, os, re, sys
import numpy as np
from shapely.geometry import LineString, Point

LIFT = 1.18
STUB, TAPER, KERB, SLIT = 'Unfinished flyover', 45, .1, .5  # KERB: how far a strip reaches under the road beside it
# start, end and width of each road, to find it again when the tables are made anew
ROADS = [
    ((2815, -605), (3402, -101), 14), ((3423, -36), (2809, -586), 15),                                  # Helen Suzman Boulevard
    ((3074, -503), (3405, -151), 14), ((3418, -116), (3116, -473), 11),                                 # its unfinished ends
    ((3596, -186), (3818, -212), 15), ((3818, -212), (4311, 122), 15), ((4238, 155), (3763, -132), 16),  # Nelson Mandela Boulevard, west
    ((4311, 122), (4714, 461), 11), ((4311, 122), (4722, 422), 11), ((4722, 422), (4840, 521), 10.5),
    ((4626, 632), (4238, 155), 11), ((4794, 539), (4238, 155), 10.5),
    ((4434, 911), (4587, 407), 10.5), ((4530, 296), (4715, 463), 10.5),                                 # unfinished
    ((4714, 461), (4662, 646), 12), ((4661, 647), (4463, 1089), 12), ((4463, 1089), (4468, 1123), 12),
    ((4613, 653), (4626, 632), 12), ((4456, 829), (4611, 655), 12), ((4440, 869), (4456, 829), 12), ((4453, 1122), (4440, 871), 12),
    ((4487, 1269), (4453, 1122), 14), ((4468, 1123), (4475, 1192), 14), ((4475, 1192), (4530, 1309), 14),
    ((4597, 1406), (4487, 1269), 14), ((4530, 1309), (4662, 1455), 14), ((4761, 1584), (4597, 1406), 14), ((4662, 1455), (4773, 1575), 14),
    ((4453, 1122), (4374, 786), 8.5), ((4390, 757), (4470, 1089), 8.5), ((4470, 1089), (4468, 1123), 8.5),                  # ramps
    ((4487, 1269), (4253, 1095), 8.5), ((4469, 1119), (4662, 1455), 8.5)]

# corners of buildings right beside a road, which has to narrow for them: the road, the corner, whether it stays narrow from there on
CORNERS = [(1, (3305.7, -197.2), False)]
# where a road opens out on its left before it ends: the road, and by how much at so many metres from its end
WIDER = [(6, [(0, 4.2), (23, 3.3), (43, 2.8), (73, 1.5), (93, .9), (113, .6), (133, 0)])]
LONGER = [((4238, 155), 72)]  # where two roads run together over a longer way than TAPER, so that together they keep the same width
FOOT, BEND = .067, 12  # how steeply a ramp climbs from the street, and over how many metres it bends up to that


def way(p, i):
    a, b = p[max(i - 1, 0)], p[min(i + 1, len(p) - 1)]; l = math.dist(a[:2], b[:2]) or 1
    return (b[0] - a[0]) / l, (b[1] - a[1]) / l


def run(p):
    return np.r_[0, np.cumsum([math.dist(a[:2], b[:2]) for a, b in zip(p, p[1:])])]


def at(p, x, z):
    """Nearest place on a road: distance, height, height above the ground."""
    best = (1e9, 0, 0)
    for a, b in zip(p, p[1:]):
        dx, dz = b[0] - a[0], b[1] - a[1]; t = min(max(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz or 1), 0), 1)
        d = math.hypot(x - a[0] - t * dx, z - a[1] - t * dz)
        if d < best[0]: best = (d, a[2] + t * (b[2] - a[2]), a[3] + t * (b[3] - a[3]))
    return best


def beside(line, main, far, w, high, apart=2.5):
    """A strip up to w wide along `line`, cut to what the roads in `main` leave free and what is nearer to them than to `far`."""
    out = []
    for i, (x, z) in enumerate(line):
        dx, dz = way(line, i); free = []; near = [(m, p) for m, p in main if abs(at(p, x, z)[1] - high[i]) < apart or not high[i]]  # not one that passes underneath
        for o in np.arange(-w / 2 - 3, w / 2 + 3.01, .1):
            X, Z = x + o * dz, z - o * dx
            gap = min((at(p, X, Z)[0] - m / 2 for m, p in near), default=99)
            ok = gap > -KERB and (not far or min(at(p, X, Z)[0] - m / 2 for m, p in far) > (gap + 2 * SLIT if near else SLIT))
            free.append(o if ok else None)
        runs, now = [], []
        for o in free + [None]:
            if o is None:
                if now: runs.append(now)
                now = []
            else: now.append(o)
        best = max(runs, key=len, default=[0])
        # the full width is not needed on the side away from the road
        a, b = best[0], best[-1]
        if b - a > w: a, b = ((a, a + w) if abs(a) < abs(b) else (b - w, b)) if abs(a + b) > .3 else (-w / 2, w / 2)
        out.append((x + (a + b) / 2 * dz, z - (a + b) / 2 * dx, b - a))
    return out


def smooth(v, n):
    v = np.array(v, float); pad = np.r_[v[:1].repeat(n), v, v[-1:].repeat(n)]
    return np.convolve(pad, np.ones(2 * n + 1) / (2 * n + 1), 'valid')


def lift(q, y):
    q[3] = round(float(q[3] + y - q[2]), 2); q[2] = round(float(y), 2)


def level(y, m=10):
    """Fill the dips up to 120 m long and round off the bends. Both ends keep their height."""
    n, k = len(y), m; y = np.array(y, float); span = lambda v, f: np.array([f(np.r_[[v[0]] * max(k - i, 0), v[max(i - k, 0):i + k + 1], [v[-1]] * max(i + k + 1 - n, 0)]) for i in range(n)])
    full = np.maximum(y, span(span(y, np.max), np.min)); full[0], full[-1] = y[0], y[-1]
    for _ in range(2): full = np.array([full[i - m:i + m + 1].mean() for i in range(n) for m in [min(i, n - 1 - i, 4)]])
    return full


def flare(rows, main, most=40):
    """A ramp that leaves a wider road, or runs into it, starts as wide as that road is. From there its outer edge runs straight
    to where the ramp itself comes as far out, so that the wall on it has no jog. The inner edge lies on the road beside it."""
    for n in main:
        p, w = rows[n][1], rows[n][0]
        if w > 9 or any(len(q) > 4 for q in p): continue
        for e in (0, -1):
            here = [(m, f) for m in main if m != n and rows[m][0] > 9 for f in (0, -1) if math.dist(rows[m][1][f][:2], p[e][:2]) < 2.5]
            arm = [m for m, f in here if f == e]; trunk = [(m, f) for m, f in here if f != e]
            if not arm or not trunk: continue
            q = p if e == 0 else p[::-1]; m, f = trunk[0]; o = rows[m][1]; a, b = o[f], o[1 if f == 0 else -2]; h = (a[4] if len(a) > 4 else rows[m][0]) / 2
            dx, dz = a[0] - b[0], a[1] - b[1]; l = math.hypot(dx, dz); dx /= l; dz /= l
            see = lambda x, z: ((x - a[0]) * dx + (z - a[1]) * dz, (x - a[0]) * dz - (z - a[1]) * dx)  # how far from the joint, and how far to the left
            far = [see(*k[:2]) for k in q]; o = rows[arm[0]][1]; k = min(len(q), len(o), 9) - 1; side = 1 if far[k][1] > see(*(o if e == 0 else o[::-1])[k][:2])[1] else -1
            steep = [(side * v + w / 2 - h) / d for d, v in far[1:] if d < most]; last = 1 + int(np.argmax(steep)); wide = [w] * len(q); wide[0] = 2 * h
            for _ in range(40):
                for i in range(1, last):
                    u, v = way([k[:2] for k in q], i); c = u * (q[i + 1][0] - q[i][0]) + v * (q[i + 1][1] - q[i][1]); c /= math.dist(q[i + 1][:2], q[i][:2])
                    d, out = see(q[i][0] + side * wide[i] / 2 / c * v, q[i][1] - side * wide[i] / 2 / c * u); more = h + max(steep) * d - side * out
                    wide[i] += more; q[i][0] += side * more / 2 * v; q[i][1] -= side * more / 2 * u
            for i in range(last): q[i][:2] = [round(c, 2) for c in q[i][:2]]; q[i][4:] = [round(wide[i], 2)]


def tuck(rows, main, stub):
    """Smoothing leaves up to a metre between a strip and the road it runs beside. It gets wider on that side until it reaches under the road."""
    for n in stub:
        p = rows[n][1]; old = [k[:2] for k in p]
        for i, q in enumerate(p):
            w = q[4] if len(q) > 4 else rows[n][0]; best = (1.2,)
            for m in main:
                for a, b in zip(rows[m][1], rows[m][1][1:]):
                    ux, uz = b[0] - a[0], b[1] - a[1]; t = min(max(((q[0] - a[0]) * ux + (q[1] - a[1]) * uz) / (ux * ux + uz * uz or 1), 0), 1); x, z = a[0] + t * ux, a[1] + t * uz
                    half = [(k[4] if len(k) > 4 else rows[m][0]) / 2 for k in (a, b)]; gap = math.dist((x, z), q[:2]) - half[0] - t * (half[1] - half[0]) - w / 2
                    if abs(gap) < abs(best[0]) and abs(a[2] + t * (b[2] - a[2]) - q[2]) < 1.1: best = (gap, x, z)
            if len(best) < 2 or best[0] < -KERB: continue
            dx, dz = way(old, i); more = best[0] + KERB; side = 1 if (best[1] - q[0]) * dz - (best[2] - q[1]) * dx > 0 else -1
            q[0] = round(q[0] + side * more / 2 * dz, 2); q[1] = round(q[1] - side * more / 2 * dx, 2); q[4:] = [round(w + more, 2)]


def widen(w, p, more):
    s = run(p); old = [q[:2] for q in p]
    for i, q in enumerate(p):
        e = float(np.interp(s[-1] - s[i], *zip(*more))); dx, dz = way(old, i)
        if e: q[:2] = [round(q[0] + e / 2 * dz, 2), round(q[1] - e / 2 * dx, 2)]; q[4:] = [round(w + e, 2)]


def feet(rows, main):
    """level() starts each ramp with a step of up to two metres and leaves dips where two roads join. A ramp climbs from the
    street at FOOT instead, after a bend of BEND metres, until it is as high as the road was. A dip gets the height between its neighbours."""
    ends = {}
    for n in main:
        p = rows[n][1]; s = run(p)
        for e, near in (0, 1), (-1, -2):
            if p[e][3] > .3: ends.setdefault((round(p[e][0]), round(p[e][1])), []).append((p[e], p[near], e)); continue
            for q, d in zip(p, abs(s - s[e])):
                y = p[e][2] + FOOT * (d * d / 2 / BEND if d < BEND else d - BEND / 2)
                if q[2] > y: lift(q, max(y, q[2] - q[3]))
    for joint in ends.values():
        slope = lambda k: [(k * (b[2] - a[2])) / math.dist(a[:2], b[:2]) for a, b, e in joint if (e == 0) == (k > 0)]
        up, on = slope(-1), slope(1)
        if up and on and max(abs(a - b) for a in up for b in on) > .04:
            y = (np.mean([b[2] for _, b, e in joint if e]) + np.mean([b[2] for _, b, e in joint if not e])) / 2
            for a, _, _ in joint: lift(a, y)


def shape(rows):
    found = {}
    for n, row in enumerate(rows):
        p = row[1]
        for k, (a, b, w) in enumerate(ROADS):
            if math.dist(p[0][:2], a) < 12 and math.dist(p[-1][:2], b) < 12 and (row[0] > 9 or row[3] == STUB) == (w > 9) and k not in found and n not in found.values(): found[k] = n; row[0] = w
    if len(found) < len(ROADS): print('not found, so left as they were:', [ROADS[k][:2] for k in range(len(ROADS)) if k not in found])
    mine = sorted(found.values()); stub = [n for n in mine if rows[n][3] == STUB]; main = [n for n in mine if n not in stub]
    for n in mine:
        p = rows[n][1]; ground = [q[2] - q[3] for q in p]; y = level([g + q[3] * LIFT for g, q in zip(ground, p)])
        for q, g, v in zip(p, ground, y): q[2] = round(float(v), 2); q[3] = round(float(v - g), 2)
    # The map has gaps of up to two metres in Nelson Mandela Boulevard. Where they are widest flyovers.py would put up a barrier on each side.
    for n in main:
        for m in main:
            a, b = rows[n][1][-1], rows[m][1][0]
            if n != m and rows[n][2][1] == rows[m][2][0] < 2 and math.dist(a[:2], b[:2]) < 4: a[:4] = b[:4]; rows[n][2][1] = rows[m][2][0] = 0
    # where a road forks, both arms start as wide as it was
    for n in main:
        w, p = rows[n][:2]; s = run(p)
        if w < 9: continue
        for e in (0, -1):
            wide = max([rows[m][0] for m in main if m != n for f in (0, -1) if math.dist(rows[m][1][f][:2], p[e][:2]) < 2.5 and rows[m][0] > w], default=0)
            if wide:
                long = next((v for q, v in LONGER if math.dist(q, p[e][:2]) < 2.5), TAPER)
                for q, d in zip(p, s if e == 0 else s[-1] - s):
                    if d < long: q[4:] = [round(w + (wide - w) * (1 - d / long), 2)]
    # Helen Suzman Boulevard eastbound is down at street level where it passes under the two unfinished ends
    if {0, 2} <= set(found):
        p, o = rows[found[0]][1], rows[found[2]][1]; s, t = run(p), run(o)
        rest = s[-1] - s; k = int(np.argmin(abs(rest - 310))); j = int(np.argmin(abs(t - 230))); base = [q[2] - q[3] for q in p]
        for q, d in zip(o[j:], t[j:]): f = (d - t[j]) / (t[-1] - t[j]); lift(q, o[j][2] + f * (13.8 - o[j][2]) if f else o[j][2])
        aim = at(o, *p[int(np.argmin(abs(rest - 190)))][:2])[1] - 6.4
        y = level(np.interp(-rest[k:], [-rest[k], -190, 0], [p[k][2], aim, base[-1]]), 4)
        for q, v in zip(p[k:], y): lift(q, max(v, q[2] - q[3]))
    # a ramp comes level with the road it joins before the two touch
    for n in sorted(main, key=lambda n: rows[n][0]):
        if rows[n][0] > 9: continue
        p, s = rows[n][1], run(rows[n][1]); shift = [None] * len(p)
        for m in main:
            if rows[m][0] < 9: continue
            for i, q in enumerate(p):
                d, y, _ = at(rows[m][1], *q[:2]); c = min(range(len(rows[m][1])), key=lambda j: math.dist(rows[m][1][j][:2], q[:2])); u, v = way(p, i), way(rows[m][1], c)
                if d < (rows[m][0] + rows[n][0]) / 2 + .2 and abs(y - q[2]) < 2.6 and u[0] * v[0] + u[1] * v[1] > .8 and (shift[i] is None or d < shift[i][0]): shift[i] = (d, y - q[2])
        known = [i for i, v in enumerate(shift) if v]
        for i, q in enumerate(p):
            if not known: break
            j = min(known, key=lambda j: abs(s[j] - s[i])); lift(q, q[2] + shift[j][1] * max(0, 1 - abs(s[j] - s[i]) / 70))
    # the two directions stand side by side with a wall between them, not across each other
    was = {n: [(q[4] if len(q) > 4 else rows[n][0]) for q in rows[n][1]] for n in main}
    for n in main:
        for m in main:
            if m == n: continue
            P, O = rows[n][1], rows[m][1]
            for i, q in enumerate(P):
                c = min(range(len(O)), key=lambda j: math.dist(O[j][:2], q[:2])); d, y, _ = at(O, *q[:2]); u, v = way(P, i), way(O, c)
                if abs(y - q[2]) < 3 and u[0] * v[0] + u[1] * v[1] < -.7 and d < (was[n][i] + was[m][c]) / 2 + .1: q[4:] = [round(min(q[4] if len(q) > 4 else 99, max(d - .1, 7)), 2)]
    feet(rows, main)
    for k, corner, on in CORNERS:
        if k not in found: continue
        p = rows[found[k]][1]; s = run(p); c = min(range(len(p)), key=lambda i: math.dist(p[i][:2], corner)); room = 2 * at(p, *corner)[0] - 1
        for i, q in enumerate(p):
            most = room + max(0, 0 if on and i > c else abs(s[i] - s[c]) - 6) * .13
            if most < (q[4] if len(q) > 4 else rows[found[k]][0]): q[4:] = [round(float(most), 2)]
    for k, more in WIDER:
        if k in found: widen(*rows[found[k]][:2], more)
    flare(rows, main)
    pick = lambda k: rows[found[k]] if k in found else None
    road = lambda *ks: [(rows[found[k]][0], rows[found[k]][1]) for k in ks if k in found]
    north, south = road(7, 14, 15, 16), road(10, 17, 18, 19, 20)  # the two carriageways between the Foreshore and the railway
    if {12, 13, 14, 15} <= set(found):
        # the north one goes on beside its carriageway, on the inner side, down to the railway
        r = pick(13); p = r[1]; line = [q[:2] for q in p if at(north[0][1], *q[:2])[0] > 11.5]; line += [None]
        for _, m in north[:3]:
            for i, q in enumerate(m):
                dx, dz = way(m, i); side = min((1, -1), key=lambda s: min(at(o, q[0] + s * 11.2 * dz, q[1] - s * 11.2 * dx)[0] for _, o in south))
                line.append((q[0] + side * 11.2 * dz, q[1] - side * 11.2 * dx))
        k = line.index(None); a = line[:k]; b = line[k + 1:]; j = min(range(len(b)), key=lambda i: math.dist(b[i], a[-1])) + 2
        strip(r, a + b[j:], north, south)
        r = pick(12); strip(r, [q[:2] for q in r[1]][::-1], south, north)
    if {0, 1, 2, 3} <= set(found):
        r = pick(2); strip(r, [q[:2] for q in r[1]][::-1], road(0), road(1), 5.6)
        r = pick(3); strip(r, [q[:2] for q in r[1]], road(0, 1, 2), [])
    tuck(rows, main, stub)
    return rows


def strip(row, line, main, far, apart=2.5):
    """Put the strip along `line` in the place of an unfinished road. `line` starts at the end that hangs in the air."""
    own, w = row[1], row[0]; full = LineString(line); n = round(full.length / 6)
    line = [full.interpolate(d).coords[0] for d in np.linspace(0, full.length, n + 1)]
    high = [h if d < 6 else 0 for d, h, _ in (at(own, *q) for q in line)]  # 0: past the end of the mapped line, where it lies level with the road beside it
    cut = beside(line, main, far, w, high, apart); wide = [c[2] for c in cut]
    end = next((i for i, v in enumerate(wide) if i > n * .4 and v < 2.6), len(cut)); cut = cut[:end]
    x, z, wide = (smooth([c[k] for c in cut], 1 if apart < 3 else 4) for k in range(3))
    # its own height out in the air, and that of the road beside it from where the two touch
    y, h, off = [], [], []
    for X, Z, W in zip(x, z, wide):
        gap, Y, H = min(((at(p, X, Z)[0] - m / 2 - W / 2, *at(p, X, Z)[1:]) for m, p in main), key=lambda t: t[0]); mine = at(own, X, Z)
        y.append((mine[1], mine[2], Y, H, gap < .8 and (abs(Y - mine[1]) < 1.5 or mine[0] > 6)))
    first = next((i for i, v in enumerate(y) if v[4]), len(y)); p = []
    for i, (a, ha, b, hb, _) in enumerate(y):
        f = 1 if i >= first else max(0, 1 - (first - i) * 6 / 60); f = f * f * (3 - 2 * f)
        ref = y[first] if first < len(y) else (a, ha, a, ha)
        Y, H = (b, hb) if i >= first else (a + f * (ref[2] - ref[0]), ha + f * (ref[3] - ref[1]))
        p.append([round(float(v), 2) for v in (x[i], z[i], Y, H, wide[i])])
    for q, v in zip(p, level([q[2] for q in p], 4)): lift(q, v)
    flags = [2, 0, 0, 0]
    if row[2][1] == 2 and row[2][0] != 2: p, flags = p[::-1], [0, 2, 0, 0]
    row[1], row[2] = p, flags


if __name__ == '__main__':
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'city', 'land.js'); s = open(path, encoding='utf8').read()
    k = s.index('"decks":') + 8; rows, end = json.JSONDecoder().raw_decode(s, k)
    if any(len(q) > 4 for r in rows for q in r[1]): sys.exit('city/land.js has the widths already')
    before = json.dumps(rows); shape(rows)
    open(path, 'w', encoding='utf8').write(s[:k] + json.dumps(rows, separators=(',', ':'), ensure_ascii=False) + s[end:])
    print(sum(a != b for a, b in zip(json.loads(before), rows)), 'raised roads changed')
