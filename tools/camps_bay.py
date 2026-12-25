"""The ground of Camps Bay Beach: lays the sand, the brick promenade, the lawns, the playing field and the courts of
city/camps/-2_7.js and -2_8.js again, from outlines read by eye off aerial pictures (looked at only, none are copied).

    python3 tools/camps_bay.py

It also writes the heights of the beach into city/camps-bay.js, on the 14 m grid of the game.
Run it again after tools/city.py has made the squares anew. Running it twice does no harm.
Streets are left alone. Metres east and south of the origin of the game, as everywhere.
"""
import base64, json, pathlib, re
import numpy as np
import shapely
from shapely import Polygon, LineString, box
from shapely.ops import unary_union

HERE = pathlib.Path(__file__).resolve().parent.parent / 'city' / 'camps'
ROAD, PAVED, RED, PALE, PATH, BRICK, SAND, LAWN, BARE, COURT, CLAY, WATER, TURF = range(13)

# where the sea meets the sand in the middle of the tide, north to south
SHORE = [(-700, 3530), (-688, 3547), (-674, 3556), (-667, 3585), (-663, 3610), (-663, 3650), (-665, 3700), (-669, 3740),
         (-681, 3780), (-694, 3810), (-711, 3850), (-727, 3890), (-744, 3920), (-763, 3950), (-788, 3985), (-819, 4015),
         (-849, 4040), (-879, 4058), (-908, 4068)]
# and where the sand ends at the dunes, the terrace and the rocks
BACK = [(-655, 3545), (-634, 3549), (-619, 3558), (-606, 3582), (-601, 3605), (-601, 3636), (-603, 3639), (-601, 3664),
        (-592, 3667), (-594, 3692), (-585, 3700), (-592, 3725), (-593, 3750), (-598, 3768), (-608, 3790), (-613, 3812),
        (-619, 3835), (-630, 3862), (-640, 3885), (-653, 3915), (-668, 3945), (-680, 3970), (-695, 3990), (-705, 4012),
        (-714, 4030), (-722, 4040), (-719, 4056), (-731, 4070), (-748, 4082), (-764, 4100), (-786, 4124), (-805, 4141),
        (-826, 4150), (-845, 4158), (-856, 4172)]
ROCKS_SOUTH = [(-856, 4172), (-852, 4200), (-862, 4225), (-850, 4262), (-888, 4268), (-930, 4262), (-960, 4200), (-975, 4100), (-940, 4070), (-908, 4068)]
ROCKS_NORTH = [(-655, 3545), (-648, 3528), (-648, 3512), (-664, 3496), (-720, 3496), (-720, 3540), (-700, 3556), (-674, 3556)]
POOL = [(-878, 4262), (-893, 4282), (-920, 4326), (-912, 4334), (-868, 4351), (-866, 4371), (-826, 4371), (-818, 4362), (-816, 4338),
        (-818, 4318), (-811, 4300), (-818, 4282), (-840, 4272), (-852, 4262)]
ROAD_LINE = [(-592, 3500), (-596, 3520), (-584, 3548), (-565.5, 3590), (-556, 3622), (-550.7, 3646.9), (-548.5, 3666.7), (-547.2, 3682), (-548.3, 3694.8), (-556.2, 3735.3),
             (-562.9, 3757.5), (-569, 3772.4), (-592.6, 3826), (-633.8, 3916.3), (-665.8, 3989.1), (-711.6, 4090.6), (-729.4, 4135.2),
             (-759, 4200.6), (-767, 4223.8), (-774.1, 4255.4), (-778.4, 4304.6), (-780, 4330)]
SQUARES = {(-2, 7): box(-1000, 3500, -500, 4000), (-2, 8): box(-1000, 4000, -500, 4500)}


def beside(line, width):  # the strip on the sea side of a line that runs south
    return LineString(line).buffer(width, single_sided=True, join_style='mitre') if LineString(line).buffer(1, single_sided=True).centroid.x < LineString(line).centroid.x \
        else LineString(line).buffer(-width, single_sided=True, join_style='mitre')


