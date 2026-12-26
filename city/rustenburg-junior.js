'use strict'
// Rustenburg Girls' Junior School on Main Road in Rondebosch: the villa with four painted columns, the big hall with a gable to
// the road, the Victorian school behind the lawn with its foot of stone, and the long slate roofs of the classrooms. Then the
// next corner to the south: Hockney House with the Hussar Grill, the shop of the filling station and the houses behind it.
// Set out from an aerial picture and Street View, by eye. Heights are estimates. None of the pictures are in the game.
// The fence round the school and the land under it are in city/rustenburg-gates.js.
{
const M=CITY.mason,Q=CITY.placeKit(),{lay,rect,near,bare,big,deliver,inside,MAP}=Q
const {face,glazed,at3,opening}=M
const WHITE=0xf1f0ec,PLASTER=0xc9cbd0,ROSE=0xddd6d2,STONE=0xb39a78,SLATE=0x55585c,PALE_SLATE=0x7b7d80,COPPER=0x9cc4ad,NIGHT=0x1d2024,DOOR=0x7a3a28,CONCRETE=0xd8d7d2

// ---------------------------------------------------------------- the ground
const TAR=4,BRICKS=25,GREY=20,TAN=22,GREEN=9,SETTS=29
const YARD=[[7897.5,4731],[7917.8,4731.4],[7917.2,4752],[7896.4,4750.5]]
lay(MAP,BRICKS,YARD);lay(MAP,GREY,[[7898,4727],[7918,4729],[7917.8,4738.5],[7897.2,4737.6]],[[7917.5,4732],[7928.6,4732.6],[7927.6,4741.8],[7917.3,4740.6]],[[7924.6,4723],[7928.8,4723.4],[7928.4,4733],[7919,4731.8]],[[7918.4,4740.4],[7927.8,4740.4],[7927.2,4747],[7922.4,4746.4],[7919,4744]])
lay(MAP,TAN,[[7887.5,4724.6],[7892,4726],[7895.2,4729.6],[7896,4733.6],[7894.6,4738],[7891,4741],[7886,4742]])
lay(MAP,BRICKS,[[7891,4671],[7897.5,4671.6],[7897,4696],[7890,4696]],[[7897,4688],[7923.4,4688.6],[7923,4691.6],[7897,4691.6]])
lay(MAP,GREEN,[[7834.4,4664],[7848.6,4665],[7846,4697.4],[7832.4,4696]],[[7807.6,4708.4],[7825.4,4709.6],[7823.4,4742.6],[7805.6,4741]])
bare(MAP,7888,7919,4726,4754);bare(MAP,7830,7850,4662,4700);bare(MAP,7804,7827,4706,4744);bare(MAP,7887,7925,4685,4722);bare(MAP,7826,7892,4708,4764);bare(MAP,7889,7917,4768,4800)

// ---------------------------------------------------------------- pieces, on a grid of their own for every building
// a runs along the grid, b to the right of it. F: the height of the floor above the sea
function kit(x,z,ux,uz,F){
 const L=Math.hypot(ux,uz),G=M.grid(x,z,ux/L,uz/L),way=o=>[o[0]*G.ux-o[1]*G.uz,0,o[0]*G.uz+o[1]*G.ux],under=(a,b)=>gnd(...G.at(a,b))
 const sides=p=>p.map((q,i)=>{let r=p[(i+1)%p.length],l=Math.hypot(r[0]-q[0],r[1]-q[1]),e=[(r[0]-q[0])/l,(r[1]-q[1])/l];return {p:q,q:r,l,e,out:[e[1],-e[0]],at:(t,d=0)=>[q[0]+e[0]*t+e[1]*d,q[1]+e[1]*t-e[0]*d]}})
 const wall=(p,q,y0,y1,out,colour,type=8,kind='shell')=>face(kind,[at3(G,...p,y0),at3(G,...q,y0),at3(G,...q,y1),at3(G,...p,y1)],way(out),colour,type)
 const pane=(p,q,y0,y1,out,nx,ny,colour=0x2a2c30,kind='trim')=>glazed(kind,[at3(G,...p,y0),at3(G,...q,y0),at3(G,...q,y1),at3(G,...p,y1)],way(out),nx,ny,colour)
 const box=(a0,a1,b0,b1,y0,y1,colour,type=8,kind='trim')=>M.box_(kind,G,(a0+a1)/2,(b0+b1)/2,y0,a1-a0,y1-y0,b1-b0,colour,type)
 const low=(a0,a1,b0,b1)=>Math.min(under(a0,b0),under(a1,b0),under(a1,b1),under(a0,b1))-1
 const sash=(a,b,out,y,w,h,how={})=>{let [x,z]=G.at(a+out[0]*.01,b+out[1]*.01),n=way(out);opening(x,z,F+y,w,h,n[0],n[2],how.rim??WHITE,{round:false,nxw:2,nyw:2,...how,rim:.1})}
 // a wing with its walls and a roof of two slopes. ends: 1 for a hip, 0 for a gable. foot: rubble up to this height
 function wing(a0,a1,b0,b1,eaves,rise,along,{ends=[0,0],colour=WHITE,roof=SLATE,foot=0,trim=WHITE,over=.5,gables=[1,1]}={}){
  let A=along==='a',m=A?(b0+b1)/2:(a0+a1)/2,w=A?(b1-b0)/2:(a1-a0)/2,l0=A?a0:b0,l1=A?a1:b1,E=F+eaves,y0=low(a0,a1,b0,b1)
  for(let {p,q,out} of sides([[a0,b0],[a1,b0],[a1,b1],[a0,b1]])){if(foot)wall(p,q,y0,F+foot,out,STONE,25);wall(p,q,foot?F+foot:y0,E,out,colour)}
  let P=(l,s,t)=>{let k=m+s*(w+(1-t)*over),y=E+rise*t-over*rise/w*(1-t);return A?at3(G,l,k,y):at3(G,k,l,y)},side=s=>A?way([0,s]):way([s,0]),end=s=>A?way([s,0]):way([0,s])
  let i=ends.map(e=>e?w*.95+over:0),L=[l0-over,l1+over]
  for(let s of [-1,1]){let n=side(s);face('shell',[P(L[0],s,0),P(L[1],s,0),P(L[1]-i[1],0,1),P(L[0]+i[0],0,1)],[n[0]*rise,w,n[2]*rise],roof,11);let g=A?[[L[0],m+s*(w+over)],[L[1],m+s*(w+over)]]:[[m+s*(w+over),L[0]],[m+s*(w+over),L[1]]];wall(...g,E-over*rise/w-.2,E-over*rise/w+.04,A?[0,s]:[s,0],trim,8,'trim')}
  for(let k of [0,1]){let s=k?1:-1,n=end(s),l=k?l1:l0;if(ends[k]){face('shell',[P(L[k],-1,0),P(L[k],1,0),P(L[k]-s*i[k],0,1)],[n[0]*rise,w,n[2]*rise],roof,11);continue}
   if(!gables[k])continue
   let c=(t,h)=>A?at3(G,l,m+t*w,E+h):at3(G,m+t*w,l,E+h);face('shell',[c(-1,0),c(1,0),c(0,rise)],n,colour,8)
   for(let t of [-1,1]){let p=P(L[k],t,0),r=P(L[k],0,1),d=v=>[v[0],v[1]-.4,v[2]];for(let e of [1,-1])face('trim',[p,r,d(r),d(p)],n.map(v=>v*e),trim,8)}}}
 const chimney=(a,b,y0,y1,w=1)=>{box(a-w/2,a+w/2,b-.4,b+.4,y0,y1,WHITE);box(a-w/2-.13,a+w/2+.13,b-.53,b+.53,y1,y1+.22,WHITE);for(let s of [-.25,.25])M.turned('trim',...G.at(a+s*w,b),[[.17,y1+.2],[.14,y1+.75]],8,WHITE)}
 const lines=p=>sides(p).map(({p,q})=>[G.at(...p),G.at(...q)])
 return {G,way,under,sides,wall,pane,box,low,sash,wing,chimney,lines,F}}

// ---------------------------------------------------------------- the villa
const V=kit(7893.9,4703.2,.998,.063,7.5)
function villa(){
 const {G,wall,box,sash,sides,chimney,low,F}=V,A0=10.3,A1=24.4,B=15,E=F+7
 for(let {p,q,out} of sides([[A0,0],[A1,0],[A1,B],[A0,B]]))wall(p,q,low(A0,A1,0,B),E,out,PLASTER)
 // the portico: a floor with steps, four round columns, and the eaves that come out over them
 box(A1,28.6,-.4,B+.4,low(A1,28.6,0,B),F,0xb9b4aa,8,'shell');box(A0-.8,29,-.8,B+.8,E,E+.5,WHITE,8,'shell');M.hip(G,A0-.9,29.1,-.9,B+.9,E+.5,3,SLATE,11)
 for(let i=0;i<4;i++)box(28.6+i*.32,28.92+i*.32,6.1,9.1,F-1.6,F-.17*(i+1),0xc4bfb4)
 ;[[.8,0xe3bd4a],[4.3,0x3f74c4],[10.7,0x4a9a66],[14.2,0xc8465a]].forEach(([b,c])=>{let q=G.at(27.7,b);M.turned('trim',...q,[[.52,F],[.52,F+.22],[.44,F+.32],[.41,F+1],[.36,E-.75],[.42,E-.65],[.5,E-.3],[.55,E-.3],[.55,E]],14,[WHITE,WHITE,WHITE,c,WHITE,WHITE,WHITE,WHITE]);furniture.push([...q,...q,.45,false])})
 for(let b of [1.6,4.4,7.5,10.6,13.4]){sash(A1,b,[1,0],4,1.1,1.9);if(b!==7.5){sash(A1,b,[1,0],.25,1.15,2.5);for(let s of [-.95,.95])box(A1,A1+.07,b+s-.28,b+s+.28,F+.2,F+2.8,0xe6e8ea,21)}}
 box(A1,A1+.1,6.75,8.25,F,F+2.8,WHITE);box(A1+.08,A1+.14,7,8,F+.02,F+2.2,0xdfe1e2);M.level(0);V.pane([A1+.12,7],[A1+.12,8],F+2.28,F+2.7,[1,0],3,1)
 for(let a of [12.4,16.4,20.6])for(let [b,o] of [[0,-1],[B,1]])for(let y of [.8,4])sash(a,b,[0,o],y,1.1,1.8)
 // the lower part behind it, and the small tower with eight sides
 V.wing(0,A0+.2,1.6,13.8,5.4,3,'a',{ends:[1,0],colour:PLASTER,gables:[1,0]});for(let a of [2.4,6.4])for(let [b,o] of [[1.6,-1],[13.8,1]])for(let y of [.9,3.4])sash(a,b,[0,o],y,1,1.5)
 let t=G.at(-2.6,6.3);M.turned('shell',...t,[[2.3,F-2],[2.3,F+5]],8,PLASTER,8,Math.PI/8);M.turned('shell',...t,[[2.65,F+4.9],[.05,F+7]],8,SLATE,11,Math.PI/8);box(-1,.4,4.6,8,F-2,F+3.6,PLASTER,8,'shell')
 for(let k of [1,3,5,7]){let r=k*Math.PI/4,n=[Math.cos(r),Math.sin(r)];opening(t[0]+n[0]*2.13,t[1]+n[1]*2.13,F+3.2,.8,1.1,n[0],n[1],WHITE,{round:false,nxw:1,nyw:2,rim:.1})}
 chimney(11,3.4,F+7,F+10.9);chimney(17.3,7.4,F+8,F+11.4);chimney(11,11.6,F+7,F+10.9)}

// ---------------------------------------------------------------- the hall, whose white gable looks down the drive
const H=kit(7844.7,4716.5,.9952,.0984,8.1)
function hall(){
 const {G,wall,pane,box,wing,sash,way,F}=H,A=44.4,W=26.2,m=W/2,E=5.8,R=6.6
 wing(0,A,0,W,E,R,'a',{roof:SLATE,trim:COPPER,over:.55})
 // the bay in the middle of the gable: two white piers up to the roof, and a grey wall between them, set back
 let top=b=>F+E+R*(1-Math.abs(b-m)/m)
 for(let s of [-1,1]){let b0=m+s*3.2-.45,b1=b0+.9;box(A,A+1.7,b0,b1,F-2,top(m+s*3.7)+.1,WHITE,8,'shell')}
 {let p=[[m-3.7,top(m-3.7)],[m,top(m)],[m+3.7,top(m+3.7)]],y=.35;for(let i of [0,1]){let [b,h]=p[i],[c,k]=p[i+1],n=way([0,i?1:-1]);face('shell',[at3(G,A-.2,b,h+y),at3(G,A+2.1,b,h+y),at3(G,A+2.1,c,k+y),at3(G,A-.2,c,k+y)],[n[0]*.5,1,n[2]*.5],SLATE,11);face('trim',[at3(G,A+2.1,b,h+y),at3(G,A+2.1,c,k+y),at3(G,A+2.1,c,k-.35),at3(G,A+2.1,b,h-.35)],way([1,0]),WHITE,8)}}
 wall([A+.06,m-2.75],[A+.06,m+2.75],F+3.5,top(m)-1.6,[1,0],0xb4b8bd,21,'trim')
 for(let b of [m-1.05,m+.35])pane([A+.12,b],[A+.12,b+.7],F+7.4,F+9.6,[1,0],1,4,COPPER)
 M.level(0);face('trim',[[m-.6,6.7],[m+.6,6.7],[m+.6,5.9],[m,5.1],[m-.6,5.9]].map(([b,y])=>at3(G,A+.14,b,F+y)),way([1,0]),0x6f8f80,8) // a plain shield
 box(A,A+2,m-2.75,m+2.75,F+3.1,F+3.5,WHITE);pane([A+.1,m-2.7],[A+.1,m+2.7],F+2.45,F+3.1,[1,0],6,1)
 for(let i of [-1,0,1]){let b=m+i*1.75;box(A+.02,A+.12,b-.72,b+.72,F,F+2.4,DOOR);for(let s of [-.36,.36])pane([A+.15,b+s-.2],[A+.15,b+s+.2],F+1,F+2.1,[1,0],1,2)}
 for(let i=0;i<3;i++)box(A+1.6+i*.4,A+2+i*.4,m-4,m+4,F-1.5,F-.16*i,0xcfc6b4);box(A,A+1.6,m-2.75,m+2.75,F-1.5,F+.02,0xcfc6b4,8,'shell')
 for(let s of [-1,1])for(let y of [.9,3,4.9])pane([A+.05,m+s*6-.55],[A+.05,m+s*6+.55],F+y,F+y+1.5,[1,0],2,3)
 // tall windows on the long sides, and three dormers of copper on each slope
 for(let [b,o] of [[0,-1],[W,1]])for(let a=4;a<A-2;a+=5.4)if(H.under(a,b+o)<F+2.2)pane([a,b+o*.05],[a+2.6,b+o*.05],F+2.9,F+5,[0,o],3,2)
 for(let s of [-1,1])for(let i=0;i<3;i++){let a=(s<0?23.6:22.4)+i*4.6,at=(b,y)=>[a,m+s*b,y],y0=b=>F+E+R*(1-b/m),b0=11.9,b1=8.2,t=F+E+R*(1-b1/m)+.15,f=t-.35;face('shell',[at3(G,a-1.2,m+s*(b0+.2),f),at3(G,a+1.2,m+s*(b0+.2),f),at3(G,a+1.2,m+s*b1,t),at3(G,a-1.2,m+s*b1,t)],[0,1,0],COPPER,8);pane([a-1.1,m+s*b0],[a+1.1,m+s*b0],y0(b0),f,[0,s],2,1)
  for(let e of [-1,1])face('shell',[at3(G,a+e*1.1,m+s*b0,y0(b0)),at3(G,a+e*1.1,m+s*b0,f),at3(G,a+e*1.1,m+s*b1,t)],way([e,0]),COPPER,8)}}
// the two small pavilions before the hall, square, under a pyramid of slate
function pavilion(x,z,blind){let P=kit(x,z,.998,.07,7.75),{box,F,G}=P;box(-2.5,2.5,-2.5,2.5,P.low(-2.5,2.5,-2.5,2.5),F+3.2,WHITE,8,'shell');box(-2.8,2.8,-2.8,2.8,F+3.1,F+3.4,WHITE,8,'shell');M.hip(G,-3.1,3.1,-3.1,3.1,F+3.4,1.7,SLATE,11)
 for(let y of [.6,1.3,2])box(-2.55,2.55,-2.55,2.55,F+y,F+y+.05,CONCRETE);let [u,v]=G.at(2.56,0),n=P.way([1,0]);opening(u,v,F+.05,1.3,2.4,n[0],n[2],WHITE,{glass:!blind,dark:DOOR,rim:.2,nxw:2,nyw:3})}

// ---------------------------------------------------------------- the old school behind the lawn, stone below and plaster above
const S=kit(7870.4,4670.3,.997,.073,9.1)
function school(){
 const {G,wing,sash,box,chimney,F}=S,how={colour:ROSE,roof:PALE_SLATE,foot:3.6},E=7.4
 wing(.2,8.6,.2,39,E,3.1,'b',how);wing(8.4,18,9.5,31,E,3.4,'b',{...how,ends:[1,1]});wing(9.4,17.8,.2,11.4,E,3.1,'b',{...how,gables:[1,0]});wing(6,17.8,30,38.6,E,3.1,'a',{...how,gables:[0,1]});wing(12,19.6,16.4,24.8,E,3.1,'a',{...how,gables:[0,1]})
 box(-.05,18.05,-.05,.25,F+3.55,F+3.85,WHITE)
 // the two gables to Burg Road, with a half round window under each point
 for(let a of [4.4,13.6]){let [x,z]=G.at(a,.19),n=S.way([0,-1]);opening(x,z,F+E+.7,1.7,.86,n[0],n[2],WHITE,{nxw:3,nyw:1,rim:.14});for(let t of [-2.2,2.2])for(let y of [1,4.6])sash(a+t,.2,[0,-1],y,1.05,1.7,{nxw:3,nyw:4})}
 for(let b of [2.6,6,33,36])for(let y of [1,4.6])sash(17.8,b,[1,0],y,1.05,1.7,{nxw:3,nyw:4})
 for(let b of [18,20.6,23.2])for(let y of [4.6])sash(19.6,b,[1,0],y,1,1.8,{nxw:2,nyw:3});{let [x,z]=G.at(19.62,20.6),n=S.way([1,0]);opening(x,z,F+E+.8,1.3,1.3,n[0],n[2],WHITE,{nxw:2,nyw:2,rim:.14});opening(x,z,F+.05,1.7,2.7,n[0],n[2],STONE,{glass:false,dark:DOOR,rim:.3})}
 // the balcony on both sides of the middle gable: arches of stone below, white posts and a white railing above
 for(let [b0,b1] of [[11.6,16.4],[24.8,30]]){box(18,20.4,b0,b1,S.low(18,20.4,b0,b1),F+.1,STONE,25,'shell');box(17.9,20.6,b0,b1,F+3.4,F+3.7,WHITE,8,'shell');box(17.9,20.7,b0,b1,F+6.9,F+7.2,WHITE,8,'shell');box(20.3,20.42,b0,b1,F+4.6,F+4.72,WHITE);for(let b=b0+.1;b<b1;b+=.24)box(20.33,20.39,b,b+.07,F+3.7,F+4.6,WHITE)
  let n=3;for(let i=0;i<n;i++){let b=b0+.3+(b1-b0-.6)*i/(n-1);box(20,20.5,b-.28,b+.28,F,F+3.4,STONE,25);box(20.2,20.45,b-.12,b+.12,F+3.7,F+6.9,WHITE)}for(let i=0;i<2;i++)for(let y of [.7,4.4])sash(18,b0+(b1-b0)*(i+.5)/2,[1,0],y,1.05,2,{nxw:2,nyw:4})}
 for(let b=3;b<38;b+=4.3)for(let y of [1,4.6])if(S.under(-.6,b)<F+y)sash(.2,b,[-1,0],y,1.05,1.6,{nxw:3,nyw:4});for(let a of [2.4,6.2,10.4,14.4])for(let y of [1,4.6])sash(a,a<8?39:38.6,[0,1],y,1.05,1.6,{nxw:3,nyw:4})
 chimney(8.6,12,F+6.5,F+12.2,1.2);chimney(8.6,28.6,F+6.5,F+12.2,1.2)}

// ---------------------------------------------------------------- the classrooms, long and low
const N=kit(7849.7,4655.6,.995,.1,12.6),C=kit(7828.2,4711.7,.9965,.0826,10.6),T=kit(7836.9,4751.2,.9862,.0884,9.4)
const row=(K,p,q,out,step,y=1,h=1.6,w=2.1)=>{let l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.floor(l/step)),e=[(q[0]-p[0])/l,(q[1]-p[1])/l];for(let i=0;i<n;i++){let t=(i+.5)*l/n,c=[p[0]+e[0]*t,p[1]+e[1]*t],g=K.under(c[0]+out[0],c[1]+out[1]);if(g>K.F+y+.4)continue;K.sash(...c,out,y,w,h,{nxw:3,nyw:2})}}
function rooms(){
 N.wing(0,12.6,0,33.2,3.5,4,'b');row(N,[12.6,1],[12.6,32],[1,0],4);row(N,[0,1],[0,32],[-1,0],4);N.box(5.6,6.9,-.06,.02,N.F-.3,N.F+2.2,0x3a5a4c);for(let a of [2.6,9.8])N.sash(a,0,[0,-1],1,1.6,1.5)
 C.wing(0,11.6,0,34,3.6,3.8,'b',{gables:[1,0]});C.wing(-1,14.4,33.4,42.6,3.6,4.2,'a',{ends:[1,1]});row(C,[11.6,1],[11.6,32],[1,0],4);row(C,[0,1],[0,33],[-1,0],4.4);row(C,[0,42.6],[14,42.6],[0,1],4.4,1.2,1.4)
 T.wing(6,33,1.2,6.6,3.4,2.2,'a',{ends:[0,1]});row(T,[8,6.6],[32,6.6],[0,1],4.6,1.2,1.3);row(T,[8,1.2],[32,1.2],[0,-1],4.6)
 M.level(0)}
