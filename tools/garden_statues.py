"""Model the statues of the Company's Garden and Parliament.

    pip install numpy scikit-image fast-simplification
    python tools/garden_statues.py            # writes city/garden-statues-data.js
    python tools/garden_statues.py rhodes     # only this one, the others stay as they are

Built from the same soft solids as tools/statues.py and judged by eye from photographs, which were only looked at.
Units are centimetres for a figure 230 cm tall: x to the figure's own left, y up, z the way it faces.
Each figure is written twice: in full for close by, and with few triangles for a distance.
"""
import base64, json, os, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from statues import (A, ell, cone, chain, box, smin, smax, cut, step, band, loft, bumps, head, placed, hand, shoes, legs, sleeve, onto, within, suit, collar,
                     leaves, neck, TORSO, arm, deltoids, buttons, necktie, mesh)

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'city', 'garden-statues-data.js')
both = lambda p: np.c_[np.abs(p[:, 0]), p[:, 1:]]


def turned(p, a, at=(0, 0, 0)):                 # the points as seen from a frame turned by a around the upright through at
    q = p - A(*at); return np.c_[q[:, 0] * np.cos(a) - q[:, 2] * np.sin(a), q[:, 1], q[:, 0] * np.sin(a) + q[:, 2] * np.cos(a)].astype(np.float32)


def rock(p, d, s=26, rough=2.4):                # broken stone: big soft facets with grain on them
    return d + rough * bumps(p, s) + rough * .45 * bumps(p, s * .37, 3) + rough * .2 * bumps(p, s * .15, 7)


def masonry(p, rows, w0, w1, cuts, rough=2.6, joint=1.5, panel=None, seed=0, taper=1):
    """A block of rough ashlar. rows: heights of the courses, w0 and w1: half width and half depth at the foot and the top,
    cuts: for every course where the joints are, from -1 to 1. panel: (half width, foot, top) of a smooth face in front."""
    x, y, z = p.T; t = np.clip(y / rows[-1], 0, 1) ** taper; hw = w0[0] + (w1[0] - w0[0]) * t; hd = w0[1] + (w1[1] - w0[1]) * t
    qx, qz = np.abs(x) - hw, np.abs(z) - hd; edge = 5
    d = np.hypot(np.maximum(qx + edge, 0), np.maximum(qz + edge, 0)) + np.minimum(np.maximum(qx, qz) + edge, 0) - edge
    d = smax(d, np.maximum(-y, y - rows[-1]), 4)
    side = qx > qz; u = np.where(side, z / hd, x / hw); W = np.where(side, hd, hw); face = np.where(side, 2 + np.sign(x), np.sign(z))
    i = np.clip(np.searchsorted(rows, y, side='right') - 1, 0, len(rows) - 2); R = np.array(rows, np.float32)
    near = np.minimum(np.abs(y - R[i]) + 99 * (i == 0), np.abs(y - R[i + 1]) + 99 * (i == len(rows) - 2)); swell = np.zeros(len(p), np.float32)
    for k, c in enumerate(cuts):
        on = i == k; c = np.array([v for v in c], np.float32)
        for s in (False, True):                                      # the joints of the sides are not those of the front
            m = on & (side == s); e = c * (-.8 if s else 1)
            if not m.any(): continue
            gap = np.abs(u[m][:, None] - e[None]) * W[m][:, None]; near[m] = np.minimum(near[m], gap.min(1))
            j = (u[m][:, None] > np.sort(e)[None]).sum(1); h = np.sin((j * 12.9 + k * 78.2 + face[m] * 37.7 + seed) * 43.7); swell[m] = h
            swell[m] += (u[m] * h * 1.3 + (y[m] - R[k]) / (R[k + 1] - R[k]) * np.sin(h * 40))    # every stone broken at its own slant
    inner = step(0, 7, near); r = rough * (1.05 * swell + 1.2 * bumps(p, 34, seed) + .7 * bumps(p, 13, 5 + seed) + .3 * bumps(p, 5, 2))
    out = d - inner * (r * .5 + rough * .7) + 1.4 * (1 - step(0, joint, near))
    if panel:
        a, lo, hi = panel; X = np.abs(x); arch = np.maximum(np.maximum(X - a, lo - y), np.where(y > hi - 9, np.hypot(np.maximum(X - a + 9, 0), y - hi + 9) - 9, -9)); f = (z > 0) & ~side
        plain = d + .6 + 1.6 * (1 - step(0, 1.6, np.abs(arch)))
        out = np.where(f, out + (plain - out) * (1 - step(-.5, 1.5, arch)), out)
    return out


def cloth(p, pts, rs, seed=0, folds=1., k=4, reach=17, across=.17, along=.24):
    """A sleeve or trouser leg along pts: creases run askew across it where it bends, and die away between the joints."""
    d = chain(p, pts, rs, k); q = p + 3 * np.c_[bumps(p, 45, seed), bumps(p, 38, seed + 4), bumps(p, 50, seed + 8)]
    for i in range(1, len(pts) - 1):
        a, e, b = A(*pts[i - 1]), A(*pts[i]), A(*pts[i + 1]); t = b - a; t /= np.linalg.norm(t); n = e - (a + b) / 2; n = n / (np.linalg.norm(n) + 1e-6); m = np.cross(t, n)
        v = q - e; ax, out, side = v @ t, v @ n, v @ m; w = np.exp(-(np.linalg.norm(v, axis=1) / reach) ** 2)
        c = np.abs(np.sin(ax * across + side * along * (1 if (i + seed) % 2 else -1) + out * .06 + seed))
        d = d + folds * w * (.45 - c ** .7) * (1 - .55 * np.tanh(out * .2))
    long = np.sin(q[:, 0] * .33 + q[:, 2] * .29 + q[:, 1] * .06 + seed)
    return d + folds * .28 * long


def waves(line, thick=2.2, deep=.8, n=1.1, side=1, back=-9):
    """Hair in combed locks, swept back from a parting. line: height of the hairline by z, in the units of the head."""
    zs, ys = zip(*line)
    def f(q):
        x, y, z = q.T; skull = ell(q, (0, 5, -2), (14, 15, 16.6))
        a = np.arctan2(x - 3 * side, y - 2) * 6 * n + .16 * z + 1.1 * np.sin(z * .28 + y * .2) + .7 * np.sin(y * .55 + x * .3)
        lock = 1 - np.abs(np.sin(a * 1.0)) ** .8 * 1.3 + .35 * np.sin(a * 3.1 + z * .5)
        h = skull - thick * (1 - .45 * step(4, 13, z)) + deep * lock * .8
        return smax(h, (np.interp(z, zs, ys) - y) * .75, 1.8)
    return f


def nape(p, top=(0, 194, -2.5), r=9.6, lean=0):             # a neck that widens into the shoulders
    d = cone(p, (0, 172, -5.5), top, r + 1.6, r); X = both(p)
    d = smin(d, chain(X, [(2, 189, -8), (9, 178, -6.5), (20, 170, -4)], [5, 5.6, 4.5]), 5)
    return smin(d, chain(X, [(9, 193, -3), (5, 184, 2), (1.6, 177.5, 5.4)], [2.2, 2, 1.5]), 3)


