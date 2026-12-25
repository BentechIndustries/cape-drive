<img src="brand/logo-on-light.svg" alt="Table's Edge" width="460">

# Table's Edge

[Play the Sea Point prototype](https://cape-drive-seapoint-playtest.frostyjoy65536.chatgpt.site)

Open `index.html` in a modern browser with WebGL enabled. `index.html` holds the game, Three.js, textures, audio effects and the first part of the map. The `city` folder next to it holds everything from the City Bowl on. No build, server or API keys are required. The main game code follows the `city` tables, in about thirty script blocks.

## Loading

The world is built in short blocks, so that the page never stops answering. `CITY.loaded(percent)` at the top of each one moves the bar on the start screen. All blocks share their names, but while the page loads a function can only be called by its own block and later ones, so a helper that is needed early has to stand early. A step that takes more than about a tenth of a second on a fast computer should get a block of its own.

After the last block, `prepare()` has the graphics card make its programs in the background, and `rehearse()` draws everything in view a few things at a time behind the start screen. Only then is the first picture drawn. `CITY.built` resolves when every script has run and `CITY.playable` when the player can start. Until then keys and clicks are held back. Long outlines, such as the coast, are tested with `inside()`, which sorts them into strips the first time.

The loading screen (`#waiting`) shows at the start, after fast travel to a place that isn't loaded yet, and at the doors of the mall. To use it, write the name of the place in `#journey` and give it the class `on`; take the class away when the place is ready. A wait under about a third of a second shows only green.

It is plain green until there are pictures. Put them in a folder `loading` and list them in `CITY.pictures` in `city/start.js`. It shows a different one each time. Use JPEG or WebP, 2560 by 1440, under about 600 KB, without any text. Keep the bottom third calm, because the logo, the name of the place and the bar go there. On phones only the middle third of the width is visible.

An iPhone closes a page that takes too much memory and opens it again, so iPhones and iPads get a lighter version (`CITY.small`): smaller pictures, a shorter reach for the city squares, always Low when graphics are on Auto, and close up only the buildings nearby, in Sea Point and Green Point too (`CITY.later`). Other phones (`CITY.touch`) get the full version with buttons on the screen, unless a try to load it was cut short. Then that phone gets the lighter one from then on, and the start screen says how far the last try got.

`node tools/check_memory.js` loads the iPhone's version, travels round nine suburbs and says how much memory the game holds at each, and whether that is too much. Run it after adding to the map. With two folders, such as `node tools/check_memory.js ../main .`, it measures both next to each other. It needs Playwright with Chromium. What keeps the game light: `CITY.drawnOnce(texture)` gives up a drawn picture, and `CITY.sentOnce(attribute)` the numbers of a shape, once the graphics card has them. Nothing may read the size of the picture or those numbers after that. Lists that a function still in use can reach are never given up, so empty big ones when the shapes are made.

On every device large lists don't stay around. `Batch` holds what is put in many places (a matrix and a colour each) in typed arrays, `Packed` holds buildings the way the graphics card gets them, and `CITY.sentOnce(attribute)` and `CITY.drawnOnce(texture)` let go of numbers and canvases once the card has them. Prefer these to lists of small arrays or `Matrix4`s in anything that runs while loading.

Squares of the city more than about 2.7 km away are not loaded. Their 28,600 buildings show as plain boxes instead, one mesh a square, so that hills and roofs have a view over the whole city. A square's boxes go when its real blocks are there. They are packed in `city/skyline.js`. Run `node tools/skyline.js` after any square changes: it opens the game in a hidden browser, so it needs `playwright`.

## Name and look

The game was called Cape Drive before. The repository, its links and the saved settings in the browser (`cape-drive-…`) keep that name, so nothing breaks for people who already play.

The logo is Table Mountain as one line: Devil's Peak, the saddle, then the table, which thins out before its western end. `brand` holds the logo for dark and light backgrounds and the icon. `python tools/logo.py` draws them, and `index.html` holds a copy. Letters: Archivo, SIL Open Font License.

| Colour | Used for |
| --- | --- |
| `#007749` | The green of the South African flag. Buttons, the icon and the logo on light backgrounds |
| `#2cb67d` | Lines on dark backgrounds, such as the mountain on the start screen |
| `#5fd3a0` | Small text on dark backgrounds |
| `#fff9ea` | Letters |

## Controls

| Key | Driving | Walking |
| --- | --- | --- |
| WASD | Drive | Move |
| Shift | Nitro | Run. Pressed in mid-air, a slide kick |
| Space | Handbrake | Jump |
| E | Exit. At speed, jump out | Drive the car next to you, or pull its driver out first. Hold E to do both at once. At a minibus taxi, tap to ride along and hold to hijack it. Also wave a taxi down, sit down in a bus or stand up, or take out a paraglider at a launch |
| Mouse | Look around | Look around |
| G | Horn | |
| B, held | Look behind | |
| C | Change camera: behind, inside, far, bonnet | Crouch, or slide while sprinting. Change the view while flying |
| F or click | | Punch or kick |
| Q | | Dodge |
| R or right click | | Counter a blow as the ring meets the circle, or pull someone down from behind |
| T | Tip the car guard beside the car | Tip the car guard next to you |
| M | Map and fast travel | Map and fast travel |
| P | Pause and settings | Pause and settings |

On a touch screen, two thumbs drive: the left one steers, and the right one slides between the pedals. Holding Nitro accelerates too. **Get out** is above them. On foot they make way for a stick to walk with and buttons for Jump, Punch, Crouch, Dodge, Grab and Use (E). Push the stick to its edge to run, and drag anywhere else to look around. They press the keys above, so a new key needs only a line in `city/touch.js`. They are on by default on phones, and **Touch controls** in the settings switches them. While playing, the page takes every touch away from the browser, or Safari selects text and zooms. A tap is then passed on as a click by hand, so buttons need nothing special.

The game starts behind the car. **C**, or the camera button at the top, goes to the driver's seat: the mouse looks around inside, and the speedometer, rev counter, clock and gear lever work. `city/cockpit.js` holds that view and the inside of the Golf. The chosen view stays through a reset and fast travel. The mirrors show only sky and light, because a real reflection would mean drawing the city twice.

A mission can keep the player in first person: `CITY.camera.lock()` puts them in the driver's seat and switches C and the button off, and `CITY.camera.unlock()` gives back the view they had. On foot the game is always in first person. The lock is not saved, so set it again when a page is reloaded during a mission.

Hold S until the car rolls backwards and the view swings round to show what is behind, in every view. It comes back when you drive forward, or a moment after you let go and the car stands still. `lookBack` in `index.html` sets when.

Hold B to look behind at any speed, in every view. The car keeps going where you steer it, and the view faces forward again as soon as you let go. On a touch screen it is the button with the arrow that turns back.

On the map, drag to move and scroll or pinch to zoom. The game waits while it is open. Clicking the small round map opens it too. Purple dots are for fast travel: click one, then **Fast travel here**. Each suburb has one such point. Brown diamonds are landmarks, for directions. The whole city shows only the best known of both. Small suburbs come as plain names when you zoom in, and can be picked for fast travel too, then more landmarks, the paragliding launches and the signs where roads are closed. A place without room for its name waits until you are closer. The lists, and how close is close enough, are in `city/places.js`. A few minor places are never drawn, but the search finds them.

The suburb name in the corner and in the search follows the suburb boundaries in OpenStreetMap, taken from [Overture Maps](https://overturemaps.org/) release 2026-12-16.0 under the ODbL. `tools/suburbs.py` fetches them and writes `city/suburbs.js`. A few well-known areas have no boundary there: Higgovale, Glen Beach, Bakoven and the inner Foreshore. They are cut out of the suburb they lie in, and their edges are estimates, as are the edges of Signal Hill, Lion's Head and Table Mountain.

The start screen lies on a satellite picture of the city, also after **Main menu** in the pause menu. **Start driving** opens it with its 28 starting suburbs. Click one and the picture closes in on it, and the camera comes down from the sky to the car. A key pressed on the way down skips the rest. On a touch screen, tap a suburb and then the button that names it. **Random suburb** picks another one for each new game, and none comes up again before all have had a turn. It is all in `city/chooser.js`. The list is `CITY.starts` at the end of `city/places.js`. Take a name out to skip that suburb, or leave one name to begin there every time. The streets around the start are built behind the loading screen, before the rest of the wider city. **Reset** puts the car back where the game began.

**Main menu** in the pause menu ends the drive and goes back to the start screen, to pick another suburb or a mission.

The pause menu (P) is a list over the game: Resume, Map, Settings, Controls, Credits and Main menu. The up and down arrow keys and Enter work in it too. Settings, Controls and Credits open beside the list, or in its place on a narrow screen. Its markup is `#help` in `index.html`, the rest is in `city/pause.js`. **Controls** shows the keys in groups, starting with what the player is doing, and names the buttons on the screen instead when Touch controls are on. When a key is added or changed, change its line in `KEYS` there.

If the page reloads while you play, because you refreshed it, a new version was published or the browser stopped it, the game goes on from the same spot and hour. This works for ten minutes after the page closed. After three unexpected stops in a row it starts from the title screen instead.

## Directions

Open the map (M), pick a landmark or any spot, or type a suburb, street or landmark into the search box, and press **Directions here**. The way there is drawn in blue on both maps, and a banner names the next turn. Miss a turn and it finds a new way. Stop with the cross on the banner, or from the map.

Routes keep to one-way streets when driving. On foot they ignore them. Where no street goes all the way, such as Lion's Head, the banner points straight at the place for the last part. Streets closed at the edge of the map are left out.

`city/gps.js` works the network out from the street tables when it is first needed, so new streets need no extra step. It joins streets wherever they meet or cross on the ground. Roundabouts are recognised by shape, so an exit count can be off where a driveway joins one.

## Jumping out

Press E while the Golf is moving. Up to about 18 km/h you step out. Any faster and you dive out of the driver's door, or the other one if that side is blocked, and tumble along the road with the speed the car had.

* **Speed decides how rough it is.** At 30 km/h it is one roll. At 130 km/h it is about five, with bounces, and you lie there for a second before you get up.
* **Harm** starts at 30 km/h and grows evenly. Only above about 150 km/h, which takes nitro, does the jump alone knock you out. Running into a wall on the way hurts too, much like a fall.
* **The car rolls on** with nobody in it, slows down in gear and stops, or hits something first. You can get back in once it is near you.

`city/bailout.js` does all of this. The numbers are at the top.

## On foot

Anything solid that is drawn can be stood on and climbed: cars, walls, fences, balconies, roofs and rocks.

* **Vault or pull up:** run at something and press Space. Your hands take hold of its real edge.
* **Ride on a car:** W + Space beside a car, also one that drives past. You stay on it as it turns and brakes, and can walk about, crouch, jump and climb on it. When you jump off you keep its speed. Standing up on a moving car takes balance: braking tips you forward, speeding up tips you back, and you sway more the faster it goes. Step the other way, with W and S if you look along the car, or you fall off. In a crouch you are steady, and so you are on a parked car. A car with you on it stops before the edge of the map.
* **Ride on a train:** W + Space beside a train from a platform, or drop on to it from a bridge. From the ground beside the track it is too high. You climb up in one go and stay on it through stops and curves, and can walk along all six cars. A line at the bottom warns you of a low bridge: crouch with C, or it knocks you out. At the last station on the map the train waits until you get off.
* **In front of a train:** it knocks you out, and you wake up beside the track. Its side throws you off your feet. Only one that crawls just pushes you away.
* **Train wires:** they carry 3000 volts, and so do the two arms on each train that reach up to them. You can stand under the wire, but a jump into it or a step into an arm costs 85% of your health and throws you off. The same goes for the wires over the tracks.
* **Grab an awning:** jump, then press Space again. You take hold of its edge, from beside it or from underneath, and pull yourself up. It works up to about 3.6 m above the ground, and on any other edge at that height. From a wall you are climbing, Space does the same if there is an edge to hold.
* **Climb:** a bare wall gives the hands nothing. W + Space at it is good for two or three quick steps, enough to reach a low sill or the top of a high wall. Beyond that you need something to hold:
  * **Drainpipes and lampposts:** W + Space, then W and S for up and down. A and D take you round it, until a wall, a sign or an awning is in the way. Hold Shift + S to slide down in one go, with a safe landing. C lets go. A jump on to one from the ground, or across to it, holds at once. Caught in a fall, your hands slip down first, further the faster you fall (`fallen`). Pipes lead on to the roof. A building gets about one for every 18 m round it, at corners or between windows and at least 7 m apart (`APART_`). They keep clear of windows, glass, doors, gates and garden walls. A landmark gets one to three (`layPipes`), and the Clock Tower one on the side without a clock.
  * **Trees:** the same keys, up the trunk and one of the limbs, until you stand among the branches. C climbs back down. Bushes, trees under about 2 m and trunks thicker than 50 cm at chest height can't be climbed.
  * **Catch one in a fall:** press Space as you fall past a pole, a pipe or a thin tree, within about a metre. You brake on it for a few metres, so catch it well above the ground. Faster than 25 m/s, a fall of about 30 m, it is torn out of your hands.
  * **Telephone poles:** climbed like a lamppost. At the top you hang from the crossbar: A and D move along it, S goes back to the pole, Space leaps off. Nobody can stand on them, or on their wires. Signposts and other thin poles can't be climbed at all.
  * **Window sills and ledges:** a jump catches them. You hang by your hands with your legs dangling. W pulls you up to stand on the sill, and Space springs from there to the next one. A and D move along, also round the corners of a building and over a small gap or step to the next ledge (`nextEdge`).
  * **From one to the other:** A or D + Space leaps sideways to the next pipe or sill. From standing on a sill you land standing on the next, and with nothing in reach you leap anyway, along the wall or the way you look. Space alone, looking away from the wall, leaps off.
* **Looking round while you hold on:** the view goes as far as a neck and shoulders do, harder towards the end: about 105° with both hands, and about 150° when one hand lets go, which it does by itself while you keep still. Space leaps the way you look. `NECK`, `LOOSE`, `SIDE` and `BEHIND` in `index.html` set the angles.
* **Hang from an edge:** crouch with C and walk over it, off a roof, a wall, a balcony or an awning. You turn round and hang from it, or take the pipe if one comes up there. A line at the bottom says so when you stand at one. Where there is nothing to hold, a crouch stops for a moment before a deep drop. W pulls you up, S lets go.
* **Balance:** lamp arms, beams, rails and wall tops up to 0.36 m wide with a drop on both sides are walked with the arms out. You tip to one side while you move, more on a thin beam and when you run. A and D lean against it, and standing still steadies you. If you tip over, you fall (see below). Looking across it, W steps off in front and S behind, and W also goes off the end of it. At a deep drop your feet hold back for about a third of a second first, or twice that if W is still down from the climb. C hangs from it, or climbs down the post of a lamp.
* **Losing your balance:** on a moving car, a wall or a lamp your arms go round, your feet go, and you fall over on your side. Off a car you keep its speed and roll along the road until it is gone, up to about 3 seconds, and the faster it went the more it hurts: about 6% of your health at 20 km/h and half of it at 80. The view lies over but never turns right round. In mid-air Space still catches a pole. `fall` in `city/bailout.js` does this, for anything else that should knock you off your feet too.
* **Electric fences:** the wires on top of some garden walls are live. Touch them with your hands or body and the shock takes 30% of your health, breaks your grip and throws you back off the wall. `wires()` in `city/plots.js` draws every such fence and lists it in `CITY.wired`, so a new one works by itself. `SHOCK` in `index.html` sets how hard it hits.
* **Falling:** a drop of up to 5 m does no harm. From there it costs health, and about 13 m kills. Press Space just before landing to roll, which takes off more than a third of the fall. After a deadly fall the picture goes dark and you wake up on the same spot.
* **Run along a wall:** sprint beside it, then jump. Space leaps off, or takes hold of a pipe within reach on that wall. The wall has to reach up to your hand, about 1.5 m, so garden walls do not count.
* **Crouch:** tap C, and tap it again to stand up. Sprinting, jumping and climbing get you up too. In a crouch you can creep under anything down to about 1 m high. Footsteps are much quieter and duller than when walking, and those are softer than running (`SOFT_STEPS` in `index.html`). You stay down until there is room to stand. Next to something that sticks out overhead, such as a car's side mirror, you step aside a little on the way up. A slide with C ends in a crouch, unless you are still sprinting. Tap C again to end it early.
* **Water:** steps, slides, landings and rolls splash in the sea, the harbour, ponds, pools, the fountain on the Heerengracht and rivers. Deeper water sounds lower and fuller. `CITY.waterDepth(x, z, y)` in `city/splash.js` gives the metres of water above the feet, and `KINDS` there sets how loud each move is.
* **Footsteps:** everyone on foot has them, on paving, grass, grit or in water, from where they are and at the moment their heel comes down. Only the four who are easiest to hear are played, and someone running carries twice as far as someone walking, so you hear them come up behind you. The volumes are at the top of `city/footsteps.js`. `CITY.noise` there holds the last sound the player made and how many metres away it can be heard: about 13 for a run, 4.5 for a walk and 1 in a crouch, more in water and on grit, less on grass. `CITY.hears(h)` says whether someone just heard it. Both work with the sound off too.
* **Slide:** C during a sprint. In mid-air, a new press of Shift starts the same slide from the air (let go first if you were sprinting): hold it and it carries on when you land. Right beside a tall wall Shift runs along the wall instead. Uphill a slide starts slower and soon stops. The slide from the air keeps the speed of the jump and comes down faster than a plain jump, with both legs out in front, one straight and further ahead that kicks whoever it meets, the other a little bent. You slide on landing, further downhill, and can go under low things. A and D steer, Space jumps out. The landing and scrape vary between slides. Listen for the scrape to change on paving, grass and loose ground, and soften as you slow down.
* **Roll:** press Space just before landing from a big drop. You keep your speed.
* **Punch:** F, or click once the mouse is captured. It goes jab, cross, then a left uppercut, a left hook or a right hook, picked at random but never the same one twice running. The third counts for half a hit more. A hook knocks the head sideways, an uppercut lifts the chin. After a pause it starts at the jab again. After three that land, the next is a kick. Hold A or D and it sends them that way. `PUNCHED` in `city/combat.js` holds the path of each punch.
* **Kick:** F during a slide, a jump or a wall run. A kick from the air only counts if your foot really touches someone, and it hits one person at most.
* **Dodge:** Q steps back, or to the side with A or D. A punch on its way misses.
* **Counter:** R or right click just as a blow comes, when the closing ring is as big as the circle. Timing and a little luck decide what you get. You may catch the arm, turn under it and throw them over your shoulder. You may just parry: the blow is knocked aside and they stumble, wide open. Or it fails, and the blow lands. The odds are best while the circle is lit, and a parry then comes with a punch straight back. Hold A or D to throw them to that side; a caught arm never goes forwards. You are free to do the next thing as soon as your hands let go, while they are still in the air. Kicks and batons can only be parried.
* **Use what is around you:** next to a drop of 1.3 m or more, such as a roof edge, the promenade wall or a gallery in the V&A, a counter throws them over it, railing and all. The further they fall, the more it hurts. With a wall or a car right beside you, you may swing them into it by the arm. The keys choose here too: hold A, D or S towards the edge or the wall to use it, or away from it not to.
* **Pull down:** R behind anyone on foot, in a fight or not, from up to 2.5 m. The green prompt shows when someone is in reach. You take them by the shoulders, pull them past your side while you step out of the way, and bring them down backwards next to you. A takes them past your left, D past your right. Without either it is the side with more room, and if both sides are blocked you step straight back and they land at your feet. You let go halfway down and stay on your feet, free to run, hit or grab the next one while they land. It counts as three hits. ADT guards can't be pulled down. Neither this nor a throw works from a crouch or through a wall, and others can hit you meanwhile.

Look down and you see yourself: arms joined to a torso, legs and red trainers that step, tuck, slide and climb with you, and your own shadow on the ground. The clothes and shoes are those of two of the people on the street (`PEOPLE_PACK`). `poseBody` places hips and feet. The feet lag behind a turning view and step round as soon as it holds still. In a crouch (`body.low`) the knees come up between the arms. To move a foot from other code, set `onfoot.legs[i].aim` to a point for the ball of the sole.

People are solid to one another, in `city/bodies.js`. Someone out walking looks a few steps ahead and moves over in good time, to their own left if they can. Where a pavement or a door is too narrow they wait, squeeze past, and turn back if that doesn't work either. Fighters are kept out of each other and slide round whoever stands in the way, and someone on the ground is in the way with the whole length of the body. `WIDE`, `LOW` and `ROOMY` at the top set the distances. Any new loop that moves people has to call `CITY.bodies.step(list, dt)` once a frame before it does, as `crowdStep`, the mall and the warehouse do. Whoever is being thrown, carried or is climbing is left out.

Collision on foot reads the triangles that are drawn. Every mesh in the scene is solid, so new buildings and landmarks can be climbed without extra work. Left out are leaves, ground, paint, lights, and whatever has `userData.solid=false` on itself or on a group round it. Set that on things that move. To make a moving thing solid, add it to `onfoot.movers`, as the cabins of the Cape Wheel do. Traffic is in `nearbyCars` and carries the player by itself: `onfoot.carrier` is the car being ridden, or null, and `goAlong` moves the body with it once a frame. The code sits in its own scope, `onfoot`. The car still collides with flat outlines, so a new landmark also needs `solid(...)` or `furniture` lines round its foot.

**The Absa tower** on Adderley Street has a way up that has to be worked out, from the street to the mast at 125 m. It gets no automatic drainpipes: `true` as the last field of a part in `SITES` (`route`) leaves them out. `city/foreshore.js` lists the stages next to the tower. Its parking decks, terrace, storeys, sign and roof follow pictures. The vents, broken pipes, window cleaners' cradle, aircon platform, walkway and half ladder are made up. Whoever moves one of them should climb the whole way again: a spring from a sill carries 3.55 m up and about 2.9 m sideways.

**The Civic Centre** has a climb of the same kind, up to the lift tower at 102 m. All of it is on the side towards the city, so that nothing comes in front of the Tutu and Mandela murals. The bus shelters, the sunshade, the piers and the dark machine floor are those of the building. The ticket kiosk, the duct, the vents, the gallery, the balcony and the cleaners' rail are made up. `uprights`, `wayDown` and `resting` in `city/foreshore.js` make the pipes, the rope down and the resting places for a building with such a climb.

**One harbour crane** on the container quay is at work: it carries a box between a trailer and the ship, about two minutes there and back. It is a climb too, and its moving parts are the way up. `city/harbour.js` lists the stages next to it, and `steps` there holds the times, places and heights. The box is in `onfoot.movers` and takes along whoever stands on it. `CITY.crane.work(seconds)` moves the crane on, for tests. Whoever ends up in the water beside the ship is put back at the last resting place.

`CITY.rests` holds resting places on such a climb, as `[x, y, z]`. Whoever has stood on one and then falls to their death wakes up there instead of at the foot. Standing on the ground forgets it. A fourth field is a function that runs the first time someone stands there.

What hands can hold comes from three places. Ledges are found by shape in the same triangles (`lipAt`). A tree is climbed along the lines its builder hands to `treeFoot`: points `[x, height, z, radius]` up the trunk, then one list for each limb. `telephonePole` does the same for a telephone pole. Shapes drawn with `airTube` and `airCube`, such as wires, and geometry with `userData.air` are not solid on foot. `sturdy` decides what is too thin to climb. Pipes and window sills are records: `raise` adds them to `holds` while it builds a facade, `panel` adds the painted windows, `layLandmarks` adds pipes to buildings modelled by hand, and lamps come from `lights9`. Only those near the player are drawn, as three instanced meshes that are filled again every 5 m (`fittings`). A scene of its own, like the mall, can bring its own pipes: give it `holds: holdSet()` and fill that with `addHold`. `sillsAt` has to do the same sums as `windowed()` in the facade shader, or sills and windows drift apart. `SAFE`, `DEADLY` and `ROLLED` next to `fallHurt` set the fall damage.

`node tools/check_solid.js` looks for walls that people or the car go through, at every landmark and in every fourth square of the city. Run it after adding to the map. `node tools/check_solid.js "Clock Tower"` checks one place. It needs Playwright with Chromium.

`node tools/check_undersides.js` looks for roofs, ceilings and walls that vanish when someone looks at them from below or behind. It takes a name in the same way. Most surfaces are drawn from the front only. `face()` and `turned()` in `city/landmarks.js` add a back where a building stands open.

`node tools/check_place.js 7605,5850` walks round one place before it is called ready. From every spot within 40 m where someone can stand, and from the air, it looks for walls and roofs that are missing from that side. It also looks for pieces that float or hang over a slope, drainpipes that are doubled or have no wall behind them, and posts that a player goes straight through. Give it a third number for another distance, or the name of a landmark. `--pictures folder` saves each fault beside the same view with the missing sides in magenta, and eight views of the place. Look at those too: it can't tell whether something looks right. Under a raised terrace it can report the floor above, where no player can go.

`node tools/check_pavements.js` looks for bus stops, benches, bins, lampposts, street signs and traffic lights inside garden walls, in houses or in the road, and for people on the strip between the two halves of a divided road. The map data puts some stops a few metres out, so `city/pavement.js` moves those to the nearest pavement when the game loads. Run it after changing walls or streets. Run it in short pieces, `1/40` to `40/40`, about a minute each and up to four at once, because one long run gets slower and slower.

`node tools/check_map.js map.jpg` saves a picture of the whole map and fails when a street or a building lies over the sea. The map draws its land from the coast in `city/island.js` and its hills from the ground of the game (`city/map-view.js`), so a new area shows up on it by itself.

`node tools/check_overlap.js` looks for walls, ledges and roofs drawn twice in one plane, which flicker, in every building on the map. It takes about two minutes and names the lines of code that drew them. Give it a spot, such as `3700,200`, to check one 500 m square.

`node tools/check_doors.js` looks for front doors and garage doors that touch a window, surround and sill included, for signs and building names that touch a door or a window or are cut by something built on the wall, and for canopies over a door that touch a window or run into a balcony, in every building on the map. It takes about a minute, and also takes a spot.

`node tools/check_fences.js` looks at every fence, railing, wall and hedge on the map. It reports one that stops in the open, a single piece that closes off nothing, one that hangs over ground that falls away or sinks into it, and one that stands in a road. A fence has to meet a house, another fence or itself, or face the other side of a gate. The check takes about two minutes and exits with 1 when it finds a fault. `--at 3700,200,150` looks at one place, with the radius last. It also reports a school, hospital, military site, depot or substation without a fence round it. Those are listed in `city/site-fences-data.js`, made by `tools/site_fences.js` from the outlines on the map, and drawn by `city/site-fences.js`, which also says which ones follow pictures of the real fence. Gates are put where a road or a path goes in and stand open. Squares, parks and other places open to the public are left out on purpose. `node tools/check_walls.js` does the same for electric fences on garden walls: no gaps, and one fence on a wall that two plots share.

`python3 tools/pack.py <copy of the game>` makes a copy with fewer files, for a published page that can hold no more than 512. It puts small squares of the city that lie together into one file each. Run it on a copy, never in the repository.

Paint on the road goes through `paintLine` and `stopWord` in `index.html`, which keep it from breaking up in the distance. The sizes are those of the South African Road Traffic Signs Manual, volume 4, chapter 12.

### Paragliding

There are two launches on Lion's Head and one on Signal Hill, each with a green mat and a windsock. Fast travel goes to the upper one on Lion's Head and to the one on Signal Hill.

* **Take off:** press E at the mat and wait for the wing to come up. Then run down the slope with Shift + W.
* **Fly:** A and D steer, W goes faster, S brakes. C shows you and the wing from behind.
* **Let go:** press E in the air. You fall, and the empty wing blows away.
* **Stay up:** keep close to a slope that faces the sea, where the wind goes up.
* **Land:** hold S just above the ground. The landing fields are on the lawn of the Sea Point promenade and the oval at Camps Bay, but any open ground or flat roof will do. Coming down in the sea takes you back to the launch.

## Driving any car

Every car in the game can be driven: parked or in traffic, minibus taxis, bakkies and the armed response's own bakkie. Only buses can't. Stand next to one that nobody sits in and press E. `city/garage.js` does this, and `DRIVES` in it holds what each kind is like: how hard it pulls and brakes, its top speed, grip, turning circle, lean, weight and engine sound. All of these are estimates. Only the Golf has nitro.

* **One car is the player's.** `ours` in `index.html` says which kind it is, and `pos`, `a`, `v` and `ride` are always about it. A car of the fleet is drawn by the same few draw calls as all the others. The steering wheel, the dials, the dashboard and the player are placed inside it.
* **The car you leave stays where it is.** The Golf waits too, shown as a dot on the small map, and **Drive** at the top puts you back in it. The last eight other cars are kept (`KEPT`). Reset brings you back to the Golf and clears them away. After a page refresh you are still in the car you had.
* **People notice.** Breaking into a parked car can set off its alarm, and those who see it shout and can bring the armed response. If you take the bakkie of the guards, they stay behind and a second one comes after you.

### Minibus taxis: ride along or hijack

* **Tap E** beside a minibus and you get in through the sliding door as a passenger. It drives its own route, and you can look around. Press E again and the driver stops at the next safe place, away from junctions.
* **Wave one down** with E when it comes towards you. It pulls over to the kerb and waits 12 seconds.
* **Hold E** and you hijack it: the driver is pulled out and you are at the wheel. From the left side you slide in and push them out. The passengers stay in while you drive, complain, and climb out when you stop.

On a touch screen the button **Ride** does the same with a tap and a hold. `HOLD` in `city/garage.js` sets how long to hold. `city/passenger.js` holds the ride, and `gap()` in it is all that the traffic hears of it.

### People in cars near by

Within a few metres the simple figures in cars are replaced by the same full bodies that walk the streets, sitting in the same clothes. When they get out, it is the same person. `city/seated.js` does this, and `LIMITS` there sets how far and how many for each graphics quality, so that phones draw only a few. The nearest car always has them.

`node tools/check_drive.js` gets into every kind of car, drives and brakes it, stands on its roof, and tests both ways into a taxi. It takes about a minute.

## Crashes

`city/crash.js` decides what happens when the player's car hits something.

* **Glancing hits scrape past.** Only the speed into the obstacle is lost, and the car turns along it. If no more than 0.85 m of the car's width catches the corner of something, it slips off to the side. Steer away and it does so up to 1.3 m (`CLIP`, `CLIP_AWAY`). A square hit stops the car and throws it back a little.
* **You see and hear it.** Above 2.5 m/s into the obstacle (`BANG`) there is a crash with a jolt, bits, dust and sparks. The body dents where it was hit, at most 0.4 m deep (`DEEP`), 0.24 m along the side (`ARCHES`), and 0.13 m beside the driver (`CABIN`), so that no elbow comes through the door. Number plates and badges bend with the body (`onTop()`). Dents don't change how the car drives. Reset and fast travel repair it. The sounds follow the slider for the car.
* **The side gives more than the body.** A dent there is as long as what it touched (`sides`): a post leaves a tall crease, a wall flattens everything between the wheels. Hard hits knock the side windows out, all but a jagged edge, break off the mirror and push the wheel askew (`sideGives()`). Sliding along something scrapes the paint off in streaks, first where the side stands out most (`rub()`), and takes the mirror with it. The folds and streaks are drawn by the shader (`WEAR_F` in `index.html`), from how crumpled and how scraped each point is. It does the same for the nose and the tail.
* **Other cars dent too:** traffic, parked cars, minibus taxis, buses and the armed response bakkie. Each remembers its two worst hits (`dentOther()`), and the graphics card moves the bodywork as it draws (`DENTS_V` in `index.html`). So dented cars need no models of their own and no extra draw calls. Parked cars stay dented until the page is reloaded, and cars in traffic until they leave the map. They crumple and lose paint like the Golf. A deep dent in the side (`SHATTER`) takes out the windows above it. Nothing moves above the windowsill.
* Gates and fences don't dent or break.

### Things that fall over

Bins, benches, street names, bus stop signs, traffic lights, lampposts, telephone poles, deck chairs, sunshades and café tables and chairs go down when the Golf hits them hard enough. `city/knock.js` does this, and `KINDS` at its top sets for each kind how fast that is, how heavy it is and how much speed it costs. A bin needs a walking pace, a lamppost about 20 km/h and a telephone pole about 36 km/h. Any slower and they stop the car like a wall.

* Light things fly off and can be pushed along. Deck chairs, sunshades and café furniture weigh next to nothing: they are thrown high (`lift`) and scatter. Tall ones tip over from their foot, away from the car and past any house in the way.
* What has fallen can't be climbed, and its lamp goes out. The wires of a telephone pole come down with it.
* It stands again once you are 300 m away (`AGAIN`). At most 72 things lie about at once (`MOST`).
* Each kind sounds like what it is made of: hollow steel, sheet metal, a drum, wood or cloth. The recordings are in `city/knock-data.js`, and `MADE` in `city/knock.js` says which are heard at the hit and which when it lands.
* While it stands, a thing costs nothing extra. It gets a mesh and a weight of its own only when it falls, and is not worked out any more once it lies still.
* To make something new fall over, draw it inside `toppling(kind, x, z, () => {...})`. That works for what goes through `box`, `pole`, `rock`, `beam` and `shape`, not for `block` and `panel`, which are part of the big meshes of buildings.
* The concrete benches on the promenade, bollards, bus shelters, trees, petrol station flags and the timber poles in Spencer Road stay put.

`node tools/check_knock.js` drives into one of each kind, too slowly and then fast enough, and along a row of deck chairs. Add part of the name of a place, such as `Camps`, to do only that one.

`node tools/check_crash.js` drives into walls, posts and the corner of a car, and checks that the car never ends up inside them. It also checks that the plates stay on the dented body, that a repair puts everything back, that each kind of car is dented where the Golf hits it, and that windows, mirror, wheels and paint give when the side is hit and are whole again after a repair.

## Fighting

`city/combat.js` has the moves and how people react. Nobody carries a weapon except the armed response guards, who have batons, and all the people are adults.

* Hit someone and about half fight back, while the rest run. `willFight()` decides, for people pulled out of cars too. Of those who see it, up to 30 m away, most run and a few step in. At most four fight at once.
* **Ganging up:** in a group two go for the player together, three when there are four or more, from different sides (`front`, `lineUp()`). Their attacks overlap, but never start at the same instant, so each can be seen coming and one dodge can get past several (`APART`). The others stand round, and one of them gets in the way of a player who backs off or runs.
* **Closing in:** when the player keeps away, each decides again and again what to do: step in with a jab, follow, cut the way off, start a charge and stop, wait, or now and then really charge (`closing()`). Only one charges every 7 to 13 seconds.
* If a car or a wall stands between them and the player, they walk round it, always by the same side (`round_`).
* A knockout takes 3 to 7 hits for men and 2 to 5 for women, set per person, and two more for those who fight back. A throw or a pull down counts as three, a wall run kick as two, the rest as one. Speed adds to that: a running punch counts as two. A kick from the air is all speed: a quarter of a hit from a standing jump, about one at walking pace, up to four out of a sprint. `FAST`, `MORE` and `airborne()` set this.
* **Styles:** everyone who fights is one of the `STYLES`: brawler, boxer, dancer, wary or guard. That sets how often they block, slip away, feint, circle round and hit twice, and how much they like each of the attacks in `SWING`: jab, hook, uppercut, heavy punch, kick and charge. A block stops punches; a kick opens it. People can also step aside from a jumping kick or block it. Kicks and charges can't be caught, only dodged. An amber glow at the edge of the picture warns of an attack from outside the view.
* **Getting up:** from the back they sit up, lean on one hand, tuck a leg under and push up. From the front they push the chest up, come to hand and knee and step up. `RISE` holds the keys for both, and `getUp()` starts from the way they really lie. Next to a wall they get up away from it.
* **Letting go:** `TOSS.free` and `PULL.free` set when the player is free again. After that `fall()` brings the thrown person down, with no stop, slow motion or shake for the player.
* **Counters:** a ring closes on a circle with an R in it (on the Grab button on a touch screen) and is the same size when R is to be pressed, `HIT` before the blow lands. `timing()` says how close a press was and `COUNTER` holds the odds of a throw and a parry for each; far too early or too late, the blow lands. A feint shows the same ring until it is pulled. A baton can be knocked aside, with less room for error, which staggers the guard for a second, but it can't be caught.
* **Edges, walls and cars:** `ledge()` finds a drop that is close enough (`BRINK`) with room to fall, and makes a throw likelier. `flingOff()` lets the body fly and `plunge()` follows it down with the help of `city/climbers.js`; the fall costs two hits and one more for each metre. `wallBy()` finds something to hit and `smash()` swings them at it, which costs two and a half hits.
* **One-twos:** most who box sometimes throw two or three punches in quick succession (`double` in `STYLES`, times `h.combos`: .55 for most people, 1.3 for the skollies of the mission). Each has a ring of its own, and countering any of them ends it.
* **Reactions:** a blow sets head, chest and hips swinging one after the other (`ROCK`, `rock()`, `rocking()`), differently for each punch; a punch while looking down goes to the body. `armsOut()` keeps the arms outside the body in every pose, by the real shape of that person's belly and chest.
* **Out of reach:** if you hang on a wall or stand on a roof, they throw stones, which may cost you your grip. One in four is a brick, if they are within 11 m: it flies slower, drops more, costs about half as much health again and is likelier to knock you off. About half the time they first look round and fetch it from 1 to 5 m away. Then they bend down, pick it up and throw overarm; one in ten is left-handed. `THROWN`, `GAP`, `PAUSE`, `BRICKS`, `SEEK` and `REACH` set this, `THROW` and the keys below it the movement. Those right below pull you off by the legs. The guards don't throw.
* **Weight:** `weight()` gives each blow a moment in which everything stands still, a jerk of the view and a sound to match.
* Only a knockout, or a car, makes a body go limp. Before that a kick doubles someone over and sends them stumbling back. Into a wall, that costs them one more hit; into somebody else, both stumble. Someone who is thrown lies on their back for a second or two and gets up. In `index.html`, `topple()` lets someone who is knocked out go over from where they stand: the feet grip, the knees give way one after the other and the strength leaves the body over half a second. A fall of more than 3.5 m off a roof puts people on their back. `stiffen()` gives the joints of a limp body their friction and keeps the arms from bending the wrong way.
* **From other code:** `CITY.combat.involve(h, true, 'boxer')` starts a fight in a given style, and `CITY.combat.stone(h)` lets somebody whom other code moves throw a stone.
* Your own health shows as red at the edges and comes back after four seconds. Slow motion doesn't count towards that. Run out and you wake up on the same spot with the street quiet.
* Someone involved carries `h.brawl`, and `live()` moves them instead of `stroll()`. They return to their route once out of sight. The numbers are at the top of the file: `BLOW`, `gritOf`, `FIGHTS`, `JOINS`, `RUNS` and `AT_ONCE`.

## Missions

**Missions** on the start screen opens the list of missions. So far there is one.

### 6 Spencer Road

The player is shut in the old clothing factory at 6 Spencer Road, Salt River. Skollies climb in over the walls and have to be fought off by hand. Each round brings more of them, and they get faster, tougher and quicker to climb; from round 3 more than one attacks at a time. The mission ends when the player is knocked out. The best round is kept in the browser. **P** opens the pause menu, where **Main menu** leaves the mission.

* **Place:** the hall, its gallery, the yard with a shed, and the roof, reached by the stairs and the fire escape. Razor wire marks the edge. The player can't get down to the street.
* **Building:** `CITY.spencer.draw()` in `city/spencer-road.js` draws the building, the yard and the neighbours for the city and for the mission, so a detail added there shows in both. `CUT` in `city/warehouse.js` lists the windows and doors that are open in the mission. The inside, the fire escape, the razor wire and the things in the yard are made up, because no picture shows them.
* **Ledges:** window sills, cornices and copings on the real walls can be grabbed and stood on, as in the city. The mission's own walls are flat, so `CITY.spencer.draw()` hands it a list of the edges it draws and `sills()` in `city/warehouse.js` makes holds of them.
* **Stones:** a player on a sill or a wall that no way leads to isn't safe. Skollies step back to a spot with a clear view (`standOff()`) and throw stones, with `CITY.combat.stone`.
* **Gutter:** rusty steel plates cover the gutter in the yard. Each wheel that rolls over them makes them clang like heavy steel, louder at speed (`TONES` in `city/spencer-road.js` sets how deep). `CITY.plates` does this, in the city too.
* **Speed:** like the mall, `city/warehouse.js` is a separate scene and takes the place of `mall` while the mission runs. The city is neither drawn nor moved. From the roof the player sees simple boxes for the neighbourhood, and the real mountains.
* **How they find the player:** on the first visit the file works out every spot where someone can stand, on all levels, and the ways between them by walking or climbing. Anything added to `put()` is taken into account by itself. The numbers that set the difficulty are at the top of the file.
* **Different routes:** each skollie gets one of the four `MINDS`: straight at the player, over the roofs, by doors and stairs, or a way that changes each round. They also use a different spot to come in than the last few did.
* **Day cycle:** it runs by default in the mission, an hour a minute, and is off by default in the rest of the game. **Day cycles** in the pause menu switches it for wherever the player is, and each remembers its own setting. The time in the city stays as it was.
* **Razor wire:** `wire()` keeps a list of it. Most skollies leap over it, one in five (`careful`) picks his way through. High walls are climbed down; `SLIP` sets how often one falls off by himself.
* **Lost skollies:** one who gets nowhere for seven seconds starts again from another wall, but only while the player can't see it.
* **Looks:** `FACES` and `crew()` set skin, hair, clothes and build. They are Cape Coloured men, darker and lighter skinned.

## People in cars

Step in front of a car to make it stop, go to the driver's door, on the right, and press E. The driver is pulled out, and about half of them fight while the rest run away. Press E again to drive off in the car, or hold E from the start. Those who ran come back for the car once you have left it. It doesn't work from the other side. The driver waits about nine seconds for someone who stands next to the car, then drives on. `city/riders.js` does this, on top of `CITY.combat`.

* **Minibus taxis** carry the driver and 4 to 9 passengers. Hold E to hijack one, see [Driving any car](#driving-any-car). When people climb out, they come one after the other. The driver fights, and so do up to three passengers, nearly all of them men. Most of the others run, and some stand a few metres off and look on (`joins()` and `aside()`). Those who fight gang up like any other group. Minibuses that have pulled over at the kerb have people in them too.
* Pulling somebody out counts as an attack for the armed response. Those who climb out by themselves count once you hit them.
* The car stays where it is, with its doors open. When the fight is over, or you are gone, they get back in and it drives on.
* An open door is the car's own door. `city/doors.js` cuts it out of the nearest model together with its window, mirror, handle and markings, gives it a thickness and an inner panel, and lines the hole and the cabin behind it. The two shapes are made when the player first stands at a door of that kind of car and are kept after that, so ordinary cars cost nothing extra. `o.open` of a car lists its open doors.
* It doesn't work on raised roads or on the armed response bakkie while guards sit in it.
* Seated people are part of the car's mesh and show only at the closest level of detail, so they cost no draw calls. Right next to the player, full bodies take their place, see [People in cars near by](#people-in-cars-near-by). `run[3]` of a car says who is in it, and the file explains the number. `load` in `city/taxis.js` sets how many there are.
* The bodies are the twelve of `PEOPLE_PACK`. Clothes and skin match the figure that was in the seat. Taxi drivers are Black and Coloured men, as most are in Cape Town, and nearly all passengers are Black and Coloured commuters. `tone()` has the shares, and the shader in `fleetPaint` has the same ones.

### Punching a car

A punch at a car, beside it or from its roof, shakes it. On the side it leaves a small dent. The driver hoots and shouts, and the words show above the car. `city/tempers.js` does this, and `MOODS` holds the chances.

* **On the roof:** the driver brakes hard, swerves or speeds off to throw the player down, or stops and gets out to fight or to run.
* **Beside the car:** they speed off, only shout, or get out. Taxi drivers mostly fight, and passengers join in.
* After six punches any driver has had enough and gets out. Bus drivers stay in their seat and only brake and hoot.
* The armed response guards stop and get out at once.

## Carjackers

Very rarely somebody runs up to the Golf while it stands still, drags you out and races off in it. The chance is 1% for every 20 minutes at the wheel, about once in 33 hours of driving. `CHANCE` and `EVERY` at the top of `city/carjack.js` set it. To see one at once, type `CITY.carjack.now()` in the browser's console and stop the car on a street.

* Drive off while they pull at the door, and they are thrown off. Or get out with E and fight.
* Once you are on the ground there is about a second to hit them before they are in the seat.
* E pulls them out again whenever the Golf is held up beside you.
* Otherwise they drive 450 m or more, down the middle of the road, the wrong way up one-way streets and past red lights, and leave the car there. It is the red dot on the map. The **Drive** button at the top brings you straight back to it, as always.

They can look like anyone on the street. Hitting one does not count towards the armed response. The Golf keeps its own physics, with `steerFor` pressing the keys. If it gets stuck in a narrow place more than 70 m from the player, `slipPast` puts it on the other side.

## Muggers

Very rarely somebody on the street walks straight up to the player and attacks. The chance is 1% for every 20 minutes on foot, the same as for carjackers at the wheel, or about once in 33 hours. `CHANCE` and `EVERY` at the top of `city/mugging.js` set it. To see one at once, get out of the car and type `CITY.mugging.now()` in the browser's console.

* A line at the top warns of them from 13 m away. They go for the player from 5 m.
* Run with Shift, get in the car, or fight. From there on it is an ordinary fight, so all the moves work and some of them give up when badly hurt.
* It can be any passer-by in view. If there is nobody, as at night, someone comes from out of sight, and is gone again afterwards.
* Hitting them does not count towards the armed response, and people nearby run instead of joining in.
* It only happens on foot, near a street and with no other fight or armed response going on. Never in the mall or in a mission.

## Car guards

`city/car-guards.js` puts car guards in reflective vests where people look for parking: by shops and restaurants, on the beachfront at Camps Bay and in car parks, from 7:00 to 23:00. Streets of homes and offices have none. There are at most three at once, two on iPhones, and only on the pavement or at the edge of a car park.

* **Parking:** drive by slower than about 30 km/h. The nearest guard goes to a free bay, which gets yellow corners on the road, waves you in and shows which way to steer and when to stop. The bays are places for a parked car that `PARKED` left empty, but none at a bus stop.
* **Watching:** get out within 24 m of a guard and they look after the car until you drive off.
* **Tipping:** T, or the green button on a touch screen, on foot next to the guard or from the car. The game has no money, so a tip costs nothing. Drive off without one and they grumble.
* **They remember you**, place by place, in the browser (`cape-drive-guards`). Carjackers stay away while a guard you have tipped is within 40 m.
* They never fight. Hit one and they run off, come back later and are cross with you.

The eight of them are invented. `CREW` has their names, looks and own words, `SAYS` what any of them may say, and `SIGNS` the hand signals. `LIVELY` lists busy streets that `city/shops.js` leaves out, picked by hand, so a new district may need a line there. `MOST` and `APART` set how many there are.

## Who climbs after you

`city/chasers.js` decides who comes up a drainpipe, over a wall or onto a roof after the player. `climbs()` has the rule, `RATE` how fast each climbs. The way is found by `city/climbers.js`, as for the armed response.

* **Muggers and carjackers** always do.
* **Minibus drivers** do unless they are fat. They come in five builds, from slim to fat (`h.girth` in `city/riders.js`). Two of the five are too heavy (`FAT`). Drawing a build costs nothing extra: `folkFat` in `index.html` shapes the trunk of the same body.
* **The armed response** has its own rules, below.
* **Everybody else** stays on the ground, throws stones, and gives up in the end.
* Someone who finds no way up twice in a row, or gets no nearer for nine seconds, stops trying until the player is somewhere else. They climb down again the way they came.
* **Knocking them off:** hit them on the wall or at the edge of a roof. While you hang on a wall or a pipe, F kicks whoever comes up right underneath. If they get to you first, they pull at your ankles until your grip goes.

## The tikkop

Now and then somebody on a bad trip wanders about nearby, in fits and starts. He leaves you alone unless you stare at him or hit him. Look straight at him for a second and a half from within 10 m and he stares back, shouts and attacks. Look away in time and he calms down.

* He runs at 7.7 m/s, a little faster than a sprint, and climbs at 3.5 m/s, but two blows floor him. Running away is no use. Hit him, knock him off a wall, or stay out of his sight for five seconds.
* About the city there is never more than one at a time. The first comes after 1.5 to 4 minutes on foot, the next 5 to 11 minutes after the last has gone, and none during another fight. `FIRST`, `AGAIN`, `STARE`, `CLOSE` and `RUN` at the top of his part of `city/chasers.js` set all this.
* Any of the men's bodies may be his, dark or fair.
* **Strand Street:** under the two bridges over the station end of Strand Street there are always several, up to 14 (`MANY`, and `THERE` for the places). Each keeps to his own few metres. Only one at a time is set off by a look, and after a fight the others put up with looks for ten seconds (`TRUCE`), but whoever is hit hits back. For one who has been knocked out the next comes after 20 to 45 seconds, out of the player's sight, or at once if nobody is left standing.
* To see him at once, get out of the car and type `CITY.chasers.now()` in the browser's console.

## Armed response

Attack people and somebody may call it in. A marked bakkie comes by road from out of sight, and two guards get out and go for the player with batons. `city/response.js` does this, on top of `CITY.combat`.

* The first person attacked has a 25% chance of bringing them, the second in quick succession 50%, the third 75%, and the fourth makes it certain. After 15 seconds without a blow, one person is forgotten every 30 seconds. The numbers are at the top of the file.
* Once they have been called, it doesn't help to stop fighting. The guards keep at it until the player is knocked out, both of them are, or the player gets away: more than 75 m from the bakkie on foot once they have turned back to it, or 300 m from where it was called to. They go home after getting out three times without coming near the player.
* **Provoked:** a punch at the bakkie, or at a guard who has given up, sets both off again at once, whether they were walking back, getting in, sitting inside or driving off (`provoke()`). One who had been knocked out takes four more blows (`AGAIN`).
* **Traffic waits** for the bakkie when it has to back away from a car that came towards it (`yields` in `city/traffic.js`).
* **No traffic rules:** as long as they are after the player the bakkie goes fast and takes the shortest way, against one-way streets too, turns round in the road and overtakes on the other side. It still stops for people and never drives through walls or cars. On the way home it keeps to the rules (`rush` in the file, and `free` in `city/gps.js`).
* **Chase:** when the player drives off, the two run back to the bakkie and come after the car, round slower traffic and with a new way every second. When the car stops they get out, bang on the door and pull the player out. The player shakes them off by staying out of their sight for 20 seconds (`LOSE`) or by getting 400 m ahead (`CLEAR`).
* **Climbing:** the two come after a player who climbs, up to 40 m high (`HIGH`): over walls, up drainpipes and onto roofs. A wall without a pipe is hard work above 3.6 m, so they go a long way round to a pipe first. When the player hangs on a wall or a lamp, one climbs up underneath and hits at the legs until the grip goes. They climb down again to get back to the bakkie. `city/climbers.js` finds the way from the solid shapes in the scene, a few milliseconds per frame, so new buildings work without further tables. The skollies of the warehouse mission use the same climbing, but find their way on their own map. To let someone else in the city climb, set `h.move`, as `city/response.js` does for the guards.
* The two are harder to beat than other people. Each takes 7 to 9 hits, waits less between swings, and usually finishes a swing even when punched, so it pays to dodge. `GRIT`, `STEADY` and `PAUSE` at the top of the file set this.
* The company's name is `COMPANY` in that file and stands nowhere else. The livery and uniforms are drawn there, in plain lettering, without the company's logo.
* The way comes from `city/gps.js`, so it works wherever there are mapped streets. Places more than 75 m from one are out of reach. The bakkie never drives through another car. If one stays in its way, it pulls out past it, after reversing if it has to, or takes another way when leaving, and waits if there is no room for either.
* Inside Victoria Wharf the bakkie never comes. The mall's own guards deal with it, by day as well, until the player is knocked out, leaves, or has had none of them on the same floor within 45 m for 20 seconds. A bakkie already on its way turns back.

## Residents

`city/residents.js` holds two invented people with a place of their own. A fair-haired man smokes outside 6 Spencer Road in Salt River, beside the planter with the 6. A heavyset man with black hair and long trousers walks up and down the pavement of Rugby Road in Oranjezicht. They are there at any hour. They leave the player alone, but start on one, or run him over, and he always fights back. Neither can be knocked out. The only way out is to run more than 30 m away (`FAR` in `city/combat.js`). Then he walks back to where he was. To give someone else a habit, set `h.manner`, which that file explains.

## Living city

Choose Settings & controls before starting or press P during play. The time of day stands still at the hour you pick, 15:00 at first. Turn on **Day cycles** and one game minute passes each second, so a day lasts 24 minutes, with a clock at the top right. Traffic, people and trains keep moving either way. The car and its surroundings have independent volume controls. The GTI uses a crossfaded Web Audio loop with gear-dependent pitch. Surf follows distance to the promenade.

### Skids and nitro

`city/car-sounds.js` makes everything the Golf does besides its engine: tyres that squeal in fast bends and under the handbrake, hard braking, nitro catching, burning and shutting off, landings, tar at speed, and gravel and grass under the wheels. The tyres are recorded sounds, in `city/skid-data.js`: a squeal for bends, wheels on grass and on gravel, and eight hard stops. Each time you brake hard you hear another one of those, and a long stop goes on into the next. Open slopes count as grass, and as gravel where they are steep (`slideSurface` in `index.html`). The other sounds are worked out in the browser after the first key press, one at a time. `LOUD` at the top of the file sets how loud each one is, and the **Car** slider sets them all together with the engine.

`advance` in `index.html` passes on what the tyres do (`feel`), `rideOn` passes on landings (`land`), and `draw` calls `step` once a frame. When someone else drives the Golf, it is heard from where the player stands.

`rub` in `index.html` lays the tyre marks behind the back wheels, for whatever car the player drives (`skid`) and for traffic and the armed response in an emergency stop (`skidOther`). They follow the road or the bridge under the car and fade after about a minute. Anything else that is filled in during play and lies flat needs `userData.moves`, as the marks have, or `city/distance.js` hides it.

Traffic follows mapped streets and keeps left. Density and speed are estimates by road and time of day, with commuter peaks around 08:00 and 17:00. Cars queue at three timed Beach Road intersections. Wherever two lanes or turns cross, merge or swing past each other, cars go through from one side at a time and whoever has waited longest goes first, so they never drive through each other. They are only added or removed out of sight, and all cars fade in and out at the edge of the view.

Traffic needs no setting up for a new area. `city/traffic.js` joins the street tables of every area and the raised roads into one network when the game starts, and lays lanes, turns and places to give way around the player as they go, up to about 130 m past the edge of the view. Only cars in that circle exist, 300 at most (`MOST`). Where the streets ask for more than 25, only half of the rest come (`crowd`), which keeps the busiest parts light. A long stretch that passes near the player is laid whole, even when its next junction is far away, and new cars go to the streets that are shortest of them. Dead ends get none. How busy and fast a street is follows from its width, unless its name is in `PROFILES`. Cars leave and arrive where a road runs off the map, and wait for trains at level crossings. Where a road is blocked, for example by the player's car, a short queue stands, no new cars start on the way to it, and the others turn off before it (`findJams`).

Smaller roads have fewer parked cars. Fewer than half of all the places found for a parked car are used, set by `PARKED` in `index.html`. At night parked cars thin out by what stands around them: office streets empty after work, streets with shops and restaurants later in the evening, car parks in between, and streets of homes stay full. The hours are estimates, and a car only comes or goes out of sight, unless you pick a new time in the settings.

Minibus taxis, moving or parked, keep to streets that real taxi routes use, most of all Main Road. In the city squares some have pulled over along those streets, with more of them at Mowbray station and the Grand Parade. Most cars parked there are ordinary ones. The streets are listed by hand in `city/taxis.js`, after looking at the City of Cape Town's [Taxi Routes map](https://citymaps.capetown.gov.za/agsext/rest/services/Theme_Based/ODP_SPLIT_6/MapServer/11). Its route lines are not in the game. How many minibuses there are, and where they stop, is estimated.

Within 120 m of the player, `city/hustle.js` makes the moving ones drive as people know them:

* **Stopping anywhere:** somebody on the pavement holds out a hand, and the taxi brakes, pulls over with two wheels on the kerb if it must, or simply stops in the lane. The gaatjie hangs in the open sliding door, steps down, calls where they are going, and rides off in the doorway. People get out in the same way. Up to 11 passengers fit. Whoever got in is back on their street later, out of the player's sight. At most three taxis stop at a time (`STOPS`).
* **Overtaking:** past slower cars and the player's car, over the solid line too, then sharply back in front. It starts only where there are no crossings and nobody comes the other way for as long as it takes.
* **Pulling out:** the player and other cars get just enough room to brake.
* **Traffic rules:** about 20% faster than the rest, through orange and through a light that has just turned red. At a red light it waits a moment and goes when nobody is coming. At a crossing it does not wait its turn. It still never enters a stretch that somebody else is on.
* **Hooting:** two short ones at people it could take along, longer ones when it has to wait. Never two within 1.3 seconds (`EVERY`), quieter with distance and silent from 95 m. The **Surroundings** slider sets the volume. It is the horn of the Golf at another pitch, so there is no extra sound file.

`o.aside` is how far a taxi is to the left of its line, in metres. `city/traffic.js` lets cars go past whoever has pulled over and keeps everyone clear of a taxi that is out of its lane. A taxi with `o.calm` set drives like any other car.

The minibus is a Toyota HiAce Ses'fikile, the van that most South African taxis are. Its length, width, height and wheelbase follow [Toyota's leaflet](https://iris.carsalesportal.co.za/cars-for-sale/brand/toyota/HIACE-MINIBUS-TYH/Hiace-Leaflet-290.pdf). The nose, windows, sliding door on the left, black bumpers and markings follow [photos of a new one in Somerset West](https://commons.wikimedia.org/wiki/Category:Toyota_Hiace_Ses%27fikile): the amber stripe, the ribbons that run into the flag, the emergency exit signs and the 100 km/h disc. The markings are drawn by `drawMarkings` in `index.html`, on the same texture as the number plates.

For profiling, enable Frame monitor. Compare the same stretch of Beach Road with traffic on and off after shader warmup. The display shows FPS, 95th percentile frame time over up to 120 frames and active quality.

### MyCiTi buses

Eight MyCiTi routes run on their real streets: 101, 102, 103, 104, 106, 108, 109 and 113. The number and the route are on the lit sign over the windscreen. The buses call at the real stops, stand there for 6 to 10 seconds with the door open, and drive on. All of it is in `city/myciti.js`.

* **The bus** is the Optare Solo SR, the 9 m bus of these routes: 8.9 m long, 2.5 m wide and 2.8 m high. The shape, the colours, the front left door for the stops and the middle right door for the stations follow photographs. No photograph is used in the game, and the name on the side is in plain lettering, not the logo.
* **The routes** follow the City of Cape Town's route map, street by street, and were listed by hand in `ROUTES`. Route 105 is left out, because High Level Road with its parked cars is too narrow here for a bus. The trunk and N2 express routes, with their 12 m and 18 m buses, are not in either.
* **The stops** come from OpenStreetMap through Overture. `python3 tools/myciti.py` fetches them again and writes `city/myciti-stops.js`. Each has the sign with the two leaning red posts, and those with a shelter in the data get the shelter too, if there is room for it. Some stops belong to routes that are not in the game, so no bus calls there.
* **Riding along:** wait at a stop, walk in through the open door, and ride to any later stop. E next to a free seat sits down, E again or a step stands up. The line at the bottom of the screen says which way the bus goes and what the next stop is. The door stays open as long as you stand in it, and up to 15 seconds longer while you are on your way to it. The driver and the passengers stay the same for as long as the bus drives. Where the map ends, everybody has to get off.
* **From end to end:** `plan` works out for every street how far it is to both ends of a route, over other streets where those of the route do not join up. A bus drives to one end, turns round there and drives to the other. When the one you ride on is stuck in traffic for a long time, the cars around it are taken away, and if your own Golf stands in its way, that moves to the side of the street.
* **The inside** is only drawn close up, in `interior`. `SEATS` says where people sit, and `hull` what is solid. A taxi or another vehicle with an inside needs its own of both.
* **How many there are** is set by `OFTEN` and `APART`, and how long they wait by `DWELL`. These numbers are estimates, not the timetable. For somebody waiting on foot beside a stop, a bus sets out after `PATIENCE` seconds and drives there.
* Streets less than `NARROW` metres wide get no buses, and bus lanes in two-way streets keep a little further from the middle. A car waits for a bus in a bend that both cannot take together. Cars do not overtake a bus at a stop.

## Graphics

The pause menu has three levels. **Low** draws the scene directly. **Standard** adds contact shading, sea haze, bloom and a film curve. **High** adds sharper shadows, a longer view and full display resolution. **Auto**, the default, starts on Low. It goes up to Standard when the buildings were built quickly during loading and the frames stay on time for about 25 seconds of play, and comes back down if Standard runs slowly. It never picks High. The result is remembered in the browser (`cape-drive-auto`): for 60 days after going up, and for three days after coming down. A level picked in the menu always wins. The numbers are in `watchSpeed`.

### The island

The map is an island. Its real coast runs from the Black River mouth round the Atlantic side to Chapman's Peak. In the east and south the shore is made up: it follows the M5, then De Waal Road, Allen Way, Roscommon Road, Bergvliet Road and Firgrove Way, some 130 m beyond them, so that a coast road and a beach lie along it and no street ends in the sea. The line is `CUT` in `tools/island.py`. Move it to make the island larger, then run `tools/island.py` and `tools/ground.py`.

`city/island.js` has the height of every point of the 14 m grid, the outline (`ring`), the islets and the hole in the sheet of sea (`dry`). `raiseLand` in `city/start.js` unpacks it. Where `city/land.js` has heights of its own, those win, except close to the made-up shore.

`city/terrain.js` draws all ground that no city square, older district or Lion's Head has: the mountains, the beaches and the suburbs that are not built yet. Pieces near the player have squares of 3.5 m and stay within a centimetre of `gnd()`; further away they get coarser, up to 224 m. Pieces are made in a few milliseconds a frame and dropped when they are no longer needed. Their colours come from one satellite picture, `city/ground.js`, with plants, sand and layered rock added in the shader. A new area of squares needs nothing here: the open ground makes room for it by itself.

How to build another area of the island is in `tools/ISLAND_AREAS.md`.

**Victoria Road and Llandudno.** From Bakoven the coast road runs under the Twelve Apostles past Oudekraal to Llandudno and up to Suikerbossie. Streets, buildings, paths and forests come from Overture Maps, heights of buildings from Google Open Buildings 2.5D Temporal, trees from the canopy map. The areas are `bakoven`, `llandudno` and `victoria` in `tools/city.py`. `city/atlantic.js` strews granite along the shore and on the slopes above Oudekraal and sets the timber rail on the sea side of the road. Which stretch has rocks, bush, gum trees or a rail follows Street View of September 2026 by eye; each single rock, bush and post is made up. `city/mountain.js` plants gums where the map has a plantation, and milkwoods and close bush elsewhere.

### What is far away

Streets and other flat ground go through `drapeOnGrid` in `index.html`, which cuts them along the 14 m grid of ground heights, and finer where the ground is twisted. That keeps the drawn street within 2 or 3 cm of `gnd()`, the height the wheels go by. `drape` cuts by length only and can be up to a metre off on a hillside, so use it only for what is far away.

`city/distance.js` keeps the number of things drawn down.

* Buildings lose their windows and become plain blocks from 650 m on Low, 900 m on Standard and 1,400 m on High. Trees and poles turn into a simpler shape between 64 and 84 m on Low, 92 and 116 m on Standard and 150 and 185 m on High (`DETAIL` in `city/city.js`). Near and far shapes swap grain by grain, so nothing jumps while driving, and both are drawn in between (`fading`). The open slopes get larger triangles from 1,400 m.
* Trees show from 900 m on Low, 1,200 m on Standard and 1,800 m on High (`WOODS`). Out there each is one simple crown on a trunk, one mesh for each quarter of a square. Between 98 and 122 m (148 to 180, 255 to 300) they turn into trees with branches in the same way (`SIMPLE`). The crown is matched to the average colour and size of the real trees (`crownOf`, `SHADE`). That has to end before `CLOSE` begins, where a quarter gets its details, or trees pop in on the road ahead. A tree that a hand-made street plants itself goes in `data.woods` too. The older trees round Sea Point show from 900 m.
* Things that are always there, such as landmarks, signs and street furniture round Sea Point, are drawn up to 400 times their radius away (`FEW`). A mesh can bring its own limit in metres in `userData.within`.
* The sharp shadow map covers 85 m each way. Only trees and poles within 140 m are drawn into it. The wide one leaves out everything in `CITY.noWideShadow`, such as balconies, poles and signs. It is drawn again after 420 m, or when something new stands on it. Meshes with nothing within 140 m are in `CITY.onlyWideShadow` and cost the sharp one no draw calls.
* The shrubs and stones that move along with the player on the hills are set in `plantScrub`, the bushes that stay in place in `city/mountain.js`.

## Map accuracy

The map uses metres east and south of 18.385° E, 33.916° S. You can drive from the Sea Point promenade up to High Level Road, and on through Three Anchor Bay, Mouille Point and Green Point to Granger Bay, Portswood Road and Ocean View Drive. Above the houses you can drive off-road over Signal Hill and up Lion's Head. There are no added roads there, only open ground and the real hiking paths, which can be walked from the gate on Signal Hill Road to the top at 669 m. The car gets to about 510 m on Lion's Head before the rock is too steep. Where the records are silent, the game guesses.

**From records**

* [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) supplied streets and their names, paths, 961 building footprints with their tags, coastal outlines, pools and gym pads under the ODbL. Some building footprints were trimmed to keep paths clear.
* [Overture Maps](https://overturemaps.org/) release 2026-12-16 (OpenStreetMap, Google Open Buildings and Microsoft footprints) supplied another 888 outlines the first import missed, plus six parks and the grounds of schools and building sites. They are in the `SEA_POINT` table. 33 of the 888 have a recorded storey count. Blocks with a courtyard are cut into pieces, because the game draws outlines without holes.
* Storeys: for 1,437 Sea Point buildings without a recorded count, the count is worked out from the 2023 height in [Google Open Buildings 2.5D Temporal](https://sites.research.google/gr/open-buildings/temporal/) (CC BY 4.0). `tools/sea_point.py` writes them to `city/storeys.js`. Treat single buildings as approximate.
* Main Road in Sea Point: `city/fronts.js` gives about 70 buildings between Queens Road and Three Anchor Bay their storeys, colours, windows, balconies and shops, read by eye off Street View from September and October 2026. No photos are copied in. Names of shops that could be read are plain lettering, never logos. Where a name could not be read, the board only says what kind of shop might be there. The width of the road, its brick pavements and its rows of trees follow aerial photos, also by eye.
* Long Street: `city/bowl-fronts.js` gives about 85 buildings between Strand Street and Buitensingel their storeys, colours, windows, verandas, cast-iron balconies, gables and shops, read by eye off Street View from January 2024 to October 2026. No photos are copied in, and names are plain lettering, never logos. Where a name could not be read, the board only says what kind of shop might be there. The map's outlines take the verandas in, which made the street too narrow, so the road, its kerbs and the walls are moved to their real places, also by eye. The verandas are drawn only close by.
* Loop Street: the same file gives about 45 buildings between Buitensingel and Riebeek Street their storeys, colours, windows, verandas, gables and shops, read by eye off Street View in the same way: the teal-finned provincial offices, the blue glass tower opposite, the car workshops above Strand Street and the 18-storey hotel below it. Lanes, parking bays and parked cars follow the real street.
* Adderley Street and St George's Mall: the same file gives some 50 buildings between Wale Street and Strand Street their fronts in the same way, among them the old Standard Bank, the First National Bank, Woolworths and the Golden Acre with its tower. The tree island down the middle of Adderley Street, the flower sellers at Trafalgar Place, and the brick floor, trees, stalls, benches and lamps of the mall are placed by eye or by rule, so they show what is there, not each one's exact spot.
* Tall buildings of the City Bowl: `city/bowl-towers.js` models the Pepperclub Hotel on Loop Street and the two blocks of flats at the start of Kloof Street, one with McDonald's on the ground floor. The hotel has its grid front, open galleries, stepped terraces with private gardens, three pools and plant room; drainpipes lead from the pavement to the first terrace and from each terrace to the next. Outlines come from the map, storeys and proportions from satellite pictures and photographs. Heights are estimates.
* Petrol stations: `city/fuel.js` stands a canopy, pumps, shop, paving and price board at each station, in the colours of its real brand. Which brand is where comes from Overture Maps places. The Engen at Main Road and Protea Road in Claremont, the Shell beside Paradise Park and the BP in Newlands Avenue are matched by eye to Street View; the others use one design for each brand. No photos are copied in, and names are plain lettering, never logos. The prices on the boards are made up.
* Sports courts use recorded positions and sizes. Their colours and markings follow aerial photos.
* 79 of the first 961 footprints have a stored storey count. Stored counts include manually assigned values. Several footprints may belong to one building.
* Signal Hill's heights come from the open [Copernicus 30 m elevation model](https://registry.opendata.aws/copernicus-dem/), with the height of the buildings taken off. Sea Point and Green Point use [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/). The rest of the island comes from the same model through `tools/island.py`, and the colours of its open ground from a [Sentinel-2](https://registry.opendata.aws/sentinel-2-l2a-cogs/) scene (`tools/ground.py`, contains modified Copernicus Sentinel data 2026). `tools/hills.py` writes the heights of Signal Hill and Lion's Head.
* The play areas at Milton Road, Rocklands and the Pavilion's Rotary park, the Perceiving Freedom glasses and the Mouille Point adventure playground stand where Google's 2026 satellite pictures show them. Their equipment follows Street View from March 2026 (Milton Road, Rocklands and the glasses) and September 2026 (part of Mouille Point). The Rotary park and the Mouille Point fort only had older ground pictures, from 2009 and 2015, checked against the satellite pictures. No photos are copied into the game.
* The satellite pictures of the start screen are made by `tools/satellite.py`. Colours are those of a [Sentinel-2](https://registry.opendata.aws/sentinel-2-l2a-cogs/) scene of 25 December 2026, 10 m a pixel (contains modified Copernicus Sentinel data 2026). The finer detail from Green Point and Camps Bay to Woodstock comes from [Satellogic EarthView](https://registry.opendata.aws/satellogic-earthview/), 1 m a pixel, of 21 October 2022 ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), changed: brightness only, lined up and blended in). Past its edge, in Sea Point, Clifton and from Salt River to Claremont, the detail is not photographed: roofs, streets, trees and shadows are drawn from the game's own map onto the Sentinel colours. `city/satellite.webp` (0.5 MB) is the whole city. `city/satellite-sharp.webp` (1 MB, 4 m a pixel) lies over the game's part of it, but not on touch screens and narrow windows, to save memory. `city/near/` has a close-up of each suburb (up to 0.1 MB, 1.5 m a pixel), and only the one about to be picked is fetched. The credit is at the bottom of the main menu and of the suburb picker.
* Lion's Head stands at its [published position and height](https://en.wikipedia.org/wiki/Lion%27s_Head_(Cape_Town)), 669 m. Its flanks follow the [Copernicus 30 m elevation model](https://registry.opendata.aws/copernicus-dem/) and its slopes take their colour from [Sentinel-2 satellite pictures](https://registry.opendata.aws/sentinel-2-l2a-cogs/).
* The accelerated sky follows an approximate east-to-west arc with sunset over the Atlantic at 18:00 game time.

**Worked out or guessed**

* Ground between the shore and the first measured heights, at about 18 m, is a smooth surface fitted between the two. Side streets climb from the sea, but exact gradients are estimates. The car climbs, slides and jumps on the slopes, but walls and other cars are still checked on a flat plan. Shrubs and loose stones on the hills are drawn by rule and do not stop the car.
* The 30 m model blurs the top of Lion's Head by about 50 m, so the summit block above about 480 m is set by hand in `tools/hills.py`: the line of its ridge, the foot of its cliffs and the ledges between them, read from photographs on Wikimedia Commons and from [Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9). Checked against the City of Cape Town's contours, which are not in the game, it is typically 5 to 8 m out, against 11 to 27 m for the dome it replaces, and up to 18 m out at one point in ten. `python tools/hills.py summit` makes the block again and leaves the slopes below alone. Rock beds, cracks and shrubs are drawn by rule.
* The hiking paths on Lion's Head are the ones mapped in Overture Maps (OpenStreetMap, ODbL). `tools/trail.py` writes them to `city/trail.js`, and `city/lions-head.js` lays them on the slope, with stone steps wherever they are steep. The fork between the staples and chains and the recommended route, the three benches and the way up to the top are where the map has them. The ladder, the two groups of chains, the stone pines and the paved top with its white beacon follow photographs and route descriptions ([Gateway Guides](https://www.gatewayguides.co.za/lionshead.html), [Museum of Wander](https://museumofwander.com/?p=12902)) and are placed by eye. The wording of the signs, the loose stones and the hikers are made up.
* The paragliding launches and the landing fields stand where the site guides of the South African Hang Gliding and Paragliding Association put them: [Lion's Head](https://www.sahpa.co.za/site-guide/lions-head), upper and lower, and [Signal Hill](https://sahpa.co.za/site-guide/signal-hill). The size of the mats and nets, the windsocks, the steady westerly wind and the other pilots are made up. `city/paragliding.js` has all of it. A wing flies at about 38 km/h and sinks about 1.1 m a second, air rises where the wind meets a slope, and braking just before the ground gives a soft landing.
* Storeys without a record, façades, balconies, colours and roofs follow from footprint size, building tag, and distance to the sea or a shopping street.
* 8 buildings on blocks with mapped streets but no footprints are invented. They carry the type `guess` in the `B` table. None are placed in parks, school grounds or building sites.
* The sea wall follows the mapped promenade edge. Its stone face, capping edge, posts and steps copy [photographs of the real wall](https://www.theheritageportal.co.za/article/meandering-along-sea-point-promenade). Its height of 3.2 m is judged from those photographs, three of the four flights of steps are placed by eye, and the sand slope by the Pavilion is a guess that lets the car reach the beach.
* Shopfronts stand only where the places in [Overture Maps](https://overturemaps.org/) release 2026-12-16.0 (Meta, Microsoft, Foursquare and others) show shops, restaurants or salons, or where a building on a shopping street is mapped as retail. `tools/shops.py` works out those stretches and writes `city/shops.js`; run it again when a street table changes. Outside the centre about half of the shops are missing from that source, so gaps of up to 110 m between two are filled, and the edges of a shopping stretch are approximate. No names or addresses are kept.
* Each shopfront stands on the pavement in front of it, with a door at the higher end, and signs and canopies step down with the street. Space left under the first floor becomes a taller shop, low windows or whole storeys.
* Shop names are invented, except inside Victoria Wharf. Garden walls, parked cars, garden shrubs, side street lamps, road markings and crossings are placed by rule.
* The red roundabout at Mouille Point is read from satellite pictures alone, so its size, rails and height are estimates. No roundabout stands on the Sea Point lawns today.
* Picnics are placed by rule on open grass near the promenade, away from paths, trees and play areas. Sizes and colours of play equipment are judged by eye.
* People are placed by rule. Numbers rise with shopfronts, homes, bus stops and the seafront, and fall as streets climb the hill. They are not pedestrian counts. Nobody walks on the strip between the two halves of a divided road. People thin out through the evening, shopping streets last, and return in the morning, following estimated hourly shares.
* The paved island down the middle of Main Road and Somerset Road follows aerial photos (Esri World Imagery) for its look and where it runs. Its openings at junctions are placed by rule.
* The rhino installation uses a mapped location and estimated viewing geometry. The pieces, gym equipment and plantings are interpretations of references.

**Next accuracy pass:** import building heights from Cape Town's open data, use elevation below 18 m, and compare each Beach Road block with dated street photos.

## Green Point

Everything past Three Anchor Bay comes from the `GP` table in `index.html`, made by `tools/green_point.py`. The game cuts the Sea Point tables along a seam and fills the other side from `GP`.

* Streets, paths, building outlines, parks, courts, trees and shore: [Overture Maps](https://overturemaps.org/) release 2026-12-16.0, mostly OpenStreetMap, under the ODbL. There are 1,868 mapped buildings in it, including ones with courtyards, and no invented ones.
* Sports courts and the athletics track were checked against [Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9). Where the photos are newer than the map, the courts are placed by hand from them (`PHOTO` in `tools/green_point.py`), and ten outlines the photos show to be paving or running track are left out.
* Storeys: 88 buildings have a recorded count. For 1,572 more, the count is worked out from the 2023 height in [Google Open Buildings 2.5D Temporal](https://sites.research.google/gr/open-buildings/temporal/) (CC BY 4.0). Against buildings with a recorded count, that is within one storey about 60% of the time, so treat single buildings as approximate. The other 220 are estimated by rule, as in Sea Point.
* Façades, colours, roofs, shop names, parked cars and lamps are placed by rule, as in Sea Point.
* Green Point Lighthouse stands on its mapped outline. Its shape is modelled by hand from general knowledge, not from plans. Cape Town Stadium has a section of its own below.
* The ground on the common, between the shore and Main Road, is a smooth surface like the lower part of Sea Point. Exact heights are estimates.

To rebuild the table, run `pip install pyarrow shapely numpy rasterio`, then `python tools/green_point.py`. It also needs Node.

### Inside Cape Town Stadium

`city/stadium.js` builds the stadium with the raised square around it. It is part of the city, so there is no loading at the door.

**The way up:** climb one of the three flights of steps to the square and go through a gate. Six long stairs run up between the wall and the skin to levels 4 and 6. From level 6 an opening leads into the top tier. In the middle of each long side, behind the last row, a yellow sign says "Roof access". There a ladder (W + Space) goes through the membrane into the hollow roof. Follow the walkway to the second ladder, which comes out of a hatch on the glass. Outside, only the fence and the parapets can be climbed.

* **From records:** the outline, the flights of steps and the edge of the square ([Overture Maps](https://overturemaps.org/), OpenStreetMap). Length, width, height, 72 bays, three tiers, a skin 26 to 38 m high, the walkway 25 m up and the inner 16 m of clear glass come from the [engineers](https://www.sbp.de/en/project/cape-town-stadium/), [Dezeen](https://www.dezeen.com/2010/06/08/green-point-stadium-by-gmp-architekten/) and the [fact sheet](https://www.stormers.co.za/wp-content/uploads/2021/11/DHL-Stadium-Fast-Facts-03-Oct-2021-2.pdf).
* **By eye:** the edge of the square, the size of the opening and the steel ring round the roof from aerial photos; the seats, cables, columns, screens and stairs from photographs on Wikimedia Commons. No photos are copied in, and the sponsor's logos are left out.
* **Guessed:** heights between the levels, the number of rows, level 4, the places of stairs and gates, the stalls, and everything about the way onto the roof. No public plan shows how the staff get up there.
* **Left out:** the car park under the square, the suites and the changing rooms.

Rows, stairs and walkways are drawn within about 230 m, in eight parts. From further away the bowl is three plain slopes. `CITY.stadiumPlan` has the heights and places. `CITY.rests` is a list of spots `[x, y, z]` where a climber can rest. Nothing reads it yet; it is there so that a climb can start again from the last one.

## City Bowl

Past Green Point the map carries on through De Waterkant, Bo-Kaap, the city centre, Gardens, Tamboerskloof, Oranjezicht and Vredehoek, up to Kloof Nek. It lives in the `city` folder, in pieces 500 m across, so the page now needs that folder next to `index.html`. The game loads only the pieces near you: plain blocks in the distance, then façades, then shopfronts, lamps, parked cars and people close by.

* Streets, paths, building outlines, parks and trees: Overture Maps, as for Green Point. There are 7,869 buildings and 191 km of streets, and no invented buildings. A plot without a mapped building stays empty.
* Building heights are recorded, or measured by Google Open Buildings 2.5D Temporal. For 498 buildings there is neither, and the game estimates them by rule.
* Ground heights come from the open [Copernicus 30 m elevation model](https://registry.opendata.aws/copernicus-dem/), with the height of the buildings taken off again. Streets are drawn level from side to side. Most points are within 2 m of a more exact survey. Among the towers in the city centre they can be 5 m out.
* Façades, colours, roofs, shop names, lamps, parked cars, garden walls and people are placed by rule.
* The raised roads can be driven: Helen Suzman Boulevard, Nelson Mandela Boulevard, their ramps and the other bridges, about 24 km in all. The four unfinished Foreshore flyovers can be driven up to where they stop in the air. Blocks stand on the edge, with a gap in the middle that a car fits through. Overture gives the line of each bridge and what passes under it, but no heights. `tools/flyovers.py` works those out so that each bridge clears the street below by 5.7 m, joins its neighbours and comes down on a ramp of up to 13%. Where the two halves of a wide road meet at the end of a bridge, as on Malta Road, they share one ramp. Bridges clear railway tracks by 6.5 m. A few side streets that meet a ramp part of the way up end at its wall. Traffic uses them too. The way it runs on each is worked out from the streets at its ends (`city/traffic.js`). `join` cuts away the parts of buildings that would stick up through a raised road (`clear_decks` in `tools/city.py`), and lamps, signs, trees and parked cars that don't fit under one are left out (`fitsUnder` in `index.html`).
* The **Foreshore overpasses** have their real shape, looked up in aerial and street pictures and not traced from them. `tools/foreshore_decks.py` gives each road and ramp its width, takes the dips out of the heights and lays the unfinished roads beside the finished ones, so that they get narrower and end against them. `tools/city.py` calls it after `tools/flyovers.py`. A point of a raised road can have a fifth number, its width there. `city/freeway.js` draws them: a concrete girder with thin wings, double columns, walls with a slot, lamp masts and signs, and bare concrete with a broken edge where a road was never finished. Under them it lays the bus yard, the truck yard, the bus depot, the car parks and the dry ground in between (`AREAS`). Widths and heights are estimates to within a metre or so. The wording of the signs and the parked buses and trucks are made up. No traffic drives on to the unfinished roads.
* Roads with few or no homes and shops along them, such as the hillside part of Military Road, have hardly any parked cars. The rule follows aerial pictures and is in `tools/quiet_roads.py`, which can also thin out the cars without rebuilding a district.

`tools/city.py` makes all of it, with the same packages as `tools/green_point.py` plus SciPy. `python tools/city.py bowl join` rebuilds the pieces and then joins them to Green Point. Run `join` again whenever the `GP` table changes.

## Waterfront

The V&A Waterfront runs from Granger Bay and Portswood Road to the working harbour. Streets, buildings and ground come from `tools/city.py waterfront` as city squares. The water, quays and landmarks come from `tools/waterfront.py` (`city/harbour-data.js`) and are drawn by `city/harbour.js`.

* **From records:** 13 km of streets, 424 buildings, the outlines of every basin, the canal, jetties, pontoons, footbridges and breakwaters, all from [Overture Maps](https://overturemaps.org/) release 2026-12-16.0, mostly OpenStreetMap, under the ODbL. Ground heights are from the Copernicus model, as in the City Bowl.
* **Storeys:** 75 buildings have a recorded count. For most of the rest it is worked out from the 2023 height in Google Open Buildings 2.5D Temporal, which reads high here, so it is divided by 6.5 m a storey and capped at eight. Six named buildings are set by hand.
* **Modelled by hand from general knowledge, not plans or photos:** the Clock Tower, Zeitz MOCAA, the Cape Wheel, the Swing Bridge and the bascule bridges, the yellow Table Mountain frame, the Time Ball Tower and the Robinson Dry Dock. The dry dock's outline is missing from the map, so it uses its published length and an estimated width.
* **Victoria Wharf** is modelled by hand in `city/victoria-wharf.js`: the gabled sheds, glass galleries, arched ends, quay terraces, the footbridge over Breakwater Boulevard, which lands on the shops drawn in `city/landmarks.js`, and the amphitheatre. Roofs were traced from satellite pictures, and heights were measured from Street View of August 2025, to within about a metre. Bays without a street picture, mainly on the service side, are estimated. The file changes the square as it loads, through `CITY.local`, so the tables can be built again. `CITY.wharfDoors` lists the entrances.
* **The rest of the V&A Waterfront** is in `city/quays.js`: the Victoria & Alfred Hotel, Union Castle, African Trading Port, Quay Four, Time Out Market, The Pavilion, the time ball tower, the Clock Tower Centre, the Nedbank building, the Robben Island gateway, No 1 Silo, the Cape Grace, the One&Only and the marina flats. Each stands on its own OpenStreetMap outline. Heights, colours and window counts are estimates made by looking at the real buildings; no pictures are copied. Fine trim is drawn only close up.
* **Bo-Kaap:** `city/bokaap.js` gives the row houses flat roofs, white cornices, raised stoeps and bright colours. About 30 houses on Wale Street, Rose Street and Chiappini Street have the colour they had in Street View in September 2026, which was only looked at. The others get a colour by rule, never the same as a close neighbour. The Shafee mosque's minaret is modelled by eye. Murals are left out.
* **Placed by rule:** yachts on the mapped fingers, working boats, bollards, rocks, and paving where the map says nothing.
* **Statues and fountain:** Luthuli, Tutu, De Klerk and Mandela on Nobel Square, and Jan van Riebeeck and Maria de la Quellerie on granite pedestals on the Heerengracht. `tools/statues.py` sculpts them after what pictures of the bronzes show and writes `city/statues-data.js` (run `python tools/statues.py`; it needs numpy, scikit-image and fast-simplification). `city/statues.js` places them, and builds the Adderley Street Fountain with its moving water. Its pools follow the map; statue sizes, rim heights and the height of the jets are estimates. The data is fetched only when a statue comes into view.
* **Landmarks:** `city/landmarks.js` holds Cape Town City Hall, the Table Bay Hotel, St George's Cathedral with its bell tower, the South African Museum with the planetarium, Mutual Heights, the Slave Lodge, the Groote Kerk and the Mount Nelson Hotel with its gateway on Orange Street. At the Waterfront it holds the Watershed with its footbridge over Dock Road, the Two Oceans Aquarium, the MyCiTi station, No 5 Silo, the Radisson Red, and the shops, hotel and garage across Breakwater Boulevard. Outlines come from the map, roofs from satellite pictures and fronts from photographs; heights are estimates. Buildings drawn this way are solid and can be climbed without more work.
* **The Castle of Good Hope** is in `city/castle.js`: the five bastions with banks of dry grass and guns, the gateway and bell tower, the galleries on marbled columns, the Kat with its balcony, and the Dolphin Pool with the buildings round it. The outer walls and courtyards are the map's outline with small steps left out. The rest was set out from aerial pictures and photographs, which were only looked at. Heights and the number of windows are estimates. One can walk or drive in at the gate and on through the arch of the Kat to the second courtyard. Every wall there has a back and every parapet a top, so that nothing is see-through from the roofs. Keep it that way: use `house` and `prism` there, not single faces.
* **The working harbour** can be driven and walked to the water's edge, from the Cruise Terminal along Duncan Dock to the container terminal: the quays, the Royal Cape Yacht Club with its jetties, the Sturrock Dry Dock, the tank farm, cranes, container stacks and ships. Quays, roads and buildings are the mapped ones (`port` in `tools/city.py`). The jetties and the dry dock were traced from aerial pictures. Which ships and containers are there is made up. The map stops at x = 6,960 m, past the end of the container terminal.

### Inside Victoria Wharf

`city/mall.js` is the inside of the mall. It is a separate scene, built on the first visit. While the player is in it, the city is neither drawn nor moved. Five doors lead in and out. Their places come from `CITY.wharfDoors` when the outside provides them, otherwise from the table at the top of the file. A reload inside the mall resumes inside.

**M** opens a map of the mall, drawn from the same tables as the rooms. It has both floors, the shops, escalators and exits. **City map and fast travel** on it opens the map of the city.

The mall is open from 9:00 to 21:00. Crowds thin out from 18:00, and at closing time the shoppers go, the lights go down and shutters close the shops. The doors still open. From then on 13 guards on patrol attack anyone they notice: within 15 m in front of them, within 7 m if the player runs, or right next to them. Someone still inside at closing time gets a minute to leave first. By day they leave the player alone until somebody has complained about an attack, by the same chances as for the armed response below. A player who is knocked out by them wakes up outside. `CITY.combat` does the fighting.

* **Measured:** the lines, lengths and widths of the malls, the two courts, the round hall and the food court, read off the public indoor map and laid over the building's mapped outline.
* **From the mall's directory:** shop names and, for most of them, the level and the mall they are on. They are plain lettering, not logos.
* **From photos, by eye:** the brick piers, steel roof trusses, glass ridge, arched windows, tiled floors, railings and lamps. No photo or map is used as a picture in the game.
* **Estimated:** the exact order and width of the shops, the layout of the upper level and its openings, the positions of the escalators, and ceiling heights.
* **Placed by rule:** everything inside the shops, kiosks, benches, plants, tables, shoppers, guards and their rounds. A shop with no space behind it has a window only.
* **Left out:** the lower ground level, toilets and service passages.

To rebuild the Waterfront and the harbour outside, run `python tools/waterfront.py`, then `python tools/city.py waterfront port bowl railway join` and `python tools/rails.py`.

## Clifton, Camps Bay and Bakoven

From the top of Kloof Nek you can take Camps Bay Drive or Kloof Road down to the sea. There are 2,114 buildings and 44 km of streets from the same sources as the City Bowl, and the same rules fill in the rest. The beaches slope into the water. Palms are drawn only where the map records them, or where they were traced from above at Camps Bay Beach.

**Camps Bay Beach** was traced off aerial pictures (Esri) and off the map, and its fronts follow Street View of September 2026. All were looked at only, nothing is copied into the game:

* `tools/camps_bay.py` lays the ground of the two beach squares again: the sand out to the real waterline, up to 70 m further than the map has it, the red brick pavements on both sides of Victoria Road, the lawns, the playing field, the bowling green and the courts. It also writes the heights of the sand into `city/camps-bay.js`. Run it again after `tools/city.py camps`, then `tools/skyline.js`.
* `city/camps-bay.js` has the palms, each where it stands, the low bushes where the sand begins, sunshades, loungers, the volleyball court and the lifeguards' hut, and the buildings across the road: Place on the Bay, Tiger's Milk, the pink Cafe Caprice, the two-storey row from Mantra to Col'Cacchio, The Bay Hotel behind its white wall and gate, the round hall with the green roof, Paranga below The Marly, the separate fronts of The Promenade from Zenzero to Pick n Pay, and six buildings south of it that the map leaves out. The playing field is fenced all round, and the garden wall of the hotel runs from its north wing to the kiosk beside Paranga. There are far fewer trees than in Newlands, as in reality.
* `city/camps-beach.js` has the granite at both ends, the tidal pool with its walls, and the terrace above the sand.
* **Estimated:** heights in metres and the depth of balconies, everything behind the first row of buildings, the hotel seen from inside its garden, the heights of the beach and the depth of the pool, and the single rocks, which follow the outline and the grain of the real ones but not each stone. Restaurant names are the ones on the fronts in September 2026, in plain lettering; shops there change often.

**Strathmore Road** is the model of a residential street in Camps Bay. It is built plot by plot in `city/strathmore.js`, with the kit in `city/plots.js`, from Sedgemoor Road up to the turning place: garages and walls right on the pavement with the houses stepping up behind them on the mountain side, houses level with the street that fall away towards the sea on the other, balconies, stone and plastered walls, gates, drives, pools, palms and street trees. The road is narrower above Berkley Road, as the real one is. It was laid out by eye from aerial pictures and Street View of September 2026, which were looked at only, on the open building outlines of the map.

* **Estimated:** heights in metres, windows, everything behind the front of a house, the side and back walls, and plants in the gardens. The house of 88 to 118 m up the street is newer than the aerial pictures and follows Street View alone.
* A house on a slope has `stand`, the spot whose ground its floors are counted from. `decks`, `skins`, `stone` and `rail` are balconies, things lying against a wall, rubble walls and roof terraces.
* The streets round it still follow the general rules, but the houses above it have at most three storeys. Large blocks keep theirs.

**Stop streets** are everywhere by rule, in `city/stops.js`. Where a smaller street meets a bigger one without traffic lights or a circle, it gets a stop line, STOP on the road and a sign on its left kerb that the car can knock over. The street that goes straight on, is wider or is longer has right of way.

* About 3,650 stops of the wider city are mapped in OpenStreetMap. `tools/stops.py` writes them to `city/stops-data.js`, with the traffic lights and give way signs. At a crossing that has mapped stops they decide, and the rule only adds the street opposite. Everywhere else the rule guesses. Compared with the crossings that are mapped, it finds about 7 of 10 real stops, and 8 of 10 it places are real. It goes wrong mostly where two alike streets cross.
* An area that is added to the tables has its stops without further work.
* A street modelled by hand with its own stops lists them in `CITY.ownStops`, and nothing is drawn twice.
* `CITY.stopAt(x, z, heading)` gives the line that a driver is coming to, for the traffic.

## Foreshore

`city/foreshore.js` says what stands on the outlines of the Foreshore and the harbour, and is applied when their squares load. About 75 buildings are modelled by hand: the convention centre with its hotel and office slab, CTICC 2, Customs House, the Civic Centre and its bus station, Artscape, Media24, The Towers, Portside, the banks round Thibault Square and the hospital. Colours, shapes and heights follow aerial and street pictures, used only to model from. Heights are estimates, good to about 5 m. Smaller office blocks have the right height and colour range but a simpler front. Harbour warehouses become steel sheds with roller doors, and mapped storage tanks become tanks.

The Civic Centre carries two portraits, Desmond Tutu on the left and Nelson Mandela on the right, on the side that faces Nelson Mandela Boulevard, as in real life. The real ones, by Linsey Levendall and Dreamfuel Media, cover the windows of twelve storeys. `city/murals.js` draws its own simplified portraits in code, with both heads turned to the left as in the real pair; nothing is copied from the artwork or from photographs. Both are one mesh with one picture and can be seen from as far as the tower can. `CITY.murals.flag(...)` in the same file puts a South African flag on a wall. It is meant for the flats at the start of Kloof Street, which had one in 2017. The wall has been plain white since 2024.

A new row of `SITES` replaces an outline with any number of parts. A row of `LOOKS` keeps the outline and gives it a height and a front. Facade type 22 in `index.html` is glass in a frame, used for nearly all towers. In `tools/city.py`, `REST` sets the ground between streets and buildings.

## Queens Beach, Fresnaye and Bantry Bay

Victoria Road runs on round the coast from Clifton through Bantry Bay to Sea Point, so the map is one loop: over Kloof Nek and back along the sea. There are 1,853 buildings and 26 km of streets here, from the same sources. `SEAM` in `tools/city.py` is the line where these squares meet the first Sea Point tables, and `python tools/city.py join` cuts the older tables along it.

## Signal Hill Drive

The road over Signal Hill runs its whole 3.5 km from Kloof Nek past the kramat to the lookout above Sea Point. Its line, the buildings, the paths, the paragliding launch and the car parks are the mapped ones. The width, the centre line and the missing pavements follow aerial pictures. Which bays are taken is made up. The strip of mountain beside the road is the area `signal` in `tools/city.py`. An area listed in `WILD` there has no pavements, lamps or garden walls, and its car parks can be driven.

## Rivers

The Liesbeek and the smaller streams run in open channels below the ground, with grass banks or concrete walls and a bridge wherever a street or path crosses. You can drive through the ones with grass banks. Concrete channels have a low kerb that stops cars, and on foot you can climb in and out.

* **From records:** the courses and the places where they run underground, from [Overture Maps](https://overturemaps.org/) release 2026-12-16.0 (OpenStreetMap, ODbL).
* **Judged from pictures:** how wide and deep each stretch is and what its banks are made of. The 30 m height model is too coarse to show a small river, so `tools/rivers.py` also lets the ground along each course fall steadily downstream.
* **Paradise Park** in Newlands (`city/paradise-park.js`) is set out from street and aerial pictures: the gate, the fence, the weirs, the footbridge and the lawns. The positions of the playground pieces and benches are estimates.
* **The footbridge at the end of Thibault Avenue** (`city/thibault-bridge.js`) leads to the corner of Buchan and Bucksburn Road. The path is OpenStreetMap's. The size of the deck follows aerial pictures. The crash barrier, the signs and the guards' hut follow Street View of September 2026. Trees hide the railings there, so those are an estimate. `CITY.wayThrough` keeps the garden walls from closing the path.
* **Rails of footbridges** stand only beside the path. `across()` in `tools/rivers.py` leaves out what would stand across it.
* **The Company's Garden** and Government Avenue are in `city/garden.js`: paths, lawns, rose garden, vegetable beds, ponds, fountains, the Delville Wood memorial, statues, fences and gates. Their ground is made by `tools/garden.py` (`city/garden-ground.js`) from OpenStreetMap outlines and from beds and paving laid out from aerial pictures. `city/garden.js` cuts the garden out of the squares when they load, so the squares can be made again at any time. The ground is flat under each pond (`heights` in `city/start.js`), and hedges, low walls and fences follow it in short pieces, so none of them hangs in the air on the slope. Where the fences of the museum, Tuynhuys and Parliament run out of sight of the pictures, they are carried on by judgement until they meet a wall or a gate.
* **Grass, beds and the square by Botha** (`city/garden.js`): the ground under the trees is grass, `border` lays flower beds along the paths, and `TURF` turns the rough ground of the map round Parliament into lawn and paving. The fence, gate, guardhouse and flags on Plein Street follow a photograph; how long the fence is, is a guess.
* **Statues of the garden:** `tools/garden_statues.py` sculpts them with the soft solids of `tools/statues.py` and writes `city/garden-statues-data.js`; `city/garden-statues.js` places them. Rhodes, the two of Smuts, Queen Victoria and Botha follow photographs, which were only looked at. For Grey, Lukin and the two men with the horse on the war memorial no usable photograph was found, so their pose and dress are a guess from written descriptions. The child with the fish in the long pool and the lion on the wall fountain are made up too. Each one has a full shape for close by and a plain one for a distance, which is also what people climb on. `python tools/garden_statues.py rhodes` makes one again and leaves the rest.
* **Around the garden** (`city/parliament.js`): Parliament, Tuynhuys, De Goede Hoop, the National Library, the National Gallery, the Centre for the Book, the High Court, the two synagogues and the Holocaust Centre. Outlines are those of the map, roofs follow aerial pictures, fronts follow street pictures and photographs. Heights, sizes of the statues, small plants and the plan of Stalplein's paving are estimates. The drawing helpers come from `city/landmarks.js` (`CITY.mason`).

After a square of the city is built again, run `tools/rivers.py`, then `tools/city.py join`, then `tools/rails.py`.

## Cape Town Station

`city/station.js` draws the station and what belongs to it, and `city/parade.js` the ground around it. They replace the outlines from the map there when a square loads, through `CITY.local`.

* **The station:** the main hall with its glass and marble front on Adderley Street, the concourse with small shops, the platforms under concrete roofs with open sky between them, the folded roof, the offices and the office tower, the parcels halls and the shops under the edge of the deck on Strand Street.
* **The deck:** the market and the minibus taxi ranks stand on top of the platforms, 8.2 m up. On foot, two flights of stairs lead up from the concourse, and two bridges cross Strand Street, one to the Golden Acre and one with stairs to the bus station. The door at the Golden Acre end is closed. By car, the way up is Old Marine Drive, and an edge or a row of bollards holds the car everywhere else. The underside is 7.2 m above the tracks, with beams down to about 6.6 m, clear of the overhead wires.
* **Around it:** the forecourt, the bus station with its cream roofs on green posts, the parkade, the goods shed, and the Grand Parade with its market tents and the statue of King Edward VII.

Outlines come from Overture Maps and OpenStreetMap. Shapes and colours follow photographs on Wikimedia Commons and aerial pictures, which were only looked at: no picture is in the game. Heights are estimates, and so are the sides no photograph shows. The height model has the deck and the trains in it, so `city/station.js` sets the ground under the station level with the streets.

A deck that a file draws itself has `{own:true}` as the fifth entry of its row in `CITY.land.decks`: it can be driven and walked on, and the general code for raised roads leaves it out. `CITY.gridKit` has the building parts of `city/foreshore.js` for other files.

## The railway

The railway land between the city centre and Salt River is part of the map, from the platforms of Cape Town Station past Woodstock and Esplanade to Salt River and Observatory, and on to Mowbray, Rosebank, Rondebosch, Newlands, Claremont and Harfield Road. There are 197 km of tracks, 40 platforms and the footbridges with their stairs, from Overture and OpenStreetMap. `tools/rails.py` works out the rest and writes `city/rails.js`: the masts and beams for the overhead wires, the station deck, the heights of the footbridges and the route of each line. Run it after `tools/city.py join`.

`city/trains.js` draws it all and runs the trains. Trains on the Simon's Town, Northern and Central lines leave Cape Town every five minutes from 5:00 to 20:30, stop at each station on the way and leave the map at its edge. This is a timetable made for the game, not Metrorail's. The trains are drawn after the X'Trapolis Mega sets that run there: bare steel, light blue doors and a white front. One picture that `sidePaint` draws holds a side and a front, `carShape()` makes the three kinds of car, and `hulls` is what feet and hands meet. `CITY.liveWire` says whether a body touches something live (`JOLT` sets how hard it hits), and `hold()` keeps a train with the player on it at the last station. `node tools/check_trains.js` climbs, rides and touches the wire. They do not brake for anyone: they sound the horn and push a person or a car aside. South of Observatory the line has heights of its own, because it runs level where the ground does not: `tools/rails.py` finds the lowest smooth line above the ground that clears the N2 at Mowbray by 5.4 m. The N2 lies in a cutting there, which the height model is too coarse to show. `cuttings()` in `tools/city.py` lowers the ground along it by up to about 5 m, from heights judged by eye from aerial pictures, so the railway and Strubens Road cross over it nearly level with the streets around them. The end of Selborne Road stands on a wall beside it.

### Its fences

26 km of fence run along the line from the station to Newlands, with 60 ways in: where paths, drives and the stairs of footbridges cross it, and at mapped gates. Few of the real fences are mapped, so `tools/rail_fences.py` works out where they stand: 5.5 m from the outer tracks, closer where a street leaves less room, from house to house where houses stand against the line, and round the works at Salt River as a whole. It writes `city/rail-fences-data.js`. Run it after `tools/rails.py` or a change to streets or houses beside the line. `city/rail-fences.js` draws them, and takes away trees and parked cars that would stand in them.

What they look like was judged from Street View (2022 to 2026): grey steel palisade 2.1 m high most of the way, dark railings along Newmarket Street, wire netting in Rondebosch, a wall behind the rugby ground, and a hedge along Claremont Boulevard. Beside White Road there is no real fence, only a row of agaves with old posts, so plants stand there. The exact line and the ways in are estimates. Trains are left a gap where they leave the map. `LOOKS`, `WORKS` and `JOINS` at the top of the tool hold what was set by hand.

## Woodstock, Salt River and Observatory

The map goes on east from the city centre through Walmer Estate, University Estate, Woodstock and Salt River to Observatory and Groote Schuur Hospital. There are 8,027 buildings and 131 km of streets, from the same sources as the City Bowl. Of the buildings, 7,611 have a recorded number of storeys, and the rest are measured or estimated in the same way. Shopfronts follow Main Road, Victoria Road, Albert Road and Lower Main Road. The bridges of the N2 and the M3 are scenery.

Spencer Road in Salt River is modelled by hand in `city/spencer-road.js`, from Street View pictures of 2017, 2022 and 2026 and three aerial pictures. It has number 6 with its driveway and yard, the clinic, number 19, the park, and the paint, poles and fences of the street. Outlines were traced from the aerials, and heights and windows were measured from the street pictures. The backs of buildings that no picture shows are estimated, and so are the insides of the yards. At the bend the brick wall closes the lot up to the white gatehouse, and a fence stands between Foundry Road and the tracks. None of the pictures are in the game. The file changes the squares as they load, through `CITY.local`, so building the `city/woodstock` tables again leaves it in place. It finds the street in the table by name, and `HOMES` lists the outlines that replace buildings from the map.

The far mountains in `D` reach further east for this, from Terrain Tiles. Raise `HW` in both `tools/city.py` and `index.html` before going further.

## Mowbray, Rondebosch and Newlands

The map goes on south from Observatory along the Main Road: Mowbray, Rosebank, Rondebosch and Newlands down to the edge of Claremont, between the mountain and the Black River, with the University of Cape Town and the road up to Rhodes Memorial. There are about 11,500 buildings and 169 km of streets in the area `south` of `tools/city.py`.

* Overture has few of the houses in Newlands. The gaps are filled with footprints from [Google Open Buildings, version 3](https://sites.research.google/gr/open-buildings/) (CC BY 4.0), where Google is at least 65% sure (`UNMAPPED`, `SURE`). Everything else comes from the same sources as the City Bowl.
* The canopy map supplies tree candidates. The aerial and surface checks below decide which ones appear. In the leafy part of Newlands there is grass between the kerb and the garden walls (`LAWNS`).
* **Finsbury Avenue** is built plot by plot in `city/finsbury.js`: every house with its own roof, the walls, fences and gates as unbroken lines round each plot, garages, drives, pools, the small graveyard at Ravensberg Avenue, the stop signs, the poles with their wires and the street trees. It was traced by hand from aerial pictures and checked against Street View of September 2026. Windows, and what no picture shows, are estimated. The parts are drawn by the kit in `city/plots.js`, which explains how to list a street. A house takes `front` for its front doors, and the plots in `ELECTRIC` have an electric fence, which runs right round the plot, over gates and garages too. Hedges, creepers and beds are drawn as long bushes (`longBush` in `index.html`): one piece stands for a stretch of about eight single ones, without the leaves that nobody sees. Beds and shrubs keep off everything paved and off the way to gates and doors. `node tools/check_walls.js` checks that no wall on such a street ends in mid-air and that the road is clear.
* **Walls between buildings:** a wall against a lower neighbour is blank up to that neighbour's roof and has the building's own windows above it, if at least three storeys stand clear and the wall is at least 20 m wide (`clearAbove`, `CLEAR` and `BROAD` in `index.html`). Narrower end walls stay plain, unless the building would have no windows at all. `blind:true` in a building's `front` keeps its side walls bare, for a mural or where the real wall has no windows.
* **Front doors:** a door takes the place of one window, so the others stay in line with the storeys above. A wall with room for a single window gives half of itself to the door. `raise()` settles the place (`gate`) before it draws the walls, and `entrance()` in the facade shader draws the door set back in its surround.
* **Names on buildings:** `namePlace()` in `index.html` finds clear wall for the name, as near as it can to the place above the front door, and writes it smaller or in two lines where that is all there is room for. A small house with no clear wall gets no name.
* **Garden walls on ordinary streets** are laid out by rule in `city/walls.js`: neighbours join, corners close, a wall that stops goes back towards the house, and each opening gets a gate with a drive through it. There are no hedges as boundaries. Nothing grows in front of a gate or front door, and a porch roof is left off where it would cut through a wall. The same check runs for these in six suburbs.
* **Barmbeck Avenue** is the model of an ordinary leafy street, and nine avenues around it follow its rules. Two other manners are the small iron-roofed cottages of lower Newlands (Paterson Street, Kildare Road) and the tiled family homes of Claremont (Akkerdal Avenue, Midwood Avenue). They are built by `tools/homes.py`: what the data shows is used as it is, and only the holes in it are filled by rule. Known are the street, the outlines of the buildings, the height of each one (Google Open Buildings 2.5D Temporal, CC BY 4.0: one or two storeys, how steep the roof is), and the place, height and width of the trees along the street (canopy map). No open source shows the walls, hedges, gates, drives, front doors, roof shapes, colours, poles and wires there, so those are made up. Close neighbours don't get the same look while there is another to choose, and most homes get an electric fence, always round the whole plot (streets modelled on real ones, like Finsbury Avenue, only have them where they really are). The wires run on over gates and garages and round every corner, a wall between two homes has them once, and a plot that can't be closed has none. Hedges, ivy and flower beds follow the tree cover around each street, so Newlands comes out much greener than Claremont. `python3 tools/homes.py` puts the homes into the map squares in `city/south/` and lists the streets in `city/homes-data.js`; run it again after `tools/city.py`. `city/homes.js` draws them, and `node tools/check_walls.js` checks them. To build another street, add it to `STREETS`; to give a suburb its own look, add its manner to `MANNERS`. This is for ordinary streets of homes only: places of note, such as the shopping streets of the City Bowl and the Waterfront, are modelled on the real ones.
* **Newlands Avenue** has SACS, high school and junior school, with its fields, courts and pools, and the Imhoff Sports Complex, also known as the Westerford Sports Grounds (`city/newlands-avenue.js`). They are set out from aerial pictures and Street View by eye, with the outlines of the pitches from OpenStreetMap. Heights are estimates, and no pictures are copied in. `city/newlands-ground.js` levels the pitches, the pools and the forecourt of the BP, because the measured heights slope right across them. Run `node tools/skyline.js` after changing the buildings.
* **Newlands Cricket Ground** is in `city/newlands-cricket.js`: the level field with its mown squares, pitch, rope and boards, the ring of seats, the stands with their green roofs, the glass offices on the north side, the bank of oaks with the scoreboard along Campground Road, the big screen by the railway and the floodlights. Outlines of the stands are from OpenStreetMap (ODbL). Decks, seats, masts and boards were placed by eye from aerial pictures, and photographs on Wikimedia Commons and Street View were only looked at; no picture is copied in. Heights are estimates. The names on the boards and the scores are made up, with no brands. One can walk in at the gate beside the north pavilion, drive onto the field through it, and climb the steps between the seats. Run `node tools/skyline.js` after changing the buildings.
* `city/south-landmarks.js` has the Newlands rugby stadium and Mostert's Mill. Their outlines follow aerial pictures. Heights are estimates. It also levels the ground of the university's upper campus.
* **The University of Cape Town's upper campus** is in `city/uct.js`: the rugby fields of the Green Mile with their posts, lines, floodlights and concrete terraces, the steps up from Rugby Road, the Jammie Steps, the plaza on University Avenue, the Sarah Baartman (Jameson) Hall with its portico and colonnades, and about 25 stone buildings under tiled roofs. Outlines, lamps and floodlights are those of the map. Pitches, steps and plants were set out from aerial and street pictures. Heights, window rows and creepers are estimates. The concrete buildings, such as PD Hahn and the Sports Centre, keep the look of the rest of the city. The plinth on the lower steps is empty, as it has been since the statue of Rhodes was removed in 2015. The steps can be walked and driven: they are slopes in `deckCells`, like the ramps of the raised roads.
* **Rondebosch** (`city/rondebosch.js`): St Paul's church with its bell turret, the Cross of Sacrifice, the lychgate and the railings along Main Road; the Rondebosch Fountain on its island at Belmont Road, whose lantern is lit at night; and St Thomas's church on Camp Ground Road. Outlines are from the map, roofs follow aerial pictures, and fronts follow photographs and Street View of September and October 2026, which were only looked at. Heights are estimates, and so are the windows on sides that no picture shows. The file changes the squares as they load, through `CITY.local`, so the tables can be built again.
* **Main Road in Rondebosch** (`city/rondebosch-main.js`): the buildings from Rustenburg Square to south of Riverside Mall, on both sides, with their storeys, colours, windows, canopies, shops, garden walls, hedges and pavement trees: the pink flats of Rustenburg Square, the blue block, Rondebosch Court, the shops behind the pierced white screen, Fountain Rez and the blue glass corner of Riverside Mall. Read by eye off Street View of September 2026 (October 2024 in the south), which was only looked at. Heights are estimates, and names are plain lettering, never logos. Where a name could not be read, the board only says what kind of shop might be there.
* `city/rhodes.js` has Rhodes Memorial: the temple with its 28 columns, the 49 steps in five flights, the terrace, eight lions, the horseman and the bust, with the way up from the M3 and the car parks. The memorial can be reached by car and on foot. The link roads under the M3, the lane through the car park and the outlines of the temple, terrace and walls are from [Overture Maps](https://overturemaps.org/) release 2026-12-16.0 (OpenStreetMap, ODbL). Where the columns, flights and lions stand was read from aerial pictures, and the look of the stone and the inscriptions from photographs. Heights, the height of each step, the ground beside the steps (`GROUND`), the parked cars and the shrubs are estimates. Tall trees on the slope below the terrace are left out, to keep the view open. The file also opens the slope between the memorial and the university's upper campus, which the edge of the map used to leave out because it has no streets: it moves the edge, fills the hole in the mapped ground, and adds the jeep track (`TRACKS`) and the reservoir (`WATER`) from the same Overture release. The reservoir's level is an estimate.
* Shrubs and stones scattered on open slopes stay off tar, paving, paths and water: `CITY.paved` in `city/city.js` looks at the ground itself. Stonework built as a mesh has to be added to `CITY.clearing`.
* Nothing grows or stands in water. `CITY.wet(x, z, m)` in `city/city.js` tells whether there is a pool, pond or hard court within `m` metres; yard bushes, garden walls, stoeps and planted beds all ask it. Mapped pools stay where they are. The pools of streets modelled by hand or by rule count once `K.basins(list)` has been called for them.
* Signs, traffic lights, lampposts, poles and bus stops keep their places, and a tree that would swallow one moves up to 3 m or goes: `CITY.clearPosts` in `city/trees.js`. A street that adds its own trees to `data.trees` gets this for free. Trees drawn straight with `K.tree` do not.
* The bronzes there are sculpted by `tools/rhodes.py`, after what photographs show, into `city/rhodes-data.js` (run `python tools/rhodes.py`; it needs numpy, scikit-image and fast-simplification). The file is only fetched when the memorial comes into view, and all ten bronzes are one draw call. No photograph is copied into the game.
* No pictures from Google or Esri are in the game.
* The trains still leave the map at Observatory. A few side streets are narrowed or closed where the ramp of a bridge runs beside them, such as Durban Weg in Mowbray.

## Claremont

The map goes on from Newlands to the edge of Kenilworth: 41 km of streets and about 4,000 buildings in the area `claremont` of `tools/city.py`, from the same sources as the rest. `BESIDE` keeps its streets and buildings apart from those of the area `south`, which it touches.

* **Main Road** is built front by front in `city/claremont-main.js`, from Protea Road to the edge of the map: about 60 fronts, among them Montclare Place, Draper on Main, Cavendish Connect with its glass pyramid, the Werdmuller Centre and Stor-Age, the mosque of 1854, the Congregational church, St Saviour's with its lychgate, and the gate of Arderne Gardens. Storeys, colours, balconies, canopies and shop names follow Street View by eye, on both sides of the road. Buildings that need more than a front are drawn piece by piece in `city/claremont-blocks.js`, like the Blue Whistle with its veranda. Columns, canopies, awnings and signs measure the pavement and stay inside the kerb, and a column reaches up to what it carries. No pictures are copied in. Heights and depths are estimates, and shops change.
* Places on the road are given as metres south of Protea Road and metres to the side, west being positive (`P`, `spot`, `along`). `ROWS` has the fronts. The tables in `city/claremont` can be built again without losing any of this.
* **Arderne Gardens** has its paths and pond from the map. Its trees stand by rule round the lawns that aerial pictures show (`grove`), so each of them is an estimate.
* Cavendish Square is not in this file.
* The new eastbound side of Imam Haron Road is still being built, and its lane over the railway ends in the air on the map. Here it leaves the Stanhope Road bridge (`segments` in `tools/city.py`).

## Kenilworth, Wynberg, Plumstead and Diep River

The map goes on along the Main Road and the railway to the southern shore of the island, just past Diep River. There are three areas in `tools/city.py`, `kenilworth`, `wynberg` and `plumstead` (which holds Diep River and Bergvliet too), from the same sources as the rest. `tools/ISLAND_AREAS.md` says who owns which border.

* **The edges.** East of the M5 there is only beach, and the south ends in a beach too. `ashore` in `tools/city.py` takes away every piece of street that would cross the shore, back to its last corner, so that no road runs into the sea.
* **Trains** go as far as Diep River and turn back there. `TURNS` in `tools/rails.py` gives the platform where they do.
* The ground of each area is levelled under streets and buildings in `city/<area>-land.js`, made by `tools/area_land.py`, which also holds the bridges.
* Streets, footprints, shops and petrol stations are where the map data has them. Fronts, colours and gardens are made up, except at places that have a file of their own.

## People

Twelve bodies walk, jog, stand, sit and lie down. All are skinned to the 15 joints in `h.q`, so the walk, the resting poses and the ragdoll drive the same mesh. Each person gets their own clothes and hair colours, and distant people use lighter meshes. `restPerson(x,z,r,kind)` places someone sitting or lying. A crash starts from the pose they are in, and the Golf's bumper, sills and wheels keep pushing bodies already on the ground. In a limp body the trunk, head, arms and legs have thickness (`RAG_PARTS`, measured from each mesh) and can't pass through each other, and knees and hips only bend as far as they go (`solidRag`).

`tools/people` holds the scripts that made the `PEOPLE_PACK` block. They need NumPy, SciPy, Pillow, Blender 4 and the `data` folder of MakeHuman 1.1.1. Run `build.py <data> out`, then `blender -b -P lod.py -- out <names from cast.py>`, then `pack.py`, all from that folder with an empty `out` in it.

## Trees

The `TREES` table in `index.html` and the trees in each city square are candidates. They come from mapped trees and [Canopy Height Maps v2](https://registry.opendata.aws/dataforgood-fb-forestsv2/) (Meta and World Resources Institute, 2026, CC BY 4.0, source imagery © 2016 Vantor). A canopy peak by itself does not place a tree in the game.

`tools/tree_sites.py` checks candidate locations against [Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) and the actual ground triangles. It checks for a green crown with local variation, rejects trees on hard surfaces, sports fields, paths and walls, then separates overlapping crowns. It keeps a list of positions in `city/tree-sites.js`. Only those positions are eligible for the generated scenery and collision geometry. The hand-modelled streets add their own trees from the references described above.

The photo check is automatic and imperfect. Shadows, shrubs and overhanging crowns can confuse it, and the photos do not identify exact trunks or species. Westerford High School’s two courts have a manual check against closer aerial imagery. Only two separated crowns in the southern court are retained.

* **Beach Road and the promenade lawns:** palm or leafy was checked tree by tree against satellite pictures, with street pictures at a few points, and is kept in `tools/beach_trees.json`. Most are palms, with low dark evergreens between them. Fourteen mapped trees that the pictures no longer show are left out.
* **Kinds elsewhere:** palms stand only where they are mapped as palms. Bluegums on Signal Hill, Main Road and Helen Suzman Boulevard, the big street trees of Glengariff Road and the dark evergreens around the common follow street pictures of those places. Generic street trees use London plane and wild olive forms. Distant gardens use simpler silhouettes.
* **Estimates:** the species of the dark evergreens and street trees, the height of palms, and single trees inside a dense grove.

* **What grows where:** the canopy map gives a place, a height and a width, but no kind. Of two crowns that grow into each other only the larger stays (`APART` in `city/trees.js`), and 55% to 85% of the trees without a mapped kind, by area (`SHARE`), become stone pines, bluegums, or low wild olives and milkwoods that lean away from the south-easter. Which tree becomes what is an estimate. Newlands, Finsbury, Barmbeck and Government Avenue keep their own trees (`OWN`). In Sea Point and Green Point this changes only the generic street and garden trees. The palms, the bluegums, the dark evergreens, the rows on Main Road and the trees of Glengariff Road (`GLENGARIFF` in `index.html`) stay as they were checked. Along Philip Kgosana Drive and in the wood beside Crassula Avenue stand tall pines and bluegums, going by aerial pictures.
* **Bushes:** the loose bushes along house fronts and garden walls are made up. `CITY.bushStays` in `city/trees.js` keeps 35% to 70% of them, more where trees cover more of the ground. Hand-built streets place their own and are not thinned. On the mountain the share of shrubs and stones is in `plantScrub`.
* **The mountain:** `city/mountain.js` changes the trees on the open slopes as the squares load, so the squares can be built again. Signal Hill Drive and Kloof Road follow Street View (September 2026 and August 2022): tall pines with bare trunks and flat tops, bluegums where the Lion's Head path starts, and low bushes where the canopy map measures less than 6.5 m. The belts behind Fresnaye and Clifton are close rows of bluegums, going by aerial pictures. At Kloof Nek, above Bo-Kaap, in Van Riebeeck Park and below Rhodes Memorial the pines are partly a guess. Crowns that the canopy map splits are joined into one, which leaves about 8,600 fewer trees, and some trees that stood on open ground on Signal Hill are gone. Outlines are in `WOODS`. Trees within 14 m of a building stay as they are.

To rebuild the Sea Point and Green Point candidates, run `python tools/trees.py` with the same packages as Green Point. After rebuilding candidates or city squares, run `python tools/tree_sites.py /path/to/aerial-tiles` with NumPy, SciPy, Pillow and Shapely 2. Supply local Web Mercator RGB tiles at zoom 17 named `17_X_Y.jpg`, 256 pixels square. Add `--only port waterfront` to check just those districts and leave the rest of the list as it is. The game does not download or include the aerial images.

## Car parks

98 car parks in Sea Point, Mouille Point and Green Point come from the `PARKING` table in `index.html`, made by `tools/parking.py`.

* **From records:** 78 outlines are from Overture Maps release 2026-12-16.0 (OpenStreetMap, ODbL), and 13 more are single bays recorded there without a car park around them. Where the map records single bays, those are used.
* **Read off aerial photos:** seven car parks the map does not have, including the one on Beach Road in Mouille Point, and the rows at the athletics stadium and the Mouille Point hotel. These were traced by eye from Esri World Imagery and are listed under `TRACED` in the tool.
* **Worked out:** all other bays are laid out by rule inside the outline. Where a capacity is recorded, most come close to it, but some do not.
* **Left out:** multi-storey and underground parking, car parks the game has buildings on, and the wooded end of the Green Point common.
* Parked cars are placed by rule. The big car parks near the stadium are mostly empty.

## Credits

[Three.js](https://threejs.org/) renders the scene. The tyre sounds are cut from recordings on Freesound, each marked Creative Commons 0 on its own page: [car park skiding corner.wav](https://freesound.org/s/178889/) by martian for fast bends, and for hard braking [car screech](https://freesound.org/s/233557/) and [car screech 2](https://freesound.org/s/233558/) by waveplaySFX, handbrake turns in a [Volvo](https://freesound.org/s/76804/), [again](https://freesound.org/s/76806/), and a [Nissan](https://freesound.org/s/71741/) by audible-edge, [Old Auto Tire Skids](https://freesound.org/s/481677/) and [Old Auto In and Skid to Stop](https://freesound.org/s/481692/) by craigsmith, and [Tires Squeaking](https://freesound.org/s/104026/) by RutgerMuller. The gravel is [a car on a dirt road](https://freesound.org/s/685230/) by felix.blume. The splashes of feet in water are cut from [40 CC0 water / splash / slime SFX](https://opengameart.org/content/40-cc0-water-splash-slime-sfx) by rubberduck, Creative Commons 0, and the footsteps and wheels on grass and grit from [Impact Sounds](https://kenney.nl/assets/impact-sounds) by Kenney, Creative Commons 0. What is knocked over sounds like recordings that are also CC0: [Metal clang sounds](https://opengameart.org/content/metal-clang-sounds) by bart, [100 CC0 metal and wood SFX](https://opengameart.org/content/100-cc0-metal-and-wood-sfx) by rubberduck, and Impact Sounds and RPG Audio by [Kenney](https://kenney.nl). [Poly Haven](https://polyhaven.com/) supplied CC0 material scans and the Kloofendal sky. The driving model draws on [vltansky/zp](https://github.com/vltansky/zp), including its steering spring and slip response. The people are built from [MakeHuman](https://static.makehumancommunity.org/about/license.html) bodies, clothes, hair and skins, which the project shares under CC0.

One-way street directions, used for moving traffic and parked cars, come from OpenStreetMap through `tools/one_way.py`.

MyCiTi stops: Overture Maps release 2026-12-16.0 (OpenStreetMap, ODbL). The streets of the MyCiTi routes were read from the City of Cape Town's "MyCiTi Bus Routes" map and listed by hand.

Lion's Head uses the Copernicus DEM: © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018, provided under COPERNICUS by the European Union and ESA; all rights reserved. Its colours contain modified Copernicus Sentinel data 2022-2024.
