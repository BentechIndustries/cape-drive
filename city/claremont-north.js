'use strict'
// Main Road in Claremont from Protea Road to Cavendish Square, building by building, as city/claremont-blocks.js has them for the
// part after it: each read off Street View of August to October 2025 and off aerial pictures by eye. The pictures were only looked at,
// and the names are plain lettering. Places are [s, d], metres along the road and from its middle, as in claremont-main.js.
{
const {PI,cos,sin,max,min,round,floor,abs,hypot}=Math
const {at3,ahead,aside,face,turned,mass,bar,level,flat}=CITY.mason
const C=CITY.claremont,{blocks}=C,{wall,side,between,shell,rect,lines,stroke,oval,soffit,band,step,stop_}=C.tools
// a colour as it is in a picture taken under clouds: the sun here is warm. As in city/claremont-south.js
const tone=h=>{let part=(k,by)=>{let v=(h>>k&255)/255,l=(v>.04045?((v+.055)/1.055)**2.4:v/12.92)*by;return round(255*min(1,l>.0031308?1.055*l**(1/2.4)-.055:l*12.92))<<k};return part(16,.95)|h&0xff00|part(0,1.04)}
const WHITE=tone(0xe6e6e4),PALE=tone(0xd2d2ce),CONCRETE=tone(0xa9a7a1),INK=0x1b2025,FRAME=0x2b3136,GLASS=0x2a3339,BLUE_GLASS=0x46688f,GREEN_GLASS=0x4f6a62
const at=(W,a,b,y)=>at3(W.f,W.A(a),b,y)
// windows cheap enough for a whole wall of them: a frame, and n panes in it
const panes=(W,a,b,y0,y1,{n=2,up=1,out=.02,frame=FRAME,glass=GLASS,rim=.06}={})=>{rect(W,a,b,y0,y1,out,frame,13);let w=(b-a-rim)/n,h=(y1-y0-rim)/up;for(let i=0;i<n;i++)for(let j=0;j<up;j++)rect(W,a+rim+i*w,a+(i+1)*w,y0+rim+j*h,y0+(j+1)*h,out+.006,glass,13)}
// a wall of glass with posts every `bay` metres and beams at the heights `rows`, and some of its panes a little lighter
const curtain=(W,a,b,y0,y1,{bay=1.4,rows=[],out=0,glass=BLUE_GLASS,other=0x5b7ea6,frame=0x3a4650,w=.06}={})=>{W.box(a,b,y0,y1,out+.02,glass,{type:13,from:out-.1});let n=max(1,round(abs(b-a)/bay)),Y=[y0,...rows,y1]
 for(let i=0;i<n;i++)for(let j=1;j<Y.length;j++)if(hash(i*1.7+a,j+y0)>.62)rect(W,a+(b-a)*i/n,a+(b-a)*(i+1)/n,Y[j-1],Y[j],out+.022,other,13)
 for(let i=0;i<=n;i++){let s=a+(b-a)*i/n;W.box(max(min(a,b),s-w/2),min(max(a,b),s+w/2),y0,y1,out+.07,frame)}for(let y of rows)W.box(a,b,y-w/2,y+w/2,out+.065,frame)}
// shop windows with the shop behind them, posts between them and a beam on top
const glazed=(W,a,b,y0,y1,{out=0,bay=2.4,frame=0xb9bdbf,door=99,c=INK}={})=>{W.shop(a,b,y0,y1,c,{bay,out:out+.03,door});let n=max(1,round(abs(b-a)/bay));for(let i=0;i<=n;i++){let s=a+(b-a)*i/n;W.box(s-.05,s+.05,y0,y1,out+.12,frame)}W.box(a,b,y1-.1,y1,out+.11,frame);W.box(a,b,y0-.3,y0+.12,out+.11,frame)}
// a board with a name on it
const board=(W,a,b,y0,y1,out,c,words,ink,{share=.8,high=.5,from=0}={})=>{W.box(a,b,y0,y1,out,c,{type:13,from});W.sign(words,(a+b)/2,(y0+y1)/2,abs(b-a)*share,(y1-y0)*high,ink,out+.012)}
// a railing of metal, bars and a rail, from a to b in front of a wall
const rail=(W,a,b,y0,y1,out,c,gap=.14)=>{W.box(a,b,y1-.05,y1,out+.02,c,{from:out-.03});W.box(a,b,y0+.06,y0+.1,out,c,{from:out-.02});step(min(a,b)+.03,max(a,b)-.03,gap,s=>W.box(s-.012,s+.012,y0,y1,out-.002,c,{from:out-.022}))}
const edge=(...p)=>{for(let i=1;i<p.length;i++)stop_(...C.spot(...p[i-1]),.12,...C.spot(...p[i]))}
const steps=(W,a,b,high,out,n,c)=>{for(let i=0;i<n;i++)W.box(a,b,-1.4,high*(1-i/n),out+i*.32,c,{from:-.05})}

// ================================================================ Montclare Place, s 0 to 88, on the corner of Protea Road: a drum of glass under a blue band with its name, a terrace round it, and a smaller drum, red brick and a grey stair
// tower above. South of that a covered way on square columns, under concrete, red brick and pale panels
{const O=[7393.8,6794.3],ring=(r,t)=>[O[0]+r*cos(t),O[1]+r*sin(t)],T0=PI-.148,T1=PI*1.5+.35,N=10,T_=i=>T0+(T1-T0)*i/N,F0=ring(12,T0),F1=[7384.9,6815.8],MID=[7410,6805]
const BLUE=tone(0x2465a8),SLAB=tone(0xc9c9c4),GREY=tone(0x9b9c9a),RED=tone(0x9c4d39),RENDER=tone(0xaaa79f),BACK=[[-46,-139.6],[107.9,-144.6],[111.1,-66.1],[105.7,-65.6],[106.4,-55.1],[88.4,-54.2]]
blocks.montclare={plan:[[43,-15.4],[88.4,-15.6],...BACK.toReversed(),[1.9,-34],[0.8,-30.0],[0.9,-26.5],[2.0,-23.3],[4.0,-20.4],[6.8,-18.3],[10.0,-17.1],[19.3,-15.3],[23.0,-14.9],[42.9,-15.9]],draw(){
 let Y=23.42;level(Y);let ROOF=0xb9b0a2,TOP=15.2
 // ---- the drum, piece by piece, and the straight front beside it
 let front=(Q,a,b)=>{glazed(Q,a,b,.1,3.75,{bay:1.45,frame:0xc4c8c9});Q.box(a,b,-2.5,.1,.1,GREY);Q.box(a,b,3.75,4,.1,0x3a4147)
  curtain(Q,a,b,6.2,TOP,{bay:1,rows:[8.1,11.2,14.2],glass:0x46616e,other:0x5f7d88,frame:0x4a585f});Q.box(a-.02,b+.02,4,6.2,.9,BLUE,{type:13,from:-.1});Q.box(a-.02,b+.02,TOP,16.55,.55,SLAB,{from:-1});Q.box(a-.02,b+.02,16.95,17,.45,0xd6d9d9,{from:.4});Q.box(a,a+.05,16.5,16.96,.45,0xd6d9d9,{from:.4})}
 for(let i=0;i<N;i++){let Q=between(ring(12,T_(i)),ring(12,T_(i+1)),MID,Y),l=Q.l;front(Q,0,l)
  if(i%4===2){Q.sign('MONTCLARE',l/2,5.25,2.3,.62,WHITE,.92);Q.sign('PLACE',l/2,4.65,.8,.22,WHITE,.92)}else if(i%4===0)Q.sign('making life a little easier',l/2,5.1,2.5,.32,WHITE,.92)
  if(i%2){rect(Q,.1,l/2-.1,.25,2.7,.06,tone(0x2a3472),13);rect(Q,l/2+.1,l-.1,.25,2.7,.06,tone(i%4===1?0x2a3472:0x9aa98c),13);Q.sign('CLICKS',l*.27,2.35,.8,.18,WHITE,.075)}
  // the smaller drum above the terrace: three storeys, glass between white rings
  let R=between(ring(7.7,T_(i)),ring(7.7,T_(i+1)),MID,Y);for(let [y0,y1] of [[16.3,18.7],[19.9,22.3],[23.8,26.4]])curtain(R,0,R.l,y0,y1,{bay:1,glass:0x3f5873,other:0x5d7c9b,frame:0x7d868b});for(let [y0,y1,o] of [[18.7,19.9,.18],[22.3,23.8,.18],[26.4,28.5,.3]])R.box(-.05,R.l+.05,y0,y1,o,SLAB,{from:-.4,kind:'shell'});R.box(0,R.l,28.95,29,.25,0xd6d9d9,{from:.2});R.box(0,.05,28.4,28.96,.25,0xd6d9d9,{from:.2})
 }
 {let k=Array.from({length:20},(_,i)=>ring(7.7,i*PI/10));flat(k,28.3,0xc9c4b8);turned('trim',...O,[[7.6,16],[7.6,28.4]],20,SLAB)}
 let Q=between(F0,F1,MID,Y),l=Q.l,q=s=>s-42.9+l;front(Q,0,q(26))
 {let a=q(26),b=q(34.3);Q.box(a,b,-.5,3.8,-.02,0x0f1214,{type:13,from:-.1});for(let s of [a,(a+b)/2,b-.4])Q.box(s,s+.4,-2.5,3.8,.25,GREY);Q.box(a,b,3.45,3.8,.3,tone(0xd6b23a),{type:13});lines(Q,a,b,3.46,3.79,.305,0x24272a,.8);Q.sign('PARKING',(a+b)/2-1.8,3.1,1.8,.3,WHITE,.06);for(let [u,v] of [[a+.6,a+3.6],[b-3.9,b-.7]]){Q.box(u,v,1,1.08,.35,tone(0xd8d5cc),{from:.28});for(let t of [u,v-.2])Q.box(t,t+.2,-2.5,1.02,.36,tone(0x3a3d40),{from:.2})}
  curtain(Q,a,b,6.2,TOP,{bay:1,rows:[8.1,11.2,14.2],glass:0x46616e,other:0x5f7d88,frame:0x4a585f});Q.box(a,b,4,6.2,.9,BLUE,{type:13,from:-.1});Q.box(a,q(31),TOP,16.55,.55,SLAB,{from:-1});Q.box(b,l+.02,4,6.2,.9,BLUE,{type:13,from:-.1});Q.box(b,l,-2.5,4,.05,GREY,{from:-.3});glazed(Q,b+.4,l-.2,.1,3.4,{bay:1.9,out:.05})}
 for(let s of [q(27),q(37.5)]){Q.sign('MONTCLARE',s,5.25,4.2,.95,WHITE,.92);Q.sign('PLACE',s,4.45,1.3,.28,WHITE,.92)}
 // ---- the blocks above the terrace: red brick with small windows, a pale storey under a wide flat roof, stairs of glass and a grey tower
 let low=[[22.6,-19.6],[42.4,-19.6],[42.4,-34],[22.6,-34]],high=[[42.4,-16.8],[83.4,-16.8],[83.4,-28],[42.4,-28]]
 shell(low,TOP,28,RED,{type:20,top:null});shell(high,TOP,28,RED,{type:20,top:null})
 let small=(W,a,b,gap,ys)=>{for(let s=a;s<=b;s+=gap)for(let y of ys){rect(W,s-.52,s+.52,y-.12,y+1.62,.03,PALE);panes(W,s-.4,s+.4,y,y+1.5,{n:1,up:2,out:.04})}}
 {let W=side(low[0],low[1],[30,-25],Y),V=side(high[0],high[1],[60,-22],Y),U=side(high[1],high[2],[60,-22],Y);small(W,1.6,12,2.6,[17.4,20.4,24]);W.box(0,W.l,19.6,19.8,.06,PALE);W.box(0,W.l,23,23.2,.06,PALE);small(V,1.8,V.l-1,2.4,[17,20.4,24]);for(let y of [19.5,23])V.box(0,V.l,y,y+.2,.06,PALE);small(U,1.6,U.l-1,2.7,[17,20.4,24])
  for(let [P,t] of [[W,W.l],[V,V.l],[U,U.l]]){P.box(0,t,28,31.9,-.5,tone(0xc3c1bb),{from:-.9,kind:'shell'});for(let s=1;s+1.6<t;s+=2.6)panes(P,s,s+1.6,29.2,30.9,{n:2,out:-.48});P.box(0,t,28,28.25,.2,SLAB)}}
 for(let p of [[[21,-18],[43,-18],[43,-35],[21,-35]],[[41,-15.4],[84.6,-15.4],[84.6,-29.4],[41,-29.4]]])shell(p,31.9,32.35,SLAB,{top:tone(0x8f9ba6)}),soffit(p,31.9,tone(0xb5b2ab))
 {let a=q(31),b=q(35.3);curtain(Q,a,b,TOP,31.4,{bay:1.4,rows:[17.4,21.2,25,28.8],glass:0x32424f,other:0x4c6476});for(let y of [15.2,18.6,22.4,26.2,30.2])Q.box(a,b+.1,y,y+.75,.35,SLAB,{from:-3})
  Q.box(b,l,6.2,33,.25,GREY,{from:-4.5,kind:'shell'});flat([[35.3,-15.6],[42.9,-15.6],[42.9,-20.2],[35.3,-20.2]].map(p=>C.spot(...p)),33,0x9b9c9a);Q.sign('MONTCLARE PLACE',(b+l)/2,24.6,11.6,1.1,tone(0xe9e9e6),.27,true);for(let y of [10,14,18.5,30.5])Q.box(b,l,y,y+.05,.262,0x7c7d7b)}
 // ---- the step in the front, with the names of who is in the building
 let H=side([42.9,-11.8],[83.2,-12.1],[60,-30],Y);let X=side([42.9,-15.9],[42.9,-11.8],[50,-14],Y),h=s=>s-42.9,L=H.l,MAST=15.5
 X.box(0,X.l,3.5,MAST,0,RENDER,{from:-.4,kind:'shell'});H.box(0,L,3.5,MAST,0,RENDER,{from:-.4,kind:'shell'});flat([[42.9,-11.8],[83.2,-12.1],[83.2,-17],[42.9,-17]].map(p=>C.spot(...p)),MAST-.6,ROOF);H.box(0,L,MAST,MAST+.3,.12,SLAB,{from:-.4})
 let NAVY=tone(0x223a7c),SCARLET=tone(0xc2243a)
 for(let [W,a,b] of [[X,.25,3.9],[H,.3,5.4]]){let m=(a+b)/2,w=b-a;W.sign('GROWTHPOINT',m,14.4,w*.8,.42,0x2f3a58,.03);W.sign('CORONATION',m,13.1,w*.85,.5,0x33456d,.03);W.sign('Pick n Pay',m,11.4,w*.8,.8,NAVY,.03);W.box(a,b,6.1,9.7,.12,tone(0xdfe0de),{type:13});W.sign('active',m+w*.08,7.1,w*.7,.75,0x4a5056,.135);W.sign('Virgin',m-w*.05,8.5,w*.72,1.05,SCARLET,.135,0)}
 X.box(.2,3.9,4.2,5.7,.12,0x23272c,{type:13});X.sign('Montclare Place',2,5.2,2.6,.35,WHITE,.135);X.sign('< Parking',2,4.6,1.8,.3,WHITE,.135)
 // red brick with narrow windows, then pale panels with two strips of blue glass
 {let a=h(49),b=h(64.8);H.bricks(a,b,6.85,9.45,.03,RED);let i=0;for(let s=a+.7;s<b-.5;s+=[1.35,1.2,1.65,1.1,1.5][i++%5]){let w=i%4===1?.42:.26;H.box(s-w-.12,s+w+.12,6.85,9.45,.045,RENDER);panes(H,s-w,s+w,7.7,9.3,{n:1,up:2,out:.05})}H.sign('Pick n Pay',h(56.6),6.05,4.2,.8,NAVY,.08);H.sign('Clothing',h(60.8),5.95,3,.6,NAVY,.08)}
 H.box(0,L,10.35,MAST,.05,PALE);H.box(h(65.6),L,5.05,10.35,.05,PALE);for(let s=h(49);s<L;s+=2.05)rect(H,s-.02,s+.02,s<h(65.6)?10.4:5.1,MAST,.055,0xa9a9a4)
 for(let [a,b,y] of [[h(48.8),L-.2,12.05],[h(67),L-.2,6.6]]){H.box(a,b,y,y+.95,.07,0x2f527f,{type:13});for(let s=a;s<b;s+=1.55)H.box(s-.03,s+.03,y,y+.95,.1,0x6f86a0);H.box(a,b,y-.06,y,.12,0x8b9097)}
 // the covered way: a pale fascia with small boards on it, square columns, the shops behind
 H.box(-.05,L,3.5,5.05,.12,PALE,{from:-.4});for(let s=0;s<L;s+=2.05)rect(H,s-.02,s+.02,3.52,5.03,.13,0xa9a9a4);X.box(0,X.l+.1,3.5,4.1,.1,PALE,{from:-.4});soffit([[42.9,-11.8],[83.2,-12.1],[83.2,-15.8],[42.9,-15.8]],3.5,tone(0x8f8d88))
 for(let [s,w,c,t,i] of [[44.9,1.9,SCARLET,'absa',WHITE],[47.6,2.4,WHITE,"Harrington's",0x3a5a48],[51.3,2,SCARLET,'vida e caffe',WHITE],[55.6,1.9,INK,'URBAN MEN',tone(0x9fd04a)],[59.4,1.9,WHITE,'sorbet',0x3b3f44],[63,1.9,WHITE,'Mellins iStyle',0x3b3f44],[66.8,1.9,NAVY,'ABSOLUTE PETS',WHITE],[68.9,1.9,WHITE,'TO LET',0x3b3f44]])board(H,h(s)-w/2,h(s)+w/2,3.95,4.65,.24,c,t,i,{high:.42})
 for(let s of [43.25,46.6,53,59.5,66,70.2,76.4,82.8])H.column(h(s),-.35,3.55,.24,tone(0xc6c2b9),{square:true})
 let K=side([42.9,-15.5],[83.2,-15.7],[60,-30],Y);K.box(0,L,-2.5,.12,.06,GREY,{from:-.3});K.box(0,L,3.1,3.5,.05,0x4a4f52,{from:-.3});K.box(0,L,.1,3.1,-.2,0x14181b,{type:13,from:-.4});glazed(K,h(43.2),h(49),.12,3.1,{bay:1.9,frame:0x4a5054});K.box(h(49),h(53),0,3.1,-.05,0x22282c,{type:13,from:-.2});K.sign('MONTCLARE PLACE',h(51),1.8,2.6,.3,tone(0x9ab0a4),-.03);glazed(K,h(53.2),h(72),.12,3.1,{bay:1.55,frame:0xb9bdbf,door:0})
 glazed(K,h(72.4),h(78),.05,3.1,{bay:1.8,frame:0xb9bdbf,door:0});K.box(h(78),L,0,3.1,-.02,tone(0x8b9296),{from:-.2});for(let s of [79.2,81.2])K.box(h(s)-.75,h(s)+.75,.05,2.4,.05,tone(0x6d7478))
 // ---- the lane at the south end, and what lies behind
 {let W=side([83.2,-12.1],[83.2,-54.2],[60,-30],Y);W.box(0,W.l,-2.5,MAST,0,PALE,{from:-.4,kind:'shell'});for(let y of [5.4,10.4])W.box(0,W.l,y,y+.06,.02,0xa9a9a4);for(let s=4;s<W.l-2;s+=5)panes(W,s,s+3,11.8,13,{n:3})}
 {let Z=side([1.9,-34],[-46,-139.6],[40,-80],Y),z=Z.l;Z.box(0,14,-2.5,TOP,0,GREY,{from:-.4,kind:'shell'});curtain(Z,.5,13.5,6.2,14.6,{bay:1.4,rows:[8.1,11.2],glass:0x46616e,other:0x5f7d88});Z.box(0,14,4,6.2,.7,BLUE,{type:13,from:-.1});lines(Z,.5,13.5,.3,3.8,.02,0x6f7476,.5);Z.box(0,14,TOP,16.4,.5,SLAB,{from:-1})
  Z.box(14,z,-2.5,16.6,0,RENDER,{from:-.4,kind:'shell'});for(let s=16;s<z;s+=6)rect(Z,s-.03,s+.03,0,16.5,.005,0x8d8b84);Z.sign('Pick n Pay',26,14.6,8,1.3,NAVY,.04);Z.sign('CORONATION',19,12.6,6,.7,0x33456d,.04);for(let s=30;s<52;s+=1.6)panes(Z,s,s+.5,7,12.4,{n:1,up:4});Z.sign('Virgin active',40,14.4,7,1.1,SCARLET,.04)}
 shell(BACK,-2.5,16.6,RENDER,{top:null,skip:[5,0]});flat([[1.9,-34],[-46,-139.6],[107.9,-144.6],[111.1,-66.1],[105.7,-65.6],[106.4,-55.1],[83.2,-54.2],[83.2,-28],[23,-28],[10,-34]].map(p=>C.spot(...p)),TOP-.2,tone(0x5f7566));shell([[44.5,-28.4],[68.5,-28.4],[66,-90],[42,-90]],TOP-.3,18.4,PALE,{top:tone(0xdfe1e2)})
 // a terrace round the drum
 {let p=[];for(let i=0;i<=N;i++)p.push(ring(11.9,T_(i)));flat([...p,C.spot(12,-34),C.spot(24,-34),C.spot(42.9,-34),C.spot(42.9,-16)],16.02,ROOF)}
}}
}

// ================================================================ Draper on Main, s 87 to 118: the front of an old house, dark grey between white pilasters, kept under a tower of blue glass that hangs over it. Offices behind slanting white
// fins stand beside it on a lobby of dark glass
{const GREY=tone(0x565b63),TRIM=tone(0xe4e4e2),DIM=tone(0x6f7174),PLAN=[[87.6,-12.7],[103.6,-12.7],[103.6,-15.4],[105.9,-15.4],[105.9,-12.7],[115.9,-12.7],[115.9,-24.5],[117,-24.5],[115.6,-53.8],[88.6,-53.8]],IN=[104,-35]
blocks.draper={plan:PLAN,draw(){
 let W=wall(87.6,118,-12.7),{Y}=W,TOP=28.2
 // the lobby, and the grey beam on top of it
 W.box(87.6,88.7,-2.5,TOP+1.4,.35,WHITE,{from:-14,kind:'shell'});W.sign('DRAPER ON MAIN',88.15,18.5,13,.62,0x2a2f34,.365,true);curtain(W,88.7,103.6,.15,8.1,{bay:2.45,rows:[2.7,5.4],glass:0x1c262f,other:0x2c3a46,frame:0x11161a});W.box(88.7,103.6,-2.5,.15,.05,0x23282c,{from:-.3})
 W.box(88.7,104,8.1,9.7,.15,DIM,{from:-.6});W.box(88.7,104,8.8,8.86,.16,0x4d5053);W.box(100.3,102.8,5.2,6.3,.16,tone(0xd9dad8),{type:13});W.sign('DRAPER',101.55,6,2,.4,0x23282d,.175);W.sign('ON MAIN',101.55,5.48,2,.4,0x23282d,.175);board(W,100.3,102.8,4,4.95,.16,tone(0xe6e7ea),'NTT DATA',tone(0x3f63b8),{share:.7,high:.42})
 // the way in, with a door that turns
 {let G=side([103.6,-15.4],[105.9,-15.4],IN,Y);curtain(G,0,2.3,0,6.7,{bay:1.15,rows:[2.7],glass:0x26333f,other:0x3a5068});G.box(0,2.3,6.7,TOP,0,DIM,{from:-.5});let [x,z]=C.spot(104.7,-14.2);turned('trim',x,z,[[1,0],[1,2.6]],14,0x202a31,13);turned('trim',x,z,[[1.06,2.6],[1.06,2.85],[0,2.86]],14,0x15191c);stop_(x,z,.9)
  let R=side([103.6,-12.7],[103.6,-15.4],[100,-14],Y);curtain(R,0,R.l,0,8.1,{bay:1.3,rows:[2.7,5.4],glass:0x1c2a3a,other:0x2f4868});R.box(0,R.l,8.1,TOP,0,DIM,{from:-.4})}
 // offices: glass behind fins that lean
 curtain(W,88.7,103.6,9.7,TOP,{bay:1.9,rows:[13.4,17.1,20.8,24.5],out:-.5,glass:0x3a5a86,other:0x5f86b5});for(let y of [13.2,16.9,20.6,24.3])W.box(88.7,103.6,y,y+.4,-.4,0x2b3f5a,{type:13,from:-.6})
 for(let i=0;i<8;i++){let s=89.7+i*1.9;face('trim',[at(W,s,.45,9.7),at(W,s+.75,-.35,9.7),at(W,s+.75,-.35,TOP),at(W,s,.45,TOP)],W.n.map((v,j)=>v+aside(W.f,1)[j]*.3),TRIM);face('trim',[at(W,s,.45,9.7),at(W,s+.75,-.35,9.7),at(W,s+.75,-.35,TOP),at(W,s,.45,TOP)],W.n.map((v,j)=>-v-aside(W.f,1)[j]*.3),tone(0xb9bab8));W.box(s+.72,s+.8,9.7,TOP,.36,TRIM,{from:.2})}
 // ---- the old house
 let H=8.35;mass(W.f,min(W.A(105.9),W.A(115.9)),max(W.A(105.9),W.A(115.9)),0,12,-2.5,H,GREY,{top:0x6b6e72})
 for(let s of [106.35,108.85,110.9,112.95,115.35])W.box(s-.24,s+.24,-2.5,H-.2,.14,TRIM);W.box(105.9,115.9,-2.5,.35,.17,TRIM);W.box(105.75,116.05,4.62,4.98,.55,TRIM);W.box(105.8,116,4.4,4.62,.22,TRIM);W.box(105.8,116,H-.35,H+.1,.32,TRIM);W.box(105.7,116.1,H+.1,H+.28,.5,TRIM)
 W.shape([[110.2,H+.28],[113.6,H+.28],[111.9,H+1.2]],TRIM,.42);W.shape([[110.8,H+.36],[113,H+.36],[111.9,H+.95]],GREY,.44)
 let old=(V,s)=>{for(let [y,h] of [[1.55,2.05],[5.55,1.55]]){V.box(s-.68,s+.68,y-.14,y+h+.16,.1,TRIM);V.box(s-.8,s+.8,y-.3,y-.12,.22,TRIM);for(let k of [-.5,.5])V.box(s+k-.1,s+k+.1,y-.5,y-.3,.14,TRIM);panes(V,s-.48,s+.48,y,y+h,{n:2,up:2,out:.105,rim:.045})}V.box(s-.75,s+.75,7.22,7.36,.2,TRIM);V.shape(oval(s,7.36,.42,.36,8,0,PI),TRIM,.13)}
 for(let s of [107.6,109.87,111.92,114.15])old(W,s)
 {let S=side([115.9,-12.7],[115.9,-24.5],IN,Y);for(let i=0;i<6;i++)S.box(.02+i*2.3,.44+i*2.3,-2.5,H-.2,.13,TRIM);S.box(-.1,S.l,4.62,4.98,.5,TRIM);S.box(-.1,S.l,H-.35,H+.28,.4,TRIM);S.box(0,S.l,-2.5,.35,.16,TRIM);for(let i=0;i<5;i++)old(S,1.4+i*2.3)}
 // ---- the tower of glass over it
 let Z0=10.75,G=[[105,-11.8],[118,-11.8],[118,-24.5],[105,-24.5]];shell(G,Z0,TOP,0x3f69a4,{type:13,top:null});soffit(G,Z0,0x1d2124);shell([[106.2,-13.6],[117.4,-13.6],[117.4,-24.4],[106.2,-24.4]],H,Z0,0x33383c,{top:null})
 for(let [i,P] of [side(G[0],G[1],IN,Y),side(G[1],G[2],IN,Y)].entries()){let n=8,w=P.l/n,R=[Z0,12.4,15.5,18.9,22.2,25.4,TOP];for(let k=0;k<n;k++)for(let j=1;j<R.length;j++)rect(P,k*w+.02,(k+1)*w-.02,R[j-1]+.03,R[j]-.03,.01,[0x4a7cbf,0x5d8dca,0x4270ae,0x6a9ad4][floor(hash(k+i*9,j)*4)],13)
  for(let j of [2,3,4,5])for(let k=1;k<7;k++)P.box(k*w+.25,k*w+.36,R[j-1]+.5,R[j]-.75,.09,0x141a22);P.box(0,P.l,Z0-.02,Z0+.3,.03,0x1a2028)}
 {let S=side([117,-24.5],[115.6,-53.8],IN,Y);S.box(0,S.l,-2.5,8.6,0,GREY,{from:-.4});S.box(0,S.l,8.6,TOP,-.5,0x3a5a86,{type:13,from:-.9});for(let s=.6;s<S.l;s+=2.1)S.box(s,s+.5,8.6,TOP,.12,TRIM,{from:-.55});for(let y of [12,15.4,18.8,22.2,25.6])S.box(0,S.l,y,y+.5,-.45,0x2b3f5a,{from:-.6});for(let s=2;s<S.l-2;s+=4.2)panes(S,s,s+2.2,2.2,4.4,{n:2})}
 {let B=side([88.6,-53.8],[115.6,-53.8],IN,Y);B.box(0,B.l,-2.5,TOP,0,PALE,{from:-.4,kind:'shell'});for(let y of [6,9.6,13.2,16.8,20.4,24])for(let s=1;s+2.6<B.l;s+=3.4)panes(B,s,s+2.6,y,y+1.8,{n:3});let A=side([87.6,-26],[88.6,-53.8],IN,Y);A.box(0,A.l,-2.5,TOP,0,PALE,{from:-.4,kind:'shell'});for(let y of [6,9.6,13.2,16.8,20.4,24])for(let s=1;s+2.6<A.l;s+=3.4)panes(A,s,s+2.6,y,y+1.8,{n:3})}
 // a white roof that reaches out over both
 let R=[[87.2,-11],[119.2,-11],[119.2,-55],[87.2,-55]];shell(R,TOP+.6,TOP+1.7,WHITE,{top:tone(0xcfcfcb)});soffit(R,TOP+.6,tone(0x9ea2a4));shell([[89,-13.4],[117.6,-13.4],[117.6,-53],[89,-53]],TOP,TOP+.6,0x30363b,{top:null})}}
}

// ================================================================ The Claremont, s 127 to 218: a podium of dark slate with shops and restaurants behind terraces, a porch of raw concrete in the middle, and white flats above
{const SLATE=tone(0x4d5359),JOINT=0x33383c,RAW=tone(0x9d978c),GREYBLUE=tone(0xa7b4c8),PLAN=[[127.7,-101.6],[127.6,-18.4],[132.2,-13],[213.5,-13.3],[217.6,-17.9],[215.7,-102.3]],IN=[172,-50]
// one block of flats. e: 1 with its blue strip at the south end, -1 at the north end, 0 without
const flats_=(Y,a,b,d0,d1,n,e,B)=>{let H=4.4,F=3,TOP=H+n*F+.5,P=[[a,d0],[b,d0],[b,d1],[a,d1]];shell(P,H-.4,TOP,WHITE,{top:null})
 let W=side(P[0],P[1],IN,Y),l=W.l,m=s=>e>0?l-s:s,bx=(u,v,y0,y1,o,c,k)=>W.box(min(m(u),m(v)),max(m(u),m(v)),y0,y1,o,c,k)
 let recess=(V,u,v,y)=>{let p=min(u,v),q=max(u,v);rect(V,p,q,y+.05,y+2.45,.01,0x6e7377);rect(V,p,q,y+2.05,y+2.45,.014,0x3f4549);panes(V,p+.5,q-.25,y+.1,y+2.05,{n:2,out:.016,glass:0x36434d,frame:0x8d959a});V.box(p,q,y-.02,y+.12,.06,WHITE);V.box(p,q,y+1.02,y+1.07,.07,0xaeb5b8);rect(V,p,q,y+.12,y+.98,.055,tone(0xa9babd),13)}
 for(let i=0;i<n;i++){let y=H+.25+i*F
  if(e){panes(W,min(m(.7),m(1.95)),max(m(.7),m(1.95)),y+.85,y+2.15,{n:2,frame:0x8d959a});let c=m(3.5);W.disc(c,y+1.45,.68,0xdfe2e2,.075);W.disc(c,y+1.45,.56,0x46545e,.08);W.box(c-.02,c+.02,y+.9,y+2,.09,0xdfe2e2)
   // balconies with glass in front of them
   let [u,v]=[min(m(4.9),m(7.4)),max(m(4.9),m(7.4))];rect(W,u,v,y,y+2.4,.01,0x4b555c,13);W.box(u-.1,v+.1,y-.12,y+.1,1.35,WHITE);W.box(u-.08,v+.08,y+.14,y+1,1.32,tone(0x9fb4b8),{type:13,from:1.28});W.box(u-.1,v+.1,y+1,y+1.05,1.35,0xb9bfc1,{from:1.27})
   if(l>9.6)panes(W,min(m(8.5),m(9.7)),max(m(8.5),m(9.7)),y+.85,y+2.15,{n:2,frame:0x8d959a})}
  let from=e?10.6:.8;for(let s=from,k=0;s+2.5<l-.3;s+=k%2?1.9:3.1,k++)if(k%2===(e?0:1))recess(W,m(s),m(s+2.4),y);else panes(W,min(m(s),m(s+1.2)),max(m(s),m(s+1.2)),y+.85,y+2.15,{n:2,frame:0x8d959a})}
 if(e){let [u,v]=[min(m(2.3),m(4.7)),max(m(2.3),m(4.7))];rect(W,u,v,H,TOP,.01,GREYBLUE);for(let i=0;i<n*2;i++)rect(W,u,v,H+i*1.5,H+i*1.5+.05,.016,0x8593a8)}
 for(let k of [1,3]){let S=side(P[k],P[(k+1)%4],IN,Y);for(let i=0;i<n;i++){let y=H+.25+i*F;for(let s=1.6;s+1.4<S.l;s+=4.6){panes(S,s,s+1.3,y+.85,y+2.15,{n:2,frame:0x8d959a});if(s+3.8<S.l-.3)recess(S,s+1.9,s+3.9,y)}}}
 {let S=side(P[2],P[3],IN,Y);for(let i=0;i<n;i++)for(let s=1.2;s+1.4<S.l;s+=3.4)panes(S,s,s+1.3,H+1.1+i*F,H+2.4+i*F,{n:2,frame:0x8d959a})}
 // a roof of pale iron in a flat curve, reaching over the front
 for(let j=0;j<4;j++){let u=j/4,v=(j+1)/4,h=t=>TOP+.1+1.5*sin(PI*(.12+t*.76)),q=(t,s,o)=>{let [x,z]=C.spot(s,d0+1-(d0-d1+2)*t);return [x,Y+h(t)+o,z]};face('shell',[q(u,a-.7,.1),q(u,b+.7,.1),q(v,b+.7,.1),q(v,a-.7,.1)],[0,1,0],tone(0xbfc4c6),21);face('trim',[q(u,a-.7,0),q(u,b+.7,0),q(v,b+.7,0),q(v,a-.7,0)],[0,-1,0],tone(0xd6d8d8));for(let [s,o] of [[a-.7,-1],[b+.7,1]])face('trim',[q(u,s,-.12),q(v,s,-.12),q(v,s,.1),q(u,s,.1)],aside(W.f,-o),WHITE);if(j===0||j===3){let t=j?v:u;face('trim',[q(t,a-.7,-.12),q(t,b+.7,-.12),q(t,b+.7,.1),q(t,a-.7,.1)],ahead(W.f,j?1:-1),WHITE)}}
 for(let k of [0,1,2,3]){let S=side(P[k],P[(k+1)%4],IN,Y);if(k%2)S.shape([[0,TOP],[S.l,TOP],[S.l*.75,TOP+1.4],[S.l*.25,TOP+1.4]],WHITE,0);else S.box(0,S.l,TOP,TOP+.5,-.02,WHITE,{from:-.2})}}
blocks.claremont={plan:PLAN,draw(){
 let W=wall(132.2,213.5,-13,-13.3),{Y}=W,TOP=4.45
 shell(PLAN,-2.5,TOP,SLATE,{type:13,skip:[2],top:tone(0xa59786)})
 for(let [i,k] of [[1,0],[3,1],[0,2],[4,3]]){let S=side(PLAN[i],PLAN[(i+1)%6],IN,Y),l=S.l;S.box(-.05,l+.05,TOP-.45,TOP-.2,1.5,0x3a4045,{from:0});if(l<12){glazed(S,.8,l-.8,.9,3.4,{bay:1.8,frame:0x8d9296});continue}
  for(let s=2;s+4<min(l,48);s+=5.6){S.shop(s,s+4,.8,3.3,INK,{bay:2});for(let q of [s,s+2,s+4])S.box(q-.05,q+.05,.8,3.3,.08,0x8d9296)}for(let y=.4;y<4;y+=.4)rect(S,0,min(l,60),y,y+.018,.006,JOINT)}
 // the front: glass between piers of slate, on a foot of slate
 W.box(132.2,213.5,-2.5,TOP,-.35,0x20262a,{type:13,from:-.7});W.box(132.2,213.5,3.55,TOP,0,SLATE,{type:13,from:-.6})
 let pier=(a,b,o=.08)=>{W.box(a,b,-2.5,3.6,o,SLATE,{type:13,from:-.5});for(let y=.35;y<3.5;y+=.4)rect(W,a,b,y,y+.02,o+.002,JOINT);if(b-a>.7)for(let s=a+.45;s<b-.2;s+=.45)rect(W,s-.01,s+.01,0,3.55,o+.0025,JOINT)}
 let foot=(a,b,h,o)=>{W.box(a,b,-2.5,h,o,SLATE,{type:13,from:-.5});for(let y=.3;y<h;y+=.3)rect(W,a,b,y,y+.02,o+.002,JOINT);for(let s=a+.45;s<b;s+=.45)rect(W,s-.01,s+.01,0,h-.02,o+.0025,JOINT)}
 for(let [a,b] of [[132.2,133],[138.6,139.6],[149,150],[155.2,156],[161.4,162.4],[182.4,183.4],[188.6,189.4],[194.4,195.4],[200.6,201.4],[206.8,207.6],[212.6,213.5]])pier(a,b)
 // the pizza shop, red, with a counter to the street under a striped awning
 let RED=tone(0xb8392f);glazed(W,133,138.6,.6,3.4,{bay:1.4,frame:RED,out:-.2});foot(133,138.6,.55,0);W.box(139.6,140.6,-.2,3.4,-.1,RED,{type:13,from:-.4});W.box(140.6,141.5,.05,3.45,.14,RED,{type:13});W.box(140.65,141.45,2.1,3.35,.15,WHITE,{type:13});W.sign('I love',141.05,3.05,.6,.22,INK,.162);W.sign('NY',141.05,2.68,.55,.36,RED,.162);W.sign('PIZZA',141.05,1.15,1.7,.55,WHITE,.155,true)
 foot(141.5,149,.75,0);W.box(141.5,149,.75,3.4,-.3,0x2b1f1a,{type:13,from:-.35});W.shop(141.6,148.9,.9,3.2,0x2b1f1a,{bay:2.4,out:-.28});W.box(141.5,149,1.25,1.4,.55,tone(0xb58450),{from:-.3});W.box(141.5,149,1.75,1.85,.3,tone(0xb58450),{from:-.2});for(let s=142.3;s<149;s+=1.05){W.box(s-.16,s+.16,.72,.8,.95,tone(0x9a6a3c),{from:.63});for(let k of [-.13,.13])W.box(s+k-.02,s+k+.02,-.4,.72,.92,tone(0x9a6a3c),{from:.66})}
 for(let i=0,n=24;i<n;i++){let a=141.5+7.5*i/n,b=a+7.5/n,c=i%2?tone(0xa53a34):tone(0xdad3c8);for(let o of [1,-1])face('trim',[at(W,a,-.05,3.75),at(W,b,-.05,3.75),at(W,b,-1.7,3.2),at(W,a,-1.7,3.2)],[W.n[0]*.4*o,o,W.n[2]*.4*o],c);W.box(a,b,2.98,3.2,1.7,c,{from:1.68})}
 // the restaurants and shops
 for(let [a,b,h] of [[150,155.2,.9],[156,161.4,.9],[183.4,188.6,.9],[189.4,194.4,.9]]){foot(a,b,h,.05);glazed(W,a,b,h,3.4,{bay:1.35,frame:0x9ba1a4,out:-.3});W.box(a,b,h+.9,h+.95,.06,0xaeb4b6,{from:.01})}
 for(let [a,b,t,c] of [[195.4,200.6,'CELLULAR',tone(0x2a5fa5)],[201.4,206.8,'WORKER\'S LIFE',tone(0x2f7a4a)],[207.6,212.6,'TO LET',0x33393e]]){glazed(W,a,b,.12,2.9,{bay:1.7,frame:0x5b6266,out:-.2,door:0});W.box(a,b,2.9,3.5,-.05,c,{type:13,from:-.3});W.sign(t,(a+b)/2,3.2,(b-a)*.6,.34,WHITE,-.03);foot(a,b,.1,0)}
 // a thin canopy of dark glass on brackets, all along; a railing and green on the roof
 for(let [a,b] of [[132,163],[181.4,213.7]]){W.box(a,b,4.02,4.12,2,0x59636a,{type:13,from:.05});step(a+.2,b-.2,3,s=>{W.box(s-.05,s+.05,3.9,4.02,2.05,0x3a4045,{from:0});bar(at(W,s,-.02,4.42),at(W,s,-1.4,4.12),.06,0x3a4045)});W.box(a,b,3.98,4.16,2.06,0x3a4045,{from:2});rail(W,a,b,TOP,TOP+1.05,-.5,0x9aa1a4,.5)
  for(let s=a+1;s<b-1;s+=1.7){let r=.45+.35*hash(s,a),[x,z]=[...at(W,s,1.1,0)].filter((_,i)=>i!==1);turned('trim',x,z,[[r*.5,TOP],[r,TOP+r*.7],[r*.7,TOP+r*1.4],[.05,TOP+r*1.7]],7,[0x5d7048,0x6d8152,0x4f6340][round(s)%3])}}
 // the porch: a slab of concrete on piers of slate, steps up to glass doors, and a second storey with brown blinds
 let P=.95;W.box(163,181.4,3.75,4.6,3.1,RAW,{from:-.6});W.box(163,181.4,3.7,3.75,3.05,tone(0x5d5a54),{from:-.6});for(let [a,b] of [[164.2,165.6],[178.6,180]])W.box(a,b,-2.5,3.75,2.7,SLATE,{type:13,from:1.9});for(let [a,b] of [[168,169],[175.4,176.4]])W.box(a,b,-2.5,3.75,2.3,SLATE,{type:13,from:1.2})
 W.box(163,181.4,-2.5,P,1.6,SLATE,{type:13,from:-.6});for(let [a,b] of [[163,169],[175.4,181.4]]){W.box(a,b,-2.5,1.3,1.9,SLATE,{type:13,from:1.5});for(let y=.3;y<1.3;y+=.3)rect(W,a,b,y,y+.02,1.902,JOINT)}for(let i=0;i<5;i++)W.box(169,175.4,-1.4,P*(1-i/5),1.6+i*.34,tone(0x575d62),{from:1.5});for(let [s,t] of [[166.6,'THE CLAREMONT'],[177.2,'THE CLAREMONT']]){W.box(s-1.4,s+1.4,.2,1,1.95,tone(0xb5b2aa),{type:13,from:1.9});W.sign(t,s,.6,2.2,.26,0x54585b,1.965)}
 W.box(163,181.4,P,3.7,-.4,0x262d31,{type:13,from:-.6});for(let [a,b] of [[163.2,168],[169.2,171.8],[172.6,175.2],[176.4,181.2]]){W.shop(a,b,P,3.5,0x9b9384,{bay:1.3,out:-.37,dark:false});step(a,b,1.3,s=>W.box(s-.05,s+.05,P,3.6,-.28,tone(0xb3aa98),{from:-.4}))}W.box(171.8,172.6,P,3.7,-.2,tone(0xb3aa98),{from:-.4})
 W.box(166.8,177.6,4.6,6.6,-1.2,RAW,{from:-9,kind:'shell'});for(let i=0;i<4;i++){let a=167.3+i*2.55;W.box(a,a+2.15,4.85,6.2,-1.15,tone(0x5b3a30),{from:-1.25});lines(W,a,a+2.15,4.85,6.2,-1.14,0x3a241e,.36,.12)}W.box(165.9,178.5,6.6,7,.1,tone(0x8f979d),{from:-9.4});W.box(165.9,178.5,6.95,7.05,.16,WHITE,{from:-9.4})
 edge([163,-11.1],[169,-11.1],[169,-13]);edge([175.4,-13],[175.4,-11.1],[181.4,-11.1]);edge([163,-13],[163,-11.1]);edge([181.4,-13],[181.4,-11.1])
 // ---- the flats: twelve blocks round a garden on the roof
 for(let q of [[137.6,149,-17.6,-34.6,10,-1],[149.2,166,-20.6,-34.4,9,0],[177.4,194,-20.6,-34.4,9,0],[194.4,206,-17.6,-35,10,1],[132,148.6,-35.4,-48.6,9,0],[149.2,161,-34.8,-52,10,0],[181.4,193.8,-34.8,-52,10,0],[194.4,211,-35.4,-49.6,9,0],[132,148.6,-64,-78,10,0],[149.2,161,-61,-78,9,0],[181.4,193.8,-61,-78,9,0],[194.4,211,-64,-78,10,0],[132,148.6,-84,-98,9,0],[194.4,211,-84,-98,9,0]])flats_(Y,...q)
}}
}

// ================================================================ The Tin Roof and Stones, s 228 to 243, on the corner of Stegmann Road: a bar in magenta on a black foot, a canopy with a black and white edge that runs round the corner,
// dark storeys above. Beside it the LiquorShop under a canopy of salmon, with balconies of black steel over it
{const DARK=tone(0x3f4149),INKY=0x24262b,PINK=tone(0xb04fa6),PLAN=[[229.4,-54.8],[229.2,-19.4],[229.7,-16.4],[231.2,-14.4],[233.4,-13.6],[243.4,-13.7],[243.4,-54.8]],IN=[237,-30]
blocks.tinRoof={plan:PLAN,draw(){
 let W=wall(233.4,243.4,-13.6,-13.7),{Y}=W,TOP=10.9;shell(PLAN,-2.5,TOP,DARK,{skip:[4],top:0x4b4d52});W.box(233.4,243.4,-2.5,TOP,0,DARK,{from:-.4,kind:'shell'})
 // the canopy: its edge in blocks of black and white, its underside dark red
 let line=[[227.6,-32],[227.6,-18.6],[228.4,-14.6],[230.5,-12],[233.6,-11],[243.4,-11.1]],run=[];for(let i=1;i<line.length;i++){let [a,b]=line[i-1],[u,v]=line[i],n=max(1,round(hypot(u-a,v-b)/1.1));for(let k=0;k<n;k++)run.push([a+(u-a)*k/n,b+(v-b)*k/n])}run.push(line.at(-1))
 for(let i=1;i<run.length;i++){let Q=side(run[i-1],run[i],IN,Y);Q.box(0,Q.l,3.72,4.5,.02,i%2?INKY:tone(0xdedcd6),{from:-.12,type:13})}
 {let p=[...line,[243.4,-13.8],[233.4,-13.7],[231.2,-14.5],[229.7,-16.5],[229.2,-19.5],[229.2,-32]];soffit(p,3.74,tone(0x5a2024));flat(p.map(q=>C.spot(...q)),4.46,0x3a3c40)}
 // the ground floor on every side
 for(let i=0;i<6;i++){let Q=i===4?W:side(PLAN[i],PLAN[i+1],IN,Y),a=i===4?233.4:0,b=i===4?243.4:Q.l;if(i===5)break;if(i===0)a=max(0,b-13);Q.box(a,b,1.45,3.74,.03,PINK,{type:13});Q.box(a,b,-2.5,1.45,.05,INKY,{type:13})}
 for(let [s,c,t] of [[235.4,INKY,'SATURDAY'],[238.3,tone(0xb93a34),'TIN ROOF'],[239.9,INKY,'>>>']]){W.box(s-.5,s+.5,1.6,2.7,.05,c,{type:13});W.sign(t,s,2.35,.8,.2,WHITE,.065);W.disc(s,1.9,.2,tone(0xd8d2c6),.063)}for(let s of [235.4,238.3,239.9])W.box(s-.24,s+.24,2.95,3.5,.3,INKY)
 W.box(241.1,243.1,-1.2,2.75,.07,0x111316,{type:13});step(241.2,243,.16,s=>W.box(s-.015,s+.015,0,2.7,.1,0x4a4d50));board(W,240.9,243.2,2.85,3.6,.14,INKY,'the Tin Roof',tone(0xd9d6cc))
 {let Q=side(PLAN[3],PLAN[4],IN,Y);board(Q,.1,Q.l-.1,2.8,3.6,.14,INKY,'the Tin Roof',tone(0xd9d6cc));Q.box(.3,.9,1.6,2.7,.06,tone(0xb93a34),{type:13});Q.box(1.3,1.9,1.6,2.7,.06,tone(0x274a9a),{type:13})}
 // the big board, a strip of windows beside it, tall ones above, and the name of the club
 W.box(235.6,243.3,4.62,7.35,.55,tone(0xd9dadb),{type:13});W.sign('Tin Roof',240.6,5.9,4.2,1.3,tone(0x2a4a6e),.565);W.sign('the',238.8,6.85,.8,.4,tone(0x2a4a6e),.565);W.shape([[236.5,4.75],[237.9,4.75],[237.9,6.2],[237.5,7.1],[236.9,7.1],[236.5,6.2]],tone(0x9dbb57),.56);W.box(236.48,237.92,5.3,5.8,.567,tone(0xb93a34),{type:13})
 let blue=(Q,a,b,y0,y1,n)=>panes(Q,a,b,y0,y1,{n,up:2,frame:tone(0xc9cbca),glass:0x35549a});blue(W,233.5,235.5,4.9,6,3)
 for(let i=0;i<6;i++){let Q=i===4?W:side(PLAN[i],PLAN[i+1],IN,Y),a=i===4?233.4:0,b=i===4?243.4:Q.l;if(i===5)break;Q.box(a,b,6.9,7.1,.12,0x2a2c31);Q.box(a,b,TOP-.3,TOP+.1,.18,0x2a2c31);if(b-a<3)blue(Q,a+.3,b-.3,7.5,9.4,2);else for(let s=a+.5;s+2<b;s+=2.55)blue(Q,s,s+1.9,7.5,9.4,2);if(b-a<14&&i!==4&&b-a>2)blue(Q,a+.3,b-.3,4.9,6,2)}
 W.shape([[234.6,TOP+.1],[242.2,TOP+.1],[241.4,TOP+1.5],[235.4,TOP+1.5]],DARK,-.1);W.sign('Stones',238.4,TOP+.65,3.4,.85,tone(0xc23a3a),-.08);W.box(242.5,243.3,7.2,TOP,.7,tone(0xd9a7ad),{type:13,from:.62});W.sign('Stones',242.9,9,3,.5,tone(0xa82c3a),.715,true)
 {let S=side(PLAN[0],PLAN[1],IN,Y),l=S.l;glazed(S,l-11,l-6,.2,3.4,{bay:1.6});for(let s=2;s<l-14;s+=4)S.box(s,s+2.6,.1,2.6,.04,0x2b2d32)}
}}
const SALMON=tone(0xdba48a),MAROON=tone(0x7c3327),PLAN2=[[243.4,-13.7],[256.6,-13.9],[258.2,-15.6],[258.4,-55.2],[243.4,-54.8]],IN2=[250,-30]
blocks.liquor={plan:PLAN2,draw(){
 let W=wall(243.4,256.6,-13.7,-13.9),{Y}=W,TOP=15.4,WALL=tone(0x8f9599),STEEL=0x23272b;shell(PLAN2,-2.5,TOP,WALL,{top:0x9fa6aa});W.box(243.4,256.6,3.6,TOP,.02,WALL,{from:-.3})
 let S=side(PLAN2[2],PLAN2[3],IN2,Y),K=side(PLAN2[1],PLAN2[2],IN2,Y)
 // the canopy, deeper at the corner
 {let line=[[243.4,-10.9],[258.2,-11.2],[260.2,-13.2],[260.3,-20]],p=[...line,[258.3,-20],[258.2,-15.6],[256.6,-13.9],[243.4,-13.7]];band(line,IN2,.05,3.55,4.75,SALMON,{from:-.2,type:13});soffit(p,3.58,MAROON);flat(p.map(q=>C.spot(...q)),4.7,0x9a7466)}
 // Esports Arena, and the windows of the LiquorShop covered with pictures of bottles
 W.box(243.4,247.4,-2.5,3.6,.03,0x1c1e21,{type:13});glazed(W,243.8,246.9,.1,2.6,{bay:1.5,frame:0x33373b});W.sign('ESPORTS ARENA',245.4,3.05,2.8,.3,tone(0xd8392f),.05);W.box(247.4,247.9,-2.5,3.6,.1,0x2a2d31)
 let bottles=(Q,a,b,o)=>{Q.box(a,b,-2.5,.15,o+.02,0x2a2d31,{type:13});Q.box(a,b,.15,.85,o,tone(0xdadde0),{type:13});Q.box(a,b,.85,3.55,o,tone(0x8f6a4c),{type:13});for(let i=0,n=round(abs(b-a)*2);i<n;i++)Q.disc(a+(b-a)*(i+.5)/n,1.3+2*hash(i,a),.3,[tone(0xb98a5a),tone(0x5a4632),tone(0x7f8a4a),tone(0xc26a3a)][i%4],o+.004+i%3*.002)
  for(let s=min(a,b)+.55,i=0;s<max(a,b)-.3;s+=.95,i++){let c=[tone(0x2a1c16),tone(0x7a2f1c),tone(0x3c4a32),tone(0xb07a34)][i%4],h=1.6+.4*hash(i,3);Q.shape([[s-.3,.9],[s+.3,.9],[s+.3,.9+h*.62],[s+.1,.9+h*.78],[s+.1,.9+h],[s-.1,.9+h],[s-.1,.9+h*.78],[s-.3,.9+h*.62]],c,o+.012);Q.box(s-.27,s+.27,1.2,1.75,o+.02,i%3?tone(0xe4ddcc):INK,{type:13})}
  Q.sign('LiquorShop',(a+b)/2,.5,min(1.5,abs(b-a)*.6),.24,tone(0x2a7f86),o+.01)}
 bottles(W,247.9,250,.05);W.box(250,250.9,-2.5,3.55,-.05,tone(0xbfc6c8),{type:13});bottles(W,250.9,256.4,.05);bottles(K,.15,K.l-.1,.05);bottles(S,.2,4,.05);S.box(4,S.l,-2.5,3.55,.03,0x33373c);W.sign('Liquor',251.7,3.3,2,.62,tone(0x35a3a5),.3);W.sign('Shop',253.9,3.3,1.9,.62,tone(0x2a3f86),.3);W.sign('Checkers',254.2,2.88,1,.16,WHITE,.31)
 // four floors of balconies in black steel, blue glass on the corner
 for(let f=0;f<3;f++){let y=5+f*3.45;for(let [Q,a,b] of [[W,243.5,253.6],[S,3.4,S.l-1]]){Q.box(a,b,y+.1,y+2.7,.03,0x3b444b,{type:13});step(a,b,1.7,s=>Q.box(s-.04,s+.04,y+.1,y+2.7,.07,0x7d868b));Q.box(a,b,y-.2,y,1.3,tone(0x6c7276),{from:0});rail(Q,a,b,y,y+1.05,1.28,STEEL,.6);for(let j=1;j<6;j++)Q.box(a,b,y+.1+j*.15,y+.13+j*.15,1.275,STEEL,{from:1.255});step(a+.1,b-.1,3.4,s=>Q.box(s-.07,s+.07,y-.2,y+3.25,1.33,STEEL,{from:1.2}))}
  curtain(W,253.7,256.6,y-.1,y+3.2,{bay:1.45,rows:[y+1.5],glass:0x3c5c86,other:0x6e8fb5,frame:0x4a5056});curtain(K,0,K.l,y-.1,y+3.2,{bay:1.1,rows:[y+1.5],glass:0x3c5c86,other:0x6e8fb5,frame:0x4a5056});curtain(S,0,3.2,y-.1,y+3.2,{bay:1.6,rows:[y+1.5],glass:0x3c5c86,other:0x8a4a5a,frame:0x4a5056})}
 board(W,253.9,256.5,8.5,10.6,.12,WHITE,'HOT YOGA',INK,{share:.7,high:.2});board(K,.1,K.l-.1,8.5,10.6,.12,WHITE,'BODY FITNESS',INK,{share:.7,high:.16});W.box(243.4,256.8,TOP-.2,TOP+.35,.5,0x6d7478,{from:-.3})
}}
}

// ================================================================ Concentrix, s 19 to 83, on the other corner of Protea Road: shops of glass under a thin canopy, a long white wall, and five floors of offices with green glass standing back
// above it, a round bay at both ends
{const TILE=0xb3b5b4,PLAN=[[82.9,60.8],[82.9,15.4],[81.6,13.7],[79.4,12.9],[24.6,13.4],[21.9,14],[19.9,15.6],[18.8,18],[18.9,20.2],[19.6,21.8],[54.3,70],[66.6,60.3]],IN=[55,30]
const HIGH=[[28.6,18.6],[30.3,16],[33,15],[70.6,15],[74,16],[76.8,18.6],[78,22],[78.6,32],[76.4,42],[70,51.5],[60,58.4],[52,60.5],[47,52],[29.4,26.4],[28.3,22.4]]
blocks.concentrix={plan:PLAN,draw(){
 let W=wall(24.6,79.4,13.4,12.9),{Y}=W,B=8.7,n=PLAN.length;shell(PLAN,3.5,B,WHITE,{top:tone(0xd9d9d6),kind:'shell'})
 // ---- the shops: glass from the ground to the canopy, on all the sides that face a street
 for(let i=0;i<n;i++){let Q=side(PLAN[i],PLAN[(i+1)%n],IN,Y),l=Q.l;if(i<1||i>9){Q.box(0,l,-2.5,3.6,0,tone(0xb9bab8),{from:-.3});continue}
  Q.box(0,l,-2.5,.15,.05,tone(0x9da0a0),{from:-.3});rect(Q,0,l,.15,3.55,.03,0x6b655a,13);rect(Q,0,l,3,3.55,.05,0x40474c,13)
  {let k=max(1,round(l/1.9)),w=l/k;for(let j=0;j<k;j++){let a=j*w;for(let [u,v] of [[a+.1,a+.1+w*(j%3?.18:.3)],[a+w-.1-w*(j%4?.14:.26),a+w-.1]])rect(Q,u,v,.2,2.95,.04,j%2?tone(0xd6d0c4):tone(0xcbc5b8));if(j%3===1)rect(Q,a+w*.4,a+w*.72,.3,1.1,.036,tone([0x8a6f52,0x6f7f86,0xb9a78c][j%9/3|0]));if(j%3===2)Q.disc(a+w*.5,2.3,.16,tone(0xf3e6c0),.04)}
   for(let j=0;j<=k;j++)Q.box(j*w-.05,j*w+.05,.15,3.55,.12,tone(0xb6babc));Q.box(0,l,3.45,3.55,.11,tone(0xb6babc));Q.box(0,l,-.15,.27,.11,tone(0xb6babc))}
    // seams between the panels
  if(l>5){for(let y of [5.4,6.7,8])rect(Q,0,l,y,y+.025,.004,TILE);step(0,l,1.9,s=>rect(Q,s-.012,s+.012,4.2,B,.0045,TILE))}Q.box(-.02,l+.02,B,B+.22,.08,WHITE,{from:-.3})}
 band(PLAN.slice(1,10),IN,2.3,4,4.14,tone(0xc3c7c8));band(PLAN.slice(1,10),IN,2.36,3.96,4.18,tone(0xaeb3b5),{from:2.3})
 step(26,78.5,3.1,s=>bar(at(W,s,-.02,5),at(W,s,-2.2,4.2),.05,0xaeb3b5))
  W.box(47.4,57.6,.2,2.9,.09,0x1d2326,{type:13});W.shape([[49,1],[56.6,1.2],[56.2,2.1],[53,2.6],[50,2]],tone(0xb9c2cc),.1);W.box(44.4,46.2,.1,2.6,.13,0x202428,{type:13});W.sign('EXCLUSIVE OFFERS',60,2,2.4,.3,WHITE,.09)
 W.sign('@home',32.2,3.27,2.4,.5,tone(0xe4e6e6),.14);board(W,51,53.8,3.1,3.7,1.4,0x202428,'concentrix',WHITE,{from:1.3});W.sign('GRANNYGOOSE',68,3.27,3.6,.42,tone(0xe4e6e6),.14);{let Q=side(PLAN[7],PLAN[6],IN,Y);Q.box(.1,Q.l-.1,2.9,3.6,.12,0x2a2f33,{type:13});Q.sign('@home',Q.l/2,3.25,1.4,.36,WHITE,.13)}
 // ---- the offices
 let TOP=24.6,ROWS=[10.9,14.3,17.7,21.1];shell(HIGH,B-.3,TOP,WHITE,{top:tone(0xe2e2df)});let m=HIGH.length,F=side(HIGH[2],HIGH[3],IN,Y),f=s=>s-33,l=F.l
 let strip_=(Q,a,b,y,w=1.6)=>{rect(Q,a,b,y,y+1.45,.01,0x8d9391);let n=max(1,round((b-a)/w));for(let i=0;i<n;i++){let u=a+(b-a)*(i+.12)/n,v=a+(b-a)*(i+.88)/n;rect(Q,u,v,y+.04,y+1.4,.016,GREEN_GLASS,13);rect(Q,u,v,y+.82,y+1.4,.02,[tone(0xa9c9b6),tone(0x8fb09f),tone(0xc3d6ca)][i*7%3],13);rect(Q,(u+v)/2-.02,(u+v)/2+.02,y,y+1.4,.024,0xc9cdcb)}}
 for(let y of ROWS){strip_(F,f(44.4),l,y,1.75);panes(F,f(33.5),f(34.6),y,y+1.35,{n:1,up:2,frame:0x4a5452,glass:GREEN_GLASS})}
 for(let y of [9.6,13.2,16.6,20,23.4])for(let i=0;i<m;i++){let Q=side(HIGH[i],HIGH[(i+1)%m],IN,Y);rect(Q,0,Q.l,y,y+.03,.005,TILE)}
 // the balconies let into the front
 F.box(f(36.6),f(43.8),13.9,22.9,.012,tone(0x9fa3a3),{from:0});for(let y of [10.9,...ROWS.slice(1)]){strip_(F,f(36.9),f(43.5),y,2.1);if(y>11)F.box(f(36.6),f(43.8),y-.45,y-.1,.1,WHITE);}for(let s of [39,41.3])F.box(f(s)-.1,f(s)+.1,13.9,22.9,.12,WHITE);for(let y of [15.1,18.5,21.9])F.box(f(36.6),f(43.8),y,y+.05,.14,0xc9cdcb,{from:.1})
 F.box(f(36.2),f(44.2),22.9,23.1,.12,WHITE);F.sign('concentrix',f(37.5),23.7,7.4,.85,tone(0x5b5f86),.06);F.box(0,l,B,9.4,.25,tone(0xb9bcbc),{from:0})
 // both round bays and the sides
 for(let i=0;i<m;i++){if(i===2)continue;let Q=side(HIGH[i],HIGH[(i+1)%m],IN,Y),q=Q.l,round_=i<2||i>2&&i<6||i>12;for(let y of ROWS){if(round_)strip_(Q,.1,q-.1,y,1.2);else strip_(Q,.6,q-.6,y,2);if(round_){Q.box(0,q,y-.6,y-.05,.22,WHITE);Q.box(0,q,y+1.45,y+1.7,.22,WHITE)}}}
 // the drum at the north end: rings of white with green glass between them
 {let c=[28.8,18.4],R=2.9,p=i=>{let t=-2.3+i*.36;return [c[0]+R*sin(t)*.98,c[1]-R*cos(t)]};for(let i=0;i<9;i++){let Q=side(p(i),p(i+1),c,Y),l=Q.l;Q.box(-.02,l+.02,B-.3,TOP-.8,0,0x5b7a70,{type:13,from:-.1,kind:'shell'});for(let y of [B-.3,...ROWS.map(y=>y+1.5),TOP-1.2]){let h=y===B-.3?ROWS[0]-B+.3:y===TOP-1.2?.8:1.9;Q.box(-.03,l+.03,y,y+h,.16,WHITE,{from:-.1})}for(let y of ROWS)Q.box(l/2-.03,l/2+.03,y,y+1.5,.05,0xc9cdcb)}flat(Array.from({length:10},(_,i)=>C.spot(...p(i))),TOP-.5,WHITE)}
 F.box(-.5,-.2,B,TOP-.6,.02,tone(0x8f9696),{from:-.3})
 // plant on the roof, and the dark roof beside the glass
 {let p=[[62,22.5],[76,22.5],[77,33],[74,44],[66,44],[61,38]];flat(p.map(q=>C.spot(...q)),TOP+.04,0x3a3f44);shell([[40,38],[50,34],[54,40],[45,46]],TOP,TOP+2,PALE)}
}}
}

// ================================================================ 44 on Main, s 104 to 119: two small storeys of shops under a deep fascia of ribbed metal
{const PLAN=[[104.7,10.2],[104.7,34],[118.6,34.2],[117.9,10.4]],IN=[111,20]
blocks.main44={plan:PLAN,draw(){
 let W=wall(104.7,117.9,10.2,10.4),{Y}=W,RIB=tone(0xb4b7ba),TOP=9;shell(PLAN,-2.5,6.8,tone(0xb0b0ac),{top:null,skip:[3]});shell([[104.4,9.4],[104.4,34],[118.7,34.2],[118.2,9.6]],6.6,TOP,RIB,{type:13,top:tone(0xdcdcd8)})
 let V=side([118.2,9.6],[104.4,9.4],IN,Y),l=V.l;lines(V,0,l,6.65,TOP,.006,0x93979b,.46,.12);soffit([[104.4,9.4],[118.2,9.6],[118.2,11],[104.4,11]],6.6,0x54585b);V.sign('44',l-1.7,8.2,1.5,.95,tone(0x4a72a8),.04);V.sign('on',l-2.9,7.35,.5,.3,0x3a4a5e,.04);V.sign('MAIN',l-1.55,7.35,1.9,.55,0x3a4a5e,.04)
 {let S=side([104.4,34],[104.4,9.4],IN,Y);lines(S,0,S.l,6.65,TOP,.006,0x93979b,.46,.12)}
 W.box(104.7,117.9,-2.5,6.65,-.6,0x2c3135,{type:13,from:-.9});W.box(104.7,117.9,4.85,5.05,.25,0x3a3f43,{from:-.7});for(let s=105;s<117.5;s+=1.6)panes(W,s,s+1.45,5.15,6.5,{n:2,out:-.55,frame:0x6b7175});for(let s of [104.9,108,111.6,115.2,117.7])W.box(s-.2,s+.2,-2.5,6.6,0,tone(0xa6a7a4),{from:-.7})
 let ORANGE=tone(0xe08550);for(let [a,b,t,c,i] of [[117.5,115.4,'LAPTOP SCREEN',ORANGE,tone(0xb52a2a)],[115,113.3,'MAC REPAIRS',ORANGE,tone(0xb52a2a)],[113.2,111.8,'PHONES',tone(0xd9733e),WHITE],[111.4,108.2,'CLAREMONT MINI MARKET',0x202326,WHITE],[107.8,105.1,'44 MAIN',tone(0x27508f),WHITE]]){let [p,q]=[min(a,b),max(a,b)];board(W,p,q,3.5,4.8,.1,c,t,i,{from:-.6,high:.3});W.shop(p,q,.1,3.5,c===ORANGE?0x3a3a3a:INK,{bay:max(1.2,(q-p)/2),out:-.4,door:0});W.box(p,q,-.4,.12,-.35,0x4a4e51,{from:-.6})}
 for(let [s,c] of [[112.4,tone(0xd9a23e)],[110.8,tone(0x4ab0d0)],[109,tone(0xa6c84a)],[106.2,tone(0x27508f)]])W.box(s-.4,s+.4,.4,2.2,-.34,c,{type:13,from:-.4})
}}
}

// ================================================================ Private Client Holdings, s 121 to 133: a dark blue gable with white edges and white windows, glass in its point
{const BLUE=tone(0x2f3f66),PLAN=[[132.8,60.1],[131.9,12.2],[121.2,12.4],[122.7,60.3]],IN=[127,30]
blocks.privateClient={plan:PLAN,draw(){
 let W=wall(121.2,131.9,12.4,12.2),{Y}=W,E=12.6,PEAK=15.6,M=126.5;shell(PLAN,-2.5,E,BLUE,{top:null})
 // the roof runs back from the road, white iron on both slopes
 {let L=W.l/2,D=47.6;for(let s of [-1,1]){let n=[W.f.ux*s*3,L,W.f.uz*s*3];face('shell',[at3(W.f,s*(L+.25),-.35,E-.15),at3(W.f,s*(L+.25),D,E-.15),at3(W.f,0,D,PEAK),at3(W.f,0,-.35,PEAK)],n,tone(0xd4d7d8),21);face('trim',[at3(W.f,s*(L+.25),-.35,E-.25),at3(W.f,s*(L+.25),D,E-.25),at3(W.f,0,D,PEAK-.1),at3(W.f,0,-.35,PEAK-.1)],n.map(v=>-v),WHITE)}
  let b=side([132.8,60.1],[122.7,60.3],IN,Y);b.shape([[0,E],[b.l,E],[b.l/2,PEAK]],BLUE,0)}
 W.shape([[121.2,E],[131.9,E],[M,PEAK-.1]],BLUE,0);stroke(W,[[120.9,E-.25],[M,PEAK],[132.2,E-.25]],.34,WHITE,.36);W.box(121.2,131.9,E-.2,E+.05,.12,WHITE);W.shape([[124.4,E+.1],[128.6,E+.1],[M,PEAK-1]],0x6d8ba8,.03,13);for(let s of [125.4,126.5,127.6])W.box(s-.05,s+.05,E+.1,PEAK-1.1-abs(s-M)*1.1,.07,WHITE);W.box(124.9,128.1,E+.75,E+.83,.07,WHITE)
 for(let y of [5.1,8.8])for(let s of [122.7,124.6,128.5,130.4]){W.box(s-.68,s+.68,y-.12,y+2.02,.06,WHITE);panes(W,s-.56,s+.56,y,y+1.9,{n:2,up:2,out:.065,frame:WHITE,glass:0x6f8398,rim:.05})}
 // the tall windows in the middle, a glass box on top of them
 for(let [y,h] of [[4.5,2.7],[8.2,2.8]]){W.box(M-.85,M+.85,y-.12,y+h+.12,.07,WHITE);panes(W,M-.72,M+.72,y,y+h,{n:2,up:2,out:.075,frame:0x2a3444,glass:0x1f2a38})}W.box(M-1.1,M+1.1,11.3,13.2,.5,0x8fa9c0,{type:13,from:0});for(let s of [-1.1,-.36,.36,1.04])W.box(M+s,M+s+.06,11.3,13.2,.55,WHITE,{from:.4});for(let y of [11.3,12.2,13.14])W.box(M-1.1,M+1.1,y,y+.06,.55,WHITE,{from:.4})
 W.sign('PRIVATE CLIENT',125.9,7.72,4.3,.4,WHITE,.05);W.sign('HOLDINGS',127.1,7.32,1.9,.26,WHITE,.05);W.shape(oval(129,7.6,.55,.42,12,-1.2,PI),WHITE,.045);W.shape(oval(128.95,7.5,.36,.27,12,-1.2,PI),BLUE,.05)
 // the shops, with a door between them
 W.box(121.2,131.9,-2.5,.35,.08,tone(0x26304c));for(let [a,b] of [[121.6,125.2],[128,131.5]]){W.box(a-.1,b+.1,.35,3.2,.05,WHITE);W.shop(a,b,.45,3.1,INK,{bay:1.8,out:.055});W.box((a+b)/2-.05,(a+b)/2+.05,.4,3.1,.12,WHITE)}W.box(121.6,125.2,2.6,3.1,.1,tone(0xa82a46),{type:13});for(let s of [122.2,123.4,124.6])W.disc(s,2.85,.14,WHITE,.11)
 W.box(M-.95,M+.95,-.5,3.2,.05,WHITE);W.box(M-.8,M+.8,-.4,3.05,.06,0x222a33,{type:13});step(M-.75,M+.75,.19,s=>W.box(s-.015,s+.015,0,3,.1,WHITE))
 {let S=side(PLAN[2],PLAN[3],IN,Y),Z=side(PLAN[0],PLAN[1],IN,Y);for(let Q of [S,Z])for(let s=3;s<Q.l-2;s+=4.4)for(let y of [5.1,8.8]){Q.box(s-.68,s+.68,y-.12,y+1.7,.06,WHITE);panes(Q,s-.56,s+.56,y,y+1.6,{n:2,up:2,out:.065,frame:WHITE,glass:0x6f8398})}}
}}
}

// ================================================================ Van Ryn House, s 136 to 152: white, with a stepped parapet between low piers, a deep white canopy and shops full of posters
{const PLAN=[[150.2,28.7],[151.4,7.7],[136.7,7.7],[137.1,28.7]],IN=[144,18],CREAM=tone(0xe2dfd8)
blocks.vanRyn={plan:PLAN,draw(){
 let W=wall(136.7,151.4,7.7),{Y}=W,TOP=9.4;shell(PLAN,-2.5,TOP-.6,CREAM,{top:tone(0xdad9d5)});W.box(136.7,151.4,3.4,TOP,0,CREAM,{from:-.35,kind:'shell'});W.shape([[139.9,TOP],[148.1,TOP],[148.1,TOP+.4],[147.2,TOP+.4],[147.2,TOP+.85],[146.2,TOP+.85],[146.2,TOP+1.25],[141.8,TOP+1.25],[141.8,TOP+.85],[140.8,TOP+.85],[140.8,TOP+.4],[139.9,TOP+.4]],CREAM,.02);W.shape([[139.9,TOP],[148.1,TOP],[146.2,TOP+1.25],[141.8,TOP+1.25]].reverse(),CREAM,-.3)
 for(let s of [136.95,140.1,147.9,151.15])W.box(s-.22,s+.22,3.4,TOP+(s>138&&s<150?.95:.35),.22,CREAM);for(let [a,b] of [[137.3,139.8],[148.2,150.8]]){W.box(a+.3,b-.3,8.2,9,.05,CREAM);W.box(a+.9,b-.9,8.35,8.8,.055,0x3a4046,{type:13});rect(W,a+.2,b-.2,8.05,8.09,.004,0xb1aea6)}W.sign('VAN RYN HOUSE',144,TOP+.1,5.2,.55,tone(0xb0aca2),.03);W.box(136.7,151.4,7.5,7.62,.1,CREAM)
 for(let s of [138.5,141.6,144.3,147,149.7]){W.box(s-.6,s+.6,5.35,6.75,.04,CREAM);panes(W,s-.5,s+.5,5.45,6.65,{n:3,out:.045,frame:0xd2d0ca})}
 // the canopy, and the boards on it
 W.box(136.2,151.6,3.7,4.35,1.6,CREAM,{from:0});W.box(136.3,151.5,3.66,3.7,1.5,tone(0x9a978f),{from:0});let P=tone(0x3f3a8c),BL=tone(0x2c4aa0);board(W,141.8,148,4.25,5.35,1.68,P,"Ocean's 2 Fisheries",WHITE,{from:1.56,high:.36});board(W,149,151.4,3.75,5.1,1.68,P,'FISHERIES',WHITE,{from:1.56,high:.3});board(W,137.2,141,3.8,4.9,1.68,tone(0xc8cbd6),"Shameema's Halaal",BL,{from:1.56,high:.3})
 // the shops
 W.box(136.7,151.4,-2.5,.3,.05,CREAM,{from:-.3});W.box(136.7,151.4,3,3.7,.02,CREAM,{from:-.3});for(let s of [136.95,140.1,144.2,148.4,151.15])W.box(s-.25,s+.25,-2.5,3.7,.12,CREAM,{from:-.3})
 for(let [a,b] of [[137.2,139.85],[140.35,143.95],[144.45,148.15],[148.65,150.9]])glazed(W,a,b,.3,3,{bay:1.25,frame:0xd2d0ca,out:-.05,door:a>140&&a<141?0:99});for(let [s,y,w,h,g] of [[149.7,1,1.3,1.5,P],[146.6,.8,1.5,1.7,P],[144.9,.9,.7,1.5,BL],[138.6,.8,1.4,1.6,BL],[141,1,1,1.4,P]])W.picture(s-w/2,s+w/2,y,y+h,[g,tone(0xd9b56a),tone(0xc95a3a),WHITE,tone(0xe0c04a)],.02)
 {let S=side(PLAN[0],PLAN[1],IN,Y);for(let [a,g,t] of [[S.l-2.2,BL,'FISH & CHIPS'],[S.l-4.4,P,'HALAAL']]){S.picture(a,a+1.8,.6,3,[g,tone(0xd9b56a),tone(0xc95a3a),WHITE],.05);S.sign(t,a+.9,2.7,1.5,.26,WHITE,.09)}S.box(S.l-1.5,S.l-.3,4.6,6.6,.06,WHITE,{type:13})}
 {let S=side(PLAN[2],PLAN[3],IN,Y);for(let s=3;s<S.l-1;s+=4)panes(S,s,s+1.2,5.2,6.5,{n:2,frame:0xd2d0ca})}
}}
}

// ================================================================ s 151 to 179: bands of concrete with strips of windows between them, the upper one deep in the shade; a nursery school, a shop for phones and ACE below
{const PLAN=[[151.2,10.1],[149.8,33.7],[179.8,33.9],[178.9,9.9]],IN=[165,20],LIGHT=tone(0xc9c5bc)
blocks.concrete={plan:PLAN,draw(){
 let W=wall(151.2,178.9,10.1,9.9),{Y}=W,TOP=11.4;shell(PLAN,-2.5,TOP-.4,CONCRETE,{top:tone(0xdeddda),skip:[3]})
 let S=side(PLAN[1],PLAN[0],IN,Y),N=side(PLAN[2],PLAN[3],IN,Y),faces=[[W,151.2,178.9],[S,0,S.l],[N,0,N.l]]
 for(let [Q,a,b] of faces){let road=Q===W;Q.box(a,b,-2.5,3,road?-.05:0,tone(0x8d8b85),{from:-.4,kind:'shell'});Q.box(a,b,3,4.35,.12,tone(0x55585c),{from:-.4});Q.box(a,b,4.35,5.3,-.05,tone(0x2f363a),{type:13,from:-.3});Q.box(a,b,5.3,7.15,.25,LIGHT,{from:-.4,kind:'shell'});Q.box(a,b,7.15,9.1,-.9,0x262d32,{type:13,from:-1.2})
  face('trim',[at(Q,a,.9,7.16),at(Q,b,.9,7.16),at(Q,b,-.25,7.16),at(Q,a,-.25,7.16)],[0,1,0],LIGHT);Q.box(a,b,9.1,TOP,.75,LIGHT,{from:-1});face('trim',[at(Q,a,1,9.1),at(Q,b,1,9.1),at(Q,b,-.75,9.1),at(Q,a,-.75,9.1)],[0,-1,0],tone(0x7f7768))
  for(let s=a+.2;s+1.2<b;s+=1.5){panes(Q,s,s+1.4,4.4,5.25,{n:2,out:-.04,frame:0x8d9193,glass:[0x8d9a9c,0x55636a,0xa9b0ae][round(s)%3]});rect(Q,s,s+1.38,7.25,8.95,-.89,[0x36424a,0x4d5b62,0x2c363c][round(s)%3],13)}step(a+.1,b-.1,3.05,s=>{rect(Q,s-.015,s+.015,5.32,7.13,.255,0x98948a);rect(Q,s-.015,s+.015,9.12,TOP,.755,0x98948a);rect(Q,s-.015,s+.015,3,4.35,.125,0x43464a);Q.box(s-.1,s+.1,7.15,9.1,-.6,tone(0x8f8b82),{from:-.9})})}
 // the ground floor from the south: phones, the nursery school with drawings on its wall, ACE
 let WH=tone(0xdddcd8);board(W,174.6,178.6,3.15,4.2,.2,tone(0xd98a52),'COPY PAPER',0x2a2d30,{high:.4});glazed(W,174.2,178.6,.1,2.8,{bay:1.4,frame:0x6d7376});board(W,170.8,173.9,3.1,4.2,.2,WH,'vodacom',tone(0xc22630),{high:.4});glazed(W,170.6,173.8,.1,2.8,{bay:1.5,frame:0xc9cdcd,door:0})
 W.box(160.6,170.2,-.2,2.9,.03,WH);W.box(160.6,170.2,.05,.4,.045,tone(0x3a4a9a),{type:13});for(let i=0;i<30;i++){let s=161+hash(i,1)*8.8,y=.7+hash(i,2)*1.7;if(s>164.4&&s<166.6)continue;W.disc(s,y,.13+.14*hash(i,4),[tone(0xe0a53a),tone(0xd8574a),tone(0x5a9fd0),tone(0x7ab55a),tone(0xc07ab8)][i%5],.04+i%4*.002)}board(W,164.6,168.4,3.1,4.25,.22,tone(0xe0bd52),'EDUCARE',tone(0x7a3a8a),{high:.4});W.box(164.5,166.5,0,2.8,.06,0x54595c,{type:13});step(164.5,166.5,.15,s=>W.box(s-.015,s+.015,0,2.75,.09,WH))
 for(let s of [158.6,160.2])W.box(s-.5,s+.5,-.4,2.5,.03,0x3a3f43,{type:13});glazed(W,152.6,157.2,.1,2.7,{bay:.75,frame:0xb9b7b0});W.box(152,157.9,2.7,3,.06,0x3a3d40);let ace=(Q,s,y,r)=>{Q.shape([[s,y-r],[s+r*.7,y],[s,y+r],[s-r*.7,y]],tone(0xb23a34),.24);Q.sign('ACE',s,y,r*.8,r*.4,WHITE,.25)};W.box(154.2,155.8,3.05,4.6,.2,WH,{type:13});ace(W,155,3.82,.6);W.box(157.9,158.5,1.2,2.6,.08,WH,{type:13});W.sign('ACE',158.2,1.6,.4,.18,INK,.09)
}}
}

// ================================================================ s 183 to 211: a white frame of concrete with slanting blades in front of dark windows over an open floor with a supermarket, a gym behind a box of glass, and a roller door
{const PLAN=[[183,14.4],[186.3,95],[202.4,98.5],[200.4,42.2],[211.8,41.9],[210.6,14.1],[208.7,12.1],[199.2,12.2],[199.2,14.6]],IN=[197,30]
blocks.blades={plan:PLAN,draw(){
 let W=wall(183,210.6,12.2),{Y}=W,TOP=11.8,SOFT=tone(0xcfcdc8);shell(PLAN,-2.5,9,WHITE,{top:tone(0xd4d3cf),skip:[6,7,8]})
 // ---- the frame
 W.box(183.4,199.1,9.9,TOP,.05,WHITE,{from:-2.5,kind:'shell'});flat([[183.4,12.2],[199.1,12.2],[199.1,40],[183.4,40]].map(p=>C.spot(...p)),TOP-.1,tone(0xd4d3cf));W.box(183.4,199.1,6.2,7,.05,WHITE,{from:-1});W.box(183.4,199.1,7,9.9,-.7,0x23292d,{type:13,from:-1});for(let i=0;i<17;i++){let s=183.9+i*.92;W.shape([[s,7],[s+.16,7],[s+.55,9.9],[s+.39,9.9]],i%5===2?WHITE:SOFT,-.15);if(i%2)panes(W,s,s+.8,7.9,9.5,{n:1,out:-.69,glass:0x4d5b64})}
 W.box(183.4,199.1,5,6.2,-.5,tone(0x596066),{type:13,from:-.8});step(184,198.6,2.9,s=>W.box(s-.18,s+.18,5,6.2,.02,WHITE,{from:-.7}));W.box(184.3,199.6,4.35,5,1.3,SOFT,{from:-2.4});W.box(184.35,199.55,4.3,4.35,1.2,tone(0x8f8d88),{from:-2.4});for(let s of [184.9,199])W.box(s-.2,s+.2,-1.5,4.4,-.1,WHITE,{from:-.5})
 {let K=side([183.4,40],[183.4,12.2],IN,Y);K.box(0,K.l,9,TOP,0,WHITE,{from:-.4});K.box(0,K.l-2.4,-2.5,9,.03,SOFT,{from:-.4})}
 // the supermarket under it, with boards in red
 let R=side([199.2,14.6],[183,14.4],IN,Y),r=s=>199.2-s,COLA=tone(0xb9282c);R.box(0,R.l,-2.5,4.35,0,0x24282b,{type:13,from:-.3});glazed(R,r(195.4),r(187.4),.1,3.2,{bay:1.6,frame:COLA,door:0});R.box(r(195.4),r(187.2),3.2,4.1,.25,COLA,{type:13});for(let s of [194.4,191.6,188.6])R.sign('Coca-Cola',r(s),3.65,2,.5,WHITE,.265);R.picture(r(187),r(185.3),.3,3.4,[COLA,tone(0xe0c04a),WHITE,tone(0x7a2a1c),tone(0xd9733e)],.05);R.box(r(198.9),r(196.3),0,4,.05,tone(0x9aa39a));panes(R,r(198.6),r(196.6),.05,3,{n:2,up:2,out:.06});for(let s of [187,191.2,195.7])W.box(s-.14,s+.14,-1.5,4.35,-.1,WHITE,{from:-.38})
 // ---- the gym
 W.box(199.2,207.4,4.4,9.9,0,WHITE,{from:-.5,kind:'shell'});W.box(199.2,208.7,-2.5,4.4,-.05,0x33373a,{type:13,from:-.5});curtain(W,200.1,206.7,4.85,7.9,{bay:1.1,rows:[6.4],out:.03,glass:0x4b5a55,other:0x6a7a74,frame:0x23282b});W.box(199.2,207.4,4.4,4.85,.2,SOFT);glazed(W,199.9,206.6,.15,3.2,{bay:2.2,frame:0x1c1f22,door:0});W.box(199.6,206.9,3.25,3.8,.12,0x24272a,{type:13});W.sign('LIFTING LIFESTYLE',203.3,3.52,6,.36,tone(0xc8453a),.13);W.disc(201,1.8,.55,tone(0xb0a99c),.1);W.disc(201,1.8,.42,0x2a2d30,.105)
 W.box(207.4,208.7,4.4,9.9,0,WHITE,{from:-.5,kind:'shell'})
 {let D=side([208.7,12.1],[210.6,14.1],IN,Y),E=side([210.6,14.1],[211.8,41.9],IN,Y);D.box(0,D.l,-2.5,9.9,0,WHITE,{from:-.3});E.box(0,E.l,-2.5,9.6,0,WHITE,{from:-.3});E.box(.8,4.6,-.6,3.5,.03,tone(0xa9acab),{type:13});for(let y=.2;y<3.5;y+=.22)rect(E,.8,4.6,y,y+.03,.034,0x7d8182);E.box(1.4,4,5,6.6,.06,tone(0xd2d1cd));E.disc(2.7,5.8,.5,tone(0x8a5a50),.065);E.disc(2.7,5.8,.4,tone(0xd2d1cd),.07);E.sign('GYM',2.7,5.8,.6,.22,tone(0x8a5a50),.075)}
}}
}

// ================================================================ s 214 to 230: a white box with three small windows, a band of metal and dark shop windows
{const PLAN=[[224.4,101.4],[229.8,101.6],[229.5,12.1],[216.1,12.2],[214.2,14.3],[215.4,54.6],[200.9,55.6],[202.4,98.5],[212,100.2]],IN=[222,30]
blocks.whiteBox={plan:PLAN,draw(){
 let W=wall(216.1,229.5,12.2,12.1),{Y}=W,TOP=12,METAL=tone(0xc3c6c8);shell(PLAN,-2.5,TOP,WHITE,{top:tone(0x6b6f72)});let D=side(PLAN[3],PLAN[4],IN,Y)
 for(let s of [218.2,223.4,225.8]){panes(W,s-.72,s+.72,8.6,9.4,{n:3,frame:0x33393d});W.box(s-.76,s+.76,8.52,8.6,.06,PALE)}W.box(216.1,229.4,TOP+.5,TOP+.54,-.3,0xc9cdcd,{from:-.34});step(216.4,229.2,2,s=>W.box(s-.02,s+.02,TOP,TOP+.5,-.3,0xc9cdcd,{from:-.34}))
 for(let [Q,a,b] of [[W,216.1,229.5],[D,0,D.l]]){Q.box(a,b,-2.5,3.8,.02,0x33383c,{type:13});Q.box(a-.02,b+.02,3.8,4.75,.35,METAL,{type:13});step(a,b,1.2,s=>rect(Q,s-.012,s+.012,3.8,4.75,.355,0x8b9093));Q.box(a,b,4.75,4.85,.42,WHITE)}
 for(let [a,b] of [[217.4,220.3],[221.2,224.2],[224.5,227.5]]){W.box(a,b,.35,3.6,.05,0x4c5a60,{type:13});for(let s of [a,(a+b)/2,b])W.box(s-.06,s+.06,.3,3.7,.1,0x23282b);rect(W,a+.1,(a+b)/2-.1,.4,3.5,.055,0x6f8084,13)}W.box(228,228.9,.1,1.4,.12,tone(0xc9cbc8));W.box(220.5,221,2,2.5,.09,tone(0x5a7aa0),{type:13});glazed(D,.4,D.l-.3,.3,3.6,{bay:1.1,frame:0x23282b})
}}
}

// ================================================================ Claremont Central, s 230 to 253: an old white shop of 1902 with a balcony of cast iron, full of wedding dresses; a white tower behind it; glass and a frame of steel with
// the name on it at the corner of Cavendish Square
{const PLAN=[[230.6,48.8],[252.6,49],[252.8,16],[249.8,15.4],[245.6,12.6],[244.6,12.2],[231.4,12.2],[230.6,13.4]],IN=[241,25],BLACK=0x1e2124
blocks.central={plan:PLAN,draw(){
 let W=wall(230.6,244.6,12.2),{Y}=W,TOP=27.4,TRIM=tone(0xdcdbd7),STEEL=tone(0x5a5a58)
 shell([[232,48.8],[244.6,48.9],[244.6,12.6],[232,12.6]],-2.5,TOP,WHITE,{top:tone(0x55595c)})
 // ---- the tower: four windows on each floor, two boxes of red glass
 for(let i=0;i<4;i++)for(let s of [243.4,240.2,236.8,233.5]){let y=13.7+i*3.42;if(i===0&&s===240.2||i===2&&s===236.8){let c=tone(0x8a3b39);W.box(s-.65,s+.65,y-.2,y+1.3,.75,c,{type:13,from:-.4});rect(W,s-.5,s+.5,y-.05,y+1.15,.76,tone(0x6a2a2c),13);continue}W.box(s-.62,s+.62,y-.08,y+1.28,-.34,PALE,{from:-.41});panes(W,s-.55,s+.55,y,y+1.2,{n:2,out:-.33,frame:0x3a4045})}
 W.sign('STANLIB',235.4,26,4.5,.95,0x3a3d40,-.3);{let S=side([244.6,12.6],[244.6,48.9],[240,25],Y);S.box(0,S.l,-2.5,TOP,.01,WHITE)}
 // the strip of grey glass beside it
 {let G=side([232,13.4],[230.6,13.4],IN,Y);curtain(G,0,1.4,-.5,TOP-.4,{bay:.7,rows:[3.4,6.8,10.2,13.6,17,20.4,23.8],glass:0x7d888d,other:0x99a3a6,frame:0x5b6367});let S=side([230.6,13.4],[230.6,48.8],IN,Y);S.box(0,S.l,-2.5,TOP-.4,0,PALE,{from:-.4,kind:'shell'});for(let y=5;y<25;y+=3.4)for(let s=3;s<S.l-3;s+=4)panes(S,s,s+1.6,y,y+1.3,{n:2});flat([[230.6,13.4],[232,13.4],[232,48.8],[230.6,48.8]].map(p=>C.spot(...p)),TOP-.4,0x55595c)}
 // ---- the old shop
 let a0=231.4,b0=244.6;W.box(a0,b0,-2.5,11,0,WHITE,{from:-.42,kind:'shell'});W.box(a0-.1,b0+.1,9.75,9.95,.22,TRIM);W.box(a0-.2,b0+.2,9.95,10.2,.48,TRIM);W.box(a0-.1,b0+.1,9.05,9.15,.1,TRIM);{let p=[[a0,11],[a0,11.3],[232.6,11.3],[233.1,11.45],[233.8,11.5],...Array.from({length:9},(_,i)=>{let t=PI*(1-(i+1)/10);return [236.9+2.9*cos(t),11.5+1.75*sin(t)]}),[240,11.5],[240.7,11.45],[241.2,11.3],[b0,11.3],[b0,11]];W.shape(p,WHITE,.02);W.shape(p,WHITE,-.02);stroke(W,p.slice(1,-1),.2,TRIM,.06)}
 W.sign('1902',236.9,12,1.2,.4,tone(0xb9b7b1),.04);for(let s of [a0+.3,b0-.3]){let [x,,z]=at(W,s,.15,0);turned('trim',x,z,[[.2,11.3],[.2,11.6],[.34,11.9],[.3,12.3],[.08,12.6]],8,TRIM)}
 let tall=(s,w,c)=>{W.box(s-w/2-.14,s+w/2+.14,5.1,8.6,.08,TRIM);W.box(s-w/2-.25,s+w/2+.25,8.6,8.75,.2,TRIM);panes(W,s-w/2,s+w/2,5.15,8.4,{n:2,up:3,out:.085,frame:c||0x33393c,glass:0x3b464c,rim:.07})};for(let s of [242.7,240.8,235,232.9])tall(s,1.05);tall(238,1.5);rect(W,237.55,238.4,6.5,7.9,.1,WHITE);for(let s of [244,239.4,236.4,234,231.9])W.box(s-.07,s+.07,7,7.5,.25,BLACK)
 // the balcony on slim columns, with cast iron under its edge
 let O=3.1;W.box(a0-.3,b0+.3,4.55,4.75,O,tone(0xb8b8b4),{from:0});W.box(a0-.3,b0+.3,4.4,4.6,O+.05,BLACK,{from:O-.12});W.box(a0-.3,b0+.3,4.5,4.55,O-.1,tone(0x9a9a95),{from:0});rail(W,a0-.2,b0+.2,4.75,5.95,O-.05,BLACK,.16);for(let s of [a0-.2,b0+.2])for(let i=0;i<20;i++)W.box(s-.015,s+.015,4.75,5.95,i*O/20+.02,BLACK,{from:i*O/20});for(let s of [a0-.2,b0+.2])W.box(s-.03,s+.03,5.9,5.95,O,BLACK,{from:0})
 for(let i=0;i<5;i++){let s=a0+.1+(b0-a0-.2)*i/4;W.column(s,O-.15,4.45,.06,BLACK,{foot:BLACK,footHigh:.7});for(let k of [-1,1])if(s+k*.6>a0-.3&&s+k*.6<b0+.3){stroke(W,[[s,3.4],[s+k*.3,3.6],[s+k*.55,3.95],[s+k*.65,4.4]],.07,BLACK,O-.12);stroke(W,oval(s+k*.28,4.05,.16,.16,8),.04,BLACK,O-.11)}}step(a0,b0,.32,s=>W.box(s-.09,s+.09,4.18,4.42,O-.1,BLACK,{from:O-.12}))
 // wedding dresses in the windows
 W.box(a0,b0,-2.5,.45,.06,TRIM);W.box(a0,b0,3.7,4.4,.04,TRIM);let doors=[[231.7,233.3],[233.8,236.2],[237.9,240.4],[240.9,244.3]];for(let [a,b] of doors){W.box(a,b,.45,3.7,.02,0x2f3032,{type:13});W.box(a-.08,b+.08,3.55,3.7,.07,TRIM);for(let s=a+.4,i=0;s<b-.25;s+=.72,i++){let c=[tone(0xe6e2dc),tone(0xd9d2c8),tone(0xefece6)][i%3];W.shape([[s-.34,.5],[s+.34,.5],[s+.1,1.75],[s+.16,2.2],[s+.05,2.4],[s-.05,2.4],[s-.16,2.2],[s-.1,1.75]],c,.03+i%2*.004)}}
 for(let s of [a0+.1,233.55,236.45,237.65,240.65,b0-.1])W.box(s-.2,s+.2,-.5,4.4,.1,TRIM);W.box(236.7,237.4,0,3.6,.03,0x3a3f42,{type:13});W.shape(oval(237.05,3.9,.95,.3),tone(0x7a2a4a),.12);W.sign('Bridal',237.05,3.9,1.1,.24,tone(0xe7d9c0),.13)
 // ---- the glass at the corner
 let Q=side([245.6,12.6],[249.8,15.4],IN,Y),R=side([249.8,15.4],[252.8,16],IN,Y),S=side([252.8,16],[252.6,49],IN,Y),K=side([244.6,12.6],[245.6,12.6],IN,Y),H=26.6
 for(let [P,l] of [[Q,Q.l],[R,R.l],[S,S.l],[K,K.l]]){curtain(P,0,l,.1,H,{bay:P===S?2.4:1.25,rows:[3.6,7.2,10.8,14.4,18,21.6,25],glass:0x39454b,other:0x5b6c74,frame:0x2a3034});for(let y=3.4;y<H;y+=3.6)P.box(-.1,l+.1,y,y+.35,P===K?.1:.55,0x3a3f42,{from:-.2});P.box(0,l,-2.5,.1,.05,0x3a3f42)}
 flat([[244.6,12.6],[245.6,12.6],[249.8,15.4],[252.8,16],[252.6,49],[244.6,49]].map(p=>C.spot(...p)),H,0x4b4f52);{let p=[[244.6,11.6],[246.2,11.6],[250.2,14.2],[254,14.8],[254,49],[244.6,49]];shell(p,H+.2,H+.5,0x3a3f42)};Q.sign('CAVENDISH',2.6,2.9,2,.34,tone(0x3f9a5a),.1)
 // the frame of steel with the name on it, on four legs that stand on the pavement
 let legs=[[247.4,9.2],[252.6,9.6],[247.6,12.2],[252.8,13]],G=legs.map(p=>C.spot(...p)),P=(i,y)=>[G[i][0],Y+y,G[i][1]],HI=25;for(let i=0;i<4;i++){bar(P(i,-.6),P(i,HI),.24,STEEL);stop_(...G[i],.2)}for(let y=4.4;y<=HI;y+=3.4)for(let [i,j] of [[0,1],[1,3],[3,2],[2,0]])bar(P(i,y),P(j,y),.16,STEEL);for(let y=4.4;y+3.4<=HI;y+=6.8)bar(P(1,y),P(3,y+3.4),.1,STEEL)
 {let V=side([252.6,9.55],[247.4,9.15],[250,14],Y),m=V.l*.52;for(let s of [m-.95,m+.95])V.box(s-.06,s+.06,3.6,HI,.1,STEEL,{from:-.05});for(let y=4;y<HI;y+=1.7)V.box(m-.95,m+.95,y,y+.07,.02,STEEL,{from:-.05});V.sign('centre',m,8.4,7.4,1.75,tone(0xc5352f),.16,true);V.sign('claremont',m,18.4,11,1.75,tone(0xdfe3e6),.16,true);V.sign('centre',m,8.4,7.4,1.75,tone(0xc5352f),.13,true)}
}}
}
}
