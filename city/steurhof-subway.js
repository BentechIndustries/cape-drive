'use strict' // keeps the names of the functions below out of the game's own
// The subway at Steurhof station: people on foot get from Cannon Street under both platforms and the tracks to Prince Avenue. Stairs
// go down from the pavement of Cannon Street. On the side of Prince Avenue the ground is lower: a few steps lead up to a door in the
// wall under the platform, with a flight of steps up to the platform on either side of it. Read off Street View of September 2025 and
// October 2026 by eye, which was only looked at. How deep it is and what it looks like inside are guesses.
// Loaded after city/underpasses.js, which cuts the pit, and before city/trains.js, which draws the platforms and the tracks.
if(CITY.rails&&CITY.cutPit){
const {face,mesh,sheetOf,shade,plain}=CITY.pitKit
// Places are [s,d] as in city/diep-river-stations.js: metres to the south, and metres to the west of the middle of the tracks
const A=[7757.2,12436],U=[-14/224.437,224/224.437],at=(s,d)=>[A[0]+U[0]*s-U[1]*d,A[1]+U[1]*s+U[0]*d],along=(x,z)=>[(x-A[0])*U[0]+(z-A[1])*U[1],-(x-A[0])*U[1]+(z-A[1])*U[0]]
const S0=81,S1=83.4,MID=82.2,FLOOR=11.95 // the walls, the middle and the floor
const EAST=[-11.3,-6.2,19],WEST=[6.6,9.5,11],WELL=-6.6,FRONT=9.6 // both flights: from, to, steps. Where the well ends, and the wall with the door
const TRACKS=14.62,ROOF=13.88,HIGH=15.68 // the tracks, and the ceiling under them and under the platforms
const top=d=>d>0?16:16+Math.max(0,-d-3.8)*.074 // of the platforms
const street=townGnd(...at(MID,EAST[0]-.2)),yard=townGnd(...at(MID,FRONT+.2)),up=(street-FLOOR)/EAST[2],rise=(yard-FLOOR)/WEST[2],run=(EAST[1]-EAST[0])/EAST[2],go=(WEST[1]-WEST[0])/WEST[2]
const floor=d=>d<EAST[1]?street-up*Math.min(EAST[2],Math.floor((d-EAST[0])/run)+1):d>WEST[0]?Math.min(yard,FLOOR+rise*(Math.floor((d-WEST[0])/go)+1)):FLOOR
CITY.cutPit('Steurhof',[[S0,EAST[0]],[S1,EAST[0]],[S1,FRONT],[S0,FRONT]].map(q=>at(...q)),(x,z)=>floor(along(x,z)[1]))

// Both platforms are cut in two here. The pieces over the subway are drawn below, and no shelter stands on them or at the stairs
{let list=CITY.rails.platforms,cut=[]
 for(let i=list.length;i--;){let q=list[i].map(p=>along(...p));if(!q.every(([s,d])=>s>-5&&s<230&&Math.abs(d)<14)||!q.some(p=>p[0]<S0)||!q.some(p=>p[0]>S1))continue
  for(let [edge,side] of [[S0-.02,1],[S1+.02,-1]]){let r=[],keep=p=>(edge-p[0])*side>=0
   q.forEach((p,k)=>{let n=q[(k+1)%q.length];if(keep(p))r.push(p);if(keep(p)!==keep(n)){let t=(edge-p[0])/(n[0]-p[0]);r.push([edge,p[1]+(n[1]-p[1])*t])}})
   cut.push(r.map(p=>at(...p)))}
  list.splice(i,1)}
 list.push(...cut)
 let before=CITY.onPlatform;CITY.onPlatform=(x,z)=>before?.(x,z)||Math.abs(along(x,z)[0]-MID)<16&&Math.abs(along(x,z)[1])<14}

const o=sheetOf(),lit=sheetOf(),blue=shade(0x3f82d0),grey=shade(0x8d95a4),pale=shade(0xc4c8cd),dim=shade(0x80858c),stone=shade(0xaaa79f),tread=shade(0xb4b1a8),dark=shade(0x77746d),slab=shade(0x9a958b),line=shade(0xd9b23c)
const P=(s,d,y)=>{let [x,z]=at(s,d);return [x,y,z]},N=(s,d)=>[U[0]*s-U[1]*d,0,U[1]*s+U[0]*d]
const flat=(s0,s1,d0,d1,y,c,way=1,y1=y)=>face(o,[P(s0,d0,y),P(s1,d0,y),P(s1,d1,y1),P(s0,d1,y1)],[0,way,0],c) // y at d0, y1 at d1
const across=(s0,s1,d,y0,y1,way,c)=>face(o,[P(s0,d,y0),P(s1,d,y0),P(s1,d,y1),P(s0,d,y1)],N(0,way),c)
const side=(s,d0,d1,y0,y1,way,c,b0=y0,b1=y1)=>face(o,[P(s,d0,y0),P(s,d1,b0),P(s,d1,b1),P(s,d0,y1)],N(way,0),c)
const block=(s0,s1,d0,d1,y0,y1,c,t=c)=>{flat(s0,s1,d0,d1,y1,t);flat(s0,s1,d0,d1,y0,c,-1);across(s0,s1,d0,y0,y1,-1,c);across(s0,s1,d1,y0,y1,1,c);side(s0,d0,d1,y0,y1,-1,c);side(s1,d0,d1,y0,y1,1,c)}
// a steel tube between two points
const tube=(a,b,w=.055)=>{let l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,n=[-(b[1]-a[1])/l*w/2,(b[0]-a[0])/l*w/2],Q=(q,e,h)=>P(q[0]+n[0]*e,q[1]+n[1]*e,q[2]+h);for(let [h,v] of [[w,1],[0,-1]])face(o,[Q(a,-1,h),Q(b,-1,h),Q(b,1,h),Q(a,1,h)],[0,v,0],blue);for(let e of [-1,1])face(o,[Q(a,e,0),Q(b,e,0),Q(b,e,w),Q(a,e,w)],N(n[0]*e,n[1]*e),blue)}
const post=(s,d,y,h,c=blue,w=.06)=>block(s-w/2,s+w/2,d-w/2,d+w/2,y,y+h,c)
const rail=(a,b,every=1.5)=>{let n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/every)),m=t=>a.map((v,i)=>v+(b[i]-v)*t);for(let i=0;i<=n;i++)post(...m(i/n),1);for(let h of [.5,.96])tube([a[0],a[1],a[2]+h],[b[0],b[1],b[2]+h])}

