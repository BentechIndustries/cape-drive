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

* Ground between the shore and the first stored contours, at about 18 m, is a smooth surface fitted between the two. Side streets climb from the sea, but exact gradients are estimates. Collisions and driving physics still work on a flat plane.
* Storeys without a record, façades, balconies, colours and roofs follow from footprint size, building tag, and distance to the sea or a shopping street.
* 502 buildings on blocks with mapped streets but no footprints are invented. They carry the type `guess` in the `B` table.
* Shop names are invented. Garden walls, parked cars, side street trees, side street lamps, road markings and crossings are placed by rule.
* The rhino installation uses a mapped location and estimated viewing geometry. The pieces, gym equipment and plantings are interpretations of references.

**Next accuracy pass:** import current footprints and heights from Overture Maps or Cape Town's open data, use elevation below 18 m, and compare each Beach Road block with dated street photos.

## People

Twelve bodies walk, jog, stand, sit and lie down. All are skinned to the 15 joints in `h.q`, so the walk, the resting poses and the ragdoll drive the same mesh. Each person gets their own clothes and hair colours, and distant people use lighter meshes. `restPerson(x,z,r,kind)` places someone sitting or lying. A crash starts from the pose they are in, and the Golf's bumper, sills and wheels keep pushing bodies already on the ground.

`tools/people` holds the scripts that made the `PEOPLE_PACK` block. They need NumPy, SciPy, Pillow, Blender 4 and the `data` folder of MakeHuman 1.1.1. Run `build.py <data> out`, then `blender -b -P lod.py -- out <names from cast.py>`, then `pack.py`, all from that folder with an empty `out` in it.

## Credits

[Three.js](https://threejs.org/) renders the scene. [Poly Haven](https://polyhaven.com/) supplied CC0 material scans and the Kloofendal sky. The driving model draws on [vltansky/zp](https://github.com/vltansky/zp), including its steering spring and slip response. The people are built from [MakeHuman](https://static.makehumancommunity.org/about/license.html) bodies, clothes, hair and skins, which the project shares under CC0.
