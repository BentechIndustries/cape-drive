// The warehouse mission: 6 Spencer Road in Salt River, closed off from the street. Skollies climb in over the walls,
// round after round, and the player fights them off by hand for as long as possible.
//
// It is a scene of its own, like the inside of the mall. While it runs, this file stands in for `mall` (see `arena`
// below), so the city is neither drawn nor moved and nothing here is built before the first visit. The building,
// its neighbours and the street are drawn by city/spencer-road.js, which was made after pictures. The inside, the fire
// escape and what lies about are made up, because no picture shows them. Places are given as
// [u, v] as in that file: u along the front from Albert Road, v back from the street, both in metres. The floor is y = 0.
;(()=>{
const O=[7383.1,1476.8],U=[.62446,-.78106],at=(u,v)=>[O[0]+u*U[0]-v*U[1],O[1]+u*U[1]+v*U[0]]
const back=(x,z)=>[(x-O[0])*U[0]+(z-O[1])*U[1],(z-O[1])*U[0]-(x-O[0])*U[1]]
const EAVE=9.7,RIDGE=12.2,DECK=4.6 // of the hall; DECK is the floor of the gallery inside it
const HALL=[47,87.1,0,11.4],SHED=[49,63.7,14,31]
const headingOf=(du,dv)=>Math.atan2(du*U[0]-dv*U[1],du*U[1]+dv*U[0]) // as h.r: the way someone faces

// ---------------------------------------------------------------- how hard it is
const BREAK=6 // seconds between rounds
const inRound=n=>Math.min(40,3+2*n),atOnce=n=>Math.min(12,3+n) // how many come, and how many of them are there at a time
const gritFor=n=>1+Math.min(4,Math.floor(n/3))+Math.floor(Math.random()*2.2) // blows it takes, up to a point
const paceFor=n=>Math.min(6,3.5+.17*n+Math.random()*.6),climbFor=n=>Math.min(4.6,2.1+.16*n) // metres a second
const hittersFor=n=>Math.min(4,1+Math.floor(n/3)) // how many swing without waiting for each other
const LIE=6 // seconds a body stays

// The neighbourhood as plain boxes for the view from the roof. They are taken from the horizon of city/city.js now,
// because the boxes of a square go once the square itself is loaded.
const VIEW=1000,around=[]
for(let o of S.children){
 let top=o.isInstancedMesh&&o.geometry.attributes.roof;if(!top||!o.boundingSphere||hypot(o.boundingSphere.center.x-O[0],o.boundingSphere.center.z-O[1])-o.boundingSphere.radius>VIEW)continue
 let a=o.instanceMatrix.array,c=o.instanceColor.array
 for(let i=0;i<o.count;i++){
  let e=a.slice(i*16,i*16+16),[u,v]=back(e[12],e[14]);if(hypot(u-67,v-18)>VIEW||CITY.spencer?.within(u,v,CITY.spencer.clear))continue
  around.push([e,[...c.slice(i*3,i*3+3)],[...top.array.slice(i*3,i*3+3)]])}}

// ---------------------------------------------------------------- building
const bins={},tone=c=>new T.Color(c).toArray()
let shapes=[] // what can be walked on and bumped into
// Four corners in order round the outside. uv in metres; every material says how wide its picture is.
function quad(bin,p,col,uv,hard=true){ // bin 'solid': drawn by city/spencer-road.js, only bumped into here
 if(bin==='solid'){if(hard)shapes.push(p);return}
 let b=bins[bin]??={p:[],n:[],c:[],u:[],i:[]},k=b.p.length/3
 let ax=p[1][0]-p[0][0],ay=p[1][1]-p[0][1],az=p[1][2]-p[0][2],bx=p[2][0]-p[0][0],by=p[2][1]-p[0][1],bz=p[2][2]-p[0][2]
 let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx,l=hypot(nx,ny,nz)||1,c=tone(col),s=SIZE_[bin]||1
 p.forEach((q,j)=>{b.p.push(...q);b.n.push(nx/l,ny/l,nz/l);b.c.push(...c);b.u.push(uv?uv[j][0]/s:0,uv?uv[j][1]/s:0)})
 b.i.push(k,k+1,k+2,k,k+2,k+3);if(hard)shapes.push(p)}
const SIZE_={plaster:4,brick:1.6,sheet:2.4,floor:5,tar:7,yard:6,moss:1.4,wood:1.2,window:1,wire:1.2,mesh:.5}
const P=(u,v,y)=>{let [x,z]=at(u,v);return [x,y,z]}
function box(bin,u0,u1,v0,v1,y0,y1,col,{hard=true,top=col,turn=0,bottom=true}={}){
 let cu=(u0+u1)/2,cv=(v0+v1)/2,c=cos(turn),s=sin(turn),Q=(u,v,y)=>P(cu+(u-cu)*c-(v-cv)*s,cv+(u-cu)*s+(v-cv)*c,y),w=u1-u0,d=v1-v0,h=y1-y0
 let side=(a,b,l)=>quad(bin,[Q(...a,y0),Q(...b,y0),Q(...b,y1),Q(...a,y1)],col,[[0,0],[l,0],[l,h],[0,h]],hard)
 side([u0,v0],[u1,v0],w);side([u1,v0],[u1,v1],d);side([u1,v1],[u0,v1],w);side([u0,v1],[u0,v0],d)
 quad(bin,[Q(u0,v0,y1),Q(u1,v0,y1),Q(u1,v1,y1),Q(u0,v1,y1)],top,[[0,0],[w,0],[w,d],[0,d]],hard)
 if(bottom&&y0>.02)quad(bin,[Q(u0,v0,y0),Q(u0,v1,y0),Q(u1,v1,y0),Q(u1,v0,y0)],col,[[0,0],[0,d],[w,d],[w,0]],hard)}
// A straight bar between two points [u, v, y]
function bar(bin,a,b,w,col,hard=false){
 let A=new T.Vector3(...P(...a)),B=new T.Vector3(...P(...b)),d=B.clone().sub(A),l=d.length();d.normalize()
 let x=new T.Vector3().crossVectors(d,Math.abs(d.y)>.9?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize().multiplyScalar(w/2),y=new T.Vector3().crossVectors(d,x).normalize().multiplyScalar(w/2)
 let k=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>x.clone().multiplyScalar(i).addScaledVector(y,j)),pt=(o,i)=>o.clone().add(k[i]).toArray()
 for(let i=0;i<4;i++){let j=(i+1)%4;quad(bin,[pt(A,i),pt(A,j),pt(B,j),pt(B,i)],col,[[0,0],[w,0],[w,l],[0,l]],hard)}}
// A wall .24 thick from a to b, with openings [from, to, low, high]. out and inn: [material, colour] of its two faces, where
// `out` is on the left when walking from a to b
const THICK=.24
function wall(a,b,y0,y1,out,inn=out,holes=[]){
 let l=hypot(b[0]-a[0],b[1]-a[1]),t=[(b[0]-a[0])/l,(b[1]-a[1])/l],n=[-t[1],t[0]],Q=(s,y,d)=>P(a[0]+t[0]*s-n[0]*d,a[1]+t[1]*s-n[1]*d,y)
 let face=(s0,s1,l_,h_)=>{for(let [d,[bin,col]] of [[0,out],[THICK,inn]])quad(bin,[Q(s0,l_,d),Q(s1,l_,d),Q(s1,h_,d),Q(s0,h_,d)],col,[[s0,l_],[s1,l_],[s1,h_],[s0,h_]])}
 let cuts=[...new Set([0,l,...holes.flatMap(h=>[h[0],h[1]])])].sort((p,q)=>p-q)
 for(let i=1;i<cuts.length;i++){let s0=cuts[i-1],s1=cuts[i],m=(s0+s1)/2,y=y0;for(let h of holes.filter(h=>h[0]<m&&h[1]>m).sort((p,q)=>p[2]-q[2])){if(h[2]>y)face(s0,s1,y,h[2]);y=h[3]}if(y<y1)face(s0,s1,y,y1)}
 for(let [s0,s1,l_,h_] of holes){let [bin,col]=out[0]==='solid'?inn:out,E=(s,y)=>[Q(s,y,0),Q(s,y,THICK)],put=(p,q)=>quad(bin,[p[0],p[1],q[1],q[0]],col,[[0,0],[THICK,0],[THICK,1],[0,1]])
  put(E(s0,l_),E(s0,h_));put(E(s1,l_),E(s1,h_));put(E(s0,h_),E(s1,h_));if(l_>y0+.01)put(E(s0,l_),E(s1,l_))}
 quad(out[0],[Q(0,y1,0),Q(l,y1,0),Q(l,y1,THICK),Q(0,y1,THICK)],out[1],[[0,0],[l,0],[l,THICK],[0,THICK]])}
// Panes stand a little off the wall: from a to b as above, middle s, width w. d is the distance from the outer face
function pane(a,b,s,w,y0,y1,d,lit=1){
 let l=hypot(b[0]-a[0],b[1]-a[1]),t=[(b[0]-a[0])/l,(b[1]-a[1])/l],n=[-t[1],t[0]],Q=(s,y)=>P(a[0]+t[0]*s+n[0]*d,a[1]+t[1]*s+n[1]*d,y)
 quad('window',[Q(s-w/2,y0),Q(s+w/2,y0),Q(s+w/2,y1),Q(s-w/2,y1)],new T.Color().setScalar(lit),[[0,0],[Math.round(w/1.4),0],[Math.round(w/1.4),Math.round((y1-y0)/1.4)],[0,Math.round((y1-y0)/1.4)]],false)}
const row=(a,b,from,to,step,w,y0,y1,d,lit)=>{for(let s=from;s<=to;s+=step)pane(a,b,s,w,y0,y1,d,lit)}
// A pitched roof with its ridge along u. The underside is lower, so there is a roof to stand on and one to look up at
function pitched(u0,u1,v0,v1,eave,ridge,col,under,bin='sheet'){
 let m=(v0+v1)/2,o=.3,low=eave-o*(ridge-eave)/(m-v0)
 for(let [a,b] of [[v0-o,m],[v1+o,m]]){let l=hypot(b-a,ridge-low);quad(bin,[P(u0,a,low),P(u1,a,low),P(u1,b,ridge),P(u0,b,ridge)],col,[[u0,0],[u1,0],[u1,l],[u0,l]].map(([s,t])=>[s,t]));if(under)quad(bin,[P(u0,a,low-.16),P(u0,b,ridge-.16),P(u1,b,ridge-.16),P(u1,a,low-.16)],under,[[u0,0],[u0,l],[u1,l],[u1,0]])
  quad(bin,[P(u0,a,low-.16),P(u1,a,low-.16),P(u1,a,low),P(u0,a,low)],col,[[0,0],[1,0],[1,.1],[0,.1]],false)}}
const gable=(u,v0,v1,eave,ridge,[bin,col])=>quad(bin,[P(u,v0,eave-.02),P(u,(v0+v1)/2,ridge-.02),P(u,v1,eave-.02),P(u,(v0+v1)/2,eave-.02)],col,[[v0,eave],[(v0+v1)/2,ridge],[v1,eave],[(v0+v1)/2,eave]])
// Steps along u from [u0, y0] to [u1, y1]
function stairs(u0,u1,v0,v1,y0,y1,col){
 let n=Math.ceil((y1-y0)/.21),d=(u1-u0)/n,r=(y1-y0)/n
 for(let i=0;i<n;i++){let a=u0+d*i,b=a+d*1.06;box('steel',Math.min(a,b),Math.max(a,b),v0,v1,y0+r*(i+1)-.05,y0+r*(i+1),col)}
 for(let v of [v0,v1]){bar('steel',[u0,v,y0+.02],[u1,v,y1-.1],.12,0x2f3437);bar('steel',[u0,v,y0+1],[u1,v,y1+1],.05,0xc9a227);for(let i=0;i<=n;i+=4)bar('steel',[u0+d*i,v,y0+r*i],[u0+d*i,v,y0+r*i+1],.04,0xc9a227)}}
function rail(a,b,y,col=0xc9a227){ // can be vaulted
 let l=hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/1.5));for(let h of [.5,1])bar('steel',[...a,y+h],[...b,y+h],.05,col)
 for(let i=0;i<=n;i++){let u=a[0]+(b[0]-a[0])*i/n,v=a[1]+(b[1]-a[1])*i/n;bar('steel',[u,v,y],[u,v,y+1],.05,col)}
 shapes.push([P(...a,y),P(...b,y),P(...b,y+1),P(...a,y+1)])}
const wires=[]
function wire(a,b,y,h=.75){ // razor wire: nothing is solid here. The player is held by inside(), and skollies leap it or wade through
 wires.push([a,b,y,y+h])
 let l=hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/l*.28,-(b[0]-a[0])/l*.28];for(let k of [-1,1])quad('wire',[P(a[0]-n[0]*k,a[1]-n[1]*k,y),P(b[0]-n[0]*k,b[1]-n[1]*k,y),P(b[0]+n[0]*k,b[1]+n[1]*k,y+h),P(a[0]+n[0]*k,a[1]+n[1]*k,y+h)],0xffffff,[[0,0],[l,0],[l,h*1.6],[0,h*1.6]],false)
 for(let i=0,m=Math.max(1,Math.round(l/3));i<=m;i++){let u=a[0]+(b[0]-a[0])*i/m,v=a[1]+(b[1]-a[1])*i/m;bar('steel',[u,v,y-.1],[u,v,y+h],.05,0x4a4f52)}}
