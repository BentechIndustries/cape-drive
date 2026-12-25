"""Model the bronzes of Rhodes Memorial: Swan's lion, Watts's horseman "Physical Energy" and the bust in the niche.

    pip install numpy scikit-image fast-simplification
    python tools/rhodes.py             # writes city/rhodes-data.js

Built from the same soft solids as tools/statues.py and judged by eye from photographs. The eight lions share one shape.
Units are centimetres: x to the figure's own left, y up from the top of its plinth, z the way it faces.
"""
import base64, json, os
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from statues import ell, chain, cone, box, smin, smax, cut, step, bumps, head, placed, mesh

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'city', 'rhodes-data.js')
both = lambda p: np.c_[np.abs(p[:, 0]), p[:, 1:]]


def lion(p):
    X = both(p)
    d = chain(p, [(0, 50, -92), (0, 55, -35), (0, 62, 22)], [37, 35, 39], 14)
    d = smin(d, ell(X, (27, 42, -84), (23, 41, 43)), 9)                                    # haunches
    d = smin(d, chain(X, [(40, 14, -62), (47, 10, -40), (47, 9, -14)], [12, 9, 9.5]), 7)
    d = smin(d, ell(X, (30, 50, 22), (17, 38, 25)), 10)                                    # shoulders
    d = smin(d, chain(X, [(30, 30, 30), (28, 14, 70), (27, 12, 112)], [17, 12.5, 11]), 9)
    d = smin(d, ell(X, (27, 11, 124), (14, 11.5, 17)), 5)
    for x in (18, 24.2, 30.4, 36.6): d = smin(d, ell(X, (x, 9, 136), (3.9, 7.5, 8)), 1.6)   # toes
    # the mane: heavy locks down over the chest and shoulders
    mane = smin(ell(p, (0, 128, 52), (46, 47, 30)), ell(p, (0, 82, 50), (39, 50, 38)), 14)
    mane = smin(mane, chain(p, [(0, 128, 14), (0, 92, -8)], [25, 20]), 12)
    a = np.arctan2(p[:, 0], p[:, 2] - 30)
    mane = mane + 3.4 * np.sin(a * 13 + 1.6 * np.sin(p[:, 1] * .13)) * np.sin(p[:, 1] * .16 + 2.2 * np.sin(a * 5)) + 1.3 * bumps(p, 17)
    d = smin(d, mane, 5)
    # the face looks out of it
    f = ell(p, (0, 135, 73), (24, 26, 22))
    f = smin(f, ell(p, (0, 122, 92), (15, 13, 17)), 8)
    f = smin(f, ell(p, (0, 110, 88), (11, 8, 15)), 5)
    f = smin(f, chain(p, [(0, 146, 88), (0, 131, 106)], [8, 6.5]), 6)
    f = smin(f, ell(X, (7, 121, 104), (7.5, 6.5, 7)), 3)
    f = smin(f, chain(X, [(6, 145, 90), (17, 144, 82)], [4, 3.5]), 4)
    f = cut(f, ell(X, (11, 138, 93), (5.2, 3.4, 5)), 3); f = smin(f, ell(X, (11, 138, 88.5), (4, 2.8, 3.6)), .8)
    f = cut(f, chain(X, [(0, 115.5, 111), (9, 113.5, 104), (14, 113, 94)], [1.1, 1.2, .8]), 1.4)
    f = cut(f, ell(X, (3, 129, 113), (1.8, 1.3, 3)), 1)
    d = smin(d, f, 4)
    d = smin(d, cut(ell(X, (29, 164, 66), (7, 7.5, 5)), ell(X, (30, 165, 71), (4, 4.5, 4)), 1.5), 3)
    tail = chain(p, [(0, 26, -122), (26, 12, -134), (56, 9, -112), (65, 8, -72)], [8, 6.5, 5.5, 5], 4)
    d = smin(d, smin(tail, ell(p, (66, 10, -58), (8, 8.5, 16)) + .8 * bumps(p, 9), 4), 3)
    return smin(smax(d, 1 - p[:, 1], 1), box(p, (0, -11, 0), (56, 12, 148), 1.5), 1)      # the bronze slab it lies on