// the green roof over the open court, on posts
function shade(){let P=kit(7851,4711.6,.998,.09,gnd(7851,4711.6)),{F,G}=P;M.hip(G,-4.6,4.6,-4.8,4.8,F+2.9,2,0x2f6a58,21);for(let a of [-4.2,4.2])for(let b of [-4.4,4.4]){P.box(a-.09,a+.09,b-.09,b+.09,F-1.5,F+3.1,0x2f6a58);let q=G.at(a,b);furniture.push([...q,...q,.12,false])}}

// ---------------------------------------------------------------- Hockney House: grey plaster round the corner, with brown brick between its upper windows
const K=kit(7895.9,4770.5,.9937,.1124,6.45),HOUSE=[[0,0],[16.2,0],[19.8,3.3],[19.7,9.3],[17.9,15.6],[14.5,21.3],[6.2,21.4],[6.2,8],[0,8]]
const GREY_=0xa7abb4,BROWN=0x5b433a,BLACK=0x26282b
function hockney(){
 const {G,sides,wall,pane,box,way,F}=K,T0=F+3.9,TOP=F+8.3,A=sides(HOUSE)
 const board=(s,t0,t1,text,ink,h=.62)=>{let o=s.out,c=s.at((t0+t1)/2,1.55),n=way(o),[x,z]=G.at(...c),g=M.grid(x,z,-n[2],n[0]);M.box_('trim',g,0,0,F+2.95,t1-t0,.85,.12,BLACK);M.level(0);M.words(text,g,0,F+3.38,(t1-t0)*.8,h,ink)}
 for(let s of A){let lo=Math.min(K.under(...s.at(0,.4)),K.under(...s.at(s.l,.4)))-1,i=A.indexOf(s),front=i>=1&&i<=4;wall(s.p,s.q,lo,TOP,s.out,GREY_)
  let c=s.at(s.l/2,-.12),u=Math.abs(s.e[0]),v=Math.abs(s.e[1])
  if(i>5)continue
  // the upper floor: a band of brick, with windows in it
  let n=Math.max(1,Math.round((s.l-.8)/2.5)),w=(s.l-.8)/n;wall(s.at(.4,.05),s.at(s.l-.4,.05),F+5.2,F+7,s.out,BROWN,20,'trim')
  for(let k=0;k<n;k++){let a=.4+k*w+w*.24,b=.4+(k+1)*w-w*.24;pane(s.at(a,.1),s.at(b,.1),F+5.25,F+6.95,s.out,3,2,0xe9eaea)}
  if(!front)continue
  // glass below, and a flat roof over the pavement
  pane(s.at(.5,.06),s.at(s.l-.5,.06),F+.35,F+2.85,s.out,Math.max(2,Math.round(s.l/1.3)),2,0x35383d);wall(s.at(0,.04),s.at(s.l,.04),lo,F+.35,s.out,BROWN,20,'trim')
  let k=i===1?1:-.4,P=(t,d,y)=>at3(G,...s.at(t,d),y);face('shell',[P(0,0,F+3.85),P(s.l,0,F+3.85),P(s.l+.4,1.5,F+3.85),P(k,1.5,F+3.85)],[0,1,0],0xb9bcc2,10);face('shell',[P(0,0,F+3.5),P(s.l,0,F+3.5),P(s.l+.4,1.5,F+3.5),P(k,1.5,F+3.5)],[0,-1,0],0xd5d7da,8);face('shell',[P(k,1.5,F+3.5),P(s.l+.4,1.5,F+3.5),P(s.l+.4,1.5,F+3.85),P(k,1.5,F+3.85)],way(s.out),0xb9bcc2,8)}
 // the grill at the corner under a sloping cream awning, and the shops further on
 for(let i of [1,2]){let s=A[i],t0=i===1?1.6:.2,P=(t,d,y)=>at3(G,...s.at(t,d),y);for(let e of [1,-1])face('trim',[P(t0,1.5,F+3),P(s.l-.2,1.5,F+3),P(s.l-.2,3,F+2.25),P(t0,3,F+2.25)],[0,e,0],0xd9d0ba,8);for(let e of [1,-1])face('trim',[P(t0,3,F+2.25),P(s.l-.2,3,F+2.25),P(s.l-.2,3,F+1.95),P(t0,3,F+1.95)],way(s.out).map(v=>v*e),0xd9d0ba,8)}
 board(A[1],1,A[1].l-.2,'THE HUSSAR GRILL','#d9c48e',.5);board(A[2],.3,5.6,'THE HUSSAR GRILL','#d9c48e',.5);board(A[4],.4,A[4].l-.4,'SOMMA','#f2f2f0');board(A[3],3.2,6.3,'SOMMA','#f2f2f0',.5);{let s=A[3],n=way(s.out),[x,z]=G.at(...s.at(s.l*.42,.04)),g=M.grid(x,z,-n[2],n[0]);M.level(0);M.words('HOCKNEY HOUSE',g,0,F+7.65,4.4,.55,'#e9eaec')}
 M.flat(HOUSE.map(q=>G.at(...q)),TOP-.35,0xaaa79d);for(let s of A)wall(s.at(0,-.02),s.at(s.l,-.02),TOP-.35,TOP,s.out.map(v=>-v),GREY_)
 box(1.6,6,8.6,13,K.low(1.6,6,8.6,13),F+3.6,CONCRETE,8,'shell');box(11.6,13.4,1.2,3,TOP-.4,TOP+.8,0xc9cbcc)
 // the shop of the filling station next door: white walls, and slate that leans in over them
 let s=[[7,22],[14.2,22],[11.6,27.6],[8.8,27.2]],c=[10.4,24.6];for(let {p,q,out} of sides(s)){let lo=Math.min(K.under(...p),K.under(...q))-1,g=t=>[c[0]+(t[0]-c[0])*.62,c[1]+(t[1]-c[1])*.62],o=t=>[c[0]+(t[0]-c[0])*1.13,c[1]+(t[1]-c[1])*1.13];wall(p,q,lo,F+.5,out,0x2b2d30);wall(p,q,F+.5,F+2.7,out,WHITE);let n=way(out);wall(o(p),o(q),F+2.45,F+2.8,out,0x3d3f42);face('shell',[at3(G,...o(p),F+2.8),at3(G,...o(q),F+2.8),at3(G,...g(q),F+4.3),at3(G,...g(p),F+4.3)],[n[0],1,n[2]],0x4b4d50,11);let l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l>5){let e=[(q[0]-p[0])/l,(q[1]-p[1])/l],k=t=>[p[0]+e[0]*t+out[0]*.05,p[1]+e[1]*t+out[1]*.05];pane(k(1),k(l-1),F+.6,F+2.2,out,4,1,0xe6e7e7)}}
 M.flat(s.map(t=>G.at(c[0]+(t[0]-c[0])*.62,c[1]+(t[1]-c[1])*.62)),F+4.3,0x4b4d50)}

