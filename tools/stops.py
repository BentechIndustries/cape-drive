"""Write city/stops-data.js: the stop signs, give way signs and traffic lights that are already mapped.

    pip install pyarrow shapely
    python tools/stops.py

Source: Overture Maps (OpenStreetMap contributors, ODbL), read without a key. city/stops.js puts a stop where one is
mapped, and works out the rest by rule. The box is wider than the map, so that an area added later finds its own here.
"""
import os
import pyarrow.compute as pc, pyarrow.dataset as ds, pyarrow.fs as fs
from shapely import wkb
from green_point import RELEASE

BOX = (18.30, -34.20, 18.53, -33.88)  # west, south, east, north
KINDS = {'stop': 'stop', 'give_way': 'yields', 'traffic_signals': 'lights'}
HERE = os.path.dirname(os.path.abspath(__file__))

proxy = os.environ.get('HTTPS_PROXY')
ca = os.environ.get('AWS_CA_BUNDLE') or os.environ.get('SSL_CERT_FILE')
s3 = fs.S3FileSystem(anonymous=True, region='us-west-2', **({'proxy_options': proxy} if proxy else {}), **({'tls_ca_file_path': ca} if ca else {}))
west, south, east, north = BOX
rows = ds.dataset(f'overturemaps-us-west-2/release/{RELEASE}/theme=base/type=infrastructure/', filesystem=s3, format='parquet').to_table(
    columns=['class', 'geometry', 'source_tags'],
    filter=pc.field('class').isin(list(KINDS)) & (pc.field('bbox', 'xmin') > west) & (pc.field('bbox', 'xmin') < east)
    & (pc.field('bbox', 'ymin') > south) & (pc.field('bbox', 'ymin') < north)).to_pylist()

out = {k: set() for k in ('stop', 'all', 'yields', 'lights')}
for row in rows:
    tags, g = dict(row['source_tags'] or []), wkb.loads(row['geometry'])
    if g.geom_type != 'Point' or tags.get('traffic_signals') == 'pedestrian_crossing':
        continue
    kind = 'all' if row['class'] == 'stop' and tags.get('stop') == 'all' else KINDS[row['class']]
    # game metres: east and south of 18.385 E, 33.916 S
    out[kind].add((round((g.x - 18.385) * 92400), round(-(g.y + 33.916) * 110920)))
with open(os.path.join(HERE, '..', 'city', 'stops-data.js'), 'w') as f:
    f.write('// Made by tools/stops.py from Overture Maps (OpenStreetMap contributors, ODbL): x, z, x, z ... in game metres\nCITY.mappedStops={\n')
    f.write(',\n'.join(f'{k}:[{",".join(f"{x},{z}" for x, z in sorted(v))}]' for k, v in out.items()) + '}\n')
print({k: len(v) for k, v in out.items()})
