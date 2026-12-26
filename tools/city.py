"""Build the city map files that the game loads piece by piece.

    pip install pyarrow shapely numpy rasterio scipy
    python tools/city.py bowl             # streets, buildings and ground of one area
    python tools/city.py join             # ground heights, drivable edge, and the cut in the Green Point data

`bowl` writes city/bowl.js (every street) and city/bowl/<i>_<j>.js (one 500 m square each). `join` reads all
areas that have been built, so run it after any of them changes. To add an area, give it a ring in AREAS.

Sources, all readable without a key:
  Overture Maps (OpenStreetMap contributors, ODbL)       streets, buildings, parks, trees, crossings
  Google Open Buildings 2.5D Temporal 2023 (CC BY 4.0)   height of buildings without a recorded one
  Meta and WRI canopy height, version 2 (CC BY 4.0)      every tree that is not on the map, with its height and width
  Google Open Buildings, version 3 (CC BY 4.0)            footprints that Overture misses, in the areas of UNMAPPED
  Copernicus GLO-30 elevation model (free to use)        ground, less the height of the buildings

World axes are metres east and south of 18.385 E, 33.916 S. Nothing is invented: a plot without a mapped
building stays empty. Lamps, parked cars, garden walls and road paint are placed by rule along real streets.
"""
import base64, collections, json, math, multiprocessing, os, re, sys, time
import numpy as np, shapely
import shapely.prepared
from shapely import LineString, MultiPolygon, Point, Polygon, STRtree, box
from shapely.geometry import shape
from shapely.ops import linemerge, substring
import coast_ends, flyovers as flyover, foreshore_decks, green_point as gp, houtbay_ground, nek_ground, quiet_roads, rivers, seafront, south_road, trees as canopy, waterfront
from green_point import lines, packed, polys, pts, r1, snap, solid, storeys, world

gp.CACHE = CACHE = os.environ.get('CITY_CACHE', '/tmp/city')
gp.BBOX = (18.362, -33.998, 18.512, -33.892)
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'city')
TILE, MARGIN = 500, 140
# From the sea at the end of Queens Beach to the slope above High Level Road, crossing every street between two corners
SEAM = [(-430, 410), (-407.5, 446.8), (-383, 489), (-358, 513), (-325, 567), (-279, 639), (-271, 658), (-212, 662), (-117, 650), (-92, 625), (-67, 629),
        (0, 617), (17, 583), (60, 537), (83, 523), (217, 604), (257, 627), (288, 640), (310, 600), (338, 600), (352, 584.5), (362, 585), (392, 602), (399, 609), (404, 628),
        (431, 641), (430, 632), (452, 593), (462, 598), (444, 642), (504, 621), (597, 475), (687, 454)]
# Outer ring of each area. Streets are cut at the ring; the drivable edge is then drawn round the streets.
# Where two areas touch, give both the same corners. An earlier area keeps the scenery beyond the shared edge.
AREAS = {
    'bowl': [(2672, -812), (2790, -700), (2905, -500), (2925, -524), (3030, -520), (3150, -497), (3240, -458), (3292, -370), (3360, -228),
             (3430, -112), (3480, -130), (3600, -240), (3750, -256), (3860, -236), (4010, -130), (4140, -32), (4310, 84), (4650, 312), (4722, 420),
             (4690, 580), (4490, 740), (4440, 870), (4452, 1090), (4470, 1180), (4540, 1330), (4720, 1570), (4900, 1720), (5050, 1800), (5085, 1935),
             (5010, 2200), (4950, 2470), (4620, 2375), (4560, 2450), (4460, 2480), (4440, 2560), (4350, 2800), (4100, 2960), (3900, 2940), (3620, 3190), (3380, 3510),
             (3230, 3470), (3100, 3240), (2980, 3500), (2560, 3450), (2400, 3400), (2180, 3310), (2020, 3240), (1900, 3090), (1560, 3070), (1350, 2910), (1060, 2870),
             (960, 2960), (850, 2965), (815, 2870), (950, 2770), (1030, 2550), (1180, 2470), (1190, 2330), (1370, 2250), (1590, 2070), (1400, 2160),
             (1220, 2000), (1240, 1600), (1440, 1240), (1740, 1000), (1760, 750), (1890, 890), (2100, 960), (2320, 900), (2270, 620), (2260, 300),
             (2340, -60), (2560, -30), (2700, -20), (2740, -60), (2650, -200), (2560, -262), (2640, -345), (2720, -400), (2850, -440), (2905, -500), (2790, -700)],
    # Clifton, Camps Bay and Bakoven, from the top of Kloof Nek down to the sea
    'camps': [(815, 2870), (850, 2965), (800, 3090), (790, 3300), (700, 3400), (620, 3520), (500, 3680), (450, 3820), (430, 3890), (480, 3930), (500, 4010), (440, 4160),
              (360, 4300), (380, 4650), (360, 4790), (270, 4830), (280, 4900), (160, 4960), (70, 5190), (20, 5345), (-1060, 5345), (-1280, 5300), (-1300, 4760), (-900, 4720),
              (-1050, 4300), (-1050, 4000), (-760, 3700), (-800, 3400), (-1050, 3300), (-1330, 3200), (-1330, 2650), (-900, 2600), (-820, 2300), (-780, 1960), (-880, 1740),
              (-560, 1740), (-400, 1800), (-320, 2100), (-290, 2380), (-460, 2440), (-480, 2660), (-490, 2800), (-490, 2960), (-400, 3000), (-250, 2950), (-100, 2920),
              (50, 2920), (200, 2990), (230, 2880), (400, 2880), (560, 2860), (660, 2770), (780, 2770)],
    # Queens Beach, Fresnaye and Bantry Bay, between Sea Point and Clifton. SEAM is the side towards Sea Point
    'bantry': SEAM + [(800, 525), (790, 700), (760, 900), (700, 1050), (560, 1250), (440, 1420), (200, 1500), (-20, 1560), (-230, 1760), (-320, 2100),
                      (-400, 1800), (-560, 1740), (-880, 1740), (-1000, 1740), (-1050, 1400), (-900, 1250), (-850, 650), (-620, 480)],
    'waterfront': waterfront.RING,
    # The working harbour from Duncan Dock to the container terminal, with the N1 behind it
    'port': waterfront.PORT,
    # Woodstock, Salt River and Observatory: from the railway up to Philip Kgosana Drive, and east to the Liesbeek
    'woodstock': [(4452, 1090), (4900, 1062), (5400, 1062), (5900, 1085), (6500, 1125), (6900, 1190), (7120, 1235), (7480, 1240), (7700, 1470), (7830, 1590), (8080, 1600),
                  (8180, 1950), (8430, 2230), (8560, 2500), (8570, 2850), (8500, 3040), (8250, 3075), (7960, 3140), (7720, 3230), (7560, 3080), (7250, 3075), (6880, 3080),
                  (6680, 2800), (6400, 2720), (6000, 2760), (5700, 2600), (5450, 2520), (5200, 2570), (4950, 2470), (5010, 2200), (5085, 1935), (5050, 1800), (4900, 1720),
                  (4720, 1570), (4540, 1330), (4470, 1180)],
    # Mowbray, Rosebank, Rondebosch and Newlands: from Settlers Way south to Claremont, between the mountain and the M5
    'south': [(6880, 3080), (7250, 3075), (7560, 3080), (7720, 3230), (7960, 3140), (8250, 3075), (8500, 3040), (8570, 2850), (8640, 2980), (8950, 3010), (9050, 3150),
              (9180, 3340), (9225, 3490), (9330, 3800), (9400, 3960), (9400, 4300), (9350, 4830), (9420, 4960), (9330, 5080), (9240, 5330), (9100, 5480), (8760, 5610),
              (8560, 5900), (8420, 6150), (8330, 6330), (8130, 6520), (7930, 6790), (7440, 6795), (7200, 6870), (7000, 6990), (6800, 7110), (6600, 7200), (6400, 7250),
              (6200, 7330), (5900, 7440), (5600, 7480), (5400, 7330), (5330, 7060), (5420, 6850), (5480, 6640), (5780, 6540), (5740, 6350), (5820, 6190), (6050, 5990),
              (6350, 5750), (6640, 5470), (6700, 5300), (6500, 5220), (6340, 5070), (6350, 4980), (6460, 4760), (6590, 4600), (6730, 4320), (6720, 4120), (6700, 4020), (6760, 3930), (7000, 3930),
              (7230, 3990), (7400, 3790), (7470, 3500), (7410, 3300), (7250, 3200), (6950, 3130)],
    # Claremont: Main Road from Protea Road to Kenilworth, from Paradise Road and Bowwood Road across the railway to Second Avenue
    'claremont': [(7930, 6790), (8130, 6520), (8270, 6585), (8270, 8130), (7030, 8130), (6950, 7900), (6880, 7560), (6700, 7250), (6660, 7180), (6800, 7110), (7000, 6990), (7200, 6870), (7440, 6795)],
    # The railway beside Woodstock, from the freeway stubs to the Black River: the main line, the line past Esplanade and Paarden Eiland, the yards and the works
    'railway': [(4400, 1130), (4400, 690), (4700, 640), (5900, 640), (6400, 660), (6900, 640), (7400, 560), (7900, 440), (8330, 330), (8330, 1240), (8150, 1330),
                (8100, 1620), (7830, 1700), (7300, 1330), (6900, 1300), (5400, 1160)],
    # Signal Hill Drive, from Kloof Nek past the kramat to the lookout: a strip of open mountain on both sides of the road
    'signal': [(818, 2846), (823, 2910), (847, 2935), (881, 2935), (911, 2896), (909, 2857), (935, 2715), (935, 2463), (965, 2272), (991, 2195), (984, 2089),
               (929, 1923), (929, 1862), (943, 1783), (916, 1558), (924, 1482), (1029, 1354), (1062, 1289), (1152, 1160), (1168, 1059), (1166, 959), (1244, 866),
               (1287, 791), (1288, 595), (1368, 497), (1476, 408), (1583, 364), (1655, 346), (1769, 269), (1859, 136), (1871, 102), (1860, 43), (1815, 3), (1778, -3),
               (1747, 3), (1659, 63), (1612, 126), (1588, 135), (1560, 163), (1550, 200), (1572, 255), (1567, 273), (1420, 338), (1305, 434), (1214, 543),
               (1195, 599), (1198, 771), (1082, 927), (1073, 967), (1079, 1048), (1069, 1126), (986, 1240), (955, 1302), (861, 1413), (839, 1453), (825, 1554),
               (853, 1784), (839, 1853), (839, 1932), (896, 2109), (901, 2182), (877, 2255), (846, 2453), (846, 2711)],
}
# An area that was added beside a finished one, whose squares stay as they are: it starts where their scenery ends, and
# opens the strip of that scenery that lies in its own ring
BESIDE = {'claremont': ('south',)}
# From the circle at Constantia Nek along the lower side of Rhodes Drive, then south of Bishopscourt to the M3: where the two halves of Constantia meet
NEK_LINE = [(1790, 10760), (1950, 10740), (1986, 10664), (2024, 10589), (2068, 10528), (2129, 10496), (2159, 10369), (2204, 10377), (2290, 10378), (2335, 10392), (2399, 10388), (2438, 10372), (2469, 10348), (2516, 10266), (2600, 10308), (2689, 10311), (2740, 10283), (2805, 10207), (2845, 10258), (2872, 10279), (2921, 10295), (2968, 10291), (3019, 10265), (3050, 10224), (3057, 10205), (3025, 10169), (3047, 10133), (3072, 10124), (3103, 10156), (3218, 10118), (3277, 10082), (3471, 9903), (3481, 9837), (3528, 9791), (3541, 9786), (3546, 9811), (3568, 9810), (3720, 9668), (3752, 9603), (3756, 9510), (3846, 9468), (3873, 9445), (3840, 9421), (3873, 9370), (3909, 9388), (3967, 9224), (3971, 9172), (3949, 9118), (3853, 9036), (3828, 8991), (3902, 8921), (4049, 8851), (4449, 8900), (4560, 9030), (5000, 9010), (5598, 9040), (5700, 9300), (5860, 9420), (6073, 9420)]
# Areas on the rest of the island. tools/island.py joins them: their ground heights, raised roads and drivable edge.
ISLAND = {
    # the south end of Bakoven
    'bakoven': [(-1280, 5300), (-1060, 5345), (20, 5345), (-60, 5620), (-250, 5790), (-480, 5900), (-700, 5860), (-960, 5720), (-1030, 5690), (-1200, 5720), (-1300, 5500)],
    'llandudno': [(-3370, 9900), (-3350, 10180), (-3390, 10420), (-3530, 10560), (-3900, 10640), (-4420, 10930), (-4700, 10950), (-4850, 10700), (-4600, 10350), (-4150, 10250),
                  (-4200, 9950), (-4400, 9750), (-4000, 9750), (-3830, 9950)],
    # Victoria Road along the Twelve Apostles, from Bakoven to the top at Suikerbossie: a strip of open ground on both sides
    'victoria': [(-1000, 5500), (-900, 6500), (-1500, 7100), (-2100, 7700), (-2700, 8100), (-3300, 8300), (-3400, 9400), (-3180, 9700), (-3180, 10500), (-3100, 10860), (-3330, 10860),
                 (-3500, 10300), (-3700, 10000), (-4100, 9400), (-3900, 8300), (-3500, 7800), (-1500, 6200), (-1400, 5500)],
    # Tafelberg Road, from the last bend the bowl has to its end under Devil's Peak, with the lower cable station
    'tafelberg': [(1035, 3140), (1070, 3175), (1070, 3260), (1110, 3315), (1230, 3375), (1415, 3425), (1460, 3455), (1525, 3565), (1920, 3820), (2040, 3860), (2125, 3920),
                  (2265, 3920), (2350, 4040), (2485, 4105), (2665, 4250), (2700, 4345), (2785, 4430), (2840, 4445), (2935, 4430), (3080, 4510), (3400, 4440), (3530, 4475),
                  (3635, 4430), (3790, 4425), (3885, 4350), (3960, 4320), (4010, 4240), (3995, 3980), (4055, 3825), (4040, 3660), (4060, 3620), (4200, 3580), (4270, 3580),
                  (4440, 3655), (4605, 3610), (4695, 3490), (4785, 3415), (4890, 3420), (4910, 3250), (4810, 3220), (4750, 3230), (4520, 3405), (4420, 3425), (4190, 3405),
                  (3995, 3450), (3895, 3525), (3855, 3590), (3885, 3790), (3830, 3935), (3825, 4145), (3805, 4180), (3755, 4220), (3535, 4280), (3410, 4260), (3105, 4325),
                  (2980, 4235), (2860, 4210), (2585, 3955), (2460, 3910), (2375, 3780), (2005, 3675), (1695, 3480), (1640, 3435), (1580, 3335), (1470, 3255), (1455, 3145),
                  (1410, 3085), (1280, 3085), (1125, 2985), (1045, 2970)],
    # Hout Bay with the harbour, the Heights, Imizamo Yethu and Chapman's Peak Drive to where the island ends
    'houtbay': [(-3530, 10560), (-3390, 10420), (-3350, 10180), (-3220, 10180), (-3170, 10440), (-3000, 10440), (-2600, 10430), (-2000, 10390), (-1300, 10390), (-700, 10300), (-250, 9950), (200, 10150), (450, 10390),
                (650, 10370), (1000, 10400), (1790, 10480), (1790, 10760), (1150, 10800), (760, 11200), (350, 11500), (150, 11650), (0, 12150), (-250, 12150), (-600, 12000), (-1000, 12200),
                (-1600, 12500), (-1900, 12800), (-1950, 13200), (-1700, 13600), (-1000, 13730), (-950, 13950), (-1300, 14050), (-1700, 14500), (-1950, 14750), (-1930, 14950), (-1750, 15400),
                (-1550, 15720), (-1150, 15740), (-1080, 16250), (-1080, 16460), (-1300, 16460), (-1450, 16100), (-1850, 15900), (-2250, 14950), (-2900, 15450), (-3300, 15960), (-3800, 16010),
                (-4200, 15790), (-4720, 15520), (-4720, 14900), (-4100, 14850), (-4300, 14600), (-4250, 13600), (-3800, 13500), (-3850, 13000), (-3950, 12560), (-4350, 12200), (-4350, 12000),
                (-4000, 11730), (-3700, 11600), (-3560, 11000)],
    # Kirstenbosch, Bishopscourt, the upper end of Newlands, and Rhodes Drive to the circle at Constantia Nek, with the M3 beside them
    'kirstenbosch': [(5330, 7060), (5400, 7330), (5600, 7480), (5900, 7440), (6200, 7330), (6400, 7250), (6330, 7480), (6260, 7700), (6330, 8100), (6500, 8426), (6583, 8427), (6651, 8494), (6633, 8512), (6646, 8527), (6588, 8583), (6560, 8640), (6530, 8770), (6370, 8900), (6070, 9300),
                     *NEK_LINE[::-1], (1790, 10480), (2150, 10250), (2690, 10000), (3220, 9400), (3500, 8800), (3650, 8200), (3850, 7700), (4300, 7350), (4800, 7200), (4870, 6900), (5030, 6840), (5420, 6850)],
    # The foot of Newlands Forest: the fire base, the reservoirs and the nursery, between the M3 and the trees
    'newlandsforest': [(5480, 6640), (5780, 6540), (5740, 6350), (5820, 6190), (6050, 5990), (6350, 5750), (6640, 5470), (6700, 5300), (6500, 5220), (6340, 5070), (6200, 5060), (6180, 5230),
                       (6100, 5370), (5990, 5500), (5880, 5630), (5850, 5760), (5960, 5880), (5930, 5960), (5800, 6060), (5680, 6220), (5580, 6340), (5480, 6400), (5440, 6430), (5440, 6600)],
    # Constantia below that line, up to 250 m on the mountain, with the M3 down to Firgrove Way
    'constantia': [*NEK_LINE, (6080, 9700), (6225, 10100), (6340, 10500), (6410, 10900), (6310, 11300), (6135, 11700), (5955, 12100), (5775, 12500), (5590, 12900), (5490, 13300), (5485, 13700), (5490, 14220), (5505, 14330), (5440, 14370), (5400, 14330), (5080, 14570), (4500, 14600), (3400, 14650), (3200, 14550), (2600, 13700), (2100, 13000), (2180, 12400), (2480, 11800), (2050, 11200)],
    # East of the M3: Kenilworth, Wynberg, and Plumstead with Diep River
    'kenilworth': [(6400, 7250), (6600, 7200), (6680, 7180), (6700, 7250), (6880, 7560), (6950, 7900), (7030, 8130), (9132, 8130), (9146, 8160), (9168, 8206), (9190, 8250), (9231, 8253), (9264, 8283), (9355, 8232), (9385, 8230), (9445, 8140), (9470, 8130), (9880, 8130), (9850, 8600), (9850, 9200), (9780, 9420), (9640, 9600), (9540, 9700),
                   (6080, 9700), (6070, 9300), (6370, 8900), (6530, 8770), (6560, 8640), (6588, 8583), (6646, 8527), (6633, 8512), (6651, 8494), (6583, 8427), (6500, 8426), (6330, 8100), (6260, 7700), (6330, 7480)],
    'wynberg': [(6080, 9700), (9540, 9700), (9460, 9780), (9280, 9980), (9205, 10200), (9235, 10600), (9265, 10980), (6390, 10980), (6410, 10900), (6340, 10500), (6225, 10100)],
    'plumstead': [(6390, 10980), (9265, 10980), (9335, 11350), (9430, 11650), (9640, 12200), (9830, 12750), (9930, 13050), (9940, 13300), (9880, 13550), (9620, 13610), (9440, 13770),
                  (9320, 13970), (8960, 14220), (8560, 14380), (8340, 14290), (7880, 14260), (7480, 14110), (6900, 14000), (6380, 13870), (6120, 13890), (5820, 13970), (5560, 14080),
                  (5490, 14100), (5485, 13700), (5490, 13300), (5590, 12900), (5775, 12500), (5955, 12100), (6135, 11700), (6310, 11300)],
    # The M5 as the coast road of the northeast, and the streets between it and Claremont, Rondebosch and Observatory
    'east': [(8270, 8130), (8270, 6585), (8150, 6585), (8150, 6380), (8310, 6380), (8330, 6330), (8420, 6150), (8560, 5900), (8760, 5610), (9100, 5480), (9240, 5330), (9330, 5080), (9420, 4960), (9350, 4830), (9400, 4300),
             (9400, 3960), (9330, 3800), (9225, 3490), (9180, 3340), (9050, 3150), (8950, 3010), (8640, 2980), (8570, 2850), (8560, 2500), (8430, 2230), (8180, 1950), (8080, 1600),
             (8150, 1330), (8330, 1240), (8330, 330), (8405, 165), (8400, 60), (8440, 0), (8500, -90), (8700, -122), (8985, -128), (9080, -75), (9085, 10), (9060, 210), (8935, 330), (8895, 500), (8868, 595), (8800, 640), (8690, 690), (8640, 800), (8580, 950), (8600, 1160), (8690, 1270), (8790, 1360), (8835, 1410),
             (8820, 1580), (8860, 1900), (8950, 2080), (9090, 2280), (9180, 2490), (9210, 2760), (9300, 2960), (9560, 3090), (9720, 3380), (9722, 3560), (9715, 3660), (9660, 3780), (9750, 4030), (9970, 4240),
             (10140, 4420), (10230, 4600), (10290, 4740), (10350, 4910), (10340, 5060), (10290, 5500), (10200, 5880), (10110, 6280), (10050, 6580), (9930, 6880), (9860, 7080),
             (9840, 7400), (9840, 7700), (9890, 7920), (9880, 8130),
             (9470, 8130), (9445, 8140), (9385, 8230), (9355, 8232), (9264, 8283), (9231, 8253), (9190, 8250), (9168, 8206), (9146, 8160), (9132, 8130)],  # round Kenilworth Centre
    # Paarden Eiland, the factories between the N1 and the harbour: from the port in the west to the bank of the Salt River. In the north it runs out into the bay, where the sea is cut away
    'paarden': [(waterfront.PORT_EAST, 553), (7100, 537), (7435, 497), (7513, 482), (8330, 259), (8362, 250), (8405, 165), (8400, 60), (8440, 0), (8500, -90), (8556, -99), (8548, -200), (8536, -225), (8500, -262), (8486, -290),
                (8484, -318), (8466, -365), (8449, -412), (8420, -450), (8411, -480), (8410, -505), (8400, -530), (8378, -572), (8365, -584), (8315, -612), (8288, -655), (8272, -674), (8256, -684),
                (8238, -702), (8220, -716), (8195, -725), (8172, -741), (8120, -802), (8096, -848), (8056, -892), (8040, -880), (7980, -960), (7900, -960), (7880, -850), (7700, -620), (7560, -510),
                (7400, -455), (7060, -445), (waterfront.PORT_EAST, -445)],
}
AREAS.update(ISLAND)
OLDER = ('tafelberg',)  # lies in the box of the older city, so it is made from that data
ISLAND_CACHE, ISLAND_BBOX = os.environ.get('ISLAND_CACHE', '/tmp/island'), tuple(map(float, os.environ.get('ISLAND_BBOX', '18.285,-34.085,18.52,-33.96').split(',')))
# The made-up road along the south edge, tools/south_road.py. Its two areas come last and take what they need from the others
SOUTH = south_road.rings([*AREAS.values(), *ISLAND.values()]); ISLAND.update(SOUTH); AREAS.update(SOUTH)
NORTH = {'east': ('/tmp/east', (18.46, -33.995, 18.505, -33.91)), 'paarden': ('/tmp/paarden', (18.455, -33.924, 18.488, -33.900))}  # areas north of that, with a cache of their own
# Areas where the sea begins at a line that is made up (CUT in tools/island.py). Streets that would run on across it end at the last corner before it
SHORE = ('kenilworth', 'wynberg', 'plumstead')
# Railways that the map leaves out: the Cape Flats line, and the Simon's Town line south of Diep River, where the trains turn back
NO_RAILS = Polygon([(7000, 13540), (7640, 13540), (8000, 13200), (9300, 12400), (9600, 11700), (10700, 9000), (12000, 9000), (12000, 26000), (0, 26000), (0, 13540)])
OLD = Polygon(SEAM + [(1300, 525), (1300, -1300), (-1000, -1300), (-1000, 410)])  # what the first Sea Point tables keep
# Shapes that Google took for buildings and the aerial pictures show to be a sign gantry and trees beside the N2
MISTAKEN = [(8142, 3140), (8150, 3138)]
# Buildings modelled by hand, so left out of the tables, and water to cut from the ground
SKIP = {'bowl': ('Cape Town Station',), 'waterfront': ('Clock Tower', 'Zeitz Museum of Contemporary Art Africa (MOCAA)')}
WATER = {'waterfront': waterfront.water_area, 'port': waterfront.water_area, 'bowl': waterfront.water_area}  # the bowl holds the end of the Roggebaai Canal
# The 2023 height raster reads high at the harbour: buildings there with a recorded count fit 6.5 m of raster a storey,
# not 3.9, and nothing without a record is known to pass eight. The named ones are counted from published descriptions.
STOREY = {'waterfront': 6.5, 'port': 6.5}
FLOORS = {'waterfront': {'Cape Grace': 5, 'Nedbank': 6, 'One and Only': 7, 'No1 & No2 Silo': 6, 'Two Oceans Aquarium': 3, 'Watershed': 2}}
# Ground that the map says nothing about: bare soil in the suburbs, paving on the quays and concrete in the port
REST = {'east': [(16, Polygon([(9262, 7958), (9300, 7974), (9345, 7994), (9396, 8020), (9412, 8045), (9404, 8068), (9380, 8095), (9230, 8232), (9195, 8225), (9150, 8160), (9118, 8088), (9100, 8030), (9150, 7985), (9195, 7945), (9232, 7945)])),  # Kenilworth Centre
                 (2, Polygon([(9568, 7862), (9590, 7838), (9650, 7840), (9662, 7850), (9600, 7882), (9578, 7896)])), (16, Polygon([(9425, 7880), (9560, 7905), (9700, 7830), (9730, 7900), (9715, 8012), (9640, 8035), (9560, 8042), (9480, 8052), (9440, 8030)])),  # Access Park
                 (16, Polygon([(8243, 1915), (8262, 1934), (8255, 1950), (8300, 1935), (8345, 1915), (8362, 1960), (8380, 2140), (8338, 2166), (8290, 2150), (8228, 2032), (8196, 1948), (8220, 1935)]))],  # Riverlands
        'waterfront': [(3, box(2600, -2400, 3690, 200)), (16, box(3690, -2400, 4700, 500))], 'port': [(16, box(4400, -2400, 7100, 490))],
        # the Foreshore: lawns between the two halves of the wide streets, a car park, a building site, and paving for the rest
        'bowl': [(7, shapely.union_all([Polygon([(3768, 378), (3930, 188), (3972, 205), (3800, 400)]), Polygon([(3895, 300), (4030, 405), (3990, 432), (3870, 335)]), Point(3979, 161).buffer(32), Point(3763, 408).buffer(32)])),
                 (4, box(3600, 105, 3730, 215)), (8, Polygon([(4615, 490), (4660, 530), (4560, 660), (4515, 630)])),
                 (3, Polygon([(3400, -200), (3700, -215), (3880, -100), (4070, 30), (4125, 72), (4310, 130), (4420, 250), (4570, 440), (4640, 560), (4500, 760), (3900, 760), (3560, 640), (3380, 440), (3330, 200)]))]}
