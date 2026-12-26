'use strict'
// Burg Street from Wale Street to Strand Street and Greenmarket Square between its two halves, read by eye off street
// pictures and pictures from above, which were only looked at. Shop names are plain lettering. ONE is the half from Wale
// Street to the square, TWO the half from the square to Strand Street, and SQ the paved way over the square that joins
// them: places on the square are [s, d], metres from Longmarket Street and metres to the right of that way. The corners
// with Wale and Strand Street are in city/wale.js and city/strand.js.
{
const {old,late,plain,glassy,deck,WHITE,IRON,survey,on,all,uprights,shutters,arch}=CITY.fronts
const DARK=0x24272b,SETTS=28,BRICK=2,TAR2=4
// panes that stand one above the other: from the floor k0 up to k1, w wide, h tall
const stack=(put,a,o,k0,k1,high,sill,h,w,colour)=>{for(let k=k0;k<k1;k++)put(a,o,k*high+sill,h,w,.04,colour)}
const arched=(put,a,y,w,h,colour=DARK,o=.04)=>{put(a,.01,y,h,w,o,colour,13,false);const N=6,at=i=>{let t=i/N*Math.PI/2;return [w/2*Math.cos(t),y+h+w/2*Math.sin(t)]};for(let i=0;i<N;i++){let [u,v]=at(i),[p,q]=at(i+1),f=o+.01;put.face(i<N-1?[[a-u,f,v],[a+u,f,v],[a+p,f,q],[a-p,f,q]]:[[a-u,f,v],[a+u,f,v],[a,f,q]],colour)}}
const rail=(put,a,o,y,w,colour=IRON,kind='bars')=>{put.sheet(a,o,y,.95,w,colour,kind);for(let k of [-1,1])put.sheet(a+k*w/2,o/2,y,.95,o,colour,kind,k)}
const spot=e=>(a,o,y)=>[e.x+a*e.nz+o*e.nx,y,e.z-a*e.nx+o*e.nz]

const FIRST=[
 // the hotel side from Waalburg to the square: ribbon windows in yellow frames, the white corner with mustard strips
 [57,-9.6,{...plain,floors:10,high:3.3,wall:0xeeeeea,trim:0xe4e4df,kind:0,top:1,shops:['Haiku'],board:0x1d1f21,cover:0,
  more:on(8,(e,m,put)=>{for(let k=1;k<10;k++){put(0,.01,k*3.3+.75,2.05,e.l*.82,.16,0xd9ac2c);put(0,.18,k*3.3+.95,1.65,e.l*.82-.4,.03,0x39444c);for(let i=-1;i<2;i++)put(i*e.l*.2,.2,k*3.3+.95,1.65,.08,.05,0xd9ac2c)}put(-e.l/2+1.3,.02,-.2,2.7,1.7,.12,0xa8322b)})}],
 [71.5,-9.7,{...plain,corner:'Church Street',floors:10,high:3.3,wall:0xf0f0ec,trim:WHITE,kind:0,top:1,shops:['Pharmacy','|chemist'],board:0x24407a,stoep:deck(0x2b2f33,{column:'slim',rail:'bars'}),
  more:on(8,(e,m,put)=>{let n=Math.round(e.l/2.9);for(let i=0;i<n;i++){let a=((i+.5)/n-.5)*e.l;put(a,.01,6.9,26,1.25,.14,0xc99a35);stack(put,a,.16,2,10,3.3,.75,2.1,.5,0x2c3338);put(a+e.l/n/2,.01,6.9,26,.16,.2,0xdcdcd7)}
   if(e.l<22){put(-e.l/2+2.4,.01,3.6,34.2,4.6,.35,0x24407a);put(-e.l/2+2.4,-4,33,4.8,4.6,4.3,0x24407a);stack(put,-e.l/2+2.4,.37,1,10,3.3,1,1.7,.9,0x9db7c4)}})}],
 // over Church Street: a low corner, the cream house with its gable, and the tall one behind concrete ribs
 [95.5,-10,{...old,corner:'Church Street',floors:2,high:4.6,wall:0xcfc9ba,trim:0xe6e1d5,kind:4,bay:3.2,frac:.5,sill:.8,head:3.4,top:1.1,board:0x8c4a35,slab:0x3a3c40,cover:1,shops:['Coffee Bar','Art Gallery'],belt:[[-1.5,1,.12,0x9a4b38],[9.2,9.5,.3,0xe6e1d5]]}],
 [105.5,-9.8,{...old,look:'manor',floors:3,high:4.4,wall:0xead9ae,trim:0xf5edd6,kind:4,bay:2.6,frac:.4,sill:.8,head:3.2,top:.8,shops:false,crown:[[.5,8.4,4,'curl']],belt:[[-1.5,4.5,.22,0xc6a868,25],[4.5,4.9,.35,0xf5edd6],[13.2,13.7,.45,0xf5edd6]],
  more:on(8,(e,m,put)=>{for(let k=0;k<9;k++){let t=Math.PI*(k+.5)/9;put(Math.cos(t)*2.2,.24,2+Math.sin(t)*2.2-.35,.75,.8,.14,0xf0e4c2)}arched(put,0,-.2,3.6,2.3,0x4a2f22,.3);for(let k of [-1,1])put(k*3.9,.24,1,2.3,1.2,.05,0x2f3a40)
   for(let k of [-1,1])put(k*(e.l/2-.3),.01,4.9,8.4,.5,.2,0xf5edd6)})}],
 [117.5,-9.7,{...plain,floors:13,high:3.4,wall:0x8f918f,trim:0xb4b5b1,kind:1,bay:1.85,frac:.7,sill:.9,head:2.7,top:1,shops:false,belt:[[-1.5,7.2,.12,0x80635a],[7.2,7.7,.5,0xa9aaa6]],
  more:all(uprights(8,.5,.42,7.7,45,0xacada9),on(9,(e,m,put)=>{put(-1,.14,-.3,5.6,e.l*.62,.05,0x2c3338);for(let i=0;i<5;i++)put(-1+(i/4-.5)*e.l*.62,.14,-.3,5.6,.14,.12,0x6a5046);put(-1,.13,2.9,.3,e.l*.62,.9,0x5a443c);put(e.l/2-1.6,.14,3.4,1.3,1.3,.5,0xb8924a);put(e.l/2-1.6,.65,3.6,.9,.9,.03,0xf2efe6)}))}],
 // number 40: cream stone on two storeys of grey granite, with a great doorway up its steps
 [129.5,-9.6,{...plain,look:'deco',floors:7,high:3.8,wall:0xdfd2b1,trim:0xe9dfc6,kind:4,bay:2.6,frac:.42,sill:.8,head:2.9,top:1.2,shops:false,belt:[[-1.5,7.4,.2,0x8b8d8e,8],[7.4,7.9,.4,0xa6a7a5],[26.1,26.6,.9,0x4a4038]],
  more:on(9,(e,m,put)=>{put(0,.01,7.9,20.4,4.2,.5,0xe6dabb);put(0,.01,28.3,1.3,3.4,.6,0xe6dabb);for(let k=2;k<7;k++){for(let i of [-1,1])put(i*.95,.53,k*3.8+.8,2.2,1.1,.04,0x39444c);for(let i of [-1,1])put(i*(e.l/2-1.7),.03,k*3.8-.75,1.4,1.2,.08,0x3c4042)}
   for(let k of [-1,1])put(k*1.75,.2,0,6.2,.6,.5,0x9c9e9e);put(0,.2,6.1,.9,4.4,.6,0x9c9e9e);put(0,.22,.5,5.5,2.8,.05,0x3a2c22);put(0,.28,3.2,.12,2.8,.05,0xb8924a);for(let i=0;i<4;i++)put(0,.2,-.7+i*.3,.3,4.2-i*.3,1.5-i*.36,0x7f8182)
   for(let k of [-1,1]){put(k*2.9,.01,8.6,.09,.09,2,0xd9d9d6);put(k*2.9,1.95,8.6,3.6,.08,.08,0xd9d9d6);put(k*(e.l/2-1.5),.22,1.2,3.6,1.5,.04,0x2c3338)}})}],
 // and the other side: the parking house with its round arches
 [52.5,8.9,{...plain,look:'deco',floors:5,high:3.8,wall:0xd6c5a4,trim:0xe2d4b6,kind:4,bay:4.7,frac:.42,sill:.8,head:2.8,top:.2,flat:true,shops:false,belt:[[-1.5,3.6,.15,0xb9a988],[3.6,4,.35,0xe2d4b6],[18.9,19.2,1.3,0x9b4a33]],
  more:on(30,(e,m,put)=>{let n=7,w=e.l/n;for(let i=0;i<n;i++){let a=((i+.5)/n-.5)*e.l;arched(put,a,4.5,3,1.2,0x59584f,.08);put(a,.1,4.5,.9,3,.06,0xe2d4b6);if(i!==2&&i!==4)put(a,.16,.6,2,2.6,.04,0x3a4044);else put(a,.16,-.6,3.5,3.6,.05,0x1c1e20)
    if(i)put(a-w/2,.01,4,14.8,.55,.22,0xdfd1b2)}put(0,.17,3.2,.1,8,.5,0xd9ac2c)})}],
 // the white veranda on the corner of Church Street, with its round turret and weathercock
 [75.5,8.7,{...old,look:'manor',corner:'Church Street',floors:3,high:4.4,wall:0xd6d8d8,trim:0xf4f3ef,kind:4,bay:2.5,frac:.42,sill:.7,head:3.3,top:1.1,board:0x2b3a4a,shops:['SMAC','Art Gallery'],stoep:deck(0xf0efea,{column:'slim',rail:'balusters',arch:[.7,.35,0xf0efea]}),dome:[.13,1.7,3.8,0xd6d8d8,0x59666c],crown:[[.6,3.6,1.8,'curl']],
  belt:[[8.6,8.9,.18,0xf4f3ef],[12.9,13.3,.5,0xf4f3ef]],more:on(8,(e,m,put)=>{for(let k of [-1,1])put(k*(e.l/2-.35),.01,4.6,8.6,.55,.18,0xf4f3ef);if(e.l<16){let a=.13*e.l-e.l/2;put(a,-1.7,18.2,1.4,.06,.06,0x8a7a4a);put(a,-1.7,19.2,.3,.7,.04,0x8a7a4a)}})}],
 // Newspaper House
 [108,9,{...plain,look:'deco',floors:5,high:4,wall:0xefeee9,trim:0xf6f5f1,kind:4,bay:2.9,frac:.36,sill:.8,head:3,top:.6,shops:false,belt:[[-1.5,3.9,.15,0x8f8f8d],[3.9,4.3,.3,0xd9d8d3],[19.9,20.2,1,0x9b4a33]],
  more:all(shutters(2.9,.36,[4.8,8.8,12.8,16.8],2.2,0x5a4335,.34),on(25,(e,m,put)=>{let n=Math.max(3,Math.round(e.l/5.8));for(let i=0;i<=n;i++)put((i/n-.5)*(e.l-.6),.01,4.3,15.6,.5,.24,0xa8998a)
   for(let k of [-1,1]){let a=k*e.l*.25;put(a,.02,4.3,15.4,3.2,.3,0xefeee9);arched(put,a,5.4,1.9,10.5,0x39444c,.36);for(let i=0;i<5;i++)put(a,.38,7.4+i*2,.12,1.9,.05,0xefeee9)}
   put(0,.16,-.2,3.2,3,.1,0x4a3226);put(0,.16,3.2,.3,4.4,1.1,0xd9d8d3);for(let i=0;i<8;i++){let a=((i+.5)/8-.5)*e.l;if(Math.abs(a)>2.6)put(a,.16,.7,2.3,1.9,.04,0x3a4044)}})),signs:[[.5,4.5,6.4,.6,'Newspaper House',.36,0xefeee9]]}]
]
const SECOND=[
 // from the square, left: Namaqua House and its neighbours in white, with arches on the second floor and glass on the roof
 ...[[2.5,'Shortmarket Street'],[14.5],[33.5,'Hout Street']].map(([s,corner])=>[s,-8.5,{...plain,look:'deco',corner,floors:9,high:3.6,wall:0xf0eee8,trim:0xf7f6f2,kind:4,bay:2.7,frac:.46,sill:.7,head:2.8,top:.4,board:s>30?0x17181a:0x2f3a40,cover:1,slab:0xe6e4dd,shops:s>30?['Superette','Mojo Market']:['Coffee Bar','Restaurant','African Crafts'],
  belt:[[3.7,4.2,.3,0xf7f6f2],[10.8,11.2,.3,0xf7f6f2],[28.7,29.1,.25,0xf7f6f2],[32.2,32.7,1,0x4a4038]],back:s===14.5?[34,{...plain,floors:11,high:3.4,wall:0xd9d6cd,trim:0xe6e4dd,kind:1,bay:3,frac:.6,shops:false}]:undefined,
  more:on(8,(e,m,put)=>{let n=Math.max(2,Math.round(e.l/5.4));for(let i=0;i<n;i++){let a=((i+.5)/n-.5)*e.l;arched(put,a,7.9,1.9,1.7,0x39444c,.12);put(a,.01,14.2,.22,3,.95,0xf7f6f2);rail(put,a,.9,14.42,2.9);put(a,.01,21.4,.22,3,.95,0xf7f6f2);rail(put,a,.9,21.62,2.9)}
   put(0,-6.2,32.7,3.2,e.l-1.5,4.2,0x7f9aa2,8);for(let i=0;i<=n;i++)put((i/n-.5)*(e.l-2),-6.25,32.7,3.4,.4,4.4,0xf4f3ef)
   for(let i=0;i<n;i++){let a=((i+.5)/n-.5)*(e.l-1.5);put.face([[a-1.7,-1.9,35.9],[a+1.7,-1.9,35.9],[a,-1.9,37.7]],0xf4f3ef)}})}]),
 // over Hout Street: grey Victorian floors with white corner stones, and the club with its three arches
 [63,-8.7,{...old,look:'manor',corner:'Hout Street',floors:6,high:3.9,wall:0xb9bcbd,trim:0xf1f0ec,kind:4,bay:2.5,frac:.42,sill:.7,head:3,top:1.2,shops:false,belt:[[-1.5,4.3,.2,0xe9e8e3],[4.3,4.7,.4,0xf4f3ef],[12,12.2,.15,0xf4f3ef],[23.2,23.8,.7,0xf4f3ef]],crown:[[.14,3.6,3,'point'],[.86,3.6,3,'point']],
  more:on(12,(e,m,put)=>{let a=e.nx||1?(-e.l/2+3.2):0;for(let k of [-1,1])for(let i=0;i<13;i++)put(k*(e.l/2-(i%2?.35:.5)),.01,4.8+i*1.4,.7,i%2?.7:1,.12,0xf4f3ef);for(let i=0;i<5;i++)put(0,.21,.4+i*.8,.05,e.l,.03,0xc9c8c3)
   arched(put,a,-.2,3.3,2,0x5a3a26,.3);put(a,.32,-.2,3.2,.08,.04,0x3a2418);for(let i=0;i<4;i++)put(e.l/2-2-i*2.7,.22,1,2.3,1.4,.04,0x39444c);for(let k of [-.36,.36])put(k*e.l,-2.6,24.8,3,3,2.6,0xe9e8e3)})}],
 [77.5,-8.8,{...old,floors:2,high:4.9,wall:0xeadfc2,trim:0xf5f0e0,kind:0,top:.3,shops:false,balustrade:[10,1,WHITE],belt:[[4.6,5,.25,0xf5f0e0],[9.4,10,.5,0xf5f0e0]],
  more:on(7,(e,m,put)=>{for(let i=-1;i<2;i++){let a=i*e.l*.3;for(let k of [-1,1])for(let j=0;j<4;j++)put(a+k*.95,.01,5.6+j*.65,.42,.4,.14,0xf5f0e0);arched(put,a,5.5,1.4,2.2,0x39444c,.1)}put(-1,.02,-.2,3,4,.06,0x5b2f6b);put(0,.02,3.1,.9,e.l-.6,.14,0x5b2f6b);put(e.l/2-1.4,.02,-.2,2.8,1.4,.08,0x3a2c22)})}],
 // the Dullah Omar Building, blue glass in a grey frame
 [97.5,-9,{...glassy,floors:11,high:3.5,wall:0x9aa0a4,trim:0x6f8fa6,bay:1.8,frac:.95,sill:.3,head:3.3,top:1.2,shops:false,corner:'Castle Street',belt:[[-1.5,7.2,.12,0x3f4346],[7.2,7.6,.9,0xeeeeea],[28,28.4,.7,0xeeeeea]],
  more:on(20,(e,m,put)=>{for(let k of [-1,1])put(k*(e.l/2-.9),.01,7.6,31.8,1.8,.6,0x9aa0a4);put(0,.01,38.2,1.6,e.l,.6,0x9aa0a4);put(0,.14,-.3,3.3,8,.05,0x46525a);put(0,.14,3.2,.35,9,1.8,0xeeeeea);for(let i=0;i<6;i++){let a=((i+.5)/6-.5)*(e.l-2);put(a,.14,4,2.4,3.6,.04,0x2b3338);if(Math.abs(a)>5)put(a,.14,.6,2.2,3.6,.04,0x2b3338)}}),signs:[[.5,3.3,6,.4,'Dullah Omar Building',[1.95,2],0x3f4346]]}],
 // over Castle Street: louvres between white bands under a tower of blue glass, down to the corner of Strand Street
 [138.5,-9.8,{...plain,corner:'Castle Street',floors:5,high:3.7,wall:0xe7e7e4,trim:0xefefec,kind:0,top:.6,shops:false,back:[7,{...glassy,floors:17,high:3.4,wall:0xdfe3e6,trim:0xe9ebed,bay:2.2,frac:.95,sill:.4,head:3.1,shops:false}],
  more:on(15,(e,m,put)=>{for(let y of [3.8,7.4,11.2,15])put(0,.01,y,1.5,e.l+.1,.8,0xefefec);for(let y of [5.3,9,12.8]){put(0,.05,y,2.1,e.l-1,.05,0x55585a);for(let i=0,n=Math.round(e.l/.5);i<n;i++)put((i+.5-n/2)*(e.l-1)/n,.1,y,2.1,.12,.2,0xb9bab6)}
   put(0,.05,-.2,3.8,e.l-1,.05,0x3a4247);for(let i=0,n=Math.round(e.l/1.8);i<=n;i++)put((i/n-.5)*(e.l-1),.08,-.2,3.8,.09,.08,0xd9dad7)})}],
 // the other side, from the square: the old yellow house on its white columns, and the brown grid of concrete behind it
 [13,10.2,{...old,look:'manor',corner:'Shortmarket Street',floors:6,high:3.9,wall:0xe3bd5c,trim:0xf5efdc,kind:4,bay:2.6,frac:.4,sill:.7,head:3,top:1,board:0x2f5a43,shops:['African Crafts','Restaurant','Antiques'],stoep:deck(0xf4f3ee,{column:'square',rail:'balusters'}),belt:[[7.6,7.9,.25,0xf5efdc],[19.2,19.5,.2,0xf5efdc],[23.2,23.7,.7,0xf5efdc]],
  back:[14,{...late,floors:11,high:3.5,wall:0x9a7c6c,trim:0xb29585,kind:4,bay:3,frac:.66,sill:.7,head:3,rails:false,shops:false}],more:shutters(2.6,.4,[4.6,8.5,12.4,16.3,20.2],2.3,0x4a6a54,.34)}],
 ...[31.5,40].map(s=>[s,10.4,{...plain,corner:s>35?'Hout Street':undefined,floors:7,high:3.6,wall:0x3c4653,brick:true,trim:s>35?0xf0efea:0x59646f,kind:4,bay:2.8,frac:.56,sill:.8,head:2.8,top:.9,board:0x24282d,slab:0x2b2f33,cover:1,shops:['Coffee Bar','Superette'],
  more:s>35?on(5,(e,m,put)=>{for(let k of [-1,1])put(k*(e.l/2-.3),.01,3.9,22.2,.6,.35,0xf0efea);put(0,.01,25.5,.7,e.l,.4,0xf0efea);put(0,.01,3.8,.5,e.l,.4,0xf0efea)}):undefined}]),
 // from Hout Street: upright stone ribs over black granite, with the way into its parking
 [73.5,10.6,{...plain,look:'deco',corner:'Hout Street',floors:7,high:3.9,wall:0xb3a893,trim:0xbfb5a1,kind:0,top:1.4,shops:false,belt:[[-1.5,4.6,.12,0x1f2123],[4.6,5.1,.5,0xc7bda9]],
  more:on(20,(e,m,put)=>{let n=Math.round(e.l/2.1);for(let i=0;i<n;i++){let a=((i+.5)/n-.5)*e.l;put(a,.02,5.1,22,.62,.05,0x2f4238);for(let k=1;k<6;k++)put(a,.04,5.1+k*3.7,.5,.62,.06,0x8f8572);put(a+e.l/n/2,.01,5.1,23.2,.7,.55,0xbfb5a1)}
   if(e.l>38){put(-e.l/2+6,.14,-.6,3.6,5.4,.05,0x121314);put(-e.l/2+6,.14,3,.5,5.6,.12,0xd9ac2c)}for(let i=0;i<5;i++)put(2+i*3.6-(e.l>38?0:7),.14,.4,3,2.6,.04,0x3a4a50)})}],
 [103.5,10.2,{...old,look:'manor',corner:'Castle Street',floors:3,high:4.4,wall:0xa9a4b3,trim:0xf0eef0,kind:4,bay:2.7,frac:.44,sill:.7,head:3.4,top:1,board:0x6b4a32,slab:0x1f2123,cover:1,shops:['Restaurant','Kitchen & Bar'],crown:[[.2,4,3.2,'curl'],[.8,4,3.2,'curl']],belt:[[4.6,4.9,.2,0xf0eef0],[8.9,9.1,.15,0xf0eef0],[13,13.4,.45,0xf0eef0]]}]
]
// round the square itself
const PLACE='Greenmarket Square'
const HOTEL=0xa9c5be
const ROUND=[
 // the hotel along the north-west side: eight storeys, two of them in pale green stone, and the clock tower over the middle
 [27,-39.9,{...plain,look:'deco',also:PLACE,corner:'Longmarket Street',floors:8,high:3.7,wall:0xf1f0eb,trim:HOTEL,kind:4,bay:2.75,frac:.42,sill:.7,head:2.9,top:1,shops:false,belt:[[-1.5,7.6,.22,HOTEL],[7.6,8,.5,0xe4ebe7],[25.7,26.2,.95,0x5f8a7f],[29.8,30.2,.4,0xe4ebe7]],
  more:on(12,(e,m,put)=>{let n=Math.round(e.l/5.5),w=e.l/n,long=e.l>30;for(let i=0;i<5;i++)put(0,.23,.3+i*.75,.05,e.l,.03,0x8fada5)
   for(let i=0;i<n;i++){let a=((i+.5)/n-.5)*e.l;put(a,.02,8,17.7,.7,.1,HOTEL);for(let k of [-1,1]){arched(put,a+k*w/4,4.6,1.4,1.5,0x39444c,.26);put(a+k*w/4,.24,.5,2.4,1.7,.05,0x39444c)}
    if(i%2===0||!long){for(let y of [11.1,18.5]){put(a,.01,y-.2,.2,3.2,1,0xe4ebe7);put.sheet(a,.98,y,.9,3.2,0xf1f0eb,'balusters')}}}
   if(!long)return
   put(0,.01,8,24,6.4,.7,0xf1f0eb);for(let k=2;k<8;k++)for(let i of [-1,0,1])put(i*1.9,.72,k*3.7+.7,2.2,1.15,.04,0x4b6a66);put(0,-5.2,30.3,7.7,6.2,6,0xf1f0eb);for(let y of [30.6,33.4,37.7])put(0,-5.5,y,.45,6.8,6.6,HOTEL)
   put(0,.82,34.2,3,3,.05,0x35433f);put(0,.88,34.4,2.6,2.6,.04,0xf6f4ea);put(.0,.93,35.7,1.05,.12,.03,DARK);put(.35,.93,35.65,.12,.75,.03,DARK);put(0,-4.9,38.15,1.7,4.8,4.8,0x5f8a7f);put(0,-4.1,39.85,1.5,3.2,3.2,0x5f8a7f);put(0,-3.2,41.35,1.2,1.4,1.4,0x5f8a7f);put(0,-2.55,42.5,3,.1,.1,0x8a8f92)
   // the porch at its Longmarket Street end, on pairs of round columns under a curved gable
   let q=-e.l/2+6.2;put(q,.24,-.2,3.3,3,.08,0x5a3a26);put(q,.01,4.2,.6,6.6,3.1,0xe4ebe7);for(let i=0;i<7;i++){let t=(i+.5)/7;put(q,2.4,4.8+i*.24,.25,6*Math.sqrt(1-t*t),.6,0xf1f0eb)}
   for(let k of [-1,1])for(let j of [0,.75]){let a=q+k*(2.9-j),g=put.ground(a,2.8);put(a,2.6,g-.2,4.4-g,.34,.34,0xf1f0eb,13);put.solid(a,2.75,.2)}
   // the terrace of its café behind a black railing
   put.run([[q+5,.2],[q+5,2.7],[q+14,2.7],[q+14,.2]],-.1,1,.05,IRON,'bars');for(let i=0;i<4;i++){let a=q+6.3+i*2.2;put(a,1.35,-.1,.8,.8,.8,0x6b4a34);put(a,1.7,.7,1.7,.06,.06,0xd9d9d6);put(a,.8,2.3,.12,2,1.8,0x2f5a43);put(a,1.3,2.42,.25,1,.9,0x2f5a43);put.solid(a,1.7,.45)}}),signs:[[.5,8.6,7,.7,'Park Inn',[.72,.8],0xe4ebe7]]}],
 // the south-east side: seven white storeys under a raised gable with domes at the corners, and a lower house in beige
 [27,42.6,{even:1,cut:[[-9,31,{...plain,look:'deco',also:PLACE,corner:'Longmarket Street',floors:7,high:3.7,wall:0xf2f1ed,trim:0xf8f7f3,kind:4,bay:2.7,frac:.46,sill:.7,head:2.9,top:1.1,board:0x2f3a40,slab:0xe6e4dd,cover:1,shops:['African Crafts','Coffee Bar','Restaurant','Antiques'],crown:[[.5,9,4.6,'round']],belt:[[3.8,4.2,.3,0xf8f7f3],[7.8,8.1,.2,0xf8f7f3],[25.4,25.9,.7,0xf8f7f3]],
   more:on(20,(e,m,put)=>{let n=6;for(let i=0;i<=n;i++)put((i/n-.5)*(e.l-.8),.01,8.1,17.3,.6,.25,0xf8f7f3);for(let k of [-1,1]){let a=k*(e.l/2-2);put(a,-3.6,26.9,2,3.2,3.2,0xf2f1ed);put(a,-3.4,28.9,.9,2.8,2.8,0x7f9aa2);put(a,-3,29.8,.8,2,2,0x7f9aa2);put(a,-2.5,30.6,.9,.8,.8,0x7f9aa2)}})}],
  [31,64,{...plain,look:'deco',also:PLACE,corner:'Shortmarket Street',floors:5,high:3.7,wall:0xd9c7a3,trim:0xe9ddc2,kind:4,bay:2.9,frac:.5,sill:.8,head:2.9,top:1.1,board:0x5a3a2c,slab:0xcdbb98,cover:1,shops:['Restaurant','African Crafts','Superette'],belt:[[3.8,4.1,.25,0xe9ddc2],[18.3,18.7,.5,0xe9ddc2]]}]]}],
 [74,10.4,{...plain,look:'deco',corner:'Shortmarket Street',floors:5,high:3.8,wall:0xe6dcc6,trim:0xf3eddc,kind:4,bay:2.7,frac:.46,sill:.8,head:2.9,top:1.1,board:0x3a2c26,slab:0xd9cdb2,cover:1,shops:['Restaurant','Coffee Bar'],belt:[[4,4.3,.25,0xf3eddc],[18.9,19.4,.55,0xf3eddc]],signs:[[.5,8,5,.6,'Leadership House',.06,0xe6dcc6]]}]
]
// across Shortmarket Street, counted along that street from Saint George's Mall
const SHORT=[
 [95,3.6,{...plain,look:'deco',floors:6,high:3.6,wall:0xc9b79c,trim:0xdccfb6,kind:4,bay:2.8,frac:.5,sill:.8,head:2.9,top:1,board:0x3a4a44,slab:0xb9a98c,cover:1,shops:['Restaurant','Art Gallery','Superette'],belt:[[4,4.3,.25,0xdccfb6],[21,21.5,.5,0xdccfb6]]}],
 [112.5,3.6,{...plain,look:'deco',floors:6,high:3.7,wall:0xf0ede4,trim:0xfaf8f2,kind:4,bay:2.6,frac:.44,sill:.8,head:2.9,top:1.1,board:0x2b3a4a,slab:0xe6e4dd,cover:1,shops:['Kitchen & Bar','Coffee Bar'],crown:[[.5,5,2.6,'step']],belt:[[4,4.3,.25,0xfaf8f2],[21.6,22.1,.5,0xfaf8f2]]}],
 [123.5,3.6,{...late,floors:6,high:3.6,wall:0xa9a398,trim:0xc4beb2,kind:3,bay:3,frac:.92,sill:1.1,head:2.8,top:1,board:0x2b2d30,slab:0x3a3c40,cover:1,shops:['Mobile World','Restaurant']}],
 [200,4,{...plain,look:'deco',floors:8,high:3.6,wall:0xdcb9a4,trim:0xf0dccd,kind:4,bay:2.7,frac:.52,sill:.7,head:2.9,top:1.2,board:0x5a3a34,slab:0xe9d3c4,cover:1,shops:['Coffee Bar','Restaurant'],belt:[[4,4.4,.3,0xf0dccd],[25.4,25.9,.7,0xf0dccd]],signs:[[.28,8.2,5,.6,'Greenmarket Place',.06,0xdcb9a4]]}],
 [214,4,{...plain,look:'deco',floors:5,high:3.7,wall:0xe4ddcc,trim:0xf3eee0,kind:4,bay:2.8,frac:.48,sill:.8,head:2.9,top:1,board:0x2f4a3a,slab:0xd6cdb8,cover:1,shops:['Restaurant','Art Gallery']}]
]
// and over Longmarket Street
const LOW=[
 // the Old Town House of 1755: three arches on a raised stoep look over the square, and a small open turret stands on the roof
 [272,8.1,{...old,look:'manor',corner:'Burg Street',floors:2,high:5,wall:0xf0e4b8,trim:0xf6f3e8,kind:4,bay:3.2,frac:.44,sill:.8,head:3.7,top:1.1,shops:false,belt:[[-1.5,.5,.12,0x9a5a45],[9.6,10.1,.55,0xf6f3e8]],
  more:on(12,(e,m,put)=>{let n=Math.round(e.l/3.2);for(let i=0;i<=n;i++){let a=(i/n-.5)*(e.l-.6);put(a,.01,.4,9.3,.48,.2,0xf6f3e8);put(a,-.2,11,.75,.4,.4,0xf6f3e8)}
   // the same pilasters go round into Burg Street
   for(let i=1;i<=6;i++){put(e.l/2+.01,-i*3.45,.4,9.3,.2,.48,0xf6f3e8);put(e.l/2-.2,-i*3.45,11,.75,.4,.4,0xf6f3e8)}put(e.l/2+.01,-20.9,9.6,.5,.5,21,0xf6f3e8)
   const W=11.4,O=3,w=W/3,s=store('trim',e.x,e.z),low=Math.min(put.ground(-W/2,O),put.ground(W/2,O));put(0,.01,low-.4,.55-low+.4,W+1,O+.3,0x9a5a45,BRICK)
   for(let i=0;i<3;i++){let a=(i-1)*w;arch(s,spot(e),[e.nx,e.nz],a,w,w-.7,m.y0+3,1.25,m.y0+5,O,.5,seen(0xf0e4b8));arched(put,a,.6,1.9,2.6,i===1?0x35463c:0x39444c,.08)}
   for(let i=0;i<4;i++){let a=(i-1.5)*w;put(a,O-.55,.5,2.6,.7,.55,0xf6f3e8);put.solid(a,O-.3,.35)}
   put(0,.01,4.9,.45,W+.5,O+.25,0xf6f3e8);put.run([[-W/2,.1],[-W/2,O],[W/2,O],[W/2,.1]],5.35,1,.12,0xf6f3e8,'balusters')
   for(let i=0,k=Math.max(2,Math.round((.55-low)/.2));i<k;i++)put(0,O+.3,low-.3,.3+(.55-low)*(k-i)/k-.02,3.4,.35*(i+1),0x8d5140)
   put(0,-.3,10.1,2.6,4.4,.5,0xf0e4b8);put(0,-.3,12.7,.35,4.9,.8,0xf6f3e8)
   for(let i of [-1,1])for(let k of [-1,1])put(i*.85,-3.4+k*.85,10.8,5.6,.3,.3,0xf6f3e8);put(0,-4.65,16.4,.3,2.5,2.5,0xf6f3e8);put(0,-4.35,16.7,.7,1.9,1.9,0x6d7276);put(0,-3.95,17.4,.6,1.1,1.1,0x6d7276);put(0,-3.45,18,1.6,.1,.1,0x8a7a4a)})}]
]
// shops look onto the square and Shortmarket Street too, which are no roads
const FACES=(x,z,nx,nz)=>{let X=x+nx*4,Z=z+nz*4,[s,d]=SQ.along(X,Z);return s>1&&s<60&&d>-41&&d<43||Math.abs(SHT.along(X,Z)[1])<3.4}
const of=rows=>rows.map(([s,d,front])=>{for(let f of [front,...(front.cut||[]).map(q=>q[2])])f.faces=FACES;return [s,Math.sign(d),front,Math.abs(d)]})
const ONE=survey({name:'Burg Street',nth:0,from:10,to:157,front:7,outward:62,within:4,rows:of(FIRST)}),TWO=survey({name:'Burg Street',nth:1,from:1,to:172,front:7,outward:62,within:4,rows:of(SECOND)})
const SQ=survey({name:'Burg Street',path:true,from:0,to:85,front:6,outward:90,within:4,rows:of(ROUND)}),SHT=survey({name:'Shortmarket Street',path:true,from:0,to:230,front:3,outward:70,within:4,rows:of(SHORT)}),TOWN=survey({name:'Longmarket Street',nth:0,from:0,to:400,front:3,outward:40,within:4,rows:of(LOW)})
if(ONE&&TWO&&SQ&&SHT&&TOWN){
 Object.assign(ONE,{kerbs:[[0,5,5]],lanes:[[0,10,0]],walks:[[-1,10,157,9.6,TAR2],[1,10,157,9.2,BRICK]],bays:[[-1,20,80,.9,1],[-1,96,150,.9,1],[1,20,80,.9,1],[1,96,150,.9,1]],yards:[[156.5,162.3,5.2,32,BRICK],[156.5,162.3,-33,-5.2,BRICK]]})
 Object.assign(TWO,{kerbs:[[0,5,5]],lanes:[[0,10,0]],walks:[[-1,1,172,8.9,BRICK],[1,1,172,10.6,BRICK]],bays:[[-1,6,42,.85,1],[-1,58,112,.9,1],[1,6,42,.85,1],[1,58,84,.9,1],[1,94,112,.8,1],[1,128,164,.8,1]],paint:[['stop',112.5,0,-2.6,2.6],['stop',168,0,-2.6,2.6]]})
 // the setts reach from wall to wall, in slabs small enough to follow the bend of the way
 Object.assign(SQ,{kerbs:[[0,2.5,2.5]],lanes:[[0,5,0]],tar:[[0,85,SETTS]],walks:[[-1,0,85,3,SETTS],[1,0,85,3,SETTS]],
  yards:[...[0,1,2,3,4].flatMap(k=>[[2+k*11.6,13.6+k*11.6,-41,-2.9,SETTS],[2+k*11.6,13.6+k*11.6,2.9,44,SETTS]]),[60,84.5,-8.8,-2.9,SETTS],[60,84.5,2.9,10.6,SETTS],[60,63.6,10.6,62,SETTS],[60,63,-40,-8.8,SETTS]]})
 CITY.road(ONE);CITY.road(TWO);CITY.road(SQ);for(let st of [ONE,TWO,SQ,SHT,TOWN])CITY.fronts.name(st.rows)
 Object.assign(CITY.signColours??={},{'Haiku':['#1d1f21','#f0efea'],'Pharmacy':['#24407a','#ffffff'],'SMAC':['#2b3a4a','#f4f4f0'],'Newspaper House':['#efeee9','#5a4335'],'Dullah Omar Building':['#3f4346','#f0efea'],'Park Inn':['#e4ebe7','#35433f'],
  'Leadership House':['#e6dcc6','#4a3a2c'],'Greenmarket Place':['#dcb9a4','#5a3a34']})

 // ------------------------------------------------------------------ the Central Methodist Church: brown stone, cream dressings, a spire over the square
 const M=CITY.mason,BROWN=0x6f5a48,CREAM=0xe2d6b6,SLATE=0x4b525a
 const CH={s:146.5,front:-8.4,half:8.6,deep:32} // its middle along Burg Street, its front, half its width and its depth
 const body=()=>[[CH.s-9.4,CH.front],[CH.s+9.4,CH.front],[CH.s+9.4,CH.front-CH.deep],[CH.s-9.4,CH.front-CH.deep]].map(q=>ONE.spot(...q))
 function church(){
  const {grid,at3,ahead,aside,face,turned,opening,mass,strip,ledge,bar,box_,level,wallsOf}=M
  let [x0,z0]=ONE.spot(CH.s,CH.front),[x1,z1]=ONE.spot(CH.s-1,CH.front),f=grid(x0,z0,x1-x0,z1-z0),n=ahead(f,-1),EAVES=9.5,RISE=8.5,NAVE=5.6;level(Math.min(gnd(x0,z0),gnd(...ONE.spot(CH.s+8,CH.front))))
  let win=(w,b,y,wide,h,o)=>{let [x,z]=f.at(...b);opening(x,z,y,wide,h,w[0],w[2],CREAM,{round:'point',nxw:3,nyw:5,bar:0x3b332c,rim:.28,...o})}
  // aisles on both sides with lean-to roofs, the nave between them
  for(let k of [-1,1]){let a=k>0?[NAVE,CH.half]:[-CH.half,-NAVE];mass(f,...a,1.2,CH.deep-.4,-4,5.6,BROWN,{type:25,top:SLATE})
   let side=aside(f,k),P=(a,b,y)=>at3(f,k*a,b,y);face('shell',[P(CH.half+.3,1,5.5),P(CH.half+.3,CH.deep-.2,5.5),P(NAVE,CH.deep-.2,8.2),P(NAVE,1,8.2)],[side[0],1.2,side[2]],SLATE,11)
   for(let i=0;i<6;i++){let b=4+i*4.6;win(side,[k*(CH.half+.01),b],1.4,1.3,3,{});box_('trim',f,k*(CH.half+.3),b+2.3,-3,.7,8,.6,CREAM)}}
  mass(f,-NAVE,NAVE,0,CH.deep-.4,-4,EAVES,BROWN,{type:25,top:SLATE})
  for(let k of [-1,1]){let side=aside(f,k),P=(a,b,y)=>at3(f,k*a,b,y);face('shell',[P(NAVE+.35,.3,EAVES-.3),P(NAVE+.35,CH.deep-.2,EAVES-.3),P(0,CH.deep-.2,EAVES+RISE),P(0,.3,EAVES+RISE)],[side[0]*RISE,NAVE,side[2]*RISE],SLATE,11)}
  for(let [b,s] of [[0,-1],[CH.deep-.4,1]]){let m=ahead(f,s);face('shell',[at3(f,-NAVE,b,EAVES),at3(f,NAVE,b,EAVES),at3(f,0,b,EAVES+RISE+.3)],m,BROWN,25);for(let k of [-1,1])bar(at3(f,k*(NAVE+.1),b,EAVES),at3(f,0,b,EAVES+RISE+.5),.42,CREAM)}
  // the front: the big pointed window over the doorway, dressings, pinnacles
  win(n,[0,-.02],5.2,4.6,6.4,{nxw:5,nyw:7});M.tracery(...f.at(0,-.05),5.2,4.6,6.4,n[0],n[2],CREAM,4,.2);win(n,[0,-.02],-.1,2.3,3.6,{glass:false,dark:0x4a2f22,rim:.45});for(let k of [-1,1]){win(n,[k*4.2,-.02],1.2,1.1,2.8,{})
   box_('trim',f,k*(NAVE-.1),-.2,-3,.9,EAVES+4,.8,CREAM);let [x,z]=f.at(k*(NAVE-.1),-.2);turned('trim',x,z,[[.5,EAVES+1],[.55,EAVES+1.3],[.05,EAVES+3.6]],4,CREAM)}
  box_('trim',f,0,-.1,4.4,2*NAVE,.35,.3,CREAM);for(let i=0;i<3;i++)box_('trim',f,0,-.7,-.7+i*.22,4-i*.4,.22,1.8-i*.5,0xa99a86);bar(at3(f,0,0,EAVES+RISE),at3(f,0,0,EAVES+RISE+1.6),.16,CREAM);bar(at3(f,-.5,0,EAVES+RISE+1.1),at3(f,.5,0,EAVES+RISE+1.1),.16,CREAM)
  // the tower on the corner of the square with its slender spire
  let A=-CH.half+1.4,B=2.4,R=2.35
  for(let {x,z,l,nx,nz} of mass(f,A-R,A+R,B-R,B+R,-4,19.5,BROWN,{type:25,top:SLATE})){for(let y of [6.2,12.4,19])ledge(x,z,l,nx,nz,y,.4,.3,CREAM);opening(x,z,13.6,1.7,4,nx,nz,CREAM,{round:'point',glass:false,dark:0x3a332e,rim:.3});opening(x,z,7.6,.9,2.8,nx,nz,CREAM,{round:'point',nxw:2,nyw:4,rim:.22})
   for(let k of [-1,1])block(store('trim',x,z),x+k*(l/2-.3)*nz+nx*.08,z-k*(l/2-.3)*nx+nz*.08,gnd(x0,z0)-2,21.5,.6,.24,nx,nz,C3(CREAM),8,.3)}
  let [cx,cz]=f.at(A,B),turn=Math.atan2(f.uz,f.ux);turned('shell',cx,cz,[[2.55,19.6],[1.95,22.6],[1.05,28.6],[.06,35.6]],8,CREAM,25,turn+PI/8);for(let i of [-1,1])for(let k of [-1,1]){let [x,z]=f.at(A+i*(R-.35),B+k*(R-.35));turned('trim',x,z,[[.42,19.5],[.45,20.6],[.04,23.6]],4,CREAM,8,turn+PI/4)}
  bar(at3(f,A,B,35.4),at3(f,A,B,37.4),.1,0x8a7a4a);bar(at3(f,A-.45,B,36.7),at3(f,A+.45,B,36.7),.1,0x8a7a4a)}

 // ------------------------------------------------------------------ the market
 const CLOTH=[0xf1efe8,0xeae7de,0xf4f3ee,0xe4e1d6],GOODS=[0xb5402f,0xd9a22c,0x2f6f8a,0x3f7a4a,0x6b4a34,0xd8642c,0x7a3f74,0x24272b,0xcbb48a,0x9a5a34]
 // a stall of the market: a frame of steel under white canvas, three by three metres, with a table round it and cloths along the back
 function stall(x,z,ux,uz,n){
  let y=gnd(x,z),t=store('trim',x,z),h=Math.floor(hash(x,z)*97),P=(a,o,v)=>[x+a*ux-o*uz,y+v,z+a*uz+o*ux],put=(a,o,v,tall,w,d,col,under=false)=>block(t,x+a*ux-o*uz,z+a*uz+o*ux,y+v,tall,w,d,-uz,ux,seen(col),13,0,under)
  for(let a of [-1.45,1.45])for(let o of [-1.45,1.45]){put(a,o,-.15,2.45,.05,.05,0x8d9194);let q=P(a,o,0);furniture.push([q[0],q[2],q[0],q[2],.03,false])}
  let c=CLOTH[h%4],tip=P(0,0,3.05),k=[[-1.55,-1.55],[1.55,-1.55],[1.55,1.55],[-1.55,1.55]]
  k.forEach((a,i)=>{let b=k[(i+1)%4],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],w=[m[0]*ux-m[1]*uz,2.6,m[0]*uz+m[1]*ux];for(let s of [1,-1])M.face('trim',[P(...a,2.25),P(...b,2.25),tip],w.map(v=>v*s),c,13);M.face('trim',[P(...a,2),P(...b,2),P(...b,2.27),P(...a,2.27)],[w[0],0,w[2]],c,13)})
  if(h%5<4)for(let s of [1,-1])M.face('trim',[P(-1.45,1.05,.7),P(1.45,1.05,.7),P(1.45,1.42,2.2),P(-1.45,1.42,2.2)],[-uz*s,-.25*s,ux*s],h%3?c:GOODS[h%10],13)
  put(0,-.95,0,.74,2.7,.8,GOODS[(h>>2)%10]);for(let i=0;i<5;i++)put((i-2)*.52,-.95,.74,.1+.12*((h+i*3)%4),.4,.6,GOODS[(h+i*7)%10])
  if(h%3)for(let i=0;i<4;i++)put((i-1.5)*.68,1.02,.75,1.25,.58,.06,GOODS[(h+i*3)%10],true);else{put(-1.05,.3,0,.8,.6,1.5,GOODS[(h>>1)%10]);let a=P(-1.05,-.15,0),b=P(-1.05,.75,0);furniture.push([a[0],a[2],b[0],b[2],.3,false])}
  let a=P(-1.3,-.95,0),b=P(1.3,-.95,0);furniture.push([a[0],a[2],b[0],b[2],.42,false])}
 // where they stand, in rows back to back with aisles between them
 const STALLS=[];for(let [d,face] of [[-27.6,1],[-24.3,-1],[-18.8,1],[-15.5,-1],[-10,1],[-6.7,-1],[6.6,1],[9.9,-1],[15.4,1],[18.7,-1],[24.2,1],[27.5,-1]])for(let s=d<0?15:26;s<51;s+=3.35)if(!(d>0&&d<14&&s>33&&s<43)&&Math.sin(s*12.9+d*4.1)>-.86)STALLS.push([s,d,face])
 // a tall steel mast with four lights
 const mast=(x,z)=>{let y=gnd(x,z);M.bar([x,y-.3,z],[x,y+13,z],.2,0x9aa0a4);for(let i=0;i<4;i++){let c=Math.cos(i*PI/2+.7),s=Math.sin(i*PI/2+.7);M.bar([x,y+12.7,z],[x+c*1.3,y+13,z+s*1.3],.08,0x9aa0a4);M.bar([x+c*1.1,y+12.95,z+s*1.1],[x+c*1.75,y+12.95,z+s*1.75],.26,0xe9e8e0)}furniture.push([x,z,x,z,.16,false])}
 const FIGS=[...[6,15.5,25,34.5,44,53].map((s,i)=>[s,-33.2,9.5+i%3,9.5]),[7,-24,9,8.5],[16,13,9,8],[27,20.8,8.5,7.5],[40.5,11.4,9,8],...[10,20,30,40,50].map((s,i)=>[s,33.4,9+i%2*1.4,9])]
 const STREET=[...[8,17,27,37].flatMap(s=>[[s,-6.4],[s,7]]),...[61,69,77,97].map(s=>[s,6.6])]
 const PALMS=[131,141,151,161]
 // a black railing along the front of the church, from house to house, open before the doorway
 const RAIL=[[[137.4,-6.9],[144.6,-6.9]],[[148.4,-6.9],[155.8,-6.9]],[[137.4,-6.9],[137.4,-9.6]],[[155.8,-6.9],[155.8,-8.6]],[[144.6,-6.9],[144.6,-8.3]],[[148.4,-6.9],[148.4,-8.3]]]
 const railing=(p,q)=>{let l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.round(l/.16)),at=(t,y)=>{let x=p[0]+(q[0]-p[0])*t,z=p[1]+(q[1]-p[1])*t;return [x,gnd(x,z)+y,z]};for(let y of [.15,1.05])M.bar(at(0,y),at(1,y),.05,DARK);for(let i=0;i<=n;i++)M.bar(at(i/n,i%n?.1:-.2),at(i/n,i%n?1.15:1.3),i%n?.025:.09,DARK);furniture.push([...p,...q,.07,false])}

 const within=([x,z],p)=>{let on=false;for(let i=0,j=p.length-1;i<p.length;j=i++){let [a,b]=p[i],[c,d]=p[j];if(b>z!==d>z&&x<(c-a)*(z-b)/(d-b)+a)on=!on}return on}
 const box=[3100,540,3420,900]
 CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
  if(area!=='bowl'||data.burg||box[0]>i*500+650||box[2]<i*500-150||box[1]>j*500+650||box[3]<j*500-150)return;data.burg=true
  let mine=(x,z)=>x>=i*500&&x<i*500+500&&z>=j*500&&z<j*500+500,piece=(q,r,fn)=>{if(mine(...q))(data.local??=[]).push([...q,r,fn])}
  // what the map has on the square: kerbs round its lawns, trees, lamps, and roofs on posts that are only names of kiosks
  let inside=(x,z,m=0)=>{let [s,d]=SQ.along(x,z);return s>2-m&&s<84.5+m&&(s<60?d>-42-m&&d<44+m:Math.abs(d)<9.5)}
  data.curbs=(data.curbs||[]).filter(c=>!c.every(p=>inside(...p)));data.trees=(data.trees||[]).filter(([x,z])=>!inside(x,z));data.marks=(data.marks||[]).filter(([x,z])=>!inside(x,z));data.lamps=(data.lamps||[]).filter(([x,z])=>!inside(x,z))
  if(data.walls)data.walls=data.walls.filter(([x,z])=>!inside(x,z,4))
  for(let st of [ONE,TWO]){let by=(x,z)=>{let [s,d]=st.along(x,z);return s>8&&s<st.to&&Math.abs(d)<9};data.trees=data.trees.filter(([x,z])=>!by(x,z));if(data.walls)data.walls=data.walls.filter(([x,z])=>!by(x,z))}
  data.marks=data.marks.filter(([x,z])=>{let [s,d]=ONE.along(x,z);return !(s>150&&s<164&&Math.abs(d)<3)})
  ONE.lay(data,i,j);TWO.lay(data,i,j);SQ.lay(data,i,j)
  data.B=data.B.filter(b=>{if(b[1]>110||b.front||b.draw)return true;let [x,z]=b[2].reduce((m,q)=>[m[0]+q[0]/b[2].length,m[1]+q[1]/b[2].length],[0,0]);return !inside(x,z)||b[1]>40&&b[1]<60})
  let c=data.B.find(b=>b[3]==='Central Methodist Church');if(c&&!c.draw){delete c.front;c[0]=4;c[2]=body().map(q=>q.map(v=>Math.round(v*100)/100));c.paint=BROWN;c.draw=church}
  // two houses go through to Saint George's Mall and have their front there already: the half behind it becomes a house of its own
  for(let [st,s,d,far] of [[ONE,108,12,34],[SQ,27,46,57]]){
   let {slice,size}=CITY.fronts,q=st.spot(s,d),k=data.B.findIndex(b=>b.front&&!b.split&&within(q,b[2])),b=data.B[k];if(!b)continue
   let past=(x,z)=>st.along(x,z)[1]-far,near=slice(b[2],(x,z)=>-past(x,z)),rest=slice(b[2],past),half=b.slice(0,6);if(near.length<3||rest.length<3)continue
   half[1]=Math.round(size(near));half[2]=near;half.split=b.split=true;b[1]=Math.round(size(rest));b[2]=rest;data.B.push(half)}
  let part=[i*500-150,j*500-150,i*500+650,j*500+650];for(let st of [ONE,TWO,SQ,SHT,TOWN])CITY.fronts.dress(st,data.B,part)
  for(let [s,d,way] of STALLS){let q=SQ.spot(s,d),a=SQ.turn(s);piece(q,3,()=>stall(...q,Math.sin(a)*way,Math.cos(a)*way))}
  for(let [s,d,h,w] of FIGS){let q=SQ.spot(s,d);if(mine(...q))data.trees.push([...q,-1,h,w])}
  for(let [s,d] of STREET){let q=TWO.spot(s,d);if(mine(...q))data.trees.push([...q,-1,6.6+2*hash(s,d),4.6])}
  for(let s of PALMS){let q=TWO.spot(s,-6.2);if(mine(...q))data.trees.push([...q,1,11+3*hash(s,2),3.4])}
  for(let q of [[13,-20],[13,22],[52,-10],[52,24]].map(q=>SQ.spot(...q)))piece(q,2,()=>mast(...q))
  for(let [a,b] of RAIL){let p=ONE.spot(...a),q=ONE.spot(...b);piece([(p[0]+q[0])/2,(p[1]+q[1])/2],4,()=>railing(p,q))}})
}
}
