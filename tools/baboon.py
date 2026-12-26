"""Model the chacma baboons: a big male, a female (the half-grown ones are hers, made smaller in the game) and a baby.

    pip install numpy scikit-image fast-simplification
    python tools/baboon.py            # writes city/baboon-data.js
    python tools/baboon.py male       # only this one, the others stay as they are

Built from the same soft solids as tools/statues.py and judged by eye from photographs, which were only looked at.
Units are centimetres for a big male, 75 to the top of the shoulders: x to the animal's own left, y up, z the way it faces.
It stands square on all fours with the tail straight out behind and the mouth open, so that everything has room to bend:
city/baboon-body.js closes the mouth, hangs the tail and moves the bones. Only the left half is written, the other is its mirror image.
"""
import base64, json, os, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from statues import A, ell, cone, smin, smax, cut, step, loft

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'city', 'baboon-data.js')
AJAR = np.radians(27)                                       # how far the mouth is open in the model

# ------------------------------------------------------------------ the bones: name, parent, where the joint is
# the middle first, then the tail, then the left side, which the game repeats for the right
BONES = [('pelvis', None, (0, 57, -29)), ('loin', 'pelvis', (0, 61, -15)), ('back', 'loin', (0, 62.5, 0)), ('chest', 'back', (0, 63, 14)),
         ('neck', 'chest', (0, 66, 28)), ('head', 'neck', (0, 73, 40.5)), ('jaw', 'head', (0, 73.6, 45.3)), ('brow', 'head', (0, 79, 51)), ('fang', 'head', (0, 70, 58)),
         *[(f'tail{i}', f'tail{i - 1}' if i else 'pelvis', (0, 62 + 5.2 * i, -41.5 - 9.2 * i)) for i in range(6)],
         ('blade', 'chest', (4.5, 72, 17)), ('arm', 'blade', (10, 54.5, 26)), ('forearm', 'arm', (11.4, 33, 18.6)), ('hand', 'forearm', (11, 10.2, 21.4)), ('fingers', 'hand', (11, 3.3, 27)),
         ('thigh', 'pelvis', (7.6, 55, -31)), ('shin', 'thigh', (10.6, 33.5, -19.6)), ('foot', 'shin', (10, 11.6, -33.8)), ('toes', 'foot', (10, 2.8, -21.5))]
J = {n: A(*p) for n, _, p in BONES}; NAMES = [n for n, _, _ in BONES]
TIPS = dict(fingers=(11, 1.4, 34.5), toes=(10, 1.3, -13), head=(0, 76, 60), tail=(0, 62 + 5.2 * 6, -41.5 - 9.2 * 6))

KINDS = dict(
    male=dict(s=1, trunk=1, limb=1, head=1, muzzle=1, mane=1, ear=.92, hand=1, brow=1, fang=1, tris=(5400, 1300, 260)),
    female=dict(s=.785, trunk=.9, limb=.86, head=.98, muzzle=.72, mane=0, ear=1.05, hand=.98, brow=.7, fang=.42, tris=(5000, 1200, 240)),
    baby=dict(s=.36, trunk=.8, limb=.74, head=1.62, muzzle=.4, mane=-.6, ear=1.38, hand=1.12, brow=.25, fang=0, tris=(3000, 700, 180)))


def chain(p, pts, rs, k=2):
    d = cone(p, pts[0], pts[1], rs[0], rs[1])
    for i in range(1, len(pts) - 1): d = smin(d, cone(p, pts[i], pts[i + 1], rs[i], rs[i + 1]), k)
    return d


def tube(p, pts, rs):                                       # a limb: one smooth line through the points, its thickness given at each
    q = np.c_[np.array([np.float32(v) for v in pts]), np.float32(rs)]; e = np.vstack([2 * q[0] - q[1], q, 2 * q[-1] - q[-2]]).astype(np.float32); best = None
    for i in range(1, len(e) - 2):
        c = np.stack([e[i], (e[i + 1] - e[i - 1]) / 2, e[i - 1] - 2.5 * e[i] + 2 * e[i + 1] - e[i + 2] / 2, 1.5 * e[i] - e[i - 1] / 2 - 1.5 * e[i + 1] + e[i + 2] / 2])
        w = e[i + 1, :3] - e[i, :3]; t = np.clip(((p - e[i, :3]) @ w) / (w @ w), 0, 1)[:, None]
        for _ in range(3):                                  # to the nearest place on the line
            o = c[0, :3] + t * (c[1, :3] + t * (c[2, :3] + t * c[3, :3])) - p; v = c[1, :3] + t * (2 * c[2, :3] + 3 * t * c[3, :3]); a = 2 * c[2, :3] + 6 * t * c[3, :3]
            t = np.clip(t - (o * v).sum(1, keepdims=True) / np.maximum((v * v + .5 * o * a).sum(1, keepdims=True), 1e-3), 0, 1)
        o = c[0] + t * (c[1] + t * (c[2] + t * c[3])); d = np.linalg.norm(o[:, :3] - p, axis=1) - o[:, 3]
        best = d if best is None else np.minimum(best, d)
    return best


def turned(p, at, a):                                       # points seen from a frame that is turned by a about x, nose down for a > 0
    q = p - A(*at); c, s = np.cos(a), np.sin(a)
    return np.c_[q[:, 0], q[:, 1] * c + q[:, 2] * s, -q[:, 1] * s + q[:, 2] * c].astype(np.float32)


