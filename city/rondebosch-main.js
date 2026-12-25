'use strict' // keeps the names of the functions below out of the game's own
// Main Road through Rondebosch, from Rustenburg Square to the bend below Newlands, read off Street View of September 2026
// (October 2024 south of Riverside Mall) by eye: storeys, colours, windows, shops, garden walls. The pictures were only
// looked at. Heights are estimates. Shop names are plain lettering, never the shops' own signs.
//
// A place is given as s, metres along the road from Rosebank southwards, and d, metres from the middle of the road: above
// zero on the mountain side, below it on the side of the river. The fields of a front are those of city/fronts.js. Shops
// are named from north to south on the river side and from south to north on the other, as one sees them from the road.
// screen, blue, dormers, bands, arcade, stalls, bricks, pergola, pillars, title: see extras() below.
{
const {PI,cos,sin,hypot,round}=Math
const ROAD=CITY.areas.find(a=>a.name==='south')?.R.find(r=>r[0]==='Main Road'&&r[2].some(p=>hypot(p[0]-8042.8,p[1]-4188.9)<1)&&r[2].some(p=>hypot(p[0]-7558.8,p[1]-5654)<1))
const P=ROAD?ROAD[2].slice():[];if(P.length&&P[0][1]>P.at(-1)[1])P.reverse()
const LEGS=[];P.forEach(([u,v],i)=>{if(!i)return;let [x,z]=P[i-1],l=hypot(u-x,v-z),o=LEGS.at(-1);LEGS.push([x,z,(u-x)/l,(v-z)/l,l,o?o[4]+o[5]:0])}) // from where, which way, how far, s at the start
const spot=(s,d)=>{let i=0;while(i<LEGS.length-1&&s>LEGS[i][5]+LEGS[i][4])i++;let [x,z,p,q,,from]=LEGS[i];return [x+(s-from)*p-d*q,z+(s-from)*q+d*p]}
const along=(x,z)=>{let best=1e18,s=0,side=1;for(let [a,b,p,q,l,from] of LEGS){let u=x-a,v=z-b,t=u*p+v*q;t=t<0?0:t>l?l:t;let X=u-t*p,Z=v-t*q,d=X*X+Z*Z;if(d<best){best=d;s=from+t;side=p*Z-q*X>0?1:-1}}return [s,side*Math.sqrt(best)]}
CITY.rondebosch={ROAD,P,spot,along} // for city/rondebosch-road.js

const old={look:'main',brick:false,flat:true,rails:false,cover:1,dark:0},late={look:'late',brick:false,flat:true,rails:false,cover:1,dark:1},plain={look:'flats',brick:false,flat:true,rails:false,cover:1,dark:0}
const home={look:'house',brick:false,flat:false,rails:false,shops:false,bare:true},homes_={...plain,flat:false,shops:false}
const WHITE=0xf1efe9,BLUE=0x4a6fb8,TIMBER=0x6b4630,BROWN=0x6b4a3a,CHARCOAL=0x3b3e42
const MALL={...late,high:4.3,wall:0xf0efeb,trim:0xe4e3de,kind:3,bay:4.6,frac:.94,sill:1,head:3.1,top:.8,board:0x2d2f32,slab:0xf0efeb}
const REZ={...late,floors:5,high:3.1,wall:0xe2e2e0,trim:0x4b4f57,kind:1,bay:3,frac:.5,sill:.9,head:2.5,top:.7,board:0x2f3236,slab:0x55585d}
const CENTRE={...late,floors:2,high:4.3,wall:0x9b9d9f,trim:0x8c8f93,kind:3,bay:4.4,frac:.96,sill:.5,head:3.2,top:.3,board:0x2b2d30,slab:0x8f9194}

// a point in the building, its front, and where the outline of the map is too ragged or leaves something out, a better one
const ROWS=[
 // ------------------------------------------------ the river side
 [507,-20,{...homes_,floors:3,wall:0xe6d3c7,trim:WHITE,bay:3,frac:.42,kind:4,roof:0x5f6469,dormers:true}], // Rustenburg Square
 [549,-25,{...homes_,floors:2,high:3.3,wall:0xf1efe9,trim:WHITE,bay:3.2,frac:.5,rails:'rail',whole:false,roof:0xb4552f}], // Rose Court
 [578,-25,{...homes_,floors:2,wall:0xa39f98,brick:true,trim:0xdad7cf,bay:3,frac:.4,kind:4,roof:0x5b5a57}], // Rustenburg Mews
 [602,-18,{...old,floors:2,high:3.6,wall:0xa49e96,trim:0xeeece6,bay:3.4,frac:.36,kind:4,top:.5,board:0x2b4f9a,slab:0xd6d3ca,shops:['Laptop Services','Phone Fix']}],
 [616,-20,{...old,floors:1,high:4.3,wall:0xd8d1c3,trim:0xe9e5da,top:.5,board:0xb52f28,slab:0xcfcbc0,shops:['Family Superette','Byte M-Tech']}],
 [635,-25,{outline:[[623,-14],[643.5,-13],[644,-21],[649,-12],[651,-10],[661,-10],[662,-12],[654,-31],[646,-27],[645,-30],[639,-27],[629,-50],[626,-48],[624,-61],[614,-56]],cut:[
  [-1e4,632,{...plain,floors:3,wall:BLUE,trim:0xf4f3ef,bay:2.5,frac:.46,sill:.8,head:2.2,kind:4,top:.35,cornice:.2,board:0x2c2523,slab:0xe9e8e4,shops:['Beauty Studio','Hair Studio']}],
  [632,636,{...plain,floors:3,high:3.1,wall:TIMBER,brick:true,trim:TIMBER,kind:0,top:.7,shops:false}], // the stairs between the two halves
  [636,643.8,{...plain,floors:3,wall:BLUE,trim:0xf4f3ef,bay:2.5,frac:.46,sill:.8,head:2.2,kind:4,top:.35,board:0x232324,slab:0xe9e8e4,shops:['vida e caffè']}],
  [643.8,1e4,{...plain,floors:1,high:4.7,wall:0xe6e5e0,trim:0xe6e5e0,top:.3,board:0x2042ad,slab:0xdededa,shops:['Dentist','Cash Crusaders']}]]}],
 [674,-20,{...plain,floors:6,wall:0xe9e5da,trim:0xf1eee6,bay:3.4,frac:.6,kind:1,top:.5,bands:0x80583f,board:0x5c5f60,slab:0xdedcd5,shops:['Cash Crusaders','Coffee Bar']}], // Rondebosch Court
 [755,-24,{outline:[[685,-35],[693,-15],[697,-12.5],[724,-12.5],[748,-12.2],[766,-11],[792,-10.9],[813,-13],[817,-48]],cut:[
  [-1e4,724,{...plain,floors:2,high:3.9,flat:false,wall:0xf0eee9,trim:WHITE,bay:2.7,frac:.62,sill:1,head:2.7,kind:1,fins:BROWN,roof:0x7d7568,board:0x3a2b26,slab:0xcfcdc6,shops:['To Let','To Let','Design Studio','To Let']}],
  [724,748,{...CENTRE,screen:1,shops:['Phone Fix','Bistro',"Nando's","McDonald's"]}],
  [748,766,{...CENTRE,screen:1,shops:['KFC','Nedbank','Nedbank']}],
  [766,776,{...CENTRE,wall:0x54402f,kind:0,screen:2,shops:['Coffee Bar']}], // the terrace behind timber slats
  [776,792,{...CENTRE,screen:1,shops:['Postnet','Pick n Pay']}],
  [792,1e4,{...CENTRE,wall:0xcbccca,kind:0,screen:1,shops:['Vitacare','Capitec','Real Fisheries']}]],
  over:[[702,740,-30,-46,4,{...late,high:3.4,wall:0xefeeea,trim:0xefeeea,bay:4.2,frac:.5,shops:false}]]}],
 [835,-25,{outline:[[817,-14],[838,-12.6],[848,-13],[855,-19],[858,-31],[858,-45],[820,-48]],cut:[ // the student rooms at the fountain
  [-1e4,828.5,{...REZ,shops:['Capitec','Capitec']}],
  [828.5,834,{...REZ,wall:0xa0583f,brick:true,bay:2.6,shops:["Roman's Pizza"]}],
  [834,843,{...REZ,shops:['Vodacom']}],
  [843,1e4,{...REZ,wall:0xe2e2e0,title:['FOUNTAIN REZ',true,WHITE],bricks:0xa0583f,shops:['Burger King']}]]}],
 [960,-40,{cut:[ // Riverside Mall
  [-1e4,917,{...late,floors:3,high:3.9,wall:CHARCOAL,trim:0x2f3236,kind:3,bay:3,frac:.92,sill:.6,head:3.3,top:.9,blue:true,board:0x26282b,slab:0x34373b,shops:['Debonairs Pizza']}],
  [917,941,{...MALL,floors:2,wall:0x5a5d61,arcade:0x3b3e42,shops:['Steers','Debonairs Pizza','Phone Fix','Postnet']}],
  [941,1e4,{...MALL,floors:2,arcade:0xf0efeb,shops:['The Dairy Den','The Dairy Den','Pharmacy','Postnet','Book Exchange','Coffee Bar','Florist','FNB','FNB']}]],
  over:[[928,990,-34,-62,3,{...late,high:4.1,wall:0xeceae5,trim:0xdcdad4,kind:3,bay:4,frac:.94,sill:1,head:2.6,shops:false}]]}],
 [1034,-28,{...homes_,floors:3,wall:0xf2f0ea,trim:WHITE,bay:3.6,frac:.6,rails:'solid',whole:true,roof:0x94604a}],
 [1181,-15,{...home,floors:1,wall:0xd9c9b0,trim:WHITE,roof:0xb4392e}],
 [1210,-18,{...home,floors:1,wall:0xe9e9e6,trim:WHITE,roof:0x2a5fc8}],
 [1207,-27,{...home,floors:1,wall:0xe9e7e1,trim:WHITE,roof:0x8d8172}],
 [1307,-19,{...homes_,floors:3,wall:0xe6d5ca,trim:0xf0e9e2,bay:3.4,frac:.4,kind:4,roof:0xb24d38}],
 [1358,-22,{...plain,floors:4,high:3.2,shops:false,wall:0xd0ccbd,trim:0xdedbcd,bay:3.2,frac:.5,rails:'solid',whole:false,top:.6,pergola:0x54291f}],
 [1445,-22,{...homes_,floors:4,wall:0xe6dfcd,trim:WHITE,bay:3.6,frac:.6,rails:'solid',whole:true,reach:1.5,roof:0xb0683f}],
 [1515,-20,{...homes_,floors:4,wall:0xf0eee8,trim:0xa3714c,bay:3.4,frac:.5,rails:'solid',whole:false,roof:0x8f887e}],
 // ------------------------------------------------ the mountain side
 [536,24,{...homes_,look:'manor',floors:2,high:4,wall:0xdedcd6,trim:WHITE,bay:3.2,frac:.36,kind:4,roof:0x5e6469,pillars:[0xd9483b,0xe8a92e,0x3f8f5a,0x2f6fb5,0x8a4a9c]}], // the junior school with its painted columns
 [610,20,{...plain,floors:2,high:3.8,wall:0xa8abb4,trim:0xeceae6,bay:3.4,frac:.7,sill:1,head:2.6,kind:1,fins:0x5e473f,top:.7,board:0x26282c,slab:0xa0a3ac,shops:['SOMMA','SOMMA','Hello Asia','Hello Asia']}],
 [668,20,{...plain,floors:2,high:4.1,wall:0xb7b6b1,brick:true,trim:0x2b2c2e,bay:4,frac:.8,sill:.4,head:2.8,kind:3,dark:1,rails:'rail',whole:true,reach:1.9,cover:0,top:.8,board:0x7a5236,shops:["Dinky's",'Infusion','The Hussar Grill']}],
 [720,28,{...plain,floors:2,high:3.5,flat:false,wall:0x3f4246,trim:0x55585c,bay:4.6,frac:.36,sill:1,head:2.3,kind:1,roof:0x5b5954,board:0x2a2c2f,slab:0x74777a,shops:['Mr Price','Mr Price','Bistro','Standard Bank','JAM','JAM','Printing & Copy']}],
 [765,36,{...plain,floors:1,high:4.6,wall:0xe4e2dc,trim:0xe4e2dc,kind:0,top:1.1,shops:false,stalls:['Superette','Sushi Bar','Fast Food','Bistro']}], // shops under the parking deck
 [787,25,{...home,floors:1,wall:0xad5b40,brick:true,trim:WHITE,roof:0xb5432f}],
 [797,53,{...homes_,floors:3,wall:0xeae2cf,trim:WHITE,bay:3.2,frac:.5,rails:'rail',whole:true,roof:0xc9c4b8}]]

// Garden walls and fences along the pavement: s from, s to, d, height of the wall, its colour, and above it 'bars', 'pales' or nothing
const FENCES=[[486,528,-9.3,2.3,0xe3c5b7],[571,588,-11.4,2,0x9d9992],[531,562,9.6,.9,0xb5ab9a,'bars'],[1172,1189.8,-8.4,1.7,0x92826e],[1203,1222,-8.6,.25,0xd6d6d2,'pales'],[1226,1264,-8.6,.9,0x7a5040,'bars'],[1342,1376,-9.4,.5,0xcfcabb,'bars'],[1426,1470,-9.6,.4,0xbdb6a6,'bars'],[1028.4,1074,-10.4,.3,0xb9b4a6,'bars']]
// and where one of them ends it turns and runs back to the building behind it: the corners, then the number of the fence above
const BACK=[[[[7951.2,4665.1],[7954.8,4667.8]],0],[[[7943.6,4749.6],[7949.3,4751.2]],1],[[[7927,4707.5],[7918.4,4706.6]],2],[[[7923.6,4738.5],[7915.6,4737.6],[7916.6,4718.2]],2],
 [[[7713.8,5288.3],[7715.2,5291.6]],3],[[[7694,5338.5],[7702.4,5334.7]],5],[[[7604.4,5565.5],[7612.8,5567.6]],7],[[[7774.4,5217.5],[7792,5219.2]],8]]
const HEDGES=[[1428,1469,-10.6,2.1],[1030,1073,-11.4,2],[1344,1375,-10.6,1.5]] // s from, s to, d, height
const BOLLARDS=[[697,741,8.6,6,0xcfcdc6]] // s from, s to, d, metres apart, colour

const inside=(x,z,p)=>{let hit=false;for(let i=0,k=p.length-1;i<p.length;k=i++){let [u,v]=p[i],[a,b]=p[k];if((v>z)!=(b>z)&&x<(a-u)*(z-v)/(b-v)+u)hit=!hit}return hit}
const size=p=>Math.abs(p.reduce((n,[x,z],i)=>{let [u,v]=p[(i+1)%p.length];return n+x*v-u*z},0)/2)
// the part of an outline on one side of the straight line across the road at s
const slice=(p,s,way)=>{let out=[],[x,z]=spot(s,0),[u,v]=spot(s,-10),side=p.map(q=>way*((q[0]-x)*(z-v)+(q[1]-z)*(u-x))/10);p.forEach((q,i)=>{let k=(i+1)%p.length,a=side[i],b=side[k];if(a>=0)out.push(q);if(a*b<0){let t=a/(a-b);out.push([q[0]+t*(p[k][0]-q[0]),q[1]+t*(p[k][1]-q[1])])}});return out}

// ---------------------------------------------------------------- what the general fronts don't have, drawn only close by
// Letters on a wall, w wide and h high in all, across or one below the other
function lettering(text,x,y,z,w,h,nx,nz,ink,upright){
 let cv=document.createElement('canvas'),n=text.length;[cv.width,cv.height]=upright?[64,n*52]:[n*44,64]
 let g=cv.getContext('2d');g.fillStyle='#'+ink.toString(16).padStart(6,'0');g.font='bold 52px Arial';g.textAlign='center';g.textBaseline='middle'
 if(upright)[...text].forEach((c,i)=>g.fillText(c,32,i*52+28));else g.fillText(text,cv.width/2,34,cv.width-8)
 let map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 let o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,alphaTest:.4,roughness:.5}));o.position.set(x,y,z);o.rotation.y=Math.atan2(nx,nz);o.userData.still=o.userData.own=true;o.userData.solid=false;plaques.add(o)}