# ------------------------------------------------------------------ Cecil Rhodes, by Henry Pegram, 1908
def rhodes():
    at = [(-15, 1, 1), (15.5, 7, 3)]
    shell = [(89, 31, 20.5, 0, -.5), (104, 28.6, 19, 0, -.4), (125, 26.6, 17.6, 0, .4), (145, 27, 17.2, 0, 1), (160, 28.6, 15.8, 0, 0), (169, 26, 13, 0, -2), (175.5, 18.4, 10.8, 0, -3.4), (182, 10, 9, 0, -4.6)]
    def coat(p):
        x, y, z = p.T
        d = loft(p, shell, 2.3, lambda a, y: (.022 * np.sin(a * 5 + .6 + y * .02) + .014 * np.sin(a * 9 + y * .05)) * step(140, 96, y) + .01 * np.sin(y * .16 + a * 3) * step(150, 120, y)) + .5 * bumps(p, 40)
        d = d + .55 * (1 - 1.8 * np.abs(np.sin((x * .8 - y * .55 + 3 * np.sin(z * .2)) * .2))) * step(4, 18, x) * step(108, 135, y)   # drawn up towards the raised arm
        inner = loft(p, [(80, 27.5, 17, 0, -.5), (104, 25.8, 16.4, 0, -.4), (122, 24, 14.4, 0, .4), (134, 16, 8, 0, .4)], 2.3)
        d = smax(d, -inner, .8)
        left, right = np.interp(y, [89, 125, 150, 166, 176, 184], [15.5, 10.5, 9, 7.4, 6, 5]), np.interp(y, [89, 125, 150, 166, 176, 184], [15, 14, 12.6, 8.6, 6, 5])
        open_ = np.where(x > 0, x - left, -x - right)                                   # how far outside the opening
        lap = np.interp(y, [132, 158, 160, 178], [0, 8.4, 5.6, 7])                       # lapels, with a notch
        d = onto(p, d, np.maximum(open_ - lap, 134 - y), 1.1)
        d = onto(p, d, np.maximum(np.abs(np.where(x > 0, x, 99) - 18) - 5.6, np.abs(y - 112 - x * .05) - 2.4), .7)
        d = onto(p, d, np.maximum(np.abs(np.where(x < 0, -x, 99) - 21) - 5.6, np.abs(y - 110) - 2.4), .7)
        d = onto(p, d, np.maximum(np.abs(x - 17.5) - 4, np.abs(y - 150 - (x - 17) * .15) - 1.2), .6)
        for yy in (109, 121, 133): d = onto(p, d, np.hypot(x + right + 3, y - yy) - 1.3, .9)
        return smax(d, np.where(z > -2, -open_ * .9, -9), .7)
    def body(p):
        x, y, z = p.T
        vest = loft(p, [(112, 24.4, 15.4, 0, .4), (126, 24, 15.4, 0, .8), (148, 24.6, 15.4, 0, 1), (161, 26, 13.6, 0, -.5), (169, 23.6, 11.4, 0, -2), (175.5, 16.8, 9.8, 0, -3.4), (182, 9.4, 8.2, 0, -4.6)], 2.3, lambda a, y: .008 * np.sin(y * .5 + a * 4))
        waist = onto(p, vest, np.maximum(np.maximum(np.abs(x) - 17, 121.5 - y + np.minimum(np.abs(np.abs(x) - 5), 7) * .55), y - 158 - np.abs(x) * 1.6), .9)
        waist = onto(p, waist, np.abs(x - .4) - .35 + 99 * (y > 158), .5)
        d = np.minimum(waist, buttons(p, waist, [(-1.6, 127 + i * 7) for i in range(5)], 1))
        for s in (-1, 1): d = onto(p, d, np.maximum(np.abs(x - s * 10) - 3.6, np.abs(y - 133 - s * (x - s * 10) * .1) - .8), .5)
        d = smin(d, coat(p), .3)
        # the right arm hangs with the hat in its hand, the left is thrown up and forward
        d = smin(d, cloth(p, [(-27.5, 159, -1), (-35.5, 133, -5), (-38, 105, 5)], [9.6, 8.4, 7.6], 1, .9), 3)
        d = smin(d, cloth(p, [(24, 158, -2), (47, 181, 15), (47, 208, 36)], [10.6, 9, 7], 2, 1), 6)
        d = deltoids(p, d, 26, 161, 8.8)
        d = smin(d, ell(p, (26, 150, -1), (8, 17, 10)), 7)
        d = np.minimum(d, onto(p, vest, np.maximum(np.maximum(np.abs(x) - np.interp(y, [158, 172, 176], [1.4, 2.4, 2.8]), 158 - y), y - 177), 1.3))
        d = np.minimum(d, np.minimum(collar(p, 180, -4.2, (11.6, 10.4)), leaves(p, vest, h=1.8)))
        for a, b in (((-39, 106, 5), (-39.6, 102, 6.6)), ((47, 208, 36), (47, 212, 39))): d = np.minimum(d, cone(p, a, b, 5.6, 5.2))   # shirt cuffs
        return smin(d, nape(p, r=10), .6)
    def low(p):
        x, y, z = p.T
        d = ell(p, (0, 116, 0), (23, 16, 15.5))
        for s, (fx, fz, kn) in zip((0, 3), at): d = smin(d, cloth(p, [(fx * .78, 114, 0), (fx * .93, 62, kn + fz * .5), (fx, 24, fz - .5), (fx * 1.02, 9, fz + .8)], [14.8, 11.6, 10.4, 11.4], s, 1.7, 7, 26, .08, .27), 3)
        d = smax(d, 6.5 - y - z * .09, 1)
        d = cut(d, chain(p, [(0, 118, 17), (0, 100, 17.6), (0, 90, 14)], [.3, .5, .3]), 1.4)
        d = np.minimum(d, shoes(p, [(-16, 2, -.2), (16.5, 9, .2)], 15, 1.06))
        # the drum of bronze he stands on, with a wreath of leaves around it
        r = np.hypot(x, z - 2); a = np.arctan2(x, z - 2); drum = smax(r - 40.5, np.abs(y + 1.6) - 1.6, .6)
        petal = np.abs(np.sin(a * 22)); wreath = np.hypot(r - 38.5, (y + 10) * .75) - 5 - 1.1 * petal ** .6
        return np.minimum(d, np.minimum(drum, np.minimum(wreath, smax(r - 42, np.abs(y + 16.5) - 1.8, .6))))
    def hands(p):
        d = hand(p, (-39.6, 102, 6.8), (.05, -1, .1), (-1, 0, .25), (0, 0, 1), 1.0, 1.05)
        d = np.minimum(d, hand(p, (47, 212.5, 39), (.06, 1, .3), (-.05, .3, -1), (-1, 0, .1), .1, 1.08))
        # a soft hat, held by the crown, its brim along the leg
        n = A(.84, .1, .5); n /= np.linalg.norm(n); u = A(.12, -1, 0); u -= (u @ n) * n; u /= np.linalg.norm(u); v = np.cross(n, u); q = p - A(-35, 86, 11); s, t, w = q @ u, q @ v, q @ n
        r = np.hypot(s / 1.12, t); brim = smax(np.abs(w - .012 * t * t + .02 * s) - .8, r - 17.5, .8); crown = smax(ell(np.c_[s, t, w], (0, 0, -1), (11.5, 9.6, 10)), w, 1); crown = cut(crown, ell(np.c_[s, t, w], (0, 0, -11), (9, 2.4, 3)), 2.5)
        return np.minimum(d, smin(brim, crown, 1.2))
    face = dict(at=(0, 200.5, 1), scale=.92, w=1.0, jaw=1.12, nose=1.05, nl=.3, lip=.85, hair=None, extra=waves([(-20, -11), (-7, -10), (-4, 1), (1.5, 1), (4.5, 6), (8, 12), (14, 15.4), (20, 16)], 3, 1.3), old=.9, full=1.1, moustache=.7, nod=.07, wide=20, high=24)
    return [(body, (-54, 86, -28, 62, 220, 50), .55, 20000), (low, (-45, -18.6, -44, 45, 124, 46), .8, 9000), (hands, (-52, 64, -8, 62, 244, 60), .5, 5600), face]


def rhodes_base():          # broken sandstone in courses, with a smooth face for the words
    f = lambda p: masonry(p, [0, 34, 62, 100, 142, 178, 206], (104, 104), (78, 78), [(-.42, .55), (.12, .7), (.05, ), (-.52, .52), (-.5, .5), (-.1, .45)], 3.4, 1.6, (38, 101, 190), 2, .8)
    return [(f, (-114, -2, -114, 114, 210, 114), 2, 16000)]


# ------------------------------------------------------------------ Jan Smuts at the end of the avenue, by Ivan Mitford-Barberton, 1974
def smuts():
    def stone(p):
        d = smin(ell(p, (0, 50, -14), (50, 56, 38)), ell(p, (-34, 40, -20), (34, 40, 30)), 14); d = smin(d, ell(p, (42, 48, -18), (28, 46, 28)), 10)
        d = smin(d, box(p, (0, 10, 16), (88, 13, 62), 9), 12); d = smin(d, ell(p, (-66, 22, 44), (28, 20, 26)), 10); d = smin(d, ell(p, (70, 18, 20), (22, 18, 30)), 10)
        return smax(rock(p, d, 30, 2.8), -p[:, 1], 1)
    def body(p):
        x, y, z = p.T
        torso = [(96, 24, 18, 0, 1), (106, 23.4, 16.6, 0, 1), (113, 23.6, 16, 0, 1), (130, 26, 17, 0, 1.4), (148, 27.5, 17.2, 0, 1.4), (161, 28, 15, 0, -.5), (169, 25.5, 12.6, 0, -2), (175.5, 18, 10.6, 0, -3.4), (182, 10, 9, 0, -4.6)]
        d = loft(p, torso, 2.35, lambda a, y: .012 * np.sin(y * .3 + a * 4) * step(150, 112, y)) + .5 * bumps(p, 30)
        d = d + .8 * np.exp(-((y - 118 - 1.2 * np.sin(x * .3)) / 2.6) ** 2)                                     # the shirt spills over the belt
        d = onto(p, d, np.maximum(np.abs(x + .6) - 2.6, 116 - y), .6); d = buttons(p, d, [(-.6, 122 + i * 12.5) for i in range(5)], 1)
        X = np.abs(x); pocket = np.maximum(np.abs(X - 14.5) - 6.4, np.abs(y - 144) - 8.4)
        d = onto(p, d, pocket, 1.1); d = onto(p, d, np.maximum(np.abs(X - 14.5) - 1.7, np.abs(y - 143) - 8.4), .6)
        d = onto(p, d, np.maximum(np.abs(X - 14.5) - 7, np.maximum(147.6 + np.abs(X - 14.5) * .34 - y, y - 153.6)), 1.0); d = onto(p, d, np.hypot(X - 14.5, y - 149.6) - 1, .7)
        belt = smax(loft(p, [(98, 25.2, 19, 0, 1), (110, 25, 18, 0, 1), (114, 24.8, 17.4, 0, 1)], 2.35), np.abs(y - 107.6) - 2.8, .5)
        d = np.minimum(d, np.minimum(belt, smax(box(p, (0, 107.6, 19.4), (4, 3.4, 1), .4), 2.1 - np.maximum(np.abs(x) / 1.2, np.abs(y - 107.6)), .3)))
        d = smin(d, cloth(p, [(-27, 159, -1), (-37, 134, -10), (-35, 104, -20)], [9.2, 8, 6.6], 1, .9), 3)     # behind him, on the rock
        d = smin(d, cloth(p, [(27, 159, -1), (42, 134, 4), (27, 119, 30)], [9.2, 8.2, 6.6], 2, 1.1), 3); d = deltoids(p, d, 26.5)
        for s in (-1, 1): d = np.minimum(d, box(p, (s * 21, 170.4, -2.4), (6.4, 1, 3), .7, ((.93, -s * .37, 0), (s * .37, .93, 0), (0, 0, 1))))   # shoulder straps
        flap = leaves(p, loft(p, torso, 2.35), (1.6, 176), (9, 165), (16, 177), 1.6); d = np.minimum(d, flap)
        d = np.minimum(d, smax(collar(p, 180.5, -4.6, (12.4, 11.2), 6.6, 3.2), z - 7.5 + (y - 180) * .3, .5))
        return smin(d, nape(p), .6)
    def low(p):
        d = ell(p, (0, 98, -2), (25, 17, 19))
        d = smin(d, cloth(p, [(-13, 98, 4), (-26, 92, 44), (-43, 40, 66), (-46, 27, 71)], [15.5, 12.6, 10.4, 10.8], 1, 1.8, 6, 24), 5)
        d = smin(d, cloth(p, [(13, 98, 4), (24, 104, 46), (25, 42, 44), (25, 26, 45)], [15.5, 12.8, 10.6, 11.2], 2, 1.8, 6, 24), 5)
        q = p - A(0, 22, 0); d = np.minimum(d, shoes(q, [(-48.5, 72, -.5), (25.5, 47, .12)], 14.5, 1.04)); return d
    def hands(p):
        d = hand(p, (28, 119.5, 31), (-.7, -.12, .55), (.2, .95, .25), (0, 0, 1), .95, 1.06)
        d = np.minimum(d, hand(p, (-35, 102, -21), (-.1, -.8, .35), (-.7, .4, -.1), (0, 0, 1), .7))
        a, b = A(-30, 31, 80), A(56, 176, -8); return np.minimum(d, np.minimum(cone(p, tuple(a), tuple(b), 1.5, 1.9), np.minimum(ell(p, tuple(b), (3.2, 3.2, 3.2)), smax(cone(p, tuple(b + (a - b) * .05), tuple(b + (a - b) * .09), 2.7), -99 + 0 * p[:, 0], .1))))
    face = dict(at=(0, 201, 1), scale=.9, w=.96, jaw=.95, nose=1.05, nl=.8, lip=.75, hair='bald', thick=.8, curl=.1, moustache=1.1, beard=1, old=1, turn=-.42, nod=-.08)
    return [(stone, (-98, -2, -56, 96, 110, 84), 1.5, 8000), (body, (-52, 94, -34, 56, 190, 42), .55, 16000), (low, (-66, 20, -26, 48, 122, 96), .75, 7000), (hands, (-44, 26, -34, 62, 182, 86), .5, 4200), face]


