"""Write city/lanes-data.js: how many lanes the streets have, and which way each lane leads at a junction.

    python3 tools/osm_tags.py     # first, for a new area: what OpenStreetMap knows about its streets
    pip install shapely
    python3 tools/lanes.py [street-facts.json ...]

Source: OpenStreetMap contributors (ODbL), the tags lanes, turn:lanes and lane_markings. city/lanes.js paints the lines and
arrows from it. It covers everything in the file it reads, so a street that is built later finds its lanes here. Streets
that are not in it, or say nothing about lanes, get as many as fit in their width.

Each row is [lanes along the line, lanes against it, kind, arrows along, arrows against, x, z, dx, dz, ...] in decimetres.
kind: 1 where cars are parked along the street (as in tools/city.py), 2 for motorways, 0 for the rest. Arrows have one digit
for each lane, from left to right for those who drive in it: 1 left, 2 straight on, 4 right, or their sum; 0 is a lane
without an arrow, 8 and 9 one that ends and leads over to the left or right.
"""
import collections, json, math, os, sys
from shapely import LineString

HERE = os.path.dirname(os.path.abspath(__file__))
CACHE = os.environ.get('CITY_CACHE', '/tmp/city')
MAIN = {'motorway', 'trunk', 'primary', 'secondary', 'tertiary'}
HOMES = {'residential', 'unclassified', 'living_street'}
KIND = {'motorway': 2, 'trunk': 2, 'tertiary': 1, **{k: 1 for k in HOMES}}
WAYS = {'left': 1, 'slight_left': 1, 'sharp_left': 1, 'through': 2, 'right': 4, 'slight_right': 4, 'sharp_right': 4, 'merge_to_left': 8, 'merge_to_right': 9}


def count(t, k):
    v = t.get(k, ''); return int(v) if v.isdigit() else 0


def arrows(v):
    """One digit for each lane, or nothing if no lane has an arrow."""
    if not v: return ''
    out = ''
    for lane in v.split('|'):
        ways = [WAYS[k] for k in lane.split(';') if k in WAYS]
        out += str(next((k for k in ways if k > 7), sum(set(ways))))
    return out if out.strip('0') else ''


def lanes(kind, t):
    """Lanes along and against the line, their arrows, and whether the line has to be turned round. None if there is nothing to tell."""
    n, back = count(t, 'lanes'), t.get('oneway') == '-1'
    if t.get('lane_markings') == 'no' and kind in MAIN: n = 1 if t.get('oneway') in ('yes', '-1') else 2
    if t.get('oneway') in ('yes', '-1') or t.get('junction') in ('roundabout', 'circular'):
        a = arrows(t.get('turn:lanes') or t.get('turn:lanes:backward' if back else 'turn:lanes:forward'))
        if a and len(a) != n: n = len(a) if not n else n; a = a if len(a) == n else ''
        return (n, 0, a, '', back) if n and (a or n > 1 or kind in MAIN) else None
    a, b = arrows(t.get('turn:lanes:forward')), arrows(t.get('turn:lanes:backward'))
    f, g = count(t, 'lanes:forward') or len(a), count(t, 'lanes:backward') or len(b)
    if n and f and not g: g = n - f
    if n and g and not f: f = n - g
    if not f or not g:
        if not n or n % 2: return None  # which side has the odd one is not known
        f = g = n // 2
    if f + g < 3 and not a and not b: return None
    return f, g, a if len(a) == f else '', b if len(b) == g else '', False


def main(files):
    rows = {}
    for f in files:
        for kind, t, p, way in json.load(open(f, encoding='utf8')):
            if kind not in MAIN | HOMES or len(p) < 2: continue
            l = lanes(kind, t)
            if not l: continue
            p = [tuple(q) for q in (p[::-1] if l[4] else p)]
            rows[p[0], p[-1], len(p)] = [(*l[:2], KIND.get(kind, 0), *l[2:4]), p]
    # pieces that say the same and go on into each other are one
    starts = collections.defaultdict(list)
    for r in rows.values(): starts[r[1][0], r[0]].append(r)
    done, out = set(), []
    ends = {(r[1][-1], r[0]) for r in rows.values()}
    for first in (True, False):
        for r in rows.values():
            if id(r) in done or first and (r[1][0], r[0]) in ends: continue
            done.add(id(r)); line = list(r[1])
            while True:
                more = [q for q in starts[line[-1], r[0]] if id(q) not in done]
                if len(more) != 1: break
                q = more[0]; a, b = line[-2:], q[1][:2]
                if math.cos(math.atan2(a[1][0] - a[0][0], a[1][1] - a[0][1]) - math.atan2(b[1][0] - b[0][0], b[1][1] - b[0][1])) < .8: break
                done.add(id(q)); line += q[1][1:]
            out.append((r[0], line))
    text = []
    for (f, g, k, a, b), line in sorted(out, key=lambda o: o[1]):
        q = [(round(10 * x), round(10 * z)) for x, z in LineString(line).simplify(.4).coords]
        flat = [*q[0]] + [v for (x, z), (u, w) in zip(q, q[1:]) for v in (u - x, w - z)]
        text.append(f'[{f},{g},{k},"{a}","{b}",{",".join(map(str, flat))}]')
    with open(os.path.join(HERE, '..', 'city', 'lanes-data.js'), 'w', encoding='utf8') as o:
        o.write('// Made by tools/lanes.py from OpenStreetMap (OpenStreetMap contributors, ODbL). What the numbers mean is said there\nCITY.lanesData=[\n' + ',\n'.join(text) + ']\n')
    print(len(rows), 'pieces of street,', len(text), 'rows,', sum(bool(o[0][3] or o[0][4]) for o in out), 'of them with arrows')


if __name__ == '__main__':
    main(sys.argv[1:] or [f'{CACHE}/street-facts.json'])