// One edge of a building, called by raise() in index.html. m: its floor, storey height, roof line and the height of the first floor
function extras(f,e,m){
 let {x,z,l,nx,nz}=e,tx=nz,tz=-nx,[s,d]=along(x,z);if(e.joined||l<3)return
 let [X,Z]=spot(s,0),len=hypot(X-x,Z-z)||1,facing=((X-x)*nx+(Z-z)*nz)/len,trim=store('trim',x,z),rail=store('rail',x,z)
 let part=(a,out,y,h,w,deep,col,type=13)=>block(trim,x+a*tx+nx*(out+deep/2),z+a*tz+nz*(out+deep/2),y,h,w,deep,nx,nz,seen(col),type,.3)
 let each_=(gap,fn)=>{let n=Math.max(1,round(l/gap));for(let i=0;i<=n;i++)fn((i/n-.5),i,n)}
 if(f.dormers&&facing>-.5&&l>7)for(let n=Math.floor(l/4.6),i=0;i<n;i++){let a=((i+.5)/n-.5)*l
  part(a,-1.9,m.top-.1,1.75,1.5,1.8,0xeceae4,8);part(a,-2.1,m.top+1.65,.12,1.8,2.2,0x5f6469);part(a,-.1,m.top+.35,1.05,1,.03,0x23272c);for(let k of [-1,1])part(a+k*.68,-.1,m.top+.3,1.15,.24,.05,0x8d9296)}
 if(facing<.55)return
 if(f.screen){ // white metal pierced like leaves, standing on brackets in front of the upper windows
  let y=m.top-.75,h=2.05,out=1.15
  if(f.screen===1){for(let k of [0,1])panel(rail,x+nx*out,z+nz*out,y+k*h/2,y+(k+1)*h/2,l-.02,nx,nz,seen(0xdfe2e5),NOWIN,[23,.3,0,0],h/2)
   part(0,out-.04,y-.08,.1,l,.16,0xf3f2ee);part(0,out-.04,y+h,.1,l,.16,0xf3f2ee);part(0,out-.02,y+h/2-.03,.06,l,.12,0xf3f2ee)
   each_(2.2,k=>{part(k*(l-.12),out-.02,y,h,.1,.12,0xf3f2ee)});each_(6,k=>part(k*(l-.3),.02,y+.2,.12,.12,out,0x8c8f93))}
  else{part(0,0,m.top-.1,.35,l,2.2,0x3a3a3b);for(let i=0;i<7;i++)part(0,.3+i*.28,m.top-.55+i*.03,.1,l-.3,.12,0xa5653d);panel(rail,x+nx*2.1,z+nz*2.1,m.ground+.1,m.ground+1.15,l-.2,nx,nz,seen(0x2b2d30),NOWIN,[17,.3,0,0],1.05);part(0,.05,m.ground,.12,l,2.1,0x8f9194)}}
 if(f.bands)for(let y=m.ground;y<m.top-1;y+=m.fh){part(0,.02,y-.16,.2,l-.2,1.25,0xf1eee6);part(0,1.13,y+.04,.95,l-.2,.14,f.bands,6)
  for(let k of [-1,1])part(k*(l/2-.17),.04,y+.04,.95,.14,1.1,f.bands,6)}
 if(f.stalls&&l>9)for(let n=round(l/6.4),w=l/n,i=0;i<n;i++){ // shops that stand too far from the road for raise() to give them
  let a=(i+.5)*w-l/2,px=x+a*tx,pz=z+a*tz,g=Math.max(gnd(px+nx,pz+nz),gnd(px+tx*w*.4+nx,pz+tz*w*.4+nz),gnd(px-tx*w*.4+nx,pz-tz*w*.4+nz))
  part(a,.01,g-1.2,1.25,w,.12,0x8f8c86);panel(trim,px+nx*.09,pz+nz*.09,g+.05,g+2.8,w,nx,nz,C3(0xcfc8ba),[w,.93,.12,2.69],[5,.3,1,.6],2.75);part(a,.01,g+2.8,.92,w-.02,.2,0x232426);part(a,.2,g+2.72,.14,w,2.1,0x2f3134)
  shopSign(px+nx*.23,g+3.3,pz+nz*.23,5.6,.74,nx,nz,signOf(f.stalls[i%f.stalls.length]))}
 if(f.arcade!==undefined&&l>5){ // a deep white edge over the pavement on square columns
  let out=e.cover||2,y=m.ground-.35;part(0,out-.2,y,1.15,l,.3,f.arcade);part(0,.03,y+1.05,.12,l,out,f.arcade)
  each_(6.2,k=>{let a=k*(l-.6),px=x+a*tx+nx*(out-.3),pz=z+a*tz+nz*(out-.3),g=gnd(px,pz)-.1;block(trim,px,pz,g,y-g+.02,.55,.55,nx,nz,seen(f.arcade),8,.3,false);furniture.push([px,pz,px,pz,.32,false])})}
 if(f.bricks&&l>7){part(l*.3,.02,m.ground+.3,m.top-m.ground-.4,l*.34,.1,f.bricks,6);for(let y=m.ground;y<m.top-1;y+=m.fh)part(l*.3,.1,y+.9,1.5,1.5,.05,0x24292e)}
 if(f.title&&l>7){let [text,upright,ink]=f.title,a=l*.02,h=Math.min(11,(m.top-m.ground)*.86);part(a,.02,m.ground+.2,m.top-m.ground-.2,1.5,.06,0x6d7178);lettering(text,x+a*tx+nx*.12,m.ground+.3+h/2+.3,z+a*tz+nz*.12,1.05,h,nx,nz,ink,upright)}
 if(f.pergola){for(let k of [-.27,.27]){for(let i=0;i<=4;i++)part(k*l+(i/4-.5)*l*.36,-3.4,m.top+.5,2.3,.12,.12,f.pergola);for(let i=0;i<2;i++)part(k*l,-3.4+i*2.9,m.top+2.75,.16,l*.4,.14,f.pergola);for(let i=0;i<9;i++)part(k*l+(i/8-.5)*l*.38,-3.5,m.top+2.9,.1,.08,3.4,f.pergola)}
  part(0,2.2,m.ground-.1,.16,l,.14,f.pergola);each_(3.4,k=>part(k*(l-.2),0,m.ground-.02,.12,.12,2.6,f.pergola))}
 if(f.pillars){part(0,0,m.top-.5,.45,l,1.5,0xefece4);let n=Math.max(3,round(l/2.6));for(let i=0;i<=n;i++){let a=(i/n-.5)*(l-.7),px=x+a*tx+nx*1.15,pz=z+a*tz+nz*1.15,g=gnd(px,pz)-.1,c=seen(f.pillars[i%f.pillars.length]),y1=m.top-.48
  for(let j=0;j<8;j++){let t=j*PI/4,u=t+PI/4,v=t+PI/8,q=(o,y)=>[px+.26*cos(o),y,pz+.26*sin(o)];quad(trim,[q(u,g),q(t,g),q(t,y1),q(u,y1)],[cos(v),0,sin(v)],c,[[0,0],[.2,0],[.2,3],[0,3]],NOWIN,[13,.3,0,0])}furniture.push([px,pz,px,pz,.28,false])}}
}
// The corner of the mall: tall folds of blue glass in a charcoal frame, on both sides that look at the fountain
function mallCorner(f,e,m){
 let {x,z,l,nx,nz}=e,tx=nz,tz=-nx,[s]=along(x,z);if(e.joined||l<6||s>918)return
 let trim=store('trim',x,z),part=(a,out,y,h,w,deep,col)=>block(trim,x+a*tx+nx*(out+deep/2),z+a*tz+nz*(out+deep/2),y,h,w,deep,nx,nz,seen(col),13,.3)
 let y=m.ground+.25,h=m.top-y-.1,w=Math.min(l-.4,15),[u,v]=spot(908,-6),k=(u-x)*tx+(v-z)*tz>0?1:-1,a0=l>w+1?k*(l-w)/2:0 // towards the corner
 part(a0,.02,y,h,w,.12,0x14235c)
 for(let n=round(w/1.7),i=0;i<n;i++){let a=a0+((i+.5)/n-.5)*(w-.3),b=(w-.3)/n/2,A=(q,o,y)=>[x+(a+q)*tx+o*nx,y,z+(a+q)*tz+o*nz]
  for(let [q0,o0,q1,o1,c] of [[-b,.16,0,.62,0x2450b4],[0,.62,b,.16,0x17327f]]){let g=hypot(q1-q0,o1-o0),n0=(o0-o1)/g,n1=(q1-q0)/g;quad(trim,[A(q0,o0,y),A(q1,o1,y),A(q1,o1,y+h),A(q0,o0,y+h)],[n0*tx+n1*nx,0,n0*tz+n1*nz],seen(c),[[0,y],[g,y],[g,y+h],[0,y+h]],NOWIN,[13,.3,0,0])}}
 part(a0,.02,y+h,1.35,w+.9,1.5,CHARCOAL);for(let q of [-1,1])part(a0+q*(w/2+.2),.02,m.ground+.2,h+.2,.5,1.4,CHARCOAL)
 if(w>7&&Math.abs(nx)<.95&&nz<-.3&&nx<-.2||w>12&&nx<-.9)lettering('RIVERSIDE MALL',x+a0*tx+nx*.72,y+h*.42,z+a0*tz+nz*.72,Math.min(w-1.4,8.5),1.05,nx,nz,0xf4f4f2)}

