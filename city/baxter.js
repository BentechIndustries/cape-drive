'use strict'
// The Baxter Theatre in Rondebosch, opened in 1977: brown brick that steps back and forth under wide roofs of brown sheet, the
// tall glass front to Main Road, orange domes under the eaves, and the walkway under concrete domes along Baxter Road.
// It stands on a slope: one low storey at Baxter Road, four at Main Road. city/baxter-ground.js makes the land.
// Set out from an aerial picture, and the heights were measured on Street View. None of the pictures are in the game.
{
const M=CITY.mason,Q=CITY.placeKit(),{lay,rect,near,lines_,bare,big,datePalm,palm,clump,free,deliver,inside,MAP}=Q
const {face,glazed,at3,ahead,aside,up}=M
// a runs along the front to Baxter Road's end towards Main Road, b across it to the south
const G=M.grid(7884.6,4509.2,.9725,.233)
const E=22,PLAZA=5.75,YARD=11.8 // the eaves, the forecourt at Main Road and the yard behind, in metres above the sea
const BRICK=0x97816c,PALE=0xa48e79,SHEET=0x61433a,FLAT_ROOF=0x7a574a,STEEL=0x4a3027,CONCRETE=0xb7ada0,NIGHT=0x1b1d20,ORANGE=0xd98a4e,DOME=0x8f8c86
const DEEP=.6 // how far the brick stands back behind the edge of the roof

// ---------------------------------------------------------------- the land
const FACE=[[7861,4573.4],[7868.4,4574.5]],BEND=[[7868,4594],[7870.5,4590.8],[7876,4588.5],[7882,4589.5],[7897.2,4593.7]]
const YARDS=[[[7861,4573.4],[7869.6,4575],[7868,4594],[7861,4594]],[[7869.6,4575],[7877.4,4576.9],[7876,4588.5],[7870.5,4590.8],[7868,4594]],[[7877.4,4576.9],[7883.4,4578.4],[7882,4589.5],[7876,4588.5]],[[7883.4,4578.4],[7900.3,4582.6],[7897.2,4593.7],[7882,4589.5]]]
// the drive that climbs to the yard from Burg Road: z, its west side and its east side
const DRIVE=[[4594,7861,7868],[4598,7861,7867.6],[4605,7860.6,7866.8],[4612,7860.3,7866.2],[4618,7860.3,7866.2],[4624,7860.6,7866.6]]
const RISING=DRIVE.slice(1).map((b,i)=>{let a=DRIVE[i];return [[a[1],a[0]],[a[2],a[0]],[b[2],b[0]],[b[1],b[0]]]})
const floor=(x,z)=>{if(z<=4594)return YARD;let side=townGnd(7862,Math.max(4598,z));if(z<4598)return YARD+(side-YARD)*(z-4594)/4;let t=Math.min(1,Math.max(0,(z-4612)/12));return side*(1-t)+townGnd(x,z)*t}
;(CITY.shelves??=[]).push([7860,7901,4573,4624,(x,z)=>[...YARDS,...RISING].some(p=>inside(p,x,z))?floor(x,z):NaN,floor])

// Main Road's kerb is straight here: d runs along it to the south, o from it towards the theatre
const S=Q.frame(7968.8,4520.7,103.2)
const TAR=4,EARTH=27,SETTS=29,TAN=22,SLABS=20,LAWN=12
lay(MAP,EARTH,[[7868,4588],[7897,4592],[7930,4572],[7946,4577],[7933,4633],[7877,4628]],[[7872,4517],[7882,4510],[7868,4577],[7857,4572],[7865,4545]])
lay(S,EARTH,rect(-6,34,4.4,10.2),rect(63,114,4.4,9),[[2,10],[33,10],[33,30],[2,34]])
lay(S,SLABS,rect(33,64,.3,9.2),rect(-6,33,.3,4.4),rect(64,114,.3,4.4),rect(113,119,.3,10))
lay(MAP,TAN,[[7929,4550.5],[7939,4552.5],[7952.6,4555.4],[7947.8,4575.6],[7927,4571]])
lay(MAP,TAR,[[7876.6,4589],[7882,4590],[7884,4604],[7876.6,4604]],[[7882,4590],[7897.5,4594],[7913,4598],[7931,4602.5],[7929,4609],[7881,4602]],[[7876,4600],[7889,4602.5],[7886.4,4632],[7877,4631]],[[7860.6,4624],[7866.6,4624],[7879,4628],[7878,4632],[7866,4629.5]],[[7860.6,4622],[7867,4622],[7880,4617],[7880,4629],[7866,4629.5]],[[7932,4579],[7936,4580],[7934,4597],[7930,4607],[7925,4602]])
lay(MAP,SETTS,[[7889,4603],[7930.5,4608.5],[7926.5,4634],[7886.8,4629.6]])
for(let p of [...YARDS,...RISING])lay(MAP,TAR,p)
Q.path(MAP,TAN,3,[[7908,4598],[7917,4597.4],[7923,4594.4],[7927.4,4588.6],[7930,4581],[7932.4,4572]])
lay(MAP,TAN,[[7874,4516.5],[7877.4,4512.4],[7884,4502.6],[7896,4506],[7893,4513],[7882,4518]],[[7886.8,4493],[7893.6,4466],[7899.6,4466],[7894,4500],[7886,4508],[7883.6,4503]])
// no trees and walls of the map there
bare(MAP,7868,7946,4508,4606);bare(MAP,7879,7932,4600,4636);bare(MAP,7860,7880,4572,4632);bare(MAP,7884,7901,4464,4510);bare(S,28,62,5,40);bare(MAP,7932,7948,4550,4600)
const WALLED=[[7854,4572],[7858,4555],[7862,4540],[7866,4524],[7880,4508],[7882,4499],[7889,4466],[7894,4428],[7905,4428],[7905,4512],[7885,4530],[7870,4580],[7855,4600],[7844,4600]]

// ---------------------------------------------------------------- pieces
// an upright piece of wall between two places of the grid, between two heights
const wall=(p,q,y0,y1,out,colour=BRICK,type=20,kind='shell')=>face(kind,[at3(G,...p,y0),at3(G,...q,y0),at3(G,...q,y1),at3(G,...p,y1)],[out[0]*G.ux-out[1]*G.uz,0,out[0]*G.uz+out[1]*G.ux],colour,type)
const pane=(p,q,y0,y1,out,nx,ny,colour=0x2a2624)=>glazed('shell',[at3(G,...p,y0),at3(G,...q,y0),at3(G,...q,y1),at3(G,...p,y1)],[out[0]*G.ux-out[1]*G.uz,0,out[0]*G.uz+out[1]*G.ux],nx,ny,colour)
const box=(a0,a1,b0,b1,y0,y1,colour,type=8,kind='trim')=>M.box_(kind,G,(a0+a1)/2,(b0+b1)/2,y0,a1-a0,y1-y0,b1-b0,colour,type)
// the sides of an outline that runs clockwise on the map, each with the way it faces
const sides=p=>p.map((q,i)=>{let r=p[(i+1)%p.length],l=Math.hypot(r[0]-q[0],r[1]-q[1]);return {p:q,q:r,l,out:[(r[1]-q[1])/l,(q[0]-r[0])/l]}})
// the same outline, d metres further in
const inset=(p,d)=>{let s=sides(p);return p.map((q,i)=>{let a=s[(i+p.length-1)%p.length].out,b=s[i].out;return [q[0]-(a[0]+b[0])*d,q[1]-(a[1]+b[1])*d]})}
// a roof of ribbed sheet that leans inwards all round, and lies flat on top
function mansard(p,y,h,run){
 let top=inset(p,run);sides(p).forEach(({p:a,q:b,out},i)=>{let c=top[i],d=top[(i+1)%p.length],n=[out[0]*G.ux-out[1]*G.uz,run/h,out[0]*G.uz+out[1]*G.ux]
  face('shell',[at3(G,...a,y),at3(G,...b,y),at3(G,...d,y+h),at3(G,...c,y+h)],n,SHEET,21);wall(a,b,y-.28,y,out,STEEL,8)})
 M.flat(top.map(q=>G.at(...q)),y+h,FLAT_ROOF)}
// brick up to the roof: the wall, a dark strip of windows, a band over it, and three courses that step out to the eaves
function brick(p,y0,y1,only=()=>true){
 sides(p).forEach((s,i)=>{if(!only(s))return
  let {p:a,q:b,out,l}=s,m=.55,e=[(b[0]-a[0])/l,(b[1]-a[1])/l],k=t=>[a[0]+e[0]*t,a[1]+e[1]*t],push=(q,d)=>[q[0]+out[0]*d,q[1]+out[1]*d]
  wall(a,b,y0,y1-2.3,out);wall(a,b,y1-1.55,y1,out)
  if(l>2.6){wall(a,k(m),y1-2.3,y1-1.55,out);wall(k(l-m),b,y1-2.3,y1-1.55,out);pane(push(k(m),-.3),push(k(l-m),-.3),y1-2.3,y1-1.55,out,Math.round(l/1.4),1)
   face('trim',[at3(G,...k(m),y1-2.3),at3(G,...k(l-m),y1-2.3),at3(G,...push(k(l-m),-.3),y1-2.3),at3(G,...push(k(m),-.3),y1-2.3)],up,PALE,8)}
  else wall(a,b,y1-2.3,y1-1.55,out)
  for(let [d,y] of [[.2,.8],[.4,.53],[.58,.27]]){let c=k(l/2),w=[Math.abs(e[0])*(l/2+d)+Math.abs(out[0])*d,Math.abs(e[1])*(l/2+d)+Math.abs(out[1])*d];box(c[0]-w[0],c[0]+w[0],c[1]-w[1],c[1]+w[1],y1-y,y1-y+.27,PALE,20,'shell')}
  if(l>2)for(let t of [.3,l-.3]){let c=k(t),w=[Math.abs(e[0])*.3+Math.abs(out[0])*.14,Math.abs(e[1])*.3+Math.abs(out[1])*.14];box(c[0]-w[0],c[0]+w[0],c[1]-w[1],c[1]+w[1],y0,y1-.8,PALE,20)}})}
// a row of narrow slots in the brick along a side
function slots({p,q,l,out},y,h=.75,step=.52,from=1,to=l-1){let e=[(q[0]-p[0])/l,(q[1]-p[1])/l],n=Math.floor((to-from)/step);for(let i=0;i<=n;i++)if(i%9<7||n<9){let t=from+i*step,a=[p[0]+e[0]*t+out[0]*.02,p[1]+e[1]*t+out[1]*.02];wall(a,[a[0]+e[0]*.22,a[1]+e[1]*.22],y,y+h,out,NIGHT,8,'trim')}}

// ---------------------------------------------------------------- the theatre
const NORTH=[[0,0],[61.7,0],[61.7,36.8],[0,36.8]]
const SOUTH=[[0,41.4],[45.5,41.4],[56.8,41.4],[56.8,39.9],[59.6,39.9],[59.6,49.3],[55.4,49.3],[55.4,63.2],[52,63.2],[52,71.2],[49.3,71.2],[49.3,76.8],[45.4,76.8],[45.4,80],[31.7,80],[31.7,68.6],[0,68.6]]
const TOWER=[[27.3,43.1],[45.4,43.1],[45.4,65.8],[27.3,65.8]]
// the walls of the auditorium under the north roof, which step back from the column at the entrance
const HALL=[[2,3],[14,3],[14,4.5],[51.5,4.5],[51.5,7.5],[53,7.5],[53,12],[54.5,12],[54.5,17],[56,17],[56,22],[57.6,22],[57.6,28],[55,28],[55,39.9],[2,39.9]]
const under=(a,b)=>gnd(...G.at(a,b))
function theatre(){
 M.level(0)
 // the wing at Baxter Road, the yard and the block that steps down to Main Road
 let walls=inset(SOUTH,DEEP),foot=PLAZA-1.5
 brick(walls,foot,E-.28,({p,q,out})=>!(out[1]<-.5&&Math.max(p[1],q[1])<42))
 mansard(SOUTH,E,2.4,1.9)
 for(let s of sides(walls)){let y=Math.min(under(s.p[0]+s.out[0],s.p[1]+s.out[1]),under(s.q[0]+s.out[0],s.q[1]+s.out[1]));if(s.l<2||s.out[0]<0||s.out[1]<0||s.p[1]<49&&s.q[1]<50||s.q[1]>68&&s.q[0]<31)continue;slots(s,E-11.9);slots(s,y+.75,.8)}
 // stage tower
 let t=inset(TOWER,DEEP);brick(t,E+.5,E+9.7);mansard(TOWER,E+9.98,1.5,1.3)
 // the end by the entrance: rows of small holes, windows round the corner on three floors, a dark board
 {let a=59.02,out=[1,0];for(let y=8.8;y<18.6;y+=1.15)for(let b=41;b<48;b+=1.15)if(!(b>42.6&&b<44.6&&y<10.6))wall([a,b],[a,b+.17],y,y+.17,out,NIGHT,8,'trim')
  for(let y of [9.6,12.2,15.2]){box(57.3,59.45,46.9,49.15,y,y+(y<10?.8:1.9),NIGHT,8);if(y>10){pane([59.5,46.95],[59.5,49.2],y+.1,y+1.8,out,2,1);pane([57.3,49.2],[59.5,49.2],y+.1,y+1.8,[0,1],2,1)}box(57.2,59.6,46.8,49.3,y-.7,y,PALE,20)}
  box(59,59.12,42.7,44.5,PLAZA+2.2,PLAZA+4.9,0x2b2529);for(let b=41;b<46;b+=.6)wall([a,b],[a,b+.2],PLAZA+.7,PLAZA+1.6,out,NIGHT,8,'trim')}
 // the north roof on its steel, with the orange domes below
 mansard(NORTH,E,2.4,1.9)
 let hall=sides(HALL);face('shell',[[0,0],[0,36.8],[61.7,36.8],[61.7,0]].map(q=>at3(G,...q,E-.28)),[0,-1,0],0x5a4034,8)
 for(let {p,q,out,l} of hall){if(out[1]>.5&&p[1]>39)continue
  let west=q[0]<2.1&&p[0]<2.1,door=out[1]<-.5&&p[1]<3.1,glass=p[0]===55&&q[0]===55,lo=Math.min(under(...p),under(...q))-1
  if(glass)continue
  if(door){pane(p,q,17.5,E-.3,out,8,2);wall(p,q,lo,17.5,out);continue}
  if(west){wall([2,39.9],[2,8],lo,E-1.5,out);pane([2,39.9],[2,8],E-1.5,E-.3,out,14,1);pane([2,8],[2,3],17.7,E-.3,out,4,2);wall([2,8],[2,3],lo,17.7,out);continue}
  wall(p,q,lo,E-1.7,out);if(l>1.2)pane([p[0]-out[0]*.5,p[1]-out[1]*.5],[q[0]-out[0]*.5,q[1]-out[1]*.5],E-1.7,E-.3,out,Math.max(1,Math.round(l/1.6)),1)}
 face('trim',[[14,4.5],[51.5,4.5],[51.5,7.5],[53,7.5],[53,12],[54.5,12],[54.5,17],[56,17],[56,22],[57.6,22],[57.6,28],[14,28]].slice(0,2).concat([[51.5,28],[14,28]]).map(q=>at3(G,...q,E-1.7)),up,BRICK,8)
 // pilasters of brick that lean on each step
 for(let [a,b0,b1] of [[51.5,4.5,7.5],[53,7.5,12],[54.5,12,17],[56,17,22],[57.6,22,28]])box(a,a+.3,b1-.8,b1,PLAZA-1,E-2.2,PALE,20,'shell')
 for(let a=16.5;a<51;a+=5)box(a,a+.7,4.2,4.5,Math.min(under(a,3.8),16)-1,E-2.2,PALE,20)
 for(let [b0,n] of [[1.9,13]])for(let i=0;i<n;i++)for(let j=0;j<3;j++){let a=60.1-j*2.75,b=b0+i*2.72;if(HALL.length&&a<58.8-(b<22?1.4:0)-(b<17?1.4:0)-(b<12?1.4:0)&&!(b>28))continue;dish(a,b)}
 for(let i=0;i<22;i++)for(let j=0;j<1;j++)dish(1.9+i*2.75,1.55);for(let i=1;i<12;i++)dish(.95+.0,1.55+i*2.72,.85)
 for(let b=.55;b<36.8;b+=2.72)box(b>27?55:50.5,61.5,b-.09,b+.09,E-.72,E-.28,STEEL);for(let a of [61.45,58.7,55.95])box(a-.09,a+.09,a<57?28:.2,36.6,E-.85,E-.4,STEEL)
 box(.2,61.5,.1,.28,E-.7,E-.28,STEEL);box(.1,.28,.2,36.6,E-.7,E-.28,STEEL)
 // on the garden side: a white frame with fins before the windows
 box(24.2,27,.6,4.5,12,E-.4,0xe6e3da,8,'shell');for(let a=14.6;a<24;a+=1.9)box(a-.14,a+.14,1.2,4.5,13,E-.4,0xe6e3da,8,'shell');pane([14.2,4.4],[24.2,4.4],16.8,E-1.8,[0,-1],6,2)
 // concrete columns under the edge of the roof
 for(let [a,b,w] of [[60.6,27,1],[60.6,9.5,.8]])box(a-.35,a+.35,b-w/2,b+w/2,PLAZA-1.5,E-.3,CONCRETE,8,'shell')
 // the glass front: doors, two floors behind glass, and a gallery that is open below the domes
 {let a=55,b0=28,b1=39.9,out=[1,0],P=PLAZA;box(54.8,59,b1-.15,b1+.35,P-1.5,E-1.5,BRICK,20,'shell')
  pane([a,b0],[a,b1],P-.2,P+2.85,out,8,1,0x17181a);box(a-1,a+1.6,b0,b1,P+2.85,P+3.4,CONCRETE);pane([a+.4,b0],[a+.4,b1],P+3.4,P+5.85,out,8,1,0x202124);box(a-1,a+1.6,b0,b1,P+5.85,P+6.4,CONCRETE)
  M.face('rail',[[a+1.5,b0,P+6.4],[a+1.5,b1,P+6.4],[a+1.5,b1,P+7.4],[a+1.5,b0,P+7.4]].map(q=>at3(G,...q)),aside(G,1),0xb9cdd2,14)
  pane([a+.4,b0],[a+.4,b1],P+6.4,P+11.75,out,6,3);box(a-3,a+1.6,b0,b1,P+11.75,P+12.35,CONCRETE)
  M.face('rail',[[a+1.5,b0,P+12.35],[a+1.5,b1,P+12.35],[a+1.5,b1,P+13.35],[a+1.5,b0,P+13.35]].map(q=>at3(G,...q)),aside(G,1),0xb9cdd2,14)
  pane([a-2.6,b0],[a-2.6,b1],P+12.35,E-.3,out,6,1)}
 // between the roofs: the lights over the foyer, and the box for the machines
 box(0,45.5,36.8,41.4,E-4.5,E+.5,0xcfccc4,8,'shell');for(let i=0;i<11;i++){let a=1.7+i*3.1;box(a-1.3,a+1.3,37.8,40.4,E+.5,E+.8,0xe2dfd6);M.turned('trim',...G.at(a,39.1),[[1,E+.8],[.85,E+1.15],[.5,E+1.4],[.02,E+1.5]],10,0xb98f68)}
 box(45.5,56.8,36.5,41.4,E-6,E+2.6,BRICK,20,'shell');box(45.3,57,36.3,41.6,E+2.6,E+2.8,SHEET,8,'shell')
}
const dish=(a,b,r=1.05)=>M.turned('trim',...G.at(a,b),[[r,E-.42],[r*.8,E-.55],[r*.4,E-.64],[.02,E-.67]],12,ORANGE)

// ---------------------------------------------------------------- walls and fences
// a brick wall between two places of the map with a coping, which also holds the higher ground on one side of it
function hold(p,q,over=.9,{slot=0,colour=BRICK,type=20,thick=.36}={}){
 let l=hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.ceil(l/3.5)),u=[(q[0]-p[0])/l,(q[1]-p[1])/l],o=[-u[1],u[0]],pt=i=>[p[0]+u[0]*l*i/n,p[1]+u[1]*l*i/n]
 for(let i=0;i<n;i++){let a=pt(i),b=pt(i+1);near(MAP,(a[0]+b[0])/2,(a[1]+b[1])/2,l/n/2+1,()=>{
  let ends=[a,b].map((v,k)=>{let i=k?-.05:.05,g=[-.5,.5].map(t=>gnd(v[0]+o[0]*t+u[0]*i,v[1]+o[1]*t+u[1]*i));return [Math.min(...g)-.6,Math.max(...g)+over]}),P=(v,s,y)=>[v[0]+o[0]*s*thick/2,y,v[1]+o[1]*s*thick/2]
  for(let s of [-1,1])face('trim',[P(a,s,ends[0][0]),P(b,s,ends[1][0]),P(b,s,ends[1][1]),P(a,s,ends[0][1])],[o[0]*s,0,o[1]*s],colour,type)
  for(let s of [-1.35,1.35])face('trim',[P(a,s,ends[0][1]),P(b,s,ends[1][1]),P(b,s,ends[1][1]+.12),P(a,s,ends[0][1]+.12)],[o[0]*s,0,o[1]*s],CONCRETE)
  face('trim',[P(a,-1.35,ends[0][1]+.12),P(b,-1.35,ends[1][1]+.12),P(b,1.35,ends[1][1]+.12),P(a,1.35,ends[0][1]+.12)],up,CONCRETE)
  for(let [v,k,s] of [[a,0,-1],[b,1,1]])face('trim',[P(v,-1.35,ends[k][0]),P(v,1.35,ends[k][0]),P(v,1.35,ends[k][1]+.12),P(v,-1.35,ends[k][1]+.12)],[u[0]*s,0,u[1]*s],colour,type)
  if(slot)for(let t=.3;t<l/n-.2;t+=.5){let v=[a[0]+u[0]*t+o[0]*(thick/2+.02)*slot,a[1]+u[1]*t+o[1]*(thick/2+.02)*slot],w=[v[0]+u[0]*.2,v[1]+u[1]*.2],y=ends[0][1]-2.6;if(y>ends[0][0]+1)face('trim',[[v[0],y,v[1]],[w[0],y,w[1]],[w[0],y+1.4,w[1]],[v[0],y+1.4,v[1]]],[o[0]*slot,0,o[1]*slot],NIGHT,8)}
  furniture.push([...a,...b,thick/2,false])})}}