def horseman(p):
    X = both(p)
    d = chain(p, [(0, 190, -92), (0, 204, -20), (0, 220, 48)], [48, 50, 48], 16)
    d = smin(d, ell(X, (15, 190, -108), (32, 47, 46)), 12)
    d = smin(d, ell(X, (15, 216, 62), (27, 48, 36)), 12)
    d = smin(d, chain(p, [(0, 240, 66), (0, 288, 98), (0, 326, 104)], [39, 32, 23], 14), 14)       # arched neck
    crest = chain(p, [(0, 262, 34), (0, 306, 66), (0, 340, 84), (0, 350, 104)], [8, 10, 9, 6], 8)
    d = smin(d, crest + 1.2 * np.sin(p[:, 1] * .3 + p[:, 2] * .42 + 1.5 * np.sin(p[:, 1] * .11)) + 1.1 * bumps(p, 13), 6)
    h = chain(p, [(0, 334, 112), (0, 310, 134), (0, 272, 154)], [20, 18, 12.5], 6)                # the head, drawn in
    h = smin(h, ell(X, (6, 314, 120), (13, 21, 18)), 6); h = smin(h, ell(X, (5, 265, 158), (8, 10.5, 9)), 4)
    h = cut(h, ell(X, (19, 320, 131), (3.2, 3.8, 4)), 2); h = smin(h, ell(X, (16.5, 320, 130), (3.6, 3.4, 3.8)), .8)
    h = cut(h, ell(X, (7, 262, 167), (2.4, 3.2, 2.6)), 1.4); h = cut(h, chain(X, [(0, 256, 158), (12, 263, 150)], [1.2, 1]), 1.5)
    h = smin(h, chain(X, [(9, 348, 108), (11, 372, 111)], [6.5, 1.8]), 3)
    d = smin(d, h, 7)
    leg = lambda pts, rs, k=8: chain(p, pts, rs, k)
    hoof = lambda x, y, z: smax(cone(p, (x, y + 9, z - 3), (x, y - 3, z + 3), 7.5, 11.5), y - p[:, 1], 1)
    # hind legs, driving back; the right one further forward
    for s, z in ((1, -14), (-1, 24)):
        d = smin(d, leg([(s * 22, 184, -112 + z * .3), (s * 28, 142, -98 + z * .6), (s * 25, 88, -158 + z)], [35, 23, 11.5], 14), 10)
        d = smin(d, leg([(s * 25, 88, -158 + z), (s * 24, 60, -164 + z), (s * 24, 26, -172 + z), (s * 24, 12, -166 + z)], [11, 8, 8.5, 8], 6), 5)
        d = smin(d, hoof(s * 24, 0, -160 + z), 3)
    # the right foreleg is planted, the left lifted and bent
    d = smin(d, leg([(-22, 200, 74), (-24, 160, 92), (-23, 104, 116), (-22, 62, 124), (-22, 26, 131), (-22, 12, 137)], [27, 17, 11.5, 7.5, 8.5, 8], 9), 9); d = smin(d, hoof(-22, 0, 142), 3)
    d = smin(d, leg([(22, 204, 78), (25, 196, 118), (23, 212, 164)], [27, 17, 12], 10), 9)
    d = smin(d, leg([(23, 212, 164), (22, 184, 172), (21, 160, 158), (21, 151, 148)], [11, 7.5, 8.5, 7.5], 6), 5); d = smin(d, ell(p, (21, 144, 141), (10, 9, 12)), 4)
    tail = chain(p, [(0, 214, -146), (0, 196, -172), (4, 150, -182), (6, 104, -172)], [9, 13, 13, 6], 10)
    d = smin(d, tail + 1.5 * np.sin(p[:, 0] * .55 + p[:, 1] * .09) + bumps(p, 11), 7)
    # the rider sits back and shades his eyes with his right hand; a fifth larger than the numbers say
    q = (p - np.array([0, 246, -26], np.float32)) / 1.2 + np.array([0, 246, -26], np.float32); Q = both(q)
    r = chain(q, [(0, 256, -34), (0, 282, -46), (0, 312, -54)], [18, 16.5, 20], 10)
    r = smin(r, ell(Q, (12, 313, -50), (15, 15, 15)), 7); r = smin(r, ell(Q, (21, 323, -54), (10, 9, 10)), 7)
    r = smin(r, chain(q, [(0, 322, -54), (0, 340, -50)], [9.5, 8]), 5)
    r = smin(r, chain(Q, [(14, 256, -30), (44, 249, 14), (47, 206, -6), (46, 186, 0), (47, 178, 18)], [17, 12.5, 9, 6, 5], 7), 6)
    r = smin(r, chain(q, [(23, 322, -54), (40, 294, -72), (26, 270, -40)], [8.5, 7, 5.5], 5), 5)
    r = smin(r, chain(q, [(-23, 324, -54), (-52, 340, -36), (-14, 364, -26)], [8.5, 7, 5], 5), 5); r = smin(r, ell(q, (-7, 365, -25), (9, 3.4, 6)), 3)
    f = smin(ell(q, (0, 356, -46), (11, 14, 12.5)), ell(q, (0, 348, -40), (7.5, 9, 9)), 4); f = smin(f, chain(q, [(0, 357, -34), (0, 351, -30.5)], [1.6, 2.4]), 2)
    f = cut(f, ell(Q, (4.4, 356, -33), (2.6, 1.8, 2)), 1.5); hair = ell(q, (0, 361, -50), (13, 13, 13)) + 1.1 * bumps(q, 7); r = smin(r, smin(f, hair, 2), 3)
    cloth = chain(q, [(-22, 246, -30), (0, 262, -18), (22, 246, -30)], [13, 12, 13], 8) + 1.2 * np.sin(q[:, 0] * .5 + q[:, 2] * .35)
    d = smin(d, 1.2 * smin(r, cloth, 4), 3)
    rein = chain(p, [(20, 288, 138), (37, 268, 60), (30, 275, -42)], [2, 2, 2], 1); return smin(d, rein, 1.5)


