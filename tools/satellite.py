"""The satellite pictures of the start screen and for choosing a suburb there.

    pip install rasterio numpy pillow pyproj opencv-python-headless
    node tools/satellite_map.js /tmp/satellite_map.json
    python tools/satellite.py /tmp/satellite_map.json

    city/satellite.webp         the whole city, 10 m a pixel
    city/satellite-sharp.webp   the game's part of it, 4 m a pixel, not used on phones
    city/near/<suburb>.webp     1.4 km around the start in each suburb, 1.5 m a pixel

Colours are those of one Sentinel-2 scene, 10 m a pixel (https://registry.opendata.aws/sentinel-2-l2a-cogs/). SCENE is a
day without a cloud over the city. Finer detail comes from Satellogic EarthView, 1 m a pixel, CC BY 4.0
(https://registry.opendata.aws/satellogic-earthview/), taken on 21 October 2022. It reaches from Green Point and Camps Bay to
Woodstock. Past its edge, along the coast and from Salt River to Claremont, the detail is drawn from the game's own
map: roofs, streets, trees and their shadows are made lighter and darker than what the Sentinel picture has there.

Everything is turned to the game's axes: metres east and south of 18.385 E, 33.916 S. If BOX or SHARP changes, so must
the ones in city/chooser.js.
"""
import concurrent.futures, json, os, re, sys, urllib.parse, urllib.request
import cv2, numpy as np, pyproj, rasterio
from PIL import Image
from rasterio.io import MemoryFile
from rasterio.transform import Affine
from rasterio.warp import reproject, Resampling

SCENE = '34/H/BH/2026/12/S2B_34HBH_20261225_0_L2A'  # 25 December 2026
SENTINEL = 'https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs'
FINE, PASS = 'https://satellogic-earthview.s3.us-west-2.amazonaws.com', '20221021_130131'
BOX = (-7500, -8000, 14500, 13000)  # west, north, east, south, in game metres
SHARP = (-2400, -3300, 9600, 8300)
S = 1.5  # metres a pixel while working
X0, Z0, X1, Z1 = SHARP
W, H = int((X1 - X0) / S), int((Z1 - Z0) / S)
SOFT = 6 / S  # detail finer than this is what Sentinel lacks
OUT = os.path.join(os.path.dirname(__file__), '..', 'city')


def blur(a, s):
    return cv2.GaussianBlur(a, (0, 0), s)


def fine_only(a):
    return a - blur(a, SOFT)


def grid(x0, z0, step):
    return Affine(step / 92400, 0, 18.385 + x0 / 92400, 0, -step / 110920, -33.916 - z0 / 110920)