const run=(l,over,how)=>{for(let i=1;i<l.length;i++)hold(l[i-1],l[i],over,how)}
// round the gardens at Baxter Road, from the entrance to the corner of the building
run([G.at(1.9,9),[7876.4,4517],[7873.2,4521],[7868.4,4528.4],[7866.8,4535.6],[7864.9,4545],[7861.6,4558.2],[7858.3,4568.7],[7857.2,4572.2],[7861,4573.4],G.at(.6,67.4)],1.05)
run([[7861,4573.4],[7861,4594],[7861,4598],[7857,4598.6],[7852.4,4592],[7852.4,4585],[7854.6,4580],[7857.2,4572.2]],.7);run(BEND,1,{slot:-1});run([BEND[0],[7867.6,4598],[7866.8,4605],[7866.2,4612],[7866.2,4618],[7867.6,4620.4],[7871,4618.6],[7874.8,4612],[7876,4602],BEND[2]],.7)
// behind the walkway, up to the building, and on along the garden to where the green fence comes round
run([[7898.6,4428.5],[7900.2,4445],[7900.8,4451],[7900.6,4456.7],[7899.7,4464.4],[7895.5,4482.5],[7892.6,4495],[7893.4,4500.4],[7896,4506.6],G.at(9.5,4.2)],.75)
const green=['fence',{h:2,t:.05,col:0x1f5a41,type:21}],door=['gate',{h:2,col:0x1f5a41,type:21}]
{let l=[[...G.at(59.2,25.2)],[7942,4552.4],[7945.4,4553.1],...[33.4,20,8,0].map(d=>S.at(d,10.2)),[7955.4,4508],[7952.6,4500],[7949.2,4486],[7951.6,4466],[7951.2,4452],[7947,4442],[7940.4,4437],[7928,4433],[7906,4425.4],[7898.6,4428.5]];lines_(MAP,l.map((q,i)=>i===l.length-1?q:[...q,...(i===1?door:green)]))}
// Table Mountain sandstone along Main Road, from the sign to the corner of Burg Road, and a hedge from there to the gate
const rubble=['wall',{h:1.65,t:.5,stone:1,col:0xb8a58a,cap:0xb3a793}],hedge=['hedge',{h:1.5,t:1.1}]
{let q=[S.at(56.5,9),...[70,85,100,113].map(d=>S.at(d,9)),[7930,4634.6],[7910,4632.4],[7890.4,4630.2]];lines_(MAP,q.map((p,i)=>i===q.length-1?p:[...p,...(i<4?rubble:hedge)]))}
run([S.at(56.5,9),[7941,4574.4],[7938.6,4573.8]],1.5)