QUAYS = ('waterfront', 'port')
FACTORIES = ('paarden',)  # yards behind palisade fences, which city/site-fences.js draws from city/paarden-data.js, so no garden walls
# streets lined with shops lie in here
SHOPPING = {'bowl': [(2150, -120), (2700, -250), (3500, -60), (4000, 600), (3700, 1000), (3100, 1450), (2400, 1500), (2050, 1600)],
            'camps': [(-560, 3640), (-500, 3700), (-640, 4000), (-700, 4190), (-770, 4180), (-640, 3900)],
            'woodstock': [(4452, 1100), (6900, 1150), (6950, 1500), (7600, 1600), (7900, 2600), (7750, 3050), (7300, 2500), (6500, 1900), (4600, 1500)],
            'south': [(7690, 3150), (7900, 3150), (8120, 3560), (8260, 3600), (8260, 3760), (8100, 3780), (8120, 4900), (8250, 4900), (8250, 5080), (8000, 5090), (7750, 5300), (7560, 5700),
                      (7480, 6100), (7440, 6780), (7300, 6780), (7330, 6200), (7080, 6160), (7080, 6000), (7440, 6000), (7700, 5150), (7800, 4950), (7960, 4000)],
            'claremont': [(7280, 6780), (7560, 6780), (7600, 7400), (7560, 7900), (7600, 8130), (7480, 8130), (7380, 7500), (7270, 7200)],
            'bantry': [(-420, 480), (-380, 520), (-420, 560)],
            # Victoria Avenue between Oxford Street and the beach
            'houtbay': [(-3260, 13540), (-3110, 13540), (-3060, 14240), (-3260, 14260)]}
COAST = ('camps', 'bantry', 'bakoven', 'llandudno', 'victoria', 'houtbay', 'paarden')  # areas that slope into the open sea
SHOPS_REACH = {'bowl': 250, 'camps': 0, 'bantry': 0, 'woodstock': 0, 'railway': 0, 'signal': 0, 'south': 0, 'claremont': 0, 'port': 0, 'houtbay': 0, 'kirstenbosch': 0, 'constantia': 0, 'beach': 0, 'peak': 0}
MORE_SHOPS = {'south': re.compile(r'(Dean|Belmont|Durban|Station) (Street|Road)'), 'claremont': re.compile(r'(Cavendish|Vineyard|Warwick|Station|Ralph|Newry|Pearce) (Street|Road|Place)')}
# What a building is that the map gives no use, by the land it stands on. city/m5-places.js gives them their fronts
USES = {'east': {'industrial': 'industrial', 'works': 'industrial', 'retail': 'retail', 'commercial': 'office', 'hospital': 'hospital', 'school': 'school', 'college': 'school'}, 'paarden': {'industrial': 'industrial', 'commercial': 'industrial', 'railway': 'industrial', 'retail': 'retail'}}
# Riverlands in Observatory on a grid of its own: metres south along the street of shops, and metres east from Liesbeek Parkway
RIVERLANDS = lambda *q: Polygon([(8196.4 + .3469 * a + .9379 * b, 1973.3 + .9379 * a - .3469 * b) for a, b in q])
# Buildings that stand on satellite and street pictures and are missing from every map: storeys, use, outline
BUILT = {'east': [  # Riverlands, all of it drawn by city/riverlands.js
    (7, 'office', RIVERLANDS((-274.4, 34), (-274.4, 70.4), (-183, 70.4), (-183, 34))), (8, 'office', RIVERLANDS((-213.9, 81), (-213.9, 187.5), (-179, 187.5), (-179, 81))),
    (8, 'office', RIVERLANDS((-262.5, 107), (-262.5, 212.5), (-231, 212.5), (-231, 107))), (8, 'office', RIVERLANDS((-306, 227.5), (-306, 268.5), (-233, 268.5), (-217, 256), (-217, 227.5))),
    (2, 'office', RIVERLANDS((-302, 308), (-302, 440), (-257, 440), (-233, 365), (-230, 308))), (9, 'office', RIVERLANDS((-291, 314.5), (-291, 364), (-245, 364), (-245, 314.5))),  # two dark blocks on one terrace
    (7, 'retail', RIVERLANDS((-300, 384), (-300, 433), (-254, 433), (-254, 384))), (5, 'office', RIVERLANDS((-92, 16), (-92, 68), (-56, 70), (-43.5, 58), (-43.5, 16))),
    (2, 'retail', Polygon([(8292.1, 1903.7), (8298.1, 1906.2), (8299.8, 1909.2), (8299.8, 1914.7), (8292.6, 1922.7), (8286.1, 1916.7), (8286.1, 1913.2), (8288.6, 1907.7)])),
    (2, 'retail', Polygon([(8282.1, 1923.7), (8288.6, 1926.2), (8289.8, 1928.7), (8289.1, 1932.2), (8285.6, 1937.7), (8278.6, 1939.5), (8273.4, 1936), (8273.1, 1934.5), (8277.1, 1928.7)]))]}
# What the map still has there and is gone: the huts of a building yard, and two sheds by the river
GONE = {'paarden': [shapely.box(6950, 245, 6972, 268)],  # a hut that the map puts across the end of Nereide Street. The stations of the buses are added below BUSWAY
        'east': [box(10009, 8205, 10039, 8235), RIVERLANDS((-320, 10), (-320, 300), (-60, 300), (-60, 178), (-130, 100), (-20, 74), (-20, 10)), RIVERLANDS((20, 44), (20, 62), (70, 62), (70, 44)), RIVERLANDS((120, 145), (120, 180), (150, 180), (150, 145)),
                 Polygon([(8490, 1192), (8504, 1192), (8504, 1204), (8490, 1204)])]}  # a train on a bridge
# Streets without a name of their own, by a point that each passes: metres between the kerbs
WIDE = {'east': [((8262.9, 1985), 8.3), ((8257.6, 1992), 6.5)]}
# Circles that the map draws without saying what they are: the middle, metres to the centre line of the road round it, metres between its kerbs. Traffic goes round clockwise
ROUNDS = {'east': [((8242.7, 1935.3), 14.7, 9.9), ((8250.5, 1787), 12.5, 9.9)]}  # from 10 on they would get lanes
PARKING = {'east': .4, 'paarden': .55}  # where the car parks get painted bays, and the share of them that is taken
LATE = ('railway', 'signal', 'victoria', 'tafelberg', 'newlandsforest')  # these rings take what the others leave
FREEWAYS = ('east',)  # where class motorway gets a tar shoulder with a yellow and a white line, and no pavement, kerb or name plate
shoulder = lambda w: .6 if w <= 7 else 2.5  # metres of tar beside the lanes of a freeway, less along a ramp
WILD = ('signal', 'victoria', 'tafelberg', 'newlandsforest', 'peak')  # roads over open ground: no pavements, lamps or walls, and the car parks along the way can be driven
# Grounds whose lanes count as streets, although the map calls them service roads
VILLAGE = Polygon([(5470, 11572), (5484, 11570), (5497, 11612), (5506, 11600), (5501, 11584), (5540, 11572), (5560, 11563), (5592, 11548), (5625, 11541), (5655, 11553), (5664, 11572), (5662, 11600), (5650, 11655), (5644, 11692), (5644, 11700),
                   (5620, 11702), (5618, 11720), (5612, 11780), (5603, 11834), (5444, 11822), (5410, 11822), (5398, 11806), (5352, 11800), (5317, 11712), (5328, 11692), (5343, 11690), (5325, 11636), (5332, 11627), (5414, 11602), (5425, 11610), (5433, 11632), (5480, 11618)])  # the car parks round Constantia Village
CAMPUS = {'constantia': shapely.union_all([box(2930, 12500, 3420, 13070), VILLAGE.buffer(12), box(5425, 12500, 5700, 12690), box(5985, 10560, 6230, 10790)]),  # Groot Constantia, Constantia Village, the Emporium, Alphen
          'kirstenbosch': Polygon([(4330, 7690), (4560, 7560), (4760, 7620), (4660, 8260), (4500, 8500), (4380, 8480), (4440, 8180), (4350, 7880)]),  # the gates and car parks of the garden
          'south': Polygon([(6560, 4760), (6700, 4450), (6780, 4250), (6700, 4100), (6760, 3930), (7000, 3930), (7260, 4000), (7330, 4300), (7290, 4760), (7000, 4990), (6780, 5080), (6620, 4950)])}
# Streets without pavement, kerb or lamps, with forest or a green verge right beside the tar
BARE = {'kirstenbosch': ('Rhodes Drive', 'Rhodes Avenue')}
SOLID = {'kirstenbosch': ('Rhodes Avenue',)}  # an unbroken line down the middle
# A road in two halves through a suburb, as seen in street pictures: grass and trees between the halves, a pavement of tar
# and garden walls along the outer sides. Beyond the outline the same road is a freeway
DUAL = {'kirstenbosch': ('Edinburgh Drive', box(5900, 7290, 6700, 8800))}
SIDEWALK = 2.2
# Where one of the halves has a third lane, as seen on aerial pictures: does that half go south, between which z, over how many
# metres the lane opens, and how much wider the road gets for it on its outer side and on the side of the strip. Then, in metres
# to the driver's left of the middle: the line between the two lanes that go on, the one beside the new lane, how much further
# out the yellow line runs, and where the two lanes of cars drive, the right one first (city/traffic.js)
THIRD = {'kirstenbosch': [(0, 7734, 7895, 35, 2.4, 0, -1.73, 1.53, 0, -3.35, -.1), (1, 7676, 7738, 18, 0, 0, 1.6, -1.7, 2.1, -.05, 3.05), (1, 8134, 8207, 24, 0, 1.6, .13, -3.3, 1.6, -1.6, 2.1)]}
# A road whose halves have a hard shoulder of tar, a channel of concrete and then the yellow line: how far that lies from the
# kerb. Between the two z the half that goes south has none of it. From the last z on the line between the lanes of the
# half that goes north is unbroken, and both have a white line along the middle strip. As seen in street pictures
SHOULDER = {'kirstenbosch': ('Edinburgh Drive', 2.6, (8780, 8975), 9060)}
# Suburbs of large gardens: every street but the freeway has a lawn between the kerb and the hedges and walls, and no paving
GREEN = ('constantia', 'beach')
# Where a freeway ends for now: beyond which z, and the loop that leads from one half to the other
LOOP = {}  # none now: the M3 ends at the beach road, tools/south_road.py
# Where bare earth lies beside such a road instead of the pavement
EARTH = {'kirstenbosch': box(6380, 8505, 6700, 8900)}
# What stands along its outer sides, as seen in street pictures: 'E' or 'W', from which z to which, the number of its look in
# CITY.wallLooks (city/bishopscourt.js), how much further out than the pavement it stands, and the z of its gates. 0: nothing.
# Where no row says anything, the rule for garden walls decides
FRONTS = {'kirstenbosch': [('W', 7290, 7374, 0), ('W', 7374, 7431, 3), ('W', 7560, 7738, 4, 0, 7690), ('W', 7792, 7864, 5, .4), ('W', 7900, 7990, 6), ('W', 7990, 8080, 7), ('W', 8080, 8195, 8, 0, 8166),
                           ('W', 8225, 8330, 9), ('W', 8330, 8385, 3), ('W', 8425, 8500, 10), ('W', 8500, 8900, 0),
                           ('E', 7290, 7520, 11, 0, 7330), ('E', 7520, 7648, 12), ('E', 7658, 7740, 0), ('E', 7745, 7890, 13), ('E', 7890, 7940, 14, 0, 7912), ('E', 7940, 7990, 15), ('E', 7990, 8066, 11), ('E', 8080, 8200, 14, 0, 8150),
                           ('E', 8200, 8332, 15, 1.6), ('E', 8332, 8405, 16), ('E', 8415, 8688, 0), ('E', 8688, 8792, 17, 4.5)]}
# Paths of bare earth that run along a street: its name, how far from the tar and how wide, between which z, and on the side
# with the higher x (1) or the lower one (-1)
WAYSIDE = {'kirstenbosch': [('Rhodes Avenue', .9, 1.6, (7700, 8440), 1)]}
# Ground seen on aerial pictures, before anything the map says about it: 15 is lawn, 6 is sand, 5 and 1 are bricks
POOLS = shapely.union_all([Polygon([(3089.9, 12801.1), (3109.8, 12823.1), (3113.6, 12819.7), (3093.8, 12797.6)]), Polygon([(3066.9, 12773.3), (3085.9, 12796.6), (3090, 12793.3), (3071, 12770)]), Polygon([(3078, 12779.4), (3081, 12783), (3084, 12780.4), (3081, 12776.8)])])
LAID = {'constantia': [(11, POOLS),  # the long ponds before the old cellar of Groot Constantia, then the sandy squares round them and before the manor house
                       (6, Polygon([(3030, 12801), (3049, 12788), (3060, 12768), (3068, 12760), (3078, 12762), (3092, 12752), (3090, 12738), (3096, 12736), (3101, 12718), (3111, 12718), (3125, 12737), (3133, 12740), (3142, 12747), (3146, 12757), (3154, 12762), (3147, 12772), (3138, 12778), (3122, 12795),
                                    (3114, 12800), (3122, 12814), (3114, 12829), (3098, 12838), (3088, 12834), (3052, 12791), (3038, 12806), (3024, 12802)])),
                       (2, Polygon([(4136.6, 12045.3), (4171.4, 12036.5), (4182.1, 12036.6), (4201, 12041.7), (4207.3, 12043.4), (4206.5, 12048), (4199, 12050), (4180.5, 12045), (4173, 12047), (4139, 12054)])),  # the brick terrace before the shops
                       (13, Polygon([(4160, 11964), (4176, 11960), (4190, 11981), (4204, 11998), (4196, 12001), (4178, 11999), (4160, 12003), (4152, 12000), (4153, 11984)])),  # High Constantia: gravel by the road, then worn tar
                       (4, Polygon([(4146, 12006), (4160, 12003), (4196, 12001), (4204, 11998), (4216, 12008), (4232, 12023), (4246, 12032), (4266, 12046), (4274, 12056), (4262, 12054), (4245, 12052), (4222, 12049), (4205, 12050), (4196, 12048), (4190, 12044), (4194, 12030), (4180, 12024), (4160, 12014)])),
                       (4, Polygon([(3183, 12622), (3213, 12592), (3220, 12601), (3192, 12636)])),  # the car park by the shop of Groot Constantia
                       (0, Polygon([(5476, 12568), (5515, 12561), (5526, 12581), (5547, 12580), (5554, 12628), (5530, 12633), (5498, 12620), (5484, 12604), (5478, 12580)])),  # the car park of the Emporium and the yard behind it
                       (0, Polygon([(5617, 12529), (5664, 12517), (5658, 12539), (5643, 12576), (5632, 12556), (5622, 12542)])),
                       (9, Polygon([(5418, 12426), (5453, 12431), (5440, 12473), (5409, 12457)])),  # the green court of Constantia Primary School
                       ],
        'kirstenbosch': [(15, Polygon([(4622, 7952), (4634, 7936), (4645, 7927), (4688, 7923), (4672, 7965), (4664, 7974)])), (15, Polygon([(4612, 7962), (4624, 7960), (4660, 7981), (4646, 8011), (4622, 8003), (4608, 7985)])),
                         (5, Polygon([(4717, 7893), (4720, 7898), (4691, 7961), (4684, 7958), (4688, 7940), (4702, 7911)])),
                         (16, LineString([(6545, 8517), (6552, 8530), (6572, 8552), (6580, 8563), (6580.5, 8571), (6577, 8580)]).buffer(2.7)),  # the drive of the school
                         (1, Polygon([(4537.4, 8105.4), (4561.5, 8119.7), (4532.8, 8167.8), (4538.9, 8171.5), (4535.4, 8177.4), (4493.2, 8152.2), (4501.0, 8139.1), (4513.0, 8146.3)]))]}  # the court of the visitors' centre
# Where the bays of the car parks are laid out along the lanes that the map has in them. Not in the ones that a file of their own does
STALLS = {'constantia': shapely.union_all([VILLAGE.buffer(12), box(5470, 12510, 5670, 12640), Point(6060, 11330).buffer(75)])}
# Car parks paved with bricks from edge to edge, as seen in street pictures: no tar and no kerbs along their lanes. Then the
# round beds in them, where trees stand: the middle and the radius
PAVED = {'constantia': (VILLAGE, [(5490, 11618, 2.6)]),
         'kirstenbosch': (Polygon([(4569, 8041.7), (4588, 8043.3), (4617, 8043.3), (4622.5, 8048), (4623, 8056), (4615.5, 8066), (4606.7, 8081.7), (4598.3, 8100), (4593.3, 8115), (4586.7, 8130), (4581.7, 8145), (4573.3, 8165), (4570, 8181.7),
                                   (4564.2, 8190.8), (4550, 8180), (4550, 8172), (4566, 8143), (4570, 8133), (4558, 8124), (4529, 8107), (4534.4, 8094.4), (4537.5, 8083.3), (4545.8, 8070), (4555.8, 8059.2), (4563.5, 8046.5)]),
                          [(4579.3, 8052.5, 2.8), (4557.2, 8086.5, 4.6), (4596.7, 8052.5, 2.8), (4568.6, 8099.4, 3.4), (4611.5, 8053.5, 3), (4578.8, 8112.2, 4.6)])}
