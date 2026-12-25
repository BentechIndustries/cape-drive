"""Model the bronze statues: Nobel Square's four laureates, Jan van Riebeeck and Maria de la Quellerie.

    pip install numpy scikit-image fast-simplification
    python tools/statues.py            # writes city/statues-data.js

Every figure is a sum of soft solids (a signed distance function), judged by eye from photographs of the real bronzes.
Units are centimetres for a figure 230 cm tall: x to the figure's own left, y up, z the way it faces.
"""
import base64, os, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'city', 'statues-data.js')
A = lambda *v: np.array(v, np.float32)


# ------------------------------------------------------------------ solids
def ell(p, c, r):
    q = p - A(*c); r = A(*r)
    k0 = np.linalg.norm(q / r, axis=1); k1 = np.linalg.norm(q / (r * r), axis=1)
    return k0 * (k0 - 1) / np.maximum(k1, 1e-6)


def cone(p, a, b, ra, rb=None):
    a, b = A(*a), A(*b); rb = ra if rb is None else rb
    d = b - a; t = np.clip(((p - a) @ d) / (d @ d), 0, 1)
    return np.linalg.norm(p - a - t[:, None] * d, axis=1) - (ra + (rb - ra) * t)


def chain(p, pts, rs, k=2):
    d = cone(p, pts[0], pts[1], rs[0], rs[1])
    for i in range(1, len(pts) - 1): d = smin(d, cone(p, pts[i], pts[i + 1], rs[i], rs[i + 1]), k)
    return d


def box(p, c, h, r=.5, axes=None):
    q = p - A(*c)
    if axes is not None: q = q @ np.array(axes, np.float32).T
    q = np.abs(q) - (A(*h) - r)
    return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(1), 0) - r


def smin(a, b, k):
    h = np.maximum(k - np.abs(a - b), 0) / k
    return np.minimum(a, b) - h * h * k / 4


smax = lambda a, b, k: -smin(-a, -b, k)
cut = lambda a, b, k: smax(a, -b, k)          # a without b
step = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
band = lambda x, lo, hi, s=.4: step(lo - s, lo + s, x) * (1 - step(hi - s, hi + s, x))


def loft(p, knots, power=2.3, fold=None, cap=1.5):
    """A body of rounded sections: knots are y, half width, half depth, and the middle x and z."""
    k = np.array([list(q) + [0] * (5 - len(q)) for q in knots], np.float32); k = k[np.argsort(k[:, 0])]; y = p[:, 1]
    # smooth between the knots
    def at(j):
        i = np.clip(np.searchsorted(k[:, 0], y) - 1, 0, len(k) - 2); y0, y1 = k[i, 0], k[i + 1, 0]
        m = np.gradient(k[:, j], k[:, 0]); t = np.clip((y - y0) / (y1 - y0), 0, 1); h = y1 - y0
        return (2*t**3 - 3*t*t + 1) * k[i, j] + (t**3 - 2*t*t + t) * h * m[i] + (3*t*t - 2*t**3) * k[i + 1, j] + (t**3 - t*t) * h * m[i + 1]
    rx, rz, x, z = at(1), at(2), p[:, 0] - at(3), p[:, 2] - at(4)
    if fold is not None:
        s = 1 + fold(np.arctan2(x, z), y); rx = rx * s; rz = rz * s
    q = (np.abs(x / rx) ** power + np.abs(z / rz) ** power) ** (1 / power)
    # distance along the ray from the middle, which is near enough close to the surface
    d = (1 - 1 / np.maximum(q, 1e-3)) * np.hypot(x, z)
    return smax(d, np.maximum(k[0, 0] - y, y - k[-1, 0]), cap)


def bumps(p, s, seed=0):
    q = p / s + seed
    return np.sin(q[:, 0] * 5.1 + 1.7 * np.sin(q[:, 1] * 3.3)) * np.sin(q[:, 1] * 5.7 + 1.3 * np.sin(q[:, 2] * 3.9)) * np.sin(q[:, 2] * 5.3 + 1.9 * np.sin(q[:, 0] * 2.9))