# ------------------------------------------------------------------ the parts
def trunk(p, o):
    w, m = o['trunk'], o['mane']; pad = max(m, 0)
    #        z, half width, half height, 0, middle
    knots = [(-46, 5.2, 4.6, 0, 58.6), (-41, 8.6, 8.2, 0, 57.2), (-34, 10.4, 10.4, 0, 57), (-26, 9.9, 10.9, 0, 58.6), (-18, 9.7, 11.2, 0, 59.6), (-8, 11.4, 13.4, 0, 58.8),
             (2, 12.6, 15, 0, 58.2), (12, 12.6, 15.8 + .6 * pad, 0, 58.6 + .5 * pad), (20, 11.8, 15.8 + pad, 0, 59.8 + .8 * pad), (27, 10.2, 13.6 + 1.2 * pad, 0, 62.4 + pad), (33, 7.6, 10 + 1.2 * pad, 0, 65.5 + pad)]
    k = [(z, a * w * (1 + .05 * pad * step(-4, 14, np.float32(z))), b * (.5 + .5 * w), x, y + b * (.5 - .5 * w)) for z, a, b, x, y in knots]
    d = loft(p[:, [0, 2, 1]], k, 2.25, cap=5)
    # shoulder blades, the hollow of the flank, the sitting pads
    d = smin(d, ell(p, (5.6 * w, 68.5, 18), (4.2, 8.5, 7.5)), 5)
    d = smax(d, -ell(p, (13.6 * w, 51.5, -17), (4.2, 5.4, 6.5)), 5)
    return smin(d, ell(p, (3.1, 55.6, -44.6), (2.9, 3.5, 2.6)), 1.6)


def nape(p, o):                                             # neck, with the long hair a male has there
    m, w = o['mane'], .5 + .5 * o['trunk']; c = lambda *v: tuple(v)
    d = cone(p, (0, 64.5, 27), (0, 72.5, 42), 10.6 * w + 1.2 * max(m, 0), 7.9 * w + 1.3 * max(m, 0))
    if m > 0:
        d = smin(d, ell(p, (0, 74 + m, 30), (8.4 * m, 7.4 * m, 12)), 6)
        d = smin(d, ell(p, (6.4, 66, 31), (5.4 * m, 10 * m, 7.5)), 5)
    return d


def arm(p, o):
    r = o['limb']; S, E, W = (J[n] for n in ('arm', 'forearm', 'hand')); mid = lambda a, b, t: a + (b - a) * t
    d = tube(p, [S + A(-1.2, 4, -4), S + A(-.2, -4, -1.5), mid(S, E, .6), E, mid(E, W, .3) + A(.2, 0, .4), mid(E, W, .72), W], np.array([7, 6.6, 5.4, 4.7, 4.7, 3.5, 2.8]) * r)
    d = smin(d, ell(p, S + A(.4, -2.5, 0), (5.2 * r, 9.4, 6.8 * r)), 3)                                              # shoulder
    return smin(d, cone(p, mid(S, E, .45) + A(0, 0, -3.2 * r), E + A(0, 1.4, -2.2 * r), 3.6 * r, 2.4 * r), 2.4)      # down the back of it to the point of the elbow


def paw(p, o):                                              # hand: it walks on its fingers, the palm raised
    g = o['hand']; W, K = J['hand'], J['fingers']; q = (p - K) / g; w = (W - K) / g
    palm = smin(cone(q, w, (0, .5, -.6), 2.5, 2.35), ell(q, w * .42 + A(0, .2, 0), (3.5, 3.6, 2.5)), 1.6)
    d = smin(palm, ell(q, (0, -.1, -.1), (3.8, 1.7, 1.7)), 1.2)
    for i, (x, l) in enumerate(((2.75, 5.4), (.95, 6.4), (-.9, 6.1), (-2.6, 5))):
        tip = (x * 1.32, -1.75, l); mid = (x * 1.16, .35, l * .48)
        d = smin(d, chain(q, [(x, -.1, .2), mid, tip], [1.12, 1.02, .8], .5), .45)
    thumb = chain(q, [w * .45 + A(-2.2, -.6, -.2), A(-3.9, .4, 1.2), A(-4.3, -1.3, 2.9)], [1.2, 1, .72], .6)         # on the inside
    return smin(d, thumb, .9) * g


def leg(p, o):
    r = o['limb']; H, K, F = (J[n] for n in ('thigh', 'shin', 'foot')); mid = lambda a, b, t: a + (b - a) * t
    d = tube(p, [H + A(0, 2, -2.5), mid(H, K, .35) + A(.4, 0, -1.8), mid(H, K, .72) + A(.3, 0, -.6), K, mid(K, F, .3) + A(.1, 0, -1.1), mid(K, F, .72), F], np.array([8.8, 8.2, 6.2, 4.9, 4.7, 3.1, 2.6]) * r)
    return smin(d, ell(p, H + A(.6, -5.5, -3.4), (5.6 * r, 10.5, 7.8 * r)), 4)                                       # the haunch


def sole(p, o):                                             # foot: long and narrow, the heel up, the big toe standing off like a thumb
    g = o['hand']; F, K = J['foot'], J['toes']; q = (p - K) / g; f = (F - K) / g
    d = chain(q, [f + A(0, -.6, -.9), f * .5 + A(0, .1, 0), (0, .3, -.2)], [2.6, 2.5, 2.3], 1.5)
    d = smin(d, ell(q, (.2, -.2, -1.2), (3.3, 1.9, 3.4)), 1.4)
    for x, l in ((2.6, 5.4), (1, 6.6), (-.6, 6.3), (-2, 5.4)):
        d = smin(d, chain(q, [(x + .2, -.2, .2), (x * 1.12 + .2, .1, l * .5), (x * 1.22 + .2, -1.5, l)], [1.1, 1, .8], .5), .45)
    toe = chain(q, [(-2, -.4, -4.4), (-4.1, -.5, -1.6), (-4.7, -1.5, .9)], [1.5, 1.25, .85], .6)
    return smin(d, toe, .9) * g


