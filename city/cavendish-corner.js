'use strict' // keeps the names of the functions below out of the game's own
// The corner of Cavendish Street and Vineyard Road in Claremont: the sports shop whose veranda of cast iron bends round it, the old
// lantern in a bowl of flowers at its door, and across the road the end of the island with the giant chess set, the substation in its
// fence, and the brick strips down the middle of Cavendish Street. Read off Street View of August 2025 and September 2026 and an
// aerial picture by eye. The pictures were only looked at. Heights are estimates, and so is the fence behind the substation.
// Names are plain lettering. Loaded after city/vineyard-road.js, which has the rest of that road.
{
const {PI,sin,cos,hypot,round,min,max,abs}=Math
const {inside,size,tub}=CITY.streetKit,{beside,strip,outside,relay}=CITY.paving,{bar}=CITY.mason
const H=CITY.byHand(),{wall,lying,sheet,box,beam,round:pillar,solid,front,at,pairs,tone,ONE}=H
const PIECES=[],put=(x,z,r,fn)=>PIECES.push([x,z,r,()=>{H.Y=gnd(x,z);fn(x,z)}])
const IRON=0x17191b,WHITE=0xf1f0ec,RED=0xc3272f,LEAF=[0x6b8a4a,0x55753d,0x7f9a5a]
const V=(p,y)=>[p[0],H.Y+y,p[1]]

// ---------------------------------------------------------------- the sports shop
// The edge of its veranda from west to east, and the wall two metres behind it. POSTS: metres along that edge
const EAVE=[[7102,7072.2],[7105.8,7072],[7110.3,7072.8],[7113.6,7073.5],[7122.9,7084.7]],WALL=beside(EAVE,2),DECK=3.6,TOP=6.2
const PLAN=[...WALL,[7119.8,7086.1],[7112.1,7088.1],[7104.4,7088.1]]
const run=t=>{for(let i=1;i<EAVE.length;i++){let [a,b]=[EAVE[i-1],EAVE[i]],l=hypot(b[0]-a[0],b[1]-a[1]);if(t<=l||i===EAVE.length-1)return at(a,b,t/l);t-=l}}
const POSTS=[.1,4.9,8.38,11.75,16.6,21,26.2]
function shop(){
 let walls=pairs(WALL,false).map(([p,q])=>front(p,q)),edges=pairs(EAVE,false).map(([p,q])=>front(p,q)),PINK=tone(0xcdbab0),low=f=>min(H.ground(...f.P(0,.3)),H.ground(...f.P(f.l,.3)))-.6
 let old=pairs(PLAN).slice(WALL.length-1).map(([p,q])=>front(p,q))
 for(let f of walls){f.pane(0,f.l,low(f),DECK,0,PINK,8,ONE,'shell');f.pane(0,f.l,DECK,8,0,tone(0xdcd8cf),8,ONE,'shell');f.slab(0,f.l,7.9,.12,.12,tone(WHITE),8);f.slab(0,f.l,low(f),.45-low(f),.05,tone(0xb7a89e),8)}
 for(let f of old)f.pane(0,f.l,low(f),8,0,tone(0xd9d4c8),8,ONE,'shell')
 lying('shell',PLAN,7.75,1,tone(0x8b9196),21)
 // the floor of the veranda with its white edge, and the tin roof from the wall down to the gutter
 for(let q of strip(EAVE,0,2)){lying('shell',q,DECK+.3,1,tone(0x9a958c));lying('shell',q,DECK,-1,tone(0xe6e2d8))}
 edges.forEach((e,i)=>{let w=walls[i],A=e.P(0),B=e.P(e.l),C=w.P(w.l),D=w.P(0),n=e.n,l=e.l
  e.slab(-.02,l+.02,DECK-.04,.4,.06,tone(WHITE),8,-.06,'shell');e.slab(-.03,l+.03,TOP-.08,.14,.08,tone(WHITE),13,-.04)
  sheet('shell',[[...A,TOP+.05],[...B,TOP+.05],[...C,7.05],[...D,7.05]],[n[0]*.4,n[1]*.4,1],tone(0xb3b8ba),21);sheet('shell',[[...A,TOP],[...B,TOP],[...C,7],[...D,7]],[-n[0]*.4,-n[1]*.4,-1],tone(0xd6d3cb),8)
  // cast iron: a frieze under each roof and the railing
  for(let [y,h] of [[DECK-.32,.3],[DECK+.36,.9],[TOP-.4,.32]])for(let [f,a] of [[front(A,B),1],[front(B,A),-1]])f.pane(0,l,y,y+h,-.03*a,tone(IRON),23,ONE,'rail')
  e.slab(0,l,DECK+1.26,.06,.02,tone(IRON),13,-.06)})
 for(let [k,t] of [[0,0],[walls.length-1,walls.at(-1).l]]){let p=k?EAVE.at(-1):EAVE[0],q=walls[k].P(t);for(let [a,b] of [[p,q],[q,p]]){let f=front(a,b);f.pane(0,f.l,DECK+.36,DECK+1.26,0,tone(IRON),23,ONE,'rail');f.pane(0,f.l,TOP-.4,TOP-.08,0,tone(IRON),23,ONE,'rail');f.slab(0,f.l,DECK-.04,.4,.03,tone(WHITE),8,-.03);sheet('shell',[[...p,TOP],[...q,TOP],[...q,7]],[...f.n,0],tone(WHITE),8)}}
 let spots=POSTS.map(run)
 for(let [x,z] of spots){let g=H.ground(x,z);pillar('trim',x,z,[[.13,g-.2],[.12,g+.45],[.075,g+.6],[.06,DECK-.35],[.12,DECK-.04]],8,tone(IRON),13);pillar('trim',x,z,[[.06,DECK+.36],[.05,TOP-.4],[.1,TOP-.06]],8,tone(IRON),13);solid([x,z],[x,z],.12)}
 // upstairs glass between the posts, with big bright posters of shoes and runners in it
 let SKY=[0xa9c4dd,0x7fa3cc,0xb9cfe0,0x6f97c6];edges.forEach((e,i)=>{let n=max(1,round(e.l/2.6)),w=e.l/n;for(let k=0;k<n;k++){let a=k*w+.08,b=(k+1)*w-.08,o=-.16,c=(i*3+k)%5
  e.pane(a,b,DECK+1.1,TOP-.38,o,tone(0x59666c),19,[2,1,.03,.2]);if(i===2&&k===0)continue
  e.pane(a+.06,b-.06,DECK+1.32,TOP-.55,o+.02,tone(SKY[(i+k)%4]));let m=(a+b)/2,y=DECK+1.75
  if(c%2){for(let s of [-.42,.36]){e.pane(m+s-.05,m+s+.17,y-.35,y+.12,o+.035,tone(c===1?0x2f8fb0:0xe9e6dd));e.disc(m+s+.06,y+.24,.09,o+.035,tone(0xa9755a))}}
  else for(let s of [-.4,.4]){e.disc(m+s,y,.22,o+.035,tone(0xf1f1ec));e.pane(m+s-.4,m+s+.34,y-.22,y-.02,o+.037,tone(0xf1f1ec));e.pane(m+s-.42,m+s+.38,y-.29,y-.2,o+.04,tone(0xa8cf6a))}}})
 // the red boards on the railing and over the door
 let board=(f,m,w,y,h,o)=>{f.slab(m-w/2,m+w/2,y,h,o,tone(RED),13,o-.08);f.words('the sweat shop',m,y+h*.42,w*.82,h*.42,0xf6f3ee,o+.02);f.disc(m,y+h*.8,h*.08,o+.02,tone(0xf6f3ee));f.pane(m-h*.16,m+h*.12,y+h*.64,y+h*.7,o+.02,tone(0xf6f3ee))}
 board(edges[3],2.75,2.7,DECK+.34,1,.12);board(edges[1],2.9,2.7,DECK+.34,1,.12)
 {let f=walls[3],m=8.6;f.slab(m-1.25,m+1.25,7.2,.62,.1,tone(0x24333a),13);f.words('Vineyard Gallery',m,7.51,2.1,.34,0xe9e4d6,.12)}
 // the ground floor: windows in white frames on Cavendish Street, the open door at the bend, posters beside it
 {let f=walls[3];for(let m of [1.15,3.05,4.95,6.8,8.6])f.window(m-.62,m+.62,1.05,2.45,tone(WHITE),[1,1],{rim:.1,sill:.1,lit:.4});f.pane(10.6,11.7,low(f)+.6,2.4,.03,tone(0x2b2f31),13);f.pane(12.2,13.6,.9,2.4,.03,tone(0x3a4347),19,[2,1,.04,.3])}
 {let f=walls[2],l=f.l;f.pane(.3,1.95,.1,2.45,.02,tone(0x1b1d1f));f.slab(.2,.32,.1,2.45,.1,tone(WHITE),8);f.slab(1.93,2.05,.1,2.45,.1,tone(WHITE),8);f.slab(.2,2.05,2.45,.12,.12,tone(WHITE),8)
  for(let s of [.36,1.9]){let [a,b]=f.P(s,.02),[c,d]=f.P(s+(s<1?-.1:.1),.72);for(let [p,q] of [[[a,b],[c,d]],[[c,d],[a,b]]]){let g=front(p,q);g.pane(0,g.l,.12,2.4,0,tone(WHITE),8);g.pane(.12,g.l-.12,.9,2.2,.01,tone(0x59666c))}}
  f.pane(.95,.98,.15,2.4,.03,tone(0x4a4d50));f.slab(.05,2.2,2.66,.62,.1,tone(RED),13);f.words('the sweat shop',1.12,2.94,1.8,.28,0xf6f3ee,.12);f.window(l-.98,l-.12,.8,2.45,tone(WHITE),[1,1],{rim:.08,lit:.3});f.pane(l-.92,l-.18,.86,2.3,.05,tone(0x86b0d4));f.pane(l-.9,l-.2,1.3,1.7,.06,tone(0xd9a24a))}
 {let f=walls[1],l=f.l,poster=(a,b,y,Y,c)=>{f.pane(a,b,y,Y,.03,tone(0x7fa8d0));f.pane(a,b,y,y+(Y-y)*.42,.04,tone(c));f.disc((a+b)/2,Y-(Y-y)*.22,.1,.05,tone(0x8a5a44));f.pane((a+b)/2-.13,(a+b)/2+.13,y+(Y-y)*.32,Y-(Y-y)*.32,.05,tone(0x2b2f36))};poster(l-1.45,l-.55,.75,2.45,0x3f6fae);poster(1.5,2.1,.55,2.3,0xc9b28a);poster(.55,1.15,1.35,2.3,0xb8b2a4)}
 {let f=walls[0];f.pane(.5,f.l-.6,.55,2.5,.03,tone(0x3a4347),19,[2,1,.03,.3])}}

// ---------------------------------------------------------------- the old lantern in its bowl of flowers
put(7111,7070.75,1.2,(x,z)=>{let c=tone(0x2a2d2c),P=(a,r,y)=>[x+r*cos(a),H.Y+y,z+r*sin(a)]
 // three legs like those of an old cooking pot, splayed, with a foot
 for(let k=0;k<3;k++){let a=.7+k*2*PI/3,g=H.ground(x+.62*cos(a),z+.62*sin(a));bar(P(a,.3,.52),P(a,.52,.16+g),.13,c);bar(P(a,.5,.2+g),P(a,.68,.02+g),.15,c);pillar('trim',x+.63*cos(a),z+.63*sin(a),[[.12,g-.05],[.11,g+.08],[.03,g+.14]],8,c)}
 pillar('trim',x,z,[[.05,.4],[.34,.43],[.55,.56],[.64,.7],[.68,.72],[.68,.76],[.6,.76]],18,c);pillar('trim',x,z,[[.61,.72],[.3,.8],[.02,.82]],14,tone(0x5a4a3a),18)
 for(let k=0;k<11;k++){let a=k*2.4,r=k<8?.46:.2,h=.26+.1*sin(k*1.7);shape(k%4===3?bloom:shrub,new T.Color(k%4===3?[0xf0c94a,0xe58a8a][k%2]:LEAF[k%3]),x+r*cos(a),.8+h*.3,z+r*sin(a),.38,h,.38,0,a)}
 // the post, a bar for a ladder, and the lamp: four panes that widen upwards under a pointed roof
 pillar('trim',x,z,[[.12,.74],[.1,1.02],[.13,1.08],[.075,1.16],[.06,1.9],[.075,1.94],[.05,2],[.045,2.52],[.08,2.6],[.13,2.66]],10,c);bar([x-.24,H.Y+2.44,z],[x+.24,H.Y+2.44,z],.035,c)
 let Q=(i,r,y)=>[x+r*cos(i*PI/2+PI/4),z+r*sin(i*PI/2+PI/4),y]
 for(let i=0;i<4;i++){let m=(i+1)*PI/2,n=[cos(m),sin(m)];sheet('trim',[Q(i,.17,2.66),Q(i+1,.17,2.66),Q(i+1,.36,3.14),Q(i,.36,3.14)],[...n,-.4],tone(0xefe6c8),13,true);sheet('trim',[Q(i,.42,3.13),Q(i+1,.42,3.13),Q(i+1,.07,3.42),Q(i,.07,3.42)],[...n,1],c,13,true)
  let [a,b]=[Q(i,.17,2.66),Q(i,.37,3.15)];bar([a[0],H.Y+a[2],a[1]],[b[0],H.Y+b[2],b[1]],.03,c);let [d,e]=[Q(i,.38,3.14),Q(i+1,.38,3.14)];bar([d[0],H.Y+d[2],d[1]],[e[0],H.Y+e[2],e[1]],.035,c)}
 pillar('trim',x,z,[[.07,3.4],[.09,3.46],[.03,3.52],[.05,3.58],[.01,3.7]],8,c);lights9.push([x,z,2.9]);solid([x,z],[x,z],.55)})

// ---------------------------------------------------------------- the end of the island. KERB: the edge along Cavendish Street, by its x
const KERB=(x,d=0)=>[x-d*.71,7033.5+(x-7076.9)*1.0084+d*.704],AX=[.537,.844],OUT=[.844,-.537],SLAB=[7093.4,7054.7] // the slab's middle, its long side, and towards the road
const on=(a,b)=>[SLAB[0]+AX[0]*a+OUT[0]*b,SLAB[1]+AX[1]*a+OUT[1]*b]
const PATH=[[7083.4,7044.6],[7090,7053.7],[7093.5,7058],[7096,7061]] // where the brick path ends and the bed begins
// the slab over the old pipes, painted white and blue, with a chessboard on it and men as high as a knee
put(...SLAB,4,()=>{let L=2.6,W=2,h=max(H.ground(...on(-L,W)),H.ground(...on(L,W)))+.62,c=[on(-L,-W),on(L,-W),on(L,W),on(-L,W)],BLUE=tone(0x3f86bd),PALE=tone(0xe9ebe8)
 for(let [a,b] of [[1,0],[2,1],[3,2],[0,3]]){let f=front(c[a],c[b]);f.pane(0,f.l,-1,h,0,PALE,8,ONE,'shell');if(a===3)sheet('trim',[[...f.P(.02,.012),h-.02],[...f.P(f.l*.62,.012),h-.5],[...f.P(f.l-.02,.012),h-.02]],[...f.n,0],BLUE,8)}
 lying('shell',c,h,1,PALE);for(let [a,b,s] of [[-1,1,1.5],[1,1,1.1],[1,-1,1.4]])lying('trim',[on(a*L,b*W),on(a*(L-s*1.5),b*W),on(a*L,b*(W-s))],h+.012,1,BLUE)
 let S=.36;for(let i=0;i<8;i++)for(let j=0;j<8;j++)if((i+j)%2)lying('trim',[[0,0],[1,0],[1,1],[0,1]].map(([a,b])=>on((i+a-4)*S,(j+b-4)*S)),h+.014,1,tone(0x9dbdd2))
 for(let q of [on(2.15,-1.1),on(-2.2,.7),on(-2,-1.5)])pillar('trim',...q,[[.26,h],[.26,h+.02],[.01,h+.021]],14,tone(0x6d7172))
 let MAN={pawn:[[.11,0],[.11,.05],[.05,.1],[.045,.2],[.08,.22],[.075,.3],[.01,.33]],rook:[[.12,0],[.12,.06],[.07,.1],[.065,.3],[.1,.33],[.1,.42],[.01,.42]],knight:[[.12,0],[.12,.06],[.07,.1],[.09,.3],[.06,.42],[.01,.44]],bishop:[[.12,0],[.12,.06],[.06,.11],[.05,.32],[.08,.35],[.075,.44],[.01,.53]],queen:[[.13,0],[.13,.06],[.07,.12],[.055,.38],[.1,.42],[.11,.52],[.02,.57]],king:[[.13,0],[.13,.06],[.07,.12],[.06,.4],[.11,.44],[.1,.55],[.03,.57],[.03,.65],[.01,.66]]},ROW=['rook','knight','bishop','queen','king','bishop','knight','rook']
 for(let j=0;j<8;j++)for(let [i,k,w] of [[0,ROW[j],1],[1,'pawn',1],[6,'pawn',0],[7,ROW[j],0]])pillar('trim',...on((i-3.5)*S,(j-3.5)*S),MAN[k].map(([r,y])=>[r,h+y]),7,tone(w?0xeeece4:0x26282a))
 for(let b of [-1.4,-.5,.5,1.4])solid(on(-2,b),on(2,b),.6)})
// stumps of pebbles in concrete along the kerb, two by the path, and a sign that forbids to stop
const stump=(x,z)=>put(x,z,.4,()=>{pillar('trim',x,z,[[.15,-.2],[.15,.72],[.11,.77],[.01,.78]],10,tone(0xa08f78),18);solid([x,z],[x,z],.15)})
for(let x of [7084.8,7086.8,7088.7,7090.6,7092.2,7100.2,7101.6])stump(...KERB(x,.7));for(let q of [[7096.9,7061.9],[7098.4,7062.5]])stump(...q)
put(...KERB(7096.6,.42),.5,(x,z)=>{box('trim',x,z,-.1,2.7,.06,.06,tone(0x8d9396),13);solid([x,z],[x,z],.06);let f=front([x-.28*.71,z-.28*.704],[x+.28*.71,z+.28*.704]);for(let [r,o,c] of [[.3,.04,0xb93a2e],[.22,.05,0xf1efe9]])f.disc(.28,2.35,r,o,tone(c));f.words('S',.28,2.35,.26,.34,0x26282a,.06);f.hoop(.28,2.35,0,.22,.062,.7,.95,tone(0xb93a2e));f.hoop(.28,2.35,0,.22,.062,.7+PI,.95+PI,tone(0xb93a2e))})
// a box standing along the path: middle, height, length, depth, colour
const cabinet=(x,z,h,l,d,c,doors=2)=>put(x,z,l,()=>{let p=(a,b)=>[x+AX[0]*a+OUT[0]*b,z+AX[1]*a+OUT[1]*b],q=[p(-l/2,-d/2),p(l/2,-d/2),p(l/2,d/2),p(-l/2,d/2)]
 for(let [a,b] of [[1,0],[2,1],[3,2],[0,3]]){let f=front(q[a],q[b]);f.pane(0,f.l,-.3,.14,.04,tone(0xa7a59d),8);f.pane(0,f.l,.14,h,0,tone(c));f.slab(-.04,f.l+.04,h-.02,.09,.05,tone(c));if(f.l>l-.01)for(let k=0;k<doors;k++){let s=f.l/doors;f.pane(k*s+.04,k*s+.05,.2,h-.08,.006,tone(0x3a3d30));f.pane(k*s+s*.8,k*s+s*.86,h*.5,h*.62,.01,tone(0x2a2c2e));for(let v=0;v<4;v++)f.pane(k*s+.15,k*s+s*.6,h-.25-v*.06,h-.22-v*.06,.006,tone(0x3a3d30))}}
 lying('trim',q,h+.07,1,tone(c));solid(p(-l/2+d/2,0),p(l/2-d/2,0),d/2)})
cabinet(7090.3,7057.9,1.65,1.7,1,0x857d4c);cabinet(7092.1,7061.2,1.65,1.6,1,0x8a8250);cabinet(7099.6,7060.7,1.7,.62,.4,0xdfe0dc,1);cabinet(7099,7059.8,1.45,.55,.4,0xd6d8d4,1);cabinet(7100.6,7061.3,.7,.8,.45,0x4a5a6a,1)
// what grows in the bed, to the west of the slab
for(let [x,d,h,w,c] of [[7090.6,1.7,1.5,1.7,0],[7089.4,2.1,1.1,1.5,2],[7088.1,1.5,.9,1.4,1],[7091.5,1.3,.8,1.1,1],[7086.6,1.8,.8,1.2,0],[7085.4,1.3,.7,1.1,2],[7099.4,1.9,.7,1,2]]){let q=KERB(x,d);put(...q,w,(x,z)=>shape(shrub,new T.Color(LEAF[c]),x,h*.44,z,w,h,w,0,x))}
for(let [x,d] of [[7090.7,1.4],[7089.1,1.8]]){let q=KERB(x,d);put(...q,.6,(x,z)=>shape(bloom,new T.Color(0xe08a6a),x,1.05,z,.7,.5,.7,0,x))}

// ---------------------------------------------------------------- the substation: brown doors, a bay to the street, a cowl on the roof
const A=[7081.5,7044.7],B=[7074.5,7049.1],C=[7080.6,7058.8],D=[7087.6,7054.4],BAY=[3.9,7.6],far=.9
put(7081,7051.7,11,()=>{let f=front(A,D),g=front(D,C),cream=tone(0xe8d9b4),brown=tone(0x7a4428),low=min(H.ground(...A),H.ground(...D),H.ground(...C))-.5
 let y0=max(...[A,B,C,D].map(q=>H.ground(...q))),q=[f.P(BAY[0],far),f.P(BAY[1],far),f.P(BAY[1]),f.P(BAY[0])] // y0: where the walls are taken to begin
 for(let [a,b] of [[0,1],[1,2],[3,0]])wall('shell',q[a],q[b],low,y0+2.25,cream,8);lying('shell',q,y0+2.25,1,tone(0xd9cba8));solid(f.P(BAY[0]+.4,.5),f.P(BAY[1]-.4,.5),.4)
 for(let [a,b] of [[.8,3.4],[4.2,7]]){g.pane(a-.08,b+.08,low,y0+2.2,.02,tone(0xd9cba8),8);g.pane(a,b,low,y0+2.1,.03,brown,21);g.slab((a+b)/2-.03,(a+b)/2+.03,y0,2.1,.05,tone(0x4a2a1a));for(let k=0;k<5;k++)g.pane(a+.2,b-.2,y0+1.6+k*.08,y0+1.63+k*.08,.045,tone(0x4a2a1a))}
 f.slab(9.2,9.3,low,y0+2.5-low,.12,tone(WHITE));for(let k=0;k<3;k++)f.pane(10.2,10.7,y0+2.1+k*.1,y0+2.15+k*.1,.02,tone(0x6d6a5c))})
// a fence of green mesh round it, from the bay round the back to the bay, with a gate by the doors
const un=(p,a,b)=>[p[0]+.532*a+.847*b,p[1]+.847*a-.532*b],D2=un(D,.8,.75),C2=un(C,.8,-.7),B2=un(B,-.8,-.7),A2=un(A,-.8,.75),NEAR=.75,GREEN=0x1f4a3a
const mesh=(p,q)=>{let l=hypot(q[0]-p[0],q[1]-p[1]),n=max(1,round(l/2.4));for(let k=0;k<n;k++){let a=at(p,q,k/n),b=at(p,q,(k+1)/n);put((a[0]+b[0])/2,(a[1]+b[1])/2,1.6,()=>{let ga=H.ground(...a),gb=H.ground(...b),h=2
 for(let [p,g] of [[a,ga],[b,gb]])box('trim',...p,g-.2,h+.28,.07,.07,tone(GREEN),13);for(let y of [.1,h])bar(V(a,ga+y),V(b,gb+y),.045,tone(GREEN))
 let m=[(b[1]-a[1]),(a[0]-b[0])];sheet('rail',[[...a,ga+.1],[...b,gb+.1],[...b,gb+h],[...a,ga+h]],[...m,0],tone(GREEN),22,true);solid(a,b,.08)})}}
{let ne=s=>un(A,s,NEAR),g=at(D2,C2,.14),k=at(D2,C2,.28);for(let [p,q] of [[ne(BAY[1]),D2],[D2,g],[k,C2],[C2,B2],[B2,A2],[A2,ne(BAY[0])],[k,un(k,1,0)]])mesh(p,q)}

// ---------------------------------------------------------------- the ground and the kerbs
const TAR=0,BRICK=2,CONCRETE=14,EARTH=27
const NORTH=[[7089.3,7035.9],[7094.4,7039.2],[7101,7045],[7106,7049.8],[7110,7053.7],[7114.4,7058.4],[7115.6,7059.9],[7115.6,7060.9],[7114.7,7061.3],[7113.3,7060.5],[7111.6,7058.8],[7085.6,7032.3]] // the brick strip in the northern half
const SOUTH=[[7125.4,7075],[7126,7074.2],[7127,7074.4],[7130.4,7079.6],[7133.4,7085.6],[7132.2,7085.8],[7128.2,7079.6]] // and in the southern one
const YARD=[A2,D2,C2,B2],APRON=[[7084.8,7058.2],D2,[7090.6,7056.8],[7094.8,7062],[7096.4,7063.8],[7096.5,7064.6],[7088.2,7064.9],[7086.6,7059.4]]
const LAID=[[TAR,[[7089,7034.8],[7119,7061.4],[7115,7063],[7084.6,7032.6]]],[TAR,[[7120.2,7066.6],[7123.4,7066.8],[7135.6,7084.8],[7131.8,7087],[7119.2,7069.6]]],[TAR,[[7104.7,7068],[7108.6,7068.2],[7111.2,7068.6],[7112.4,7069.2],[7113.3,7069.9],[7114.9,7071.7],[7117,7070],[7112,7066.5],[7104.7,7066.5]]],[BRICK,NORTH],[BRICK,SOUTH],
 [BRICK,[KERB(7081),KERB(7106.1),[7096.4,7063.8],[7094.8,7062],D2,A2,[7080,7040]],[1,2,3,4,5,6,7,8,12,14]],[EARTH,[KERB(7084.4),KERB(7101.9),[7100.8,7062.1],[7096.8,7061.9],...[...PATH].reverse()],[BRICK]],[CONCRETE,YARD,[1,2,3,4,5,6,7,8,12]],[CONCRETE,APRON,[1,2,3,4,5,6,7,8,12]]]
const ISLAND=[KERB(7079,-.2),KERB(7106.6,-.2),[7096.6,7065.2],[7087,7065.2],C2,B2,A2],STRIPS=[[[7090,7033.6],[7120.6,7061],[7115,7063.4],[7084,7032]],[[7119.6,7066.6],[7122.4,7066.6],[7135.4,7085.6],[7132,7087.4],[7119,7069]]]
const KERBS=[NORTH,[...SOUTH.slice(5),...SOUTH.slice(0,5)]] // the southern one goes on in city/cavendish-west.js

// ---------------------------------------------------------------- paint, lamps, lights and the lines where cars stop
const MARKS=[],stroke=(p,q,w=.12,c=0)=>MARKS.push([(p[0]+q[0])/2,(p[1]+q[1])/2,Math.atan2(q[0]-p[0],q[1]-p[1]),hypot(q[0]-p[0],q[1]-p[1]),w,c,1])
for(let [p,q,w] of [[[7120.4,7077.9],[7126.4,7076.9],.12],[[7122.2,7080.4],[7128,7079.5],.12],[[7123.1,7081.7],[7129,7080.8],.3],[[7128.9,7076.8],[7135.6,7075.6],.12],[[7130.6,7079.4],[7137,7078.2],.12],[[7115.1,7058.8],[7119.2,7055.7],.3]])stroke(p,q,w)
// the yellow box that stays clear
for(let [p,q] of [[[7116.2,7061.3],[7121.2,7067.1]],[[7116.2,7061.3],[7123,7060.6]],[[7116.2,7061.3],[7120,7063.8]],[[7121.2,7067.1],[7112.8,7067.8]],[[7121.2,7067.1],[7114.2,7068.9]],[[7121.2,7067.1],[7129.6,7066.2]]])stroke(p,q,.13,1)
const NW=-2.4,SE=.55,LAMPS=[[...KERB(7098.3,.55),2.356],[7113.2,7071.9,2.356],[7113,7059.5,.785]]
const SIGNALS=[[7120.5,7080.2,NW],[7128.4,7080.4,NW],[7114.1,7059.9,NW],[7104.7,7061.9,NW],[7130.6,7082.2,SE],[7136.5,7075.4,SE],[7106.7,7069.3,-1.49]]
const SIGNS=[[7115.3,7073.2,-2.531,'Cavendish Street']]
// a white slab with a round lid in the pavement, a grey box by the lamp, tubs before the carpet shop, and the blue arrow on the strip
put(7105.2,7070.2,.7,(x,z)=>{lying('trim',[[x-.5,z-.5],[x+.5,z-.5],[x+.5,z+.5],[x-.5,z+.5]],.03,1,tone(0xdedbd2),8);pillar('trim',x,z,[[.27,.02],[.27,.045],[.01,.046]],14,tone(0x5d6163))})
put(7114,7072.9,.5,(x,z)=>{box('trim',x,z,-.1,.95,.5,.42,tone(0x7d8790),13);box('trim',x,z,.82,.1,.56,.48,tone(0x69737c),13);solid([x,z],[x,z],.28)})
for(let q of [[7092.3,7071.4],[7094.7,7071.1],[7097,7071],[7101.1,7070.3]])put(...q,1.2,(x,z)=>tub(x,z))
put(7126.6,7075.4,.5,(x,z)=>{box('trim',x,z,-.1,1.5,.07,.07,tone(0xd9a52c),13);solid([x,z],[x,z],.07);let f=front([x+.3,z-.1],[x-.3,z+.1]),m=f.l/2;f.disc(m,1.2,.3,.05,tone(0xf1f1ee));f.disc(m,1.2,.27,.06,tone(0x2358a6));f.slab(m-.03,m+.16,1.03,.05,.08,tone(0xf1f1ee),13);f.slab(m+.11,m+.16,1.03,.2,.08,tone(0xf1f1ee),13);f.hoop(m,1.2,0,.17,.075,.72,.95,tone(0xf1f1ee));f.hoop(m,1.2,0,.17,.075,.72+PI,.95+PI,tone(0xf1f1ee))})

// ---------------------------------------------------------------- called by city/city.js when a square has loaded
const TREES=[[7097,7058.4,-1,8.6,10.5]] // the one tree of the bed
CITY.local=CITY.local||[]
CITY.local.push((area,i,j,data)=>{
 if(area!=='claremont'&&area!=='south'||i!==14||j!==14||data.cavendishCorner)return
 data.cavendishCorner=true
 let strips=(x,z)=>STRIPS.some(p=>inside(x,z,p)),laid=r=>inside(r[0],r[1],ISLAND)
 relay(data,[7070,7026,7142,7092],LAID)
 // the kerb of the island bends in to the path, and the apron behind it lies level with the road
 data.curbs=(data.curbs||[]).flatMap(c=>c.some(q=>q[0]>7070&&q[0]<7140&&q[1]>7026&&q[1]<7092)?outside(c,(x,z)=>strips(x,z)||z>7063&&z<7065.6&&x>7086&&x<7096.4):[c])
 for(let k of ['lamps','signals','signs','things','walls'])if(data[k])data[k]=data[k].filter(r=>!laid(r)&&!strips(r[0],r[1])&&!(hypot(r[0]-7117,r[1]-7075.4)<1.6))
 if(data.marks)data.marks=data.marks.filter(m=>m[6]||!(m[0]>7102&&m[0]<7139&&m[1]>7053&&m[1]<7084)||m[0]>7131&&m[1]<7068)
 if(data.trees)data.trees=data.trees.filter(r=>!laid(r))
 for(let [r,x,z] of [[-2.43,7126,7081.3],[.67,7117.2,7057.3]]){let s=CITY.stops().find(s=>s.name==='Cavendish Street'&&hypot(s.x-x,s.z-z)<18&&cos(s.r-r)>.8);if(s)Object.assign(s,{x,z,fixed:true})}
 if(area==='south')for(let k=data.B.length;k--;){let b=data.B[k];if(!b.draw&&b[5]!=='roof'&&inside(7110,7080,b[2])){let q=[2,round(size(PLAN)),PLAN,'',999,'commercial'];q.front={high:3.9};q.draw=shop0;data.B[k]=q}}
 if(area==='south')(data.marks??=[]).push(...MARKS) // these streets are the south's, and it leaves out its own stop lines where paint was placed by hand
 if(area!=='claremont')return // of the two scenes that share this square, only one brings what is new
 data.curbs.push(...KERBS)
 for(let [k,list] of [['trees',TREES],['lamps',LAMPS],['signals',SIGNALS],['signs',SIGNS],['local',PIECES]])(data[k]??=[]).push(...list)})
function shop0(){H.Y=gnd(7111.4,7072.6);shop()}

// The way south-east is as wide as the brick strip leaves it: drivers go by this
for(let a of CITY.areas)if(a.name==='south')for(let r of a.R)if(r[0]==='Cavendish Street'&&r[2].some(q=>q[0]===7091.7)){r[1]=5.6;r[2]=r[2].map(q=>q[0]===7091.7?[7092.3,7032.7]:q[0]===7119.3?[7119.9,7059.9]:q)}
// South of the crossing each half is as wide as the strip of city/cavendish-west.js leaves it. That file loads too late to say so itself
for(let a of CITY.areas)if(a.name==='claremont')for(let r of a.R)if(r[0]==='Cavendish Street'&&r[3]){r[1]=5.6;r[2]=r[2].map(q=>q[0]===7195?[7196.2,q[1]]:q)}
}