// ---------------------------------------------------------------- what stands outside
const post=(x,z,r=.2)=>furniture.push([x,z,x,z,r,false])
const block_=(K,d,o,y,h,w,l,colour,type=8)=>Q.slab(K,'trim',d,o,y,h,w,l,colour,type)
// the sign on the end of the stone wall
near(S,54.5,8.6,5,()=>{let g=S.level(54.5,8.6);block_(S,54.4,8.6,g-.4,1.6,4,1.1,0xe9e6de);block_(S,54.4,8.6,g+1.2,.95,3.9,.9,ORANGE);block_(S,54.4,8.6,g+2.2,1.2,1.7,.9,ORANGE);M.level(g)
 for(let s of [-1,1]){let [x,z]=S.at(54.4,8.6-s*.47),n=S.toWorld(0,-s);M.words('BAXTER',M.grid(x,z,-n[1],n[0]),0,1.67,3.3,.6,'#1b1614')}Q.solid(S,[52.8,8.6],[56,8.6],.55)})
// the gatehouse under its white slab
near(MAP,7936.6,4571.4,6,()=>{let g=gnd(7936.6,4571.4),K=Q.frame(7936.6,4571.4,13.5);block_(K,0,0,g+2.5,.28,5,3.2,0xe8e4da);block_(K,1.2,.3,g-.4,2.9,1.9,1.8,BRICK,20);block_(K,-2.1,.3,g-.4,2.9,.4,1.9,BRICK,20);block_(K,1.2,-.63,g+1,1,1.1,.05,NIGHT);Q.solid(K,[.6,.3],[1.8,.3],.9);Q.solid(K,[-2.1,-.5],[-2.1,1.1],.2)})
for(let d=35;d<54;d+=2.6)near(S,d,8.4,1,()=>{let [x,z]=S.at(d,8.4),g=gnd(x,z);block_(S,d,8.4,g-.2,.72,.55,.55,0xb4aea2);post(x,z,.3)}) // blocks of concrete keep cars off the forecourt
for(let [x,z] of [[7940.4,4556],[7932.6,4585],[7913,4600.4],[7896,4608],[7908,4619],[7921,4622],[7893,4624]])near(MAP,x,z,2,()=>{let g=gnd(x,z);M.level(g);M.turned('trim',x,z,[[.07,-.2],[.05,3.3]],7,0x4c5054);M.turned('trim',x,z,[[.05,3.3],[.26,3.4],[.26,3.75],[.02,3.9]],10,0xf2f0ea);post(x,z,.1)})
// the walkway: a thin roof of concrete on black posts with a shallow dome over each bay
const WALK=[[7897.6,4467],[7889.6,4500.6]],BAYS=12
for(let i=0;i<BAYS;i++){let t=(i+.5)/BAYS,x=WALK[0][0]+(WALK[1][0]-WALK[0][0])*t,z=WALK[0][1]+(WALK[1][1]-WALK[0][1])*t,K=Q.frame(x,z,103.4);near(K,0,0,3,()=>bay(K,x,z,2.9))}
for(let [x,z] of [[7886.6,4505.2],[7889.4,4506.2]])near(MAP,x,z,3,()=>bay(Q.frame(x,z,13.5),x,z,2.9))
function bay(K,x,z,w){let g=gnd(x,z);block_(K,0,0,g+2.5,.2,w,3,0xa9a59c);M.level(g);M.turned('trim',x,z,[[1.22,2.7],[1.05,3.02],[.62,3.26],[.02,3.36]],14,DOME);for(let o of [-1.25,1.25]){let p=K.at(0,o);block_(K,0,o,gnd(...p)-.2,g+2.7-gnd(...p),.12,.12,0x1d1f21);post(...p,.08)}}
CITY.baxterBay=bay // for city/college-of-music.js, across the road
for(let [x,z] of [[7893.2,4502.6],[7892.2,4505.8]])near(MAP,x,z,3,()=>{let K=Q.frame(x,z,13.5),g=gnd(x,z);block_(K,0,0,g-.5,4.3,2.7,2.5,BRICK,20);block_(K,0,0,g+3.8,.12,2.9,2.7,CONCRETE);Q.solid(K,[-.2,0],[.2,0],1.15)})
for(let [x,z] of [[7884.6,4502.4],[7883,4505.4],[7881,4508.4],[7878.9,4511.2],[7876.6,4513.8]])near(MAP,x+1.4,z+.8,1,()=>{let g=gnd(x+1.4,z+.8);M.level(g);M.turned('trim',x+1.4,z+.8,[[.17,-.2],[.17,.85],[.01,.87]],10,0xa79b88,8);post(x+1.4,z+.8,.17)})
// the bar at the gate in Burg Road, up
near(MAP,7889.4,4629.6,3,()=>{let g=gnd(7889.4,4629.6);block_(MAP,7889.4,4629.6,g-.2,1.25,.35,.35,0xd9d6cc);beam(0xf0efe9,7889.4,1,4629.6,7888.2,5.4,4629.4,.09);post(7889.4,4629.6,.25)})
// in the yard and before the west wing: doors
near(MAP,7889,4581,12,()=>{M.level(0);for(let a of [6,20])box(a-1.6,a+1.6,67.98,68.12,YARD-.1,YARD+2.6,0x5a3a30,21)})

