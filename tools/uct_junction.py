"""The ground where Woolsack Drive passes under the M3 and reaches the University of Cape Town.

The M3 crosses it on a bridge, and four slip roads join the two. The measured heights are too coarse for the banks that the M3
runs on there, so it stood on concrete walls of up to 2.5 m and the slip roads ended at their foot. This raises the ground
under the M3 on both sides of the bridge, lets it fall to the slip roads and to Woolsack Drive in grass banks, and gives the
M3 one even climb. Writes city/uct-junction-ground.js.

    python3 tools/uct_junction.py      # needs numpy and shapely; again after tools/city.py join

Streets are OpenStreetMap's (ODbL). The new heights are estimates: the M3 keeps the height that it has at both ends, and the
bridge clears the road under it by 5.2 m.
"""
import base64, json, math, os
import numpy as np
from shapely.geometry import LineString, Point

CITY = os.path.join(os.path.dirname(__file__), '..', 'city')
HX, HZ, HC = -1420, -2500, 14
BOX = 7274, 4080, 7470, 4416           # the grid points that may move
FROM, TO = (7431, 4099), (7292, 4409)  # the M3 has the height of the ground here, north and south of the bridge
CLEAR, SLAB = 5.2, .72                 # from the road under the bridge to its underside, and how thick it is
SLIP_ENDS = [  # where the slip roads begin, which tells them from the other streets
    (7314.2, 4102.5), (7320.8, 4188.9), (7352.1, 4157.9), (7367.7, 4213.9), (7370.4, 4253), (7401.2, 4269.8), (7416.5, 4243.8), (7446.1, 4082.5)]
OPEN = 13                              # the bridge is open this far on both sides of the middle of the road under it


def table(name):
    text = open(f'{CITY}/{name}.js', encoding='utf8').read(); return json.loads(text[text.index('{'):text.rindex('}') + 1])


def every(line, step):
    n = max(1, round(line.length / step)); return [(d, *line.interpolate(d).coords[0]) for d in np.linspace(0, line.length, n + 1)]


def side(line, d):
    a, b = (line.interpolate(min(max(d + k, 0), line.length)) for k in (-2, 2)); l = a.distance(b); return -(b.y - a.y) / l, (b.x - a.x) / l


