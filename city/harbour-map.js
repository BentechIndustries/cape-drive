// What the maps and the street names need to know of the harbour, wherever the player is. city/harbour.js, which builds it,
// may come much later on an iPhone, see CITY.part in city/start.js.
CITY.water=[HARBOUR.dock,HARBOUR.sturrock,...HARBOUR.chart] // the street maps paint these as water. Not in pools, because footbridges cross them
{let city=CITY.district;CITY.district=(x,z)=>inside(x,z,HARBOUR.zone)?(x>3690?'Port of Cape Town':'V&A Waterfront'):city?.(x,z)}
// Outlines of buildings drawn by hand that the map data leaves out (SKIP in tools/city.py), for the maps
{let at=(a,b)=>[3479.1+.9949*a+.1011*b,-856.4-.1011*a+.9949*b],ring=(x,z,r,s,n,turn=0)=>Array.from({length:n},(_,i)=>{let a=i*2*PI/n+turn;return [x+r*sin(a),z+s*cos(a)]})
CITY.footprints=[ring(3433.8,-1056,4.55,4.55,8,PI/8+.1), // the Clock Tower
 [[-11.6,-.6],[0,-.6],[0,-.8],[19.8,-.8],[19.8,0],[61.3,0],[61.3,30.6],[19.8,30.6],[19.8,31.4],[14,31.4],[14,37.6],[-11.6,37.6]].map(q=>at(...q)), // the Silo Hotel with its track shed, and Zeitz MOCAA
 ring(3446.5,-832.8,7.8,7.1,24)]} // the round pavilion beside them