// ---------------------------------------------------------------- called by city/city.js when a square has loaded
function dress(rows){
 let wear=(b,p,f,floors)=>{let q=[...b];q.length=Math.min(q.length,6);q[0]=floors||f.floors;q[1]=round(size(p));q[2]=p;let own=q.front={...f,on:['Main Road']};own.porch=f.blue?(e,m)=>mallCorner(f,e,m):(e,m)=>extras(f,e,m);q.wall=q.paint=f.wall;if(f.roof!==undefined)q.roof=f.roof;return q}
 for(let [s,d,front] of ROWS){
  let [x,z]=spot(s,d),i=rows.findIndex(b=>!b.draw&&!b.front&&b[5]!=='roof'&&inside(x,z,b[2]));if(i<0)continue
  let b=rows[i],p=(front.outline?front.outline.map(q=>spot(...q)):b[2]).slice();if(p[0][0]===p.at(-1)[0]&&p[0][1]===p.at(-1)[1])p.pop()
  let out=[]
  for(let [s0,s1,f] of front.cut||[[-1e4,1e4,front]]){let q=p;if(s0>-1e4)q=slice(q,s0,1);if(s1<1e4)q=slice(q,s1,-1);if(q.length>2&&size(q)>12)out.push(wear(b,q,f))}
  rows.splice(i,1,...out)
  for(let [s0,s1,d0,d1,n,f] of front.over||[]){ // a block that stands back above the shops
   let q=[spot(s0,d0),spot(s1,d0),spot(s1,d1),spot(s0,d1)],t=wear(b,q,f,n),[mx,mz]=spot((s0+s1)/2,(d0+d1)/2);t[3]='';t.podium=out.find(o=>inside(mx,mz,o[2]));rows.push(t)}}}