def smuts_base():           # rough granite blocks
    f = lambda p: masonry(p, [0, 27, 54, 75, 107, 139, 174, 205], (117, 98), (113, 94), [(-.3, .4), (-.6, -.05, .5), (-.45, .1, .62), (-.55, .02, .5), (-.35, .25, .7), (-.6, .3), (-.4, .15, .65)], 2.6, 1.3, None, 5)
    return [(f, (-124, -2, -106, 124, 209, 106), 2, 16000)]


# ------------------------------------------------------------------ Jan Smuts in front of the gallery, by Sydney Harpley, 1964: rough, half figure, half rock
def smuts_gallery():
    def rough(p, d, k=1.): return d + k * (1.7 * bumps(p, 26) + .75 * bumps(p, 12, 3) + .28 * bumps(p, 5, 6))
    def low(p):
        d = smin(box(p, (-28, 36, -6), (30, 38, 40), 9), box(p, (6, 22, 4), (26, 24, 38), 9), 10); d = smin(d, box(p, (0, 70, -22), (44, 34, 28), 10), 12)
        d = smin(d, box(p, (30, 14, 22), (12, 16, 16), 5), 6); d = np.minimum(d, box(p, (-66, 76, 2), (22, 16, 22), 4, ((.98, .17, 0), (-.17, .98, 0), (0, 0, 1))))
        d = d + 3 * bumps(p, 40) + 1.1 * bumps(p, 15, 2) + .4 * bumps(p, 6)
        thigh = smin(chain(p, [(-13, 116, 0), (-26, 124, 42), (-22, 80, 40)], [21, 17, 13.5], 6), chain(p, [(13, 114, 0), (44, 112, 42), (66, 42, 44), (74, 22, 44)], [21, 17, 14.5, 12], 6), 6)
        feet = np.minimum(chain(p, [(-22, 80, 38), (-24, 72, 48), (-26, 68, 62)], [11, 9.6, 8], 6), chain(p, [(75, 20, 42), (80, 12, 52), (88, 6, 70)], [10, 9, 7.6], 6))
        return smax(smin(d, rough(p, smin(thigh, feet, 4)), 5), -p[:, 1], 1)
    def body(p):
        d = loft(p, [(104, 27, 21, 0, 0), (122, 26, 18.5, -1, 1), (145, 28, 19, -5, 3), (166, 32, 20, -9, 3), (184, 35, 17.6, -12, 1), (195, 32, 15, -13, -1), (204, 17, 11.6, -13, -2), (212, 11, 11, -14, -1)], 2.2)
        d = smin(d, chain(p, [(-42, 186, 0), (-66, 158, 16), (-36, 146, 42)], [16, 13, 9.6], 6), 10)
        d = smin(d, chain(p, [(20, 186, 0), (36, 150, 4), (45, 128, 32)], [16, 13, 9.4], 6), 10)
        d = smin(d, chain(p, [(-14, 200, -2), (-13, 218, 0)], [15, 12.4], 6), 10)
        d = cut(d, chain(p, [(-9, 184, 19), (-6, 150, 24), (-2, 126, 22)], [1.6, 2.2, 1.4]), 6)
        return rough(p, d)
    def hands(p):
        d = np.minimum(hand(p, (-34, 145, 43), (.35, -.9, .12), (-.1, .1, 1), (1, 0, 0), .35, 1.36), hand(p, (45.5, 127, 33), (.1, -.62, .75), (.1, .8, .6), (-1, 0, 0), .55, 1.36)); return d + .5 * bumps(p, 5)
    face = dict(at=(-14, 233, 6), scale=1.06, w=.98, jaw=1.0, nose=1.15, nl=.6, lip=.8, hair='thin', thick=1.2, curl=.25, grain=5, moustache=1.1, beard=1, old=1, turn=-.25, nod=.1)
    return [(low, (-92, -2, -56, 100, 146, 84), 1.05, 15000), (body, (-82, 102, -30, 60, 226, 56), .85, 13000), (hands, (-46, 100, 22, 60, 154, 66), .6, 3600), face]


# ------------------------------------------------------------------ a horse, 250 at the withers, its head to +z
def horse(p, fore, hind, tail, wind=1.):
    """fore and hind: for the left and the right leg the points from the elbow or the stifle down to the hoof."""
    X = both(p); t = np.c_[p[:, 0] * 1.18, p[:, 1:]]; T = both(t)
    d = chain(t, [(0, 190, -84), (0, 186, -20), (0, 194, 48)], [48, 49, 50], 16)
    d = smin(d, ell(T, (17, 194, -92), (31, 47, 45)), 13)                                            # croup and thighs
    d = smin(d, ell(T, (15, 200, 66), (28, 45, 34)), 12); d = smin(d, ell(T, (11, 178, 86), (17, 24, 17)), 9)   # shoulders and the two halves of the chest
    d = smin(d, chain(t, [(0, 238, 30), (0, 236, -30), (0, 236, -84)], [13, 9, 11], 10), 14)
    d = smin(d, chain(t, [(0, 222, 62), (0, 266, 92), (0, 300, 118), (0, 316, 132)], [41, 29, 21, 17], 12), 14)
    d = cut(d, chain(X, [(27, 214, 44), (22, 252, 78)], [2, 1.6]), 9)
    # the head, tucked in
    h = chain(p, [(0, 316, 140), (0, 290, 152), (0, 250, 148)], [17.5, 16, 10.5], 6)
    h = smin(h, ell(X, (8, 300, 138), (10.5, 19, 15)), 6); h = smin(h, ell(X, (4.4, 243, 148), (7.4, 9.4, 9.4)), 4)
    h = smin(h, chain(X, [(9, 312, 152), (8, 286, 161), (4.6, 258, 157)], [4.4, 3.2, 2.4]), 4)
    h = cut(h, ell(X, (15.8, 304, 153), (3.4, 4, 4.4)), 2); h = smin(h, ell(X, (13.6, 304, 152.4), (3.6, 3.5, 3.9)), .8); h = smin(h, chain(X, [(11, 309.5, 156), (15.4, 309, 151)], [2, 1.6]), 1.4)
    h = cut(h, ell(X, (6.4, 242, 156), (2.2, 3.4, 2.4)), 1.3); h = cut(h, chain(X, [(0, 236, 151), (9, 246, 146)], [1.1, 1]), 1.4)
    h = cut(h, chain(X, [(16, 282, 142), (13, 262, 147)], [1, 1]), 5)
    ear = cut(chain(X, [(7.6, 326, 132), (9.6, 345, 134)], [5.2, 1.4]), chain(X, [(8.6, 332, 136.5), (10, 344, 136)], [2.2, .6]), 1); d = smin(smin(d, h, 7), ear, 2)
    # the mane, thrown back by the wind
    y, z = p[:, 1], p[:, 2]; lock = np.sin(y * .24 + z * .12 + 1.6 * np.sin(y * .07 + p[:, 0] * .2)); m = np.full(len(p), 99, np.float32)
    for i in range(7):
        u = i / 6; y0, z0 = 330 - 74 * u, 122 - 54 * u - 6 * np.sin(u * 3); out = 7 * (1 if i % 2 else -1)
        m = smin(m, chain(p, [(0, y0, z0 + 6), (out * .5, y0 + 3 - 8 * u, z0 - 14 * wind), (out * 1.4, y0 - 10 - 10 * u, z0 - 32 * wind - 4 * (i % 3))], [8.5, 6.6, 1.6], 4), 3)
    d = smin(d, m + 1.1 * lock + .7 * bumps(p, 8), 3); d = smin(d, chain(p, [(0, 332, 136), (3, 326, 154), (1, 312, 160)], [5, 4.4, 1.5], 3) + .5 * lock, 2)
    hoof = lambda c, u: np.maximum(cone(p, tuple(A(*c) + A(*u) * 7), tuple(A(*c) - A(*u) * 2.6), 7.6, 11), -((p - A(*c)) @ A(*u)))
    unit = lambda v: tuple(np.array(v) / np.linalg.norm(v))
    for s, pts, up in ((1, fore[0], fore[2]), (-1, fore[1], fore[3])):
        a, k, f, c = pts; q = [(s * 24, *a), (s * 25, *k), (s * 24, *f), (s * 24, *c)]
        d = smin(d, chain(p, [(s * 22, 200, 66), q[0], q[1]], [25, 18.5, 10.2], 9), 9); d = smin(d, ell(p, q[1], (9.4, 11.4, 10.4)), 5)
        d = smin(d, chain(p, [q[1], q[2], q[3]], [8.8, 7.2, 7], 5), 5); d = smin(d, ell(p, q[2], (8, 8.6, 9)), 4); d = np.minimum(d, hoof(q[3], unit((0, *up))))
    for s, pts in ((1, hind[0]), (-1, hind[1])):
        a, k, f, c = pts; q = [(s * 25, *a), (s * 24, *k), (s * 23, *f), (s * 23, *c)]
        d = smin(d, chain(p, [(s * 22, 186, -92), q[0], q[1]], [37, 25, 11], 14), 10); d = smin(d, chain(p, [(s * 24, k[0] + 10, k[1] - 7), q[1]], [6.4, 9], 4), 5)
        d = smin(d, chain(p, [q[1], q[2], q[3]], [10.4, 7.8, 7.2], 6), 5); d = smin(d, ell(p, q[2], (8.2, 9, 9.4)), 4); d = np.minimum(d, hoof(q[3], unit((0, 1, -.25))))
    strands = 1.6 * np.sin(p[:, 0] * .5 + z * .22 + 1.4 * np.sin(y * .06)) + .9 * bumps(p, 9)
    return smin(d, chain(p, tail, [8, 13, 15, 11, 2.5][:len(tail)], 8) + strands, 6)


