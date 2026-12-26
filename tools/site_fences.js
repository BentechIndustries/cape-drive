// Works out the fences round places that have one in real life although the map leaves it out: schools, hospitals, military
// sites, depots and substations. Writes city/site-fences-data.js, which city/site-fences.js draws. The outlines come from
// Overture Maps (OpenStreetMap, ODbL); the ground, the roads and the houses are the game's own, so a fence keeps clear of
// the road, ends at the houses it meets and has a gate wherever a road or a path goes in.
//   node tools/site_fences.js folder            the folder holds land_use.json, infrastructure.json and segment.json: lists of
//                                               {g: geometry, class, names, subtype} for the city, exported from Overture
//   node tools/site_fences.js folder part/parts file    one part of the work, written to a file as JSON, to run several at once
//   node tools/site_fences.js folder join file...       puts such files together
//   node tools/site_fences.js folder add file...        puts them in with the places that are there already
//   node tools/site_fences.js folder houses             after new tables for the map: which houses stand in the grounds
//   node tools/site_fences.js gate x,z ...              cuts a gate into the fence nearest to a spot, for a place nobody can get into
// With ONLY='Police|Malta|substation 5203,1200' set, only the places whose name and middle match are worked out.
// Look at the result with tools/check_fences.js, which also reports a place on this list that has no fence.
const fs=require('fs'),path=require('path'),{watch,prepare}=require('./check_fences.js')
const [folder,part,...more]=process.argv.slice(2),OUT=path.join(__dirname,'../city/site-fences-data.js')
// the kinds of place, and how big one has to be. Below that the outline is the building itself
const KINDS={school:400,kindergarten:400,military:400,substation:120,hospital:3000,college:3000,works:400,plant:300}
// single places of other kinds that are fenced too
const NAMED=['Ebenezer Road Depot','MyCiTi Bus Depot','University of Cape Town (Breakwater Campus)','University of Cape Town Hiddingh Campus','Cape Peninsula University of Technology (District Six Campus)']
// and places that are not, or that are modelled by hand in a file of their own
const SKIP={'Koeberg Primary School':'under the beach road that ends the map','Cape Town Highlanders':'inside the Castle','Groote Schuur Hospital':'open to the street',"South African College Schools":'city/newlands-avenue.js','Kingsbury Hospital':'city/kingsbury.js','Graaff Electric Lighting Works':'city/molteno.js'}
// sports grounds and public buildings that were looked up on pictures: how the fence looks, as in LOOKS in city/site-fences.js,
// the name, and a point in the outline on the map or the corners by hand, going round, with the gates and the places next door
// whose fence closes a side of this one too
const GROUNDS=[
 ['palisade','Gardens Rugby Football Club',[2703,3176]],['darkmesh','St Cyprian Sport Precinct',[2742,2534]],['palisade','Field on Chelsea Avenue',[3510,2414]],
 ['palisade','Upper Cambridge Sports Field',[5090,2302]],['green','Upper Searle Street Park',[5139,1902]],['green','Victoria Walk Recreation Ground',[5790,1742]],['green','Queens Park Sports Ground',[6399,2257]],
 ['palisade','Shelley Street Sports Ground',[7176,2014]],['plinth','Field by the N2, Observatory',[7922,3159]],['palisade','Malta Park, north',[8031,1884]],['palisade','Malta Park, south',[8169,2178]],
 ['green','Hartleyvale Stadium',[8374,2520]],['mesh','Vredehof Sports Field',[8286,6447]],
 ['railings','Western Province Cricket Club',[[8938,6579],[8949,6587],[9075,6476],[9214,6354],[9145,6286],[9135,6276],[9132,6278],[9087,6227],[9039,6164],[8943,6248],[8938,6251],[8892,6242],[8845,6283],[8837,6273],[8824,6288],[8808,6310],[8804,6313],[8783,6347],[8774,6361],[8729,6438],[8729,6444],[8745,6456],[8776,6478],[8795,6494],[8765,6530],[8759,6537],[8792,6564],[8787,6569],[8732,6633],[8821,6708],[8828,6708]],undefined,["Rondebosch Boys' High School"]],
 ['palisade','Rygersdal Sports Grounds',[[8297,4466],[8354,4458],[8362,4500],[8388,4548],[8420,4590],[8440,4632],[8400,4637],[8302,4652],[8230,4668],[8283,4500]],[[8393,4638,3]]],
 ['concrete','Observatory Swimming Pool',[[8413.9,2900.3],[8411.2,2895.7],[8426.2,2857.9],[8427.4,2850.8],[8426,2842.9],[8425.5,2836],[8444,2837.5],[8479.3,2850.5],[8471.6,2873.7],[8469.9,2873.2],[8464.6,2886.9],[8453.1,2882.5],[8447.5,2896.6],[8444.5,2904.5],[8417.5,2894]],[[8450.9,2888,1.2]]],
 ['plinth','Rondebosch Police Station',[[7709.5,5142],[7746,5152.3],[7730.5,5199],[7721,5193],[7720,5180],[7715,5150]],[[7738.5,5176,3]]],
 // open to Roeland Street, where the engines drive out
 ['palisade','Roeland Street Fire Station',[[3699,1892],[3711,1874],[3705,1867],[3661,1881],[3619,1914],[3612,1950],[3622,2000],[3640,1996],[3690,1968],[3742,1948],[3731,1934],[3700,1900]],[[3640,1898,3]]],
 ['stone',"Magistrates' Court",[[3554.9,1171.7],[3608.8,1218.2],[3606,1221.5],[3552,1175]],[[3583.2,1196.1,1.5]]],
 ['wire','Garden on Willow Road',[[8404,2770],[8409.5,2785],[8415,2800],[8420.5,2811],[8425.5,2816],[8429.5,2826],[8425.5,2836],[8444,2837.5],[8479.3,2850.5],[8486,2841],[8491.5,2815],[8496,2780],[8497.5,2742]],[[8427.3,2830.2,1.7],[8419.7,2809.5,1],[8492.7,2806,1.4]],['Hartleyvale Stadium','Observatory Swimming Pool']],
 // the yard beside the building; the outline on the map is the building itself
 ['high','Broad Street Substation',[[7813.5,3322],[7805.7,3325.3],[7813.8,3342],[7822.6,3338.3],[7821,3335]],[[7817.2,3340.6,1.8]]]]