const LEAVES=[0x4c6b34,0x5a7a3d,0x3f5c2e]
function fence([s0,s1,d,...look]){return [s0,s1,d,()=>fenceFrom(spot(s0,d),spot(s1,d),...look)]}
function fenceFrom([x,z],[u,v],h,colour,top){
 let l=hypot(u-x,v-z),nx=-(v-z)/l,nz=(u-x)/l,mx=(x+u)/2,mz=(z+v)/2,lo=Math.min(gnd(x,z),gnd(u,v)),hi=Math.max(gnd(x,z),gnd(u,v)),t=store('trim',mx,mz)
 block(t,mx,mz,lo-.4,hi-lo+.4+h,l+.02,.28,nx,nz,seen(colour),colour===0x7a5040?6:8,.3,false);block(t,mx,mz,hi+h,.07,l+.03,.36,nx,nz,seen(0xdedbd2),13)
 if(top){let ink=top==='pales'?0x2358c4:0x1f2225,r=store('rail',mx,mz)
  if(top==='bars')panel(r,mx,mz,hi+h+.07,hi+h+1.35,l,nx,nz,seen(ink),NOWIN,[17,.3,0,0],1.28);else for(let n=Math.ceil(l/.17),i=0;i<n;i++){let a=((i+.5)/n-.5)*l;panel(t,mx+a*nz+nx*.02,mz-a*nx+nz*.02,hi+h,hi+h+1.75,.1,nx,nz,seen(ink),NOWIN,[13,.3,0,0],1.75);panel(t,mx+a*nz,mz-a*nx,hi+h,hi+h+1.75,.1,-nx,-nz,seen(ink),NOWIN,[13,.3,0,0],1.75)}
  block(t,x,z,lo-.2,hi-lo+h+1.75,.12,.12,nx,nz,seen(ink),13)}
 furniture.push([x,z,u,v,.16,false])}