# the head around the middle of the braincase. The muzzle has its own axes: along it, up from it.
DOWN = np.radians(42); ROOT = A(0, -1, 6.2)
def head_frame(p, o):
    h = o['head']; at = J['head']; return ((p - at) / h - A(0, 3, 4.6)).astype(np.float32), h
def along(q, a=0):
    v = turned(q, ROOT, DOWN); return np.c_[v[:, 0], v[:, 1], v[:, 2]]
HINGE = A(0, -2.4, .2)                                        # of the jaw, from the middle of the braincase


def face(q, o):                                             # everything above the mouth
    m, b, w = o['muzzle'], o['brow'], .6 + .4 * o['muzzle']; L = 13.6 * m; v = along(q); young = 1 - min(m, 1); S = v[:, 2] / L
    d = ell(q, (0, .3 + .8 * young, -.9), (6.7, 6.3, 8))
    d = smin(d, ell(q, (0, 2.1 + .8 * young, 3), (5.7, 3.2, 4.6)), 2)                                                # the flat crown runs out over the brow
    d = smin(d, ell(q, (4.4, -3.8, -.2), (3.5 + .5 * b, 5.6, 5.2)), 3)                                               # cheeks and whiskers
    if o['mane'] > 0: d = smin(d, ell(q, (5.4, -5, -4), (3.6, 7, 5)), 3)
    # the muzzle: a long box, flat on top, narrowest in the middle
    k = [(-5, 3.6 * w, 2.9, 0, -2), (0, 4 * w, 2.9, 0, -1.7), (.22 * L, 3.7 * w, 2.65, 0, -1.6), (.5 * L, 3.2 * w, 2.4, 0, -1.5), (.72 * L, 3.15 * w, 2.25, 0, -1.5), (.86 * L, 3 * w, 2.2, 0, -1.6), (.97 * L, 2.5 * w, 1.85, 0, -1.7)]
    d = smin(d, loft(v[:, [0, 2, 1]], k, 2.7, cap=1.4), 1.6)
    d = smin(d, cone(v, (2.35 * w, .75, .06 * L), (2.1 * w, .35, .7 * L), .95 * w, .75 * w), .7)                     # the ridge down each side of the nose, a groove in between
    d = cut(d, cone(v, (1.05 * w, 1.75, .12 * L), (1.0 * w, 1.35, .6 * L), .55 * w, .5 * w), .6)
    d = cut(d, ell(v, (4.45 * w, -.9, .4 * L), (1.25 * w, 1.25, .26 * L)), .9)                                       # hollow below the ridge
    d = smin(d, cone(v, (0, .15, .6 * L), (0, -.1, .97 * L), .95 * w, 1.15 * w), 1.2)                                 # the nose stands on top and a little beyond the lip
    d = smin(d, ell(v, (1.05 * w, -.2, .97 * L), (.95 * w, .95, 1.15)), .45)
    d = cut(d, ell(v, (.92 * w, -.2, .97 * L + 1.15), (.42 * w + .08, .42, 1.05)), .25)                               # nostrils
    d = smin(d, ell(v, (1.2 * w, -2.7, .89 * L), (1.7 * w, 1.1, 1.4)), 1.2)                                         # upper lip
    # brow, eyes
    y = 2.3 - .5 * young; bar = cone(q, (0, y - .15, 7.1), (4.2, y - .15, 5.5), .75 + .8 * b, .7 + .62 * b)
    d = smin(d, bar, 1.8)
    d = smin(d, ell(q, (4.2, -1.3, 5), (1.5, 1.3, 1.9)), 1.4)                                                        # cheekbone
    E = A(2.35, .3, 6.75)
    d = cut(d, ell(q, E + A(.25, -.15, 1.3), (1.7, 1.15, 1.45)), .8)
    lids = cut(ell(q, E, (1.66, 1.58, 1.62)), ell(q, E + A(.05, -.12 + .1 * young, 1.7), (1.14, .42 + .2 * young, 1.7)), .2)
    return smin(d, lids, .5)


def jaw(q, o):                                              # shut, as if the mouth were closed
    m, w = o['muzzle'], .6 + .4 * o['muzzle']; L = 13.6 * m; v = along(q)
    k = [(-6, 2.9 * w, 2.7, 0, -6.3), (0, 3.5 * w, 2.3, 0, -6), (.3 * L, 3.25 * w, 1.95, 0, -5.55), (.6 * L, 2.75 * w, 1.65, 0, -5.15), (.78 * L, 2.35 * w, 1.4, 0, -4.9), (.88 * L, 1.7 * w, 1, 0, -4.7)]
    d = loft(v[:, [0, 2, 1]], k, 2.6, cap=1.1)
    d = cut(d, ell(v, (0, -3.35, .5 * L), (1.75 * w, .8, .38 * L)), .4)                                              # the floor of the mouth
    return smin(d, ell(v, (0, -4.2, .42 * L), (1.35 * w, .55, .36 * L)), .3)                                         # tongue


