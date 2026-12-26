"""The corner of Main Road and Protea Road as it is painted and paved, read off photos of the street by eye.

    python3 tools/main_road_north.py

To be run after tools/main_road.py. The way across Main Road is red with white blocks in it, the kerb in front of Montclare Place is black
and white, and the ground under its trees is brick right up to the building. Running it again changes nothing.
"""
from main_road import *

ACROSS = (7354.6, 6795.2), (7371.7, 6786.4)  # the middle of the way across, from the shops under Concentrix to Montclare Place
BRICKS = [(7372,6774),(7383,6772.4),(7396,6771),(7407,6772),(7407,6786),(7372,6789)]
KERB = [(7369.6,6791),(7369.6,6776.5),(7379,6776.5),(7379,6791)]


def crossing():
    marks, stroke, *_ = brush(); (x, z), (u, v) = ACROSS; l = math.dist(*ACROSS); a, b = (u - x) / l, (v - z) / l; at = lambda s, d: (x + a * s - b * d, z + b * s + a * d)
    line = lambda s, t, d, wide, colour: stroke(*at(s, d), *at(t, d), wide, colour)
    for d in (-1.2, 1.2): line(0, l, d, .4, 2)
    n = round(l / 2.2); step = l / n
    for i in range(n): line(i * step, i * step + 1.1, 0, 2, 2); line(i * step + 1.1, (i + 1) * step, 0, 2, 0)
    return marks


def main():
    none = Polygon(); swept = LineString(ACROSS).buffer(2.2).union(band(17.5, 19.5, -9, 14.5)); squares = []
    for name in ('claremont', 'south'): squares.append((name, [t for t in read(f'{OUT}/{name}.js')[1]['tiles'] if list(t[:2]) == [14, 13]]))
    changed = lay(squares, none, none, [], (none, BRICK), [(BRICK, Polygon(BRICKS), ())], crossing(), none, swept, Polygon(KERB).union(band(12, 33.5, -11, -7)))
    print(changed, 'squares changed')


if __name__ == '__main__': main()