def bridle(p, hands):
    X = both(p); d = np.minimum(chain(X, [(0, 262, 159), (9, 262, 153), (11.5, 262, 143)], [1.4] * 3, .5), chain(X, [(11, 254, 148), (16, 288, 142), (15.4, 322, 132)], [1.4] * 3, .5))
    return np.minimum(d, chain(X, [(12, 253, 147), (32, 260, 98), (hands[0], hands[1], hands[2])], [1.5] * 3, 1))


# ------------------------------------------------------------------ Louis Botha on his horse, by Romano Romanelli, 1931
def botha():
    S, O = 1.2, A(0, 116, -13); local = lambda p: (p - O) / S                    # the rider in the units of a standing figure
    def beast(p):
        d = horse(p, [((180, 98), (172, 146), (126, 130), (116, 124)), ((150, 74), (92, 68), (24, 62), (13, 68)), (.72, -.7), (1, -.2)],
                  [((146, -86), (90, -124), (24, -118), (12, -110)), ((146, -80), (92, -108), (24, -98), (12, -90))], [(0, 214, -128), (0, 216, -150), (2, 188, -172), (3, 156, -164), (3, 132, -142)])
        x, y, z = p.T; pad = np.maximum(np.maximum(np.abs(z + 16 + (y - 200) * .16) - 32, 158 - y), y - 238); d = np.minimum(d, smax(smax(pad, d - 1.8, .5), 14 - np.abs(x), 1))   # saddle cloth
        return smax(smin(d, box(p, (0, 6, -20), (37, 7, 130), 1.5), 1), -y, .5)
    def body(p):
        q = local(p); x, y, z = q.T; X = both(q)
        torso = [(97, 28, 24, 0, 1), (106, 25.6, 19.5, 0, .6), (118, 24, 16.8, 0, .6), (133, 25, 16.8, 0, 1), (148, 26.4, 17, 0, 1.2), (161, 28, 15, 0, -.5), (169, 25.5, 12.8, 0, -2), (175.5, 18, 10.6, 0, -3.4), (182, 10, 9, 0, -4.6)]
        d = loft(q, torso, 2.3, lambda a, y: .03 * np.sin(a * 6 + 1) * step(118, 98, y) + .01 * np.sin(y * .25 + a * 3)) + .4 * bumps(q, 30)
        d = onto(q, d, np.maximum(-x - .5, 98 - y), .7); d = buttons(q, d, [(1.6, 128 + i * 11) for i in range(4)], 1.1)
        d = onto(q, d, np.maximum(np.abs(np.abs(x) - 14) - 6, np.abs(y - 150) - 3 + np.abs(np.abs(x) - 14) * .25), .9)
        d = onto(q, d, np.maximum(np.abs(x) - np.interp(y, [160, 171, 180], [1, 7.5, 9]), 160 - y), 1.2)
        belt = smax(loft(q, [(112, 25.6, 18.6, 0, .6), (124, 25.4, 18, 0, .6)], 2.3), np.abs(y - 118.5) - 2.6, .5); d = np.minimum(d, belt)
        d = np.minimum(d, onto(q, d, np.maximum(np.abs(x * .72 + (y - 143) * .7) - 2, 119 - y), .9))                       # the strap over his shoulder
        for s in (-1, 1): d = smin(d, cloth(q, [(s * 27.5, 159, -1), (s * 39, 137, 0), (s * 13, 130 - 3 * s, 41)], [9.4, 8.4, 6.8], s + 2, 1), 3)
        d = deltoids(q, d, 26.5)
        for s in (-1, 1): d = np.minimum(d, box(q, (s * 21, 170.6, -2.4), (6.4, 1, 3), .7, ((.93, -s * .37, 0), (s * .37, .93, 0), (0, 0, 1))))
        d = np.minimum(d, collar(q, 180.5, -4.3, (11.8, 10.8), 6.6, .5)); return S * smin(d, nape(q), .6)
    def legs_(p):
        q = local(p); X = both(q)
        d = cloth(X, [(12, 104, 4), (38, 88, 32), (43, 60, 22)], [16, 14, 9.6], 1, 1.4, 6, 24)
        boot = smin(chain(X, [(42.5, 66, 23), (43.5, 40, 18), (44, 18, 17)], [10.6, 9.2, 6.6], 5), chain(X, [(44, 13, 17), (45, 11.5, 34)], [6.6, 5], 4), 4)
        top = smax(cone(X, (42.4, 69, 23.4), (42.7, 65, 22.8), 11.8, 11.6), np.abs((X - A(42.5, 67, 23)) @ A(0, .98, .18)) - 2, .6)
        iron = np.minimum(box(X, (45, 5.6, 27), (7, .9, 4), .6), smax(np.hypot(X[:, 0] - 45, X[:, 1] - 14) - 9, np.maximum(8 - np.hypot(X[:, 0] - 45, X[:, 1] - 14), np.abs(X[:, 2] - 27) - 1.2), .4))
        return S * np.minimum(smin(d, boot, 1.5), np.minimum(top, iron))
    def hands(p):
        q = local(p); d = np.minimum(hand(q, (12, 126.5, 43), (-.75, -.2, .55), (.5, .3, .7), (0, 1, 0), 1.25, 1.05), hand(q, (-12, 133, 43), (.75, -.2, .55), (-.5, .3, .7), (0, 1, 0), 1.25, 1.05))
        return np.minimum(S * d, bridle(p, (9, 270, 42)))
    def cap(q):
        x, y, z = q.T; r = np.hypot(x / .97, (z + 2) / 1.06); band_ = smax(np.abs(r - 15.2) - .9, np.abs(y - 11.2 - z * .03) - 2.6, .5)
        crown = smax(ell(q, (0, 16.6, -1.6), (20.5, 5.6, 21)), 11 - y, 1); dome = smax(ell(q, (0, 12, -2), (15.2, 6, 16)), 10 - y, 1)
        peak = smax(smax(ell(q, (0, 6.4, 13.6), (12.6, 3.6, 11)), -ell(q, (0, 4.6, 13), (13, 3.7, 11.6)), .3), 11 - z, .4); badge = ell(q, (0, 13, 15), (1.8, 2.6, 1.4))
        back = smax(ell(q, (0, 5, -2), (14.7, 15.6, 17.2)) + .2 * bumps(q, 2.6), np.maximum(z - 1, -9 - y), .6)
        return np.minimum(np.minimum(np.minimum(band_, crown), np.minimum(dome, badge)), np.minimum(peak, back))
    face = dict(at=(0, 116 + 201 * 1.2, -11.5), scale=1.1, w=1.02, jaw=1.05, nose=1.02, lip=.8, hair=None, extra=cap, moustache=1.4, beard=1.1, old=.6, full=.7, nod=.06, turn=.1, wide=24, high=25)
    return [(beast, (-44, -12, -190, 44, 350, 176), 1.55, 20000), (body, (-54, 230, -46, 54, 344, 46), .8, 13000), (legs_, (-68, 120, -14, 68, 262, 48), .95, 7000), (hands, (-30, 240, 28, 30, 330, 170), .8, 6000), face]