def ear(q, o):
    g = o['ear']; c = A(6.7, 1.7, -2.6); v = (q - c) / g
    a, b = np.radians(38), np.radians(-14)                   # it stands off the head and opens forwards
    v = np.c_[v[:, 0] * np.cos(a) + v[:, 2] * np.sin(a), v[:, 1], -v[:, 0] * np.sin(a) + v[:, 2] * np.cos(a)]
    v = np.c_[v[:, 0] * np.cos(b) - v[:, 1] * np.sin(b), v[:, 0] * np.sin(b) + v[:, 1] * np.cos(b), v[:, 2]].astype(np.float32)
    d = ell(v, (.9, .3, 0), (2.4, 3.1, .85)); d = cut(d, ell(v, (1, .4, .95), (1.65, 2.25, .85)), .3)
    return d * g


def gape(q, o):                                             # round the hinge: how far away, and from the upper teeth (0) down to the lower ones (1)
    L = 13.6 * o['muzzle']; h = along(HINGE[None])[0]; v = along(q) - h; to = np.arctan2(-3.7 - h[1], .5 * L - h[2]); return np.hypot(v[:, 1], v[:, 2]), (to - np.arctan2(v[:, 1], v[:, 2])) / AJAR


def skull(q, o):
    f = face(q, o); j = jaw((turned(q, HINGE, AJAR) + HINGE).astype(np.float32), o); v = along(q); w = .6 + .4 * o['muzzle']
    k = np.clip(3.2 - 1.15 * v[:, 2] / max(o['muzzle'], .5), .08, 4)                                                  # grown together at the back, free in front
    h = np.maximum(k - np.abs(f - j), 0) / k; d = np.minimum(f, j) - h * h * k / 4
    # the cheeks span the corners of the mouth
    r, a = gape(q, o); x = q[:, 0]; web = np.maximum(np.maximum(x - 3.25 * w, 2.3 * w - x), np.maximum(r - (6.4 + 5 * o['muzzle']), r * AJAR * (np.abs(a - .5) - .62)))
    return smin(d, web, .8)


def parts(p, o):
    q, h = head_frame(p, o)
    return dict(trunk=trunk(p, o), nape=nape(p, o), arm=arm(p, o), paw=paw(p, o), leg=leg(p, o), sole=sole(p, o), head=skull(q, o) * h, ear=ear(q, o) * h)


def body(p, o):
    other = np.c_[-p[:, 0], p[:, 1:]].astype(np.float32)
    d = parts(p, o); t = smin(d['trunk'], d['nape'], 6)
    t = smin(t, smin(smin(d['arm'], d['paw'], 1.6), arm(other, o), .5), 4.5); t = smin(t, smin(smin(d['leg'], d['sole'], 1.6), leg(other, o), 1), 4.5)
    return smin(smin(t, d['head'], 3.5), d['ear'], .7)


# ------------------------------------------------------------------ which bone moves a point, and by how much
def side(p, joint, a, b, w):                                # nought before a joint, one past it, w either way of it
    u = J[joint] - A(*a); v = A(*b) - J[joint]; n = u / np.linalg.norm(u) + v / np.linalg.norm(v); return step(-w, w, (p - J[joint]) @ (n / np.linalg.norm(n)).astype(np.float32))


def weights(p, o):
    d = parts(p, o); W = np.zeros((len(p), len(BONES)), np.float32); at = NAMES.index
    near = np.stack([np.minimum(d['trunk'], d['nape']), np.minimum(d['head'], d['ear']), np.minimum(d['arm'], d['paw']), np.minimum(d['leg'], d['sole'])], 1)
    g = np.exp(-(near - near.min(1, keepdims=True)) / 1.7); g /= g.sum(1, keepdims=True); trunk_, head_, arm_, leg_ = g.T
    mid = step(0, 4.5, p[:, 0]); trunk_ = trunk_ + (arm_ + leg_) * (1 - mid); arm_, leg_ = arm_ * mid, leg_ * mid            # the two sides meet in the middle
    # along the back, from the middle of one bone to the middle of the next
    z = p[:, 2] + .4 * np.maximum(p[:, 2] - 24, 0) / 10 * (p[:, 1] - 68) * .5; mid = [-27, -8, 7, 20, 35, 45]; to = ['pelvis', 'loin', 'back', 'chest', 'neck', 'head']
    i = np.clip(np.searchsorted(mid, z) - 1, 0, 4); t = step(0, 1, np.clip((z - np.array(mid)[i]) / np.diff(mid)[i], 0, 1)); ids = np.array([at(n) for n in to]); r = np.arange(len(p))
    np.add.at(W, (r, ids[i]), trunk_ * (1 - t)); np.add.at(W, (r, ids[i + 1]), trunk_ * t)
    # the shoulder blade carries the skin over it
    b = np.exp(-(((p - A(6.5, 66, 19)) / A(6.5, 11, 9)) ** 2).sum(1)) * .75; b = np.where(p[:, 2] > 5, b, 0); W[:, at('blade')] += b * W[:, at('chest')]; W[:, at('chest')] *= 1 - b
    s, e, w, k = side(p, 'arm', (9, 66, 24), J['forearm'], 6.5), side(p, 'forearm', J['arm'], J['hand'], 4), side(p, 'hand', J['forearm'], J['fingers'], 2.4), side(p, 'fingers', J['hand'], TIPS['fingers'], 1.3)
    for n, v in (('blade', 1 - s), ('arm', s * (1 - e)), ('forearm', s * e * (1 - w)), ('hand', e * w * (1 - k)), ('fingers', e * w * k)): W[:, at(n)] += arm_ * v
    h, n_, a, k = side(p, 'thigh', (5, 66, -34), J['shin'], 7), side(p, 'shin', J['thigh'], J['foot'], 4.4), side(p, 'foot', J['shin'], J['toes'], 2.6), side(p, 'toes', J['foot'], TIPS['toes'], 1.4)
    for n, v in (('pelvis', 1 - h), ('thigh', h * (1 - n_)), ('shin', h * n_ * (1 - a)), ('foot', n_ * a * (1 - k)), ('toes', n_ * a * k)): W[:, at(n)] += leg_ * v
    # the jaw parts from the head in front of the corner of the mouth
    q, _ = head_frame(p, o); r, a = gape(q, o); j_ = np.clip(a * 1.1 - .05, 0, 1) * step(-6.5, -1.5, along(q)[:, 2]) * step(1.5, 5, r) * step(5.2, 2.6, a)
    b = np.exp(-((q[:, 1] - 2.9) / 1.5) ** 2) * step(2.5, 5.5, q[:, 2]) * step(5.6, 3.6, q[:, 0]) * (1 - j_)
    W[:, at('jaw')] += head_ * j_; W[:, at('brow')] += head_ * b * (1 - j_); W[:, at('head')] += head_ * (1 - j_) * (1 - b)
    return W