function drum(u,v,y,col,r=.29,h=.88){
 let n=10,q=i=>[u+r*cos(i/n*2*PI),v+r*sin(i/n*2*PI)]
 for(let i=0;i<n;i++){let a=q(i),b=q(i+1);quad('steel',[P(...a,y),P(...b,y),P(...b,y+h),P(...a,y+h)],col,[[0,0],[1,0],[1,1],[0,1]]);quad('steel',[P(u,v,y+h),P(...a,y+h),P(...b,y+h),P(u,v,y+h)],new T.Color(col).multiplyScalar(.8),null)}}
const WOOD=[0xb58b5c,0xa67c4e,0xc19a6b,0x95704a]
function crate(u,v,y,s=1,turn=0,i=0){let h=s/2;box('wood',u-h,u+h,v-h,v+h,y,y+s,WOOD[i%4],{turn})}
function pallets(u,v,n,turn=0){for(let i=0;i<n;i++){let y=i*.15;box('wood',u-.6,u+.6,v-.5,v+.5,y+.1,y+.14,WOOD[i%4],{turn:turn+.05*(i%3-1),hard:false});for(let k of [-.44,0,.44])box('wood',u-.6,u+.6,v+k-.05,v+k+.05,y,y+.1,0x7d5c3a,{turn,hard:false})}
 let c=cos(turn),s=sin(turn),q=(a,b,y)=>P(u+a*c-b*s,v+a*s+b*c,y),h=n*.15,k=[[-.6,-.5],[.6,-.5],[.6,.5],[-.6,.5]];shapes.push(k.map(w=>q(...w,h)));for(let i=0;i<4;i++){let a=k[i],b=k[(i+1)%4];shapes.push([q(...a,0),q(...b,0),q(...b,h),q(...a,h)])}}
function rack(u0,u1,v0,v1,levels){
 for(let u of [u0,(u0+u1)/2,u1])for(let v of [v0,v1])bar('steel',[u,v,0],[u,v,levels*1.2+.3],.08,0x2d5a86,true)
 for(let l=1;l<=levels;l++){box('wood',u0,u1,v0,v1,l*1.2-.05,l*1.2,0x9b8768);for(let v of [v0,v1])bar('steel',[u0,v,l*1.2-.1],[u1,v,l*1.2-.1],.09,0xd07a2a)}
 for(let l=0;l<levels;l++)for(let u=u0+.5;u<u1-.3;u+=.85){let k=hash(u*3.1,l+v0);if(k<.3)continue;let s=.35+.25*hash(l,u),c=[0xb08a5a,0x9c7a4c,0x4d6b7a,0x8a4a3a][Math.floor(hash(u,v0+l)*4)];box(k>.8?'cloth':'wood',u-.36,u+.36,v0+.08,v1-.08,l*1.2+.01,l*1.2+s+.2,c,{hard:l<1})}}
function container(u0,u1,v0,v1,y,col){
 box('ribs',u0,u1,v0,v1,y+.02,y+2.55,col);for(let u of [u0,u1])for(let v of [v0,v1])bar('steel',[u,v,y],[u,v,y+2.58],.13,new T.Color(col).multiplyScalar(.7))}
function letters(text,a,b,y,h,d,ink,ground){ // a board on a wall from a to b, read from its right side
 let l=hypot(b[0]-a[0],b[1]-a[1]),cv=document.createElement('canvas');cv.width=512;cv.height=Math.max(32,Math.round(512*h/l));let g=cv.getContext('2d')
 if(ground){g.fillStyle=ground;g.fillRect(0,0,cv.width,cv.height)}g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';g.font=`bold ${cv.height*.72}px Arial`;g.fillText(text,256,cv.height*.54,490)
 let t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 let n=[(b[1]-a[1])/l*d,-(b[0]-a[0])/l*d],p=[P(a[0]+n[0],a[1]+n[1],y),P(b[0]+n[0],b[1]+n[1],y),P(b[0]+n[0],b[1]+n[1],y+h),P(a[0]+n[0],a[1]+n[1],y+h)],geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p.flat(),3));geo.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));geo.setIndex([0,1,2,0,2,3]);geo.computeVertexNormals()
 scene.add(new T.Mesh(geo,new T.MeshLambertMaterial({map:t,transparent:!ground,alphaTest:ground?0:.3,side:T.DoubleSide})))}

// ---------------------------------------------------------------- pictures for the surfaces, drawn here
function picture(size,draw,repeat=true){
 let c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'),size)
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;return t}
const speckle=(g,s,n,dark,light,big)=>{for(let i=0;i<n;i++){let k=hash(i,n),x=hash(i*1.7,3)*s,y=hash(i*2.3,7)*s,r=1+hash(i,11)*big;g.fillStyle=k<.5?dark:light;g.beginPath();g.ellipse(x,y,r,r*(.4+.6*k),k*7,0,7);g.fill()}}
const plain=c=>(g,s)=>{g.fillStyle=c;g.fillRect(0,0,s,s)}
const PICTURES={
 plaster:(g,s)=>{plain('#f0eeea')(g,s);speckle(g,s,260,'#d8d4cc33','#ffffff40',26);g.globalAlpha=.12;for(let i=0;i<14;i++){let x=hash(i,5)*s,l=g.createLinearGradient(0,0,0,s);l.addColorStop(0,'#4a4238');l.addColorStop(.7,'#4a423800');g.fillStyle=l;g.fillRect(x,0,3+hash(i,9)*9,s)}},
 brick:(g,s)=>{plain('#b8b0a4')(g,s);for(let r=0;r<16;r++)for(let k=-1;k<6;k++){let w=s/5,h=s/16,v=.82+.3*hash(k+9,r);g.fillStyle=`rgb(${235*v},${228*v},${222*v})`;g.fillRect(k*w+(r%2)*w/2+1.5,r*h+1.5,w-3,h-3)}},
 sheet:(g,s)=>{for(let x=0;x<s;x++){let k=.86+.14*sin(x/s*2*PI*12);g.fillStyle=`rgb(${245*k},${245*k},${245*k})`;g.fillRect(x,0,1,s)}speckle(g,s,70,'#7a4a2822','#ffffff22',24);g.fillStyle='#0002';g.fillRect(0,0,s,3)},
 ribs:(g,s)=>{for(let x=0;x<s;x++){let t=x/s*4%1,k=t<.35?1:t<.5?.72:t<.85?.88:.8;g.fillStyle=`rgb(${245*k},${245*k},${245*k})`;g.fillRect(x,0,1,s)}speckle(g,s,60,'#6a361c30','#ffffff20',12)},
 floor:(g,s)=>{plain('#d9d6cf')(g,s);speckle(g,s,500,'#00000012','#ffffff1c',34);speckle(g,s,26,'#2a221a2e','#2a221a18',46);g.strokeStyle='#0004';g.lineWidth=2;g.strokeRect(0,0,s,s);g.strokeStyle='#0002';g.beginPath();for(let i=0;i<5;i++){let x=hash(i,1)*s,y=hash(i,2)*s;g.moveTo(x,y);for(let k=0;k<6;k++)g.lineTo(x+=30*(hash(i,k)-.4),y+=30*(hash(k,i)-.4))}g.stroke()},
 yard:(g,s)=>{plain('#8f8e88')(g,s);speckle(g,s,3800,'#00000038','#ffffff4a',1.8);speckle(g,s,60,'#1412102a','#ffffff18',44);speckle(g,s,14,'#bdb49a66','#3a383466',20)},
 moss:(g,s)=>{plain('#b9b9a0')(g,s);speckle(g,s,900,'#2a30143a','#e8ecc03a',5)},
 tar:(g,s)=>{plain('#cfccc6')(g,s);speckle(g,s,2600,'#00000030','#ffffff38',2.4);speckle(g,s,30,'#1a161226','#ffffff14',50)},
 wood:(g,s)=>{plain('#e6ddcd')(g,s);for(let i=0;i<5;i++){let y=i*s/5,v=.86+.2*hash(i,4);g.fillStyle=`rgb(${240*v},${230*v},${214*v})`;g.fillRect(0,y+1.5,s,s/5-3);g.strokeStyle='#5a3f2433';for(let k=0;k<5;k++){let z=y+4+hash(i,k)*(s/5-8);g.beginPath();g.moveTo(0,z);g.bezierCurveTo(s*.3,z+4,s*.6,z-4,s,z);g.stroke()}g.fillStyle='#3a2a1a';for(let x of [5,s-9])g.fillRect(x,y+s/10-2,4,4)}},
 window:(g,s)=>{let l=g.createLinearGradient(0,0,s,s);l.addColorStop(0,'#a9bcc2');l.addColorStop(.5,'#6f8790');l.addColorStop(1,'#8da2a8');g.fillStyle=l;g.fillRect(0,0,s,s);speckle(g,s,40,'#3c463f40','#e6ece830',18);g.fillStyle='#2c3134';for(let i=0;i<=3;i++){g.fillRect(i*s/3-3,0,6,s);g.fillRect(0,i*s/3-3,s,6)}},
 wire:(g,s)=>{g.clearRect(0,0,s,s);g.strokeStyle='#c8cdd0';g.lineWidth=2.5;for(let i=-1;i<5;i++){g.beginPath();g.ellipse(i*s/4,s/2,s*.24,s*.44,0,0,7);g.stroke()}g.fillStyle='#e6eaec';for(let i=0;i<40;i++){let a=i*.63,x=(i%4)*s/4+s*.24*cos(a),y=s/2+s*.44*sin(a);g.fillRect(x-4,y-1,8,2.5);g.fillRect(x-1,y-4,2.5,8)}},
 mesh:(g,s)=>{g.clearRect(0,0,s,s);g.strokeStyle='#b9c0c3';g.lineWidth=5;g.strokeRect(0,0,s,s)}}