function hedge([s0,s1,d,h]){return [s0,s1,d,()=>{
 let [x,z]=spot(s0,d),[u,v]=spot(s1,d),l=hypot(u-x,v-z),nx=-(v-z)/l,nz=(u-x)/l,n=Math.ceil(l/1.1),t=store('trim',(x+u)/2,(z+v)/2)
 for(let i=0;i<n;i++){let k=(i+.5)/n,X=x+(u-x)*k,Z=z+(v-z)*k,g=gnd(X,Z);block(t,X,Z,g-.3,h+.2+.22*sin(i*2.1)+.12*sin(i*5.3),l/n+.05,1.1+.14*sin(i*3.7),nx,nz,seen(LEAVES[i%3]),18,.2+.1*(i%4),false)}
 furniture.push([x,z,u,v,.55,false])}]}
function bollard(x,z,c){let g=gnd(x,z),t=store('trim',x,z);block(t,x,z,g-.1,.78,.17,.17,1,0,seen(c),13,.3);furniture.push([x,z,x,z,.12,false])}

const PIECES=[]
if(P.length){
 let cut=(list,make,step)=>{for(let r of list){let n=Math.max(1,Math.ceil((r[1]-r[0])/step));for(let i=0;i<n;i++){let q=[...r];q[0]=r[0]+(r[1]-r[0])*i/n;q[1]=r[0]+(r[1]-r[0])*(i+1)/n;let [s0,s1,d,fn]=make(q);PIECES.push([...spot((s0+s1)/2,d),(s1-s0)/2+1,fn])}}}
 cut(FENCES,fence,3.4)
 for(let [line,which] of BACK)line.slice(1).forEach((q,j)=>{let p=line[j],n=Math.ceil(hypot(q[0]-p[0],q[1]-p[1])/3.4),at=i=>[p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n];for(let i=0;i<n;i++)PIECES.push([...at(i+.5),3,()=>fenceFrom(at(i),at(i+1),...FENCES[which].slice(3))])})
 cut(HEDGES,hedge,8)
 for(let [s0,s1,d,gap,c] of BOLLARDS)for(let s=s0;s<=s1;s+=gap){let [x,z]=spot(s,d);PIECES.push([x,z,1,()=>bollard(x,z,c)])}}
