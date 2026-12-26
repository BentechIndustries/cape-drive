// The minibus taxi rank on the deck above Cape Town Station: the blue roofs with their lanes and islands, the barriers that
// line the lanes, Station Deck Road that leads up to it, and the yard with the taxis that wait. Laid out after aerial
// pictures and street views, which were only looked at; heights are estimates. city/rank-life.js brings it to life.
//
// Taxis go round one way. They come up the road, queue along the east side of the yard, turn in under the roofs from the
// east, load at the west end and leave northwards. Places are [u, v] on the grid of city/station.js, which loads first.
CITY.rank=(()=>{
const K=CITY.gridKit,{E,F,slab,lid,plain}=K,{g,part,walls,sheet,stop,bar,TOP,high,sides,vans,LAMPS,goods}=CITY.station,R=(...q)=>K.box4(g,...q)
const hash=(x,z=0)=>{let s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)} // the same as in index.html, which loads later
const CONCRETE=0xa09c93,WORN=0x8f8a80,PALE=0xc9c5b8,ROOF=0x4c6b90,LINING=0x9aa3aa,PIPE=0x2c5aa0,WHITE=0xf1f0ec,PAINT=0xd9d6cb,PAVING=0xa39d92
const KERB=.14 // how high islands and pavements are

// ---------------------------------------------------------------- the roofs, from north to south
// [middle line, width, west end, east end, how far each lane under it is from the middle line]
const LONG=Array.from({length:10},(_,i)=>[26.98-8.24*i,6.28,90.2,140.2,[1.46,-1.46]])
const VAULTS=[[65.05,6.65,91.2,105.2,[0]],[58.4,6.65,91.2,105.2,[0]],[51.75,6.65,91.2,105.2,[0]],[43.46,6.28,90.9,133.6,[1.46,-1.46]],[35.22,6.28,90.9,133.6,[1.46,-1.46]],...LONG]
// between two of them, and beside the outer ones, is an island where people wait: [middle line, half its width, west end, east end, does a strip of concrete roof it?]
const ISLES=[[68.4,.95,91.6,104.8],[61.72,.95,91.6,104.8],[55.08,.95,91.6,104.8],[47.58,1.2,91.4,133.2,true],...VAULTS.slice(3).map(([v,w,a,b],i,list)=>[v-4.12,1.2,a+.5,Math.max(b,list[i+1]?.[3]??0)-.4,true])]
// where the lanes go. Names of routes that leave from here; which lane each has is a guess
const NAMES=['Atlantis','Silversands','Dunoon','Milnerton','Table View','Sea Point / Camps Bay','Hout Bay','Wynberg via Mowbray','Claremont','Langa','Bridgetown','Bonteheuwel','Heideveld','Manenberg','Hanover Park','Gugulethu','Gugulethu','Nyanga','Philippi','Samora Machel','Delft','Mitchells Plain','Mitchells Plain','Khayelitsha','Khayelitsha','Khayelitsha','Mfuleni']
// name, middle line, where the nose of the first taxi is, how many fit, and the island its people wait on: 1 to the left of the lane, -1 to the right
const LANES=[]
VAULTS.forEach(([v,,a,b,list],i)=>{for(let e of list)LANES.push({name:NAMES[LANES.length],v:v+e,nose:a+1.3,most:Math.floor((b-a-1.2)/6.3),isle:ISLES[e>0?i:i+1],side:e>0?-1:1})})
// and along the west kerb of the road that they leave by, where the door is on the side of the market. Beside the roofs each is
// halfway between two islands, so that people who cross over to an island don't meet a taxi that stands in their way
const KERBS=[['Bellville',-30.7],['Parow',-5.98],['Kensington',18.74],['Goodwood',43.46],['Milnerton',89],['Maitland',109],['Elsies River',133]].map(([name,v])=>({name,v,u:v>70?86.4:84.95}))

// ---------------------------------------------------------------- small shapes
const ring=(u,v,r,n=10)=>Array.from({length:n},(_,i)=>{let a=i/n*2*Math.PI;return [u+r*Math.cos(a),v+r*Math.sin(a)]})
const pill=(a,b,v,w,n=6)=>[...Array.from({length:n+1},(_,i)=>{let t=Math.PI/2+i/n*Math.PI;return [a+w+w*Math.cos(t),v+w*Math.sin(t)]}),...Array.from({length:n+1},(_,i)=>{let t=-Math.PI/2+i/n*Math.PI;return [b-w+w*Math.cos(t),v+w*Math.sin(t)]})]
const shape=p=>p.map(q=>g.at(...q))
// a round pillar that opens out under what it carries
function pillar(u,v,r,y0,y1,col=CONCRETE,head=.5){
 walls(shape(ring(u,v,r)),y0,y1-head,plain(col),{curved:true});let a=ring(u,v,r),b=ring(u,v,r*1.9);for(let i=0;i<10;i++){let j=(i+1)%10,m=(i+.5)/10*2*Math.PI;sheet('shell',[[...a[i],y1-head],[...a[j],y1-head],[...b[j],y1],[...b[i],y1]],[Math.cos(m),Math.sin(m),-.4],col,8)}
 stop(u,v,r+.03,y0-.5,y1)}
// raised ground with a kerb round it
function raised(p,col=PAVING,h=KERB,y=TOP){let q=shape(p);lid(q,y+h,col,13);walls(q,y-.02,y+h,plain(PALE,13),{curved:true})}
// an arch of `n` flat pieces from one side to the other, as heights above its foot
const arch=(rise,n=8)=>Array.from({length:n+1},(_,i)=>[-1+2*i/n,rise*Math.sin(Math.PI*i/n)])
// a concrete barrier from a to b, wide at the foot. A line of them stops cars, and people get through where there is a gap
function piece(a,b,col,ya,yb){
 let l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,n=[-(b[1]-a[1])/l,(b[0]-a[0])/l],P=(q,y,o,h)=>[q[0]+n[0]*o,q[1]+n[1]*o,y+h],out=[(a[0]-b[0])/l,(a[1]-b[1])/l]
 for(let k of [-1,1])for(let [o,h,O,H] of [[.3,-.02,.19,.3],[.19,.3,.1,.84]])sheet('trim',[P(a,ya,o*k,h),P(b,yb,o*k,h),P(b,yb,O*k,H),P(a,ya,O*k,H)],[n[0]*k,n[1]*k,.3],col,8)
 sheet('trim',[P(a,ya,-.1,.84),P(b,yb,-.1,.84),P(b,yb,.1,.84),P(a,ya,.1,.84)],[0,0,1],col,8)
 for(let [q,y,k] of [[a,ya,1],[b,yb,-1]])for(let [o,h,O,H] of [[.3,-.02,.19,.3],[.19,.3,.1,.84]])sheet('trim',[P(q,y,-o,h),P(q,y,o,h),P(q,y,O,H),P(q,y,-O,H)],[out[0]*k,out[1]*k,0],col,8)
 bar(a,b,.2,Math.min(ya,yb)-.8,Math.max(ya,yb)+.84)}
// a line of them. open: [from, to] in metres along it, where people walk through
function barrier(points,{long=2.75,gap=.12,col=CONCRETE,open=[]}={}){
 let legs=[],all=0;for(let i=1;i<points.length;i++){let l=Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]);legs.push([all,l,points[i-1],points[i]]);all+=l}
 let at=s=>{let [f,l,a,b]=legs.find(([f,l])=>s<=f+l+1e-6)||legs.at(-1),t=(s-f)/l;return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]},runs=[],from=0
 for(let [a,b] of [...open,[all,all]]){if(a>from)runs.push([from,a]);from=b}
 for(let [a,b] of runs){let n=Math.max(1,Math.round((b-a+gap)/(long+gap))),l=(b-a+gap)/n-gap;for(let i=0;i<n;i++){let s=a+i*(l+gap),p=at(s),q=at(s+l);piece(p,q,typeof col==='function'?col(s):col,high(p[0]),high(q[0]))}}}