// ---------------------------------------------------------------- the name on both white walls at the drive, in plain letters
for(let [p,q] of [[[7924.2,4726.6],[7919,4731.6]],[[7918.9,4744],[7922.2,4746.2]]]){let l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=[(q[1]-p[1])/l,-(q[0]-p[0])/l],m=[(p[0]+q[0])/2,(p[1]+q[1])/2];if(n[0]<0)n=n.map(v=>-v)
 near(MAP,...m,8,()=>{let g=M.grid(m[0]+n[0]*.03,m[1]+n[1]*.03,-n[1],n[0]);M.level(gnd(...m));if(l>5)M.words("RUSTENBURG GIRLS' JUNIOR SCHOOL",g,0,1.15,l*.86,.34,'#27407c');else{M.words("RUSTENBURG GIRLS'",g,0,1.35,l*.8,.28,'#27407c');M.words('JUNIOR SCHOOL',g,0,1,l*.62,.28,'#27407c')}M.level(0)})}

// ---------------------------------------------------------------- trees, cars and the lines of the courts
for(let [x,z,h,w,kind] of [[7920.4,4722.6,13,11,'PLANE'],[7903.4,4724,12,11,'PLANE'],[7919.4,4749.6,14,12,'PLANE'],[7917,4759.4,15,14,'PLANE'],[7905.4,4758.4,15,14,'PLANE'],[7891,4755.4,14,13,'PLANE'],[7880,4752.4,13,11,'PLANE'],[7896.4,4683.4,12,10,'OAK'],[7908,4683,13,12,'OAK'],[7900.4,4697.4,10,9,'OAK'],[7915.6,4674,15,14,'PLANE'],[7901.6,4664.6,14,12,'PLANE'],[7883.4,4713.8,9,7.5,'EVERGREEN'],[7861,4712,12,10,'EVERGREEN'],[7865.4,4694,10,8,'EVERGREEN'],[7840,4702,10,9,'OAK']])big(x,z,h,w,Q[kind])
Q.cypress(MAP,7918.2,4698,15,1.9)
const HEAD=Math.PI/2;for(let [x,z,r] of [[7899.4,4735,HEAD],[7899.2,4738,HEAD],[7899,4744,-HEAD],[7914.6,4748.6,0.1],[7908.6,4748.2,0.1],[7904.8,4748,Math.PI]])Q.CARS.push([x,z,r])
const court=(x,z,w,l)=>{let D=Q.frame(x,z,94.4),W=w/2,L=l/2;near(D,0,0,L+3,()=>{let s=(p,q)=>Q.stroke(D,p,q,.06);for(let o of [-W,W])s([-L,o],[L,o]);for(let d of [-L,0,L])s([d,-W],[d,W]);for(let o of [-W*.75,W*.75])s([-L,o],[L,o]);for(let d of [-6.4,6.4])s([d,-W*.75],[d,W*.75]);s([-6.4,0],[6.4,0])})}
court(7840.4,4680.6,11,23.8);court(7815.6,4725.6,11,23.8)

