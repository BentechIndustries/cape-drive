# Working on Cape Drive

The README explains how the game is put together. Three rules are easy to miss:

* **Finish every fence.** A fence, railing, garden wall or hedge goes all the way round what it encloses, or runs from one building to another, with a gate where people get in. Never leave one ending in the open, never put a single stray piece by a building, and keep fences out of the road. Each piece follows the ground along its whole length. If you can't tell how the real one goes on, leave it out.
* **Fence what is fenced in real life.** Schools, hospitals, military sites, government buildings, depots, substations and sports grounds have a fence with gates people can get in by, even where the map data shows none. Add a missing one with `tools/site_fences.js`. Leave squares, parks and other places open to the public without.
* **Run the checks after building or changing a place**, and fix what they find in it before opening a pull request. Check that place and the streets touching it, and after a small fix only the spot itself. The whole map is checked once, after a big new or rebuilt area has been merged, and a merge never waits for it:
  * `node tools/check_fences.js --at x,z,radius` for fences, walls and hedges
  * `node tools/check_walls.js --at x,z,radius` for garden walls that end in the open, and electric fences on them
  * `node tools/check_solid.js --at x,z` for walls that can be walked or driven through
  * `node tools/check_overlap.js` for surfaces that flicker
  * `node tools/check_street.js <area>` or `--at x,z,radius` for awnings and balconies that float, posts and trees in the road, and signs that are cut off or covered
  * `node tools/check_traffic.js --at x,z,radius` for roads without traffic, after adding streets
  * `node tools/check_map.js map.jpg` after adding or changing an area: look at the picture of the map, and nothing may lie over the sea
  * `node tools/check_memory.js` for the memory an iPhone needs (about five minutes): a change over the limit may not go in. Let a big landmark wait until somebody is near, with `CITY.part` in `index.html`
* **Look at it from the street too.** Stand on both pavements and sit in the driver's seat along every main street, beside a picture of the real one. A place isn't ready while anything floats, stands in the road or can't be recognised.
