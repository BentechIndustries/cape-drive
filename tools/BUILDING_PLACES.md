# Building a place people recognize

For whoever builds or repairs a part of the city. The tables from `tools/city.py` give streets and outlines, and rules fill in the rest. That is enough
for a quiet street of ordinary homes and never enough for a place somebody knows: Claremont was built by rule alone, passed every check, and people who
live there did not recognize it. `ISLAND_AREAS.md` tells how to add a new area to the tables. This is what comes after.

## In this order

1. **List what must be matched** before building anything: the main street, the streets round the centre, the roads people take to get there, and every
   place known by name, such as malls, hospitals, schools, churches, stations, hotels and parking garages. Rules only fill the rest. The list goes into the
   pull request, with what is not done yet.
2. **Stand in the same spots.** `node tools/match_street.js "Vineyard Road"` takes a picture of the game every 30 m in four directions. It writes
   `sheet.html`, with a Street View link beside each picture, and `notes.md`, with a line for each building. `--list` gives the links and the list in a
   second, `--at x,z,radius` picks one part of a long road.
3. **The street before its houses.** How many lanes, and how wide? The tables give every main road 10 m and every side street 7 m, whatever the real one
   has. Then side lanes, turning lanes, the middle strip, parking, pavements, paint, trees and their size, lamps and poles, and what closes the view.
4. **One line for each building:** what it is, storeys, roof, wall, colour, windows, street level, canopy, wall or fence. Then build from the list.
5. **Look up every notable place and every shopfront of a main street on Google Maps,** its listing and its photos, as well as on Street View. They show
   what is there now, the entrance, the sides Street View does not reach, and whether it has closed or moved.
6. **Compare again from the same spots,** at eye level, both ways. Would someone who lives there know the street with its name covered? Show the first
   block before doing the rest.
7. **Run the checks** in `CLAUDE.md`. They find what is broken. They can't tell that a street looks wrong.

**Google is for looking only.** No picture, logo or text of it goes into the game or the repository, and nothing is downloaded in bulk. Names are plain
lettering.

## What made UCT work

Mika liked the campus best (`city/uct.js`). This is how it was done.

1. **Two pictures of the real place first,** one from above and one at eye level from where people look at it. Put the game's view from the same two spots
   beside them and write down every difference before touching code. The biggest one need not be the one somebody pointed at.
2. **Look for steps in the ground.** Where is there a wall, a terrace, a flight of steps, a ramp or a bank? A 5 m stone wall was a grass slope in the game,
   and that alone made the whole view wrong.
3. **Count:** pitches, goal posts, flights, arches, columns, storeys, windows in a row.
4. **Size things by what you know.** A rugby pitch is up to 70 m wide, a step about 15 cm high, a railing 1.1 m, a car 4.5 m long. Read the rest off the
   picture beside them, and say which heights are guesses.
5. **Give the place its own axis,** in metres along and across it, and put everything on that. What lines up in real life then lines up in the game.
6. **Take away what isn't there:** a stray block, buses that the map has as buildings, shrubs on a pitch. Each is small, and each looks careless.
7. **Know what a thing is before you draw it,** and whether it is still there.
8. **If the same fault can be elsewhere, fix the rule** and not the place.
9. **Take the same views again after every round,** and look for what your own change broke.
10. **Walk it:** down each flight and back up, into each opening, along each edge. Then run the checks.

## What the rules know

Run these from the repository root after `tools/city.py`, in this order. Each can be run again at any time and changes nothing by hand.

| Tool | Writes | What it does |
| --- | --- | --- |
| `tree_sites.py` | `city/tree-sites.js` | which trees of the canopy map stand on open ground |
| `street_trees.py` | `city/street-trees.js` | those whose crown hangs over a street get a trunk behind the kerb, or on the middle strip |
| `islands.py` | the ground of the squares | the strip between the halves of a divided road becomes grass where trees grow in it |
| `building_uses.py` | `city/uses.js` | shops, offices, schools, hospitals and works among the buildings of unknown use |
| `shops.py` | `city/shops.js` | where there are shopfronts, on the high streets and off them |

* **Trees never stand in a lane.** One in the middle of the road means that there is a real middle strip: build the strip. One at the edge stands on the
  pavement. Trees planted by hand win: within 13 m of one, those of the rule are left out. A street or place that has all of its own goes into `LEAVE`
  or `PLACES` in `street_trees.py`.
* **A building of unknown use is a home.** If it is not, let the rule find out, or give it a `front`. Uses that the map records are never changed.
* **Homes** come from `tools/homes.py`, by the manner of the suburb. Barmbeck Avenue is the model. No two neighbours look the same.
* **By hand:** measure along the street, not in map coordinates. `CITY.kit(O, U)` in `city/plots.js` gives metres up the street and metres to the side, so
  that a building is one line in a table, in the order you pass them. `city/claremont-main.js` and `city/finsbury.js` are examples. Change the squares as
  they load, through `CITY.local`, so that the tables can be built again.

## Wrong again and again

* Shops, offices, malls and parking garages built as flats with balconies, and a known place left to the rules.
* Garden walls and blank walls along a shopping street, with nothing at street level: no canopy, shop window, sign, roller door, loading bay or entrance.
* A main road with too few lanes, a missing side lane, no turning arrows, STOP or parking bays, and hardly a parked car.
* Heights guessed. Look at the real storeys of everything on the main street.
* A balcony or awning whose posts stand in the road or end short of it, because the pavement is narrower than the rule expects.
* Hedges, walls and fences that end in the open, or do not run along the street. Pieces of the old rule left standing where a place was built by hand.
* Buildings out over the pavement or a railway line. Trust the street, and move or cut the outline.
* Doors, shopfronts and lamps in the air on a slope, and a retaining wall or terrace drawn as a slope, because the height grid has a point only every 14 m.
* A freeway with brick pavements, kerbs and street names, like a side street.
* A landmark without a way in. Shrubs and stones on a sports field.
* A wall without a material: panels, ribs, pillars, face brick and vents are what make it look finished.
* Two branches that use the same facade type number. Git sees no conflict, and stone walls come out as doors: run `check_doors.js` after a merge.

Add a line when somebody finds a new kind of mistake.