# ------------------------------------------------------------------ a head, 40 high, the middle of it at 0
def head(p, o):
    g = lambda k, v=None: o.get(k, v)
    X = np.c_[np.abs(p[:, 0]), p[:, 1:]]                    # faces are the same on both sides
    w, jaw, full = g('w', 1), g('jaw', 1), g('full', 0)
    skull = ell(p, (0, 5, -2), (14 * w, 15, 16.6))
    d = smin(skull, ell(p, (0, -4, 2.5), (12 * w, 15, 12.3)), 4)
    d = smin(d, ell(p, (0, -12, 3.5), (9.6 * jaw, 7.4, 9.6)), 4)
    d = smin(d, ell(p, (0, -16.8, 9.6), (4.6 * jaw, 3.2, 4)), 3.5)
    d = smin(d, ell(X, (7.2 * w, -2.6, 9.6), (4.2, 3.4 + full * .3, 4.2)), 4)
    d = smin(d, ell(X, (6.8 * w, -8.5, 7.6), (4.4 + full, 5, 4.4 + full)), 4)
    d = smin(d, ell(p, (0, -10, 11.4), (5.6, 5, 4)), 3.5)
    d = smin(d, chain(X, [(0, 4.6, 14.2), (4.5, 5, 13.4), (8.6, 3.2, 10.4)], [1.3, 1.7, 1.2]), 3)
    # eyes under their lids
    ex, ey = 5.4, 1.2
    d = cut(d, ell(X, (ex, ey + .2, 16.6), (3.6, 2.1, 3)), 2)
    d = cut(d, ell(X, (2.6, 1.6, 16.6), (1.4, 2, 2.6)), 2)
    ball = ell(X, (ex, ey - .1, 11.1), (3.2, 2.7, 2.9)); d = smin(d, ball, .5)
    lid = ell(X, (ex, ey - .1, 11.2), (3.65, 3.1, 3.3)); open_ = g('open', 1)
    d = smin(d, smax(lid, (ey + .75 * open_ - .05 * (X[:, 0] - ex) ** 2) - p[:, 1], .25), .5)
    d = smin(d, smax(lid + .12, p[:, 1] - (ey - 1.0 * open_ + .05 * (X[:, 0] - ex) ** 2), .25), .6)
    d = cut(d, ell(X, (ex, ey - .1, 14.2), (.8, .8, .7)), .3)
    # nose
    nw, nl = g('nose', 1), g('nl', 0)
    d = smin(d, chain(p, [(0, 3.6, 13.4), (0, -.5, 15.6), (0, -4.3, 17.2 + nl)], [1.2, 1.45, 1.9 * (.6 + .4 * nw)]), 1.8)
    d = smin(d, ell(X, (2.1 * nw, -4.9, 15.2 + nl * .5), (1.7 * nw, 1.5, 1.9)), 1)
    d = cut(d, ell(X, (1.4 * nw, -6.3, 16.2 + nl * .5), (.75 * nw, .7, 1)), .5)
    # mouth
    lip, smile = g('lip', 1), g('smile', 0); my = -9.6
    curve = lambda x: my + smile * (x * x) * .035
    d = smin(d, ell(np.c_[p[:, 0], p[:, 1] - curve(p[:, 0]) - .7 * lip, p[:, 2]], (0, 0, 14.2), (4.5, 1.0 * lip, 1.7)), .7)
    d = smin(d, ell(np.c_[p[:, 0], p[:, 1] - curve(p[:, 0]) + 1.0 * lip, p[:, 2]], (0, 0, 13.9), (3.9, 1.2 * lip, 1.7)), .7)
    d = cut(d, np.hypot(p[:, 1] - curve(p[:, 0]), p[:, 2] - 15.8 + .045 * p[:, 0] ** 2) - .42 + .8 * step(4, 5.4, X[:, 0]), .5)
    d = cut(d, ell(p, (0, -12.9, 15.2), (2.8, .8, 1.3)), 1.3)
    d = cut(d, chain(X, [(3.7, -5, 16.5), (5.8, -8, 15.3), (6.6, -11, 13.9)], [.2, .3, .1]), 1.3 + g('old', 0) * .5)
    if g('old', 0):
        for y in (8.2, 10.4): d = cut(d, np.hypot(p[:, 1] - y - .35 * np.sin(X[:, 0] * .5), np.minimum(skull, 3)) - .1 + 1.5 * step(5, 9, X[:, 0]), .9)
    # ears
    ear = smin(ell(X, (14.2 * w, .4, -1.8), (1.5, 4.5, 2.9)), ell(X, (13.6 * w, -3.2, -1), (1.2, 1.8, 1.6)), 1)
    d = smin(d, cut(ear, ell(X, (15.8 * w, .8, -1.2), (1.1, 2.8, 1.6)), .5), .8)
    # brows
    d = smin(d, chain(X, [(2.6, 4.9, 15.3), (5.4, 6, 14.5), (8.8, 4.6, 11.4)], [.5, .75, .35]), .9)
    # hair: a thicker skin on the skull behind the hairline
    kind = g('hair', 'crop')
    if kind:
        zs = [-20, -7, -4, 1.5, 4.5, 8, 14, 20]
        ys = {'crop': [-9, -9, 3, 1, 6, 9.5, 12.2, 13], 'thin': [-9, -9, 3, 1, 7, 13, 15, 16], 'bald': [-9, -9, 3, 0, 5, 9, 30, 30]}[kind]
        line = np.interp(p[:, 2], zs, ys)
        h = skull - g('thick', 1.2) * (1 - .65 * step(2, 12, p[:, 2])) + g('curl', .28) * bumps(p, g('grain', 2.6))
        h = smax(h, (line - p[:, 1]) * .75, 1.6)
        if kind == 'bald': h = smax(h, (p[:, 1] - 9 - 5 * step(-4, -14, p[:, 2])) * .8, 1.5)
        d = smin(d, h, .35)
    if g('glasses'):
        q = np.c_[X[:, 0] - 5.6, p[:, 1] - 1, p[:, 2] - 16.2 + .12 * X[:, 0]]
        ring = np.hypot(np.hypot(q[:, 0], q[:, 1] * 1.08) - 4, q[:, 2]) - .42
        arm = cone(X, (9.4, 1.8, 15), (15 * w, 1.8, -1), .4); bridge = cone(X, (0, 2, 16.6), (1.8, 1.8, 16), .4)
        d = np.minimum(d, np.minimum(ring, np.minimum(arm, bridge)))
    if g('moustache'):
        m = g('moustache'); d = smin(d, chain(X, [(0, -7.4, 15.8), (2.8, -8, 15.2), (5.6 + m, -9.6 - m * .4, 13)], [.8, .95 + .2 * m, .35]) + .12 * np.sin(X[:, 0] * 4 + p[:, 1] * 3), .6)
    if g('beard'): d = smin(d, ell(p, (0, -17.5, 13), (2.6, 4.4, 2.4)) + .15 * np.sin(p[:, 0] * 5), 1.2)
    return d


def placed(p, o):       # the head on its neck; tilt nods, turn looks to the figure's left
    s, (x, y, z) = o.get('scale', 1), o['at']; q = (p - A(x, y, z)) / s
    a, b = o.get('turn', 0), o.get('nod', 0)
    if a: q = np.c_[q[:, 0] * np.cos(a) - q[:, 2] * np.sin(a), q[:, 1], q[:, 0] * np.sin(a) + q[:, 2] * np.cos(a)].astype(np.float32)
    if b: q = np.c_[q[:, 0], q[:, 1] * np.cos(b) + q[:, 2] * np.sin(b), q[:, 2] * np.cos(b) - q[:, 1] * np.sin(b)].astype(np.float32)
    return q, s


