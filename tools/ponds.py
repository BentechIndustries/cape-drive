"""The reservoirs, dams and ponds: basins dug into the ground, with level water in them and an edge that stops cars.

    python tools/ponds.py

Writes city/ponds-data.js, which city/ponds.js digs out and fills. Outlines are OpenStreetMap's, from the same Overture
files as tools/city.py. How deep a basin is, how far its water lies below the edge and what its banks are made of is judged
from aerial pictures and photographs (PONDS). Run it after changing PONDS or after building a square with a pond again.

It also lists the ponds that no row speaks for. Those stay what they are in the squares: a colour on the ground, which a
car can drive on. Give each a row, or draw it by hand as the Company's Garden and the castle do (ELSEWHERE).
"""
import glob, json, os, re, sys
import numpy as np, shapely
from shapely import LineString, Point, Polygon

POND = 11  # the surface of the squares that is the water of a pond
# (what it is, a point in it, how it is made, the numbers). Every length is in metres, every depth below the edge.
#  bank:  earth or stone that slopes into the water. steps: (how far in from the edge, how deep)
#  stone: walls straight down, with a coping `kerb` high and `wide` across, and a floor at `deep`
#  dry:   as bank, without water
#  quay:  walls down to the water of the harbour, which it is a part of
#  own:   a file of its own draws it, here only the ground round it is levelled
# water: how far below the edge the water lies. level: the height of the edge, for ponds on a slope. The ground is brought to it
# `flat` metres round the pond and runs out into the land as it was within the next `fade` metres. The heights come from a
# model of 30 m, which knows nothing of a pond; the level is about the middle of what it has along the edge.
# out: how far outside the water the edge lies. pave: a strip of paving round it. cut: the outline as the squares have it,
# where streets and bridges are already taken out. Over all others the footpaths of the map go on as decks of boards.
# tone: the colour of deep water. bright: how much of the sky it mirrors, less between trees. turf: the colour of the bank
PONDS = [
    ('Molteno Reservoir', (2509, 2505), 'own', dict(level=84.4, fade=28, tone=0x1d4448, ground=[
        (2371, 2427), (2384, 2427.5), (2500, 2442.5), (2612, 2457.5), (2652, 2463.5), (2666, 2470.5), (2670, 2482), (2670, 2578), (2656, 2577.5), (2610, 2571.5), (2500, 2557), (2420, 2546.5), (2337, 2535.5), (2331, 2527),
        (2331, 2513), (2331, 2484), (2346, 2480), (2353, 2470), (2366, 2438)])),  # the path round it, the palms north of it and the yard of the old power station
    ('Lower Molteno Reservoir', (2579, 2023), 'bank', dict(out=2.2, steps=[(2.2, 1.05), (5, 2.3), (9, 3.6)], water=1, level=49.3, flat=4, fade=12, tone=0x123b29, bright=.6)),
    ('the empty basin beside it', (2605, 2083), 'dry', dict(steps=[(1.5, 1.6)], level=49.3, flat=4, fade=12)),
    ('Maynardville Park', (7360, 9970), 'bank', dict(steps=[(.8, .4), (2, .8), (4, 1.1)], water=.35, flat=3, fade=16, tone=0x2f4028, bright=.6, turf=0x64752f)),
    ('Arderne Gardens', (7370, 7841), 'bank', dict(steps=[(.7, .36), (1.7, .8), (3.2, 1.1)], water=.32, level=35.8, flat=3, fade=18, tone=0x2f3b22, bright=.5, turf=0x64752f)),
    ('the dam above Newlands', (6520, 5332), 'bank', dict(steps=[(2.4, 1.2), (6, 2.6), (12, 4)], water=1.1, level=101.6, flat=5, fade=28, tone=0x152a28, bright=.75, turf=0x4c4f2a)),
    ('the round pond in Newlands Forest', (6087, 5889), 'stone', dict(kerb=.35, wide=.5, water=.45, deep=1.4, level=97.3, flat=3, fade=20, tone=0x1f3a30, bright=.75)),
    ('the moat of the castle', (3774, 1088), 'stone', dict(cut=1, kerb=.3, wide=.5, water=1, deep=2, tone=0x33452a)),
    ('the moat of the castle', (3813, 1005), 'stone', dict(cut=1, kerb=.3, wide=.5, water=1, deep=2, tone=0x33452a)),
    ('the moat of the castle', (3851, 1173), 'stone', dict(cut=1, kerb=.3, wide=.5, water=1, deep=2, tone=0x33452a)),
    ('the convention centre', (3826, -90), 'stone', dict(cut=1, kerb=.3, wide=.3, water=.2, deep=.7, tone=0x23443f)),
    ('the convention centre', (3846, -105.8), 'stone', dict(cut=1, kerb=.3, wide=.25, water=.2, deep=.7, tone=0x23443f)),
    ('the canal of the Waterfront', (2974.5, -794.8), 'quay', dict(cut=1, kerb=.3, wide=.5)),
    ('Pier Place', (3625.7, 28.9), 'stone', dict(kerb=.3, wide=.3, water=.15, deep=.6, tone=0x2a4a44)),
    ('the Heerengracht', (3912.4, 233.6), 'stone', dict(kerb=.35, wide=.25, water=.05, deep=.5, tone=0x2f5450)),
    ('the Heerengracht', (3820.6, 344.3), 'stone', dict(kerb=.35, wide=.25, water=.05, deep=.5, tone=0x2f5450)),
    ('a garden above Llandudno', (-3435.8, 9418.1), 'stone', dict(cut=1, kerb=.3, wide=.3, water=.35, deep=1.2, level=208.9, flat=1, fade=12, tone=0x2a4f52)),
    ('a garden in Newlands', (7450.2, 5412.8), 'stone', dict(kerb=.2, wide=.3, water=.15, deep=.6, level=22.75, flat=2, fade=12, pave=1.6, tone=0x1d2c25, bright=.5)),
    ('a garden in Newlands', (7417.9, 5487.2), 'stone', dict(kerb=.3, wide=.35, water=.1, deep=.7, level=25.6, flat=1.5, fade=12, pave=.9, tone=0x1d2c25, bright=.5)),
    ('a garden in Bishopscourt', (5473.1, 7310.1), 'stone', dict(kerb=.2, wide=.2, water=.12, deep=.5, level=65.65, flat=1.5, fade=12, tone=0x22362f)),
    ('a garden in Tamboerskloof', (1835.5, 2563.9), 'stone', dict(kerb=.2, wide=.25, water=.15, deep=.6, tone=0x2b4f4d)),
    ('a garden in Tamboerskloof', (1857.1, 2593.4), 'stone', dict(kerb=.2, wide=.25, water=.15, deep=.8, tone=0x2b6f78)),
]
# (what, a point in it, how wide its path is). A running track of fine gravel is mapped as the loop that people run. The squares
# paint all that lies within it, in the blue of a stadium, which looks like water beside a reservoir. It is lawn with a path round it.
TRACKS = [('Lower De Waal Park', (2620, 2146), 1.9)]
# ponds with walls or fences round them that other files draw or lay level: the university's dam, the Company's Garden, the Dolphin
# Pool, the fountain on the Heerengracht, and a quay in the marina that no car can reach
ELSEWHERE = [(7091, 4211), (2929, 1401), (2871, 1350), (2846, 1328), (2869, 1327), (2848, 1351), (3931, 1137), (3754, 419), (3064, -862)]