// places set out by eye where the outline on the map is not where the fence stands: corners, and gates as [x, z, half the width]
const OWN={'Westerford High School':{p:[[7469.4,5861.3],[7430.5,5971.4],[7261,5913],[7107,5849],[7103,5844],[7103,5839],[7139,5739],[7143,5737],[7374,5823],[7431,5845.6]],ways:[[7443,5935.5,3.2],[7434,5847.4,2.7]]},
 // its front on Main Road, by the big house, is in city/rondebosch-main.js
 "Rustenburg Girls' Junior School":{p:[[7931.6,4659],[7807,4643],[7802,4685],[7790,4709],[7786,4757],[7909,4768],[7920.6,4765]]},
 // a gate across the road beside the guardhouse, and one where the road goes on to the stadium
 'Fort Wynyard':{p:[[2584,-1469],[2583,-1455],[2565,-1433],[2614,-1396],[2621,-1398],[2636,-1386],[2633,-1382],[2638,-1378],[2641,-1382],[2667,-1362],[2654,-1335.4],[2638,-1323.4],[2594,-1296],[2638,-1231],[2678.5,-1259],[2684.3,-1266.5],[2693,-1272.8],[2702,-1279.3],[2733,-1327],[2755,-1330],[2766,-1338],[2772,-1351],[2776,-1363],[2764,-1392],[2749,-1412],[2713,-1503],[2675,-1544],[2642,-1571],[2631,-1576],[2626,-1576],[2607,-1563],[2596,-1548],[2592,-1537]],ways:[[2689,-1270,3.5],[2646,-1329.4,3.5]]}}
const KX=92400,KZ=110920,to=c=>[(c[0]-18.385)*KX,(-33.916-c[1])*KZ]
const read=f=>JSON.parse(fs.readFileSync(path.join(folder,f+'.json')))
const middle=p=>[0,1].map(k=>p.reduce((a,q)=>a+q[k],0)/p.length)

// The rules give a house a garden wall along the street. The houses in these grounds have the fence instead, so their walls have to
// go: a stretch in the tables of the map names its house by a number made of the first corner
function houses(sites){
 const list=[],hash=([x,z])=>{const s=Math.sin(x*127.1+z*311.7)*43758.5453;return +(s-Math.floor(s)).toFixed(3)},CITY={local:[],tile:(area,i,j,data)=>{for(const b of data.B)list.push([...middle(b[2]),hash(b[2][0])])}},run=f=>new Function('CITY',fs.readFileSync(f,'utf8'))(CITY),at=path.join(__dirname,'../city')
 for(const area of fs.readdirSync(at,{withFileTypes:true}))if(area.isDirectory())for(const f of fs.readdirSync(path.join(at,area.name)))if(/^-?\d+_-?\d+\.js$/.test(f))run(path.join(at,area.name,f))
 for(const s of sites){const e=s[4],xs=e.map(p=>p[0]),zs=e.map(p=>p[1]),box=[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)];s[5]=[...new Set(list.filter(([x,z])=>x>box[0]&&x<box[2]&&z>box[1]&&z<box[3]&&within([x,z],e)).map(q=>q[2]))].sort()}
 return sites}