# ------------------------------------------------------------------ hands
def hand(p, wrist, along, back, thumb, curl=.35, s=1.12):
    """along: where the fingers point, back: the way the back of the hand faces, thumb: the side of the thumb."""
    u = A(*along); u /= np.linalg.norm(u); n = A(*back); n -= (n @ u) * u; n /= np.linalg.norm(n); t = np.cross(u, n); t *= np.sign(t @ A(*thumb)) or 1
    w = A(*wrist); at = lambda a, b, c: tuple(w + s * (a * u + b * t + c * n))
    d = smin(box(p, at(6, 0, 0), (5.6 * s, 4.3 * s, 2 * s), 1.8 * s, (u, t, n)), cone(p, at(-2, 0, 0), at(3, 0, 0), 3.2 * s), 2)
    for i, (b, l) in enumerate(((3.1, 7.6), (1.05, 8.6), (-1.05, 8), (-3.1, 6.4))):
        c, e = np.cos(curl), np.sin(curl); c2, e2 = np.cos(curl * 2.3), np.sin(curl * 2.3)
        a0 = 10.5; a1 = a0 + l * .5 * c; h1 = -l * .5 * e; a2 = a1 + l * .5 * c2; h2 = h1 - l * .5 * e2
        d = smin(d, chain(p, [at(a0 - 1, b, .2), at(a1, b * 1.05, h1), at(a2, b, h2)], [1.15 * s, 1.08 * s, .85 * s], .5), .45)
    return smin(d, chain(p, [at(2.5, 3.2, -.6), at(7, 5.8, -1.8), at(10.5, 5.4, -2.8)], [1.6 * s, 1.35 * s, 1 * s], .8), 1.2)


# ------------------------------------------------------------------ clothes
def shoes(p, spots, l=14, toe=1.0):
    d = np.full(len(p), 1e3, np.float32)
    for x, z, a in spots:
        q = p - A(x, 0, z); q = np.c_[q[:, 0] * np.cos(a) - q[:, 2] * np.sin(a), q[:, 1], q[:, 0] * np.sin(a) + q[:, 2] * np.cos(a)].astype(np.float32)
        up = smin(ell(q, (0, 3.2, 6.5), (6 * toe, 5.4, l * .86)), ell(q, (0, 5, -3), (5.6, 7, 7.5)), 4)
        sole = smax(np.hypot(q[:, 0] / 6.6 / toe, (q[:, 2] - 3.6) / (l + .6)) * 6.5 - 6.5, np.abs(q[:, 1] - .8) - .8, .3)
        d = np.minimum(d, np.minimum(smax(up, .4 - q[:, 1], .4), sole))
    return d


def legs(p, spots, top=100, r=(12, 9.8, 9.2), hem=7, back=0):
    d = ell(p, (0, top - 2, back), (21, 15, 15))
    for x, z, k in spots:           # foot x, foot z, how far the knee comes forward
        s = np.sign(x)
        fold = lambda a, y, s=s: .022 * np.sin(y * .62 + 2.2 * np.sin(a + s)) * (1 - step(12, 34, y)) + .02 * np.sin(y * .33 + a * 2) * band(y, 44, 64, 6)
        leg = loft(p, [(hem, r[2] + .5, r[2] + 2.2, x, z + .6), (hem + 8, r[2] - .3, r[2] + .6, x, z - .3), (50, r[1], r[1] + 1, x * .96, z * .5 + k), (76, r[1] + 1.4, r[1] + 3, x * .88, k * .5), (top, r[0], r[0] + 2, x * .8, back)], 2.2, fold)
        leg = leg - .35 * np.exp(-((p[:, 0] - x * .93) / .5) ** 2) * (p[:, 2] > z)      # pressed crease
        d = smin(d, leg, 3)
    return d


def sleeve(p, pts, rs, seed=0, folds=.45):
    d = chain(p, pts, rs, 4)
    e = A(*pts[1]); near = np.exp(-(np.linalg.norm(p - e, axis=1) / 15) ** 2)
    return d + folds * near * np.sin(p[:, 1] * .75 + p[:, 0] * .35 + seed) + folds * .4 * np.sin(p[:, 1] * .4 + p[:, 2] * .3 + seed)


def onto(p, d, shape, h=.8, k=.35):         # a layer h thick on the front of d, inside shape
    return np.minimum(d, smax(smax(shape, d - h, k), -p[:, 2], .1))
within = lambda x, lo, hi: np.maximum(lo - x, x - hi)


def suit(p, torso, V, lapel, arms, inner=1.7, edge=None, pockets=True):
    """A jacket over a shirt. V: half width of the opening by height; lapel: (bottom, top, width)."""
    x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]
    body = loft(p, torso, 2.35, lambda a, y: .012 * np.sin(y * .22 + a * 3) * step(150, 110, y))
    front = step(-2, 2, z); ys, ws = zip(*sorted(V)); w = np.interp(y, ys, ws)
    lo, hi, lw = lapel; l = np.interp(y, [lo, lo + (hi - lo) * .62, lo + (hi - lo) * .66, hi], [0, lw, lw * .62, lw * .8])
    coat = onto(p, body, smax((x - w - l) * .85, np.maximum(lo - y, y - hi - 3), .3), 1)
    if pockets:
        coat = onto(p, onto(p, coat, np.maximum(within(x, 11.5, 20.5), within(y, 117.5, 121.5)), .6), np.maximum(within(p[:, 0], 11, 18), within(y - (p[:, 0] - 12) * .12, 151, 153.4)), .5)
    shirt = body + inner
    coat = smax(coat, np.where(z > 0, (w - x) * .9, -9), .35)
    d = np.minimum(shirt, coat)
    for i, a in enumerate(arms): d = smin(d, sleeve(p, *a, seed=i * 2), 3.4)
    return d, shirt