FREEWAY = ('motorway', 'trunk')  # beside these there is no pavement either, on the island
# Suburbs of houses under tall trees, which the height raster takes for more storeys: the most a home can have
LOW = {'kirstenbosch': 2, 'constantia': 2, 'beach': 2}
# Paths on a structure that is modelled by hand: only the part inside the outline is on the ground
RAISED = {'Centenary Tree Canopy Walkway': box(4060, 8170, 4091, 8210)}  # city/kirstenbosch-garden.js
ALOFT = {'kirstenbosch': LineString([(6489, 8583.4), (6494.2, 8585.1), (6548.8, 8600.8), (6557.8, 8602.8)]).buffer(.4)
         .union(Point(6557.8, 8588.7).buffer(16).difference(Point(6557.8, 8588.7).buffer(12)).difference(box(6540, 8590.5, 6550, 8610)))}  # the footbridge over Edinburgh Drive, city/bishopscourt.js
# Open ground that one can walk all over, away from the streets
OPEN = {'constantia': shapely.union_all([Polygon([(2700, 12250), (3250, 12230), (3800, 12200), (4160, 12230), (4180, 12420), (3650, 12830), (3420, 13110), (3290, 13220), (2960, 13260), (2640, 12980), (2520, 12620)]),  # the vineyards of Groot Constantia
                                         Polygon([(5720, 11190), (5900, 11180), (5990, 11200), (5760, 11470), (5690, 11440)])]),  # Alphen Common
        'kirstenbosch': Polygon([(4870, 7640), (4640, 8060), (4540, 8280), (4560, 8470), (4300, 8500), (4080, 8640), (3860, 8640), (3700, 8640), (3500, 8800), (3650, 8200), (3850, 7700), (4300, 7350), (4640, 7300)])}
# Measured on aerial pictures: the width of a street, and the straight line its middle follows where the map is a metre or two off
WIDTHS = {('south', 'Finsbury Avenue'): 6, ('kirstenbosch', 'Rhodes Drive'): 7.4, ('kirstenbosch', 'Rhodes Avenue'): 8.4, ('kirstenbosch', 'Upper Bebington Avenue'): 4,
          **{('constantia', n): 8.4 for n in ('Constantia Main Road', 'Spaanschemat River Road', 'Ladies Mile Extension', 'Ladies Mile Road', 'Kendal Road', 'Firgrove Way')}, ('constantia', 'Groot Constantia Road'): 6.4, ('wynberg', 'Constantia Road'): 7.6,
          ('wynberg', 'Wolfe Street'): 7.4, ('wynberg', 'Durban Road'): 6.8, ('wynberg', 'Church Street'): 11.5}
# Or a width for each stretch, from z to z, and how far its middle lies west of the mapped line. Read off the kerbs in street
# pictures and in pictures from above. '>' and '<' are the two halves of a divided road, the way south and the way north
MAIN_ROAD = {'Main Road': [
    (8320, 8658, 9.1, -0.15), (8658, 8734, 9.2, 0), (8734, 8857, 10.3, 0.25), (8857, 8923, 11.6, 0.9), (8923, 8950, 11.1, 0.35), (8950, 9143, 9.5, 0.15), (9143, 9302, 9.4, 0.3),
    (9302, 9476, 9.5, 0.15), (9476, 9585, 9.9, 0.35),
    (9585, 9625, 10.3, .95), (9625, 9680, 9.5, .2), (9680, 9775, 9.2, -.45), (9775, 9900, 8.8, .1), (9900, 9950, 8.2, .6), (9950, 10030, 9.1, 0),
    (10030, 10098, 10.7, -0.65), (10098, 10319, 9.7, -0.45), (10319, 10479, 9.6, -0.5), (10479, 10639, 9.5, -0.05), (10639, 10709, 9.9, 0.35), (10709, 10829, 7.8, -0.5), (10829, 10894, 9.2, -0.1),
    (10894, 10928, 10.8, 0.2), (10928, 11000, 12, 0), (11000, 11076, 12.2, 0.1), (11076, 11184, 12.3, 0.15), (11184, 11367, 12.9, -0.05), (11367, 11520, 13.8, -0.1), (11520, 11672, 14.4, -0.2),
    (11672, 11680, 14.4, -0.6), (11680, 11684, 14, 0), (11995, 12006, 13.8, -1.5), (12006, 12032, 13.1, -1.25), (12032, 12045, 11.3, -0.35), (12045, 12257, 9.9, 0.15), (12257, 12297, 9.8), (12409, 12428, 9.8), (12428, 12574, 10.2, 0.1), (12574, 13001, 10.6, 0.3), (13001, 13160, 11, 0.5),
    (13160, 13299, 10.7, 0.35), (13299, 13627, 10.9, 0.05), (13627, 13745, 11.2, 0.4), (13745, 13898, 10.6, 0.5), (13898, 14050, 9.6, 0.3)],
  'Main Road<': [
    (11684, 11727, 9.2, -0.6), (11727, 11736, 9.8, -1.3), (11736, 11814, 9.1, -0.95), (11814, 11883, 7.6, 0.3), (11883, 11913, 8.4, 0.6), (11913, 11947, 8, 0.8), (11947, 11972, 8.4, 0.6), (11972, 11995, 10.1, -0.45), (12297, 12409, 5.2)],
  'Main Road>': [
    (11684, 11697, 9.6, -2.2), (11697, 11727, 8.8, -1.6), (11727, 11736, 8.8, -0.2), (11736, 11814, 8.2, -0.5), (11814, 11883, 10, -1.2), (11883, 11913, 8.6, 0.2), (11913, 11946, 7.7, 0.05), (11946, 11980, 8.1, 0.45), (11980, 11995, 8, -1.4), (12297, 12409, 5.2)]}
WIDTHS.update(south_road.WIDTHS)
WIDTHS.update({(a, n): u for a in ('kenilworth', 'wynberg', 'plumstead') for n, u in MAIN_ROAD.items()})
# Stretches of a street whose kerbs run dead straight while the map draws two halves that part and meet again: from where to where the
# middle goes, how wide the road is, and how far from the middle the halves lie. Their table holds only widths there
STRAIGHT = {'plumstead': {'Main Road': [((7515, 12257), (7487.4, 12428), 10, 2.4)]}}
# Lay-bys beside a street: from z to z, which side (1 west, -1 east), and how far from the mapped middle they reach
BAYS = {'kenilworth': [('Main Road', 8684, 8727, -1, 7.8), ('Main Road', 8740, 8828, -1, 11.2), ('Main Road', 8763, 8799, 1, 8), ('Main Road', 8866, 8923, -1, 9), ('Main Road', 8945, 8974, -1, 8),
                ('Main Road', 9670, 9698, 1, 7.4)],
        'wynberg': [('Main Road', 9713, 9742, 1, 6.4), ('Main Road', 9862, 9890, 1, 5.9), ('Main Road', 10098, 10196, 1, 6.6), ('Main Road', 10221, 10262, 1, 6.7), ('Main Road', 10272, 10317, 1, 6.7),
                ('Main Road', 10347, 10386, -1, 8), ('Main Road', 10515, 10596, -1, 7.4), ('Main Road', 10575, 10608, 1, 7.1), ('Main Road', 10718, 10827, 1, 5.7), ('Main Road', 10745, 10807, -1, 6.6)],
        'plumstead': [('Main Road', 10997, 11043, -1, 8.2), ('Main Road', 12426, 12475, 1, 6.8), ('Main Road', 13231, 13300, -1, 5.9), ('Main Road', 13636, 13720, -1, 7.4)]}
# The same for main roads: the width between the kerbs where both ways share it, and of each half where it is divided. Two
# lanes in a half are 7 to 9.9 m wide, three are 10 m or more, and four lanes without a middle need 11.5 m
MAIN = {'east': {'Kromboom Parkway': (10, 7.2), 'Black River Parkway': (10, 10.9), 'Settlers Way': (10, 10.8), 'Klipfontein Road': (10, 9), 'Chichester Road': (10, 7.2), 'Imam Haron Road': (9.6, 7.2),
                 'Milner Road': (11.8, 7), 'Belvedere Road': (11, 7), 'Keurboom Road': (9.4, 7), 'Rosmead Avenue': (10, 9), 'Voortrekker Road': (10, 10), 'Sawkins Road': (6.4, 6.4)},
        'paarden': {'Marine Drive': (10, 10.4)}}
# What lies between the two halves of a road: 15 is grass, 16 is concrete
MIDDLE = {'east': {'Klipfontein Road': 15, 'Chichester Road': 15, 'Doncaster Road': 15, 'Koeberg Road': 15, 'Rosmead Avenue': 15, 'Voortrekker Road': 15, 'Berkley Road': 15, 'Imam Haron Road': 15,
                   'Raapenberg Road': 16, 'Milner Road': 15, 'Belvedere Road': 16, 'Keurboom Road': 16, 'Black River Parkway': 16, 'Settlers Way': 16}, 'paarden': {'Marine Drive': 15}}
LANE = {('houtbay', "Chapman's Peak Drive"): 4}  # one lane of these streets where the map draws each lane by itself, as at a toll plaza
NARROW = {'kirstenbosch': [(Point(1888.9, 10641.2).buffer(15), 7), (box(1830, 10600, 1940, 10670), 5.4)]}  # and in here every one-way piece is so wide
MOVED = {'Finsbury Avenue': ((6150, 6875.3), (6412.7, 6566.9))}
RENAMED = {'Breakwater Lane': 'Breakwater Boulevard'}  # as on its street signs, at the V&A Waterfront
PLAIN = {'south': 12, 'claremont': 12, 'kirstenbosch': 9, 'constantia': 9, 'beach': 9}  # how far from the street trees are drawn plainly, less than elsewhere because there are so many
LANE = {('houtbay', "Chapman's Peak Drive"): 4}  # one lane of these streets where the map draws each lane by itself, as at a toll plaza
# Roads that are not on the map: name, class, line, and 1 if one way
ADDED = dict(south_road.ROADS)
# Ground without streets that belongs to the player as well: the harbour with its piers, and the beach down to the water
INSIDE = ('constantia',)  # areas that reach the made-up shore of the island: nothing is built beyond it
PAST = {'houtbay': box(-1400, 16433, -1100, 16700)}  # streets are left out in here: the real Chapman's Peak Drive goes on where the climb of tools/south_road.py takes over
MOUNTAIN = {'houtbay': shapely.MultiPolygon([box(-2100, 14950, -1000, 16240), box(-1400, 16355, -1000, 16700)])}  # roads without pavements, kerbs or lamps
SMOOTH = {'houtbay': box(-4500, 9500, 2500, 17000), 'llandudno': box(-3500, 10260, -3300, 10450), 'constantia': box(1500, 9300, 6500, 14700), 'kirstenbosch': box(1700, 8800, 4000, 10800)}  # in here the main streets get soft bends instead of corners
TARRED = ('houtbay', 'beach', 'kenilworth', 'wynberg', 'plumstead')  # the pavements are tar, not brick
SHOULDERS = {'houtbay': {'Hout Bay Main Road': box(-2590, 10000, 2500, 12570), 'Victoria Road': box(-3500, 10000, -3000, 12400)}}  # in here these streets have grass beside them instead of pavements
CIRCLES = {'houtbay': [(-2365.5, 13958.3, 17), (-2633, 12629, 17)], 'kirstenbosch': [(1888.9, 10641.2, 14.5)]}  # traffic circles that the map data has as two-way streets: x, z and how far out the ring lies
BY_HAND = {'houtbay': houtbay_ground, 'kirstenbosch': nek_ground}  # car parks, kerb islands and forecourts that were measured by hand
HUDDLED = {'houtbay': [  # homes that stand wall to wall: no garden walls
    [(-2590, 12440), (-2480, 12330), (-2340, 12375), (-2225, 12290), (-2205, 12130), (-2010, 12070), (-1680, 12360), (-1680, 12470), (-2000, 12810), (-2060, 12650), (-2270, 12650), (-2280, 12790), (-2510, 12800), (-2620, 12640)],
    [(-4640, 15260), (-4270, 15290), (-4000, 15300), (-3980, 15390), (-3800, 15410), (-3700, 15400), (-3625, 15440), (-3600, 15740), (-3720, 15860), (-3900, 15860), (-4420, 15530), (-4640, 15420)]]}
GROUNDS = {'houtbay': [[(-3440, 14540), (-3380, 14480), (-3300, 14500), (-3330, 14590), (-3290, 14700), (-3250, 14800), (-3270, 14970), (-3310, 14972), (-3310, 14900), (-3560, 14990), (-3560, 15260), (-3420, 15300), (-3330, 15180),
                        (-3230, 15040), (-3180, 14990), (-3170, 15030), (-3270, 15110), (-3370, 15300), (-3420, 15440), (-3740, 15300), (-3760, 14960), (-3700, 14800)],
                       [(-3330, 14560), (-3150, 14460), (-2850, 14420), (-2560, 14480), (-2250, 14690), (-2230, 14600), (-2450, 14400), (-2900, 14360), (-3300, 14430), (-3420, 14500)],
                       [(-3690, 14800), (-3760, 14790), (-3850, 14850), (-3870, 14960), (-3810, 15010), (-3740, 14970)]]}  # the slope behind the cleared site beside Harbour Road
LANES = {'south': ('Rhodes Memorial',)}  # single service roads that count as streets as well
LAWNS = {'south': Polygon([(5300, 7500), (5300, 6600), (6600, 5500), (7450, 5500), (7450, 6800), (6900, 7050)])}  # Newlands: grass between the kerb and the garden walls
WINDOW = box(-1500, -2400, 9600, 8600)
GP_LIMIT = None


def ring_of(name, front=True):
    """The ground of an area, with the ends of its roads at the coast and its beach. `front`: with that of its coast road too, from tools/seafront.py."""
    ring = Polygon(AREAS[name]).buffer(0)
    if name in LATE: ring = ring.difference(shapely.union_all([Polygon(AREAS[k]).buffer(0) for k in AREAS if k not in LATE]))
    if name in ISLAND and name != 'east': ring = ring.difference(Polygon(AREAS['east']))  # which takes all of Kenilworth Centre
    if name not in SOUTH: ring = ring.difference(shapely.union_all([Polygon(p).buffer(0) for p in SOUTH.values()]))
    ring = coast_ends.land(name, ring)
    return max(polys(seafront.ring(name, ring) if front else ring), key=lambda p: p.area)


def closed(g, r):
    return g.buffer(r, quad_segs=4).buffer(-r, quad_segs=4)


ROUNDED = ('kenilworth', 'wynberg', 'plumstead')
def corners(R, walls):
    """At a street corner the kerb goes round in an arc: the tar between that arc and the point where two straight kerbs would
    meet. The arc is wider on a main road, and tighter where a building stands close to the corner."""
    tar = shapely.union_all([flat(p, w, 0) for n, w, p, *_ in R]); main = shapely.union_all([flat(p, w, 1) for n, w, p, *_ in R if w >= 9] or [Polygon()])
    stand, out = STRtree(walls), []
    for r in (8, 6, 4.5, 3, 2):
        for g in polys(closed(shapely.union_all([tar, *out]), r).difference(shapely.union_all([tar, *out]))):
            if g.area < .3 or g.area > 1.4 * r * r or r > 5 and not g.intersects(main): continue
            if len(stand.query(g, predicate='dwithin', distance=1.3)) == 0: out.append(g.buffer(.05))
    return out


def filled(g):
    return shapely.union_all([Polygon(p.exterior) for p in polys(g)])


def table(html, name):
    line = next(l for l in html.split('\n') if l.startswith(f'const {name}='))
    return json.loads(line[line.index('=') + 1:])


def green_point_limit(html):
    G = table(html, 'GP')
    whole = Polygon(G['shore'] + gp.INLAND + [(1238, -604), (1262, -1048), (1268, -1172)]).buffer(0)
    return max(polys(whole), key=lambda p: p.area)


# ------------------------------------------------------------------ source rows
def segments():
    """Every street and railway on the map. The new eastbound side of Imam Haron Road is still being built: its lane over the
    railway ends in the air beside the bridge of Stanhope Road. Until the map shows how they meet, it leaves that bridge at its east end.
    The siding from the yard at Woodstock across Newmarket Street and Sir Lowry Road to Chapel Street was lifted long ago and tarred
    over, so it ends in the yard."""
    rows = gp.fetch('transportation', 'segment')
    for x in rows:
        if x['id'][:8] in ('15f59e26', 'f79b81c2'): x['g']['coordinates'] = list(x['g']['coordinates'])  # some versions of shapely hand out a tuple
        if x['id'] == '15f59e26-101c-49bd-b0a2-f48aa2ba2f54' and len(x['g']['coordinates']) == 9: del x['g']['coordinates'][0]
        if x['id'] == 'f79b81c2-bb14-4938-8639-d98f39616fce':
            x['g']['coordinates'][:2] = [[18.385 + 7653.8 / 92400, -33.916 - 7458.2 / 110920]]; x['level_rules'] = x['road_flags'] = None
    return rows


def load():
    rows = {k: segments() if k == 'segment' else gp.fetch(t, k) for t, k in (('buildings', 'building'), ('transportation', 'segment'), ('base', 'land_use'), ('base', 'land'), ('base', 'water'), ('base', 'infrastructure'))}
    for r in rows.values():
        for x in r:
            x['w'] = world(shape(x['g']))
            x['name'] = (x.get('names') or {}).get('primary') or ''
            x['name'] = RENAMED.get(x['name'], x['name'])
            x['tags'] = dict(x.get('source_tags') or [])
            if x['name'] in MOVED:
                a, b = np.array(MOVED[x['name']]); u = (b - a) / np.hypot(*(b - a)); x['w'] = shapely.transform(x['w'], lambda q: a + ((q - a) @ u)[:, None] * u)
    return rows


OPEN_BUILDINGS = 'https://storage.googleapis.com/open-buildings-data/v3/polygons_s2_level_6_gzip_no_header/1dcd_buildings.csv.gz'
UNMAPPED = ('south', 'claremont', 'east', 'houtbay', 'kirstenbosch', 'constantia', 'paarden', 'beach')  # here Overture misses most houses, so the footprints that Google found on satellite pictures fill the gaps
SURE = .65             # the least confidence taken

# Kenilworth, Wynberg and Plumstead with Diep River: Main Road and the shops at the stations, Rosmead Avenue, and Wolfe Street in the old village
SHOPPING.update({'kenilworth': [(7480, 8100), (7640, 8100), (7850, 8650), (8230, 8650), (8230, 8800), (7850, 8800), (7800, 9620), (7640, 9620), (7640, 9100), (7690, 8600)],
                 'wynberg': [(7090, 9770), (7640, 9750), (7640, 9560), (8180, 9560), (8180, 9950), (7960, 10020), (7900, 10500), (8000, 10650), (7800, 10980), (7600, 10980), (7680, 9870), (7300, 9870), (7230, 10350), (7090, 10350)],
                 'plumstead': [(7590, 10960), (7780, 10960), (7700, 11650), (7920, 11700), (7850, 12000), (7680, 12020), (7540, 13150), (7400, 13650), (7280, 13650), (7420, 12700), (7500, 11900), (7440, 11650)]})
MORE_SHOPS.update({'kenilworth': re.compile(r'(Kenilworth|Rosmead) (Road|Avenue)'), 'wynberg': re.compile(r'(Wolfe|Church|Maynard|Durban|Station|Broad|Ottery|Park|Rockley) (Street|Road)'),
                   'plumstead': re.compile(r'(Gabriel|Victoria|Southfield) Road')})
SHOPS_REACH.update(dict.fromkeys(SHORE, 0)); PLAIN.update(dict.fromkeys(SHORE, 12)); UNMAPPED += SHORE; BESIDE['kenilworth'] = ('south', 'claremont')
OPEN.update({k: Polygon(AREAS[k]).buffer(0) for k in SHORE})  # commons, parks, sports fields, and the racecourse: all of it is open


def unmapped(rows, near):
    """Google Open Buildings footprints, version 3, where Overture has no building, in the form of its rows."""
    path = f'{CACHE}/open_buildings.json'
    if not os.path.exists(path):
        import csv, gzip, io, urllib.request
        from shapely import wkt
        a, b, c, d = gp.BBOX; got = []
        with urllib.request.urlopen(OPEN_BUILDINGS) as f:
            for lat, lon, area, sure, ring, code in csv.reader(io.TextIOWrapper(gzip.GzipFile(fileobj=f), 'utf8')):
                if b < float(lat) < d and a < float(lon) < c: got.append([code, float(sure), shapely.geometry.mapping(wkt.loads(ring))])
        json.dump(got, open(path, 'w'))
    known = [x['w'].buffer(0) for x in rows['building']]; tree, out = STRtree(known), []
    for code, sure, g in json.load(open(path)):
        w = world(shape(g)).buffer(0)
        x, z, *_ = w.bounds
        if sure < SURE or w.area < 14 or not (near[0] - 60 < x < near[2] and near[1] - 60 < z < near[3]): continue
        if sum(known[i].intersection(w).area for i in tree.query(w)) > .1 * w.area: continue
        if any(w.contains(Point(p)) for p in MISTAKEN): continue
        touch = [known[i] for i in tree.query(w, predicate='intersects')]
        if touch: w = max(polys(w.difference(shapely.union_all(touch).buffer(.05))), key=lambda p: p.area, default=Polygon())  # two roofs in one place would flicker
        if w.area < 14: continue
        out.append(dict(id='google ' + code, g=g, w=w, name='', num_floors=None, height=None, tags={}, **{'class': None}))
    return out