function write(sites){
 houses(sites).sort((a,b)=>a[2][0][0][0]-b[2][0][0][0]||0)
 fs.writeFileSync(OUT,'// Made by tools/site_fences.js, not by hand. Outlines: Overture Maps, OpenStreetMap contributors (ODbL).\n// [kind, name, lines, gates: x, z, x, z and the way in, outline, the houses inside]\nCITY.sites=[\n'+sites.map(s=>JSON.stringify(s)).join(',\n')+']\n')
 console.log(sites.length+' places, '+Math.round(sites.reduce((a,s)=>a+s[2].reduce((b,l)=>b+l.slice(1).reduce((c,q,i)=>c+Math.hypot(q[0]-l[i][0],q[1]-l[i][1]),0),0),0)/1000)+' km of fence')}

// a gate of 4.6 m in a fence that is there already, in line with it
function cut(sites,at){
 let best=[1e9];for(const s of sites)s[2].forEach((p,l)=>p.slice(1).forEach((b,i)=>{const a=p[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/L,(b[1]-a[1])/L];if(L<5.6)return
  const t=Math.max(2.8,Math.min(L-2.8,(at[0]-a[0])*d[0]+(at[1]-a[1])*d[1])),m=[a[0]+d[0]*t,a[1]+d[1]*t],far=Math.hypot(m[0]-at[0],m[1]-at[1]);if(far<best[0])best=[far,s,l,i,m,d]}))
 const [far,s,l,i,m,d]=best,go=t=>[m[0]+d[0]*t,m[1]+d[1]*t],p=s[2][l],tenth=q=>q.map(v=>+v.toFixed(1)),n=within([m[0]-d[1]*2,m[1]+d[0]*2],s[4])?[-d[1],d[0]]:[d[1],-d[0]]
 if(far>10)throw Error('no fence near '+at)
 s[2].splice(l,1,[...p.slice(0,i+1),tenth(go(-2.3))],[tenth(go(2.3)),...p.slice(i+1)]);s[3].push([...go(-2.3),...go(2.3),...n].map(v=>+v.toFixed(2)))
 console.log('a gate in the fence of '+(s[1]||s[0])+' at '+tenth(m))}

