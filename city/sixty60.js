// The delivery motorbikes of Checkers Sixty60: the model, and which of the moving cars are one. How they ride, stop and
// fall over is in city/sixty60-life.js.
//
// The bike is an everyday 125 with no maker's name on it, two metres long, in the teal of the service, with the big box on
// the back. Measures and colours are estimates from the shop's own description of its model bike and from what is seen in the
// street. No photograph is used, and the name on the box is in plain lettering, not the logo.
//
// Like every other car it is one mesh with three levels of detail: x to the right, y up, nose at -z. The rider is part of
// it, in the finishes 'rider' and 'helmet', which keep their own colours and are hidden when run[3] is not above 0.
{
const TEAL='#0b8b8d',DARK=0x15181a,WHITE=0xffffff,CLOTH=0x20262b,SHOE=0x121415,SKIN=0x4a2c1d
const SHARE=.06,HOURS=[8,21] // how many of the cars are one, and when. They start at eight; when the last one goes is an estimate
const SHEET=[0,1878,512,170] // the free strip at the bottom of the sheet with the number plates
const shape={colour:TEAL,half:[.4,1],axles:[-.64,.64],wheel:.3,ball:2,lamps:[[0,.92,-.6],[0,.72,.95]]}
// where the rider holds on and sits, for the model here and for the body that takes its place close up
const SEAT={hip:[0,.87,.2],neck:[0,1.36,.06],hand:[.33,1.04,-.31],foot:[.19,.37,.12]}

function signs(g){
 let [x,y,w,h]=SHEET;g.fillStyle=TEAL;g.fillRect(x,y,w,h);g.fillStyle='#ffffff';g.textAlign='center'
 g.font='bold 50px Arial';g.fillText('Checkers',x+w/2,y+56,440);g.font='900 104px Arial';g.fillText('Sixty60',x+w/2,y+150,470)}

function build(level){
 let k=kit(),fine=level===2,n=(a,b,c)=>[c,b,a][level],R=shape.wheel,[front,back]=shape.axles
 let box=(name,c,w,h,l,x,y,z,rx=0,both=false)=>k.solid(name,c,new T.BoxGeometry(w,h,l),x,y,z,rx,0,0,both)
 let ball=(name,c,x,y,z,a,b,l,rx=0,both=false)=>{let g=new T.SphereGeometry(1,n(20,12,7),n(14,8,5));g.scale(a,b,l);g.computeVertexNormals();k.solid(name,c,g,x,y,z,rx,0,0,both)}
 let bar=(name,c,points,r,both=false)=>k.rod(name,c,points,r,both,n(9,6,4))
 let block=(name,c,w,h,l,r,x,y,z,rx=0)=>level?k.solid(name,c,block3(w,h,l,r),x,y,z,rx):box(name,c,w,h,l,x,y,z,rx)

 // --- wheels, whose points remember their axle so that the shader can roll them
 for(let z of [front,back]){
  let was=Object.fromEntries(Object.entries(k.bins).map(([name,b])=>[name,b.p.length/3])),wide=z<0?.04:.05
  k.solid('tyre',0x141414,new T.TorusGeometry(R-wide,wide,n(12,8,5),n(36,22,12)),0,R,z,0,PI/2)
  k.solid('alloy',0x202426,new T.TorusGeometry(R-.085,.016,n(8,6,4),n(32,20,10)),0,R,z,0,PI/2)
  k.solid('alloy',0x5d6266,new T.CylinderGeometry(.045,.045,.13,n(14,9,6)),0,R,z,0,0,PI/2)
  if(level)for(let i=0;i<5;i++){let b=i/5*2*PI;for(let e of fine?[-.12,.12]:[0])box('alloy',0x202426,.022,R-.1,fine?.02:.035,0,R+(R-.1)/2*cos(b+e),z+(R-.1)/2*sin(b+e),b+e)}
  if(level&&z<0)k.solid('alloy',0x9da2a5,new T.CylinderGeometry(.115,.115,.006,n(24,14,8)),.075,R,z,0,0,PI/2)
  for(let [name,b] of Object.entries(k.bins)){b.hub??=[];for(let i=was[name]||0;i<b.p.length/3;i++)b.hub[i]=z}}

 // --- fork, mudguards, frame and engine
 bar('chrome',0xb9bdc0,[[.085,R,front],[.085,.98,-.43]],.017,true)
 let guard=(z,a,b,r,w)=>k.skin('paint',WHITE,(t,x)=>[x,R+(r-.012*(x/w)**2)*sin(t),z-(r-.012*(x/w)**2)*cos(t)],span(a,b,n(14,8,4)),span(-w,w,n(4,2,1)),{both:false,from:[0,R,z]})
 guard(front,.5,2.5,R+.035,.06);guard(back,.9,2.75,R+.06,.075)
 bar('trim',DARK,[[.1,R,back],[.1,.4,.12]],.02,true) // swing arm
 bar('chrome',0x8f9497,[[.13,R+.02,back],[.15,.72,.42]],.022,true) // shock absorbers
 bar('trim',DARK,[[0,.93,-.4],[0,.52,-.24],[0,.3,-.08],[0,.3,.2]],.024);bar('trim',DARK,[[0,.86,-.34],[0,.7,.2],[0,.72,.62]],.026)
 box('trim',0x2b2f32,.2,.2,.34,0,.4,.02);k.solid('trim',0x3a3f42,new T.CylinderGeometry(.075,.08,.22,n(14,9,6)),0,.58,-.08,-.2)
 if(level)for(let i=0;i<5;i++)box('trim',0x54595c,.19,.008,.18,0,.5+i*.04,-.065-i*.008,-.2)
 if(level)k.solid('alloy',0x767b7e,new T.CylinderGeometry(.095,.095,.27,n(20,12,8)),0,.39,.06,0,0,PI/2)
 bar('chrome',0x9a9fa2,[[.06,.56,-.17],[.1,.36,-.27],[.14,.26,-.02],[.16,.31,.3]],.02);bar('chrome',0xa9aeb1,[[.165,.31,.28],[.18,.44,.86]],.038) // exhaust
 bar('trim',DARK,[[.1,.35,.12],[.25,.35,.12]],.014,true) // where the feet go
 if(level)bar('trim',DARK,[[-.1,.33,.06],[-.2,.1,.2]],.011) // the side stand

 // --- tank, panels, seat
 ball('paint',WHITE,0,.83,-.15,.135,.125,.26,-.1);k.solid('chrome',0xc6cacc,new T.CylinderGeometry(.03,.03,.014,n(14,8,6)),0,.952,-.17)
 ball('paint',WHITE,.09,.68,.2,.04,.1,.2,0,true);ball('paint',WHITE,.07,.74,.52,.055,.07,.26,.08,true)
 block('cloth',0x17191a,.24,.085,.68,.035,0,.815,.32)
 // --- lamp, dials, bars and mirrors
 ball('paint',WHITE,0,.93,-.5,.125,.14,.09);k.solid('head',0xe8eef0,new T.SphereGeometry(.088,n(18,12,8),n(8,5,3),0,2*PI,0,PI/2).scale(1,.35,1),0,.92,-.565,-PI/2)
 k.solid('lens',0xffffff,new T.CircleGeometry(.092,n(20,12,8)),0,.92,-.603,0,PI)
 ball('gloss',DARK,0,1.075,-.5,.11,.045,.06,.5)
 for(let s of [-1,1]){ball('head',0xf0a030,s*.17,.9,-.5,.035,.025,.03);ball('tail',0xb35a10,s*.13,.66,.86,.03,.022,.028)}
 bar('trim',DARK,[[0,1,-.44],[.12,1.02,-.45],[.24,1.06,-.42],[.38,1.045,-.34]],.013,true);bar('cloth',0x0d0e0f,[[.28,1.057,-.395],[.4,1.043,-.33]],.019,true)
 if(level){bar('trim',DARK,[[.24,1.07,-.42],[.28,1.24,-.44]],.007,true);ball('trim',DARK,.3,1.27,-.435,.06,.04,.018,0,true);k.solid('chrome',0xdfe6ea,new T.CircleGeometry(.048,n(16,10,6)).scale(1.1,.75,1),.3,1.27,-.415,0,0,0,true)}
 // --- tail lamp and number plate
 ball('tail',0x9a0d0b,0,.74,.86,.075,.04,.04);if(level){box('trim',DARK,.3,.085,.012,0,.56,.945);k.solid('plate',WHITE,new T.PlaneGeometry(.28,.062),0,.56,.953)}
 // --- the box on its rack, with a lid, and the name on three sides
 bar('trim',DARK,[[.13,.78,.5],[.17,.86,.56],[.17,.86,.95]],.012,true)
 block('paint',WHITE,.52,.44,.5,.035,0,1.09,.7);block('paint',WHITE,.545,.085,.525,.03,0,1.345,.7)
 box('trim',DARK,.532,.014,.512,0,1.3,.7);if(level)box('trim',DARK,.07,.06,.02,0,1.29,.965)
 let label=(x,y,z,ry,w)=>{let [X,Y,U,V]=SHEET,h=w*V/U,c=cos(ry),s=sin(ry),p=[],q=[],t=[];for(let [i,j] of [[0,0],[1,0],[1,1],[0,1]]){let a=(i-.5)*w;p.push([x+a*c,y+(j-.5)*h,z-a*s]);q.push([s,0,c]);t.push([(X+U*i)/512,1-(Y+V*(1-j))/PLATES])}k.twice('decal',WHITE,p,q,[0,1,2,0,2,3],false,t)}
 let off=[.012,.006,.004][level];label(0,1.1,.95+off,0,.44);label(.26+off,1.1,.7,PI/2,.44);label(-.26-off,1.1,.7,-PI/2,.44)

 // --- the rider
 let {hip:[,H,Z],neck:[,N,Y],hand,foot}=SEAT,limb=(name,c,a,b,r)=>{let g=new T.CylinderGeometry(r[0],r[1],1,n(10,7,5)),u=new T.Vector3(...a),v=new T.Vector3(...b),l=u.distanceTo(v);g.scale(1,l,1);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),u.clone().sub(v).normalize()));k.solid(name,c,g,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,0,0,0,true);ball(name,c,...b,r[1],r[1],r[1],0,true)}
 let coat=new T.Color(TEAL).getHex()
 ball('rider',coat,0,(H+N)/2-.02,(Z+Y)/2+.01,.18,.31,.125,-.28);ball('rider',coat,0,N-.06,Y+.02,.2,.09,.11);ball('rider',CLOTH,0,H-.01,Z,.17,.1,.15)
 if(level)k.skin('rider',0xdfe3e4,(t,y)=>[.186*sin(t),y,Z+.02-(y-H)*.29+.131*cos(t)],span(0,2*PI,n(24,14,8)),[H+.2,H+.24],{both:false,from:[0,H+.2,Z-.05]}) // the reflective band
 let elbow=[.33,1.13,-.03],knee=[.17,.8,-.23]
 limb('rider',coat,[.19,N-.05,Y],elbow,[.062,.055]);limb('rider',SKIN,elbow,[hand[0],hand[1]+.03,hand[2]-.02],[.04,.03]);ball('rider',SKIN,hand[0],hand[1]+.02,hand[2]-.06,.036,.036,.05,0,true)
 limb('rider',CLOTH,[.09,H,Z-.02],knee,[.085,.062]);limb('rider',CLOTH,knee,[foot[0],foot[1]+.09,foot[2]+.02],[.06,.045]);block('rider',SHOE,.09,.08,.26,.03,foot[0],foot[1]+.03,foot[2]-.05);block('rider',SHOE,.09,.08,.26,.03,-foot[0],foot[1]+.03,foot[2]-.05)
 limb('rider',SKIN,[0,N+.02,Y],[0,N+.14,Y-.04],[.05,.05])
 ball('helmet',coat,0,N+.225,Y-.04,.135,.145,.165);if(level)k.skin('helmet',0x0b0d0f,(t,y)=>[.139*sin(t)*(1-.35*y*y),N+.225+.07*y,Y-.04-.17*cos(t)*(1-.2*y*y)],span(-1.15,1.15,n(16,8,4)),span(-.9,.8,n(6,3,2)),{both:false,from:[0,N+.22,Y]})
 return {bins:k.bins}}

