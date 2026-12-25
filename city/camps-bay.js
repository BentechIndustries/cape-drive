'use strict';
// Camps Bay Beach: the shape of the beach, the palms along the promenade, and the hotels and restaurants across Victoria Road.
// Read by eye off aerial pictures, the map, and Street View of September 2026 for the fronts, storeys and colours. All were
// looked at only: none are in the game. Names are plain lettering, never logos. What stands behind the first row is an estimate.
// The ground of the two squares is laid by tools/camps_bay.py; the rocks and the tidal pool are in city/camps-beach.js, the beach
// road itself is in city/camps-bay-road.js, and everything south of its traffic lights in city/camps-bay-corner.js.
(()=>{
const {grid,at3,face,box_,turned,hip,flat,around,strip,ledge,opening,mass,look,bar,words,level}=CITY.mason
const WHITE=0xf4f3ee,CREAM=0xeae4d6,SHEET=0xa7abab,GREEN=0x55705c,WOOD=0x9a7650,STEEL=0x5b6266,OLIVE=0x737f66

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
const room=(x,z,l,nx,nz)=>Math.min(...[-.5,0,.5].map(k=>roadAt(x-nz*l*k,z+nx*l*k)[0]))-.1 // how far something on a wall may stand out before it hangs over a road
const trims=(p,list)=>around(p,(x,z,l,nx,nz)=>{let most=Math.max(.08,room(x,z,l,nx,nz));for(let [y,h,d,c] of list)ledge(x,z,l,nx,nz,y,h,Math.min(d,most),c)})
// a grid along a front from its north end to its south end: a runs along it from the middle, b below zero is towards the sea
const along=([x,z],[u,v])=>({...grid((x+u)/2,(z+v)/2,x-u,z-v),l:Math.hypot(u-x,v-z)})
const caption=(text,f,a,b,y,w,h,ink,back)=>{let [x,z]=f.at(a,b);words(text,grid(x,z,f.ux,f.uz),0,y,w,h,ink,back)}
const hex=c=>'#'+c.toString(16).padStart(6,'0')
// Cuts a front into units from its north end to its south end, each on its own ground: [share, draw(f, width)]. reach: how deep the terraces in front are
function units(from,to,list,reach=3){
 let whole=list.reduce((s,u)=>s+u[0],0),run=0
 for(let [share,draw] of list){let P=t=>[from[0]+(to[0]-from[0])*t,from[1]+(to[1]-from[1])*t],f={...along(P(run/whole),P((run+share)/whole)),reach};run+=share;level(gnd(...f.at(0,-1.5)));draw(f,f.l)}}
const back=f=>({...f,ux:-f.ux,uz:-f.uz,at:(a,b=0)=>f.at(-a,-b)}) // the same frame seen from behind: glass that people can walk round needs both faces
const glass=(f,a,w,y0,y1,b=-.06,bay=1.4,bar=0x6f787b)=>{let [x,z]=f.at(a,b);strip('trim',x,z,w,f.uz,-f.ux,y0,y1,bar,19,[Math.max(2,Math.round(w/bay)),1,.05,.3])}
const railing=(f,a,w,b,y,colour=0xdfe6e6)=>{let [x,z]=f.at(a,b);strip('rail',x,z,w,f.uz,-f.ux,y,y+1,colour,17)}
const post=(f,a,b,y0,y1,colour,s=.14)=>box_('trim',f,a,b,y0,s,y1-y0,s,colour)
const stands=(f,a,b,u=a,v=b,r=.08)=>furniture.push([...f.at(a,b),...f.at(u,v),r,false]) // nobody walks or drives through this
function awning(f,a,w,y,reach,cloth,b=-.1){let n=[f.uz,-f.ux],P=(s,q,h)=>at3(f,a+s*w/2,q,h);for(let [s,o] of [[1,0],[-1,-.05]])face('shell',[P(-1,b,y+o),P(1,b,y+o),P(1,b-reach,y-.8+o),P(-1,b-reach,y-.8+o)],[s*n[0]*.2,s,s*n[1]*.2],cloth,8);box_('trim',f,a,b-reach,y-1.02,w,.24,.05,cloth)}
// Light things that go flying when the Golf hits them, see city/knock.js: draw(put) sets boxes round their foot at a, b,
// u, v beside it and y above the ground there. Each bars the way with a circle of r, drawn out by `long` both ways.
let cone=null // made when it is first drawn, because this file is read before three.js is there
function light(kind,f,a,b,r,draw,long=0){
 let [x,z]=f.at(a,b),turn=Math.atan2(-f.uz,f.ux)
 toppling(kind,x,z,()=>{draw((c,u,y,v,w,h,d,tilt=0)=>{let [X,Z]=f.at(a+u,b+v);box(c,X,y,Z,w,h,d,0,turn,tilt)});furniture.push([...f.at(a,b-long),...f.at(a,b+long),r,false])})}
function tables(f,w,b=-1.7){for(let i=0,k=Math.floor(w/2.3);i<k;i++){
 let a=(i+.5)/k*w-w/2
 light('table',f,a,b,.38,put=>{put(WOOD,0,.725,0,.75,.05,.75);put(STEEL,0,.35,0,.08,.7,.08);put(STEEL,0,.02,0,.42,.04,.42)})
 for(let s of [-1,1])light('chair',f,a+s*.78,b,.24,put=>{put(WHITE,-s*.04,.445,0,.42,.05,.42);put(WHITE,s*.16,.44,0,.05,.88,.42);for(let e of [-.18,.18])put(WHITE,-s*.22,.21,e,.04,.42,.04)})}}
// a restaurant on the street: folding glass, tables, an awning on posts, and a name board
function dine(f,w,cloth,board,ink,name,y=3.1){
 glass(f,0,w-.3,0,y-.24,-.16);tables(f,w-1);if(cloth){awning(f,0,w-.3,y,f.reach,cloth,-.2);for(let s of [-1,1]){post(f,s*(w/2-.3),-f.reach,-.2,y-.8,STEEL,.08);stands(f,s*(w/2-.3),-f.reach)}}
 if(name){box_('trim',f,0,-.24,y-.2,w-.3,.6,.16,board);caption(name,f,0,-.34,y+.1,Math.min(w-.6,name.length*.5+.6),.56,ink,hex(board))}}
// a white upper floor behind a bay window under a gable
function gabled(f,w,{name,board=0x25292b,ink='#ffffff',colour=WHITE,open=false,high=7,deep=6,roof=OLIVE}={}){
 mass(f,-w/2,w/2,0,deep,-3,high,colour);mass(f,-w/2+.35,w/2-.35,-1.2,0,3.55,high,colour,{sides:[0,2,3]});hip(f,-w/2,w/2,-1.3,deep,high,w*.27,roof,21,0,0,colour)
 if(open){box_('trim',f,0,-1.22,4.05,w-1.8,2.35,.05,0x2e3133);awning(f,0,w-1.4,6.7,1.1,0x2b2d2f,-1.25)}else glass(f,0,w*.72,4,6.5,-1.25,1.1,0xb9bfc0)
 railing(f,0,w-1,-1.5,3.7,0xe9ecea);box_('trim',f,0,-1.4,3.5,w-.8,.16,.45,colour)
 if(name){box_('trim',f,0,-1.36,high-.1,w*.62,.55,.08,board);caption(name,f,0,-1.42,high+.18,w*.6,.52,ink,hex(board))}}
// a flat upper floor that is open to the sea: a deck behind a railing, glass at the back, a slab on posts above
function openDeck(f,w,{colour=WHITE,deep=6,high=7,rail=0xeef0ee,dark=0x33393b}={}){
 mass(f,-w/2,w/2,0,deep,-3,3.4,colour);box_('trim',f,0,-.1,3.1,w,.5,.3,colour);railing(f,0,w-.2,-.05,3.6,rail);glass(f,0,w-.4,3.4,high-.3,deep-.1,1.6,dark)
 box_('shell',f,0,deep/2-.2,high-.3,w,.35,deep+.5,colour);for(let s of [-1,0,1])post(f,s*(w/2-.15),.15,3.4,high-.3,colour,.22)}

// a pool set in a paved deck
const pool=(f,a,b,w,d)=>{box_('trim',f,a,b,-.2,w+1.6,.3,d+1.6,0xd9d3c6);box_('trim',f,a,b,.06,w,.08,d,0x4fb3c4)}
const parasol=(x,z,c,h=2.2,r=1.3)=>toppling('umbrella',x,z,()=>{pole(WHITE,x,h/2-.05,z,.06,h+.1,.06);shape(cone??=new T.ConeGeometry(.5,1,8),c,x,h-.225,z,r*2,.45,r*2);furniture.push([x,z,x,z,.06,false])})

// ---------------------------------------------------------------- the buildings
function bayHotel(p){ // white, three floors, under a row of grey gables; the pools lie in front, behind the palms
 level(gnd(...middle(p)));let H=9.9
 walls(p,[[0,3.3,WHITE,3,[4.2,.78,.2,2.7],3.3],[3.3,H,WHITE,2,[4.2,.6,.1,2.4],3.3]]);trims(p,[[3.2,.25,.7,WHITE],[6.5,.25,.7,WHITE],[H-.2,.35,.45,WHITE]]);flat(p,H-.02,SHEET)
 around(p,(x,z,l,nx,nz)=>{let d=Math.min(.7,room(x,z,l,nx,nz))-.04;if(l>9&&d>.2)for(let y of [3.45,6.75])strip('rail',x+nx*d,z+nz*d,l-.6,nx,nz,y,y+1,0xdfe6e6,17)})
 let south=grid(-652.8,4082.4,45.9,21.5),north=grid(-619,4062,20.4,42.5)
 for(let i=0;i<4;i++){let a=0+i*6.8;hip(south,a-3.3,a+3.3,-10.3,10,H,2.9,0x93a097,21,0,0,WHITE)}
 for(let i=0;i<5;i++){let a=-20+i*8;hip(north,a-3.8,a+3.8,-9.6,9.6,H,3.1,0x93a097,21,0,0,WHITE)}
 {let f=along([-671.4,4062.3],[-680.3,4081.1]),w=f.l;for(let y of [.1,3.4,6.7]){for(let i=0;i<4;i++)box_('trim',f,(i-1.5)*5,-.09,y,3.4,2.6,.06,0x8fa0a0,19);box_('trim',f,0,-.8,y-.25,w,.22,1.6,WHITE);let [x,z]=f.at(0,-1.55);strip('rail',x,z,w,f.uz,-f.ux,y,y+1,0xcfe0dd,14)}
  for(let i=0;i<=4;i++)box_('trim',f,(i-2)*5,-.8,-.4,.35,H+.4,1.6,WHITE);for(let a of [-7.5,-2.5,2.5,7.5]){for(let b of [.4,5.5])post(f,a,b,H,H+2.4,TIMBER,.16);box_('trim',f,a,2.95,H+2.27,.14,.16,5.8,TIMBER)}for(let i=0;i<10;i++)box_('trim',f,0,.1+i*.62,H+2.4,w-1.5,.13,.1,TIMBER)}
 {let f=along([-671.4,4062.3],[-680.3,4081.1]);box_('trim',f,0,-1.6,8.85,f.l,.95,.2,WHITE);caption('THE BAY HOTEL',f,0,-1.72,9.3,8,.75,'#3f4a4d')}}
function rotunda(p){ // the round hall with its green cone, once a dance hall
 let [x,z]=[-589.8,4060.8];level(gnd(x,z));turned('shell',x,z,[[13.6,-3],[13.6,6.4]],28,WHITE);turned('trim',x,z,[[13.9,6.1],[14.6,6.3],[14.6,6.7],[13.6,6.7]],28,WHITE)
 for(let i=0;i<14;i++){let r=i/14*2*PI,f=grid(x+13.7*cos(r),z+13.7*sin(r),-sin(r),cos(r));box_('trim',f,0,0,.2,2.6,4,.14,0x6f8186,19);for(let s of [-1,1])box_('trim',f,s*1.7,.05,0,.45,6.1,.35,CREAM)}
 turned('shell',x,z,[[14.6,6.6],[2.2,12.6]],28,0x4f7a68,21);turned('shell',x,z,[[2,12.4],[2,13.8]],12,WHITE);turned('shell',x,z,[[2.5,13.8],[.05,15.4]],12,0x4f7a68,21)}
const PINK=0xe2b09c,TILE=0x964a35,TIMBER=0x6d4b33,SAIL=0xe5c588
CITY.campsBay.kit={front:along,caption,stands,tables} // for city/camps-bay-corner.js
const inset=(p,d)=>{let s=area2(p)>0?1:-1,n=p.length;return p.map((q,i)=>{let a=p[(i+n-1)%n],b=p[(i+1)%n],u=[q[0]-a[0],q[1]-a[1]],v=[b[0]-q[0],b[1]-q[1]],l=Math.hypot(...u),m=Math.hypot(...v);u=u.map(e=>e/l);v=v.map(e=>e/m);let k=d*s/(1+u[0]*v[0]+u[1]*v[1]);return [q[0]-(u[1]+v[1])*k,q[1]+(u[0]+v[0])*k]})}
const columns=(f,n,w,b,y0,y1,r=.16)=>{for(let i=0;i<=n;i++){let a=(i/n-.5)*w,[x,z]=f.at(a,b);turned('trim',x,z,[[r*1.5,y0],[r*1.5,y0+.2],[r,y0+.3],[r,y1-.25],[r*1.6,y1]],8,WHITE)}}
const arch=(f,a,y,w,h,rim=WHITE,o={})=>{let [x,z]=f.at(a,-.02);opening(x,z,y,w,h,f.uz,-f.ux,rim,{nxw:2,nyw:3,bar:0x3a3f42,rim:.14,...o})}
function placeOnTheBay(p){ // three white floors that step back, over a dark glass ground floor: fins in front of the first, screens on the second
 let f=along([-555.4,3767.6],[-574.9,3810.9]),w=f.l;level(gnd(...f.at(-4,-2)))
 around(p,(x,z,l,nx,nz)=>{strip('shell',x,z,l,nx,nz,-4,0,0x9d968a);strip('shell',x,z,l,nx,nz,0,3.4,0x4a5054,19,[Math.max(1,Math.round(l/2.2)),1,.06,.3]);strip('shell',x,z,l,nx,nz,3.4,7,0xe9e4d8,l>4?3:8,l>4?[4.4,.7,.7,2.9]:undefined)});flat(p,7,0xcfcabf)
 box_('trim',f,0,-.6,3.3,w,.4,1.2,0xe9e4d8);box_('trim',f,0,-.6,6.7,w,.4,1.2,0xe9e4d8);for(let i=0,n=22;i<=n;i++)if(i%4!==2)box_('trim',f,(i/n-.5)*(w-.4),-.55,3.6,.3,3.2,1.1,0xe9e4d8)
 let q=inset(p,2.6),r=inset(p,4.6);walls(q,[[6.9,9.9,WHITE,3,[4.4,.86,.1,2.6],3]]);flat(q,9.9,0xcfcabf);around(p,(x,z,l,nx,nz)=>{if(l>20)strip('rail',x-nx*.3,z-nz*.3,l-1,nx,nz,7,8,0xdfe6e6,17)})
 around(r,(x,z,l,nx,nz)=>strip('shell',x,z,l,nx,nz,9.9,12.7,0x3c4246,19,[Math.max(1,Math.round(l/2)),1,.05,.3]));flat(r,12.7,0xb9b6ae);trims(r,[[12.55,.3,.8,0x6e6a62]])
 for(let a of [20,14,8,2,-4])box_('trim',f,a,2.2,7,1.9,2.9,.12,0x8a7258,17)
 for(let [a,l] of [[14,17],[-13,18]]){box_('trim',f,a,-2.4,-.4,l,1.3,.5,WHITE);box_('trim',f,a,-2.4,.85,l-.3,.5,.45,0x4f6b39);stands(f,a-l/2,-2.4,a+l/2,-2.4,.3)}}
function tigersMilk(p){ // two floors in dark timber and steel, the upper one open
 let f=along([-575.2,3811.7],[-580,3822.3]),w=f.l;level(gnd(...f.at(0,-1)));walls(p,[[0,3.3,0x3a322b,3,[2.4,.8,.3,2.7],3.3]]);flat(p,3.4,0x6d5a46);trims(p,[[3.1,.45,.35,TIMBER]])
 mass(f,-w/2+.3,w/2-.3,5,13,3.4,6.5,0x4a4038);glass(f,0,w-1,3.5,6.3,4.9,1.5);box_('shell',f,0,6.2,6.5,w+.8,.3,13.6,0x3c3f40);for(let i=0;i<5;i++)post(f,(i/4-.5)*(w-.3),.1,0,6.5,TIMBER,.26);for(let a of [-1,1])post(f,a*(w/2-.15),4,3.4,6.5,TIMBER,.22)
 railing(f,0,w-.3,.05,3.5,0x9aa0a0);box_('trim',f,0,-.05,5.9,w,.35,.25,TIMBER);tables(f,w-1.4,-1.5);for(let a of [-3.4,0,3.4])box_('trim',f,a,-2.6,-.2,2.2,.9,.45,WHITE),box_('trim',f,a,-2.6,.7,2,.45,.4,0x55703c),stands(f,a-1.1,-2.6,a+1.1,-2.6,.25)
 box_('trim',f,1,-.28,3.15,8,.62,.1,0x2b2320);caption("TIGER'S MILK",f,1,-.36,3.46,6.6,.6,'#d8443a','#2b2320')}
function caprice(p){ // pink under red tiles, with an arcade
 let f=along([-581.4,3842.3],[-586.5,3853.3]),w=f.l;level(gnd(...f.at(0,-1)));walls(p,[[0,6.8,PINK]]);hip(f,-w/2-.6,w/2+.6,-.7,11.4,6.8,2.7,TILE,11);trims(p,[[6.55,.3,.55,WHITE],[3.35,.22,.2,WHITE]])
 let side=along(p[3],p[0]);for(let [g,n] of [[f,6],[side,4]]){let l=g.l-.5;for(let i=0;i<n;i++)arch(g,((i+.5)/n-.5)*l,-.05,l/n-.5,2.85);columns(g,n,l,-.25,-.1,2.6)}
 for(let a of [-5.1,-4.1,4.1,5.1])arch(f,a,4.15,.72,1.95,WHITE,{nxw:1});for(let a of [-3.3,-1.1,1.1,3.3])arch(side,a,4.15,.9,1.7,WHITE,{round:false});arch(f,0,4.75,5.2,1.3,WHITE,{round:false,nxw:5,nyw:2});for(let a of [-1.4,1.4])awning(f,a,2.6,6.4,.8,0xefe6d2)
 caption('Café Caprice',f,.3,-.1,4.05,5,.7,'#5a2430',hex(PINK))}
function row55(p){ // from the cafe to the corner of The Meadway: four fronts of two floors
 let back=[[-590.35,3854.7],[-607.45,3893.7],...p.slice(3),p[0]],A=[-593.1,3853.5],B=[-610.2,3892.5];level(gnd(-600,3872));walls(back,[[0,6.6,0xddd6c8,2,[3.6,.5,.7,2.4],3.3]]);flat(back,6.6,SHEET)
 units(A,B,[
  [12,(f,w)=>{openDeck(f,w,{colour:0x3a4043,deep:3,high:7});dine(f,w,SAIL,0x3a4043);mass(f,w/2-2.9,w/2-.1,-.02,.6,3.6,6.7,0x4b5356);caption('MANTRA',f,w/2-1.5,-.08,5.6,2.3,.5,'#e0c070','#4b5356');caption('CAFE',f,w/2-1.5,-.08,5,1.7,.5,'#e0c070','#4b5356');for(let i=0;i<4;i++){let [x,z]=f.at(-w/2+1.4+i*2.3,1.4);parasol(x,z,0xf0eee6,5.9,1.05)}}],
  [11.6,(f,w)=>{mass(f,-w/2,w/2,0,3,-3,6.9,0xf1eee6);hip(f,-w/2-.5,w/2+.5,-.6,9,6.9,2.2,0x8d938c,11);dine(f,w,SAIL,0xf1eee6);caption("HARRY'S",f,0,-3.29,2.2,3,.24,'#ffffff',hex(SAIL));for(let a of [5,4.1,-.4,-1.6,-3.6,-4.8])arch(f,a,3.95,.85,2.1,0xf1eee6);for(let a of [2.4,1.3])arch(f,a,4.1,.9,1.8,0x6f6d66,{round:false})}],
  [9.4,(f,w)=>villa(f,w,'Ocean Basket',0xf4f1e8,'#24598c')],[9.6,(f,w)=>{villa(f,w,'Mozambik',0xf0c84a,'#a8322a');box_('trim',f,-1.6,-.2,6.2,4.6,.7,.1,0x232527);caption("Col'Cacchio",f,-1.6,-.27,6.55,4.2,.5,'#ffffff','#232527')}]])
 let side=along(B,[-584,3905.1]);side=along(B,side.at(side.l/2-15.5,0));level(gnd(...side.at(0,-1)));for(let a of [6,2,-2,-6])arch(side,a,.1,2.6,2.6,0xcfc6b5,{round:false}),arch(side,a,4,2,1.8,0xcfc6b5,{round:false});awning(side,0,14,3.4,1.6,0x2b2d2f);caption("Col'Cacchio",side,0,-.06,3.65,4.4,.5,'#2b2d2f',hex(0xddd6c8))}
function villa(f,w,name,board,ink){ // pale walls, an arcade below, a balcony between two windowed ends, and a rim of tiles
 let C=0xcfc6b5;mass(f,-w/2,w/2,0,3,-3,6.7,C);let l=w-.4;for(let i=0;i<3;i++)arch(f,((i+.5)/3-.5)*l,0,l/3-.6,2.75,C);columns(f,3,l,-.3,-.1,2.45,.14)
 for(let s of [-1,1]){for(let d of [-.6,.6])arch(f,s*(w/2-1.4)+d,3.95,.85,1.9,C,{round:false});hip(f,s*(w/2-1.4)-1.7,s*(w/2-1.4)+1.7,-.5,3.4,6.7,.9,0x8f5a42,11)}
 box_('trim',f,0,-.08,3.9,w-6,2.3,.06,0x3b3f41);columns(f,2,w-6,-.35,3.6,6.4,.1);railing(f,0,w-5.6,-.6,3.65,0x3b3f41);box_('trim',f,0,-.35,3.45,w-5.4,.2,.7,C)
 box_('trim',f,0,-.12,2.95,w-.6,.5,.12,board);caption(name,f,0,-.2,3.2,Math.min(w-1,name.length*.4+.5),.42,ink,hex(board));awning(f,0,w-.6,2.95,1,0x9a4640);tables(f,w-1.6,-2);for(let s of [-1,1])box_('trim',f,s*w/4,-3,-.2,w/2-1.2,.95,.1,WHITE),stands(f,s*w/4-w/4+.6,-3,s*w/4+w/4-.6,-3)}
function promenade(p){ // one long centre, but a row of separate fronts on the street, each a step higher up the hill
 let back=[[-700.8,4106.1],[-730.9,4181.1],p[6],[-725.8,4199.1],...p.slice(9)];level(gnd(-712,4150));walls(back,[[-1,4,WHITE,2,[4.6,.5,.7,2.7],3.3],[4,7.2,WHITE,3,[4.6,.6,.6,2.4],3.2]]);flat(back,7.2,OLIVE);trims(back,[[7,.35,.35,WHITE]])
 {let f=along(p[0],p[1]);for(let [a0,a1,b0,b1,h,...ends] of [[26.6,40.2,6.2,16.5,1.1,0,0],[-6.6,13.9,6.2,21.5,2.6],[-23.1,-12.6,6.2,22.6,1.9,0,0],[-39.6,-27.6,6.2,26.5,2.2,0,0],[-49,-41,5.2,20,2,0,0]])hip(f,a0,a1,b0,b1,7.2,h,OLIVE,21,...ends.length?ends:[undefined,undefined],WHITE)}
 units(p[0],p[1],[
  [8.6,(f,w)=>{openDeck(f,w);dine(f,w,0,0,0,'');for(let s of [-1,0,1]){let [x,z]=f.at(s*2.8+1.4,-.3);turned('trim',x,z,[[.22,0],[.26,1.5],[.2,2.9]],6,0x5a7440)}caption('zenzero',f,0,-.3,3.35,4.4,.66,'#2f2c28',hex(WHITE));for(let s of [-1,1])box_('trim',f,s*(w/2-.3),-.25,-.3,.6,3.4,.4,0xa3957f,18);roofDeck(f,w)}],
  [8.2,(f,w)=>{openDeck(f,w);dine(f,w,0xf4f1e8,0x2b2d2f,'#ffffff','Promenade Mall');caption('BILBOA',f,0,-.5,6.85,4.6,.62,'#25292b',hex(WHITE));roofDeck(f,w);box_('trim',f,1.6,-.9,9.4,4.4,.8,.12,0xa58d6d);caption('chinchilla',f,1.6,-.98,9.8,4,.62,'#2b2320',hex(0xa58d6d))}],
  [8.8,(f,w)=>{mass(f,-w/2,w/2,0,6,-3,7,WHITE);glass(f,0,w-1.4,4,6.2,-.06,1.6);railing(f,0,w-1,-.8,3.7,0xe9ecea);box_('trim',f,0,-.45,3.5,w-.6,.2,.9,WHITE);box_('trim',f,0,-.3,6.3,w,.25,.8,WHITE);dine(f,w,0x274a86,0xf4f3ee,'#3d3a34','HARBOUR HOUSE')}],
  [7.2,(f,w)=>{gabled(f,w,{open:true});dine(f,w,0,0x33291f,'#d8443a','Hard Rock Cafe');sunshades(f)}],
  [7.2,(f,w)=>{gabled(f,w,{open:true});dine(f,w,0,0x33291f,'#d8443a','ROCK SHOP');sunshades(f);guitar(f,w/2)}],
  [4.6,(f,w)=>{mass(f,-w/2,w/2,0,6,-3,3.4,WHITE);mass(f,-w/2+.2,w/2-.2,-1.2,6,3.4,8.2,0x3a4043);glass(f,0,w-1,3.8,6.9,-1.25,1.6,0xc9cdcb);for(let s of [-1,1])post(f,s*(w/2-.4),-1.1,0,3.4,0x3a4043,.2);for(let i=0;i<9;i++)box_('trim',f,-.4,-.6+i*.32,i*.36-.1,2.6,.36,.34,0xb3aca0);box_('trim',f,0,-1.24,7,w-.8,1,.05,0x202325);caption('W',f,0,-1.3,7.5,1.1,.8,'#ffffff','#202325')}],
  [6.4,(f,w)=>{gabled(f,w,{name:'THE ATTIC',board:WHITE,ink:'#25292b',open:true});dine(f,w,0x2b2d2f,0x2b2d2f,'#ffffff','BO-VINE')}],
  [5.8,(f,w)=>{gabled(f,w,{name:'WOOLWORTHS FOOD'});dine(f,w,0x2b2d2f,0x6d4b33,'#ffffff','BO-VINE')}],
  [8,(f,w)=>{mass(f,-w/2,w/2,0,6,-3,6.9,WHITE);glass(f,0,w-.6,3.8,6.5,-.08,1.3,0xe4e7e5);railing(f,0,w-.4,-.5,3.6,0xe9ecea);gabled(grid(...f.at(0,3),f.ux,f.uz),w-2,{high:9,deep:5});box_('trim',f,0,-.3,7.1,w,.16,.16,WHITE);dine(f,w,0xf4f1e8,0xf4f3ee,'#33453a',"MARCEL'S")}],
  [5.8,(f,w)=>{gabled(f,w,{name:'WOOLWORTHS FOOD'});dine(f,w,TIMBER,0x33291f,'#ffffff','STARBUCKS')}],
  [6.2,(f,w)=>{gabled(f,w,{name:'SEEFF',board:0x24407c});arcade(f,w);tables(f,w-1,-2.4)}],
  [6.4,(f,w)=>{gabled(f,w,{});arcade(f,w);box_('trim',f,-.4,-1.35,2.85,4.6,.74,.1,0xfbfbf8);caption('Pick n Pay',f,-.4,-1.42,3.22,4.2,.6,'#24598c',hex(WHITE))}]],2.3)
 // the last front: a wide gable, on one side of it a deep balcony under a white awning
 units(p[1],p[3],[[1,(f,w)=>{let r=-1.4,m=(r+w/2)/2,l=w/2-r;mass(f,-w/2,w/2,0,5.4,-3,3.7,WHITE);mass(f,-w/2,r,0,5.4,3.7,7.8,WHITE,{top:null});box_('shell',f,m,.2,6.6,l,1.2,.4,WHITE);hip(f,-w/2-.05,w/2+.05,-.05,10.9,7.8,2.1,OLIVE,21,0,0,WHITE)
  glass(f,m,l-.2,3.8,6.5,2.4,1.1,0x3a4043);box_('trim',f,m,-.5,3.3,l,.55,1.1,WHITE);railing(f,m,l-.1,-.95,3.85,0xe9ecea);awning(f,m,l+.3,7,2,0xf4f1e8,-.1)
  glass(f,-2.4,1.5,4.6,6.3,-.06,.8,0xe8e8e4);glass(f,1.85,3.1,1.1,2.4,-.07,1,0xf4f4f0);glass(f,-.9,1.2,1,2.2,-.07,.6,0xf4f4f0);for(let i=0;i<4;i++)box_('trim',f,-1.75-i*.36,-.08,-.4,.16,4.9-i*.35,.16,WHITE)}]])
 southEnd(p)}
// two white gables by the traffic lights, one with the boards of the shops, the window round the corner, and lean-tos under green sheeting
function southEnd(p){
 let f=along(p[7],p[8]),w=f.l,h=w/4,out=[f.uz,0,-f.ux],BLACK=0x1d2022,INK=hex(BLACK),board=(g,a,y,w,h,text,size=.26)=>{box_('trim',g,a,-.05,y,w,h,.1,BLACK);if(text)caption(text,g,a,-.12,y+h/2,Math.min(w-.12,text.length*size*.8),size,'#ffffff',INK)}
 level(gnd(...f.at(w/2,-1)));mass(f,-w/2,w/2,0,6.9,-3,6.5,WHITE,{top:null})
 for(let m of [h,-h]){face('shell',[at3(f,m-h,0,6.5),at3(f,m+h,0,6.5),at3(f,m,0,8.8)],out,WHITE)
  for(let s of [-1,1]){face('shell',[at3(f,m+s*(h+.2),-.25,6.42),at3(f,m,-.25,8.92),at3(f,m,10,8.92),at3(f,m+s*(h+.2),13.5,6.42)],[s*f.ux*2.5,h,s*f.uz*2.5],OLIVE,21);bar(at3(f,m+s*(h+.22),-.24,6.44),at3(f,m,-.24,8.95),.16,WHITE)}
  face('shell',[at3(f,m-h-.2,13.5,6.42),at3(f,m+h+.2,13.5,6.42),at3(f,m,10,8.92)],[-f.uz*2.5,3.5,f.ux*2.5],OLIVE,21)}
 caption('Promenade',f,h,-.04,7.45,2.8,.55,'#34393c');board(f,h,6.05,4.8,.78,'WOOLWORTHS FOOD',.42);['WINE','PHARMACY','SALON','BAKERY','ATM','DELI','SEEFF','FLOWERS','BOOKS','DENTIST','GYM','PRESS'].forEach((t,i)=>board(f,h+(1.5-i%4)*1.21,5.47-Math.floor(i/4)*.56,1.12,.5,t,.2))
 {let q=Array.from({length:18},(_,i)=>at3(f,-h+cos(i*PI/9),-.06,7.1+sin(i*PI/9)));face('trim',q,out,0x1f2c4a);caption('PETS',f,-h,-.1,7.1,1.3,.5,'#ffffff')}
 let g=along(p[6],p[7]);glass(g,.4,2.9,3.9,6,-.06,1.5,0xcfd4d3);caption('Promenade',g,.4,-.04,6.24,2.2,.42,'#34393c');for(let a of [-3.15,-1.1,1.1,3.15])box_('trim',g,a,-.08,-.4,.36,2.75,.18,WHITE)
 for(let s of [-1,1])['SURF','SPA','HAIR'].forEach((t,k)=>board(g,.4+s*2.05,3.95+k*.7,.84,.6,t,.2));for(let i=0;i<8;i++)board(g,.4+(1.5-i%4)*1.25,2.45+Math.floor(i/4)*.66,1.16,.58)
 // the lean-to by the beach road
 let k=along(p[4],p[5]),l=k.l;mass(k,-l/2,l/2,0,3,-3,3.7,WHITE,{top:null});face('shell',[at3(k,-l/2-.2,-.35,3.6),at3(k,l/2,-.35,3.6),at3(k,l/2,3,5.7),at3(k,-l/2-.2,3,5.7)],[k.uz*2.1,3.3,-k.ux*2.1],GREEN,21);face('shell',[at3(k,-l/2,0,3.7),at3(k,-l/2,3,3.7),at3(k,-l/2,3,5.65)],[-k.ux,0,-k.uz],WHITE)
 // the one by the steps to the parking area: one side runs along the pavement, the other has louvred doors under a gable of its own
 let P=[[4.4,0],[1.4,-4.9],[-1.9,-4.9],[-1.9,0]].map(q=>f.at(...q)),e=along(P[0],P[1]),n=along(P[2],P[3]);around(P,(x,z,l,nx,nz)=>strip('shell',x,z,l,nx,nz,-3,3.05,WHITE));P.forEach((q,i)=>furniture.push([...q,...P[(i+1)%4],.05,false]))
 for(let [g,s] of [[e,1],[n,-1]])face('shell',[at3(g,-s*g.l/2,0,3.05),at3(g,s*g.l/2,0,3.05),at3(g,s*g.l/2,0,4.25)],[g.uz,0,-g.ux],WHITE);face('shell',[at3(f,4.75,0,4.3),at3(f,1.55,-5.2,3),at3(f,-2.1,-5.2,3),at3(f,-2.1,0,4.3)],[f.uz*1.3,5.2,-f.ux*1.3],GREEN,21)
 for(let s of [1,-1])face('shell',[at3(f,-1.9,-4.92,3),at3(f,1.4,-4.92,3),at3(f,-.25,-4.92,4.35)],out.map(v=>v*s),WHITE);box_('trim',f,-.25,-4.95,.75,2.8,2.15,.06,0x24382e,21)
 glass(e,.3,1.2,1.1,2.2,-.06,.3,0xf0f0ec);box_('trim',e,-2.3,-.05,1.2,.42,1.1,.06,0xb3372c)}
const sunshades=f=>{for(let a of [-1.8,1.8]){let [x,z]=f.at(a,-2.7);parasol(x,z,0xf4f1e8,2.7,1.5)}}
const arcade=(f,w)=>{for(let s of [-1,1])arch(f,s*w/4,0,w/2-.9,2.7,WHITE);columns(f,2,w-.5,-1,-.1,3.5,.2)} // under the bay
function roofDeck(f,w){railing(f,0,w,.1,7.05,0xe9ecea);for(let s of [-1,-.33,.33,1]){for(let b of [.4,5.4])post(f,s*(w/2-.2),b,7,9.4,TIMBER,.18);box_('trim',f,s*(w/2-.2),2.6,9.38,.16,.16,6.9,TIMBER)}for(let i=0;i<9;i++)box_('trim',f,0,-.6+i*.78,9.54,w+.3,.12,.4,0xa58d6d)}
function guitar(f,a){let P=(r,y,b)=>{let [x,z]=f.at(a,b);return Array.from({length:14},(_,i)=>at3(f,a+r*cos(i*PI/7),b,y+r*sin(i*PI/7)))};for(let [r,y] of [[1.25,4.7],[.95,6.1]])face('trim',P(r,y,-1.75),[f.uz,0,-f.ux],0xd9d6cc);face('trim',P(.62,5,-1.8),[f.uz,0,-f.ux],0x6b3f26);box_('trim',f,a,-1.8,6,.28,4,.1,0xc9c4b6);box_('trim',f,a,-1.8,9.9,.5,.8,.12,0xd9d6cc)}
function paranga(p){ // one floor in brown timber below The Marly, with a terrace on its roof
 units(p[0],p[1],[[1,(f,w)=>{mass(f,-w/2,w/2,0,12,-2,3.5,0xf1eee6);for(let s of [-1,1]){box_('trim',f,s*w*.32,-.1,-.3,w*.32,1.1,.2,WHITE);glass(f,s*w*.32,w*.3,.85,2.9,-.14,1.5,0xf1eee6);box_('trim',f,s*w*.32,-1.1,-.3,2.6,.77,.8,0x8f8468)}
  box_('trim',f,0,-.05,.3,w*.3,2.6,.08,0x2a211b);for(let i=0;i<3;i++)box_('trim',f,0,-.4-i*.35,-.4,w*.34,.75-i*.2,.36,0xc9b79c);for(let a of [-.5,-.17,.17,.5])post(f,a*(w-.4),-.35,-.3,3.1,TIMBER,.34)
  face('shell',[at3(f,-w/2-.4,-1,3.05),at3(f,w/2+.4,-1,3.05),at3(f,w/2+.4,.3,3.75),at3(f,-w/2-.4,.3,3.75)],[f.uz,1.2,-f.ux],TILE,11);box_('trim',f,0,-.9,2.95,w+.8,.14,.16,TIMBER)
  caption('PARANGA',f,0,-.45,4.15,5.2,.8,'#ffffff');railing(f,0,w,.5,3.6,0x8a6b4f)
  for(let s of [-1,-.33,.33,1])for(let b of [.7,6.5])post(f,s*(w/2-.3),b,3.4,6.1,TIMBER,.18);for(let i=0;i<9;i++)box_('trim',f,0,.4+i*.85,6.1,w+.6,.14,.16,TIMBER);box_('trim',f,0,4.5,6.26,w,.05,7,0xcbbfa8);for(let a of [-4,0,4])for(let b of [2,4.4]){box_('trim',f,a,b,4.2,1.4,.06,.8,WOOD);post(f,a,b,3.5,4.2,STEEL,.1)}}]])
 // the way down to the parking garage, and its name over it
 let f=along([-701,4095],[-706.4,4097.6]);f=grid(...f.at(0,2.6),f.ux,f.uz);level(gnd(...f.at(0,0)));box_('trim',f,0,0,3.1,8,.9,.4,WHITE);caption('PROMENADE',f,0,-.26,3.6,6.4,.62,'#4a4f50',hex(WHITE));box_('trim',f,0,.2,2.62,7.4,.44,.2,0x232527);caption('PARKING    EXIT',f,0,.06,2.84,5.4,.34,'#ffffff','#232527');for(let s of [-1,1]){box_('trim',f,s*3.9,0,-.3,.35,3.5,.4,WHITE);stands(f,s*3.9,0,s*3.9,0,.2)}}
// plain floors with a balcony along the front on every one of them
function balconies(p,from,to,floors,h,{wall=WHITE,rail=0xdfe6e6,reach=1.6,dark=false,shift=0}={}){let f=along(from,to),w=f.l;level(gnd(...f.at(0,-1))+shift);walls(p,[[0,floors*h,wall,3,[4.2,.8,.15,2.5],h]]);flat(p,floors*h,SHEET);trims(p,[[floors*h-.1,.4,.3,wall]])
 for(let i=1;i<floors;i++){box_('trim',f,0,-reach/2,i*h-.1,w,.22,reach,wall);railing(f,0,w,-reach+.05,i*h+.1,rail)}if(dark){awning(f,0,w,3,2.4,0x3a3e40);glass(f,0,w-.4,0,2.8,-.12)}}
function bikes(p){units(p[0],p[1],[[1,(f,w)=>{mass(f,-w/2,w/2,0,4.4,-2,2.9,WHITE);glass(f,.4,w-1.6,0,2.3,-.07,.9,0xf4f4f0);box_('trim',f,0,-.2,2.75,w+.3,.2,.6,WHITE);box_('trim',f,1,.4,2.95,1.6,.5,.1,0xd98a45)}]])}
function marly(p){balconies(p,p[0],p[1],4,3.2,{rail:0xe9ecea});let f=along(p[0],p[1]);for(let i=0;i<=5;i++)for(let b of [.2,4])post(f,(i/5-.5)*(f.l-.4),b,12.8,15,WHITE,.16);for(let i=0;i<=5;i++)box_('trim',f,(i/5-.5)*(f.l-.4),2.1,14.86,.14,.14,4,WHITE);for(let b of [.2,1.4,2.7,4])box_('trim',f,0,b,15,f.l,.16,.14,WHITE);box_('trim',f,-2,.05,13.65,5.4,1.1,.14,WHITE)
 for(let k=0;k<4;k++)for(let i=0;i<4;i++)box_('trim',f,(i-1.5)*5+1.6,-.08,k*3.2+.2,.9,2.3,.06,0x3f4c48);caption('The Marly',f,-2,-.04,14.2,5,1,'#25292b',hex(WHITE))}
function brickFlats(p){ // seven floors of red brick with stacks of white balconies between the piers
 level(gnd(...middle(p)));walls(p,[[-2,.6,0x6d3426,20],[.6,21.6,0x7a3d2d,1,[3,.42,.8,2.4],3]]);flat(p,21.6,SHEET);trims(p,[[21.4,.35,.25,WHITE]])
 around(p,(x,z,l,nx,nz)=>{if(l<24)return;let f=grid(x,z,-nz,nx),n=Math.floor(l/9);for(let i=0;i<n;i++){let a=((i+.5)/n-.5)*l;box_('shell',f,a,-.06,.4,4.6,21,.1,0xe9e6de);for(let k=0;k<7;k++){box_('trim',f,a,-.6,.5+k*3,4.6,1,1.1,WHITE);box_('trim',f,a,-.13,1.5+k*3,4,1.7,.04,0x4c565a)}}})}
function stair(p){let f=along(p[0],p[1]),w=f.l;level(gnd(...f.at(0,-.5)));for(let i=0;i<10;i++)box_('trim',f,0,.4+i*.8,-.4,w-.2,.4+(i+1)*.36,.82,i%2?0xb09a80:0xa48d72);for(let s of [-1,1])for(let i=0;i<5;i++){post(f,s*(w/2-.1),.3+i*1.8,0,1+i*.8,WHITE,.08)}box_('shell',f,0,8.5,-1,w,4.6,.8,WHITE)}
// a low wall of stone with a fence on it, or a white garden wall with piers
function fence(line,kind='stone',h=2){for(let i=1;i<line.length;i++){let f=along(line[i-1],line[i]),n=Math.max(1,Math.round(f.l/8));for(let k=0;k<n;k++){let a=((k+.5)/n-.5)*f.l,w=f.l/n+.02;level(gnd(...f.at(a,0)))
 if(kind!=='white'){box_('trim',f,a,0,-.6,w,1.2,.4,kind==='brick'?0x9c5a45:0xb59a72,kind==='brick'?20:18);let [x,z]=f.at(a,0);strip('rail',x,z,w,f.uz,-f.ux,.6,h,0x2f3436,17);post(f,a-w/2,0,.6,h+.1,0x24282a,.09)}
 else{box_('trim',f,a,0,-.8,w,.8+h,.25,WHITE);box_('trim',f,a-w/2,0,-.8,.5,1.1+h,.45,WHITE)}}
 furniture.push([...line[i-1],...line[i],.2,false])}
 let f=along(line.at(-2),line.at(-1));level(gnd(...line.at(-1)));if(kind==='white')box_('trim',f,-f.l/2,0,-.8,.5,1.1+h,.45,WHITE);else post(f,-f.l/2,0,-.2,h+.1,0x24282a,.12)}
function gate(){ // the way in to the hotel: a white portico; murals on the wall north of it, and a restaurant under white sails south of it
 let f=along([-666.2,4014],[-674.6,4032.6]);f=grid(-670.1,4023.2,f.ux,f.uz);level(gnd(-670,4023));for(let s of [-1,1]){box_('trim',f,s*4.6,0,-.4,1,3.2,1,WHITE);stands(f,s*4.6,0,s*4.6,0,.5)}box_('trim',f,-5.75,.05,-.4,1.5,1.8,.3,WHITE);stands(f,-5,0,-6.5,0,.2);box_('trim',f,0,0,2.8,11.4,.35,2.6,WHITE);box_('trim',f,0,-.2,3.15,8,.12,2,WHITE)
 fence([[-624.8,4035.6],[-626.5,4028.5],[-655.5,4001.5],f.at(17,0),f.at(5,0)],'white',1.8);level(gnd(-670,4023));for(let [a,c] of [[14,0x6fa7b8],[9.6,0xc9a24e]])box_('trim',f,a,-.17,.35,3.6,1.2,.08,c)
 let g=grid(...f.at(-12.6,1),f.ux,f.uz);level(gnd(...g.at(0,0)));box_('trim',g,0,2.6,2.7,13,.2,5.4,TIMBER);for(let a of [-6.3,-2.1,2.1,6.3])for(let b of [.1,5])post(g,a,b,-.2,2.7,TIMBER,.2);glass(g,0,12.6,0,2.7,5.1);glass(back(g),0,12.6,0,2.7,-5.16);tables(g,12,1.6);tables(g,12,3.6);for(let a of [-4.3,0,4.3]){let [x,z]=g.at(a,2.4);turned('trim',x,z,[[3.1,2.9],[1.2,3.7],[.05,4.7]],4,0xf4f2ea,8,Math.atan2(g.uz,g.ux)+PI/4)};for(let a of [-4.4,4.4])box_('trim',g,a,-.3,-.2,4,1,.5,WHITE),stands(g,a-2,-.3,a+2,-.3,.25)
 fence([f.at(-19.5,0),f.at(-40,0),[-692.5,4073.7]],'white',2)
 for(let [a,l] of [[-30,20],[-46,13]]){level(gnd(...f.at(a,1)));box_('trim',f,a,1,-.4,l,2.9,.8,0x4a6538);let [x,z]=f.at(a,.05);strip('rail',x,z,l,f.uz,-f.ux,2,2.9,0xcfe0dd,14)}}

function lifeguards(p){ // the hut on stilts at the back of the sand
 let [x,z]=middle(p),f=grid(x,z,-.5,.87);level(gnd(x,z));for(let a of [-3,0,3])for(let b of [-1.9,1.9])box_('trim',f,a,b,-1,.2,2.6,.2,WOOD)
 box_('shell',f,0,0,1.5,7.6,.18,5,WOOD);box_('shell',f,.4,.3,1.68,5.4,2.4,3,0xf2efe6);box_('trim',f,.4,-1.22,2.3,4.6,1.2,.08,0x6f8186,19);box_('shell',f,.2,-.1,4.08,7.2,.16,4.8,0xc0392b)
 for(let b of [-2.4,2.4])box_('trim',f,0,b,2.6,7.5,.08,.08,WHITE);for(let a of [-3.7,-1.2,1.2,3.7])for(let b of [-2.4,2.4])box_('trim',f,a,b,1.6,.08,1,.08,WHITE)
 for(let i=0;i<6;i++)box_('trim',f,-4+-.3*i,1.4,1.4-i*.27,.32,.1,1.2,WOOD);caption('LIFEGUARDS',f,.4,-2.47,3.75,4,.5,'#ffffff','#c0392b')}
function pavilion(p){let f=grid(...middle(p),17,-.6);level(gnd(...f.at(0,0)));walls(p,[[0,3,0xd9d3c5,3,[4,.4,1.2,2.4],3]]);hip(f,-9.4,9.4,-5.4,5.4,3,2.1,0x4a4d4e,11)} // changing rooms beside the tidal pool
function kiosk(p){let f=along(p[0],p.at(-1));f=grid(...middle(p),f.ux,f.uz);level(gnd(...f.at(0,0)));walls(p,[[0,2.8,CREAM,8]]);let r=Math.sqrt(area2(p)*area2(p))**.5/2+.5;hip(f,-r,r,-r,r,2.8,1.3,0x6b6660,11)}

const modern={look:'late',brick:false,flat:true,kind:3,bay:4.2,frac:.86,dark:1,shops:false,top:.7,wall:WHITE,trim:WHITE,rails:'glass',whole:true,reach:1.8}
const DRESS=[ // a point in the outline, and how the building looks
 [-574,3900,{...modern,floors:3,wall:0xdfe0dc,rails:'rail'}],[-567,3852,{...modern,floors:2,rails:false}],
 [-518,3670,{...modern,floors:3}],[-522,3644,{...modern,floors:4}],[-545,3573,{...modern,floors:6,wall:0xe6cdb4,rails:'solid'}],
 [-568,3517,{...modern,floors:4}],[-568,3536,{...modern,floors:5}],[-552,3551,{...modern,floors:5}],[-519,3531,{...modern,floors:4}],[-515,3603,{...modern,floors:4}],[-683,4184,{...modern,floors:2,wall:0xd9cfb9,rails:false,frac:.5}],
 [-660,4267,{...modern,floors:3,rails:'solid'}],[-690,4378,{...modern,floors:4}]]
const MARLY=[[-684,4086.2],[-693.5,4105.5],[-690.5,4111.8],[-693,4116.9],[-674.4,4125.9],[-659.4,4094.6]]
const PARANGA=[[-695.2,4080.9],[-701.6,4093.6],[-690.6,4099],[-684.2,4086.3]],KIOSK=[[-692.3,4073.7],[-694.9,4079.7],[-691,4081.4],[-688.3,4075.5]],STAIR=[[-706.4,4098.7],[-708.2,4102.7],[-700.2,4106.3],[-698.4,4102.3]]
const PROMENADE=[[-706.3,4104.2],[-736.5,4179.3],[-736.9,4181.6],[-740.3,4189.2],[-739.5,4189.5],[-740.8,4192.4],[-738,4193.6],[-740.8,4199.7],[-728.6,4205.2],[-725.3,4198],[-720.7,4200.1],[-717.9,4194.3],[-714.4,4196],[-706.4,4179.3],[-710.8,4177.2],[-702.8,4160.5],[-704.4,4159.7],[-699.2,4148.9],[-705.7,4145.9],[-693.3,4119.5],[-699.6,4107.7]]
const HUTS=[[[-812,4288.5],[-805.5,4288.5],[-805.5,4299.5],[-812,4299.5]],[[-725,4042.5],[-719.5,4042.5],[-719.5,4047.5],[-725,4047.5]]]

// ---------------------------------------------------------------- what grows here
// Tall palms inside the wall of the hotel, dark trees and lawn in the north and round the tidal pool, and low bushes where the
// sand begins. The palms of the promenade itself are in city/camps-bay-road.js.
const PALMS=[[-832,4195,9.7],[-821,4207,7],[-838,4222,7.3],[-824,4163,7.6],[-806,4181,7.9],[-803,4352,8.2],[-664,4048,7.6],[-537.8,3713.9,7.9],[-547,3747.9,8.2],
 [-666.5,4041,12.2,2.6],[-678,4044.8,12.9,2.6],[-680.1,4049.4,11.5,2.6],[-682.1,4054,12.2,2.6],[-684.2,4058.5,12.9,2.6],[-686,4062.6,11.5,2.6],[-688.2,4067.4,12.2,2.6]] // the last number is the spread of the slender ones
const TREES=[[-536,3729,9],[-588.5,3669,6],[-573.6,3676,7],[-568.6,3711,7],[-571,3731,8],[-573.6,3754.5,7],[-593.5,3763,5],[-561,3659,6],[-581,3716,6],[-700,4004.5,5],[-745,4093,6],[-776,4163,7],[-770,4175,7],[-812,4160,6],[-792,4195,7],[-790,4212,7],[-787,4236,7],[-789,4252,7],[-835,4240,7],[-828,4236,7],[-815,4247,6],[-853,4225,5],[-850,4240,5],[-794.2,4358.1,7]]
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
 let f=grid(x,z,.42,-.907);for(let i=0;i<n;i++){let a=(i-(n-1)/2)*2.7
  for(let s of [-.585,.585])light('lounger',f,a+s,0,.31,put=>{put(WHITE,0,.315,0,.62,.07,1.35);put(WHITE,0,.55,.95,.62,.5,.1);for(let e of [-.55,.55])put(WHITE,0,.14,e,.56,.28,.06)},.5)
  parasol(...f.at(a,.3),0xf4f1e8,2.3,1.4)}}
function volleyball(x,z){let f=grid(x,z,.45,.893);level(gnd(x,z));for(let s of [-1,1])box_('trim',f,s*4.7,0,-.3,.1,2.8,.1,0xd9b13a);strip('rail',x,z,9.2,-f.uz,f.ux,1.45,2.43,0x30353a,17);for(let y of [1.45,2.4])box_('trim',f,0,0,y,9.4,.06,.04,WHITE);for(let s of [-1,1]){box_('trim',f,s*4,0,.01,.05,.02,16,0x2f77b5);box_('trim',f,0,s*8,.01,8,.02,.05,0x2f77b5)}}
const shower=(x,z)=>{level(gnd(x,z));let f=grid(x,z,1,0);box_('trim',f,0,0,-.05,1.8,.1,1.8,0xb9b4a8);box_('trim',f,0,0,0,.12,2.3,.12,STEEL);box_('trim',f,.25,0,2.2,.5,.06,.06,STEEL)}
const here=(i,j)=>([x,z])=>Math.floor(x/500)===i&&Math.floor(z/500)===j

CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area==='camps'&&i===-1&&j===7){let b=data.B.find(b=>inside(-327,3804,b[2]));if(b){b.front={...modern,floors:2,rails:false,bay:4.6,frac:.6};b[0]=2;b.wall=b.paint=WHITE}} // the white house on the bend of Central Drive
 if(area!=='camps'||i!==-2||j!==7&&j!==8)return
 let mine=here(i,j),add=(x,z,r,fn)=>{if(mine([x,z]))(data.local??=[]).push([x,z,r,fn])}
 let row=(p,front,type='yes')=>{let b=[front?.floors||1,Math.round(Math.abs(area2(p))),p,'',90,type];if(front){b.front=front;b.wall=b.paint=front.wall}return b}
 let model=(x,z,floors,paint,draw,open)=>{let b=data.B.find(b=>inside(x,z,b[2]));if(b){b[0]=floors;b.paint=paint;b.draw=()=>draw(b[2])}}
 if(j===8){
  // the map has one outline for the hotel in the north and the whole promenade
  let centre=data.B.find(b=>inside(-712,4150,b[2]));if(centre)centre[2]=PROMENADE;for(let [p,draw] of [[MARLY,marly],[PARANGA,paranga],[KIOSK,bikes],[STAIR,stair]]){let b=row(p);b.paint=p===PARANGA?TILE:WHITE;b[0]=p===MARLY?4:1;b.draw=()=>draw(p);data.B.push(b)}
  data.B=data.B.filter(b=>!inside(-845,4327,b[2])) // boulders, not a building
  for(let p of HUTS){let b=row(p);b.paint=CREAM;b.draw=()=>kiosk(p);data.B.push(b)}
  model(-650,4080,3,WHITE,bayHotel);model(-589,4061,3,0xdfe4dc,rotunda);model(-712,4150,2,CREAM,promenade);model(-831,4332,1,0x8b8a84,pavilion)
  add(-690,4050,40,gate)
  add(-676,4050,22,()=>{let f=along([-664,4036],[-690,4078]);level(gnd(-676,4050));for(let [x,z,w,d] of [[-681,4056,13,5.5],[-684,4066,6,4],[-672,4040,8,4.5]]){let g=grid(x,z,.42,-.907);pool(g,0,0,w,d)}for(let k=0;k<6;k++){let [x,z]=f.at(-15+k*6,3);parasol(x,z,0xf4f1e8,2.4,1.5)}})
  add(-767,4052,12,()=>volleyball(-767,4052));add(-742,4012,14,()=>lounge(-742,4012,7));add(-716,4022,3,()=>shower(-716,4022))
 }else{
  model(-662,3894,1,0xf2efe6,lifeguards)
  model(-514,3734,7,0x7a3d2d,brickFlats);model(-547,3790,4,0xe9e4d8,placeOnTheBay);model(-567,3820,2,0x5a4636,tigersMilk);model(-579,3850,2,PINK,caprice);model(-592,3880,2,0xddd6c8,row55)
  add(-592,3965,85,()=>fence([[-548,4034],[-520.8,3949.2],[-588.5,3917.9],[-614.6,3905.8],[-620.2,3908.4],[-655.2,3989.8],[-600,4013],[-548,4034]],'brick',2.4));add(-546,3727,32,()=>fence([[-531.3,3711.8],[-540,3697],[-547.5,3733],[-554.3,3754],[-522.3,3742]],'stone',1.9))
  add(-588,3845,9,()=>{level(gnd(-586,3848));for(let [x,z] of [[-584,3841.5],[-587.5,3843],[-586,3846.5],[-589,3848.5]])parasol(x,z,0xcfc8b8,2.5,1.6)})
  add(-672,3868,14,()=>lounge(-672,3868,7));add(-640,3872,3,()=>shower(-640,3872))}
 for(let s of SPREAD)add(s[0],s[1],2,()=>shade(...s))
 // people beside their sunshades: some lie on the towels, some sit and watch the sea
 data.rest=SPREAD.filter((s,k)=>k%2===0&&mine(s)).map(([x,z],k)=>[x+(k%2?.8:-.8)*sin(SEAWARD+PI/2),z+(k%2?.8:-.8)*cos(SEAWARD+PI/2),SEAWARD,['lie','lean','sit'][k%3]])
 for(let [x,z,front] of DRESS){let b=data.B.find(b=>!b.front&&!b.draw&&inside(x,z,b[2]));if(b){b.front=front;b[0]=front.floors;b.wall=b.paint=front.wall}}
 // garden walls that the game guesses do not stand in front of the restaurants and the hotel
 data.walls=(data.walls||[]).filter(([x,z])=>!inside(x,z,[[-566,3834],[-616,3836],[-622,3912],[-570,3912]])&&!inside(x,z,[[-655,4003],[-685,4080],[-700,4105],[-738,4192],[-756,4192],[-730,4135],[-711,4090],[-668,3990]]))
 // the map's trees on the beach front make way for the real ones
 data.trees=(data.trees||[]).filter(([x,z])=>!inside(x,z,verge)&&!(x<-640&&z>4030&&z<4082)&&!data.B.some(b=>b.front&&inside(x,z,b[2])))
 for(let [x,z,...size] of PALMS)if(mine([x,z]))data.trees.push([x,z,1,...size])
 for(let [x,z,h] of TREES)if(mine([x,z]))data.trees.push([x,z,0,h,h*.95])
 for(let [k,q] of BUSHES.entries())if(mine(q))data.trees.push([...q,CITY.kinds.BUSH,1.1+(k*17%7)*.1,2.2+(k*29%8)*.2])})
})()