// cars on the setts, and by the side of the building
for(let [o,n] of [[4607.5,15],[4614,15],[4622.6,14],[4629.2,12]])for(let i=0;i<n;i++){let x=7892.5+i*2.55,z=o+(x-7892)*.115;if(hash(x,z)<.68&&x<7927.5-(z-4608)*.12)Q.CARS.push([x,z,hash(z,x)<.6?-.12:Math.PI-.12,true])}
Q.CARS.push([7863.6,4579.6,1.3,true],[7863.4,4583,1.3,true])

// ---------------------------------------------------------------- what grows there
const LEAF={...Q.PLANE}
for(let [x,z,h,w] of [[7893,4618.6,9,8],[7902,4619.6,10,9],[7911,4620.6,9.5,9],[7920,4621.6,10,9],[7930.6,4614,12,10],[7929.4,4627,12,10]])big(x,z,h,w,LEAF)
big(7871.4,4611,9,8,Q.EVERGREEN);big(7852.6,4590,11,9,Q.EVERGREEN);big(7857,4603,10,8,Q.EVERGREEN)
big(7901.6,4600.6,5.4,5,{...Q.GLOSSY,leaf:[0xe6e8c0,0xcfd8a0,0xf2f0d8]})
datePalm(...S.at(12,14.5),11);palm(...S.at(22,16),9);datePalm(...S.at(38.6,14),9.5,.3);palm(7873,4546,6)
for(let [x,z,h,w] of [[7937,4541,9,7],[7946,4540,9,7],[7945,4527,8,7],[7949,4530,9,7]])big(x,z,h,w,Q.EVERGREEN)
const shrubs=(list,w,h,colours)=>{for(let [x,z] of list)near(MAP,x,z,2,()=>{let k=.75+.5*hash(x,z);clump(x,z,h*k*.42,w*k,h*k,colours[Math.floor(hash(z,x)*colours.length)])})}
const row=(p,q,n)=>Array.from({length:n},(_,i)=>{let t=(i+.5)/n;return [p[0]+(q[0]-p[0])*t+.8*hash(i,p[0])-.4,p[1]+(q[1]-p[1])*t+.8*hash(p[1],i)-.4]})
shrubs([...row([7917,4592],[7925,4582],7),...row([7929,4578],[7930.6,4573.6],3),...row([7940.6,4577],[7931.4,4616],14)],2.1,2.2,[0xe4e8cc,0x9db870,0xc3d59a])
shrubs([...row([7873,4524],[7866.4,4554],11),...row([7865.4,4557],[7862,4571],7),...row([7879,4522],[7871,4560],10),...row([7858,4577],[7857.4,4600],8)],1.9,2.4,[0x86a55e,0x9ab46c,0xb7bf62])
shrubs(row([7872.4,4595],[7870,4616],7),1.8,1.7,[0x8dab60,0xa3bb74])
for(let [x,z,l] of [[7878,4526,2.4],[7875.6,4534,2.6],[7870.6,4550,2.4],[7867.6,4562,2.2]])near(MAP,x,z,3,()=>{for(let i=0;i<5;i++)Q.tuft(x+1.3*Math.cos(i*2.4),1.5+.4*(i%3),z+1.3*Math.sin(i*2.4),l,0x7f9f58)})
// three white sails over the terrace of the west wing
near(MAP,...G.at(-3,60),8,()=>{for(let b of [54.6,58,61.4]){let g=gnd(...G.at(-5.4,b+1.3)); M.level(0);let P=[[.2,b,20.6],[.2,b+3,20.6],[-5.4,b+1.4,g+2.3]].map(q=>at3(G,...q));for(let s of [1,-1])face('trim',P,[0,s,0],0xf1eee4,8);M.turned('trim',...G.at(-5.4,b+1.4),[[.05,g-.2],[.05,g+2.4]],7,0x55585a);post(...G.at(-5.4,b+1.4),.07)}})
near(MAP,7871.8,4545.6,3,()=>{let g=gnd(7871.8,4545.6);M.level(g);M.turned('trim',7871.8,4545.6,[[1.25,-.3],[1.25,2],[.4,2.5],[.02,2.55]],14,0x3f7d5c);post(7871.8,4545.6,1.25)}) // a water tank

// ---------------------------------------------------------------- into the squares
const mapLine=p=>sides(p).map(({p,q})=>[G.at(...p),G.at(...q)])
CITY.local.push((area,i,j,data)=>{
 if(area!=='south'||i!==15||j!==8&&j!==9||!data.B||data.baxter)return;data.baxter=true
 for(let b of data.B)if(/^Baxter Theatre/.test(b[3])){b[0]=5;b.open=b.route=true;b.draw=theatre;b.carWalls=[...mapLine(inset(SOUTH,DEEP)).filter(w=>w),...mapLine(HALL)]}
 for(let k of ['trees','cars','lamps','things'])if(data[k])data[k]=data[k].filter(([x,z])=>free(x,z,k==='trees'?1:0))
 if(data.walls)data.walls=data.walls.filter(([x,z])=>!inside(WALLED,x,z)&&free(x,z,0))
 deliver(data,i*500,j*500)})
}
