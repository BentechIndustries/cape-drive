'use strict'
// Wale Street from Buitengracht to Adderley Street, read by eye off street pictures and pictures from above, which were only
// looked at. Shop names are plain lettering. The map has the street as two rows, one for each way. ONE runs down on the
// north-east side and ONE is what every place here is counted along: [s, d], metres from Buitengracht and metres to its
// right, so buildings below zero stand on the north-east side and those above 20 across the street. TWO comes back up.
// city/road-kit.js lays both carriageways, city/bowl-fronts.js dresses the buildings.
{
const {old,late,plain,glassy,iron,deck,WHITE,IRON,survey,on,all,uprights,shutters,arch}=CITY.fronts
const DARK=0x24272b,SAND=0xe0d5b8,BRICK=2,SLABS=1
// a round-arched window or door on a wall: middle, foot, width, height up to where the arch starts, and what is drawn in it
const arched=(e,put,a,y,w,h,col=DARK,o=.04)=>{put(a,.01,y,h,w,o,col,13,false);for(let i=0,n=5;i<n;i++){let t=(i+.5)/n;put(a,.01,y+h+i*w/2/n,w/2/n+.01,w*Math.sqrt(1-t*t),o,col)}}
const rail=(put,a,o,y,w,col=IRON,kind='bars')=>{put.sheet(a,o,y,.95,w,col,kind);for(let k of [-1,1])put.sheet(a+k*w/2,o/2,y,.95,o,col,kind,k)}

// the Provincial Building: the middle of its front has tall sunk windows between piers, over an arcade of five wide arches
// and two small ones that comes forward as far as the pavement
const STONE={...plain,look:'deco',floors:9,high:4.4,wall:SAND,trim:0xe8dfc8,kind:4,sill:.8,head:3.6,top:1.3,shops:false}
const province=on(30,(e,m,put)=>{
 let stone=0xe4dac0,P=(a,o,y)=>[e.x+a*e.nz+o*e.nx,y,e.z-a*e.nx+o*e.nz],s=store('trim',e.x,e.z),OUT=4.9
 for(let i=0;i<=10;i++)put((i/10-.5)*(e.l-1.6),.01,13.6,23.4,1.7,.95,stone,8)
 for(let i=0;i<10;i++){let a=((i+.5)/10-.5)*(e.l-1.6);for(let y of [17.6,22,26.4,30.8])put(a,.01,y,.5,3,.3,0xd8d0bd)}
 put(-1.8,.01,10.2,.5,59.4,OUT,0xcfc8b6);put(-1.8,OUT-.5,10.7,1.1,59.4,.5,stone,8);put(-1.8,OUT-.55,11.8,.25,59.8,.65,0xece4cf)
 let piers=[];for(let [a,w,span,y,rise] of [[-28.5,5.6,3.6,4.4,1.8],...[-20.8,-11.4,-2,7.4,16.8].map(a=>[a,9.4,7.6,3.9,3.8]),[24.3,5.6,3.6,4.4,1.8]]){
  arch(s,P,[e.nx,e.nz],a,w,span,m.y0+y,rise,m.y0+10.3,OUT,.8,seen(stone));for(let k of [-1,1])piers.push([a+k*(w+span)/4,(w-span)/2,y]);put(a,OUT,y+rise+.1,.9,.55,.12,0xd8d0bd)}
 for(let [a,w,y] of piers){let g=put.ground(a,OUT)-.4;put(a,OUT-.8,g,y-g,w,.8,stone,8);put.solid(a,OUT-.4,.45)}
 for(let a of [-31.1,27.5])put(a,.01,-2,12.4,.6,OUT-.7,stone,8)
 for(let a of [-20.8,-11.4,-2,7.4,16.8])arched(e,put,a,0,3.4,3.6,a===-2?0x7a4526:0x4a3a2c,.12)
 for(let i=0;i<3;i++)put(-1.8,OUT-.1,-.2-i*.2,.2,46,.5+i*.4,0xd2cbb9)})

const WALE=[
 // down the north-east side: the fashion school, the thin block with its concrete blades, a wine bar, the old burgundy house
 [35,-8.1,{...late,corner:'Buitengracht Street',floors:3,high:4.5,wall:0xd9c8a6,trim:0xf0ece2,kind:3,bay:4.2,frac:.9,sill:1.6,head:3.1,top:1.3,board:0xcdbb98,slab:0xc2b18f,cover:1,shops:['Fedisa','|fashion school'],belt:[[4.7,8.8,.1,0xd9c8a6]],
  more:on(12,(e,m,put)=>{for(let i=0;i<5;i++)put(0,.12,5.2+i*.26,.1,e.l*.84,.06,0x7a7266);for(let i=0;i<4;i++)put((i/3-.5)*e.l*.7,.12,7.5,.3,.9,.05,0x55504a);put(-1,-9,13.4,2.6,e.l*.5,6,0xc9c6bd,21)})}],
 [50.5,-6.9,{...late,floors:4,high:3.8,wall:0xcfc3ab,trim:0xe9e4d8,kind:1,bay:1.75,frac:.72,sill:.6,head:3.1,top:1.1,board:0xe4eaee,shops:['Plastic Sandwich'],
  more:on(5,(e,m,put)=>{let l=e.l*.68,a=-e.l*.16;for(let i=0;i<4;i++)put(a+(i/3-.5)*(l-.2),.01,4,11.6,.2,.5,0xefebe0);for(let i=0;i<=3;i++)put(a,.01,3.9+i*3.8,.3,l,.3,0xe4ddcd);put(e.l*.34,.01,3.9,11.8,e.l*.31,.07,0xcfc3ab);for(let i=0;i<5;i++)put(e.l*.34,.09,4.8+i*2.2,.7,.6,.04,DARK)})}],
 [59,-7,{...old,look:'flats',floors:1,high:4.5,wall:0x232826,trim:0x39413e,top:.5,board:0x1b1f1d,shops:['Openwine']}],
 [69,-7.2,{...old,floors:2,high:4.5,wall:0x7e2a38,trim:WHITE,kind:4,bay:3.3,frac:.34,sill:.9,head:3.3,top:1.3,shops:false,belt:[[8.9,9.3,.32,WHITE],[4.3,4.5,.08,0x8d3645]],
  more:on(7,(e,m,put)=>{for(let k of [-1,1])put(k*1.05,.01,0,3.5,.32,.3,WHITE);put(0,.01,3.4,.4,2.5,.42,WHITE);put(0,.02,.1,2.5,1.5,.08,0xe4e2da);put(0,.03,2.6,.75,1.5,.06,0x39454a)
   for(let k of [-1,1]){put.run([[k*(e.l/2-.1),.05],[k*(e.l/2-.1),1.35],[k*.75,1.35],[k*.75,.05]],put.ground(k*e.l/4,1.35),1.15,.05,IRON,'bars');for(let i=0;i<8;i++)put.solid(k*(.9+i*(e.l/2-1)/7),1.35,.12)}})}],
 [79,-7.3,{...old,look:'flats',also:'Bree Street',floors:3,high:3.2,wall:0xefeeea,trim:0xe2e0d9,kind:1,bay:3.7,frac:.2,sill:1,head:2.2,top:.8,board:0x8f2f2f,slab:0x8f2f2f,shops:['Restaurant'],more:on(9,(e,m,put)=>arched(e,put,-e.l/2+1.7,-.1,2.1,1.5,0x3a2a26,.08))}],
 // from Bree Street: a garage, a low cottage, a café in pale green, a white shop. The dark corners belong to Bree and Loop Street
 [131,-7.3,{cut:[[120,133,{...old,look:'flats',floors:2,high:3.3,wall:0x9a9b9b,trim:WHITE,kind:4,bay:3.6,frac:.32,sill:1,head:2.6,top:.6,shops:false,more:on(3,(e,m,put)=>{put(0,.01,-.1,2.7,e.l*.74,.08,0xe6e5e0);for(let i=1;i<6;i++)put(0,.09,i*.45,.03,e.l*.74,.02,0xbdbbb4)})}],
  [133,142,{look:'manor',brick:false,rails:false,cover:0,dark:0,flat:false,iron:1,roof:0xc3c7c8,floors:2,high:3,top:0,wall:0xdfd2ac,trim:0x2f4a3a,kind:4,bay:3,frac:.34,sill:.8,head:2.4,shops:false,more:shutters(3,.34,[.8,3.8],1.6,0x2c4034,.38)}]]}],
 [146,-7.2,{...old,floors:2,high:4.1,wall:0xccd8a2,trim:WHITE,kind:4,bay:3.6,frac:.3,sill:1,head:2.9,top:1,board:0xccd8a2,shops:['|coffee bar'],belt:[[8,8.3,.25,WHITE]],more:shutters(3.6,.3,[5.1],1.9,0x26292c,.36)}],
 [157,-7,{...old,look:'flats',floors:1,high:5.2,wall:0xf0efea,trim:WHITE,top:.7,board:0xe9e8e2,shops:['|design studio'],belt:[[4.6,4.9,.22,WHITE]],more:on(8,(e,m,put)=>{for(let k of [-1,1]){put(k*(e.l/2-.8),.01,3.55,.6,.6,.05,0x4a5254);put(k*1.6,.01,3.7,.35,1.3,.05,0xcfc7ae)}})}],
 // past Loop Street: the grey office with its strips of steel windows, and two proud fronts, one of them from 1905
 [198,-8.2,{...plain,corner:'Loop Street',floors:8,high:3.3,wall:0x8b97a9,trim:0xeceef0,kind:4,bay:2.6,frac:.84,sill:1,head:2.7,top:.5,shops:false,belt:[[-1,3.6,.08,0xc9bfae],...[1,2,3,4,5,6,7].map(k=>[k*3.3+.45,k*3.3+.6,.3,0x7c8798])]}],
 [207,-8,{...old,floors:3,high:4,wall:0xdcc698,trim:WHITE,kind:4,bay:2.7,frac:.4,sill:.5,head:3.1,top:1,board:0xd2bd90,shops:['|offices'],crown:[[.4,4.4,1.3,'point']],belt:[[3.9,4.2,.22,WHITE],[8,8.15,.12,WHITE],[11.9,12.3,.45,WHITE]],
  more:on(8,(e,m,put)=>{for(let k of [-1,1])put(k*.85,.01,0,3.2,.3,.28,WHITE);put(0,.01,3.1,.35,2.3,.4,WHITE);put(0,.02,0,2.7,1.3,.1,0xe9e6da);for(let a of [-.5,-.17,.17,.5])put(a*(e.l-.5),.01,4.2,7.7,.3,.14,0xe6d6b0)})}],
 [218,-7.9,{...old,floors:3,high:4.7,wall:0xdcc698,trim:0xf3efe4,kind:4,bay:2.7,frac:.74,sill:.7,head:3.8,top:.2,board:0xd2bd90,shops:['|offices'],balustrade:[14.3,1.1,WHITE],belt:[[4.6,5.1,.3,WHITE],[9.4,9.7,.12,WHITE],[13.5,14.2,.6,WHITE]],signs:[[.5,14.9,1.6,.5,'1905',[-.05,.08],0xf3efe4]],
  more:all(uprights(5,.5,.24,5,13.6,WHITE),on(8,(e,m,put)=>{for(let k of [-1,1]){let a=k*(e.l/2-1.25);put(a,.01,-.2,3.6,1.5,.12,0x3a2f2a);for(let q of [-1,1])put(a+q*.95,.01,-.2,3.9,.35,.3,WHITE);for(let i=0;i<4;i++)put(a,.01,3.7+i*.2,.21,2.4*Math.sqrt(1-(i/4)**2),.75,WHITE)}}))}],
 // the tall grid of concrete, on piers, with its floors brought forward to where the real ones are (see FORWARD)
 [240,-9,{...late,corner:'Long Street',floors:18,high:3.3,wall:0x9c8f7b,trim:0xcdbb8c,kind:1,bay:2.95,frac:.72,sill:1,head:2.7,top:.6,rails:false,shops:false,
  more:on(20,(e,m,put)=>{let c=0xe2dfd6;for(let i=0;i<=9;i++)put((i/9-.5)*(e.l-.3),.01,8.6,51.2,.3,.75,c);for(let k=2.6;k<18.2;k++)put(0,.01,k*3.3+.05,.18,e.l,.6,c)
   put(0,.01,-1.5,6.6,e.l,.06,0x3d3d3c);put(0,.02,4,1,e.l*.72,.1,0xa9842f);put(0,.01,5,2.7,e.l+.2,1.1,0xb7aa96,8);for(let i=0;i<8;i++)put(((i+.5)/8-.5)*e.l,1.1,6.9,.5,2,.05,0x55504a)
   for(let i=0;i<5;i++){let a=(i/4-.5)*(e.l-1.1);put(a,.3,-1.5,6.6,1,.8,0x77736b);put.solid(a,.7,.5)}
   put(-2,.05,-.4,3.4,4.6,.08,0x1b1d1f);put(-2,.06,2.9,.5,4.8,.14,0xb9bbb8);put(e.l*.32,.05,-.2,2.8,2.8,.1,0xb39a5b)
   put(e.l*.11,.08,2.2,1.3,1.4,.05,0x1f7a45)})}],
 // past Long Street and its black corner: the white block with its dark bay, and Waalburg in yellow sandstone
 [298,-7.6,{...plain,floors:13,high:3.3,wall:0xeeeeea,trim:0xe3e3df,kind:1,bay:3.3,frac:.48,sill:.9,head:2.4,top:.8,board:0xe9e8e4,slab:0x2c2e30,cover:1,shops:['Superette','|clothes'],
  more:on(12,(e,m,put)=>{put(-.3,.01,9.6,26.6,8,.85,0x55585d);for(let k=0;k<8;k++)for(let i=-1;i<2;i++)put(-.3+i*2.5,.87,10.4+k*3.3,1.6,1.7,.03,0x1e1c1b);for(let k of [-1,1])put(k*(e.l/2-1.4),.03,-.2,2.6,1.3,.1,0xc03a30);put(0,.05,3.75,.3,e.l-1,1.7,0x9fb3ab)})}],
 [323,-7.6,{...plain,look:'deco',corner:'Burg Street',floors:11,high:3.7,wall:0xc6ab83,trim:0xece7da,kind:4,bay:2.65,frac:.44,sill:.8,head:2.9,top:1,shops:false,belt:[[-1.5,5.6,.3,0x9d988f],[5.6,5.9,.4,0xb0aaa0]],
  more:on(25,(e,m,put)=>{let n=6,w=e.l/n;for(let i=0;i<=n;i++){let a=(i/n-.5)*(e.l-1.6);for(let k of i%n?[-.75,.75]:[0])put(a+k,.01,5.9,36.6,.55,.5,0xcfb48c);if(i%n)put(a,.01,5.9,34.4,.95,.1,0x6f6350);put(a,.01,41.2,1,2.4,.6,0xd6bd97)}
   for(let i=0;i<6;i++)put(((i+.4)/6-.5)*e.l,.32,i%2?-.3:.9,i%2?3:2.7,i%2?1.5:2.3,.05,i%2?0x3a2c24:0x8f9698)
   let a=e.l/2-6;put(a,.01,-1.5,11.5,5.6,.75,0xa7a299);put(a,.77,-.4,9,3,.05,0x4a3a2c);put(a,.8,4.6,.3,3,.1,0x8d8880);put(a+4.2,.32,4.2,.5,3,.05,0xb5b0a6)}),signs:[[.93,4.5,3,.5,'Waalburg',.42,0xb5b0a6]]}],
 // from Burg Street: Mandela Rhodes Place, glass between white blades over a stone foot, then the house with the Dutch gables
 [374,-7.9,{...glassy,corner:'Burg Street',floors:13,high:3.5,wall:0xe9e6dc,trim:0xf1efe8,bay:2.45,frac:.94,sill:.5,head:3.2,top:1,shops:false,belt:[[-1.5,8.3,.2,0xab9a7c],[8.3,8.8,.35,0xbdad90]],
  more:on(22,(e,m,put)=>{let l=e.l-4,o=1.95;for(let i=0;i<=11;i++)put(2+(i/11-.5)*l,.01,9.2,36.9,.42,.8,0xf4f2eb);put(-e.l/2+2,.01,8.8,37.4,4,.86,0xece9e0,8)
   put(0,.01,8.8,.35,e.l+.3,1.45,0xeceae2);rail(put,0,1.4,9.15,e.l)
   for(let i=0;i<8;i++){let a=3+((i+.5)/8-.5)*(e.l-7);put(a,.21,1.2,5.8,1.55,.04,0x4f5b60);put(a,.24,3.8,.9,1.5,.04,0xe4e3dc)}}),signs:[[.07,6.6,3.6,.7,'Mandela Rhodes Place',.24,0xab9a7c]]}],
 [396,-7.8,{...plain,floors:14,high:3.5,wall:0xece9e0,trim:0xe2dfd5,kind:1,bay:5,frac:.2,sill:1,head:2.6,top:.6,shops:false,belt:[[-1.5,8.8,.2,0xab9a7c]],more:on(8,(e,m,put)=>{put(-1,.2,-1,8.6,e.l-2.4,.1,0x17191b);put(-1.6,.31,-.3,3.1,2.8,.05,0x7d9296);put(-1,.3,3.6,1,4.6,.08,0xd9d9d6)}),signs:[[.41,4.1,4.4,.7,'Mandela Rhodes Place',.42,0xd9d9d6]]}],
 [411,-7.1,{...old,look:'manor',also:"Saint George's Mall",floors:5,high:4.2,wall:0xb5a893,trim:0x3a3330,kind:4,bay:3.1,frac:.34,sill:.7,head:2.9,top:1.2,board:0x6d6254,shops:['Coffee Bar','|offices'],crown:[[.17,6.4,5,'round'],[.83,6.4,5,'round']],
  belt:[[-1.5,1.1,.16,0x8d8474],[16.6,16.9,.3,0xa3967f],[20.7,21.3,.6,0xa99c86]],
  more:all(shutters(3.1,.34,[4.9,9.1,13.3],2.1,0x3a2c26,.42),on(14,(e,m,put)=>{for(let i=0;i<3;i++){let a=-3.6+i*4.9;put(a,.01,1.1,3,4.4,.05,0xb5a893,8);arched(e,put,a,1.5,3.4,.9,0x2a2624,.1);for(let k of [-.6,.6])put(a+k,.12,1.5,2.4,.08,.03,0x6b5a4a)}
   put(-e.l/2+1.3,.02,-.4,2.6,1.2,.16,0x4a2c22);put(-1.6,.01,4,.2,15.6,.95,0x9b8f7b);rail(put,-1.6,.9,4.2,15.4)
   for(let a of [-4.6,1.6,4.7]){put(a,.01,12.5,.18,2.2,.65,0x9b8f7b);rail(put,a,.6,12.68,2.1)}for(let a of [-e.l/2+.4,e.l/2-4.9])put(a,.02,-.6,20.8,.14,.14,0xd9d6cc);put(0,-2.4,21.6,2.2,3,2,0x4a4744)}))}],
 // from the mall: the old bank in rough grey stone that is a hotel now, and the white hotel up to Adderley Street
 [453,-6.8,{...old,look:'manor',corner:"Saint George's Mall",floors:5,high:4.3,wall:0x9d9287,trim:0x7a4238,kind:4,bay:4.6,frac:.32,sill:.7,head:2.9,top:.4,flat:false,roof:0xb9593a,shops:false,belt:[[-1.5,8.2,.3,0x938a80,25],[8.2,8.6,.45,0xb5aca1],[17,17.6,.75,0xb5aca1]],
  more:on(15,(e,m,put)=>{let n=5;for(let i=0;i<n;i++){let a=((i+.5)/n-.5)*(e.l-1);if(i===n-1){put(a,.31,-.5,4.4,3.2,.05,0x2a2420);put(a,.32,-.5,3.2,1.8,.08,0x6b3f28);put(a,.3,4,.22,5,2,0x1f2123);continue}
    for(let k=0;k<7;k++){let t=Math.PI*(k+.5)/7;put(a+Math.cos(t)*1.95,.3,3.9+Math.sin(t)*1.95-.35,.75,.75,.14,0xb7aea3,25)}arched(e,put,a,.9,2.3,3,0x2b2f33,.34);put.sheet(a,.4,.9,3.4,2,IRON,'bars')}
   let q=e.l/2-2.6;put(q,.01,8.6,8.5,5.2,.32,0x9d9287,25);for(let k=0;k<2;k++)put(q,.34,9.4+k*4.3,2.2,1.45,.05,0x3b3634)})}],
 [498,-6.7,{...old,corner:'Adderley Street',floors:7,high:3.8,wall:0xf3f2ee,trim:WHITE,kind:1,bay:2.35,frac:.46,sill:.7,head:2.8,top:.3,board:0xe9e7e0,shops:['Taj Lobby Bar','|hotel','|hotel'],stoep:deck(WHITE,{column:'round',rail:'balusters',gap:6}),balustrade:[26.7,1.1,WHITE],
  belt:[[3.7,4,.1,WHITE],[7.5,7.9,.3,WHITE],[11.4,11.6,.2,WHITE],[19,19.3,.35,WHITE],[25.9,26.7,.8,WHITE]],
  more:on(30,(e,m,put)=>{let n=Math.floor(e.l/2.35+.5),w=e.l/n;for(let i=0;i<n;i++){let a=((i+.5)/n-.5)*e.l;for(let k=0;k<5;k++)put(a,.01,6.58+k*.11,.12,1.1*Math.sqrt(1-((k+.4)/5)**2),.05,0x39444c);if(i%2)put(a+w/2,.01,4,3.6,.34,.2,WHITE)}
   for(let k of [-.28,0,.28]){let a=k*e.l;put(a,.01,11.5,.35,6.6,1.1,WHITE);put(a,1,11.85,.8,6.6,.1,0xe4e2da)}
   put(0,.02,4,3,2.6,.12,0x39444c);for(let q of [-1.7,1.7])put(q,.01,4,3.9,.5,.4,WHITE);put(0,.01,7.7,.5,4.2,.6,WHITE)})}],
 // and the south-west side, from Buitengracht: a white shop with a timber room on the roof, the red warehouse, The Block
 [30.5,23.2,{...old,corner:'Buitengracht Street',floors:3,high:3.9,wall:0xf0efea,trim:0xd9cdb2,kind:4,bay:3.4,frac:.36,sill:.8,head:2.9,top:1,board:0x3a6a9a,shops:['Fort','Superette'],more:on(8,(e,m,put)=>{put(0,-4.5,12.4,2.7,e.l-1,3.4,0xa88254);put(0,-5,15.1,.2,e.l,5,0xc2a374)})}],
 [42,23.2,{...old,floors:3,high:3.9,wall:0xc3614c,brick:true,trim:0x3d55a0,kind:4,bay:2.7,frac:.42,sill:.7,head:3,top:.1,shops:false,crown:[[.5,8,3.2,'point']],belt:[[-1.5,3.9,.05,0xf0efea],[11.4,11.7,.18,0xa94f3d]],
  more:on(6,(e,m,put)=>{put(0,.06,-.2,3.1,2.1,.06,0x3d55a0);put(-2.7,.06,.8,2.2,1.4,.06,0x3d55a0);put(2.7,.06,1.4,1.3,1.6,.06,0x59636b);for(let k of [-1,1])for(let i=0;i<4;i++)put(k*(3.6-i*.9),.08,12+i*.72,.3,.5,.12,0xa94f3d)})}],
 [65,22.3,{...plain,corner:'Bree Street',floors:6,high:3.5,wall:0xdbd9d3,trim:0xb9b8b4,kind:1,bay:2.7,frac:.62,sill:.9,head:2.4,top:.4,board:0x3b3c40,slab:0x4a4b50,cover:1,shops:['|kitchen & bar','|offices','|offices'],belt:[[17.4,20.9,.12,0x7a6f68,11],[17.2,17.5,.3,0x9c9a95]],
  signs:[[66,4.6,4,.8,'The Block',.22,0xdbd9d3],[56.5,4.4,3.4,.7,'Inospace',.3,0x3b3c40]],
  more:(e,m,put)=>{if(e.l<5)return;let small=e.l<15,a=small?0:2.6-e.l/2,w=small?e.l:5.2;put(a,.01,3.7,18,w,.55,0x77767a);put(a,.57,5,14,1.1,.04,0x2b2f33);for(let i=0;i<4;i++)put(a,.6,6.4+i*3.5,.7,1.1,.03,0x8d8c90)
   if(small){for(let i=0;i<10;i++){let t=i/10*Math.PI*2;put(Math.cos(t)*.95,.62,18.2+Math.sin(t)*.95,.42,.42,.1,0xd23a30)}return}
   for(let i=0;i<9;i++)put((i/8-.5)*(e.l-10),.13,18.3,1.5,1.2,.06,0x9fb2c0);put(e.l/2-4.6,.05,3.4,.2,9,1.7,0xc4352c)}}],
 // the white office between Bree and Loop Street, lower towards Loop, with its crooked red canopy
 [140,22.9,{even:1,cut:[[100,152,8],[152,164,7],[164,190,5]].map(([a,b,n])=>[a,b,{...late,corner:a<110?'Bree Street':'Loop Street',floors:n+1,high:3.3,wall:0xe6e8e9,trim:0xf0f1f1,kind:3,bay:3.2,frac:.97,sill:1.2,head:2.6,top:.9,shops:false,belt:[[-1.5,6.5,.05,0x8f9396],[6.5,6.9,.2,0xf0f1f1]],
  more:(e,m,put)=>{if(e.l<8)return;for(let i=0;i<5;i++)put(0,.06,4.6+i*.34,.12,e.l-1.6,.08,0xe4e6e7);put(0,.06,.6,2,e.l-1.6,.04,0x4a5054)
   if(b===152){for(let [u,v,y] of [[-19,-8,6.1],[-8,1,6.1],[1,4.5,5.3],[4.5,14,4.6]])put((u+v)/2,.05,y,.42,v-u+.1,1.6,0xc4352c);put(1,.05,4.8,1.6,.3,1.6,0xc4352c);put(-6,.1,-.2,5.8,11,.06,0x23282c);for(let k of [-11.4,-6,-.6])put(k,.1,-.6,6.6,.6,.8,0x8f9396);for(let i=0;i<4;i++)put(-6,.1,-.9+i*.2,.2,11,1.7-i*.38,0xa7a8a6)}
   else put(0,.05,a<160?3.9:3.2,.42,e.l,1.6,0xc4352c)}}])}],
 // from Loop Street: the closed end of the white tower, its strips of windows, a white wall, a café, and the grey corner is Long Street's
 [209,23.3,{even:1,cut:[[180,204,{...plain,corner:'Loop Street',floors:12,high:3.3,wall:0xdedfdb,trim:0xe6e6e2,kind:0,top:1.2,shops:false,more:on(6,(e,m,put)=>{let n=Math.round(e.l/.55);for(let i=0;i<=n;i++)put((i/n-.5)*(e.l-.2),.01,6.6,33.8,.2,.16,0xcfd0cb)})}],
  [204,240,{...late,floors:11,high:3.4,wall:0xf0f0ed,trim:0x6b5f55,kind:3,bay:2.6,frac:.94,sill:1.3,head:2.5,top:1.6,shops:false,belt:[[-1.5,3.7,.06,0x24282c],[3.7,7.2,.12,0xe9e9e5]],more:on(12,(e,m,put)=>{for(let i=0;i<4;i++)put((i/3-.5)*(e.l-.8),.01,-1.5,8.6,.7,.6,0xf0f0ed);put(0,.13,5.4,.08,e.l,.03,0xbdbdb8);put(-e.l/2+2.6,.1,-.3,3,2.4,.06,0x7a7468)}),signs:[[.13,4.6,2.6,.6,'27 Wale Street',.16,0xe9e9e5]]}]]}],
 [228.5,23.3,{...old,look:'flats',floors:1,high:7.6,wall:0xf0efea,trim:WHITE,kind:0,top:.4,shops:false,more:on(5,(e,m,put)=>{for(let [a,y] of [[-1.6,5.8],[-1.6,3.9]]){put(a,.01,y,.55,.55,.05,0x4a5254)}put(-1.7,.01,.6,2.2,1.7,.06,0x4a5254);put.sheet(-1.7,.09,.6,2.2,1.7,WHITE,'bars');put(1.4,.01,-.2,2.7,1.6,.08,0x5a2a26);put.sheet(1.4,.12,-.2,2.7,1.6,0xb5302a,'bars');put(2.6,.01,3.4,3.2,.5,.1,0x39424c)})}],
 [238,23.2,{...old,floors:2,high:4.1,wall:0xeee6d2,trim:0x9a2f2a,kind:4,bay:3.4,frac:.4,sill:.5,head:2.9,top:1.3,board:0xb5302a,shops:['B.G. Cafe','Superette'],crown:[[.4,5,.7,'step']],stoep:deck(0xeee6d2,{column:'round',rail:'solid',paint:0xb5302a,deep:2})}],
 // the Provincial Building in three pieces, its wing in Queen Victoria Street and the tall slab on Dorp Street
 [303,26.1,{...STONE,bay:4.3,frac:.32,belt:[[13.2,13.8,.25,0xe8dfc8],[36.8,37.5,.6,0xe8dfc8]]}],
 [339.5,26.1,{...STONE,trim:0xcfc7b4,bay:4.63,frac:.6,sill:.1,head:4.3,belt:[[13.2,13.8,.25,0xe8dfc8],[36.8,37.5,.95,0xe8dfc8],[-1.5,13.2,.04,SAND]],more:province,signs:[[.54,11.1,13,.75,'Provinsiale Gebou',[4.86,4.95],0xe4dac0]]}],
 [376,26.1,{...STONE,corner:'Queen Victoria Street',bay:4.3,frac:.34,belt:[[-1.5,2,.14,0xe8dfc8],[13.2,13.8,.25,0xe8dfc8],[36.8,37.5,.6,0xe8dfc8]],more:on(20,(e,m,put)=>{let a=0;put(a,.01,16,.4,3.4,.9,0xe8dfc8);put(a,.01,20.6,.5,3.4,.7,0xe8dfc8)})}],
 [381,46,{...STONE,also:'Queen Victoria Street',floors:7,bay:4.3,frac:.34}],
 [340,62,{...late,also:'Dorp Street',floors:20,high:3.5,wall:0xe9e8e3,trim:0xf1f0ec,kind:1,bay:1.9,frac:.52,sill:.7,head:2.8,top:1.6,rails:false,shops:false}]
]
// outlines that are not on the map this way, in [s, d]: the Provincial Building is one block there, courtyard and all
const PARTS=[[289.8,316,26,46],[316,363,26,46],[363,389.4,26,46],[372,389.4,46,62],[289.8,389.4,62,78.6]]
const FORWARD=[[3052,787],-9] // the middle of a building, and where its front really stands

const ONE=survey({name:'Wale Street',nth:0,from:14,to:500,front:6,outward:70,within:5,rows:WALE.map(([s,d,front])=>[s,Math.sign(d),front,Math.abs(d)])}),TWO=survey({name:'Wale Street',nth:1,from:60,to:546,front:6,outward:70,rows:[]})
const BACK=560 // a place at s stands at about BACK - s along TWO
if(ONE&&TWO){
 Object.assign(ONE,{kerbs:[[14,5,4.9],[21,3.7,4.7],[340,3.7,4.7],[352,3.7,3.5],[478,3.7,3.4],[492,5,4]],lanes:[[0,10,0],[16,8.4,.5],[346,7.5,.05],[492,10,0]],
  walks:[[-1,14,196,7,SLABS],[-1,196,500,7.4,BRICK],[1,14,500,0,SLABS]],isles:[[17,91,4.7,7.1],[119,174,4.7,7],[198,254,4.7,7],[276,339,4.7,6],[360,388,3.6,5.4],[400,421,3.5,4.8],[444,488,3.4,4.7]],
  bays:[[-1,26,84,.88,1],[-1,124,168,.88,1],[-1,204,246,.8,1],[-1,281,333,.88,1],[-1,363,386,.88,1],[-1,446,464,.88,1]],
  yards:Array.from({length:17},(_,k)=>[14+k*28,14+k*28+28.2,4.4,k<11?7.4:6,0]),
  paint:[...[[20,90],[119,172],[200,252],[276,336]].map(([a,b])=>['dashes',a,b,1.5]),...[[360,384],[400,420],[444,486]].map(([a,b])=>['dashes',a,b,1]),['stop',92,0,-1.5,4.6],['stop',174.6,0,-1.5,4.6],['stop',254.6,0,-1.5,4.6],['stop',338,0,-1.5,4.6],['stop',388.5,0,-1.4,3.7]]})
 Object.assign(TWO,{kerbs:[[60,5,3.8],[74,5,3.4],[170,5,3.4],[208,6,3.5],[232,6.2,4.4],[262,6.8,4.4],[362,7.2,4.4],[534,7.2,4.4],[545,5,4.9]],lanes:[[0,10,0],[74,8.7,-.65],[208,10.2,-1],[262,11.4,-1.3],[540,10,0]],
  walks:[[-1,60,168,7.6,BRICK],[-1,170,200,17.6,BRICK],[-1,200,250,16.4,BRICK],[-1,250,290,15,BRICK],[-1,290,366,11,SLABS],[-1,366,546,11.2,SLABS],[1,60,546,0,SLABS]],
  bays:[[-1,312,358,.88,1],[-1,390,440,.88,1],[-1,474,534,.88,1]],
  paint:[...[[306,362],[388,440],[470,540]].flatMap(([a,b])=>[['dashes',a,b,-1.9],['dashes',a,b,1.2]]),...[[74,112],[140,166],[174,200],[222,282]].map(([a,b])=>['dashes',a,b,-.4]),['stop',201.5,0,-5.9,3.7],['stop',285,0,-6.7,4.3],['stop',364,0,-5,4.3],['stop',442,0,-5,4.3]]})
 CITY.road(ONE);CITY.road(TWO);CITY.fronts.name(ONE.rows)
 Object.assign(CITY.signColours??={},{'Fedisa':['#d9cdb6','#2b2b2d'],'Plastic Sandwich':['#e4eaee','#1f6fae'],'Openwine':['#1b1f1d','#f0efea'],'1905':['#f3efe4','#a39a86'],'Waalburg':['#b5b0a6','#3b3834'],'Mandela Rhodes Place':['#d9d9d6','#35383b'],
  'Taj Lobby Bar':['#e9e7e0','#8a6a3a'],'Fort':['#232527','#e9e8e3'],'The Block':['#dbd9d3','#3b3c40'],'Inospace':['#3b3c40','#f0efea'],'27 Wale Street':['#e9e9e5','#55585c'],'B.G. Cafe':['#b5302a','#ffffff'],'Provinsiale Gebou':['#f0ebdd','#8f8672']})
 // fan palms on the island, about eight metres apart, and thin ones on the pavement at the Provincial Building
 const palms=()=>[...ONE.isles.flatMap(([a,b,c,d],k)=>{let n=Math.round((b-a-7)/8.2);return Array.from({length:n+1},(_,i)=>[a+3.5+(b-a-7)*i/n,(c+d)/2,k===2?3.6+hash(a+i,3)*2.4:7.6+hash(a+i,3)*3,k===2?4:4.4])}),[297,19.6,13,3.6],[305,19.6,13,3.6],[313.5,19.3,13,3.6],[373.5,18.4,13,3.6]]
 CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
  let {box}=ONE;if(area!=='bowl'||data.wale||box[0]>i*500+650||box[2]<i*500-150||box[1]>j*500+650||box[3]<j*500-150)return;data.wale=true
  let mine=(x,z)=>x>=i*500&&x<i*500+500&&z>=j*500&&z<j*500+500,middle=p=>[0,1].map(k=>(Math.min(...p.map(q=>q[k]))+Math.max(...p.map(q=>q[k])))/2)
  // the strip that the map has between the two carriageways, with its kerbs and trees
  let amid=(x,z,by)=>{if(!ONE.near(x,z))return false;let [s,d]=ONE.along(x,z);return s>12&&s<492&&d>3-by&&d<8.4+by}
  data.curbs=(data.curbs||[]).filter(c=>!c.every(p=>amid(...p,0)));data.trees=(data.trees||[]).filter(([x,z])=>!amid(x,z,.6))
  ONE.lay(data,i,j);TWO.lay(data,i,j)
  data.B=data.B.filter(b=>{if(b.front||b.draw||b[1]<700)return true;let [x,z]=middle(b[2]),[s,d]=ONE.along(x,z);return !(ONE.near(x,z)&&s>300&&s<385&&d>35&&d<65)})
  for(let [a,b,c,d] of PARTS){let p=[[a,c],[b,c],[b,d],[a,d]].map(q=>ONE.spot(...q).map(v=>Math.round(v*10)/10));if(mine(...middle(p)))data.B.push([1,Math.round((b-a)*(d-c)),p,'',999,'yes'])}
  for(let b of data.B){let [[X,Z],to]=FORWARD,[x,z]=middle(b[2]);if(Math.hypot(x-X,z-Z)<9&&!b.front)b[2]=b[2].map(q=>{let [s,d]=ONE.along(...q);return d>-14?ONE.spot(s,to):q})}
  CITY.fronts.dress(ONE,data.B,[i*500-150,j*500-150,i*500+650,j*500+650])
  for(let [s,d,h,w] of palms()){let q=ONE.spot(s,d);if(mine(...q))data.trees.push([...q,1,h,w])}})
}
}