def one_way(x):
    """1 when traffic only follows the line, -1 when only against it, 0 when both ways."""
    for a in x.get('access_restrictions') or []:
        w = a.get('when') or {}
        if a['access_type'] == 'denied' and w.get('heading') and not w.get('using') and (not w.get('mode') or 'vehicle' in w['mode'] or 'car' in w['mode']):
            return 1 if w['heading'] == 'backward' else -1
    return 0


def beach_of(ring):
    """The ground beside an area where the sea begins at a made-up line: from its ring to the water and on."""
    held = gp.CACHE, gp.BBOX
    import island
    gp.CACHE, gp.BBOX = held  # island reads this file again, which sets them back
    beach = LineString(island.CUT).buffer(190); edge = shapely.union_all([LineString(q) for q in zip(ring.exterior.coords, ring.exterior.coords[1:]) if all(beach.contains(Point(p)) for p in q)])
    side = Polygon(island.CUT + [(-1700, 30000), (30000, 30000), (30000, -9000), (8040, -9000)]).buffer(0)
    return shapely.union_all([side, edge.buffer(200)]).difference(shapely.union_all([Polygon(AREAS[k]).buffer(0) for k in AREAS] + [ring]))


def ashore(segments, ring, beyond):
    """The streets of an area whose sea begins at a made-up line. A piece between two corners that crosses that line is left
    out, and so is what then leads nowhere, back to the last corner. Dead ends that are real stay."""
    near = ring.buffer(400); shapely.prepare(near); shapely.prepare(beyond)
    pieces, rest = [], []
    for x in segments:
        if x['subtype'] != 'road' or x['class'] not in (*DRIVE, 'service') or x['w'].geom_type != 'LineString' or not x['w'].intersects(near): rest.append(x); continue
        c = sorted({c['at']: c['connector_id'] for c in x['connectors']}.items()); pieces += [(x, a, b, i, j, substring(x['w'], a, b, normalized=True)) for (a, i), (b, j) in zip(c, c[1:]) if b - a > 1e-9]
    ends = lambda ps: collections.Counter(k for p in ps for k in p[3:5])
    whole = ends(pieces); left = [p for p in pieces if p[5].intersection(beyond).length < 1]
    while True:
        now = ends(left); more = [p for p in left if not any(now[k] == 1 and whole[k] > 1 for k in p[3:5])]
        if len(more) == len(left): break
        left = more
    print('left out by the sea', len(pieces) - len(left), 'pieces of street')
    kept = collections.defaultdict(list)
    for x, a, b, *_ in left:
        k = kept[id(x)]
        if k and abs(k[-1][2] - a) < 1e-9: k[-1][2] = b
        else: k.append([x, a, b])
    for x, a, b in (p for k in kept.values() for p in k):
        if a <= 0 and b >= 1: rest.append(x); continue
        part = lambda f: {**f, 'between': [(max(a, f['between'][0]) - a) / (b - a), (min(b, f['between'][1]) - a) / (b - a)]} if f.get('between') else f
        rest.append({**x, 'w': substring(x['w'], a, b, normalized=True), 'road_flags': [part(f) for f in x.get('road_flags') or [] if not f.get('between') or f['between'][0] < b and f['between'][1] > a]})
    return rest


def rails(rows):
    """Every railway track that is still there."""
    lost = lambda x: any('is_abandoned' in (f.get('values') or []) for f in x.get('rail_flags') or [])
    return [l for x in rows['segment'] if x['subtype'] == 'rail' and x['class'] in ('standard_gauge', 'unknown') and x['w'].geom_type == 'LineString' and not lost(x)
            for l in (lines(x['w'].difference(NO_RAILS)) if x['w'].intersects(NO_RAILS) else [x['w']])]


def station_halls(whole, rows):
    """The parts of Cape Town Station that are clear of the tracks and platforms."""
    busy = shapely.union_all([x['w'].buffer(9) for x in rows['infrastructure'] if x['class'] == 'platform' and x['tags'].get('railway')] + [l.buffer(5) for l in rails(rows)])
    return [p for p in polys(whole.buffer(0).difference(closed(busy, 12)).buffer(-4).buffer(4)) if p.area > 400]


def bridges(x):
    """The line split into (piece, is it on a bridge)."""
    spans = [f.get('between') or [0, 1] for f in x.get('road_flags') or [] if 'is_bridge' in (f.get('values') or [])]
    if not spans: return [(x['w'], False)]
    cuts = sorted({0, 1, *[v for s in spans for v in s]})
    return [(substring(x['w'], a, b, normalized=True), any(s[0] <= (a + b) / 2 <= s[1] for s in spans)) for a, b in zip(cuts, cuts[1:]) if b - a > 1e-6]


DRIVE = ('motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street')
STREETY = re.compile(r'\b(Road|Way|Street|Drive|Boulevard|Avenue|Lane|Close|Crescent|Mall|Square|Terrace)\b')


def looped(rows, name):
    """The streets of the map, but for a freeway that ends here in a loop, which leads back on the other half."""
    if name not in LOOP: return rows['segment']
    street, end, loop = LOOP[name]; keep = box(-1e5, -1e5, 1e5, end); out = []
    for x in rows['segment']:
        if x['name'] == street and x['w'].bounds[3] > end: x = {**x, 'w': x['w'].intersection(keep)}
        if x['w'].length > .5: out.append(x)
    return out + [dict(id='loop', subtype='road', name='', subclass='link', road_flags=None, access_restrictions=[dict(access_type='denied', when=dict(heading='backward'))], w=LineString(loop), **{'class': 'motorway'})]


def streets(rows, zone, walls, name):
    near = zone; shapely.prepare(near)
    kept, decks, walks = [], [], collections.defaultdict(list)
    for x in looped(rows, name):
        if x['subtype'] != 'road' or x['w'].geom_type != 'LineString' or not x['w'].intersects(near): continue
        if any('is_tunnel' in (f.get('values') or []) for f in x.get('road_flags') or []): continue
        c, n = x['class'], x['name']
        if c in DRIVE or c == 'service' and (STREETY.search(n) or name in WILD or n in LANES.get(name, ()) or name in CAMPUS and x.get('subclass') is None and x['w'].length > 40 and CAMPUS[name].contains(x['w'])):
            for g, up in bridges(x):
                if g.length > .5: (decks if up else kept).append(dict(g=g, n=n, c=c, way=one_way(x), link=x.get('subclass') == 'link'))
        elif x.get('subclass') in ('sidewalk', 'crosswalk'): continue
        elif c in ('service', 'track'): walks[n, 4].append(x['w'])
        elif c in ('pedestrian', 'cycleway'): walks[n, 5 if c == 'pedestrian' else 2].append(x['w'])
        elif n in RAISED: walks[n, 2].append(x['w'].intersection(RAISED[n]))
        elif c in ('footway', 'path', 'steps'): walks[n, 2] += lines(x['w'].difference(ALOFT[name])) if name in ALOFT else [x['w']]
    kept += [dict(g=LineString(p), n=n, c=c, way=way, link=False) for n, c, p, way in ADDED.get(name, [])]
    for x, z, r in CIRCLES.get(name, []):  # everybody goes round clockwise
        for k in kept:
            if k['way'] or any(math.hypot(u - x, v - z) > r for u, v, *_ in k['g'].coords): continue
            (a, b), (u, v) = k['g'].coords[0][:2], k['g'].coords[-1][:2]; k['way'] = 1 if (a - x) * (v - z) > (b - z) * (u - x) else -1
    # a bridge that no street or railway passes under is just part of the street,
    below = [k['g'] for k in kept] + rails(rows); under = STRtree(below)
    over = [d for d in decks if any(d['g'].crosses(below[i]) and below[i].intersection(d['g'].buffer(3)).length > 5 for i in under.query(d['g']))]
    rest = [d for d in decks if d not in over]
    while True:  # nor is one that such a bridge runs on into
        tips = [Point(d['g'].coords[k]) for d in over for k in (0, -1)]
        more = [d for d in rest if any(Point(d['g'].coords[k]).distance(t) < 1 for k in (0, -1) for t in tips)]
        if not more: break
        over += more; rest = [d for d in rest if d not in more]
    kept, decks = kept + rest, over
    # width by class, never wider than the gap between the buildings along the street
    tree, room = STRtree(walls), collections.defaultdict(list)
    for k in kept:
        for t in np.arange(4, k['g'].length, 8) if walls else ():
            p = k['g'].interpolate(t); i = tree.nearest(p); room[k['n'], k['c']].append(walls[i].distance(p))
    old = Polygon(SHOPPING.get(name, SHOPPING['bowl']))
    groups = collections.defaultdict(list)
    for k in kept:
        c, n = k['c'], k['n']
        w = 7 if k['link'] else 10 if c in ('motorway', 'trunk', 'primary', 'secondary') else 6 if c == 'service' else 7
        if c in ('tertiary', 'residential', 'unclassified') and re.match(r'(Long|Loop|Bree|Kloof|Adderley|Burg|St Georges|Wale|Strand|Plein|Corporation|Buitenkant|Darling|Hertzog|Heerengracht|Riebeek|Waterkant|Hans Strijdom|Prestwich|Somerset|Orange|Roeland|Longmarket|Shortmarket|Hout|Castle|Church)\b', n) and old.contains(k['g'].centroid): w = 10
        if c == 'secondary' and not k['way']: w = 10
        if n == 'High Level Road': w = 8
        if n == 'Signal Hill Drive': w = 7
        d = room[n, c]
        near_ = next((m for q, m in WIDE.get(name, ()) if k['g'].distance(Point(q)) < .7), 0)
        for (x, z), r, m in ROUNDS.get(name, ()):
            q = [(a - x, b - z) for a, b in k['g'].coords]
            if all(abs(math.hypot(*c) - r) < 1.2 for c in q): near_, k['way'] = m, 1 if q[0][0] * q[1][1] > q[0][1] * q[1][0] else -1
        half = n + ('>' if k['g'].coords[-1][1] > k['g'].coords[0][1] else '<') if k['way'] == 1 else n + ('<' if k['g'].coords[-1][1] > k['g'].coords[0][1] else '>') if k['way'] else n
        v = WIDTHS.get((name, half), WIDTHS.get((name, n)))
        if near_: w = near_
        elif v: w = whole(v, w) if isinstance(v, list) else v
        elif k['way'] and (name, n) in LANE: w = LANE[name, n]
        elif n in MAIN.get(name, ()) and c in ('motorway', 'primary', 'secondary', 'tertiary') and not k['link']: w = MAIN[name][n][bool(k['way'])]
        elif d:
            fit = 2 * (np.percentile(d, 15) - (1.6 if w >= 7 else .6))
            if fit < w: w = next((v for v in (10, 8, 7, 6, 5) if v <= fit), 4.2)
        if k['way']: w = next((v for q, v in NARROW.get(name, []) if q.contains(k['g'])), w)
        g = k['g'] if k['way'] >= 0 else k['g'].reverse()
        if isinstance(w, list): g = shifted(g, w)
        for a, b, _, off in STRAIGHT.get(name, {}).get(n, ()): g = straightened(g, a, b, off if k['way'] else 0)
        for part, u in [(g, w)] if not isinstance(w, list) else [(q, u[2]) for u in w for q in lines(g.intersection(box(-1e5, u[0], 1e5, u[1])))]:
            groups[n, u, abs(k['way']), c].append(part)
    for n, z0, z1, side, reach in BAYS.get(name, ()): W.setdefault('bays', []).append(lay_by(linemerge([k['g'] for k in kept if k['n'] == n]), z0, z1, side, reach))
    for u in STRAIGHT.get(name, {}).values(): W.setdefault('bays', []).extend(LineString(s[:2]).buffer(s[2] / 2, cap_style='flat') for s in u)
    R = []
    for (n, w, way, c), g in sorted(groups.items(), key=lambda t: str(t[0])):
        m = shapely.line_merge(shapely.MultiLineString(g), directed=bool(way)) if len(g) > 1 else g[0]
        soft = SMOOTH.get(name) if w >= 7 and c not in ('residential', 'living_street', 'service', *FREEWAY) else None
        for l in lines(m):
            for u in lines((bent(l, soft) if soft else l).intersection(zone)):
                for q in unfolded(u if soft else u.simplify(.12)):
                    if q.length > 2.5: R.append([n, w, fine(q, l) if soft else pts(q.coords), way, int(c != 'motorway' and w >= 6 and bool(SHOPS.match(n) or name in MORE_SHOPS and MORE_SHOPS[name].match(n)) and old.buffer(SHOPS_REACH.get(name, 250)).contains(q.centroid)), c])
    P = []
    for (n, w), g in sorted(walks.items()):
        for l in lines(linemerge(g) if len(g) > 1 else g[0]):
            for q in lines(l.intersection(zone)):
                if q.length > 2.5: P.append([n, w, pts(q.simplify(.12).coords)])
    broad = lambda d: 7.5 if d['link'] else MAIN[name][d['n']][1] + 3 if name in FREEWAYS and d['c'] == 'motorway' and d['n'] in MAIN[name] else 10.5
    D = [[round(broad(d), 1), pts(q.simplify(.3).coords)] for d in decks for q in lines(d['g'].intersection(zone)) if q.length > 4]
    return R, P, D


def whole(stretches, w):
    """The measured stretches of a street, with `w` for its width in the gaps between them and at both ends."""
    z, out = -1e5, []
    for u in sorted(stretches):
        if u[0] > z: out.append((z, u[0], w))
        out.append(u); z = u[1]
    return [*out, (z, 1e5, w)]


def straightened(l, a, b, off):
    """A line that runs north and south, laid on the straight from `a` to `b` where it passes there. Half of a divided road lies `off`
    from it, the way south to the east and the way north to the west, and swings out and in over 12 m."""
    c = list(l.coords); z0, z1 = max(a[1], min(c[0][1], c[-1][1])), min(b[1], max(c[0][1], c[-1][1]))
    if z1 - z0 < 1: return l
    side = off if c[-1][1] > c[0][1] else -off
    return LineString([(a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + side * min(1, (z - z0) / 12, (z1 - z) / 12), z) if z0 <= z <= z1 else (x, z) for x, z in l.segmentize(4).coords])


def shifted(l, stretches):
    """A line that runs north and south, moved to the side by what its stretch asks for, with a slant of 8 m from one to the next."""
    side = lambda z: next((u[3] if len(u) > 3 else 0 for u in stretches if u[0] <= z < u[1]), 0)
    ease = lambda z: np.mean([side(z + o) for o in np.arange(-4, 4.1, 1)])
    ends = sorted(z for u in stretches for z in (u[0], u[1]) for z in (z - 4, z, z + 4))
    c, out = list(l.coords), []
    for a, b in zip(c, c[1:]):
        out.append(a); cuts = [z for z in ends if min(a[1], b[1]) + .1 < z < max(a[1], b[1]) - .1]
        out += [(a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]), z) for z in (cuts if a[1] < b[1] else cuts[::-1])]
    return LineString([(x - ease(z), z) for x, z in out + [c[-1]]])


def lay_by(l, z0, z1, side, reach):
    """The ground of a lay-by: a strip along the middle line `l`, slanting in and out at its ends."""
    q = lines(l.intersection(box(-1e5, z0, 1e5, z1)))
    if not q: return Polygon()
    p = np.array(max(q, key=lambda q: q.length).segmentize(1).coords); d = np.gradient(p, axis=0); d /= np.hypot(*d.T)[:, None]
    if p[0][1] > p[-1][1]: d = -d  # as if it ran south
    t = np.minimum(np.abs(p[:, 1] - z0), np.abs(p[:, 1] - z1)); r = np.minimum(reach, 3 + 1.1 * t) * side
    return Polygon([*p, *(p + np.stack([-d[:, 1], d[:, 0]], 1) * r[:, None])[::-1]]).buffer(0)


def bent(l, where):
    """The same line with soft bends: a curve through all its points, where the map goes from one straight piece to the next. Only
    inside `where`. Corners sharper than 50 degrees stay corners, and so do the ends."""
    c = [np.array(q[:2]) for q in l.simplify(.12).coords]
    turn = lambda a, b, d: abs(math.remainder(math.atan2(*(d - b)) - math.atan2(*(b - a)), 2 * math.pi))
    soft = {i for i in range(1, len(c) - 1) if .02 < turn(*c[i - 1:i + 2]) < .87 and where.contains(Point(c[i]))}
    if not soft: return l.simplify(.12)
    p, bends = [], []  # on a long straight piece only the last 9 m bend
    for i, q in enumerate(c):
        if i and math.dist(q, c[i - 1]) > 27:
            u = (q - c[i - 1]) / math.dist(q, c[i - 1])
            p += [c[i - 1] + 9 * u, q - 9 * u]; bends += [False, False]
        p.append(q); bends.append(i in soft)
    out = [p[0]]
    for i in range(1, len(p)):
        a, b = p[i - 1], p[i]; L = math.dist(a, b); d = (b - a) / L
        def along(k, straight):  # the direction in which the line passes a point, as on a circle through it and its neighbours
            if not bends[k]: return straight
            m, n = math.dist(p[k], p[k - 1]), math.dist(p[k], p[k + 1]); v = (p[k] - p[k - 1]) / m * n + (p[k + 1] - p[k]) / n * m
            return v / np.hypot(*v)
        s, e = along(i - 1, d), along(i, d); n = min(int(L / 2), math.ceil((turn(a - s, a, a + d) + turn(b - d, b, b + e)) / .04))
        for t in np.arange(1, n) / max(n, 1): out.append((2 * t ** 3 - 3 * t ** 2 + 1) * a + (t ** 3 - 2 * t ** 2 + t) * L * s + (3 * t ** 2 - 2 * t ** 3) * b + (t ** 3 - t ** 2) * L * e)
        out.append(b)
    return LineString(out)


def fine(q, l):
    """Points of a street with soft bends. Those of the map stay on their 10 cm, where other streets meet them."""
    known = {c[:2] for c in l.coords} | {q.coords[0][:2], q.coords[-1][:2]}
    return [[r1(x), r1(z)] if (x, z) in known else [round(x, 2), round(z, 2)] for x, z, *_ in q.coords]


def stalls(park, ways):
    """The bays of a car park, on both sides of every lane through it: which side, then the middle and the direction of the lane.
    Without a lane on the map they stand along the longer sides."""
    out, tar, inner = [], shapely.union_all(ways or [Polygon()]), park.buffer(.8); shapely.prepare(inner); shapely.prepare(tar)
    runs = [(q, a, b) for w in ways for l in lines(w.intersection(park)) for q in [l.simplify(.6)] for a, b in zip(q.coords, q.coords[1:])]
    if not runs:
        c = list(park.minimum_rotated_rectangle.exterior.coords)[:4]; a, b, d, e = c if math.dist(c[0], c[1]) > math.dist(c[1], c[2]) else c[1:] + c[:1]
        half = min(8.1, math.dist(b, d) / 2); n = np.subtract(d, b) / math.dist(b, d)
        runs = [(None, tuple(np.add(a, n * half)), tuple(np.add(b, n * half)))] if half < 8.1 else [(None, tuple(np.add(a, n * 8.1)), tuple(np.add(b, n * 8.1))), (None, tuple(np.subtract(e, n * 8.1)), tuple(np.subtract(d, n * 8.1)))]
        tar = shapely.MultiLineString([r[1:] for r in runs]) if math.dist(b, d) > 9 else Polygon()
    for _, a, b in sorted(runs, key=lambda r: -math.dist(*r[1:])):
        L = math.dist(a[:2], b[:2]); n = int((L - .6) / 2.5)
        if n < 3: continue
        u, v = (b[0] - a[0]) / L, (b[1] - a[1]) / L
        for s in (-1, 1):
            for k in range(n):
                t = (L - n * 2.5) / 2 + (k + .5) * 2.5; o = s * (5.6 if tar.length else 0); x, z = a[0] + u * t - v * o, a[1] + v * t + u * o
                foot = Polygon([(x + p * u - q * v, z + p * v + q * u) for p, q in ((-1.2, -2.4), (1.2, -2.4), (1.2, 2.4), (-1.2, 2.4))])
                if not inner.contains(foot) or tar.distance(foot) < 2.5 or any(math.dist((x, z), q[1][:2]) < (2.4 if abs(q[1][2] * u + q[1][3] * v) > .9 else 4.2) for q in out): continue
                out.append((s, (x, z, u, v)))
            if not tar.length: break
    return out


def unfolded(l):
    """Cut a line where it doubles back, as the two halves of a dual carriageway do once merged at their shared end."""
    c, out, now = list(l.coords), [], []
    for i, q in enumerate(c):
        now.append(q)
        if 0 < i < len(c) - 1:
            a, b = np.subtract(q, c[i - 1]), np.subtract(c[i + 1], q)
            if a @ b < .2 * np.hypot(*a) * np.hypot(*b): out.append(now); now = [q]
    return [LineString(p) for p in [*out, now] if len(p) > 1]


SHOPS = re.compile(r'(Long|Loop|Bree|Kloof|Adderley|Burg|St Georges|Wale|Strand|Plein|Corporation|Buitenkant|Darling|Riebeek|Waterkant|Hans Strijdom|Prestwich|Somerset|Orange|Roeland|Longmarket|Shortmarket|Hout|Castle|Church|Greenmarket|Queen Victoria|Buitengracht|Harrington|Barrack|Commercial|Spin|Parliament|Mill|Hatfield|Regent|Main|Victoria|Sir Lowry|Albert|Napier|Jarvis|Hudson|Dixon|Rose|Chiappini|Heerengracht)\b (?!Nek)')