// ---------------------------------------------------------------- the place itself
const INSIDE=0xb9b8ae,CLEAN=['brick',INSIDE],REAL=['solid',0]
let scene=null,store=null,mats=null,sun_=null,hemi=null,lamps_=[],mountain=null
// Ways in that the real building doesn't have, [u0, u1, v0, v1, y0, y1]: smashed windows in the front, and doors to the yard
const SMASHED=[[52.15,53.65,3.05,4.7],[59.05,60.55,3.05,4.7],[77.43,80.17,1.5,2.9],[80.78,83.52,5,6.25]]
const DOORS=[[47.45,50.25,0,3.4],[62,64.8,0,3.4],[76.9,78.3,DECK,DECK+2.3],[85.53,86.63,.72,3]]
const SHED_DOORS=[[52,54.4,13.9,14.1,0,2.6],[48.9,49.1,23.6,26.2,0,2.8],[63.6,63.8,18.6,22.8,0,3.2]]
const CUT=[...SMASHED.map(([a,b,l,h])=>[a,b,-.1,.1,l,h]),...DOORS.map(([a,b,l,h])=>[a,b,11.3,11.5,l,h]),...SHED_DOORS]
const WING=v=>87.1+(v-11.4)*.0728 // the wing at the end of the yard stands at a slight angle
// a pitched roof that is only stood on, over any four corners as in city/spencer-road.js: a-b is one eave, d-c the other
function slopes(a,b,c,d,eave,rise){let m=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2],A=m(a,d),B=m(b,c);for(let [p,q] of [[a,b],[d,c]])quad('solid',[P(...p,eave),P(...q,eave),P(...B,eave+rise),P(...A,eave+rise)]);for(let [p,q,t] of [[a,d,A],[b,c,B]])quad('solid',[P(...p,eave),P(...q,eave),P(...t,eave+rise),P(...t,eave+rise)])}
function block_(p,y0,y1){p.forEach((a,i)=>{let b=p[(i+1)%p.length];quad('solid',[P(...a,y0),P(...b,y0),P(...b,y1),P(...a,y1)])});if(p.length===4)quad('solid',p.map(q=>P(...q,y1)))}
const four=(u0,u1,v0,v1)=>[[u0,v0],[u1,v0],[u1,v1],[u0,v1]]
function put(){
 let inn=CLEAN,[u0,u1,v0,v1]=HALL,cream=['plaster',0xe0d6b8]
 let flat=(bin,a,b,c,d,y,col)=>quad(bin,[P(a,c,y),P(a,d,y),P(b,d,y),P(b,c,y)],col,[[a,c],[a,d],[b,d],[b,c]],false)
 // ---- floors: the hall, and the rough patched tar of the driveway and the yard, with moss along the walls
 flat('floor',u0,u1,v0,v1,.004,0x8b8982);flat('floor',...SHED,.006,0x7d7a72);flat('tar',42.6,u0,-.3,v1,.002,0x66665f)
 for(let [a,b,c,d] of [[41,SHED[0],v1,31.1],[SHED[0],89,v1,SHED[2]],[SHED[1],88.8,SHED[2],37]])flat('yard',a,b,c,d,.002,0x67675f)
 flat('yard',SHED[1],72.4,16.4,37,.004,0xdcd5c4);flat('yard',72.5,82,17,29.5,.004,0x7a7a78)
 for(let i=0;i<26;i++){let k=hash(i,3),v=11.5+k*20;flat('moss',WING(v)-.35-.3*hash(i,5),WING(v)-.02,v,v+.5+k,.008,0x7b8052)}for(let i=0;i<20;i++){let u=65+20*hash(i,8);flat('moss',u,u+.8,v1+.02,v1+.2+.2*hash(i,2),.008,0x7b8052)}
 // ---- the hall. The windows are where the real ones are; four in the front are smashed, and that is where they climb in
 let A=[u1,v0],B=[42.6,v0],s=u=>u1-u
 wall(A,B,0,EAVE,REAL,inn,[...SMASHED.map(([a,b,l,h])=>[s(b),s(a),l,h]),[s(46.98),s(42.62),0,4.6]])
 let light=(u,w,l,h)=>{if(u-w/2>u0&&u+w/2<u1-.2&&!SMASHED.some(q=>q[0]<u&&q[1]>u&&q[2]<h&&q[3]>l))pane(A,B,s(u),w,l,h,-THICK-.02,1.5)}
 for(let u of [48.3,50.6,52.9,55.2,57.5,59.8]){light(u,1.5,.75,1.9);light(u,1.5,3.05,4.7)}light(63.4,1.2,1.3,2.6);for(let u of [72.1,75.45,78.8,82.15,85.4]){light(u,2.75,1.5,2.9);light(u,2.75,5,6.25)}
 for(let u of [48.4,50.7,53,55.3,57.6,59.9,62.4,64.8,67.2])light(u,1.35,6.7,9.1);for(let u of [71.6,74.6,77.6,80.6,83.6])light(u,1.3,7,9.2)
 box('sheet',66.1,68.3,.24,.3,.02,2.6,0x3a4149,{hard:false})
 for(let [a,b,l,h] of SMASHED)for(let k=0;k<4;k++){let u=a+.12+(b-a-.24)*k/3,q=hash(u,l);bar('steel',[u,.12,l],[u+.15*(q-.5),.12,l+.2+.45*q],.04,0x33393d);if(q>.4)bar('steel',[u,.12,h],[u+.1*q,.12,h-.4*q],.04,0x33393d)}
 // the wall to the yard: eleven bays of three windows, with the doors cut in
 let C=[u0,v1],D=[u1,v1];wall(C,D,0,EAVE,REAL,inn,DOORS.map(([a,b,l,h])=>[a-u0,b-u0,l,h]))
 for(let i=0;i<11;i++)for(let [l,h,k] of [[1.3,2.4,1.75],[4,5.5,2.7],[6.8,9,2.7]]){let last=i===10,m=last?39.08:(i+.5)*40.1/11,w=last?1:k;if(!(last&&l<2)&&!DOORS.some(q=>q[0]-u0<m+w/2&&q[1]-u0>m-w/2&&q[2]<h&&q[3]>l))pane(C,D,m,w,l,h,-THICK-.02,1.5)}
 for(let [a,b] of DOORS.slice(0,2)){box('sheet',a-.1,b+.1,v1-.5,v1-.24,3.1,3.6,0x858b90);for(let u of [a,b])bar('steel',[u,v1+.05,0],[u,v1+.05,3.4],.1,0x6d747b)} // rolled-up doors
 // end walls, and the floors over the driveway
 wall([u0,v0],[u0,v1],0,EAVE,REAL,inn,[[3.4,4.6,.0,2.4]]);gable(u0+.1,v0,v1,EAVE,RIDGE,inn);wall([u1,v1],[u1,v0],0,EAVE,REAL,inn);gable(u1-.1,v0,v1,EAVE,RIDGE,inn)
 box('solid',42.6,u0,0,v1,4.75,4.9,0);wall([42.6,v1],[u0,v1],4.4,EAVE,REAL,inn)
 pitched(42.6,93,v0,v1,EAVE,RIDGE,0,0,'solid');for(let [a,b,e] of [[v0-.3,5.7],[v1+.3,5.7]]){let low=EAVE-.13;quad('sheet',[P(u0,a,low-.2),P(u0,b,RIDGE-.2),P(u1,b,RIDGE-.2),P(u1,a,low-.2)],0x9a968c,[[u0,0],[u0,6],[u1,6],[u1,0]],false)}
 // lift house and vents on the roof
 box('solid',46.6,55.4,7.6,11.42,EAVE,13,0);for(let u of [47.4,59.4,71.7,84.9])box('solid',u-.42,u+.42,5.2,6.05,RIDGE-.25,RIDGE+.9,0);for(let u of [52.7,59.8])box('solid',u-.34,u+.34,20.06,20.74,6.2,6.95,0)
 for(let u of [59.5,69,75.1,82.2]){let [a,b]=[7,9.2],y=v=>EAVE+(RIDGE-EAVE)*(1-Math.abs(v-5.7)/5.7);quad('glow',[P(u-.45,a,y(a)-.22),P(u+.45,a,y(a)-.22),P(u+.45,b,y(b)-.22),P(u-.45,b,y(b)-.22)],0xffffff,null,false)}
 // roof trusses and the lamps under them
 for(let u=51;u<87;u+=5.1){bar('steel',[u,v0+.2,EAVE-.25],[u,v1-.2,EAVE-.25],.16,0x3d4347);bar('steel',[u,5.7,EAVE-.25],[u,5.7,RIDGE-.3],.1,0x3d4347);for(let k of [-1,1]){bar('steel',[u,5.7+k*5.4,EAVE-.25],[u,5.7,RIDGE-.3],.12,0x3d4347);bar('steel',[u,5.7,EAVE-.2],[u,5.7+k*2.7,EAVE+.95],.08,0x3d4347)}}
 for(let u of [54,64.3,73.5]){bar('steel',[u,5.7,EAVE-.3],[u,5.7,7.5],.03,0x222628);box('steel',u-.8,u+.8,5.55,5.85,7.4,7.5,0x3a3f42,{hard:false});quad('lamp',[P(u-.75,5.58,7.39),P(u+.75,5.58,7.39),P(u+.75,5.82,7.39),P(u-.75,5.82,7.39)],0xfff0cf,null,false)}
 // ---- the gallery and its two stairs. The one at the end belongs to the door in the corner of the yard
 let g0=74.4,w0=79.1,w1=85.3,wv=9.75,deck=(a,b,c,d)=>box('wood',a,b,c,d,DECK-.14,DECK,0x9a8566)
 deck(g0,u1-.24,v0+.24,wv);deck(g0,w0,wv,v1-.24);for(let u of [g0+.1,80.6,86.6])for(let v of [.6,5.7,9.6])box('steel',u-.09,u+.09,v-.09,v+.09,0,DECK-.14,0x4a5a52)
 for(let v of [.6,5.7,9.6])box('steel',g0,u1-.24,v-.08,v+.08,DECK-.36,DECK-.14,0x4a5a52,{hard:false})
 stairs(66.2,g0,.35,1.85,0,DECK,0x5c6468);rail([g0,1.95],[g0,v1-.24],DECK)
 box('plaster',w1,u1-.24,wv,v1-.2,0,.72,0x9b968a);for(let i=0;i<3;i++)box('plaster',w1+.1,u1-.24,wv-.34*(i+1),wv-.34*i,0,.54-.18*i,0x9b968a)
 stairs(w1,w0,wv+.02,v1-.3,.72,DECK,0x7b7d7c);rail([w0+1.2,wv],[u1-.24,wv],DECK)
 // the corner outside: its steps are drawn with the building
 box('solid',85.28,87.05,v1,12.7,0,.72,0);for(let i=0;i<3;i++)box('solid',85.82,87.1,12.7+.34*i,13.04+.34*i,0,.54-.18*i,0);shapes.push([P(85.32,v1,.72),P(85.32,12.66,.72),P(85.32,12.66,1.64),P(85.32,v1,1.64)])
 // ---- the fire escape from the gallery to the roof
 let e0=76.6,e1=78.6,top=e0-8.6;box('steel',e0,e1,v1-.02,v1+1.4,DECK-.08,DECK,0x5c6468);stairs(e0,top,v1+.15,v1+1.35,DECK,EAVE+.02,0x5c6468);box('steel',top-1.7,top+.05,v1-.1,v1+1.4,EAVE-.06,EAVE+.02,0x5c6468)
 rail([e1,v1+.05],[e1,v1+1.4],DECK);rail([e0,v1+1.4],[e1,v1+1.4],DECK);rail([top-1.7,v1+1.4],[top+.05,v1+1.4],EAVE);for(let [u,y] of [[e1,DECK],[e0,DECK],[72.3,7],[top,EAVE],[top-1.65,EAVE]])bar('steel',[u,v1+1.35,0],[u,v1+1.35,y],.1,0x4a5054,true)
 // ---- the shed in the yard: walk through it, or over it
 let [a0,a1,b0,b1]=SHED,shedIn=['sheet',0x8f8874],[d0,d1,d2]=SHED_DOORS
 wall([a1,b0],[a0,b0],0,DECK,REAL,shedIn,[[a1-d0[1],a1-d0[0],0,d0[5]]]);wall([a0,b0],[a0,b1],0,DECK,REAL,shedIn,[[d1[2]-b0,d1[3]-b0,0,d1[5]]]);wall([a0,b1],[a1,b1],0,DECK,REAL,shedIn);wall([a1,b1],[a1,b0],0,DECK,REAL,shedIn,[[b1-d2[3],b1-d2[2],0,d2[5]]])
 {let q=four(a0-.1,a1+.1,b0-.1,b1+.1),m=22.5,y=v=>DECK+2.5*(1-Math.abs(v-m)/8.5);for(let [a,b] of [[b0,m],[b1,m]]){quad('solid',[P(a0-.1,a,DECK),P(a1+.1,a,DECK),P(a1+.1,b,DECK+2.5),P(a0-.1,b,DECK+2.5)]);quad('sheet',[P(a0,a,y(a)-.14),P(a0,b,y(b)-.14),P(a1,b,y(b)-.14),P(a1,a,y(a)-.14)],0x9a958a,[[0,0],[0,9],[15,9],[15,0]],false)}}
 quad('lamp',[P(55,22.4,DECK+1.2),P(57.6,22.4,DECK+1.2),P(57.6,22.65,DECK+1.2),P(55,22.65,DECK+1.2)],0xfff0cf,null,false);for(let u of [53,59.5])bar('steel',[u,b0+.2,DECK-.1],[u,b1-.2,DECK-.1],.14,0x4a4f52)
 // ---- what closes the yard: the other buildings of number 6, only as shapes
 block_(four(0,42.6,0,13.6),-.2,EAVE);slopes([0,0],[42.6,0],[42.6,13.6],[5.1,13.6],EAVE,2.5)
 block_([[31.3,13.6],[41.4,13.6],[41,22.9],[31.2,22.9]],-.2,7.2);slopes([31.3,12.5],[31.2,24.5],[41,24.5],[41.4,12.5],7.2,2.2);block_([[31.2,22.9],[41,22.9],[40.5,29.4],[31.2,33]],-.2,7.2);slopes([31.2,24],[41,22.4],[40.5,29.4],[31.2,33],7.2,2.4)
 block_([[87.1,11.4],[100.3,11.4],[100.8,31.6],[88.6,32]],-.2,EAVE);slopes([87.1,9],[88.6,32],[100.8,31.6],[100.3,9],EAVE,2.7);block_(four(87.34,102.8,0,13.5),-.2,EAVE);slopes([92.2,0],[102.8,0],[102.8,13.5],[92.2,13.5],EAVE,2.85);block_([[87.3,14.2],[91,14.2],[91,17.6],[87.55,17.6]],EAVE,11.92)
 box('solid',45.2,61,31.1,37.2,0,4,0);box('solid',60.6,99.9,37,46,0,5.4,0);slopes([60.6,37],[99.9,37],[99.9,46],[60.6,46],5.4,1.7)
 // two gaps between them are fenced off for the mission
 box('sheet',88.5,88.7,31.8,37.05,0,3.4,0x8d9496);let f0=[40.6,29.3],f1=[45.3,31.2];for(let k=0;k<=34;k++){let u=f0[0]+(f1[0]-f0[0])*k/34,v=f0[1]+(f1[1]-f0[1])*k/34;bar('steel',[u,v,0],[u,v,2.6],.03,0x9ca1a5)}for(let y of [.15,2.5])bar('steel',[...f0,y],[...f1,y],.06,0x7d8488);shapes.push([P(...f0,0),P(...f1,0),P(...f1,2.6),P(...f0,2.6)])
 climbPipe(56.6,v1,0,1,EAVE);climbPipe(84.75,v1,0,1,EAVE,false)
 // ---- the gates to the street, shut, and razor wire wherever the roofs end
 for(let k=0;k<30;k++)bar('steel',[42.75+k*.145,.35,.08],[42.75+k*.145,.35,2.6],.03,0x9ca1a5);for(let y of [.12,1.4,2.55])bar('steel',[42.7,.35,y],[46.9,.35,y],.07,0x7d8488);shapes.push([P(42.6,.35,0),P(47,.35,0),P(47,.35,2.6),P(42.6,.35,2.6)])
 wire([42.6,-.1],[92.2,-.1],EAVE-.1);for(let [u,e] of [[42.8,0],[92,.1]]){wire([u,-.2],[u,5.7],EAVE+.1+e,2.1);wire([u,5.7],[u,11.6],EAVE+.1+e,2.1)}wire([87.2,11.6],[92,11.6],EAVE-.1)
 wire([45.3,31.2],[60.8,31.2],4);wire([60.8,37.1],[88.5,37.1],5.4);wire([88.55,32],[88.55,37],3.4);wire([87.2,12],[88.6,31.8],EAVE);wire([41.3,13.8],[40.9,22.9],7.2);wire(f0,f1,2.6,.6)
 // ---- things to climb on, hide behind and trip over
 for(let [u,v,y,s_,t] of [[57.2,3.1,0,1.1,.2],[57.3,4.3,0,1,-.1],[57.2,3.4,1.1,.9,.5],[84.6,2.2,0,1.2,.1],[84.8,3.6,0,1.2,.06],[84.7,2.8,1.2,1,.3],[76.4,9.4,0,1.1,.3],[71.2,9.9,0,1.2,.05],[70,9.8,0,1,.25],[71.1,9.8,1.2,.9,.4],[78.6,2.2,DECK,1,.2],[85.6,7.6,DECK,1.1,.1],[85.7,6.4,DECK,.9,.35],
  [51,16,0,1.2,.1],[52.3,15.8,0,1,.3],[51.2,16,1.2,1,.4],[61.6,29.2,0,1.2,.15],[60.2,29.4,0,1.2,-.05],[60.9,29.3,1.2,1.1,.2],[70.4,29.2,0,1.25,.1],[84.9,34.6,0,1.2,.2]])crate(u,v,y,s_,t,Math.floor(hash(u,v)*4))
 for(let [u,v,n,t] of [[60.8,8.6,7,.2],[68.4,4.4,5,-.15],[54,1.5,8,.05],[81.4,7.4,9,.1],[66,13.2,6,.1],[79.4,26.4,8,.3],[80.9,26.2,5,.1],[55.5,28.8,10,0],[45.2,27.6,7,.2]])pallets(u,v,n,t)
 for(let [u,v,y,c] of [[49,1,0,0x2f5d8a],[49.7,1.3,0,0x2f5d8a],[49.2,1.8,0,0x8a3b2a],[73.1,10.4,0,0x3d6b4a],[85.8,33.2,0,0x2f5d8a],[85.9,32.4,0,0x8a3b2a],[85.2,32.8,0,0xc9a227],[62.7,15,0,0x3d6b4a],[62.6,15.8,0,0x3d6b4a],[42.4,15,0,0x8a3b2a],[42.5,15.8,0,0x2f5d8a],[76.6,8.6,DECK,0x8a3b2a]])drum(u,v,y,c)
 rack(56,62,10,10.95,3);rack(76.2,83.4,4.9,5.9,2);rack(50.2,54.6,19,20,2)
 container(66.2,68.64,20.5,26.56,0,0x2d6a8c);container(74.6,80.66,33.9,36.34,0,0xa5482f);container(75,81.06,33.95,36.39,2.6,0x5b7a4a);crate(69.5,25.4,0,1.25,.05,1)
 // cutting tables and rolls of cloth from the clothing factory
 for(let [u,v] of [[62.2,3],[79.4,8.2]]){box('wood',u-1.6,u+1.6,v-.6,v+.6,.84,.9,0xc9b48e);for(let a of [-1.5,1.5])for(let b of [-.5,.5])bar('steel',[u+a,v+b,0],[u+a,v+b,.85],.06,0x4a4f52);for(let i=0;i<3;i++)bar('cloth',[u-1.1+i*.1,v-.3+i*.24,.98],[u+.6+i*.2,v-.3+i*.24,.98],.17,[0x8a3b4a,0x3d5a78,0xc7a24a][i])}
 letters('6',[69.6,v0+.24],[71.2,v0+.24],5.05,1.5,-.02,'#e8e4d8');letters('CUTTING ROOM',[74.2,v1-.24],[69.2,v1-.24],3.1,.5,-.02,'#e9e6da','#2d4a63')
 letters('ROOF',[76.8,v1],[78.4,v1],DECK+2.45,.4,-.02,'#fff','#007749')}
