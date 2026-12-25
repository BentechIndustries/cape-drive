// The warehouse mission: 6 Spencer Road in Salt River, closed off from the street. Skollies climb in over the walls,
// round after round, and the player fights them off by hand for as long as possible.
//
// It is a scene of its own, like the inside of the mall. While it runs, this file stands in for `mall` (see `arena`
// below), so the city is neither drawn nor moved and nothing here is built before the first visit. The outline and
// heights are those of city/spencer-road.js; the inside is made up, because no picture shows it. Places are given as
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
  let e=a.slice(i*16,i*16+16),[u,v]=back(e[12],e[14]);if(hypot(u-67,v-18)>VIEW||u>-1&&u<104&&v>-1&&v<50)continue
  around.push([e,[...c.slice(i*3,i*3+3)],[...top.array.slice(i*3,i*3+3)]])}}

// ---------------------------------------------------------------- building
const bins={},tone=c=>new T.Color(c).toArray()
let shapes=[] // what can be walked on and bumped into
// Four corners in order round the outside. uv in metres; every material says how wide its picture is.
function quad(bin,p,col,uv,hard=true){
 let b=bins[bin]??={p:[],n:[],c:[],u:[],i:[]},k=b.p.length/3
 let ax=p[1][0]-p[0][0],ay=p[1][1]-p[0][1],az=p[1][2]-p[0][2],bx=p[2][0]-p[0][0],by=p[2][1]-p[0][1],bz=p[2][2]-p[0][2]
 let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx,l=hypot(nx,ny,nz)||1,c=tone(col),s=SIZE_[bin]||1
 p.forEach((q,j)=>{b.p.push(...q);b.n.push(nx/l,ny/l,nz/l);b.c.push(...c);b.u.push(uv?uv[j][0]/s:0,uv?uv[j][1]/s:0)})
 b.i.push(k,k+1,k+2,k,k+2,k+3);if(hard)shapes.push(p)}