def car_parks(rows, scene, B, R):
    """Bays along both sides of the lanes in the car parks: (x, z, heading of a car in it, its outline)."""
    lanes = [x['w'] for x in rows['segment'] if x['subtype'] == 'road' and x.get('subclass') == 'parking_aisle' and x['w'].geom_type == 'LineString' and scene.contains(x['w'])]
    other = [x['w'].buffer(2.2) for x in rows['segment'] if x['subtype'] == 'road' and x['class'] == 'service' and x.get('subclass') != 'parking_aisle' and x['w'].geom_type == 'LineString' and x['w'].intersects(scene)]
    full = STRtree([Polygon(b[2]).buffer(.4) for b in B if b[5] != 'roof'] + [flat(p, w, 1) for n, w, p, *_ in R] + [l.buffer(2.8) for l in lanes] + other)
    lots = [x['w'].buffer(1) for x in rows['infrastructure'] if x['class'] == 'parking' and x['w'].geom_type in ('Polygon', 'MultiPolygon')]; marked = STRtree(lots)
    out, near = [], collections.defaultdict(list)
    for l in lanes:
        own = shapely.union_all([lots[i] for i in marked.query(l, predicate='intersects')])
        for t in np.arange(1.6, l.length - 1.3, 2.6):
            q, a, b = l.interpolate(t), l.interpolate(max(0, t - 1.3)), l.interpolate(min(l.length, t + 1.3)); r = math.atan2(b.x - a.x, b.y - a.y); s, co = math.sin(r), math.cos(r)
            for e in (-1, 1):
                x, z = q.x + e * 5.5 * co, q.y - e * 5.5 * s
                bay = Polygon([(x + u * s + v * co, z + u * co - v * s) for u, v in ((-1.3, -2.5), (1.3, -2.5), (1.3, 2.5), (-1.3, 2.5))]); inner = bay.buffer(-.15); k = round(x / 8), round(z / 8)
                if not own.is_empty and not own.contains(inner) or len(full.query(inner, predicate='intersects')): continue
                if any(inner.intersects(o) for i in (-1, 0, 1) for j in (-1, 0, 1) for o in near[k[0] + i, k[1] + j]): continue
                near[k].append(bay); out.append((x, z, r + math.pi / 2, bay))
    return out


def limits(R, ring, touching, sand, sea, pieces=False):
    """The drivable edge: a line round the backs of the plots along every street, joined to its neighbours. With `pieces` every
    part counts, for a road that passes through another area on its way."""
    g = shapely.union_all([LineString(p).buffer(30, quad_segs=3) for n, w, p, *_ in R])
    g = filled(closed(shapely.union_all([g, touching, sand]), 45)).intersection(ring).difference(sea)
    parts = sorted(polys(g.buffer(-3).buffer(3).simplify(1.5)), key=lambda p: -p.area)
    return shapely.MultiPolygon([p for p in parts if p is parts[0] or p.area > 3000]) if pieces else parts[0]


# ------------------------------------------------------------------ trees and leafy streets
EDGE_LINES = {('bowl', 'Rugby Road'): -1}  # streets with a yellow line along one edge, seen in street pictures
# How the lines of a main road run, seen in street pictures: north of which z the middle is unbroken, whether the yellow lines
# along both edges are, and how far these lie from the kerb
LINES = {('constantia', 'Constantia Main Road'): (11300, True, .5), ('constantia', 'Spaanschemat River Road'): (0, False, .75)}


def crowns(near):
    """Every tree the canopy map shows in an area, x, z, height and width, and a function giving the share of tree cover along a line."""
    from rasterio.features import geometry_mask
    from rasterio.windows import Window, transform as moved
    canopy.BBOX, canopy.CACHE = gp.BBOX, CACHE
    a, t = canopy.canopy()
    cell = lambda x, z: (((18.385 + x / 92400) * math.pi / 180 * 6378137 - t.c) / t.a, (math.log(math.tan(math.pi / 4 + math.radians(-33.916 - z / 110920) / 2)) * 6378137 - t.f) / t.e)
    b = near.bounds; (c0, r0), (c1, r1_) = cell(b[0], b[1]), cell(b[2], b[3])
    c0, r0, c1, r1_ = max(0, int(c0)), max(0, int(r0)), min(a.shape[1], int(c1) + 2), min(a.shape[0], int(r1_) + 2)
    part, T_ = a[r0:r1_, c0:c1], moved(Window(c0, r0, c1 - c0, r1_ - r0), t)
    inside = shapely.transform(near, lambda q: np.array([(t.c + c * t.a, t.f + r * t.e) for c, r in (cell(x, z) for x, z in q)]))
    seen = canopy.crowns(np.where(geometry_mask([inside], part.shape, T_, invert=True), part, 0), T_)

    def share(line, w):
        got = []
        for d in np.arange(2, line.length, 5):
            p, q = line.interpolate(d), line.interpolate(min(line.length, d + 1)); l = p.distance(q) or 1; u, v = (q.x - p.x) / l, (q.y - p.y) / l
            for o in (3, 6, 9, 13):
                for e in (1, -1):
                    c, r = cell(p.x + e * (w / 2 + o) * v, p.y - e * (w / 2 + o) * u); got.append(0 <= int(r) < a.shape[0] and 0 <= int(c) < a.shape[1] and a[int(r), int(c)] >= 3)
        return sum(got) / max(1, len(got))
    return seen, share


# ------------------------------------------------------------------ one square
W = {}


def flat(p, w, extra, cap='round'):
    return LineString(p).buffer(w / 2 + extra, cap_style=cap, quad_segs=4)


def riverlands_paving(R):
    """What the ground of Riverlands is laid with, on top of streets and pavements as [layer, shape]: blocks of pale concrete from the first crossing up to the
    northern circle and round the buildings, red brick beside the street of shops, paths of sand through the park and along the river, and lawns between them"""
    here = RIVERLANDS; way = lambda w, *q: LineString(q).buffer(w / 2, quad_segs=3)
    circles = [Point(8242.7, 1935.3), Point(8250.5, 1787)]
    roads = shapely.union_all([flat(p, w, 0) for n, w, p, *_ in R]); kerbs = shapely.union_all([flat(p, w, 2.2) for n, w, p, *_ in R])
    blocks = shapely.union_all([here((5, 40), (5, 70), (-60, 100), (-60, 40)), here((-10, 20), (5, 20), (5, 44), (-10, 44)), LineString([circles[0], (8276, 1900), (8280, 1880), (8274, 1850), circles[1]]).buffer(24), circles[1].buffer(20)])
    halves = shapely.union_all([flat(p, w, 0, 'flat') for n, w, p, *_ in R if len(p) > 9 and LineString(p).length < 190 and LineString(p).distance(Point(8280, 1880)) < 8])
    shops = here((-1, 41.5), (-1, 68), (112, 68), (112, 41.5)); strip = here((5, 53.6), (5, 55.6), (112, 55.6), (112, 53.6))
    brick = [shops.difference(roads), strip.difference(shapely.union_all([flat(p, w, 0, 'flat') for n, w, p, *_ in R if not n])), here((0, 55), (0, 63.8), (3, 63.8), (3, 55)), here((98.5, 47), (98.5, 64), (101.5, 64), (101.5, 47)),
             Polygon([(8258, 1843), (8266, 1842), (8269, 1855), (8261, 1857)]), Polygon([(8281, 1842), (8283, 1853), (8292, 1866), (8330, 1853), (8326, 1839), (8292, 1849)]).difference(roads)]
    paths = [way(3, (8398, 1692), (8385, 1716), (8363, 1746), (8353, 1770), (8348, 1800), (8341, 1816), (8326, 1821)), way(2.6, (8160, 1845), (8180, 1839), (8203, 1836.5), (8255, 1833.5), (8262, 1835)), way(2.6, (8203, 1836.5), (8204, 1845), (8210, 1851), (8225, 1857), (8245, 1854), (8263, 1849)), way(2.6, (8203, 1836.5), (8201, 1822), (8206, 1813), (8216, 1806)),
             way(1.6, (8282, 1822), (8326, 1812.5)), way(1.6, (8285, 1823), (8287, 1835), (8290, 1843)), way(1.6, (8292, 1820), (8297, 1829), (8294, 1841)), way(1.6, (8297, 1829), (8306, 1827), (8311, 1818)), way(1.6, (8306, 1827), (8310, 1837))]
    built = [Polygon(g.exterior) for f, k, g in BUILT['east'] if k == 'office' and g.distance(here((-250, 180), (-250, 181), (-249, 180))) < 200 and not g.contains(Point(8420, 1604)) and g.area < 6000]
    court = closed(shapely.union_all([g.buffer(4.5, join_style=2) for g in built if g.centroid.y < 1800]), 6).difference(kerbs).difference(here((-229, 110), (-229, 180), (-216, 180), (-216, 110)))
    square_ = here((-32, 74), (-32, 126), (3, 126), (3, 70)).difference(roads)
    lawns = [Polygon([(8281, 1820), (8326, 1811), (8330, 1838), (8292, 1848), (8283, 1840)]), Polygon([(8158, 1822), (8205, 1808), (8250, 1806), (8259, 1843), (8240, 1853), (8205, 1853), (8160, 1852)]).difference(kerbs)]
    islands = closed(halves, 5).difference(halves).difference(circles[0].buffer(20)).difference(circles[1].buffer(20))
    drives = shapely.union_all([flat(p, w, 0, 'flat') for n, w, p, way, *_ in R if n in ('', 'Gogosoa Street') and way and LineString(p).distance(Point(8280, 1880)) < 420])
    between = closed(drives, 5).difference(drives)  # no slivers of grass in the middle strips
    return [*((7, c.buffer(r)) for c, r in zip(circles, (6.4, 4.2))), *((1, c.buffer(r + 3.4)) for c, r in zip(circles, (6.4, 4.2))), *((2, g) for g in brick), (3, roads.intersection(blocks)), (13, islands), (1, between), *((5, g.difference(roads)) for g in paths), (3, square_), (3, court), *((7, g) for g in lawns)]


BUSWAY = LineString([(7130, 529), (7152, 494), (7174, 472), (7199, 453), (7236, 430), (7274, 404), (7322, 382), (7388, 344), (7424, 326), (7463, 310), (7499, 294), (7527, 276), (7549, 256), (7564.6, 235.4),
                     (7582.2, 216.5), (7600.1, 194.9), (7614.8, 180), (7629, 163), (7646, 143), (7685, 90), (7724, 34), (7743, 13), (7760, -10), (7783, -40), (7799, -62), (7811.8, -79.5), (7824.9, -97.3),
                     (7839.4, -120.4), (7852.3, -138), (7863, -151), (7885, -181), (7927, -234), (7960, -278), (7998, -327), (8019, -355), (8037, -382), (8057, -412), (8068.6, -430.7), (8082.4, -448.6),
                     (8096.6, -469.4), (8111, -487.8), (8127, -510), (8143, -533), (8173, -573), (8207, -622), (8240, -668)])  # the road of the MyCiTi buses through Paarden Eiland. The map leaves it out; this is its middle on aerial pictures

GONE['paarden'].append(BUSWAY.buffer(3.5))  # roofs of the stations, which city/paarden-places.js draws


def paarden_paving(R):
    """The road of the buses: tar, and red beside the stations and where streets cross it."""
    from shapely import MultiPoint
    roads = shapely.union_all([flat(p, w, 0) for n, w, p, *_ in R]); stops = MultiPoint([(7590, 207), (7832, -109), (8090, -459)])
    way = BUSWAY.buffer(3.8, quad_segs=3).union(BUSWAY.intersection(stops.buffer(38)).buffer(6.8, quad_segs=3)).difference(roads)  # wider where the lanes part round a station
    red = stops.buffer(52)
    return [(2, way.intersection(red)), (4, way.difference(red))]


def paarden_ground():
    """What the ground of Paarden Eiland is where the map says nothing: grass beside Marine Drive, the N1, the busway and the river, concrete in the container yards and tar round the
    factories. The rest is the railway yard and the shore, bare soil."""
    ring = Polygon(AREAS['paarden']); P = Polygon
    marine = P([(7180, 0), (7345, -160), (7400, -180), (7500, -270), (7600, -385), (7650, -440), (7720, -520), (7800, -600), (7900, -685), (8000, -765), (8090, -860), (8120, -802), (8079, -776), (7985, -680), (7860, -580), (7790, -510), (7690, -390), (7655, -350), (7620, -300), (7560, -240), (7480, -165), (7240, 30)])
    west = P([(6960, 215), (7185, 45), (7215, 75), (6960, 240)]).union(P([(6960, 180), (7100, 65), (7185, 15), (7190, 45), (6960, 225)]))
    freeway = LineString([(6960, 553), (7100, 537), (7435, 497), (7513, 482)]).buffer(40).union(LineString([(7513, 482), (8362, 250)]).buffer(9))
    river = P([(8290, -470), (8400, -362), (8445, -325), (8478, -262), (8517, -190), (8535, -100), (8560, -99), (8560, -260), (8400, -560), (8330, -590)])
    yards = P([(6960, -430), (7290, -430), (7345, -330), (7290, -290), (7000, -95), (6960, -70)]).union(P([(6960, 225), (7215, 75), (7420, 210), (7440, 325), (7115, 478), (6960, 520)]))
    town = P([(7185, -20), (7320, -130), (7400, -160), (7480, -165), (7620, -300), (7690, -390), (7860, -580), (7985, -680), (8079, -776), (8250, -760), (8600, -300), (8600, 600), (6960, 600), (6960, 60), (7060, -70)])
    return [(15, g.intersection(ring)) for g in (marine, west, river, BUSWAY.buffer(9))] + [(16, yards), (15, freeway.intersection(ring)), (4, town)]


REST['paarden'] = paarden_ground()
# no lamps, trees, signs or cars here: the steps of the footbridge over the N1, and the two ramps of Container Road, which come down from the bridge at the harbour
CLEAR_OF = shapely.union_all([Point(8398, 236).buffer(14), LineString([(6955, 25), (7067.6, -26.4), (7090, -36)]).buffer(6.2), LineString([(6955, 35.5), (7071.1, -18), (7092, -27)]).buffer(6.2)]); shapely.prepare(CLEAR_OF)
PAVING = {'east': riverlands_paving, 'paarden': paarden_paving}  # paving that goes on top of streets and pavements


def square(ij):
    i, j = ij
    cell = box(i * TILE, j * TILE, (i + 1) * TILE, (j + 1) * TILE)
    zone, reach = W['zone'].intersection(cell), cell.buffer(16)
    if zone.area < 30: return None
    pick = lambda k: [W[k][n] for n in W[k + '_t'].query(reach, predicate='intersects')]
    U = lambda l: shapely.union_all(l or [Polygon()])
    isles, over, drains = ([(k + 20, g) for k, g in W[q] if g.intersects(reach)] for q in ('isles', 'over', 'drains'))  # measured by hand
    road = U([a for a in pick('road')])
    if isles: road = road.difference(U([g for k, g in isles]))
    kerb = U([a for a in pick('kerb')])
    order = [*W['paving'], *drains, (0, road), *isles, *W['medians'], *over, (W['paved'], kerb), *W['front'], *W['laid'], (15, U([a for a in pick('lawn')])), (4, U([a for a in pick('verge')]))] + [(k, U([g for q, g in zip(W['cover_k'], W['cover']) if q == k and g.intersects(reach)])) for k in (4, 5, 11, 9, 12, 10, 6, 14, 13, 2, 7)] + W['rest'] + [(8, zone)]
    taken, layers, greens = MultiPolygon(), {}, []
    for k, g in order:
        strip, k = k == 15 or k > 19, {14: 4, 15: 7, 16: 14}.get(k, k % 20)  # 15: strips of lawn beside a street, 16: harbour concrete, 20 and up: measured by hand
        try: g = g.intersection(zone)
        except shapely.errors.GEOSException: g = g.intersection(zone, grid_size=.01)  # lines that all but touch
        g = snap(snap(g).difference(taken, grid_size=.1))
        layers[k] = layers.get(k, []) + gp.tris(g)
        taken = solid(shapely.union_all([taken, g], grid_size=.1))
        if k in (7, 9, 10, 12) and not strip: greens += [pts(p.exterior.coords) for p in polys(g) if p.area > 25]
    curbs = [] if W['wild'] else [pts(l.coords) for p in polys(road.intersection(reach)) for r in (p.exterior, *p.interiors)
             for l in lines(LineString(r.coords).simplify(.2).intersection(cell).intersection(W['zone'].buffer(-1)).difference(W['bare'].union(W['fast']))) if l.length > 1]
    if W['flush'].intersects(reach): curbs = [pts(l.coords) for p in curbs for l in lines(LineString(p).difference(W['flush'])) if l.length > .5]
    return [i, j, dict(ground=[packed(layers.get(k, [])) for k in range(max(15, 1 + max(layers)))], curbs=curbs, G=greens)]