def collar(p, y=181, z=-4.5, r=(10.8, 9.6), h=6.5, spread=.5):
    q = p - A(0, y, z); ring = np.abs((np.hypot(q[:, 0] / r[0], q[:, 2] / r[1]) - 1) * r[1] - (q[:, 1] * -.12)) - .75
    slope = q[:, 1] - np.where(q[:, 2] > 0, -q[:, 2] * .55, 0)
    d = smax(ring, np.abs(slope) - h * .5, .5)
    return cut(d, box(p, (0, y - 4, z + r[1] + 1), (spread, 9, 5), .1), .3)


def leaves(p, d, a=(.5, 181), b=(5.2, 167.5), c=(11.5, 177), h=1.1):          # the two leaves of a shirt collar, lying on d
    x, y = np.abs(p[:, 0]), p[:, 1]; e = np.full(len(p), -99, np.float32)
    for (x0, y0), (x1, y1) in ((a, b), (b, c), (c, a)): e = np.maximum(e, ((y1 - y0) * (x - x0) - (x1 - x0) * (y - y0)) / np.hypot(x1 - x0, y1 - y0) * -1)
    return onto(p, d, e, h, .3)


def neck(p, base=(0, 180, -5), top=(0, 194, -3), r=(10.6, 10)): return cone(p, base, top, *r)


TORSO = [(98, 25.5, 17, 0, 0), (112, 24.5, 16.4, 0, .4), (130, 24, 16, 0, 1), (148, 25, 16, 0, 1), (161, 27.5, 14.8, 0, -.5), (169, 25.5, 12.8, 0, -2), (175.5, 18, 10.6, 0, -3.4), (182, 9.5, 8.5, 0, -4.6)]
def arm(s, e, w, r=(8.4, 7.5, 6.2)): return ([s, e, w], list(r))
def deltoids(p, d, x=25.5, y=161, r=8.2): return smin(d, ell(np.c_[np.abs(p[:, 0]), p[:, 1:]], (x - 1.5, y, -1.5), (r + 1, r, r)), 9)
def buttons(p, d, spots, r=1.05):
    for x, y in spots: d = onto(p, d, np.hypot(p[:, 0] - x, p[:, 1] - y) - r, .75)
    return d
def necktie(p, y0, y1, zf):
    y = p[:, 1]; w = np.interp(y, [y0, y1 - 5, y1 - 2.5, y1], [3.3, 1.7, 2.3, 2.6])
    return smax(np.abs(p[:, 0]) - w, np.maximum(np.maximum(y0 - y, y - y1), np.abs(p[:, 2] - zf(y)) - 1.1), .5)


# ------------------------------------------------------------------ the figures: parts of [function, bounds, voxel, triangles]
def luthuli():
    legsAt = [(-11.5, 1.5, 1.5), (11.5, -1, 1)]
    def body(p):
        d, shirt = suit(p, TORSO, [(98, 8), (112, 5.6), (130, 6.5), (150, 7.6), (168, 7), (182, 5.5)], (132, 176, 7), [arm((-27, 159, -1), (-34, 132, -4), (-33.5, 107, 5)), arm((27, 159, -1), (33.5, 132, -4), (33.5, 105, 2))])
        d = deltoids(p, d)
        # waistcoat over the shirt, with its own V and points
        x, y = np.abs(p[:, 0]), p[:, 1]
        vest = shirt - .8 * step(0, .5, x - np.interp(y, [150, 174], [0, 6])) * step(106, 107, y - x * -.35)
        vest = onto(p, vest, np.maximum(within(p[:, 0], 0, 30), y - 150), .45)
        d = np.minimum(d, np.where(p[:, 2] > 0, buttons(p, vest, [(0, 112 + i * 8.5) for i in range(5)]), 99))
        d = np.minimum(d, necktie(p, 143, 174, lambda y: np.interp(y, [143, 160, 174], [15.7, 14, 7.2])))
        d = np.minimum(d, np.minimum(collar(p, 179.5, -4.2, (11.8, 10.6)), leaves(p, shirt, h=2)))
        return smin(d, neck(p), .6)
    low = lambda p: np.minimum(legs(p, legsAt), shoes(p, [(-12.5, 2, -.16), (12.5, 0, .16)]))
    def hands(p):
        d = hand(p, (-33.5, 104, 5.5), (0, -.9, .42), (-.85, 0, .5), (0, 0, 1), .75)
        d = np.minimum(d, hand(p, (33.5, 102, 2.5), (0, -1, .12), (1, 0, .15), (0, 0, 1), .42))
        stick = np.minimum(cone(p, (-33, 95, 12), (-35, .5, 15), 1.5, 1.2), chain(p, [(-33, 95, 12), (-33, 97.5, 8), (-33, 95.5, 3)], [1.7, 1.8, 1.6]))
        return np.minimum(d, stick)
    face = dict(at=(0, 202, .8), w=1, jaw=1.06, nose=1.3, lip=1.25, hair='crop', thick=1, old=.5, full=.4, turn=.12)
    return [(body, (-46, 94, -24, 46, 192, 24), .56, 10000), (low, (-28, -.6, -18, 28, 106, 24), .75, 3400), (hands, (-44, -.6, -6, 44, 110, 26), .5, 3000), face]


