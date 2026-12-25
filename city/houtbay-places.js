'use strict';
// Known places of Hout Bay: Mariner's Wharf, the teal-roofed buildings by the fishing pier, and the leopard on its rock.
// Outlines come from the map. Roofs and colours follow aerial pictures; walls, windows and heights are estimates.
{
const {grid,at3,face,up,ahead,aside,box_,mass,opening,words,level}=CITY.mason
const middle=p=>{let xs=p.map(q=>q[0]),zs=p.map(q=>q[1]);return [(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...zs)+Math.max(...zs))/2]}
const WHITE=0xeeebe2,RED=0xa93a30,TEAL=0x5f949b,WOOD=0x7a5a3e

// ---------------------------------------------------------------- Mariner's Wharf
// a runs along the front to the beach, towards the harbour; b goes into the building. A red-roofed walk goes round both open sides.
const WHARF=grid(-3398,14549,.563,.826),LONG=53,DEEP=41,WALK=4.6
const inner=[[0,WALK],[LONG-WALK,WALK],[LONG-WALK,DEEP],[0,DEEP]].map(q=>WHARF.at(...q))
function wharf(){
 let f=WHARF,EAVE=2.9,RIDGE=4.75,WALL=4.1,A=LONG,over=.7,y=Math.max(...[[0,0],[A,0],[A,DEEP],[A/2,0],[A,DEEP/2]].map(q=>gnd(...f.at(...q))))+.06
 level(y)
 let w=mass(f,0,A-WALK,WALK,DEEP,-2.5,WALL,WHITE,{top:0x9b9c97})
 // the roof of the walk: a slope down to the outside, a short one back to the flat roof, mitred at the corner
 let P=(a,b,h)=>at3(f,a,b,h),out=-over,ridge=WALK+.2,back=WALK+1.3
 face('shell',[P(-.3,out,EAVE),P(A-out,out,EAVE),P(A-ridge,ridge,RIDGE),P(-.3,ridge,RIDGE)],[-f.ux*0+f.uz,1,-f.ux],RED,12)
 face('shell',[P(A-out,out,EAVE),P(A-out,DEEP+.3,EAVE),P(A-ridge,DEEP+.3,RIDGE),P(A-ridge,ridge,RIDGE)],[f.ux,1,f.uz],RED,12)
 face('shell',[P(-.3,ridge,RIDGE),P(A-ridge,ridge,RIDGE),P(A-back,back,WALL),P(-.3,back,WALL)],[-f.uz,1,f.ux],RED,12)
 face('shell',[P(A-ridge,ridge,RIDGE),P(A-ridge,DEEP+.3,RIDGE),P(A-back,DEEP+.3,WALL),P(A-back,back,WALL)],[-f.ux,1,-f.uz],RED,12)
 for(let [a,s] of [[-.3,-1]])face('shell',[P(a,out,EAVE),P(a,ridge,RIDGE),P(a,back,WALL),P(a,WALK,EAVE-.1)],aside(f,s),WHITE)
 face('shell',[P(A-out,DEEP+.3,EAVE),P(A-ridge,DEEP+.3,RIDGE),P(A-back,DEEP+.3,WALL),P(A-WALK,DEEP+.3,EAVE-.1)],ahead(f,1),WHITE)
 // boards along the eaves, a paved floor, and white posts
 face('trim',[P(-.3,out,EAVE-.22),P(A-out,out,EAVE-.22),P(A-out,out,EAVE+.03),P(-.3,out,EAVE+.03)],ahead(f,-1),WHITE);face('trim',[P(A-out,out,EAVE-.22),P(A-out,DEEP+.3,EAVE-.22),P(A-out,DEEP+.3,EAVE+.03),P(A-out,out,EAVE+.03)],aside(f,1),WHITE)
 face('shell',[P(0,-.3,.03),P(A+.3,-.3,.03),P(A+.3,WALK,.03),P(0,WALK,.03)],up,0xa8927a);face('shell',[P(A-WALK,WALK,.03),P(A+.3,WALK,.03),P(A+.3,DEEP,.03),P(A-WALK,DEEP,.03)],up,0xa8927a)
 face('trim',[P(0,-.3,.03),P(A+.3,-.3,.03),P(A+.3,-.3,-1.6),P(0,-.3,-1.6)],ahead(f,-1),0x9a9284);face('trim',[P(A+.3,-.3,.03),P(A+.3,DEEP,.03),P(A+.3,DEEP,-1.6),P(A+.3,-.3,-1.6)],aside(f,1),0x9a9284);face('trim',[P(0,-.3,.03),P(0,WALK,.03),P(0,WALK,-1.6),P(0,-.3,-1.6)],aside(f,-1),0x9a9284)
 let post=(a,b)=>{box_('trim',f,a,b,0,.17,EAVE,.17,WHITE);furniture.push([...f.at(a,b),...f.at(a,b),.1,false])}
 for(let i=0;i<=12;i++)post(A*i/12,0);for(let i=1;i<=9;i++)post(A,DEEP*i/9)
 // shops behind the walk: wide small-paned windows between doors
 for(let [k,n] of [[0,11],[3,8]]){let {x,z,l,nx,nz}=w[k];for(let i=0;i<n;i++){let t=((i+.5)/n-.5)*l,X=x-t*nz,Z=z+t*nx,door=i%3===1
  opening(X,Z,door?.02:.7,door?1.3:3,door?2.2:1.6,nx,nz,door?WOOD:0xf6f3ea,{nxw:door?2:5,nyw:door?3:3,bar:door?WOOD:0xf6f3ea,rim:.14})}}
 let north=grid(...f.at(A*.5,-over),f.ux,f.uz),south=grid(...f.at(A+over,DEEP*.5),-f.uz,f.ux)
 for(let g of [north,south])words("MARINER'S WHARF",g,0,EAVE+.75,9,1,'#ffffff','#8c2a22')}