// ---- in the page
function lay([sites,seg]){
 const hyp=Math.hypot,clear=(x,z)=>roadAt(x,z)[0],out=[],lost=[]
 const near=(x,z,r,test)=>{for(let i=0;i<8;i++)if(test(x+r*Math.cos(i*Math.PI/4),z+r*Math.sin(i*Math.PI/4)))return true;return !!test(x,z)}
 const cross=(a,b,c,d)=>{const p=[b[0]-a[0],b[1]-a[1]],q=[d[0]-c[0],d[1]-c[1]],D=p[0]*q[1]-p[1]*q[0];if(Math.abs(D)<1e-6)return null;const t=((c[0]-a[0])*q[1]-(c[1]-a[1])*q[0])/D,u=((c[0]-a[0])*p[1]-(c[1]-a[1])*p[0])/D;return t>=0&&t<=1&&u>=0&&u<=1?t:null}
 const simple=(p,e)=>{if(p.length<3)return p;const a=p[0],b=p.at(-1),l=hyp(b[0]-a[0],b[1]-a[1]);let m=0,k=0;for(let i=1;i<p.length-1;i++){const d=l<.01?hyp(p[i][0]-a[0],p[i][1]-a[1]):Math.abs((b[0]-a[0])*(p[i][1]-a[1])-(b[1]-a[1])*(p[i][0]-a[0]))/l;if(d>m){m=d;k=i}}return m<e?[a,b]:[...simple(p.slice(0,k+1),e).slice(0,-1),...simple(p.slice(k),e)]}
 // a point where the line doubles back on itself is a slip at a corner
 const tidy=p=>{for(let i=1;i<p.length-1;i++){const a=[p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]],b=[p[i+1][0]-p[i][0],p[i+1][1]-p[i][1]],l=hyp(...a),m=hyp(...b);if(l<.05||m<.05||(a[0]*b[0]+a[1]*b[1])/l/m<-.85&&Math.min(l,m)<8){p.splice(i,1);i=Math.max(0,i-2)}}return p}
 // fences and walls that are there already, drawn by hand or part of a plot, not the parapet of a raised road
 const cells=new Map(),cell=(i,j)=>i+','+j,mark=(x,z)=>{const n=cell(Math.floor(x/2),Math.floor(z/2));if(!cells.has(n))cells.set(n,[]);cells.get(n).push([x,z])};for(const s of fenceWatch.sheets)if(!/walls\.js|city\.js/.test(s.from)&&!s.house&&!s.leaf){const l=hyp(s.u-s.x,s.v-s.z),low=s.low??s.a0-gnd(s.x,s.z),high=s.high??s.a1-gnd(s.x,s.z);if(l<2||low>1||high<.8)continue;for(let k=0;k<=l;k++)mark(s.x+(s.u-s.x)*k/l,s.z+(s.v-s.z)*k/l)}
 // is a place in the line one where a gate leads from the streets into the grounds? Metre by metre: what can be walked to outside, and
 // which part of the ground inside is the largest
 const leads=(P,others)=>{
  const xs=P.map(p=>p[0]),zs=P.map(p=>p[1]),x0=Math.floor(Math.min(...xs))-40,z0=Math.floor(Math.min(...zs))-40,n=Math.ceil(Math.max(...xs))+41-x0,m=Math.ceil(Math.max(...zs))+41-z0,wall=new Set,at=(x,z)=>Math.round(x-x0)*m+Math.round(z-z0)
  for(const l of others)l.forEach((b,i)=>{const a=l[i-1];if(a)for(let k=0,e=Math.ceil(hyp(b[0]-a[0],b[1]-a[1])*2);k<=e;k++)wall.add(at(a[0]+(b[0]-a[0])*k/e,a[1]+(b[1]-a[1])*k/e))})
  for(const l of cells.values())for(const [x,z] of l)if(x>x0&&z>z0&&x<x0+n&&z<z0+m)wall.add(at(x,z))
  const kind=new Uint8Array(n*m),part=new Int32Array(n*m) // 1 the open ground outside, 2 inside
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const x=x0+i,z=z0+j;if(!wall.has(i*m+j)&&!houseAt(x,z))kind[i*m+j]=inside(x,z,P)&&clear(x,z)>=1.9?2:1}
  const flood=(from,k,id)=>{const todo=from;let size=0;for(const c of todo)part[c]=id;while(todo.length){const c=todo.pop(),i=Math.floor(c/m),j=c%m;size++;for(const [u,v] of [[i+1,j],[i-1,j],[i,j+1],[i,j-1]]){const e=u*m+v;if(u>=0&&v>=0&&u<n&&v<m&&kind[e]===k&&!part[e]){part[e]=id;todo.push(e)}}}return size}
  const road=[];for(let c=0;c<n*m;c++)if(kind[c]===1&&clear(x0+Math.floor(c/m),z0+c%m)<-.5)road.push(c);flood(road,1,1)
  let main=0,most=0,id=1;for(let c=0;c<n*m;c++)if(kind[c]===2&&!part[c]){const size=flood([c],2,++id);if(size>most){most=size;main=id}}
  return q=>[1.5,2.2].some(t=>part[at(q.x-q.n[0]*t,q.z-q.n[1]*t)]===1)&&[1.5,2.5,3.5].every(t=>part[at(q.x+q.n[0]*t,q.z+q.n[1]*t)]===main)}
 const fenced=(x,z)=>{let best=4,hit=null;for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)for(const q of cells.get(cell(Math.floor(x/2)+i,Math.floor(z/2)+j))||[]){const d=hyp(q[0]-x,q[1]-z);if(d<best){best=d;hit=q}}return hit}
 for(const {kind,name,p:P,ways:own,beside=[],others=[]} of sites){
  for(const l of beside)l.forEach((b,i)=>{const a=l[i-1];if(a)for(let k=0,m=Math.ceil(hyp(b[0]-a[0],b[1]-a[1])*2);k<=m;k++)mark(a[0]+(b[0]-a[0])*k/m,a[1]+(b[1]-a[1])*k/m)})
  const A=P.reduce((s,[x,z],i)=>{const [u,v]=P[(i+1)%P.length];return s+x*v-u*z},0),turn=A>0?1:-1,pts=[]
  // the outline, a point a metre, each moved in until it is clear of the road
  P.forEach((a,i)=>{const b=P[(i+1)%P.length],l=hyp(b[0]-a[0],b[1]-a[1]);if(l<.05)return
   const n=[-(b[1]-a[1])/l*turn,(b[0]-a[0])/l*turn],N=Math.max(1,Math.round(l))
   for(let k=0;k<N;k++){const x=a[0]+(b[0]-a[0])*k/N,z=a[1]+(b[1]-a[1])*k/N;let got=null
    for(let t=0;t<=8;t+=.5){const X=x+n[0]*t,Z=z+n[1]*t;if(t>.1&&!inside(X,Z,P))break;if(clear(X,Z)<1.9||!fitsUnder(X,Z,2.4,.3))continue // nor under the ramp of a bridge
     got={x:X,z:Z,n};const f=fenced(X,Z);if(near(X,Z,.35,houseAt))got.shut=1;else if(f){got.shut=1;got.x=f[0];got.z=f[1]}else if(CITY.wet?.(X,Z,.3)||CITY.wayThrough?.(X,Z))got.open=1;break}
    pts.push(got||{x,z,n,open:1})}})
  const n=pts.length;let car=!!own,made=null
  // a gate where the map has a road or a path going in
  const ways=[...own||[]];if(!own)for(const [wide,l] of seg)for(let i=1;i<l.length;i++)for(let k=0;k<P.length;k++){const t=cross(l[i-1],l[i],P[k],P[(k+1)%P.length]);if(t!==null)ways.push([l[i-1][0]+(l[i][0]-l[i-1][0])*t,l[i-1][1]+(l[i][1]-l[i-1][1])*t,wide])}
  const kept=[];for(const g of ways.sort((a,b)=>b[2]-a[2]))if(own||!kept.some(k=>hyp(k[0]-g[0],k[1]-g[1])<25))kept.push(g)
  const cut=(x,z,r)=>{for(const q of pts)if(!q.shut&&hyp(q.x-x,q.z-z)<r)q.open=1}
  for(const [x,z,wide] of kept){let best=null;for(const q of pts){const d=hyp(q.x-x,q.z-z);if(!q.shut&&d<(best?.d??9))best={d,q}}if(!best||!fitsUnder(best.q.x,best.q.z,2.4,.3))continue;cut(best.q.x,best.q.z,wide);if(wide>2)car=true}
  // none for a car: one in the straight stretch closest to a road, with some fence left on both sides of it, where people can walk up
  // to it from a street and come into the main part of the grounds, if there is such a place
  if(!car&&pts.filter(q=>!q.open&&!q.shut).length>20)for(const [side,led] of [[9,leads(P,others)],[6,leads(P,others)],[9],[6]]){let best=null
   pts.forEach((q,i)=>{const a=pts[(i+6)%n],b=pts[(i-6+n)%n];for(let k=-side;k<=side;k++){const e=pts[(i+k+n)%n];if(e.open||e.shut)return}if(led&&!led(q))return;if(-((a.x-q.x)*(b.x-q.x)+(a.z-q.z)*(b.z-q.z))/(hyp(a.x-q.x,a.z-q.z)*hyp(b.x-q.x,b.z-q.z)||1)<.98)return;const c=clear(q.x,q.z);if(!best||c<best.c-.05)best={c,q}})
   if(best){cut(best.q.x,best.q.z,2.4);made=best.q;break}}
  // from here to there without a break
  const from=pts.findIndex(q=>q.open||q.shut),runs=[];let cur=null
  for(let i=0;i<=n;i++){const q=pts[((from<0?0:from)+i)%n]
   if(i<n&&!q.open&&!q.shut){if(!cur){const b=pts[((from<0?0:from)+i-1+n)%n];cur={p:[],n:[],a:b.shut?'shut':'open'};if(b.shut)cur.p.push([b.x,b.z])}cur.p.push([q.x,q.z]);cur.n.push(q.n)}
   else if(cur){cur.b=i<n&&q.shut?'shut':'open';if(cur.b==='shut')cur.p.push([q.x,q.z]);if(from<0)cur.p.push([...cur.p[0]]);runs.push(cur);cur=null}}
  // a break without a road in it is no gate
  const ok=(a,b)=>{const l=hyp(b[0]-a[0],b[1]-a[1]);for(let t=0;t<=l;t+=.4){const x=a[0]+(b[0]-a[0])*t/l,z=a[1]+(b[1]-a[1])*t/l;if(clear(x,z)<1.2||houseAt(x,z)||!fitsUnder(x,z,2.4,.3))return false}return true}
  const gap=(r,s)=>hyp(s.p[0][0]-r.p.at(-1)[0],s.p[0][1]-r.p.at(-1)[1])
  for(let i=0;i<runs.length&&runs.length>1;i++){const r=runs[i],s=runs[(i+1)%runs.length],a=r.p.at(-1),b=s.p[0],m=[(a[0]+b[0])/2,(a[1]+b[1])/2]
   if(r===s||r.b!=='open'||s.a!=='open'||gap(r,s)>14||kept.some(k=>hyp(k[0]-m[0],k[1]-m[1])<9)||!ok(a,b))continue
   if(made&&hyp(made.x-m[0],made.z-m[1])<2)continue // the gate made above
   s.p=[...r.p,...s.p];s.a=r.a;s.n=[...r.n,...s.n];runs.splice(i,1);i--}
  const long=r=>r.p.slice(1).reduce((a,q,i)=>a+hyp(q[0]-r.p[i][0],q[1]-r.p[i][1]),0),keep=runs.filter(r=>long(r)>(own?.3:r.a==='shut'&&r.b==='shut'?1.5:5)),gates=[]
  // what is left open: a gate where it is as wide as one, else the line carried on, or taken back to a house or a fence
  const walk=(a,b)=>{const l=hyp(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/l,(b[1]-a[1])/l];for(let t=.3;t<=l;t+=.3){const x=a[0]+d[0]*t,z=a[1]+d[1]*t;if(houseAt(x,z))return [t+.1,true];const f=t>2&&fenced(x,z);if(f&&hyp(f[0]-x,f[1]-z)<.35)return [t+.2,true];if(clear(x,z)<1.2||!fitsUnder(x,z,2.4,.3)||CITY.wet?.(x,z,.3)||CITY.wayThrough?.(x,z))return [t,false]}return [l,null]}
  const go=(a,d,t)=>[a[0]+d[0]*t,a[1]+d[1]*t],put=(r,end,q)=>{if(end)r.p.push(q);else r.p.unshift(q)}
  // and where there is no way back from the very end, from the first point before it that has one
  const back=(r,end)=>{for(let cut=0;cut<60&&r.p.length>6;cut++){
    const a=end?r.p.at(-1):r.p[0],n=(end?r.n.at(-1):r.n[0])||[1,0],from=Math.atan2(n[1],n[0]),o=end?r.p.at(-6):r.p[5],w=hyp(o[0]-a[0],o[1]-a[1])||1;let best=null
    for(let k=-16;k<=16;k++){const d=[Math.cos(from+k*.1),Math.sin(from+k*.1)],[t,hit]=(d[0]*(o[0]-a[0])+d[1]*(o[1]-a[1]))/w>.8?[0,false]:walk(a,go(a,d,40));if(hit&&(!best||t<best[0]))best=[t,d]}
    if(best)return put(r,end,go(a,best[1],best[0]))
    if(end){r.p.pop();r.n.pop()}else{r.p.shift();r.n.shift()}}
   r.lost=1;lost.push([name,...(end?r.p.at(-1):r.p[0]).map(Math.round)])}
  const gate=(a,b,n)=>gates.push([...a,...b,...n].map(v=>+v.toFixed(2)))
  // a gate set by hand right beside a house. Across a road there is a short piece at the house first, then the gate, up to the fence opposite
  const byHouse=(r,s,k)=>{const o=r.b==='open'?r.p.at(-1):s.p[0],step=r.b==='open'?1:-1;let i=0;pts.forEach((q,j)=>{if(hyp(q.x-k[0],q.z-k[1])<hyp(pts[i].x-k[0],pts[i].z-k[1]))i=j})
   for(let c=0;c<20&&pts[i].open;c++)i=(i+step+n)%n
   const h=[pts[i].x,pts[i].z];if(clear(k[0],k[1])>0)return gate(o,h,r.b==='open'?r.n.at(-1):s.n[0])
   const l=hyp(o[0]-h[0],o[1]-h[1]),d=[(o[0]-h[0])/l,(o[1]-h[1])/l];let t=.2,u=l;while(t<l&&clear(...go(h,d,t))>.6)t+=.1;while(u>t&&clear(...go(h,d,u))>.6)u-=.1
   keep.push({p:[h,go(h,d,t)],n:[],a:'shut',b:'shut'});put(...r.b==='open'?[r,1]:[s,0],go(h,d,u));gate(go(h,d,u),go(h,d,t),(r.b==='open'?r.n.at(-1):s.n[0]))}
  // where the outline turns back along a road, the two ends can run past each other
  const by=(q,l)=>l.some((b,k)=>{const a=l[k-1];if(!a)return false;const u=b[0]-a[0],v=b[1]-a[1],t=Math.max(0,Math.min(1,((q[0]-a[0])*u+(q[1]-a[1])*v)/(u*u+v*v||1)));return hyp(q[0]-a[0]-u*t,q[1]-a[1]-v*t)<1.5})
  keep.forEach((r,i)=>{const s=keep[(i+1)%keep.length],[o,a]=r.p.slice(-2),b=s.p[0];if(r===s||r.b!=='open'||s.a!=='open'||(a[0]-o[0])*(b[0]-a[0])+(a[1]-o[1])*(b[1]-a[1])>=0)return
   const end=r.p.slice(-20),start=s.p.slice(0,20);while(r.p.length>6&&by(r.p.at(-1),start)){r.p.pop();r.n.pop()}while(s.p.length>6&&by(s.p[0],end)){s.p.shift();s.n.shift()}})
  keep.forEach((r,i)=>{const s=keep[(i+1)%keep.length];if(r.b!=='open'&&s.a!=='open')return;const a=r.p.at(-1),b=s.p[0],l=hyp(b[0]-a[0],b[1]-a[1])
   const beside=own&&r.b!==s.a&&kept.find(k=>hyp(...(r.b==='open'?a:b).map((v,j)=>v-k[j]))<(clear(k[0],k[1])<0?11:k[2]+1.5));if(beside)return byHouse(r,s,beside)
   if(r.b==='open'&&s.a==='open'){if(l<1.6)return put(r,1,[...b])
    // a gate set by hand has its middle exactly there, in line with a door for example, and not at the nearest metre
    const m=own&&l<8.8&&kept.map(k=>[k[0]-(a[0]+b[0])/2,k[1]-(a[1]+b[1])/2]).find(k=>hyp(...k)<1.2);if(m){const d=[(b[0]-a[0])/l,(b[1]-a[1])/l],t=m[0]*d[0]+m[1]*d[1];for(const q of [a,b]){q[0]+=d[0]*t;q[1]+=d[1]*t}}
    if(l<8.8)return gate(a,b,r.n.at(-1))}
   if(l>.3&&l<45){const d=[(b[0]-a[0])/l,(b[1]-a[1])/l],[t,hit]=walk(a,b);if(hit===null){
     if(l<8.8||r.b!==s.a){if(r.b==='open')put(r,1,[...b]);else put(s,0,[...a]);return}
     const u=go(a,d,l/2-2.3),v=go(a,d,l/2+2.3);put(r,1,u);put(s,0,v);return gate(u,v,r.n.at(-1))}
    const [u,met]=walk(b,a)
    // a road going in: up to it from both sides, with the gate across it
    if(!hit&&!met&&r.b===s.a&&t+u<l&&l-t-u<9.5){const p=go(a,d,Math.max(0,t-.6)),q=go(b,d,-Math.max(0,u-.6));put(r,1,p);put(s,0,q);return gate(p,q,r.n.at(-1))}
    if(r.b==='open'&&hit){put(r,1,go(a,d,t));r.b='shut'}
    if(s.a==='open'&&met){put(s,0,go(b,d,-u));s.a='shut'}}
   if(r.b==='open')back(r,1);if(s.a==='open')back(s,0)})
  for(let i=keep.length;i--;)if(keep[i].lost&&long(keep[i])<40)keep.splice(i,1)
  if(!own&&keep.reduce((a,r)=>a+long(r),0)<45)continue // a box of a few metres is fence enough itself
  out.push([kind,name,keep.map(r=>tidy(simple(r.p,.5)).map(q=>q.map(v=>+v.toFixed(1)))),gates,simple([...P,P[0]],1.5).slice(0,-1).map(q=>q.map(Math.round))])}
 return [out,lost]}