def tutu():
    def fold(a, y): return (.05 * np.sin(a * 7 + .6 * np.sin(y * .05)) + .03 * np.sin(a * 11 + 1.3)) * step(112, 30, y) + .006 * np.sin(y * .3 + a * 4)
    robe = [(15.5, 34.5, 26, 0, 1), (40, 31.5, 23.5, 0, 1), (75, 28, 20.5, 0, 1), (105, 25.6, 18.4, 0, 1.6), (125, 24.4, 17.4, 0, 1.8), (147, 24.6, 16.4, 0, 1.2), (161, 27, 14.8, 0, -.5), (169, 25, 12.6, 0, -2), (175.5, 18, 10.6, 0, -3.4), (182, 9.5, 8.6, 0, -4.4)]
    def body(p):
        d = loft(p, robe, 2.15, fold); z = p[:, 2] > 0
        d = onto(p, d, np.maximum(-p[:, 0], 17 - p[:, 1]), .5)                                       # it closes over to one side
        d = buttons(p, d, [(1.6, 24 + i * 9.4) for i in range(16)], .9)
        for s in (-1, 1): d = smin(d, sleeve(p, [(s * 26, 159, -2), (s * 34, 133, -10), (s * 12, 116, -21)], [8.6, 7.8, 6.4], s), 3)
        d = deltoids(p, d, 25)
        d = cut(d, ell(p, (0, 13, 1), (33, 7, 24.5)), .5)
        d = np.minimum(d, collar(p, 182, -4.2, (11.2, 10.4), 6.4, .6))
        return smin(d, neck(p), .5)
    def low(p):
        return np.minimum(shoes(p, [(-9.5, 5, -.12), (9.5, 5, .12)]), np.minimum(cone(p, (-9.5, 6, 0), (-9, 40, 0), 6.5, 8), cone(p, (9.5, 6, 0), (9, 40, 0), 6.5, 8)))
    def hands(p):
        d = np.minimum(hand(p, (-10, 115, -22), (1, -.25, -.1), (0, .1, -1), (0, 1, 0), .6), hand(p, (10, 116, -25), (-1, -.35, 0), (0, .1, -1), (0, 1, 0), .9))
        chainZ = lambda x, y: np.interp(y, [150, 160, 170, 178], [18.4, 16.6, 12.2, 5.5])
        X = np.c_[np.abs(p[:, 0]), p[:, 1:]]
        cord = chain(X, [(0, 151, 18.9), (3.4, 160, 17.4), (7.2, 170, 12), (9.6, 178, 3.5)], [.5, .5, .5, .5])
        return np.minimum(d, np.minimum(cord, np.minimum(box(p, (0, 145, 19.3), (.95, 6, .7), .3), box(p, (0, 147, 19.3), (3.6, .95, .7), .3))))
    face = dict(at=(0, 202, .8), w=.97, jaw=.95, nose=1.2, lip=1.1, hair='thin', thick=.7, curl=.2, glasses=1, smile=.8, old=1, nod=-.05)
    return [(body, (-46, 13, -32, 46, 192, 30), .66, 9000), (low, (-20, -.6, -12, 20, 42, 24), .7, 1600), (hands, (-24, 100, -33, 24, 181, 22), .5, 2600), face]


def deklerk():
    torso = [(98, 26.5, 18, 0, 0), (112, 26, 18.6, 0, 1), (128, 26, 19, 0, 2), (146, 26, 17.6, 0, 1.6), (161, 28, 15.4, 0, -.5), (169, 26, 13, 0, -2), (175.5, 18.4, 10.8, 0, -3.4), (182, 9.5, 8.5, 0, -4.6)]
    def body(p):
        d, shirt = suit(p, torso, [(98, 4.5), (106, 1.4), (114, 0), (146, 0), (160, 3.8), (174, 6.4), (182, 5.4)], (143, 176, 7.6), [arm((-28, 159, -1), (-35, 134, -4), (-13, 125, 24)), arm((28, 159, -1), (35, 134, -4), (13, 125, 24))])
        d = deltoids(p, buttons(p, d, [(0, 140), (0, 113)], 1.2), 26.5)
        d = np.minimum(d, necktie(p, 140, 174, lambda y: np.interp(y, [140, 150, 162, 174], [17.5, 16.6, 13.7, 7])))
        d = np.minimum(d, np.minimum(collar(p, 179.5, -4.2, (11.8, 10.6)), leaves(p, shirt, h=2)))
        return smin(d, neck(p, r=(11.4, 11)), .6)
    low = lambda p: np.minimum(legs(p, [(-12, 1, 1), (12, 1, 1)], r=(12.6, 10.6, 9.8)), shoes(p, [(-13, 2, -.18), (13, 2, .18)]))
    def hands(p):
        return np.minimum(hand(p, (-13.5, 125, 25), (1, -.1, .32), (-.25, .1, 1), (0, 1, 0), .3), hand(p, (13.5, 124.5, 25), (-1, -.1, .5), (.35, .1, 1), (0, 1, 0), .3))
    face = dict(at=(0, 202.5, .8), w=1.02, jaw=1.14, nose=.95, nl=.6, lip=.72, hair='bald', thick=.9, curl=.08, old=1, full=1)
    return [(body, (-47, 94, -24, 47, 192, 38), .58, 10000), (low, (-28, -.6, -19, 28, 106, 24), .75, 3400), (hands, (-22, 108, 18, 22, 136, 44), .42, 2400), face]