sea = LineString(SHORE).buffer(24)  # sand under the first metres of water, so that no edge shows through the waves
beach = unary_union([Polygon(SHORE + BACK[::-1]), sea.intersection(Polygon([(-1000, 3535), (-655, 3535), *BACK, (-1000, 4172)])),
                     Polygon(ROCKS_SOUTH), Polygon(ROCKS_NORTH), Polygon(POOL).buffer(3)]).buffer(0)
promenade = beside(ROAD_LINE[8:], 11.2).union(beside(ROAD_LINE[3:9], 7.6))
plaza = Polygon([(-816, 4265), (-782, 4270), (-783, 4312), (-806, 4310), (-814, 4320), (-811, 4300), (-812, 4284)])
terrace = Polygon([(-597, 3640), (-563, 3637), (-562, 3643), (-580, 3645), (-578, 3650), (-584, 3655), (-591, 3653), (-596, 3648)])
steps = Polygon([(-579, 3616), (-571, 3616), (-568, 3637), (-576, 3637)])
verge = unary_union([Polygon(BACK[8:] + [(-856, 4262), (-778, 4262)] + ROAD_LINE[4:20][::-1]), Polygon([(-814, 4322), (-806, 4313), (-786, 4314), (-789, 4372), (-817, 4372)]),
                     Polygon([(-619, 3558), (-606, 3582), (-601, 3605), (-601, 3636), (-566, 3637), (-572, 3600), (-592, 3556)])]).buffer(0)
field = Polygon([(-629, 3915), (-514, 3942), (-545, 4038), (-600, 4010), (-652, 3987)])
along_field = Polygon([(-624.6, 3918.5), (-656.6, 3993), (-668, 3990), (-636, 3914)])  # brick up to the fence of the field
bowls = Polygon([(-660, 4116), (-606, 4115), (-606, 4149), (-660, 4149)])
clay = unary_union([Polygon([(-612, 4086), (-589, 4088), (-590, 4114), (-613, 4112)]), Polygon([(-561, 4026), (-536, 4030), (-539, 4053), (-563, 4050)])])
courts = Polygon([(-588, 4088), (-528, 4087), (-528, 4115), (-589, 4114)])
deck = Polygon([(-674, 4031), (-640, 4024), (-625, 4037), (-632, 4052), (-633, 4061), (-642, 4080), (-658, 4070), (-672, 4063), (-681, 4081), (-696, 4078)])  # round the pools of the hotel
forecourt = Polygon([(-588, 3836), (-575, 3842), (-581, 3853), (-592, 3849)])  # the red terrace on the corner


def solid(g):
    return [p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'Polygon' and p.area > .3]


def layer_shape(layer):
    v, ix = layer
    return unary_union([p for t in range(0, len(ix), 3) if (p := Polygon([(v[2 * a] / 10, v[2 * a + 1] / 10) for a in ix[t:t + 3]])).area > 0]).buffer(0)


def pack(shape):
    v, ix, seen = [], [], {}
    for p in solid(shape):
        p = p.simplify(.08).segmentize(60)
        for t in shapely.constrained_delaunay_triangles(p).geoms:
            for x, z in t.exterior.coords[:3]:
                q = (round(x * 10), round(z * 10))
                if q not in seen:
                    seen[q] = len(v) // 2
                    v += q
                ix.append(seen[q])
    return [v, ix]