def build(name):
    global CACHE
    if name in ISLAND and name not in OLDER: (CACHE, gp.BBOX) = NORTH.get(name, (ISLAND_CACHE, ISLAND_BBOX)); gp.CACHE = CACHE
    t0 = time.time(); say = lambda *a: print(f'{time.time() - t0:5.0f}s', *a, flush=True)
    html = open(gp.GAME, encoding='utf8').read()
    green = green_point_limit(html)
    ring, rows = ring_of(name), load()
    if name in SHORE: beyond = beach_of(ring); rows['segment'] = ashore(rows['segment'], ring, shapely.union_all([beyond, *seafront.SWEPT.get(name, [])]))
    if name in SOUTH: rows['segment'] = south_road.segments(rows['segment'], name)
    others = shapely.union_all([ring_of(k) for k in AREAS if k != name] + [green, *([] if name in WILD else [OLD])])
    scene = ring.buffer(45 if name in WILD else MARGIN).difference(others)
    if name in SHORE: scene = scene.difference(beyond)
    if name in SOUTH: scene = scene.difference(south_road.SEAWARD.difference(ring))
    for k in AREAS:  # an earlier area already owns the scenery round it
        if k == name: break
        scene = scene.difference(ring_of(k).buffer(MARGIN).difference(ring))
    if name in coast_ends.TURNS: keep = coast_ends.land(name, ring); scene = scene.difference(coast_ends.beyond(name, ring))
    shore_ = seafront.shapes(name); strand = shore_['all'].union(shore_['sea']) if shore_ else Polygon(); beach = strand.difference(shore_['lawn']) if shore_ else strand
    if name == 'beach': beach = beach.difference(LineString(south_road.FLAT).buffer(south_road.WIDE / 2, cap_style='flat'))  # the front begins at the middle of the road, which has its line there
    shapely.prepare(strand); shapely.prepare(beach)
    strip, there = Polygon(), []
    if name in BESIDE:
        first = [json.loads(open(f'{OUT}/{k}.js', encoding='utf8').read()[10:-2]) for k in BESIDE[name]]
        strip = shapely.union_all([Polygon(p).buffer(0) for a in first for p in a['scene']]); there = [r for a in first for r in a['R'] if LineString(r[2]).intersects(ring)]
        scene = scene.difference(strip.buffer(.05))
    land = Polygon(json.loads(re.search(r'"ring":(\[\[.*?\]\])', open('city/island.js').read()).group(1))).buffer(-6) if name in INSIDE else None
    if land: scene = scene.intersection(land)
    say('sources')

    # buildings -----------------------------------------------------------
    tall, B, stat = gp.heights(rows['building']), [], collections.Counter()
    if name in UNMAPPED:
        found = unmapped(rows, scene.bounds); rows['building'] += found; tall = {**tall, **gp.heights(found, f'heights_{name}' if name in ISLAND else 'heights_unmapped')}
        say('footprints added from Google Open Buildings', len(found))
    sea = shapely.union_all([x['w'].buffer(0) for x in rows['water'] if x['class'] == 'ocean' or 'Basin' in x['name']])
    shore = sea.boundary
    homes = [x for x in rows['building'] if not x.get('is_underground') and x['w'].intersects(scene) and (not land or land.buffer(-8).contains(x['w'].centroid))]
    new, gone = BUILT.get(name, []), shapely.union_all(GONE.get(name, []) + seafront.SWEPT.get(name, []) or [Polygon()])
    homes = [x for x in homes if not any(g.intersects(x['w']) for f, k, g in new) and not gone.contains(x['w'].centroid)] + [dict(id='', w=g, name='', num_floors=f, tags={}, **{'class': k}) for f, k, g in new]
    if name == 'bowl':  # the station covers its platforms with a deck, which tools/rails.py keeps. Only the halls round them stand on the ground
        homes += [dict(x, w=p, name='', id='') for x in homes if x['name'] == 'Cape Town Station' for p in station_halls(x['w'], rows)]
    walls = [x['w'].buffer(0) for x in homes if x['name'] not in SKIP.get(name, ()) and x['class'] not in ('roof', 'shelter', 'parking')]
    R, P, decks = streets(rows, scene.difference(PAST[name]) if name in PAST else scene, walls, name)
    if name in coast_ends.TURNS: R, decks = coast_ends.cut(name, ring_of(name, False), R, decks); P = [q for q in P if shapely.LineString(q[2]).within(keep) and not strand.intersects(shapely.LineString(q[2]))]
    if name in ROUNDED: W.setdefault('bays', []).extend(corners(R, walls))
    say('streets', len(R), 'paths', len(P), 'decks', len(decks), round(sum(LineString(r[2]).length for r in R) / 1000, 1), 'km')
    open_ = R + (P if name in QUAYS else [])  # the quays are for walking, so there the paths count as streets
    sand = shapely.union_all([x['w'].buffer(0) for x in rows['land'] if x['class'] in ('beach', 'sand') and x['w'].geom_type != 'Point'])
    coast = name in COAST; none = Polygon()
    limit = limits([[n, w, pts(l.coords)] for n, w, p, *_ in open_ + there for l in lines(LineString(p).intersection(ring))], ring, shapely.union_all([green.intersection(ring.buffer(60)), Point(SEAM[1]).buffer(25) if name == 'bantry' else ring if name in ('railway', 'port', 'east', 'paarden', 'beach') else OPEN.get(name, none), *([seafront.shapes(name)['all'].intersection(ring)] if name in seafront.FRONTS else [])]), sand.intersection(ring) if coast else none, sea if coast else none, name in ISLAND)
    if name in GROUNDS: limit = shapely.MultiPolygon(sorted(polys(shapely.union_all([limit, *[Polygon(p).buffer(0).difference(sea) for p in GROUNDS[name]]])), key=lambda p: -p.area))
    scene = scene.intersection(limit.buffer(MARGIN)).difference(sea.buffer(-30) if coast else none)  # the ground runs on a little under water
    if name == 'bantry': scene = scene.difference(sea.intersection(Point(SEAM[1]).buffer(130)))  # beside the older shore, which stands on a wall
    if name in WATER: scene = scene.difference(WATER[name]())
    tarmac = shapely.union_all([flat(p, w, .3) for n, w, p, *_ in R] + [g.buffer(.3) for g in W.get('bays', [])])
    used = [(USES[name][x['class']], x['w'].buffer(0)) for x in rows['land_use'] if x['class'] in USES.get(name, ()) and x['w'].geom_type != 'Point']; uses = STRtree([g for k, g in used])
    centre = Polygon([(2700, -300), (3500, -200), (4700, 300), (4500, 1100), (3700, 1100), (3000, 1450), (2600, 1250), (2800, 600)])
    for x in homes:
        g = x['w'].buffer(0); c = g.representative_point()
        if not scene.contains(c) or x['name'] in SKIP.get(name, ()): continue
        if name in coast_ends.TURNS and coast_ends.at_coast(name, c.x, c.y) and not keep.buffer(1).contains(g) or beach.intersects(g) or name in SOUTH and south_road.TAR.intersects(g): continue  # it would stand in the surf or on the promenade
        if coast and not x['name'] and sea.contains(c) and shore.distance(c) > 5: continue  # boats that were taken for buildings
        if name in BY_HAND and any(g.distance(Point(q)) < .5 for q in BY_HAND[name].GONE): continue  # no longer there
        for p in polys(g.difference(tarmac) if g.intersects(tarmac) and x['class'] != 'roof' else g):
            if p.area < 9 or p.area < .12 * g.area: continue
            p = Polygon(p.exterior, [r for r in p.interiors if Polygon(r).area > 14]).simplify(.18)
            if p.interiors: stat['courtyards'] += 1; p = gp.keyhole(p)
            q = pts(p.exterior.coords)[:-1]
            if len(q) < 3 or not Polygon(q).is_valid: q = pts(Polygon(p.exterior).buffer(0).convex_hull.exterior.coords)[:-1]
            lv, src, h = x['num_floors'] or FLOORS.get(name, {}).get(x['name']) or 0, 'recorded', x.get('height') or 0
            kind = x['class'] or 'yes'
            if kind == 'yes' and len(uses) and p.area > 90: kind = next((used[i][0] for i in uses.query(c, predicate='within')), kind)
            if not lv and h: lv, src = max(1, round(h / 3.4)), 'recorded height'
            if not lv and tall.get(x['id'], 0) > 2:
                h = tall[x['id']]; lv, src = max(1, round((h - 3) / 3.9)), 'measured'
                if name in LOW and kind in ('yes', 'house', 'detached', 'residential', 'bungalow'): lv = min(lv, LOW[name])
                if name in STOREY: lv = max(1, min(8, round(h / STOREY[name])))
            elif not lv: src = 'unknown'
            stat[src] += 1
            if kind in ('shelter', 'canopy'): kind = 'roof'
            if kind in ('carport', 'parking') and lv <= 1: kind = 'garage'
            if kind in ('church', 'chapel', 'cathedral'): kind = 'church'
            if kind in ('yes', 'commercial') and lv >= 5 and centre.contains(c): kind = 'office'
            B.append([int(min(lv, 44)), round(p.area), q, x['name'], r1(min(999, shore.distance(c))), kind] + ([] if limit.distance(p) < 60 else [1]))
    say('buildings', len(B), dict(stat))

    # surfaces ------------------------------------------------------------
    use = lambda *c: [x['w'].buffer(0) for x in rows['land_use'] if x['class'] in c]
    poly = lambda x: x['w'].geom_type in ('Polygon', 'MultiPolygon')
    sport = lambda x: x['tags'].get('sport', '')
    pitch = [x for x in rows['land_use'] if x['class'] == 'pitch' and poly(x)]
    hard = [x['w'].buffer(0) for x in pitch if re.search('tennis|basket|skate|padel|netball', sport(x))]
    tracks = [x for x in rows['land_use'] if x['class'] == 'track' and poly(x)]; races = [x['w'].buffer(0) for x in tracks if 'horse' in sport(x)]  # a racecourse is grass, whatever the map says
    turf = [x['w'].buffer(0) for x in pitch if not re.search('tennis|basket|skate|padel|netball', sport(x))] + races
    pools = [x['w'].buffer(0) for x in rows['water'] if poly(x) and x['class'] == 'swimming_pool'] + [x['w'].buffer(2.2, quad_segs=2) for x in rows['water'] if x['w'].geom_type == 'Point' and x['class'] == 'swimming_pool']
    ponds = [x['w'].buffer(0) for x in rows['water'] if poly(x) and x['class'] in ('pond', 'reservoir', 'water', 'canal') and 'Basin' not in x['name'] and x['tags'].get('covered') != 'yes' and name != 'tafelberg']  # lawns lie over the covered ones. The one by Platteklip Gorge is on a slope
    cover = [(4, flat(p, w, 0)) for n, w, p in P if w in (4, 5) and name != 'port'] + [(5, flat(p, w, 0)) for n, w, p in P if w == 2]
    cover += [(11, g) for g in ponds] + [(9, g) for g in hard + pools] + [(12, g) for g in turf] + [(10, x['w'].buffer(0)) for x in tracks if 'horse' not in sport(x)]
    cover += [(6, x['w'].buffer(0)) for x in rows['land'] if x['class'] in ('beach', 'sand')] + [(14, x['w'].buffer(0)) for x in rows['infrastructure'] if x['class'] == 'parking' and poly(x)]
    cover += [(13, g) for g in use('railway')] + [(13, l.buffer(3, quad_segs=2)) for l in rails(rows)]  # ballast
    cover += [(2, g) for g in use('pedestrian', 'plaza')] + [(7, g) for g in use('park', 'grass', 'village_green', 'garden', 'dog_park', 'playground', 'recreation_ground', 'cemetery')]
    bays = [b for b in car_parks(rows, scene, B, R) if not beach.intersects(b[3])] if name in PARKING else []
    cover += [(14, b[3].buffer(.6, join_style=2)) for b in bays]
    if name in WILD:  # the lanes of a car park run round and beside its bays: all of it is tar
        bays = [x['w'].buffer(0) for x in rows['infrastructure'] if x['class'] == 'parking' and poly(x) and x['w'].intersects(scene)]
        lots = [g for g in polys(closed(shapely.union_all([flat(p, 6, 0) for n, w, p, *_ in R if not n] + bays), 3)) if g.area > 250]
        cover += [(14, Polygon(g.exterior, [h for h in g.interiors if Polygon(h).area > 2500])) for g in lots]  # but not what a road goes round, such as a reservoir
    cover = [(k, g) for k, g in cover if g.intersects(scene)]
    pave = lambda w: 0 if name in WILD else 3 if w >= 10 else 2.2 if w >= 7 else 1.5 if w >= 5 else .5
    seen, share = crowns(limit.buffer(20)); seen = [q for q in seen if not strand.contains(Point(q[:2]))]
    if name == 'port': seen = [q for q in seen if q[1] > 470 or q[0] < 4800 and q[1] > 200]  # on the quays the canopy map mistakes cranes and containers for trees
    leafy = [name in GREEN and c not in FREEWAY or c in ('residential', 'living_street', 'unclassified') and w < 10 and not centre.contains(LineString(p).centroid) and share(LineString(p), w) > .15 for n, w, p, way, shop, c in R]
    say('trees seen', len(seen), 'leafy streets', sum(leafy))
    lawn = [name in GREEN or name in LAWNS and LAWNS[name].contains(LineString(p).centroid) for n, w, p, *_ in R]
    fast = [name in FREEWAYS and r[5] == 'motorway' for r in R]
    bare = [n in BARE.get(name, ()) or name in ISLAND and c in FREEWAY for n, w, p, way, shop, c in R]
    dual, inner = DUAL.get(name, (None, Polygon())); halves = [flat(l.coords, w, 0, 'flat') for n, w, p, *_ in R if n == dual for l in lines(LineString(p).intersection(inner))]
    opens, paint = THIRD.get(name, []), SHOULDER.get(name, (None,))
    def third(n, p, z):  # the third lane at this place, and how far it has opened, from 0 to 1
        south = p[0][1] < p[-1][1]
        return next(((min(1, ((z - o[1]) if south else (o[2] - z)) / o[3]), o) for o in opens if n == dual and o[0] == south and o[1] < z < o[2]), (0, None))
    def wider(n, p, z):  # how much further out the outer kerb lies because of it
        k, o = third(n, p, z); return o[4] * k if k else 0
    lanes = []
    for n, w, p, *_ in R:
        l = LineString(p); q = [(l.interpolate(t), l.interpolate(t + .5), l.interpolate(max(0, t - .5))) for t in (np.arange(0, l.length, 2) if opens and n == dual else [])]
        for side in (4, 5):
            q_ = [(c.x, c.y, math.atan2(a.x - b.x, a.y - b.y), (w / 2 + o[side] * k) * (1 if side == 4 else -1)) for c, a, b in q for k, o in [third(n, p, c.y)] if k and o[side]]
            if len(q_) > 1: lanes.append(Polygon([(x, z) for x, z, *_ in q_] + [(x + e * math.cos(r), z - e * math.sin(r)) for x, z, r, e in reversed(q_)]).buffer(0))
    halves += lanes
    middle = closed(shapely.union_all(halves or [Polygon()]), 7).difference(shapely.union_all(halves or [Polygon()]))
    beside = shapely.union_all([h.buffer(SIDEWALK, join_style=2) for h in halves] or [Polygon()]).difference(middle).difference(EARTH.get(name, Polygon()))
    kerbs = [none if f else flat(p, w, 0 if b else pave(w), 'flat') for (n, w, p, *_), b, f in zip(R, bare, fast)]
    twins = {k: [flat(p, w, shoulder(w) if f else 0, 'flat') for (n, w, p, way, *_), f in zip(R, fast) if n == k and way] for k in MIDDLE.get(name, ())}
    medians = [(MIDDLE[name][k], closed(shapely.union_all(h), 9).difference(shapely.union_all(h))) for k, h in twins.items() if h]
    # a street that goes on in the next area is cut at the seam: without the rest of it the kerb would run round its end
    beyond = [(w, LineString(p)) for k in AREAS if k != name and os.path.exists(f'{OUT}/{k}.js') for n, w, p, *_ in json.loads(open(f'{OUT}/{k}.js', encoding='utf8').read()[10:-2])['R'] if LineString(p).distance(scene) < 20]
    if name in MOUNTAIN: kerbs = [k.difference(MOUNTAIN[name]) for k in kerbs]
    if name in SHOULDERS: kerbs = [k.difference(SHOULDERS[name].get(r[0], none)) for k, r in zip(kerbs, R)]
    hand = BY_HAND.get(name); isles = shapely.union_all([g for k, g in hand.ISLANDS]) if hand else none
    yards = shapely.union_all(hand.TAR).difference(isles) if hand else none; shapely.prepare(yards)
    roads = [flat(p, w, shoulder(w) if f else 0) for (n, w, p, *_), f in zip(R, fast)] + lanes + W.get('bays', []) + [flat(l, w, 0) for w, l in beyond] + (hand.TAR if hand else [])
    yard, beds = PAVED.get(name, (Polygon(), [])); beds = [Point(x, z).buffer(r) for x, z, r in beds]
    if beds: roads, kerbs = [[g.difference(yard) for g in l] for l in (roads, kerbs)]
    if halves: roads += [g for p in polys(shapely.union_all(roads)) for g in map(Polygon, p.interiors) if g.area < 40 and inner.contains(g)]  # no crumbs of pavement in the middle of a crossing
    worn = []
    for street, gap, broad, (z0, z1), side in WAYSIDE.get(name, []):
        for n, w, p, *_ in R:
            if n != street: continue
            for l in lines(LineString(p).intersection(box(-1e5, z0, 1e5, z1))):
                if l.length < 20: continue
                e = side if l.coords[0][1] > l.coords[-1][1] else -side  # offset_curve counts to the left, on a map that is upside down
                worn.append((5, l.offset_curve(e * (w / 2 + gap + broad / 2)).buffer(broad / 2, cap_style='flat')))
    W.update(isles=hand.ISLANDS if hand else [], over=hand.OVER if hand else [], drains=hand.DRAINS if hand else [], flush=shapely.union_all(hand.FLUSH) if hand else none)
    W.update(front=seafront.layers(name), paving=PAVING[name](R) if name in PAVING else [], medians=medians, fast=shapely.union_all([flat(p, w, shoulder(w) + .3) for (n, w, p, *_), f in zip(R, fast) if f]))
    W.update(zone=scene, paved=4 if name in TARRED else 1, wild=name in WILD, bare=shapely.union_all([flat(p, w, .3) for (n, w, p, *_), b in zip(R, bare) if b] or [none]).difference(inner).union(yard.buffer(.3)), laid=[*LAID.get(name, []), *((15, g) for g in beds), (1, yard), (15, middle), (16, beside), *worn], rest=REST.get(name, []), road=roads, kerb=[k for k, q in zip(kerbs, leafy) if not q and name not in WILD] + [g.buffer(2) for g in W.get('bays', [])] + [flat(l, w, pave(w), 'flat').difference(shapely.union_all(list(SHOULDERS.get(name, {}).values()))) for w, l in beyond if w >= 10], verge=[k for k, q, l in zip(kerbs, leafy, lawn) if q and not l], lawn=[k for k, q, l in zip(kerbs, leafy, lawn) if q and l], cover=[g for k, g in cover], cover_k=[k for k, g in cover])
    for k in ('road', 'kerb', 'verge', 'lawn'): W[k + '_t'] = STRtree(W[k])
    a, b, c, d = scene.bounds
    todo = [(i, j) for i in range(math.floor(a / TILE), math.floor(c / TILE) + 1) for j in range(math.floor(b / TILE), math.floor(d / TILE) + 1)]
    with multiprocessing.get_context('fork').Pool(4) as pool: tiles = {(t[0], t[1]): t[2] for t in pool.imap_unordered(square, todo) if t}
    say('ground', len(tiles), 'squares')

    # things along the streets ---------------------------------------------
    put = collections.defaultdict(lambda: collections.defaultdict(list))
    at = lambda x, z: (math.floor(x / TILE), math.floor(z / TILE))
    def add(kind, x, z, *more):
        if kind == 'marks' and isles.distance(Point(x, z)) < .3 or (beach if kind in ('lamps', 'signs', 'signals', 'marks') else strand).contains(Point(x, z)): return
        if kind != 'marks' and CLEAR_OF.intersects(Point(x, z)): return
        if at(x, z) in tiles: put[at(x, z)][kind].append([r1(x), r1(z), *more])
    houses = [Polygon(b[2]).buffer(0) for b in B]; ht = STRtree(houses)
    railway = shapely.union_all(rails(rows)); shapely.prepare(railway)
    segs, own = [], []
    for i, (n, w, p, *_) in enumerate(R):
        for a, b in zip(p, p[1:]): segs.append(LineString([a, b])); own.append(i)
    st = STRtree(segs); own = np.array(own); half = np.array([R[i][1] / 2 for i in own])
    beside = W.get('bays', []); beside_t = STRtree(beside)  # the lay-bys and the arcs at the corners
    def road_gap(x, z, skip=-1):
        p = Point(x, z); near = p.buffer(26); k = [q for q in st.query(near) if own[q] != skip]
        return min([segs[q].distance(p) - half[q] for q in k] + [beside[q].distance(p) for q in beside_t.query(near)], default=99)
    clear = lambda x, z, d: not len(ht.query(Point(x, z).buffer(d), predicate='intersects')) and not yards.intersects(Point(x, z).buffer(.3))
    rank = np.array([w * 1e4 + min(LineString(p).length, 9e3) - i * 1e-3 for i, (n, w, p, *_) in enumerate(R)])
    def shared(x, z, i, edge=False):
        """Is this spot of a freeway on the tar of another road as well, where a ramp joins it? There the bigger one keeps its lane lines, and neither its edge lines."""
        p = Point(x, z); return any(own[q] != i and (edge or rank[own[q]] > rank[i]) and segs[q].distance(p) - half[q] < -1.2 for q in st.query(p.buffer(9)))
    rnd = lambda x, z, k=0: (math.sin(x * 127.1 + z * 311.7 + k * 74.7) * 43758.5453) % 1
    stops = [x['w'] for x in rows['infrastructure'] if x['class'] in ('bus_stop', 'crossing', 'traffic_signals') and x['w'].geom_type == 'Point']
    stops_t = STRtree(stops); signs = []
    lights = STRtree([x['w'] for x in rows['infrastructure'] if x['class'] == 'traffic_signals' and x['w'].geom_type == 'Point'])
    front = quiet_roads.Frontage([r[:3] for r in R], houses + quiet_roads.standing({name}))
    # the player starts on these spots, so no car is parked there
    spots = [(float(x), float(z)) for x, z in re.findall(r"',(-?\d+),(-?\d+)\]", open('city/places.js').read())]
    for i, (n, w, p, way, shop, c) in enumerate(R):
        l = LineString(p); L = l.length
        S = [(l.interpolate(t), l.interpolate(min(L, t + .5)), l.interpolate(max(0, t - .5))) for t in np.arange(0, L, 1)]
        S = [(q.x, q.y, math.atan2(a.x - b.x, a.y - b.y)) for q, a, b in S]
        def junction(x, z, r):
            P_ = Point(x, z)
            for q in st.query(P_.buffer(9)):
                if own[q] == i: continue
                (a, b), (u, v) = segs[q].coords
                if abs(math.sin(math.atan2(u - a, v - b) - r)) > .35 and segs[q].distance(P_) < half[q] + 1: return int(own[q])
            return -1
        J = [junction(*s) for s in S]
        def merged(x, z, r):  # where a ramp runs in beside a freeway the lines of one would lie across the lanes of the other
            P_ = Point(x, z)
            for q in st.query(P_.buffer(7)) if way and c in FREEWAY and name in GREEN else ():
                if own[q] == i or R[own[q]][5] not in FREEWAY: continue
                (a, b), (u, v) = segs[q].coords; d = math.hypot(u - a, v - b); t = ((x - a) * (u - a) + (z - b) * (v - b)) / max(d * d, 1e-6)
                if 0 < t < 1 and abs(math.sin(math.atan2(u - a, v - b) - r)) < .3 and segs[q].distance(P_) < half[q] - .3: return True
            return False
        def unbroken(off, wide, colour, where=lambda z: True, out=0):  # a line without gaps, in pieces of 4 m that meet end to end. `off` is metres to the driver's left, out: 1 for one that makes way for a third lane
            path = l.offset_curve(-off) if off else l
            for part in lines(path):
                if off and part.project(Point(p[0])) > part.length / 2: part = part.reverse()
                q = shapely.get_coordinates(part.interpolate(np.linspace(0, part.length, max(1, round(part.length / 4)) + 1)))
                if n == dual and out: q = [(x + m * math.cos(S[k][2]), z - m * math.sin(S[k][2])) for x, z in q for k, t in [(min(len(S) - 1, int(l.project(Point(x, z)))), third(n, p, z))] for m in [t[0] * (t[1][4] + t[1][8]) if t[0] else 0]]
                for (a, b), (u, v) in zip(q[:-1], q[1:]):
                    k = int(l.project(Point((a + u) / 2, (b + v) / 2))); x, z = (a + u) / 2, (b + v) / 2
                    if where(z) and all(j < 0 for j in J[max(0, k - 3):k + 4]) and at(x, z) in tiles and not merged(x, z, S[k][2]): put[at(x, z)]['marks'].append([round(x, 2), round(z, 2), round(math.atan2(u - a, v - b), 4), round(math.hypot(u - a, v - b) + .04, 2), wide, colour])
        edge, gone, tail = paint[1:] if n == paint[0] and way else (1.2, (0, 0), 1e9)  # to the yellow line
        south = p[0][1] < p[-1][1]; beyond = lambda z: not (south and gone[0] < z < gone[1])
        trunk = way and c in FREEWAY and name in ISLAND and not fast[i]
        if trunk and w >= 7:
            unbroken(w / 2 - edge, .12, 1, beyond, 1)
            if n == paint[0]:
                unbroken(w / 2 - edge + .42, .5, 3, lambda z: beyond(z) and not (third(n, p, z)[0] and third(n, p, z)[1][8]), 1); unbroken(.5 - w / 2, .1, 0, lambda z: z > tail)
                if not south: unbroken(-edge / 2, .11, 0, lambda z: z > tail)
        lines_ = LINES.get((name, n)) if w >= 7 and not way else None
        if n in SOLID.get(name, ()) and w >= 7 and not way: unbroken(0, .11, 0)
        if lines_:
            unbroken(0, .11, 0, lambda z: z < lines_[0])
            for e in (1, -1) if lines_[1] else (): unbroken(e * (w / 2 - lines_[2]), .12, 1)
        side, lamp, cars = (-1 if rnd(i, 3) < .5 else 1), 12, 0
        if w < 7: lamp = 4
        if name in WILD or n in BARE.get(name, ()): lamp = -1e9
        for k, (x, z, r) in enumerate(S):
            s, co = math.sin(r), math.cos(r)
            if k and (J[k] < 0) != (J[k - 1] < 0):  # edge of a crossing: stop line, name plate
                away = -1 if J[k] >= 0 else 1; o = R[J[k] if J[k] >= 0 else J[k - 1]]
                q = min(max(k + away * 4, 0), len(S) - 1); X, Z, Q = S[q]
                first = k - 1 if away < 0 else k; ahead = [0 <= first + away * m < len(S) and J[first + away * m] < 0 for m in range(12)]
                if halves and not all(ahead) and middle.distance(Point(X, Z)) < 6: continue  # the few metres between the halves of a road
                enters = away < 0  # travelling along the line, this is the end that meets the junction
                if w >= 7 and L > 14 and (enters or not way) and len(lights.query(Point(X, Z).buffer(16), predicate='intersects')):
                    h = Q if enters else Q + math.pi; e = w / 2 + .55 + wider(n, p, Z); a, b = X + e * math.cos(h), Z - e * math.sin(h)
                    if road_gap(a, b) > .3 and clear(a, b, .3): add('signals', a, b, round(h, 3))
                if L > 14 and w >= 7 and o[1] >= w and (not way or enters):
                    if way: e = wider(n, p, Z); add('marks', X + e / 2 * math.cos(Q), Z - e / 2 * math.sin(Q), round(Q + math.pi / 2, 3), w - 1 + e, .3, 0)
                    else:  # keep left: the stop line covers the half that arrives
                        e = (1 if enters else -1) * w / 4
                        add('marks', X + e * math.cos(Q), Z - e * math.sin(Q), round(Q + math.pi / 2, 3), w / 2 - .6, .3, 0)
                if n and not fast[i] and all(m != n or math.hypot(X - a, Z - b) > 40 for m, a, b in signs):
                    signs.append((n, X, Z))
                    for e in (1, -1):
                        a, b = X + e * (w / 2 + 1) * math.cos(Q), Z - e * (w / 2 + 1) * math.sin(Q)
                        if road_gap(a, b) > .6 and clear(a, b, .4): add('signs', a, b, round(Q, 3), n); break
            open_ = all(j < 0 for j in J[max(0, k - 7):k + 8])
            if open_ and w >= 7:
                if trunk:  # two lanes, and a yellow line that keeps to the left edge
                    if n == paint[0]:  # shorter and closer together where people drive 60 or 70
                        k3, o3 = third(n, p, z); mid = -edge / 2 if beyond(z) else 0; near = k3 == 1 and not o3[1] + (0 if south else 18) < z < o3[2] - (18 if south else 0)  # unbroken just before the lights
                        for e in (mid + k3 * (o3[6] - mid), *([o3[7]] if k3 > .66 else [])) if k3 else (mid,):
                            if k % 6 == 0 and (south or z < tail): add('marks', x + e * co, z - e * s, round(r, 3), 6.04 if near and (not o3[5] or e == o3[7]) else 2, .11, 0)
                    else:
                        for e in (-.45,) if k % 9 == 0 and not merged(x - .45 * co, z + .45 * s, r) else (): add('marks', x + e * co, z - e * s, round(r, 3), 2.8, .11, 0)
                elif way and w >= 10:
                    if k % 9 in (0, 5):  # lane lines: 1.5 m with gaps of 3 m
                        for e in (-w / 6, w / 6):
                            if not (fast[i] and shared(x + e * co, z - e * s, i)): add('marks', x + e * co, z - e * s, round(r, 3), 1.5, .11, 0)
                elif way and (n in MAIN.get(name, ()) or name in GREEN):  # two lanes
                    if k % 9 in (0, 5) and not (fast[i] and shared(x, z, i)): add('marks', x, z, round(r, 3), 1.5, .11, 0)
                elif not way and n not in SOLID.get(name, ()) and not (lines_ and z < lines_[0]):
                    if w >= 11.5 and k % 9 in (0, 5):  # four lanes
                        for e in (-w / 4, w / 4): add('marks', x + e * co, z - e * s, round(r, 3), 1.5, .11, 0)
                    if w >= 10 and k % 4 == 0: add('marks', x, z, round(r, 3), 4.05, .11, 0)
                    elif w < 10 and k % 9 == 0 and c not in ('residential', 'living_street'): add('marks', x, z, round(r, 3), 3, .11, 0)
            if lines_ and not lines_[1] and k % 5 == 0 and all(j < 0 for j in J[max(0, k - 3):k + 4]):
                for e in (lines_[2] - w / 2, w / 2 - lines_[2]): add('marks', x + e * co, z - e * s, round(r, 3), 2, .13, 1)
            if (name, n) in EDGE_LINES and all(j < 0 for j in J[max(0, k - 2):k + 3]):
                e = EDGE_LINES[name, n] * (w / 2 - .35) * (1 if p[-1][0] > p[0][0] else -1); add('marks', x + e * co, z - e * s, round(r, 3), 1.15, .1, 1)
            if (name == 'victoria' or name == 'houtbay' and n == 'Victoria Road') and w >= 10 and k % 4 == 0 and all(j < 0 for j in J[max(0, k - 3):k + 4]):  # yellow lines along both edges
                for e in (.7 - w / 2, w / 2 - .7): add('marks', x + e * co, z - e * s, round(r, 3), 4.05, .12, 1)
            if fast[i] and k % 4 == 0 and all(j < 0 for j in J[max(0, k - 3):k + 4]):  # keep left: yellow along the left edge, white along the middle
                q = w / 2 - (.8 if w <= 7 else .1)
                for e, colour in ((q, 1), (-q, 0)):
                    if not any(shared(x + e * co + t * s, z - e * s + t * co, i, True) for t in (-2, 0, 2)): add('marks', x + e * co, z - e * s, round(r, 3), 4.05, .14, colour)
            if way and n in MIDDLE.get(name, ()) and not fast[i] and k % 4 == 0 and all(j < 0 for j in J[max(0, k - 3):k + 4]):  # a main road in two halves has the yellow line too
                add('marks', x + (w / 2 - .45) * co, z - (w / 2 - .45) * s, round(r, 3), 4.05, .1, 1)
            lamp += 1; cars += 1
            if name in MOUNTAIN and MOUNTAIN[name].contains(Point(x, z)): lamp = 0
            if lamp > (33 if w >= 7 else 40):
                for e in ((1,) if trunk else (side, -side)):  # not between the halves of a freeway
                    o = w / 2 + .65 + (shoulder(w) if fast[i] else 0) + wider(n, p, z); a, b = x + e * o * co, z - e * o * s
                    if road_gap(a, b) > .4 and clear(a, b, .5) and not middle.contains(Point(a, b)): add('lamps', a, b, round(r - e * math.pi / 2, 3)); lamp = 0; break
            if w >= 7 and c in ('residential', 'tertiary', 'unclassified', 'living_street') and cars >= 6 and 10 < k < len(S) - 10 and abs(math.remainder(S[k + 8][2] - S[k - 8][2], 2 * math.pi)) < .3:  # not on a bend
                cars = 0
                for e in ((-1, 1) if w >= 10 else (side,)):
                    a, b = x + e * (w / 2 - 1.02) * co, z - e * (w / 2 - 1.02) * s
                    if rnd(a, b) < (.42 if w >= 10 else .5) or road_gap(a, b, i) < 7.5 or any(math.hypot(a - X, b - Z) < 25 for X, Z in spots) or len(stops_t.query(Point(a, b).buffer(9), predicate='intersects')): continue
                    if not front.parks(n or i, r1(a), r1(b)): continue  # few cars where there are no homes or shops
                    turn = 0 if way or e > 0 else math.pi  # left of the heading is +x when driving "south to north" in game axes
                    add('cars', a, b, round(r + turn + (rnd(a, 3) - .5) * .05, 3))
        # garden walls where a house stands behind an open front
        close_ = name in HUDDLED and any(Polygon(q).contains(l.centroid) for q in HUDDLED[name])
        wide = n == dual and bool(way)
        if name not in QUAYS and name not in FACTORIES and not close_ and (wide or not bare[i] and 5 <= w < 10) and not centre.contains(l.centroid) and c != 'service':
            paved = SIDEWALK if wide else pave(w); off = w / 2 + paved + (.5 if wide else .9); back_ = 45 if leafy[i] or wide else 12  # behind the trees the houses stand further back
            for t in np.arange(1.2, L - 1.2, 2.4):
                q = l.interpolate(t); a, b = l.interpolate(t - .5), l.interpolate(t + .5); r = math.atan2(b.x - a.x, b.y - a.y); s, co = math.sin(r), math.cos(r)
                for e in ((1,) if wide else (-1, 1)):
                    if wide and not inner.contains(q): continue
                    known = next((f for f in FRONTS.get(name, []) if wide and f[0] == 'WE'[south] and f[1] <= q.y < f[2]), ())
                    o = off + wider(n, p, q.y) + sum(known[4:5]); x, z = q.x + e * o * co, q.y - e * o * s
                    if min(road_gap(x + m * s, z + m * co) for m in (0, 1.2, -1.2)) < paved + (.3 if wide else .5) or not clear(x, z, 1.2): continue
                    if known:
                        if known[3] and all(abs(q.y - g) > 2.3 for g in known[5:]): add('walls', x, z, round(r, 3), e, .5, known[3])
                        continue
                    back = ht.query(LineString([(x, z), (x + e * back_ * co, z - e * back_ * s)]), predicate='intersects')
                    back = [h for h in back if B[h][1] >= 40]
                    if not back and (leafy[i] or wide): back = [h for h in ht.query(Point(x, z).buffer(22)) if B[h][1] >= 40]  # the garden beside a house is walled in too
                    if not back: continue
                    h = min(back, key=lambda h: houses[h].distance(Point(x, z))); u = rnd(*B[h][2][0])
                    if shapely.shortest_line(Point(x, z), houses[h]).intersects(railway): continue  # the back of a house across the line
                    if rnd(math.floor(t / 7.2) + u * 50, e) < (.02 if wide else .1 if leafy[i] else .17): continue
                    add('walls', x, z, round(r, 3), e, round(u, 3), *([2] if wide else [20 + int(u * 997) % 12] if name in GREEN else [1] if leafy[i] else []))
    if name in WILD:  # some of the bays in the car parks are taken
        lanes = shapely.union_all([flat(p, w, 2.6) for n, w, p, *_ in R if n])
        for x in rows['infrastructure']:
            if x['class'] != 'parking' or not poly(x) or not scene.contains(x['w']): continue
            c = list(x['w'].minimum_rotated_rectangle.exterior.coords); a, b, d = c[0], c[1], c[2]
            if math.dist(a, b) < math.dist(b, d): a, b, d = c[1], c[2], c[3]
            L, D = math.dist(a, b), math.dist(b, d); u, v = np.subtract(b, a) / L, np.subtract(d, b) / D
            for o in ([D / 2] if D < 9 else [2.6, D - 2.6]):
                for t in np.arange(1.6, L - 1.2, 2.7):
                    p = np.array(a) + u * t + v * o
                    if x['w'].buffer(.5).contains(Point(p)) and not lanes.contains(Point(p)) and rnd(*p) < .55: add('cars', *p, round(math.atan2(*v) + (math.pi if rnd(p[1], 2) < .5 else 0), 3))
    painted = set()
    for x, z, r, b in bays:  # a line on both sides of each bay, and a car in some of them
        for e in (-1.3, 1.3):
            u, v = x + e * math.cos(r), z - e * math.sin(r)
            if (round(u), round(v)) not in painted: painted.add((round(u), round(v))); add('marks', u, v, round(r, 3), 4.8, .1, 0)
        if rnd(x, z, 5) < PARKING[name]: add('cars', x, z, round(r + (math.pi if rnd(z, x) < .5 else 0) + (rnd(x, 7) - .5) * .06, 3))
    if bays: say('bays in car parks', len(bays))
    if name in STALLS:
        gravel = shapely.union_all([g for k, g in LAID.get(name, []) if k == 13])
        every = [x['w'] for x in rows['segment'] if x['class'] not in ('footway', 'path', 'steps', 'cycleway', 'pedestrian') and x['w'].intersects(scene)]; round_ = STRtree(every); tall = STRtree([Point(q[:2]) for q in seen])
        for x in rows['infrastructure']:
            if x['class'] != 'parking' or not poly(x) or not scene.contains(x['w']) or STALLS[name].contains(x['w'].centroid): continue
            for s, (px, pz, u, v) in stalls(x['w'].buffer(0), [every[i] for i in round_.query(x['w'], predicate='intersects')]):
                foot = Polygon([(px + a * u - b * v, pz + a * v + b * u) for a, b in ((-1.2, -2.4), (1.2, -2.4), (1.2, 2.4), (-1.2, 2.4))])
                if len(ht.query(foot.buffer(.4), predicate='intersects')) or len(tall.query(foot.buffer(-.2), predicate='intersects')) or road_gap(px, pz) < 2.6: continue
                r = round(math.atan2(-v * s, u * s), 3)
                if not gravel.contains(Point(px, pz)):  # nobody paints lines on gravel
                    for e in (-1.25, 1.25): add('marks', px + e * u, pz + e * v, r, 4.8, .1, 0)
                add('cars', px, pz, round(r + (math.pi if rnd(px, pz) < .3 else 0), 3))
    for x in rows['infrastructure']:
        if x['w'].geom_type != 'Point' or not scene.contains(x['w']): continue
        p = x['w']
        if x['class'] == 'crossing':
            q = st.nearest(p)
            if segs[q].distance(p) > 3: continue
            (a, b), (u, v) = segs[q].coords; r = math.atan2(u - a, v - b); w, way = R[own[q]][1], R[own[q]][3]; s, co = math.sin(r), math.cos(r)
            if w >= 5 and x['tags'].get('crossing') != 'unmarked':
                if x['tags'].get('crossing:markings') == 'zebra' or x['tags'].get('crossing') in ('zebra', 'uncontrolled', 'marked') and x['tags'].get('crossing:markings') in (None, 'yes', 'zebra'):
                    for e in np.arange(-w / 2 + .5, w / 2 - .2, 1.2): add('marks', p.x + e * co, p.y - e * s, round(r, 3), 2.6, .6, 0)
                else:
                    o = wider(R[own[q]][0], R[own[q]][2], p.y)
                    for e in (-1.3, 1.3): add('marks', p.x + e * s + o / 2 * co, p.y + e * co - o / 2 * s, round(r + math.pi / 2, 3), w - .4 + o, .12, 0)
        elif x['class'] in ('bench', 'bus_stop', 'waste_basket') and clear(p.x, p.y, .3):
            turn = 0
            if road_gap(p.x, p.y) < .5:
                q = st.nearest(p); f = segs[q].interpolate(segs[q].project(p)); d = f.distance(p) or 1; k = (half[q] + .9) / d
                p = Point(f.x + (p.x - f.x) * k, f.y + (p.y - f.y) * k)
            add('things', p.x, p.y, turn, x['class'])
    trees = [(x['w'], x['tags']) for x in rows['land'] if x['class'] == 'tree' and x['w'].geom_type == 'Point']
    for x in rows['land']:
        if x['class'] == 'tree_row':
            for l in lines(x['w']): trees += [(l.interpolate(d), x['tags']) for d in np.arange(0, l.length + .1, 8)]
        elif x['class'] in ('wood', 'forest') and poly(x):  # further out than the canopy map is used
            for g in polys(x['w'].buffer(-2).intersection(scene).difference(limit.buffer(20))):
                a, b, c, d = g.bounds
                trees += [(Point(u + 7 * rnd(u, v), v + 7 * rnd(v, u)), {}) for u in np.arange(a, c, 9) for v in np.arange(b, d, 9) if g.contains(Point(u + 7 * rnd(u, v), v + 7 * rnd(v, u)))]
    tops, stood = STRtree([Point(q[:2]) for q in seen]), []
    def plant(x, z, palm, size):
        stood.append(Point(x, z)); add('trees', x, z, palm, *([r1(size[2]), r1(size[3])] if size else []))
    for p, tags in trees:
        if scene.contains(p) and road_gap(p.x, p.y) > .4 and clear(p.x, p.y, 1):
            near = tops.query_nearest(p, max_distance=3, all_matches=False); palm = int(bool(re.search('palm|phoenix|washingtonia|arecaceae', json.dumps(tags), re.I)))
            plant(p.x, p.y, palm, seen[near[0]] if len(near) and not palm else None)
    known = STRtree(stood); courts = STRtree(hard + pools + ponds + turf)
    free = lambda x, z: scene.contains(Point(x, z)) and road_gap(x, z) > .5 and clear(x, z, .5) and not len(courts.query(Point(x, z).buffer(.3), predicate='intersects'))
    for q in seen:  # crowns hang over roofs and roads, trunks do not: step aside a little or leave it out
        x, z, h, w = q
        if len(known.query(Point(x, z), predicate='dwithin', distance=1.5 + w * .45)): continue
        spot = (x, z) if free(x, z) else next(((x + d * math.cos(k), z + d * math.sin(k)) for d in (1.5, 3) for k in np.arange(0, 6.2, .785) if free(x + d * math.cos(k), z + d * math.sin(k))), None)
        if spot: plant(*spot, 3 if road_gap(*spot) > PLAIN.get(name, 24) or w < 4 else 2 if h > 17 else 0, q)  # 3: seen from further off, drawn plainly
    say('things', {k: sum(len(t[k]) for t in put.values()) for k in ('lamps', 'cars', 'marks', 'signs', 'walls', 'trees', 'signals', 'things')})

    # files -----------------------------------------------------------------
    where = collections.defaultdict(list)
    for b, h in zip(B, houses): c = h.centroid; where[at(c.x, c.y)].append(b)
    folder = os.path.join(OUT, name); os.makedirs(folder, exist_ok=True)
    for f in os.listdir(folder): os.remove(os.path.join(folder, f))
    dump, size, greens = lambda o: json.dumps(o, separators=(',', ':'), ensure_ascii=False), 0, []
    for (i, j), t in sorted(tiles.items()):
        greens += t.pop('G')
        t.update(B=where.get((i, j), []), **{k: v for k, v in put[i, j].items()})
        body = f'CITY.tile({dump(name)},{i},{j},{dump(t)})\n'; size += len(body)
        open(os.path.join(folder, f'{i}_{j}.js'), 'w', encoding='utf8').write(body)
    pairs = sorted({n for n, w, p, way, shop, c in R if n and way and c in FREEWAY and name in ISLAND and name not in FREEWAYS and w >= 7})  # two lanes each way, so that the cars keep to them
    index = dict(name=name, **({'two': {n: [[*o[:4], *o[9:]] for o in opens] if n == dual else [] for n in pairs}} if pairs else {}), tiles=sorted([list(k) for k in tiles]), R=[r[:5] for r in R], P=P, G=greens, decks=decks, box=[round(v) for v in scene.bounds], limit=pts(polys(limit)[0].exterior.coords), **(dict(more=[pts(p.exterior.coords) for p in polys(limit)[1:]]) if len(polys(limit)) > 1 else {}), scene=[pts(p.exterior.coords) for p in polys(scene.simplify(1))])
    open(os.path.join(OUT, name + '.js'), 'w', encoding='utf8').write(f'CITY.area({dump(index)})\n')
    say('written', round(size / 1e6, 2), 'MB in', len(tiles), 'squares; streets file', round(os.path.getsize(os.path.join(OUT, name + '.js')) / 1e6, 2), 'MB')


