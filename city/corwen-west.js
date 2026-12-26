'use strict' // keeps the names of the functions below out of the game's own
// Corwen Street in Claremont from Protea Road to the row of shops in city/corwen-street.js: the grey wall with louvres and garages under
// the flats of Intaba, the terrace of the burger place at the corner behind boxes of plants, the white pillar with the name, and the
// kerb with its yellow parking bays. Read off Street View of September 2026 and an aerial picture by eye. The pictures were only looked at.
{
const {hypot,round,min,max}=Math
const {inside,size}=CITY.streetKit,{beside,outside,relay}=CITY.paving,{bar}=CITY.mason
const H=CITY.byHand(),{wall,lying,sheet,box,beam,round:pillar,solid,front,at,pairs,tone,ONE}=H
const PIECES=[],put=(x,z,r,fn)=>PIECES.push([x,z,r,()=>{H.Y=gnd(x,z);fn(x,z)}]),W=(p,y)=>[p[0],H.Y+y,p[1]]
const GREY=0xa8a59b,DARK=0x2b2e31,WHITE=0xefeeea,STEEL=0x8d9192,LEAF=[0x6f9a45,0x4f7a38],INK=0x1f2224

// ---------------------------------------------------------------- the grey wall. s: metres from its corner at the terrace
const N=[7189.6,6971.9],B=[7219.2,6986.5],Z=[7203.3,6978.74],BACK=[7187.2,6975.7],PLAN=[N,Z,[7197.6,6984.8],[7191.3,6977.8],BACK]
const HOUSE={storeys:2,high:3.2,plan:PLAN,draw(){
 H.Y=26.8
 let f=front(N,B),l=f.l,LOW=-.8,STEP=12.6,TOP=[6.3,6.75],HOLES=[[6.7,10.2,2.75],[25,27.7,2.9],[29.4,l-.2,2.75]],c=tone(GREY)
 // the wall round the ways in, which are deep and dark
 let s=0;for(let [a,b,y] of HOLES){f.pane(s,a,LOW,3,0,c,8,ONE,'shell');f.pane(a,b,y,3,0,c,8,ONE,'shell');let g=front(f.P(a,-3.6),f.P(b,-3.6));g.pane(0,b-a,LOW,y,0,tone(DARK),13,ONE,'shell');for(let k=1;k<9;k++)g.slab(.1,b-a-.1,k*.3,.05,.04,tone(0x4a4d50),13)
  wall('shell',f.P(a,-3.6),f.P(a),LOW,y,tone(0x77756f));wall('shell',f.P(b),f.P(b,-3.6),LOW,y,tone(0x77756f));lying('shell',[f.P(a),f.P(b),f.P(b,-3.6),f.P(a,-3.6)],y,-1,tone(0x5f5e5a));lying('shell',[f.P(a),f.P(b),f.P(b,-3.6),f.P(a,-3.6)],q=>H.ground(...q)+.05,1,tone(0x5a5d5f),0);solid(f.P(a,-3),f.P(b,-3),.1);s=b}
 f.pane(s,l,LOW,3,0,c,8,ONE,'shell');f.pane(0,STEP,3,TOP[0],0,c,8,ONE,'shell');f.pane(STEP,l,3,TOP[1],0,c,8,ONE,'shell');wall('shell',f.P(STEP),f.P(STEP,-1),TOP[0],TOP[1],c);wall('shell',f.P(l),f.P(l,-1),LOW,TOP[1],c)
 let r=front(BACK,N);r.pane(0,r.l,LOW,TOP[0],0,c,8,ONE,'shell');lying('shell',PLAN,TOP[0]-.25,1,tone(0xd6d4cd),10);for(let [a,b,y] of [[0,STEP,TOP[0]],[STEP,l,TOP[1]]])f.slab(a,b,y-.02,.08,.05,tone(0xbab7ae),8,-.25)
 // louvres high up, every other one lighter
 for(let k=0;k<17;k++){let a=l-1.3-k*1.52,b=a+1.4,y=4.65,Y=a<STEP?5.75:6.3;if(a<6.4)break;f.pane(a,b,y,Y,.02,tone(DARK));for(let i=0,n=round((Y-y)/.17);i<n;i++)f.slab(a,b,y+.03+i*.17,k%2?.06:.12,.07,tone(k%2?0x77797a:0xc9cac7),13)}
 // the corner upstairs: windows round it, and a balcony of flat bars
 for(let [g,a,b] of [[f,1,3.6],[f,4.3,5.5],[r,r.l-2.4,r.l-.7],[r,.5,1]])g.window(a,b,4.5,5.7,tone(0x3a4044),[a===1?2:1,1],{lit:.3,out:.03});for(let [g,a,b] of [[f,-.45,5.9],[r,.3,r.l+.45]])for(let k=0;k<5;k++)g.slab(a,b,3.62+k*.19,.09,.5,tone(STEEL),13,.42);for(let s of [.3,2.2,4.1,5.7])bar(W(f.P(s,.02),3.75),W(f.P(s,.45),3.75),.05,tone(STEEL))
 // doors, a grille, the window of the guard, and the names over the garages
 f.pane(.9,1.95,-.1,2.05,.03,tone(0xb4bab9));f.pane(1.25,1.6,1.1,1.75,.04,tone(0xf0efe9));f.pane(3.2,5.3,-.05,2.05,.02,tone(DARK));for(let k=0;k<13;k++)f.slab(3.2,5.3,k*.16,.09,.07,tone(STEEL),13);f.pane(21.2,22.6,-.1,2,.03,tone(0x8a8f90));f.pane(23.5,24.4,-.1,2.05,.03,tone(0x55595b));f.slab(24.5,25,3.3,.1,.3,tone(STEEL),13)
 f.window(28.05,28.95,1.2,2.2,tone(0x4a4e50),[1,1],{lit:.6,rim:.05});f.slab(29.6,l-.4,1.95,.62,.1,tone(0xeeede8),13,.02);f.words('INTABA & TERRACES',31.1,2.33,2.7,.24,0x4a4d50,.13);f.words('APARTMENTS  OFFICES',31.1,2.08,1.9,.14,0x3a6a80,.13)
 {let a=29.5,b=l-.3;for(let k=0;k<5;k++)f.slab(a+k*(b-a)/5,a+(k+.5)*(b-a)/5,1.68,.12,-.1,tone(0xe0b92a),13,-.16)}
 {let y=H.ground(...f.P(26,-.6));for(let k=0;k<13;k++)f.slab(25.1+k*.19,25.14+k*.19,y+.35,.85,-.7,tone(WHITE),13,-.74);for(let h of [.35,1.15])f.slab(25.1,27.5,y+h,.05,-.69,tone(WHITE),13,-.75);solid(f.P(25.1,-.72),f.P(27.5,-.72),.08)}
 solid(f.P(.1,-.2),f.P(6.7,-.2),.2);solid(f.P(10.2,-.2),f.P(25,-.2),.2);solid(f.P(27.7,-.2),f.P(29.4,-.2),.2)}}

// ---------------------------------------------------------------- the terrace: glass behind it, boxes of plants in a black frame, a grey sail and the pillar
const T0=[7191.3,6977.8],T1=[7179.4,6971.6],PY=[7181.7,6967.9],PX=[7180.2,6967.15],P0=[7188.9,6971.55]
put(7185,6971.8,9,()=>{H.Y=26.85
 let g=front(T1,T0),l=g.l;g.pane(.2,l-4.3,.1,3.1,.07,tone(DARK),27,[5,1,.05,1]);g.slab(0,l-4,3.1,.35,.12,tone(WHITE),8);g.pane(.2,l-4.3,3.45,6.4,.07,tone(0x4a6a64),19,[7,2,.04,.4]);g.slab(-.2,l-3.6,6.4,.9,.5,tone(WHITE),8)
 // the low wall and the frame
 let f=front(PY,P0),L=f.l,y=min(H.ground(...P0),H.ground(...PY));f.slab(0,L,y-.4,1.15,.12,tone(GREY),8,-.12);solid(PY,P0,.15);for(let k=0;k<=3;k++)f.slab(.1+k*(L-.2)/3-.05,.1+k*(L-.2)/3+.05,y+.7,2.1,.05,tone(INK),13,-.05);for(let h of [.72,1.4,2.05,2.75])f.slab(0,L,y+h,.08,.05,tone(INK),13,-.05)
 for(let k=0;k<3;k++)for(let j=0;j<3;j++){let a=.3+k*(L-.2)/3,b=a+(L-.2)/3-.4,h=y+.85+j*.67;f.slab(a,b,h,.2,.2,tone(0x6a5a4a),6,-.1);for(let i=0;i<3;i++){let p=f.P(a+(b-a)*(i+.5)/3,.06);shape(shrub,new T.Color(LEAF[(i+j+k)%2]),p[0],H.Y+h+.2-gnd(...p),p[1],.75,.38,.45,0,i+j*3+k)}}
 // the pillar with the name from top to bottom
 {let p=front(PX,PY),z=min(H.ground(...PX),H.ground(...PY))-.3;p.slab(0,p.l,z,6.1-z,.3,tone(WHITE),8,-.3);p.slab(-.02,p.l+.02,z,1.2,.33,tone(GREY),8,-.33);let b=front(p.P(p.l,-.3),p.P(0,-.3));for(let e of [[p,.33],[b,.03]])[...'INTABA'].forEach((c,k)=>e[0].words(c,p.l/2,5.1-k*.52,.4,.4,0x4d5053,e[1]+.02));solid(PX,PY,.32)}
 // the sail on its mast
 let m=[7185.3,6971.4],c=[P0,[7184,6968.9],[7181.6,6970.7],[7187,6974]].map(p=>[...p,2.85]);pillar('trim',...m,[[.05,-.1],[.05,4.1]],8,tone(STEEL));solid(m,m,.08);pairs(c).forEach(([a,b])=>sheet('trim',[a,b,[...m,4.05]],[(a[0]+b[0])/2-m[0],(a[1]+b[1])/2-m[1],2],tone(0x6f6e6c),13,true))
 for(let [x,z] of [[7184.2,6970.6],[7186.9,6972.3],[7183.3,6972.2]]){pillar('trim',x,z,[[.25,0],[.05,.04],[.05,.72],[.45,.73],[.45,.77],[.01,.78]],10,tone(0x7a5a3e));solid([x,z],[x,z],.35);for(let k of [-1,1])box('trim',x+k*.75,z+k*.3,0,.46,.4,.4,tone(DARK),13)}
 g.words('HUDSONS',3,2.75,2.6,.5,0xd98a4a,.13)})
// a bed before the low wall of the garden at the corner, with a gap beside the pillar to walk through
const bed=(p,q,w,n)=>put((p[0]+q[0])/2,(p[1]+q[1])/2,hypot(p[0]-q[0],p[1]-q[1])/2+1.4,()=>{let f=front(p,q),y=min(H.ground(...p),H.ground(...q));f.slab(0,f.l,y-.3,.9,w,tone(0xd2cfc6),8,-w);solid(p,q,w);f.slab(.15,f.l-.15,y+.5,.12,w-.15,tone(0x5d4a36),8,.15-w);for(let k=0;k<n;k++){let c=at(p,q,(k+.5)/n);shape(shrub,new T.Color(LEAF[k%2]),c[0],H.Y+y+.6-gnd(...c),c[1],1.3,.75+.3*(k%2),1.2,0,k)}})
bed([7178.4,6966.4],[7175.4,6965],.7,3)

// ---------------------------------------------------------------- the ground: the kerb stands back for the parking bays
const TAR=0,WALK=4,ALL=Array.from({length:30},(_,i)=>i+1).filter(i=>i!==9)
const OLD=[[7175.6,6960.4],[7186.8,6964.9],[7206.4,6974.1],[7212.6,6977.7],[7219.6,6982.2]],KERB=[[7175.6,6961.7],[7180,6964.1],[7190,6969.2],[7200,6974.2],[7206.4,6977.3],[7208.4,6977.6],[7209.4,6975.9]]
const APRON=[[7209.4,6975.9],[7212.6,6977.7],[7219.6,6982.2],[7220,6987],[7208.2,6981.4]]
const LAID=[[WALK,[...KERB.slice(0,6),[7208.6,6981.6],[7203.4,6978.9],[7189.6,6972],[7187.4,6975.6],[7179.4,6971.6],[7174,6976.8],[7166,6967.4],[7167,6962]],ALL],[TAR,[...KERB,...OLD.slice(0,4).reverse()],ALL],[TAR,APRON,ALL]]
const CLEAR=[[7163.6,6959],[7176,6959.5],[7187,6964],[7207,6973.4],[7220.4,6981.6],[7219.4,6987],[7203,6980],[7191,6978.4],[7179.4,6972.2],[7170,6972],[7163.6,6964]],CUT=[[7175.6,6958.6],[7187.2,6963],[7207,6972.2],[7213,6975.8],[7220,6980.4],[7219.2,6983.6],[7175.6,6963]]
const MARKS=[],CARS=[],stroke=(p,q,w=.1,c=1)=>MARKS.push([(p[0]+q[0])/2,(p[1]+q[1])/2,Math.atan2(q[0]-p[0],q[1]-p[1]),hypot(q[0]-p[0],q[1]-p[1]),w,c,1])
{let g=front([7180,6964.1],[7206.2,6977.2]),l=g.l;stroke(g.P(0,2.35),g.P(l,2.35));for(let k=0;k<=5;k++)stroke(g.P(l*k/5,.35),g.P(l*k/5,2.3));for(let k of [0,1,2,4]){let p=g.P(l*(k+.5)/5,1.25);CARS.push([...p,1.106])}
 // the box that stays clear before the garages
 let c=[[7210.4,6977.4],[7218.6,6982.6],[7218,6985.2],[7209.4,6980.9]];pairs(c).forEach(([p,q])=>stroke(p,q,.12));stroke(c[0],c[2],.12);stroke(c[1],c[3],.12)}

CITY.local=CITY.local||[]
CITY.local.push((area,i,j,data)=>{
 if(area!=='south'&&area!=='claremont'||i!==14||j!==13||data.corwenWest)return
 data.corwenWest=true
 let laid=r=>inside(r[0],r[1],CLEAR)
 relay(data,[7160,6956,7222,6990],LAID)
 data.curbs=(data.curbs||[]).flatMap(c=>c.some(q=>q[0]>7166&&q[0]<7232&&q[1]>6950&&q[1]<6995)?outside(c,(x,z)=>inside(x,z,CUT)):[c])
 for(let k of ['walls','trees','cars'])if(data[k])data[k]=data[k].filter(r=>!laid(r))
 if(area!=='south')return
 {let q=[HOUSE.storeys,round(size(PLAN)),PLAN,'',999,'commercial'];q.front={high:HOUSE.high};q.draw=HOUSE.draw;q.pipes=false;data.B.push(q)}
 for(let r of data.lamps||[])if(hypot(r[0]-7203.7,r[1]-6973.6)<1)[r[0],r[1]]=[7202.6,6976.2]
 for(let [k,list] of [['curbs',[KERB]],['marks',MARKS],['cars',CARS],['local',PIECES]])(data[k]??=[]).push(...list)})
}