const FIG=[860,-13.1] // the old fig tree on the corner of Belmont Road
const TREES=[[661,8.6,8,7,2],[667.5,8.3,8.5,7.5,2],[674,9,8,7,2],...Array.from({length:10},(_,i)=>[922+i*8.4,-8.1,5.6+(i*7%5)*.22,4.6+(i*3%4)*.25])] // s, d, height, width, kind
const OPEN=[[675,693,1],[850,872,-1]] // no garden walls here: s from, s to, side

CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(area!=='south'||i<15||i>16||j<9||j>11||data.mainRoad||!P.length)return
 data.mainRoad=true;dress(data.B)
 for(let q of data.signs||[])if(hypot(q[0]-7885.8,q[1]-4844.4)<.5){q[0]+=1.9;q[1]-=1.6} // it stood in the pole of the traffic light
 for(let [x,z,r,fn] of PIECES)if(Math.floor(x/500)===i&&Math.floor(z/500)===j)(data.local??=[]).push([x,z,r,fn])
 let fenced=(s,d,by)=>FENCES.some(f=>s>f[0]-1&&s<f[1]+1&&d*f[2]>0&&Math.abs(d)<Math.abs(f[2])+by)
 // the walls and trees of the map give way
 if(data.walls)data.walls=data.walls.filter(w=>{let [s,d]=along(w[0],w[1]);return !(Math.abs(d)<16&&fenced(s,d,.8))&&!OPEN.some(o=>s>o[0]&&s<o[1]&&d*o[2]>0&&Math.abs(d)<30)})
 if(data.trees)data.trees=data.trees.filter(t=>{
  let [s,d]=along(t[0],t[1]);if(hypot(s-FIG[0],d-FIG[1])<1.5){t[2]=0;t[3]=21;t[4]=14;return true}
  if(hypot(s-FIG[0],d-FIG[1])<7)return false // it has the corner to itself
  let f=FENCES.find(f=>s>f[0]-1&&s<f[1]+1&&Math.abs(d-f[2])<1.4);if(f)[t[0],t[1]]=spot(s,f[2]+Math.sign(f[2])*2.6)
  return !(s>896&&s<1004&&d<-6&&d>-16)})
 for(let [s,d,h,w,kind=0] of TREES){let [x,z]=spot(s,d);if(Math.floor(x/500)===i&&Math.floor(z/500)===j)(data.trees??=[]).push([round(x*10)/10,round(z*10)/10,kind,h,w])}})

