"""Heights of Signal Hill and Lion's Head in index.html, from open elevation data only.

Writes two tables:
  D     the older one arc second elevation table. The part round Signal Hill and Lion's Head is replaced. The rest
        is AWS Terrain Tiles, untouched. Ground under 18 m stays level, as the game solves it from the shore.
  PEAK  the finer table of Lion's Head, with its columns and rows. Its colours stay as they are.

Sources: Copernicus GLO-30 (less the height of the buildings) for the slopes, AWS Terrain Tiles above that.
Both blur the summit by some 50 m, so the block is modelled by hand from lines traced from aerial pictures (BLOCK).
The outline, the trail and the 669 m are real. Heights in between are estimates, and the finest relief is drawn by rule.

    pip install numpy scipy shapely rasterio pillow pyarrow
    python tools/hills.py && python tools/city.py join
    python tools/hills.py summit    # only the summit block of Lion's Head, the slopes stay as they are
"""
import base64, io, json, math, os, re, sys, urllib.request

import numpy as np
from scipy.interpolate import RegularGridInterpolator
from scipy.ndimage import gaussian_filter, map_coordinates

import city
import green_point as gp

SUMMIT = 669
PATCHES = [(383, 500, 111, 238), (499, 567, 101, 223)]  # rows and columns of D to replace


