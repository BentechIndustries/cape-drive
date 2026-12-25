// What the maps and the street names need to know of the harbour, wherever the player is. city/harbour.js, which builds it,
// may come much later on an iPhone, see CITY.part in city/start.js.
CITY.water=[HARBOUR.dock,HARBOUR.sturrock,...HARBOUR.chart] // the street maps paint these as water. Not in pools, because footbridges cross them
{let city=CITY.district;CITY.district=(x,z)=>inside(x,z,HARBOUR.zone)?(x>3690?'Port of Cape Town':'V&A Waterfront'):city?.(x,z)}
