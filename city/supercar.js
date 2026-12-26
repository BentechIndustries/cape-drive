'use strict'
// The supercar: one in the whole of Cape Town, on Strathmore Road in Camps Bay, and faster than the player's own car on nitro.
// Its size, shape and doors follow a Lamborghini Revuelto, without the badge and the name.
CITY.supercar=(()=>{
const {sin,cos,PI,hypot}=Math
// ---------------------------------------------------------------- the shape
// In metres: x to the right, y up, nose at -z. The body is drawn as sheets, each through a few lines that run along the car from
// nose to tail. Lines that two sheets share are one and the same, so that the sheets meet, with an edge between them where
// they meet at an angle.
const FRONT=-1.3635,REAR=1.4155,R1=.347,R2=.37 // the axles and the wheels: those at the back are larger
const arch=(z,y,r,x,...angles)=>angles.map(t=>[x,y+r*sin(t/180*PI),z-r*cos(t/180*PI)])
const LINES={
 // across the bonnet from the middle: the middle, the fold, the valley and the ridge of the wing. The ridge goes on as the foot of
 // the side window, and then as the outer foot of the buttress
 mid:[[0,.548,-2.452],[0,.606,-2.2],[0,.686,-1.82],[0,.736,-1.55],[0,.765,-1.39],[0,.792,-1.23],[0,.815,-1.065]],
 fold:[[.17,.552,-2.436],[.245,.612,-2.19],[.365,.694,-1.81],[.44,.742,-1.54],[.485,.772,-1.385],[.53,.8,-1.22],[.585,.826,-1.035]],
 valley:[[.3,.546,-2.405],[.385,.598,-2.17],[.515,.672,-1.8],[.58,.728,-1.52],[.605,.757,-1.37],[.635,.785,-1.2],[.675,.812,-.985]],
 ridge:[[.44,.545,-2.36],[.6,.606,-2.11],[.735,.712,-1.76],[.785,.775,-1.5],[.8,.795,-1.3635],[.8,.803,-1.22],[.775,.805,-1],[.765,.8,-.82],[.8,.812,-.45],[.812,.842,-.05],[.803,.868,.22],[.778,.895,.46],
  [.74,.915,.72],[.7,.926,1],[.678,.931,1.2],[.665,.933,1.4155],[.658,.932,1.65],[.654,.931,1.9],[.65,.934,2.15],[.645,.95,2.4]],
 shoulder:[[.66,.535,-2.25],[.845,.6,-1.98],[.945,.69,-1.7],[.982,.752,-1.5],[.99,.768,-1.3635],[.985,.766,-1.22],[.968,.757,-.98],[.95,.76,-.8],[.928,.782,-.45],[.922,.812,-.05],[.926,.838,.22],[.942,.866,.46],
  [.968,.893,.72],[.99,.915,1],[1.002,.932,1.2],[1.005,.942,1.4155],[.996,.944,1.65],[.975,.94,1.9],[.94,.934,2.15],[.905,.928,2.36]],
 // the round of the back wing, between those two
 haunch:[[.862,.888,.46],[.86,.916,.72],[.856,.94,1],[.854,.955,1.2],[.85,.962,1.4155],[.843,.961,1.65],[.832,.954,1.9],[.815,.946,2.15],[.79,.941,2.385]],
 // down the side from there: the edge over the hollow of the door, the hollow, the edge under it, and where the paint ends
 edge:[[.993,.7,-.955],[.985,.705,-.8],[.978,.724,-.45],[.982,.75,-.05],[.99,.772,.2],[1,.797,.435],[1.008,.815,.68],[1.013,.8,.93]],
 hollow:[[.975,.53,-.945],[.945,.53,-.81],[.905,.535,-.45],[.872,.55,-.05],[.85,.565,.17],[.835,.585,.37]],
 blade:[[.985,.36,-.945],[.985,.355,-.79],[.992,.345,-.45],[1,.345,-.05],[1.004,.352,.15],[1.006,.368,.31],[1.008,.47,.52],[1.011,.62,.72],[1.0122,.69,.798],[1.0128,.748,.868],[1.013,.8,.93]],
 sill:[[.965,.235,-.95],[.968,.235,-.76],[.978,.235,-.45],[.984,.235,-.05],[.988,.237,.13],[.99,.242,.27],[.996,.25,.62],[1.003,.262,1.0117,1],...arch(REAR,R2,.418,1.009,8,24),[1.014,.6387,1.0953]],
 skirt:[[.93,.12,-.95],[.935,.12,-.76],[.945,.12,-.45],[.955,.12,-.05],[.96,.12,.13],[.965,.12,.27],[.975,.125,.62],[.985,.13,1.012]],
 // the windscreen, bottom and top, then the roof from the middle to its edge, and the top of the side window. That edge goes on as the ridge of the buttress
 screen:[[0,.812,-1.045],[.22,.815,-1.035],[.42,.819,-1.005],[.59,.821,-.955],[.68,.815,-.9]],
 header:[[0,1.128,-.205],[.17,1.127,-.2],[.32,1.118,-.188],[.41,1.105,-.172],[.455,1.092,-.155]],
 spine:[[0,1.128,-.205],[0,1.143,-.05],[0,1.146,.13],[0,1.137,.32],[0,1.115,.53]],
 bubble:[[.17,1.127,-.2],[.175,1.15,-.045],[.178,1.158,.13],[.174,1.149,.32],[.168,1.127,.53]],
 slope:[[.32,1.118,-.188],[.345,1.139,-.035],[.352,1.146,.13],[.347,1.133,.31],[.338,1.106,.51]],
 rail:[[.455,1.092,-.155],[.47,1.108,-.01],[.472,1.112,.14],[.47,1.098,.3],[.46,1.07,.48],[.478,1.05,.72],[.492,1.03,1],[.502,1.015,1.2],[.512,1.001,1.4155],[.524,.986,1.65],[.538,.972,1.9],[.552,.96,2.15],[.565,.955,2.41]],
 window:[[.735,.812,-.845],[.61,.955,-.48],[.497,1.08,-.11],[.494,1.093,.16],[.497,1.05,.47]],
 // the front, from the middle outwards: the edge of the bonnet, the band under it, the splitter
 lip:[[0,.548,-2.452],[.17,.552,-2.436,1],[.3,.546,-2.405,1],[.44,.545,-2.36,1],[.66,.535,-2.25]],
 band:[[0,.49,-2.468],[.17,.494,-2.45],[.3,.5,-2.414],[.44,.5,-2.365],[.66,.487,-2.256],[.888,.53,-1.968]],
 split:[[0,.14,-2.42],[.17,.14,-2.415],[.3,.14,-2.4],[.44,.14,-2.37],[.66,.14,-2.27],[.95,.15,-1.92]]}
// the wheel arches, from front to back
const archF=arch(FRONT,R1,.388,.992,18,45,70,90,110,135),archR=arch(REAR,R2,.418,1.014,40,65,90,115,145)
// side, belt and cowl are about the cabin, for whoever places a seat, a steering wheel or a camera in it. only: there are never
// more than so many of them, and colour is what it is painted. The rest is for dents, see DENTS_V in index.html. They end under
// sill. lamps: where those in front and behind are hit, and mirror: beyond which x, near which z and above which y there is only that
const shape={only:4,colour:0xe2570f,half:[1.02,2.47],axles:[FRONT,REAR],wheel:R1,wheel2:R2,belt:.675,cowl:-.905,sill:.8,lamps:[[.67,.51,-2.155],[.627,.65,2.338]],mirror:[.94,-.66,.8],flare:0,side:[[.12,.9],[.9,.905]],rail:[[-.2,1.093],[.14,1.146],[.5,1.09]],crown:.012,top:[-.2,.5],roofW:.47,posts:[[.46,.46]],spokes:5}

// ---------------------------------------------------------------- sheets
// A smooth line through some points. A point with a 1 at the end is a corner.
function smooth(points){
 let D=points.slice(1).map((b,i)=>hypot(...[0,1,2].map(k=>b[k]-points[i][k]))||1e-6),S9=D.map((d,i)=>[0,1,2].map(k=>(points[i+1][k]-points[i][k])/d)),last=points.length-1
 let inner=i=>[0,1,2].map(k=>(S9[i-1][k]*D[i]+S9[i][k]*D[i-1])/(D[i-1]+D[i])),free=i=>i===0||i===last||points[i][3]
 let slope=(i,seg)=>{if(!free(i))return inner(i);let j=i===seg?i+1:i-1;if(free(j))return S9[seg];let m=inner(j);return [0,1,2].map(k=>1.5*S9[seg][k]-.5*m[k])}
 return u=>{let i=clamp(Math.floor(u),0,last-1),t=u-i,d=D[i],a=slope(i,i),b=slope(i+1,i),A=2*t**3-3*t*t+1,B=t**3-2*t*t+t,C=-2*t**3+3*t*t,E=t**3-t*t;return [0,1,2].map(k=>A*points[i][k]+B*d*a[k]+C*points[i+1][k]+E*d*b[k])}}
// Collects the sheets of one model, so that their normals can be evened out where they meet. The model is the whole car, or the
// car with the doors on some sides taken out (open), or one door alone (door). Side 1 is the left and -1 the right
function shop(level,{open=[],door}={}){
 let k=kit(),sheets=[],fine=level===2,steps=[1,2,4][level],across=[1,2,4][level],shut=door?[door]:[1,-1].filter(s=>!open.includes(s)),sides=door?[]:[1,-1]
 // what is made inside f is drawn on these sides only
 let only=(list,f)=>{let was=sides;sides=list;f();sides=was}
 let put=(name,color,p,n,index,both=true,on=sides)=>{for(let s of both?on:on.slice(0,1))if(both&&s>0)k.add(name,color,p.map(q=>[-q[0],q[1],q[2]]),n.map(q=>[-q[0],q[1],q[2]]),index);else k.add(name,color,p,n,index)}
 // rows: lines, or [line, first point, last point]; the sheet is smooth from the first to the last of them. start and end: the line
 // that the sheet follows across its first or last points, where another sheet joins it, from the next point on
 let along=q=>{let [l,a,b]=typeof q[1]==='number'?[LINES[q[0]]||q[0],q[1],q[2]]:[q,0,q.length-1],f=smooth(l);return [t=>f(a+t*(b-a)),b-a]}
 let sheet=(name,color,rows,{both=true,from,flip,cuts=across,start,end}={})=>{
  let F=rows.map(along),n=F[0][1],m=rows.length-1
  // the same points on every sheet between two points of a line, so that they fit together. Close to the car also a little beside each
  let near=(count,total)=>{let l=[];for(let i=0;i<total;i++)for(let q=0;q<count;q++){l.push(i+q/count);if(fine&&!q)l.push(i+.018);if(fine&&q===count-1)l.push(i+.982)}return [...l,total]}
  let us=near(steps,n),vs=near(m===1&&!fine?1:cuts,m),P=us.map(u=>{let c=smooth(F.map(([f])=>f(u/n)));return vs.map(v=>c(v))})
  for(let [q,i] of [[start,0],[end,us.length-1]])if(q){let [f]=along(q),off=vs.map((v,j)=>f(v/m).map((c,k)=>c-P[i][j][k]));P=P.map((r,h)=>{let w=1-Math.abs(us[h]-us[i]);return w>0?r.map((p,j)=>p.map((c,k)=>c+off[j][k]*w*w*(3-2*w))):r})}
  let at=(i,j)=>P[clamp(i,0,us.length-1)][clamp(j,0,vs.length-1)],vote=0
  let N=us.map((_,i)=>vs.map((_,j)=>{for(let w=1;w<4;w++){let a=at(i+w,j),b=at(i-w,j),c=at(i,j+w),d=at(i,j-w),f=cross(a.map((q,k)=>q-b[k]),c.map((q,k)=>q-d[k]));if(hypot(...f)>1e-9)return unit(f)}return [0,1,0]}))
  P.forEach((r,i)=>r.forEach((q,j)=>{let c=from||[0,.4,clamp(q[2],-1.3,1.3)];vote+=N[i][j].reduce((s,v,k)=>s+v*(q[k]-c[k]),0)}))
  if(vote<0!==!!flip)N=N.map(r=>r.map(q=>q.map(v=>-v)))
  let s={name,color,P,N,both,on:sides,into:new Map(),us,vs,at:(u,v)=>{let e=.02,f=(u,v)=>smooth(F.map(([f])=>f(clamp(u,0,n)/n)))(clamp(v,0,m)),p=f(u,v),a=f(u+e,v),b=f(u-e,v),c=f(u,v+e),d=f(u,v-e),q=unit(cross(a.map((w,k)=>w-b[k]),c.map((w,k)=>w-d[k])));if(q.reduce((s,w,k)=>s+w*N[Math.round(clamp(u/n,0,1)*(us.length-1))][Math.round(clamp(v/m,0,1)*(vs.length-1))][k],0)<0)q=q.map(w=>-w);return {p,n:q}}}
  sheets.push(s);return s}
 let done=0,finish=()=>{
  // the same point on two sheets gets one normal between them. Near by, an edge that is sharper than that stays an edge a few
  // millimetres wide, which catches the light; further off it is simply sharp
  let spots=new Map(),key=p=>p.map(v=>Math.round(v*2500+.137)).join()
  let fresh=sheets.slice(done);done=sheets.length
  for(let s of fresh)s.P.forEach((r,i)=>r.forEach((p,j)=>{if(i&&j&&i<s.P.length-1&&j<r.length-1)return;let q=key(p),l=spots.get(q);if(!l)spots.set(q,l=[]);l.push([s,i,j,s.N[i][j]])}))
  for(let l of spots.values())for(let [s,i,j,n] of l){let sum=[0,0,0],all=[0,0,0];for(let [,,,m] of l){let c=n[0]*m[0]+n[1]*m[1]+n[2]*m[2];if(c>-.2)all=all.map((v,k)=>v+m[k]);if(c>(fine?-.2:.85))sum=sum.map((v,k)=>v+m[k])}
   if(s.both&&Math.abs(s.P[i][j][0])<1e-4)sum[0]=all[0]=0;s.N[i][j]=unit(sum);s.into.set(i+','+j,unit(all))}
  for(let {name,color,P,N,both,on} of fresh){
   let w=P[0].length,p=P.flat(),n=N.flat(),index=[];for(let i=1;i<P.length;i++)for(let j=1;j<w;j++){let a=i*w+j;index.push(a,a-1,a-w,a-1,a-w-1,a-w)}
   put(name,color,p,n,index,both,on)}}
 // the points along one edge of a sheet, with the normals between it and what meets it there: 0 and 1 are its first and last points, 2 and 3 its first and last line
 let border=(s,e)=>{let h=s.P.length-1,w=s.P[0].length-1;return (e<2?s.P[0].map((_,j)=>[e*h,j]):s.P.map((_,i)=>[i,(e-2)*w])).map(([i,j])=>({p:s.P[i][j],n:s.into.get(i+','+j)}))}
 // a net through rows of points, which faces the way of 'to'
 let net=(name,color,rows,to)=>{let p=rows.flat(),w=rows[0].length,N=p.map(()=>[0,0,0]),index=[]
  for(let i=1;i<rows.length;i++)for(let j=1;j<w;j++){let a=i*w+j;for(let t of [[a,a-1,a-w-1],[a,a-w-1,a-w]]){let f=cross(p[t[1]].map((v,h)=>v-p[t[0]][h]),p[t[2]].map((v,h)=>v-p[t[0]][h])),l=f[0]*to[0]+f[1]*to[1]+f[2]*to[2]<0?-1:1;for(let q of t)for(let h=0;h<3;h++)N[q][h]+=f[h]*l;index.push(...t)}}
  put(name,color,p,N.map(n=>hypot(...n)?unit(n):to),index)}
 // something flat laid on a sheet: its corners as [u, v] on the sheet, in order round it
 let inlay=(name,color,s,c,lift,n=6)=>{let P=[],N=[],index=[],m=fine?n:2;for(let i=0;i<=m;i++)for(let j=0;j<=2;j++){let {p,n}=s.at(...mixed(mixed(c[0],c[1],i/m),mixed(c[3],c[2],i/m),j/2));P.push(p.map((v,q)=>v+n[q]*lift));N.push(n);if(i&&j){let a=i*3+j;index.push(a,a-1,a-3,a-1,a-4,a-3)}}
  put(name,color,P,N,index,s.both)}
 // a flat piece with a thickness: its outline as points in space, and which way it faces
 let plate=(name,color,points,depth,{both=true,side=name,edge=color,back=false}={})=>{
  let m=points.reduce((a,p)=>a.map((v,i)=>v+p[i]/points.length),[0,0,0]),f=unit(points.reduce((a,p,i)=>{let q=points[(i+1)%points.length],c=cross(p.map((v,j)=>v-m[j]),q.map((v,j)=>v-m[j]));return a.map((v,j)=>v+c[j])},[0,0,0])),far=points.map(p=>p.map((v,j)=>v-f[j]*depth)),index=[];for(let i=2;i<points.length;i++)index.push(0,i-1,i)
  put(name,color,points,points.map(()=>f),index,both);if(back)put(name,color,far,far.map(()=>f.map(v=>-v)),index,both)
  if(depth)points.forEach((p,i)=>{let j=(i+1)%points.length,q=points[j],n=unit(cross(q.map((v,h)=>v-p[h]),f));put(side,edge,[p,q,far[j],far[i]],[n,n,n,n],[0,1,2,0,2,3],both)})}
 // a beam from a to b, w wide and d deep, facing f, with its front edges bevelled
 let beam=(name,color,a,b,w,d,f,both=true,w2=w)=>{
  let l=unit(b.map((v,i)=>v-a[i])),s=unit(cross(l,f)),g=unit(cross(s,l)),e=Math.min(w,d)*.25,P=[],N=[],index=[],ring=[[-.5,-1],[-.5,-e/d],[-.5+e/w,0],[.5-e/w,0],[.5,-e/d],[.5,-1],[-.5,-1]]
  for(let i=1;i<ring.length;i++){let [u,v]=[ring[i-1],ring[i]],m=[-(v[1]-u[1])*d,(v[0]-u[0])*w],h=hypot(...m),n=s.map((q,j)=>q*m[0]/h+g[j]*m[1]/h),o=P.length
   for(let [p,W9] of [[a,w],[b,w2]])for(let q of [u,v]){P.push(p.map((c,j)=>c+s[j]*q[0]*W9+g[j]*q[1]*d));N.push(n)}
   index.push(o,o+1,o+2,o+1,o+3,o+2)}
  put(name,color,P,N,index,both)}
 // closed rings of points, joined by flat pieces. Faces out from the middle, or in
 let hoop=(name,color,rings,inward=false,both=true)=>{
  for(let i=1;i<rings.length;i++){let a=rings[i-1],b=rings[i],m=[...a,...b].reduce((s,p)=>s.map((v,j)=>v+p[j]/a.length/2),[0,0,0])
   a.forEach((p,j)=>{let q=a[(j+1)%a.length],r=b[(j+1)%a.length],t=b[j],n=unit(cross(q.map((v,h)=>v-p[h]),t.map((v,h)=>v-p[h]))),out=n.reduce((s,v,h)=>s+v*((p[h]+q[h]+r[h]+t[h])/4-m[h]),0);if(Math.abs(out)>1e-6&&out<0!==inward)n=n.map(v=>-v);put(name,color,[p,q,r,t],[n,n,n,n],[0,1,2,0,2,3],both)})}}
 // a thin dark line between two parts of the bodywork
 let gap=(path,w=.0055,lift=.0012)=>{
  path=path.filter((o,i)=>!i||hypot(...o.p.map((v,h)=>v-path[i-1].p[h]))>1e-4);let P=[],N=[],index=[]
  path.forEach((o,i)=>{let a=path[Math.max(0,i-1)].p,b=path[Math.min(path.length-1,i+1)].p,s=unit(cross(unit(b.map((v,h)=>v-a[h])),o.n));for(let d of [-1,1]){P.push(o.p.map((v,h)=>v+s[h]*d*w/2+o.n[h]*lift));N.push(o.n)}if(i){let q=i*2;index.push(q,q+1,q-1,q,q-1,q-2)}})
  if(fine)put('trim',0x08090a,P,N,index)}
 return {k,sheet,finish,only,shut,border,net,gap,inlay,plate,beam,hoop,fine}}

function build(level,{open=[],door}={}){
 let W=0xffffff,INK=0x08090a,CARBON=0x121316,DARK=0x0a0b0c,arches=[],{k,sheet,finish,only,shut,border,net,gap,inlay,plate,beam,hoop,fine}=shop(level,{open,door}),L=LINES
 // --- bonnet and front wings
 let sheet9=(...q)=>{sheet(...q);finish()},lid=[['mid','fold'],['fold','valley']].map(q=>sheet('paint',W,q.map(l=>[l,0,6])));sheet('paint',W,[['valley',0,6],['ridge',0,6]])
 let wing=sheet('paint',W,[['ridge',0,7],['shoulder',0,7]])
 let over=archF.slice(1).map((p,i)=>mixed(p,L.shoulder[i+2],.45)).map(([x,y,z])=>[x+.01,y,z]);arches.push([sheet('paint',W,[['shoulder',2,6],over,archF.slice(1)]),true])
 // the corner in front of the wheel, and the strip behind it
 let cheek=[L.shoulder[1],[.888,.53,-1.968,1],[.908,.47,-1.962],[.924,.38,-1.952],[.936,.27,-1.942],[.944,.17,-1.93]]
 arches.push([sheet('paint',W,[cheek,[L.shoulder[2],over[0],[...archF[1],1],...arch(FRONT,R1,.388,.992,18,0,-26)]],{start:['shoulder',1,2]}),true])
 let front=[L.shoulder[6],L.edge[0],L.hollow[0],L.blade[0],L.sill[0]].map(p=>[...p,1]),back=[archF[5],...arch(FRONT,R1,.388,.985,151,166,180,194)]
 arches.push([sheet('trim',DARK,[[back[4],...arch(FRONT,R1,.388,.965,205,215.8)],[L.sill[0],mixed(L.sill[0],L.skirt[0],.5),L.skirt[0]]]),false],[sheet('paint',W,[front,front.map((p,i)=>i?mixed(p,back[i],.5):over[4]),back]),true])
 // --- the side. The door reaches from the foot of the window down to just above the sill
 let foot9=L.blade.map((p,i)=>mixed(p,L.sill[i],.78)).slice(1,6),panel=[]
 for(let [a,b] of [[0,1],[5,7]]){sheet('paint',W,[['shoulder',6+a,6+b],['edge',a,b]]);if(!a)sheet('paint',W,[['edge',0,1],['hollow',0,1]]);if(!a)sheet('paint',W,[['hollow',0,1],['blade',0,1]])}
 sheet('paint',W,[['blade',0,1],['sill',0,1]]);arches.push([sheet('paint',W,[['blade',5,10],['sill',5,10]]),true]);sheet('paint',W,[foot9,['sill',1,5]])
 only(shut,()=>{for(let [a,b] of [[['ridge',7,11],['shoulder',7,11]],[['shoulder',7,11],['edge',1,5]],[['edge',1,5],['hollow',1,5]],[['hollow',1,5],['blade',1,5]],[['blade',1,5],foot9]])panel.push(sheet('paint',W,[a,b]))})
 sheet('trim',DARK,[['sill',0,7],['skirt',0,7]]);arches.push([sheet('trim',DARK,[[L.sill[7],...arch(REAR,R2,.418,.997,-25),...arch(REAR,R2,.418,.985,-35)],[L.sill[7],mixed(L.sill[7],L.skirt[7],.5),L.skirt[7]]]),false])
 sheet('paint',W,[['ridge',11,19],['haunch',0,8],['shoulder',11,19]],{start:[L.ridge[11],L.shoulder[11]]})
 arches.push([sheet('paint',W,[['shoulder',13,17],[[1.013,.8,.93],[1.018,.845,1.2],[1.02,.868,1.4155],[1.014,.85,1.66],[1,.8,1.92]],archR],{start:[L.shoulder[13],[1.013,.8,.93,1],archR[0]]}),true])
 // --- the cabin
 let glass=level>1?'glass':'pane',TINT=level>1?0x0d1413:0x12181b,middle=(a,b,out)=>a.map((p,i)=>mixed(p,b[i],.5).map((v,j)=>v+out[j]))
 sheet('trim',INK,[[[0,.8,-1.06],[.585,.81,-1.03,1],[.675,.797,-.98,1],[.79,.784,-.99,1],[.785,.782,-.81]],[[0,.803,-1.03],[.42,.809,-.99,1],[.68,.803,-.89,1],[.735,.8,-.84,1],[.785,.782,-.81]]],{from:[0,0,-1]})
 let panes=(...q)=>{sheet(glass,TINT,...q);if(level<2)sheet(glass,TINT,...q,{flip:true})} // far away every face shows from one side only
 panes([L.screen,middle(L.screen,L.header,[0,.022,-.018]),L.header])
 sheet('gloss',INK,[[L.screen[4],mixed(L.screen[4],L.header[4],.5).map((v,j)=>v+[.004,.022,-.018][j]),L.header[4]],[L.window[0],L.window[1],L.window[2]]])
 only(shut,()=>panes([['ridge',7,11],middle(L.ridge.slice(7,12),L.window,[.024,.012,0]),L.window]))
 sheet('gloss',CARBON,['spine','bubble','slope','rail'].map(l=>[l,0,4]),{from:[0,.6,.1]})
 sheet('paint',W,[['rail',0,4],L.window.slice(2).length===3?[L.window[2],mixed(L.window[2],L.window[3],.5),L.window[3],mixed(L.window[3],L.window[4],.5),L.window[4]]:L.window])
 // --- the front
 sheet('paint',W,[L.lip,['band',0,4]]);sheet('paint',W,[['shoulder',0,1],['band',4,5]])
 // the dark openings under it, with the painted beak between them, the splitter and the lights
 let into=L.band.map(([x,y,z],i)=>[x*.985,y-.012,z+.03]),deep=[[0,.31,-2.33],[.17,.31,-2.32],[.3,.31,-2.29],[.44,.31,-2.24],[.66,.31,-2.13],[.905,.31,-1.9]],foot=L.split.map(([x,y,z])=>[x,y,z+.03])
 sheet('gloss',INK,[L.band,into]);sheet('trim',INK,[into,deep,foot],{from:[0,.3,-1.4]});sheet('trim',INK,[[cheek,1,5],[into[5],deep[5],foot[5]]],{from:[2,.4,-1.9]})
 sheet('trim',DARK,[L.split,foot],{from:[0,-1,-2.3]});sheet('trim',DARK,[L.split,L.split.map(([x,y,z])=>[x,y-.03,z])])
 {let beak=[[[0,.49,-2.468],[.17,.494,-2.45],[.235,.497,-2.433]],[[0,.4,-2.455],[.13,.402,-2.44],[.185,.405,-2.425]],[[0,.3,-2.425],[.09,.3,-2.415],[.13,.3,-2.405]]];sheet('paint',W,beak);sheet('gloss',INK,[beak.map(r=>r[2]),beak.map(r=>[r[2][0]-.02,r[2][1],r[2][2]+.13])])}
 // --- the back: the edge of the tail, what is under it, and the corners
 let corner=[[.905,.928,2.36],[.955,.81,2.315],[.965,.68,2.29],[.955,.55,2.31],[.925,.42,2.36]]
 let tail=[[0,.972,2.43],[.3,.971,2.425],[.503,.957,2.41,1],[.565,.955,2.41,1],[.645,.95,2.4,1],[.79,.941,2.385],[.905,.928,2.36]],under=tail.map(([x,y,z,c],i)=>i<6?[x*.99,y-.05,z-.015,c]:smooth(corner)(.42)),recess=tail.map(([x,y,z],i)=>[x*.97,.88,z-.1]),low=[[0,.56,2.3],[.3,.56,2.3],[.503,.56,2.29],[.565,.56,2.29],[.645,.56,2.28],[.79,.56,2.265],[.93,.56,2.25]]
 sheet('paint',W,[tail,under]);sheet('trim',INK,[under,recess],{from:[0,1.5,2.4]});sheet('trim',INK,[recess,low],{from:[0,.7,1]});sheet('trim',INK,[[corner,.42,3],[recess[6],low[6]]],{from:[2,.7,1.6]})
 let [heel]=arch(REAR,R2,.418,1.005,174);arches.push([sheet('paint',W,[[L.shoulder[17],[1,.8,1.92],[...archR[4],1],...arch(REAR,R2,.418,1.005,160),heel],[L.shoulder[18],[.985,.805,2.13],[.995,.67,2.09],[.985,.53,2.09],[.965,.41,2.1]],corner],{start:['shoulder',17,19]}),false])
 // under that the dark side of the diffuser, from the wheel on, and the floor between the two
 let diffuser=[[[0,.575,2.31],[.3,.575,2.31],[.6,.57,2.3],[.93,.575,2.26]],[[0,.55,2.365],[.3,.55,2.365],[.6,.545,2.355],[.92,.55,2.28]],[[0,.4,2.4],[.3,.4,2.4],[.6,.4,2.39],[.905,.415,2.31]],[[0,.12,1.8],[.3,.12,1.8],[.6,.12,1.8],[.66,.2,1.85]]],hem=[...arch(REAR,R2,.418,.955,200),[.93,.3,2.07],diffuser[2][3]]
 arches.push([sheet('trim',DARK,[[heel,...arch(REAR,R2,.418,.985,187),hem[0]],[[.965,.41,2.1],[.95,.355,2.085],hem[1]],[corner[4],[.917,.418,2.335],hem[2]]]),false]);sheet('trim',DARK,[hem,[diffuser.map(r=>r[3]),3,2]])
 sheet('paint',W,[[[.955,.55,2.31],[.84,.556,2.372],[.68,.535,2.396],[.585,.505,2.4]],[[.95,.48,2.35],[.84,.49,2.405],[.68,.5,2.41],[.585,.502,2.402]],[[.925,.42,2.36],[.82,.43,2.398],[.68,.47,2.4],[.585,.498,2.4]]],{start:[corner,3,4]})
 // --- behind the cabin: the buttresses, the dark intakes beside the windows, and the engine between them
 let crest=L.rail.slice(4).map(([x,y,z],i)=>[x-.062,y+.002,z]),wall=crest.map(([x,y,z],i)=>[x-.012,Math.min(y-.05,[.99,.96,.92,.9,.88,.86,.86,.9,.9][i]),Math.min(z,2.36)])
 sheet('gloss',INK,[['rail',4,6],['ridge',11,13]],{start:[L.rail[4],[...L.window[4],1],middle(L.ridge.slice(11,12),L.window.slice(4),[.024,.012,0])[0],L.ridge[11]]});sheet('paint',W,[['rail',6,12],['ridge',13,19]]);sheet('paint',W,[['rail',4,12],crest]);sheet('trim',INK,[crest,wall],{from:[.6,.5,1.2]})
 sheet('gloss',CARBON,[[[0,1.115,.53],[.168,1.127,.53],[.338,1.106,.51],[.46,1.07,.48]],[[0,1.1,.534],[.168,1.11,.534],[.335,1.09,.514],[.398,1.071,.482]],[[0,.98,.6],[.168,.98,.6],[.33,.98,.58],[.386,.99,.52]]])
 sheet('trim',INK,[wall,wall.map(([x,y,z])=>[0,y-.01,z])],{from:[0,.4,1.2]})
 sheet('paint',W,[[[0,.93,1.93],[.3,.934,1.93],[.476,.974,1.9]],[[0,.937,2.1],[.3,.94,2.1],[.488,.963,2.1]]],{end:[crest,6,6.8]})
 sheet('gloss',CARBON,[[[0,.952,2.11],[.3,.954,2.11],[.488,.966,2.11]],[[0,.95,2.24],[.3,.951,2.24],[.495,.962,2.24]],tail.slice(0,3)],{end:[crest,6.84,8]});sheet('trim',INK,[[[0,.952,2.11],[.3,.954,2.11],[.488,.966,2.11]],[[0,.93,2.11],[.3,.93,2.11],[.488,.94,2.11]]],{from:[0,.95,2.3]})
 // --- the opening in the side
 sheet('trim',INK,[['edge',5,7],[[.79,.72,.5],[.75,.7,.7],[.95,.79,.93]],[[.8,.45,.42],[.76,.5,.68],[.95,.78,.93]],['blade',5,10]],{from:[1.3,.6,.6],flip:true,start:[L.edge[5],[.79,.72,.5,1],[.8,.45,.42,1],L.blade[5]]})
 sheet('trim',INK,[[L.edge[5],L.hollow[5],L.blade[5]],[[.79,.72,.5],[.795,.585,.46],[.8,.45,.42]]],{from:[.9,.6,0]})
 finish()
 // --- the gaps round the doors and the front lid
 let way=panel.flatMap(s=>border(s,0)),rear=panel.map(s=>border(s,1)),step=border(panel[4],3)
 if(!door)only(shut,()=>{gap([...way,...step,...[...rear[3],...rear[4]].reverse()]);gap([...rear[0],...rear[1]])})
 gap([...span(0,1,5).map(v=>lid[0].at(1.2,v)),...span(0,1,5).map(v=>lid[1].at(1.2,v)),...span(1.2,5.97,24).map(u=>lid[1].at(u,1))])
 // --- mirrors on their arms, which go up with the doors
 only(shut,()=>{if(level){beam('gloss',CARBON,[.91,.782,-.62],[1.03,.862,-.63],.07,.016,[0,1,.2],true,.05)
  let mirror=[[.955,.858],[1.115,.866],[1.142,.892],[1.122,.93],[.985,.928],[.95,.9]],deep=mirror.map(([x,y])=>[1.045+(x-1.045)*.72,.895+(y-.895)*.6]),ring=(l,z,lean)=>l.map(([x,y])=>[x,y,z+(x-1.045)*lean])
  hoop('paint',W,[ring(mirror,-.6,.16),ring(mirror,-.655,.16),ring(deep,-.725,.16)]);plate('paint',W,ring(deep,-.725,.16).reverse(),0);plate('gloss',INK,ring(mirror,-.6,.16),0);plate('chrome',0x9aa4aa,ring(mirror.map(([x,y])=>[1.045+(x-1.045)*.9,.895+(y-.895)*.82]),-.598,.16),0)}
 else plate('paint',W,[[.955,.86,-.61],[1.135,.86,-.61],[1.135,.93,-.61],[.955,.93,-.61]],.1,{back:true})})
 // --- a door that is up, from behind: its lining, its edges, and what is on it. In the hole it leaves are the edges of the bodywork
 if(door||open.length){
  let at=l=>l.map(o=>o.p),into=(by,most)=>([x,y,z])=>[Math.min(x-by,most),y,z],lining=into(.05,.845),jamb=into(.1,.8),back=at(rear.flat()),TRIM=0x1d1f22
  let lined=()=>{for(let q of panel)net('trim',TRIM,q.P.map(r=>r.map(lining)),[-1,0,0])
   for(let s of door?[door]:shut){let on=(name,c,w,h,d,r,x,y,z,rx=0)=>k.solid(name,c,block3(w,h,d,r),-s*x,y,z,rx)
    on('trim',0x26292d,.075,.055,.6,.02,.8,.585,-.12,-.05);on('cloth',0xb4480f,.012,.022,.78,.004,.842,.655,-.2,-.06);on('chrome',0x9aa0a4,.016,.022,.13,.006,.83,.7,-.5);on('trim',0x101113,.05,.13,.46,.02,.83,.36,-.22);on('trim',0x0c0d0e,.012,.13,.13,.005,.838,.46,-.62)}}
  if(door)only([door],()=>{lined();net('paint',W,[at(way),at(way).map(lining)],[0,0,-1]);net('paint',W,[back,back.map(lining)],[0,0,1]);net('paint',W,[at(step),at(step).map(lining)],[0,-1,0]);let top=at(border(panel[0],2));net('trim',INK,[top,top.map(lining)],[0,1,0])})
  else{only(shut,lined);only(open,()=>{let floor=(y,x)=>([,,z])=>[x,y,z]
   net('paint',W,[at(way),at(way).map(jamb)],[0,0,1]);net('paint',W,[back,back.map(jamb)],[0,0,-1]);net('paint',W,[at(step),at(step).map(jamb)],[0,1,0])
   net('trim',INK,[at(way).map(jamb),at(way).map(([,y])=>[.6,Math.min(y,.72),-1.02])],[-1,0,.3]);net('trim',TRIM,[back.map(jamb),back.map(([,y])=>[.7,y,.56])],[-.3,0,-1]);net('cloth',0x2a2b2e,[at(step).map(jamb),at(step).map(floor(.2,.77))],[-1,0,0])})}}
 if(door)return {bins:k.bins}
 // --- lights in front: three lamps in a dark slit on each wing, and under it a Y lying on its side
 let read=l=>{let f=smooth(l),q=span(0,l.length-1,40).map(f);return x=>{let i=clamp(q.findIndex(p=>p[0]>=x),1,40),[a,b]=[q[i-1],q[i]];return a[2]+(b[2]-a[2])*clamp((x-a[0])/(b[0]-a[0]),0,1)}},ahead=read(L.band),below=read(L.split),at=(x,y,o)=>{let t=clamp((y-.14)/.36,0,1);return [x,y,ahead(x)*t+below(x)*(1-t)+o]}
 let slit=[[.12,.2],[1.3,.42],[1.42,.95],[.5,.95]];inlay('gloss',INK,wing,slit,.003+(2-level)*.004,10)
 if(level)for(let t of [.3,.52,.74]){let a=mixed(slit[0],slit[1],t),b=mixed(slit[3],slit[2],t),c=mixed(slit[0],slit[1],t+.13),d=mixed(slit[3],slit[2],t+.13);inlay('head',0xffffff,wing,[mixed(a,b,.3),mixed(c,d,.3),mixed(c,d,.72),mixed(a,b,.72)],fine?.007:.014,2)}
 let day=(...c)=>plate('drl',0xf4f8ff,c.map(([x,y])=>at(x,y,.002)),level?.03:0,{side:'gloss',edge:INK})
 day([.25,.468],[.545,.442],[.564,.409],[.268,.436]);day([.557,.446],[.81,.492],[.845,.471],[.577,.412]);day([.556,.403],[.582,.405],[.8,.312],[.752,.303])
 if(fine)for(let y of [.2,.255,.31,.365])k.ribbon('trim',0x1c1e21,span(.2,.86,9).map(x=>({p:at(x,y,.1),n:[0,.3,-.95]})),.012)
 if(level)for(let x of [.36,.62])plate('trim',CARBON,[at(x,.47,.06),at(x,.15,.04),at(x,.15,.15),at(x,.47,.15)],.012,{back:true})
 // --- the back: two pipes high in the middle, a Y on each side, the number plate, and the diffuser with its fins
 let hex=(r,z)=>span(0,5,5).map(i=>[.158+r*1.16*cos(i*PI/3),.738+r*sin(i*PI/3),z])
 hoop('alloy',0x5d5a57,[hex(.092,2.3),hex(.092,2.405),hex(.076,2.412)]);hoop('gloss',0x050506,[hex(.076,2.412),hex(.07,2.25)],true);k.solid('cloth',0x040404,new T.CircleGeometry(.09,6),.158,.738,2.27,0,0,0,true)
 let red=(...c)=>plate('tail',0xb0140e,c.reverse().map(([x,y])=>[x,y,2.352-Math.max(0,x-.5)*.09]),level?.03:0,{side:'gloss',edge:INK})
 red([.34,.756],[.558,.756],[.577,.722],[.36,.722]);red([.57,.76],[.825,.85],[.868,.832],[.594,.727]);red([.566,.716],[.597,.72],[.86,.622],[.812,.61])
 sheet9('trim',INK,diffuser)
 if(level){k.solid('trim',INK,new T.BoxGeometry(.5,.125,.02),0,.49,2.39);k.solid('plate',W,new T.PlaneGeometry(.47,.1,8,1),0,.49,2.4015)
  for(let x of [.15,.36,.57])plate('trim',CARBON,[[x,.12,1.85],[x,.125,2.4],[x,.2,2.462],[x,.36,2.448],[x,.4,2.39]],.014,{back:true})}
 // --- the engine under the open sky, between the buttresses
 if(level){
  for(let i of fine?[0,1,2,3,4,5]:[])k.rod('alloy',0x74777a,[[.05,.955-i*.004,.84+i*.13],[.12,.985-i*.004,.84+i*.13],[.19,.94-i*.004,.84+i*.13]],.024,true,6)
  k.solid('gloss',0x17181b,new T.BoxGeometry(.16,.07,.86),0,.955,1.17);k.solid('alloy',0x7d4a22,new T.BoxGeometry(.11,.06,.86),.235,.915,1.17,0,0,-.5,true);k.solid('gloss',0x1b1c1f,new T.BoxGeometry(.05,.02,.8),.243,.95,1.17,0,0,-.5,true)
  beam('gloss',CARBON,[.395,1.03,.72],[-.33,.972,1.72],.05,.03,[0,1,0],true);k.solid('trim',INK,new T.BoxGeometry(.7,.03,.16),0,.935,1.83)}
 // --- seats, dash and steering wheel, seen through the glass. The last two go when the player has a driver's seat in it
 if(level){
  let [X,,]=[.38],lit=c=>new T.Color(c).multiplyScalar(open.length?2.6:1),pad=(c,w,h,d,r,x,y,z,rx=0,name='cloth')=>k.solid(name,lit(c),fine?block3(w,h,d,r):new T.BoxGeometry(w,h,d),x,y,z,rx,0,0,true)
  pad(0x17181b,.48,.1,.52,.045,X,.285,.06,-.13);pad(0x17181b,.48,.62,.11,.05,X,.625,.415,.42);pad(0x1b1c1f,.27,.19,.08,.035,X,.955,.545,.34)
  for(let e of [-1,1]){pad(0x202124,.085,.13,.5,.035,X+e*.215,.33,.05,-.13);pad(0x202124,.085,.5,.13,.04,X+e*.205,.62,.375,.42)}
  if(fine)for(let e of [-.075,.075]){pad(0xb4480f,.014,.44,.012,.004,X+e,.645,.3625,.42);pad(0xb4480f,.014,.012,.42,.004,X+e,.334,.05,-.13)}
  sheet9('cloth',lit(0x0e0f11),[[[0,.17,.6],[.78,.17,.6]],[[0,1.07,.545],[.44,1.05,.52]]],{from:[0,.6,1]})
  k.solid('cloth',lit(0x111214),fine?block3(.24,.3,1.1,.05):new T.BoxGeometry(.24,.3,1.1),0,.32,-.02);k.solid('cloth',lit(0x0b0c0d),new T.BoxGeometry(1.62,.04,1.6),0,.18,-.2)
  k.solid('dash',lit(0x141517),fine?block3(1.38,.2,.46,.07):new T.BoxGeometry(1.38,.2,.46),0,.7,-.72);k.solid('dash',lit(0x0d0e0f),fine?block3(.36,.06,.2,.025):new T.BoxGeometry(.36,.06,.2),X,.815,-.55)
  if(fine){k.solid('helm',0x0c0d0e,new T.TorusGeometry(.17,.0145,8,28),X,.695,-.205,-.42);k.solid('helm',0x0c0d0e,block3(.3,.06,.03,.012),X,.695,-.205,-.42);k.solid('trim',INK,block3(.2,.05,.012,.005),0,1.055,-.2,.35)
   k.rod('trim',INK,[[-.05,.835,-1],[.2,.86,-.93],[.46,.9,-.79]],.006,false,5)}}
 // --- wheel wells and floor
 let round=(a,b,m)=>span(a/180*PI,b/180*PI,m)
 for(let [c,R,r,from,to] of [[FRONT,R1,.385,-26,216],[REAR,R2,.415,-35,200]]){
  k.skin('cloth',0x08090a,(t,x)=>[x,R+r*sin(t),c-r*cos(t)],round(from,to,[4,11,22][level]),[.62,.95],{N:t=>[0,-sin(t),cos(t)],from:[.8,R,c],inward:true});k.solid('cloth',0x08090a,new T.CircleGeometry(r+.015,[14,18,24][level]),.62,R,c,0,PI/2,0,true)}
 // the edges of the arches turn inwards there, so that nothing shows between the bodywork and the wells
 if(level)for(let [q,last] of arches){let [c,R,r]=q.P[0][0][2]<0?[FRONT,R1,.388]:[REAR,R2,.418],far=([,y,z])=>hypot(y-R,z-c),edge=q.P.map(l=>l[last?l.length-1:0]).filter(p=>far(p)<r+.004),m=edge[edge.length>>1]
  net('cloth',0x08090a,[edge,edge.map(p=>{let w=1-.009/far(p);return [p[0]-.07,R+(p[1]-R)*w,c+(p[2]-c)*w]})],[0,R-m[1],c-m[2]])}
 plate('cloth',0x0a0b0c,[[0,.15],[.87,.15],[.88,.36],[.88,.7],[.85,.75],[.74,.785],[0,.79]].map(([x,y])=>[x,y,-.957]),0,{back:true});k.solid('cloth',0x0a0b0c,new T.BoxGeometry(1.2,.07,4.3),0,.15,.02);k.solid('cloth',0x0a0b0c,new T.BoxGeometry(1.86,.07,1.86),0,.155,.03)
 // --- wheels, whose points remember their hub so that the shader can roll them
 let size=()=>Object.fromEntries(Object.entries(k.bins).map(([name,b])=>[name,b.p.length/3])),seg=[10,20,40][level]
 for(let [c,R,w,x,rim,dish] of [[FRONT,R1,.265,.858,.272,.05],[REAR,R2,.335,.846,.295,.1]]){
  let was=size(),h=w/2,turn=(name,color,pts)=>k.solid(name,color,new T.LatheGeometry(pts.map(([r,o])=>new T.Vector2(r,o)),seg),x,R,c,0,0,-PI/2,true),face=h-.018
  turn('tyre',0x131314,level?[[rim,-h+.01],[R*.94,-h],[R-.012,-h+.012],[R,-h+.035],[R,h-.035],[R-.012,h-.012],[R*.94,h],[rim+.004,h-.01]]:[[R,-h],[R,h],[rim,h]])
  if(!level)k.solid('alloy',0x3c3f43,new T.CircleGeometry(rim,10),x+h-.02,R,c,0,PI/2,0,true)
  else{
   turn('alloy',0x34373b,[[rim+.006,h-.008],[rim-.006,h-.012],[rim-.016,h-.05],[rim-.012,-.04]]);turn('trim',0x0b0c0d,[[rim,-.045],[0,-.045]])
   turn('alloy',0x77736e,[[R*.565,-.03],[R*.56,-.012],[.06,-.012]]) // brake disc
   for(let i=0;i<5;i++){let a=i/5*2*PI,at=(r,b,o)=>[x+o,R+r*cos(a+b),c+r*sin(a+b)],hub=face-dish
    k.bins;beam('alloy',0x4a4e53,at(.03,0,hub),at(.135,0,hub+dish*.45),.052,.03,[1,0,0],true,.04)
    for(let e of [-1,1]){beam('alloy',0x4a4e53,at(.12,e*.06,hub+dish*.38),at(rim-.012,e*.36,face-.006),.026,.03,[1,0,0],true,.02);if(fine)beam('alloy',0x4a4e53,at(.19,e*.21,hub+dish*.7),at(rim-.012,e*.12,face-.006),.014,.022,[1,0,0],true)}}
   turn('gloss',0x121316,[[.036,face-dish],[.03,face-dish+.016],[0,face-dish+.018]])}
  for(let [name,b] of Object.entries(k.bins)){b.hub??=[];for(let i=was[name]||0;i<b.p.length/3;i++)b.hub[i]=c}}
 return {bins:k.bins}}
// ---------------------------------------------------------------- its doors, for city/doors.js
// They are hinged in front and go up. Points are [z, y] on the side of the car, as in the plan of any other car
const at9=(l,z)=>{let i=clamp(l.findIndex(p=>p[2]>=z),1,l.length-1),[a,b]=[l[i-1],l[i]],t=clamp((z-a[2])/(b[2]-a[2]||1),0,1);return [a[1]+(b[1]-a[1])*t,a[0]+(b[0]-a[0])*t]}
const HINGE=[.88,.6,-.74],UP=1.2,OUT=.12 // where the hinge is, and how far a door goes up and leans out, in radians
const plan=side=>({d:shape,side,slide:false,belt:.86,z0:-.8,z1:.44,sill:.25,hinge:[-side*HINGE[0],HINGE[2]],foot:()=>.26,
 on:([z,y])=>{let p=['sill','blade','hollow','edge','shoulder','ridge','window'].map(l=>at9(LINES[l],z));return [-side*through(p.sort((a,b)=>a[0]-b[0]))(y),y,z]}})
let part=null
function moved(side,k,to){ // k: how far it is open, from 0 to 1
 let [x,y,z]=HINGE;x*=-side;part??=new T.Matrix4()
 return to.makeTranslation(x,y,z).multiply(part.makeRotationZ(side*OUT*k)).multiply(part.makeRotationX(-UP*k)).multiply(part.makeTranslation(-x,-y,-z))}
// ---------------------------------------------------------------- the driver's seat, for city/garage.js
// What is only there for the player: the dashboard with its screens, and a steering wheel to go where that of the Golf is, with
// the same places for the hands. show() keeps the screen behind the wheel up to date
const SCREEN=[512,192],TOP_REVS=9.2
function cabin(){
 const BLACK=0x17181a,SOFT=0x26282b,GREY=0x43464b,ACCENT=0xb4480f,X=.38
 let k=kit(),door=kit(),into=to=>(c,w,h,d,r,x,y,z,rx=0,ry=0,rz=0,both=false,m='cloth')=>to.solid(m,c,block3(w,h,d,r),x,y,z,rx,ry,rz,both),slab=into(k)
 let hexagon=(c,r,l,x,y,z,rx=0,both=false,m='cloth')=>k.solid(m,c,new T.CylinderGeometry(r,r,l,6),x,y,z,PI/2+rx,0,0,both)
 // the dashboard: a flat top up to the windscreen, a thin edge, and a face that falls away under it
 slab(BLACK,1.44,.05,.44,.02,0,.762,-.79,.02);slab(SOFT,1.46,.035,.1,.015,0,.757,-.585,.25);slab(ACCENT,1.4,.004,.004,.001,0,.742,-.538);slab(BLACK,1.44,.17,.05,.02,0,.66,-.6,-.35)
 slab(BLACK,1.42,.3,.04,.012,0,.45,-.72,.12)
 // vents, two and two
 for(let [x,both] of [[.115,true],[.66,true]]){hexagon(0x0a0b0c,.047,.03,x,.695,-.565,-.35,both);hexagon(GREY,.034,.032,x,.695,-.564,-.35,both);hexagon(0x08090a,.028,.034,x,.695,-.563,-.35,both);slab(GREY,.05,.005,.008,.002,x,.695,-.546,0,0,0,both)}
 // the hood over the screen behind the wheel, and a thin screen for the passenger
 slab(BLACK,.42,.02,.2,.01,X,.745,-.61);for(let e of [-1,1])slab(BLACK,.02,.12,.12,.008,X+e*.196,.68,-.55,-.2)
 slab(0x050607,.3,.055,.012,.005,-X,.692,-.562,-.35)
 // the console between the seats, with a screen on edge, the red flap over the starter, and two rows of keys
 slab(BLACK,.25,.3,.95,.04,0,.36,-.02);slab(SOFT,.2,.05,.36,.02,0,.52,.2);slab(BLACK,.2,.05,.42,.02,0,.545,-.36,.42);slab(0x060708,.142,.2,.02,.008,0,.645,-.5,-.62)
 slab(0xa8150f,.052,.024,.075,.008,0,.562,-.2,.12);slab(GREY,.062,.012,.09,.004,0,.553,-.2,.12);for(let i of [-1,0,1])for(let e of [-1,1])slab(GREY,.034,.01,.02,.003,e*.066,.546+i*-.004,-.2+i*.032,.12)
 for(let e of [-.104,.104])slab(ACCENT,.004,.004,.8,.001,e,.51,.0)
 // the doors: a card, the sill under the window, an armrest and a pull
 {let part=into(door);part(BLACK,.03,.5,1.2,.01,.835,.52,-.2);part(SOFT,.1,.03,1.24,.012,.79,.79,-.2,-.06);part(SOFT,.07,.06,.6,.02,.8,.58,-.12,-.05);part(ACCENT,.008,.012,.86,.003,.818,.68,-.2,-.06);part(0x9aa0a4,.014,.02,.13,.005,.814,.73,-.46,0,0,0,false,'metal')}
 // pedals
 for(let [x,w,h,y] of [[.33,.09,.06,.33],[.46,.05,.13,.31]]){slab(0x8f9498,w,h,.012,.005,x,y,-.7,-.5,0,0,false,'metal');k.rod('trim',0x1d1f21,[[x,y,-.71],[x,y+.12,-.77]],.007)}
 let trim=new T.Group();k.build(trim,carMats,door);for(let o of trim.children)o.geometry=finer(o.geometry,()=>.08,shape.sill) // fine enough to bend with the doors
 // the screens
 let lit=(w,h,x,y,z,rx,map)=>{let o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:false}));o.position.set(x,y,z);o.rotation.x=rx;trim.add(o);return o}
 let hex=(g,x,y,r)=>{g.beginPath();for(let i=0;i<6;i++)g.lineTo(x+r*cos(i*PI/3),y+r*sin(i*PI/3));g.closePath()}
 let canvas=document.createElement('canvas'),g=canvas.getContext('2d'),face=new T.CanvasTexture(canvas),last='';[canvas.width,canvas.height]=SCREEN;face.colorSpace=T.SRGBColorSpace
 lit(.34,.1275,X,.66,-.5,-.484,face)
 let label=(g,c,size,text,x,y,bold='bold ')=>{g.fillStyle=c;g.font=bold+size+'px Arial';g.fillText(text,x,y)}
 lit(.128,.186,0,.652,-.492,-.62,picture(256,372,g=>{g.fillStyle='#050709';g.fillRect(0,0,256,372);g.textAlign='center';g.textBaseline='middle';label(g,'#e8ecef',30,'11:42',128,28)
  for(let [x,y,c,t] of [[82,112,'#b4480f','NAV'],[174,112,'#2b3238','MEDIA'],[128,190,'#2b3238','CAR'],[82,268,'#2b3238','PHONE'],[174,268,'#2b3238','SEATS']]){hex(g,x,y,44);g.fillStyle=c;g.fill();label(g,'#dfe4e8',16,t,x,y)}
  label(g,'#ff8a3c',24,'21.5°',52,346);label(g,'#ff8a3c',24,'21.5°',204,346)}))
 lit(.28,.044,-X,.6925,-.5545,-.35,picture(512,80,g=>{g.fillStyle='#050709';g.fillRect(0,0,512,80);g.strokeStyle='#ff8a3c';g.lineWidth=4;g.beginPath();g.moveTo(20,62);g.lineTo(150,62);g.lineTo(178,20);g.lineTo(334,20);g.lineTo(362,62);g.lineTo(492,62);g.stroke();g.textAlign='center';label(g,'#e8ecef',26,'V12',256,54)}))
 // the mirror shows the sky and light around the car, as in the Golf
 let glass=new T.Mesh(new T.PlaneGeometry(.185,.04),new T.MeshStandardMaterial({color:0x8d979c,metalness:1,roughness:.08,envMap:env,envMapIntensity:.8}));glass.position.set(0,1.0565,-.1925);glass.rotation.x=.35;trim.add(glass)
 trim.traverse(o=>{o.castShadow=false})
 // the steering wheel: flat at the bottom, with a spoke to each side and a forked one down, and paddles behind it
 let w=kit(),R=.178,rim=new T.CatmullRomCurve3([...span(-50,230,24).map(t=>[R*cos(t/180*PI),R*sin(t/180*PI)]),[-.06,-.152],[.06,-.152]].map(([x,y])=>new T.Vector3(x,y,0)),true)
 w.solid('trim',0x101113,new T.TubeGeometry(rim,90,.0145,10,true));w.solid('cloth',BLACK,block3(.13,.1,.035,.014),0,-.012,.004);w.solid('trim',0x0a0b0c,new T.CylinderGeometry(.034,.034,.012,6),0,-.008,.024,PI/2)
 for(let e of [-1,1]){w.solid('trim',0x1b1c1e,block3(.12,.034,.014,.005),e*.112,-.004,.004,0,0,e*-.08);w.solid('trim',0x1b1c1e,block3(.02,.1,.012,.004),e*.032,-.105,.002,0,0,e*-.12)
  w.solid('trim',ACCENT,new T.CylinderGeometry(.012,.013,.012,20),e*.078,-.038,.02,PI/2);w.solid('metal',0x3a3d41,block3(.034,.085,.006,.002),e*.118,.045,-.03,0,0,e*-.2)
  // plus on the right and minus on the left
  w.solid('trim',0xe8ecef,block3(.014,.003,.002,.0005),e*.118,.052,-.0262,0,0,e*-.2);if(e>0)w.solid('trim',0xe8ecef,block3(.003,.014,.002,.0005),e*.118,.052,-.0262,0,0,e*-.2)}
 w.solid('trim',0xa8150f,new T.CylinderGeometry(.013,.014,.012,20),0,-.062,.02,PI/2)
 let wheel=new T.Group();w.build(wheel,carMats);wheel.traverse(o=>{o.castShadow=false})
 // speed on the left, the gear in the middle, and the revs as a row of bars that turns red
 let show=(kmh,gear,revs)=>{
  let key=[kmh,gear,Math.round(revs*4)].join();if(key===last)return;last=key
  let [W,H]=SCREEN;g.fillStyle='#04060a';g.fillRect(0,0,W,H);g.textAlign='center';g.textBaseline='middle'
  for(let i=0;i<46;i++){let r=i/45*10,on=r<=revs,x=22+i*10.3,h=14+20*(i/45)**2;g.fillStyle=r>=TOP_REVS-.45?(on?'#ff2a1c':'#4a120e'):on?(revs>7.6?'#ffb13c':'#f4f6f8'):'#1d2329';g.fillRect(x,50-h,7,h)}
  for(let i=0;i<=10;i+=2)label(g,'#7c868f',15,String(i),25+i/10*463,64)
  hex(g,W/2,126,50);g.fillStyle='#0c1118';g.fill();g.strokeStyle=revs>8.4?'#ff2a1c':'#ff8a3c';g.lineWidth=4;g.stroke();label(g,'#ffffff',62,gear,W/2,129)
  label(g,'#ffffff',58,String(kmh),110,122);label(g,'#7c868f',17,'km/h',110,164);label(g,'#ff8a3c',22,'SPORT',404,112);label(g,'#7c868f',17,(revs*1000/100|0)*100+' r/min',404,144);face.needsUpdate=true}
 show(0,'N',0)
 return {trim,wheel,show}}
// ---------------------------------------------------------------- where it stands
// On the brick in front of a house on the sea side of Strathmore Road, with its nose down the street. It is there at any hour,
// unless the player has it. This is the only one, so neither traffic nor the other parked cars are ever of this kind. The brick is
// painted on the ground, and would cover the edge of its tyres: it stands LIFT higher
const HOME=[-351.6,3664.2,-2.26],LIFT=.025
;(CITY.local??=[]).push((area,i,j,data)=>{let [x,z,r]=HOME;if(area==='camps'&&i===Math.floor(x/500)&&j===Math.floor(z/500))(data.cars??=[]).push([x,z,r,false,undefined,'supercar',LIFT])})
return {shape,build,plan,moved,cabin,HOME}})()