// ---------------------------------------------------------------- what the squares hold
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(area!=='houtbay'||i<-8||i>-7||j<28||j>31)return
 for(let b of data.B){
  let [x,z]=middle(b[2]);if(x>-3380&&z<14560||x<-3760||x>-3350||z<14540)continue
  let up_=x>-3700&&z>15180;if(b[1]>70&&!b.draw&&z>14600){b[0]=Math.min(b[0]||1,up_?3:2);b.front={look:'late',rails:0,bare:1,frac:.34,...b.front}}
  if(hypot(x+3451,z-14679)<9||hypot(x+3481,z-14690)<7||hypot(x+3489,z-14702)<7){b[0]=2;b.wall=b.paint=0xd3dcd8;b.roof=TEAL;b.front={...b.front,look:'house',flat:false,rails:0}}
  if(b[1]===2169&&hypot(x+3400,z-14582)<6){b[2]=inner;b[1]=1766;b[0]=1;b.paint=WHITE;b.draw=wharf}}})

// ---------------------------------------------------------------- the leopard
// Bronze, by Ivan Mitford-Barberton, 1963: it sits on top of a granite outcrop in the water below Chapman's Peak Drive.
{
 const [X,Z]=[-2229,14750],{boulder,stone}=CITY.granite,SEA=-.42-SHORE,parts=[[0,0,9,7,4.6,0,0],[4.6,2.5,6,5,2.8,.7,0],[-4.4,-1.6,6.5,5,2.6,2,0],[1.2,-3.6,5,4,2.2,1.1,0],[.3,.2,4.6,3.4,2.4,.4,2.1]]
 let rock=new T.InstancedMesh(boulder(2.7,3),stone,parts.length),foot=Math.max(gnd(X,Z),SEA-1.5)
 parts.forEach(([x,z,l,w,h,turn,y],i)=>{dummy.position.set(X+x,foot+y+h*.22,Z+z);dummy.rotation.set(0,turn,0);dummy.scale.set(l/2,h*.8,w/2);dummy.updateMatrix();rock.setMatrixAt(i,dummy.matrix);rock.setColorAt(i,C3(0xc3b8a4));if(!y)solid(X+x,Z+z,X+x,Z+z,w*.42)})
 rock.computeBoundingSphere();rock.castShadow=rock.receiveShadow=rock.userData.still=true;rock.userData.within=1500;S.add(rock)
 let bronze=new T.MeshStandardMaterial({color:0x4a4334,metalness:.55,roughness:.5}),ball=new T.SphereGeometry(1,14,10),group=new T.InstancedMesh(ball,bronze,17)
 // seated, looking out over the bay: [x, y, z, half sizes, lean], with z forward
 let body=[[0,.42,-.28,.27,.36,.34,0],[0,.72,-.02,.21,.42,.23,-.35],[0,1.0,.12,.18,.24,.18,0],[0,1.27,.2,.115,.2,.12,.35],[0,1.45,.3,.135,.13,.15,0],[0,1.4,.45,.075,.065,.09,0],[-.09,1.57,.25,.04,.05,.025,0],[.09,1.57,.25,.04,.05,.025,0],[-.13,.42,.2,.065,.45,.075,0],[.13,.42,.2,.065,.45,.075,0],[-.13,.05,.27,.075,.05,.12,0],[.13,.05,.27,.075,.05,.12,0],[-.24,.24,-.1,.1,.2,.28,0],[.24,.24,-.1,.1,.2,.28,0],[-.24,.05,.08,.075,.05,.16,0],[.24,.05,.08,.075,.05,.16,0],[.2,.06,-.62,.05,.05,.32,0]]
 let base=foot+2.1+2.4*1.0,turn=-2.5,m=new T.Matrix4().makeRotationY(turn).setPosition(X+.3,base,Z+.2)
 body.forEach(([x,y,z,a,b,c,lean],i)=>{dummy.position.set(x,y,z);dummy.rotation.set(-lean,0,0);dummy.scale.set(a,b,c);dummy.updateMatrix();group.setMatrixAt(i,dummy.matrix.clone().premultiply(m))})
 group.computeBoundingSphere();group.castShadow=group.userData.still=true;group.userData.within=350;group.userData.solid=false;S.add(group);dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1)}
}
