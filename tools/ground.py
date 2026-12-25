"""How the ground of the island looks from above: city/ground.js, which city/terrain.js lays over the open slopes.

    pip install rasterio numpy pillow shapely scipy
    python tools/ground.py

One Sentinel-2 scene (https://registry.opendata.aws/sentinel-2-l2a-cogs/), cut to the grid of the ground, one pixel for each of its points. Along the
shore that tools/island.py draws through the suburbs, grass, sand and rock are painted over the houses that stand there.
Contains modified Copernicus Sentinel data 2026.
"""
import base64, io, os
import numpy as np, rasterio, shapely
from PIL import Image
from rasterio.transform import Affine
from rasterio.warp import Resampling, reproject
from scipy.ndimage import gaussian_filter
import city, island

SCENE = '34/H/BH/2026/12/S2B_34HBH_20261225_0_L2A'  # 25 December 2026
OUT = os.path.join(city.OUT, 'ground.js')  # a page opened from a disk may not read a picture file into the graphics card, so it is packed in a script


def picture():
    c = island.HC; x0, z0 = island.HX - c / 2, island.HZ - c / 2
    to = Affine(c / 92400, 0, 18.385 + x0 / 92400, 0, -c / 110920, -33.916 - z0 / 110920)
    a = np.zeros((3, island.HN, island.HW), 'u1')
    with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR'), rasterio.open(f'https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/{SCENE}/TCI.tif') as d:
        for b in range(3): reproject(rasterio.band(d, b + 1), a[b], dst_transform=to, dst_crs='EPSG:4326', resampling=Resampling.average)
    return a.transpose(1, 2, 0).astype('f4') / 255


if __name__ == '__main__':
    p = picture(); X, Z = np.meshgrid(island.HX + island.HC * np.arange(island.HW), island.HZ + island.HC * np.arange(island.HN)); P = shapely.points(X, Z)
    cut = shapely.LineString(island.shore()); shapely.prepare(cut); d = shapely.distance(cut, P)
    main, isles = island.outline(); land = shapely.union_all([main, *isles]); shapely.prepare(land); dry = shapely.contains(land, P)
    rng = np.random.default_rng(3); n = gaussian_filter(rng.standard_normal(d.shape), 3); n /= n.std(); d = d + n * 9
    grass, sand = np.array([.27, .30, .15]), np.array([.62, .55, .42])
    t = np.clip((125 - d) / 20, 0, 1)[..., None] * dry[..., None]; p = p * (1 - t) + grass * (1 + .12 * n[..., None]) * t
    t = np.clip((78 - d) / 16, 0, 1)[..., None]; p = p * (1 - t) + sand * (1 + .06 * n[..., None]) * t
    sea = ~dry & (d > 60); p[sea] = np.array([.05, .16, .19]) * .5 + p[sea] * .5
    file = io.BytesIO(); Image.fromarray((np.clip(p, 0, 1) * 255).astype('u1')).save(file, 'WEBP', quality=80, method=6)
    open(OUT, 'w').write('CITY.groundPhoto="data:image/webp;base64,' + base64.b64encode(file.getvalue()).decode() + '"\n')
    print(OUT, os.path.getsize(OUT) // 1000, 'KB')