// ---------------------------------------------------------------- into the square
const at=(b,x,z,r=1.6)=>b[2].some(q=>Math.hypot(q[0]-x,q[1]-z)<r)
const FULL=[[0,0],[44.4,0],[44.4,26.2],[0,26.2]],hollow=(K,...r)=>r.flatMap(([a,b,c,d])=>K.lines([[a,c],[b,c],[b,d],[a,d]]))
const DRAWN=[ // a corner of the outline on the map, its storeys, how it is drawn, and the walls
 [7918.2,4718.9,2,villa,[...hollow(V,[10.3,24.4,0,15],[0,10.4,1.6,13.8],[-.9,0,4.7,7.9]),...V.lines(Array.from({length:8},(_,k)=>[-2.6+2.28*Math.cos((k+.5)*Math.PI/4),6.3+2.28*Math.sin((k+.5)*Math.PI/4)]))]],
 [7844.7,4716.5,3,()=>{hall();pavilion(7893.4,4722.4);pavilion(7892.2,4745,1)},[...H.lines(FULL),...hollow(H,[44.2,46.2,9.4,16.8]),...[[7893.4,4722.4],[7892.2,4745]].flatMap(([x,z])=>hollow(kit(x,z,.998,.07,0),[-2.5,2.5,-2.5,2.5]))]],
 [7870.4,4670.3,2,school,hollow(S,[.2,8.6,.2,39],[8.6,18,.2,38.6],[18,20.5,11.6,30])],
 [7849.7,4655.6,1,rooms,hollow(N,[0,12.6,0,33.2])],
 [7828.2,4711.7,1,()=>{},[...hollow(C,[0,11.6,0,34],[-1,14.4,33.4,42.6]),...hollow(T,[6,33,1.2,6.6])]],
 [7847.4,4706.5,1,shade,[]],
 [7895.9,4770.5,2,hockney,[...K.lines(HOUSE),...hollow(K,[1.6,6,8.6,13]),...K.lines([[7,22],[14.2,22],[11.6,27.6],[8.8,27.2]])]]]
