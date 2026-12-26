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
   has. `python3 tools/osm_tags.py "Kloof Nek Road"` prints what OpenStreetMap knows about each stretch: lanes, arrows, bus lanes, width, pavements,
   surface. Those facts may go into the game. Lanes don't count parked cars, so add 2 to 2.5 m for each side where people park. Then look for side lanes,
   the middle strip, parking, paint, trees and their size, lamps and poles, and what closes the view.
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

## On a steep slope

From Strathmore Road above Camps Bay, which had to be done again.

1. **Look from above first,** in the 3D view of Google Maps and from two sides. Street View only shows the wall along the street. Behind it a house steps
   down in three or four levels, with terraces, deep balconies and a pool, and its garage stands at street level.
2. **Find the ways between the streets.** Public steps and paths are how people get about there, and a bush in the picture often hides one. The map has
   them, and `tools/public_steps.py` builds them. Build one by hand with `CITY.stairs` (`city/stairs.js`) where it has to meet a wall or a gate, and put
   its number in `BY_HAND`: `python3 tools/public_steps.py x,z` names the ones round a spot.
3. **Lay the road before the houses,** with its real width and bends. Houses set from pictures from above end up standing in the road when the road is
   still the map's guess.
4. **Do three or four neighbouring houses,** show them beside the real ones, and only then do the rest.
5. **Rocks, shrubs and trees stand where there is a reason:** at the foot of a cutting, along a stream, in a garden. The same thing scattered evenly along
   a road looks like litter. Nothing stands on the kerb, and no two lamp posts side by side.

## What the rules know

Run these from the repository root after `tools/city.py`, in this order. Each can be run again at any time and changes nothing by hand.

| Tool | Writes | What it does |
| --- | --- | --- |
| `building_heights.py` | `city/heights.js` | how high each building is, from the City's laser survey, and which have a tower on a base. A table that was built again loses its heights until this has run |
| `tree_sites.py` | `city/tree-sites.js` | which trees of the canopy map stand on open ground |
| `street_trees.py` | `city/street-trees.js` | those whose crown hangs over a street get a trunk behind the kerb, or on the middle strip |
| `islands.py` | the ground of the squares | the strip between the halves of a divided road becomes grass where trees grow in it |
| `building_uses.py` | `city/uses.js` | shops, offices, schools, hospitals and works among the buildings of unknown use |
| `shops.py` | `city/shops.js` | where there are shopfronts, on the high streets and off them |
| `osm_tags.py` | a cache, not the game | lanes, arrows, width, surface and handrails of every street, path and flight of steps |
| `public_steps.py` | `city/flights.js` | the public steps between streets. Walls, shrubs and lamps make room for them |
| `plot_lines.py` | `city/plot-lines.js` | where the plots of homes meet. `city/plot-walls.js` builds the walls between the houses there. A fence built by hand within 5 m that runs the same way takes the place of one |

* **Heights** are measured, so start from them: `city/levels.js` makes storeys of them and steps houses down a slope. A `front` with `floors`, or a `draw`, wins over the
  survey, so count the storeys on the street before giving one. On a slope count them on the uphill side. A building whose parts differ in height needs a part for each:
  the survey has one number for the whole outline.
* **After modelling a building**, run `node tools/check_heights.js x,z`. It lists those a storey or more off the survey. Trust your count where a house is newer than 2023,
  where the ground is steep and for tall blocks, whose mean height is too low. Otherwise look at the street again.
* **Trees never stand in a lane.** One in the middle of the road means that there is a real middle strip: build the strip. One at the edge stands on the
  pavement. Trees planted by hand win: within 13 m of one, those of the rule are left out. A street or place that has all of its own goes into `LEAVE`
  or `PLACES` in `street_trees.py`.
* **Public steps** stop at the street, at a building and at another flight. After building near one, run `node tools/check_steps.js --at x,z,60`.
* **A building of unknown use is a home.** If it is not, let the rule find out, or give it a `front`. Uses that the map records are never changed.
* **Homes** come from `tools/homes.py`, by the manner of the suburb. Barmbeck Avenue is the model. No two neighbours look the same.
* **By hand:** measure along the street, not in map coordinates. `CITY.kit(O, U)` in `city/plots.js` gives metres up the street and metres to the side, so
  that a building is one line in a table, in the order you pass them. `city/claremont-main.js` and `city/finsbury.js` are examples. Change the squares as
  they load, through `CITY.local`, so that the tables can be built again.

## Wrong again and again

* Road lines that stop on the open road, lie double or cover half the road. The rules are in `ROAD_LINES.md`.
* Shops, offices, malls and parking garages built as flats with balconies, and a known place left to the rules.
* Garden walls and blank walls along a shopping street, with nothing at street level: no canopy, shop window, sign, roller door, loading bay or entrance.
* Road signs beside the middle of their divider, or that stop a car like a wall. Draw them with `CITY.roadSign` (`city/road-signs.js`): they fall over when hit. Put them in the middle between the two kerbs.
* A main road with too few lanes, a missing side lane, no turning arrows, STOP or parking bays, and hardly a parked car.
* Heights guessed. Look at the real storeys of everything on the main street.
* A balcony or awning whose posts stand in the road or end short of it, because the pavement is narrower than the rule expects.
* Hedges, walls and fences that end in the open, or do not run along the street. Pieces of the old rule left standing where a place was built by hand.
* Buildings out over the pavement or a railway line. Trust the street, and move or cut the outline.
* Doors, shopfronts and lamps in the air on a slope, and a retaining wall or terrace drawn as a slope, because the height grid has a point only every 14 m.
* A freeway with brick pavements, kerbs and street names, like a side street.
* Public steps left out, or a hedge planted across them.
* Houses on a slope as one box each, without terraces or a garage at street level.
* A landmark without a way in. Shrubs and stones on a sports field.
* Plants, stones or poles in the sky. `shape()`, `box()` and `pole()` count their height from the ground, so a height above the sea needs `- gnd(x, z)`.
* A wall without a material: panels, ribs, pillars, face brick and vents are what make it look finished.
* Two branches that use the same facade type number. Git sees no conflict, and stone walls come out as doors: run `check_doors.js` after a merge.

Add a line when somebody finds a new kind of mistake.
