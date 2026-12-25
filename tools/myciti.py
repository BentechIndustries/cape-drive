"""Writes city/myciti-stops.js: the MyCiTi bus stops as x, z, name and 1 where there is a shelter.

Source: Overture Maps (OpenStreetMap contributors, ODbL), read without a key. The release is that of tools/green_point.py.
Run it from the repository's folder: python tools/myciti.py. city/myciti.js draws the stops and has the buses call at them.
"""
import json, os, re
import pyarrow.compute as pc, pyarrow.dataset as ds, pyarrow.fs as fs
import shapely
import green_point as gp

BBOX = (18.36, -34.0, 18.49, -33.89)
OUT = os.path.join(os.path.dirname(gp.GAME), 'city', 'myciti-stops.js')


def main():
    opt = {'proxy_options': os.environ['HTTPS_PROXY']} if os.environ.get('HTTPS_PROXY') else {}
    if os.environ.get('SSL_CERT_FILE'):
        opt['tls_ca_file_path'] = os.environ['SSL_CERT_FILE']
    f = pc.field
    rows = ds.dataset(f'overturemaps-us-west-2/release/{gp.RELEASE}/theme=base/type=infrastructure/',
                      filesystem=fs.S3FileSystem(anonymous=True, region='us-west-2', **opt), format='parquet').to_table(
        columns=['geometry', 'class', 'names', 'source_tags'],
        filter=(f('bbox', 'xmin') < BBOX[2]) & (f('bbox', 'xmax') > BBOX[0]) & (f('bbox', 'ymin') < BBOX[3]) & (f('bbox', 'ymax') > BBOX[1])
        & (f('class') == 'bus_stop')).to_pylist()
    out = []
    for r in rows:
        tags = dict(r['source_tags'] or [])
        if not re.search('my ?cit[iy]', tags.get('operator', '') + ' ' + tags.get('network', ''), re.I) and tags.get('network') != 'Cape Town IRT':
            continue
        p = gp.world(shapely.from_wkb(r['geometry'])).centroid
        out.append([round(p.x, 1), round(p.y, 1), (r['names'] or {}).get('primary') or '', int(tags.get('shelter') == 'yes')])
    out.sort()
    with open(OUT, 'w', encoding='utf-8') as g:
        g.write('// MyCiTi bus stops: x, z, name, and 1 for a shelter. Made by tools/myciti.py from Overture Maps (OpenStreetMap contributors, ODbL).\n')
        g.write('CITY.myciti=' + json.dumps(out, separators=(',', ':'), ensure_ascii=False) + '\n')
    print(len(out), 'stops')


if __name__ == '__main__':
    main()
