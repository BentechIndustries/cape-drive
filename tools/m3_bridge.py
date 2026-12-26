"""The bridge of Edinburgh Drive over the stream at the south end of Bishopscourt comes down to the ground.

It lies half in the area kirstenbosch and half in constantia, and tools/area_land.py only sees one area at a time, so it
ends it in the air at the line between them, with a bank of earth under the end. This carries both halves on to the road
beyond, and takes that bank away. It changes city/kirstenbosch-land.js.

    python tools/m3_bridge.py      # after tools/area_land.py kirstenbosch and constantia
"""
import base64, json, math
import numpy as np
import area_land as land
from shapely.geometry import LineString

SEAM, FOOT, STEP = 9420, 9474, 6                  # where the areas meet, where the road reaches the ground
BRIDGE = 9450                                     # the end of the real bridge. What comes after it is a ramp
BANK = (range(960, 963), 851)                     # the points of the grid under it that the bank raised
NORTH = {(961, 842): 112.3, (962, 842): 111.7}    # and two at the north end, where the road leant to the side before the bridge


def spread(t):
    """The steps of 5 cm in a file of one area, the other way round from area_land.squeezed."""
    out, k = [], 0
    while k < len(t):
        b = t[k]
        if b == 255: out += [0] * t[k + 1]; k += 2
        elif b == 0: out.append(t[k + 1] + 256 * t[k + 2] - 32768); k += 3
        else: out.append(b - 128); k += 1
    return out


def read(name):
    d = json.loads(open(f'{land.city.OUT}/{name}-land.js', encoding='utf8').read()[12:].rstrip().rstrip(';')[:-1])
    r = np.array(spread(base64.b64decode(d['h'])), np.int64); return d, r.reshape(-1, d['w']).cumsum(0).cumsum(1)


def main():
    H = land.heights(); K, k = read('kirstenbosch'); C, c = read('constantia'); G = H.copy()
    was = land.squeezed(k); assert was == base64.b64decode(K['h'])
    for d, D in ((K, k), (C, c)): G[d['j']:d['j'] + D.shape[0], d['i']:d['i'] + d['w']] += D / 20
    columns, j = BANK
    for i in columns:
        low = (G[j - 1, i] + G[j + 1, i]) / 2
        if G[j, i] > low + .1: k[j - K['j'], i - K['i']] -= round((G[j, i] - low) * 20); G[j, i] = low

    for (i, j), h in NORTH.items(): k[j - K['j'], i - K['i']] += round((h - G[j, i]) * 20); G[j, i] = h

    def ground(x, z):
        u, v = (x - land.HX) / land.HC, (z - land.HZ) / land.HC; i, j = int(u), int(v); f, g = u - i, v - j
        return float((G[j, i] * (1 - f) + G[j, i + 1] * f) * (1 - g) + (G[j + 1, i] * (1 - f) + G[j + 1, i + 1] * f) * g)

    roads = [r[2] for r in json.loads(open(f'{land.city.OUT}/constantia.js', encoding='utf8').read()[10:-2])['R'] if r[0] == 'Edinburgh Drive']
    for row in K['decks']:
        w, p, flags, name = row; back = p[0][1] > p[-1][1]
        if back: p = p[::-1]
        if not SEAM - 1 < p[-1][1] <= FOOT + 9: continue
        p = [q for q in p if q[1] < SEAM]; x = p[-1][0]
        way = min(([[q[0], q[1]] for q in r] for r in roads), key=lambda r: min(math.dist(q, (x, SEAM)) for q in r)); way.sort(key=lambda q: q[1])
        line = LineString([[*p[-1][:2]], *way]); n = round((FOOT - p[-1][1]) / STEP); s = np.linspace(0, FOOT - p[-1][1], n + 1)[1:]
        p = [q[:2] for q in p] + [[round(v, 1) for v in line.interpolate(d).coords[0]] for d in s]
        a, b = ground(*p[0]), ground(*p[-1]); at = np.array([0, *np.cumsum([math.dist(u, v) for u, v in zip(p, p[1:])])]); t = at / at[-1]
        y = a + (b - a) * t + np.interp(t, (0, .1, .9, 1), (0, .35, -.35, 0))  # a little rounded at both ends
        p = [[*q, round(h, 2), round(max(0, h - ground(*q)), 2)] for q, h in zip(p, y)]
        ramps = [flags[3 if back else 2], sum(q[1] > BRIDGE for q in p)]
        row[1:3] = [p[::-1], [0, 0, *ramps[::-1]]] if back else [p, [0, 0, *ramps]]
        print(name, len(p), 'points, steepest', round(max(abs(u[2] - v[2]) / math.dist(u[:2], v[:2]) for u, v in zip(p, p[1:])), 3), [(q[1], q[2], q[3]) for q in p][::3])
    K['h'] = base64.b64encode(land.squeezed(k)).decode()
    open(f'{land.city.OUT}/kirstenbosch-land.js', 'w', encoding='utf8').write('CITY.ground(' + json.dumps(K, separators=(',', ':'), ensure_ascii=False) + ')\n')


if __name__ == '__main__': main()
