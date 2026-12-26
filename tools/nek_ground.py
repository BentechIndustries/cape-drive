"""The ground at Constantia Nek, for tools/city.py: the circle with its ring of bricks, the way into the car park of the restaurant
and the car park itself. The open map only has the streets and the outline. The shapes were measured by eye on aerial pictures and
on Street View of October 2026, which were looked at only, so expect them to be out by up to a metre. The same lists as in
tools/houtbay_ground.py: TAR joins the streets, ISLANDS are cut out of it, OVER lies on top of the rule's pavements, and FLUSH says
where there is no kerb.
"""
from shapely.geometry import LineString, Point, Polygon

MIDDLE = Point(1888.9, 10641.2)
ISLANDS, DRAINS = [], []
TAR = [Polygon([(1871, 10651), (1892, 10654), (1890.5, 10660), (1887.5, 10668.5), (1873.5, 10665), (1871.5, 10660)])]  # from the circle to the bricks
FLUSH = [LineString([(1888.5, 10668.7), (1873, 10664.8)]).buffer(.7)]
OVER = [(k, Polygon(p).buffer(0) if isinstance(p, list) else p) for k, p in [
    # the circle: grass and plants in the middle, sloping bricks round them, and a strip of tar behind the kerb
    (7, MIDDLE.buffer(5.6, quad_segs=6)), (1, MIDDLE.buffer(8.3, quad_segs=8)), (4, MIDDLE.buffer(9.35, quad_segs=8)),
    # the lawn between the road and the car park, a bed with yellow flowers at its end
    (7, [(1890.6, 10662.5), (1902, 10664.6), (1918.6, 10666), (1916.6, 10671.6), (1895.4, 10668.6), (1889.4, 10667.4)]),
    (1, [(1852.8, 10669.5), (1856.4, 10663.4), (1868.6, 10661), (1873.4, 10664.8), (1888.6, 10668.8), (1895, 10669.3), (1906.6, 10671), (1919, 10676.4), (1918.4, 10688.4), (1906.4, 10688), (1895, 10687.2), (1881.4, 10685.2), (1867.6, 10680.8), (1861.8, 10686), (1855, 10683.8)]),
    # cars stand on gravel under the trees to the north
    (13, [(1881.4, 10620), (1896, 10616.5), (1897, 10611), (1916, 10608), (1917, 10601), (1908, 10575), (1911, 10550), (1908, 10541), (1876, 10542), (1861, 10560), (1880, 10588), (1882.6, 10605)]),
]]