# ------------------------------------------------------------------ colours: what stays bare, how long the hair is and what tone it has
def paint(p, n, o, kind):
    d = parts(p, o); q, h = head_frame(p, o); v = along(q); m = o['muzzle']; L = 13.6 * m; rgb = lambda *c: np.array(c, np.float32); mix = lambda a, b, t: a + (b - a) * np.asarray(t)[:, None]
    baby = kind == 'baby'; near = np.stack([np.minimum(d['trunk'], d['nape']), d['head'], np.minimum(d['arm'], d['paw']), np.minimum(d['leg'], d['sole']), d['ear']], 1); g = np.exp(-(near - near.min(1, keepdims=True)) / 1.2); g /= g.sum(1, keepdims=True); trunk_, head_, arm_, leg_, ear_ = g.T
    grain = .5 + .5 * np.sin(p[:, 0] * 1.9 + 2 * np.sin(p[:, 2] * .7)) * np.sin(p[:, 1] * 1.7 + p[:, 2] * .9)
    up = step(-.5, .85, n[:, 1]); low = step(.1, -.8, n[:, 1])
    c = mix(mix(rgb(103, 95, 81), rgb(74, 68, 59), up), rgb(116, 108, 95), low); fur = np.full(len(p), 2.3, np.float32) - .7 * low
    mane = max(o['mane'], 0) * np.exp(-(((p - A(0, 76, 30)) / A(11, 13, 13)) ** 2).sum(1)); c = mix(c, rgb(47, 44, 42), np.clip(1.5 * mane, 0, .9)); fur += 2.6 * mane
    # legs and arms, paler inside, black at the hands and feet
    inside = step(.2, -.7, n[:, 0]); limb = mix(rgb(104, 97, 84), rgb(122, 114, 101), inside); wrist = step(17, 9, p[:, 1])
    limb = mix(limb, rgb(76, 70, 62), step(30, 14, p[:, 1])); limb = mix(limb, rgb(39, 36, 35), wrist); l = 1.7 - .8 * step(34, 14, p[:, 1]); l = l * (1 - step(13, 7.5, p[:, 1]))
    t = np.clip(arm_ + leg_, 0, 1); c = mix(c, limb, t); fur = fur + (l - fur) * t
    # the head: bare face, short hair behind it, grizzled over the brow
    front = v[:, 2] + .9 * np.maximum(-v[:, 1] - 2, 0) * .6; y = q[:, 1]
    hair = mix(rgb(96, 89, 76), rgb(66, 61, 55), step(-1, -6, q[:, 2])); hair = mix(hair, rgb(112, 107, 98), step(-1, -4.5, y) * step(-3, 3, q[:, 2])); browed = np.exp(-((y - 3.4) / 1.1) ** 2) * step(3.4, 5.4, q[:, 2]); hair = mix(hair, rgb(158, 148, 127), .75 * browed * (.6 + .4 * grain))
    w_ = .6 + .4 * m; skin = mix(rgb(56, 51, 54), rgb(104, 101, 112), np.exp(-((np.abs(q[:, 0]) - 2.25 * w_) / (.75 * w_)) ** 2) * step(-1.6, .5, v[:, 1]) * step(-.02 * L, .16 * L, v[:, 2]) * step(.86 * L, .55 * L, v[:, 2])); skin = mix(skin, rgb(80, 70, 68), .7 * np.exp(-((v[:, 1] + 2.9) / .8) ** 2) * step(.45 * L, .8 * L, v[:, 2])); skin = mix(skin, rgb(30, 27, 29), step(.9 * L, .99 * L, v[:, 2]) * step(-1.9, -1, v[:, 1]))
    bare = step(-1.4, .6, front - 1.1 * np.maximum(np.abs(q[:, 0]) - 2.6, 0)) * step(2.7, 2.0, y - .25 * grain); bare = np.maximum(bare, step(2.4, 1.9, np.linalg.norm((q - A(2.4, .3, 7.4)) / A(1, .9, 1.4), axis=1)))
    f, j = face(q, o), jaw((turned(q, HINGE, AJAR) + HINGE).astype(np.float32), o); w = turned(q, HINGE, AJAR) + HINGE; u = along(w.astype(np.float32))
    inside = np.where(f < j, step(-3.4, -4.0, v[:, 1]) * step(-.55, -.8, n @ A(0, np.cos(DOWN), np.sin(DOWN))), step(-4.9, -4.3, u[:, 1]) * step(.35, .7, (n[:, 1] * np.cos(DOWN + AJAR) + n[:, 2] * np.sin(DOWN + AJAR)))) * step(.0, .16 * L, np.where(f < j, v[:, 2], u[:, 2])) * step(.99 * L, .9 * L, np.where(f < j, v[:, 2], u[:, 2]))
    if baby: hair = mix(rgb(40, 36, 36), rgb(30, 27, 28), up); skin = mix(rgb(196, 148, 138), rgb(164, 114, 110), step(.8 * L, L, v[:, 2])); skin = mix(skin, rgb(142, 104, 100), np.exp(-(np.linalg.norm(q - A(2.4, .3, 7.4), axis=1) / 1.9) ** 2))
    face_ = mix(hair, skin, bare); face_ = mix(face_, rgb(112, 52, 52), inside); long = (1.7 + .5 * o['brow'] * browed) * (1 - bare) * (1 - inside); long *= 1 - .55 * step(-4, 2, front)
    t = head_; c = mix(c, face_, t); fur = fur + (long - fur) * t
    c = mix(c, rgb(198, 142, 134) if baby else rgb(46, 43, 44), ear_); fur = fur * (1 - ear_) + .25 * ear_
    if baby: dark = mix(rgb(40, 36, 36), rgb(86, 68, 66), step(9, 5, p[:, 1])); c = mix(dark, c, np.clip(head_ + ear_, 0, 1)); fur *= .62
    pads = step(.6, -.4, ell(p, (3.1, 55.6, -45.6), (3, 3.6, 2.4))); c = mix(c, rgb(178, 132, 126) if kind != 'male' else rgb(104, 88, 86), pads); fur *= 1 - pads
    return np.clip(c, 0, 255), np.clip(fur, 0, 6)