def terrain_tiles(z=13):
    """Height at points (x, z) from AWS Terrain Tiles."""
    from PIL import Image
    n = 2 ** z * 256
    px = lambda lon: (lon + 180) / 360 * n
    py = lambda lat: (1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * n
    x0, x1, y0, y1 = int(px(18.355) // 256), int(px(18.42) // 256), int(py(-33.89) // 256), int(py(-33.96) // 256)

    def tile(x, y):
        path = f'{city.CACHE}/terrain_{z}_{x}_{y}.png'
        if not os.path.exists(path):
            data = urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png', timeout=60).read()
            open(path, 'wb').write(data)
        q = np.array(Image.open(path).convert('RGB')).astype(float)
        return q[..., 0] * 256 + q[..., 1] + q[..., 2] / 256 - 32768
    a = np.block([[tile(x, y) for x in range(x0, x1 + 1)] for y in range(y0, y1 + 1)])
    return lambda x, z: map_coordinates(a, [py(-33.916 - z / 110920) - y0 * 256 - .5, px(18.385 + x / 92400) - x0 * 256 - .5], order=1, mode='nearest')


# The summit block, traced from aerial pictures (Esri World Imagery): x, z and height. The crest is the edge of the
# shadow that the block throws to the west in the morning. The bands are ledges, which run nearly level because the beds
# do. Trail heights climb evenly between the published heights of the two launches and the staples. Heights in between
# are judged by eye from photographs of the block.
CREST = [(262, 2022, 505), (285, 2036, 535), (310, 2043, 572), (325, 2055, 598), (345, 2075, 634), (355, 2095, 655), (366, 2113, 666),
         (376, 2133, 665), (384, 2147, 659), (395, 2165, 649), (405, 2185, 638), (412, 2205, 626), (420, 2225, 614), (426, 2245, 602),
         (428, 2262, 592), (428, 2284, 582), (422, 2306, 574), (422, 2323, 570), (428, 2343, 565), (432, 2368, 551), (444, 2388, 528),
         (449, 2417, 498), (464, 2434, 476)]
BLOCK = [
    CREST,
    [(372, 2090, 665), (384, 2100, 669), (386, 2112, 669), (386, 2124, 668), (392, 2140, 661)],  # the flat top
    [(352, 2050, 632), (372, 2048, 634), (392, 2056, 638), (405, 2075, 645), (412, 2100, 650), (414, 2130, 648), (414, 2160, 641),
     (420, 2190, 628), (432, 2222, 606), (444, 2256, 586)],  # upper ledge, north side round to the east
    [(320, 2018, 560), (345, 2012, 565), (375, 2018, 570), (405, 2026, 574), (430, 2045, 582), (447, 2075, 592), (454, 2110, 596),
     (454, 2150, 592), (454, 2190, 583), (462, 2228, 564), (466, 2262, 558), (462, 2300, 556), (456, 2340, 550), (452, 2366, 540)],  # middle ledge
    [(190, 2008, 468), (200, 1994, 472), (224, 1983, 476), (262, 1968, 480), (306, 1968, 487), (351, 1974, 496), (396, 1975, 503),
     (441, 1981, 508), (455, 1990, 512), (471, 2007, 517), (493, 2046, 522), (507, 2089, 528), (517, 2132, 533), (516, 2177, 536),
     (500, 2214, 543)],  # the trail round the north and east
    [(490, 2250, 538), (482, 2275, 536), (478, 2310, 530), (470, 2345, 524), (464, 2375, 518)],
    [(199, 2051, 460), (221, 2097, 455), (241, 2137, 454), (246, 2182, 450), (259, 2225, 444), (277, 2266, 437), (288, 2310, 430),
     (290, 2355, 421), (291, 2401, 413), (296, 2445, 405)],  # the trail along the west
    [(268, 2050, 488), (290, 2085, 516), (306, 2120, 530), (322, 2150, 532), (338, 2180, 528), (356, 2215, 516), (374, 2255, 504),
     (386, 2300, 494), (396, 2345, 488), (408, 2380, 480), (424, 2415, 462)]]  # foot of the western cliff
RING = [(188, 2008), (200, 1992), (262, 1964), (396, 1971), (445, 1977), (478, 2005), (500, 2046), (514, 2089), (524, 2132), (522, 2177),
        (508, 2216), (498, 2275), (492, 2330), (482, 2385), (468, 2432), (420, 2440), (300, 2447), (284, 2355), (280, 2310), (238, 2137), (196, 2051)]


def wander(x, z, size, seed):
    """Smooth noise between -1 and 1 with bumps about `size` metres wide."""
    a = gaussian_filter(np.random.default_rng(seed).standard_normal((256, 256)), 1, mode='wrap')
    return map_coordinates(a / a.std() / 2, [z / size * 2 % 256, x / size * 2 % 256], order=1, mode='grid-wrap').clip(-1, 1)


def summit(X, Z, open_model):
    """The block on a 2 m grid, set into the open model. Returns a function of x, z and the open height there."""
    from scipy.interpolate import LinearNDInterpolator
    from shapely import Polygon, contains_xy, distance, points
    g = 2; x, z = np.meshgrid(np.arange(120, 640, g), np.arange(1880, 2540, g))
    ring = Polygon(RING); away = distance(ring, points(x, z)); within = contains_xy(ring, x, z)
    around = map_coordinates(open_model, [(z + 2100) / 8, (x + 1100) / 8], order=1)
    known = []
    for line in BLOCK:
        q = np.array(line, float); s = np.r_[0, np.cumsum(np.hypot(*np.diff(q[:, :2], axis=0).T))]; t = np.linspace(0, s[-1], int(s[-1] / 5) + 2)
        known.append(np.c_[np.interp(t, s, q[:, 0]), np.interp(t, s, q[:, 1]), np.interp(t, s, q[:, 2])])
    outside = away > 14
    known = np.vstack(known + [np.c_[x[outside], z[outside], around[outside]][::3]])
    a = gaussian_filter(LinearNDInterpolator(known[:, :2], known[:, 2])(x, z), 5 / g)
    a = np.where(np.isfinite(a), a, around)
    # rock: buttresses and gullies up the faces, and ledges where the beds are
    steep = np.hypot(*np.gradient(a, g)); rock = gaussian_filter(np.clip((steep - .6) / .35, 0, 1) * (within & (a > 490)), 3 / g)
    trail = np.vstack([np.array(l, float)[:, :2] for l in (BLOCK[4], BLOCK[6])])
    from scipy.spatial import cKDTree
    dense = np.vstack([np.linspace(p, q, 12) for p, q in zip(trail, trail[1:]) if np.hypot(*(q - p)) < 90])
    rock *= np.clip((cKDTree(dense).query(np.c_[x.ravel(), z.ravel()])[0].reshape(x.shape) - 5) / 8, 0, 1)
    push = 4.5 * wander(x, z, 17, 1) + 1.8 * wander(x, z, 7, 2); side = 4.5 * wander(x, z, 19, 3) + 1.8 * wander(x, z, 8, 4)
    a += (map_coordinates(a, [(z + side - 1880) / g, (x + push - 120) / g], order=1, mode='nearest') - a) * rock
    bed = 13; b = a + 3 * wander(x, z, 60, 5); t = b / bed % 1; step = t * t * t * (t * (t * 6 - 15) + 10)
    a += (step - t) * bed * .75 * rock
    top = np.hypot((x - 384) / 11, (z - 2110) / 17) < 1  # level ground round the beacon
    a = np.minimum(a, SUMMIT); a = np.where(gaussian_filter(top.astype(float), 2) > .5, SUMMIT - .3, a)

    def at(px, pz, low, reach=25):  # reach: how far out it blends into the heights in `low`
        t = np.clip(1 - map_coordinates(away, [(pz - 1880) / g, (px - 120) / g], order=1, cval=999) / reach, 0, 1); t = t * t * (3 - 2 * t)
        return low + (map_coordinates(a, [(pz - 1880) / g, (px - 120) / g], order=1, mode='nearest') - low) * t
    return at


def steps():
    """Columns and rows of the table: close together on the summit block, 17 m apart elsewhere, and growing in between."""
    def run(lo, a, b, hi, fine, coarse=17):
        out = list(np.arange(a, b + .01, fine))
        for end, way in ((lo, -1), (hi, 1)):
            q, d = [], fine
            v = out[0] if way < 0 else out[-1]
            while (end - v) * way > .1:
                d = min(coarse, d * 1.22); v += d * way
                if (end - v) * way < coarse / 2: v = end
                q.append(v)
            out = q[::-1] + out if way < 0 else out + q
        return [round(float(v), 1) for v in out]
    return run(-975.3, 236, 520, 1796.7, 4.3), run(1368., 1984, 2440, 3216.7, 4.6)


def ground(html, block=False):
    """Height above the sea at points (x, z) round the two hills, or the summit block alone."""
    slopes = city.bare_ground(city.older_homes(html))
    tiles = terrain_tiles()
    g = 8; X, Z = np.meshgrid(np.arange(-1100, 3200, g), np.arange(-2100, 3700, g))
    ease = lambda v: (lambda t: t * t * (3 - 2 * t))(np.clip(v, 0, 1))
    low = slopes(X, Z); high = tiles(X, Z)
    a = low + (high - low) * ease((np.maximum(low, high) - 380) / 80)
    a = gaussian_filter(a, 1)
    print('top of the open models', round(a.max()), 'm')
    fine = summit(X, Z, a)
    if block: return fine
    return lambda x, z: fine(x, z, map_coordinates(a, [(z + 2100) / g, (x + 1100) / g], order=1, mode='nearest'))


def main():
    html = open(gp.GAME, encoding='utf8').read()
    block = 'summit' in sys.argv
    height = ground(html, block)

    at = re.search(r'"D": ?(?=\[\[)', html).end()
    D, end = json.JSONDecoder().raw_decode(html, at)
    for a, b, c, d in [] if block else PATCHES:
        r, q = np.mgrid[a:b, c:d]
        h = np.maximum(18, height((q - 126) * 92400 / 3600, (r - 447.6) * 110920 / 3600)).round(1)
        for j in range(a, b): D[j][c:d] = [int(v) if v == int(v) else float(v) for v in h[j - a]]
    if not block: html = html[:at] + json.dumps(D, separators=(',', ':')) + html[end:]

    peak = re.search(r'^const PEAK=(\{.*\})', html, re.M)
    P = json.loads(peak.group(1))
    before = np.frombuffer(base64.b64decode(P['h']), '<u2').reshape(len(P['zs']), len(P['xs'])) / 50 - 40
    before = RegularGridInterpolator((P['zs'], P['xs']), before, bounds_error=False, fill_value=None)
    P['xs'], P['zs'] = steps()
    X, Z = np.meshgrid(P['xs'], P['zs'])
    old = before((Z, X)); H = height(X, Z, old + 5.9, 75) - 5.9 if block else height(X, Z) - 5.9
    t = np.clip(old / 8, 0, 1); H = old + (H - old) * t  # the shore keeps its shape, which runs under the sea
    P['h'] = base64.b64encode(((H + 40) * 50).round().clip(0, 65535).astype('<u2').tobytes()).decode()
    html = html[:peak.start(1)] + json.dumps(P, separators=(',', ':')) + html[peak.end(1):]
    open(gp.GAME, 'w', encoding='utf8').write(html)
    dif = np.abs(H - old)
    print('Lion\'s Head: half of points moved less than', np.percentile(dif, 50).round(1), 'm, 90% less than', np.percentile(dif, 90).round(1), 'm')
    k = np.unravel_index(H.argmax(), H.shape); print('top at', X[k], Z[k])


if __name__ == '__main__': main()
