"""Heights of Signal Hill and Lion's Head in index.html, from open elevation data only.

Writes two tables:
  D     the older one arc second elevation table. The part round Signal Hill and Lion's Head is replaced. The rest
        is AWS Terrain Tiles, untouched. Ground under 18 m stays level, as the game solves it from the shore.
  PEAK  the finer table of Lion's Head. Only its heights change, not its grid or its colours.

Sources: Copernicus GLO-30 (less the height of the buildings) for the slopes, AWS Terrain Tiles for the summit block.
Both blur the summit by some 50 m, so the block is a modelled dome with steep sides, up to the surveyed 669 m. Its
place and height are real, its exact shape is an estimate.

    pip install numpy scipy shapely rasterio pillow pyarrow
    python tools/hills.py && python tools/city.py join
"""
import base64, io, json, math, os, re, urllib.request

import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates
from shapely import Polygon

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


def ground(html):
    """Height above the sea at points (x, z) round the two hills."""
    older = json.JSONDecoder().raw_decode(html, html.index('{"B":[[') + 5)[0] + city.table(html, 'GP')['B']
    slopes = city.bare_ground([(Polygon(b[2]).buffer(0), (b[0] or 3) * 3.4 + 1) for b in older if len(b[2]) > 2])
    tiles = terrain_tiles()
    g = 8; X, Z = np.meshgrid(np.arange(-1100, 3200, g), np.arange(-2100, 3700, g))
    ease = lambda v: (lambda t: t * t * (3 - 2 * t))(np.clip(v, 0, 1))
    low = slopes(X, Z); high = tiles(X, Z)
    a = low + (high - low) * ease((np.maximum(low, high) - 380) / 80)
    a = gaussian_filter(a, 1)
    # the summit block: a steep dome with a blunt top, at the published 33°56'06"S 18°23'20"E
    x0, z0 = 359, 2107
    turn = np.arctan2(Z - z0, X - x0); edge = 1 + .09 * np.sin(3 * turn + 1) + .06 * np.sin(5 * turn + 4)
    q = np.hypot((X - x0) / 88, (Z - z0) / 118) / edge
    dome = SUMMIT - 105 * q ** 2.5
    print('top of the open models', round(a.max()), 'm')
    a = np.where(q < 1.6, np.logaddexp(a / 6, dome / 6) * 6, a); a = np.minimum(a, SUMMIT)
    return lambda x, z: map_coordinates(a, [(z + 2100) / g, (x + 1100) / g], order=1, mode='nearest')


def main():
    html = open(gp.GAME, encoding='utf8').read()
    height = ground(html)

    at = re.search(r'"D": ?(?=\[\[)', html).end()
    D, end = json.JSONDecoder().raw_decode(html, at)
    for a, b, c, d in PATCHES:
        r, q = np.mgrid[a:b, c:d]
        h = np.maximum(18, height((q - 126) * 92400 / 3600, (r - 447.6) * 110920 / 3600)).round(1)
        for j in range(a, b): D[j][c:d] = [int(v) if v == int(v) else float(v) for v in h[j - a]]
    html = html[:at] + json.dumps(D, separators=(',', ':')) + html[end:]

    peak = re.search(r'^const PEAK=(\{.*\})', html, re.M)
    P = json.loads(peak.group(1))
    X, Z = np.meshgrid(P['xs'], P['zs'])
    H = height(X, Z) - 5.9
    old = np.frombuffer(base64.b64decode(P['h']), '<u2').reshape(H.shape) / 50 - 40
    t = np.clip(old / 8, 0, 1); H = old + (H - old) * t  # the shore keeps its shape, which runs under the sea
    P['h'] = base64.b64encode(((H + 40) * 50).round().clip(0, 65535).astype('<u2').tobytes()).decode()
    html = html[:peak.start(1)] + json.dumps(P, separators=(',', ':')) + html[peak.end(1):]
    open(gp.GAME, 'w', encoding='utf8').write(html)
    dif = np.abs(H - old)
    print('Lion\'s Head: half of points moved less than', np.percentile(dif, 50).round(1), 'm, 90% less than', np.percentile(dif, 90).round(1), 'm')
    k = np.unravel_index(H.argmax(), H.shape); print('top at', X[k], Z[k])


if __name__ == '__main__': main()
