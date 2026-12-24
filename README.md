# Cape Drive

[Play the Sea Point prototype](https://cape-drive-seapoint-playtest.frostyjoy65536.chatgpt.site)

Open `index.html` in a modern browser with WebGL enabled. The game includes the map, Three.js, textures and audio effects in one file. No build or API keys are required. The main game code is in the second script block.

## Controls

| Key | Driving | Walking |
| --- | --- | --- |
| WASD | Drive | Move |
| Shift | Nitro | Run |
| Space | Handbrake | Jump |
| E | Exit | Enter the nearby Golf |
| Mouse | Look around | Look around |
| G | Horn | |
| C | Change camera | |
| M | Map | Map |
| P | Pause and visit landmarks | Pause and visit landmarks |

On the map, drag to move and scroll or pinch to zoom. The game waits while it is open. Clicking the small round map opens it too.

## On foot

Anything solid that is drawn can be stood on and climbed: cars, walls, fences, balconies, roofs and rocks.

* **Vault or pull up:** run at something and press Space. Your hands take hold of its real edge.
* **Climb a wall:** W + Space at the wall, then W and S for up and down, A and D for sideways. Space leaps off. Balconies and canopies in the way are climbed round.
* **Run along a wall:** sprint beside it, then jump. Space leaps off.
* **Punch:** F, or click once the mouse is captured.

Collision on foot reads the triangles of the building cells and instanced batches, so new buildings and objects placed that way are climbable without extra work. The code sits in its own scope, `onfoot`. The car still collides with the flat outlines.

## Graphics

The pause menu has three levels. **Low** draws the scene directly. **Standard** adds contact shading, sea haze, bloom and a film curve. **High** adds sharper shadows, a longer view and full display resolution. On a slow machine the game steps down one level by itself, unless you have picked a level.

## Map accuracy

The map uses metres east and south of 18.385° E, 33.916° S. You can drive from the promenade up to High Level Road. Where the records are silent, the game guesses.

**From records**

* [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) supplied streets and their names, paths, 961 building footprints with their tags, coastal outlines, pools and gym pads under the ODbL. Some building footprints were trimmed to keep paths clear.
* 79 of those 961 footprints have a stored storey count. Stored counts include manually assigned values. Several footprints may belong to one building.
* [Cape Town's 2019 ground level contours](https://www.arcgis.com/home/item.html?id=bbd5614ce9154e649265dae5e9d26018) supplement [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) around Signal Hill.
* The sun stands where it does over Sea Point at about 17:15 on a December afternoon.

**Worked out or guessed**

* Ground between the shore and the first stored contours, at about 18 m, is a smooth surface fitted between the two. Side streets climb from the sea, but exact gradients are estimates. Driving and the car's collisions still work on a flat plane.
* Storeys without a record, façades, balconies, colours and roofs follow from footprint size, building tag, and distance to the sea or a shopping street.
* 502 buildings on blocks with mapped streets but no footprints are invented. They carry the type `guess` in the `B` table.
* Shop names are invented. Garden walls, parked cars, side street trees, side street lamps, road markings and crossings are placed by rule.
* The rhino installation uses a mapped location and estimated viewing geometry. The pieces, gym equipment and plantings are interpretations of references.

**Next accuracy pass:** import current footprints and heights from Overture Maps or Cape Town's open data, use elevation below 18 m, and compare each Beach Road block with dated street photos.

## Credits

[Three.js](https://threejs.org/) renders the scene. [Poly Haven](https://polyhaven.com/) supplied CC0 material scans and the Kloofendal sky. The driving model draws on [vltansky/zp](https://github.com/vltansky/zp), including its steering spring and slip response.
