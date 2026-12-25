"""The hiking paths on Lion's Head, written to city/trail.js.

    pip install pyarrow shapely numpy rasterio
    python tools/trail.py

Lines come from Overture Maps (OpenStreetMap contributors, ODbL): every path, track and flight of steps on the mountain
outside the city squares. city/lions-head.js drapes them over the ground and builds what stands beside them.
"""
import json, os

import numpy as np
from shapely import LineString, box
from shapely.geometry import shape

import green_point as gp

gp.BBOX = (18.375, -33.947, 18.409, -33.912)
gp.CACHE = os.environ.get('TRAIL_CACHE', '/tmp/trail')
AREA = box(-700, 1480, 1010, 2960)

rows = []
for r in gp.fetch('transportation', 'segment'):
    if r.get('class') not in ('path', 'track', 'steps'):
        continue
    for line in gp.lines(gp.world(shape(r['g'])).intersection(AREA)):
        if line.length > 5:
            rows.append([r['class'], gp.pts(line.simplify(.3).coords)])
rows.sort(key=lambda r: (r[0], -LineString(r[1]).length))
with open(os.path.join(gp.HERE, '..', 'city', 'trail.js'), 'w') as f:
    f.write('// Paths on Lion\'s Head as kind and x, z points. Made by tools/trail.py from Overture Maps (OpenStreetMap contributors, ODbL).\n')
    f.write('CITY.trail=' + json.dumps(rows, separators=(',', ':')) + '\n')
print(len(rows), 'lines,', round(sum(LineString(r[1]).length for r in rows)), 'm')
