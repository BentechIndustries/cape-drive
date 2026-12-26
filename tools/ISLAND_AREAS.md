# Building an area of the island

For whoever adds an area outside the older city: Hout Bay, Constantia, Kenilworth to Diep River, Table Mountain.
World axes are metres east (x) and south (z) of 18.385 E, 33.916 S: `x = (lon - 18.385) * 92400`, `z = -(lat + 33.916) * 110920`.

The island itself is in main. The tools below are on `claude/victoria-road-179822308025247` (PR 223): start from that branch, merge main into it, and
move to main once PR 223 is in there.

## Who has what

The rings are in `ISLAND` in `tools/city.py`. They fit together without gaps or overlaps. If you need to move one, move the neighbour's
line with it and tell that thread.

| Area | Ring | Who |
| --- | --- | --- |
| Bakoven's south end, Victoria Road, Llandudno | `bakoven`, `victoria`, `llandudno` | coast thread |
| The M5 north of z 8130 and the streets west of it | `east` | coast thread |
| Hout Bay, harbour, Heights, Imizamo Yethu, Chapman's Peak Drive | `houtbay` | Hout Bay thread |
| Kirstenbosch, Bishopscourt, Constantia, the Nek, **the whole M3 with its ramps** | `kirstenbosch`, `constantia` | Constantia thread |
| Kenilworth, Wynberg, Plumstead and Diep River, the M5 and Prince George Drive south of z 8130 | `kenilworth`, `wynberg`, `plumstead` | Wynberg thread |
| Table Mountain above about 250 m, Devil's Peak south and west of the campus, Tafelberg Road, both cable stations | `tafelberg` for the road. It is made with `CITY_CACHE` on the data of `city4-north.tgz`; run `tools/table_mountain.py` after `area_land.py tafelberg` | Table Mountain thread |
| Ground heights, sea, beaches, outline, Twelve Apostles and Constantiaberg as open ground | `tools/island.py`, `city/terrain.js` | coast thread |

North of z 4300 by the campus is the Rhodes Memorial thread's. Everything north of z 5345 in Camps Bay is the Camps Bay thread's.

## Where roads pass from one area to the next

A street is cut at the ring, and the next area draws the rest from the same map data, so width and position match by themselves. Heights match
because every area is levelled on the same grid. Check each seam by driving over it.

* Victoria Road, coast to Hout Bay: z 10860 near x -3230, at Suikerbossie.
* Hout Bay Main Road, Hout Bay to Constantia: x 1790 near z 10640. The circle at the Nek is Constantia's.
* M3: Claremont has it to z 7462, Constantia from there. Streets that cross it change hands about 45 m east of it.
* Main Road and the Simon's Town railway: Claremont to Kenilworth at z 8130, to Wynberg at z 9700, to Plumstead at z 10980.
* M5: coast thread to Kenilworth at z 8130.

## How the map ends

The sea begins at `CUT` in `tools/island.py`. No street may run into the beach or the sea.

* The coast road goes all along the edge: the M5, Baden Powell Drive and Chapman's Peak Drive.
  Leave out what branches off on the sea side, and end what crosses it at the coast road, as a plain T junction.
* Where that road is the edge of the map it is a beach road: lawn with palms, a promenade, a low sea wall with openings, and sand. `tools/seafront.py`
  sets all of it out from the edge of the tar, so it follows every bend, and `city/seafront.js` draws it. To give another road a front, add its area
  to `FRONTS` there with the part of the map in which the front is its own, and move `LAND` and `AHEAD` on: they stand in for the country behind and
  the road ahead that nobody has built yet. The order is: `city.py` and `area_land.py` once for the area, `seafront.py`, `island.py` for the new shore,
  and then all the steps below again. `COASTS` lists the coasts that are worked out apart: `seafront.py prince` does the one along Kenilworth, Wynberg
  and Plumstead, joins its wall and shore to those next to it and leaves the rest. After it comes `island.py kenilworth wynberg plumstead`, with the
  names of the areas that will be built again, and `area_land.py beach` once more after Plumstead. Houses and stubs of streets on the sea side are in
  `SWEPT`. Only the squares by the coast need the new tables: keep those further inland as they are, with their lines in `city/tree-sites.js`. A wide river gets a gap with a footbridge by itself. `CITY.seafront.kit` has the pieces one by one, for a beach
  set out by hand.
* South of the last streets the edge has a road of its own, from the corner of the M5 at (9868, 13400) to Chapman's Peak Drive: `tools/south_road.py`.
  Streets that reach the edge end on it (`JOINS`), the M3 too.
* Trains run to Diep River and turn back. The Cape Flats line is left out.
* The map may move further south later, so keep what you leave out easy to add: cut it by a ring or a list, do not edit the tables.

## Storing and loading

`tools/city.py <area>` writes the first two of these, `tools/area_land.py <area>` the third.