def botha_base():           # Paarl granite, dressed smooth, rounded under the horse's head
    def f(p):
        x, y, z = p.T; t = np.clip(y / 330, 0, 1); k = 1 - .1 * t
        def plan(w, front, back, r): return np.maximum(np.maximum(np.abs(x) - w, -z - back), np.hypot(x, np.maximum(z - front + r, 0)) - np.where(z > front - r, r, 999))
        d = smax(plan(82 * k, 150 * k, 172 * k, 82 * k), np.maximum(-y, y - 332), 2)
        d = np.minimum(d, smax(plan(104, 172, 192, 104), np.maximum(-y, y - 22), 2)); d = np.minimum(d, smax(plan(94, 162, 183, 94), np.maximum(-y, y - 44), 2)); d = smin(d, smax(plan(88, 156, 177, 88), np.maximum(-y, y - 62), 2), 8)
        rows = np.array([62, 108, 154, 200, 246, 292]); near = np.abs(y[:, None] - rows[None]).min(1); i = (y[:, None] > rows[None]).sum(1)
        joint = np.abs((z + 40 * (i % 2)) % 96 - 48); near = np.minimum(near, np.where((y > 62), joint, 99)); d = d + .9 * (1 - step(0, 1.6, near))
        plate = np.maximum(np.abs(z + 12) - 104, np.abs(y - 196) - 74); side = np.abs(x) > 60
        return np.where(side, d - 3.2 * (1 - step(-1, 1, plate)), d) + .25 * bumps(p, 6)
    return [(f, (-110, -2, -198, 110, 336, 178), 2.2, 15000)]


# ------------------------------------------------------------------ Queen Victoria at Parliament, 1890, in Carrara marble
def victoria():
    def drape(p, a, y, n, k, seed=0): return k * (np.sin(a * n + 1.1 * np.sin(y * .03 + seed) + seed) + .5 * np.sin(a * n * 1.7 + 2 + seed + y * .012))
    def low(p):
        x, y, z = p.T
        d = loft(p, [(0, 40, 36, 0, 0), (10, 38.5, 34, 0, 0), (40, 34, 30, 0, 0), (80, 27.5, 23.5, 0, .6), (112, 21.4, 17.6, 0, 1), (130, 17, 13.8, 0, 1)], 2.1, lambda a, y: drape(p, a, y, 9, .06) * step(126, 60, y))
        d = onto(p, d, np.maximum(np.abs(x) - 3.4 - (120 - y) * .012, 38 - y), .9)                                  # the ribbon, with its tassels
        d = np.minimum(d, onto(p, d, np.maximum(np.abs(np.abs(x) - 2.6) - 1.7, np.abs(y - 33) - 6) + .3 * np.sin(x * 5), 1.6))
        return smax(d, -y, .5)
    def robe(p):
        x, y, z = p.T
        cape = [(0, 47, 47, 0, -12), (12, 45.5, 44, 0, -11), (50, 43, 37, 0, -8), (90, 41, 31, 0, -6), (125, 39, 27, 0, -4.4), (150, 35, 22, 0, -3.4), (166, 29, 17, 0, -3), (174, 21, 13, 0, -3.6), (180, 13, 10, 0, -4)]
        out = loft(p, cape, 2.15, lambda a, y: drape(p, a, y, 8, .062, 2) * step(168, 110, y)); inn = loft(p, [(q[0], q[1] - 3.4, q[2] - 3.4, q[3], q[4]) for q in cape], 2.15, lambda a, y: drape(p, a, y, 8, .062, 2) * step(168, 110, y))
        w = np.interp(y, [0, 40, 100, 140, 165, 180], [33, 32, 27, 25, 21, 9]) + 1.6 * np.sin(y * .11) + 1.2 * np.sin(y * .23 + np.sign(x))
        d = smax(smax(out, -inn, 1), np.where(z > -8, w - np.abs(x), -9), 1.2)
        fur = smax(loft(p, [(150, 33.5, 21.6, 0, -2.6), (160, 31.6, 20, 0, -2.4), (168, 27, 16.6, 0, -2.6), (175, 19, 13, 0, -3.4), (181, 11.5, 10, 0, -4)], 2.15, lambda a, y: .02 * np.sin(a * 9)), -(p[:, 1] - 152 - 5 * np.abs(np.sin(np.arctan2(x, z) * 3.5))), .8)
        fur = cut(fur, ell(p, (0, 184, 9), (12, 17, 12)), 1) + .22 * bumps(p, 4)                                       # ermine over the shoulders
        for s in (-1, 1): fur = np.minimum(fur, ell(p, (s * 17, 159, 13.4), (4, 3.4, 2.2)) + .3 * np.sin(np.arctan2(p[:, 1] - 159, p[:, 0] - s * 17) * 8))
        return smax(np.minimum(d, fur), -y, .5)
    def body(p):
        x, y, z = p.T; X = both(p)
        d = loft(p, [(112, 21, 17.4, 0, 1), (126, 17.4, 14, 0, 1), (138, 17.6, 14.6, 0, 1.4), (150, 21, 17, 0, 2.6), (162, 22.6, 14.6, 0, .6), (171, 18, 11, 0, -2), (179, 9, 8, 0, -3.4)], 2.15)
        d = smin(d, ell(X, (8.4, 152, 10.6), (9, 9, 8)), 6)
        d = d + .3 * np.sin(x * 1.1 + np.sign(x) * y * .22) * step(150, 128, y) * (z > 0)
        d = onto(p, d, np.maximum(np.abs(x * .62 + (y - 146) * .55) - 3.4, 126 - y), .9)                             # the sash of the Garter
        neckline = smax(loft(p, [(156, 23, 16.6, 0, 1), (163, 22.4, 14.6, 0, .4), (168, 20, 12.4, 0, -1)], 2.15), np.abs(y - 161.5 - 2.4 * np.abs(np.sin(np.arctan2(x, z) * 6))) - 2.2, .6); d = np.minimum(d, neckline)
        d = smin(d, chain(p, [(-24, 160, -1), (-37, 138, 0), (-30, 121, 15)], [8, 7, 4.6], 4), 3); d = smin(d, chain(p, [(24, 160, -1), (36, 136, 2), (31, 143, 24)], [8, 7, 4.6], 4), 3)
        for a, b in (((-25, 158, -1), (-34, 143, 0)), ((25, 158, -1), (34, 142, 1))): d = np.minimum(d, cone(p, a, b, 9, 10.4) + .5 * np.sin(np.arctan2(z - a[2], x - a[0]) * 9))     # short lace sleeves
        d = smin(d, neck(p, (0, 174, -3.6), (0, 194, -2.4), (7.8, 6.8)), 2.5)
        beads = np.abs(np.hypot(np.hypot(x, (y - 178) * .9), z + 1) - 11.4) - 1 + .4 * np.sin(np.arctan2(x, z) * 34); return np.minimum(d, smax(beads, np.abs(y - 174.5 - z * -.25) - 1.1, .4))
    def hands(p):
        d = hand(p, (-29.6, 120, 16), (.25, -.92, .3), (-.75, .1, .6), (.3, 0, 1), .8, .84); d = np.minimum(d, hand(p, (30.6, 144, 25), (-.1, .45, .85), (.4, -.8, .3), (-1, 0, .1), .75, .84))
        a, b = A(-43, 172, 2), A(-19, 92, 27); u = (b - a) / np.linalg.norm(b - a); d = np.minimum(d, cone(p, tuple(a), tuple(b), 1.25, 1.25))
        for t, r in ((0, 2.8), (6, 2), (30, 1.9), (74, 1.9), (86, 2.4)): d = smin(d, ell(p, tuple(a + u * t), (r, r, r)), .8)
        o = (30, 157, 36); orb = np.linalg.norm(p - A(*o), axis=1); d = np.minimum(d, orb - 8.4); d = np.minimum(d, np.minimum(smax(orb - 9, np.abs(p[:, 1] - o[1]) - 1.2, .3), smax(smax(orb - 9, np.abs(p[:, 0] - o[0]) - 1.1, .3), o[1] - p[:, 1], .3)))
        d = np.minimum(d, np.minimum(box(p, (30, 169.6, 36), (1, 4.8, .9), .4), box(p, (30, 170.6, 36), (3.4, 1, .9), .4)))
        return d
    def crown(q):
        x, y, z = q.T; X = both(q); a = np.arctan2(x, z + 6)
        hair = ell(q, (0, 6, -3.4), (15, 14.8, 16.8)); hair = hair + .45 * np.sin(np.abs(x) * 1.1 + y * .5 + z * .35); hair = smax(hair, (np.interp(z, [-20, -6, 2, 9, 15], [-9, -8, -1, 7, 11.4]) - y) * .8, 1)
        veil = loft(q, [(-32, 23, 9, 0, -15), (-20, 19, 11, 0, -12), (-6, 17, 14.4, 0, -8), (8, 16.4, 16.4, 0, -4.6), (16, 14, 14, 0, -4.6), (21, 8, 8, 0, -5)], 2.1, lambda a, y: .05 * np.sin(a * 9 + y * .05) * step(12, -14, y), 2)
        veil = smax(veil, z - np.interp(y, [-32, -8, 6, 14, 22], [-9, -5.4, -3.4, 2, 9]), .8)
        r = np.hypot(x, z + 5.4); band_ = smax(np.abs(r - 8) - 1, np.abs(y - 22.6) - 1.8, .4); points = smax(np.abs(r - 8.2) - .8, np.abs(y - 26) - 2.6 + 1.9 * np.abs(np.sin(a * 4)), .4)
        arch = smax(np.abs(np.hypot(r, (y - 24) * 1.05) - 8) - .8, np.maximum(np.minimum(np.abs(x), np.abs(z + 5.4)) - 1, 23 - y), .4); top = np.minimum(ell(q, (0, 32.6, -5.4), (1.9, 1.9, 1.9)), np.minimum(box(q, (0, 36, -5.4), (.7, 2.6, .7), .3), box(q, (0, 36.2, -5.4), (2, .7, .7), .3)))
        return np.minimum(np.minimum(hair, veil), np.minimum(np.minimum(band_, points), np.minimum(arch, top)))
    face = dict(at=(0, 200, 0), scale=.77, w=.98, jaw=.95, nose=.88, lip=.85, full=1.1, old=.5, hair=None, extra=crown, turn=.45, nod=-.04, wide=27, low=-34, high=40, deep=29)
    plate = lambda p: box(p, (0, -4, -6), (50, 5, 52), 1)
    return [(low, (-48, -.6, -42, 48, 132, 42), .85, 13000), (robe, (-58, -.6, -66, 58, 184, 44), .85, 19000), (body, (-48, 110, -24, 48, 196, 36), .6, 11000), (hands, (-50, 86, -4, 48, 178, 50), .45, 7000), (plate, (-52, -10, -60, 52, 2, 48), 2, 300), face]