const BARRIERS=[] // [middle of it, points, how to build it]
// boards with names on them that share one picture. [u, v, height of the middle, width, height, [nu, nv], words]
function boards(list){
 let names=[...new Set(list.map(q=>q[6]))],W=320,H=56,rows=Math.ceil(names.length/2),cv=document.createElement('canvas'),c;cv.width=W*2;cv.height=H*rows;c=cv.getContext('2d')
 names.forEach((s,i)=>{let x=i%2*W,y=(i>>1)*H;c.fillStyle='#f4f3ee';c.fillRect(x,y,W,H);c.fillStyle='#1d4f9f';c.fillRect(x+7,y+8,40,40);c.fillStyle='#fff';c.fillRect(x+13,y+20,28,13);c.fillRect(x+17,y+15,20,6);c.fillStyle='#1d4f9f';c.fillRect(x+19,y+17,7,5);c.fillRect(x+28,y+17,7,5);for(let k of [19,35]){c.beginPath();c.arc(x+k,y+34,3.4,0,7);c.fillStyle='#fff';c.fill()}
  c.fillStyle='#1d4f9f';c.font='bold 34px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(s,x+W/2+24,y+H/2+2,W-64)})
 let p=[],n=[],t=[],tex=new T.CanvasTexture(CITY.lean(cv));tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 for(let [u,v,y,w,h,[nu,nv],s] of list){let i=names.indexOf(s),[x,z]=g.at(u,v),a=i%2/2,b=1-((i>>1)+1)/rows
  for(let k of [1,-1]){let X=(nu*E[0]+nv*F[0])*k,Z=(nu*E[1]+nv*F[1])*k;for(let [e,f] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){p.push(x+Z*e*w/2+X*.03,y+f*h/2,z-X*e*w/2+Z*.03);n.push(X,0,Z);t.push(a+(e+1)/4,b+(f+1)/2/rows)}}}
 let q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('normal',new T.Float32BufferAttribute(n,3));q.setAttribute('uv',new T.Float32BufferAttribute(t,2))
 let o=new T.Mesh(q,new T.MeshStandardMaterial({map:tex,roughness:.6,envMapIntensity:.4}));o.userData.still=true;plaques.add(o)}
// paint on the ground: a strip from a to b, `w` wide
const line=(a,b,w=.12,col=PAINT)=>{let l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,o=-(b[1]-a[1])/l*w/2,q=(b[0]-a[0])/l*w/2;sheet('trim',[[a[0]-o,a[1]-q,high(a[0])+.025],[b[0]-o,b[1]-q,high(b[0])+.025],[b[0]+o,b[1]+q,high(b[0])+.025],[a[0]+o,a[1]+q,high(a[0])+.025]],[0,0,1],col,13)}
const arrow=(u,v,k)=>{line([u,v],[u+k*2.6,v],.16);sheet('trim',[[u+k*2.5,v-.42,high(u)+.03],[u+k*4,v,high(u)+.03],[u+k*2.5,v+.42,high(u)+.03]],[0,0,1],PAINT,13)}
// an umbrella over a table with vegetables or sweets, and a crate to sit on. turn: which way the trader looks, along v
const SELLERS=[] // where the traders stand, as [u, v, heading as [u, v]], for city/rank-life.js
const SHADES=[[0x24386b],[0xc9b48a],[0x2a63a8,0xe8e6de],[0xd9b23c],[0x8c2f2b,0xe8e6de],[0x2f6b46],[0xc25a86,0xe6d9cf]]
function stand(u,v,[nu,nv],shades){
 let far=1.28,y=TOP+2.02,p=ring(u,v,far,8),t=[nv,-nu],at=(o,s)=>[u+nu*o+t[0]*s,v+nv*o+t[1]*s],box=(o,s,w,d,y0,h,col)=>{let [a,b]=at(o,s),U=Math.abs(nu)*w+Math.abs(t[0])*d,V=Math.abs(nv)*w+Math.abs(t[1])*d;slab(g,a-U/2,a+U/2,b-V/2,b+V/2,TOP+KERB+y0,h,col,13)}
 for(let i=0;i<8;i++){let m=(i+.5)/8*2*Math.PI;sheet('shell',[[...p[i],y],[...p[(i+1)%8],y],[u,v,y+.46]],[Math.cos(m),Math.sin(m),2],shades[i%shades.length],13,true)}
 slab(g,u-.022,u+.022,v-.022,v+.022,TOP,2.5,0xd8d8d4,13);stop(u,v,.05,TOP-1,TOP+2.2)
 box(.62,0,.8,1.9,0,.68,[0x6b5a48,0x2f5f9a,0xe7e2d6][Math.floor(hash(u,v)*3)])
 for(let i=0;i<4;i++)box(.62,-.7+i*.47,.62,.42,.68,.1+.12*hash(u+i,v),[0xd9822b,0x5f8a3a,0xb5452f,0x9a5a3a,0xe0c34a,0x7a3d5c][Math.floor(hash(v+i,u)*6)])
 box(.1,.62,.4,.5,0,.34,0x2f5f9a);box(.55,1.3,.5,.4,0,.3,0x3f7f52);box(.6,1.3,.44,.34,.3,.12,0xc2563a)
 bar(at(.62,-.75),at(.62,.75),.36,TOP-.5,TOP+.9)}

// ---------------------------------------------------------------- the roofs
const SPRING=TOP+3.42,RISE=1.5
VAULTS.forEach(([v,w,a,b],k)=>part(R(a,b,v-w/2,v+w/2),SPRING+RISE,ROOF,()=>{
 let up=arch(RISE),half=w/2,out=up.map(([t,y])=>[v+t*half,SPRING+y]),cuts=[a,b]
 if(b-a>20)cuts=[a,a+11.6,a+12.2,a+13.7,a+14.3,...b-a>46?[a+36.6,a+37.2,a+38.8,a+39.4]:[a+35.6,a+36.2,a+37.8,a+38.4],b] // four narrow strips let light in
 if(k===3)cuts.splice(5,0,a+28.6,a+35) // and one has a newer sheet
 for(let i=1;i<cuts.length;i++)for(let j=1;j<out.length;j++){let [p,y]=out[j-1],[q,z]=out[j],m=(p+q)/2-v,A=cuts[i-1],B=cuts[i],newer=k===3&&i===6,clear=i%2===0&&!newer
  sheet('shell',[[A,p,y],[B,p,y],[B,q,z],[A,q,z]],[0,m*.5,1],clear?0x46545f:newer?0xb4bcbe:k===1?0x6b9fae:ROOF,clear?13:21);sheet('shell',[[A,p,y-.06],[B,p,y-.06],[B,q,z-.06],[A,q,z-.06]],[0,-m*.5,-1],clear?0x8796a0:LINING,13)}
 // a blue pipe along the edge at both ends
 for(let [u,s] of [[a,-1],[b,1]])for(let j=1;j<out.length;j++){let [p,y]=out[j-1],[q,z]=out[j];for(let [e,f] of [[s,0],[-s,-.12]])sheet('trim',[[u+f*s,p,y-.2],[u+f*s,q,z-.2],[u+f*s,q,z+.05],[u+f*s,p,y+.05]],[e,0,0],PIPE,13);sheet('trim',[[u-.12*s,p,y+.05],[u,p,y+.05],[u,q,z+.05],[u-.12*s,q,z+.05]],[0,0,1],PIPE,13)}
 if(w>6.4){let N=v+half;for(let e of k?[v-half]:[N,v-half])slab(g,a,b,e-.12,e+.12,SPRING-.3,.3,PIPE,13)}}))
for(let [v] of VAULTS)for(let u=94;u<(v>30?v>48?104:132:139);u+=9)LAMPS.push([...g.at(u+.4,v),SPRING+RISE+.45])
// the islands with round pillars, and the concrete between the roofs that these carry
ISLES.forEach(([v,w,a,b,strip],k)=>part(R(a-.5,b+.5,v-w,v+w),strip?SPRING+.2:TOP+.3,CONCRETE,()=>{
 raised(pill(a,b,v,w));let n=Math.round((b-a-5)/8.2)
 for(let i=0;i<=n;i++){let u=a+2.4+(b-a-5)*i/n;pillar(u,v,strip?.29:.17,TOP+KERB,strip?SPRING-.24:SPRING-.28,strip?CONCRETE:PIPE,strip?.42:.2)}
 if(strip){let A=a-.5,B=b+.4,s=1.02;slab(g,A,B,v-s,v+s,SPRING-.08,.28,WORN,8,'shell');for(let e of [-1,1])sheet('shell',[[A,v+e*s,SPRING-.08],[B,v+e*s,SPRING-.08],[B,v+e*.3,SPRING-.26],[A,v+e*.3,SPRING-.26]],[0,e*.2,-1],CONCRETE,8);sheet('shell',[[A,v-.3,SPRING-.26],[B,v-.3,SPRING-.26],[B,v+.3,SPRING-.26],[A,v+.3,SPRING-.26]],[0,0,-1],CONCRETE,8)
  // a lamp on a blue arm at each end
  for(let [u,e] of [[A,-1],[B,1]]){slab(g,Math.min(u,u+e*1.5),Math.max(u,u+e*1.5),v-.04,v+.04,SPRING+.42,.08,PIPE,13);slab(g,u-.05-e*.2,u+.05-e*.2,v-.05,v+.05,SPRING+.2,1.1,PIPE,13);slab(g,u+e*1.5-.32,u+e*1.5+.32,v-.12,v+.12,SPRING+.36,.1,WHITE,13)}}
 if(k%2){slab(g,b-1.9,b-1.35,v-.28,v+.28,TOP+KERB,.95,0x2f5b3c,13);stop(b-1.6,v,.3,TOP-.5,TOP+1.1)}}))
// what the lanes are called, on white boards that hang over their west end, and along the walk for those at the kerb
part(R(88.9,90.1,-52,69),SPRING+.3,WHITE,()=>{
 for(let [v,w,a] of VAULTS){slab(g,a-.62,a-.56,v-w/2+.2,v+w/2-.2,TOP+3.3,.06,WHITE,13);for(let e of [-1,1])slab(g,a-.62,a+.05,v+e*(w/2-.3)-.03,v+e*(w/2-.3)+.03,TOP+3.3,.06,WHITE,13)}
 boards([...LANES.map(o=>[o.nose-1.9,o.v,TOP+2.98,2.3,.42,[-1,0],o.name]),...KERBS.filter(o=>o.v<70).map(o=>[83.35,o.v,TOP+2.42,2.3,.42,[1,0],o.name])])})
part(R(82.6,84.5,86,136),TOP+2.9,WHITE,()=>{let list=KERBS.filter(o=>o.v>70);for(let {v} of list)for(let e of [-1,1]){slab(g,83.26,83.34,v+e*1.05-.04,v+e*1.05+.04,TOP,2.75,0xb9bec0,13);stop(83.3,v+e*1.05,.05,TOP-.5,TOP+2.6)}boards(list.map(o=>[83.4,o.v,TOP+2.5,2.3,.42,[1,0],o.name]))})
// a red board over a small shop at the north end
part(R(93,104,68.9,70.6),TOP+4.4,0xa53a30,()=>{slab(g,93.4,97.2,69.9,71.9,TOP,2.3,0xb9b5aa,8);slab(g,93.2,97.4,69.7,72.3,TOP+2.3,.1,0x8f9294,21);slab(g,94,96.6,71.9,71.96,TOP+1,1,0x2c3336,13);bar([94.4,70.9],[96.2,70.9],.98,TOP-.5,TOP+2.3);for(let u of [98.6,103.2]){slab(g,u-.06,u+.06,70,70.12,TOP,4.3,0x767b7d,13);stop(u,70.06,.1,TOP-.5,TOP+4)}slab(g,98.2,103.6,70.12,70.22,TOP+2.55,1.7,0xa53a30,13);K.sign(g,100.9,70.26,TOP+3.4,5,1.2,[0,1],['AIRTIME · SNACKS','COLD DRINKS'],'#ffffff','#a53a30')})

// ---------------------------------------------------------------- pavements, and paint on the road
const band=(from,to,edge,col=PAVING)=>{ // a raised strip along the road up to the deck; edge(u) gives its two sides
 let us=[from];for(let u of [262,330,380,400,427.4])if(u>from&&u<to)us.push(u);us.push(to)
 for(let i=1;i<us.length;i++){let a=us[i-1],b=us[i],[p,q]=edge(a),[r,s]=edge(b),A=high(a)+KERB,B=high(b)+KERB;sheet('shell',[[a,p,A],[b,r,B],[b,s,B],[a,q,A]],[0,0,1],col,13)
  for(let [e,k] of [[[p,r],-1],[[q,s],1]])sheet('trim',[[a,e[0],A-KERB-.02],[b,e[1],B-KERB-.02],[b,e[1],B],[a,e[0],A]],[0,k,0],PALE,13)}
 for(let [u,k] of [[from,-1],[to,1]]){let [p,q]=edge(u);sheet('trim',[[u,p,high(u)-.02],[u,q,high(u)-.02],[u,q,high(u)+KERB],[u,p,high(u)+KERB]],[k,0,0],PALE,13)}}
for(let [a,b] of [[206,262],[262,330],[330,400],[400,427.4]])part(R(a,b,sides(a)[0],sides(a)[0]+2),high(b)+.2,PAVING,()=>{band(a,b,u=>{let s=sides(u)[0];return [s+.26,s+(u>426?.9:2.4)]});band(a,b,u=>{let n=sides(u)[1];return [n-(u>426?.9:2.6),n-.26]})
 if(b<=400){for(let u=Math.ceil(a/6)*6;u<b-3;u+=6)if(u>250)line([u,149.4],[u+3,149.4]);for(let u=Math.ceil(a/48)*48+12;u<b;u+=48){arrow(u,147.5,-1);arrow(u+7,152.3,-1);arrow(u,157.1,1)}}
 for(let u=Math.ceil(a/24)*24;u<b;u+=24){let n=sides(u)[1]-2.3;if(u<410){let y=high(u);slab(g,u-.06,u+.06,n-.06,n+.06,y,8.4,0x9aa0a2,13);slab(g,u-.05,u+.05,n-2.2,n,y+8.3,.08,0x9aa0a2,13);slab(g,u-.13,u+.13,n-2.7,n-2,y+8.24,.12,0xc9cdcf,13);stop(u,n,.09,y-.5,y+8)}}})
// [west, east, south, north]: along the north edge, beside the lane that they leave by, and on the east side
const PAVED=[[-17,205.9,159,162.7],[80.3,84.2,78.8,117],[80.3,84.2,124,152],[146.4,149.45,-58,79.6]]
for(let [a,b,c,d] of PAVED)part(R(a,b,c,d),TOP+.2,PAVING,()=>raised([[a,c],[b,c],[b,d],[a,d]]))
// planters against the shed on the east side
part(R(148.2,149.4,-53,80),TOP+.6,PAVING,()=>{for(let v=-52;v<76;v+=16.5){slab(g,148.25,149.4,v,v+4.2,TOP,.62,PALE,8);slab(g,148.4,149.25,v+.15,v+4.05,TOP+.56,.1,0x5b4a38,13);for(let i=0;i<5;i++){let w=v+.55+i*.78,h=.25+.3*hash(w,v);slab(g,148.6,149.05,w-.2,w+.2,TOP+.66,h,[0x6d7a45,0x7f8450,0x59683c][i%3],13)}bar([148.85,v+.4],[148.85,v+3.8],.5,TOP-.5,TOP+.9)}})
// kerbed islands in the yard: between the queue and the lanes, and north of them
part(R(113.8,137.8,64.5,70),TOP+.2,PAVING,()=>raised([[115.3,64.5],[136.3,64.5],[137.4,65],[137.8,66],[137.8,68.5],[137.4,69.5],[136.3,70],[115.3,70],[114.2,69.5],[113.8,68.5],[113.8,66],[114.2,65]],0x7d7971))
part(R(137.9,141.7,35.5,62.5),TOP+.2,PAVING,()=>raised([[138.6,62.5],[137.9,61.6],[137.9,45],[138.6,41],[140.2,37],[141.7,35.5],[141.7,61.6],[141,62.5]],0x7d7971))
PAVED.push([113.8,137.8,64.5,70],[137.9,141.7,35.5,62.5],[135.4,138.4,77.6,136.4])
part(R(135.4,138.4,77.6,136.4),TOP+.2,PAVING,()=>raised([[136,77.6],[137.8,77.6],[138.4,78.4],[138.4,133],[137.9,135.4],[136.6,136.4],[135.4,136.4],[135.4,78.4]],0x6d6a64))
// the way across the road for people, with stripes, and bays for cars beside the wells
part(R(32.3,37.3,141,158.5),TOP+.05,PAINT,()=>{for(let v=142;v<158.4;v+=1.3)line([32.3,v],[37.3,v],.6);line([-17,150.6],[31.5,150.6]);line([38.5,150.6],[79,150.6])})
for(let [a,b] of [[-4,29],[46,78]])part(R(a,b,91,127),TOP+.05,PAINT,()=>{for(let [v,k] of [[121.6,1],[117,-1],[98.6,1],[96,-1]])for(let u=a;u<b-1.5;u+=2.9)line([u,v],[u+2,v+4.7*k],.1)})
// where the queue ends: taxis wait here until a lane has room
part(R(138.8,142,76,77.4),TOP+.05,PAINT,()=>line([138.7,76.6],[142,76.6],.4))

// ---------------------------------------------------------------- the barriers. Each line parts a lane from what is beside it
const between=(name,p,more)=>{let us=p.map(q=>q[0]),vs=p.map(q=>q[1]);BARRIERS.push([name,p]);return [R(Math.min(...us)-.3,Math.max(...us)+.3,Math.min(...vs)-.3,Math.max(...vs)+.3),()=>barrier(p,more)]}
const fence=(...q)=>{let [p,draw]=between(...q);part(p,TOP+.9,CONCRETE,draw)}
// the two directions of the road, in lengths so that each is drawn with its own square of the map
fence('road',[[399.6,155.35],[331,155.45]],{gap:1.2});fence('road',[[330.4,155.45],[262,155.5]],{gap:1.2})
fence('road',[[261.4,155.5],[252,155.2],[244,154.2],[232,153.7],[204,153.4],[190,151.4]],{gap:.3});fence('road',[[189.6,151.35],[150,150.9],[104,150.8]],{gap:.3})
// the queue and the yard from the lane that passes north of them
fence('queue',[[187.6,147.7],[144,147.6],[134,146],[115.6,141.2]],{gap:.12})
// the lane that taxis leave by, from the walk past the market and the wells; people get through where a taxi loads
fence('west',[[83.3,72.4],[84.55,78],[84.55,117.4]],{open:[[89.15,109.15],[109.15,129.15]].map((_,i)=>{let v=[89,109][i]+.15,s=5.74+v-78;return [s-1,s+1]})})
fence('west',[[84.55,123.8],[84.55,151.6]],{open:[[133.15-123.8-1,133.15-123.8+1]]})
// the pavement along the east side, and round the south end to the walk, with ways through to the market and the bridge
const SKY=s=>hash(Math.round(s),3)<.25?CONCRETE:0x9db8cf
fence('east',[[146.05,80.2],[146.05,14]],{col:SKY,open:[[2,3.6]]});fence('east',[[146.05,13.9],[146.05,-53],[143.2,-58.4],[140,-58.9]],{col:SKY,open:[[60,61.6]]})
fence('south',[[139.8,-58.9],[88.4,-58.9],[84.6,-56.6],[83.2,-52]],{col:s=>hash(Math.round(s),9)<.3?[0xb5524a,0x4f8a80,0xd9a13a,0x5b80ad][Math.floor(hash(s)*4)]:CONCRETE,open:[[6,7.8],[50.5,52.4]]}) // some are painted
// the south side of the yard, from the well to the way round to the first lanes
fence('yard',[[96.9,86.2],[94.2,83.4],[93.7,78.4],[96,75.4],[99,74.7],[111,74.7]])

// ---------------------------------------------------------------- the yard, the shelters and the market stands
part(R(100,170,90,122),21,0x9aa0a2,()=>{for(let [u,v] of [[104.6,98.6],[128.4,98.6],[104.6,118.8],[128.4,119.4],[168,119.5]]){let [x,z]=g.at(u,v);pole(0x9aa0a2,x,TOP+6.6,z,.2,13.2,.12);slab(g,u-1.1,u+1.1,v-.08,v+.08,TOP+13,.12,0x9aa0a2,13);for(let k of [-.8,0,.8])slab(g,u+k-.28,u+k+.28,v-.3,v-.1,TOP+13.05,.36,0xc9cdcf,13);stop(u,v,.16,TOP-1,TOP+13);slab(g,u-.4,u+.4,v-.4,v+.4,TOP,.5,CONCRETE,8)}})
for(let [a,b] of [[14.3,23.8],[50.3,62.8]])part(R(a,b,141.4,147.4),TOP+3.2,0x9a9c9a,()=>{ // a grey roof on posts beside the drive
 CITY.station.pitched(a-.3,b+.3,141.2,147.6,TOP+2.75,.5,0x9a9c9a,21);raised([[a-1.2,142.6],[b+1.2,142.6],[b+1.2,146.2],[a-1.2,146.2]]);let n=Math.round((b-a)/4);for(let i=0;i<=n;i++)for(let v of [142.9,145.9]){let u=a+.3+(b-a-.6)*i/n;slab(g,u-.06,u+.06,v-.06,v+.06,TOP,2.85,0x767b7d,13);stop(u,v,.08,TOP-.5,TOP+2.8)}
 for(let u=a+1.6;u<b-1.6;u+=3){slab(g,u-1,u+1,144.2,144.6,TOP+KERB+.42,.07,0x8a7355,13);for(let k of [-.8,.8])slab(g,u+k-.04,u+k+.04,144.25,144.55,TOP+KERB,.42,0x55595c,13)}})
part(R(80.6,83.4,134.6,152),TOP+2.7,WHITE,()=>{for(let [a,b,c,d] of [[81.2,83.4,135.6,137.6],[81.6,83.4,149.6,151.4]]){let p=R(a,b,c,d);walls(p,TOP,TOP+2.45,plain(0xe4e2da));lid(p,TOP+2.45,0xd8d5cc);slab(g,b-.02,b+.04,c+.4,d-.4,TOP+1,.95,0x2c3336,13);bar([(a+b)/2,c+.7],[(a+b)/2,d-.7],(b-a)/2-.05,TOP-.5,TOP+2.4)}})
{const W=[1,0],at=[[81.5,81.2,W,0],[81.5,85,W,2],[81.4,100.6,W,1],[81.4,106.4,W,6],[81.4,113.6,W,3],[81.5,126.6,W,4],[81.5,130.4,W,0],[81.5,140.6,W,5],[81.5,144.4,W,2]]
 const south=[[97,3],[101,0],[106.4,1],[113,2],[118.6,5],[124,0],[129.6,6]].map(([u,k])=>[u,-60.9,[0,1],k]),yard=[[115,134.4,[0,-1],3]]
 for(let [box,h,col,list] of [[[80,83.5,79,146],2.5,0xc9b48a,at],[[94,132,-62.6,-60],2.5,0x24386b,south],[[113.6,117,133,136],2.5,0xd9b23c,yard]]){
  part(R(...box),TOP+h,col,()=>{for(let [u,v,n,k] of list)stand(u,v,n,SHADES[k])})
  for(let [u,v,[a,b]] of list)SELLERS.push([u-a*.42-b*.15,v-b*.42+a*.15,[a,b]])}}

// ---------------------------------------------------------------- taxis that wait in the yard and stand in the bays: [u, v, heading], 0 along u and a quarter turn along v
{const wait=(u,v,turn,share=1)=>{if(hash(u*3.1,v)<share)vans.push([u+(hash(v,u)-.5)*.3,v+(hash(u+4,v)-.5)*.3,turn+(hash(v+2,u)-.5)*.12])},half=Math.PI/2
 // packed in rows in the south of the yard, and loosely in the north
 for(let i=0;i<8;i++)for(let k=0;k<3;k++)wait(110.4+k*6.1+(i%2)*.8,77.6+i*2.75-(k===2&&i>4?1.2:0),i%3?Math.PI:0,k===1?.95:.62)
 for(let [u,v,t] of [[108.6,130.4,1.5],[112.6,133,1.3],[119,129.6,-1.4],[122.8,131.6,1.6],[126.4,132.4,1.5],[123.4,126.4,1.5],[126.6,126.6,1.6],[118,121.4,1.5],[121.6,121.4,1.6],[125.6,120.8,2.1],[128.6,121.8,2.2],[111,126.4,.5],[106.6,122.4,.3],[119.6,137.4,1],[124.8,139,.6]])wait(u,v,t)
 // the yard on the east side
 for(let [v,us] of [[100.6,[151.6,157.8,164.6,175,181.4]],[97,[150.4,166.4,174.8]],[93.2,[149.6,158,171]]])for(let u of us)wait(u,v,hash(u,v)<.7?Math.PI:0,.9)
 for(let [u,v,t] of [[152.6,122.4,1.4],[158,123.4,1],[167.6,122.4,3.1],[153.4,114.6,1.5],[159.8,115.2,2.4],[163.6,115.6,2.5],[158.4,140.6,3],[166.8,140,.1],[174,140.6,3.1],[181,141.2,3.1]])wait(u,v,t)
 // angled in the bays of the west side
 for(let u=48.4;u<78;u+=2.95){wait(u,124.2,half+.42,.72);wait(u,114.6,half-.42,.62);wait(u,101,half+.42,.3)}
 for(let u=0;u<28;u+=2.95){wait(u,124.2,half+.42,.2);wait(u,114.6,half-.42,.18)}
 for(let [u,v,t] of [[33.6,126,1.8],[37.4,125.4,1.9],[42.2,142.8,0],[27,141.4,0],[68,142.6,.1],[70,138.6,.1],[13,140.8,3.1]])wait(u,v,t)}

// ---------------------------------------------------------------- for city/rank-life.js and city/rank-people.js
// how high the ground is under somebody's feet, with the pavements and islands
const kerbed=(u,v)=>PAVED.some(([a,b,c,d])=>u>a&&u<b&&v>c&&v<d)||ISLES.some(([m,w,a,b])=>u>a&&u<b&&Math.abs(v-m)<w)
function ground(u,v){
 let y=u<427.4?high(u):6.5;if(u<206||u>427.4)return kerbed(u,v)?y+KERB:y
 let [s,n]=sides(u);return v>s+.26&&v<s+2.4||v>n-2.6&&v<n-.26?y+KERB:y}
return {g,TOP,high,ground,KERB,LANES,KERBS,ISLES,VAULTS,SELLERS,BARRIERS}})()
