'use strict'
// The doors and the sliding gate of the player's garage off Worcester Road (city/home-garage-row.js draws the rest). They open when the
// player comes near, in a car or on foot. A car that stands still inside, or that the player gets out of there, is put straight and mended.
// The supercar or the Golf is the player's own car from then on, see keep() in city/garage.js, and any other is theirs to keep, see keepAny().
;(()=>{
const H=CITY.homeGarage,{at,back,DOORS,HOME,DEEP,SET,HIGH,FRONT,GATE}=H,V3=T.Vector3
const NEAR=11,LEFT=15,SPEED=.75 // metres off the doors at which they open and shut, and how fast: whole openings in a second
const middle=(SET+DEEP)/2-.05,face=Math.atan2(...H.way(0,1))
const BAYS=[3.6,7.72].map(u=>[...at(u,middle),face]) // where cars stand: x, z and the way they look, out to the yard
H.holds=(x,z)=>{let [u,n]=back(x,z);return u>0&&u<HOME&&n<-1&&n>DEEP}
// the single bay for the car that waits, or the other one. cars: what may be in the way
H.free=cars=>[BAYS[1],BAYS[0]].find(([x,z])=>!cars.some(o=>hypot(o.x-x,o.z-z)<2.6))

const steel=new T.MeshStandardMaterial({vertexColors:true,roughness:.6,envMapIntensity:.55})
function shape9(parts){ // boxes in one shape: [x, y, z, width, height, depth, colour]
 let p=[],n=[],c=[],index=[]
 for(let [x,y,z,w,h,d,col] of parts){let g=new T.BoxGeometry(w,h,d).translate(x,y,z),k=p.length/3,t=new T.Color(col);p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array);for(let i=0;i<24;i++)c.push(t.r,t.g,t.b);for(let i of g.index.array)index.push(k+i)}
 let g=new T.BufferGeometry();for(let [k,a] of [['position',p],['normal',n],['color',c]])g.setAttribute(k,new T.Float32BufferAttribute(a,3));g.setIndex(index);return g}
const add=o=>{o.castShadow=o.receiveShadow=true;o.userData.solid=false;S.add(o);return o}

// ---------------------------------------------------------------- the doors: five boards that run up a rail and lie under the ceiling
const BOARDS=5,TALL=HIGH/BOARDS,BEND=.28,IN=SET-.06
const slats=shape9([[0,TALL/2,0,1,TALL,.03,0x33231b],...[0,1,2,3].map(i=>[0,(i+.5)*TALL/4,.022,1,TALL/4-.022,.022,H.BROWN])])
const doors=DOORS.map(([a,b])=>{let o=add(new T.InstancedMesh(slats,steel,BOARDS));o.frustumCulled=false
 return {o,a:a-.05,b:b+.05,y:Math.min(gnd(...at(a,0)),gnd(...at(b,0)))-.02}})
const rail=s=>{ // the height and n at this length of the rail
 if(s<HIGH)return [s,IN]
 let t=(s-HIGH)/BEND;return t<PI/2?[HIGH+BEND*sin(t),IN-BEND*(1-cos(t))]:[HIGH+BEND,IN-BEND-(s-HIGH-BEND*PI/2)]}
const M=new T.Matrix4(),across=new V3(U9(1,0)[0],0,U9(1,0)[1])
function U9(u,n){return H.way(u,n)}
function hang(){
 for(let d of doors){let x=(d.a+d.b)/2
  for(let i=0;i<BOARDS;i++){let s=i*TALL+door.open*(HIGH+.16),[y,n]=rail(s),[Y,m]=rail(s+TALL),l=hypot(Y-y,m-n),[p,q]=at(x,n),[e,f]=H.way(0,(m-n)/l),up=new V3(e,(Y-y)/l,f),out=new V3().crossVectors(across,up).negate()
   if(out.dot(new V3(...[H.way(0,1)[0],0,H.way(0,1)[1]]))<-.01||up.y<.01&&out.y>0)out.negate()
   let side=new V3().crossVectors(up,out);M.makeBasis(side.multiplyScalar(d.b-d.a),up,out).setPosition(p,d.y+y,q);d.o.setMatrixAt(i,M)}
  d.o.instanceMatrix.needsUpdate=true}}

// ---------------------------------------------------------------- the gate: it slides behind the wall
const WIDE=GATE[1]-GATE[0],GN=[at(FRONT+.24,GATE[0]),at(FRONT+.24,GATE[1])],GY=GN.map(q=>gnd(...q))
const gate9=add(new T.Mesh(shape9([...[.12,.72,1.62].map(y=>[0,y,0,WIDE,.07,.05,H.BLACK]),[0,.62,0,WIDE,.2,.03,H.BLACK],...[-1,1].map(s=>[s*(WIDE/2-.04),.9,0,.08,1.8,.06,H.BLACK]),
 ...Array.from({length:Math.floor(WIDE/.13)},(_,i)=>[-WIDE/2+(i+.5)*.13,.96,0,.022,1.68,.022,H.BLACK])]),steel))
gate9.matrixAutoUpdate=false
const slope=(GY[1]-GY[0])/WIDE
function roll(){let shift=-gate.open*(WIDE-.1),n=(GATE[0]+GATE[1])/2+shift,[x,z]=at(FRONT+.24,n),a=new V3(...[H.way(0,1)[0],slope,H.way(0,1)[1]]).normalize(),b=new V3(across.x,0,across.z).negate()
 gate9.matrix.makeBasis(a,new V3(0,1,0),b).setPosition(x,(GY[0]+GY[1])/2+slope*shift,z);gate9.matrixWorldNeedsUpdate=true;gate.at=n}

// ---------------------------------------------------------------- what stops cars and feet
const wall=(u0,n0,u1,n1,low,high)=>{let [x,z]=at(u0,n0),[X,Z]=at(u1,n1),a=[x,low,z],b=[X,low,Z],c=[X,high,Z],d=[x,high,z];return [[[...a,...b,...c],0],[[...a,...c,...d],0]]}
const lines=list=>list.map(([u0,n0,u1,n1])=>solid(...at(u0,n0),...at(u1,n1),.06,false))
const door={open:0,edges:lines(doors.map(d=>[d.a,IN,d.b,IN])),shut:doors.flatMap(d=>wall(d.a,IN,d.b,IN,d.y,d.y+HIGH))}
const gate={open:0,edges:lines([[FRONT+.24,GATE[0],FRONT+.24,GATE[1]]]),at:0}
onfoot.movers.push({x:at(HOME/2,IN)[0],z:at(HOME/2,IN)[1],r:HOME/2+1,solids:()=>door.open<.8?door.shut:[]},
 {x:GN[0][0],z:GN[0][1],r:WIDE+2,solids:()=>wall(FRONT+.24,gate.at-WIDE/2,FRONT+.24,gate.at+WIDE/2,Math.min(...GY),Math.max(...GY)+1.8)})
for(let q of [door,gate]){q.firm=true;q.free=on=>{if(on!==q.firm)return;q.firm=!on;q.edges.forEach(on?offGrid:onGrid)}}
hang();roll()

// ---------------------------------------------------------------- once a frame
const cars=()=>[{x:pos.x,z:pos.z},...CITY.garage.blocks]
const between=(u0,u1,n0,n1)=>cars().some(o=>{let [u,n]=back(o.x,o.z);return u>u0&&u<u1&&n>n0&&n<n1})
// The rattle of the boards, or the hum of the gate, for as long as they move
let rumble=null,said=false
function sound9(on){
 if(!motorCtx||motorCtx.state!=='running')return
 if(!rumble){if(!on)return;let s=motorCtx.createBufferSource(),b=motorCtx.createBuffer(1,motorCtx.sampleRate,motorCtx.sampleRate),d=b.getChannelData(0),f=motorCtx.createBiquadFilter(),g=motorCtx.createGain()
  for(let i=0;i<d.length;i++){let t=i/motorCtx.sampleRate;d[i]=(Math.random()*2-1)*(.25+.75*Math.exp(-(t*14%1)*9))+.3*sin(2*PI*100*t)}
  s.buffer=b;s.loop=true;f.type='lowpass';f.frequency.value=900;g.gain.value=0;s.connect(f);f.connect(g);g.connect(motorCtx.destination);s.start();rumble=g}
 rumble.gain.setTargetAtTime(on&&!muted&&!paused?.09*ambient9.value/65:0,motorCtx.currentTime,.05)}
function move(q,want,dt,draw){
 let was=q.open;q.open=clamp(was+(want?1:-1)*SPEED*dt,0,1);if(q.open===was)return false
 q.free(q.open>.8);draw();return true}

// the car the player has just stopped is put straight in its bay
let visited=false,still=0,glide=null,done=false
function parking(dt){
 let [u,n]=back(pos.x,pos.z),inside_=u>.4&&u<HOME&&n<-1.3&&n>DEEP
 if(!inside_){still=0;done=false;glide=null;return}
 if(glide){let g=glide,k=(g.t=Math.min(1,g.t+dt/.9),g.t*g.t*(3-2*g.t));pos.x=g.x+(g.X-g.x)*k;pos.z=g.z+(g.Z-g.z)*k;a=followYaw=travel=g.a+g.turn*k;v=0;if(g.t===1)glide=null;return}
 if(done||Math.abs(v)>.3||!walk&&(keys.w||keys.s||keys.arrowup||keys.arrowdown)){still=0;return}
 if((still+=dt)<.35&&!walk)return
 done=true
 let others=CITY.garage.blocks,bay=BAYS.filter(b=>!others.some(o=>hypot(o.x-b[0],o.z-b[1])<2.6)).sort((p,q)=>hypot(p[0]-pos.x,p[1]-pos.z)-hypot(q[0]-pos.x,q[1]-pos.z))[0]
 if(bay&&!walk){let turn=Math.atan2(sin(bay[2]-a),cos(bay[2]-a));if(Math.abs(turn)>PI/2)turn-=Math.sign(turn)*PI;glide={t:0,x:pos.x,z:pos.z,X:bay[0],Z:bay[1],a,turn}}
 let first=!CITY.garage.bought,another=!first&&CITY.garage.mine&&!CITY.garage.mine.own;CITY.garage.mend()
 if(!CITY.garage.keep()){if(CITY.garage.keepAny())CITY.response.tell(`This ${CITY.garage.spec(CITY.garage.mine.kind).name} is yours to keep. It will be here the next time you play`,false,8);return}
 CITY.response.tell(ours===GOLF?'You start in the Golf again from now on. The supercar waits in here':first?'The supercar is yours! You start with it from now on, and the Golf waits in here. Park the Golf here to change back':another?'This one is yours now, in place of the supercar you had':'You start in the supercar again from now on. The Golf waits in here',false,8)}

H.step=dt=>{
 let p=walk?person:pos,[u,n]=back(p.x,p.z),off=hypot(Math.max(-u,0,u-HOME),Math.max(DEEP-n,0,n)),before=hypot(Math.max(0,Math.abs(n-(GATE[0]+GATE[1])/2)-WIDE/2),u-FRONT)
 if(off>70){if(door.open||gate.open)for(let [q,draw] of [[door,hang],[gate,roll]]){q.open=0;q.free(false);draw()}
  if(rumble)sound9(false);door.near=false;if(visited){visited=false;CITY.garage.stow()}}
 else{
  visited=true;door.near=off<(door.near?LEFT:NEAR)
  gate.near=before<(gate.near?15:walk?6:12)||u>FRONT&&u<HOME+3&&n>DEEP-1&&n<8.4&&off<LEFT
  let went=move(door,door.near&&!mall?.on||between(0,HOME,IN-2.7,IN+2.7),dt,hang)
  went=move(gate,gate.near||between(FRONT-2.7,FRONT+3,GATE[0]-1,GATE[1]+1),dt,roll)||went
  sound9(went)
  parking(dt)}
 // the first time somebody drives off in the supercar
 if(!said&&!walk&&CITY.garage.mine?.kind==='supercar'&&!CITY.garage.bought&&Math.abs(v)>4){said=true;CITY.response.tell('Park it in your garage on Worcester Road in Sea Point and it is yours to keep. The map (M) shows the way',false,9)}}

// A new game begins in the player's own car, and the other one stands here
if(CITY.garage.favourite==='supercar'&&!CITY.drove)CITY.garage.begin()
if(!CITY.drove||!CITY.garage.placed)CITY.garage.stow(true)
})()
