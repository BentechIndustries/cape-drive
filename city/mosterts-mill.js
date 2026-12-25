'use strict'
// Mostert's Mill beside the M3 in Mowbray, with the round threshing floor, the shade roof and the burnt-out farmstead next to
// it. The tower is 7.94 m across at the foot and 6.68 m high, and the sails span 14.45 m, as published by the friends of the
// mill. Everything else is placed by eye from aerial pictures and photos: the white walls of the farmstead still stand after
// the fire of April 2021, without a roof but for two flat ones, and the cap is the thatched one of 2023.
// The fence along the M3, the hedge and the street wall are the real ones. How the fence closes along the lane and through the
// wood in the south is a guess. Loaded after city/plots.js and city/south.js: the mapped outlines give way when their squares arrive.
{
const MILL=[7501.5,4007],LIME=0xf2efe6,GREEN=0x24402f,THATCH=0x5d554a,BROWN=0x6b4a30,RED=0xa8322a
const K=CITY.kit(MILL,[1,0],{sparse:1}),F=CITY.kit([7531.8,3997.6],[.9563,.2924],{sparse:1}),W=CITY.kit([7511.9,4038.4],[.9827,.1853])
const unit=v=>{let l=Math.hypot(...v)||1;return v.map(k=>k/l)},minus=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
// a flat face through its corners, facing the side that `out` points to. `round` gives each corner the way a curved surface
// faces there, so that the light runs smoothly over it from one face to the next
function face(s,q,col,out,type=8,round){
 let n=unit(cross(minus(q[1],q[0]),minus(q[2],q[0]))),from=s.n.length;if(dot(n,out)<0){q=[...q].reverse();round=round&&[...round].reverse();n=n.map(v=>-v)}
 let t=unit(Math.abs(n[1])>.9?[1,0,0]:[n[2],0,-n[0]]),u=cross(n,t);quad(s,q,n,C3(col),q.map(p=>[dot(minus(p,q[0]),t)+20,dot(minus(p,q[0]),u)+20]),NOWIN,[type,.3,0,0])
 if(round&&s.n.length===from+3*q.length)round.flat().forEach((v,i)=>s.n[from+i]=v)}
// a timber from p to q, w wide and h deep
function timber(s,p,q,w,h,col,type=13){
 let d=unit(minus(q,p)),a=unit(Math.abs(d[1])>.95?[1,0,0]:[d[2],0,-d[0]]),b=cross(d,a),at=(e,i,j)=>e.map((v,k)=>v+a[k]*i*w/2+b[k]*j*h/2)
 for(let [i,j,k,l,n] of [[1,-1,1,1,a],[-1,1,-1,-1,a.map(v=>-v)],[1,1,-1,1,b],[-1,-1,1,-1,b.map(v=>-v)]])face(s,[at(p,i,j),at(q,i,j),at(q,k,l),at(p,k,l)],col,n,type)
 for(let [e,n] of [[p,d.map(v=>-v)],[q,d]])face(s,[at(e,-1,-1),at(e,1,-1),at(e,1,1),at(e,-1,1)],col,n,type)}

// ---------------------------------------------------------------- the mill
const CAP=unit([-.97,0,-.22]),SIDE=[-CAP[2],0,CAP[0]] // the cap looks at the M3; SIDE is to the right of it
const FOOT=()=>gnd(MILL[0]-3.9,MILL[1])+.05 // the tower stands level with the high side of its lawn
const WALL=[[-1.6,4.2],[0,3.97],[1,3.72],[2.6,3.4],[4.7,3.02],[6.68,2.7]],radius=y=>{let i=1;while(i<WALL.length-1&&WALL[i][0]<y)i++;let [a,r]=WALL[i-1],[b,q]=WALL[i];return r+(q-r)*(y-a)/(b-a)}
// the cap from front to back: how far along, half its width, and the height of the ridge above the eaves
const HULL=[[3.05,1.75,1.95],[2.5,2.45,2.3],[1.5,2.95,2.75],[.5,3.12,2.95],[-.9,3.08,2.6],[-2,2.75,2.2],[-2.9,2.05,1.8],[-3.3,1.1,1.3]],EAVES=6.42
const HUB=7.85,ARMS=4.05,SPAN=7.225,LEAN=.09
// a shutter or a door with a round head in the wall, in the direction a: w wide, from y up to y + h
function hatch(s,g,a,y,w,h,door){
 let o=[Math.cos(a),0,Math.sin(a)],t=[-o[2],0,o[0]],P=(i,v,k)=>{let r=radius(v)+k;return [MILL[0]+o[0]*r+t[0]*i,g+v,MILL[1]+o[2]*r+t[2]*i]}
 let head=y+h-w/2,rows=[[y,w/2],[head,w/2],...[.3,.6,.85,1].map(k=>[head+w/2*Math.sin(k*Math.PI/2),w/2*Math.cos(k*Math.PI/2)])]
 for(let [k,more,col,type] of [[.05,.13,LIME,8],[.1,0,GREEN,21]])for(let i=1;i<rows.length;i++){
  let [v,b]=rows[i-1],[u,c]=rows[i];b+=b>.01?more:0;c+=more;if(i>1){v+=more*(v-head)/(w/2);u+=more*(u-head)/(w/2)}else v-=door?0:more
  if(i===rows.length-1)c=.001
  face(s,[P(-b,v,k),P(b,v,k),P(c,u,k),P(-c,u,k)],col,o,type)
  for(let e of [-1,1])face(s,[P(e*b,v,k),P(e*b,v,-.2),P(e*c,u,-.2),P(e*c,u,k)],col,[t[0]*e,.2,t[2]*e])}
 for(let v of [y+h*.2,y+h*.68])face(s,[P(-w*.42,v,.12),P(w*.42,v,.12),P(w*.42,v+.06,.12),P(-w*.42,v+.06,.12)],0x17191a,o,13)}
function mill(){
 let [x,z]=MILL,g=FOOT(),s=store('shell',x,z),t=store('trim',x,z),n=26,ring=(i,r,y)=>[x+r*Math.cos(i/n*2*Math.PI),g+y,z+r*Math.sin(i/n*2*Math.PI)],way=i=>unit([Math.cos(i/n*2*Math.PI),.16,Math.sin(i/n*2*Math.PI)])
 for(let i=0;i<n;i++){let m=(i+.5)/n*2*Math.PI,o=[Math.cos(m),.1,Math.sin(m)]
  for(let k=1;k<WALL.length;k++){let [a,r]=WALL[k-1],[b,q]=WALL[k];face(s,[ring(i,r,a),ring(i+1,r,a),ring(i+1,q,b),ring(i,q,b)],LIME,o,8,[way(i),way(i+1),way(i+1),way(i)])}
  // the ring the cap turns on
  face(s,[ring(i,2.86,6.3),ring(i+1,2.86,6.3),ring(i+1,2.86,6.9),ring(i,2.86,6.9)],GREEN,o,21,[way(i),way(i+1),way(i+1),way(i)])
  face(s,[ring(i,2.7,6.3),ring(i+1,2.7,6.3),ring(i+1,2.86,6.3),ring(i,2.86,6.3)],GREEN,[0,-1,0],13)
  // rough stone round the foot, which shows where the lawn falls away
  let edge=[ring(i,4.95,-.05),ring(i+1,4.95,-.05)],low=Math.min(...edge.map(p=>gnd(p[0],p[2])))
  if(low<g-.03){face(s,[...edge,...[...edge].reverse().map(p=>[p[0],low-.4,p[2]])],0xb0a898,o,18,[way(i),way(i+1),way(i+1),way(i)]);face(s,[edge[0],edge[1],ring(i+1,3.8,-.05),ring(i,3.8,-.05)],0x9a917f,[0,1,0],10)}}
 for(let a of [180,-74])hatch(s,g,a*Math.PI/180,.02,1.15,2.15,true);for(let a of [180,-74,14,98])hatch(s,g,a*Math.PI/180,3.6,.72,1.15) // a window over each door
 // the cap, about as round as an egg
 let bulge=(u,v,y)=>unit([CAP[0]*u/12+SIDE[0]*v/9.6,y/8.7+.02,CAP[2]*u/12+SIDE[2]*v/9.6])
 let C=(u,v,y)=>[x+CAP[0]*u+SIDE[0]*v,g+y,z+CAP[2]*u+SIDE[2]*v],BEND=[[1,0],[.97,.2],[.86,.45],[.69,.66],[.46,.84],[.2,.965],[0,1]]
 for(let i=1;i<HULL.length;i++)for(let e of [-1,1]){let [u,w,h]=HULL[i-1],[v,b,k]=HULL[i],out=[CAP[0]*(i-3.2)*-.35+SIDE[0]*e,.5,CAP[2]*(i-3.2)*-.35+SIDE[2]*e]
  for(let j=1;j<BEND.length;j++){let [a0,h0]=BEND[j-1],[a1,h1]=BEND[j];out[1]=j*.35
   let q=[C(u,e*w*a0,EAVES+h*h0),C(v,e*b*a0,EAVES+k*h0),C(v,e*b*a1,EAVES+k*h1),C(u,e*w*a1,EAVES+h*h1)]
   let up=[bulge(u,e*w*a0,h*h0),bulge(v,e*b*a0,k*h0),bulge(v,e*b*a1,k*h1),bulge(u,e*w*a1,h*h1)]
   for(let p of [[0,1,2],[0,2,3]])face(s,p.map(i=>q[i]),THATCH,out,18,p.map(i=>up[i]))}
  {let q=[C(u,0,EAVES+h+.12),C(v,0,EAVES+k+.12),C(v,e*.62,EAVES+k*.955+.02),C(u,e*.62,EAVES+h*.955+.02)];face(s,[q[0],q[1],q[2]],LIME,[0,1,0]);face(s,[q[0],q[2],q[3]],LIME,[0,1,0])} // the ridge is sealed with white plaster
  face(s,[C(u,0,EAVES),C(v,0,EAVES),C(v,e*b,EAVES),C(u,e*w,EAVES)],0x3a3128,[0,-1,0],13)} // closed from below, all the way across
 {let [u,b,h]=HULL.at(-1);for(let i=1;i<BEND.length;i++){let [a,p]=BEND[i-1],[c,q]=BEND[i];face(s,[C(u,-b*a,EAVES+h*p),C(u,b*a,EAVES+h*p),C(u,b*c||.001,EAVES+h*q),C(u,-b*c||-.001,EAVES+h*q)],THATCH,CAP.map(v=>-v),18)}}
 // its front: boards, a green beam under the shaft, and the edge of the thatch round them
 {let [u,b,h]=HULL[0];for(let i=1;i<BEND.length;i++){let [a,p]=BEND[i-1],[c,q]=BEND[i];face(s,[C(u-.35,-b*a,EAVES+h*p),C(u-.35,b*a,EAVES+h*p),C(u-.35,b*c||.001,EAVES+h*q),C(u-.35,-b*c||-.001,EAVES+h*q)],BROWN,CAP,21)
   for(let e of [-1,1]){let o=C(u,e*b*a,EAVES+h*p),r=C(u,e*b*c,EAVES+h*q),m=C(u-.35,e*b*c,EAVES+h*q),l=C(u-.35,e*b*a,EAVES+h*p),f=.86;face(s,[l,o,r,m],0x4a4036,[-SIDE[0]*e,-.8,-SIDE[2]*e],18);face(s,[C(u+.01,e*b*a,EAVES+h*p),C(u+.01,e*b*c,EAVES+h*q),C(u+.01,e*b*c*f,EAVES+h*q*f),C(u+.01,e*b*a*f,EAVES+h*p*f)],i===BEND.length-1?LIME:THATCH,CAP,i===BEND.length-1?8:18)}}
  timber(t,C(u-.1,-b*.96,EAVES+.62),C(u-.1,b*.96,EAVES+.62),.34,.34,GREEN);for(let e of [-1,1])timber(t,C(u+.02,e*.62,EAVES+.75),C(u+.02,e*.4,EAVES+1.35),.12,.12,RED)}
 // the shaft and its star, the stocks and the sails
 let S=(u,v,y)=>C(u,v,HUB+y+(u-ARMS)*LEAN),dark=0x2b2724
 timber(t,S(2,0,0),S(ARMS+.45,0,0),.52,.52,LIME);timber(t,S(3.35,0,0),S(3.5,0,0),.56,.56,RED);timber(t,S(ARMS-.55,0,0),S(ARMS-.4,0,0),.56,.56,RED);timber(t,S(ARMS+.45,0,0),S(ARMS+.47,0,0),.26,.26,RED)
 for(let i=0;i<2;i++){let a=Math.PI/4+i*Math.PI/2,c=Math.cos(a),d=Math.sin(a),u=ARMS-.14+i*.3;timber(t,S(u,c*-SPAN,d*-SPAN),S(u,c*SPAN,d*SPAN),.2,.24,dark)
  for(let e of [-1,1]){let q=(r,w,o=0)=>S(u+o+.1*(w>0?1:-1)*(1-r/9),(c*r-d*w)*e,(d*r+c*w)*e),r0=SPAN-6
   for(let j=0;j<=15;j++)timber(t,q(r0+j*.4,-.36),q(r0+j*.4,1.39),.045,.045,dark)
   for(let w of [.48,.94,1.39])timber(t,q(r0,w),q(SPAN,w),.05,.05,dark)
   for(let o of [-.03,.03])face(t,[q(r0,-.36,o),q(SPAN,-.36,o),q(SPAN,-.08,o),q(r0,-.08,o)],GREEN,CAP.map(v=>v*Math.sign(o)),21);timber(t,q(r0,-.38),q(SPAN,-.38),.07,.07,LIME)}}
 // the tail: beams across the cap, and braces from their ends to a pole that is winched round from the ground
 let [ex,,ez]=C(-5.9,0,0),foot=gnd(ex,ez)-g,tail=C(-5.7,0,foot+1)
 timber(t,C(-2.4,0,7.75),C(-5.9,0,foot+.35),.24,.24,GREEN)
 for(let [u,w,y] of [[.9,4.7,7.05],[-2.7,3.3,7.35]]){timber(t,C(u,-w,y),C(u,w,y),.2,.22,GREEN);for(let e of [-1,1]){timber(t,C(u,e*(w-.15),y),tail,.12,.12,GREEN);timber(t,C(u,e*w,y),C(u,e*(w+.12),y),.24,.24,LIME)}}
 timber(t,C(-5.7,-.35,foot+1),C(-5.7,.6,foot+1),.16,.16,BROWN);for(let i=0;i<4;i++){let a=i*Math.PI/4+.2,p=k=>C(-5.7+.85*Math.cos(k),.55,foot+1+.85*Math.sin(k));timber(t,p(a),p(a+Math.PI),.055,.055,GREEN)}
 timber(t,C(-2.9,-.5,7.4),C(-2.9,-.5,11.6),.05,.05,LIME)}

// ---------------------------------------------------------------- the threshing floor and the shade roof
const RING=[7519.3,3992.4],ROUND=8.75,THICK=.7,WAY=Math.atan2(85,-28) // the gap in the wall looks at the mill
const RINGS=44,GAP=.07,turn=i=>WAY+GAP+i/RINGS*(2*Math.PI-2*GAP),onRing=(i,r)=>[RING[0]+r*Math.cos(turn(i)),RING[1]+r*Math.sin(turn(i))]
function threshingFloor(){
 let s=store('trim',...RING),P=(i,r,y)=>{let [x,z]=onRing(i,r);return [x,gnd(...onRing(i,ROUND-THICK/2))+y,z]},H=1.15,I=ROUND-THICK
 for(let i=0;i<RINGS;i++){let a=turn(i+.5),o=[Math.cos(a),0,Math.sin(a)];
  face(s,[P(i,ROUND,-.6),P(i+1,ROUND,-.6),P(i+1,ROUND-.06,H),P(i,ROUND-.06,H)],LIME,o);face(s,[P(i,I,-.6),P(i+1,I,-.6),P(i+1,I+.06,H),P(i,I+.06,H)],LIME,o.map(v=>-v))
  face(s,[P(i,ROUND-.06,H),P(i+1,ROUND-.06,H),P(i+1,I+.06,H),P(i,I+.06,H)],LIME,[0,1,0])}
 for(let i of [0,RINGS]){let a=turn(i);face(s,[P(i,ROUND,-.6),P(i,I,-.6),P(i,I+.06,H),P(i,ROUND-.06,H)],LIME,[Math.sin(a)*(i?-1:1),0,Math.cos(a)*(i?1:-1)])}
 for(let i=0;i<RINGS;i+=2)furniture.push([...onRing(i,ROUND-THICK/2),...onRing(Math.min(i+2,RINGS),ROUND-THICK/2),THICK/2,false])}
const SHADE=CITY.kit([7521.6,4008.3],[-.3107,.9505]) // along the roof to the south
function shade(){
 let L=16.4/3,w=4.2,s=store('trim',...SHADE.at(8.2,-2.1)),base=Math.max(...[0,16.4].flatMap(d=>[0,-w].map(o=>SHADE.level(d,o))))+2.35,P=(d,o,y)=>{let [x,z]=SHADE.at(d,o);return [x,y,z]}
 for(let i=0;i<3;i++){let top=P((i+.5)*L,-w/2,base+1.25),c=[[i*L,0],[(i+1)*L,0],[(i+1)*L,-w],[i*L,-w]].map(q=>P(...q,base));for(let j=0;j<4;j++){let a=c[j],b=c[(j+1)%4];face(s,[a,b,top],0x3c7a55,[0,1,0]);face(s,[a,b,top].map(q=>[q[0],q[1]-.03,q[2]]),0x3c7a55,[0,-1,0])}}
 for(let i=0;i<4;i++)for(let o of [0,-w]){let [x,z]=SHADE.at(i*L,o),g=gnd(x,z);block(s,x,z,g-.3,base-g+.3,.11,.11,1,0,C3(0x5c6462),13);furniture.push([x,z,x,z,.08,false])}}

// ---------------------------------------------------------------- the farmstead
// walls that are left: [d0, o0, d1, o1, room, holes, gable]. A hole is [metres from the start, width, sill, head]; a gable goes
// up to a point in the middle. The top of a wall is level, `rooms` says how high above the highest ground round each room.
const ROOMS={west:[-.3,11,-11,7.5],east:[11,26.2,-11,7.5],middle:[5.5,11,7.5,13.8],south:[6.2,20.8,19.2,39.4]},DOOR=(d,w=1.1)=>[d,w,-1,2.2],PANE=(d,w=1.1)=>[d,w,.9,2.2]
const WALLS=[[-.3,.5,11,.5,'west',[DOOR(3.2),PANE(8.6)]],[11,.5,26.2,.5,'east',[DOOR(4.6),PANE(12.4)]],[-.3,7.5,11,7.5,'west',[PANE(3),DOOR(8.5)]],[11,7.5,26.2,7.5,'east',[PANE(7.2),PANE(11.6)]],
 [-.3,.5,-.3,7.5,'west',[DOOR(3.5)],3],[11,.5,11,7.5,'west',[DOOR(3.2)],3],[26.2,.5,26.2,7.5,'east',[PANE(3.5)],3],
 [-.3,-11,-.3,.5,'west',[PANE(3),PANE(7.6)]],[6.3,-11,6.3,.5,'west',[PANE(3),DOOR(7.4)]],[-.3,-11,6.3,-11,'west',[PANE(3.3)],2.6],
 [11.5,-11,11.5,.5,'east',[PANE(3),DOOR(7.4)]],[20.3,-11,20.3,.5,'east',[PANE(3),PANE(7.4)]],[11.5,-11,20.3,-11,'east',[PANE(2.6),PANE(6.2)],2.6],
 [5.5,7.5,5.5,13.8,'middle',[PANE(3.2)]],[5.5,13.8,10.95,13.8,'middle',[DOOR(2.7)]],
 [6.2,24.2,20.8,24.2,'south',[PANE(2.6),DOOR(12.6)]],[6.2,24.2,6.2,30,'south',[PANE(2.9)],2],[6.2,30,11.5,30,'south',[DOOR(2.6)]],[11.5,30,11.5,34.8,'south',[PANE(2.4)]],[16.5,19.2,20.8,19.2,'south',[PANE(2.1)]],[16.5,19.2,16.5,24.2,'south',[]],[20.8,19.2,20.8,39.4,'south',[PANE(3),DOOR(8),PANE(13),PANE(17)]],[15,39.4,20.8,39.4,'south',[PANE(3)],2]]
const levelOf=room=>{let [a,b,c,e]=ROOMS[room],g=[];for(let d of [a,b])for(let o of [c,e])g.push(F.level(d,o));g.sort((p,q)=>p-q);return g[2]+3}
function ruin([d0,o0,d1,o1,room,holes,gable]){
 let L=F.span([d0,o0],[d1,o1]),top=levelOf(room),T=.45,n=F.toWorld((o1-o0)/L,-(d1-d0)/L),s=store('trim',...F.at((d0+d1)/2,(o0+o1)/2)),on=t=>F.at(d0+(d1-d0)*t/L,o0+(o1-o0)*t/L),paint=C3(LIME).multiplyScalar(.9),WOOD=C3(0x5a4636)
 let part=(a,b,y0,y1,col=paint,out=0)=>{if(b-a>.02&&y1-y0>.02)block(s,...on((a+b)/2),y0,y1-y0,b-a+.01,T+2*out,...n,col,out?13:8,.3)}
 let u=-T/2;for(let [m,w,sill,head] of [...holes].sort((a,b)=>a[0]-b[0])){let g=gnd(...on(m)),a=m-w/2,b=m+w/2,over=Math.max(g+head,top-.75);part(u,a,g-1.6,top);if(sill>0)part(a,b,g-1.6,Math.max(g+sill,over-1.5));part(a,b,over+.14,top);part(a-.15,b+.15,over,over+.14,WOOD,.02);u=b}
 part(u,L+T/2,Math.min(gnd(...on(u)),gnd(...on(L)))-1,top)
 if(gable){let P=(t,y,e)=>{let [x,z]=on(t);return [x+n[0]*e*T/2,top+y,z+n[1]*e*T/2]},m=L/2,q=[[-T/2,0],[m-.4,gable],[m-.4,gable+.75]] // straight sides and a square block on top
  for(let i=1;i<q.length;i++){let [a,y]=q[i-1],[b,v]=q[i];for(let e of [-1,1])face(s,[P(a,y,e),P(L-a,y,e),P(L-b,v,e),P(b,v,e)],LIME,[n[0]*e,0,n[1]*e]);for(let [i0,i1] of [[a,b],[L-a,L-b]])face(s,[P(i0,y,1),P(i0,y,-1),P(i1,v,-1),P(i1,v,1)],LIME,[(on(L)[0]-on(0)[0])*(i0<m?-1:1)/L,.2,(on(L)[1]-on(0)[1])*(i0<m?-1:1)/L])}
  face(s,[P(m-.4,gable+.75,1),P(m-.4,gable+.75,-1),P(L-m+.4,gable+.75,-1),P(L-m+.4,gable+.75,1)],LIME,[0,1,0])}
 // cars run into it everywhere but at the doors
 let from=0;for(let [m,w,sill] of [...holes,[L,0,-1]].sort((a,b)=>a[0]-b[0]))if(sill<0){furniture.push([...on(from),...on(Math.max(from,m-w/2)),T/2,false]);from=m+w/2}}
const STACKS=[[1,4,'west'],[24.9,4,'east'],[15.9,-9.9,'east'],[19.6,32,'south']]
function stack([d,o,room]){let [x,z]=F.at(d,o),s=store('trim',x,z),top=levelOf(room),g=gnd(x,z),n=F.toWorld(1,0);block(s,x,z,g-.5,top-g+2.9,1.3,.9,...n,C3(LIME).multiplyScalar(.88),8,.3);block(s,x,z,top+2.4,.16,1.5,1.1,...n,C3(LIME),13)}
const FLOORS=[[-.1,10.8,.7,7.3],[11.2,26,.7,7.3],[-.1,6.1,-10.8,.3],[11.7,20.1,-10.8,.3],[5.7,10.8,7.7,13.6],[6.4,20.6,24.4,29.8],[11.7,20.6,29.8,34.6],[15.2,20.6,34.6,39.2],[16.7,20.6,19.4,24.2]]
const rubble=r=>{F.pave(...r,0x9c8c78,.02);for(let i=0;i<5;i++){let d=r[0]+.7+(r[1]-r[0]-1.4)*hash(i,r[2]),o=r[2]+.7+(r[3]-r[2]-1.4)*hash(r[0],i),[x,z]=F.at(d,o),w=.3+.45*hash(d,o);rock([0xb9ab97,0xa08a76,0xd8d2c6][i%3],x,w*.12,z,w*1.4,w*.55,w,0,i*2)}}
// the two parts that kept a roof
const HALLS=[{wings:[{r:[11.25,16.25,7.75,23.95],h:2.9,f:1,roof:'flat',rim:.25,wall:LIME,cap:LIME,col:0xe4e1d8,win:0,doors:[['d+',11,1,2.1,GREEN]]}]},{wings:[{r:[7.3,14.75,35.05,43.7],h:2.9,f:1,roof:'flat',rim:.25,wall:LIME,cap:LIME,col:0xe4e1d8,win:0,doors:[['d-',39,1,2.1,GREEN]]}]}]
const TOILETS={wings:[{r:[0,5.4,0,6.7],h:2.5,f:1,roof:'gable',pitch:.36,wall:LIME,col:0x8b8d8a,win:0,doors:[['o-',1.4,.9,2,0x2a2c2e],['o-',4,.9,2,0x2a2c2e]]}]}

// ---------------------------------------------------------------- round the grounds, as [metres east, metres south] of the mill
const MESH={h:2,col:0x2c4a3a,post:GREEN},WHITE={h:1.6,col:LIME,cap:LIME}
const at0=(x,z)=>[x-MILL[0],z-MILL[1]]
const LINE=[[...at0(7501.4,3986.6),'mesh',MESH],[...at0(7495.2,3999),'mesh',MESH],[...at0(7489.2,4013.2),'mesh',MESH],[...at0(7483.8,4026.4),'mesh',MESH],[...at0(7476.6,4043.4),'mesh',MESH],[...at0(7498,4047.6),'mesh',MESH],[...at0(7521,4049.4),'mesh',MESH],
 [...at0(7545.4,4048),'mesh',MESH],[...at0(7554.4,4024.4),'gate',{type:22,h:2,col:0x2c4a3a,post:GREEN}],[...at0(7555.3,4020.9),'mesh',MESH],[...at0(7560.4,3999.5),'mesh',MESH],[...at0(7563.2,3991.6),'mesh',MESH],[...at0(7569.4,3976),'wall',WHITE],
 [...at0(7565.6,3970.6),'wall',WHITE],[...at0(7541.4,3974.4),'wall',WHITE],[...at0(7512.6,3983.2),'gate',{type:6,h:1.4,col:GREEN,pier:LIME}],[...at0(7508.4,3984.5),'wall',WHITE],[...at0(7501.4,3986.6)]]
const YARD=[[20.8,19.2,'wall',WHITE],[27,18.5,'wall',WHITE],[27.2,30,'gate',{h:1.5,col:GREEN}],[27.2,33,'wall',WHITE],[27.2,39.4,'wall',WHITE],[20.8,39.4]]
const PLANTS=[[7490.8,4024.2,{h:12,w:18,low:.3,limbs:7,leaf:[0xa4c470,0x8cb062,0xb4cc7c]}],[7511,4028.4,{h:7,w:7.5,low:.3}],[7508,4035.6,{h:10,w:9,low:.35}],[7522.4,4036.4,{h:8,w:7.5,low:.3}]]
const BUSHES=[[7504.6,3987.6,3.4,2.6],[7501.6,3990,3,2.4],[7506.9,3986.9,2.6,2],[7514.6,3984.6,2.8,2.2],[7517.6,3982.9,3,2.6]] // behind the street wall
// the blue direction sign for the traffic to the south
const BOARD=[7484.7,4017.4]
function sign(){
 let [x,z]=BOARD,n=[.37,-.929],t=[.929,.37],c=document.createElement('canvas');c.width=256;c.height=208;let g=c.getContext('2d')
 g.fillStyle='#eef1f4';g.fillRect(0,0,256,208);g.fillStyle='#1c57b0';g.fillRect(5,5,246,198);g.fillStyle='#fff';g.font='bold 24px Arial, sans-serif';g.fillText('ROSEBANK',20,40);g.fillStyle='#f3c23c';g.fillText('M3',204,40);g.fillStyle='#fff';g.font='bold 23px Arial, sans-serif';['Woolsack Dr','University of','Cape Town'].forEach((q,i)=>g.fillText(q,20,92+i*34))
 g.strokeStyle='#fff';g.lineWidth=9;g.beginPath();g.moveTo(222,186);g.lineTo(222,64);g.moveTo(222,140);g.lineTo(190,108);g.stroke()
 let m=CITY.drawnOnce(new T.CanvasTexture(c));m.colorSpace=T.SRGBColorSpace;m.anisotropy=8
 let o=new T.Mesh(new T.PlaneGeometry(2.7,2.2),new T.MeshStandardMaterial({map:m,roughness:.5}));o.position.set(x+n[0]*.06,gnd(x,z)+3.9,z+n[1]*.06);o.rotation.y=Math.atan2(n[0],n[1]);o.userData.still=o.userData.own=true;o.userData.solid=false;plaques.add(o)
 block(store('trim',x,z),x,z,gnd(x,z)+2.8,2.2,2.7,.08,...n,C3(0x8f959a),13)
 for(let k of [-.95,.95]){let [u,v]=[x+t[0]*k-n[0]*.09,z+t[1]*k-n[1]*.09];block(store('trim',u,v),u,v,gnd(u,v)-.3,5.2,.1,.1,...n,C3(0x9aa0a4),13);furniture.push([u,v,u,v,.07,false])}}
const lines=LINE.map(p=>[p[0],p[1]]),AREA=lines.slice(0,-1).map(([d,o])=>K.at(d,o)),inside=(x,z)=>CITY.in(x,z,[AREA]),shed=(x,z)=>Math.hypot(x-7557.9,z-4013.5)<3 // mapped by the lane: only garden walls stand there
CITY.plotted??={}
CITY.plotted["Mostert's Mill"]={loose:()=>K.loose([LINE],[]),at:K.at,lanes:[0,0],length:0}
const local=[[...RING,ROUND+3,threshingFloor],[...SHADE.at(8.2,-2.1),12,shade],
 ...WALLS.map(w=>[...F.at((w[0]+w[2])/2,(w[1]+w[3])/2),F.span([w[0],w[1]],[w[2],w[3]])/2+3,()=>ruin(w)]),...STACKS.map(c=>[...F.at(c[0],c[1]),4,()=>stack(c)]),...FLOORS.map(r=>[...F.at((r[0]+r[1])/2,(r[2]+r[3])/2),10,()=>rubble(r)]),
 ...K.parts(LINE).map(([p,r,fn])=>[...K.at(...p),r+3,fn]),...F.parts(YARD).map(([p,r,fn])=>[...F.at(...p),r+3,fn]),
 ...LINE.slice(0,4).map((p,i)=>{let q=LINE[i+1];return [...K.at(...K.mix(p,q,.5)),K.span(p,q)/2+3,()=>{let n=Math.ceil(K.span(p,q)/4);for(let k=0;k<n;k++)K.strip(K.mix(p,q,k/n),K.mix(p,q,(k+1)/n),-.4,.32,.4,C3(0xb0a898),18,{u:k*4})}]}), // the edging of rough stone along the M3
 ...PLANTS.map(([x,z,k])=>[x,z,k.w/2+3,()=>K.tree(...at0(x,z),k)]),[7509.6,4001.4,6,()=>K.tufts(at0(7506.8,3998.6),at0(7512.4,4004.2),.32,.8,[0xd9ec92,0xbfd87e],1.15,3)],
 [7526,4019,6,()=>{for(let [x,z,w] of [[7526.4,4017.4,2.6],[7525.2,4020.4,2.4],[7528.2,4019.6,2.2]])shape(canopy,new T.Color(0x9cc070),x,w*.4,z,w,w*.8,w,0,x)}],[7497.3,4040.8,3,()=>shape(canopy,new T.Color(0x9cc070),7497.3,.8,4040.8,2.2,1.8,2.2)],
 ...BUSHES.map(([x,z,w,h])=>[x,z,w/2+2,()=>shape(canopy,new T.Color([0x9cc070,0x8cb062,0xb4cc7c][Math.floor(hash(x,z)*3)]),x,h*.42,z,w,h,w,0,x)]),[...BOARD,4,sign]]

// the ground inside is lawn, up to the line and no further: triangles are cut where they cross it
const LAWN=[[7500,3985.4],[7541.4,3971.6],[7566,3970],[7561,3999.5],[7546,4048.6],[7475.4,4045.4],[7488,4013]]
function lawn({ground}){
 let [v,t]=ground[8],[w,u]=ground[7],left=[[],[]],area=LAWN.reduce((s,a,i)=>{let b=LAWN[(i+1)%LAWN.length];return s+a[0]*b[1]-b[0]*a[1]},0)
 let add=([V,I],p)=>{let k=V.length/2;for(let q of p)V.push(Math.round(q[0]*10),Math.round(q[1]*10));for(let i=2;i<p.length;i++)I.push(k,k+i-1,k+i)}
 let cut=(p,a,b,e)=>{let h=q=>((b[0]-a[0])*(q[1]-a[1])-(b[1]-a[1])*(q[0]-a[0]))*e,out=[];p.forEach((q,i)=>{let r=p[(i+1)%p.length],m=h(q),n=h(r);if(m>=0)out.push(q);if(m*n<0)out.push([q[0]+(r[0]-q[0])*m/(m-n),q[1]+(r[1]-q[1])*m/(m-n)])});return out}
 for(let i=0;i<t.length;i+=3){let p=[0,1,2].map(k=>[v[2*t[i+k]]/10,v[2*t[i+k]+1]/10])
  if(p.every(q=>q[0]<7470)||p.every(q=>q[0]>7570)||p.every(q=>q[1]<3968)||p.every(q=>q[1]>4050)){add(left,p);continue}
  for(let k=0;k<LAWN.length&&p.length>2;k++){let a=LAWN[k],b=LAWN[(k+1)%LAWN.length],e=Math.sign(area),off=cut(p,a,b,-e);if(off.length>2)add(left,off);p=cut(p,a,b,e)}
  if(p.length>2)add([w,u],p)}
 ground[8]=left}

CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='south'||i<14||i>15||j<7||j>8||data.mill)return
 data.mill=true
 let mine=(x,z)=>x>=i*500&&x<i*500+500&&z>=j*500&&z<j*500+500,middle=p=>{let a=p.map(q=>q[0]),b=p.map(q=>q[1]);return [(Math.min(...a)+Math.max(...a))/2,(Math.min(...b)+Math.max(...b))/2]}
 data.B=data.B.filter(b=>b[3]==="Mostert's Mill"||!inside(...middle(b[2]))&&!shed(...middle(b[2])))
 let b=data.B.find(b=>b[3]==="Mostert's Mill");if(b){
  b.draw=mill;let base=Array.from({length:20},(_,i)=>[MILL[0]+4*Math.cos(i*Math.PI/10),MILL[1]+4*Math.sin(i*Math.PI/10)]);b.carWalls=base.map((q,i)=>[q,base[(i+1)%20]])}
 for(let r of [...HALLS.flatMap(h=>F.rows(h)),...W.rows(TOILETS)])if(mine(...middle(r[2])))data.B.push(r)
 for(let k of ['lamps','walls','cars','things'])data[k]=(data[k]||[]).filter(r=>!inside(r[0],r[1]))
 let hedgerow=(x,z)=>x>7523&&x<7531.5&&z>4012&&z<4037 // between the shade roof and the farmstead
 // the canopy map covers the lawn in trees: the ones that are there are listed above. The rows in the north-east and south stay
 data.trees=(data.trees||[]).filter(([x,z,,,w])=>!(inside(x,z)&&!(x>7519&&z<3987)&&!hedgerow(x,z))&&!PLANTS.some(p=>Math.hypot(p[0]-x,p[1]-z)<4)&&!(x>7470&&x<7550&&z>4000&&z<4050&&!hedgerow(x,z)))
 for(let [x,z,k] of PLANTS)if(mine(x,z))(data.woods??=[]).push([x,z,0,k.h,k.w])
 lawn(data)
 data.local=[...(data.local||[]),...local.filter(r=>mine(r[0],r[1]))]})
}
