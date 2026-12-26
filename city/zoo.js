'use strict'
// The old Groote Schuur Zoo above the M3, at the south end of the upper campus, as it stands today: closed since about 1975,
// overgrown and open to everybody. The lion's den of 1931 is a walled pit with a walk round it, stairs up its front, four
// dens under a concrete roof and the steel cages behind them. Below it lie the dry waterfowl pond, three bricked-up sleeping
// houses, the path between them with its stone star, and the sundial's rock.
// Every outline is read off an aerial picture, which was only looked at, to about half a metre. Which part is what comes from
// published descriptions and captions of photographs. Heights, the openings of the dens, colours and the paving are estimates.
// Loaded after city/place-kit.js and city/stairs.js. All levels are in metres above the sea.
{
const P=CITY.placeKit(),{frame,MAP,LAID,BARE,path,lay,near,slab,inside,deliver}=P,M=CITY.mason
const STONE=0xbfa988,COPE=0xa39a88,CONCRETE=0x8a877e,RUST=0x6e5648,STEEL=0x8f9490,BRICKED=0xa58b78,IVY=[0x7f9a52,0x8fae5c,0x6f8a4a],CREEPER=[0xb7b84e,0xa3ab46,0xc4c25c]
const WILD=8,TAR=4,EARTH=27,{min,max}=Math,mix=(a,b,k)=>a+(b-a)*k,far=(a,b)=>hypot(b[0]-a[0],b[1]-a[1])
const boxOf=p=>[min(...p.map(q=>q[0])),max(...p.map(q=>q[0])),min(...p.map(q=>q[1])),max(...p.map(q=>q[1]))]

// ---------------------------------------------------------------- outlines
// the cages and dens: d away from the mountain, from the back wall of the cages, and o to the south, from their north wall
const A=frame(6785.7,5071,15.2),LONG=24,BACK=7.3,DEN=8.4,FACE=14.05
const FLOOR=97.6,ROOF=100.7,CAGE=101.4,TOP=99.4,LOW=97.4 // of the dens and cages, their roof, the top of the cages, the walk north and south of the stairs
const PIT=[A.at(FACE,-.8),[6802.6,5072.5],[6806.1,5072.2],[6809,5072.8],[6811.4,5074.3],[6813.6,5076.5],[6815.1,5079],[6815.9,5082],[6816.1,5085],[6815.9,5087.8],[6815.5,5090.2],[6814.8,5093.6],[6813.7,5096.2],[6812,5098.8],[6810.4,5101],[6808.2,5103.1],[6805.7,5104.7],[6802.6,5105.6],[6800,5105.5],[6797.3,5104],[6794.7,5100.2],A.at(FACE,19.6)]
const HEART=[6805,5088.5]
// 0 in the middle of the pit, 1 at its wall
function reach(x,z){let s=0;for(let i=0;i<PIT.length;i++){let [a,b]=PIT[i],[c,d]=PIT[(i+1)%PIT.length],n=[d-b,a-c];s=max(s,(n[0]*(x-HEART[0])+n[1]*(z-HEART[1]))/(n[0]*(a-HEART[0])+n[1]*(b-HEART[1])))}return s}
// the ground of the pit falls from the dens to the front, with a trench along the foot of the front wall
const pitFloor=(x,z)=>{let [d]=A.back(x,z),k=clamp((d-FACE)/19,0,1),s=reach(x,z);return FLOOR-2*k-.6*T.MathUtils.smoothstep(s,.86,.95)*T.MathUtils.smoothstep(k,.25,.6)+1.3*max(0,1-far([x,z],[6804.6,5089.5])/6.5)}
// the walk between the pit and the outer edge: north of the stairs it climbs to the top, south of them it runs low
const N_IN=PIT.slice(1,10),N_OUT=[[6803.5,5068.3],[6806.4,5068.6],[6810.2,5069.9],[6813,5071.8],[6815.2,5074.6],[6817.1,5078],[6818,5081.3],[6818.2,5085],[6818.3,5088.9]]
const S_IN=PIT.slice(12,19),S_OUT=[[6816.1,5097.4],[6815.4,5101.2],[6813,5104],[6810,5106.6],[6806.4,5108.5],[6802.5,5109.4],[6798.7,5109.4]]
const northWalk=(x,z)=>mix(max(townGnd(x,z),98.6),TOP,T.MathUtils.smoothstep(z,5071.5,5079.5)),southWalk=(x,z)=>mix(townGnd(x,z),LOW,T.MathUtils.smoothstep(x,6799,6805))
const LANDING=[[6818.2,5088.4],[6819.7,5088.4],[6819.6,5090.4],[6818.3,5090.4]],FLIGHT=[[6818.3,5090.4],[6819.6,5090.4],[6818.9,5094.6],[6817.6,5098.2],[6816.1,5097.4],[6817.3,5094.3]]
const flight=(x,z)=>mix(TOP,LOW,clamp((z-5090.6)/6.8,0,1))
const HATCH=[[6815.9,5087.8],[6818.3,5088.9],[6818.3,5090.4],[6817.3,5094.3],[6816.1,5095.6],[6813.7,5096.2],[6814.8,5093.6],[6815.5,5090.2]] // the fenced way in through the front wall
const DENS=[[BACK,0],[FACE,0],[FACE,LONG],[BACK,LONG]].map(q=>A.at(...q)),CAGES=[[0,0],[BACK,0],[BACK,LONG],[0,LONG]].map(q=>A.at(...q)),RAMP=7,WAYIN=[[BACK,LONG],[DEN,LONG],[DEN,LONG+RAMP],[BACK,LONG+RAMP]].map(q=>A.at(...q))
const wayIn=(x,z)=>mix(FLOOR,townGnd(x,z),clamp((A.back(x,z)[1]-LONG-.4)/(RAMP-.6),0,1))
// the lawn round the pond is level, and runs out into the slope. It is level well past the pond: the ground underneath is drawn in steps of seven metres
const W=frame(6889.5,5113,101.8),POND=[-21,21,-9,15],LAWN=84.4
const lawn=(x,z)=>{let [d,o]=W.back(x,z),k=min((d-POND[0])/4,(POND[1]-d)/4,(o-POND[2])/4,(POND[3]-o)/4.5);return mix(townGnd(x,z),LAWN,T.MathUtils.smoothstep(k,0,1))}

// ---------------------------------------------------------------- the ground
const wild=(...p)=>lay(MAP,WILD,...p)
wild([[6776,5064],[6803,5064],[6803,5104],[6776,5104]]) // the map had buildings here
{const cut=(p,i,s,v)=>p.flatMap((a,k)=>{let b=p[(k+1)%p.length],u=(a[i]-v)*s,w=(b[i]-v)*s,t=u/(u-w);return [...(u>=0?[a]:[]),...(u*w<0?[[mix(a[0],b[0],t),mix(a[1],b[1],t)]]:[])]}),[a,b,c,e]=POND
 // and here, but not under the lawn, where the hillside would show through it
 let all=[[6861,5078],[6910,5082],[6905,5103],[6892,5150],[6857,5150]].map(q=>W.back(...q)),mid=cut(cut(all,0,1,a),0,-1,b);wild(...[cut(all,0,-1,a),cut(all,0,1,b),cut(mid,1,-1,c),cut(mid,1,1,e)].filter(p=>p.length>2).map(p=>p.map(q=>W.at(...q))))}
const OLDWAY=[[6775.8,5108.2],[6793,5110.7],[6809.8,5110.1],[6818.5,5108],[6827.3,5102.4],[6831.8,5094.6],[6831.7,5088.2],[6828,5081.3],[6821.5,5075],[6819.5,5069.2],[6823.5,5067.1],[6834.8,5067.4],[6844.1,5070.7],[6864.4,5076.3],[6877.5,5077],[6886.3,5079],[6908,5085.2]]
path(MAP,WILD,3.4,OLDWAY)
const tar=(w,...p)=>path(MAP,TAR,w,p)
tar(4,[6811,5066.4],[6817.5,5071],[6821.4,5077],[6822.6,5084],[6822,5091],[6819.9,5098.6],[6815.2,5105.2],[6808,5110.6],[6798,5111.8]);tar(1.8,[6793,5110.9],[6798,5111.8])
tar(1.8,[6820.5,5071.5],[6826,5078],[6830,5084],[6831.8,5091],[6830.8,5098.5],[6826,5103],[6817.5,5106]);tar(1.7,[6816,5067.5],[6823,5066],[6834.8,5067.4],[6838.6,5059],[6859.5,5041])
tar(1.7,[6834.8,5067.4],[6844,5071.5],[6857,5078.6],[6864,5077],[6880,5077.4],[6892,5081.8],[6908,5085.2]);tar(1.6,[6857,5078.6],[6850,5084],[6844.5,5091]);tar(.9,[6888,5089.5],[6885.4,5096])
path(MAP,EARTH,1,[[6777,5106],[6778.4,5096],[6782.4,5078],[6785,5068],[6793,5067.5],[6803,5065.5],[6811,5066.4]]) // trodden along the back of the cages
const AXIS=[[6884.2,5110.6],[6874.5,5108],[6858,5103.6],[6841,5099.2],[6824,5094.8]];path(MAP,14,2.3,AXIS.slice(1))
// a piece of ground at a height of its own: laid in small pieces, so that it follows its slopes
const SHELVES=[]
const shelf=(outline,height,surface,pieces)=>{SHELVES.push([...boxOf(outline),(x,z)=>inside(outline,x,z)?height(x,z):NaN,height]);for(let p of pieces)LAID.push([surface,p])}
const strip=(a,b,n=3)=>{let out=[];for(let i=1;i<a.length;i++)for(let k=0;k<n;k++){let q=(i,k)=>[mix(a[i][0],b[i][0],k/n),mix(a[i][1],b[i][1],k/n)];out.push([q(i-1,k),q(i,k),q(i,k+1),q(i-1,k+1)])}return out}
const cells=(K,d0,d1,o0,o1,m)=>{let out=[],n=Math.round((d1-d0)/m),k=Math.round((o1-o0)/m);for(let i=0;i<n;i++)for(let j=0;j<k;j++)out.push([[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([a,b])=>K.at(mix(d0,d1,a/n),mix(o0,o1,b/k))));return out}
{let rim=[];PIT.forEach((p,i)=>{let q=PIT[(i+1)%PIT.length],n=max(1,Math.round(far(p,q)/3.2));for(let k=0;k<n;k++)rim.push([mix(p[0],q[0],k/n),mix(p[1],q[1],k/n)])})
 let ring=s=>rim.map(p=>[mix(HEART[0],p[0],s),mix(HEART[1],p[1],s)]),S=[0,.25,.5,.7,.86,.95,1],pieces=[];for(let i=1;i<S.length;i++){let a=ring(S[i-1]),b=ring(S[i]);rim.forEach((_,k)=>{let l=(k+1)%rim.length;pieces.push(i>1?[a[k],b[k],b[l],a[l]]:[HEART,b[k],b[l]])})}
 shelf(PIT,pitFloor,WILD,pieces)}
shelf([...N_IN,...N_OUT.toReversed()],northWalk,EARTH,strip(N_IN,N_OUT));shelf([...S_IN,...S_OUT.toReversed()],southWalk,EARTH,strip(S_IN,S_OUT))
shelf(LANDING,()=>TOP,14,[LANDING]);shelf(FLIGHT,flight,14,[[0,1,2,5],[5,2,3,4]].map(q=>q.map(i=>FLIGHT[i])))
shelf(HATCH,()=>95.6,EARTH,[[0,1,2,7],[7,2,3,6],[6,3,4,5]].map(q=>q.map(i=>HATCH[i])))
shelf(DENS,()=>FLOOR,14,[DENS]);shelf(CAGES,()=>FLOOR,EARTH,[CAGES]);shelf(WAYIN,wayIn,EARTH,cells(A,BACK,DEN,LONG,LONG+RAMP,1.1))
{let [a,b,c,e]=POND;shelf([[a,c],[b,c],[b,e],[a,e]].map(q=>W.at(...q)),lawn,WILD,cells(W,a,b,c,e,2.1))}
// two paths come down to the lawn, in short pieces that follow its bank
for(let [s,w,a,b] of [[14,2.3,[6882.3,5110.1],AXIS[1]],[TAR,1.1,[6883,5083],[6879.2,5098]]]){let n=Math.ceil(far(a,b));for(let k=0;k<n;k++)path(MAP,s,w,[[mix(a[0],b[0],k/n),mix(a[1],b[1],k/n)],[mix(a[0],b[0],(k+1)/n),mix(a[1],b[1],(k+1)/n)]])}
;(CITY.shelves??=[]).push(...SHELVES)

// ---------------------------------------------------------------- pieces
// what grows counts its height from the town's own ground, so on a piece at a height of its own it is lifted there
const clump=(x,z,y,...how)=>P.clump(x,z,y+shelfAt(x,z),...how)
// a boulder: w across, h high, bedded a little in the ground
function boulder(x,z,w,h,col=0x9c8f7b){
 let g=gnd(x,z),n=9,rows=[[.42,-.2],[.5,.22],[.46,.55],[.3,.86],[.02,1]].map(([r,y],j)=>Array.from({length:n},(_,i)=>{let a=(i%n)*2*PI/n+x,k=w*r*(.78+.44*hash(i+x,j+z));return [x+k*cos(a),g+h*y*(j?.86+.28*hash(j+x,i+z):1),z+k*sin(a)*.82]}))
 M.level(0);for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){let k=(i+1)%n,a=rows[j-1][i],b=rows[j-1][k],c=rows[j][k],d=rows[j][i],o=[a[0]+b[0]-2*x,j*w*.3,a[2]+b[2]-2*z];M.face('trim',[a,b,c],o,col,18);if(j<rows.length-1)M.face('trim',[a,c,d],o,col,18)}
 furniture.push([x,z,x,z,w*.38,false])}
const C=(p,y)=>[p[0],y,p[1]]
// a wall along a line, t thick to its right (negative: to its left). foot and top are heights, or functions of the place. cope: a flat stone on it
function wall(line,t,foot,top,col=STONE,type=18,cope=COPE){
 let h=(f,p)=>typeof f==='function'?f(...p):f,n=line.length,out=line.map((p,i)=>{let a=line[max(0,i-1)],b=line[min(n-1,i+1)],l=far(a,b)||1;return [p[0]-(b[1]-a[1])/l*t,p[1]+(b[0]-a[0])/l*t]})
 M.level(0)
 for(let i=1;i<n;i++){let [p,q,u,v]=[line[i-1],line[i],out[i-1],out[i]],a=h(top,p),b=h(top,q),side=[p[0]-u[0],0,p[1]-u[1]],fp=h(foot,p),fq=h(foot,q)
  M.face('trim',[C(p,fp),C(q,fq),C(q,b),C(p,a)],side,col,type);M.face('trim',[C(u,fp),C(v,fq),C(v,b),C(u,a)],side.map(k=>-k),col,type);M.face('trim',[C(p,a),C(q,b),C(v,b),C(u,a)],[0,1,0],cope??col,8)
  let m=k=>[(k===0?p[0]+u[0]:q[0]+v[0])/2,(k===0?p[1]+u[1]:q[1]+v[1])/2];furniture.push([...m(0),...m(1),Math.abs(t)/2,false])}
 for(let [i,s] of [[0,-1],[n-1,1]]){let p=line[i],u=out[i],k=line[i?i-1:1],d=[p[0]-k[0],0,p[1]-k[1]];M.face('trim',[C(p,h(foot,p)),C(u,h(foot,u)),C(u,h(top,p)),C(p,h(top,p))],d,col,type)}}
const pipe=(p,q,w=.05,col=STEEL)=>{M.level(0);M.bar(p,q,w,col)}
// a railing of galvanised pipe along a line, on top of what the function says
function rail(line,y,h=1,stops=true){for(let i=1;i<line.length;i++){let [a,b]=[line[i-1],line[i]],n=max(1,Math.round(far(a,b)/1.8)),at=k=>[mix(a[0],b[0],k),mix(a[1],b[1],k)]
 for(let v of [h,h*.55])pipe(C(a,y(...a)+v),C(b,y(...b)+v));for(let k=i>1?1:0;k<=n;k++){let p=at(k/n);pipe(C(p,y(...p)-.1),C(p,y(...p)+h))}if(stops)furniture.push([...a,...b,.06,false])}}
// upright bars between two points, with a gap for whoever wants to get through
function bars(a,b,y0,y1,col=RUST,step=.16){let l=far(a,b),n=Math.round(l/step),at=k=>[mix(a[0],b[0],k),mix(a[1],b[1],k)];for(let y of [y0+.08,(y0+y1)/2,y1-.05])pipe(C(a,y),C(b,y),.06,col);for(let i=0;i<=n;i++)pipe(C(at(i/n),y0),C(at(i/n),y1),.032,col);furniture.push([...a,...b,.05,false])}
const greens=(line,step,r,h,cols,off=0)=>{for(let i=1;i<line.length;i++){let [a,b]=[line[i-1],line[i]],n=max(1,Math.round(far(a,b)/step));for(let k=0;k<n;k++){let t=(k+.5)/n,x=mix(a[0],b[0],t),z=mix(a[1],b[1],t),s=.8+.45*hash(x,z);clump(x,z,off+h*s*.42,r*s*2,h*s,cols[Math.floor(hash(z,x)*cols.length)],r*s*2)}}}

// ---------------------------------------------------------------- the lion's den
near(MAP,6806,5088,24,()=>{
 // the wall round the pit, chest-high above the walk. Its north end comes down from the roof of the dens
 let over=f=>(x,z)=>f(x,z)+.9,deep=(x,z)=>pitFloor(mix(HEART[0],x,.96),mix(HEART[1],z,.96))-.5
 wall([PIT[0],...N_IN],-.45,deep,(x,z)=>max(northWalk(x,z)+.9,mix(ROOF+.3,TOP+.9,T.MathUtils.smoothstep(z,5072.4,5081))));wall(S_IN,-.45,deep,over(southWalk));wall([...PIT.slice(18),A.at(FACE,LONG)].slice(0,3),-.45,deep,over(southWalk))
 // where the walk ends at the stairs the wall is low, with a barred gate that hangs open
 {let [a,b,c,d]=PIT.slice(9,13),m=k=>[mix(b[0],c[0],k),mix(b[1],c[1],k)];wall([a,b,m(.25)],-.35,94,97.1);wall([m(.62),c,d],-.35,94,97.1);let g=m(.25);bars(g,[g[0]-1.15,g[1]+.35],95.2,97)}
 // the sides of that way in, and the two fences across it
 wall([HATCH[0],HATCH[1],HATCH[2]],-.3,95,TOP+.35);wall([HATCH[2],HATCH[3],HATCH[4],HATCH[5]],-.3,95,(x,z)=>flight(x,z)+.35);bars([6815.3,5091],[6818,5091.2],95.6,97.6);bars([6814.4,5094.6],[6817,5094.5],95.6,97.6)
 // the outer wall of the walk, the stairs and their railings
 let foot=(x,z)=>townGnd(x,z)-.6;wall(N_OUT,.4,foot,(x,z)=>northWalk(x,z)+.12);wall([[6818.3,5088.4],[6819.7,5088.4],[6819.6,5090.4],[6818.9,5094.6],[6817.6,5098.2]],.25,foot,(x,z)=>(z>5090.4?flight(x,z):TOP)+.1);wall([[6817.6,5098.2],...S_OUT.slice(1)],.35,foot,(x,z)=>southWalk(x,z)+.12)
 rail([[6819.7,5088.4],[6819.6,5090.4],[6818.9,5094.6],[6817.6,5098.2]],(x,z)=>z>5090.4?flight(x,z):TOP);rail([[6817.6,5098.2],...S_OUT.slice(1,6)],southWalk);rail(N_OUT.slice(5),northWalk)
 for(let i=0,n=14;i<n;i++){let z=5090.5+(i+.5)*7/n,k=(z-5090.4)/7,x=mix(6818.95,6816.85,k*k*.5+k*.5);block(store('trim',x,z),x,z,TOP-(i+1)*(TOP-LOW)/n-.4,.42,1.3,7/n+.02,.3*k+.05,-1,C3(i%4===2?0xa79f90:0xb7afa0),18,.3)}
 // the broad stone steps along the outer side of the climb from the north
 for(let i=0;i<12;i++){let t=2+i*.33,j=Math.floor(t),p=[0,1].map(k=>mix(N_OUT[j][k],N_OUT[j+1][k],t-j)),d=[0,1].map(k=>N_OUT[j+1][k]-N_OUT[j][k]),l=hypot(...d),x=p[0]-(d[1]/l)*.6,z=p[1]+(d[0]/l)*.6,g=northWalk(x,z);block(store('trim',x,z),x,z,g-.4,.5,1,.75,d[0]/l,d[1]/l,C3(i%3?0xb7afa0:0xa39b8c),18,.3)}
 greens(N_OUT.slice(1,8).map(([x,z],i)=>[x+[.2,.9,1.2,1.3,1.4,1.3,1.2,1.1][i],z-[1,.9,.8,.6,.4,0,0,-.6][i]]),.8,.75,1.5,IVY);greens(S_OUT.slice(2).map(([x,z])=>[x+.35,z+.45]),.9,.5,1,IVY)
 greens([PIT[0],...N_IN.slice(0,6)].map(([x,z])=>[x+.1,z-.15]),.55,.42,.8,CREEPER,ROOF-98.4);greens([PIT[17],PIT[18],PIT[19],PIT[20]],1,.6,1.4,CREEPER)
 // the rocks and the bush in the middle, and stones that lie about
 for(let [x,z,w,h] of [[6806,5088.6,2.6,1.5],[6805.3,5090.8,2,1.2],[6804.2,5087.4,1.9,.9],[6803,5088.9,2.2,1.3],[6808,5083,1.3,.7],[6802,5102,1.5,.6],[6805.4,5100.8,.9,.4],[6801,5080,.8,.35],[6810,5091.4,.9,.4]])boulder(x,z,w,h)
 for(let i=0;i<26;i++){let a=hash(i,7)*2*PI,k=2+5.5*hash(7,i),x=6806+k*cos(a),z=5090+k*sin(a),s=.35+.6*hash(i,i+2);i%3?boulder(x,z,s,s*.5):clump(x,z,s*.5,s*1.3,s*1.1,IVY[i%4%3])}
 for(let [x,z,s] of [[6801.8,5091,3.6],[6799.5,5093,2.8],[6803.4,5088.6,2.6],[6802.5,5074.4,1.4],[6805.5,5073.9,1.2]])clump(x,z,s*.38,s,s*.8,0x6f8a4a)
 // the sundial's rock on the way up to the stairs
 boulder(6823.9,5094.8,1.5,.9);{let g=gnd(6823.9,5094.8);M.level(g);M.turned('trim',6823.9,5094.8,[[.3,.8],[.3,.93],[.02,.95]],10,0x8c7a4e);pipe([6823.9,g+.93,5094.8],[6824.1,g+1.15,5094.85],.03,0x8c7a4e)}})

near(A,8,12,16,()=>{const at=(d,o,y)=>C(A.at(d,o),y),G=M.grid(...A.at(0,0),...A.toWorld(1,0));M.level(0)
 const put=(d0,d1,o0,o1,y0,y1,col=CONCRETE,type=8,kind='trim')=>{M.level(0);M.box_(kind,G,(d0+d1)/2,(o0+o1)/2,y0,d1-d0,y1-y0,o1-o0,col,type)},stop=(d0,o0,d1,o1,r)=>furniture.push([...A.at(d0,o0),...A.at(d1,o1),r,false])
 // the walls round the cages stand against the slope
 put(-.3,0,-.3,LONG+.3,FLOOR-.5,CAGE,STONE,18,'trim');put(-.3,BACK,-.3,0,FLOOR-.5,CAGE,STONE,18,'trim');put(-.3,BACK,LONG,LONG+.3,FLOOR-1,CAGE,STONE,18,'trim');stop(-.15,-.15,-.15,LONG+.15,.15);stop(-.15,-.15,BACK,-.15,.15);stop(-.15,LONG+.15,BACK,LONG+.15,.15)
 for(let r of [[-.36,.06,-.36,LONG+.36],[0,FACE,-.36,.06],[0,BACK,LONG-.06,LONG+.36]])put(...r,CAGE-.12,CAGE+.06,COPE)
 // three cages and a passage between them. Bars all round, a pole down the middle and struts to it from the walls
 let cuts=[0,7.15,14.5,16.6,LONG],high=CAGE-.15,RIDGE=CAGE+.25
 for(let o of cuts.slice(1,4)){put(.02,BACK,o-.09,o+.09,CAGE-.22,CAGE,COPE);bars(A.at(.05,o),A.at(BACK,o),FLOOR,CAGE-.2,RUST,.2)}
 for(let i=0;i<4;i++){let [a,b]=[cuts[i],cuts[i+1]],gate=i===2?0:1.1,m=(a+b)/2;if(gate){bars(A.at(BACK,a),A.at(BACK,m-gate/2),FLOOR,high,RUST,.2);bars(A.at(BACK,m+gate/2),A.at(BACK,b),FLOOR,high,RUST,.2);bars(A.at(BACK,m-gate/2),A.at(BACK-.95,m-gate/2-.4),FLOOR,FLOOR+2,RUST,.14);pipe(at(BACK,a,high),at(BACK,b,high),.09,RUST)
   for(let [p,q] of [[[3.7,a],[0,m]],[[0,m],[3.7,b]],[[3.7,b],[BACK,m]],[[BACK,m],[3.7,a]]])pipe(at(...p,p[0]===3.7?RIDGE:high),at(...q,q[0]===3.7?RIDGE:high),.1,RUST)
   for(let k=1;k<8;k++)pipe(at(0,mix(a,b,k/8),high),at(BACK,mix(a,b,k/8),high),.028,RUST)}}
 pipe(at(3.7,0,RIDGE),at(3.7,LONG,RIDGE),.13,0x93877a)
 // the dens: a back wall with doors to the passage, walls between them, and the front of sandstone with openings to the pit
 let rooms=[0,4.9,9.8,14.7,19.6],over=ROOF-.35
 put(DEN,FACE,-.3,0,FLOOR-.5,ROOF+.25,STONE,18,'trim');put(BACK,DEN,-.3,0,FLOOR-.5,ROOF+.25,STONE,18,'trim');put(DEN,FACE,LONG,LONG+.3,FLOOR-1.2,ROOF,STONE,18,'trim');stop(BACK,-.15,FACE,-.15,.15);stop(DEN,LONG+.15,FACE,LONG+.15,.15)
 for(let o of rooms.slice(1)){put(DEN+.25,FACE-.4,o-.12,o+.12,FLOOR-.2,over,0xa39d90);stop(DEN+.25,o,FACE-.4,o,.12)}
 const pierced=(d0,d1,holes,stone)=>{let u=0;for(let [o,w,y0,y1] of [...holes,[LONG,0,0,0]]){let a=o-w/2,b=o+w/2,[col,type,kind]=stone?[STONE,18,'trim']:[0xa39d90,8,'trim'];put(d0,d1,u,a,FLOOR-.4,over,col,type,kind);if(w){put(d0,d1,a,b,FLOOR+y1,over,col,type,kind);if(y0>0)put(d0,d1,a,b,FLOOR-.4,FLOOR+y0,col,type,kind)}if(!w||y0<=0){if(a>u)stop((d0+d1)/2,u,(d0+d1)/2,a,(d1-d0)/2);u=b}else u=b}}
 pierced(DEN,DEN+.25,rooms.slice(0,4).map(o=>[o+2.9,1,0,2]),false)
 pierced(FACE-.42,FACE,rooms.slice(0,4).flatMap(o=>[[o+1.3,1.2,0,2],[o+3.6,1.1,1,1.9]]),true)
 rooms.slice(0,4).forEach((o,i)=>{ // a steel trap door in its slides over each opening, some still down
  let up=i===2?0:1.95;for(let s of [-.68,.68])pipe(at(FACE+.06,o+1.3+s,FLOOR),at(FACE+.06,o+1.3+s,ROOF-.1),.07,RUST);put(FACE+.03,FACE+.09,o+.68,o+1.92,FLOOR+up,FLOOR+(up?2.72:2),0x7a5f4d,13);if(!up)stop(FACE+.05,o+.7,FACE+.05,o+1.9,.05)
  bars(A.at(FACE-.2,o+3.05),A.at(FACE-.2,o+4.15),FLOOR+1,FLOOR+1.9,RUST,.14)
  put(DEN+.27,DEN+1.3,o+.2,o+2,FLOOR,FLOOR+.45,0xaaa598)}) // a low bench to sleep on
 put(DEN,FACE+.12,-.3,LONG+.3,over,ROOF,CONCRETE,8,'trim');put(FACE-.35,FACE+.12,-.3,LONG+.3,ROOF,ROOF+.3,COPE)
 for(let [o,y,w,h,col] of [[2.5,.5,.9,.45,0x3f6f8c],[7.4,.5,.4,.45,0xa8483c],[12.3,.4,.4,.5,0x3d3a40],[17.2,.6,.9,.8,0x7a5a8c]])for(let k=0;k<3;k++)put(FACE,FACE+.012,o+k*.32-.4,o+k*.32-.2,FLOOR+y+.1*hash(k,o),FLOOR+y+h*(.7+.3*hash(o,k)),col,13) // what is left of the graffiti
 // the walls beside the way down to the passage
 let side=o=>townGnd(...A.at(BACK,o))+.3;for(let d of [BACK-.25,DEN])for(let k=0;k<5;k++){let o=LONG+.3+k*1.25;put(d,d+.25,o,o+1.25,wayIn(...A.at(7.8,o))-.4,side(o+.6),STONE,18,'trim');stop(d+.12,o,d+.12,o+1.25,.12)}
 // creepers over the north end, and where the roof meets the cages
 let leaves=(d,o,y,s)=>{let p=A.at(d,o);clump(...p,y-gnd(...p),s,s*.55,CREEPER[Math.floor(hash(d,o)*3)],s*1.2)};for(let i=0;i<13;i++)leaves(DEN+.2+.6*hash(i,2),1+i*1.1,ROOF+.15,1.3+.6*hash(i,5));for(let i=0;i<6;i++)leaves(DEN+i,-.2,ROOF+.3,1.2+.4*hash(i,1));for(let i=0;i<6;i++)leaves(FACE-.2,.4+i*1.1,ROOF+.35,1.1);for(let i=0;i<4;i++)leaves(DEN+.2,19+i*.9,ROOF+.15,1)
 for(let i=0;i<7;i++)leaves(mix(BACK,3.7,i/7),mix(3.6,7.15,i/7),mix(high,RIDGE,i/7)+.1,.7),leaves(mix(3.7,BACK,i/7),mix(7.15,10.8,i/7),mix(RIDGE,high,i/7)+.1,.7)})

// ---------------------------------------------------------------- the pond and the sleeping houses
near(W,0,0,20,()=>{const at=(d,o,y)=>C(W.at(d,o),y),y=LAWN;M.level(0)
 const flat=(p,h,col)=>M.face('trim',p.map(([d,o])=>at(d,o,y+h)),[0,1,0],col,8)
 const curb=(p,h=.24,t=.2)=>p.forEach((a,i)=>{let b=p[(i+1)%p.length],l=far(a,b),m=W.at((a[0]+b[0])/2,(a[1]+b[1])/2),n=W.toWorld((b[1]-a[1])/l,-(b[0]-a[0])/l);block(store('trim',...m),...m,y-.3,.3+h,l+t*.5,t,...n,C3(0x9d998e),8,.3)})
 const long=(L,w,c)=>[[-L+c,-w],[L-c,-w],[L-c*.3,-w+c*.3],[L,-w+c],[L,w-c],[L-c*.3,w-c*.3],[L-c,w],[-L+c,w],[-L+c*.3,w-c*.3],[-L,w-c],[-L,-w+c],[-L+c*.3,-w+c*.3]]
 // the dry channel round its island of grass, and a round basin at each end
 let outer=long(7.4,3.3,1.6),inner=long(5.9,1.9,.9);outer.forEach((a,i)=>{let k=(i+1)%12;flat([a,outer[k],inner[k],inner[i]],.045,i%3?0xa5a298:0x938f84)});curb(outer);curb(inner)
 for(let [d,o,r,col] of [[-13.6,-1.1,2.7,0xb0ada4],[14.4,.5,2.8,0x7d6a52]]){let p=Array.from({length:18},(_,i)=>[d+r*cos(i*PI/9),o+r*sin(i*PI/9)]);flat(p,.045,col);curb(p)}
 flat([[-11,-.9],[-7.3,-.7],[-7.3,.3],[-11,-.1]],.05,0x9f9b90);flat([[7.3,-.3],[11.8,-.1],[11.8,.7],[7.3,.5]],.05,0xb0a795)
 for(let i=0;i<11;i++){let a=hash(i,9)*2*PI,k=2.2*hash(9,i),s=.4+.4*hash(i,4);boulder(...W.at(14.4+k*cos(a),.5+k*sin(a)),s,s*.6)} // the south one is full of earth and stones
 for(let i=0;i<14;i++){let d=(hash(i,3)-.5)*11,o=(hash(3,i)-.5)*3;clump(...W.at(d,o),.18,.7,.4,0xa9a562)}})
// low bricked-up houses under slabs, two of them with a high edge like a trough: middle, direction, length, width, rooms, which side looks at the pond, height of the edge
for(let [x,z,deg,L,w,n,to,edge] of [[6894.8,5093.2,15.5,6.3,1.7,1,1,.5],[6882.6,5111,101.5,6.3,1.7,2,-1,.5],[6882.2,5132.2,15.5,10.8,1.8,2,-1,.16]]){const K=frame(x,z,deg);BARE.push([K,-L/2-1,L/2+1,-2,2]);near(K,0,0,8,()=>{
 let c=[[-1,-1],[-1,1],[1,-1],[1,1]].map(([a,b])=>K.level(a*L/2,b*w/2)),lo=min(...c)-.3,y=max(...c)*.4+min(...c)*.6+2.21-edge,on=(d,o,y0,h,a,b,col,type=8)=>slab(K,'trim',d,o,y0,h,a,b,col,type)
 slab(K,'trim',0,0,lo,y-lo,L,w,0xb8ae9b,18);on(0,0,y,.16,L+.3,w+.3,CONCRETE);for(let s of [-1,1]){on(0,s*(w/2+.05),y+.16,edge,L+.3,.2,0x9f9b90);on(s*(L/2+.05),0,y+.16,edge,.2,w+.3,0x9f9b90)}if(edge<.3)on(0,0,y+.16,.14,.2,w,0x9f9b90)
 for(let i=0;i<n*2;i++){let d=((i+.5)/(n*2)-.5)*L,b=y-1.95;on(d,to*w/2,b,1.55,1.05,.04,BRICKED,18);on(d,to*(w/2+.02),b+1.55,.14,1.3,.08,COPE)}
 let paint=[0x4a7d99,0xb25a49,0x5b5470,0x6e9a5a];for(let i=0;i<5;i++)on((hash(i,x)-.5)*L*.8,to*(w/2+.031),y-1.7+.3*hash(x,i),.35+.5*hash(i,z),.16,.01,paint[i%4],13)
 furniture.push([...K.at(-L/2+w/2,0),...K.at(L/2-w/2,0),w/2,false])})}

// ---------------------------------------------------------------- the path up the hill
{const K=frame(...AXIS[0],194.6) // d uphill. Pictures laid in flagstones: a fort with five points, and a lion
 const sheet=(pts,col,h)=>{let p=pts.map(([d,o])=>{let [x,z]=K.at(d,o);return [x,gnd(x,z)+h,z]});M.level(0);M.face('trim',p,[0,1,0],col,18)}
 near(K,12,0,5,()=>{let r=(i,k)=>[12+k*cos(i*PI/5),k*sin(i*PI/5)];for(let i=0;i<10;i+=2){sheet([[12,0],r(i-1,.95),r(i,2.1),r(i+1,.95)],i%4?0xb8a489:0xa8957c,.07)}sheet(Array.from({length:10},(_,i)=>[12+.5*cos(i*PI/5),.5*sin(i*PI/5)]),0x857a6c,.085)})
 near(K,4,0,4,()=>{let c=0xc0a474;sheet([[3.1,-.8],[3.8,-.85],[3.8,.45],[3.1,.45]],c,.07);sheet([[3.6,.35],[4.6,.4],[4.7,1],[3.9,1.1],[3.5,.8]],0x9c7d52,.08);for(let o of [-.75,-.3,.15,.35])sheet([[2.5,o],[3.15,o],[3.15,o+.17],[2.5,o+.17]],c,.075);sheet([[3.7,-.85],[4.3,-1.12],[4.35,-1],[3.8,-.7]],c,.075)})
 for(let [x,z,s] of [[6883.6,5107.4,1.5],[6853,5104.5,1.3]])near(MAP,x,z,3,()=>boulder(x,z,s,s*.6))}

// ---------------------------------------------------------------- what is left of the aviaries and the round hut
// North of the den only foundations, fallen posts and heaps of stone remain. Where they lie is as in the picture, how high they stand is an estimate
const HEAP=[[6794.2,5000.8],[6799.8,5001.2],[6801.5,5004],[6805,5006.6],[6806.4,5009],[6803,5010.4],[6798,5010.4],[6792.4,5008]],YARD=[[6699.2,5081.6],[6703,5080.8],[6703.4,5086],[6699.4,5086.6]],SCREE=[[6700,5066.4],[6706,5066.6],[6707,5069],[6703,5070.4],[6700.4,5069.4]],HUT=[6829,5011]
const ragged=(surface,p,m=1)=>{let [a,b,c,e]=boxOf(p);for(let x=a;x<b;x+=m)for(let z=c;z<e;z+=m)if(inside(p,x+m/2,z+m/2))lay(MAP,surface,[[x,z],[x+m,z],[x+m,z+m],[x,z+m]])}
ragged(EARTH,HEAP);ragged(EARTH,SCREE);for(let p of [[[6783,5000.2],[6786.4,5000.4],[6785.6,5005],[6783.6,5005.4]],[[6788.2,5001.6],[6790,5000.1],[6792,5000.1],[6789.4,5002]],[[6786.2,5004],[6787.6,5002.6],[6788.2,5003],[6786.8,5004.6]]])ragged(TAR,p,.8)
// the paddock west of the den: the track along its fence and the footpath past it. The fence itself runs on under trees where no picture shows it, so it is left out
// Both take the place of the paved ways the map has here, which are really bare earth, and so does the way to the aviaries
const TRACK=[[6791.6,5000.5],[6779.5,5012.7],[6776.3,5020.9],[6769.8,5037],[6763.2,5059.3],[6755.9,5081.5],[6752.2,5092.8]],TRAIL=[[6708,5031.9],[6713.5,5034.9],[6721.7,5038.6],[6721.2,5045.2],[6727.7,5059],[6734.9,5072.7],[6743.3,5083.6],[6749.5,5092.5],[6748.8,5106.9],[6746.4,5119.7],[6742.8,5132.1]]
path(MAP,WILD,4,TRACK);path(MAP,WILD,3.6,TRAIL);path(MAP,WILD,3.6,[[6843.5,5057.7],[6852.3,5049.3],[6860.4,5040.6]])
for(let o of [-.75,.75])path(MAP,EARTH,.55,TRACK.slice(2).map(([x,z])=>[x+o,z]))
path(MAP,EARTH,1.1,TRAIL);tar(1.7,[6838.6,5059],[6859.5,5041])
// loose stones and bits of concrete strewn over a patch
const strewn=(p,n)=>{let [a,b,c,e]=boxOf(p);for(let i=0;i<n;i++){let x=mix(a,b,hash(i,a)),z=mix(c,e,hash(c,i));if(!inside(p,x,z))continue;let t=hash(x,z)*PI,l=.3+.8*hash(z,i)**2;block(store('trim',x,z),x,z,gnd(x,z)-.12,.2+.22*hash(i,x),l,.2+.3*hash(i,z),cos(t),sin(t),C3([0xb9ab9c,0xa99a8b,0xc9c2b6,0x9c7f6c][i%4]),i%3?18:8,.3)}}
const beam=(x0,z0,x1,z1,w=.3,h=.25,col=0xc4bdb0)=>{let l=far([x0,z0],[x1,z1]),n=Math.ceil(l/2.5),u=(x1-x0)/l,v=(z1-z0)/l;for(let k=0;k<n;k++){let x=mix(x0,x1,(k+.5)/n),z=mix(z0,z1,(k+.5)/n);block(store('trim',x,z),x,z,gnd(x,z)-.35,.35+h,l/n+.01,w,v,-u,C3(col),8,.3)}}
const stump=h=>(x,z)=>gnd(x,z)+h*(.75+.4*hash(Math.round(x),Math.round(z))),under=(x,z)=>gnd(x,z)-.4,split=(a,b,n)=>Array.from({length:n+1},(_,i)=>[mix(a[0],b[0],i/n),mix(a[1],b[1],i/n)])
near(MAP,6799,5005,12,()=>{
 wall(split([6795.8,4998.4],[6791.3,5008],6),.3,under,stump(.7));beam(6795.8,4998.4,6798.9,4998.4);beam(6797.6,4997.5,6798.8,4998);beam(6792.3,5008.8,6796.7,5010.5);strewn(HEAP,170)
 wall([[6806.6,5005.2],[6807.7,5005.9],[6808.2,5006.9],[6807.8,5008]],.25,under,stump(.45));boulder(6804.5,5011,2.2,.9,0xc9c3b8);boulder(6804.1,5013.2,2.1,.8,0xc9c3b8);beam(6800.1,5014.8,6800.7,5016,.5,.3);beam(6795.2,4994.8,6796.1,4996.1,.2,.15)})
near(MAP,6852,5038,16,()=>{
 wall(split([6856.9,5022.8],[6850.7,5039.8],8),.6,under,stump(.45),0xb9ae9d);wall(split([6839.1,5048.4],[6842.7,5053.5],3),.45,under,stump(.4),0xb9ae9d)
 beam(6853.5,5037.7,6858.6,5036.4);beam(6853.2,5040.7,6858.3,5040.8,.35);beam(6861.2,5040.9,6868,5041.3,.35);beam(6857.7,5038.4,6860,5038.8,.4);beam(6857.2,5019.9,6856.2,5022.4,.2,.15)
 for(let q of [[6849.9,5035.8,6851.6,5037.2],[6847.4,5040.6,6850.2,5038.9],[6846,5042,6849.4,5040.2],[6841.2,5049.9,6844,5051.4],[6841.8,5051.2,6843.2,5049.2],[6844,5051.8,6842.9,5049.9]])beam(...q,.12,.12,0xa89f92)}) // posts that have fallen over
near(MAP,...HUT,5,()=>{let ring=(a,b,r)=>Array.from({length:9},(_,i)=>{let t=mix(a,b,i/8);return [HUT[0]+r*cos(t),HUT[1]+r*sin(t)]})
 wall(ring(.72,2.75,3.7),.4,under,stump(.55),0xb5b0a6);wall(ring(2.95,4.15,3.7),.4,under,stump(.8),0xb5b0a6);strewn(ring(0,5.5,3.2),26);for(let i=0;i<9;i++){let a=4.3+i*.33,q=3.4+hash(i,1);clump(HUT[0]+q*cos(a),HUT[1]+q*sin(a),.45,1.7,1.2,IVY[i%3])}for(let [x,z,s] of [[6828.6,5010.4,1.5],[6829.8,5012,1.2]])clump(x,z,s*.35,s,s*.8,0x9aa352)
 strewn([[6822.5,5018.5],[6826.5,5019.6],[6826.5,5020.8],[6823,5020.2]],14)})
near(MAP,6702,5077,12,()=>{let g=max(...YARD.map(q=>gnd(...q)))+.05;M.level(0);M.face('trim',YARD.map(q=>C(q,g)),[0,1,0],0x8f8d86,8);YARD.forEach((q,i)=>{let n=YARD[(i+1)%4],c=P.middle(YARD);M.face('trim',[C(q,g-1.3),C(n,g-1.3),C(n,g),C(q,g)],[(q[0]+n[0])/2-c[0],0,(q[1]+n[1])/2-c[1]],0x9a968c,8)})
 strewn([[6702.4,5078],[6704.4,5079],[6705,5086],[6702.6,5086]],60);strewn(SCREE,45);for(let q of [[6698.4,5068.6,6699.8,5071],[6699.6,5068.4,6699.4,5071],[6698,5070,6700.2,5069.2]])beam(...q,.13,.14,0xb3aa9c)})

// ---------------------------------------------------------------- into the squares
const bare=[PIT,[...N_IN,...N_OUT.toReversed()],[...S_IN,...S_OUT.toReversed()],[[-1,-1],[FACE,-1],[FACE,LONG+1],[-1,LONG+1]].map(q=>A.at(...q)),WAYIN,FLIGHT,[[-18.5,-5],[18.5,-5],[18.5,5],[-18.5,5]].map(q=>W.at(...q)),
 HEAP,YARD,SCREE,[[6790.5,4998],[6800,4997],[6809,5005],[6806,5014],[6791,5010]],[[6850,5040],[6856,5021],[6869,5040],[6869,5042],[6852,5042]],[[6838,5048],[6844,5048],[6844,5054]],[[6825,5007],[6833,5007],[6833,5015],[6825,5015]]]
const WAYS=LAID.filter(([s])=>s===TAR||s===14).map(([,p])=>p),around=p=>{let c=P.middle(p);return p.map(([x,z])=>{let l=far(c,[x,z])||1;return [x+(x-c[0])/l*.9,z+(z-c[1])/l*.9]})},CLEAR=[...bare,...WAYS].map(around).map(p=>[p,boxOf(p)])
const open=([x,z])=>P.free(x,z,.5)&&!CLEAR.some(([p,b])=>x>b[0]&&x<b[1]&&z>b[2]&&z<b[3]&&inside(p,x,z))
const GONE=[[6766,5060,6815,5110],[6860,5078,6912,5146]] // the buildings the map has here
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='south'||i!==13||j!==10||data.zoo)return;data.zoo=true
 data.B=data.B.filter(b=>{let [x,z]=P.middle(b[2]);return !GONE.some(([a,c,u,v])=>x>a&&x<u&&z>c&&z<v)})
 for(let k of ['trees','woods','things','walls'])if(data[k])data[k]=data[k].filter(open)
 deliver(data,6500,5000)})
}
