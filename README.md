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
| M | Aerial view | Aerial view |
| P | Pause and visit landmarks | Pause and visit landmarks |

## Graphics

The pause menu has three levels. **Low** draws the scene directly. **Standard** adds contact shading, sea haze, bloom and a film curve. **High** adds sharper shadows, a longer view and full display resolution. On a slow machine the game steps down one level by itself, unless you have picked a level.

## Map accuracy

The map uses metres east and south of 18.385° E, 33.916° S. You can drive from the promenade up to High Level Road. Where the records are silent, the game guesses.

**From records**

* [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) supplied streets and their names, paths, 961 building footprints with their tags, coastal outlines, pools and gym pads under the ODbL. Some building footprints were trimmed to keep paths clear.
* [Overture Maps](https://overturemaps.org/) release 2026-12-16 (OpenStreetMap, Google Open Buildings and Microsoft footprints) supplied another 888 outlines the first import missed, plus six parks and the grounds of schools and building sites. They are in the `SEA_POINT` table. 33 of the 888 have a recorded storey count. Blocks with a courtyard are cut into pieces, because the game draws outlines without holes.
* Sports courts use recorded positions and sizes. Their colours and markings follow aerial photos.
* 79 of the first 961 footprints have a stored storey count. Stored counts include manually assigned values. Several footprints may belong to one building.
* [Cape Town's 2019 ground level contours](https://www.arcgis.com/home/item.html?id=bbd5614ce9154e649265dae5e9d26018) supplement [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) around Signal Hill.
* The sun stands where it does over Sea Point at about 17:15 on a December afternoon.

**Worked out or guessed**

* Ground between the shore and the first stored contours, at about 18 m, is a smooth surface fitted between the two. Side streets climb from the sea, but exact gradients are estimates. Collisions and driving physics still work on a flat plane.
* Storeys without a record, façades, balconies, colours and roofs follow from footprint size, building tag, and distance to the sea or a shopping street.
* 8 buildings on blocks with mapped streets but no footprints are invented. They carry the type `guess` in the `B` table. None are placed in parks, school grounds or building sites.
* Shop names are invented. Garden walls, parked cars, side street trees, side street lamps, road markings and crossings are placed by rule.
* The rhino installation uses a mapped location and estimated viewing geometry. The pieces, gym equipment and plantings are interpretations of references.

**Next accuracy pass:** import building heights from Cape Town's open data, use elevation below 18 m, and compare each Beach Road block with dated street photos.

## Credits

[Three.js](https://threejs.org/) renders the scene. [Poly Haven](https://polyhaven.com/) supplied CC0 material scans and the Kloofendal sky. The driving model draws on [vltansky/zp](https://github.com/vltansky/zp), including its steering spring and slip response.