# ------------------------------------------------------------------ ground heights and the joined edge


DEM = 'https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_S34_00_E018_00_DEM/Copernicus_DSM_COG_10_S34_00_E018_00_DEM.tif'


def bare_ground(more=()):
    """Ground height at points (x, z), in metres above the sea, from the Copernicus 30 m model.

    The satellite sees roofs, so the mean height of the buildings on each spot is taken off again. Between tall
    buildings that is not enough. There the ground is smoothed over a wider area, trusting the open spots most.
    `more` lists buildings that are not in the city folder: (outline, height in metres)."""
    import glob, rasterio
    from rasterio.features import rasterize
    from scipy.ndimage import gaussian_filter, map_coordinates, percentile_filter
    if os.environ.get('SSL_CERT_FILE'): os.environ.setdefault('CURL_CA_BUNDLE', os.environ['SSL_CERT_FILE'])
    path = f'{CACHE}/dem.npz'
    if not os.path.exists(path):
        with rasterio.open('/vsicurl/' + DEM) as d:
            win = d.window(18.355, -33.996, 18.502, -33.88); np.savez(path, a=d.read(1, window=win), t=np.array(d.window_transform(win))[:6])
    f = np.load(path); a, t = f['a'].astype(float), f['t']
    x0, z0, g = -1500, -2600, 7
    homes = [(Polygon(b[2]).buffer(0), (b[0] or 1) * 3.4 + 1) for p in glob.glob(f'{OUT}/*/*.js') for q in [open(p, encoding='utf8').read()]
             for b in json.JSONDecoder().raw_decode(q[q.index('{'):])[0]['B'] if len(b[2]) > 2] + list(more)
    roofs = rasterize([h for h in homes if not h[0].is_empty], out_shape=(1640, 1610), transform=rasterio.Affine(g, 0, x0, 0, g, z0)).astype(float)
    j, i = np.mgrid[:a.shape[0], :a.shape[1]]
    x, z = (t[2] + (i + .5) * t[0] - 18.385) * 92400, -(t[5] + (j + .5) * t[4] + 33.916) * 110920
    spread = lambda s: map_coordinates(gaussian_filter(roofs, s), [(z - z0) / g - .5, (x - x0) / g - .5], order=1)
    load, busy = spread(2.5), np.clip((spread(9) - 4) / 4, 0, 1)
    a -= .8 * load; low, w = percentile_filter(a, 35, size=3), np.exp(-load / 2)
    a = gaussian_filter(percentile_filter(a, 30, size=3), .8) * (1 - busy) + gaussian_filter(w * low, 4) / gaussian_filter(w, 4) * busy
    return lambda x, z: map_coordinates(a, [(-33.916 - z / 110920 - t[5]) / t[4] - .5, (18.385 + x / 92400 - t[2]) / t[0] - .5], order=1, mode='nearest')


HX, HZ, HC, HW, HN = -1420, -2500, 14, 790, 800  # the same grid as in index.html


def benches(H, R, X, Z, even=2, origin=None):
    """Real streets are cut level across a hillside. The 14 m grid blurs that, so grid points beside a street take the street's own height.
    `even` is over how many pieces of 5 m that height is smoothed, `origin` where the grid starts."""
    HX, HZ = origin or (globals()['HX'], globals()['HZ'])
    from scipy.ndimage import gaussian_filter1d, map_coordinates
    from scipy.spatial import cKDTree
    S = []
    for n, w, p, *_ in R:
        l = LineString(p); t = np.arange(0, l.length + 4, 5).clip(0, l.length); q = shapely.get_coordinates(l.interpolate(t))
        S.append(np.c_[q, gaussian_filter1d(map_coordinates(H, [(q[:, 1] - HZ) / HC, (q[:, 0] - HX) / HC], order=1), even, mode='nearest')])
    S = np.concatenate(S)
    d, k = cKDTree(S[:, :2]).query(np.c_[X.ravel(), Z.ravel()], k=16)
    w = np.exp(-(d / 8) ** 2) + 1e-30
    level = (w * S[k, 2]).sum(1) / w.sum(1)
    share = np.clip((30 - d[:, 0]) / 16, 0, 1); share = share * share * (3 - 2 * share)
    return H + (level.reshape(H.shape) - H) * share.reshape(H.shape)