def painted(out):
    """The ponds as the squares have them, one shape each."""
    parts = []
    for f in glob.glob(f'{out}/*/*_*.js'):
        if not re.search(r'[\\/]-?\d+_-?\d+\.js$', f): continue
        text = open(f, encoding='utf8').read(); data, _ = json.JSONDecoder().raw_decode(text, text.index('{')); ground = data.get('ground') or []
        if len(ground) <= POND or not ground[POND][1]: continue
        v, index = ground[POND]; parts += list(shapely.polygons(np.array(v, float).reshape(-1, 2)[index].reshape(-1, 3, 2) / 10))
    whole = shapely.union_all([p.buffer(.03, join_style='mitre') for p in parts if p.area > 1e-4]).buffer(-.03, join_style='mitre')
    return [p for p in getattr(whole, 'geoms', [whole]) if p.area > 5 and 2 * p.area / p.length > .5]  # the harbour's quays have slivers of it along their edge


def rings(g, tight=.04):
    """The outer lines of a shape, without the corners that say nothing."""
    from green_point import polys
    out = []
    for p in polys(g):
        if p.area < .4: continue
        c = [[round(float(v), 2) for v in q] for q in p.simplify(tight).exterior.coords[:-1]]; out.append(c)
    return out


def main():
    from city import OUT, gp, lines, shape, world
    paths = [(2.2 if x['class'] == 'footway' else 1.8, world(shape(x['g']))) for x in gp.fetch('transportation', 'segment') if x['class'] in ('footway', 'path')]
    mapped = [world(shape(x['g'])).buffer(0) for x in gp.fetch('base', 'water') if 'Polygon' in x['g']['type'] and x['subtype'] not in ('ocean', 'river', 'stream')]
    drawn = painted(OUT); rows = []; spoken = []
    for name, at, kind, how in PONDS:
        p = Point(at); found = [g for g in drawn if g.contains(p)] if how.get('cut') else sorted((g for g in mapped if g.contains(p)), key=lambda g: g.area)
        if not found: sys.exit(f'{name}: no water on the map at {at}')
        water = Polygon(found[0].exterior) if found[0].geom_type == 'Polygon' else found[0]; edge = water.buffer(how.get('out', 0) + .06, join_style='mitre' if not how.get('out') else 'round'); spoken.append(water.buffer(.5))
        row = dict(name=name, kind=kind, shape=rings(water, .08)[0], rim=rings(edge)[0])
        if 'steps' in how: row['steps'] = [[deep, rings(edge.buffer(-d), .08)] for d, deep in how['steps'] if edge.buffer(-d).area > 1]
        if 'wide' in how: row['inner'] = rings(edge.buffer(-how['wide'], join_style='mitre'))
        if 'pave' in how: row['pave'] = rings(edge.buffer(how['pave']), .08)[0]
        for k in ('water', 'deep', 'kerb', 'level', 'fade', 'tone', 'bright', 'turf'):
            if k in how: row[k] = how[k]
        if not how.get('cut') and kind != 'own':
            over = [(w, part) for w, line in paths if line.intersects(water) for part in lines(line.intersection(edge.buffer(.4)))]
            if over: row['decks'] = [[w, [[round(float(v), 2) for v in q] for q in part.coords]] for w, part in over if part.length > 1.5]
        if 'level' in how: row['ground'] = [list(q) for q in how['ground']] if 'ground' in how else rings(edge.buffer(how['flat']), .3)[0]
        if kind == 'own': del row['rim']
        rows.append(row)
    left = [g for g in drawn if not any(s.intersects(g.representative_point()) for s in spoken) and not any(g.buffer(1).contains(Point(q)) for q in ELSEWHERE)]
    for g in left: c = g.representative_point(); print(f'no row for the pond at {c.x:.0f},{c.y:.0f}, {g.area:.0f} square metres')
    loops = []
    for name, at, wide in TRACKS:
        g = next(world(shape(x['g'])).buffer(0) for x in gp.fetch('base', 'land_use') if x['class'] == 'track' and world(shape(x['g'])).buffer(0).contains(Point(at)))
        loops.append(dict(name=name, outer=rings(g.buffer(wide / 2), .1)[0], inner=rings(g.buffer(-wide / 2), .1)))
    body = '// The reservoirs, dams and ponds, made by tools/ponds.py, which says what each number is\nCITY.ponds=[\n ' + ',\n '.join(json.dumps(r, separators=(',', ':'), ensure_ascii=False) for r in rows) + ']\nCITY.runningTracks=' + json.dumps(loops, separators=(',', ':')) + '\n'
    open(f'{OUT}/ponds-data.js', 'w', encoding='utf8').write(body)
    print(len(rows), 'basins, ponds-data.js', len(body) // 1000, 'kB')
    return 1 if left else 0


if __name__ == '__main__':
    sys.exit(main())