def victoria_base():        # grey Paarl granite, dressed smooth
    def f(p):
        y = p[:, 1]; d = np.full(len(p), 99, np.float32)
        for w, lo, hi, w1 in ((88, 0, 26, 88), (78, 26, 46, 78), (70, 46, 58, 64), (62, 58, 196, 60), (65, 188, 196, 68), (72, 196, 206, 76), (66, 206, 232, 62), (60, 232, 240, 58)):
            h = w + (w1 - w) * np.clip((y - lo) / (hi - lo), 0, 1); d = np.minimum(d, box(np.c_[p[:, 0] * w / h, p[:, 1], p[:, 2] * w / h].astype(np.float32), (0, (lo + hi) / 2, 0), (w, (hi - lo) / 2 + .4, w), 1.2))
        m = both(p); front = np.where(np.abs(p[:, 2]) > np.abs(p[:, 0]), np.abs(p[:, 0]), np.abs(p[:, 2])); panel = np.maximum(front - 42, np.abs(y - 126) - 52)
        d = d + 2.6 * (1 - step(-1.4, 0, panel)); z = p[:, 2]
        shield = np.maximum(np.abs(p[:, 0]) - 27 * np.sqrt(np.clip((y - 82) / 34, 0.001, 1)), np.maximum(82 - y, y - 162)); arms = smax(np.abs(z - 60) - 3.4 - .8 * bumps(p, 12), shield, 1.4)       # the arms, in bronze on the stone
        return np.minimum(d, arms)
    return [(f, (-92, -2, -92, 92, 243, 92), 1.7, 16000)]


# ------------------------------------------------------------------ Sir George Grey, by William Calder Marshall, 1864: a gentleman of his day in marble
def grey():
    at = [(-13, 9, 4), (14, 0, 0)]
    def low(p):
        d = ell(p, (0, 116, 0), (22, 16, 15))
        for s, (fx, fz, kn) in zip((1, 4), at): d = smin(d, cloth(p, [(fx * .78, 114, 0), (fx * .93, 62, kn + fz * .5), (fx, 24, fz - .5), (fx * 1.02, 8, fz + .8)], [13.4, 10.6, 9.8, 10], s, 1.3, 7, 26, .08, .27), 3)
        d = np.minimum(smax(d, 6 - p[:, 1] - p[:, 2] * .08, 1), shoes(p, [(-14, 10, -.22), (14.5, 1, .2)], 14.5))
        pile = smin(loft(p, [(0, 19, 17, 33, -14), (6, 17, 15, 33, -14), (70, 14.4, 12.4, 33, -14), (78, 17, 15, 33, -14), (82, 17, 15, 33, -14)], 6), box(p, (33, 3, -14), (20, 3.4, 18), 1), 1)
        books = np.minimum(box(p, (33, 85.4, -13), (13, 3, 10), .7), box(p, (32, 91, -12), (11, 2.6, 8.6), .7, ((.96, 0, .28), (0, 1, 0), (-.28, 0, .96))))
        return np.minimum(d, np.minimum(np.minimum(pile, books), box(p, (6, -4, -3), (48, 4.6, 40), 1)))
    def body(p):
        x, y, z = p.T
        shell = [(62, 32, 23, 0, -2), (84, 29.4, 21, 0, -1.6), (108, 25.4, 18, 0, -.4), (122, 23.4, 16.4, 0, .4), (145, 26, 17, 0, 1), (160, 28, 15.6, 0, 0), (169, 25.6, 13, 0, -2), (175.5, 18.4, 10.8, 0, -3.4), (182, 10, 9, 0, -4.6)]
        d = loft(p, shell, 2.3, lambda a, y: (.035 * np.sin(a * 6 + .6) + .02 * np.sin(a * 10)) * step(116, 74, y)) + .4 * bumps(p, 40)
        d = smax(d, -loft(p, [(50, 29, 20, 0, -2), (84, 26.4, 18, 0, -1.6), (110, 21, 14, 0, 0), (122, 12, 8, 0, 0)], 2.3), .8)
        w = np.interp(y, [62, 118, 140, 166, 176, 184], [17, 7.4, 8, 7.6, 6, 5]); open_ = np.abs(x) - w
        lap = np.interp(y, [124, 154, 156, 178], [0, 10, 7, 8.4]); d = onto(p, d, np.maximum(open_ - lap, 126 - y), 1.2)
        for s in (-1, 1):
            for yy in (114, 126): d = onto(p, d, np.hypot(x - s * (np.interp(yy, [62, 118, 140], [17, 7.4, 8]) + 3.4), y - yy) - 1.4, .9)
        d = smax(d, np.where(z > -2, -open_ * .9, -9), .7)
        vest = loft(p, [(110, 22.4, 14.6, 0, .4), (126, 22.6, 14.8, 0, .8), (148, 24, 15.2, 0, 1), (161, 25.6, 13.4, 0, -.5), (169, 23.6, 11.4, 0, -2), (175.5, 16.8, 9.8, 0, -3.4), (182, 9.4, 8.2, 0, -4.6)], 2.3)
        vest = onto(p, vest, np.maximum(np.maximum(np.abs(x) - 17, 115 - y), y - 158 - np.abs(x) * 1.5), .9); vest = buttons(p, vest, [(0, 119 + i * 7.4) for i in range(6)], 1); d = smin(d, vest, .3)
        d = smin(d, cloth(p, [(-27.5, 159, -1), (-38, 136, 0), (-24, 125, 26)], [9.2, 8.2, 6.8], 1, 1), 3); d = smin(d, cloth(p, [(27.5, 159, -1), (38, 130, -9), (34, 106, -6)], [9.2, 8.2, 6.8], 2, 1), 3)
        d = deltoids(p, d, 26); d = np.minimum(d, np.minimum(collar(p, 181.6, -4.2, (11.6, 10.6), 8, 1.4), smax(ell(np.c_[np.abs(x), y, z].astype(np.float32), (5.4, 172.4, 9.6), (5.8, 3.2, 2.4)), -99 + 0 * x, .1)))
        return smin(d, nape(p), .6)
    def hands(p):
        d = np.minimum(hand(p, (-23, 124.4, 27.4), (.86, -.1, .4), (-.3, .3, 1), (0, 1, 0), 1.0, 1.02), hand(p, (34, 104, -6.4), (-.05, -.72, .62), (.5, .6, .5), (-1, 0, 0), .5, 1.02))
        a, b = A(-15, 113, 37), A(-9, 141, 33); return np.minimum(d, cone(p, tuple(a), tuple(b), 3.1, 3.1) + .25 * np.sin(np.arctan2(p[:, 0] + 12, p[:, 2] - 35) * 3))
    face = dict(at=(0, 201, 1), scale=.9, w=.97, jaw=1.02, nose=1.05, nl=.5, lip=.8, hair=None, extra=waves([(-20, -11), (-7, -10), (-4, 0), (1.5, -2), (4.5, 6), (8, 13), (14, 16.4), (20, 17)], 2.6, .9, 1.3), old=.7, turn=-.12, wide=20, high=24)
    return [(low, (-46, -9, -46, 56, 130, 40), .75, 11000), (body, (-54, 58, -30, 54, 192, 40), .56, 19000), (hands, (-32, 88, -16, 46, 146, 46), .5, 5000), face]


def grey_base():
    def f(p):
        y = p[:, 1]; d = np.full(len(p), 99, np.float32)
        for w, lo, hi, w1 in ((84, 0, 24, 84), (72, 24, 44, 72), (62, 44, 54, 56), (54, 54, 196, 52), (56, 196, 204, 62), (64, 204, 216, 66), (56, 216, 228, 54)):
            h = w + (w1 - w) * np.clip((y - lo) / (hi - lo), 0, 1); d = np.minimum(d, box(np.c_[p[:, 0] * w / h, y, p[:, 2] * w / h].astype(np.float32), (0, (lo + hi) / 2, 0), (w, (hi - lo) / 2 + .4, w), 1.2))
        return d
    return [(f, (-88, -2, -88, 88, 231, 88), 1.8, 9000)]