// The kind of a moving car, the nth on its lane. Buses and minibus taxis stay what they are, and a bike keeps off the motorways and the raised roads.
const fits=l=>!l.e?.o.deck&&l.speed<=13
const moving=(kind,l,n)=>kind!=='bus'&&kind!=='taxi'&&hour>=HOURS[0]&&hour<HOURS[1]&&fits(l)&&(n*.754877666+hash(l.id,l.dir*7))%1<SHARE?'sixty60':kind
// What is solid of it for whoever is on foot: the bike, the box and the rider if there is one, as upright boxes [x, z from, z to, y from, y to].
// The same list as trafficSolid() in index.html makes: nine numbers and how level the piece is
const HULL=[[.17,-.93,.93,.05,.95],[.4,-.45,-.3,.95,1.1],[.27,.44,.97,.85,1.39]],BODY=[.22,-.2,.36,.8,1.7]
function solid(o){
 let e=o.matrix,on=o.run?.[3]>0,was=o.solid9;if(was&&was.on===on&&was.x===e[12]&&was.z===e[14]&&was.u===e[4])return was.list
 let list=[],at=(x,y,z)=>[0,1,2].map(i=>e[i]*x+e[4+i]*y+e[8+i]*z+e[12+i]),quad=(a,b,c,d,level)=>list.push([[...a,...b,...c],level],[[...a,...c,...d],level])
 for(let [w,z0,z1,y0,y1] of on?[...HULL,BODY]:HULL){
  let [a,b,c,d,A,B,C,D]=[y0,y1].flatMap(y=>[at(-w,y,z0),at(w,y,z0),at(w,y,z1),at(-w,y,z1)]);quad(a,b,B,A,0);quad(b,c,C,B,0);quad(c,d,D,C,0);quad(d,a,A,D,0);quad(A,B,C,D,1)}
 o.solid9={on,x:e[12],z:e[14],u:e[4],list};return list}
// how a bike is seen from the side, for what rolls into it: see outlineOf in city/knock.js
const outline={W:.24,L:.95,low:.12,belt:9,high:1.38,slant:0,ends:[.2,.1],bow:[0,0],R:.3,line:[[-.95,.6],[-.55,1],[-.3,1.05],[.42,.88],[.46,1.38],[.95,1.38]]}
CITY.sixty60={shape,build,signs,moving,fits,solid,outline,SEAT,TEAL}
}
