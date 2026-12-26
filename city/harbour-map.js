// What the maps and the street names need to know of the harbour, wherever the player is. city/harbour.js, which builds it,
// may come much later on an iPhone, see CITY.part in city/start.js.
CITY.water=[HARBOUR.dock,HARBOUR.sturrock,...HARBOUR.chart] // the street maps paint these as water. Not in pools, because footbridges cross them
{let city=CITY.district;CITY.district=(x,z)=>inside(x,z,HARBOUR.zone)?(x>3690?'Port of Cape Town':'V&A Waterfront'):city?.(x,z)}
// Outlines of buildings drawn by hand that the map data leaves out (SKIP in tools/city.py), for the maps
{let at=(a,b)=>[3479.1+.9949*a+.1011*b,-856.4-.1011*a+.9949*b],ring=(x,z,r,s,n,turn=0)=>Array.from({length:n},(_,i)=>{let a=i*2*PI/n+turn;return [x+r*sin(a),z+s*cos(a)]})
CITY.footprints=[ring(3433.8,-1056,4.55,4.55,8,PI/8+.1), // the Clock Tower
 [[-10.9,2],[.4,2],[.4,-.1],[18,-.1],[18,1],[21.2,1],[21.2,-.35],[61.3,-.35],[61.3,33.4],[21.2,33.4],[21.2,32],[18,32],[18,35.2],[9.3,35.2],[9.3,47.3],[-10.9,47.3]].map(q=>at(...q)), // the Silo Hotel with its track shed, and Zeitz MOCAA
 [[3492.1,-858.3],[3494,-869.5],[3496.3,-879.5],[3500.5,-878.5],[3499,-871.5],[3496.2,-858.5]], // the shed over the old platform
 [[3338.2,-754],[3347,-759.6],[3367,-728.8],[3358.2,-723.2]],[[3362.4,-721.9],[3368.8,-725.3],[3382.8,-699.3],[3376.4,-695.9]], // workshops beside the repair yard
 ring(3446.8,-824.7,7.4,7.4,24)]} // the round pavilion beside them