# ------------------------------------------------------------------ General Lukin, by Anton van Wouw, 1932, in field dress
def lukin():
    def low(p):
        X = both(p); d = ell(p, (0, 112, 0), (23, 18, 16))
        for s in (-1, 1):
            d = smin(d, cloth(p, [(s * 11, 112, 0), (s * 15.4, 82, 3), (s * 14, 58, 2)], [16, 14.4, 9], s + 2, 1.4, 6, 24), 3)                 # riding breeches
            boot = chain(p, [(s * 14, 62, 2), (s * 14.4, 42, 0), (s * 15, 12, -1)], [9.6, 9.8, 6.8], 5); top = smax(cone(p, (s * 14, 62, 2), (s * 14, 57, 2), 10.6, 10.5), np.abs(p[:, 1] - 60) - 2, .5); d = np.minimum(smin(d, boot, 1.2), top)
        d = np.minimum(d, shoes(p, [(-15.6, 1, -.2), (15.6, 1, .2)], 14.5)); return np.minimum(d, box(p, (0, -4, 0), (46, 4.6, 42), 1))
    def body(p):
        x, y, z = p.T
        torso = [(88, 30, 21, 0, 0), (102, 27.4, 18.6, 0, 0), (118, 24, 16.4, 0, .4), (133, 25, 16.8, 0, 1), (148, 26.4, 17, 0, 1.2), (161, 28, 15, 0, -.5), (169, 25.5, 12.8, 0, -2), (175.5, 18, 10.6, 0, -3.4), (182, 10, 9, 0, -4.6)]
        d = loft(p, torso, 2.3, lambda a, y: .03 * np.sin(a * 6 + 1) * step(114, 92, y)) + .4 * bumps(p, 34); d = onto(p, d, np.maximum(-x - .5, 60 - y), .7)
        d = buttons(p, d, [(1.6, 97), (1.6, 107)] + [(1.6, 127 + i * 10) for i in range(3)], 1.1); X = np.abs(x)
        for cx, cy, w, h in ((14, 143, 6, 7), (16.6, 99, 8, 9)):
            d = onto(p, d, np.maximum(np.abs(X - cx) - w, np.abs(y - cy) - h), .9); d = onto(p, d, np.maximum(np.abs(X - cx) - w - .5, np.maximum(cy + h - 5 + np.abs(X - cx) * .25 - y, y - cy - h - .8)), .9)
        d = onto(p, d, np.maximum(X - np.interp(y, [158, 171, 180], [1, 7.5, 9]), 158 - y), 1.2)
        belt = smax(loft(p, [(110, 26.4, 18.6, 0, .3), (124, 25.2, 18, 0, .5)], 2.3), np.abs(y - 117.5) - 2.8, .5); d = np.minimum(d, belt); d = np.minimum(d, smax(box(p, (0, 117.5, 18.8), (4, 3.6, 1), .4), -99 + 0 * x, .1))
        strap = loft(p, [(110, 26, 18.2, 0, .5), (148, 27.6, 18.2, 0, 1.2), (161, 29, 16.2, 0, -.5), (172, 24, 13.4, 0, -2.4), (178, 17, 11, 0, -3.4)], 2.3); d = np.minimum(d, smax(smax(strap, np.abs(x * .72 - (y - 146) * .62) - 1.9, .4), 118 - y, .4))
        for s in (-1, 1): d = smin(d, cloth(p, [(s * 27.5, 159, -1), (s * 37, 132, -5), (s * 32.5, 106, 4)], [9.4, 8.2, 6.8], s + 2, 1), 3)
        d = deltoids(p, d, 26.5)
        for s in (-1, 1): d = np.minimum(d, box(p, (s * 21, 170.6, -2.4), (6.4, 1, 3), .7, ((.93, -s * .37, 0), (s * .37, .93, 0), (0, 0, 1))))
        return smin(np.minimum(d, collar(p, 180.5, -4.3, (11.8, 10.8), 6.6, .5)), nape(p), .6)
    def hands(p):
        d = np.minimum(hand(p, (-32.4, 103.4, 5), (.05, -.95, .3), (-1, 0, .2), (0, 0, 1), .95, 1.05), hand(p, (32.4, 103.4, 5), (-.05, -.95, .3), (1, 0, .2), (0, 0, 1), .8, 1.05))
        return np.minimum(d, np.minimum(cone(p, (-31, 98, -14), (-30, 90, 40), 1.2, 1), ell(p, (-31, 98.4, -15), (2, 2, 2.6))))      # a riding crop
    cap = botha()[-1]['extra']
    face = dict(at=(0, 200.5, 1), scale=.9, w=.98, jaw=1.02, nose=1.05, nl=.4, lip=.8, hair=None, extra=cap, moustache=1.3, old=.8, wide=24, high=25)
    return [(low, (-48, -9, -44, 48, 130, 44), .75, 9000), (body, (-50, 84, -28, 50, 192, 30), .56, 17000), (hands, (-44, 76, -20, 44, 112, 44), .5, 4600), face]


# ------------------------------------------------------------------ the group on the rotunda, by Alfred Turner: two men clasp hands over a war horse
def dioscuri():
    def beast(p):
        d = horse(p, [((156, 74), (92, 74), (26, 74), (13, 80)), ((168, 88), (108, 122), (52, 98), (40, 92)), (1, -.2), (.8, -.6)],
                  [((146, -92), (90, -128), (24, -132), (12, -126)), ((146, -78), (92, -98), (24, -84), (12, -76))], [(0, 214, -128), (0, 212, -146), (0, 170, -158), (0, 120, -152), (0, 78, -146)], .5)
        return smax(smin(d, box(p, (0, 4, -14), (82, 8, 150), 2), 1), -p[:, 1] - 3, .5)
    def man(s):         # nude, one arm over the horse's back; s is the side he stands on
        O = A(s * 60, 12, 4); k = 1.18
        def f(p):
            q = (p - O) / k; q = np.c_[q[:, 0] * s, q[:, 1:]].astype(np.float32); x, y, z = q.T; X = np.c_[np.abs(x), y, z]
            d = loft(q, [(96, 20, 14.6, 0, 0), (108, 18.6, 13.4, 0, 0), (122, 17.8, 13, 0, .6), (138, 22, 15, 0, 1), (152, 25.4, 15.6, 0, 1.2), (163, 25, 13, 0, -.4), (172, 17, 10, 0, -2.6), (180, 9, 8, 0, -4)], 2.3)
            d = smin(d, ell(X, (9.6, 151, 10), (10.4, 7.4, 5.6)), 4); d = smin(d, ell(X, (9, 104, -8.6), (10.6, 11.6, 9.4)), 5); d = cut(d, chain(q, [(0, 160, 18.4), (0, 112, 15.4)], [.6, .6]), 2.5)
            for yy in (120, 128, 136): d = cut(d, chain(X, [(1, yy, 14.8), (7, yy + 1, 14.4)], [.2, .2]), 1.6)
            for side, foot, knee in ((1, (11, 12), 8), (-1, (-13, -8), -1)):
                fx, fz = foot; d = smin(d, chain(q, [(side * 9.6, 100, 0), (side * 11.4, 60, knee)], [12.6, 8.2], 6), 6); d = smin(d, ell(q, (side * 11.4, 56, knee + 2), (7.4, 8, 7.4)), 4)
                d = smin(d, chain(q, [(side * 11.4, 54, knee), (fx, 38, fz - 5 + knee * .3), (fx, 9, fz - 4)], [7.2, 8, 4.6], 6), 4); d = smin(d, chain(q, [(fx, 5, fz - 7), (fx + side * 2, 3.4, fz + 11)], [4.6, 3.4], 3), 4)
            cloth_ = smax(loft(q, [(66, 22, 17.4, 0, 1), (88, 22, 17.4, 0, 0), (106, 20, 14.8, 0, 0)], 2.2, lambda a, y: .05 * np.sin(a * 11 + y * .05)), -99 + 0 * x, .1); d = smin(d, cloth_, 1)
            d = smin(d, chain(q, [(-22, 162, -1), (-38, 184, 0), (-49, 205, 1)], [9, 7.4, 5], 5), 6); d = smin(d, chain(q, [(23, 161, -1), (33, 134, -4), (31, 108, 6)], [9, 7.4, 4.8], 5), 6); d = smin(d, ell(X, (24, 163, -1), (9, 9.4, 9)), 6)
            d = smin(d, neck(q, (0, 172, -4), (0, 194, -2), (9.6, 8.2)), 5)
            d = smin(d, hand(q, (31, 105, 7), (0, -1, .2), (1, 0, .1), (0, 0, 1), .6, .95), 1); return k * smin(d, ell(q, (-51, 210, 1), (6, 7, 6)) + .3 * np.sin(q[:, 1] * 1.6), 2)
        return f
    def helmet(q):
        x, y, z = q.T; d = smax(ell(q, (0, 6, -2.6), (16, 16.6, 18.6)), np.interp(z, [-22, -4, 4, 16], [-8, -4, 5.6, 9]) - y, .6); return np.minimum(d, smax(smax(np.abs(x) - 1.6, np.hypot(y - 5, z + 3) - 25, .4), 10 - y, .5))
    faces = [dict(at=(s * 60, 12 + 201 * 1.18, 5), scale=1.03, hair=None, extra=helmet, turn=-s * .5, wide=20, high=32, deep=28) for s in (-1, 1)]
    return [(beast, (-90, -5, -180, 90, 350, 176), 1.75, 15000), (man(-1), (-114, 6, -34, 6, 270, 40), 1.0, 8000), (man(1), (-6, 6, -34, 114, 270, 40), 1.0, 8000), *faces]