const GONE=[[7897.2,4724.6]] // the map has one of the pavilions
CITY.local.push((area,i,j,data)=>{
 if(area!=='south'||i!==15||j!==9||!data.B||data.junior)return;data.junior=true
 data.B=data.B.filter(b=>!GONE.some(q=>at(b,...q,.5)))
 for(let [x,z,floors,draw,walls] of DRAWN){let b=data.B.find(b=>!b.draw&&at(b,x,z,.5));if(!b)continue;b[0]=floors;b.open=b.route=true;b.draw=()=>{M.level(0);draw();M.level(0)};b.carWalls=walls}
 // the houses behind Hockney House: grey plaster, the first of them under orange tiles
 for(let b of data.B){if(at(b,7893.3,4771.4,.5)){b[0]=2;b.wall=b.paint=0xb3aea4;b.roof=0xc4532f}if(at(b,7891.9,4782.1,.5)){b[0]=1;b.wall=b.paint=0xd9d6cf}if(at(b,7860.5,4701.7,.5)){b.roof=SLATE}if(at(b,7854.3,4704,.5)){b.wall=b.paint=0xe4e3de;b.roof=0x8a8d90}}
 if(data.trees)data.trees=data.trees.filter(([x,z])=>Q.free(x,z,1))
 if(data.walls)data.walls=data.walls.filter(([x,z])=>!(x>7826&&x<7924&&z>4651&&z<4764||inside([[7894,4768],[7918,4772],[7908,4796],[7892,4793]],x,z)))
 deliver(data,i*500,j*500)})
}
