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

## Living city

Choose Settings & controls before starting or press P during play. Set the starting hour, freeze time or choose a 3, 12 or 30 minute day. Engine and ambience have independent volume controls. The GTI uses a crossfaded Web Audio loop with gear-dependent pitch. Surf follows distance to the promenade.

Traffic uses two left-side routes on Beach Road. Cars queue at three timed intersections and recycle at route ends. Side streets have no automated traffic.

For profiling, enable Frame monitor. Compare the same stretch of Beach Road with traffic on and off after shader warmup. The display shows FPS, 95th percentile frame time over up to 120 frames and active quality.

## Graphics

The pause menu has three levels. **Low** draws the scene directly. **Standard** adds contact shading, sea haze, bloom and a film curve. **High** adds sharper shadows, a longer view and full display resolution. On a slow machine the game steps down one level by itself, unless you have picked a level.

## Map accuracy

The map uses metres east and south of 18.385° E, 33.916° S. You can drive from the promenade up to High Level Road. Where the records are silent, the game guesses.

**From records**

* [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) supplied streets and their names, paths, 961 building footprints with their tags, coastal outlines, pools and gym pads under the ODbL. Some building footprints were trimmed to keep paths clear.
* 79 of those 961 footprints have a stored storey count. Stored counts include manually assigned values. Several footprints may belong to one building.
* [Cape Town's 2019 ground level contours](https://www.arcgis.com/home/item.html?id=bbd5614ce9154e649265dae5e9d26018) supplement [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) around Signal Hill.
* The accelerated sky follows an approximate east-to-west arc with sunset over the Atlantic at 18:00 game time.

**Worked out or guessed**

* Ground between the shore and the first stored contours, at about 18 m, is a smooth surface fitted between the two. Side streets climb from the sea, but exact gradients are estimates. Collisions and driving physics still work on a flat plane.
* Storeys without a record, façades, balconies, colours and roofs follow from footprint size, building tag, and distance to the sea or a shopping street.
* 502 buildings on blocks with mapped streets but no footprints are invented. They carry the type `guess` in the `B` table.
* Shop names are invented. Garden walls, parked cars, side street trees, side street lamps, road markings and crossings are placed by rule.
* The rhino installation uses a mapped location and estimated viewing geometry. The pieces, gym equipment and plantings are interpretations of references.

**Next accuracy pass:** import current footprints and heights from Overture Maps or Cape Town's open data, use elevation below 18 m, and compare each Beach Road block with dated street photos.

## Credits

[Three.js](https://threejs.org/) renders the scene. [Poly Haven](https://polyhaven.com/) supplied CC0 material scans and the Kloofendal sky. The driving model draws on [vltansky/zp](https://github.com/vltansky/zp), including its steering spring and slip response.