def cherub():               # a child in a cloth, holding up a fish that spouts the water; 100 high
    def f(p):
        x, y, z = p.T; X = np.c_[np.abs(x), y, z]
        d = loft(p, [(34, 13.6, 12, 0, 0), (44, 14.6, 13.4, 0, .8), (54, 13, 11.6, 0, .8), (64, 13.4, 10.4, 0, 0), (71, 9, 7.4, 0, -1)], 2.2)
        for side, foot, knee in ((1, (8, 8), 8), (-1, (-9, -5), 1)):
            d = smin(d, chain(p, [(side * 7, 38, 0), (side * 8, 22, knee), (foot[0], 7, foot[1] - 3)], [9, 6.8, 4.4], 5), 4); d = smin(d, chain(p, [(foot[0], 4.4, foot[1] - 4), (foot[0] + side * 1.6, 3.4, foot[1] + 6)], [3.8, 3.1], 3), 3)
        skirt = loft(p, [(25, 16, 14.6, 0, 1), (38, 15.6, 14, 0, .6), (49, 15.2, 13.6, 0, .8)], 2.1, lambda a, y: .07 * np.sin(a * 9 + y * .09)); d = smin(d, skirt, 1)
        d = smin(d, chain(p, [(-13, 47, 9), (-3, 56, 12.6), (9, 66, 9), (12, 71, 1)], [3.4, 3, 3, 3], 3) + .7 * np.sin((x + y) * .9), 1.2)
        d = smin(d, chain(p, [(12.6, 66, 0), (20, 56, 8), (3, 58, 17)], [5.4, 4.6, 3.2], 3), 4); d = smin(d, chain(p, [(-12.6, 67, 0), (-23, 60, 4), (-21, 64, 14)], [5.4, 4.6, 3.2], 3), 4)
        d = smin(d, ell(p, (-3, 59, 18.5), (5, 3.6, 3.2)), 2); d = smin(d, ell(p, (-19, 65, 17), (4.2, 3.8, 5)), 2)
        return smin(d, neck(p, (0, 70, -1), (0, 79, 0), (6, 5.4)), 4)
    def fish(p):            # it stands on its tail at his right side, with its mouth over his shoulder
        c = [(-17, 36, 13), (-13, 46, 17), (-14, 58, 19), (-19, 71, 17), (-24, 83, 12), (-26, 91, 7)]; d = chain(p, c, [2, 4.2, 6.2, 6.8, 5.8, 3.2], 4)
        scale = np.sin(p[:, 1] * 1.5 + p[:, 0]) * np.sin((p[:, 0] - p[:, 2]) * 1.5); d = d + .2 * scale
        for e in (-1, 1): d = smin(d, chain(p, [(-17, 37, 13), (-17 + e * 8, 31, 13 + e * 2)], [2.4, 1.4], 1), 2); d = smin(d, ell(p, (-24 + e * 5, 86, 14), (1.5, 1.5, 1.5)), .8)
        d = smin(d, chain(p, [(-13, 52, 24), (-17, 68, 25), (-23, 80, 19)], [.8, 1.8, .8], 1), 2); return cut(d, ell(p, (-27, 95, 5), (2.2, 3, 2.2)), 1)
    def wings(p):
        d = np.full(len(p), 99., np.float32)
        for s in (-1, 1):
            for u, v, l in ((9, 86, 13), (13, 81, 12), (15.4, 75, 10), (16, 69, 9), (15, 63, 7), (12, 58, 5)): d = smin(d, chain(p, [(s * 4, 67, -10), (s * (4 + u) * .6, (67 + v) / 2 + 1, -14), (s * (4 + u), v, -15)], [2.6, 3.4, 2], 2), 1.6)
        return d
    def mound(p): return smax(rock(p, ell(p, (0, -6, 0), (24, 12, 20)), 14, 1.6), -p[:, 1] - 2, .5)
    def face(p):            # round and full, not the grown man's face of the others
        q = turned(p, .2, (1, 85.5, 1)); X = np.c_[np.abs(q[:, 0]), q[:, 1:]]
        d = smin(ell(q, (0, 3, -.8), (10.2, 10.4, 11)), ell(q, (0, -4.4, 3), (7.8, 6.6, 7.2)), 5); d = smin(d, ell(X, (4.7, -3.4, 6.6), (3.8, 3.6, 3.4)), 2.4); d = smin(d, ell(q, (0, -9, 7.4), (2.6, 2, 2.2)), 2)
        d = cut(d, ell(X, (3.9, 1.2, 11), (2.6, 1.7, 2)), 1.8); d = smin(d, ell(X, (3.9, .9, 8.9), (1.7, 1.25, 1.2)), .3); d = smin(d, chain(X, [(1.8, 3.4, 10), (6.2, 3.2, 8.2)], [.8, .5], 1), 1.4)
        d = smin(d, chain(q, [(0, 1.6, 9.8), (0, -1.6, 11.4)], [1, 1.35], 1), 1.4); d = smin(d, ell(X, (1.2, -1.9, 10.7), (.9, .8, .9)), .6)
        d = smin(d, chain(X, [(0, -4.6, 10.4), (2, -4.3, 9.5)], [.8, .5], 1), .6); d = smin(d, chain(X, [(0, -6.1, 10), (1.5, -5.8, 9.4)], [.9, .5], 1), .6); d = cut(d, chain(X, [(0, -5.3, 11.2), (2.5, -4.9, 9.8)], [.4, .3], 1), .4)
        d = smin(d, ell(X, (10.2, -.4, -.6), (1.4, 2.8, 2)), 1)
        curls = ell(q, (0, 4.6, -2), (11.6, 11.2, 12)) + 1.3 * np.sin(q[:, 0] * .8 + .6 * q[:, 2]) * np.sin(q[:, 1] * .8 + 1) * np.sin(q[:, 2] * .8); line = 6.2 - .95 * np.maximum(5 - q[:, 2], 0) - q[:, 1]
        return smin(d, smax(curls, line, 1.5), .8)
    return [(f, (-28, -1, -18, 28, 80, 28), .55, 9000), (fish, (-34, 27, -2, -4, 98, 30), .5, 5000), (wings, (-26, 55, -24, 26, 90, -4), .5, 2600), (mound, (-27, -4, -22, 27, 9, 22), .8, 1400), (face, (-14, 71, -15, 16, 104, 16), .4, 9000)]


def lion():                 # a mask on a wall that spouts water, 44 across
    def f(p):
        x, y, z = p.T; X = np.c_[np.abs(x), y, z]; a = np.arctan2(y, x); r = np.hypot(x, y)
        d = ell(p, (0, 0, 0), (22, 24, 9)) + 1.5 * np.sin(a * 13 + r * .25) * step(9, 16, r) + .8 * np.sin(a * 29 - r * .3) * step(12, 18, r)
        d = smin(d, ell(p, (0, 1, 7), (12.6, 14.6, 8)), 3); d = smin(d, ell(X, (4.6, -4.6, 13), (5.4, 4.4, 5)), 2.6); d = smin(d, chain(p, [(0, 9, 13), (0, -1, 17.4)], [3.4, 3], 2), 3); d = smin(d, ell(p, (0, -1.6, 18), (3.8, 2.2, 2)), 1.2)
        d = smin(d, chain(X, [(2.6, 8.4, 14), (9.6, 7.6, 10.6)], [2.2, 1.7], 2), 1.8); d = cut(d, ell(X, (5.8, 4.6, 14.6), (2.7, 1.7, 2.4)), 1); d = smin(d, ell(X, (5.6, 4.5, 12.4), (1.8, 1.5, 1.7)), .3)
        d = smin(d, ell(X, (12, 13.4, 7), (4, 4.6, 3.4)), 1.6); d = cut(d, ell(X, (12, 13.4, 10.2), (2, 2.6, 2)), 1); d = smin(d, ell(p, (0, -13, 10.4), (6, 3.6, 5)), 2)
        return smax(cut(d, ell(p, (0, -9.4, 15), (4.6, 2.5, 7)), 1), -z - 2, .4)
    return [(f, (-27, -28, -3, 27, 28, 22), .5, 11000)]


FIGURES = dict(cherub=cherub, lion=lion, grey=grey, grey_base=grey_base, lukin=lukin, lukin_base=grey_base, dioscuri=dioscuri, victoria=victoria, victoria_base=victoria_base, botha_base=botha_base, botha=botha, smuts=smuts, smuts_base=smuts_base, smuts_gallery=smuts_gallery, rhodes=rhodes, rhodes_base=rhodes_base)


# ------------------------------------------------------------------ writing
def build(name, far=False):
    """All parts of a figure as one mesh, points in centimetres."""
    P, N, O, I, n = [], [], [], [], 0
    for part in FIGURES[name]():
        if isinstance(part, dict):
            o = part; s = o.get('scale', 1); x, y, z = o['at']; w, l, u, deep = o.get('wide', 18.5), o.get('low', -21), o.get('high', 22.5), o.get('deep', 24); extra = o.get('extra')
            def fn(p, o=o, extra=extra):
                q, s = placed(p, o); d = head(q, o); return s * (np.minimum(d, extra(q)) if extra else d)
            b = (x - w * s, y + l * s, z - deep * s, x + w * s, y + u * s, z + deep * s); vox, tris = .42 * s ** .5, 9000 if extra else 7600
        else: fn, b, vox, tris = part
        tris = int(tris * .64)
        if far: vox, tris = vox * 2.6, max(60, tris // 9)
        v, m, ao, t = mesh(fn, b, vox, tris); P.append(v); N.append(m); O.append(ao); I.append(t + n); n += len(v)
    P, N, O, I = map(np.concatenate, (P, N, O, I)); assert n < 65536
    return P, N, O, I


def pack(job):
    name, far = job; P, N, O, I = build(name, far); b64 = lambda a: base64.b64encode(a.tobytes()).decode()
    k = 40 if np.abs(P).max() > 400 else 80
    return name, far, [len(P), b64(np.int16(np.round(P * k))), b64(np.int8(np.round(np.c_[N, O * 2 - 1] * 127))), b64(np.uint16(I)), k], len(I)


if __name__ == '__main__':
    want = sys.argv[1:] or list(FIGURES); old = json.loads(open(OUT).read().split('GARDEN_STATUES=', 1)[1]) if sys.argv[1:] and os.path.exists(OUT) else {}
    with ProcessPoolExecutor(4) as pool:
        for name, far, data, t in pool.map(pack, [(n, f) for n in want for f in (False, True)]): old.setdefault(name, [0, 0])[far] = data; print(name, 'far' if far else 'near', data[0], 'points', t, 'triangles', flush=True)
    with open(OUT, 'w') as f:
        f.write('// Made by tools/garden_statues.py: every statue near and far, each as points, normals with openness, triangles and points to the centimetre.\nconst GARDEN_STATUES=' + json.dumps(old, separators=(',', ':')) + '\n')
    print(os.path.getsize(OUT) // 1024, 'KB')
