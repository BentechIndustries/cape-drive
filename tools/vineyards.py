"""The vineyards of Constantia: writes city/vineyards-data.js, which city/vineyards.js plants.

Outlines are from OpenStreetMap (vineyards in the land_use table of Overture Maps). The map does not tell which way the rows
run. They nearly always follow the longest straight edges of a block, so that is where they are taken from.
    CITY_CACHE=... python3 tools/vineyards.py
"""
import json
import math
from pathlib import Path

import numpy as np
from shapely.geometry import Polygon

import city

AREA = 'constantia'


def rows(p):
    """The way the rows of a block run, in degrees from east towards south."""
    d = np.diff(np.array(p.simplify(3).exterior.coords), axis=0)
    long = np.hypot(*d.T); way = np.degrees(np.arctan2(d[:, 1], d[:, 0])) % 180
    off = lambda t: (way - t + 90) % 180 - 90
    best = max(range(0, 180, 2), key=lambda t: (long * np.clip(1 - np.abs(off(t)) / 8, 0, 1)).sum())
    near = np.where(np.abs(off(best)) < 8, long, 0)
    return (best + (near * off(best)).sum() / max(1e-6, near.sum())) % 180


def main():
    ring = city.ring_of(AREA); out = []
    for x in city.load()['land_use']:
        if x['class'] != 'vineyard': continue
        for p in city.polys(x['w'].buffer(0).intersection(ring)):
            p = p.buffer(-1.5).simplify(.8)
            for q in city.polys(p):
                if q.area < 300: continue
                q = Polygon(q.exterior)
                out.append([round(math.radians(rows(q)), 3), [round(v * 2) for c in q.exterior.coords[:-1] for v in c]])
    out.sort(key=lambda r: r[1][:2])
    text = '// The blocks of vines in Constantia: which way the rows run, and the outline in half metres. Made by tools/vineyards.py from\n// OpenStreetMap, © OpenStreetMap contributors, ODbL.\nCITY.vineyards=' + json.dumps(out, separators=(',', ':')) + '\n'
    Path('city/vineyards-data.js').write_text(text)
    print(len(out), 'blocks', round(len(text) / 1000, 1), 'kB')


if __name__ == '__main__':
    main()
