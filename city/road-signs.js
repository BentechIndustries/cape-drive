'use strict' // keeps the names of the functions below out of the game's own
// Road signs of which a street has only a few: keep left at the tip of an island, give way, no right turn. All of them are
// drawn here, so they look alike everywhere and fall over when they are hit, as stop signs (city/stops.js) and street names do.
//   CITY.roadSign(kind, x, z, r, {high, thick, colour})
// Call it while a square is being drawn, as from a row of data.local. kind: a name from KINDS, or several for one post.
// r: the heading of the drivers who read it. high: how far up the middle of the sign is. thick, colour: of the post.
// On an island a sign stands in the middle between its two kerbs, and never on the tar beside it.
{
const PIX=256,BLUE='#1f4f9c',RED='#b8251f',WHITE='#f4f2ec',BLACK='#17191a',GREY='#8c9194'
const disc=(g,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(0,0,r,0,2*PI);g.fill()}
const shape9=(g,c,...p)=>{g.fillStyle=c;g.beginPath();for(let q of p)g.lineTo(...q);g.fill()}
// width, height and the height of the middle in metres. face draws the front, back what one sees from behind, both between -1 and 1
const round=g=>disc(g,.985,GREY),KINDS={
 'keep left':{w:.64,h:.64,high:1.25,back:round,face(g){disc(g,.985,WHITE);disc(g,.9,BLUE);g.rotate(-.75*PI);shape9(g,WHITE,[-.12,.6],[.12,.6],[.12,-.1],[.42,-.1],[0,-.66],[-.42,-.1],[-.12,-.1])}},
 'give way':{w:.95,h:.84,high:2.14,back:g=>shape9(g,GREY,[-1,-.98],[1,-.98],[0,.98]),face(g){shape9(g,RED,[-1,-.98],[1,-.98],[0,.98]);shape9(g,WHITE,[-.63,-.6],[.63,-.6],[0,.67])}},
 'no right turn':{w:.72,h:.72,high:2.1,back:round,face(g){disc(g,.985,RED);disc(g,.78,WHITE);shape9(g,BLACK,[-.3,.5],[-.08,.5],[-.08,.02],[.14,.02],[.14,.2],[.5,-.09],[.14,-.38],[.14,-.2],[-.3,-.2]);g.rotate(.25*PI);shape9(g,RED,[-.85,-.1],[.85,-.1],[.85,.1],[-.85,.1])}}}
let look=null
function start(){ // one picture for all: the fronts above, the backs below
 let names=Object.keys(KINDS),n=names.length,cv=document.createElement('canvas'),g=cv.getContext('2d');cv.width=n*PIX;cv.height=2*PIX
 names.forEach((k,i)=>{for(let j of [0,1]){g.setTransform(PIX/2,0,0,PIX/2,(i+.5)*PIX,(j+.5)*PIX);KINDS[k][j?'back':'face'](g)}
  let {w,h}=KINDS[k],o=KINDS[k].shape=new T.BufferGeometry(),v=[],u=[]
  for(let [f,z,top] of [[1,0,1],[-1,-.012,.5]])for(let [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){v.push(f*a*w/2,b*h/2,z);u.push((i+.5+a/2)/n,top-(1-b)/4)}
  for(let [name,list,size] of [['position',v,3],['normal',[1,-1].flatMap(f=>Array(4).fill([0,0,f]).flat()),3],['uv',u,2]])o.setAttribute(name,new T.Float32BufferAttribute(list,size))
  o.setIndex([0,1,2,0,2,3,4,5,6,4,6,7]);o.userData.air=true})
 let map=CITY.drawnOnce(new T.CanvasTexture(cv));map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 look=new T.MeshStandardMaterial({map,alphaTest:.4,roughness:.5,envMapIntensity:.4})}
CITY.roadSign=(kind,x,z,r,{high,thick=.07,colour=0x8c9194}={})=>{
 if(!look)start()
 let plates=[kind].flat().map(k=>{let {w,h,shape,high:usual}=KINDS[k],y=high??usual,o=new T.Mesh(shape,look);o.position.set(x-(thick/2+.015)*sin(r),gnd(x,z)+y,z-(thick/2+.015)*cos(r));o.rotation.y=r+PI
  // the picture belongs to every sign, so it stays when the square this one stands in is given back
  o.userData=Object.defineProperty({still:true},'own',{get:()=>false,set(){}});return Object.assign(o,{top:y+h/2-.05})}),top=Math.max(...plates.map(o=>o.top))
 toppling('sign',x,z,()=>{shape(mastPole,colour,x,top/2-.1,z,thick,top+.2,thick);furniture.push([x,z,x,z,.05,false]);plaques.add(...plates)})
 if(plaques===S)knockables.at(-1).plates=plates} // Sea Point, whose plates are not in a group of their own
}
