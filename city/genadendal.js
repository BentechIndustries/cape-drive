'use strict' // keeps the names of the functions below out of the game's own
// Genadendal, once Westbrooke, the president's house in Rondebosch: a long white house, Georgian and Victorian, under slate, with
// a porch on columns between two steep gables, a verandah and a terrace towards the garden, the red forecourt, the long lawn
// between its borders, the rose garden and the drive from Klipper Road. The outline is OpenStreetMap's. Roofs and gardens
// were set out from aerial pictures, the two fronts from published photographs, all only looked at. Heights, the sides that no
// picture shows and the smaller windows are estimates, and the wall, gate, cameras and lights are invented: see
// city/genadendal-plan.js. Who guards it is in city/genadendal-guards.js. Built with city/place-kit.js.
{
const M=CITY.mason,{grid,at3,ahead,aside,face,box_,hip,mass,look,opening,column,flat,words}=M,up=[0,1,0]
const {FLOOR,TERRACE,HOUSE,DECK,STEPS,front,deg,GATE,WICKET,BOOTH,EAST,WEST,RING,DRIVE,CAMERAS}=CITY.genadendal
const P=CITY.placeKit(),{MAP,lay,path,near,lines_,build,bare,slab,stick,solid,steps,carry,clump,frond,big,bench,pot,inside,free,deliver,rect,EVERGREEN,OAK}=P
const WHITE=0xf4f2ec,TRIM=0xfbfaf5,SLATE=0x666c77,DARK=0x23201f,LEAD=0xd9dad7,STONE=0xa39b8c,BRICK=0xa4553f,RED=0xc23127
const f=grid(7400,5360,0,-1) // a north along the house, b east into it
const G=P.frame(...front(0,0),deg*180/PI) // along Klipper Road

// ================================================================ the house
const normal=g=>[g.uz,-g.ux]
// a tall dark window with a plain white frame, w wide, its foot y above the floor
const win=(g,a,y,w,h,nx=2,ny=3)=>{let [x,z]=g.at(a,-.01);opening(x,z,y,w,h,...normal(g),TRIM,{round:false,nxw:nx,nyw:ny,rim:.12,bar:0x3a2a22});box_('trim',g,a,-.1,y-.2,w+.42,.1,.22,TRIM,13)}
const row=(g,l,n,y,w,h,...how)=>{for(let i=0;i<n;i++)win(g,((i+.5)/n-.5)*l,y,w,h,...how)}
const band=(g,l,y,h=.18,d=.14)=>box_('trim',g,0,-d/2,y,l+d*2,h,d,TRIM)
// a roof with a gable wall at each end. Its ridge runs along b
function ridge(a0,a1,b0,b1,y,h,e0=0,e1=0){let m=(a0+a1)/2,w=(a1-a0)/2,o=.18,k=h/w
 for(let s of [-1,1])face('shell',[at3(f,m+s*(w+o),b0+e0,y-o*k),at3(f,m+s*(w+o),b1-e1,y-o*k),at3(f,m,b1-e1,y+h),at3(f,m,b0+e0,y+h)],[f.ux*s*h,w,f.uz*s*h],SLATE,11)
 box_('trim',f,m,(b0+b1)/2,y+h-.08,.24,.16,b1-b0-e0-e1,0x4d525b,13)}
// the steep gables that look towards the forecourt, with a slit near the top
function steep(g,w,y,rise){M.gable(g,w,y,y,rise,.4,WHITE,8,TRIM);let [x,z]=g.at(0,-.01);opening(x,z,y+rise*.32,.28,1.3,...normal(g),TRIM,{round:false,glass:false,rim:.08,dark:0x6d6d6a});box_('trim',g,0,.1,y+rise+.2,.42,.5,.42,TRIM)}
// and the curved ones towards the garden
function curved(g,line,t){for(let i=1;i<line.length;i++){let [w0,y0]=line[i-1],[w1,y1]=line[i],dw=w1-w0,dy=y1-y0
  if(dy>.01)for(let [b,s] of [[0,-1],[t,1]])face('shell',[at3(g,-w0,b,y0),at3(g,w0,b,y0),...w1>.02?[at3(g,w1,b,y1),at3(g,-w1,b,y1)]:[at3(g,0,b,y1)]],ahead(g,s),WHITE)
  for(let s of [-1,1]){let Q=(w,b,y)=>at3(g,s*w,b,y);face('shell',[Q(w0,-.1,y0),Q(w0,t+.1,y0),Q(w1,t+.1,y1),Q(w1,-.1,y1)],[g.ux*s*dy,-dw+.001,g.uz*s*dy],TRIM)}}}
const CURL=[[2.75,4.4],[2.75,5],[2.45,5.2],[1.95,5.6],[1.65,6.3],[1.6,6.9],[1.75,7],[1.75,7.2],[1.35,7.55],[.95,7.95],[.5,8.2],[0,8.3]]
// a balustrade along a line on g: rails, balusters and a pier at each end
function balusters(g,l,y,h=.85){box_('trim',g,0,0,y,l,.12,.2,TRIM);box_('trim',g,0,0,y+h-.12,l,.12,.24,TRIM);let n=Math.round(l/.42);for(let i=0;i<n;i++)box_('trim',g,((i+.5)/n-.5)*l,0,y+.12,.12,h-.24,.12,WHITE);for(let s of [-1,1])box_('trim',g,s*l/2,0,y,.36,h+.1,.36,TRIM)}
function stack(a,b,y,h){box_('shell',f,a,b,y,1,h,.7,WHITE);box_('trim',f,a,b,y+h,1.24,.2,.94,TRIM);for(let s of [-.24,.24])box_('trim',f,a+s,b,y+h+.2,.24,.4,.24,0x9a5a42)}
const flatOver=(a0,a1,b0,b1,y,rim=.5)=>{flat([[a0,b0],[a1,b0],[a1,b1],[a0,b1]].map(q=>f.at(...q)),y,LEAD);for(let [A,B,w,d] of [[(a0+a1)/2,b0+.13,a1-a0,.26],[(a0+a1)/2,b1-.13,a1-a0,.26],[a0+.13,(b0+b1)/2,.26,b1-b0],[a1-.13,(b0+b1)/2,.26,b1-b0]]){box_('shell',f,A,B,y-.1,w,rim+.1,d,WHITE);box_('trim',f,A,B,y+rim,w+.14,.1,d+.14,TRIM)}}
function house(){
 M.level(FLOOR)
 // ---- the wing at the north end, two storeys under a hipped roof
 for(let w of mass(f,14.4,34.5,-1.4,14.6,-4.5,6.5,WHITE,{top:null})){box_('trim',w.g,0,-.06,3.2,w.l+.1,.16,.12,TRIM);box_('trim',w.g,0,-.16,6.3,w.l+.5,.22,.34,TRIM)}
 hip(f,14,34.9,-1.8,15,6.5,4.9,SLATE,11);stack(27,3.4,7.4,4.4);stack(18.5,11.2,7.4,4.4)
 for(let [b,s] of [[-1.4,0],[14.6,1]]){let g=look(f,s?25.3:24.5,b,s);row(g,s?17:18,5,.55,1.05,2.1);row(g,s?17:18,5,3.9,1.05,1.75)}
 {let g=look(f,34.5,6.6,3);row(g,14,4,.55,1.05,2.1);row(g,14,4,3.9,1.05,1.75)}
 // ---- the two that go right through, each with a steep gable in front and a curved one behind
 for(let [a0,a1,n] of [[10.4,15.6,.9],[-11.8,-5.8,0]]){
  let m=(a0+a1)/2,w=a1-a0;mass(f,a0,a1,2.6,23.6,-6,4.4,WHITE,{top:null});ridge(a0,a1,2.6,23.6,4.4,3.7,.3,.3)
  let q=look(f,m,2.6,0),g=look(f,m,23.6,1);steep(q,w,4.4,3.7);curved(g,CURL.map(([x,y])=>[x*w/5.6,y]),.42)
  band(q,w,4.05,.2,.18);band(q,w,3.55,.12,.1);let v=look(f,m-n,2.6,0);for(let t of n?[-.9,.55]:[-1.75,0,1.75])win(v,t,.45,.8,2.7,1,4)
  // the bay with five sides, and its flat roof
  let k=[[a0+.8,23.6],[a0+1.8,26.2],[a1-1.6,26.2],[a1-.6,23.6]].map(p=>f.at(...p));if(n)k=[[11,23.6],[12,26.2],[14.2,26.2],[15.2,23.6]].map(p=>f.at(...p))
  for(let i=0;i<3;i++){let [x,z]=k[i],[u,v]=k[i+1],l=hypot(u-x,v-z),nx=-(v-z)/l,nz=(u-x)/l;if(nx*((x+u)/2-f.at(m,23)[0])+nz*((z+v)/2-f.at(m,23)[1])<0){nx=-nx;nz=-nz}
   M.strip('shell',(x+u)/2,(z+v)/2,l,nx,nz,-6,4.2,WHITE);M.ledge((x+u)/2,(z+v)/2,l,nx,nz,3.7,.5,.16,TRIM);opening((x+u)/2,(z+v)/2,.6,Math.min(1.5,l-.9),2.7,nx,nz,TRIM,{round:false,nxw:2,nyw:3,rim:.12,bar:TRIM})}
  flat(k,4.2,LEAD);{let [x,z]=g.at(0,-.01);opening(x,z,5.1,.95,1.15,...normal(g),TRIM,{round:true,nxw:2,nyw:2,rim:.12,bar:TRIM})}}
 stack(13,8,6.6,3.4);stack(-8.8,17,6.6,3.4)
 // ---- between them the ground floor under its cornice
 mass(f,-5.8,10.4,2.6,20.6,-6,4.4,WHITE,{top:null});flatOver(-5.8,10.4,2.6,12.6,4.4,.55);for(let [a,l] of [[8,4.8],[-3.9,3.8]]){let g=look(f,a,2.6,0);band(g,l-.4,4.05,.2,.16);win(g,0,.45,.85,2.7,1,4)}
 // the upper floor behind, white with a flat roof
 for(let w of mass(f,-5.6,10.2,12.6,20.6,4.3,8.3,WHITE,{top:null}))band(w.g,w.l,7.75,.24,.2)
 flatOver(-5.6,10.2,12.6,20.6,8.3,.45);row(look(f,2.3,20.6,1),15,6,5.2,1.05,2.1);for(let s of [2,3])win(look(f,s===2?-5.6:10.2,16.6,s),0,5.2,1.1,1.9)
 // ---- the middle of the front: the door, the loggia over it and the low pediment
 let m=1.8,w=7.6,q=look(f,m,.2,0)
 mass(f,-2,5.6,.2,12.6,-4,4.6,WHITE,{top:null,sides:[2,3]});mass(f,-2,5.6,.2,.2,-4,4.6,WHITE,{top:null,sides:[0]})
 mass(f,-2,5.6,.2,12.6,4.6,8,WHITE,{top:null,sides:[2,3]});ridge(-2,5.6,.2,12.8,8,1.35,.1,0)
 M.gable(q,w,8,8,1.35,.35,WHITE,8,TRIM);band(q,w,7.85,.22,.24);{let [x,z]=q.at(0,-.01);opening(x,z,8.35,.34,.5,...normal(q),TRIM,{round:false,glass:false,rim:.07,dark:0x7d7d79})}
 // the loggia is open between two piers: a dark-windowed wall stands 1.9 m back, under a ceiling
 for(let s of [-1,1])box_('shell',q,s*3.3,.95,4.6,1,3.3,1.9,WHITE);box_('shell',q,0,.2,7.2,5.6,.8,.4,WHITE);box_('shell',q,0,2.2,4.6,5.6,3.4,.5,0xe4e2da);box_('trim',q,0,1,7.5,5.7,.1,1.9,WHITE);box_('trim',q,0,1,4.6,5.7,.12,1.9,BRICK,1)
 {let g=look(f,m,2.12,0);for(let t of [-1.8,0,1.8])win(g,t,5,1,2.1,2,3)}
 {let g=look(f,m,.05,0);balusters(g,5.4,4.75,.95);box_('trim',g,0,-.12,4.75,1.15,1.35,.2,0xd8d2c3);M.turned('trim',...g.at(0,-.24),[[.05,5.05],[.36,5.2],[.42,5.5],[.3,5.85],[.03,5.98]],10,0xc3bba8)} // the carved plaque
 // front door: dark wood under a round fanlight, tall windows beside it
 {let [x,z]=q.at(0,-.02);opening(x,z,0,1.75,3.1,...normal(q),TRIM,{round:true,nxw:4,nyw:6,rim:.2,bar:0x4a2f22});box_('trim',q,0,-.1,0,1.5,1.1,.1,0x4a2f22,7);for(let s of [-1,1])win(q,s*2.4,.35,.85,2.75,1,4);for(let s of [-1,1])box_('trim',q,s*1.45,-.22,2.1,.18,.42,.18,DARK)}
 // ---- the south end: three roofs of slate over two storeys
 for(let [a0,a1,b0,b1] of [[-24,-11.8,-.6,14],[-36,-23.8,1.8,13],[-32.5,-11.8,11.6,20]]){for(let w of mass(f,a0,a1,b0,b1,-6,6.2,WHITE,{top:null})){box_('trim',w.g,0,-.05,3.1,w.l+.08,.14,.1,TRIM);box_('trim',w.g,0,-.14,6.02,w.l+.44,.2,.3,TRIM)}hip(f,a0-.35,a1+.35,b0-.35,b1+.35,6.2,a1-a0>13?3.6:4.2,SLATE,11)}
 stack(-26.5,7.4,7.4,4.6);for(let [a,b,s,l,n] of [[-17.9,-.6,0,11,4],[-30,1.8,0,10.5,3],[-22.2,20,1,19,6]]){let g=look(f,a,b,s);row(g,l,n,.55,1,2.1);row(g,l,n,3.75,1,1.75)}
 {let g=look(f,-36,7.4,2);row(g,9.6,3,.55,1,2.1);row(g,9.6,3,3.75,1,1.75);let e=look(f,-32.5,16.6,2);row(e,6,2,3.75,1,1.75);row(e,6,2,.55,1,2.1)}
}
const ROW=[2,0,HOUSE,'',999,'yes'];ROW.draw=()=>{try{house()}finally{M.level(0)}};ROW.paint=WHITE;ROW.route=true;ROW.carWalls=HOUSE.map((q,k)=>[q,HOUSE[(k+1)%HOUSE.length]])
ROW[1]=Math.round(Math.abs(HOUSE.reduce((s,q,i)=>{let r=HOUSE[(i+1)%HOUSE.length];return s+q[0]*r[1]-r[0]*q[1]},0))/2)

// ---- the porch on its four columns, with a paved floor and two steps
const pave=(d0,d1,o0,o1,y,col=BRICK,type=1)=>slab(MAP,'trim',(d0+d1)/2,(o0+o1)/2,y-2.5,2.5,d1-d0,o1-o0,col,type)
near(MAP,7397.6,5358.2,9,()=>{
 M.level(FLOOR);pave(7395.2,7400.2,5354.2,5362.2,FLOOR);carry(MAP,[7395.2,5358.2],[7400.2,5358.2],8,FLOOR,FLOOR)
 for(let [a,b] of [[-.9,-4.1],[4.5,-4.1],[-2.6,-.75],[6.2,-.75]]){column(f,a,b,0,3.95,.3,TRIM,14);box_('trim',f,a,b,-.4,.9,.45,.9,TRIM);let p=MAP.back(...f.at(a,b));solid(MAP,p,p,.38)}
 box_('trim',f,1.8,-2.15,3.95,6.8,.3,4.9,TRIM);box_('trim',f,1.8,-2.15,4.25,6.5,.45,4.6,WHITE);box_('trim',f,1.8,-2.15,4.7,7,.14,5,TRIM)
 box_('trim',f,1.8,-.55,3.93,10.4,.77,1.5,WHITE);box_('trim',f,1.8,-.55,4.7,10.8,.13,1.8,TRIM)
 let low=Math.min(gnd(7394,5355),gnd(7394,5361));for(let i=0;i<Math.max(1,Math.ceil((FLOOR-low)/.17));i++)slab(MAP,'trim',7395.2-.17-i*.34,5358.2,FLOOR-.17*(i+1)-1,1,.36,8,0x8f4a38,1)
 for(let o of [5352.6,5363.8])for(let y of [0])slab(MAP,'trim',7398.7,o,FLOOR-2.4,2.4+y,2.6,3,BRICK,1)})
for(let z of [5353.4,5363])pot(MAP,7394.2,z)

// ---- the verandah and the terrace, held by walls of rough stone, and the flight down to the lawn
const [X0,X1,Z0,Z1]=DECK,Zm=(Z0+Z1)/2
near(MAP,(X0+X1)/2,Zm,18,()=>{
 // the floor lies round the bays of the house
 for(let [a,b,c,d] of [[X0,7423.6,5349.6,5365.8],[7423.6,X1,5349,5366.6],[7426.2,X1,Z0,5349],[7426.2,X1,5366.6,Z1],[7423.6,7426.2,Z0,5344.6],[7423.6,7426.2,5371.2,Z1]]){slab(MAP,'trim',(a+b)/2,(c+d)/2,TERRACE-6.5,6.5,b-a,d-c,0xb9896f,1)}
 carry(MAP,[X0,Zm],[X1,Zm],Z1-Z0,TERRACE,TERRACE)
 M.level(FLOOR);slab(MAP,'trim',7422.1,5357.7,TERRACE-.5,.5+FLOOR-TERRACE,3,16.2,0xc9a48c,1)
 for(let i=0;i<8;i++){let a=-5+i*(14.6/7),b=23.1;column(f,a,b,0,3.8,.2,TRIM,12);let p=f.at(a,b);solid(MAP,p,p,.24)}
 box_('trim',f,2.3,22.2,3.8,16.2,.55,3.2,WHITE);box_('trim',f,2.3,22.25,4.35,16.4,.13,3.5,TRIM);{let g=look(f,2.3,23.5,1);balusters(g,16,4.48,.8)}
 for(let i=0;i<5;i++){let g=look(f,-3.8+i*3.05,20.6,1),[x,z]=g.at(0,-.01);opening(x,z,0,1.5,3,...normal(g),TRIM,{round:false,nxw:2,nyw:4,rim:.13,bar:TRIM})}
 // stone faces, and a low white wall along the edge with a gap for the steps
 let gap=[STEPS.z-STEPS.wide/2,STEPS.z+STEPS.wide/2],wallE=(x,z0,z1,top,foot,deep)=>slab(MAP,'trim',x,(z0+z1)/2,foot,top-foot,deep,z1-z0,STONE,25)
 for(let [z0,z1] of [[Z0,gap[0]],[gap[1],Z1]]){wallE(X1,z0,z1,TERRACE,20,.5);slab(MAP,'trim',X1,(z0+z1)/2,TERRACE,.7,.32,z1-z0,WHITE,8);slab(MAP,'trim',X1,(z0+z1)/2,TERRACE+.7,.1,.46,z1-z0+.1,TRIM,13);solid(MAP,[X1,z0],[X1,z1],.25)
  // a bed halfway down, with a clipped hedge along it
  let y=TERRACE-2.3;wallE(X1+3.1,z0,z1,y,18,.45);slab(MAP,'trim',X1+1.6,(z0+z1)/2,y-1,.9,2.8,z1-z0,0x6a5343,8);solid(MAP,[X1+3.1,z0],[X1+3.1,z1],.25)
  for(let z=z0+.6;z<z1-.3;z+=1.05){let g=gnd(X1+2.4,z);clump(X1+2.4,z,y+.25-g,1.3,1,0x8fb052);if(hash(z,3)<.6)clump(X1+1,z,y+.2-gnd(X1+1,z),1.1,.9,[0xc88fb0,0xd9c25a,0xb7cf7a][Math.floor(hash(z,5)*3)])}}
 for(let z of [Z0,Z1])for(let [x0,x1,top] of [[7423.4,X1+.25,TERRACE],[X1,X1+3.3,TERRACE-2.3]]){slab(MAP,'trim',(x0+x1)/2,z,18,top-18,x1-x0,.45,STONE,25);if(top===TERRACE){slab(MAP,'trim',(x0+x1)/2,z,top,.7,x1-x0,.32,WHITE,8);slab(MAP,'trim',(x0+x1)/2,z,top+.7,.1,x1-x0+.1,.46,TRIM,13)}solid(MAP,[x0,z],[x1,z],.25)}
 // the steps, each a solid block down to the slope
 let {z,wide,x,deep,rise}=STEPS,i=0,y=TERRACE;for(;i<44;i++){let X=x+.25+(i+.5)*deep,g=gnd(X,z);y=TERRACE-(i+1)*rise;if(y<g+.03)break;slab(MAP,'trim',X,z,g-.6,y-g+.6,deep+.02,wide,BRICK,20)}
 let end=x+.25+i*deep;carry(MAP,[x-.3,z],[x+.25,z],wide,TERRACE,TERRACE);carry(MAP,[x+.25,z],[end+.4,z],wide,TERRACE,gnd(end+.4,z))
 for(let s of [-1,1]){let o=z+s*(wide/2+.2);for(let k=0;k<i;k+=4){let X=x+.25+(k+2)*deep,top=TERRACE-k*rise+.35,g=gnd(X,o);slab(MAP,'trim',X,o,g-.5,Math.max(.4,top-g+.5),deep*4,.36,WHITE,8);slab(MAP,'trim',X,o,Math.max(top,g-.1),.09,deep*4+.06,.5,TRIM,13)}solid(MAP,[x+.2,o],[end,o],.2)}})

// ================================================================ the grounds. Surfaces as in GROUND
// red brick in front of the house and all the way down to Klipper Road
lay(MAP,7,[[7387,5338],[7391,5330],[7434,5322],[7434,5412],[7376,5412],[7378,5394],[7385,5380]],[[7392,5488],[7446,5488],[7446,5560],[7402,5560]])
path(MAP,2,5,DRIVE);lay(G,2,rect(13.6,20,-9,3.6),rect(21,24,-7,3.4))
lay(MAP,2,[[7391.6,5331],[7398.6,5327],[7398.6,5345],[7388,5345]],[[7388,5345],[7403,5345],[7403,5373],[7386.4,5376.5]],[[7386.4,5376.5],[7399.6,5373],[7402,5397],[7379.5,5394]],[[7379.5,5394],[7402,5396],[7421,5397],[7421,5409],[7376,5409]])
lay(MAP,27,rect(7388.4,7391.2,5346,5361)) // the bed in the forecourt
big(7389.8,5352.5,9,8,{low:.3,leaf:[0xc9b58c,0xb4a878,0xd3c79a],bark:0x8d7f70});for(let [x,z] of [[7389.6,5347.6],[7389.7,5358],[7389.8,5360]])frond(...MAP.at(x,z),1.7)
// curved white walls at the ends of the bed
for(let [z,s] of [[5344.6,-1],[5362.6,1]])lines_(MAP,[0,1,2,3,4,5,6].map(i=>{let t=PI*i/6;return [7389.8-2.7*Math.cos(t),z+s*1.1*Math.sin(t),...(i<6?['wall',{h:.75,t:.3,col:WHITE,cap:TRIM}]:[])]}))
// lawns in strips beside each other, with borders between them
lay(MAP,12,rect(7433.4,7441,5341,5396),rect(7446,7458.6,5343,5396),rect(7467.4,7475,5343,5396));lay(MAP,27,rect(7442.6,7446,5343,5396),rect(7458.6,7467.4,5343,5396),rect(7475,7478,5345,5394))
lay(MAP,3,rect(7443,7461,5340.6,5343),rect(7443,7461,5396,5398.4),rect(7438,7443,5356.6,5359.8));path(MAP,3,1.8,[[7452,5398],[7453,5412],[7448,5424]])
const HEDGE={h:1.1,t:.8,leaves:[0xd6e06a,0xc3d25c,0xe4ea86]},LOW={h:.5,t:.42,col:0x5f7a35}
lines_(MAP,[[7441.9,5343,'hedge',HEDGE],[7441.9,5356,'open'],[7441.9,5360.4,'hedge',HEDGE],[7441.9,5396]])
const FLOWERS=[0xd97a94,0xe8c0cc,0xc9485a,0xf0e4d8,0xe0a058]
const bedOf=(x0,x1,z0,z1,step,cols,size=.7)=>{for(let z=z0;z<z1;z+=12)near(MAP,(x0+x1)/2,z+6,9,()=>{for(let x=x0;x<=x1;x+=step)for(let v=z;v<Math.min(z+12,z1);v+=step){let k=hash(x,v);if(k<.15)continue;clump(x+(k-.5)*.5,v+(hash(v,x)-.5)*.5,size*.35,size*(.8+.5*k),size*(.8+.4*k),cols[Math.floor(k*97)%cols.length])}})}
bedOf(7443.4,7445.4,5344,5395,1.2,[0xb06a4c,0x8fae5e,0x9c5a4a,0xa8c070]);bedOf(7459.6,7466.4,5344,5395,1.7,[0x9ab868,0xb4603f,0xa8c874,0xc98a4a],1);bedOf(7475.6,7477.4,5346,5393,1.3,[0x9ab868,0xb7cf7a])
for(let i=0;i<8;i++)near(MAP,7463+(i%2?1.6:-1.6),5347+i*6.2,3,()=>frond(7463+(i%2?1.6:-1.6),5347+i*6.2,2))
// the long beds and the rose garden, each bed inside a low clipped hedge
const ring=l=>lines_(MAP,[...l.map(q=>[...q,'hedge',LOW]),l[0]])
for(let l of [[[7490,5358],[7494.4,5358],[7492.6,5383],[7486.4,5383]],[[7496,5358],[7501,5360],[7497.6,5383],[7494,5383]],[[7486,5386],[7492.4,5386],[7490,5411],[7483.6,5408]],[[7494,5386],[7497.2,5386],[7493.4,5411],[7491.6,5411]]]){lay(MAP,27,l);ring(l)
 near(MAP,(l[0][0]+l[2][0])/2,(l[0][1]+l[2][1])/2,15,()=>{for(let i=1;i<18;i++)for(let k of [.3,.7]){let t=i/18,m=(a,b,c)=>a+(b-a)*c,x=m(m(l[0][0],l[3][0],t),m(l[1][0],l[2][0],t),k),z=m(m(l[0][1],l[3][1],t),m(l[1][1],l[2][1],t),k);clump(x,z,.35,.85,.8,FLOWERS[(i+(k>.5?2:0))%5])}})}
for(let [x,z] of [[7505,5372],[7520.4,5373.4],[7504,5391],[7519.4,5392.4]]){let l=[[x,z],[x+13.4,z+1.2],[x+12.4,z+17.4],[x-1,z+16.2]];lay(MAP,27,l);ring(l)
 near(MAP,x+6,z+9,13,()=>{for(let i=0;i<6;i++)for(let k=0;k<7;k++){let u=x+1.5+i*2-k*.13,v=z+1.9+k*2.1+i*.17;stick(MAP,u,v,.5,.05,0x6d5a40);clump(u,v,.7,.75,.65,FLOWERS[Math.floor(hash(u,v)*5)])}})}
for(let [x,z] of [[7450,5341.8],[7455,5341.8]])bench(MAP,x,z)
for(let [x,z] of [[7480,5366],[7479,5400]])big(x,z,9,8,{...EVERGREEN,low:.2})

// ================================================================ security, all of it invented
const PLASTER={h:2.6,t:.34,col:WHITE,cap:TRIM,piers:5.2,zap:1},STEEL={h:2.7,col:0x24302a,post:0x24302a,piers:2.7,pales:.05,zap:1},SHUT={h:2.6,type:17,col:0x1d2321},SOLID={h:2.6,type:21,col:0x26302c}
const w=(l,kind,k)=>l.map(q=>[...q,kind,k])
// the wall along Klipper Road with its gate, shut to cars, and the wicket for people beside it. d along the street, o towards it
{let e=G.back(...EAST[0]);lines_(G,[[0,0,'wall',PLASTER],[GATE[0],0,'gate',SOLID],[GATE[1],0,'wall',{...PLASTER,piers:9}],[WICKET[0],0,'open'],[WICKET[1],0,'wall',PLASTER],[27.56,0,'wall',PLASTER],[...e]])}
// steel pales with an electric fence on top all the way round, and white plaster beside The Grange Avenue. The old path has shut gates
{let east=[];EAST.forEach((q,i)=>east.push(i===EAST.length-1?q:[...q,...(i===2?['gate',SHUT]:['bars',STEEL])]));lines_(MAP,east)
 let west=[];WEST.forEach((q,i)=>west.push(i===WEST.length-1?q:[...q,...(i<11?['wall',PLASTER]:i===17?['gate',SHUT]:['bars',STEEL])]));lines_(MAP,west)}
// the gatehouse: a white box under slate, with glass on three sides
build(G,[{r:BOOTH,h:2.8,f:1,roof:'hip',col:SLATE,wall:WHITE,pitch:.5,win:[1.9,.72,.95,2.3],dark:1,front:[['d-',(BOOTH[2]+BOOTH[3])/2,0x23201f]]}])
// a boom before the gate, steel posts that stand up out of the tar, a mirror on wheels and the board
near(G,16.8,2,7,()=>{let g=G.level(13.4,1.5);slab(G,'trim',13.3,1.5,g-.2,1.25,.4,.4,0xd8a429,13);for(let i=0;i<8;i++)slab(G,'trim',13.7+(i+.5)*.76,1.5,G.level(16.8,1.5)+.92,.1,.77,.08,i%2?0xf3f1ea:RED,13);stick(G,19.9,1.5,1,.1,0x55595a);solid(G,[13.3,1.5],[19.8,1.5],.1)
 for(let i=0;i<5;i++){let d=14.6+i*1.12,o=-1.9,[x,z]=G.at(d,o);M.level(gnd(x,z));M.turned('trim',x,z,[[.13,-.2],[.13,.85],[.1,.92],[.01,.93]],10,0x8f9596,13);M.turned('trim',x,z,[[.137,.6],[.137,.72]],10,0xe8b32c,13);solid(G,[d,o],[d,o],.13)}M.level(0)})
near(G,9,.3,5,()=>{let g=G.level(9,.3);M.level(g);let b=P.wallAt(G,[9,.2],[0,1]);box_('trim',b,0,0,1.02,4.4,1.05,.06,0x23302c,13);words('GENADENDAL',b,0,1.62,3.9,.42,'#efe9d8');words('NO ENTRY · ARMED GUARDS',b,0,1.17,3.7,.24,'#e8b32c');M.level(0)})
// cameras on their posts, with a red light, that look where city/genadendal-guards.js says they do
for(let [x,z,r] of CAMERAS)near(MAP,x,z,3,()=>{stick(MAP,x,z,4.4,.12,0x3a4144);let [u,v]=[Math.sin(r),Math.cos(r)],g=gnd(x,z),e=grid(x+u*.35,z+v*.35,v,-u);M.level(g);box_('trim',e,0,0,4.05,.2,.2,.55,0xeceeec,13);box_('trim',grid(x+u*.64,z+v*.64,v,-u),0,0,4.08,.14,.14,.05,0x101314,13);box_('trim',grid(x+u*.3,z+v*.3,v,-u),0,0,4.26,.05,.05,.05,0xff2a1c,13);M.level(0)})
// a flag on the lawn
near(MAP,7436.6,5349,3,()=>{M.level(0);M.flag(7436.6,5349,gnd(7436.6,5349),10,.4);solid(MAP,[7436.6,5349],[7436.6,5349],.12)})
// lamps, as rows of posts: [x, z, the way they lean]
const LAMPS=[];{const every=(l,step,off,skip=0)=>{let s=skip;for(let i=1;i<l.length;i++){let [a,b]=l[i-1],[c,d]=l[i],L=hypot(c-a,d-b),u=(c-a)/L,v=(d-b)/L;for(;s<L;s+=step)LAMPS.push([a+u*s-v*off,b+v*s+u*off,Math.atan2(v*Math.sign(off),-u*Math.sign(off))]);s-=L}}
 every(DRIVE.slice(1,11),24,-3.3,6);every(EAST.slice(0,-1),30,-2.2,16);LAMPS.push([7387.4,5367,1.57],[7392,5398.6,0],[7431.5,5396,2.2],[7447,5339,.6])}

// ================================================================ into the squares
const off=(x,z,l,m)=>{for(let i=1;i<l.length;i++){let [a,b]=l[i-1],[c,d]=l[i],L=(c-a)**2+(d-b)**2,t=clamp(((x-a)*(c-a)+(z-b)*(d-b))/L,0,1);if(hypot(x-a-t*(c-a),z-b-t*(d-b))<m)return false}return true}
const CLEAR=[[7384,7433,5321,5411],[7432,7479,5338,5400],[7482,7535,5356,5412]],LOOP=[...RING,RING[0]]
const open=(x,z,m=0)=>!CLEAR.some(r=>x>r[0]-m&&x<r[1]+m&&z>r[2]-m&&z<r[3]+m)
const mouth=(x,z)=>{let [d,o]=G.back(x,z);return d>12.8&&d<20.8&&o>1.5&&o<5.5}
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='south'||i<14||i>15||j<10||j>11||data.guarded)return;data.guarded=true
 let mid=b=>P.middle(b[2])
 data.B=data.B.filter(b=>{let [x,z]=mid(b);return b[3]!=='Genadendal Residence'&&!(hypot(x-7400,z-5404)<9&&b[1]<400)})
 for(let b of data.B){let [x,z]=mid(b);if(inside(LOOP,x,z)&&!b.draw){b.wall=b.paint=WHITE;b.roof=SLATE}}
 if(i===14&&j===10)data.B.push(ROW)
 let free_=(x,z,m)=>off(x,z,LOOP,m)&&off(x,z,DRIVE,m+2.6)&&open(x,z,1)&&free(x,z,m)
 if(data.walls)data.walls=data.walls.filter(q=>!inside(LOOP,q[0],q[1])&&off(q[0],q[1],LOOP,2.4))
 if(data.trees)data.trees=data.trees.filter(t=>free_(t[0],t[1],1.7))
 if(data.lamps)data.lamps=data.lamps.filter(q=>off(q[0],q[1],LOOP,.9)&&!mouth(q[0],q[1]))
 if(data.cars)data.cars=data.cars.filter(q=>off(q[0],q[1],LOOP,2.5)&&off(q[0],q[1],DRIVE.slice(0,2),4))
 // the kerb is let down in front of the gate
 if(data.curbs)data.curbs=data.curbs.flatMap(c=>{let out=[],run=[];c.forEach((q,k)=>{let p=c[k-1],n=p&&off(...G.at(16.8,3.6),[p,q],9)===false?Math.ceil(hypot(q[0]-p[0],q[1]-p[1])):1;for(let e=1;e<=n;e++){let o=p?[p[0]+(q[0]-p[0])*e/n,p[1]+(q[1]-p[1])*e/n]:q;if(mouth(...o)){if(run.length>1)out.push(run);run=[]}else run.push(o)}});if(run.length>1)out.push(run);return out})
 deliver(data,i*500,j*500)
 ;(data.lamps??=[]).push(...LAMPS.filter(q=>q[0]>=i*500&&q[0]<i*500+500&&q[1]>=j*500&&q[1]<j*500+500))
})
}