const SIZE_={plaster:4,brick:1.6,sheet:2.4,floor:5,tar:7,wood:1.2,window:1,wire:1.2,mesh:.5}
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
 for(let [s0,s1,l_,h_] of holes){let [bin,col]=out,E=(s,y)=>[Q(s,y,0),Q(s,y,THICK)],put=(p,q)=>quad(bin,[p[0],p[1],q[1],q[0]],col,[[0,0],[THICK,0],[THICK,1],[0,1]])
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
function wire(a,b,y,h=.75){ // razor wire: it only looks solid, the edge of the mission is in inside()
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
 tar:(g,s)=>{plain('#cfccc6')(g,s);speckle(g,s,2600,'#00000030','#ffffff38',2.4);speckle(g,s,30,'#1a161226','#ffffff14',50)},
 wood:(g,s)=>{plain('#e6ddcd')(g,s);for(let i=0;i<5;i++){let y=i*s/5,v=.86+.2*hash(i,4);g.fillStyle=`rgb(${240*v},${230*v},${214*v})`;g.fillRect(0,y+1.5,s,s/5-3);g.strokeStyle='#5a3f2433';for(let k=0;k<5;k++){let z=y+4+hash(i,k)*(s/5-8);g.beginPath();g.moveTo(0,z);g.bezierCurveTo(s*.3,z+4,s*.6,z-4,s,z);g.stroke()}g.fillStyle='#3a2a1a';for(let x of [5,s-9])g.fillRect(x,y+s/10-2,4,4)}},
 window:(g,s)=>{let l=g.createLinearGradient(0,0,s,s);l.addColorStop(0,'#a9bcc2');l.addColorStop(.5,'#6f8790');l.addColorStop(1,'#8da2a8');g.fillStyle=l;g.fillRect(0,0,s,s);speckle(g,s,40,'#3c463f40','#e6ece830',18);g.fillStyle='#2c3134';for(let i=0;i<=3;i++){g.fillRect(i*s/3-3,0,6,s);g.fillRect(0,i*s/3-3,s,6)}},
 wire:(g,s)=>{g.clearRect(0,0,s,s);g.strokeStyle='#c8cdd0';g.lineWidth=2.5;for(let i=-1;i<5;i++){g.beginPath();g.ellipse(i*s/4,s/2,s*.24,s*.44,0,0,7);g.stroke()}g.fillStyle='#e6eaec';for(let i=0;i<40;i++){let a=i*.63,x=(i%4)*s/4+s*.24*cos(a),y=s/2+s*.44*sin(a);g.fillRect(x-4,y-1,8,2.5);g.fillRect(x-1,y-4,2.5,8)}},
 mesh:(g,s)=>{g.clearRect(0,0,s,s);g.strokeStyle='#b9c0c3';g.lineWidth=5;g.strokeRect(0,0,s,s)}}

// ---------------------------------------------------------------- the place itself
const GREY=0x6b737c,CREAM=0xe0d6b8,ROOF=0x8f8a7e,INSIDE=0xb9b8ae,RED=0x8a4a3a
let scene=null,store=null,mats=null,sun_=null,hemi=null,lamps_=[],mountain=null
function put(){
 let grey=['plaster',GREY],cream=['plaster',CREAM],inn=['brick',INSIDE],[u0,u1,v0,v1]=HALL
 // ---- ground: the hall, the yard, the driveway and the street outside
 let flat=(bin,a,b,c,d,y,col)=>quad(bin,[P(a,c,y),P(a,d,y),P(b,d,y),P(b,c,y)],col,[[a,c],[a,d],[b,d],[b,c]],false)
 flat('floor',u0,u1,v0,v1,.004,0x8b8982);flat('tar',42.6,u0,-.3,v1,.002,0x6a6965);flat('tar',42.6,SHED[0],v1,37,.002,0x74726c);flat('tar',SHED[0],u1,v1,SHED[2],.002,0x74726c);flat('tar',SHED[1],u1,SHED[2],37,.002,0x74726c);flat('floor',...SHED,.004,0x7d7a72)
 flat('floor',30,104,-1.5,-.001,.001,0x9a978f);flat('tar',-20,130,-9.7,-1.5,-.12,0x53545a);flat('floor',-20,130,-12.5,-9.7,.001,0x9a978f);for(let u=-18;u<128;u+=6)flat('steel',u,u+3,-5.7,-5.58,-.11,0xd8d6cc)
 // ---- the hall. Two rows of windows high up on the street side are smashed: that is where they climb in
 let A=[u1,v0],B=[42.6,v0],l=u1-42.6,s=u=>u1-u,smashed=[52.9,67.2,79.4],open=smashed.map(u=>[s(u)-.95,s(u)+.95,2.5,4.4])
 wall(A,B,0,EAVE,grey,inn,[...open,[s(46.8),s(42.8),0,4.7]])
 for(let u=49;u<86.5;u+=2.38){let near=smashed.some(k=>Math.abs(k-u)<2);if(!near){pane(A,B,s(u),1.5,.85,1.95,.02,.8);pane(A,B,s(u),1.5,3.05,4.6,.02,.8)}pane(A,B,s(u),1.35,6.7,9.1,.02,.8);pane(A,B,s(u),1.35,6.7,9.1,-THICK-.02,1.5);if(!near)pane(A,B,s(u),1.5,3.05,4.6,-THICK-.02,1.5)}
 for(let u of smashed){for(let k of [-.7,.1,.55])bar('steel',[u+k,.12,2.5],[u+k+.12*k,.12,2.5+.5+.7*Math.abs(k)],.04,0x33393d);for(let y of [2.42])box('plaster',u-1.1,u+1.1,-.12,.3,y,y+.08,0x5d646d)}
 bar('plaster',[u1,-.05,4.25],[u0,-.05,4.25],.12,0x79818a);for(let u of [47.3,69.6,86.6])for(let v of [-.1])pipe_(u,v)
 // the wall to the yard, with two wide doors and the door to the fire escape
 let C=[u0,v1],D=[u1,v1];wall(C,D,0,EAVE,cream,inn,[[1.2,4.8,0,3.5],[15.8,19.4,0,3.5],[32.4,33.9,DECK,DECK+2.3]])
 for(let u=6.6;u<39;u+=3.4){let door=Math.abs(u-33.1)<2,low=Math.abs(u-17.6)<3.2;if(!low)pane(C,D,u,2.4,1.1,2.5,.02,.8);if(!door&&!low)pane(C,D,u,2.4,4.9,6,.02,.8);pane(C,D,u,2.4,7.4,8.8,.02,.8);pane(C,D,u,2.4,7.4,8.8,-THICK-.02,1.5);if(!low)pane(C,D,u,2.4,1.1,2.5,-THICK-.02,1.5)}
 for(let [a,b] of [[48.2,51.8],[62.8,66.4]]){box('sheet',a-.1,b+.1,v1-.45,v1-.24,3.2,3.75,0x858b90);for(let u of [a,b])bar('steel',[u,v1+.06,0],[u,v1+.06,3.6],.12,0xc9a227)} // rolled-up doors
 // end walls, and the floors over the driveway
 wall([u0,v0],[u0,v1],0,EAVE,grey,inn,[[3.4,5.6,0,2.7]]);gable(u0+.1,v0,v1,EAVE,RIDGE,inn);wall([u1,v1],[u1,v0],0,EAVE,cream,inn);gable(u1-.1,v0,v1,EAVE,RIDGE,inn)
 box('plaster',42.6,u0,v0+.24,v1,4.7,4.95,0x4c5157);wall([u0,v1],[42.6,v1],4.4,EAVE,cream);pane([u0,v1],[42.6,v1],2.2,3,7.3,8.8,.02,.8);for(let v of [3.2,6.4,9.6])box('plaster',42.6,u0,v,v+.3,4.35,4.7,0x555c65,{hard:false})
 pitched(42.6,93,v0,v1,EAVE,RIDGE,ROOF,0x9a968c);for(let u of [42.7,92.9])gable(u,v0,v1,EAVE,RIDGE,cream)
 // lift house, vents and roof lights
 box('plaster',47.4,53.6,7.7,11.2,EAVE,12.9,CREAM,{top:0x6f6b62});for(let u of [59.4,71.7,84.9]){drum(u,5.7,RIDGE-.12,0x5b5854,.42,.75);drum(u,5.7,RIDGE+.6,0x4d4b48,.54,.24)}
 for(let u of [57,64,75.1,82.2,88.3])for(let [a,b] of [[7.2,9],[2.4,4.2]]){let y=v=>EAVE+(RIDGE-EAVE)*(1-Math.abs(v-5.7)/5.7);quad('glow',[P(u-.5,a,y(a)+.03),P(u+.5,a,y(a)+.03),P(u+.5,b,y(b)+.03),P(u-.5,b,y(b)+.03)],0xb9c6c4,null,false);quad('glow',[P(u-.5,a,y(a)-.18),P(u+.5,a,y(a)-.18),P(u+.5,b,y(b)-.18),P(u-.5,b,y(b)-.18)],0xffffff,null,false)}
 // roof trusses and the lamps under them
 for(let u=51;u<87;u+=5.1){bar('steel',[u,v0+.2,EAVE-.25],[u,v1-.2,EAVE-.25],.16,0x3d4347);bar('steel',[u,5.7,EAVE-.25],[u,5.7,RIDGE-.3],.1,0x3d4347);for(let k of [-1,1]){bar('steel',[u,5.7+k*5.4,EAVE-.25],[u,5.7,RIDGE-.3],.12,0x3d4347);bar('steel',[u,5.7,EAVE-.2],[u,5.7+k*2.7,EAVE+.95],.08,0x3d4347)}}
 for(let u of [54,64.3,73.5]){bar('steel',[u,5.7,EAVE-.3],[u,5.7,7.5],.03,0x222628);box('steel',u-.8,u+.8,5.55,5.85,7.4,7.5,0x3a3f42,{hard:false});quad('lamp',[P(u-.75,5.58,7.39),P(u+.75,5.58,7.39),P(u+.75,5.82,7.39),P(u-.75,5.82,7.39)],0xfff0cf,null,false)}
 // ---- the gallery, its stairs, and the fire escape up to the roof
 let g0=74.4;box('wood',g0,u1-.24,v0+.24,v1-.24,DECK-.14,DECK,0x9a8566);for(let u of [g0+.1,80.6,86.6])for(let v of [.6,5.7,10.8])box('steel',u-.09,u+.09,v-.09,v+.09,0,DECK-.14,0x4a5a52)
 for(let v of [.6,5.7,10.8])box('steel',g0,u1-.24,v-.08,v+.08,DECK-.36,DECK-.14,0x4a5a52,{hard:false})
 stairs(66.2,g0,.35,1.85,0,DECK,0x5c6468);rail([g0,1.95],[g0,v1-.24],DECK)
 let e0=79.2,e1=81.2;box('steel',e0,e1,v1-.02,v1+1.4,DECK-.08,DECK,0x5c6468);stairs(e0,70.6,v1+.15,v1+1.35,DECK,EAVE+.02,0x5c6468);box('steel',68.9,70.65,v1-.1,v1+1.4,EAVE-.06,EAVE+.02,0x5c6468)
 rail([e1,v1+.05],[e1,v1+1.4],DECK);rail([e0,v1+1.4],[e1,v1+1.4],DECK);rail([68.9,v1+1.4],[70.65,v1+1.4],EAVE);for(let [u,y] of [[e1,DECK],[e0,DECK],[74.9,7],[70.6,EAVE],[68.95,EAVE]])bar('steel',[u,v1+1.35,0],[u,v1+1.35,y],.1,0x4a5054,true)
 // ---- the shed in the yard: walk through it, or over it
 let [a0,a1,b0,b1]=SHED,sheet=['sheet',0xb9a98a],shedIn=['sheet',0x8f8874]
 wall([a1,b0],[a0,b0],0,DECK,sheet,shedIn,[[5.6,8,0,2.6]]);wall([a0,b0],[a0,b1],0,DECK,sheet,shedIn,[[9.6,12.2,0,2.9]]);wall([a0,b1],[a1,b1],0,DECK,sheet,shedIn);wall([a1,b1],[a1,b0],0,DECK,sheet,shedIn,[[7,11.2,0,3.3]])
 pitched(a0-.1,a1+.1,b0,b1,DECK,7.1,0x77716a,0x9a958a);for(let u of [a0,a1])gable(u,b0,b1,DECK,7.1,sheet);quad('lamp',[P(55,22.4,DECK+1.2),P(57.6,22.4,DECK+1.2),P(57.6,22.65,DECK+1.2),P(55,22.65,DECK+1.2)],0xfff0cf,null,false)
 for(let u of [53,59.5])bar('steel',[u,b0+.2,DECK-.1],[u,b1-.2,DECK-.1],.14,0x4a4f52)
 // ---- what closes the yard: the back buildings, plain but at their real heights
 box('plaster',30,42.6,0,29,-.2,7.2,CREAM,{top:0x8d897f});box('plaster',0,42.6,0,13.6,-.2,EAVE,GREY,{top:ROOF});pitched(0,42.55,0,13.6,EAVE,RIDGE,ROOF);gable(42.55,0,13.6,EAVE,RIDGE,cream)
 box('plaster',87.1,100.3,11.4,32,-.2,EAVE,CREAM,{top:0x7c786b});box('plaster',93,102.8,0,13.5,-.2,EAVE,GREY,{top:0x86816f});box('plaster',87.34,93,0,11.4,-.2,EAVE-.3,GREY)
 box('plaster',42.6,61,31.1,37.2,0,4,CREAM,{top:0x8d979c});box('sheet',60.6,99.9,37,46,0,5.4,0xd8cdae,{top:0xc9cccc});box('brick',87.1,87.34,32,37,0,3.4,RED)
 row([87.1,32],[87.1,11.4],2.5,19,3.6,2.6,1.1,2.5,.02,.8);row([87.1,32],[87.1,11.4],2.5,19,3.6,2.6,4.2,5.7,.02,.8);row([87.1,32],[87.1,11.4],2.5,19,3.6,2.6,7.3,8.8,.02,.8);row([42.6,14],[42.6,29],2,14,3.3,2,1.2,2.6,.02,.8);row([42.6,14],[42.6,29],2,14,3.3,2,4.6,5.9,.02,.8)
 for(let [u,v,h] of [[87,20.5,EAVE],[87,29.5,EAVE],[42.7,20,7.2]])pipe_(u,v,h)
 climbPipe(56.6,v1,0,1,EAVE);climbPipe(66.95,v1,0,1,EAVE)
 // ---- the gates to the street, and razor wire wherever the roofs end
 for(let k=0;k<30;k++)bar('steel',[42.75+k*.145,.12,.08],[42.75+k*.145,.12,2.6],.03,0x9ca1a5);for(let y of [.12,1.4,2.55])bar('steel',[42.7,.12,y],[46.9,.12,y],.07,0x7d8488);shapes.push([P(42.6,.12,0),P(47,.12,0),P(47,.12,2.6),P(42.6,.12,2.6)])
 wire([42.6,-.1],[93,-.1],EAVE-.1);for(let u of [42.8,92.8]){wire([u,-.2],[u,5.7],EAVE+.1,2);wire([u,5.7],[u,11.6],EAVE+.1,2)}wire([87.2,11.6],[93,11.6],EAVE-.1)
 wire([42.7,31.2],[60.6,31.2],4);wire([60.6,37.1],[87.1,37.1],5.4);wire([87.2,32],[87.2,37],3.4);wire([87.2,12],[87.2,32],EAVE);wire([42.5,11.6],[42.5,29],7.2)
 // ---- things to climb on, hide behind and trip over
 for(let [u,v,y,s_,t] of [[57.2,3.1,0,1.1,.2],[57.3,4.3,0,1,-.1],[57.2,3.4,1.1,.9,.5],[84.6,2.2,0,1.2,.1],[84.8,3.6,0,1.2,.06],[84.7,2.8,1.2,1,.3],[78.2,9.6,0,1.1,.3],[71.2,9.9,0,1.2,.05],[70,9.8,0,1,.25],[71.1,9.8,1.2,.9,.4],[78.6,2.2,DECK,1,.2],[85,9.7,DECK,1.1,.1],[85.1,8.4,DECK,.9,.35],
  [51,16,0,1.2,.1],[52.3,15.8,0,1,.3],[51.2,16,1.2,1,.4],[61.6,29.2,0,1.2,.15],[60.2,29.4,0,1.2,-.05],[60.9,29.3,1.2,1.1,.2],[72.2,29.2,0,1.25,.1],[84.9,34.6,0,1.2,.2]])crate(u,v,y,s_,t,Math.floor(hash(u,v)*4))
 for(let [u,v,n,t] of [[60.8,8.6,7,.2],[68.4,4.4,5,-.15],[54,1.5,8,.05],[81.4,7.6,9,.1],[66,13.2,6,.1],[79.4,26.4,8,.3],[80.9,26.2,5,.1],[55.5,28.8,10,0],[45.2,27.6,7,.2]])pallets(u,v,n,t)
 for(let [u,v,y,c] of [[49,1,0,0x2f5d8a],[49.7,1.3,0,0x2f5d8a],[49.2,1.8,0,0x8a3b2a],[73.1,10.4,0,0x3d6b4a],[85.8,33.2,0,0x2f5d8a],[85.9,32.4,0,0x8a3b2a],[85.2,32.8,0,0xc9a227],[62.7,15,0,0x3d6b4a],[62.6,15.8,0,0x3d6b4a],[43.4,15,0,0x8a3b2a],[43.5,15.8,0,0x2f5d8a],[83,9.6,DECK,0x8a3b2a]])drum(u,v,y,c)
 rack(56,62.5,10,10.95,3);rack(76.2,83.4,4.9,5.9,2);rack(50.2,54.6,19,20,2)
 container(66.2,68.64,20.5,26.56,0,0x2d6a8c);container(74.6,80.66,33.9,36.34,0,0xa5482f);container(75,81.06,33.95,36.39,2.6,0x5b7a4a);crate(69.5,25.4,0,1.25,.05,1)
 // cutting tables and rolls of cloth from the clothing factory
 for(let [u,v] of [[62.2,3],[80.2,9.2]]){box('wood',u-1.6,u+1.6,v-.6,v+.6,.84,.9,0xc9b48e);for(let a of [-1.5,1.5])for(let b of [-.5,.5])bar('steel',[u+a,v+b,0],[u+a,v+b,.85],.06,0x4a4f52);for(let i=0;i<3;i++)bar('cloth',[u-1.1+i*.1,v-.3+i*.24,.98],[u+.6+i*.2,v-.3+i*.24,.98],.17,[0x8a3b4a,0x3d5a78,0xc7a24a][i])}
 letters('6',[69.6,v0+.24],[71.2,v0+.24],5.05,1.5,-.02,'#e8e4d8');letters('NO ENTRY',[66,v1-.24],[63.4,v1-.24],3.85,.55,-.02,'#c0392b','#e9e6da');letters('CUTTING ROOM',[78.4,v1-.24],[73.4,v1-.24],3.1,.5,-.02,'#e9e6da','#2d4a63')
 letters('ROOF',[79,v1],[80.6,v1],DECK+2.45,.4,-.02,'#fff','#007749')}
const pipe_=(u,v,top=EAVE)=>box('steel',u-.06,u+.06,v-.06,v+.06,0,top,0x5f6670)
// Pipes up to the roof for the player too: [u, v] is on the wall, [nu, nv] points away from it
const pipes=[]
function climbPipe(u,v,nu,nv,top){bar('steel',[u+nu*.16,v+nv*.16,0],[u+nu*.16,v+nv*.16,top],.11,0x7d868e);for(let y=.6;y<top;y+=2.2)bar('steel',[u,v,y],[u+nu*.2,v+nv*.2,y],.16,0x4a5054);pipes.push([u,v,nu,nv,top])}
function build(){
 scene=new T.Scene();scene.environment=env;scene.environmentIntensity=.55
 put()
 let look=(name,o={})=>new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:PICTURES[name]?picture(256,PICTURES[name]):null,...o})
 mats={};for(let k in bins)mats[k]=k==='lamp'||k==='glow'?new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}):k==='wire'?look(k,{transparent:false,alphaTest:.35}):look(k)
 for(let k in bins){
  let b=bins[k],g=new T.BufferGeometry();for(let [n,a,s] of [['position',b.p,3],['normal',b.n,3],['color',b.c,3],['uv',b.u,2]])g.setAttribute(n,new T.Float32BufferAttribute(a,s))
  g.setIndex(b.i);let o=new T.Mesh(g,mats[k]);o.receiveShadow=true;o.castShadow=!['lamp','glow','window','wire'].includes(k);o.matrixAutoUpdate=false;scene.add(o);delete bins[k]}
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
  mountain=new T.Group();mountain.position.y=-low;scene.add(mountain)}
 hemi=new T.HemisphereLight(0xcfe0f2,0x8b8276,1);scene.add(hemi)
 sun_=new T.DirectionalLight(0xffffff,1);sun_.castShadow=true;let q=sun_.shadow.camera;q.left=q.bottom=-36;q.right=q.top=36;q.near=10;q.far=170;sun_.shadow.normalBias=.06;sun_.shadow.bias=-.0004;sun_.target.position.set(...P(67,18,2));scene.add(sun_,sun_.target)
 for(let [u,v,y,k] of [[56,5.7,6.8,1],[71,5.7,6.8,1],[74,20,8,0],[56.3,22.5,4.2,.6]]){let l=new T.PointLight(0xffd9a0,1,26,1.6);l.position.set(...P(u,v,y));l.userData.always=k;scene.add(l);lamps_.push(l)}
 store=onfoot.solids.make();onfoot.solids.within(store,()=>{for(let [a,b,c,d] of shapes){onfoot.solids.add(...a,...b,...c);if(d!==a)onfoot.solids.add(...a,...c,...d)}});shapes=[]
 onfoot.solids.within(store,charting)
 if(typeof holdSet==='function'){arena.holds=holdSet();for(let [u,v,nu,nv,top] of pipes){let [x,z]=at(u,v),[X,Z]=at(u+nu,v+nv);addHold({pipe:true,x,z,nx:X-x,nz:Z-z,y0:0,y1:top,off:.16},arena.holds)}}
 crew()}
