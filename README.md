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

## Map accuracy

The map uses metres east and south of 18.385° E, 33.916° S. It covers a coastal strip of Sea Point and includes scenery outside the barriers.

* [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) supplied road and path lines, building footprints, coastal outlines, pools and gym pads under the ODbL. Street widths, pavement buffers and furniture are partly inferred. Some building footprints were trimmed to keep paths clear.
* Of 961 rendered building sections including background scenery, 79 have a stored floor count. Within 45 metres of Beach Road the figure is 37 of 89. Stored counts include manually assigned values. Remaining heights and most façades are procedural. Several sections may belong to one building.
* [Cape Town's 2019 ground level contours](https://www.arcgis.com/home/item.html?id=bbd5614ce9154e649265dae5e9d26018) supplement [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) around Signal Hill. The two-metre interval describes elevation between contours. The terrain mesh is coarser. The playable ground is flat, so actual street gradients are missing.
* The rhino installation uses a mapped location and estimated viewing geometry. The pieces, gym equipment and plantings are interpretations of references.
* For the next accuracy pass, compare each Beach Road block with dated street photos, match roof elevations against ground levels and verify entrances, kerbs and crossing positions.

## Credits

[Three.js](https://threejs.org/) renders the scene. [Poly Haven](https://polyhaven.com/) supplied CC0 material scans and the Kloofendal sky. The driving model draws on [vltansky/zp](https://github.com/vltansky/zp), including its steering spring and slip response.