// The upper edges of everything drawn on the real walls, see city/spencer-road.js: [x, z, height, width, depth, nx, nz]
let rims=[]
function sills(){ // each becomes a sill like those on the walls of the city, on every side where a body can hang
 for(let [x,z,y,w,d,nx,nz] of rims)if(y>.9)for(let [ax,az,out,l] of [[nx,nz,d/2,w],[-nx,-nz,d/2,w],[nz,-nx,w/2,d],[-nz,nx,w/2,d]]){
  if(l<.5)continue
  // long ones run past ribs and pipes, so they are looked at in pieces and end where something is in the way
  let n=Math.max(3,Math.round(l/.4)),e=l/n,X=x+ax*out,Z=z+az*out,from=null
  let bare=k=>[[.08,.43],[-.1,.34]].every(([up,far])=>!onfoot.solids.first(X+az*k+ax*.4,Z-ax*k+az*.4,-ax,-az,far,y+up))
  for(let i=0;i<=n;i++){
   if(i<n&&bare((i+.5)*e-l/2)){from??=i;continue}
   if(from===null)continue
   let w=(i-from)*e,k=(from+i)/2*e-l/2;from=null
   if(w>.5)addHold({pipe:false,x:X+az*k-ax*SILL_OUT,z:Z-ax*k-az*SILL_OUT,nx:ax,nz:az,w,y0:y-1,y1:y+1,base:y,fh:99,u0:0,full:w,type:3,seed:0,bay:w,frac:1,sill:0},arena.holds)}}
 rims=[]}
// Pipes up to the roof for the player too: [u, v] is on the wall, [nu, nv] points away from it
const pipes=[]
function climbPipe(u,v,nu,nv,top,seen=true){if(seen){bar('steel',[u+nu*.16,v+nv*.16,0],[u+nu*.16,v+nv*.16,top],.11,0xd9cba6);for(let y=.6;y<top;y+=2.2)bar('steel',[u,v,y],[u+nu*.2,v+nv*.2,y],.16,0xb9ad8c)}pipes.push([u,v,nu,nv,top])}
function build(){
 scene=new T.Scene();scene.environment=env;scene.environmentIntensity=.55
 put()
 // number 6 itself, its neighbours and the street, as in the city
 let real=CITY.apart(()=>CITY.spencer.draw(CUT,(u,v)=>u>-34&&u<152&&v>-62&&v<60,rims));real.traverse(o=>{o.matrixAutoUpdate=false;o.updateMatrix()});scene.add(real)
 let look=(name,o={})=>new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:PICTURES[name]?picture(256,PICTURES[name]):null,...o})
 mats={};for(let k in bins)mats[k]=k==='lamp'||k==='glow'?new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}):k==='wire'?look(k,{transparent:false,alphaTest:.35}):look(k)
 for(let k in bins){
  let b=bins[k],g=new T.BufferGeometry();for(let [n,a,s] of [['position',b.p,3],['normal',b.n,3],['color',b.c,3],['uv',b.u,2]])g.setAttribute(n,new T.Float32BufferAttribute(a,s))
  g.setIndex(b.i);let o=new T.Mesh(g,mats[k]);o.receiveShadow=true;o.castShadow=!['lamp','glow','window','wire','moss','yard','floor','tar'].includes(k);o.matrixAutoUpdate=false;scene.add(o);delete bins[k]}
 // the view from the roof: the ground, the neighbours as boxes, and the real mountain
 {let n=36,w=1600,g=new T.PlaneGeometry(w,w,n,n).rotateX(-PI/2),p=g.attributes.position,[cx,cz]=at(67,18),low=gnd(cx,cz)
  for(let i=0;i<p.count;i++){let x=p.getX(i)+cx,z=p.getZ(i)+cz,near=hypot(p.getX(i),p.getZ(i))<130;p.setXYZ(i,x,near?-.25:gnd(x,z)-low-.3,z)}g.computeVertexNormals()
  // streets and parks, painted once from the map of the city
  let map=picture(1024,(c,s)=>{let I=c.createImageData(s,s),e=w/s
   for(let j=0,o=0;j<s;j++)for(let i=0;i<s;i++,o+=4){let x=cx-w/2+(i+.5)*e,z=cz-w/2+(j+.5)*e,d=roadAt(x,z)[0],k=.93+.14*hash(i,j),q=d<0?[92,93,98]:d<2.2?[176,172,162]:greenAt(x,z)?[104,122,74]:[139,133,118];for(let n of [0,1,2])I.data[o+n]=q[n]*k;I.data[o+3]=255}
   c.putImageData(I,0,0)},false)
  scene.add(new T.Mesh(g,new T.MeshLambertMaterial({map,color:0xb8b8b8})))
  let m=new T.MeshLambertMaterial();m.onBeforeCompile=s=>{ // rows of windows, so that they read as buildings
   s.vertexShader='attribute vec3 roof;varying vec3 spot;varying float side_;\n'+s.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\nif(normal.y>.5)vColor=roof;side_=1.-abs(normal.y);spot=(instanceMatrix*vec4(position,1.)).xyz;')
   s.fragmentShader='varying vec3 spot;varying float side_;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{float a=fract((spot.x+spot.z)*.23),b=fract(spot.y*.33);float w=step(.28,a)*step(a,.72)*step(.36,b)*step(b,.8)*step(.5,side_);w*=1.-smoothstep(120.,420.,length(vViewPosition));diffuseColor.rgb*=1.-.55*w;}')}
  let o=new T.InstancedMesh(new T.BoxGeometry(1,1,1).translate(0,.5,0),m,around.length),top=new Float32Array(around.length*3);o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(around.length*3),3)
  around.forEach(([e,c,r],i)=>{e[13]-=low;o.instanceMatrix.array.set(e,i*16);o.instanceColor.array.set(c,i*3);top.set(r,i*3)});o.geometry.setAttribute('roof',new T.InstancedBufferAttribute(top,3));o.frustumCulled=false;scene.add(o)
  // the street and the ground round the building, finer than the rest
  let size=190,near=picture(2048,(c,s)=>{let k=s/size,to=(x,z)=>[(x-cx+size/2)*k,(z-cz+size/2)*k];c.fillStyle='#8b8576';c.fillRect(0,0,s,s)
   for(let [layer,p] of CITY.spencer.laid){c.beginPath();for(let q of p)c.lineTo(...to(...at(...q)));c.closePath();c.fillStyle=c.strokeStyle={0:'#6d6e72',2:'#a4745f',4:'#77736a',8:'#8f8c58'}[layer]||'#77736a';c.lineWidth=.3*k;c.fill();c.stroke()}
   speckle(c,s,9000,'#00000022','#ffffff1e',5);speckle(c,s,160,'#00000016','#ffffff12',70)},false),flatG=new T.PlaneGeometry(size,size).rotateX(-PI/2)
  let o2=new T.Mesh(flatG,new T.MeshLambertMaterial({map:near,color:0xb0b0b0}));o2.position.set(cx,-.02,cz);o2.receiveShadow=true;scene.add(o2)
  mountain=new T.Group();mountain.position.y=-low;scene.add(mountain)}
 hemi=new T.HemisphereLight(0xcfe0f2,0x8b8276,1);scene.add(hemi)
 sun_=new T.DirectionalLight(0xffffff,1);sun_.castShadow=true;let q=sun_.shadow.camera;q.left=q.bottom=-36;q.right=q.top=36;q.near=10;q.far=170;sun_.shadow.normalBias=.06;sun_.shadow.bias=-.0004;sun_.target.position.set(...P(67,18,2));scene.add(sun_,sun_.target)
 for(let [u,v,y,k] of [[56,5.7,6.8,1],[71,5.7,6.8,1],[74,20,8,0],[83.5,10.4,7.4,.8],[56.3,22.5,4.2,.6]]){let l=new T.PointLight(0xffd9a0,1,26,1.6);l.position.set(...P(u,v,y));l.userData.always=k;scene.add(l);lamps_.push(l)}
 store=onfoot.solids.make();onfoot.solids.within(store,()=>{for(let [a,b,c,d] of shapes){onfoot.solids.add(...a,...b,...c);if(d!==a)onfoot.solids.add(...a,...c,...d)}});shapes=[]
 onfoot.solids.within(store,charting)
 if(typeof holdSet==='function'){arena.holds=holdSet();for(let [u,v,nu,nv,top] of pipes){let [x,z]=at(u,v),[X,Z]=at(u+nu,v+nv);addHold({pipe:true,x,z,nx:X-x,nz:Z-z,y0:0,y1:top,off:.16},arena.holds)}onfoot.solids.within(store,sills)}
 crew()}
// The light follows the time of day picked in the settings
let litAt=NaN,shiny=[] // the materials that reflect the sky, most of them the city's, and how strongly they do there
function shine(on){for(let [m,k] of shiny)m.envMapIntensity=k;shiny=[];if(on){let all=new Set;scene.traverse(o=>{for(let m of [o.material].flat())if(m?.isMeshStandardMaterial)all.add(m)});shiny=[...all].map(m=>[m,m.envMapIntensity])}}
function light(){
 let p=sky9.position;p.copy(cam.position)
 scene.fog=S.fog // the haze of the city, which is only set where the picture is not worked over afterwards
 if(Math.abs(hour-litAt)<.02)return;litAt=hour
 let angle=(hour-6)*PI/12,y=sin(angle),warm=Math.exp(-36*y*y),day=T.MathUtils.smoothstep(y,-.17,.29);night=1-T.MathUtils.smoothstep(y,-.095,.115)
 skyU.day.value=day;skyU.warm.value=warm;skyU.solar.value.set(cos(angle),y,-.09).normalize()
 sun_.color.setHex(0xffe0b8).lerp(new T.Color(0xff782e),warm);sun_.intensity=3.1*day;sun_.position.copy(sun_.target.position).addScaledVector(new T.Vector3(cos(angle),Math.max(.3,y),-.35).normalize(),80)
 hemi.intensity=.5+.7*day;hemi.color.setHex(0x8095cf).lerp(new T.Color(0xcfe0f2),day)
 for(let l of lamps_)l.intensity=l.userData.always?30*l.userData.always*(.45+.55*night)+4*night:10*night
 for(let [m,k] of shiny)m.envMapIntensity=k*(.4+.6*day)
 haze.color.setHex(0x13223b).lerp(new T.Color(0xa9bccb),day)
 mats.window.color.setScalar(.25+.75*day);mats.glow.color.setScalar(.12+.88*day)
 if(sun_.shadow.mapSize.x!==LEVELS[quality].shadow){let s=Math.min(2048,LEVELS[quality].shadow);if(sun_.shadow.mapSize.x!==s){sun_.shadow.mapSize.set(s,s);sun_.shadow.map?.dispose();sun_.shadow.map=null}}}