def sentinel():
    a = np.zeros((3, (BOX[3] - BOX[1]) // 10, (BOX[2] - BOX[0]) // 10), 'f4')
    with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR'):
        for i, band in enumerate(['B04', 'B03', 'B02']):
            with rasterio.open(f'{SENTINEL}/{SCENE}/{band}.tif') as d:
                reproject(rasterio.band(d, 1), a[i], dst_transform=grid(BOX[0], BOX[1], 10), dst_crs='EPSG:4326', resampling=Resampling.cubic)
    return a.transpose(1, 2, 0)


def get(url):
    for again in range(3):
        try:
            return urllib.request.urlopen(url, timeout=60).read()
        except OSError:
            if again == 2:
                raise


def listing(prefix, delimiter=''):
    found, token = [], None
    while True:
        s = get(f'{FINE}/?list-type=2&delimiter={delimiter}&prefix={urllib.parse.quote(prefix)}' + (f'&continuation-token={urllib.parse.quote(token)}' if token else '')).decode()
        found += re.findall(r'<Prefix>([^<]+)</Prefix></CommonPrefixes>' if delimiter else r'<Key>([^<]+)</Key>', s)
        token = re.search(r'<NextContinuationToken>([^<]+)', s)
        if not token:
            return found
        token = token.group(1)


def satellogic():
    """Brightness on the working grid, 0 where the pass did not reach. Tiles are 384 m squares named by their north-west corner."""
    to_deg = pyproj.Transformer.from_crs(32734, 4326, always_xy=True)
    def inside(p):
        e, n = map(int, re.search(r'region=(\d+)_(\d+)', p).groups())
        lon, lat = to_deg.transform(e + 192, n - 192)
        x, z = (lon - 18.385) * 92400, (-33.916 - lat) * 110920
        return X0 - 400 < x < X1 + 400 and Z0 - 400 < z < Z1 + 400
    with concurrent.futures.ThreadPoolExecutor(24) as pool:
        regions = [p for r in pool.map(lambda i: listing(f'data/tif/zone=34S/region={i}', '/'), range(25, 28)) for p in r if inside(p)]
        keys = [k for r in pool.map(listing, regions) for k in r if PASS in k and k.endswith('TOA.tif')]
        files = list(pool.map(lambda k: get(f'{FINE}/{k}'), keys))
    at = [tuple(map(int, re.search(r'34S_(\d+)_(\d+)', k).groups())) for k in keys]
    west, north = min(e for e, _ in at), max(n for _, n in at)
    m = np.zeros((north - min(n for _, n in at) + 384, max(e for e, _ in at) - west + 384), 'f4')
    for (e, n), data in zip(at, files):
        with MemoryFile(data) as f, f.open() as d:
            a = d.read([1, 2, 3]).astype('f4')
        s = np.where((a == 0).any(0), 0, a.sum(0))
        part = m[north - n:north - n + 384, e - west:e - west + 384]
        np.copyto(part, s, where=s > 0)
    out = np.zeros((H, W), 'f4')
    reproject(m, out, src_transform=Affine(1, 0, west, 0, -1, north), src_crs='EPSG:32734', dst_transform=grid(X0, Z0, S), dst_crs='EPSG:4326', src_nodata=0, dst_nodata=0, resampling=Resampling.bilinear)
    return out


def shifts(points, reach):
    """A smooth field of shifts from single ones: x, z, right, down, weight."""
    p = np.array(points)
    y, x = np.mgrid[0:H // 100 + 2, 0:W // 100 + 2] * 100.
    w = np.exp(-((x[..., None] - p[:, 0]) ** 2 + (y[..., None] - p[:, 1]) ** 2) / 2 / reach ** 2) * p[:, 4]
    mid = np.median(p[:, 2:4], 0)
    small = [((w * p[:, k]).sum(-1) + 1e-3 * mid[k - 2]) / (w.sum(-1) + 1e-3) for k in (2, 3)]
    yy, xx = np.mgrid[0:H, 0:W].astype('f4')
    dx, dy = [cv2.remap(q.astype('f4'), xx / 100, yy / 100, cv2.INTER_LINEAR) for q in small]
    return xx - dx, yy - dy


def near_middle(points, most):
    p = np.array(points)
    return p[np.hypot(*(p[:, 2:4] - np.median(p[:, 2:4], 0)).T) < most]


def line_up(a, colour):
    """Shift the fine picture onto the Sentinel one, 900 m square by square."""
    n, ok = 600, (a > 0).astype('f4')
    log = blur(np.log(np.where(a > 0, a, 1)) * ok, SOFT) / np.maximum(blur(ok, SOFT), 1e-3)
    light, found, window = np.log(colour.sum(2)), [], cv2.createHanningWindow((n // 2, n // 2), cv2.CV_32F)
    for i in range(0, H - n, n // 2):
        for j in range(0, W - n, n // 2):
            if ok[i:i + n, j:j + n].mean() < .98:
                continue
            p, q = log[i:i + n:2, j:j + n:2], light[i:i + n:2, j:j + n:2]
            (dx, dy), sure = cv2.phaseCorrelate(p - blur(p, 20), q - blur(q, 20), window)
            if sure > .12 and max(abs(dx), abs(dy)) < 20:
                found.append((j + n / 2, i + n / 2, dx * 2, dy * 2, sure))
    return cv2.remap(a, *shifts(near_middle(found, 14 / S), 500), cv2.INTER_LINEAR)


def drawn(world):
    """Detail from the game's map, with the sun in the north-west as in the fine picture."""
    rng = np.random.default_rng(3)
    at = lambda p: np.round((np.float32(p) - [X0, Z0]) / S * 16).astype('i4')
    roof, shade, tone, side, road, tree, under = [np.zeros((H, W), 'f4') for _ in range(7)]
    fill = lambda m, p, v: cv2.fillPoly(m, [at(p)], float(v), 8, 4)
    for w, p in world['streets']:
        cv2.polylines(road, [at(p)], False, 1., max(1, round(w / S)), 8, 4)
    for storeys, p in world['buildings']:
        for k in np.arange(0, min(storeys, 40) * 2.9, 1.5):
            fill(shade, np.float32(p) + [k * .75, k * .65], 1)
    for storeys, p in world['buildings']:
        p = np.float32(p)
        fill(roof, p, 1)
        fill(tone, p, rng.normal())
        if len(p) < 16 and cv2.contourArea(p) < 900:  # a house: one slope of the roof lies in the sun
            middle, (a, b), r = cv2.minAreaRect(p)
            r = np.radians(r)
            along = np.array([np.cos(r), np.sin(r)]) if a > b else np.array([-np.sin(r), np.cos(r)])
            across = np.array([-along[1], along[0]])
            if across @ [-.75, -.65] < 0:
                across = -across
            c = np.array(middle)
            half = cv2.intersectConvexConvex(cv2.convexHull(p), np.float32([c - along * 60, c + along * 60, c + along * 60 + across * 60, c - along * 60 + across * 60]))[1]
            fill(side, p, -1)
            if half is not None and len(half) > 2:
                fill(side, half[:, 0], 1)
    for x, z, h, r in world['trees']:
        x, z, r, d = int((x - X0) / S * 16), int((z - Z0) / S * 16), int(max(1.2, min(r, 16) * .5) / S * 16), int(h * .4 / S * 16)
        cv2.circle(under, (x + d, z + d), r, 1., -1, 8, 4)
        cv2.circle(tree, (x, z), r, 1., -1, 8, 4)
    shade *= 1 - roof
    tree *= 1 - roof * .7
    under *= (1 - tree) * (1 - roof)
    road *= (1 - roof) * (1 - tree)
    out = sum(k * fine_only(blur(m, .6)) for k, m in [(.26, roof), (-.42, shade), (-.34, tree), (-.25, under), (-.16, road), (.2, side * roof), (.16, tone * roof)])
    return out, fine_only(blur(rng.normal(0, 1, (H, W)).astype('f4'), .7)) * .06


def detail(a, colour, map_):
    """How much brighter or darker than Sentinel each pixel is, from the fine picture, and how far to trust it."""
    dark = np.percentile(a[a > 300][::97], .3)  # haze
    a = np.where(a > 300, np.maximum(a - dark * .97, dark * .02) + 300, 0).astype('f4')
    ok = cv2.erode((a > 300).astype('u1'), np.ones((3, 3)))
    log = np.log(np.where(a > 0, a, 1)).astype('f4')
    log = np.where(ok > 0, log, np.median(log[ok > 0][::50]))
    trust = np.clip(cv2.distanceTransform(cv2.copyMakeBorder(ok, 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=0), cv2.DIST_L2, 5)[1:-1, 1:-1] / (200 / S), 0, 1)
    # line it up once more, with the outlines of the map, which are sharper
    n, found, window = 512, [], cv2.createHanningWindow((512, 512), cv2.CV_32F)
    p, q = blur(np.clip(fine_only(log), -.6, .6), 1.2), blur(map_, 1.2)
    for i in range(0, H - n, n // 2):
        for j in range(0, W - n, n // 2):
            u, v = p[i:i + n, j:j + n], q[i:i + n, j:j + n]
            if ok[i:i + n, j:j + n].mean() < .95 or v.std() < .03:
                continue
            r = np.fft.fftshift(np.fft.irfft2(np.fft.rfft2(v * window) * np.conj(np.fft.rfft2(u * window))))[n // 2 - 14:n // 2 + 15, n // 2 - 14:n // 2 + 15]
            sure = (r.max() - r.mean()) / r.std()
            if sure > 4.2:
                found.append((j + n / 2, i + n / 2, r.argmax() % 29 - 14, r.argmax() // 29 - 14, sure))
    to = shifts(near_middle(found, 5), 700)
    log, trust = cv2.remap(log, *to, cv2.INTER_LINEAR), cv2.remap(trust, *to, cv2.INTER_LINEAR)
    more = log * 1.05 - blur(np.log(colour.sum(2)), 1.)
    return np.clip(more - blur(more, 55 / S), -1.6, 1.6), trust


def tone(v):
    """Reflectance to screen. Bright roofs keep some drawing."""
    v = np.maximum(v + 40, 0) / 3300 * 1.12
    v = np.clip(np.where(v < .6, v, .6 + .4 * np.tanh((v - .6) / .55)), 0, 1) ** .7
    grey = v.mean(-1, keepdims=True)
    return (np.clip(grey + (v - grey) * 1.18, 0, 1) * 255).astype('u1')


def save(p, name, quality, edge=0):
    if edge:  # fade out, to lie on the coarser picture without a seam
        x, y = [np.minimum(np.arange(n), np.arange(n)[::-1]) / edge for n in (p.shape[1], p.shape[0])]
        a = np.clip(np.minimum.outer(y, x), 0, 1)
        p = np.dstack([p, (a * a * (3 - 2 * a) * 255).astype('u1')])
    path = os.path.join(OUT, name)
    Image.fromarray(p).save(path, quality=quality, method=6)
    print(name, os.path.getsize(path) // 1000, 'KB')


if __name__ == '__main__':
    world = json.load(open(sys.argv[1]))
    coarse = sentinel()
    save(tone(coarse), 'satellite.webp', 72)
    m = np.float32([[10 / S, 0, (BOX[0] - X0 + 5) / S - .5], [0, 10 / S, (BOX[1] - Z0 + 5) / S - .5]])
    colour = np.maximum(cv2.warpAffine(coarse, m, (W, H), flags=cv2.INTER_CUBIC), 20)
    map_, grain = drawn(world)
    more, trust = detail(line_up(satellogic(), colour), colour, map_)
    more = trust * more + (1 - trust) * (map_ + grain) * .9

    def view(x, z, w, h, step):
        i, j = round((z - Z0) / S), round((x - X0) / S)
        part = np.s_[i:i + int(h / S), j:j + int(w / S)]
        d, c = more[part], np.maximum(colour[part], 90)
        light, c = c.sum(2, keepdims=True), blur(c, 2.)
        c = c / c.sum(2, keepdims=True) * light
        grey = c.mean(2, keepdims=True)
        c = grey + (c - grey) * np.exp(-1.4 * np.clip(d, 0, 1))[..., None]  # no loud colours where a shadow is lit up
        return cv2.resize(tone(c * np.exp(np.clip(d, -1.5, 1.3))[..., None]), (int(w / step), int(h / step)), interpolation=cv2.INTER_AREA)

    save(view(X0, Z0, X1 - X0, Z1 - Z0, 4), 'satellite-sharp.webp', 78, 60)
    os.makedirs(os.path.join(OUT, 'near'), exist_ok=True)
    for name, x, z in world['starts']:
        save(view(round(x) - 700, round(z) - 700, 1400, 1400, S), f"near/{name.lower().replace('&', '').replace(' ', '-')}.webp", 72, 100)