// ---------------------------------------------------------------- the stairs, the passage and its walls
for(let i=0;i<EAST[2];i++){let d=EAST[0]+i*run,y=street-up*(i+1);flat(S0,S1,d,d+run,y,tread);across(S0,S1,d,y,y+up,1,stone)}
flat(S0,S1,EAST[1],WEST[0],FLOOR,dark)
for(let i=0;i<WEST[2];i++){let d=WEST[0]+i*go,y=FLOOR+rise*(i+1);flat(S0,S1,d,d+go,y,tread);across(S0,S1,d,y-rise,y,-1,stone)}
flat(S0,S1,WEST[1],FRONT,yard,tread)
for(let [s,way] of [[S0,1],[S1,-1]]){
 side(s,EAST[0],-10.4,FLOOR-.2,street+.18,way,grey);side(s,-10.4,WELL,FLOOR-.2,top(-10.4)+.16,way,grey,FLOOR-.2,top(WELL)+.16)
 side(s,WELL,-3.9,FLOOR-.2,HIGH,way,dim);side(s,-3.9,3.9,FLOOR-.2,TRACKS,way,dim);side(s,3.9,FRONT,FLOOR-.2,HIGH,way,dim)
 // the kerbs round the well, with blue rails on them
 let u=s-way*.16;flat(Math.min(s,u),Math.max(s,u),EAST[0],-10.4,street+.18,stone);side(u,EAST[0],-10.4,street-.3,street+.18,-way,grey)
 flat(Math.min(s,u),Math.max(s,u),-10.4,WELL,top(-10.4)+.16,stone,1,top(WELL)+.16);side(u,-10.4,WELL,top(-10.4)-.1,top(-10.4)+.16,-way,grey,top(WELL)-.1,top(WELL)+.16)
 across(Math.min(s,u),Math.max(s,u),EAST[0],street-.3,street+.18,-1,grey);across(Math.min(s,u),Math.max(s,u),-10.4,street,top(-10.4)+.16,-1,grey)
 rail([s-way*.08,-10.3,top(-10.4)+.14],[s-way*.08,WELL,top(WELL)+.14]);rail([s-way*.08,EAST[0]+.05,street+.16],[s-way*.08,-10.4,street+.16])
 tube([s+way*.1,EAST[0]+.1,street+.75],[s+way*.1,EAST[1],FLOOR+.95])}