// ---------------------------------------------------------------- finding a way
// Every spot where someone can stand, on every level, with the ways from one to the next: by walking, or up a wall, over
// it and down. From the player's spot the shortest way is then worked out for all of them at once.
const CELL=.6,LEFT=38.4,FRONT=-3.6,NU=100,NV=82
const chart={first:null,count:0,u:[],v:[],y:[],links:[]} // links[i]: [other, height to climb to or null, ...]
const cellOf=(u,v)=>{let i=Math.floor((u-LEFT)/CELL),j=Math.floor((v-FRONT)/CELL);return i<0||j<0||i>=NU||j>=NV?-1:j*NU+i}
function charting(){
 let {free,floor}=onfoot.solids,{u,v,y,links}=chart,first=chart.first=new Int32Array(NU*NV+1),roof=[]
 for(let j=0;j<NV;j++)for(let i=0;i<NU;i++){
  let a=LEFT+(i+.5)*CELL,b=FRONT+(j+.5)*CELL,[x,z]=at(a,b),top=13.4;first[j*NU+i]=y.length
  if(b<0&&b>-.35)continue
  for(let k=0;k<7;k++){let f=floor(x,z,top);if(free(x,z,f,.24)){u.push(a);v.push(b);y.push(f);links.push([])}if(f<.01)break;top=f-.28}}
 let n=chart.count=first[NU*NV]=y.length
 // how high someone can climb straight up from here
 let headroom=i=>{if(roof[i]===undefined){let [x,z]=at(u[i],v[i]),h=y[i];while(h<13.2&&free(x,z,h+.4,.2))h+=.4;roof[i]=h}return roof[i]}
 // and whether nothing, such as the edge of a roof, is in the way straight down to it
 let clear=(i,h)=>{let [x,z]=at(u[i],v[i]);return floor(x,z,h+.4)<y[i]+.2}
 let through=(i,k,h)=>{let d=hypot(u[k]-u[i],v[k]-v[i]),m=Math.ceil(d/.3);for(let s=1;s<m;s++){let [x,z]=at(u[i]+(u[k]-u[i])*s/m,v[i]+(v[k]-v[i])*s/m);if(!free(x,z,h,.24))return false}return true}
 // and even ground all the way, unlike at the corner of a stairwell or when stepping onto a stair from the side
 let footing=(i,k)=>{let low=Math.min(y[i],y[k])-.6,hi=Math.max(y[i],y[k])+.3;for(let q of [.25,.5,.75]){let [x,z]=at(u[i]+(u[k]-u[i])*q,v[i]+(v[k]-v[i])*q);let f=floor(x,z,hi);if(f<low||f>hi-.12)return false}return true}
 for(let c=0;c<NU*NV;c++)for(let i=first[c];i<first[c+1];i++){
  let ci=c%NU,cj=Math.floor(c/NU)
  for(let [di,dj] of [[1,0],[0,1],[1,1],[1,-1],[-1,0],[0,-1]]){
   let back_=di+dj<0,flat=false // walking is looked at from one side only, climbing from both, because what is there may differ
   for(let far=1;far<=(di&&dj?1:3);far++){
    let I=ci+di*far,J=cj+dj*far;if(I<0||J<0||I>=NU||J>=NV)break
    let e=J*NU+I
    for(let k=first[e];k<first[e+1];k++){
     let hi=Math.max(y[i],y[k]),dy=Math.abs(y[k]-y[i])
     if(far===1&&dy<=.5&&through(i,k,hi)&&footing(i,k)){flat=true;if(!back_){links[i].push(k,null);links[k].push(i,null)}continue}
     if(back_||di&&dj||flat&&far>1&&dy<.6)continue
     if(links[i].some((q,s)=>s%2===0&&q===k))continue
     for(let h=hi;h<=Math.min(hi+4,13);h+=.35)if(h<=headroom(i)+.3&&h<=headroom(k)+.3&&clear(i,h)&&clear(k,h)&&through(i,k,h)){links[i].push(k,h);links[k].push(i,h);break}}
    if(flat)break}}}
 let blank_=()=>({next:new Int32Array(n).fill(-1),over:new Float32Array(n).fill(-1),cost:new Float32Array(n).fill(1e9)})
 chart.ways=MINDS.map(blank_);chart.new=blank_();chart.taste=MINDS.map(()=>new Float32Array(n).fill(1));thinkAs(0)}