# ------------------------------------------------------------------ from solid to triangles
def evaluate(job): kind, p = job; return body(p, KINDS[kind])


def warp(p, back=False):                                    # face, hands and feet are blown up while the triangles are thinned out, so that they keep more of them
    spots = [((0, 72, 54), 13, 2.4), ((1.5, 74, 54), 4, 1.35), ((11, 4, 27), 7, 1.7), ((10, 4, -21), 9, 1.55)]; p = np.float64(p)
    for c, R, k in (spots[::-1] if back else spots):
        r = np.linspace(0, 260, 5201); f = np.where(r < R, k * r, r + (k - 1) * R * np.exp(-(r - R) / (2 * R))); v = p - np.array(c); d = np.maximum(np.linalg.norm(v, axis=1, keepdims=True), 1e-9)
        p = np.array(c) + v / d * (np.interp(d, f, r) if back else np.interp(d, r, f))
    return p


def surface(kind, pool, fine=1):
    from skimage.measure import marching_cubes
    axis = lambda *runs: np.float32(np.concatenate([np.arange(a, b - 1e-6, s * fine) for a, b, s in runs]))
    if KINDS[kind]['head'] > 1.3: ax = [axis((0, 16, .3), (16, 24, .5)), axis((-2, 8, .33), (8, 56, .55), (56, 100, .3)), axis((-52, -36, .5), (-36, -8, .4), (-8, 18, .55), (18, 80, .3))]
    else: ax = [axis((0, 11, .27), (11, 21, .42)), axis((-2, 8, .3), (8, 60, .55), (60, 90, .26)), axis((-52, -36, .5), (-36, -10, .36), (-10, 20, .6), (20, 40, .36), (40, 74, .26))]
    n = [len(a) for a in ax]; B = 8; f = np.empty(n, np.float32); blocks, mids, big = [], [], []
    for i in range(0, n[0], B):
        for j in range(0, n[1], B):
            for k in range(0, n[2], B):
                c = [a[s:s + B] for a, s in zip(ax, (i, j, k))]; blocks.append((i, j, k)); mids.append([(v[0] + v[-1]) / 2 for v in c]); big.append(np.linalg.norm([v[-1] - v[0] for v in c]) / 2)
    d = np.concatenate(list(pool.map(evaluate, [(kind, m) for m in np.array_split(np.float32(mids), 8)]))); live = np.abs(d) < 2.2 * np.array(big) + 1.2
    points, where = [], []
    for (i, j, k), on, v in zip(blocks, live, d):
        if not on: f[i:i + B, j:j + B, k:k + B] = v; continue
        g = np.stack(np.meshgrid(ax[0][i:i + B], ax[1][j:j + B], ax[2][k:k + B], indexing='ij'), -1); where.append((i, j, k, g.shape[:3])); points.append(g.reshape(-1, 3))
    d = np.concatenate(list(pool.map(evaluate, [(kind, m) for m in np.array_split(np.concatenate(points), 32)]))); m = 0
    for i, j, k, s in where: size = s[0] * s[1] * s[2]; f[i:i + B, j:j + B, k:k + B] = d[m:m + size].reshape(s); m += size
    v, t, _, _ = marching_cubes(f, 0); return np.float32(np.stack([np.interp(v[:, i], np.arange(n[i]), ax[i]) for i in range(3)], 1)), np.int32(t[:, ::-1])


def thin(v, t, tris):
    import fast_simplification
    w, t = np.float32(warp(v) / 100), np.int32(t)
    for agg in (3, 5, 7, 8, 9, 10):
        if len(t) > tris * 1.04: w, t = fast_simplification.simplify(w, t, target_count=tris, agg=agg)
    return np.float32(warp(np.float64(w) * 100, True)), np.int32(t)


def edge_of(t):                                             # the points on the rim, where the left half meets the right
    e = np.sort(np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]), 1); u, c = np.unique(e, axis=0, return_counts=True); return np.unique(u[c == 1])