* `city/<area>.js`: streets, paths and the ring. The page loads it at the start, so it must stay small.
* `city/<area>/<i>_<j>.js`: squares of 500 m with buildings, trees, lamps, walls and paint. `city/city.js` loads the squares round the player
  and drops them again. **Everything heavy belongs in there.** An iPhone runs out of memory otherwise.
* `city/<area>-land.js`: the 14 m grid points that are levelled along its streets, its bridges, and the outline that can be driven. The outlines
  of all areas join by themselves when the page loads (`growEdge` in `city/start.js`), so no two areas write the same file.

Things made by hand go in a file of their own, one per area, such as `city/houtbay-harbour.js`. Change what a square holds with a function in
`CITY.local` (see `city/mountain.js`). For meshes that are always there set `userData.within`, the distance in metres beyond which they are not
drawn (see `city/atlantic.js`), use instances, and halve the number when `CITY.small`.

## The steps

Unpack the open data first, so that nobody fetches it again. In `/mnt/project-files/island/sources/`: `island-sources.tgz` holds z 4880 to 18700
for the whole width (Overture, building heights, elevation, canopy), `city4-north.tgz` holds z -2500 to 9100.

    tar xzf island-sources.tgz -C /tmp           # gives /tmp/island
    python tools/city.py houtbay                 # the squares, 20 s to a few minutes
    python tools/area_land.py houtbay            # levels the ground along streets and lets the player go there
    python tools/hand_over.py houtbay            # takes out of the older areas what they still draw inside your ring
    python tools/rivers.py houtbay               # its rivers and streams, with a bridge where a street crosses
    python tools/tree_sites.py --only houtbay    # which trees stand; without this step none do
    python tools/map_edge.py                     # moves the edge of the map behind the streets drawn past the borders
    python tools/street_trees.py houtbay         # rows of trees along the streets
    python tools/islands.py                      # the planted strips in the middle of wide streets
    python tools/building_uses.py                # what each building is
    python tools/shops.py                        # and its shops

Run all of them again, in this order, each time `city.py` has written the squares anew. `building_uses.py` and `shops.py` read the open data of the
whole city: without all of it they drop the uses of other areas, so look at what changed in `city/uses.js` before you commit. A river that is wide
where it meets the sea needs a gap in the beach: add it to `MOUTHS` in `tools/area_land.py`. How wide and deep each river is, and whether its banks are
grass or walls, goes into `REACHES` in `tools/rivers.py`.

Then add two lines to `city/files.js`: `houtbay` as the last of the areas (`rhodes` takes the last area before it for the campus, and the streets of the others keep their numbers),
and `houtbay-land` after `victoria-land`. The far view (`city/skyline.js`) is drawn again when the area is joined with the others, so leave it out of the pull request. Give the area a share in `SHARE` in `city/trees.js`.

Python needs numpy, scipy, shapely, rasterio, Pillow. Do not run `city.py join`, and not `rivers.py` without a name: those are for the older city.

## Shared files

* `city/island.js` holds the bare ground and the outline of the island, and depends on no area. You need not make it again.
* `city/tree-sites.js` has a line for each square. After a conflict run `tools/tree_sites.py --only <your areas>` again.
* `city/files.js`: git keeps the lines of both sides when two branches are joined.
* `index.html`: no script tags. Keep the line `CITY.grid=` as it is, and the `seed=` line, or trees and signs move all over the city.
* `tools/city.py`: add your names to `COAST`, `WILD` or `LATE` and special cases to the tables at the top, not to the code further down.
* `city/land.js`, `city/start.js`, `city/terrain.js`, `tools/island.py`: ask the coast thread first.

## Before it is ready

* Read `tools/BUILDING_PLACES.md` again: main streets, shopping centres, stations and well known corners are built from pictures of the real ones, never by the rules.
* Walk and drive the seams, the end of the map and the steepest streets. `gnd(x, z)` must be what the wheels stand on.
* Run `node tools/check_map.js map.jpg` and look at the picture: it fails when a street or a building lies over the sea.
* Run `tools/check_overlap.js`, `check_solid.js` and `check_undersides.js` for the new place.
* Run `node tools/check_street.js <your area>`, the name of its folder in `city/`. It has to say "nothing wrong": no awning or balcony that floats, no post or tree in the road, no sign cut off or covered. An area that fails isn't merged. `tools/street_known.json` is only for places that are older than the check.
* Then look for yourself, along every main street, from both pavements and from the driver's seat, beside Street View. The check only finds the mistakes it knows. Shops, schools, halls and offices have to look like the real ones, and so does the road: lanes, islands, parking and trees.
* Compare the time to load and the slowest frame with main.
* Only openly licensed data goes into the repository. Street View and aerial pictures are for looking, never for copying.
* Tell the thread "Walk round every place before merging". The owner decides what is merged.