// They don't all think the same way. Each has one of these minds, with its own idea of what a long way round is, and so
// its own route: straight at the player, over the roofs, by doors and stairs, or some way of his own that changes each round
const MINDS=[{climb:1},{climb:.6,taste:(u,v,y)=>y>4?.5:1.7},{climb:3,taste:(u,v)=>.7+2*patches(u,v,1)},{climb:1.2,taste:(u,v)=>.6+3.4*patches(u,v,2)}]
let whim=0
const patches=(u,v,n)=>{let f=(i,j)=>{let k=sin(i*127.1+j*311.7+n*74.7+whim*19.3)*43758.5;return k-Math.floor(k)},a=u/7,b=v/7,i=Math.floor(a),j=Math.floor(b),x=a-i,y=b-j;x*=x*(3-2*x);y*=y*(3-2*y);return (f(i,j)*(1-x)+f(i+1,j)*x)*(1-y)+(f(i,j+1)*(1-x)+f(i+1,j+1)*x)*y}
function newWhim(){whim++;MINDS.forEach((m,n)=>{let t=chart.taste[n];for(let i=0;m.taste&&i<chart.count;i++)t[i]=m.taste(chart.u[i],chart.v[i],chart.y[i])})}
const thinkAs=n=>{let w=chart.ways[n];chart.next=w.next;chart.over=w.over;chart.cost=w.cost}
function nodeAt(u,v,y,reach=1.2){ // the spot someone is standing on
 let best=-1,near=reach
 for(let [i,j] of [[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){let c=cellOf(u+i*CELL,v+j*CELL);if(c<0)continue
  for(let k=chart.first[c];k<chart.first[c+1];k++){let d=Math.abs(chart.y[k]-y)*1.4+hypot(chart.u[k]-u,chart.v[k]-v)*.7;if(d<near){near=d;best=k}}}
 return best}
// Worked out over a few frames, so that no frame has all of it
let seek=null,sought=[],seekAgain=0,turnOf=0
function* spread(from,mind){
 let {next,over,cost}=chart.new,{links,y,u,v}=chart,taste=chart.taste[mind],up=MINDS[mind].climb,U=u[from],V=v[from],Y=y[from]
 cost.fill(1e9);next.fill(-1);cost[from]=0;chart.new.to=from
 let heap=[[0,from]],n=0
 let push=(c,i)=>{let k=heap.length;heap.push([c,i]);while(k){let p=(k-1)>>1;if(heap[p][0]<=c)break;[heap[p],heap[k]]=[heap[k],heap[p]];k=p}}
 let pop=()=>{let t=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let k=0;for(;;){let a=2*k+1,b=a+1,s=k;if(a<heap.length&&heap[a][0]<heap[s][0])s=a;if(b<heap.length&&heap[b][0]<heap[s][0])s=b;if(s===k)break;[heap[s],heap[k]]=[heap[k],heap[s]];k=s}}return t}
 while(heap.length){
  let [c,i]=pop();if(c>cost[i]+1e-3)continue
  let l=links[i]
  for(let q=0;q<l.length;q+=2){let k=l[q],h=l[q+1],d=h===null?hypot(u[k]-u[i],v[k]-v[i])+Math.abs(y[k]-y[i])*.5:(1.2+(h-y[k])*1.6+(h-y[i])*.35)*up // from k up to h, then down to i
   if(hypot(u[k]-U,v[k]-V)>4||Math.abs(y[k]-Y)>2)d*=taste[k] // close by, everybody goes straight at him
   if(c+d<cost[k]-1e-4){cost[k]=c+d;next[k]=i;over[k]=h===null?-1:h;push(c+d,k)}}
  if(++n%900===0)yield}
 let was=chart.ways[mind];chart.ways[mind]=chart.new;chart.new=was}
function follow(dt){
 let h=onfoot.hero
 if(seek){if(seek.next().done)seek=null;return}
 if((seekAgain-=dt)>0)return
 let [u,v]=back(person.x,person.z),i=nodeAt(u,v,h.y,2.2);if(i<0)return
 for(let n=0;n<MINDS.length;n++){turnOf=(turnOf+1)%MINDS.length;if(sought[turnOf]!==i){sought[turnOf]=i;seekAgain=turnOf?.02:.1;seek=spread(i,turnOf);return}}}
// is the straight way over level ground?
function straight(i,k){
 let {u,v,y}=chart,d=hypot(u[k]-u[i],v[k]-v[i]),n=Math.ceil(d/.3),h=y[i]
 for(let s=1;s<=n;s++){let c=cellOf(u[i]+(u[k]-u[i])*s/n,v[i]+(v[k]-v[i])*s/n),ok=false;for(let q=chart.first[c];q<chart.first[c+1];q++)if(Math.abs(y[q]-h)<.5){h=y[q];ok=true;break}if(!ok)return false}
 return true}

// ---------------------------------------------------------------- the skollies
const gang=[],GANG=16 // bodies, used again and again
// Local men from the Cape Flats side of town, darker and lighter skinned. For each figure in the game that is used: how
// its skin is tinted, from the darkest to the lightest it is given
const FACES={0:[[1.02,.98,.95],[1.75,1.6,1.5]],1:[[.62,.56,.52],[.98,.95,.92]],2:[[.42,.29,.22],[.68,.5,.38]],3:[[.66,.6,.56],[1.12,1.06,1]],4:[[1,.96,.93],[1.7,1.55,1.42]],5:[[.46,.32,.24],[.7,.53,.41]]}
function crew(){
 let any=a=>a[Math.floor(rand()*a.length)]
 for(let i=0;i<GANG;i++){let h={x:0,z:0,r:0,homeX:0,homeZ:0,span:0,dir:1,step:rand()*6,speed:3,run:false,idle:false,scale:.93+rand()*.14,rag:null,up:0,guard:true,rank:0,q:Array.from({length:15},()=>new T.Vector3())}
  folkDeck.push([3,0,2,4,1,3,5,0][i%8]);dressWalker(h)
  let [dark,light]=FACES[h.look],k=(i*.382+.2)%1,col=a=>new T.Color(any(a));h.dye[0]=new T.Color(...dark.map((v,j)=>v+(light[j]-v)*k));h.dye[4]=col([0x1c1816,0x241d19,0x2e2520])
  h.dye[1]=col([0x23262b,0x3a3f46,0x7a2a2c,0x2c3a5c,0x3f4a3a,0x8d8f92,0xc9c6bd,0x1f4a4a,0x8a6a2c]);h.dye[2]=col([0x23262b,0x33415a,0x4a4d52,0x2c2f33,0x5d5544]);h.dye[6]=col([0x1d1f22,0x7a2a26,0x2c3f5c,0xb9b5a8])
  gang.push(h)}}
let lately=[] // the gates that were used last
const GATES=[] // where they come from: spots on the chart outside the walls
function gates(){
 if(GATES.length)return
 for(let [u,v] of [[44.8,-1.5],[52.9,-1.5],[67.2,-1.5],[78.8,-1.5],[59.8,-1.5],[73,-1.5],[82.2,-1.5],[68,40],[78,40],[84,40],[91,20],[91,27],[52,34],[39.8,17],[39.4,27]]){let i=nodeAt(u,v,onfoot.solids.floor(...at(u,v),13),1.6);if(i>=0)GATES.push(i)}}
function gate(){ // one that is free, more often a near one
 let from=GATES.filter(i=>chart.cost[i]<1e8&&!lately.includes(i)&&!people.some(o=>hypot(o.x-at(chart.u[i],chart.v[i])[0],o.z-at(chart.u[i],chart.v[i])[1])<1.2));if(!from.length)return -1
 from.sort((a,b)=>chart.cost[a]-chart.cost[b]);let i=from[Math.floor(Math.random()**1.25*from.length)];lately.push(i);if(lately.length>5)lately.shift();return i}
function comeIn(){
 let h=gang.find(h=>!people.includes(h));if(!h)return false
 h.mind=Math.floor(Math.random()*MINDS.length);thinkAs(h.mind);let i=gate();if(i<0)return false
 let [x,z]=at(chart.u[i],chart.v[i])
 Object.assign(h,{x,z,homeX:x,homeZ:z,r:Math.atan2(person.x-x,person.z-z),yaw:undefined,px:undefined,up:chart.y[i],rag:null,hit:null,tossed:false,brawl:null,fists:0,run:true,rest:null,idle:false,crew:false,grit:gritFor(round),steady:Math.min(.6,.04*round),pause:Math.max(.45,1-.06*round),drop:0,climb:null,gone:0,stuck:0,nearest:1e9,mark:null,wasAt:null,leg:null,post:null,below:0,shoved:false,counted:false,careful:Math.random()<.2,style:null})
 people.push(h);let b=CITY.combat.involve(h,true);b.wait=0;b.act='still';b.pace=paceFor(round);h.pose_=0;return true}
let probe=null // whose height `blocked` is asked for
// The razor wire on the straight way from one spot to another, for someone whose feet are at y: how far along, and its top
function wireOn(u,v,U,V,y){
 let hit=null
 for(let [a,b,low,top] of wires){if(y>=top||y+1.7<low)continue
  let du=U-u,dv=V-v,eu=b[0]-a[0],ev=b[1]-a[1],n=du*ev-dv*eu;if(Math.abs(n)<1e-6)continue
  let k=((a[0]-u)*ev-(a[1]-v)*eu)/n,m=((a[0]-u)*dv-(a[1]-v)*du)/n
  if(k>=0&&k<=1&&m>=0&&m<=1&&(!hit||top>hit.top))hit={k,top}}
 return hit}
const SLIP=.03 // how often one falls off a wall by himself
const JUMP=3.9,PULL=13 // how high above their feet the wire may end for a leap without climbing first, and how fast they come down
function leap(h,k,y){ // over the wire in one go, to a spot a little further along the way. y is where the feet leave from
 let [u,v]=back(h.x,h.z),end=-1,wire=null,first=-1,grab=false
 for(let e=k,n=0;e>=0&&n<7;e=chart.next[e],n++){
  let d=hypot(chart.u[e]-u,chart.v[e]-v),w=wireOn(u,v,chart.u[e],chart.v[e],y);if(d>3.4&&end>=0)break
  if(w){if(first<0)first=e;end=e;wire=w}
  if(chart.over[e]>=0)break}
 if(end<0)return null
 if(y-chart.y[end]>5.5){ // too far down to land on their feet: over the wire, and a grab at the wall behind it
  grab=true;end=first;wire=wireOn(u,v,chart.u[end],chart.v[end],y);if(y-chart.y[end]<2.5)return null}
 let rise=Math.max(1.9,wire.top+.8-y),v0=Math.sqrt(2*PULL*rise),low=grab?y-.6:chart.y[end],T=(v0+Math.sqrt(Math.max(0,v0*v0+2*PULL*(y-low))))/PULL,[x,z]=at(chart.u[end],chart.v[end])
 // the highest point is right above the wire
 return {stage:'leap',t:0,T,v0,y,low,power:clamp(Math.log(clamp(wire.k,.02,.95))/Math.log(v0/PULL/T),.6,4),from:[h.x,y,h.z],to:[x,chart.y[end],z],grab,node:end}}
const leapAt=(c,t)=>{let k=Math.min(1,t/c.T)**c.power;return [c.from[0]+(c.to[0]-c.from[0])*k,c.y+c.v0*t-PULL*t*t/2,c.from[2]+(c.to[2]-c.from[2])*k]}
function open_(c){for(let n=1;n<10;n++){let [x,y,z]=leapAt(c,c.T*n/10);if(y>c.low+.3&&!onfoot.solids.free(x,z,y,.2))return false}return true}
function goOver(h,i,k,over){ // up the wall, over the edge and down the other side
 let [x,z]=at(chart.u[k],chart.v[k]);h.climb={t:0,from:[h.x,h.up,h.z],to:[x,chart.y[k],z],over:Math.max(over,h.up),stage:over>h.up+.45?'up':'across',node:k}
 let c=h.climb,wire=wireOn(...back(h.x,h.z),chart.u[k],chart.v[k],c.over)
 if(wire){c.edge=Math.max(0,wire.k*hypot(x-h.x,z-h.z)-.18);if(h.careful)c.wire=wire.k;else{c.leap=true;if(wire.top-h.up<JUMP){let l=leap(h,k,h.up);if(l&&open_(l))h.climb=l}if(h.climb===c&&c.stage==='across')c.wire=wire.k}}
 h.r=Math.atan2(x-h.x,z-h.z)}
function climbing(h,dt){
 let c=h.climb,rate=climbFor(round),d=hypot(c.to[0]-c.from[0],c.to[2]-c.from[2])||1,ux=(c.to[0]-c.from[0])/d,uz=(c.to[2]-c.from[2])/d
 h.run=false;h.r=Math.atan2(ux,uz)
 if(c.stage==='leap'){
  if(!c.t)impactSound('climb',5,h)
  c.t+=dt;[h.x,h.up,h.z]=leapAt(c,c.t);if(c.t>=c.T&&c.grab){[h.x,,h.z]=c.to;h.up=c.low;c.stage='down';c.t=0;c.in=d;c.slip=-1e9;impactSound('climb',6,h)}
  else if(c.t>=c.T){h.up=c.low;h.climb=null;h.drop=0;impactSound('land',5,h)}}
 else if(c.stage==='up'){
  let was=h.up;h.up=Math.min(c.over,h.up+rate*dt);h.pose_+=(h.up-was)*4.6;c.t+=h.up-was;if(c.t>1.1){c.t=0;impactSound('climb',3,h)}
  // as close to the wall as it lets them
  let near=a=>onfoot.solids.free(c.from[0]+ux*a,c.from[2]+uz*a,h.up,.22);c.in??=0;if(!near(c.in))c.in=Math.max(0,c.in-dt*4);else if(c.in<Math.min(d-.3,c.edge??9)&&near(c.in+.05))c.in=Math.min(c.in+Math.min(.05,dt*2),c.edge??9)
  h.x=c.from[0]+ux*c.in;h.z=c.from[2]+uz*c.in
  if(h.up>=c.over-1e-3){let l=c.leap&&leap(h,c.node,h.up);if(l)h.climb=l;else{if(c.edge!==undefined)c.wire??=(c.edge+.18)/d;c.stage='across';c.s=c.in||0}}}
 else if(c.stage==='across'){let slow=c.wire!==undefined&&Math.abs((c.s||0)-c.wire*d)<.5
  c.wading=slow;if(slow){let was=h.pose_;h.pose_+=dt*3.2;if(Math.floor(h.pose_/PI)!==Math.floor(was/PI))impactSound('climb',2,h)}
  c.s=(c.s||0)+dt*(slow?.3*(.5+Math.abs(sin(h.pose_))*.8):Math.max(2,rate));let k=Math.min(1,c.s/d);h.x=c.from[0]+ux*d*k;h.z=c.from[2]+uz*d*k;h.up=Math.max(h.up,c.over-.02);if(k>=1){
   [h.x,,h.z]=c.to // to the hair, because some spots are right at an edge
   // down a high wall hand under hand. Now and then a grip slips
   if(h.up-c.to[1]>2.3&&Math.random()>SLIP){c.stage='down';c.in=d;c.slip=Math.random()<SLIP?c.to[1]+1+Math.random()*2:-1e9}else{h.climb=null;h.drop=0}}}
 else{ // facing the wall, and as close to it as they can get
  h.r=Math.atan2(-ux,-uz);let was=h.up;h.up-=Math.max(3.2,rate*1.5)*dt;h.pose_+=(was-h.up)*4.6;c.t+=was-h.up;if(c.t>1.1){c.t=0;impactSound('climb',3,h)}
  if(h.up<c.to[1]+1.3)c.in=Math.min(d,c.in+dt*2) // and off it again at the foot, where the way goes on
  let a=c.in-Math.min(.05,dt*2),X=c.from[0]+ux*a,Z=c.from[2]+uz*a;if(h.up>=c.to[1]+1.3&&a>0&&onfoot.solids.free(X,Z,h.up,.22)&&Math.abs(onfoot.solids.floor(X,Z,was+.3)-c.to[1])<.6)c.in=a
  h.x=c.from[0]+ux*c.in;h.z=c.from[2]+uz*c.in
  let f=onfoot.solids.floor(h.x,h.z,was+.3);if(h.up<=f){h.up=f;h.climb=null;h.drop=0}else if(h.up<c.slip){h.climb=null;h.drop=0}}}
// Joints on the wall: hands reach up in turn, knees come up on the other side
const l1=new T.Vector3(),l2=new T.Vector3(),l3=new T.Vector3()
function limb(q,j,to,pole,A,E){
 l1.subVectors(to,q[j]);let d=clamp(l1.length(),.1,A+E-.008);l1.normalize();let a=(A*A-E*E+d*d)/(2*d),o=Math.sqrt(Math.max(0,A*A-a*a))
 l2.copy(pole).addScaledVector(l1,-pole.dot(l1)).normalize();q[j+1].copy(q[j]).addScaledVector(l1,a).addScaledVector(l2,o);q[j+2].copy(q[j]).addScaledVector(l1,d)}
function onWall(h){
 let {q,scale:k,body:B}=h;if(!B)return
 let s=sin(h.yaw),c=cos(h.yaw),turn=(a,y,f)=>l3.set(c*a+s*f,y,c*f-s*a).clone(),p=h.pose_
 for(let n of [0,1]){let side=n?1:-1,w=sin(p+n*PI)
  limb(q,n?12:9,q[n?12:9].clone().add(turn(side*.06,.36+.2*w,.26)),turn(side,-.5,-.3),B.upper*k,B.fore*k)
  limb(q,n?6:3,q[n?6:3].clone().add(turn(side*.1,-.6+.2*w,.2)),turn(side*.7,.1,.8),B.thigh*k,B.shin*k)}
 h.fists=.35}
function inWire(h,leaping){ // knees high and arms up: tucked in for a leap, or one careful step after another through the wire
 let {q,scale:k,body:B}=h;if(!B)return
 let s=sin(h.yaw),c=cos(h.yaw),turn=(a,y,f)=>l3.set(c*a+s*f,y,c*f-s*a).clone(),tuck=leaping?sin(PI*clamp(h.climb.t/h.climb.T,0,1)):0
 for(let n of [0,1]){let side=n?1:-1,w=Math.max(0,sin(h.pose_+n*PI))
  limb(q,n?12:9,q[n?12:9].clone().add(leaping?turn(side*.32,.1+.3*tuck,.28):turn(side*.42,.02+.16*w,.24)),turn(side*.4,-1,-.3),B.upper*k,B.fore*k)
  limb(q,n?6:3,q[n?6:3].clone().add(leaping?turn(side*.12,-.82+.42*tuck,.14+(n?.16:-.1)*tuck):turn(side*.1,-.84+.4*w,.06+.26*w)),turn(side*.3,.1,1),B.thigh*k,B.shin*k)}}
function falling(h){let {q,scale:k,body:B}=h;if(!B)return;let s=sin(h.yaw),c=cos(h.yaw);for(let n of [0,1]){let side=n?1:-1;limb(q,n?12:9,q[n?12:9].clone().add(l3.set(c*side*.4+s*.1,.25,c*.1-s*side*.4)),l1.clone().set(0,-1,0),B.upper*k,B.fore*k)}}
function walkOn(h,dt){ // along the way to the player
 let b=h.brawl,[u,v]=back(h.x,h.z),i=nodeAt(u,v,h.up)
 if(i<0)i=nodeAt(u,v,h.up,3)
 if(i<0)return
 let k=chart.next[i],{over}=chart;h.speed=b.pace;h.run=true
 if(k<0){h.run=false;h.r=Math.atan2(person.x-h.x,person.z-h.z);return}
 // one who dithers, say at the foot of a step, goes from spot to spot until he gets on
 if(h.stuck>1&&(h.leg??=over[i]<0?k:-1)>=0){
  let [X,Z]=at(chart.u[h.leg],chart.v[h.leg]),l=hypot(X-h.x,Z-h.z),go=Math.min(l,b.pace*dt)
  if(l>1.7||Math.abs(chart.y[h.leg]-h.up)>1)h.leg=null
  else{h.r=l>.05?Math.atan2(X-h.x,Z-h.z):h.r;h.x+=(X-h.x)/(l||1)*go;h.z+=(Z-h.z)/(l||1)*go;if(l<=go+1e-3){h.up=chart.y[h.leg];h.leg=null}return}}
 else h.leg=null
 let goal=null
 if(over[i]>=0){ // the wall starts here
  let d=hypot(chart.u[i]-u,chart.v[i]-v),climb=over[i]-chart.y[i]>.45
  if(d<.3){if(climb&&people.some(o=>o!==h&&o.climb&&hypot(o.x-h.x,o.z-h.z)<.8&&o.up<h.up+1.9&&o.up>h.up-.5)){h.run=false;h.speed=1;return}goOver(h,i,k,over[i]);return}
  goal=i}
 else{goal=k;for(let n=0,e=k;n<7;n++){if(over[e]>=0||chart.next[e]<0)break;e=chart.next[e];if(!straight(i,e))break;goal=e}}
 let du=chart.u[goal]-u,dv=chart.v[goal]-v,d=hypot(du,dv)||1e-3,[X,Z]=at(chart.u[goal],chart.v[goal]),r=Math.atan2(X-h.x,Z-h.z)
 h.r+=Math.atan2(sin(r-h.r),cos(r-h.r))*(1-Math.exp(-dt*12))
 let ahead=Math.min(1,d),wire=wireOn(u,v,u+du/d*ahead,v+dv/d*ahead,h.up)
 if(wire){
  let l=leap(h,k,h.up)
  if(l){h.climb=h.careful?{t:0,from:l.from,to:l.to,over:h.up,stage:'across',wire:wireOn(u,v,...back(l.to[0],l.to[2]),h.up).k}:l;return}}
 let go=Math.min(d,b.pace*dt),firm=(x,z)=>onfoot.solids.floor(x,z,h.up+.45)>Math.min(h.up,chart.y[k])-.45,x=h.x+sin(r)*go,z=h.z+cos(r)*go
 if(!firm(x,z))for(let e of [k,i]){ // a corner cut too fine, next to a stairwell for one: spot by spot then
  let [X,Z]=at(chart.u[e],chart.v[e]),l=hypot(X-h.x,Z-h.z)||1e-3,g=Math.min(l,go);x=h.x+(X-h.x)/l*g;z=h.z+(Z-h.z)/l*g;if(firm(x,z))break}
 h.x=x;h.z=z
 let step=chart.y[k]-h.up;if(step>.05&&step<.55){let [X,Z]=at(chart.u[k],chart.v[k]);if(hypot(X-x,Z-z)<.36)h.up=chart.y[k]} // up onto the next step, not under it
 for(let o of people)if(o!==h&&!o.rag&&!o.climb&&Math.abs(o.up-h.up)<1){let a=h.x-o.x,c=h.z-o.z,l=hypot(a,c);if(l<.7&&l>1e-3){let X=h.x+a/l*dt*2,Z=h.z+c/l*dt*2;if(!blocked(X,Z)){h.x=X;h.z=Z}}}}
// Does a stone thrown from here get to the player? In steps too small to miss a wall
function canHit(x,z,up){
 let y=up+1.75,d=hypot(person.x-x,person.z-z),n=Math.ceil(hypot(d,onfoot.hero.y+1-y)/.13)
 for(let q=1;q<n;q++){let f=q/n;if(d*(1-f)<.5)break;if(onfoot.solidAt(x+(person.x-x)*f,z+(person.z-z)*f,y+(onfoot.hero.y+1-y)*f+.1*d*f*(1-f)))return false}
 return true}
function throwing(h,dt){
 let b=h.brawl;if(!CITY.combat.stone||b.act==='stone')return !!CITY.combat.stone?.(h)
 if(onfoot.hero.y-h.up<1.1||(h.sighted=(h.sighted||0)-dt)>0)return false
 h.sighted=.25+Math.random()*.15;return hypot(h.x-person.x,h.z-person.z)<17&&canHit(h.x,h.z,h.up)&&CITY.combat.stone(h)}
// The player hangs on a wall or stands on a sill where no way leads: whoever has come close steps back to a spot of his
// own from where he can hit him with a stone, see CITY.combat.stone
function standOff(h,dt){
 let p=onfoot.hero,b=h.brawl,to=chart.ways[h.mind].to,[u,v]=back(h.x,h.z),i=nodeAt(u,v,h.up)
 if(!CITY.combat.stone||!(p.y-h.up>1.1)||i<0||to===undefined||Math.abs(p.y-chart.y[to])<1.1||p.mode==='foot'&&!p.grounded||chart.cost[i]>(h.post?16:8)){h.post=null;h.below=0;return false}
 if((h.below=(h.below||0)+dt)<.6)return false // he may be on his way down again
 b.stones=Math.max(b.stones??9,1) // there are always more in the yard
 if(!h.post||h.post.wait>5||hypot(h.post.x-person.x,h.post.z-person.z)>2.5){ // the nearest of some spots nobody else has taken
  let best=-1,near=1e9
  for(let n=0;n<8;n++){
   let a=Math.random()*2*PI,r=3+Math.random()*6,[U,V]=back(person.x+sin(a)*r,person.z+cos(a)*r),k=nodeAt(U,V,h.up,.9);if(k<0||Math.abs(chart.y[k]-h.up)>.6)continue
   let d=hypot(chart.u[k]-u,chart.v[k]-v);if(d<near&&!people.some(o=>o!==h&&o.post&&hypot(chart.u[o.post.k]-chart.u[k],chart.v[o.post.k]-chart.v[k])<1.3)&&straight(i,k)&&canHit(...at(chart.u[k],chart.v[k]),chart.y[k])){near=d;best=k}}
  if(best<0){h.post=null;h.below=.2;return false}
  h.post={k:best,x:person.x,z:person.z,wait:0}}
 let [X,Z]=at(chart.u[h.post.k],chart.v[h.post.k]),l=hypot(X-h.x,Z-h.z),go=Math.min(l,b.pace*.8*dt)
 if(l>.2&&h.post.wait<1){h.run=true;h.speed=b.pace*.8;h.r=Math.atan2(X-h.x,Z-h.z);let x=h.x+(X-h.x)/l*go,z=h.z+(Z-h.z)/l*go;if(blocked(x,z))h.post.wait=9;else{h.x=x;h.z=z}}
 else{h.run=false;h.speed=1;h.r=Math.atan2(person.x-h.x,person.z-h.z);h.post.wait=Math.max(1,h.post.wait)+dt}
 h.stuck=0;return true}
const inView=new T.Frustum(),viewM=new T.Matrix4(),bodyBall=new T.Sphere(new T.Vector3(),1.3)
function seen(x,y,z){bodyBall.center.set(x,y+.9,z);
 if(!inView.setFromProjectionMatrix(viewM.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)).intersectsSphere(bodyBall))return false
 let e=cam.position,n=Math.ceil(hypot(x-e.x,z-e.z)/.25) // in the picture, but behind a wall?
 for(let to of [.5,1.6]){let open=true;for(let i=2;i<n-1&&open;i++){let k=i/n;open=onfoot.solids.free(e.x+(x-e.x)*k,e.z+(z-e.z)*k,e.y+(y+to-e.y)*k-.9,.05)}if(open)return true}
 return false}
