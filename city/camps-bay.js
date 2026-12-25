'use strict';
// Camps Bay Beach: the shape of the beach, the palms along the promenade, and the hotels and restaurants across Victoria Road.
// Read by eye off aerial pictures (looked at only, none are in the game) and off the map. No street pictures were to hand, so
// the fronts, storeys and colours of the buildings are estimates. Names are plain lettering, never logos.
// The ground of the two squares is laid by tools/camps_bay.py; the rocks and the tidal pool are in city/camps-beach.js.
(()=>{
const {grid,at3,face,box_,turned,hip,flat,around,strip,ledge,words,level}=CITY.mason
const WHITE=0xf4f3ee,CREAM=0xeae4d6,SHEET=0xa7abab,GREEN=0x55705c,WOOD=0x9a7650,STEEL=0x5b6266

// ---------------------------------------------------------------- the lie of the land
// where the sea meets the sand in the middle of the tide, north to south. The map's own line lies up to 70 m further inland
const SHORE=[[-700,3530],[-688,3547],[-674,3556],[-667,3585],[-663,3610],[-663,3650],[-665,3700],[-669,3740],[-681,3780],[-694,3810],[-711,3850],[-727,3890],[-744,3920],[-763,3950],[-788,3985],[-819,4015],[-849,4040],[-879,4058],[-908,4068]]
CITY.campsBay={shore:SHORE}
CITY.edits.push(()=>{
 let swap=(line,from,to,run)=>{let near=q=>{let best=0,d=1e9;line.forEach((e,i)=>{let l=Math.hypot(e[0]-q[0],e[1]-q[1]);if(l<d){d=l;best=i}});return d<12?best:-1},i=near(from),j=near(to);if(i>=0&&j>=0)i<j?line.splice(i+1,j-i-1,...run):line.splice(j+1,i-j-1,...[...run].reverse())}
 swap(CITY.land.edge,[-649,3511.6],[-906.3,4124.5],[[-652,3530],[-660,3546],...SHORE.slice(3),[-912,4085],[-914,4108]])
 swap(CITY.land.coast,[-706.8,3515.1],[-934.4,4085.8],SHORE.map(([x,z])=>[x+3,z-1]))})
// The sea is turquoise over the sand: this line is painted wide and soft into the map of the shallows, see index.html
CITY.shallows=(CITY.shallows||[]);CITY.shallows.push(SHORE.slice(3))
// Heights on the 14 m grid as rows of [z, x, heights...], made by tools/camps_bay.py: a beach that rises evenly from the water
const LAND=[[3534,-930,-19.4,-18.4,-17.4,-16.4,-15.5,-14.5,-13.5,-12.5,-11.6,-10.6,-9.6,-8.7,-7.8,-6.8,-5.93,-5.02,-4.12,-3.41,-2.84,-2.48,-2.29],[3548,-930,-19.5,-18.5,-17.5,-16.6,-15.6,-14.6,-13.7,-12.7,-11.8,-10.9,-9.9,-9.0,-8.1,-7.2,-6.3,-5.49,-4.69,-3.89,-3.39,-2.98,-2.45,-2.15],[3562,-930,-19.6,-18.7,-17.7,-16.8,-15.8,-14.9,-14.0,-13.0,-12.1,-11.2,-10.3,-9.4,-8.5,-7.7,-6.9,-6.1,-5.26,-4.65,-3.99,-3.2,-2.52,-2.22],[3576,-930,-19.9,-18.9,-18.0,-17.1,-16.1,-15.2,-14.3,-13.4,-12.5,-11.6,-10.7,-9.8,-9.0,-8.2,-7.4,-6.6,-6.0,-5.17,-4.22,-3.37,-2.69,-2.29],[3590,-916,-19.2,-18.3,-17.4,-16.5,-15.6,-14.7,-13.8,-12.9,-12.0,-11.2,-10.4,-9.6,-8.8,-8.0,-7.3,-6.4,-5.4,-4.44,-3.51,-2.82,-2.35],[3604,-916,-19.6,-18.7,-17.8,-16.9,-16.0,-15.1,-14.2,-13.4,-12.6,-11.8,-11.0,-10.2,-9.4,-8.5,-7.5,-6.5,-5.56,-4.59,-3.62,-2.93,-2.4,-2.09],[3618,-902,-19.0,-18.2,-17.3,-16.4,-15.6,-14.7,-13.9,-13.1,-12.3,-11.5,-10.6,-9.6,-8.6,-7.6,-6.6,-5.65,-4.67,-3.69,-2.97,-2.41,-2.1],[3632,-902,-19.5,-18.6,-17.7,-16.9,-16.1,-15.3,-14.5,-13.5,-12.5,-11.5,-10.6,-9.6,-8.6,-7.6,-6.6,-5.65,-4.67,-3.69,-2.97,-2.41,-2.1,-1.79],[3646,-902,-19.9,-19.1,-18.3,-17.4,-16.4,-15.5,-14.5,-13.5,-12.5,-11.5,-10.6,-9.6,-8.6,-7.6,-6.6,-5.65,-4.67,-3.69,-2.97,-2.41,-2.1,-1.79],[3660,-888,-19.3,-18.4,-17.4,-16.4,-15.4,-14.4,-13.5,-12.5,-11.5,-10.5,-9.5,-8.6,-7.6,-6.6,-5.62,-4.64,-3.66,-2.95,-2.4,-2.09,-1.79],[3674,-888,-19.3,-18.3,-17.3,-16.4,-15.4,-14.4,-13.4,-12.4,-11.5,-10.5,-9.5,-8.5,-7.5,-6.6,-5.58,-4.6,-3.62,-2.92,-2.39,-2.08,-1.77],[3688,-888,-19.2,-18.3,-17.3,-16.3,-15.3,-14.4,-13.4,-12.4,-11.4,-10.4,-9.5,-8.5,-7.5,-6.5,-5.54,-4.56,-3.59,-2.89,-2.38,-2.07,-1.76,-1.64],[3702,-888,-19.1,-18.1,-17.2,-16.2,-15.2,-14.3,-13.3,-12.3,-11.3,-10.4,-9.4,-8.4,-7.4,-6.5,-5.49,-4.51,-3.56,-2.86,-2.36,-2.06,-1.75,-1.64],[3716,-902,-19.6,-18.7,-17.8,-16.9,-16.0,-15.0,-14.1,-13.2,-12.2,-11.2,-10.3,-9.3,-8.3,-7.3,-6.4,-5.39,-4.41,-3.49,-2.79,-2.33,-2.03,-1.72,-1.64],[3730,-902,-19.2,-18.3,-17.4,-16.5,-15.6,-14.7,-13.8,-12.9,-11.9,-11.0,-10.1,-9.1,-8.2,-7.2,-6.3,-5.29,-4.32,-3.42,-2.72,-2.3,-2.0,-1.69,-1.64],[3744,-916,-19.7,-18.8,-17.9,-17.0,-16.1,-15.2,-14.3,-13.4,-12.5,-11.6,-10.7,-9.8,-8.8,-7.9,-7.0,-6.0,-5.08,-4.14,-3.32,-2.65,-2.27,-1.97,-1.66,-1.64],[3758,-916,-19.3,-18.4,-17.5,-16.6,-15.7,-14.8,-13.9,-13.0,-12.1,-11.2,-10.3,-9.4,-8.5,-7.6,-6.7,-5.74,-4.8,-3.86,-3.12,-2.49,-2.19,-1.9,-1.64,-1.64],[3772,-930,-19.9,-19.0,-18.1,-17.2,-16.3,-15.4,-14.5,-13.6,-12.6,-11.7,-10.8,-9.9,-9.0,-8.1,-7.2,-6.3,-5.45,-4.52,-3.59,-2.92,-2.4,-2.11,-1.81,-1.64],[3786,-930,-19.5,-18.6,-17.7,-16.8,-15.9,-15.0,-14.1,-13.2,-12.3,-11.4,-10.5,-9.6,-8.7,-7.8,-6.9,-5.96,-5.06,-4.16,-3.36,-2.72,-2.31,-2.02,-1.72,-1.64],[3800,-930,-19.1,-18.2,-17.3,-16.4,-15.5,-14.6,-13.7,-12.8,-11.9,-11.0,-10.1,-9.2,-8.3,-7.4,-6.5,-5.57,-4.67,-3.77,-3.08,-2.49,-2.2,-1.92,-1.64,-1.64],[3814,-944,-19.4,-18.6,-17.8,-16.9,-16.0,-15.1,-14.2,-13.3,-12.4,-11.5,-10.6,-9.7,-8.8,-7.9,-7.0,-6.1,-5.19,-4.28,-3.45,-2.81,-2.36,-2.08,-1.8,-1.64],[3828,-958,-19.7,-18.9,-18.1,-17.2,-16.4,-15.6,-14.7,-13.9,-13.0,-12.1,-11.1,-10.2,-9.3,-8.4,-7.5,-6.6,-5.7,-4.8,-3.9,-3.18,-2.53,-2.24,-1.96,-1.68,-1.64],[3842,-972,-19.8,-19.1,-18.3,-17.5,-16.7,-15.9,-15.1,-14.2,-13.4,-12.5,-11.7,-10.8,-9.9,-9.0,-8.1,-7.1,-6.2,-5.32,-4.42,-3.55,-2.9,-2.4,-2.12,-1.84,-1.64],[3856,-986,-19.4,-19.0,-18.4,-17.7,-17.0,-16.2,-15.4,-14.5,-13.7,-12.9,-12.0,-11.2,-10.3,-9.5,-8.6,-7.7,-6.8,-5.87,-4.96,-4.05,-3.28,-2.63,-2.28,-2.0,-1.72,-1.64],[3870,-986,-18.5,-18.2,-17.6,-17.0,-16.3,-15.6,-14.8,-14.0,-13.2,-12.4,-11.5,-10.7,-9.9,-9.0,-8.1,-7.3,-6.4,-5.5,-4.59,-3.68,-3.02,-2.45,-2.17,-1.88,-1.64,-1.64],[3884,-986,-17.6,-17.3,-16.9,-16.3,-15.6,-14.9,-14.2,-13.4,-12.6,-11.8,-11.0,-10.2,-9.3,-8.5,-7.7,-6.8,-5.96,-5.11,-4.23,-3.41,-2.76,-2.34,-2.05,-1.77,-1.64],[3898,-986,-16.7,-16.3,-16.0,-15.5,-14.9,-14.2,-13.5,-12.9,-12.1,-11.3,-10.5,-9.6,-8.8,-8.0,-7.2,-6.3,-5.48,-4.62,-3.77,-3.12,-2.51,-2.22,-1.94,-1.65,-1.64],[3912,-986,-15.8,-15.4,-15.1,-14.7,-14.1,-13.5,-12.8,-12.2,-11.5,-10.7,-9.9,-9.1,-8.3,-7.5,-6.6,-5.81,-4.98,-4.14,-3.38,-2.77,-2.36,-2.1,-1.82,-1.64],[3926,-986,-15.0,-14.5,-14.2,-13.8,-13.4,-12.8,-12.1,-11.5,-10.8,-10.1,-9.3,-8.5,-7.7,-6.9,-6.1,-5.29,-4.46,-3.63,-3.04,-2.48,-2.21,-1.94,-1.68,-1.64],[3940,-986,-14.1,-13.6,-13.2,-12.9,-12.5,-12.0,-11.4,-10.7,-10.1,-9.4,-8.7,-8.0,-7.2,-6.4,-5.56,-4.76,-3.94,-3.25,-2.66,-2.32,-2.06,-1.79,-1.64],[3954,-1000,-13.8,-13.3,-12.8,-12.3,-12.0,-11.7,-11.2,-10.6,-10.0,-9.4,-8.7,-8.0,-7.3,-6.6,-5.79,-5.0,-4.2,-3.46,-2.88,-2.42,-2.16,-1.9,-1.64,-1.64],[3968,-1000,-13.0,-12.5,-11.9,-11.4,-11.1,-10.7,-10.4,-9.9,-9.2,-8.6,-8.0,-7.3,-6.6,-5.94,-5.22,-4.43,-3.63,-3.06,-2.51,-2.25,-1.99,-1.73,-1.64],[3982,-1000,-12.2,-11.7,-11.1,-10.6,-10.1,-9.8,-9.5,-9.0,-8.5,-7.9,-7.2,-6.6,-5.91,-5.23,-4.55,-3.86,-3.22,-2.65,-2.33,-2.08,-1.83,-1.64,-1.64],[3996,-1000,-11.4,-10.9,-10.3,-9.8,-9.3,-8.9,-8.6,-8.2,-7.7,-7.1,-6.5,-5.85,-5.21,-4.53,-3.85,-3.29,-2.81,-2.4,-2.15,-1.9,-1.65,-1.64],[4010,-1000,-10.7,-10.1,-9.5,-9.0,-8.4,-8.0,-7.6,-7.3,-6.8,-6.3,-5.73,-5.1,-4.47,-3.82,-3.28,-2.79,-2.43,-2.21,-1.97,-1.72,-1.64,-1.64],[4024,-1000,-9.9,-9.3,-8.7,-8.1,-7.6,-7.1,-6.7,-6.4,-5.98,-5.48,-4.97,-4.35,-3.72,-3.24,-2.78,-2.42,-2.2,-1.99,-1.77,-1.64,-1.64],[4038,-1000,-9.2,-8.6,-7.9,-7.3,-6.8,-6.2,-5.79,-5.47,-5.14,-4.64,-4.14,-3.6,-3.15,-2.7,-2.4,-2.2,-1.98,-1.77,-1.64,-1.64,-1.64],[4052,-1000,-8.5,-7.8,-7.2,-6.5,-5.98,-5.42,-4.87,-4.54,-4.22,-3.8,-3.39,-3.03,-2.61,-2.36,-2.17,-1.97,-1.76,-1.64,-1.64,-1.64,-1.64],[4066,-1000,-7.8,-7.1,-6.5,null,-5.17,-4.61,-4.05,-3.62,-3.39,-3.15,-2.79,-2.48,-2.32,-2.13,-1.93,-1.73,-1.64,-1.64,-1.64,-1.64],[4080,-930,-3.81,-3.35,-2.96,-2.73,-2.51,-2.37,-2.22,-2.06,-1.89,-1.69,-1.64,-1.64,-1.64,-1.64],[4094,-958,-4.35,-3.68,-3.19,-2.78,-2.46,-2.32,-2.22,-2.11,-1.95,-1.79,-1.64,-1.64,-1.64,-1.64,-1.64,-1.64],[4108,-958,-3.63,-3.15,-2.68,-2.38,-2.21,-2.03,-1.93,-1.83,-1.69,-1.64,-1.64,-1.64,-1.64,-1.64,-1.64],[4122,-1000,-6.5,-5.62,-4.76,-3.89,-3.2,-2.58,-2.28,-2.0,-1.78,-1.64,-1.64,-1.64,-1.64,-1.64,-1.64,-1.64,-1.64],[4136,-1000,-6.9,-6.1,-5.22,-4.36,-3.53,-2.91,-2.42,-2.15,-1.88,-1.64,-1.64,-1.64,-1.64,-1.64,-1.64,-1.64],[4150,-1000,-7.4,-6.5,-5.68,-4.82,-3.95,-3.24,-2.63,-2.29,-2.02,-1.75,-1.64,-1.64,-1.64,-1.64],[4164,-1000,-7.9,-7.0,-6.1,-5.28,-4.42,-3.57,-2.95,-2.44,-2.16,-1.89,-1.64,-1.64],[4178,-1000,-8.3,-7.5,-6.6,-5.74,-4.88,-4.01,-3.28,-2.66,-2.3,-2.01,-1.71],[4192,-1000,-8.8,-7.9,-7.1,null,null,null,-3.5,-2.81,-2.34,-2.03,-1.73,-1.64],[4206,-1000,-9.1,-8.2,null,null,null,null,-3.41,-2.71,-2.3,-1.99,-1.69,-1.64],[4220,-1000,-9.0,-8.0,-7.1,null,null,null,-3.31,-2.62,-2.26,-1.95,-1.67],[4234,-1000,-8.9,-7.9,-6.9,-5.97,null,null,-3.21,-2.58,-2.33,-2.11,-1.88],[4248,-1000,-8.9,-7.9,-7.0,-6.0,null,null,-3.57,-3.07,-2.57,-2.32,-2.07],[4262,-1000,-9.1,-8.2,-7.3,-6.4,null,null,null,-3.56,-3.05,-3.3,-2.18],[4276,-888,-4.3,-5,-5,-3.3],[4290,-902,-3.3,-5,-5,-5,-4.3],[4304,-902,-4.3,-5,-5,-5,-4.3],[4318,-916,-3.3,-5,-5,-5,-5,-4.3],[4332,-916,-3.3,-4.3,-5,-5,-5,-4.3],[4346,-888,-3.3,-4.3,-4.3,-3.3]]
CITY.heights.push(...LAND.flatMap(([z,x,...h])=>h.map((y,i)=>[x+14*i,z,y]).filter(q=>q[2]!==null)))

// ---------------------------------------------------------------- building kit
const middle=p=>[p.reduce((s,q)=>s+q[0],0)/p.length,p.reduce((s,q)=>s+q[1],0)/p.length]
// bands: [from, to, colour, type, window, storey height]; window is [bay, share of it, sill, head]
const walls=(p,bands)=>around(p,(x,z,l,nx,nz)=>{strip('shell',x,z,l,nx,nz,-4,bands[0][0],0x9d968a);for(let [y0,y1,colour,type=8,win,fh=y1-y0] of bands)strip('shell',x,z,l,nx,nz,y0,y1,colour,win&&l>2?type:8,win&&l>2?win:undefined,.3,fh)})
const trims=(p,list)=>around(p,(x,z,l,nx,nz)=>{for(let [y,h,d,c] of list)ledge(x,z,l,nx,nz,y,h,d,c)})
// a grid along a front from its north end to its south end: a runs along it from the middle, b below zero is towards the sea
const along=([x,z],[u,v])=>({...grid((x+u)/2,(z+v)/2,x-u,z-v),l:Math.hypot(u-x,v-z)})
const caption=(text,f,a,b,y,w,h,ink,back)=>{let [x,z]=f.at(a,b);words(text,grid(x,z,f.ux,f.uz),0,y,w,h,ink,back)}
// The open fronts of the restaurants: folding glass, an awning on posts, a name board, and tables behind a low rail.
// units: [name, share of the front, awning, board, ink]
function frontage(from,to,units){
 let whole=units.reduce((s,u)=>s+u[1],0),run=0
 for(let [name,share,cloth,board,ink] of units){
  let P=t=>[from[0]+(to[0]-from[0])*t,from[1]+(to[1]-from[1])*t],f=along(P(run/whole),P((run+share)/whole)),w=f.l-.3;run+=share
  level(gnd(...f.at(0,-1.5)))
  let [x,z]=f.at(0,-.06),n=[f.uz,-f.ux];strip('trim',x,z,w,...n,0,3,0x8a9396,19,[Math.max(2,Math.round(w/1.4)),1,.05,.3]);box_('trim',f,0,-.12,3,w,.75,.2,board)
  face('shell',[at3(f,-w/2,-.1,3.05),at3(f,w/2,-.1,3.05),at3(f,w/2,-3.1,2.55),at3(f,-w/2,-3.1,2.55)],[n[0]*.2,1,n[1]*.2],cloth,8);face('shell',[at3(f,-w/2,-.1,3),at3(f,w/2,-.1,3),at3(f,w/2,-3.1,2.5),at3(f,-w/2,-3.1,2.5)],[0,-1,0],cloth,8)
  box_('trim',f,0,-3.1,2.3,w,.26,.06,cloth);for(let s of [-1,1])box_('trim',f,s*(w/2-.1),-3.02,-.2,.08,2.7,.08,STEEL)
  for(let s of [-1,1]){let [u,v]=f.at(s*(w/2-.1),-3.02);furniture.push([u,v,u,v,.08,false])}
  if(name)caption(name,f,0,-.24,3.38,Math.min(w-1,name.length*.42+.6),.5,ink,'#'+board.toString(16).padStart(6,'0'))
  for(let i=0,k=Math.floor(w/2.3);i<k;i++){let a=(i+.5)/k*w-w/2;furniture.push([...f.at(a-.9,-1.7),...f.at(a+.9,-1.7),.3,false]);box_('trim',f,a,-1.7,.7,.75,.05,.75,WOOD);box_('trim',f,a,-1.7,0,.08,.7,.08,STEEL);for(let s of [-1,1]){box_('trim',f,a+s*.72,-1.7,.42,.42,.05,.42,WHITE);box_('trim',f,a+s*.92,-1.7,0,.05,.88,.42,WHITE)}}}}
// a pool set in a paved deck
const pool=(f,a,b,w,d)=>{box_('trim',f,a,b,-.2,w+1.6,.3,d+1.6,0xd9d3c6);box_('trim',f,a,b,.06,w,.08,d,0x4fb3c4)}
const parasol=(x,z,c,h=2.2,r=1.3)=>{turned('trim',x,z,[[.03,0],[.03,h]],5,WHITE);turned('trim',x,z,[[r,h-.45],[.04,h]],8,c)}

// ---------------------------------------------------------------- the buildings
function bayHotel(p){ // white, three floors, under a row of grey gables; the pools lie in front, behind the palms
 level(gnd(...middle(p)));let H=9.9
 walls(p,[[0,3.3,WHITE,3,[4.2,.78,.2,2.7],3.3],[3.3,H,WHITE,2,[4.2,.6,.1,2.4],3.3]]);trims(p,[[3.2,.25,.7,WHITE],[6.5,.25,.7,WHITE],[H-.2,.35,.45,WHITE]]);flat(p,H-.02,SHEET)
 around(p,(x,z,l,nx,nz)=>{if(l>9)for(let y of [3.45,6.75])strip('rail',x+nx*.66,z+nz*.66,l-.6,nx,nz,y,y+1,0xdfe6e6,17)})
 let south=grid(-652.8,4082.4,45.9,21.5),north=grid(-619,4062,20.4,42.5)
 for(let i=0;i<7;i++){let a=-20.5+i*6.8;hip(south,a-3.3,a+3.3,-10.3,10,H,2.9,0x98a1a3,21,0,0,WHITE)}
 for(let i=0;i<5;i++){let a=-20+i*8;hip(north,a-3.8,a+3.8,-9.6,9.6,H,3.1,0x98a1a3,21,0,0,WHITE)}
 caption('THE BAY HOTEL',along([-671.4,4062.3],[-680.3,4081.1]),0,-.5,8.7,9,.9,'#ffffff','#3f5a66')}
function rotunda(p){ // the round hall with its green cone, once a dance hall
 let [x,z]=[-589.8,4060.8];level(gnd(x,z));turned('shell',x,z,[[13.6,-3],[13.6,6.4]],28,WHITE);turned('trim',x,z,[[13.9,6.1],[14.6,6.3],[14.6,6.7],[13.6,6.7]],28,WHITE)
 for(let i=0;i<14;i++){let r=i/14*2*PI,f=grid(x+13.7*cos(r),z+13.7*sin(r),-sin(r),cos(r));box_('trim',f,0,0,.2,2.6,4,.14,0x6f8186,19);for(let s of [-1,1])box_('trim',f,s*1.7,.05,0,.45,6.1,.35,CREAM)}
 turned('shell',x,z,[[14.6,6.6],[2.2,12.6]],28,0x4f7a68,21);turned('shell',x,z,[[2,12.4],[2,13.8]],12,WHITE);turned('shell',x,z,[[2.5,13.8],[.05,15.4]],12,0x4f7a68,21)}
function promenade(p){ // the long two-storey centre: verandas on the street, green sheet roofs in the south and grey ones in the north
 let N=[-708.6,4103.3],S=[-738.7,4178.3],f=along(N,S),ground=gnd(...f.at(0,3)),H=8.2;level(ground)
 walls(p,[[1,4.3,CREAM,3,[4.6,.8,.2,3],3.3],[4.3,H,CREAM,3,[4.6,.7,.4,2.9],3.9]]);flat(p,H,SHEET);trims(p,[[H-.2,.35,.6,WHITE]])
 for(let i=0;i<7;i++){let a=f.l/2-5.6-i*11.5,far=i<3;hip(f,a-5.6,a+5.6,-.7,i<2?15:27,H,i%3===1?4:3,far?0x9aa19f:GREEN,21,i%3===1?0:undefined,i%3===1?0:undefined,CREAM)}
 for(let [y,t] of [[4.35,.2]]){box_('trim',f,0,-1.25,y-.2,f.l,t,2.5,WHITE);strip('rail',...f.at(0,-2.45),f.l,f.uz,-f.ux,y,y+1,WHITE,17)}
 for(let i=0,n=18;i<=n;i++)box_('trim',f,(i/n-.5)*(f.l-.4),-2.4,4.2,.14,3.7,.14,WHITE);face('shell',[at3(f,-f.l/2,-.1,8.3),at3(f,f.l/2,-.1,8.3),at3(f,f.l/2,-2.7,7.7),at3(f,-f.l/2,-2.7,7.7)],[f.uz*.2,1,-f.ux*.2],GREEN,21)
 caption('THE PROMENADE',f,-22,-2.75,7.45,11,.7,'#f4f2ea','#3d5a49')}
function lifeguards(p){ // the hut on stilts at the back of the sand
 let [x,z]=middle(p),f=grid(x,z,-.5,.87);level(gnd(x,z));for(let a of [-3,0,3])for(let b of [-1.9,1.9])box_('trim',f,a,b,-1,.2,2.6,.2,WOOD)
 box_('shell',f,0,0,1.5,7.6,.18,5,WOOD);box_('shell',f,.4,.3,1.68,5.4,2.4,3,0xf2efe6);box_('trim',f,.4,-1.22,2.3,4.6,1.2,.08,0x6f8186,19);box_('shell',f,.2,-.1,4.08,7.2,.16,4.8,0xc0392b)
 for(let b of [-2.4,2.4])box_('trim',f,0,b,2.6,7.5,.08,.08,WHITE);for(let a of [-3.7,-1.2,1.2,3.7])box_('trim',f,a,-2.4,1.6,.08,1,.08,WHITE)
 for(let i=0;i<6;i++)box_('trim',f,-4+-.3*i,1.4,1.4-i*.27,.32,.1,1.2,WOOD);caption('LIFEGUARDS',f,.4,-2.47,3.75,4,.5,'#ffffff','#c0392b')}
function pavilion(p){let f=grid(...middle(p),17,-.6);level(gnd(...f.at(0,0)));walls(p,[[0,3,0xd9d3c5,3,[4,.4,1.2,2.4],3]]);hip(f,-9.4,9.4,-5.4,5.4,3,2.1,0x4a4d4e,11)} // changing rooms beside the tidal pool
function kiosk(p){let f=along(p[0],p.at(-1));f=grid(...middle(p),f.ux,f.uz);level(gnd(...f.at(0,0)));walls(p,[[0,2.8,CREAM,8]]);let r=Math.sqrt(area2(p)*area2(p))**.5/2+.5;hip(f,-r,r,-r,r,2.8,1.3,0x6b6660,11)}

const modern={look:'late',brick:false,flat:true,kind:3,bay:4.2,frac:.86,dark:1,shops:false,top:.7,wall:WHITE,trim:WHITE,rails:'glass',whole:true,reach:1.8}
const DRESS=[ // a point in the outline, and how the building looks
 [-547,3790,{...modern,bare:true,floors:5,reach:2.4}],[-567,3820,{...modern,bare:true,floors:3,reach:1.4}], // Place on the Bay
 [-592,3880,{...modern,bare:true,floors:3,wall:0xf0ece2,frac:.7}],[-579,3850,{...modern,bare:true,floors:2,wall:0xe7d9bf,rails:'solid'}],[-574,3900,{...modern,floors:3,wall:0xdfe0dc,rails:'rail'}],[-567,3852,{...modern,floors:2,rails:false}],
 [-514,3734,{...modern,floors:8,wall:0xf1f1ee,rails:'solid',reach:1.4}],[-518,3670,{...modern,floors:5}],[-522,3644,{...modern,floors:4}],[-545,3573,{...modern,floors:6,wall:0xe6cdb4,rails:'solid'}],
 [-568,3517,{...modern,floors:4}],[-568,3536,{...modern,floors:5}],[-552,3551,{...modern,floors:5}],[-519,3531,{...modern,floors:4}],[-515,3603,{...modern,floors:4}],[-683,4184,{...modern,floors:2,wall:0xd9cfb9,rails:false,frac:.5}],
 [-660,4267,{...modern,floors:3,rails:'solid'}],[-690,4378,{...modern,floors:4}]]
const MARLY=[[-692.5,4082.2],[-699.3,4095.9],[-695.2,4097.8],[-699.8,4107.4],[-690.5,4111.8],[-693,4116.9],[-674.4,4125.9],[-659.4,4094.6]]
const PROMENADE=[[-708.6,4103.3],[-738.7,4178.3],[-738.5,4180.9],[-742.8,4190],[-740,4191.4],[-739.9,4198.3],[-731.2,4205.9],[-727,4197.1],[-720.7,4200.1],[-717.9,4194.3],[-714.4,4196],[-706.4,4179.3],[-710.8,4177.2],[-702.8,4160.5],[-704.4,4159.7],[-699.2,4148.9],[-705.7,4145.9],[-693.3,4119.5],[-699.6,4107.7]]
// Buildings that the map leaves out, traced from above: outline and look
const NEW=[
 [[[-767.5,4237],[-765,4221],[-757,4212],[-750,4214.5],[-738.5,4237]],{...modern,floors:2,wall:0xe9e8e3,rails:'rail'}],
 [[[-768,4242.5],[-742,4240.5],[-739,4251],[-743,4258.5],[-767,4258.5]],{...modern,floors:3,wall:0xd6d7d3}],
 [[[-762,4263],[-738.6,4261],[-737.6,4274],[-748,4277.5]],{...modern,floors:3}],[[[-737.4,4262],[-719,4263],[-717,4300],[-733,4301]],{...modern,floors:4}],
 [[[-739,4305],[-716,4303.5],[-703,4313],[-701,4338],[-729,4343]],{...modern,floors:4}],
 [[[-726,4349],[-708,4347.5],[-708,4366],[-721,4367.5]],{...modern,floors:3,wall:0xe3d9c6,kind:1,frac:.3,rails:false}]] // the theatre
const HUTS=[[[-812,4288.5],[-805.5,4288.5],[-805.5,4299.5],[-812,4299.5]],[[-725,4042.5],[-719.5,4042.5],[-719.5,4047.5],[-725,4047.5]]]

// ---------------------------------------------------------------- what grows here
// Tall palms along the promenade, dark trees and lawn in the north and round the tidal pool, and low bushes where the sand begins.
const PALMS=[[-591.5,3791],[-608,3810],[-606,3825],[-616,3842],[-619.5,3852],[-626.5,3869],[-633.6,3884],[-645.5,3909],[-650.5,3924],[-657,3939],[-663.4,3946],[-665,3955],[-671.6,3970],[-677.3,3983],[-685.3,4001],[-709,4032],[-718,4064],[-730,4095],[-736.6,4106.7],
 [-832,4195],[-821,4207],[-838,4222],[-824,4163],[-806,4181],[-803,4352],[-690,4041],[-683,4046],[-687,4053],[-676,4050],[-671,4056],[-664,4048],[-658,4056]]
const TREES=[[-588.5,3669,6],[-573.6,3676,7],[-568.6,3711,7],[-571,3731,8],[-573.6,3754.5,7],[-593.5,3763,5],[-561,3659,6],[-581,3716,6],[-700,4004.5,5],[-745,4093,6],[-776,4163,7],[-770,4175,7],[-812,4160,6],[-792,4195,7],[-790,4212,7],[-787,4236,7],[-789,4252,7],[-835,4240,7],[-828,4236,7],[-815,4247,6],[-853,4225,5],[-850,4240,5],[-788,4344,7],[-789,4356,8],[-793,4364,7],[-786,4284,6]]
const BUSHES=[[-598,3600],[-600,3616],[-599,3628],[-594,3682],[-590,3706],[-593,3718],[-592,3741],[-597,3757],[-606,3780],[-610,3797],[-614,3809],[-617,3828],[-624,3846],[-632,3862],[-637,3874],[-647,3897],[-655,3914],[-662,3930],[-669,3942],[-676,3957],[-682,3969],[-690,3979],[-697,3989],[-704,4005],[-710,4019],[-716,4031],[-748,4080],[-757,4090],[-768,4102],[-779,4114],[-788,4122],[-602,3583],[-612,3567]]
const verge=[[-655,3545],[-606,3582],[-603,3660],[-594,3745],[-619,3835],[-653,3915],[-705,4012],[-731,4070],[-805,4141],[-860,4170],[-862,4262],[-800,4262],[-822,4322],[-822,4372],[-784,4372],[-782,4300],[-778,4255],[-770,4222],[-762,4200],[-732,4135],[-714,4090],[-669,3990],[-637,3916],[-596,3826],[-572,3772],[-551,3695],[-553,3647],[-568,3590],[-600,3545]]

// ---------------------------------------------------------------- on the sand
const CLOTHS=[0xd8453a,0x2f77b5,0xf1c232,0xf4f1e8,0x2f9e8f,0xe8833a]
const SPREAD=[] // sunshades: [x, z, colour]
for(let [x,z,n] of [[-622,3690,4],[-640,3735,5],[-640,3800,5],[-665,3850,6],[-682,3905,6],[-705,3950,6],[-728,3995,6],[-765,4040,7],[-800,4085,6],[-840,4112,5]])for(let i=0;i<n;i++){let k=Math.sin(x*3.1+i*47.7)*999,q=Math.sin(z*1.7+i*91.3)*999;k-=Math.floor(k);q-=Math.floor(q);SPREAD.push([x+(k-.5)*24,z+(q-.5)*30,CLOTHS[Math.floor(k*97)%6]])}
const SEAWARD=-1.95 // facing the water
function shade(x,z,c){ // a sunshade with two towels
 level(gnd(x,z));let f=grid(x,z,sin(SEAWARD+PI/2),cos(SEAWARD+PI/2));parasol(x,z,c,2.1,1.25);for(let s of [-1,1])box_('trim',f,s*.8,-.3,.01,.8,.03,1.8,CLOTHS[Math.floor(hash(x,z+s)*6)])}
function lounge(x,z,n){ // rows of loungers to hire
 let f=grid(x,z,.42,-.907);level(gnd(x,z));for(let i=0;i<n;i++){let a=(i-(n-1)/2)*2.7;for(let s of [-.45,.45]){box_('trim',f,a+s*1.3,0,.28,.62,.07,1.35,WHITE);box_('trim',f,a+s*1.3,.95,.3,.62,.5,.1,WHITE);for(let e of [-.55,.55])box_('trim',f,a+s*1.3,e,0,.56,.28,.06,WHITE)}let [u,v]=f.at(a,.3);parasol(u,v,0xf4f1e8,2.3,1.4)}}
function volleyball(x,z){let f=grid(x,z,.45,.893);level(gnd(x,z));for(let s of [-1,1])box_('trim',f,s*4.7,0,-.3,.1,2.8,.1,0xd9b13a);strip('rail',x,z,9.2,-f.uz,f.ux,1.45,2.43,0x30353a,17);for(let y of [1.45,2.4])box_('trim',f,0,0,y,9.4,.06,.04,WHITE);for(let s of [-1,1]){box_('trim',f,s*4,0,.01,.05,.02,16,0x2f77b5);box_('trim',f,0,s*8,.01,8,.02,.05,0x2f77b5)}}
const shower=(x,z)=>{level(gnd(x,z));let f=grid(x,z,1,0);box_('trim',f,0,0,-.05,1.8,.1,1.8,0xb9b4a8);box_('trim',f,0,0,0,.12,2.3,.12,STEEL);box_('trim',f,.25,0,2.2,.5,.06,.06,STEEL)}
const here=(i,j)=>([x,z])=>Math.floor(x/500)===i&&Math.floor(z/500)===j

CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='camps'||i!==-2||j!==7&&j!==8)return
 let mine=here(i,j),add=(x,z,r,fn)=>{if(mine([x,z]))(data.local??=[]).push([x,z,r,fn])}
 let row=(p,front,type='yes')=>{let b=[front?.floors||1,Math.round(Math.abs(area2(p))),p,'',90,type];if(front){b.front=front;b.wall=b.paint=front.wall}return b}
 let model=(x,z,floors,paint,draw,open)=>{let b=data.B.find(b=>inside(x,z,b[2]));if(b){b[0]=floors;b.paint=paint;b.draw=()=>draw(b[2])}}
 if(j===8){
  // the map has one outline for the hotel in the north and the whole promenade
  let centre=data.B.find(b=>inside(-712,4150,b[2]));if(centre)centre[2]=PROMENADE;data.B.push(row(MARLY,{...modern,floors:3,bare:true}))
  data.B=data.B.filter(b=>!inside(-845,4327,b[2])) // boulders, not a building
  for(let [p,front] of NEW)data.B.push(row(p,front));for(let p of HUTS){let b=row(p);b.paint=CREAM;b.draw=()=>kiosk(p);data.B.push(b)}
  model(-650,4080,3,WHITE,bayHotel);model(-589,4061,3,0xdfe4dc,rotunda);model(-712,4150,2,CREAM,promenade);model(-831,4332,1,0x8b8a84,pavilion)
  add(-723,4141,45,()=>frontage([-710.2,4107.3],[-738,4176.6],[['Bilboa',1,0xf4f1e8,0x25323a,'#f4f1e8'],['Hard Rock Cafe',1.3,0x2b2d2f,0x3a2a20,'#e9c46a'],['Chinchilla',1.1,0xe9e2d2,0x2d3f3a,'#f4f1e8'],['The Raj',.9,0x9c3b2c,0x5a2218,'#f0d9a0'],['Mezepoli',1.1,0x2f6b8f,0xf1efe8,'#2f6b8f'],['Bo-Vine',1,0x2b2d2f,0x232527,'#e8e4da'],['Cafe Sofia',1,0x9c3b2c,0xefe7d5,'#7d2f22'],['Harbour House',1.2,0xf4f1e8,0x24465c,'#ffffff']]))
  add(-696,4090,12,()=>frontage([-692.8,4082.8],[-699.1,4095.5],[['Paranga',1,0xf4f1e8,0x1f2d33,'#f4f1e8']]))
  add(-676,4050,22,()=>{let f=along([-664,4036],[-690,4078]);level(gnd(-676,4050));for(let [x,z,w,d] of [[-681,4056,13,5.5],[-684,4066,6,4],[-672,4040,8,4.5]]){let g=grid(x,z,.42,-.907);pool(g,0,0,w,d)}for(let k=0;k<6;k++){let [x,z]=f.at(-15+k*6,3);parasol(x,z,0xf4f1e8,2.4,1.5)}})
  add(-767,4052,12,()=>volleyball(-767,4052));add(-742,4012,14,()=>lounge(-742,4012,7));add(-716,4022,3,()=>shower(-716,4022))
 }else{
  model(-662,3894,1,0xf2efe6,lifeguards)
  add(-564,3789,24,()=>frontage([-556.3,3769.8],[-574.2,3809.3],[["Tiger's Milk",1.2,0x2b2d2f,0x2b2320,'#f0d9a0'],['Omri',.8,0xf4f1e8,0x3d5a49,'#f4f1e8'],['The Kove',1,0x7a8c94,0x23282b,'#f4f1e8'],["Pablo's",1,0xd9973a,0x7d2f22,'#fff2d0']]))
  add(-602,3873,26,()=>frontage([-593.4,3854],[-610,3892],[['Mantra Cafe',1,0xe9e2d2,0x3a2a20,'#f0d9a0'],['Ocean Basket',1,0x2f77b5,0xf4f1e8,'#24598c'],['Kauai',.7,0x5f8f4a,0x2f5a30,'#ffffff'],['Mozambik',1,0xc8562e,0xf0c84a,'#7d2f22'],["Col'Cacchio",1,0xf4f1e8,0x8f2a22,'#ffffff']]))
  add(-588,3845,9,()=>{caption('CAFE CAPRICE',(level(gnd(-586,3848)),along([-581.4,3842.3],[-586.5,3853.3])),0,-.2,3.1,5.4,.6,'#f4f1e8','#25323a');for(let [x,z] of [[-584,3841.5],[-587.5,3843],[-586,3846.5],[-589,3848.5]])parasol(x,z,0xf4f1e8,2.5,1.6)})
  add(-672,3868,14,()=>lounge(-672,3868,7));add(-640,3872,3,()=>shower(-640,3872))}
 for(let s of SPREAD)add(s[0],s[1],2,()=>shade(...s))
 // people beside their sunshades: some lie on the towels, some sit and watch the sea
 data.rest=SPREAD.filter((s,k)=>k%2===0&&mine(s)).map(([x,z],k)=>[x+(k%2?.8:-.8)*sin(SEAWARD+PI/2),z+(k%2?.8:-.8)*cos(SEAWARD+PI/2),SEAWARD,['lie','lean','sit'][k%3]])
 for(let [x,z,front] of DRESS){let b=data.B.find(b=>!b.front&&!b.draw&&inside(x,z,b[2]));if(b){b.front=front;b[0]=front.floors;b.wall=b.paint=front.wall}}
 // the map's trees on the beach front make way for the real ones
 data.trees=(data.trees||[]).filter(([x,z])=>!inside(x,z,verge)&&!(x<-640&&z>4030&&z<4082)&&!data.B.some(b=>b.front&&inside(x,z,b[2])))
 for(let [k,q] of PALMS.entries())if(mine(q))data.trees.push([...q,1,k<19?9.5+(k*37%10)*.38:7+(k*31%10)*.3])
 for(let [x,z,h] of TREES)if(mine([x,z]))data.trees.push([x,z,0,h,h*.95])
 for(let [k,q] of BUSHES.entries())if(mine(q))data.trees.push([...q,CITY.kinds.BUSH,1.1+(k*17%7)*.1,2.2+(k*29%8)*.2])})
})()