def bust(p):
    """Rhodes leaning on his arms, his right cheek in his hand."""
    o = dict(at=(-14, 98, 10), scale=1.72, turn=-.12, nod=.1, hair='crop', jaw=1.12, full=1.6, curl=.8, grain=3)
    q, s = placed(p, o); d = s * head(q, o)
    d = smin(d, chain(p, [(-12, 74, 0), (-4, 48, -8)], [20, 27], 8), 6)
    body = smin(ell(p, (8, 22, -14), (62, 42, 30)), ell(p, (46, 38, -6), (27, 26, 25)), 14); body = smin(body, ell(p, (-42, 30, -8), (24, 24, 24)), 14)
    fold = 1.3 * np.sin(p[:, 0] * .22 + 1.7 * np.sin(p[:, 1] * .13)) + bumps(p, 21)
    arms = smin(chain(p, [(56, 36, 4), (62, 14, 26), (2, 13, 40), (-30, 12, 42)], [21, 16, 13, 9], 10), chain(p, [(-48, 32, 0), (-72, 13, 28), (-34, 46, 32)], [20, 15, 10.5], 9), 6)
    d = smin(d, smin(body, arms, 8) + fold * .8, 4)
    d = smin(d, chain(p, [(-34, 48, 32), (-36, 66, 27), (-35, 84, 21)], [9, 9.5, 6], 5), 4)
    for i in range(4): d = smin(d, chain(p, [(-39 + i * 3.6, 74, 26 - i * .6), (-41 + i * 3.4, 98 + i * 2, 13 - i)], [3.2, 2.6]), 1.6)
    d = cut(d, chain(p, [(-6, 60, 26), (2, 34, 34)], [2, 2]), 3)
    return smin(smax(d, -p[:, 1], 1), box(p, (0, -8, 12), (92, 9, 36), 1.5), 1)


FIGURES = {'lion': (lion, (-78, -24, -150, 78, 176, 150), 1.7, 3600), 'horseman': (horseman, (-76, -1, -204, 76, 404, 190), 1.8, 10000), 'bust': (bust, (-96, -18, -52, 96, 150, 66), 1.3, 5200)}


def build(name):
    v, n, ao, t = mesh(*FIGURES[name]); assert len(v) < 65536
    b64 = lambda a: base64.b64encode(a.tobytes()).decode()
    return name, [len(v), b64(np.int16(np.round(v * 80))), b64(np.int8(np.round(np.c_[n, ao * 2 - 1] * 127))), b64(np.uint16(t))], len(t)


if __name__ == '__main__':
    with ProcessPoolExecutor(3) as pool: made = list(pool.map(build, FIGURES))
    with open(OUT, 'w') as f:
        f.write('// Made by tools/rhodes.py: for each bronze its points (80 to the centimetre), normals with openness, and triangles.\nconst RHODES=' + json.dumps({k: d for k, d, _ in made}, separators=(',', ':')) + '\n')
    print([(k, t) for k, _, t in made], os.path.getsize(OUT) // 1024, 'KB')