const pushed=h=>!!h.brawl?.push
function blocked(x,z,r=.28){
 let y=probe?probe.up:onfoot.hero.y;if(!onfoot.solids.free(x,z,y,Math.min(r,.28)))return true
 return !!probe&&!pushed(probe)&&!probe.rag&&onfoot.solids.floor(x,z,y+.45)<y-1.1} // nobody steps off a roof by himself, but he can be sent over the edge
function ground(h,dt){ // down to whatever is under them, and whether they are still in the air. A body falls in one piece
 let x=h.rag?h.q[0].x:h.x,z=h.rag?h.q[0].z:h.z,f=onfoot.solids.floor(x,z,h.up+.5)
 if(h.up<f+.35&&!(h.drop>1)){h.up=f;h.drop=0;h.from=undefined;h.shoved=false;return false}
 h.from??=h.up;h.drop=(h.drop||0)+11*dt;h.up-=h.drop*dt
 if(h.up<=f){
  let fell=h.from-f;h.up=f;h.drop=0;h.from=undefined;if(fell>1.5)impactSound('land',Math.min(12,3+fell),h)
  let b=h.brawl;if(fell>3.5&&b&&!b.out&&h.shoved){b.hp=Math.min(b.hp,fell>6?1:2);b.lay=b.rise=null;CITY.combat.land(h,Math.random()-.5,Math.random()-.5,'slam')}
  h.shoved=false;return false}
 return true}
let hitters=1
const FIGHTING=new Set(['wind','strike','recover','fake','block','slip','back','stone']) // what city/combat.js is in the middle of
function skollie(h,dt){
 let b=h.brawl;if(!b)return
 probe=h;thinkAs(h.mind)
 if(b.out||h.rag){
  h.climb=null;b.wait=1e9;if(!h.counted){h.counted=true;downs++;shoutLeft()}
  h.gone+=dt;if(h.gone>LIE){h.up-=dt*.3;if(h.gone>LIE+1.6)h.leave=true}else ground(h,dt)
  if(h.gone<LIE)CITY.combat.live(h,dt);probe=null;return}
 let busy=b.rise||b.lay||b.act==='tossed'||b.act==='stun'||b.act==='hauled'||b.act==='down'
 if(busy&&h.climb){h.climb=null}
 if(b.act!=='down'&&busy)h.shoved=true // only a fall that the player caused does harm
 if(h.climb){b.act='still';let up=h.climb.stage==='up'||h.climb.stage==='down';climbing(h,dt);CITY.combat.live(h,dt);if(up&&h.climb)onWall(h);else if(h.climb?.stage==='leap'||h.climb?.wading)inWire(h,h.climb.stage==='leap');probe=null;return}
 let air=ground(h,dt)
 if(!busy){
  let dx=person.x-h.x,dz=person.z-h.z,d=hypot(dx,dz),dy=Math.abs(onfoot.hero.y-h.up),swinging=FIGHTING.has(b.act)
  let close=!air&&dy<1&&d<(b.act==='square'?4.2:3)&&(d<1||clearPath(h.x,h.z,person.x,person.z,.2)>1-.5/d)
  if(b.act==='flee'||b.act==='leave')b.act='still'
  b.away=0
  if(swinging){}
  else if(close){if(b.act==='still'){b.act='square';b.t=0;b.cool=Math.min(b.cool,.35+Math.random()*.5)}}
  else{b.act='still';b.arm=0;if(!air&&!throwing(h,dt)&&!standOff(h,dt))walkOn(h,dt);if(b.act==='stone'&&h.post)h.post.wait=1
   // one who gets no nearer for a while goes back out and tries another wall, so that a round can always be finished
   // It has to be one who stands still or runs in circles while the player stays put, and nobody may see him go
   let p=onfoot.hero,i=nodeAt(...back(h.x,h.z),h.up),c=i<0?1e9:chart.cost[i],m=h.mark
   if(!m||hypot(m[0]-person.x,m[1]-person.z)>2||Math.abs(m[2]-p.y)>1){h.mark=[person.x,person.z,p.y];h.nearest=c;if(hypot(h.x-(h.wasAt?.[0]??1e9),h.up-(h.wasAt?.[1]??0),h.z-(h.wasAt?.[2]??0))>1.5){h.wasAt=[h.x,h.up,h.z];h.stuck=0}else h.stuck+=dt}
   else if(c<h.nearest-.5||c<1.5){h.nearest=c;h.stuck=0}else h.stuck+=dt
   if(h.stuck>7&&!seen(h.x,h.up,h.z)){let g=gate();if(g>=0&&!seen(at(chart.u[g],chart.v[g])[0],chart.y[g],at(chart.u[g],chart.v[g])[1])){h.stuck=0;h.nearest=1e9;h.mark=h.wasAt=null;[h.x,h.z]=at(chart.u[g],chart.v[g]);h.up=chart.y[g];h.drop=0;h.px=undefined;h.climb=null}}}}
 CITY.combat.live(h,dt);if(air&&!busy)falling(h)
 probe=null}

// ---------------------------------------------------------------- rounds
let round=0,phase='',timer=0,toCome=0,gap=0,downs=0,wasWalking=null,lent=null,responding=null
const SAVE='cape-drive-warehouse',best=()=>{try{return JSON.parse(localStorage.getItem(SAVE))||{}}catch{return {}}}
function newRound(){round++;newWhim();sought=[];phase='fight';toCome=inRound(round);gap=.6;hitters=hittersFor(round);shout('Round '+round,round===1?'They are coming over the walls':'');bell()}
function rounds(dt){
 if(phase==='ready'||phase==='break'){if((timer-=dt)<=0)newRound();return}
 if(phase==='over'){
  timer+=dt;keys={}
  if(timer>1.15&&board.hidden){for(let h of people.splice(0))h.brawl=null;results()}
  return}
 let alive=people.filter(h=>!h.counted)
 if(toCome&&(gap-=dt)<=0&&alive.length<atOnce(round)&&comeIn()){toCome--;gap=Math.max(.35,1.5-.1*round)*(.6+.8*Math.random());shoutLeft()}
 // the nearest may swing at the same time, the rest wait their turn
 alive.sort((a,b)=>hypot(a.x-person.x,a.z-person.z)-hypot(b.x-person.x,b.z-person.z)).forEach((h,i)=>h.crew=hitters>1&&i<hitters)
 if(!toCome&&!alive.length){phase='break';timer=BREAK;keepBest(round);shout('Round '+round+' survived','Next one in a moment');shoutLeft()}
 if(CITY.combat.state().out||CITY.fallen?.()){phase='over';timer=0}}
function keepBest(done){let b=best();if(done>(b.rounds||0)||done===(b.rounds||0)&&downs>(b.downs||0))try{localStorage.setItem(SAVE,JSON.stringify({rounds:done,downs}))}catch{}}
function bell(){ // struck iron, made here
 let c=motorCtx;if(!c||muted||c.state!=='running')return
 let t=c.currentTime,g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.22*ambient9.value/100+1e-4,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+2.2);g.connect(c.destination)
 for(let [f,a] of [[196,.5],[311,.35],[523,.25],[847,.12]]){let o=c.createOscillator(),k=c.createGain();o.frequency.value=f;k.gain.value=a;o.connect(k).connect(g);o.start(t);o.stop(t+2.3)}}