def older_tables(html):
    """The first Sea Point tables in index.html: (start, end, value) of the map, the extra buildings and the ground."""
    for mark, back in (('const {B,R,P', '={"B"'), ('const SEA_POINT=', '={"buildings"'), ('for(let [color,points] of [[', ' of [[')):
        at = html.index(back, html.index('\n' + mark)) + (1 if back[0] == '=' else 4)
        value, end = json.JSONDecoder().raw_decode(html, at)
        yield at, end, value


def older_homes(html):
    """Their buildings, as (outline, height in metres)."""
    town, more, _ = (v for *_, v in older_tables(html))
    return [(Polygon(b[2]).buffer(0), (b[0] or 3) * 3.4 + 1) for b in town['B'] + more['buildings'] + table(html, 'GP')['B'] if len(b[2]) > 2]


def cut_older(html, scene):
    """Take out of the first Sea Point tables what the new squares draw. Running it again changes nothing."""
    out = lambda p: not scene.contains(Point(p[:2])); under = scene.buffer(-.3); near = shapely.prepared.prep(under)
    cut = lambda p: [pts(l.coords) for l in lines(LineString(p).difference(scene)) if l.length > 1] if LineString(p).intersects(scene) else [p]
    homes = lambda B: [b for b in B if len(b[2]) < 3 or not scene.contains(Polygon(b[2]).buffer(0).representative_point())]
    parks = lambda G: [q for p in G for q in ([p] if len(p) < 3 or not near.intersects(Polygon(p)) else [pts(g.exterior.coords) for g in polys(Polygon(p).buffer(0).difference(scene)) if g.area > 20])]
    for at, end, v in reversed(list(older_tables(html))):
        if isinstance(v, dict) and 'R' in v:
            v['B'] = homes(v['B']); v['G'] = parks(v['G']); v['curbs'] = [q for p in v['curbs'] for q in cut(p)]
            for k in 'RP': v[k] = [[n, w, q] for n, w, p in v[k] for q in cut(p)]
            v['lamps'] = [p for p in v['lamps'] if out(p)]; v['locations'] = [p for p in v['locations'] if out(p[1:])]
        elif isinstance(v, dict): v['buildings'] = homes(v['buildings']); v['parks'] = parks(v['parks'])
        else:
            for layer in v:
                T = np.array(layer[1], float).reshape(-1, 3, 2); tri = shapely.polygons(T); hit = shapely.intersects(tri, under)
                if not hit.any(): continue
                rest = [q for t in tri[hit] if t.area > .01 for g in polys(t.buffer(0).difference(under)) for q in shapely.constrained_delaunay_triangles(g).geoms if q.area > .02]
                layer[1] = [round(float(c), 2) for t in [*T[~hit], *(np.array(q.exterior.coords)[:3] for q in rest)] for p in t for c in p]
        html = html[:at] + json.dumps(v, separators=(',', ':'), ensure_ascii=False) + html[end:]
    return html


# Roads in a cutting, which the 30 m height model does not show: the road's name, its height above the lowest ground of the
# game at places x along it, and the streets beside it that stay up on a wall of their own
CUTS = [('Settlers Way', [(8010, 6.2), (8075, 4.6), (8160, 1.4), (8195, 1.0), (8240, 1.0), (8310, 2.8)], [('Selborne Road', 8084)])]


def cuttings(H, R, X, Z):
    """Lowers the ground along the roads of CUTS. Returns it with the streets on a wall, as rows like the flyovers."""
    walls = []; at = lambda x, z: _sample(H0, x, z); H0, H = H, H.copy()
    for name, heights, beside in CUTS:
        xs, ys = zip(*heights); strip = box(xs[0], -1e5, xs[-1], 1e5)
        road = shapely.union_all([LineString(p).intersection(strip) for n, w, p, *_ in R if n == name]); half = max(w for n, w, *_ in R if n == name) / 2
        near = np.argwhere(shapely.dwithin(shapely.points(X, Z), road, half + 40))
        for j, i in near:
            p = Point(X[j, i], Z[j, i]); q = shapely.ops.nearest_points(road, p)[0]
            # level as far as the corners of the 14 m grid need it, then a grass bank
            H[j, i] = min(H[j, i], max(0, np.interp(q.x, xs, ys) + max(0, p.distance(road) - half - 10) * .9))
        for street, start in beside:
            for n, w, p, *_ in R:
                l = LineString(p)
                if n != street or l.distance(road) > half + 14: continue
                l = l.intersection(box(start, -1e5, 1e5, 1e5))
                if l.is_empty or l.geom_type != 'LineString' or l.length < 8: continue
                if l.coords[0][0] > l.coords[-1][0]: l = l.reverse()
                c = [l.interpolate(t) for t in np.linspace(0, l.length, round(l.length / flyover.STEP) + 1)]
                walls.append([w + .5, [[round(q.x, 1), round(q.y, 1), round(y, 2), round(y - g, 2)] for k, q in enumerate(c) for g in [_sample(H, q.x, q.y)] for y in [g + max(0, at(q.x, q.y) - g) * min(1, k / 3)]], [0, 1, len(c), 0], street])
    return H, walls


def _sample(H, x, z):
    i, j = min(max((x - HX) / HC, 0), HW - 1.001), min(max((z - HZ) / HC, 0), HN - 1.001); a, b = int(i), int(j); f, g = i - a, j - b
    return float((H[b, a] * (1 - f) + H[b, a + 1] * f) * (1 - g) + (H[b + 1, a] * (1 - f) + H[b + 1, a + 1] * f) * g)


def flyovers(areas, older, H):
    """The raised roads of every area with their heights, and the freeway stubs that were never finished."""
    levels, stubs, names, tracks = [], [], [], []
    for x in segments():
        if x['subtype'] == 'rail': tracks.append({**x, 'w': world(shape(x['g']))})
        if x['subtype'] == 'road' and x['g']['type'] == 'LineString':
            if (x.get('names') or {}).get('primary'): names.append((world(shape(x['g'])), x['names']['primary']))
            for v in x.get('level_rules') or []: levels.append((substring(world(shape(x['g'])), *(v['between'] or [0, 1]), normalized=True), v['value']))
    for x in gp.fetch('base', 'infrastructure'):
        t = dict(x.get('source_tags') or [])
        if x['class'] == 'bridge' and t.get('abandoned:highway'): stubs.append(world(shape(x['g'])))
    zone = shapely.union_all([Polygon(p).buffer(0) for a in areas for p in a['scene']]).buffer(5)
    tree = STRtree([g for g, _ in levels])

    def level(x, z):
        near = [levels[i][1] for i in tree.query(Point(x, z).buffer(1), predicate='intersects')]
        return max(near) if near else 2 if any(s.distance(Point(x, z)) < 1 for s in stubs) else 0

    ground = H if callable(H) else lambda x, z: _sample(H, x, z)
    out = flyover.solve([d for a in areas for d in a['decks']], [pts(s.coords) for s in stubs if zone.contains(s)], [r for a in areas for r in a['R']] + older, ground, level, rails({'segment': tracks}))
    index = STRtree([g for g, _ in names])
    for row in out:  # its name, where the map has one at its middle
        x, z = row[1][len(row[1]) // 2][:2]; i = index.query_nearest(Point(x, z), max_distance=2, all_matches=False)
        row.append('Unfinished flyover' if 2 in row[2][:2] else names[i[0]][1] if len(i) else '')
    foreshore_decks.shape(out)
    print('flyovers', len(out), round(sum(LineString([q[:2] for q in p]).length for _, p, *_ in out) / 1000, 1), 'km, highest', max(q[3] for _, p, *_ in out for q in p), 'm above the ground')
    return out


def clear_decks(raised, H):
    """Cut away the parts of buildings that would stick up through a raised road. Low ones under a high deck stay."""
    ground = lambda x, z: float(H[min(max(round((z - HZ) / HC), 0), HN - 1), min(max(round((x - HX) / HC), 0), HW - 1)])
    spans = [(LineString([p[:2], q[:2]]).buffer(w / 2 + .6, cap_style='square'), min(p[2], q[2])) for w, line, *_ in raised for p, q in zip(line, line[1:]) if max(p[3], q[3]) > .4]
    tree = STRtree([s for s, _ in spans]); cut = 0
    for area in AREAS:
        folder = f'{OUT}/{area}'
        for f in sorted(os.listdir(folder)) if os.path.isdir(folder) else []:
            text = open(f'{folder}/{f}', encoding='utf8').read(); at = text.index('{'); data, end = json.JSONDecoder().raw_decode(text, at); rows, changed = [], False
            for b in data['B']:
                shape_ = Polygon(b[2]).buffer(0); top = max(ground(*q) for q in b[2]) - .25 + (b[0] or 3) * 3.45 + 1
                hit = [spans[i][0] for i in tree.query(shape_, predicate='intersects') if spans[i][1] - .8 < top]
                rest = shape_.difference(shapely.union_all(hit)) if hit else shape_
                if not hit or shape_.area - rest.area < 1: rows.append(b); continue
                changed = True; cut += 1
                for q in polys(rest):
                    if q.area > 25 and not q.buffer(-1.5).is_empty: rows.append([b[0], round(q.area), pts(q.simplify(.1).exterior.coords)[:-1], *b[3:]])
            if changed: data['B'] = rows; open(f'{folder}/{f}', 'w', encoding='utf8').write(text[:at] + json.dumps(data, separators=(',', ':'), ensure_ascii=False) + text[end:])
    print('buildings cut back from raised roads', cut)


THIN = 1.5, 5  # metres: a tall building or wing narrower than this is a fault of the outline


def slivers(p, width, around):
    """The parts of outline p narrower than width where they stand free: next to a building as tall they do not show."""
    whole = around.buffer(.3, join_style='mitre')
    thick = whole.buffer(-width / 2 - .3, join_style='mitre').buffer(width / 2 + .4, join_style='mitre')
    return [q for q in polys(p.difference(thick)) if q.area > .8 and max(sides(q)) > 1.2]


def sides(p):
    c = p.minimum_rotated_rectangle.exterior.coords
    return math.dist(c[0], c[1]), math.dist(c[1], c[2])


def no_slivers(dry=False):
    """Cut thin strips off tall buildings, and lower free-standing ones that are far too tall for their width."""
    files, rows = {}, []
    for area in AREAS:
        folder = f'{OUT}/{area}'
        for f in sorted(os.listdir(folder)) if os.path.isdir(folder) else []:
            text = open(f'{folder}/{f}', encoding='utf8').read(); at = text.index('{'); data, end = json.JSONDecoder().raw_decode(text, at)
            files[f'{folder}/{f}'] = [text, at, end, data, False]
            rows += [(f'{folder}/{f}', b, Polygon(b[2]).buffer(0)) for b in data['B']]
    html = open(gp.GAME, encoding='utf8').read(); town, more, _ = (v for *_, v in older_tables(html))
    rows += [(None, b, Polygon(b[2]).buffer(0)) for b in town['B'] + more['buildings'] + table(html, 'GP')['B'] if len(b[2]) > 2]
    tree = STRtree([p for *_, p in rows]); cut = lowered = 0; before = html
    for f, b, p in rows:
        if (b[0] or 0) < 4 or p.is_empty: continue
        width = min(max(b[0] * .32, THIN[0]), THIN[1])
        near = [rows[i][2] for i in tree.query(p, predicate='dwithin', distance=.6) if (rows[i][1][0] or 0) >= b[0] * .7]
        thin = slivers(p, width, shapely.union_all(near)); side = min(sides(p))
        slim = len(near) == 1 and side < 8 and b[0] * 3.3 > side * 2.6
        if not thin and not slim: continue
        rest = p if slim else max(polys(p.difference(shapely.union_all(thin).buffer(.05, join_style='mitre'))), key=lambda q: q.area, default=Polygon()).simplify(.1)
        if not slim and rest.area > p.area * .6:
            ring = pts(rest.exterior.coords)[:-1]; k = min(range(len(ring)), key=lambda i: math.dist(ring[i], b[2][0]))  # the first corner decides its colour
            new = [b[0], b[1] - round(p.area - rest.area), ring[k:] + ring[:k], *b[3:]]; cut += 1
        else:
            new = [max(1, min(b[0], int(side * .8))), *b[1:]]; lowered += new[0] < b[0]
        if dry: print(f[len(OUT) + 1:] if f else 'index.html', b[0], '->', new[0], b[1], '->', new[1], [round(q) for q in b[2][0]], [round(q.area, 1) for q in thin], b[3][:1] if len(b) > 3 and isinstance(b[3], list) else '')
        if f: files[f][4] = True
        else:
            was, now = (json.dumps(r, separators=(',', ':'), ensure_ascii=False) for r in (b, new))
            if html.count(was) != 1: print('not found in index.html', b[:2], b[2][0]); continue
            html = html.replace(was, now)
        b[:] = new
    if html != before and not dry: open(gp.GAME, 'w', encoding='utf8').write(html)
    for f, (text, at, end, data, changed) in files.items():
        if changed and not dry: open(f, 'w', encoding='utf8').write(text[:at] + json.dumps(data, separators=(',', ':'), ensure_ascii=False) + text[end:])
    print('thin strips cut off', cut, 'thin buildings lowered', lowered)


def join():
    html = open(gp.GAME, encoding='utf8').read()
    green = green_point_limit(html)
    areas = [json.loads(open(f'{OUT}/{k}.js', encoding='utf8').read()[10:-2]) for k in AREAS if k not in ISLAND and os.path.exists(f'{OUT}/{k}.js')]
    limit = {a['name']: Polygon(a['limit']).buffer(0) for a in areas}
    scene = shapely.union_all([Polygon(p).buffer(0) for a in areas for p in a['scene']])

    shapely.prepare(scene)
    # heights: metres above sea level, lowered by 5.9 like the older ground
    rows = gp.fetch('base', 'water')
    sea = shapely.union_all([world(shape(x['g'])).buffer(0) for x in rows if x['class'] == 'ocean' or 'Basin' in ((x.get('names') or {}).get('primary') or '')])
    X, Z = np.meshgrid(HX + HC * np.arange(HW), HZ + HC * np.arange(HN))
    H = np.maximum(0, bare_ground(older_homes(html))(X, Z))
    reach = lambda g: STRtree([LineString(p) for l in lines(g) for p in zip(l.coords, l.coords[1:])]).query_nearest(P_.ravel(), return_distance=True, all_matches=False)[1].reshape(X.shape)
    P_ = shapely.points(X, Z); shapely.prepare(sea); wet = shapely.contains(sea, P_); d = reach(sea.boundary)
    away = lambda g: (shapely.prepare(g), np.where(shapely.contains(g, P_), 0, reach(g.boundary)))[1]  # like shapely.distance, but quick for many points
    west = (X < 900) & (Z > 1300) | (X < -390) & (Z > SEAM[1][1])  # the open coast runs down below the water, the harbour side ends at the quays
    H = np.where(wet, np.where(west, np.maximum(-20, -d / 10), 2), np.where(west, H * np.clip(d / 40, 0, 1), np.maximum(H, 2)))
    quay = away(shapely.union_all([sea, *[WATER[k]() for k in WATER]]))  # the quays are level
    H = np.where(west, H, np.minimum(H, 5.9 + np.maximum(0, H - 5.9) * np.clip((quay - 40) / 80, 0, 1)))
    # The sea in the game lies 3.6 m below the promenade, so the lowest ground on the open coast is squeezed to meet it
    H = np.where(west, H - 5.9 + 1.9 * np.clip(1 - H / 12, 0, 1), np.maximum(0, H - 5.9))
    H = benches(H, [r for a in areas for r in a['R']], X, Z)
    H, walls = cuttings(H, [r for a in areas for r in a['R']], X, Z)
    H = rivers.valley(H, rivers.courses(gp, world, shape), X, Z, _sample, scene)
    # share of the new heights in each grid point: none in the older districts, all of it 150 m into the new
    pt = shapely.points(X, Z)
    older = shapely.union_all([green, OLD, Polygon([(-1000, -1300), (1300, -1300), (1300, 700), (-1000, 700)]).difference(ring_of('bantry'))])
    inside = away(older.buffer(-150).simplify(2)); share = np.clip(inside / 150, 0, 1); share = share * share * (3 - 2 * share)
    far = np.clip((away(scene.simplify(5)) - 350) / 250, 0, 1)
    lion = (X > -990) & (X < 1810) & (Z < 3230)  # Lion's Head has a finer shape of its own
    share *= np.where(((X > 3650) | (Z > 1560)) & ~lion, 1, 1 - far); share *= np.where((Z > 1300) & (X < 900) & (Z < 1500) & ~wet, np.clip(1 - away(scene) / 60, 0, 1), 1)
    for k in WILD:
        if k in ISLAND: continue
        t = np.clip(1.4 - away(ring_of(k)) / 100, 0, 1); share = np.maximum(share, t * t * (3 - 2 * t))  # a road over the hill lies on its own cut ground
    share[shapely.contains(OLD, pt) & (d < 70) & (X < 0)] = 0  # the promenade stays level
    i0 = 0
    h16, s8 = np.round((H[:, i0:] + 20) * 20).clip(0, 65535).astype('<u2'), np.round(share[:, i0:] * 255).astype('u1')
    b64 = lambda a: base64.b64encode(a.tobytes()).decode()

    raised = flyovers(areas, table(html, 'GP')['R'], H) + walls

    clear_decks(raised, H)
    no_slivers()

    # drivable edge: one line round Green Point and every area, from Granger Bay back to High Level Road
    # with the open slopes of Signal Hill and Lion's Head, from Sea Point's own edge to the far side given in index.html
    hills = json.loads(re.search(r'^const HILLS=(.*)$', html, re.M).group(1))
    slopes = Polygon([(-185, 604), (565, 604), (592, 330), (665, 180), (800, -30), (1010, -335), (1140, -512), *[q for q in gp.INLAND[::-1] if q[0] < 2061], *hills]).buffer(0)
    whole = closed(shapely.union_all([green, *limit.values(), slopes, *[LineString([q[:2] for q in p]).buffer(w / 2 + 1) for w, p, *_ in raised]]), 14)
    whole = Polygon(max(polys(whole), key=lambda p: p.area).exterior).simplify(.8)
    c = [list(q) for q in whole.exterior.coords[:-1]]; n = len(c)
    a, b = (min(range(n), key=lambda k: math.dist(c[k], q)) for q in (gp.INLAND[0], SEAM[1]))
    ways = [[c[(a + s * k) % n] for k in range((s * (b - a)) % n + 1)] for s in (1, -1)]
    edge = max(ways, key=lambda w: LineString(w).distance(Point(1770, -1820)))
    # the waterline south of Sea Point, moved a little inland so that the sea meets the sloping ground
    coast = max(lines(sea.buffer(9).boundary.intersection(box(-1500, SEAM[1][1], -390, 5440).union(box(-1500, 1300, 900, 5440)))), key=lambda l: l.length).simplify(1.5)
    if coast.coords[0][1] > coast.coords[-1][1]: coast = coast.reverse()
    open(f'{OUT}/land.js', 'w').write('CITY.land=' + json.dumps(dict(i0=i0, w=HW - i0, n=HN, h=b64(h16), s=b64(s8), edge=pts(edge), coast=pts(coast.coords), decks=raised), separators=(',', ':')) + '\n')
    print('edge', len(edge), 'corners', 'highest', H.max().round(), 'land.js', os.path.getsize(f'{OUT}/land.js') // 1000, 'kB')

    # Green Point gives up what the new squares draw
    basins = shapely.union_all([WATER[k]().intersection(ring_of(k)) for k in WATER] or [Polygon()])  # the older ground ran straight across them
    scene = shapely.union_all([scene, basins]); shapely.prepare(scene)
    G = table(html, 'GP'); keep = lambda p: not scene.contains(Point(p[:2]))
    G['B'] = [b for b in G['B'] if not scene.contains(Polygon(b[2]).representative_point())]
    for k in ('R', 'P'): G[k] = [[n, w, pts(l.coords)] for n, w, p in G[k] for l in lines(LineString(p).difference(scene)) if l.length > 2.5]
    G['curbs'] = [pts(l.coords) for p in G['curbs'] for l in lines(LineString(p).difference(scene)) if l.length > 1]
    G['G'] = [pts(q.exterior.coords) for p in G['G'] for q in polys(Polygon(p).buffer(0).difference(scene)) if q.area > 20]
    for k in ('lamps', 'trees', 'routes', 'marks'): G[k] = [p for p in G[k] if keep(p)]
    G['things'] = [p for p in G['things'] if keep(p[1:])]
    under = scene.buffer(-.3)  # the older ground reaches a little under the new, so no crack shows along the joint
    for k, (v, index) in enumerate(G['ground']):
        T = np.array(v, float).reshape(-1, 2)[index].reshape(-1, 3, 2) / 10 if index else []
        if not len(T): continue
        tri = shapely.polygons(T); hit = shapely.intersects(tri, under)
        if not hit.any(): continue
        rest = snap(shapely.union_all(tri[hit], grid_size=.1)).difference(under, grid_size=.1)
        G['ground'][k] = packed([r1(q) for t in T[~hit] for c in t for q in c] + gp.tris(rest))
    land = shapely.union_all([Polygon(G['L']).buffer(0), WINDOW.difference(sea).difference(box(-1500, -3000, 3600, 1500)), scene.difference(sea.intersection(box(-3000, 1300, 900, 7000)))]).buffer(.05).difference(basins).difference(sea.intersection(box(-3000, SEAM[1][1], -390, 1301)))
    G['L'] = pts(Polygon(max(polys(land), key=lambda p: p.area).exterior).simplify(.25).exterior.coords)[:-1]
    k = min(range(len(G['C'])), key=lambda k: math.dist(G['C'][k], SEAM[1])); G['C'] = G['C'][:k] + [list(SEAM[1])]  # the rest of the shore is in `coast`
    html = cut_older(html, scene)
    line = 'const GP=' + json.dumps(G, separators=(',', ':'), ensure_ascii=False)
    new, n = re.subn(r'^const GP=.*$', lambda m: line, html, flags=re.M)
    if n != 1: sys.exit('index.html has no GP line to replace')
    open(gp.GAME, 'w', encoding='utf8').write(new)
    print('GP line', len(line))


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for a in sys.argv[1:] or ['bowl', 'join']: join() if a == 'join' else build(a)