# ------------------------------------------------------------------ tail, eyes and teeth, made ring by ring
def rings(mids, radii, across, sides, half=False, close=True):
    """Points and triangles round a line. across: two directions the rings lie in. half: only the left half, for something in the middle."""
    a = np.linspace(0, np.pi, sides + 1) if half else np.arange(sides) / sides * 2 * np.pi; k = len(a); P, N, T = [], [], []
    for (m, r, (u, v)) in zip(mids, radii, across):
        ring = np.sin(a)[:, None] * np.array(u) + np.cos(a)[:, None] * np.array(v); P.append(np.array(m) + r * ring); N.append(ring)
    for i in range(len(P) - 1):
        for j in range(sides):
            x, y = i * k + j, i * k + (j + 1) % (k if not half else k + 1); T += [(x, x + k, y), (y, x + k, y + k)]
    P, N = np.concatenate(P), np.concatenate(N); T = np.array(T)
    c = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); out = (c * N[T].mean(1)).sum()
    return np.float32(P), np.float32(N), np.int32(T if out > 0 else T[:, ::-1])


def tail(o, kind, fine):
    a, b = J['tail0'], A(*TIPS['tail']); d = (b - a) / np.linalg.norm(b - a); up = A(0, d[2], -d[1]) * -1; r = .55 + .45 * o['trunk']; t = np.linspace(-.1, 1, 15 if fine > 1 else 8 if fine else 5)
    R = np.interp(t, [-.1, 0, .12, .4, .8, .95, 1], [3.6, 3.2, 2.7, 2.2, 2, 1.7, .3]) * r * (.72 if kind == 'baby' else 1)
    P, N, T = rings([a + (b - a) * v for v in t], R, [((1, 0, 0), up)] * len(t), 5 if fine > 1 else 4 if fine else 3, True)
    s = ((P - a) @ d) / np.linalg.norm(b - a); W = np.zeros((len(P), len(BONES)), np.float32); at = NAMES.index; x = np.clip(s * 6 - .5, -1, 5); i = np.floor(x).astype(int); f = step(0, 1, np.float32(x - i)); q = np.arange(len(P))
    W[q, np.where(i < 0, at('pelvis'), at('tail0') + np.maximum(i, 0))] += 1 - f; W[q, at('tail0') + np.minimum(i + 1, 5)] += f
    c0, c1 = ((40, 36, 36), (30, 27, 28)) if kind == 'baby' else ((92, 85, 73), (50, 46, 42)); C = np.float32(c0) + (np.float32(c1) - np.float32(c0)) * step(.1, .9, np.float32(s))[:, None]
    P[np.abs(P[:, 0]) < 1e-3, 0] = 0; return P, N, T, W, np.c_[C, np.where(s > .97, .5, 1.3 if kind != 'baby' else .7)], np.ones(len(P))


def onto_head(v, o, axes, lower=False):                     # from the axes of the muzzle to the animal; the lower jaw stands open
    v = np.float64(v); q = v
    if axes:
        c, s = np.cos(DOWN), np.sin(DOWN); q = np.c_[v[:, 0], v[:, 1] * c - v[:, 2] * s, v[:, 1] * s + v[:, 2] * c]
        if axes == 'at': q = q + np.float64(ROOT)
    if lower:
        c, s = np.cos(AJAR), np.sin(AJAR); r = q - (np.float64(HINGE) if axes != 'way' else 0); q = np.c_[r[:, 0], r[:, 1] * c - r[:, 2] * s, r[:, 1] * s + r[:, 2] * c] + (np.float64(HINGE) if axes != 'way' else 0)
    return np.float32(q if axes == 'way' else (q + A(0, 3, 4.6)) * o['head'] + J['head'])


def alone(P, N, T, bone, colour, ao=1.):                      # something hard on one bone
    W = np.zeros((len(P), len(BONES)), np.float32); W[:, NAMES.index(bone)] = 1; return P, N, T, W, np.c_[np.broadcast_to(np.float32(colour), (len(P), 3)), np.zeros(len(P))], np.full(len(P), ao)


def eye(o, kind):
    E, R = A(2.35, .3, 6.75), 1.46; z = np.array([.16, .985, 0]) * 0 + np.array([.13, -.02, .99]); z /= np.linalg.norm(z); x = np.cross([0, 1, 0], z); x /= np.linalg.norm(x); y = np.cross(z, x)
    r = [.02, .27, .31, .52, .78, .86, 1.1, 1.44]; tone = [(6, 5, 5), (6, 5, 5), (112, 62, 20), (150, 88, 30), (92, 50, 20), (24, 16, 13), (44, 32, 28), (44, 32, 28)]
    if kind == 'baby': tone[2:5] = [(70, 40, 22), (96, 56, 28), (60, 34, 20)]
    P, N, T = rings([E + z * np.sqrt(max(R * R - v * v, 0)) for v in r], r, [(x, y)] * len(r), 12); N = np.float32((P - E) / R)
    if np.einsum('ij,ij->', np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]), N[T].mean(1)) < 0: T = T[:, ::-1]
    C = np.repeat(np.float32(tone), 12, 0); out = alone(onto_head(P, o, None), N, T, 'head', (0, 0, 0)); out[4][:, :3] = C; out[4][:, 3] = -1; return out   # -1: wet


