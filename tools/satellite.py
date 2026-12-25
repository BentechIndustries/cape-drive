"""The satellite picture for choosing a suburb on the start screen: city/satellite.webp.

    pip install rasterio numpy pillow
    python tools/satellite.py

It is one Sentinel-2 scene in true colour, 10 m a pixel, from the open archive on AWS
(https://registry.opendata.aws/sentinel-2-l2a-cogs/), turned to the game's axes: metres east and south of
18.385 E, 33.916 S. SCENE is a day without a cloud over the city. If the BOX changes, so must BOX in city/chooser.js.
"""
import os
import numpy as np, rasterio
from rasterio.transform import Affine
from rasterio.warp import reproject, Resampling
from PIL import Image

SCENE = '34/H/BH/2026/12/S2B_34HBH_20261225_0_L2A'  # 25 December 2026
BOX = (-7500, -8000, 14500, 13000)  # west, north, east, south, in game metres
STEP = 10
OUT = os.path.join(os.path.dirname(__file__), '..', 'city', 'satellite.webp')


def picture():
    x0, z0, x1, z1 = BOX
    w, h = (x1 - x0) // STEP, (z1 - z0) // STEP
    to = Affine(STEP / 92400, 0, 18.385 + x0 / 92400, 0, -STEP / 110920, -33.916 - z0 / 110920)
    a = np.zeros((3, h, w), 'u1')
    with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR'), rasterio.open(f'https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/{SCENE}/TCI.tif') as d:
        for b in range(3):
            reproject(rasterio.band(d, b + 1), a[b], dst_transform=to, dst_crs='EPSG:4326', resampling=Resampling.cubic)
    return a.transpose(1, 2, 0)


if __name__ == '__main__':
    p = picture().astype('f4') / 255
    p = np.clip(p * 1.12, 0, 1) ** .82  # the shadows of the mountain are nearly black otherwise
    Image.fromarray((p * 255).astype('u1')).save(OUT, quality=72, method=6)
    print(OUT, os.path.getsize(OUT) // 1000, 'KB')