async function work(k,parts){
 const {chromium}=require('playwright'),ring=g=>g.type==='Polygon'?[g.coordinates[0]]:g.type==='MultiPolygon'?g.coordinates.map(p=>p[0]):[]
 const size=p=>Math.abs(p.reduce((s,[x,z],i)=>{const [u,v]=p[(i+1)%p.length];return s+x*v-u*z},0)/2),all=[]
 for(const e of [...read('land_use'),...read('infrastructure')]){const name=e.names?.primary||'';if(!(e.class in KINDS)&&!NAMED.includes(name)||name in SKIP)continue
  for(const r of ring(e.g)){const p=r.map(to);if(Math.hypot(p[0][0]-p.at(-1)[0],p[0][1]-p.at(-1)[1])<.1)p.pop();if(size(p)>=(KINDS[e.class]||300))all.push({kind:e.class,name,p,size:size(p),...OWN[name]})}}
 for(const [kind,name,at,ways,by] of GROUNDS){if(at[0].length){all.push({kind,name,p:at,size:size(at),ways,by});continue}
  const own=read('land_use').filter(e=>/^(recreation|park)$/.test(e.subtype)).flatMap(e=>ring(e.g).map(r=>r.map(to))).filter(p=>within(at,p)&&size(p)<7e4).sort((a,b)=>size(b)-size(a))[0];if(!own){console.error('no outline for '+name);continue}
  if(Math.hypot(own[0][0]-own.at(-1)[0],own[0][1]-own.at(-1)[1])<.1)own.pop();all.push({kind,name,p:own,size:size(own)})}
 const only=process.env.ONLY&&new RegExp(process.env.ONLY);if(only)all.splice(0,all.length,...all.filter(s=>only.test((s.name||s.kind)+' '+middle(s.p).map(Math.round))))
 // the same place twice, or one inside another
 const sites=all.filter((s,i)=>!all.some((o,j)=>o!==s&&(o.size>s.size||o.size===s.size&&j<i)&&within(middle(s.p),o.p)&&(s.kind===o.kind||s.kind==='substation'||s.name===o.name))).sort((a,b)=>middle(a.p)[0]-middle(b.p)[0])
 const mine=sites.filter((_,i)=>Math.floor(i*parts/sites.length)===k-1)
 const WIDE={service:2.9,track:2.9,living_street:2.9,footway:1,path:1,pedestrian:1,steps:1},seg=read('segment').filter(e=>e.class in WIDE&&e.g.type==='LineString').map(e=>[WIDE[e.class],e.g.coordinates.map(to)])
 const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']}),page=await browser.newPage({viewport:{width:64,height:48}});page.setDefaultTimeout(0);page.on('pageerror',e=>console.error(e.message))
 await page.addInitScript(`window.watchFences=${watch}`);await page.addInitScript(()=>{localStorage.setItem('cape-drive-graphics','low');window.requestAnimationFrame=()=>1;window.looking=true;window.noSites=true})
 const index=path.resolve(__dirname,'../index.html');await page.route('**/index.html',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(index,'utf8').replace('\nfunction panel(','\nwatchFences();function panel(')}))
 await page.goto('file://'+index);await page.evaluate(prepare);await page.evaluate(`window.lay=${lay}`)
 const has=new Set(await page.evaluate(()=>CITY.areas.flatMap(a=>a.tiles.map(t=>t.join()))));const out=[]
 const there={};new Function('CITY',fs.readFileSync(OUT,'utf8'))(there)
 for(const s of mine){const [x,z]=middle(s.p),known=[...out,...there.sites.filter(q=>!out.some(o=>o[1]===q[1]))];s.beside=(s.by||[]).flatMap(n=>known.find(q=>q[1]===n)?.[2]||[])
  s.others=known.filter(q=>q[1]!==s.name||Math.hypot(...middle(q[4]).map((v,i)=>v-[x,z][i]))>30).flatMap(q=>q[2]).filter(l=>l.some(q=>Math.abs(q[0]-x)<400&&Math.abs(q[1]-z)<400))
  if([[x,z],...s.p].some(q=>!has.has(q.map(v=>Math.floor(v/500)).join())))continue // over the edge of the map
  const r=Math.max(...s.p.map(q=>Math.max(Math.abs(q[0]-x),Math.abs(q[1]-z))))+5,at=[x,z,r,r,0];await page.evaluate(at=>load(at),at);await page.evaluate(at=>build(at),at)
  const [o,lost]=await page.evaluate(v=>lay(v),[[s],seg.filter(([,l])=>l.some(q=>Math.abs(q[0]-x)<r+200&&Math.abs(q[1]-z)<r+200))]);out.push(...o);for(const l of lost)console.error('an end with nowhere to go:',...l)}
 await browser.close();return out}