flat(S0,S1,WELL,-3.9,HIGH,dim,-1);flat(S0,S1,-3.9,3.9,ROOF,dim,-1);flat(S0,S1,3.9,FRONT,HIGH,dim,-1)
across(S0,S1,-3.9,ROOF,HIGH,-1,dim);across(S0,S1,3.9,ROOF,HIGH,1,dim)
flat(S0,S1,-4.3,4.2,TRACKS,shade(0x6f675c))
for(let d of [-4.9,-1.2,2.4,6])face(lit,(y=>[P(MID-.08,d-.6,y),P(MID+.08,d-.6,y),P(MID+.08,d+.6,y),P(MID-.08,d+.6,y)])((Math.abs(d)<3.9?ROOF:HIGH)-.02),[0,-1,0],shade(0xf2efe2))
// the platforms over it, and the wall with the door towards Prince Avenue
flat(S0-.03,S1+.03,WELL,-3.8,top(WELL),slab,1,top(-3.8));flat(S0-.03,S1+.03,3.7,FRONT,top(5),slab)
across(S0-.03,S1+.03,WELL,HIGH,top(WELL),-1,grey);across(S0-.03,S1+.03,-3.8,TRACKS-.3,top(-3.8),1,dark);across(S0-.03,S1+.03,3.7,TRACKS-.3,top(5),-1,dark)
for(let d of [-4.5,4.4])flat(S0-.03,S1+.03,d-.06,d+.06,top(d<0?-4.5:5)+.012,line)
rail([S0+.02,WELL-.06,top(WELL)],[S1-.02,WELL-.06,top(WELL)])
across(S0-.03,S1+.03,FRONT,HIGH,top(5),1,pale)
for(let [a,b] of [[S0-.03,MID-.9],[MID+.9,S1+.03]])block(a,b,FRONT-.25,FRONT,yard-.3,HIGH,pale)

// ---------------------------------------------------------------- steps up to the platforms: from s to s, from d to d, and which way they go up
const flight=(s0,s1,d0,d1,y0,y1,n,way)=>{for(let i=0;i<n;i++){let y=y0+(y1-y0)*(i+1)/n,t=way==='d'?[d0+(d1-d0)*i/n,d1]:[s0+(s1-s0)*i/n,s1],[a,b]=[Math.min(...t),Math.max(...t)]
 way==='d'?block(s0,s1,a,b,y-(y1-y0)/n-(i?0:.5),y,stone,tread):block(a,b,d0,d1,y-(y1-y0)/n-(i?0:.5),y,stone,tread)}}
for(let [a,b] of [[79.1,80.8],[83.6,85.3]]){let g=townGnd(...at((a+b)/2,-12.4));flight(a,b,-12.5,-10.35,g,top(-10.4),7,'d');for(let s of [a+.06,b-.06])if(Math.abs(s-MID)>2)rail([s,-12.4,g+.1],[s,-10.4,top(-10.4)],2.2)}
for(let way of [-1,1]){let foot=MID+way*1.25,head=foot+way*3.7,end=head+way*1.25,rim=11.05
 flight(foot,head,FRONT,rim-.14,yard,top(5),12,'s');block(Math.min(head,end),Math.max(head,end),FRONT,rim-.14,yard-.4,top(5),grey,tread)
 // the wall that carries them, slanting with the steps
 let q=[[foot,yard+.12],[head,top(5)+.12],[end,top(5)+.12]];for(let k=1;k<3;k++){let [a,y]=q[k-1],[b,w]=q[k];for(let [d,v] of [[rim,1],[rim-.14,-1]])face(o,[P(a,d,yard-.4),P(b,d,yard-.4),P(b,d,w),P(a,d,y)],N(0,v),grey);face(o,[P(a,rim-.14,y),P(b,rim-.14,w),P(b,rim,w),P(a,rim,y)],[0,1,0],stone);rail([a,rim-.07,y],[b,rim-.07,w])}
 side(end,FRONT,rim,yard-.4,top(5)+.12,way,grey);rail([end,FRONT+.05,top(5)],[end,rim-.07,top(5)],2);rail([foot+way*.05,FRONT-.1,top(5)],[head-way*.05,FRONT-.1,top(5)])}
rail([MID-1.2,FRONT-.1,top(5)],[MID+1.2,FRONT-.1,top(5)])
// the blue frame over the stairs, a bollard before them, and the board that says who may cross where
for(let s of [S0-.08,S1+.08])post(s,EAST[0]+.1,street,2.9,blue,.08);tube([S0-.08,EAST[0]+.1,street+2.85],[S1+.08,EAST[0]+.1,street+2.85],.08)
post(MID,-12.3,street-.2,1.1,shade(0x8d9296),.11)
{let [x,z]=at(MID,-12.3);solid(x,z,x,z,.07,false,false,street-1,street+1)}
for(let s of [S0,S1]){let a=at(s,-10.4),b=at(s,WELL);solid(...a,...b,.1,false,false,TRACKS,top(-7)+1)}
for(let way of [-1,1]){let a=at(MID+way*1.6,11),b=at(MID+way*6.2,11);solid(...a,...b,.1,false,false,yard-1,yard+1)}
mesh(o,plain,0,true);{let m=mesh(lit,new T.MeshBasicMaterial({vertexColors:true}));m.castShadow=false}
}