def mandela():
    torso = [(98, 24.6, 16.6, 0, .4), (112, 23.8, 16, 0, .6), (130, 23.6, 15.6, 0, 1), (148, 24.6, 15.6, 0, 1), (161, 27, 14.6, 0, -.5), (169, 25, 12.6, 0, -2), (175.5, 18, 10.6, 0, -3.4), (182, 9.5, 8.5, 0, -4.6)]
    def body(p):
        d = loft(p, torso, 2.3, lambda a, y: .014 * np.sin(y * .2 + a * 3) * step(150, 105, y)); f = p[:, 2] > 0
        d = onto(p, d, np.maximum(within(p[:, 0], -2.1, 2.1), 99 - p[:, 1]), .55)
        d = buttons(p, d, [(0, 108 + i * 13) for i in range(5)], .8)
        d = smin(d, sleeve(p, [(-26.5, 159, -1), (-33, 132, -4), (-32, 106, 5)], [8.3, 7.4, 6.3], 0), 2.6); d = smin(d, sleeve(p, [(26.5, 159, -1), (33, 132, -4), (32, 106, 5)], [8.3, 7.4, 6.3], 2), 2.6)
        d = leaves(p, deltoids(p, d, 25), (.4, 181), (6, 165.5), (13, 176))
        return smin(d, neck(p), .6)
    trim = lambda p: collar(p, 180, -4.6, (12, 10.8), 6, .9)
    low = lambda p: np.minimum(legs(p, [(-11, 2, 1), (11, -1, 1)]), shoes(p, [(-12, 3, -.14), (12, 0, .14)]))
    hands = lambda p: np.minimum(hand(p, (-32, 103, 5.5), (.08, -1, .22), (-.6, 0, .8), (1, 0, .5), .38), hand(p, (32, 103, 5.5), (-.08, -1, .22), (.6, 0, .8), (-1, 0, .5), .38))
    face = dict(at=(0, 202, .8), w=1, jaw=1.05, nose=1.22, lip=1.12, hair='crop', thick=1.3, curl=.42, grain=2.2, open=.72, full=.9, smile=.3, old=.4)
    return [(body, (-45, 94, -24, 45, 192, 24), .58, 7800, 'shirt'), (trim, (-15, 164, -18, 15, 188, 14), .4, 1300), (low, (-28, -.6, -18, 28, 106, 24), .75, 3400), (hands, (-42, 80, -6, 42, 108, 20), .45, 2800), face]


def riebeeck():
    coat = [(84, 31, 25, 0, 1), (96, 28.5, 22, 0, .6), (112, 24, 17.5, 0, .4), (128, 21.4, 15, 0, .6), (145, 22.6, 15.4, 0, 1), (160, 24, 14.4, 0, 0), (170, 21, 11.6, 0, -2), (177, 13, 9, 0, -3.4), (182, 8, 7.4, 0, -4)]
    hip = (30, 112, 4)
    def body(p):
        x, y, z = p.T; f = z > 0
        d = loft(p, coat, 2.15, lambda a, y: (.05 * np.sin(a * 6 + .4) + .025 * np.sin(a * 11)) * step(116, 86, y))
        d = onto(p, d, np.maximum(-x, 80 - y), .6); d = buttons(p, d, [(1.9, 92 + i * 7.4) for i in range(12)], .95)
        strap = np.abs(x * .74 + (y - 142) * .67)
        d = np.minimum(d, smax(np.maximum(strap - 3.4, 112 - y), d - 1, .35))
        d = cut(d, ell(p, (0, 82, 1), (28.5, 9, 22.5)), .6)
        # shoulder wings, then the sleeves with turned back cuffs
        for s, e, w in ((-1, (-40, 138, 0), (-50, 118, 18)), (1, (38, 137, -8), (31, 118, 9))):
            a = sleeve(p, [(s * 25, 163, -1), e, w], [8, 7.2, 6.2], s, .7)
            wing = smax(cone(p, (s * 22, 168, -1), (s * 31, 156, -1), 8.6, 10.4), -cone(p, (s * 24, 163, -1), (s * 36, 148, -1), 7.4, 8.4), .5)
            u = (A(*w) - A(*e)); u /= np.linalg.norm(u); c0 = A(*w) - u * 9
            cuff = smax(cone(p, tuple(c0), w, 8, 8.8), np.abs((p - (c0 + A(*w)) / 2) @ u) - 4.6, .5)
            d = np.minimum(smin(d, a, 2), np.minimum(wing, cuff))
        d = np.minimum(d, smax(ell(p, (0, 176, -3), (16, 5, 13)), -(p[:, 1] - 172), .5))
        return smin(d, neck(p, (0, 176, -4), (0, 192, -2), (7.4, 6.6)), .6)
    def low(p):
        d = np.full(len(p), 99, np.float32)
        for x, z, k, a in ((-12, 9, 5, -.35), (12, -5, 0, .4)):
            breech = loft(p, [(52, 7.6, 8, x * .98, k + z * .5), (58, 10.6, 11, x * .96, k + z * .45), (72, 11.6, 12, x * .9, k * .8), (96, 11.5, 13, x * .75, 0)], 2.1, lambda a, y: .035 * np.sin(a * 7) * step(76, 54, y))
            calf = chain(p, [(x * .98, 54, k + z * .5), (x, 38, z * .8 - 1.5), (x, 10, z - 1)], [6.8, 7.4, 4.8], 4)
            garter = np.maximum(np.abs(p[:, 1] - 52) - 1.8, np.hypot(p[:, 0] - x * .98, p[:, 2] - k - z * .5) - 8.4)
            bow = ell(p, (x * 1.0, 13, z + 6), (4.6, 2.2, 1.6))
            d = np.minimum(d, np.minimum(smin(breech, calf, 1), np.minimum(garter, bow))); d = np.minimum(d, shoes(p, [(x, z, a)], 13, .92))
        return d
    def hands(p):
        d = hand(p, (-51, 116.5, 19), (-.35, -.35, .85), (-.4, .85, .2), (.8, 0, .4), 1.0, .86)
        d = np.minimum(d, hand(p, (31, 116, 10), (.05, -.75, .6), (.6, .5, .6), (-1, 0, .3), 1.0, .86))
        stick = np.minimum(cone(p, (-52, 119, 25), (-66, .8, 45), 1.15, .9), ell(p, (-51.6, 121.5, 24.6), (2, 2.2, 2)))
        # the sword hangs at the left hip and points back
        a, b = A(33, 112, 17), A(45, 38, -30); u = (b - a) / np.linalg.norm(b - a)
        sheath = cone(p, tuple(a), tuple(b), 1.9, 1.2); grip = cone(p, tuple(a), tuple(a - u * 10), 1.4); pommel = ell(p, tuple(a - u * 11.5), (2.4, 2.4, 2.4))
        guard = np.minimum(smax(np.abs((p - a) @ u) - .7, np.linalg.norm(p - a, axis=1) - 5.4, .4), chain(p, [tuple(a + A(4, 0, 3)), tuple(a - u * 6 + A(5, 0, 4)), tuple(a - u * 11)], [.7, .7, .7]))
        return np.minimum(np.minimum(d, stick), np.minimum(np.minimum(sheath, grip), np.minimum(pommel, guard)))
    face = dict(at=(0, 203, 1), scale=.76, w=.96, jaw=.92, nose=.85, nl=1.4, lip=.7, hair=None, moustache=1.3, beard=1, old=.6, turn=-.12, extra=curls, low=-32, wide=31, high=30)
    return [(body, (-66, 79, -30, 50, 196, 36), .72, 9000), (low, (-26, -.6, -22, 28, 100, 34), .66, 4200), (hands, (-70, -.6, -34, 50, 130, 50), .62, 3600), face]