const within=([x,z],p)=>{let hit=false;for(let i=0,k=p.length-1;i<p.length;k=i++){const [u,v]=p[i],[a,b]=p[k];if((v>z)!==(b>z)&&x<(a-u)*(z-v)/(b-v)+u)hit=!hit}return hit}

if(folder==='gate'){const CITY={};new Function('CITY',fs.readFileSync(OUT,'utf8'))(CITY);for(const q of [part,...more])cut(CITY.sites,q.split(',').map(Number));write(CITY.sites)}
else if(part==='houses'){const CITY={};new Function('CITY',fs.readFileSync(OUT,'utf8'))(CITY);write(CITY.sites)}
else if(part==='join')write(more.flatMap(f=>JSON.parse(fs.readFileSync(f))))
else if(part==='add'){const fresh=more.flatMap(f=>JSON.parse(fs.readFileSync(f))),CITY={};new Function('CITY',fs.readFileSync(OUT,'utf8'))(CITY);write([...CITY.sites.filter(s=>!fresh.some(f=>f[1]===s[1]&&Math.hypot(...middle(f[4]).map((v,i)=>v-middle(s[4])[i]))<30)),...fresh])}
else if(part){const [k,n]=part.split('/').map(Number);work(k,n).then(o=>fs.writeFileSync(more[0],JSON.stringify(o)))}
else if(folder)work(1,1).then(write)
else console.log('node tools/site_fences.js folder')