// The light follows the time of day picked in the settings
let litAt=NaN
function light(){
 let p=sky9.position;p.copy(cam.position)
 if(Math.abs(hour-litAt)<.02)return;litAt=hour
 let angle=(hour-6)*PI/12,y=sin(angle),warm=Math.exp(-36*y*y),day=T.MathUtils.smoothstep(y,-.17,.29);night=1-T.MathUtils.smoothstep(y,-.095,.115)
 skyU.day.value=day;skyU.warm.value=warm;skyU.solar.value.set(cos(angle),y,-.09).normalize()
 sun_.color.setHex(0xffe0b8).lerp(new T.Color(0xff782e),warm);sun_.intensity=3.4*day;sun_.position.copy(sun_.target.position).addScaledVector(new T.Vector3(cos(angle),Math.max(.3,y),-.35).normalize(),80)
 hemi.intensity=.75+.75*day;hemi.color.setHex(0x8095cf).lerp(new T.Color(0xcfe0f2),day);scene.environmentIntensity=.12+.45*day
 for(let l of lamps_)l.intensity=30*Math.max(night,l.userData.always*(.45+.55*night))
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
 for(let c=0;c<NU*NV;c++)for(let i=first[c];i<first[c+1];i++){
  let ci=c%NU,cj=Math.floor(c/NU)
  for(let [di,dj] of [[1,0],[0,1],[1,1],[1,-1],[-1,0],[0,-1]]){
   let back_=di+dj<0,flat=false // walking is looked at from one side only, climbing from both, because what is there may differ
   for(let far=1;far<=(di&&dj?1:3);far++){
    let I=ci+di*far,J=cj+dj*far;if(I<0||J<0||I>=NU||J>=NV)break
    let e=J*NU+I
    for(let k=first[e];k<first[e+1];k++){
     let hi=Math.max(y[i],y[k]),dy=Math.abs(y[k]-y[i])
     if(far===1&&dy<=.5&&through(i,k,hi)){flat=true;if(!back_){links[i].push(k,null);links[k].push(i,null)}continue}
     if(back_||di&&dj||flat&&far>1&&dy<.6)continue
     if(links[i].some((q,s)=>s%2===0&&q===k))continue
     for(let h=hi;h<=Math.min(hi+4,13);h+=.35)if(h<=headroom(i)+.3&&h<=headroom(k)+.3&&clear(i,h)&&clear(k,h)&&through(i,k,h)){links[i].push(k,h);links[k].push(i,h);break}}
    if(flat)break}}}
 chart.next=new Int32Array(n);chart.over=new Float32Array(n);chart.cost=new Float32Array(n)
 chart.new={next:new Int32Array(n),over:new Float32Array(n),cost:new Float32Array(n)}}
