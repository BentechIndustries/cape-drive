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

The map uses metres east and south of 18.385° E, 33.916° S. You can drive from the Sea Point promenade up to High Level Road, and on through Three Anchor Bay, Mouille Point and Green Point to Granger Bay, Portswood Road and Ocean View Drive. Where the records are silent, the game guesses.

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

## Green Point

Everything past Three Anchor Bay comes from the `GP` table in `index.html`, made by `tools/green_point.py`. The game cuts the Sea Point tables along a seam and fills the other side from `GP`.

* Streets, paths, building outlines, parks, courts, trees and shore: [Overture Maps](https://overturemaps.org/) release 2026-12-16.0, mostly OpenStreetMap, under the ODbL. There are 1,880 mapped buildings in it, including ones with courtyards, and no invented ones.
* Storeys: 88 buildings have a recorded count. For 1,572 more, the count is worked out from the 2023 height in [Google Open Buildings 2.5D Temporal](https://sites.research.google/gr/open-buildings/temporal/) (CC BY 4.0). Against buildings with a recorded count, that is within one storey about 60% of the time, so treat single buildings as approximate. The other 220 are estimated by rule, as in Sea Point.
* Façades, colours, roofs, shop names, parked cars and lamps are placed by rule, as in Sea Point.
* Cape Town Stadium and Green Point Lighthouse stand on their mapped outlines. Their shapes are modelled by hand from general knowledge, not from plans.
* The ground on the common, between the shore and Main Road, is a smooth surface like the lower part of Sea Point. Exact heights are estimates.

To rebuild the table, run `pip install pyarrow shapely numpy rasterio`, then `python tools/green_point.py`. It also needs Node.

## Credits

[Three.js](https://threejs.org/) renders the scene. [Poly Haven](https://polyhaven.com/) supplied CC0 material scans and the Kloofendal sky. The driving model draws on [vltansky/zp](https://github.com/vltansky/zp), including its steering spring and slip response.

## Car parks

98 car parks in Sea Point, Mouille Point and Green Point come from the `PARKING` table in `index.html`, made by `tools/parking.py`.

* **From records:** 78 outlines are from Overture Maps release 2026-12-16.0 (OpenStreetMap, ODbL), and 13 more are single bays recorded there without a car park around them. Where the map records single bays, those are used.
* **Read off aerial photos:** seven car parks the map does not have, including the one on Beach Road in Mouille Point, and the rows at the athletics stadium and the Mouille Point hotel. These were traced by eye from Esri World Imagery and are listed under `TRACED` in the tool.
* **Worked out:** all other bays are laid out by rule inside the outline. Where a capacity is recorded, most come close to it, but some do not.
* **Left out:** multi-storey and underground parking, car parks the game has buildings on, and the wooded end of the Green Point common.
* Parked cars are placed by rule. The big car parks near the stadium are mostly empty.