// ---------------------------------------------------------------- on the screen
document.head.insertAdjacentHTML('beforeend',`<style>
#missions{position:fixed;inset:0;z-index:16;display:grid;place-content:center;gap:18px;background:#071922f2;color:#fff9ea;font-family:Arial;padding:5vw;overflow:auto}#missions[hidden],#board[hidden]{display:none}
#missions h2,#board h2{font:italic 900 34px Arial;margin:0}
.missionCard{display:grid;gap:9px;max-width:470px;background:#14252a;border:1px solid #ffffff1f;border-left:5px solid #2cb67d;border-radius:12px;padding:20px 22px}
.missionCard b{font-size:21px}.missionCard p{margin:0;font:normal 15px/1.45 Arial;color:#e5eff2}.missionCard em{font:bold 12px Arial;letter-spacing:1.6px;color:#5fd3a0}
#missions button,#board button{width:auto;border:0;padding:0 21px;height:44px;font:bold 14px Arial;border-radius:9px;background:#ffffff1c;color:#fff9ea;cursor:pointer;justify-self:start}#missions .go,#board .go{background:#007749}
#board{position:fixed;inset:0;z-index:16;display:grid;place-content:center;justify-items:center;gap:14px;text-align:center;background:#071014e6;color:#fff9ea;font-family:Arial}#board p{margin:0;font:normal 17px Arial;color:#e5eff2}#board strong{font:italic 900 76px Arial;color:#5fd3a0}#board div{display:flex;gap:10px}
#tally{position:absolute;top:18px;left:50%;transform:translateX(-50%);z-index:4;display:none;gap:20px;background:#122027cc;border-radius:10px;padding:9px 18px;font:bold 15px Arial;color:#fff9ea;pointer-events:none;white-space:nowrap}#tally span{color:#b9ead2}
#shout{position:absolute;left:0;right:0;top:24%;z-index:4;text-align:center;pointer-events:none;opacity:0;transition:opacity .35s;color:#fff9ea;text-shadow:0 2px 14px #000a}#shout b{display:block;font:italic 900 62px Arial}#shout i{font:normal 18px Arial}
body.mission #tally{display:flex}body.mission #exitCar,body.mission #reset,body.mission #roadCall,body.mission #dial,body.mission #credit{display:none!important}
@media(max-width:700px){#shout b{font-size:40px}#tally{top:74px;font-size:13px}}</style>`)
document.body.insertAdjacentHTML('beforeend',`<div id="tally" role="status"><b id="tallyRound"></b><span id="tallyLeft"></span><span id="tallyDown"></span></div><div id="shout" role="status"><b></b><i></i></div>
<section id="missions" hidden><h2>Missions</h2><div class="missionCard"><em>SURVIVAL　 /　 SALT RIVER</em><b>6 Spencer Road</b><p>You are shut in an old clothing factory. Skollies climb over the walls to get at you, more of them each round. Fight them off with your hands and feet, use the stairs, the gallery and the roof, and see how many rounds you last.</p><p id="missionBest"></p><button class="go" id="goWarehouse">Start mission　→</button></div><button id="noMission">Back</button></section>
<section id="board" hidden><h2>Knocked out</h2><strong id="boardRounds"></strong><p id="boardText"></p><p id="boardBest"></p><div><button class="go" id="again">Try again</button><button id="toStart">Main menu</button></div></section>`)
const el=id=>document.getElementById(id),menu=el('missions'),board=el('board'),shouting=el('shout')
let shoutTill=0
const title=help.querySelector('h2'),plural=(n,w)=>n+' '+w+(n===1?'':'s')
function shout(a,b=''){shouting.children[0].textContent=a;shouting.children[1].textContent=b;shouting.style.opacity=1;shoutTill=2.6}
function shoutLeft(){el('tallyRound').textContent=round?'Round '+round:'Get ready';el('tallyLeft').textContent=phase==='fight'?plural(toCome+people.filter(h=>!h.counted).length,'skollie')+' left':'';el('tallyDown').textContent=plural(downs,'knockout')}
function results(){
 let done=round-1,b=best(),record=done>0&&b.rounds===done&&b.downs<=downs
 if(done===(b.rounds||0))keepBest(done);b=best()
 el('boardRounds').textContent='Round '+round;el('boardText').textContent=`You survived ${plural(done,'full round')} and knocked out ${plural(downs,'skollie')}.`;el('boardBest').textContent=record?'That is your best so far.':b.rounds?`Your best: ${plural(b.rounds,'round')}.`:''
 board.hidden=false;document.exitPointerLock?.();el('again').focus()}
function plan(){
 m.fillStyle='#1b2f36';m.fillRect(0,0,180,180);m.save();m.translate(90,90);m.rotate(yaw);m.scale(2.1,2.1);m.translate(-person.x,-person.z)
 let area=(a,b,c,d,col)=>{m.beginPath();for(let q of [[a,c],[b,c],[b,d],[a,d]])m.lineTo(...at(...q));m.closePath();m.fillStyle=col;m.fill()}
 area(41,88,11.4,37,'#48544e');area(42.6,61,31.1,37,'#2b3b37');area(...HALL,'#f7ebd5');area(42.6,47,0,11.4,'#8a938c');area(74.4,87.1,0,11.4,'#d9c79c');area(...SHED,'#cdbf9f');area(66.3,78.6,11.4,12.8,'#ffc845');area(79.1,85.3,9.8,11.2,'#ffc845')
 for(let h of people){if(h.counted)continue;m.fillStyle=Math.abs(h.up-onfoot.hero.y)>2?'#ff593b88':'#ff593b';m.beginPath();m.arc(h.x,h.z,1.3,0,7);m.fill()}
 m.restore();m.save();m.translate(90,90);m.beginPath();m.moveTo(0,-14);m.lineTo(10,11);m.lineTo(0,6);m.lineTo(-10,11);m.closePath();m.strokeStyle='#142b33';m.lineWidth=3;m.stroke();m.fillStyle='#60ffcb';m.fill();m.restore()}

// ---------------------------------------------------------------- in and out
// A mission has a clock of its own. It runs unless the player switches Day cycles off in here, and leaves the time of
// day in the rest of the game, and whether that moves, as they were
const CLOCK='cape-mission-cycle'
let outside=null
function ownClock(on){
 if(on){outside??={hour,cycle:cycle9.checked,time:time9.value};let v=null;try{v=localStorage.getItem(CLOCK)}catch{}cycle9.checked=v!=='false'}
 else if(outside){hour=outside.hour;cycle9.checked=outside.cycle;time9.value=outside.time;outside=null}}
cycle9.addEventListener('change',()=>{if(arena.on)try{localStorage.setItem(CLOCK,cycle9.checked)}catch{}})
let faceAt=-1
function clockFace(){let m=Math.floor(hour*60+1e-7)%1440;if(m!==faceAt){faceAt=m;hour9.textContent=String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}}
const lentList=()=>[...onfoot.handMeshes(),onfoot.body.root,contacts,...folk.flatMap(b=>b?b.lods:[]),sky9]
function lend(on){for(let o of lentList())(on?scene:S).add(o);for(let o of [hills,CITY.peak])if(o)(on?mountain:S).add(o); // Table Mountain, Devil's Peak and Signal Hill are one, Lion's Head the other
 LU.landOn.value=on?0:1}
function refresh(){let post=LEVELS[quality].post;litAt=NaN;if(scene&&scene.userData.post!==post){scene.userData.post=post;scene.traverse(o=>{for(let q of [o.material].flat())if(q)q.needsUpdate=true})}}
function begin(){ // the first round, or again from the start
 for(let h of people.splice(0)){h.brawl=null;h.rag=null}
 for(let i=0;i<400&&(CITY.combat.state().out||CITY.combat.state().health<1);i++)CITY.combat.step(.05) // on their feet again, and well
 round=downs=0;phase='ready';timer=3;toCome=0;sought=[];seek=null;board.hidden=true;keys={};vx=vz=vy=0
 let [x,z]=at(75.5,25),[a,b]=at(85.5,11.4);person.set(x,0,z);yaw=Math.atan2(x-a,z-b);pitch=.06; // in the yard, facing the corner with the steps
 onfoot.clearCheckpoint();onfoot.hero.x=NaN;onfoot.hero.y=0
 shout('Get ready','F or click to punch　 ·　Q to dodge　 ·　R to throw');shoutLeft()}
function start(){
 let was=mall;if(!scene)build()
 wasWalking={mall:was,walk,person:person.clone(),yaw,pitch,y:onfoot.hero.y};lent=people.splice(0);responding=CITY.response;CITY.response=null // nobody calls the armed response from here
 arena.on=true;mall=arena;ownClock(true);faceAt=-1;lend(true);shine(true);refresh();onfoot.solids.use(store);lastTrack=null;stopHorn();walk=true;intro=0
 for(let l of [surf,city9,passing9])l.volume=0
 document.body.classList.add('mission');title.textContent='Mission paused';start9();begin();gates()}
function stop(){
 if(!arena.on)return
 for(let h of [...CITY.combat.brawlers])CITY.combat.release(h);people.splice(0);people.push(...lent);lent=null
 shine(false);lend(false);ownClock(false);onfoot.solids.use(null);onfoot.clearCheckpoint();arena.on=false;mall=wasWalking.mall;CITY.response=responding
 walk=wasWalking.walk;person.copy(wasWalking.person);yaw=wasWalking.yaw;pitch=wasWalking.pitch;onfoot.hero.x=NaN;onfoot.hero.y=GROUNDED;keys={};vx=vz=vy=0
 document.body.classList.remove('mission');title.textContent='Drive paused';board.hidden=true;shouting.style.opacity=0;currentStreet=''}
function toTitle(){stop();titleScreen()} // also Main menu in the pause menu
let busy=false
function choose(){
 if(busy)return;busy=true;menu.hidden=true;journey.textContent='6 Spencer Road';journey.classList.add('on')
 let go=()=>{if(!folk.ready||!onfoot.body.parts){setTimeout(go,100);return}
  try{start()}catch(e){console.error('warehouse',e);if(arena.on)toTitle()}
  setTimeout(()=>{busy=false;journey.classList.remove('on')},150)}
 setTimeout(go,90)}
// In place of `mall` while the mission runs
const arena={
 on:false,mission:true,door:null,get scene(){return scene},refresh,blocked,
 // the player stays within the walls and on the roof of the hall; the street edge is where the razor wire is
 inside:(x,z)=>{let [u,v]=back(x,z);return v>.3&&(v<11.75?u>42.95&&u<91.8&&(v>.6||u>47):u>41.6&&u<Math.min(88.3,WING(v)-.2)&&v<36.9&&(v<30.9&&v<29.6+(u-40.6)*.4||u>61.1))},
 use:()=>true,leave(){if(arena.on)stop()},note:()=>null,street:()=>null,watch(){},openMap:()=>true,map(){},
 mapKey(k){if(!board.hidden){if(k==='enter')el('again').click();if(k==='escape')toTitle();return true}return false},
 frame(elapsed,dt){
  if(!paused){
   let n=Math.ceil(dt*180);for(let i=0;i<n;i++)physics(dt/n)
   rounds(dt);if(!arena.on)return
   CITY.combat.step(dt);CITY.plates.step();follow(dt);crowdBegin()
   for(let h of [...people]){skollie(h,dt);if(h.leave){h.leave=false;people.splice(people.indexOf(h),1);CITY.combat.brawlers.delete(h);h.brawl=null;h.rag=null}else{let n=shadowCount;drawWalker(h);if(h.climb||h.drop>1)shadowCount=n}} // no shadow at the feet of someone up a wall
   crowdEnd()
   cam.fov=65;if(cam.near!==.09)cam.near=.09;cam.updateProjectionMatrix()
   as(onfoot.hero.y,()=>onfoot.camera(person.x,person.z));cam.updateMatrixWorld();CITY.combat.draw(dt,elapsed);onfoot.hands(dt)
   if(cycle9.checked)hour=(hour+elapsed/60)%24
   clockFace();light();monitor9(elapsed);plan();paintControls();street.textContent='6 SPENCER ROAD';street.style.fontSize='11px'
   if(shoutTill>0&&(shoutTill-=elapsed)<=0)shouting.style.opacity=0
   hint.innerHTML=CITY.combat.hint||'Shift　Run　 ·　Space　Jump　 ·　W + Space　Climb　 ·　 F　Punch　 ·　 Q　Dodge　 ·　 P　Pause'
   if(motorNode)motorGain.gain.setTargetAtTime(0,motorCtx.currentTime,.1);surf.volume=0;passing9.volume=0;city9.volume=ambient9.value/100*.12}
  composeFrame()}}
startDrive.insertAdjacentHTML('afterend','<button id="pickMission">Missions</button>')
el('pickMission').onclick=()=>{let b=best();el('missionBest').textContent=b.rounds?`Your best: ${plural(b.rounds,'round')}.`:'';menu.hidden=false;el('goWarehouse').focus()}
el('noMission').onclick=()=>menu.hidden=true
menu.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')menu.hidden=true};menu.onkeyup=e=>e.stopPropagation()
el('goWarehouse').onclick=choose;el('again').onclick=()=>{begin();audioStart();renderer.domElement.requestPointerLock?.()?.catch(()=>{})};el('toStart').onclick=toTitle
// for tools and tests
CITY.warehouse={wireOn,choose,start,leave:toTitle,chart,gang,state:()=>({round,phase,toCome,downs,on:arena.on}),at,back,nodeAt,set(n){round=n-1;for(let h of people.splice(0))h.brawl=null;newRound()}}
})()
