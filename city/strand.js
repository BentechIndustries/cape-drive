'use strict'
// Strand Street from Buitengracht to Adderley Street, read by eye off street pictures and pictures from above, which were
// only looked at. Shop names are plain lettering. The map has the street as two rows, one for each way. ONE runs down on
// the north-east side and is what every place here is counted along: [s, d], metres from Buitengracht and metres to its
// right, so buildings below zero stand on the north-east side and those above 20 across the street, along TWO.
// The Lutheran church is built by hand, city/bowl-fronts.js dresses the other buildings. Those that other streets have
// already (the Barracks, the hotels, the dark offices, Woolworths) are not listed again.
{
const {old,late,plain,glassy,WHITE,IRON,survey,on,all,uprights}=CITY.fronts,M=CITY.mason
const YELLOW=0xe6c983,CREAM=0xf1ede2,SASH=0x35463c,DARK=0x1d2023,BRICK=2,SLABS=1
// a sheet of glass with bars on a wall: middle, width, [from, to] in height, panes across and up, colour, how far out
const glass=(e,m,a,w,[y0,y1],across,up,col=0x33424c,o=.06,bar=.05)=>{M.level(m.y0);M.strip('trim',e.x+a*e.nz+o*e.nx,e.z-a*e.nx+o*e.nz,w,e.nx,e.nz,y0,y1,col,19,[across,up,bar,.3])}
// a panelled door with a white or a wooden frame round it
const door=(put,a,y,w,h,col,frame,o=.01)=>{put(a,o,y,h+.3,w+.5,.09,frame);put(a,o+.09,y,h,w,.05,col);put(a,o+.14,y,h,.05,.02,0x2a1a12)}

const STRAND=[
 // the north-east side: the yellow house of the Dutch consulate, and Martin Melck's house on the other side of the church
 [31,-8.3,{...old,corner:'Buitengracht Street',floors:2,high:4.6,wall:YELLOW,trim:CREAM,kind:4,bay:3.2,frac:.4,sill:.7,head:3.1,top:.7,shops:false,crown:[[.5,7.4,1.7,'point']],belt:[[-1.5,.5,.12,CREAM],[8.7,9,.25,CREAM],[9.55,9.9,.5,CREAM]],
  more:on(9,(e,m,put)=>{for(let k of [-1,1])put(k*(e.l/2-.6),.01,.4,8.4,1.1,.14,CREAM);door(put,0,-.1,1.7,3.2,0x5b3423,CREAM);put(0,.01,3.2,.3,2.7,.3,CREAM)
   for(let [k,list] of [[-1,[0x2b3f8f]],[1,[0xb5303a,0xefeee9,0x2b3f8f]]]){let a=k*1.7;for(let i=0;i<8;i++)put(a+k*i*.11,.1+i*.17,5+i*.2,.24,.05,.2,0xd9d6cc);list.forEach((c,i)=>{let h=1/list.length;put.face([[a+k*.5,.85,6.3-i*h],[a+k*.8,1.35,6.75-i*h],[a+k*.8,1.35,5.3+(list.length-1-i)*h],[a+k*.5,.85,4.9+(list.length-1-i)*h]].map(([u,o,y],n)=>[u,o,n<2?y:6.3+(n===2?.45:0)-(i+1)*h]),c)})}})}],
 [76.8,-9.1,{...old,floors:2,high:4.4,wall:YELLOW,trim:CREAM,kind:4,bay:2.85,frac:.44,sill:.6,head:3.3,top:1.1,shops:false,crown:[[.5,6.6,3.6,'curl']],belt:[[8.5,8.8,.2,CREAM],[9.5,9.9,.35,CREAM]],
  more:on(10,(e,m,put)=>{let l=e.l,D=2.1;for(let k of [-1,1])put(k*(l/2-.45),.01,-.5,9,.9,.12,CREAM)
   put(0,.31,10.5,1.6,1.3,.05,0x2f3a40);put(0,.28,10.4,1.8,1.5,.05,CREAM);for(let i of [-1,0,1])put(i*.4,.35,10.5,1.6,.04,.03,CREAM)
   door(put,0,.25,1.5,3,0x6a3c22,0x7d4a2a);put(0,.01,3.4,.35,2.2,.3,0x7d4a2a);put(0,.01,4.9,3.3,.12,.06,CREAM)
   put(0,.01,-1.2,1.42,l-.1,D,YELLOW);put(0,.01,.2,.06,l-.1,D+.05,0x8d5a41);for(let k of [-1,1]){put(k*(l/2-.2),.01,.2,.75,.3,D,YELLOW);put(k*(l/2-.2),.01,.95,.08,.36,D+.05,0x6b5a48)}
   for(let i=0,n=Math.round(l/.9);i<=n;i++)put.solid((i/n-.5)*(l-.6),D-.35,.4)
   for(let k of [-3.4,-1.5,1.5,3.4]){put(k,1.2,.25,.75,.6,.6,0x4a4d50);M.level(m.y0);M.turned('trim',e.x+k*e.nz+1.5*e.nx,e.z-k*e.nx+1.5*e.nz,[[.12,.95],[.5,1.15],[.62,1.5],[.45,1.95],[.02,2.2]],9,0x3c5a32)}})}],
 // past Bree Street and the dark offices: a small black house and the white one of the theatre
 [184,-6.6,{...old,look:'flats',floors:2,high:3.7,wall:0x25282b,trim:WHITE,kind:4,bay:2.4,frac:.42,sill:.8,head:2.7,top:.6,board:DARK,shops:['Wine Bar']}],
 [192,-6.4,{...old,corner:'Loop Street',floors:2,high:4,wall:0xf0efea,trim:0x6b4a35,kind:4,bay:2.7,frac:.42,sill:.8,head:2.9,top:.8,shops:false,belt:[[7.9,8.2,.2,WHITE]],more:on(6,(e,m,put)=>{door(put,0,-.1,1.5,2.7,0x5b3a28,WHITE);put(0,.01,3.3,.5,4.6,.12,0x2b2d30)})}],
 // the concrete block with the McDonald's at Long Street: bands of windows between ribbed piers
 [266,-8,{...late,corner:'Long Street',floors:8,high:3.6,wall:0xaea595,trim:0xbdb5a6,kind:3,bay:4.4,frac:.94,sill:1.1,head:2.6,top:1.2,rails:false,board:DARK,shops:["McDonald's","McDonald's",'Fast Food'],belt:[[3.6,4.3,.35,0xb8b0a1],[10.6,11.2,.25,0xb8b0a1]],
  more:on(9,(e,m,put)=>{let n=Math.max(2,Math.round(e.l/9.4)),c=0xb3aa9a;for(let i=0;i<=n;i++){let a=(i/n-.5)*(e.l-1.5);for(let k of [-.5,0,.5])put(a+k,.01,4.3,25.4,.34,.6,c);put(a,.01,4.3,25.4,1.4,.42,0xa39a8a)
    if(i<n){let w=e.l/n,b=a+(e.l-1.5)/n/2;put(b,.01,4.3,6.4,w-1.4,.12,c);for(let k of [-1,1]){put(b+k*w*.17,.13,5.2,4.4,1.7,.04,0x2b2c2b);for(let j=0;j<8;j++)put(b+k*w*.17,.17,5.35+j*.54,.22,1.7,.1,c)}}}})}],
 // from Long Street: the Matador Centre, square windows over two dark floors behind black posts
 [315,-9.8,{...plain,corner:'Long Street',floors:12,high:3.4,wall:0xb39f7e,trim:0x7a5a40,kind:1,bay:2.15,frac:.52,sill:1,head:2.6,top:.9,shops:false,belt:[[-1.5,10.4,.05,0x23211f],[10.4,12.2,1.1,0x2b2a29]],
  more:on(12,(e,m,put)=>{let n=Math.round(e.l/5);for(let y of [3.9,7.2])glass(e,m,0,e.l-1,[y,y+2.8],n*3,1,0x8a7a62,.08);glass(e,m,0,e.l-1,[-.2,3.2],n*2,1,0x3a4247,.08);for(let y of [3.3,6.8])put(0,.06,y,.45,e.l,.45,0x2b2a29)
   for(let i=0;i<=n;i++){let a=(i/n-.5)*(e.l-.6);put(a,.6,-1.5,12,.45,.45,0x2b2a29);put.solid(a,.85,.3)}}),
  signs:[[.4,3.2,5,.7,'Matador Centre',[.5,.62],0x2b2a29]]}],
 // The Felix: a black grid with pale yellow panes, blue glass above it, and the way into the car park on the left
 [356,-10,{...late,floors:14,high:3.3,wall:0x1d1f21,trim:0x2b2d30,kind:1,bay:1.9,frac:.78,sill:.7,head:2.7,top:.8,rails:false,board:DARK,slab:0xeceae4,cover:1,shops:['Optometrist','Phone Fix','Superette','Fashion Studio'],belt:[[3.9,7.3,.1,0x26282b],[7.3,8,.9,0xeceae4],[30.4,31.5,.3,0xeceae4]],
  more:on(20,(e,m,put)=>{let l=e.l-6,a=3,n=Math.round(l/1.9);glass(e,m,a,l,[31.5,46],Math.round(l/1.6),8,0x3f73b5,.12);for(let k of [-1,1])put(a+k*(l/2-.25),.01,8,38.8,.5,.5,0xeceae4);put(a,.01,46,.7,l,.5,0xeceae4)
   for(let r=0;r<7;r++)for(let i=0;i<n;i++)if((i*7+r*5)%3)put(a+((i+.5)/n-.5)*l+(r%2?.3:-.3),.02,8.65+r*3.12,1.5,.5,.05,0xe3dc9a)
   for(let i=0;i<Math.round(l/.5);i++)put(a+(i+.5)*.5-l/2,.12,4.1,3,.06,.08,0x4a4d50)
   let p=-e.l/2+3;put(p,.01,-1,9.4,5.8,.95,0xeceae4);put(p,.97,-.4,3,4.6,.05,0x26282b);put(p-1.6,.2,9,17,1.2,.9,0xc4502f);put(p,.01,8.4,38,5.8,.2,0xe0ded8)}),
  signs:[[358,5.6,7,1.3,'The Felix',[.2,.3],0x26282b],[338,4.4,3.6,1,'Parking',[.97,1.03],0xeceae4]]}],
 // Map House in front of its grey upper floors, then the grey block with its ribs and the stepped bay over the car park
 [383,-10.2,{even:1,cut:[[370,388.8,{...old,floors:2,high:4.6,wall:0x8b8b88,trim:0xefeee9,kind:4,bay:2.9,frac:.42,sill:.8,head:3.1,top:.8,shops:false,crown:[[.3,5.4,1.8,'point']],belt:[[8.9,9.3,.4,0x9a9a97]],back:[5,{...plain,floors:9,high:3.4,wall:0x8f9090,trim:0x7d7e7e,kind:1,bay:2.7,frac:.4,shops:false}],
   more:on(8,(e,m,put)=>{let n=Math.floor(e.l/2.9+.5);for(let i=0;i<n;i++)for(let y of [.8,5.4])for(let k of [-1,1])put(((i+.5)/n-.5)*e.l+k*.88,.01,y,2.3,.5,.08,0xefeee9);door(put,e.l/2-4.3,-.1,1.6,2.6,0xe4e2da,0xefeee9);put(-e.l*.2,.01,5,.15,2.6,.7,0x9a9a97);put.sheet(-e.l*.2,.68,5.15,.9,2.5,0xefeee9,'bars')}),signs:[[.62,4.55,3.4,.6,'Map House',.14,0x8b8b88]]}],
  [388.8,420,{...plain,look:'deco',floors:8,high:3.9,wall:0x8f908d,trim:0xa3a4a1,kind:4,bay:1.75,frac:.5,sill:.5,head:3.3,top:1,shops:false,belt:[[-1.5,4.6,.12,0xa39a88],[4.6,5,.3,0x9b9c99]],
   more:on(12,(e,m,put)=>{let l=e.l-7.4,a=-3.7,n=6,c=0xa0a19e;for(let i=0;i<=n;i++)put(a+(i/n-.5)*(l-.7),.01,5,26,.7,.5,c,8);put(a,.01,30.4,1.6,l,.4,c,8);for(let i=0;i<3;i++){put(a+(i-1)*l*.31,.14,0,3.4,l*.24,.06,0x24282b);put(a+(i-1)*l*.31,.2,2.7,.8,l*.26,.12,[0x6b2f2a,DARK,0x2b3a4a][i])}
    let b=e.l/2-3.6;put(b,.01,5,28.5,6.6,.45,0x8f908d,8);for(let r=0;r<7;r++)glass(e,m,b,3.6,[5.8+r*3.7,8.2+r*3.7],3,2,0x47505a,.5);for(let k of [0,1]){let w=5+k*.8,h=31.6+k*.7;for(let s of [-1,1])put(b+s*w/2,.46,7+k*2,h-7-k*2,.12,.05,CREAM);put(b,.46,h,.12,w+.12,.05,CREAM)}
    put(b,.14,-.4,4.2,5.4,.06,0x17191b);put(b,.46,4.3,.6,5.8,.06,0x2f5a9a)})}]]}],
 // 34 St Georges: flats with black balconies over two floors of glass, with a frame of beams on the roof
 [424,-9.6,{...late,corner:"Saint George's Mall",floors:12,high:3.4,wall:0xb9b0a0,trim:0x2b2d30,kind:1,bay:2.9,frac:.62,sill:.2,head:2.7,top:1,rails:'rail',whole:false,reach:.8,board:0x2a2c2e,slab:0x232527,cover:1,shops:['Clothing','Gym','Superette'],belt:[[3.9,10.4,.1,0x2b2d30]],
  more:on(14,(e,m,put)=>{let l=e.l-3.6,a=-1.8;glass(e,m,a,l,[4.3,10],Math.round(l/1.5),3,0xa9b8b0,.14,.09);let c=e.l/2-1.75;put(c,.01,3.9,36.6,3.4,1.1,0x77746e);for(let i=0;i<=8;i++)put(a+(i/8-.5)*(l-.4),.01,10.4,30.2,.36,.9,0xc3baa9);put(a,.01,10.3,.5,l,1.2,0xc3baa9)
   for(let i=0;i<=8;i++)put(a+(i/8-.5)*l,-6,44.4,.25,.2,7,0x4a4d50);put(a,.7,44.2,.3,l,.25,0x4a4d50);for(let i=0;i<=4;i++)put(a+(i/4-.5)*l,.7,41,3.3,.22,.22,0x4a4d50)}),signs:[[.94,30,2.8,1,'34 St Georges',[1.1,1.16],0x77746e]]}],
 // from the mall: the shops behind black mesh
 [490,-9.7,{...plain,corner:'Adderley Street',floors:3,high:4.3,wall:0x232427,trim:0x2b2d30,kind:0,top:.8,board:DARK,shops:['Mr Price','Checkers','Checkers','Liquor Shop','Fast Food'],
  more:on(5,(e,m,put)=>{let n=Math.round(e.l/2.7);for(let i=0;i<=n;i++)put((i/n-.5)*(e.l-.1),.01,4.2,9.6,.07,.35,0x3a3c40);for(let y of [4.2,7.4,10.6,13.7])put(0,.01,y,.1,e.l,.36,0x3a3c40)}),
  signs:[[469,11.4,5.4,1.3,'Mr Price',.45,0xb5322c],[467.4,9.8,2.9,1,'Clothing',.45,0xc4502f],[470.6,9.8,2.6,1,'Power',.45,0x8f2430],[467.4,8.6,2.9,1,'Sports',.45,0x2b3f8f],[470.6,8.6,2.6,1,'Liquor Shop',.45,0x26282b],[486,12.4,4.4,.8,'Mutual',.45,0x232427],[504,12.2,9,1.9,'Checkers',.45,0x232427]]}],
 // and the south-west side, from Buitengracht: the hotel with its screens of brown brick
 [57,22.2,{...late,corner:'Buitengracht Street',floors:4,high:3.8,wall:0x4a362b,trim:0xeceae4,kind:0,top:.5,shops:false,belt:[[3.8,4.4,.9,0xeceae4],[11.6,12.3,.7,0xeceae4],[-1.5,3.8,.05,0x3a3230]],
  back:[9,{...late,floors:11,high:3.4,wall:0xeceae4,trim:0xeceae4,kind:1,bay:3.1,frac:.7,sill:.8,head:2.8,rails:false,shops:false}],
  more:on(9,(e,m,put)=>{let n=Math.round(e.l/3.4),w=e.l/n;for(let i=0;i<n;i++){let a=((i+.5)/n-.5)*e.l;glass(e,m,a,w-.6,[-.3,3.6],3,1,0x46525a,.1);put(a+w/2-(i===n-1?.3:0),.01,-1,4.8,.55,.6,0x5a4335);for(let r=0;r<11;r++)for(let k=0;k<5;k++)put(a+((k+.5+(r%2)*.5)/5.5-.5)*(w-.4),.02,4.7+r*.62,.3,.34,.03,0x1f1714);put(a+w/2-(i===n-1?.15:0),.01,4.4,7.2,.25,.25,0x5f4738)}}),signs:[[62,3.1,5.4,.7,'SunSquare Hotel',[.1,.7],0xeceae4]]}],
 // from Long Street: the old Koopmans-de Wet House with its pilasters and pediment
 [319.6,21.3,{...old,floors:2,high:4.5,wall:0xb7ad98,trim:0xefeee6,kind:4,bay:2.6,frac:.46,sill:.7,head:3.2,top:.7,shops:false,crown:[[.5,8.2,2,'point',0xc3baa6]],belt:[[-1.5,.4,.15,0x8f8877],[8.6,8.9,.2,0xc9c0ac],[9.4,9.7,.45,0xc9c0ac]],
  more:on(9,(e,m,put)=>{for(let k of [-1,1])for(let a of [e.l/2-.4,2.65+.25])put(k*a,.01,.3,8.4,.62,.22,0xc6bda8);door(put,0,0,1.5,3.5,0x35463c,0xc9c0ac,.02);put(0,.16,2.7,.7,1.4,.03,0xe4e2d6);put(0,.01,3.9,.25,2.4,.35,0xc9c0ac)
   for(let k of [-1,1]){let w=e.l/2-1.4;put(k*(1.4+w/2),1.5,-.9,1.7,w,.35,0x9b927f);for(let i=0;i<5;i++)put.solid(k*(1.6+i*(w-.4)/4),1.7,.3);put(k*(e.l/2-.2),.01,-.9,1.7,.35,1.7,0x9b927f)}for(let i=0;i<3;i++)put(0,.01,-.9,.9-i*.2,2.7,.7+i*.35,0xa9a08d)})}],
 // the Pinnacle: white slabs with louvres between them, shops under a terrace, and the tower of blue glass behind
 ...[[334.6,327,342.3],[350,342.3,358]].map(([s])=>[s,21.1,{...plain,look:'flats',corner:s>340?'Burg Street':undefined,floors:5,high:3.7,wall:0xe7e7e4,trim:0xefefec,kind:0,top:.6,shops:['Debonairs Pizza','Phone Fix','Superette'],board:DARK,cover:0,
  back:s<340?[7,{...glassy,floors:17,high:3.4,wall:0xdfe3e6,trim:0xe9ebed,bay:2.2,frac:.95,sill:.4,head:3.1,shops:false}]:undefined,
  more:on(8,(e,m,put)=>{put(0,.01,3.7,.5,e.l+.1,1.7,0xe2e2de);put(0,1.62,4.2,.12,e.l,.06,0x8d9296);put.sheet(0,1.65,4.2,1,e.l,0x8d9296,'bars');glass(e,m,0,e.l-.6,[4.3,7],Math.round(e.l/2),1,0x3a4247,.06);put(0,.02,7,.18,e.l*.7,1.6,0x55595d)
   for(let y of [7.4,11.2,15])put(0,.01,y,1.5,e.l+.1,.9-(y-7.4)*.06,0xefefec);for(let y of [9,12.8]){put(0,.05,y,2.1,e.l-1,.05,0x55585a);for(let i=0,n=Math.round(e.l/.5);i<n;i++)put((i+.5-n/2)*.5*(e.l-1)/(n*.5),.1,y,2.1,.12,.2,0xb9bab6)}}),signs:s<340?[[.5,5.7+2.45,6.4,1.1,'Pinnacle',[.92,.98],0xefefec]]:[[.3,6.4,3,.9,'Steakhouse',[.3,.4],0x26282b]]}]),
 // the Cape Sun: a windowless foot of beige tiles over the deep entrance, and the white tower that meets the ground at the mall
 [400,20.7,{even:1,cut:[[370,422.6,{...plain,look:'flats',corner:'Burg Street',floors:4,high:4.4,wall:0xc4bba6,trim:0xc4bba6,kind:0,top:.4,shops:false,belt:[[-1.5,6.2,.05,0x2a2724],[6.2,7,.5,0xcdc4b0]],
   back:[16,{...late,floors:32,high:3.2,wall:0xe9eae8,trim:0xe9eae8,kind:3,bay:3.2,frac:.97,sill:1.2,head:2.7,rails:false,shops:false}],
   more:on(15,(e,m,put)=>{glass(e,m,0,e.l-1,[-.3,3],Math.round(e.l/1.8),1,0x3f4a4e,.08);put(0,.06,3.1,1.5,e.l*.6,1.6,0x8f7a4a);put(0,.06,4.7,.2,e.l*.62,1.8,0xb09a62);glass(e,m,0,e.l-1,[5,6.1],Math.round(e.l/1.5),1,0x6b5d40,.08)
    glass(e,m,e.l*.08,e.l*.84,[10.4,12.9],Math.round(e.l*.6),2,0x8fa9c4,.08,.07);glass(e,m,-e.l*.4,e.l*.18,[8.4,17],7,7,0x8fa9c4,.1,.07);for(let i=0;i<=5;i++){let a=(i/5-.5)*(e.l-1);put(a,.3,-1.5,8,.7,.7,0x55524c);put.solid(a,.65,.45)}}),signs:[[.5,3.85,6.6,1,'Cape Sun Hotel',[1.7,1.76],0x8f7a4a]]}],
  [422.6,450,{...glassy,corner:"Saint George's Mall",floors:32,high:3.25,wall:0xe6e7e4,trim:0x9a8a66,bay:1.6,frac:.94,sill:.2,head:3.1,top:1.5,shops:false}]]}]
]
const ONE=survey({name:'Strand Street',nth:0,from:18,to:524,front:6,outward:70,within:5,rows:STRAND.map(([s,d,front])=>[s,Math.sign(d),front,Math.abs(d)])})
if(ONE){
 // the island is a little wider than the map has it: red brick as far as the mall, grey slabs up to Adderley Street.
 // [from, to, its far edge]; the kerb of the lanes that come back up is the far edge in the map
 const NEAR=3.9,ISLAND=[[21.5,64,7.7],[64,108.5,7.4],[130,202,7.6],[212,244,7.3],[244,276,6.6],[290,326,6.1],[326,362,6.5],[375,408,6.7],[408,438,6.4],[449,470,6,SLABS],[470,521.5,6.3,SLABS]]
 Object.assign(ONE,{kerbs:[[18,5,NEAR]],lanes:[[0,10,0],[20,8.9,-.55],[524,10,0]],walks:[[-1,18,524,5.05,BRICK],[1,18,524,0,SLABS]],
  yards:[[21,109,NEAR,8.35,0],[129.5,202.5,NEAR,8.45,0],[211.5,276,NEAR,7.95,0],[275,291,NEAR,7.25,0],[290,330,NEAR,6.65,0],[330,442,NEAR,7.05,0],[442,494,NEAR,6.65,0],[494,522,NEAR,7.05,0]],
  isles:ISLAND.map(([a,b,far,layer=BRICK])=>[a,b,NEAR,far,layer]),
  paint:[...[[24,108],[132,201],[214,275],[298,360],[376,438],[450,518]].flatMap(([a,b])=>[['dashes',a,b,-2.05],['dashes',a,b,.95]]),...[109,203,277,362.5,439.5,520].map(s=>['stop',s,0,-4.8,NEAR]),['zebra',441,446.5,-4.9,6],['zebra',441,446.5,6.6,16]]})
 CITY.road(ONE);CITY.fronts.name(ONE.rows)
 Object.assign(CITY.signColours??={},{'Matador Centre':['#2b2a29','#e9e4d8'],'The Felix':['#26282b','#f4f3ef'],'Parking':['#eceae4','#26282b'],'Map House':['#8b8b88','#2b2c2c'],'34 St Georges':['#77746e','#d9d5cb'],'Power':['#8f2430','#ffffff'],'Sports':['#2b3f8f','#ffffff'],
  'Mutual':['#232427','#e0502f'],'SunSquare Hotel':['#eceae4','#5a4335'],'Pinnacle':['#efefec','#8d9296'],'Steakhouse':['#26282b','#e0452f'],'Cape Sun Hotel':['#8f7a4a','#f6f1e2']})

 // fan palms on the island, tall ones with a low young one between them, and railings with crossed bars from palm to palm
 const palms=[];for(let [a,b,far,layer] of ISLAND)if(!layer){let n=Math.max(1,Math.round((b-a-6)/14)),d=(NEAR+far)/2;for(let i=0;i<=n;i++){let s=a+3+(b-a-6)*i/n;palms.push([s,d,1]);if(i<n)palms.push([s+(b-a-6)/n/2,d,0])}}
 const FENCED=[[292,360],[377,436]]
 function railings(i,j){
  let list=[];for(let [a,b] of FENCED){let stops=[a,...palms.filter(p=>p[2]&&p[0]>a&&p[0]<b).flatMap(p=>[p[0]-.6,p[0]+.6]),b];for(let k=0;k<stops.length;k+=2)if(stops[k+1]-stops[k]>2)list.push([stops[k],stops[k+1]])}
  M.level(0)
  for(let [a,b] of list){let n=Math.max(1,Math.round((b-a)/2.2)),P=s=>{let [x,z]=ONE.spot(s,NEAR+.55);return [x,gnd(x,z),z]}
   for(let k=0;k<=n;k++){let p=P(a+(b-a)*k/n),up=(q,h)=>[q[0],q[1]+h,q[2]];if(Math.floor(p[0]/500)!==i||Math.floor(p[2]/500)!==j)continue
    M.bar(up(p,-.1),up(p,1.12),.09,DARK);M.bar(up(p,1.12),up(p,1.24),.11,0xc79a3a);if(k===n)continue
    let q=P(a+(b-a)*(k+1)/n);for(let h of [.25,1])M.bar(up(p,h),up(q,h),.06,DARK);M.bar(up(p,.25),up(q,1),.045,DARK);M.bar(up(p,1),up(q,.25),.045,DARK);furniture.push([p[0],p[2],q[0],q[2],.05,false])}}}

 // ------------------------------------------------------------------ the Lutheran church, with its tower over the front
 const MID=54.7,FRONT=-13,SPIRE=0x93a6aa,ROOF=0x6d7276
 const BODY=[[42.2,-13],[67.2,-13],[67.2,-13.5],[69.6,-13.5],[69.6,-14.3],[67.2,-14.3],[66.8,-41.5],[57.7,-41.3],[57.7,-48.7],[50.7,-48.5],[50.7,-41.2],[41.9,-41.1],[42.2,-14.3],[39.4,-14.3],[39.4,-13.5],[42.2,-13.5]]
 function church(p){
  const {grid,at3,ahead,aside,face,box_,turned,opening,flat,mass,strip,ledge,bar,hip,around,level,wallsOf}=M
  let [x0,z0]=ONE.spot(MID,FRONT),[x1,z1]=ONE.spot(MID-1,FRONT),f=grid(x0,z0,x1-x0,z1-z0),n=ahead(f,-1),EAVES=12.9;level(gnd(x0,z0)) // a runs towards Buitengracht, b into the church
  let at=(a,y,w,h,d,col,b=0)=>box_('trim',f,a,b-d/2,y,w,h,d,col)
  around(p,(x,z,l,nx,nz)=>{let [a,b]=f.back(x,z),wing=Math.abs(a)>12.7,h=wing?8.6:EAVES;if(l<1)return;strip('shell',x,z,l,nx,nz,-4,h,YELLOW);ledge(x,z,l,nx,nz,h-.3,.35,.25,CREAM)
   if(!wing&&l>20&&nx*n[0]+nz*n[2]<.5)for(let i=0;i<4;i++){let t=((i+.5)/4-.5)*l;opening(x+t*nz,z-t*nx,2.6,2,5,nx,nz,CREAM,{nxw:5,nyw:9,bar:0x5b4436})}})
  flat(p.filter(q=>Math.abs(f.back(...q)[0])<12.7),EAVES-.1,0x9a958a);for(let k of [-1,1])flat([[12.4,.4],[15.4,.4],[15.4,1.4],[12.4,1.4]].map(([a,b])=>f.at(k*a,b)),8.6,CREAM);hip(f,-12.1,12.1,9.6,28,EAVES,5.4,ROOF,11)
  // the front: four fluted pilasters under a white entablature, two tall windows, and the doorway with its pediment
  for(let a of [-11.7,-4.4,4.4,11.7]){at(a,-.6,2,1.9,.5,CREAM);at(a,1.3,1.5,9.2,.34,CREAM);for(let k=-2;k<=2;k++)at(a+k*.28,1.5,.09,8.8,.37,0xc9c7be);at(a,10.5,1.9,.6,.5,CREAM)}
  at(0,-1.5,24.6,2.2,.2,0xe9dcb8);at(0,11.1,25,1.1,.4,CREAM);at(0,12.2,25.4,.35,.75,CREAM);at(0,12.55,25.8,.4,1.1,CREAM)
  for(let a of [-8,8]){let [x,z]=f.at(a,-.02);opening(x,z,2,2.3,5.8,n[0],n[2],CREAM,{nxw:5,nyw:10,bar:0x6b4a38,rim:.35});for(let k of [-1,1])at(a+k*1.65,1.6,.3,6.8,.16,CREAM);at(a,8.4,4,.5,.4,CREAM);at(a,1.4,3.6,.35,.3,CREAM)}
  {let [x,z]=f.at(0,-.02);opening(x,z,0,2.3,6.6,n[0],n[2],CREAM,{nxw:4,nyw:7,bar:0xe9e2cf,rim:.3});at(0,-.2,2.2,3.6,.18,0x6a3f28);at(0,-.2,.06,3.6,.21,0x3a2216);for(let k of [-1,1])at(k*1.85,-.4,.6,7.6,.4,CREAM);at(0,7.2,4.5,.9,.45,CREAM);at(0,8.1,4.9,.25,.7,CREAM)
   face('trim',[at3(f,-2.4,-.5,8.35),at3(f,2.4,-.5,8.35),at3(f,0,-.5,9.7)],n,CREAM);for(let k of [-1,1])bar(at3(f,k*2.5,-.45,8.35),at3(f,0,-.45,9.8),.28,CREAM);for(let i=0;i<3;i++)at(0,-.9+i*.25,4.4-i*.5,.3,1.6-i*.4,0xb5aa98)}
  // the parapet sweeps up to the tower on both sides
  let rise=t=>12.95+3.9*Math.pow(t,2.4);for(let k of [-1,1])for(let i=0;i<8;i++){let [t,u]=[i/8,(i+1)/8],a=k*(12.3-8.2*t),c=k*(12.3-8.2*u);face('shell',[at3(f,a,.35,12.8),at3(f,c,.35,12.8),at3(f,c,.35,rise(u)),at3(f,a,.35,rise(t))],n,YELLOW);bar(at3(f,a,.3,rise(t)),at3(f,c,.3,rise(u)),.34,CREAM)}
  // the tower in three stages, blue-grey with white corner stones
  let stage=(r,m,y0,y1)=>{let w=mass(f,-r,r,m-r,m+r,y0,y1,SPIRE,{top:0x8b8d8c});for(let {x,z,l,nx,nz} of w){ledge(x,z,l,nx,nz,y1-.35,.4,.35,CREAM);for(let k of [-1,1])for(let i=0,y=y0;y<y1-.8;i++,y+=.62){let q=i%2?.75:.45,t=k*(l-q)/2;block(store('trim',x,z),x+t*nz+nx*.05,z-t*nx+nz*.05,gnd(x0,z0)+y,.56,q,.1,nx,nz,C3(CREAM),8,.3)}}return w}
  let M0=4.7,louvre={glass:false,dark:0x4a3a34,rim:.22}
  for(let {x,z,nx,nz} of stage(4,M0,12.4,19.4))for(let t of [-2.2,0,2.2])opening(x+t*nz,z-t*nx,16.6,1,1.7,nx,nz,CREAM,louvre)
  for(let {x,z,nx,nz} of stage(3.4,M0,19.4,24.4))opening(x,z,20.7,1.3,2.2,nx,nz,CREAM,louvre)
  for(let {x,z,l,nx,nz} of wallsOf(f,-3.7,3.7,M0-3.7,M0+3.7)){strip('rail',x,z,l,nx,nz,24.4,25.4,0x2a2d30,17);ledge(x,z,l,nx,nz,25.4,.07,.05,0x2a2d30)}
  for(let {x,z,nx,nz} of stage(2.5,M0,24.4,30.2)){let ring=(r,o)=>Array.from({length:16},(_,i)=>{let t=i*PI/8,u=r*Math.cos(t);return [x+u*nz+o*nx,gnd(x0,z0)+27.7+r*Math.sin(t),z-u*nx+o*nz]});face('trim',ring(1.15,.06),[nx,0,nz],0xc9a24a);face('trim',ring(1.02,.09),[nx,0,nz],0x38261f)
   let c=[x+.13*nx,gnd(x0,z0)+27.7,z+.13*nz],hand=(u,v)=>[c[0]+u*nz,c[1]+v,c[2]-u*nx];bar(c,hand(-.35,.5),.09,0xe3c169);bar(c,hand(.75,.35),.07,0xe3c169)}
  let [cx,cz]=f.at(0,M0),turn=Math.atan2(f.uz,f.ux)+PI/4;turned('shell',cx,cz,[[3.3,30.2],[2.1,30.9],[1.35,32],[.8,33.6],[.32,35.4],[.12,35.9]],4,SPIRE,8,turn);turned('trim',cx,cz,[[.02,35.8],[.42,36.1],[.42,36.4],[.02,36.7]],8,0x8a7a4a)
  bar(at3(f,0,M0,36.5),at3(f,0,M0,38.3),.08,DARK);bar(at3(f,-.6,M0,37.6),at3(f,.6,M0,37.6),.08,DARK)
  for(let a of [-2.2,2.2])for(let b of [M0-2.2,M0+2.2]){box_('trim',f,a,b,30.2,.55,1,.55,CREAM);let [x,z]=f.at(a,b);turned('trim',x,z,[[.3,31.2],[.32,31.5],[.02,31.9]],6,CREAM)}
  // the walls to both neighbours with their red doors
  for(let s of [40.8,68.4]){let [x,z]=ONE.spot(s,-13.5);opening(x,z,-.1,1.7,2.7,n[0],n[2],YELLOW,{glass:false,dark:0x7a3426,rim:.2})}
  // the railing along the pavement, from house to house, with a gate that stands open in front of the door
  const edge=[[39.5,-8.7],[53.4,-8.7],[56,-8.7],[69.5,-8.9]],post=(x,z,h,w)=>block(store('trim',x,z),x,z,gnd(x,z)-.2,h,w,w,n[0],n[2],C3(DARK),13)
  for(let [u,v] of [[0,1],[2,3]]){let [[a,c],[b,d]]=[edge[u],edge[v]],k=Math.round((b-a)/2.3);for(let i=0;i<k;i++){let [p,q]=[ONE.spot(a+(b-a)*i/k,c+(d-c)*i/k),ONE.spot(a+(b-a)*(i+1)/k,c+(d-c)*(i+1)/k)],x=(p[0]+q[0])/2,z=(p[1]+q[1])/2,l=Math.hypot(q[0]-p[0],q[1]-p[1]),g=Math.min(gnd(...p),gnd(...q));level(0)
    block(store('trim',x,z),x,z,g-.4,.75,l,.3,n[0],n[2],C3(0xb5a68a),8);strip('rail',x,z,l,n[0],n[2],g+.3,g+2.1,DARK,17);bar([p[0],g+2.1,p[1]],[q[0],g+2.1,q[1]],.06,DARK);post(...p,2.5,.12);if(i===k-1)post(...q,2.5,.12);furniture.push([p[0],p[1],q[0],q[1],.08,false])}}
  for(let s of [53.4,56]){let p=ONE.spot(s,-8.7),q=ONE.spot(s,-10),x=(p[0]+q[0])/2,z=(p[1]+q[1])/2,g=gnd(x,z),m=aside(f,s<55?-1:1);post(...p,3,.3);strip('rail',x,z,1.3,m[0],m[2],g+.1,g+2.4,DARK,17);furniture.push([p[0],p[1],q[0],q[1],.06,false])}}

 CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
  let {box}=ONE;if(area!=='bowl'||data.strand||3130>i*500+650||3600<i*500-150||290>j*500+650||740<j*500-150)return;data.strand=true
  let mine=(x,z)=>x>=i*500&&x<i*500+500&&z>=j*500&&z<j*500+500,amid=(x,z,by)=>{if(!ONE.near(x,z))return false;let [s,d]=ONE.along(x,z);return s>19&&s<523&&d>4-by&&d<8.4+by}
  data.curbs=(data.curbs||[]).filter(c=>!c.every(p=>amid(...p,.3)));data.trees=(data.trees||[]).filter(([x,z])=>!amid(x,z,.6))
  ONE.lay(data,i,j)
  let b=data.B.find(b=>b[3]==='Evangelical Lutheran Church Strand Street');if(b&&!b.draw){delete b.front;b[0]=4;b[2]=BODY.map(q=>ONE.spot(...q).map(v=>Math.round(v*100)/100));b.paint=YELLOW;b.route=true;b.draw=()=>church(b[2])}
  CITY.fronts.dress(ONE,data.B,[i*500-150,j*500-150,i*500+650,j*500+650])
  for(let [s,d,tall] of palms){let q=ONE.spot(s,d);if(mine(...q))data.trees.push([...q,1,tall?8.5+hash(s,3)*3:2.3+hash(s,3)*.9,tall?4.4:3])}
  let some=FENCED.flatMap(([a,b])=>Array.from({length:9},(_,k)=>ONE.spot(a+(b-a)*k/8,NEAR+.55))).find(q=>mine(...q));if(some){let [x,z]=some,r=[1,1,[[x,z],[x+.1,z],[x+.1,z+.1],[x,z+.1]],'',999,'yes'];r.paint=DARK;r.open=r.route=true;r.draw=()=>railings(i,j);data.B.push(r)}})
}
}
