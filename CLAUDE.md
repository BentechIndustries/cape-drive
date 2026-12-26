# Working on Cape Drive

The README explains how the game is put together. These rules are easy to miss:

* **Test lightly until the final round of testing.** That round comes when all the features of the first version are in. Until then check once that the game loads and that the main new thing works, and open the pull request. Leave out phone and memory tests, repeat runs and large samples, and don't let a small fix wait for a second check by somebody else.
* **Read `tools/BUILDING_PLACES.md` before building or changing a place.** Look at the real street first, from the same spots as in the game (`tools/match_street.js`). What the rules make up is for quiet streets of homes, never for a place people know.
* **Lines on the road follow `tools/ROAD_LINES.md`.** The rule in `city/lanes.js` paints them, so don't add your own unless the real street differs. One middle line that never stops on the open road, crossings from kerb to kerb, the stop line behind the crossing, and nothing painted twice.
* **Finish every fence.** A fence, railing, garden wall or hedge goes all the way round what it encloses, or runs from one building to another, with a gate where people get in. Never leave one ending in the open, never put a single stray piece by a building, and keep fences out of the road. Each piece follows the ground along its whole length. If you can't tell how the real one goes on, leave it out.
* **Walls and hedges run with their street.** Set them out from the kerb, the same distance all the way, and not from a straight line or the middle of the road: streets bend and get wider and narrower. On a corner plot each side follows its own street. Keep them off the pavement, and never let a garden wall cross a park or a sports ground.
* **Fence what is fenced in real life.** Schools, hospitals, military sites, government buildings, depots, substations and sports grounds have a fence with gates people can get in by, even where the map data shows none. Add a missing one with `tools/site_fences.js`. Leave squares, parks and other places open to the public without.
* **Run the checks after building or changing a place**, and fix what they find in it before opening a pull request. Run the ones that fit, once, on that place and the streets touching it, and after a small fix only on the spot itself. The whole map is checked once, after a big new or rebuilt area has been merged, and a merge never waits for it:
  * `node tools/check_fences.js --at x,z,radius` for fences, walls and hedges
  * `node tools/check_gates.js --at x,z` for schools, sports grounds and the like that nobody can get into, after changing their fence
  * `node tools/check_walls.js --at x,z,radius` for garden walls that end in the open, and electric fences on them
  * `node tools/check_heights.js x,z` for buildings modelled by hand that are a storey or more higher or lower than in the City's survey
  * `node tools/check_solid.js --at x,z` for walls that can be walked or driven through
  * `node tools/check_overlap.js` for surfaces that flicker
  * `node tools/check_ground.js --at x,z,radius` for cracks, pale patches and broken kerbs in the ground
  * `node tools/check_street.js <area>` or `--at x,z,radius` for awnings and balconies that float, posts and trees in the road, and signs that are cut off, covered or have a pole through them
  * `node tools/check_invisible.js --at x,z,radius` for things that stop you although nothing is drawn there
  * `node tools/check_steps.js --at x,z,radius` where there are public steps: nothing may stand on one or shut it off from its street
  * `node tools/check_bumps.js --at x,z,radius` for steps in the road where a bridge or a ramp begins, after adding streets or raised roads
  * `node tools/check_traffic.js --at x,z,radius` for roads without traffic, after adding streets
  * `node tools/check_water.js` after adding water or an area with ponds: no car may get onto a pond or a dam, and whoever falls in has to get out
  * `node tools/check_lines.js --at x,z,radius` for lane lines, stop lines and crossings that cross, jump, are missing, painted twice or only half there, after adding or changing streets
  * `node tools/check_map.js map.jpg` after adding or changing an area: look at the picture of the map, and nothing may lie over the sea
  * `node tools/check_memory.js` for the memory an older iPhone needs is **not** part of this. It is run once, at the end, when all the features of the first version are in, and no change waits for it. Do let a big landmark wait until somebody is near, with a `near` line in `city/files.js`
* **A new file gets a line of its own in `city/files.js`**, where it has to load, and no script tag in `index.html`. Git keeps the lines of both sides when two branches are joined, so nobody has to sort them out by hand.
* **Leave `city/skyline.js` out of a pull request.** It is drawn again when the finished ones are joined. If it conflicts, keep the one from `main`. The same goes for the pictures of the map from above, `city/aerial/` and `city/aerial.js`: `node tools/aerial.js --new` takes those of new areas after a merge.
* **Look at it from the street too.** Stand on both pavements and sit in the driver's seat along every main street, beside a picture of the real one. A place isn't ready while anything floats, stands in the road or can't be recognised.