def main():
    land = table('land'); W = land['w']; H = np.frombuffer(base64.b64decode(land['h']), '<u2').reshape(land['n'], W) / 20 - 20
    streets = table('south')['R']; start = lambda q: next(r for r in streets if math.dist(r[2][0], q) < .2)
    m3 = [d for d in land['decks'] if d[3] == 'Rhodes Drive' and any(math.dist(q[:2], (7354, 4250)) < 12 for q in d[1])]; assert len(m3) == 2
    i0, j0, i1, j1 = round((BOX[0] - HX) / HC), round((BOX[1] - HZ) / HC), round((BOX[2] - HX) / HC), round((BOX[3] - HZ) / HC)
    w, n = i1 - i0 + 1, j1 - j0 + 1; old = H[j0:j1 + 1, i0:i1 + 1]
    rows, rhs = [], []

    def at(x, z):
        u, v = (x - HX) / HC - i0, (z - HZ) / HC - j0
        if not (0 <= u <= w - 1 and 0 <= v <= n - 1): return None
        i, j = min(int(u), w - 2), min(int(v), n - 2); f, g = u - i, v - j; r = np.zeros(w * n)
        r[j * w + i] = (1 - f) * (1 - g); r[j * w + i + 1] = f * (1 - g); r[(j + 1) * w + i] = (1 - f) * g; r[(j + 1) * w + i + 1] = f * g
        return r

    def want(r, y, weight): rows.append(r * weight); rhs.append(y * weight)

    # the M3 as one line between its halves, with an even climb, a little rounded over the bridge
    under = [LineString(start(q)[2]) for q in ((7332.8, 4233.3), (7453.4, 4305.9), (7320.8, 4188.9))]
    half = [LineString([q[:2] for q in d[1]]) for d in m3]; axis = LineString([((a[1] + b[1]) / 2, (a[2] + b[2]) / 2) for a, b in zip(every(half[0], 6), every(half[1], 6)[::-1])])
    if axis.coords[0][1] > axis.coords[-1][1]: axis = axis.reverse()
    ground = lambda x, z: float(at(x, z) @ old.ravel())
    s0, s1 = axis.project(Point(FROM)), axis.project(Point(TO)); mid = axis.project(axis.intersection(under[0]))
    road = ground(*axis.interpolate(mid).coords[0]) - .4; y0, y1 = ground(*axis.interpolate(s0).coords[0]), ground(*axis.interpolate(s1).coords[0]); top = road + CLEAR + SLAB
    xs = np.array([s0, mid - 6, mid + 6, s1]); ys = [y0, top - .3, top + .3, y1]
    fine = np.arange(s0 - 60, s1 + 61); raw = np.interp(fine, xs, ys)
    for k, s in enumerate(fine):  # beyond both ends it goes on as the ground does
        if s < s0 or s > s1: q = axis.interpolate(min(max(s, 0), axis.length)); raw[k] = ground(q.x, q.y) if at(q.x, q.y) is not None else (y0 if s < s0 else y1)
    kernel = np.hanning(61); kernel /= kernel.sum(); smooth = np.convolve(np.pad(raw, 30, 'edge'), kernel, 'valid')
    ease = np.clip(np.minimum(fine - s0, s1 - fine) / 30, 0, 1); climb = raw * (1 - ease) + smooth * ease
    height = lambda s: float(np.interp(s, fine, climb))
    print('road under the bridge', round(road, 2), 'M3 there', round(top, 2), 'steepest', round(np.abs(np.diff(climb[60:-60])).max(), 3))

    for d, x, z in every(axis, 5):
        if not s0 - 10 < d < s1 + 10 or abs(d - mid) < 26: continue
        a, b = side(axis, d)
        for o in (-11.5, -8, -3, 3, 8, 11.5):
            r = at(x + a * o, z + b * o)
            if r is not None: want(r, height(d) - .06, 6)
    # Woolsack Drive stays as it is, a little lower under the bridge
    for line in under:
        for d, x, z in every(line, 5):
            p = Point(x, z); low = .4 * max(0, 1 - p.distance(axis) / 45)
            for o in (-6, 0, 6):
                a, b = side(line, d); r = at(x + a * o, z + b * o)
                if r is not None: want(r, ground(x, z) - low, 5)
    # the slip roads: level across, an even slope along, and the height of the M3 while they lie on its tar
    for q in SLIP_ENDS:
        line = LineString(start(q)[2]); before = []
        for d, x, z in every(line, 5):
            r = at(x, z)
            if r is None: before = []; continue
            a, b = side(line, d); s = axis.project(Point(x, z))
            if axis.distance(Point(x, z)) < 15 and s0 < s < s1 and abs(s - mid) > 26: want(r, height(s) - .06, 5)
            for o in (-4, 4):
                e = at(x + a * o, z + b * o)
                if e is not None: want(e - r, 0, 4)
            if len(before) > 1: want(before[-2] - 2 * before[-1] + r, 0, 8)
            before.append(r)
            want(r, ground(x, z), .15)
    # elsewhere the slopes run evenly, close to what was measured, and the rim does not move
    for j in range(n):
        for i in range(w):
            k = j * w + i; e = np.zeros(w * n); e[k] = 1; p = Point(BOX[0] + i * HC, BOX[1] + j * HC); rim = i in (0, w - 1) or j in (0, n - 1)
            want(e, old[j, i], 100 if rim else .1 + .9 * min(1, max(0, axis.distance(p) - 30) / 60))
            if not rim:
                l = -4 * e
                for m in (k - 1, k + 1, k - w, k + w): l[m] += 1
                want(l, 0, .25)
    new = np.linalg.lstsq(np.array(rows), np.array(rhs), rcond=None)[0].reshape(n, w).round(2)
    out = []
    for j in range(1, n - 1):
        for i in range(1, w - 1):
            if abs(new[j, i] - old[j, i]) >= .1: out.append([BOX[0] + i * HC, BOX[1] + j * HC, float(new[j, i])])
    flat = old.copy().ravel()
    for x, z, y in out: flat[round((z - BOX[1]) / HC) * w + round((x - BOX[0]) / HC)] = y
    decks = []
    for d in m3:
        line = LineString([q[:2] for q in d[1]]); p = []
        for q in d[1]:
            s = axis.project(Point(q[:2])); g = at(*q[:2]); g = float(g @ flat) if g is not None else q[2] - q[3]
            y = height(s) if s0 < s < s1 else g; p.append([q[0], q[1], round(max(y, g), 2), round(max(0, y - g), 2)])
        off = [abs(axis.project(Point(q[:2])) - mid) for q in p]; up = next(k for k, o in enumerate(off) if o < OPEN); down = next(k for k, o in enumerate(off[::-1]) if o < OPEN)
        decks.append([d[1][0][:2], p, [0, 0, up, down]]); print('M3', [(q[1], q[2], q[3]) for q in p][::4], up, down, len(p))
    open(f'{CITY}/uct-junction-ground.js', 'w', encoding='utf8').write(
        '// The banks of the M3 where Woolsack Drive passes under it and reaches the university, and the climb of the M3 over the bridge.\n'
        '// Made by tools/uct_junction.py. Loaded after city/land.js and before index.html, which makes the ground and the raised roads.\n'
        f'CITY.heights.push(...{json.dumps(out, separators=(",", ":"))})\n'
        f'for(let [[x,z],p,flags] of {json.dumps(decks, separators=(",", ":"))}){{let d=CITY.land.decks.find(d=>d[3]===\'Rhodes Drive\'&&Math.hypot(d[1][0][0]-x,d[1][0][1]-z)<1);if(d){{d[1]=p;d[2]=flags}}}}\n')
    print(len(out), 'grid points, from', min(q[2] - old[round((q[1] - BOX[1]) / HC), round((q[0] - BOX[0]) / HC)] for q in out).round(1), 'to', max(q[2] - old[round((q[1] - BOX[1]) / HC), round((q[0] - BOX[0]) / HC)] for q in out).round(1))


if __name__ == '__main__': main()
