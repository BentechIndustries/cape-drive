// What the maps and the street names need to know of the harbour, wherever the player is. city/harbour.js, which builds it,
// may come much later on an iPhone, see CITY.part in city/start.js.
CITY.water=[HARBOUR.dock,HARBOUR.sturrock,...HARBOUR.chart] // the street maps paint these as water. Not in pools, because footbridges cross them
{let city=CITY.district;CITY.district=(x,z)=>inside(x,z,HARBOUR.zone)?(x>3690?'Port of Cape Town':'V&A Waterfront'):city?.(x,z)}
// Outlines of the buildings that the map data leaves out, because city/harbour.js and city/silo.js draw them by hand
{let round=(x,z,a,b,n,turn=0)=>Array.from({length:n},(_,i)=>[x+a*sin(i*2*PI/n+turn),z+b*cos(i*2*PI/n+turn)]),silo=([a,b])=>[3479.1+a*.9949+b*.1011,-856.4-a*.1011+b*.9949]
CITY.footprints=[round(3433.8,-1056,4.55,4.55,8,PI/8+.1), // the Clock Tower
 [[-11.6,-.6],[0,-.6],[0,-.8],[19.8,-.8],[19.8,0],[61.3,0],[61.3,30.6],[19.8,30.6],[19.8,31.4],[14,31.4],[14,37.6],[-11.6,37.6]].map(silo), // the Silo Hotel and Zeitz MOCAA, with the track shed
 round(3446.5,-832.8,7.8,7.1,24)]} // the pavilion