def curls(q):       # Van Riebeeck's long hair and wide hat, in the units of the head
    X = np.c_[np.abs(q[:, 0]), q[:, 1:]]; d = np.full(len(q), 99, np.float32)
    for x, z, y1, r in ((13.6, 3, -19, 3.4), (15, -3, -24, 4), (13, -9, -26, 4.4), (8, -14, -27, 4.6), (2.5, -16, -27, 4.6)):
        n = np.sin(X[:, 1] * .62 + x) * 1.1; d = smin(d, cone(np.c_[X[:, 0] - n, X[:, 1], X[:, 2] - n * .6], (x * .92, 9, z * .9), (x * 1.08, y1, z), r * .8, r) + .35 * np.sin(X[:, 1] * 1.5 + X[:, 0] * 1.4 + X[:, 2]), 1.4)
    x, y, z = q.T; r = np.hypot(x, z + 1); th = np.arctan2(x, z)
    brimY = 11.5 + 2.8 * np.sin(th * 2 + .5) * step(12, 29, r) + .004 * r * r + 2 * np.cos(th) * step(14, 29, r)
    brim = smax(np.abs(y - brimY) - .75, r - 28.5, .8)
    crown = loft(q, [(9, 15.6, 17.4, 0, -1), (15, 15, 16.8, 0, -1), (22, 14, 15.6, 0, -1.4), (27.5, 12, 13.4, 0, -1.8)], 2.1, cap=5); crown = cut(crown, ell(q, (0, 30, -1.5), (6, 5, 11)), 4)
    ribbon = smax(crown - .7, np.abs(y - 13.8) - 1.7, .3)
    return np.minimum(d, np.minimum(smin(brim, crown, 1.2), ribbon))


def maria():
    skirt = [(0, 38, 34, 0, -2), (12, 37, 33, 0, -2), (45, 33, 29, 0, -1.4), (80, 28, 24, 0, -.6), (104, 21.5, 18, 0, 0), (116, 16, 13, 0, .4)]
    def low(p):
        def fold(a, y): return (.055 * np.sin(a * 9 + .8 * np.sin(y * .03)) + .035 * np.sin(a * 14 + 2)) * step(114, 45, y)
        d = loft(p, skirt, 2.05, fold); x, y, z = p.T
        return onto(p, d, np.abs(x) - 11 - (112 - y) * .09, .7)
    def body(p):
        x, y, z = p.T
        d = loft(p, [(108, 17, 14, 0, .3), (118, 16, 13, 0, .6), (134, 18.4, 14.6, 0, 1.6), (150, 20.6, 15.4, 0, 1.6), (163, 21.4, 13, 0, -.4), (172, 17, 10.6, 0, -2), (179, 9, 8, 0, -3.4)], 2.1)
        peplum = smax(loft(p, [(100, 24, 20.5, 0, 0), (110, 19.4, 16, 0, .4), (116, 16.4, 13.4, 0, .5)], 2.1, lambda a, y: .03 * np.sin(a * 12)), -(loft(p, [(96, 24, 20.4), (112, 17.5, 14.4)], 2.1)), .5); d = np.minimum(d, peplum)
        d = onto(p, d, np.maximum(within(x, -3, 3), within(y, 112, 160)), .5)
        for s in (-1, 1):
            puff = sleeve(p, [(s * 23, 161, -1), (s * 31, 134, 1), (s * 22, 123, 13)], [8, 10, 8], s, .9) + .4 * np.sin(np.arctan2(p[:, 2], p[:, 0] - s * 29) * 9)
            cuff = smax(cone(p, (s * 25, 126, 10), (s * 15, 119.5, 18), 8.4, 9.6), -cone(p, (s * 20, 122.5, 14), (s * 11, 117.5, 21), 7, 9), .5)
            d = smin(d, puff, 1.6); d = np.minimum(d, np.minimum(cuff, cone(p, (s * 22, 123, 13), (s * 8, 116.5, 20), 5.6, 3.6)))
        # the wide linen collar lies over the shoulders
        cape = loft(p, [(154, 29.6, 18.4, 0, 0), (160, 27.6, 17.6, 0, -.2), (167, 23.2, 14.8, 0, -1.2), (174, 14.6, 11, 0, -2.6), (180, 8.8, 8, 0, -3.4)], 2.1, lambda a, y: .008 * np.sin(a * 8)); cape = smax(cape, -(loft(p, [(150, 28.4, 17, 0, 0), (160, 25, 15.2, 0, -.6), (166, 20, 11.6, 0, -1.6)], 2.1)), .5)
        cape = cut(cape, box(p, (0, 154, 18), (.5, 14, 8), .1), 1.2)
        d = np.minimum(d, np.minimum(cape, ell(p, (0, 170, 9.8), (2.2, 2.4, 1.6))))
        return smin(d, neck(p, (0, 176, -3.6), (0, 194, -2), (7, 6)), .8)
    hands = lambda p: np.minimum(hand(p, (-9, 117, 19.5), (1, -.18, .22), (-.1, .5, 1), (0, 1, 0), .5, .74), hand(p, (9, 116, 21.5), (-1, -.2, .22), (.1, .6, 1), (0, 1, 0), .5, .74))
    def cap(q):
        d = ell(q, (0, 6.4, -4), (15.6, 15.6, 16)) + .18 * np.sin(np.arctan2(q[:, 0], q[:, 1] - 6) * 22); d = smax(d, (np.interp(q[:, 2], [-20, -6, 2, 10, 16], [-8, -7, 1, 10, 14]) - q[:, 1]) * .8, .8)
        d = smin(d, ell(q, (0, 6, -19), (8.4, 8, 6.4)) + .25 * np.sin(np.arctan2(q[:, 0], q[:, 1] - 6) * 8), 1.4)
        X = np.c_[np.abs(q[:, 0]), q[:, 1:]]
        return smin(d, chain(X, [(13.6, 4, 2), (15, -3, 1.4), (14.4, -9, 1)], [2, 2.4, 1.6]) + .3 * np.sin(q[:, 1] * 2), 1)
    face = dict(at=(0, 200, 1), scale=.78, w=.93, jaw=.84, nose=.78, lip=.85, hair=None, extra=cap, nod=.04, low=-24, wide=19, high=25)
    return [(low, (-46, -.6, -44, 46, 114, 40), .9, 6400), (body, (-44, 98, -24, 44, 196, 34), .66, 7600), (hands, (-18, 104, 12, 18, 128, 36), .42, 2000), face]