let named=ROWS.flatMap(([,,f])=>[f,...(f.cut||[]).map(q=>q[2])]).flatMap(f=>f.shops||f.stalls||[])
CITY.shopNames=[...new Set([...(CITY.shopNames||[]),...named])]
Object.assign(CITY.signColours??={},{'Laptop Services':['#2459a8','#ffffff'],'Family Superette':['#b52f28','#ffffff'],'Byte M-Tech':['#c23a31','#ffffff'],'vida e caffè':['#1d1c1c','#d8362f'],'Dentist':['#e6e5e0','#2b4f8a'],'Cash Crusaders':['#2042ad','#ffffff'],'To Let':['#e4e2dc','#26282b'],
 'Nedbank':['#1c5a3c','#ffffff'],'Postnet':['#c4252c','#ffffff'],'Pick n Pay':['#f1f0ec','#1f4fa0'],'Vitacare':['#f1f0ec','#2a64b4'],'Capitec':['#e9e8e4','#23406e'],'Real Fisheries':['#2b6a72','#e6efef'],"Roman's Pizza":['#2b2523','#e0452f'],'The Dairy Den':['#26282b','#ffffff'],'FNB':['#1a8a93','#ffffff'],
 'SOMMA':['#25272b','#ffffff'],'The Hussar Grill':['#26282a','#e6e2d8'],'Mr Price':['#c5352f','#ffffff'],'Standard Bank':['#1c3f9c','#ffffff'],'JAM':['#26282a','#9adf4e']})
}
