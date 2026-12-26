// Finds lines on the road that can't be right. Lane lines, centre lines and edge lines that cross each other or a zebra or
// a stop line, lie on top of each other or closer together than a lane is wide, jump sideways, or stop for no reason. Stop
// lines on the road that is crossed, on the crossing itself, across or behind each other, or with no junction or crossing
// ahead. Zebra stripes on top of each other. Crossings painted twice or over half the road only, and wide streets without a line
// down the middle. And any of these on paving or grass instead of tar.
//
//   node tools/check_lines.js                       every street on the map, about a minute
//   node tools/check_lines.js --at 5943,6682,150    only what lies within 150 m of a spot, in game metres; 60 m if no radius is given
//   add --decks                                     also the lines on bridges and flyovers, which city/freeway.js paints
//
// Needs Playwright with Chromium. It reads the paint as the game lays it, after the streets modelled by hand have made
// their changes: the tables of the squares, what is painted on top of them, and the finished paint of Sea Point and Green
// Point. It ends with exit code 1 if it finds anything.
const {open_,chromium,LAUNCH}=require('./check_solid.js')
const args=process.argv.slice(2),k=args.indexOf('--at'),at=k<0?null:args[k+1].split(',').map(Number),decks=args.includes('--decks')

// ---- runs in the page
function prepare(){
 const {abs,min,max,hypot,sin,cos,atan2,round,floor}=Math
 const tinted=c=>(c&255)<110 // yellow or red, not white
 const lines=[],curbs=[],add=(x,z,r,len,wid,yellow,from,hand,lane)=>lines.push({x,z,r,len,wid,yellow,from,hand,lane,s:sin(r),c:cos(r)}) // hand: placed by hand, on raised brick too. lane: a solid line between two lanes that go the same way
 // Which lines of a square leave the tar? off: how much of the line does, from 0 to 1. Only what lies inside the square counts, because the ground
 // ends at its edge. Where two areas meet, the tar can be the other one's.
 const squares=new Map() // by place: the lines, and the ground of every area there
 function leaving({i,j,list,grounds}){
  let at=new Map(),spots=[]
  for(let l of list){let n=max(2,Math.ceil(l.len/.5)),mine=[]
   for(let k=0;k<n;k++){let t=((k+.5)/n-.5)*l.len,x=l.x+t*l.s,z=l.z+t*l.c;if(x<i*500+.1||x>i*500+499.9||z<j*500+.1||z>j*500+499.9)continue
    let q={x,z,l,on:false},c=floor(x/8)*1e4+floor(z/8);mine.push(q);spots.push(q);at.has(c)?at.get(c).push(q):at.set(c,[q])}
   l.off=0;for(let q of mine)q.part=1/mine.length}
  for(let k of [0,4,14,1,2,3])for(let [v,index] of grounds.map(g=>g[k]||[[],[]])) // tar, car parks and the concrete of the harbour. A zebra can be on paving too
   for(let n=0;n<index.length;n+=3){let [a,b,c]=[0,1,2].map(m=>[v[2*index[n+m]]/10,v[2*index[n+m]+1]/10]),side=(p,q,x,z)=>(q[0]-p[0])*(z-p[1])-(q[1]-p[1])*(x-p[0])
    for(let X=floor(min(a[0],b[0],c[0])/8);X<=floor(max(a[0],b[0],c[0])/8);X++)for(let Z=floor(min(a[1],b[1],c[1])/8);Z<=floor(max(a[1],b[1],c[1])/8);Z++)for(let q of at.get(X*1e4+Z)||[]){if(q.on||k&&k<4&&q.l.wid<.5)continue
     let u=side(a,b,q.x,q.z),w=side(b,c,q.x,q.z),e=side(c,a,q.x,q.z);q.on=u>=0&&w>=0&&e>=0||u<=0&&w<=0&&e<=0}}
  for(let q of spots)if(!q.on)q.l.off+=q.part}
 // finished paint: six corners for each piece, which know where on their line they are
 function decode(o,from){
  let g=o.geometry.attributes,p=g.position?.array,m=g.mark?.array,lie=g.lie?.array,col=g.color?.array;if(!p||!m||!lie)return
  let seen=new Set()
  for(let i=0;i<p.length/3;i+=6){let r=lie[i],a=m[4*i],b=m[4*i+1],len=2*m[4*i+3],x=p[3*i]-b*sin(r)-a*cos(r),z=p[3*i+2]-b*cos(r)+a*sin(r),k=[round(x*50),round(z*50),round(r*100)].join()
   if(!seen.has(k)){seen.add(k);add(x,z,r,len,2*abs(a),col[3*i+2]<.3,from)}}}
 window.readPaint=async(at,decks)=>{
  for(let o of S.children)if(o.isMesh&&o.geometry.attributes.mark&&!(o.geometry.attributes.position?.array?.[1]>.1)) // not that of raised roads
   decode(o,'index.html')
  let tile=CITY.tile,real=paintLine,area='';const reach=at?(at[2]||60)+60:0,had=new Set() // the game itself may be fetching some of the squares
  CITY.tile=(a,i,j,data)=>{
   let id=[a,i,j].join();tile(a,i,j,data);if(had.has(id))return;had.add(id)
   let first=lines.length;for(let [x,z,r,l,w,c,hand,lane] of data.marks||[])add(x,z,r,l,w,c===1,a,hand===1,lane)
   curbs.push(...data.curbs||[])
   let was=[bins,plaques];bins=new Map();plaques=new T.Group();area=a+', by hand'
   paintLine=(x,z,r,l,w,col)=>add(x,z,r,l,w,tinted(col),area)
   try{for(let q of data.stops||[])if(!q[2].painted)CITY.stopLine(q[2]);let id=i+','+j,q=squares.get(id);q||squares.set(id,q={i,j,list:[],grounds:[]});q.list.push(...lines.slice(first));q.grounds.push(data.ground);for(let l of data.local||[])l[3]()}finally{[bins,plaques]=was;paintLine=real}
   blocks.length=furniture.length=lights9.length=yardPlants.length=shopfronts.length=0;batches.clear();for(let k in signQuads)signQuads[k].length=0}
  for(let a of CITY.areas)await Promise.all(a.tiles.filter(([i,j])=>!at||at[0]>i*500-reach&&at[0]<i*500+500+reach&&at[1]>j*500-reach&&at[1]<j*500+500+reach).map(([i,j])=>new Promise(ok=>{let s=document.createElement('script');s.src=`city/${a.name}/${i}_${j}.js`;s.onload=s.onerror=()=>{s.remove();ok()};document.head.append(s)})))
  CITY.tile=tile;for(let q of squares.values())leaving(q)
  if(decks){let made={},parts={made,has:()=>true,get:k=>made[k]??={p:[],n:[],c:[],a:[],b:[],t:[],i:[]}} // what the deck itself is made of goes nowhere
   paintLine=(x,z,r,l,w,col)=>add(x,z,r,l,w,tinted(col),'freeway.js');try{for(let p of deckPieces)if(p[0].freeway)CITY.freeway.deck(p,{part:()=>parts,alone:()=>true})}finally{paintLine=real}}
  return lines.length}
 // Looked at from above in December 2026 and right: lines of turning lanes that end before a junction, stop lines at lights further on than the
 // check looks, double lines of a median, a bus stop beside the middle line, and openings in the line at the hotel and at Llandudno Road
 const RIGHT=[...[[1994.2,2129.5],[2702,1806.3],[2739.3,1894.8],[7134.1,6975],[7828.2,5135],[7856.5,4945.2],[7920.8,4805.7],[7903.7,4836.5],[7617.5,11641.9],[7235.3,6883.7]].map(q=>['stops',...q]),
  ...[[-633.8,5134.2],[7390.8,7060],[2680.9,1798.9]].map(q=>['too close',...q]),...[[2972.7,540.7],[2927.2,591.9],[2655.8,893.2],[3064,440.6],[7492.1,7010.9]].map(q=>['stop line with nothing ahead',...q]),
  ...[[2924.9,711.6],[3287.3,446.8]].map(q=>['stop line on the road that is crossed',...q]),...[[7831.4,7489.2],[8214.7,7542.1],[-2450.6,7478.6],[-3136.4,8023.8]].map(q=>['no middle line',...q])]
 window.wrongLines=at=>{
  const cell=12,grid=new Map(),key=(x,z)=>floor(x/cell)+','+floor(z/cell),put=(m,q)=>{let k=key(q[0],q[1]);m.has(k)?m.get(k).push(q[2]):m.set(k,[q[2]])}
  const around=(m,x,z,n=1)=>{let out=[];for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++)out.push(...m.get(key(x+i*cell,z+j*cell))||[]);return out}
  const near=(x,z)=>!at||hypot(x-at[0],z-at[1])<(at[2]||60),found=[],tell=(what,l,x,z,more='')=>{if(near(x,z)&&!RIGHT.some(([w,a,b])=>w===what&&hypot(a-x,b-z)<15))found.push({what,x,z,from:l.from,more})}
  const toRoad=(s,x,z)=>{let dx=s.u-s.X,dz=s.v-s.Z,t=clamp(((x-s.X)*dx+(z-s.Z)*dz)/(dx*dx+dz*dz||1),0,1);return hypot(s.X+t*dx-x,s.Z+t*dz-z)}
  // lines along the street, and paint across it
  const lane=[],bars=[],thick=new Map() // thick: broader lines of a street modelled by hand
  for(let l of lines){
   if(at&&hypot(l.x-at[0],l.z-at[1])>(at[2]||60)+40)continue
   let roads=roadCells.at(l.x,l.z).filter(s=>toRoad(s,l.x,l.z)<s.w/2+.3)
   if(!roads.length){if(l.wid===.11&&l.off>.25)tell('not on tar',l,l.x,l.z,round(l.off*100)+'%');continue} // on the island between two halves
   l.roads=roads
   let wide=l.wid===.12&&l.len>3&&!l.yellow&&!roads.some(s=>abs(sin(s.r-l.r))<.3) // across the road, as at a crossing. By hand, lines along it are as wide
   if(l.wid>=(l.yellow||l.hand?.095:.105)&&l.wid<.125&&!wide&&l.len>=.3&&roads.some(s=>abs(sin(s.r-l.r))<.3)){lane.push(l);l.solid=![1.5,2,2.8,3].includes(l.len)&&!(l.hand&&l.len<1.6)&&!l.dash}
   else if((l.wid>=.25&&l.wid<.7||wide))bars.push(l)
   else if(l.wid>=.125&&l.wid<.2)put(thick,[l.x,l.z,l])}
  const longest=max(0,...lane.map(l=>l.len));if(longest>20)for(let l of [...lane])if(l.len>10){ // in short pieces, so that neighbours are found
   lane.splice(lane.indexOf(l),1);let n=Math.ceil(l.len/8);for(let i=0;i<n;i++){let t=((i+.5)/n-.5)*l.len;lane.push({...l,x:l.x+t*l.s,z:l.z+t*l.c,len:l.len/n})}}
  for(let l of lane)put(grid,[l.x,l.z,l])
  const barGrid=new Map();for(let b of bars)put(barGrid,[b.x,b.z,b])
  for(let l of [...lane,...bars])if(l.off>.25&&!l.hand)tell('not on tar',l,l.x,l.z,round(l.off*100)+'%')
  // one of two solid lines that are painted side by side on purpose
  const twin=l=>l.twin??=l.solid&&around(grid,l.x,l.z).some(o=>{if(o===l||!o.solid||o.yellow!==l.yellow||abs(sin(o.r-l.r))>.3)return false;let dx=o.x-l.x,dz=o.z-l.z,v=abs(dx*l.c-dz*l.s);return abs(dx*l.s+dz*l.c)<(l.len+o.len)/2-.3&&v>.2&&v<.42})
  // where two pieces cross: the places along both, from their middles
  const meet=(l,o)=>{let q=l.s*o.c-l.c*o.s;if(abs(q)<.02)return null;let dx=o.x-l.x,dz=o.z-l.z;return [(dx*o.c-dz*o.s)/q,(dx*l.c-dz*l.s)/q]}
  for(let l of lane){
   for(let o of around(grid,l.x,l.z)){if(o===l||o.x<l.x||o.x===l.x&&o.z<=l.z)continue
    let turn=abs(sin(o.r-l.r)),m=meet(l,o),dx=o.x-l.x,dz=o.z-l.z
    let u=dx*l.s+dz*l.c,v=dx*l.c-dz*l.s,gap=abs(u)-(l.len+o.len)/2 // along and beside
    let drawn=l.hand&&o.hand&&!l.yellow&&!o.yellow&&(l.solid&&o.solid||min(l.wid,o.wid)<.105) // the sides of a painted island, which meet in a point, and double lines
    if(turn<.2&&gap<-.8&&abs(v)<(drawn?l.solid===o.solid?.08:.03:l.hand&&o.hand&&l.solid&&o.solid?.2:.3)&&l.yellow===o.yellow){tell('painted twice',l,(l.x+o.x)/2,(l.z+o.z)/2);continue}
    if(m&&!drawn&&turn>.04&&abs(m[0])<l.len/2-.3&&abs(m[1])<o.len/2-.3){tell('cross',l,l.x+m[0]*l.s,l.z+m[0]*l.c);continue}
    // end to end: how far the ends are apart, sideways
    let w=u>0?1:-1,e=cos(o.r-l.r)>0?1:-1,X=l.x+w*l.len/2*l.s-o.x+w*e*o.len/2*o.s,Z=l.z+w*l.len/2*l.c-o.z+w*e*o.len/2*o.c,side=abs(X*l.c-Z*l.s),apart=gap>-.6?side:abs(v)
    let double=drawn||apart<.42&&twin(l)&&twin(o)
    if(!double&&turn<.5&&gap<1&&apart>(gap>-.6?.45:.3)&&apart<1.9&&l.yellow===o.yellow&&min(l.len,o.len)>1)tell('too close',l,(l.x+o.x)/2,(l.z+o.z)/2,apart.toFixed(1)+' m apart')
    if(!double&&l.solid&&o.solid&&turn<.5&&l.yellow===o.yellow&&gap<.35&&gap>-.6&&abs(v)<.9&&side>.045)tell('jump',l,l.x+w*l.len/2*l.s,l.z+w*l.len/2*l.c,round(side*100)+' cm')}
   for(let b of around(barGrid,l.x,l.z)){let m=meet(l,b)
    if(b.yellow)continue // the bars of a painted island
    if(b.wid>.25?abs((l.x-b.x)*b.s+(l.z-b.z)*b.c)<b.len/2+l.len/2&&[-.48,-.24,0,.24,.48].filter(t=>b.wid>.5||.5-abs(t)>.4/l.len).some(t=>{let X=l.x+t*l.len*l.s-b.x,Z=l.z+t*l.len*l.c-b.z;return abs(X*b.s+Z*b.c)<b.len/2-.05&&abs(X*b.c-Z*b.s)<b.wid/2}):m&&abs(m[0])<l.len/2-.3&&abs(m[1])<b.len/2-.8)tell('over a crossing or stop line',l,b.x,b.z)}
   // a solid white line that stops: at a crossing, at paint across, at an island or where the street itself ends is fine, and so is one between two lanes
   if(l.solid&&!l.yellow&&!l.lane)for(let w of [-1,1]){
    let x=l.x+w*l.len/2*l.s,z=l.z+w*l.len/2*l.c,X=x+w*1.2*l.s,Z=z+w*1.2*l.c
    if([...around(grid,x,z),...around(thick,x,z)].some(o=>{if(o===l)return false;let dx=X-o.x,dz=Z-o.z,u=dx*o.s+dz*o.c,v=dx*o.c-dz*o.s;return abs(v)<.7&&abs(u)<o.len/2+3&&(hypot(o.x-l.x,o.z-l.z)>.5)&&w*((o.x-l.x)*l.s+(o.z-l.z)*l.c)>0}))continue
    let far=[2,5,8,11,14,17].map(d=>[x+w*d*l.s,z+w*d*l.c])
    let crossing=far.some(([a,b])=>roadCells.at(a,b).some(s=>s.w>=5&&abs(sin(s.r-l.r))>.2&&toRoad(s,a,b)<s.w/2+4))
    let beside=roadCells.at(...far[0]).some(s=>s.w>=7&&abs(toRoad(s,...far[0])-s.w/2+.5)<1&&abs(sin(s.r-l.r))<.5) // here it comes onto the tar of the street next to it
    let ended=beside||!far.slice(0,3).every(([a,b])=>roadCells.at(a,b).some(s=>abs(sin(s.r-l.r))<.5&&toRoad(s,a,b)<s.w/2))
    let paint=around(barGrid,x,z).some(b=>abs((x-b.x)*b.s+(z-b.z)*b.c)<b.len/2+4&&abs((x-b.x)*b.c-(z-b.z)*b.s)<b.wid/2+4)
    let kerb=kerbNear(x+w*2*l.s,z+w*2*l.c,4.5),narrower=!far.every(([a,b])=>roadCells.at(a,b).some(s=>s.w>=10&&abs(sin(s.r-l.r))<.5&&toRoad(s,a,b)<s.w/2))
    let taken=far.slice(0,3).some(([a,b])=>around(grid,a,b).some(o=>{let dx=a-o.x,dz=b-o.z,v=abs(dx*o.c-dz*o.s);return v>.7&&v<2&&abs(dx*o.s+dz*o.c)<o.len/2+3&&abs(sin(o.r-l.r))<.5})) // the lines of another street go on here
    let point=l.hand&&around(grid,x,z).some(o=>o.hand&&o.solid&&!o.yellow&&hypot(o.x-l.x,o.z-l.z)>.05&&[-.5,0,.5].some(t=>hypot(o.x+t*o.len*o.s-x,o.z+t*o.len*o.c-z)<1)&&abs((o.x-l.x)*l.c-(o.z-l.z)*l.s)>.05) // the tip of a painted island
    if(!point&&!crossing&&!ended&&!paint&&!kerb&&!narrower&&!taken)tell('stops',l,x,z)}}
  // stop lines: not on the road that is crossed, not two behind each other, and not on the crossing itself
  const stopping=b=>b.wid>.28&&b.wid<.35&&b.len>1.5&&!b.yellow
  const onto=(a,b)=>[a.r,a.r+PI/2,b.r,b.r+PI/2].every(u=>abs((b.x-a.x)*sin(u)+(b.z-a.z)*cos(u))<(a.len*abs(cos(u-a.r))+a.wid*abs(sin(u-a.r))+b.len*abs(cos(u-b.r))+b.wid*abs(sin(u-b.r)))/2-.08)
  for(let b of bars){
   if(b.wid>.5){if(around(barGrid,b.x,b.z).some(o=>o.wid>.5&&(o.x<b.x||o.x===b.x&&o.z<b.z)&&onto(b,o)))tell('two crossings on top of each other',b,b.x,b.z);continue}
   if(!stopping(b))continue
   let own=b.roads.filter(s=>abs(cos(s.r-b.r))<.5);if(!own.length)continue
   let to=[2,5,8,11,14,17,20].flatMap(d=>[d,-d]).map(d=>[b.x+d*b.c,b.z-d*b.s])
   if(!CITY.stops().some(q=>q.mapped&&hypot(q.x-b.x,q.z-b.z)<6)&&!to.some(([x,z])=>CITY.lightsAt(x,z,12)||roadCells.at(x,z).some(s=>s.w>=5&&toRoad(s,x,z)<s.w/2+1&&!b.roads.some(o=>o.id===s.id)&&abs(cos(s.r-b.r))>.25)||around(barGrid,x,z).some(o=>!stopping(o)&&hypot(o.x-x,o.z-z)<3)))tell('stop line with nothing ahead',b,b.x,b.z)
   if(b.roads.some(s=>s.w>=5&&!own.some(o=>o.id===s.id||o.n&&o.n===s.n)&&abs(cos(s.r-b.r))>.5&&toRoad(s,b.x,b.z)<s.w/2-.5))tell('stop line on the road that is crossed',b,b.x,b.z)
   for(let o of around(barGrid,b.x,b.z)){if(o===b)continue
    let dx=o.x-b.x,dz=o.z-b.z,v=abs(dx*b.s+dz*b.c),u=abs(dx*b.c-dz*b.s) // across the road and along it
    if(stopping(o)){if((o.x<b.x||o.x===b.x&&o.z<b.z)&&u<5&&v<1.5&&abs(sin(o.r-b.r))<.35&&o.roads.some(s=>own.includes(s)))tell('two stop lines in a row',b,b.x,b.z,u.toFixed(1)+' m apart')
     else if((o.x<b.x||o.x===b.x&&o.z<b.z)&&onto(b,o)&&abs(sin(o.r-b.r))>.1&&own.some(s=>o.roads.includes(s))&&[b,o].every((l,i)=>{let m=meet(l,i?b:o);return m&&abs(m[0])<l.len/2-.5}))tell('stop lines across each other',b,b.x,b.z)}
    else if(v<(b.len+(o.wid>.35?o.wid:o.len))/2-(o.wid>.35?.3:1.2)&&u<(o.wid>.35&&abs(cos(o.r-b.r))<.5?o.len/2:.25)-.05)tell('stop line on a crossing',b,b.x,b.z)}}
  // crossings of two lines: not two in one place, and over both halves of a road whose tar is one
  let walks=bars.filter(b=>b.wid===.12&&!b.yellow&&b.roads.some(s=>abs(cos(s.r-b.r))<.35))
  walks=walks.filter(b=>walks.some(o=>{let u=abs((o.x-b.x)*b.c-(o.z-b.z)*b.s);return u>1.8&&u<4.5&&abs(sin(o.r-b.r))<.1&&abs((o.x-b.x)*b.s+(o.z-b.z)*b.c)<2}))
  for(let b of walks){
   if(walks.some(o=>o!==b&&(o.x<b.x||o.x===b.x&&o.z<b.z)&&abs(sin(o.r-b.r))<.3&&abs((o.x-b.x)*b.c-(o.z-b.z)*b.s)<1.2&&abs((o.x-b.x)*b.s+(o.z-b.z)*b.c)<(o.len+b.len)/2-1.5))tell('two crossings on top of each other',b,b.x,b.z)
   if(!b.hand)for(let w of [1,-1]){let X=b.x+w*(b.len/2+1.7)*b.s,Z=b.z+w*(b.len/2+1.7)*b.c
    if(roadCells.at(X,Z).some(s=>s.w>=5&&abs(cos(s.r-b.r))<.35&&toRoad(s,X,Z)<s.w/2)&&!kerbNear(b.x+w*(b.len/2+.6)*b.s,b.z+w*(b.len/2+.6)*b.c,1.2)&&!walks.some(o=>o!==b&&abs((X-o.x)*o.s+(Z-o.z)*o.c)<o.len/2&&abs((X-o.x)*o.c-(Z-o.z)*o.s)<4))tell('half a crossing',b,X,Z)}}
  // a two-way street of 10 m or more has a line down its middle, wherever that lies, but for its junctions and crossings
  for(let c of CITY.lanes.chains){if(c.way||c.w<10)continue
   let run=0,X=0,Z=0
   for(let s=6;s<c.length-6;s+=2){let i=1;while(i<c.s.length-1&&c.s[i]<s)i++
    let [a,b]=c.p[i-1],[u,v]=c.p[i],t=(s-c.s[i-1])/(c.s[i]-c.s[i-1]||1),x=a+t*(u-a),z=b+t*(v-b),r=atan2(u-a,v-b);if(at&&!near(x,z)){run=0;continue}
    let open=!roadCells.at(x,z).some(q=>q.w>=5&&abs(sin(q.r-r))>.25&&toRoad(q,x,z)<q.w/2+6)&&!around(barGrid,x,z).some(o=>hypot(o.x-x,o.z-z)<9)
    let line=[...around(grid,x,z),...around(thick,x,z)].some(l=>!l.yellow&&abs(sin(l.r-r))<.4&&abs((x-l.x)*l.s+(z-l.z)*l.c)<l.len/2+4&&abs((x-l.x)*l.c-(z-l.z)*l.s)<(l.len>1.4&&l.len<3.1&&l.wid<.125?2:c.w*.3))
    if(open&&!line&&(c.rows.some(q=>s>=q.from&&s<=q.to&&q.o.area!=='core'))){if(!run){X=x;Z=z}run+=2;if(run===10)tell('no middle line',{from:c.rows[0].o.area},X,Z)}else run=0}}
  let out=[];for(let q of found){let o=out.find(o=>o.what===q.what&&hypot(o.x-q.x,o.z-q.z)<25);if(o)o.times++;else out.push({...q,times:1,x:+q.x.toFixed(1),z:+q.z.toFixed(1),street:roadCells.at(q.x,q.z).map(s=>[toRoad(s,q.x,q.z),s.n]).sort((a,b)=>a[0]-b[0])[0]?.[1]||''})}
  return {lines:lane.length,out}}
 let kerbs=null
 function kerbNear(x,z,d){
  if(!kerbs){kerbs=bucket(10);for(let p of curbs)for(let i=1;i<p.length;i++){let [a,b]=p[i-1],[u,v]=p[i];kerbs.add(min(a,u)-4,min(b,v)-4,max(a,u)+4,max(b,v)+4,[a,b,u,v])}for(let q of islands)kerbs.add(q[0]-4,q[1]-4,q[0]+4,q[1]+4,[q[0],q[1],q[0],q[1]])}
  return kerbs.at(x,z).some(([a,b,u,v])=>{let dx=u-a,dz=v-b,t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1),0,1);return hypot(a+t*dx-x,b+t*dz-z)<d})}}

if(require.main===module)(async()=>{
 let b=await chromium.launch(LAUNCH),p=await open_(b);await p.evaluate(`(${prepare})()`)
 await p.evaluate(([at,decks])=>readPaint(at,decks),[at,decks])
 let {lines,out}=await p.evaluate(at=>wrongLines(at),at)
 await b.close()
 let by={};for(let q of out)(by[q.what]??=[]).push(q)
 for(let k in by){console.log(`\n${k}: ${by[k].length} places`);for(let q of by[k].slice(0,process.env.ALL?1e9:40))console.log(`  ${q.x}, ${q.z}  ${q.street}  (${q.from})${q.more?'  '+q.more:''}${q.times>1?'  x'+q.times:''}`);if(by[k].length>40&&!process.env.ALL)console.log(`  … and ${by[k].length-40} more, ALL=1 lists them`)}
 if(p.errors.length)console.log('\nerrors on the page:',p.errors.join('\n'))
 console.log(`\n${lines} pieces of line looked at, ${out.length} faults`);process.exit(out.length||p.errors.length?1:0)})()
module.exports={prepare}