FIGURES = dict(luthuli=luthuli, tutu=tutu, deklerk=deklerk, mandela=mandela, riebeeck=riebeeck, maria=maria)


# ------------------------------------------------------------------ meshing
def mesh(fn, b, vox, tris):
    import fast_simplification
    from skimage.measure import marching_cubes
    lo, hi = np.array(b[:3], float), np.array(b[3:], float); n = np.ceil((hi - lo) / vox).astype(int) + 1
    ax = [np.float32(lo[i] + vox * np.arange(n[i])) for i in range(3)]; f = np.empty(n, np.float32)
    for i in range(0, n[0], 12):
        g = np.stack(np.meshgrid(ax[0][i:i + 12], ax[1], ax[2], indexing='ij'), -1).reshape(-1, 3); f[i:i + 12] = fn(g).reshape(-1, n[1], n[2])
    f[[0, -1]] = np.maximum(f[[0, -1]], .01); f[:, [0, -1]] = np.maximum(f[:, [0, -1]], .01); f[:, :, [0, -1]] = np.maximum(f[:, :, [0, -1]], .01)
    v, t, _, _ = marching_cubes(f, 0); v = np.float32(v * vox + lo); t = t[:, ::-1]
    if len(t) > tris: v, t = fast_simplification.simplify(v / 100, np.int32(t), target_count=tris, agg=4); v = v * 100   # it expects small numbers
    v = np.float32(v); h = vox * .8
    N = np.stack([fn(v + h * e) - fn(v - h * e) for e in np.eye(3, dtype=np.float32)], 1); N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-6)
    # outwards, whichever way round the triangles came
    a, c, e = v[t[:, 0]], v[t[:, 1]], v[t[:, 2]]
    if (np.cross(c - a, e - a) * N[t].mean(1)).sum() < 0: t = t[:, ::-1]
    # how open each point is: dark where cloth and skin fold in
    ao = np.zeros(len(v), np.float32)
    for s in (1.2, 3, 7): ao += np.clip(fn(v + N * s) / s, 0, 1) / 3
    return v, N, ao, t


def build(name):
    P, Q, O, I, runs, n, m = [], [], [], [], [], 0, 0
    for part in FIGURES[name]():
        mark = ''
        if isinstance(part, dict):
            o = part; s = o.get('scale', 1); x, y, z = o['at']; w, l, u = o.get('wide', 18.5), o.get('low', -21), o.get('high', 22.5); extra = o.get('extra')
            def fn(p, o=o, extra=extra):
                q, s = placed(p, o); d = head(q, o)
                return s * (np.minimum(d, extra(q)) if extra else d)
            r = max(w, 22); b = (x - w * s, y + l * s, z - (r if extra else 21) * s - (7 if extra else 0), x + w * s, y + u * s, z + (r + 7 if extra and w > 25 else 22) * s); vox, tris = .42 * s ** .5, 9000 if extra else 7600
        else: fn, b, vox, tris = part[:4]; mark = part[4] if len(part) > 4 else ''
        v, N, ao, t = mesh(fn, b, vox, tris); P.append(v); Q.append(N); O.append(ao); I.append(t + n); runs.append([mark, m, t.size]); n += len(v); m += t.size
    P, Q, O, I = map(np.concatenate, (P, Q, O, I)); assert n < 65536
    b64 = lambda a: base64.b64encode(a.tobytes()).decode()
    data = [n, b64(np.int16(np.round(P * 80))), b64(np.int8(np.round(np.c_[Q, O * 2 - 1] * 127))), b64(np.uint16(I)), [r for r in runs if r[0]]]
    return name, data, n, len(I)


if __name__ == '__main__':
    import json
    want = sys.argv[1:] or list(FIGURES); old = {}
    if sys.argv[1:] and os.path.exists(OUT): old = json.loads(open(OUT).read().split('STATUES=', 1)[1])
    with ProcessPoolExecutor(4) as pool:
        for name, data, n, t in pool.map(build, want): old[name] = data; print(name, n, 'points', t, 'triangles', flush=True)
    with open(OUT, 'w') as f:
        f.write('// Made by tools/statues.py: for each statue its points (80 to the centimetre), normals with openness, triangles and named runs.\nconst STATUES=' + json.dumps(old, separators=(',', ':')) + '\n')
    print(os.path.getsize(OUT) // 1024, 'KB')