for (i, j), square in SQUARES.items():
    file = HERE / f'{i}_{j}.js'
    head, body, tail = re.match(r'(CITY\.tile\([^{]*)(\{.*\})(\);?\s*)$', file.read_text(), re.S).groups()
    data = json.loads(body)
    old = [layer_shape(l) for l in data['ground']]
    # first come, first served: whatever is higher in the list keeps its place
    new = {k: [] for k in range(len(old))}
    taken = old[ROAD]
    for k, shape in [(RED, promenade), (RED, plaza), (RED, terrace), (RED, steps), (RED, forecourt), (RED, along_field), (PALE, deck), (SAND, beach), (RED, clay), (COURT, courts), (TURF, field), (TURF, bowls)]:
        part = shape.intersection(square).difference(taken).buffer(-.02).buffer(.02)
        new[k].append(part)
        taken = taken.union(part)
    # the pavement across Victoria Road is red brick too, from the hotel in the north to the last shops in the south
    across = old[PAVED].intersection(LineString(ROAD_LINE[11:20]).buffer(15)).intersection(square).difference(taken)
    new[RED].append(across)
    taken = taken.union(across)
    here = verge.intersection(square)
    for k in (PAVED, PALE, PATH, BRICK):
        new[k].append(old[k].difference(taken))
        taken = taken.union(old[k])
    new[LAWN].append(here.difference(taken))
    taken = taken.union(here)
    for k in range(len(old)):
        if k in (ROAD, PAVED, PALE, PATH, BRICK):
            continue
        rest = old[k].difference(taken)
        if k in (SAND, BARE):  # the old sea bed and the old line of the beach
            rest = rest.difference(Polygon([(-1000, 3545), (-655, 3545), *BACK[1:], (-1000, 4172)]))
        if k == COURT:  # the swimming pool was painted on the ground, and hotel pools come with the hotel
            rest = rest.difference(box(-720, 4030, -640, 4080)).difference(box(-1000, 4250, -860, 4380))
            new[BARE].append(old[k].intersection(box(-720, 4030, -640, 4080)).difference(taken))
        new[k].append(rest)
    for k in range(len(old)):
        if k != ROAD:
            data['ground'][k] = pack(unary_union(new[k]))
    file.write_text(head + json.dumps(data, separators=(',', ':'), ensure_ascii=False) + tail)
    print(file.name, {k: round(unary_union(new[k]).area) for k in new if new[k]}, file.stat().st_size)


# ---- heights: sand that rises evenly from the water, over the measured ones, which lie too low near the sea
X0, Z0, STEP = -1420, -2500, 14
land = json.loads(re.match(r'CITY\.land=(\{.*\});?\s*$', (HERE.parent / 'land.js').read_text().strip(), re.S).group(1))
wide, heights = land['w'], np.frombuffer(base64.b64decode(land['h']), '<u2') / 20 - 20
LEVEL = -3.62
pool_floor = Polygon(POOL[:4] + [(-868, 4349), (-850, 4346), (-843, 4330), (-842, 4300), (-846, 4280), (-856, 4268)])
# the edge of the sea all along: the shelf of rock in the south lies just above it
coast = LineString([(-706, 3515), *SHORE, (-934, 4086), (-960, 4110), (-930, 4166), (-918, 4189), (-925, 4240), (-897, 4269)])
dry = Polygon([*coast.coords, (-500, 4269), (-500, 3515)])
rows = []
for j in range((3528 - Z0) // STEP, (4390 - Z0) // STEP + 1):
    z, row = Z0 + j * STEP, []
    for i in range((-1000 - X0) // STEP, (-590 - X0) // STEP + 1):
        x, was = X0 + i * STEP, float(heights[j * wide + i - land['i0']])
        at, new = shapely.Point(x, z), None
        if pool_floor.buffer(4).contains(at):
            new = -5 if pool_floor.buffer(-6).contains(at) else -4.3 if pool_floor.contains(at) else -3.3
        elif 3520 < z < 4270:
            d = at.distance(coast)
            if dry.contains(at):
                if beach.buffer(8).contains(at):
                    new = max(was, LEVEL + .05 * min(d, 22) + .022 * max(0, min(d - 22, 40)))
            else:
                new = max(was, LEVEL - .07 * d)
        row.append(None if new is None or abs(new - was) < .06 else round(new, 1 if new < -6 else 2))
    while row and row[-1] is None:
        row.pop()
    lead = next((k for k, v in enumerate(row) if v is not None), None)
    if lead is not None:
        rows.append([z, -1000 - (-1000 - X0) % STEP + lead * STEP, *row[lead:]])
script = HERE.parent / 'camps-bay.js'
text = json.dumps(rows, separators=(',', ':'))
script.write_text(re.sub(r'^const LAND=.*$', lambda _: 'const LAND=' + text, script.read_text(), flags=re.M))
print('heights', sum(v is not None for r in rows for v in r[2:]), len(text))