function nodeAt(u,v,y,reach=1.2){ // the spot someone is standing on
 let best=-1,near=reach
 for(let [i,j] of [[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){let c=cellOf(u+i*CELL,v+j*CELL);if(c<0)continue
  for(let k=chart.first[c];k<chart.first[c+1];k++){let d=Math.abs(chart.y[k]-y)*1.4+hypot(chart.u[k]-u,chart.v[k]-v)*.7;if(d<near){near=d;best=k}}}
 return best}
// Worked out over a few frames, so that no frame has all of it
let seek=null,sought=-1,seekAgain=0
function* spread(from){
 let {next,over,cost}=chart.new,{links,y}=chart;cost.fill(1e9);next.fill(-1);cost[from]=0
 let heap=[[0,from]],n=0
 let push=(c,i)=>{let k=heap.length;heap.push([c,i]);while(k){let p=(k-1)>>1;if(heap[p][0]<=c)break;[heap[p],heap[k]]=[heap[k],heap[p]];k=p}}
 let pop=()=>{let t=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let k=0;for(;;){let a=2*k+1,b=a+1,s=k;if(a<heap.length&&heap[a][0]<heap[s][0])s=a;if(b<heap.length&&heap[b][0]<heap[s][0])s=b;if(s===k)break;[heap[s],heap[k]]=[heap[k],heap[s]];k=s}}return t}
 while(heap.length){
  let [c,i]=pop();if(c>cost[i]+1e-3)continue
  let l=links[i]
  for(let q=0;q<l.length;q+=2){let k=l[q],h=l[q+1],d=h===null?hypot(chart.u[k]-chart.u[i],chart.v[k]-chart.v[i])+Math.abs(y[k]-y[i])*.5:1.2+(h-y[k])*1.6+(h-y[i])*.35 // from k up to h, then down to i
   if(c+d<cost[k]-1e-4){cost[k]=c+d;next[k]=i;over[k]=h===null?-1:h;push(c+d,k)}}
  if(++n%900===0)yield}
 let was={next:chart.next,over:chart.over,cost:chart.cost};Object.assign(chart,chart.new);chart.new=was}
function follow(dt){
 let h=onfoot.hero
 if(seek){if(seek.next().done)seek=null;return}
 if((seekAgain-=dt)>0)return
 let [u,v]=back(person.x,person.z),i=nodeAt(u,v,h.y,2.2);if(i<0||i===sought)return
 sought=i;seekAgain=.15;seek=spread(i)}
// is the straight way over level ground?
function straight(i,k){
 let {u,v,y}=chart,d=hypot(u[k]-u[i],v[k]-v[i]),n=Math.ceil(d/.3),h=y[i]
 for(let s=1;s<=n;s++){let c=cellOf(u[i]+(u[k]-u[i])*s/n,v[i]+(v[k]-v[i])*s/n),ok=false;for(let q=chart.first[c];q<chart.first[c+1];q++)if(Math.abs(y[q]-h)<.5){h=y[q];ok=true;break}if(!ok)return false}
 return true}

// ---------------------------------------------------------------- the skollies
const gang=[],GANG=16 // bodies, used again and again
function crew(){
 for(let i=0;i<GANG;i++){let h={x:0,z:0,r:0,homeX:0,homeZ:0,span:0,dir:1,step:rand()*6,speed:3,run:false,idle:false,scale:.96+rand()*.09,rag:null,up:0,guard:true,rank:0,q:Array.from({length:15},()=>new T.Vector3())}
  folkDeck.push([0,1,4,3,4,1][i%6]);dressWalker(h)
  let dark=[0x23262b,0x3a3f46,0x4a2f2c,0x2c3a4c,0x3f4a3a,0x5a5348],col=a=>new T.Color(a[Math.floor(rand()*a.length)]);h.dye[1]=col(dark);h.dye[2]=col([0x23262b,0x33415a,0x4a4d52,0x2c2f33]);h.dye[6]=col([0x1d1f22,0x7a2a26,0x2c3f5c,0xb9b5a8])
  gang.push(h)}}
const GATES=[] // where they come from: spots on the chart outside the walls
function gates(){
 if(GATES.length)return
 for(let [u,v,y] of [[44.8,-1.5,0],[52.9,-1.5,0],[67.2,-1.5,0],[79.4,-1.5,0],[59.4,-1.5,0],[73,-1.5,0],[68,40,5.4],[78,40,5.4],[84,40,5.4],[92,20,EAVE],[92,27,EAVE],[52,34,4],[40.5,18,7.2],[40.5,25,7.2]]){let i=nodeAt(u,v,y,1.6);if(i>=0)GATES.push(i)}}
function gate(){ // one that is free, more often a near one
 let from=GATES.filter(i=>chart.cost[i]<1e8&&!people.some(o=>hypot(o.x-at(chart.u[i],chart.v[i])[0],o.z-at(chart.u[i],chart.v[i])[1])<1.2));if(!from.length)return -1
 from.sort((a,b)=>chart.cost[a]-chart.cost[b]);return from[Math.floor(Math.random()**1.5*from.length)]}
function comeIn(){
 let h=gang.find(h=>!people.includes(h)),i=h?gate():-1;if(i<0)return false
 let [x,z]=at(chart.u[i],chart.v[i])
 Object.assign(h,{x,z,homeX:x,homeZ:z,r:Math.atan2(person.x-x,person.z-z),yaw:undefined,px:undefined,up:chart.y[i],rag:null,hit:null,tossed:false,brawl:null,fists:0,run:true,rest:null,idle:false,crew:false,grit:gritFor(round),steady:Math.min(.6,.04*round),pause:Math.max(.45,1-.06*round),drop:0,climb:null,gone:0,stuck:0,nearest:1e9,shoved:false,counted:false})
 people.push(h);let b=CITY.combat.involve(h,true);b.wait=0;b.act='still';b.pace=paceFor(round);h.pose_=0;return true}
let probe=null // whose height `blocked` is asked for
function goOver(h,i,k,over){ // up the wall, over the edge and down the other side
 let [x,z]=at(chart.u[k],chart.v[k]);h.climb={t:0,from:[h.x,h.up,h.z],to:[x,chart.y[k],z],over:Math.max(over,h.up),stage:over>h.up+.45?'up':'across',node:k};h.r=Math.atan2(x-h.x,z-h.z)}
function climbing(h,dt){
 let c=h.climb,rate=climbFor(round),d=hypot(c.to[0]-c.from[0],c.to[2]-c.from[2])||1,ux=(c.to[0]-c.from[0])/d,uz=(c.to[2]-c.from[2])/d
 h.run=false;h.r=Math.atan2(ux,uz)
 if(c.stage==='up'){
  let was=h.up;h.up=Math.min(c.over,h.up+rate*dt);h.pose_+=(h.up-was)*4.6;c.t+=h.up-was;if(c.t>1.1){c.t=0;impactSound('climb',3,h)}
  // as close to the wall as it lets them
  let near=a=>onfoot.solids.free(c.from[0]+ux*a,c.from[2]+uz*a,h.up,.22);c.in??=0;if(!near(c.in))c.in=Math.max(0,c.in-dt*4);else if(c.in<d-.3&&near(c.in+.05))c.in+=Math.min(.05,dt*2)
  h.x=c.from[0]+ux*c.in;h.z=c.from[2]+uz*c.in
  if(h.up>=c.over-1e-3){c.stage='across';c.s=c.in||0}}
 else if(c.stage==='across'){c.s=(c.s||0)+dt*Math.max(2,rate);let k=Math.min(1,c.s/d);h.x=c.from[0]+ux*d*k;h.z=c.from[2]+uz*d*k;h.up=Math.max(h.up,c.over-.02);if(k>=1){h.climb=null;h.drop=0}}}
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
function falling(h){let {q,scale:k,body:B}=h;if(!B)return;let s=sin(h.yaw),c=cos(h.yaw);for(let n of [0,1]){let side=n?1:-1;limb(q,n?12:9,q[n?12:9].clone().add(l3.set(c*side*.4+s*.1,.25,c*.1-s*side*.4)),l1.clone().set(0,-1,0),B.upper*k,B.fore*k)}}
function walkOn(h,dt){ // along the way to the player
 let b=h.brawl,[u,v]=back(h.x,h.z),i=nodeAt(u,v,h.up)
 if(i<0)i=nodeAt(u,v,h.up,3)
 if(i<0)return
 let k=chart.next[i],{over}=chart;h.speed=b.pace;h.run=true
 if(k<0){h.run=false;h.r=Math.atan2(person.x-h.x,person.z-h.z);return}
 let goal=null
 if(over[i]>=0){ // the wall starts here
  let d=hypot(chart.u[i]-u,chart.v[i]-v),climb=over[i]-chart.y[i]>.45
  if(d<.3){if(climb&&people.some(o=>o!==h&&o.climb&&hypot(o.x-h.x,o.z-h.z)<.8&&o.up<h.up+1.9&&o.up>h.up-.5)){h.run=false;h.speed=1;return}goOver(h,i,k,over[i]);return}
  goal=i}
 else{goal=k;for(let n=0,e=k;n<7;n++){if(over[e]>=0||chart.next[e]<0)break;e=chart.next[e];if(!straight(i,e))break;goal=e}}
 let du=chart.u[goal]-u,dv=chart.v[goal]-v,d=hypot(du,dv)||1e-3,[X,Z]=at(chart.u[goal],chart.v[goal]),r=Math.atan2(X-h.x,Z-h.z)
 h.r+=Math.atan2(sin(r-h.r),cos(r-h.r))*(1-Math.exp(-dt*12))
 let go=Math.min(d,b.pace*dt);h.x+=sin(r)*go;h.z+=cos(r)*go
 for(let o of people)if(o!==h&&!o.rag&&!o.climb&&Math.abs(o.up-h.up)<1){let a=h.x-o.x,c=h.z-o.z,l=hypot(a,c);if(l<.7&&l>1e-3){let X=h.x+a/l*dt*2,Z=h.z+c/l*dt*2;if(!blocked(X,Z)){h.x=X;h.z=Z}}}}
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
function skollie(h,dt){
 let b=h.brawl;if(!b)return
 probe=h
 if(b.out||h.rag){
  h.climb=null;b.wait=1e9;if(!h.counted){h.counted=true;downs++;shoutLeft()}
  h.gone+=dt;if(h.gone>LIE){h.up-=dt*.3;if(h.gone>LIE+1.6)h.leave=true}else ground(h,dt)
  if(h.gone<LIE)CITY.combat.live(h,dt);probe=null;return}
 let busy=b.rise||b.lay||b.act==='tossed'||b.act==='stun'||b.act==='hauled'||b.act==='down'
 if(busy&&h.climb){h.climb=null}
 if(b.act!=='down'&&busy)h.shoved=true // only a fall that the player caused does harm
 if(h.climb){b.act='still';let up=h.climb.stage==='up';climbing(h,dt);CITY.combat.live(h,dt);if(up)onWall(h);probe=null;return}
 let air=ground(h,dt)
 if(!busy){
  let dx=person.x-h.x,dz=person.z-h.z,d=hypot(dx,dz),dy=Math.abs(onfoot.hero.y-h.up),swinging=b.act==='wind'||b.act==='strike'||b.act==='recover'
  let close=!air&&dy<1&&d<(b.act==='square'?4.2:3)&&(d<1||clearPath(h.x,h.z,person.x,person.z,.2)>1-.5/d)
  if(b.act==='flee'||b.act==='leave')b.act='still'
  b.away=0
  if(swinging){}
  else if(close){if(b.act==='still'){b.act='square';b.t=0;b.cool=Math.min(b.cool,.35+Math.random()*.5)}}
  else{b.act='still';b.arm=0;if(!air)walkOn(h,dt)
   // one who gets no nearer for a while goes back out and tries another wall, so that a round can always be finished
   let i=nodeAt(...back(h.x,h.z),h.up),c=i<0?1e9:chart.cost[i];if(c<h.nearest-.5||c<1.5){h.nearest=c;h.stuck=0}else if((h.stuck+=dt)>7){h.stuck=0;h.nearest=1e9;let g=gate();if(g>=0){[h.x,h.z]=at(chart.u[g],chart.v[g]);h.up=chart.y[g];h.drop=0;h.px=undefined;h.climb=null}}}}
 CITY.combat.live(h,dt);if(air&&!busy)falling(h)
 probe=null}

// ---------------------------------------------------------------- rounds
let round=0,phase='',timer=0,toCome=0,gap=0,downs=0,wasWalking=null,lent=null,responding=null
const SAVE='cape-drive-warehouse',best=()=>{try{return JSON.parse(localStorage.getItem(SAVE))||{}}catch{return {}}}
function newRound(){round++;phase='fight';toCome=inRound(round);gap=.6;hitters=hittersFor(round);shout('Round '+round,round===1?'They are coming over the walls':'');bell()}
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
body.mission #tally{display:flex}body.mission #exitCar,body.mission #reset,body.mission #roadCall,body.mission #dial,body.mission #credit{display:none!important}#quitMission{display:none}body.mission #quitMission{display:block;width:auto;padding:0 18px;margin:12px 0;font:bold 14px Arial;background:#007749;border-radius:9px}
@media(max-width:700px){#shout b{font-size:40px}#tally{top:74px;font-size:13px}}</style>`)
document.body.insertAdjacentHTML('beforeend',`<div id="tally" role="status"><b id="tallyRound"></b><span id="tallyLeft"></span><span id="tallyDown"></span></div><div id="shout" role="status"><b></b><i></i></div>
<section id="missions" hidden><h2>Missions</h2><div class="missionCard"><em>SURVIVAL　 /　 SALT RIVER</em><b>6 Spencer Road</b><p>You are shut in an old clothing factory. Skollies climb over the walls to get at you, more of them each round. Fight them off with your hands and feet, use the stairs, the gallery and the roof, and see how many rounds you last.</p><p id="missionBest"></p><button class="go" id="goWarehouse">Start mission　→</button></div><button id="noMission">Back</button></section>
<section id="board" hidden><h2>Knocked out</h2><strong id="boardRounds"></strong><p id="boardText"></p><p id="boardBest"></p><div><button class="go" id="again">Try again</button><button id="toStart">Start screen</button></div></section>`)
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
 area(42.6,87.1,11.4,37,'#48544e');area(42.6,61,31.1,37,'#2b3b37');area(...HALL,'#f7ebd5');area(42.6,47,0,11.4,'#8a938c');area(74.4,87.1,0,11.4,'#d9c79c');area(...SHED,'#cdbf9f');area(68.9,81.2,11.4,12.8,'#ffc845')
 for(let h of people){if(h.counted)continue;m.fillStyle=Math.abs(h.up-onfoot.hero.y)>2?'#ff593b88':'#ff593b';m.beginPath();m.arc(h.x,h.z,1.3,0,7);m.fill()}
 m.restore();m.save();m.translate(90,90);m.beginPath();m.moveTo(0,-14);m.lineTo(10,11);m.lineTo(0,6);m.lineTo(-10,11);m.closePath();m.strokeStyle='#142b33';m.lineWidth=3;m.stroke();m.fillStyle='#60ffcb';m.fill();m.restore()}

// ---------------------------------------------------------------- in and out
const lentList=()=>[...onfoot.handMeshes(),onfoot.body.root,contacts,...folk.flatMap(b=>b?b.lods:[]),sky9]
function lend(on){for(let o of lentList())(on?scene:S).add(o);(on?mountain:S).add(hills);LU.landOn.value=on?0:1}
function refresh(){let post=LEVELS[quality].post;litAt=NaN;if(scene&&scene.userData.post!==post){scene.userData.post=post;scene.traverse(o=>{for(let q of [o.material].flat())if(q)q.needsUpdate=true})}}
function begin(){ // the first round, or again from the start
 for(let h of people.splice(0)){h.brawl=null;h.rag=null}
 for(let i=0;i<400&&(CITY.combat.state().out||CITY.combat.state().health<1);i++)CITY.combat.step(.05) // on their feet again, and well
 round=downs=0;phase='ready';timer=3;toCome=0;sought=-1;seek=null;board.hidden=true;keys={};vx=vz=vy=0
 let [x,z]=at(60,5.7);person.set(x,0,z);yaw=Math.atan2(-U[0],-U[1]);pitch=0;onfoot.clearCheckpoint();onfoot.hero.x=NaN;onfoot.hero.y=0
 shout('Get ready','F or click to punch　 ·　Q to dodge　 ·　R to throw');shoutLeft()}
function start(){
 let was=mall;if(!scene)build()
 wasWalking={mall:was,walk,person:person.clone(),yaw,pitch,y:onfoot.hero.y};lent=people.splice(0);responding=CITY.response;CITY.response=null // nobody calls the armed response from here
 arena.on=true;mall=arena;lend(true);refresh();onfoot.solids.use(store);lastTrack=null;stopHorn();walk=true;intro=0
 for(let l of [surf,city9,passing9])l.volume=0
 document.body.classList.add('mission');title.textContent='Mission paused';start9();begin();gates()}
function stop(){
 if(!arena.on)return
 for(let h of [...CITY.combat.brawlers])CITY.combat.release(h);people.splice(0);people.push(...lent);lent=null
 lend(false);onfoot.solids.use(null);onfoot.clearCheckpoint();arena.on=false;mall=wasWalking.mall;CITY.response=responding
 walk=wasWalking.walk;person.copy(wasWalking.person);yaw=wasWalking.yaw;pitch=wasWalking.pitch;onfoot.hero.x=NaN;onfoot.hero.y=GROUNDED;keys={};vx=vz=vy=0
 document.body.classList.remove('mission');title.textContent='Drive paused';board.hidden=true;shouting.style.opacity=0;currentStreet=''}
function toTitle(){
 stop();silence();document.exitPointerLock?.();paused=false;help.hidden=true;launching=true;document.body.classList.add('launching');splash.hidden=false}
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
 inside:(x,z)=>{let [u,v]=back(x,z);return u>42.95&&v>.3&&(v<11.75?u<92.6:u<86.95&&v<36.9&&(v<31||u>61.1))},
 use:()=>true,leave(){if(arena.on)stop()},note:()=>null,street:()=>null,watch(){},openMap:()=>true,map(){},
 mapKey(k){if(!board.hidden){if(k==='enter')el('again').click();if(k==='escape')toTitle();return true}return false},
 frame(elapsed,dt){
  if(!paused){
   let n=Math.ceil(dt*180);for(let i=0;i<n;i++)physics(dt/n)
   rounds(dt);if(!arena.on)return
   CITY.combat.step(dt);follow(dt);crowdBegin()
   for(let h of [...people]){skollie(h,dt);if(h.leave){h.leave=false;people.splice(people.indexOf(h),1);CITY.combat.brawlers.delete(h);h.brawl=null;h.rag=null}else{let n=shadowCount;drawWalker(h);if(h.climb||h.drop>1)shadowCount=n}} // no shadow at the feet of someone up a wall
   crowdEnd()
   cam.fov=65;if(cam.near!==.09)cam.near=.09;cam.updateProjectionMatrix()
   as(onfoot.hero.y,()=>onfoot.camera(person.x,person.z));cam.updateMatrixWorld();CITY.combat.draw(dt,elapsed);onfoot.hands(dt)
   if(cycle9.checked)hour=(hour+elapsed/60)%24
   light();monitor9(elapsed);plan();paintControls();street.textContent='6 SPENCER ROAD';street.style.fontSize='11px'
   if(shoutTill>0&&(shoutTill-=elapsed)<=0)shouting.style.opacity=0
   hint.innerHTML=CITY.combat.hint||'Shift　Run　 ·　Space　Jump　 ·　W + Space　Climb　 ·　 F　Punch　 ·　 Q　Dodge　 ·　 P　Pause'
   if(motorNode)motorGain.gain.setTargetAtTime(0,motorCtx.currentTime,.1);surf.volume=0;passing9.volume=0;city9.volume=ambient9.value/100*.12}
  composeFrame()}}
startDrive.insertAdjacentHTML('afterend','<button id="pickMission">Missions</button>')
el('pickMission').onclick=()=>{let b=best();el('missionBest').textContent=b.rounds?`Your best: ${plural(b.rounds,'round')}.`:'';menu.hidden=false;el('goWarehouse').focus()}
el('noMission').onclick=()=>menu.hidden=true
menu.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')menu.hidden=true};menu.onkeyup=e=>e.stopPropagation()
el('goWarehouse').onclick=choose;el('again').onclick=()=>{begin();audioStart();renderer.domElement.requestPointerLock?.()?.catch(()=>{})};el('toStart').onclick=toTitle
resume.insertAdjacentHTML('afterend','<button id="quitMission">Leave mission</button>');el('quitMission').onclick=toTitle
// for tools and tests
CITY.warehouse={choose,start,leave:toTitle,chart,gang,state:()=>({round,phase,toCome,downs,on:arena.on}),at,back,nodeAt,set(n){round=n-1;for(let h of people.splice(0))h.brawl=null;newRound()}}
})()