def teeth(o):
    m, w = o['muzzle'], .6 + .4 * o['muzzle']; L = 13.6 * m; f = o['fang']; ivory = (214, 200, 168)
    def spike(at, way, size, lower, sides=6, bone=None, blunt=0):
        way = np.array(way, float); way /= np.linalg.norm(way); x = np.cross(way, [0, 0, 1.]); x /= np.linalg.norm(x); y = np.cross(way, x); l, r = size; t = [0, .35, .7, .93, 1]
        P, N, T = rings([np.array(at) + way * l * v - np.array([0, 0, .16 * l * v * v]) for v in t], [r, r * (.86 + .14 * blunt), r * (.55 + .4 * blunt), r * (.22 + .5 * blunt), .02], [(x * .8, y * 1.15)] * 5, sides); return alone(onto_head(P, o, 'at', lower), onto_head(N, o, 'way', lower), T, bone or ('jaw' if lower else 'head'), ivory)
    if not f: return []                                      # a baby's are too small to see
    out = [spike((2.35 * w, -2.7, .77 * L), (.1, -1, .04), (1.2 + 2.9 * f, .58 + .2 * f), False, 7, 'fang'), spike((1.8 * w, -4.4, .8 * L), (.12, 1, .02), (.8 + 1.3 * f, .48 + .14 * f), True)]
    for i, x in enumerate((.42, 1.2)):
        out.append(spike((x * w, -3.1, (.9 - .03 * i) * L), (0, -1, .1), (.8, .48), False, 5, None, 1)); out.append(spike((x * .85 * w, -4.35, (.85 - .02 * i) * L), (0, 1, .1), (.7, .4), True, 5, None, 1))
    for i in range(4):                                       # the back teeth
        s = (.2 + .13 * i) * L; out.append(spike((2.4 * w, -3.5, s), (.03, -1, 0), (.8, .72), False, 5, None, .5)); out.append(spike((2.1 * w, -4.4 + .1 * i, s), (.03, 1, 0), (.7, .68), True, 5, None, .5))
    return out


# ------------------------------------------------------------------ all of it, near and far
def join(some):
    P, N, T, W, C, O = [], [], [], [], [], []; n = 0
    for p, q, t, w, c, o in some: P.append(p); N.append(q); T.append(t + n); W.append(w); C.append(c); O.append(o); n += len(p)
    return [np.concatenate(v) for v in (P, N, T, W, C, O)]


def level(kind, pool, v, t, tris, fine):
    o = KINDS[kind]; p, t = thin(v, t, tris); e = edge_of(t); p[e, 0] = 0; h = .3 if fine else .8
    fn = lambda q: np.concatenate(list(pool.map(evaluate, [(kind, c) for c in np.array_split(np.float32(q), 8)])))
    n = np.stack([fn(p + np.float32(h * a)) - fn(p - np.float32(h * a)) for a in np.eye(3)], 1); n[e, 0] = 0; n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-6)
    a, b, c = p[t[:, 0]], p[t[:, 1]], p[t[:, 2]]
    if (np.cross(b - a, c - a) * n[t].mean(1)).sum() < 0: t = t[:, ::-1]
    ao = sum(np.clip(fn(p + np.float32(n * s)) / s, 0, 1) for s in (1, 2.5, 6)) / 3; c, fur = paint(p, np.float32(n), o, kind)
    some = [(p, n, t, weights(p, o), np.c_[c, fur], ao), tail(o, kind, fine)]
    if fine > 1: some += [eye(o, kind), *teeth(o)]
    return join(some)


def pack(kind, P, N, T, W, C, O):
    s = KINDS[kind]['s']; best = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, best, 1); w = np.where(w < .02, 0, w); w /= w.sum(1, keepdims=True); w8 = np.floor(w * 255 + .5).astype(int); w8[:, 0] += 255 - w8.sum(1); assert len(P) < 65536 and w8.min() >= 0
    b64 = lambda a: base64.b64encode(a.tobytes()).decode(); fur = np.where(C[:, 3] < 0, 255, np.round(np.clip(C[:, 3], 0, 6) * 40))
    return [len(P), b64(np.int16(np.round(P * 200))), b64(np.int8(np.round(np.c_[N, O * 2 - 1] * 127))), b64(np.uint8(np.c_[np.round(C[:, :3]), fur])), b64(np.uint8(np.where(w8 > 0, best, 0))), b64(np.uint8(w8)), b64(np.uint16(T))]


def build(kind, pool):
    o = KINDS[kind]; v, t = surface(kind, pool); out = dict(size=o['s'], levels=[])
    for tris, fine in zip(o['tris'], (2, 1, 0)):
        parts_ = level(kind, pool, v, t, tris, fine); out['levels'].append(pack(kind, *parts_)); print(kind, len(parts_[0]), 'points', len(parts_[2]), 'triangles in the left half', flush=True)
    return out


if __name__ == '__main__':
    old = json.loads(open(OUT).read().split('BABOON_DATA=', 1)[1]) if sys.argv[1:] and os.path.exists(OUT) else {}
    with ProcessPoolExecutor(4) as pool:
        for kind in sys.argv[1:] or KINDS: old[kind] = build(kind, pool)
    old['bones'] = [[n, NAMES.index(q) if q else -1, [round(float(c), 2) for c in at]] for n, q, at in BONES]; old['tips'] = {k: list(map(float, v)) for k, v in TIPS.items()}; old['ajar'] = round(float(AJAR), 4)
    with open(OUT, 'w') as f:
        f.write("// Made by tools/baboon.py: the left half of each kind of baboon, from near to far. For each point its place (200 to the centimetre), the way it\n// faces and how open it lies, colour and length of the hair, the bones it hangs on and by how much, and then the triangles.\nconst BABOON_DATA=" + json.dumps(old, separators=(',', ':')) + '\n')
    print(os.path.getsize(OUT) // 1024, 'KB')
