'use strict'
// Main Road in Claremont from Old Stanhope Road to Scott Road, building by building, as city/claremont-blocks.js has them for the part
// before: each read off Street View of September and October 2026 and off aerial pictures by eye. The pictures were only looked at,
// and the names are plain lettering. Places are [s, d], metres along the road and from its middle, as in claremont-main.js.
{
const {PI,cos,sin,max,min,round,abs,hypot}=Math
const {grid,at3,ahead,aside,up,face,box_,turned,opening,look,mass,gable,bar,level,strip,flat,hip}=CITY.mason
const C=CITY.claremont,{blocks}=C,{wall,side,between,shell,shrink,band,rect,lines,stroke,oval,soffit,skyline,step,stop_,slope,post}=C.tools
// a colour as it is in a picture taken under clouds: the sun here is warm. Like tone() in claremont-blocks.js, but it works before the game has its colours
const tone=h=>{let part=(k,by)=>{let v=(h>>k&255)/255,l=(v>.04045?((v+.055)/1.055)**2.4:v/12.92)*by;return round(255*min(1,l>.0031308?1.055*l**(1/2.4)-.055:l*12.92))<<k};return part(16,.95)|h&0xff00|part(0,1.04)}
const WHITE=tone(0xe3e2e0),PALE=tone(0xcfcfcd),INK=0x1b2025,FRAME=0x2b3136,STEEL=0xc4c8ca,GLASS=0x2a3339,CONCRETE=0xa7a59f

// a car as it stands behind the window of a showroom: s of its middle, the height of its wheels, its length and colour
const shown=(W,s,y,w,c,o)=>{let h=w*.155,at=p=>p.map(([u,v])=>[s+u*w/2,y+v*h]);W.shape(at([[-1,.55],[-.98,1.35],[-.62,1.65],[-.38,2.55],[.3,2.6],[.62,1.75],[.95,1.45],[1,.6],[.86,.4],[-.86,.4]]),c,o);W.shape(at([[-.5,1.7],[-.33,2.35],[-.06,2.42],[-.06,1.7]]),0x15181b,o+.006);W.shape(at([[0,1.7],[0,2.42],[.27,2.4],[.48,1.75]]),0x15181b,o+.006);for(let u of [-.6,.62])W.disc(s+u*w/2,y+.42*h,h*.48,0x0e1012,o+.012,h*.48)}
// the glass of a showroom from a to b with posts at the places `at`, and cars behind it. out: how far it stands in front of the wall
const showroom=(W,a,b,y0,y1,at,{out=0,frame=STEEL,cars=true,rail=y1-.42,w=.07,glass=GLASS}={})=>{W.box(a,b,y0,y1,out+.02,glass,{type:13,from:out-.06});rect(W,a,b,y0,y0+.3,out+.02,0x43484b,13);if(cars)for(let s=a+2.1,i=0;s+1.4<b;s+=3.9,i++)shown(W,s,y0+.08,3.4,[0x474e54,0x5c6469,0x3b4248,0x4c3134][(i+round(a))&3],out+.03)
 for(let [i,x] of [.18,.45,.8].entries()){let t=a+(b-a)*x;W.shape([[t-.4,y1],[t+.15,y1],[t-.35,y0+.35],[t-.9,y0+.35]].map(([u,v])=>[min(b,max(a,u)),v]),0x38434a,out+.026+i*.0005)}
 for(let s of at)W.box(s-w/2,s+w/2,y0,y1,out+.1,frame);W.box(a,b,y0,y0+.08,out+.09,frame);W.box(a,b,y1-.08,y1,out+.09,frame);if(rail)W.box(a,b,rail,rail+.06,out+.09,frame)}
// a place in a wall's own measure: metres along it, metres behind it, height
const at=(W,a,b,y)=>at3(W.f,W.A(a),b,y)
// a flat face through its corners. way: roughly where it looks
const plane=(p,c,{type=8,way=[0,1,0],kind='trim'}={})=>{let u=p[1].map((v,i)=>v-p[0][i]),w=p[2].map((v,i)=>v-p[0][i]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=(hypot(...n)||1)*(n[0]*way[0]+n[1]*way[1]+n[2]*way[2]<0?-1:1);face(kind,p,n.map(v=>v/l),c,type)}
// four walls behind a wall: from a to b along it, from b0 to b1 behind it
const hull=(W,a,b,b0,b1,y0,y1,c,o={})=>mass(W.f,min(W.A(a),W.A(b)),max(W.A(a),W.A(b)),b0,b1,y0,y1,c,o)
// a roof with its ridge along the wall, and the triangles under both its ends
const saddle=(W,a,b,b0,b1,y,h,c,{type=11,ends=WHITE}={})=>hip(W.f,min(W.A(a),W.A(b)),max(W.A(a),W.A(b)),b0,b1,y,h,c,type,0,0,ends)
// windows cheap enough for a whole wall of them: a frame, and n panes in it
const panes=(W,a,b,y0,y1,{n=2,up=1,out=.02,frame=FRAME,glass=GLASS,rim=.06}={})=>{rect(W,a,b,y0,y1,out,frame,13);let w=(b-a-rim)/n,h=(y1-y0-rim)/up;for(let i=0;i<n;i++)for(let j=0;j<up;j++)rect(W,a+rim+i*w,a+(i+1)*w,y0+rim+j*h,y0+(j+1)*h,out+.006,glass,13)}
// a wing with its gable to the street, `out` metres in front of the wall and `back` metres behind it. ye, yr: how high its eaves and its ridge are
const wing=(W,a,b,out,back,y0,ye,yr,c,roof,{over=.3,trim=c,type=11,barge=.3}={})=>{let m=(a+b)/2,k=(yr-ye)/(b-a)*2,l=at(W,a,0,0),r=at(W,b,0,0),way=r.map((v,i)=>v-l[i]);W.shape([[a,y0],[b,y0],[b,ye],[m,yr],[a,ye]],c,out)
 for(let [s,o,n] of [[a,a-over,-1],[b,b+over,1]]){plane([at(W,s,-out,y0),at(W,s,back,y0),at(W,s,back,ye),at(W,s,-out,ye)],c,{way:way.map(v=>v*n)});plane([at(W,o,-out-over,ye-k*over),at(W,o,back,ye-k*over),at(W,m,back,yr),at(W,m,-out-over,yr)],roof,{type,kind:'shell'});plane([at(W,o,-out-over,ye-k*over-.08),at(W,s,-out-over,ye-.08),at(W,s,-out,ye-.08),at(W,o,-out,ye-k*over-.08)],trim,{way:[0,-1,0]})}
 stroke(W,[[a-over,ye-k*over],[m,yr]],barge,trim,out+over+.02);stroke(W,[[b+over,ye-k*over],[m,yr]],barge,trim,out+over+.022)}
// a wall for each side of a plan, looking outwards
const sides=(plan,Y)=>{let n=plan.length,area=plan.reduce((v,p,i)=>{let q=plan[(i+1)%n];return v+p[0]*q[1]-q[0]*p[1]},0),k=area>0?1:-1;return plan.map((p,i)=>{let q=plan[(i+1)%n],l=hypot(q[0]-p[0],q[1]-p[1]);return side(p,q,[(p[0]+q[0])/2-(q[1]-p[1])/l*k,(p[1]+q[1])/2+(q[0]-p[0])/l*k],Y)})}
// where nobody can walk: round a raised terrace or a flight of steps, corner by corner
const edge=(...p)=>{for(let i=1;i<p.length;i++)stop_(...C.spot(...p[i-1]),.12,...C.spot(...p[i]))}
// steps up to a door, from the wall outwards: their top lies at `high` metres, and each one is .3 metres deep
const steps=(W,a,b,high,out,n,c)=>{for(let i=0;i<n;i++)W.box(a,b,-1.4,high*(1-i/n),out+i*.32,c,{from:-.05})}

// ================================================================ Chery and Europcar, s 683 to 724, the first of the dealers south of Old Stanhope Road: windows between deep white fins over a black fascia, a higher white block with
// three tall windows, and a stair tower of glass
{const PLAN=[[683.2,-12.1],[704.3,-12.1],[704.4,-12.4],[716.5,-12.4],[722,-12.5],[722,-14],[723.7,-14.1],[723.7,-34],[684.8,-34],[684.8,-25.6],[683.2,-25.6]],IN=[700,-20]
const badge=(W,s,y,r,o)=>{W.shape(oval(s,y,r,r*.34,20),STEEL,o);W.shape(oval(s,y,r*.88,r*.25,20),INK,o+.005);for(let k of [-1,1])W.shape([[s+k*r*.08,y+r*.3],[s+k*r*.62,y-r*.2],[s+k*r*.4,y-r*.24],[s-k*r*.06,y+r*.18]],STEEL,o+.012)}
blocks.chery={plan:PLAN,draw(){
 let W=wall(683.2,704.3,-12.1),{Y}=W,RED=tone(0xcc3340),SEA=tone(0xa5b9ae),FIN=[687.5,689.9,692.36,694.77,697.15,699.64]
 // the shop: columns, beams and glass that stands back
 W.body(683.2,704.3,-2.5,9.75,13.5,WHITE,{out:-1.1,top:0xb9bab8});W.box(683.2,704.3,8.2,9.75,0,WHITE,{from:-1.12,kind:'shell'});W.box(683.2,683.85,-2.5,8.2,0,WHITE,{from:-1.12,kind:'shell'});W.box(703.55,704.3,-2.5,8.2,0,WHITE,{from:-1.12,kind:'shell'})
 for(let s of FIN)W.box(s-.17,s+.17,4.9,8.25,0,WHITE,{from:-1.12});let ups=[683.85,...FIN.flatMap(s=>[s-.17,s+.17]),703.55]
 for(let i=0;i<ups.length;i+=2){let a=ups[i],b=ups[i+1],o=-1.09;W.box(a,b,5.1,8.05,o+.02,GLASS,{type:13,from:o-.02});rect(W,a,b,5.1,6.62,o+.024,SEA,13);step(a,b,.6,s=>W.box(max(a,s-.02),min(b,s+.02),5.1,8.05,o+.06,0x454b4e));for(let y of [5.72,6.62,8.02])W.box(a,b,y-.03,y+.03,o+.065,0x454b4e)}
 for(let s of [689.9,694.77,699.64])W.box(s-.17,s+.17,-2.5,3.6,0,WHITE,{from:-1});for(let s of [687.5,692.36,697.15])W.box(s-.15,s+.15,2.38,3.6,-.02,WHITE,{from:-1});W.box(683.2,704.3,2.98,3.6,-.1,PALE,{from:-1.1});W.box(683.2,704.3,2.36,2.98,-.55,0x8d908f,{from:-1.1})
 showroom(W,683.85,689.73,0,2.36,[684.9,686,687.2,688.4,689.7],{out:-.95,rail:0});showroom(W,690.07,691.7,0,2.36,[690.1,691.65],{out:-.95,rail:0,cars:false});W.box(691.7,694.6,0,2.36,-.98,0x101316,{type:13,from:-1.05});showroom(W,694.94,699.47,0,2.36,[695,696.2,697.3,698.4,699.4],{out:-.95,rail:0});W.box(683.2,704.3,-2.5,.02,-.9,CONCRETE,{from:-1.1})
 // the fascia, and the smaller black gate at the end
 W.box(683.1,704.2,3.55,5.02,.36,INK,{from:-.05,type:13});W.box(683.1,704.2,3.7,3.73,.375,0x7d8387);badge(W,686.45,4.32,1.46,.37);W.sign('CHERY',690.95,4.34,4.95,.66,RED,.38);W.shape([[699.55,3.88],[700.5,3.88],[700.03,4.78]],tone(0xb9bdbf),.37);W.sign('Claremont',702.35,3.98,1.6,.24,tone(0xd9dadb),.38)
 W.box(699.5,704.15,2.25,2.95,.45,INK,{from:-.2,type:13});W.box(699.5,700.25,-1,2.25,.45,INK,{from:-.2,type:13});W.box(703.35,704.15,-1,2.25,.45,INK,{from:-.2,type:13});showroom(W,700.25,703.35,0,2.25,[700.3,701.4,702.3,703.3],{out:-.2,rail:0,cars:false});badge(W,700.95,2.62,.55,.46);W.sign('CHERY',702.55,2.62,1.2,.17,RED,.47)
 // the plant on the roof
 box_('trim',W.f,W.A(697),7,10.5,6,.28,3.6,0x6f7472);for(let k of [-1,1])for(let b of [5.6,8.4])box_('trim',W.f,W.A(697)+k*2.6,b,9.7,.14,.85,.14,0x8d9291)
 // the terrace in front, where cars stand on show behind a rail
 W.box(683.5,690.1,-2.5,.02,5.4,WHITE,{from:-1});W.box(683.52,690.08,.02,.03,5.38,CONCRETE,{from:0});W.box(690.1,690.5,-2.5,-.3,5.2,WHITE,{from:-.5})
 {let rail=(p,q)=>{let a=C.spot(...p),b=C.spot(...q),n=max(1,round(hypot(b[0]-a[0],b[1]-a[1])/1.9));for(let y of [.55,1.02])bar([a[0],Y+y,a[1]],[b[0],Y+y,b[1]],y>1?.055:.035,0x3a3f42);for(let i=0;i<=n;i++){let x=a[0]+(b[0]-a[0])*i/n,z=a[1]+(b[1]-a[1])*i/n;bar([x,Y,z],[x,Y+1.02,z],.05,0x3a3f42)}};rail([683.6,-6.8],[690,-6.8]);rail([683.6,-12.1],[683.6,-6.8]);edge([683.5,-12.1],[683.5,-6.7],[690.3,-6.7],[690.3,-12.1])}
 // ---- the white block with Europcar below
 let V=wall(704.3,716.5,-12.4),TOP=14.05,LIME=tone(0xb4c243),NAVY=tone(0x3b4770),BLUE=tone(0x4a7cc4),GREEN=tone(0x3a8f3e)
 V.body(704.4,716.5,-2.5,TOP,13.2,WHITE,{top:0x9fb0b8});for(let [y0,y1,o] of [[6.45,6.88,.16],[3.62,3.82,.14]])V.box(704.4,716.5,y0,y1,o,WHITE)
 for(let [i,[a,b]] of [[706.9,709.35],[709.95,712.75],[713.4,715.85]].entries()){V.box(a-.05,b+.05,7.2,11.72,.04,FRAME,{type:13});V.pane((a+b)/2,7.27,b-a,4.4,{nx:3,ny:3,out:.045,rim:.05,frame:0x7f868a});V.box(a-.06,b+.06,11.66,11.76,.1,0x4d5356)
  let w=b-a,y=4.32;if(i===1){V.box(a,b,y,6.38,.05,tone(0xd9dde2),{type:13});V.disc(a+.42*w*.6,5.7,.2,BLUE,.055);V.disc(a+.42*w*.6+.05,5.35,.2,NAVY,.057);V.box(a+.95,a+2,5.38,5.55,.056,NAVY);V.box(a+.6,a+1.6,4.85,4.95,.056,0x9aa3ac);for(let k=0;k<3;k++)V.box(b-.62,b-.2,5.2+k*.33,5.26+k*.33,.056,0x9aa3ac);V.shape([[b-1.1,y],[b,y],[b,y+.9],[b-.4,y+.25]],NAVY,.054)}
  else{for(let [k,c] of [LIME,NAVY,BLUE].entries())V.box(a+w*k/3,a+w*(k+1)/3,y,6.38,.05,c,{type:13});V.shape([[a+w*.05,y],[b,y],[b,y+.55],[a+w*.8,y+1.25],[a+w*.45,y+1.15],[a+w*.2,y+.6]],tone(0xe1e4e8),.055);for(let [u,v,r,c] of [[.17,1.35,.17,0x7a5240],[.17,.75,.3,0xc46a3c],[.5,1.1,.15,0x8a6048],[.5,.5,.26,0x4a5a86],[.83,1.2,.17,0x6b4636],[.83,.6,.28,0xe9e9ea]])V.disc(a+w*u,y+v,r,tone(c),.06)}
  for(let k of [1,2])V.box(a+w*k/3-.02,a+w*k/3+.02,y,6.38,.075,0xb9bdc0);V.box(a-.03,b+.03,y-.1,y,.1,0x8d9295)}
 showroom(V,706.25,710.55,.1,2.5,[706.3,707.8,709.3,710.5],{out:.03,rail:0});V.box(710.6,716.45,2.4,3.6,.16,GREEN,{type:13});V.box(710.6,711.25,-1,2.4,.16,GREEN,{type:13});V.box(716,716.45,-1,2.4,.16,GREEN,{type:13});showroom(V,711.25,716,.05,2.4,[711.3,712.3,713.3,714.2,715.1,715.95],{out:.03,rail:2.15,cars:false});V.sign('Europcar',713.95,3.02,1.75,.27,0xf1f2ee,.17)
 for(let [a,b] of [[711.35,712.25],[712.35,713.25]]){V.box(a,b,.1,.16,.2,0xe3e5e4,{from:.17});V.box(a,b,1.36,1.42,.2,0xe3e5e4,{from:.17});step(a,b,.1,s=>V.box(s-.018,s+.018,.1,1.4,.19,0xe3e5e4,{from:.17}))}
 // ---- the stair tower, with steps up to its door
 let S=wall(716.5,722,-12.5),F=.6;S.body(716.5,722,-2.5,14.2,8,WHITE,{top:0xb9bab8});S.body(721.9,723.7,-2.5,13.6,20,WHITE,{out:-1.5,top:0xb9bab8});S.box(717.05,721.5,F,12.4,.03,0x6f7a80,{type:13})
 for(let [y0,y1] of [[F+.1,3.62],[4.08,6.52],[6.92,9.28],[9.58,12.3]]){for(let [a,b] of [[717.1,718.45],[718.6,720.05],[720.2,721.45]])S.pane((a+b)/2,y0,b-a,y1-y0,{nx:1,ny:y0>9?3:1,out:.035,rim:.04,frame:0x8d9599})}
 for(let y of [3.65,6.55,9.3])S.box(717.05,721.5,y,y+.3,.1,0xc9ccce,{type:13});for(let s of [718.52,720.12])S.box(s-.05,s+.05,F,12.4,.09,0xb5babd);for(let [a,b] of [[718.6,719.3],[719.36,720.05]]){for(let s of [a,b-.09])S.box(s,s+.09,F,3.4,.12,0xe6e8e8);S.box(a,b,3.3,3.4,.12,0xe6e8e8);S.box(a,b,F,F+.14,.12,0xe6e8e8)}
 S.box(718.8,721.5,12.55,14.15,.08,tone(0xdfe3e8),{type:13});S.box(718.8,721.5,13.12,13.62,.09,0x596377,{type:13});S.sign('TO LET',720.2,13.37,1.35,.3,0xf1f2f4,.1);S.sign('021 000 0000',720.2,12.82,1.8,.2,0x3b4350,.095)
 steps(S,716.4,721.7,F,2,4,tone(0xa89c8f));S.box(715.9,716.35,-1.4,1.35,2.4,WHITE,{from:-.05});edge([715.9,-12.5],[715.9,-9.5],[721.7,-9.5],[721.7,-12.5])
 // the lower house behind, and the round ramp up to the parking on the roof
 shell([[684.8,-25.6],[704.3,-25.6],[704.3,-34],[684.8,-34]],-2.5,8.6,WHITE,{top:0xb9bab8,skip:[0]});shell([[704.4,-25.6],[717,-25.6],[717,-34],[704.4,-34]],-2.5,10,WHITE,{top:0x9b9a94,skip:[0]})}}
}

// ================================================================ BMW, s 724 to 759, at the corner of Stanhope Road: a long white wall with cars behind glass, a hall with a front of glass, and a round tower on the corner with a wreath of louvres.
// Its roof is a car park
{const [CX,CD,R]=[754.4,-18.4,4.95],round_=(a,r=R)=>[CX+r*cos(a),CD+r*sin(a)],PLAN=[[723.7,-14.25],[740.7,-14.25],[740.7,-13.3],[749.7,-13.3],...[1.98,1.6,1.2,.8,.4,0,-.36].map(a=>round_(a)),[758.7,-22.2],[745,-58.4],[742.1,-58.5],[742.2,-64],[701.6,-63.9],[697.5,-65.6],[689.2,-45.6],[689.2,-42.1],[692,-37.7],[692,-34],[723.7,-34]],IN=[735,-30]
const roundel=(W,s,y,r,o)=>{W.disc(s,y,r,0x23282e,o);W.disc(s,y,r*.72,tone(0xe9ebec),o+.005);W.shape(oval(s,y,r*.66,r*.66,8,0,PI/2).concat([[s,y]]),tone(0x4f86c6),o+.01);W.shape(oval(s,y,r*.66,r*.66,8,PI,PI*1.5).concat([[s,y]]),tone(0x4f86c6),o+.01)}
blocks.bmw={plan:PLAN,draw(){
 let W=wall(723.7,740.7,-14.25),{Y}=W,TOP=10.3
 // ---- the long wall
 W.box(723.7,740.7,-2.5,TOP,0,WHITE,{from:-.4,kind:'shell'});showroom(W,723.85,733.8,0,3.1,[723.9,725,726.4,727.85,729.3,730.8,732.3,733.75],{out:.03,rail:0});showroom(W,734.2,740.5,0,3.1,[734.25,735.6,737.05,738.5,740,740.45],{out:.03,rail:0});W.box(733.8,734.2,0,3.1,.12,WHITE)
 for(let [a,b] of [[725.75,727.35],[727.75,729.35],[729.75,731.35],[731.8,733.4],[734.7,736.25],[736.75,738.3],[738.75,740.3]]){W.pane((a+b)/2,6.85,b-a,1.6,{nx:1,ny:2,out:.01,rim:.05,frame:0x8a9195});rect(W,a+.06,b-.06,6.9,7.6,.03,tone(0xc3c8ca),13)}
 W.box(723.75,724.3,8.1,8.38,.05,0x6d7274);W.box(733,733.5,3.35,3.56,.12,0x7a7f80)
 W.box(730.4,731.4,3.62,4.38,.12,tone(0xeeeeec),{type:13});W.box(731.5,738.4,3.62,4.38,.12,tone(0xeeeeec),{type:13});W.box(739.35,740.45,3.62,4.38,.12,tone(0xeeeeec),{type:13});for(let [a,b] of [[730.4,731.4],[731.5,738.4],[739.35,740.45]])W.box(a,b,3.56,3.63,.125,0x8a8d8d)
 roundel(W,730.9,4,.3,.125);W.sign('BMW Constantia',735,4,5.5,.46,0x3c4043,.13);W.shape(oval(739.9,4.02,.17),0x3c4043,.125);W.shape(oval(739.9,4.02,.12),tone(0xeeeeec),.13);for(let k of [-1,1])for(let j of [0,1])W.box(739.9+k*.2,739.9+k*(.42-j*.06),4.02-j*.07,4.05-j*.07,.127,0x3c4043)
 // ---- the hall: cladding above, glass below, half of it with blinds
 let H=side([740.7,-13.3],[749.7,-13.3],IN,Y);let l=H.l,at=s=>s-740.7
 H.box(0,l,7.05,TOP+.1,0,WHITE,{from:-.4,kind:'shell'});H.box(0,.5,-2.5,7.05,0,WHITE,{from:-1});H.box(8.5,l,-2.5,7.05,0,WHITE,{from:-.6});lines(H,0,l,7.1,TOP+.05,.004,0xb1b3b2,1.15,.03)
 H.box(.5,8.5,3.05,7.05,-.03,GLASS,{type:13,from:-.12});for(let y=4;y<6.65;y+=.19){rect(H,.55,3.4,y,y+.13,-.022,0x99a1a5,13);if(y<5.9)rect(H,4.65,5.8,y,y+.13,-.022,0x727b80,13)}rect(H,.5,8.5,3.05,3.85,-.02,0xa9b0b2,13)
 showroom(H,.5,8.5,0,3.05,[],{out:-.06});for(let s of [.55,3.45,4.6,5.85,7.2,8.45])H.box(s-.05,s+.05,0,7.05,.05,0xe1e3e3);for(let y of [3,3.85,6.68])H.box(.5,8.5,y,y+.1,.045,0xe1e3e3);for(let a of [1.75,2.5]){H.box(a,a+.1,0,2.75,.07,0xe6e8e8);H.box(a+.62,a+.72,0,2.75,.07,0xe6e8e8);H.box(a,a+.72,2.65,2.75,.07,0xe6e8e8)}
 // ---- the round tower: glass between white posts, a white drum on top
 let P=a=>C.spot(...round_(a)),n=18,full=2*PI,[cx,cz]=C.spot(CX,CD);turned('shell',cx,cz,[[R,7.05],[R,11.1]],32,WHITE,13);turned('trim',cx,cz,[[R+.03,9.72],[R+.03,9.78]],32,0xb5b7b6);flat(Array.from({length:32},(_,i)=>P(i*full/32)),11,0x9fb0b8)
 for(let i=0;i<n;i++){let a=2.1-i*full/n,b=a-full/n;if(a<-.75||b>2.2)continue;let Q=between(P(a),P(b),[cx,cz],Y),t=Q.l;Q.box(0,t,-2.5,7.05,-.05,GLASS,{type:13,from:-.12});Q.pane(t/2,3.9,t-.1,3.1,{nx:1,ny:2,out:-.045,rim:.05,frame:0xd9dcdc});Q.pane(t/2,.1,t-.1,3.7,{nx:1,ny:1,out:-.045,rim:.05,frame:0xd9dcdc});Q.box(-.06,.06,0,7.05,.05,0xe3e5e5);Q.box(0,t,3.72,3.86,.03,0xe3e5e5)
  if(i===1||i===2)Q.sign(['LOVE','YOUR'][i-1],t/2,2.1,t*.8,.55,0xeceeee,0)}
 {let y=Y+8.3,A=1.98,B=-.4,m=11,p=(a,r,h=0)=>{let [x,z]=C.spot(...round_(a,r));return [x,y+h,z]};for(let i=0;i<=m;i++){let a=A+(B-A)*i/m;bar(p(a,R,-.12),p(a,8.05),.17,0xe1e3e3);bar(p(a,R,.45),p(a,6.4,.05),.07,0xd4d7d7)
   if(i<m){let b=A+(B-A)*(i+1)/m;for(let r of i<2?[8.05]:[5.6,6.05,6.5,6.95,7.4,8.05])bar(p(a,r,r>8?0:.05),p(b,r,r>8?0:.05),r>8?.14:.1,r>8?0xe6e8e8:0xc3c8c9);if(i<2)for(let s of [1,-1])face('trim',[p(a,R,.04*s),p(b,R,.04*s),p(b,8,.04*s),p(a,8,.04*s)],[0,s,0],0xe6e8e8,13)}}}
 // ---- along Stanhope Road: more glass, a white wall with a slit of windows, and a dark grey block
 let K=side([758.7,-22.2],[745,-58.4],IN,Y),q=K.l;K.box(0,20.6,7.1,TOP+.1,0,WHITE,{from:-.4,kind:'shell'});K.box(0,1.3,-2.5,7.1,0,WHITE,{from:-.5});K.box(20.2,28.6,-2.5,TOP+.1,0,WHITE,{from:-.4,kind:'shell'});lines(K,1,28.4,7.2,TOP+.05,.004,0xb1b3b2,1.2,.03)
 K.box(1.3,20.2,-2.5,7.1,-.06,0x66757c,{type:13,from:-.15});showroom(K,1.3,20.2,.05,3.05,[],{out:-.05});for(let [a,b] of [[1.5,9.4],[9.9,20]])lines(K,a,b,4.35,7,-.05,0x8d9ca2,1.18,.72);step(1.3,20.2,1.18,s=>K.box(s-.04,s+.04,-.3,7.1,.04,0xdde0e0));for(let y of [.02,3.05,4.2,7])K.box(1.3,20.2,y,y+.08,.035,0xdde0e0)
 K.box(22,27.6,5.6,6.35,.02,FRAME,{type:13});K.box(22,27.6,5.55,5.62,.05,0x8d9295);K.shop(20.9,28.3,.05,2.9,INK,{bay:1.2,out:.03});K.box(28.6,q,-2.5,10.6,1,0x4d5358,{from:-.4,kind:'shell'});K.box(28.6,28.62,-2.5,10.6,1.001,0x3a4149,{from:0});for(let a of [30.5,34]){K.box(a,a+2.7,.1,6.4,1.04,0x3b4247,{type:13,from:1});K.pane(a+1.35,3.6,2.4,2.5,{nx:2,ny:1,out:1.045,frame:0x23282c})}
 // the other sides, the car park on the roof, and the stairs up to it
 let D=0x8b8a86,walls=[[742.1,-58.5],[742.2,-64],[701.6,-63.9],[697.5,-65.6],[689.2,-45.6],[689.2,-42.1],[692,-37.7],[692,-34]];for(let i=1;i<walls.length;i++){let Q=side(walls[i-1],walls[i],[715,-50],Y);Q.box(0,Q.l,-3.5,8.8,0,WHITE,{from:-.35,kind:'shell'})}
 {let deck=[[723.7,-14.6],[741,-14.6],[741,-58.5],[742.1,-58.5],[742.2,-63.7],[701.6,-63.6],[697.6,-65.2],[689.5,-45.6],[692.3,-37.7],[692.3,-34],[723.7,-34]];flat(deck.map(p=>C.spot(...p)),7.9,D)}
 let G=side([741,-13.7],[741,-58.4],[750,-30],Y);G.box(0,G.l,7.9,TOP+.1,0,WHITE,{from:-.35,kind:'shell'});flat([[741,-13.6],[750.2,-13.6],[753,-22],[758.4,-22.4],[744.8,-58.2],[741,-58.2]].map(p=>C.spot(...p)),TOP-.1,0x9fb0b8)
 shell([[739.2,-25],[747,-25],[747,-33.5],[739.2,-33.5]],7.9,12.6,WHITE,{top:0xd4d5d3});shell([[699,-34.2],[711,-34.2],[711,-51],[699,-51]],-2.5,11,WHITE,{top:0x9fb0b8})
 {let X=side([723.7,-14.3],[723.7,-20],[720,-17],Y);X.box(.4,2.5,11.4,13.4,.06,tone(0xeeeeec),{type:13});roundel(X,1.45,12.4,.72,.07)}
 // ---- six flags at the kerb
 for(let [s,d] of [[734,-9],[736,-9],[738,-9],[748.7,-9],[750.7,-9],[752.7,-9]]){let [x,z]=C.spot(s,d),g=gnd(x,z),[u,v]=C.spot(s+1,d-.3);level(0);turned('trim',x,z,[[.05,g-.1],[.035,g+9.4]],8,0xd9dcdc);stop_(x,z,.08);let F=tone(0x4a4570),dx=u-x,dz=v-z,w=.62+.25*hash(s,d),pts=[[0,9.2],[w,7.3],[.55*w,5.4],[.04,5.2]].map(([k,y])=>[x+dx*k,g+y,z+dz*k]);for(let k of [-1,1])face('trim',pts,[dz*k,0,-dx*k],F,13)}}}
}

// ================================================================ Velocity, s 780 to 817: a showroom of leaning glass in a quarter circle on the other corner of Stanhope Road, under a shallow roof with thin masts through it, on a wall of
// hollow blocks. A hall for cars beside it, open to the street
{const C0=[803.7,-25.3],far=t=>16.95+2.35*t**1.6,ring=(t,by)=>{let a=PI/2*(1+t*.89),r=far(t)-by;return [C0[0]+r*cos(a),C0[1]+r*sin(a)]},STONE=tone(0xa39782),ROOF=tone(0xc6cacd),SLATE=tone(0x62686f),PANEL=tone(0xb9bfc4)
const velocity=(W,s,y,w,h,o)=>{let u=w/8.6;W.sign('VE',s-w/2+u*1.15,y,u*2.3,h,tone(0x79b04c),o);W.sign('LOCITY',s+u*1.15,y,u*6.3,h,0x8f9498,o)}
blocks.velocity={plan:[...[1,.8,.6,.4,.2,0].map(t=>ring(t,.9)),[803.7,-9.9],[817.3,-9.9],[817.3,-41.3],[780.3,-42.2]],draw(){
 let W=wall(803.7,817.3,-10),{Y}=W,N=10,T=i=>i/N,P=(t,by,y)=>{let [x,z]=C.spot(...ring(t,by));return [x,Y+y,z]},lean=y=>1.1-.75*(y-.95)/4.2
 // ---- the glass, leaning out from its wall to the edge of the roof
 for(let i=0;i<N;i++){let a=T(i),b=T(i+1),Q=between(C.spot(...ring(a,.95)),C.spot(...ring(b,.95)),C.spot(...C0),Y),n=[Q.n[0],-.18,Q.n[2]];Q.box(-.03,Q.l+.03,-3,.86,0,STONE,{type:25,from:-.3});Q.box(-.03,Q.l+.03,.86,.95,.04,PANEL,{from:-.35})
  face('trim',[P(a,1.1,.95),P(b,1.1,.95),P(b,.35,5.15),P(a,.35,5.15)],n,0x222a2f,13);let u=.35,v=.62,q=(k,y)=>P(a+(b-a)*k,lean(y)-.01,y);if(i%3===1)face('trim',[q(u,.98),q(v,.98),q(v+.2,5.1),q(u+.2,5.1)],n,0x35424a,13)
  for(let y of [1,4,5.08])bar(P(a,lean(y),y),P(b,lean(y),y),y===4?.06:.1,STEEL);bar(P(a,1.1,.95),P(a,.35,5.15),.06,STEEL)
  if(i%5===1||i%5===4)velocity(between(C.spot(...ring(a,.36)),C.spot(...ring(b,.36)),C.spot(...C0),Y),Q.l/2,4.62,2.5,.34,.02)
  face('trim',[P(a,0,5.25),P(b,0,5.25),P(b,1.3,5.25),P(a,1.3,5.25)],[0,-1,0],SLATE);face('trim',[P(a,0,5.25),P(b,0,5.25),P(b,0,5.42),P(a,0,5.42)],Q.n,ROOF)
  // the roof, the ring of windows in it, and the cap on top of them
  let k=t=>far(t)-12.4;face('shell',[P(a,0,5.42),P(b,0,5.42),P(b,k(b),6.75),P(a,k(a),6.75)],[Q.n[0]*.3,1,Q.n[2]*.3],ROOF,21);face('shell',[P(a,k(a),6.7),P(b,k(b),6.7),P(b,k(b),7.75),P(a,k(a),7.75)],Q.n,0x2f373c,13);for(let y of [6.85,7.62])bar(P(a,k(a)-.03,y),P(b,k(b)-.03,y),.13,PANEL);bar(P(a,k(a)-.03,6.8),P(a,k(a)-.03,7.7),.1,PANEL)
  face('shell',[P(a,k(a)-.6,7.8),P(b,k(b)-.6,7.8),P(b,far(b),8.35),P(a,far(a),8.35)],[0,1,0],ROOF,21);face('trim',[P(a,k(a)-.6,7.62),P(b,k(b)-.6,7.62),P(b,k(b)-.6,7.8),P(a,k(a)-.6,7.8)],Q.n,ROOF);face('trim',[P(a,k(a)-.6,7.62),P(b,k(b)-.6,7.62),P(b,k(b),7.7),P(a,k(a),7.7)],[0,-1,0],SLATE)}
 for(let t of [0,.24,.46,.72,1]){let a=P(t,1.25,.5),b=P(t,-.12,8);bar(a,a.map((v,i)=>v+(b[i]-v)*.66),.13,ROOF);bar(a.map((v,i)=>v+(b[i]-v)*.66),b,.075,ROOF)}
 // ---- its straight side, that looks over the roof of the hall
 let G=side([803.7,-8.8],[803.7,-25.3],[795,-20],Y);G.box(.2,1.3,-2.5,5.2,0,SLATE,{from:-.4});G.shape([[1.2,4],[16.5,4],[16.5,8.3],[4.1,7.75],[4.1,6.7],[1.2,5.45]],SLATE,.02);G.shape([[.1,5.25],[4.1,6.62],[4.1,6.8],[.1,5.43]],ROOF,.05);G.box(4.9,11.2,6.35,7.1,.09,tone(0xe9ebeb),{type:13});velocity(G,8.05,6.72,5.2,.44,.1)
 // ---- the hall: a board across the front, and cars in the dark behind it
 W.box(803.75,817.3,3.65,4.7,0,PANEL,{from:-.35});W.box(803.8,807,3.68,4.68,.01,tone(0xa4a8aa));lines(W,803.85,806.95,3.7,4.66,.015,0x7f8588,.17,.35);W.box(807,814.8,3.62,4.74,.09,tone(0xe9ebeb),{type:13});velocity(W,810.9,4.3,6.7,.56,.1);W.sign('E  X  C  L  U  S  I  V  E  S',811,3.79,6.4,.11,0x8f9498,.1)
 W.box(803.7,804.15,-2.5,3.65,-.02,SLATE,{from:-.5});W.box(816.5,817.3,-2.5,3.65,-.02,PANEL,{from:-.7});W.box(803.7,817.3,-2.5,4.7,-8,0x1c2023,{from:-8.2});for(let s of [803.9,817.2])W.box(s-.05,s+.05,-2.5,3.7,-.4,0x24292c,{from:-8});flat([[803.7,-10.3],[817.3,-10.3],[817.3,-18.2],[803.7,-18.2]].map(p=>C.spot(...p)),4.68,ROOF);soffit([[803.7,-10.3],[817.3,-10.3],[817.3,-18.2],[803.7,-18.2]],3.66,0x2b3033)
 for(let s of [811,812.45,813.9,815.35,816.4])W.box(s-.05,s+.05,0,3.3,-.05,0xe1e3e3,{from:-.13});for(let y of [.3,1.05,3.2])W.box(811,816.4,y,y+.09,-.05,0xe1e3e3,{from:-.12});W.box(804.4,804.46,-.3,.75,1.1,0xc9ccce,{from:1.04});W.box(805.5,805.56,-.3,.75,1.1,0xc9ccce,{from:1.04});W.box(804.4,805.56,.7,.76,1.1,0xc9ccce,{from:1.04})
 // ---- along Stanhope Road: a strip of windows on the wall of blocks
 let K=side([780.3,-42.2],ring(1,.95),[795,-30],Y),l=K.l,m=l/19.4;K.box(-.1,l,-4.6,.72,.05,STONE,{type:25,from:-.35});K.box(-.1,l,.72,.87,.1,PANEL,{from:-.35});K.box(0,l,.87,3.4,-.12,0x262d32,{type:13,from:-.35});for(let [i,s] of [2.2,8.4,14.6].entries())shown(K,s*m,1,3.7,[0xaab0b3,0x565d62,0x8d9296][i],-.1);step(.7*m,l-.1,1.13,s=>K.box(s-.05,s+.05,.87,3.4,.02,0xe1e3e3,{from:-.12}));for(let y of [.87,2.82,3.32])K.box(0,l,y,y+.09,.015,0xe1e3e3,{from:-.12})
 K.shape([[0,3.38],[l,3.38],[l,4.95],[7.5*m,5.5],[7.5*m,4.72],[0,4.72]],PANEL,.02);K.box(0,l,3.38,4.72,0,PANEL,{from:-.35});K.box(5.2*m,12.8*m,3.5,4.62,.1,tone(0xe9ebeb),{type:13});velocity(K,9*m,4.18,6.2,.52,.11);K.sign('E  X  C  L  U  S  I  V  E  S',9*m,3.7,5.9,.1,0x8f9498,.11)
 {let q=ring(1,.95);flat([[803.7,-18],[817.3,-18],[817.3,-41.3],[780.3,-42.2],q,C0].map(p=>C.spot(...p)),4.7,ROOF)}
 shell([[817.3,-10.3],[817.3,-41.3],[780.3,-42.2]],-4,4.9,PANEL,{top:null,skip:[2]})
 // the wall goes on at the kerb, higher, with a fence on it
 {let line=[[780.3,-42.3],[776.6,-46.4],[774.1,-51.4],[773.4,-57]];for(let i=1;i<line.length;i++){let F=side(line[i-1],line[i],[800,-52],Y);F.box(0,F.l,-4,.35,0,STONE,{type:25,from:-.3});F.box(0,F.l,.35,.45,.03,PANEL,{from:-.32});F.box(0,F.l,.45,2.1,-.1,tone(0x8b7a66),{type:6,from:-.16});stop_(...C.spot(...line[i-1]),.2,...C.spot(...line[i]))}}}}
}

// ================================================================ No. 227 Main Road, s 817 to 888: four storeys of white bands and strips of windows, the top one set back under a wide flat roof, over a long low row of shops with a red-brown board. The
// shops are behind a dark blue hoarding while they are being rebuilt
{const RED=tone(0x6b3833),BAND=tone(0xdfe1e4),STRIP=0x242c34,END=887.3
blocks.w227={plan:[[817.4,-16.3],[887.4,-16.3],[887.4,-26],[887.1,-39.8],[817.4,-39.8]],draw(){
 let W=wall(817.4,887.4,-16.3),{Y}=W,NAVY=tone(0x202c3d)
 // ---- the shops
 W.box(817.4,887.4,3.68,4.76,0,RED,{from:-.6});W.box(817.4,887.4,3.42,3.68,-.25,tone(0xb3aea5),{from:-.7});flat([[817.4,-16.9],[887.4,-16.9],[887.4,-26],[817.4,-26]].map(p=>C.spot(...p)),4.72,0xaaa89f);soffit([[817.4,-16.9],[887.4,-16.9],[887.4,-26],[817.4,-26]],3.44,0x55524d)
 W.box(817.4,880.4,-2.5,3.44,-2.6,0x59554f,{from:-3});for(let s=820.3,i=0;s<881;s+=5.6,i++){W.box(s-.2,s+.2,-2.5,3.44,-.45,tone(0x8f8a82),{from:-.9});let b=min(s+5.5,880.3);if(i%4===2)W.box(s+.3,b,1.9,3.2,-2.55,tone(0xb9bcbc),{type:13,from:-2.6});else W.shop(s+.25,b,.4,3.2,0x2b3034,{bay:1.35,out:-2.56,dark:true})}
 for(let s of [884.2,887.1])for(let o of [-.45,-5,-9])W.box(s-.2,s+.2,-2.5,3.44,o,tone(0x8f8a82),{from:o-.4});W.box(817.4,817.8,-2.5,3.7,-.1,tone(0x8f8a82),{from:-3})
 // the hoarding in front of them
 let H=side([818,-15.7],[888.6,-15.7],[850,-25],Y),O=tone(0xd9dcd8),at=s=>s-818;H.box(0,H.l,-2,2.02,0,NAVY,{type:13,from:-.06});step(0,H.l,2.4,s=>H.box(s-.02,s+.02,-1.5,2.02,.012,0x17202d,{type:13}));side([888.6,-15.7],[888.6,-24],[850,-25],Y).box(0,8.3,-2,2.02,0,NAVY,{type:13,from:-.06})
 for(let s of [821.3,831.8,848.3,863.4,880]){H.disc(at(s),1.05,.5,O,.02);H.disc(at(s),1.05,.44,NAVY,.026);H.shape([[at(s)-.2,1.02],[at(s)+.06,1.32],[at(s)+.02,1.1],[at(s)+.2,1.1],[at(s)-.08,.78],[at(s)-.02,1.02]],tone(0x67b07c),.032)}
 for(let s of [840.4,868.4]){H.sign('W30',at(s),1.2,1.5,.42,tone(0x8fae7c),.03);H.sign('WELLNESS & CARE',at(s),.7,2,.13,O,.03)}for(let [s,c] of [[829.4,0xe6dfe0],[866.6,0xe9e6da],[872.5,0xe3e6ea],[879.3,0xe3e6ea]]){H.box(at(s)-.28,at(s)+.28,1.15,1.95,.025,tone(c));H.box(at(s)-.2,at(s)+.2,1.62,1.82,.03,tone(0x5a6fa0));H.box(at(s)-.2,at(s)+.2,1.32,1.4,.03,0x8d9296)}
 stop_(...C.spot(818,-15.7),.1,...C.spot(888.6,-15.7));stop_(...C.spot(888.6,-15.7),.1,...C.spot(888.6,-24))
 // ---- the offices: from the front, the back, and the two ends
 let ends=[826.4,END],B=[[ends[0],-26],[ends[1],-26],[ends[1],-39.7],[ends[0],-39.7]],IN=[856,-33],walls=B.map((p,i)=>side(p,B[(i+1)%4],IN,Y));shell(B,4.6,14.1,STRIP,{top:0x8d8d8a,type:13})
 for(let [i,F] of walls.entries()){let L=F.l;for(let [y0,y1] of [[6.4,7.95],[9.35,11],[12.4,14.35]])F.box(-.28,L+.28,y0,y1,.3,BAND,{from:-.05});if(i!==2)for(let [y0,y1] of [[4.75,6.4],[7.95,9.35],[11,12.4]]){step(.05,L-.05,i?1.3:1.2,s=>F.box(s-.025,s+.025,y0,y1,.05,0x5f686f));step(.05,L-.05,5.55,s=>F.box(s-.06,s+.06,y0,y1,.07,0x8b9399));for(let y of [y0+.03,y1-.12])F.box(0,L,y,y+.08,.055,0x5f686f)
   for(let s=.6,k=0;s<L-1.4;s+=1.2,k++){let h=hash(k+i*77+y0*9,3);if(h>.55)rect(F,s+.08,s+1.05,y0+(h>.8?.12:.5),y1-.14,.012,h>.87?0x8f979b:h>.7?0x4a5561:0x37424c,13)}}}
 walls[0].sign('227',29.6,10,1.4,.52,0x24282c,.31)
 // the top floor under its roof, whose underside slopes up to the edge
 {let R=[[831,-28.6],[883.2,-28.6],[883.2,-37.4],[831,-37.4]];shell(R,14.3,16,tone(0xcfcfca),{top:null});for(let i of [0,1,3]){let F=side(R[i],R[(i+1)%4],IN,Y);step(1,F.l-1,i?3:5.2,s=>{for(let k of [-1.9,-.62,.66])if(s+k>.1&&s+k+1.24<F.l){F.pane(s+k+.6,14.72,1.2,.82,{nx:1,ny:1,out:.02,rim:.05,frame:0x9aa0a4})}})}walls[0].box(19.2,24.4,14.36,15.8,-2.4,tone(0xcdd3d8),{type:13,from:-2.7});walls[0].box(20.4,24.2,14.5,15.7,-2.38,0x37424c,{type:13})
 let E=shrink(B,-.15),y0=16.45,y1=17.05,g=B.map((p,i)=>C.spot(...E[i])),r=R.map(p=>C.spot(...p));flat(g,y1,0xc9cac8);for(let i=0;i<4;i++){let j=(i+1)%4,n=walls[i].n;face('shell',[[g[i][0],Y+y0,g[i][1]],[g[j][0],Y+y0,g[j][1]],[g[j][0],Y+y1,g[j][1]],[g[i][0],Y+y1,g[i][1]]],n,tone(0xb5b8ba));face('trim',[[g[i][0],Y+y0,g[i][1]],[g[j][0],Y+y0,g[j][1]],[r[j][0],Y+15.85,r[j][1]],[r[i][0],Y+15.85,r[i][1]]],[n[0]*.1,-1,n[2]*.1],tone(0xa3a6a8))}}
 // the end towards Wilderness Road stands on a wall of the same red-brown, and so does the back
 side([END,-26],[END,-39.7],IN,Y).box(0,13.7,-3,4.75,.05,RED,{from:-.4});side([817.4,-39.8],[END,-39.8],IN,Y).box(0,END-817.4,-3,4.75,.05,tone(0x8f8a82),{from:-.4});side([817.4,-26],[817.4,-39.8],IN,Y).box(0,13.8,-3,4.75,.02,tone(0x8f8a82),{from:-.4});flat([[817.4,-26],[826.4,-26],[826.4,-39.8],[817.4,-39.8]].map(p=>C.spot(...p)),4.74,0xaaa89f)
 {let F=side([END,-26],[END,-39.7],IN,Y);F.pane(9.6,1,1.1,1.3,{nx:2,out:.06});F.pane(4,.2,1,2.1,{nx:1,out:.06})}}}
}

// ================================================================ The library on the corner of Wilderness Road, far behind its trees: a steep green roof behind a white gable with a flat top, and low white rooms in front with brown shutters
{const CREAM=tone(0xdcd7cb),ROOF=tone(0x40594a),BROWN=0x4a3229,PLAN=[[934.4,-42.2],[950.4,-35.7],[954,-37.7],[961,-52.7],[958.4,-53.8],[967,-72.8],[951.1,-79.4]],IN=[952,-56]
blocks.library={plan:PLAN,draw(){
 let Y=26.55;level(Y);let L=side(PLAN[0],PLAN[1],IN,Y),H=side([937.6,-49.9],[952.2,-43.9],IN,Y),B=side(PLAN[6],PLAN[5],IN,Y),l=L.l,h=H.l,shut={frame:BROWN,glass:0x5b3f34}
 hull(L,0,10.6,0,9,-3,3.7,CREAM,{top:0x77777a});L.box(5,10.5,-3,4.4,.34,CREAM,{from:-.1});L.box(6.7,10.5,4.4,6.2,.34,CREAM);L.shape([[5,4.4],[6.7,4.4],[6.7,6.2]],CREAM,.34)
 L.box(6.9,9.8,-.4,3.3,.37,BROWN);L.box(8.31,8.39,-.4,3.3,.39,0x33231c);L.box(6.6,10.1,3.3,3.55,.6,CREAM);panes(L,5.6,6.4,1.8,3,{n:1,out:.35,...shut});panes(L,3,4.2,1,2,shut);panes(L,13.6,14.9,1,2,shut);panes(L,11,11.5,1.2,2.6,{n:1,...shut})
 hull(L,10.5,l,.02,6,-3,3.2,CREAM,{top:null});plane([at(L,10.4,-.35,3.15),at(L,l+.2,-.35,3.15),at(L,l+.2,6,6.3),at(L,10.4,6,6.3)],ROOF,{type:21,kind:'shell'});L.box(10.4,l+.2,3,3.16,.37,0x35463c,{from:.2});shell([[950.2,-36],[954,-37.7],[961,-52.7],[957.2,-54.4]],-3,3.7,CREAM,{top:0x9a9a94})
 hull(H,0,h,.02,31,-3,4.2,CREAM,{top:null});for(let a of [-.3,h+.3])plane([at(H,a,.1,3.95),at(H,a,31.2,3.95),at(H,h/2,31.2,11.2),at(H,h/2,.1,11.2)],ROOF,{type:21,kind:'shell'})
 H.shape([[0,-3],[h,-3],[h,4.3],[h/2+.93,11.35],[h/2+.93,12.3],[h/2-.93,12.3],[h/2-.93,11.35],[0,4.3]],CREAM,.12);for(let [a,b] of [[0,h/2-.9],[h,h/2+.9]])stroke(H,[[a,4.35],[b,11.45]],.3,tone(0xeeeae0),.2);H.box(h/2-1.05,h/2+1.05,12.25,12.42,.22,tone(0xeeeae0),{from:-.4});H.box(h/2-.93,h/2+.93,10,12.3,-.02,CREAM,{from:-.6})
 B.shape([[0,-3],[B.l,-3],[B.l,4.2],[B.l/2,11.1],[0,4.2]],CREAM,.25)}}
}

// ================================================================ Hi-Q and Auto 1, s 980 to 1044: a workshop for tyres under a roof of low zigzags, and a shop for car parts in front of it whose black board is full of brands
{const BLUE=tone(0x2c4190),YELLOW=tone(0xe3b52a),BLACK=0x15171a,RED=tone(0xb4252d),LIGHT=tone(0xd8d8d4),SHEET=tone(0xb7bab8)
const PLAN=[[980.2,-28.1],[980.4,-17.6],[1011.4,-18.5],[1011.3,-20.3],[1014.8,-20.4],[1015,-10.9],[1043.7,-11.6],[1043.2,-29.8]]
// a net on four posts that keeps the sun off cars
const net=(s,d,w,h)=>{let W=side([s-w/2,d+w/2],[s+w/2,d+w/2],[s,d],0),y=max(...[-1,1].flatMap(i=>[-1,1].map(j=>gnd(...C.spot(s+i*w/2,d+j*w/2)))));level(y);let p=[[0,0],[w,0],[w,w],[0,w]].map(([a,b])=>at(W,a,b,h)),m=at(W,w/2,w/2,h+1.05);for(let i=0;i<4;i++){let q=[p[i],p[(i+1)%4],m,m];plane(q,tone(0xc3c6c2));plane(q.map(v=>[v[0],v[1]-.03,v[2]]),0x9b9f9b,{way:[0,-1,0]});bar([p[i][0],y-1,p[i][2]],p[i],.08,0x8d9291);let [x,,z]=p[i];stop_(x,z,.08)}}
blocks.hiq={plan:PLAN,draw(){
 for(let q of [[975.7,-18.6,5.4,2.35],[975.9,-24.4,5.4,2.35],[982.4,-13.4,5.2,2.35]])net(...q)
 let W=wall(980.3,1011.4,-17.6,-18.5),Z=[[979.5,3.5],[984,4.35],[987.8,3.7],[991.5,4.3],[995,3.7],[998.8,4.25],[1003,3.75],[1006,4.35],[1011.8,3.45]]
 shell([[980.3,-17.7],[1011.4,-18.6],[1011.4,-28.9],[980.2,-28.1]],-2.5,3.45,LIGHT,{top:null,skip:[0]});W.box(980.3,1011.4,-2.5,3.5,-6,0x1b1e20,{from:-6.2});soffit([[980.4,-17.9],[1011.3,-18.8],[1011.3,-24.6],[980.3,-23.8]],2.72,0x8d8f8c);flat([[980.4,-17.7],[1011.4,-18.6],[1011.4,-28.9],[980.2,-28.1]].map(q=>C.spot(...q)),3.42,0x9fa19d)
 for(let s of [980.65,984.9,988.3,991.7,995.2,998.6])W.box(s-.2,s+.2,-2.5,2.75,-.1,0x8d9294,{from:-.5});for(let [s,c] of [[983,0x3c4348],[993.4,0x23272a]])W.box(s-.8,s+.8,-.6,1.55,-4.6,c,{type:13,from:-5.6})
 // the closed part, with posters on its panes
 W.box(998.6,1011.4,-2.5,2.75,-.2,LIGHT,{from:-.5});W.box(1002.1,1005.2,-.6,2.5,-.18,0x202427,{type:13});for(let [a,b,words] of [[998.9,1001.8,'YOUR TYRES'],[1005.4,1008.6,"SA'S TRUSTED"]]){W.box(a,b,.2,2.5,-.17,tone(0xd9dfe4),{type:13});W.sign(words,(a+b)/2,2.02,(b-a)*.86,.3,0x39424c,-.16);W.sign('TYRE FITMENT CENTRE',(a+b)/2,1.6,(b-a)*.8,.15,0x5b656f,-.16)}panes(W,1008.8,1011.2,.2,2.5,{n:2,out:-.17,glass:tone(0xc9ced1)});W.box(1008.9,1011.1,1,1.25,-.15,0x4a5157)
 W.box(980.3,1011.4,2.72,3.5,0,LIGHT,{from:-.5});W.box(986.7,1003.4,2.74,3.48,.06,BLUE,{type:13});for(let s of [989.5,995.1,1000.6]){W.sign('Hi-Q',s,3.11,1.25,.42,YELLOW,.07)}for(let s of [992.4,998])W.sign('TYRES & AUTOCARE',s,3.13,2.1,.2,0xe6e8ea,.07)
 W.shape([[980.3,3.48],...Z.slice(1,-1),[1011.4,3.48]],LIGHT,.01);for(let i=1;i<Z.length;i++){let [a,y]=Z[i-1],[b,v]=Z[i];plane([at(W,a,-.6,y),at(W,b,-.6,v),at(W,b,10.6,v),at(W,a,10.6,y)],SHEET,{type:21,kind:'shell'});plane([at(W,a,-.6,y-.06),at(W,b,-.6,v-.06),at(W,b,0,v-.06),at(W,a,0,y-.06)],0x8a8c88,{way:[0,-1,0]});stroke(W,[[a,y-.08],[b,v-.08]],.24,tone(0xdcdcd8),.61+i%2*.004)}
 // ---- Auto 1
 let V=wall(1014.9,1043.7,-10.9,-11.6),{Y}=V;V.body(1014.9,1043.7,-2.5,4.35,17.8,LIGHT,{out:-.02,top:0xb0b2ae});V.box(1014.9,1043.7,-2.5,.7,.04,0x55585a);V.box(1014.9,1042.1,.7,3.1,-.01,0xd9dbda,{from:-.05})
 let P=side([1014.75,-20.3],[1014.9,-10.9],[1030,-15],Y);P.box(0,P.l+.4,3.1,4.6,.1,BLUE,{type:13,from:-.1});for(let [a,w] of [[1.4,1.4],[8,2.3]])P.sign('Hi-Q',a,3.86,w,w*.32,YELLOW,.11);P.sign('TYRES & AUTOCARE',4.6,3.86,3.2,.32,0xe6e8ea,.11);for(let [a,b] of [[.3,3],[3.2,6],[6.2,9.2]])panes(P,a,b,.75,2.95,{n:1,out:.01,frame:0xdfe1e1,glass:tone(0xccd3da)});P.sign("IT'S TIME FOR",7.7,2.3,2.5,.3,0x39424c,.03);P.sign('A CHANGE',7.7,1.85,1.9,.3,0x39424c,.03)
 V.box(1014.4,1018.3,3.1,4.6,.46,BLUE,{type:13,from:-.1});V.sign('Hi-Q',1016.35,3.86,2.7,.82,YELLOW,.47);V.box(1018.3,1042.3,3.1,4.6,.45,BLACK,{type:13,from:-.1});V.box(1018.3,1042.3,3.22,3.36,.462,RED)
 V.sign('AUTO',1028.7,4.18,1.9,.5,0xe9eaea,.465);V.sign('1',1030.1,4.25,.5,.66,RED,.465);V.sign('CAR PARTS & ACCESSORIES',1029.3,3.62,2.7,.18,0xe9eaea,.465)
 for(let [s,c,ink,words] of [[1019.1,0xe4e5e3,0x4a4f52,'SACHS'],[1020.5,0xe9ece2,0x79a03c,'WILLARD'],[1021.9,RED,0xf0e4e2,'FERODO'],[1023.25,0xe9e9e6,0x24282b,'FILTRON'],[1024.65,tone(0x2e55a6),0xe6e8ea,'GABRIEL'],[1025.9,0xe9e9e6,0xc99a22,'SHELL'],[1027.2,0xe9e9e6,RED,'CASTROL'],[1031.2,RED,0xf0e4e2,'BOSCH'],[1032.4,0xe9e9e6,0x3a4046,'ATE'],[1033.6,RED,0xf0e4e2,'TOTAL'],[1034.8,YELLOW,0x24282b,'DUNLOP'],[1036,0xe9e9e6,0x2a4f94,'GATES'],[1037.2,0xe9e9e6,RED,'NGK'],[1038.4,0xdfe8ee,0x2f6fa8,'LUK'],[1039.6,tone(0xdcc040),0x24282b,'HELLA'],[1040.8,0x24282b,RED,'KYB']]){V.box(s-.57,s+.57,3.72,4.42,.47,c,{type:13});V.sign(words,s,4.07,.9,.2,ink,.475)}
 {let S=[[1015,1018.3,0],[1018.4,1020,1],[1020.1,1021.5,1],[1021.6,1023.3,9],[1023.4,1025,1],[1025.1,1026.8,2],[1026.9,1028.4,1],[1028.5,1030.2,2],[1030.3,1031.9,1],[1032,1033.5,1],[1033.6,1035.1,3],[1035.2,1036.8,3],[1036.9,1038.5,1],[1038.6,1040.3,1],[1040.4,1041.9,3]]
  for(let [i,[a,b,k]] of S.entries()){V.box(a+.05,b-.05,k===9?-.4:.76,2.94,.02,k===9?0x15181a:k===0?tone(0xd5dbe1):k===3?0x57282a:k===2?0x8d9395:0x4f565a,{type:13});if(k===9){V.box((a+b)/2-.04,(a+b)/2+.04,0,2.7,.04,0xcdd0d0);continue}V.box(a+.05,b-.05,2.62,2.94,.03,k===1&&i%2?0x3f4a3f:0x24292c,{type:13});if(k)for(let j=0;j<3;j++){let x=a+.4+(b-a-.8)*hash(i*7+j,1),y=1.15+j*.52;V.disc(x,y,.2,k===3?0x7c5a58:0x747c80,.032+j*.002);V.disc(x,y,.07,0x2c3134,.036+j*.002)}}
  V.sign("IT'S TIME FOR",1016.65,2.36,2.9,.32,0x39424c,.035);V.sign('A CHANGE...',1016.65,1.88,2.4,.32,0x39424c,.035);V.sign('LET US CARE FOR YOUR CAR',1016.65,1.12,2.9,.16,0x39424c,.035)}
 // the blue flag on its pole
 {let [x,z]=C.spot(995,-12.6),g=gnd(x,z);level(g);let f=side([994.75,-12.6],[995.25,-12.6],[995,-15],g);turned('trim',x,z,[[.07,-.1],[.06,6.9]],8,0xd9dcdc);f.box(.02,.48,4.1,6.95,.04,BLUE,{type:13,from:-.04});f.sign('Hi-Q',.25,5.5,2.2,.3,YELLOW,.05,true);stop_(x,z,.1)}}}
}

// ================================================================ Flats of brown brick behind Hi-Q: six floors with white bands between them, in two blocks that stand at an angle
{const PLAN=[[1002.3,-60.4],[991.8,-36.8],[1002.6,-32],[1008.7,-45.7],[1012.5,-44],[1010.5,-39.5],[1026,-32.6],[1030.6,-43],[1015.2,-49.8],[1014.3,-47.7],[1010.5,-49.4],[1013.2,-55.6]],BRICK=tone(0x9d7150),BAND=tone(0xdedddb)
blocks.harfield={plan:PLAN,draw(){
 let Y=26;level(Y);shell(PLAN,-2.5,18.9,BRICK,{type:20,top:0x6b6c6c});let F=sides(PLAN,Y),ROWS=[17.5,14.75,11.95,9.2,6.4,3.6]
 for(let W of F)for(let [y0,y1] of [[18.75,19.9],[16.1,16.75],[13.3,14],[10.4,11.2],[7.6,8.3],[4.85,5.5],[2.05,2.7]])W.box(-.07,W.l+.07,y0,y1,.09,BAND,{from:-.05})
 for(let [n,list] of [[0,[[2,3.8],[6,7.8],[10.4,12.2],[14.6,16.4],[18.8,20.6],[22.6,24]]],[1,[[5.3,6.2],[8.7,9.6]]],[2,[[1,2.9],[4.6,6.5],[8.2,10.1],[11.6,13.5]]],[5,[[1.1,3.9],[8.5,10.8],[12.3,15.1]]],[6,[[1.4,3.2],[4.9,6.7],[8.3,10]]],[7,[[1.5,3.8],[6,8.3],[11,13.4]]],[11,[[2,4],[7,9]]]])for(let y of ROWS)for(let [a,b] of list){let small=b-a<1;panes(F[n],a,b,y+(small?.3:.05),y+1.2,{n:small?1:b-a>2?3:2,frame:0x3a3431,glass:hash(a*9+y,n)>.62?0x7a868e:0x2b343c})}
 panes(F[1],1.9,4.1,17.5,18.7,{n:3,frame:0x3a3431});F[1].box(6.9,7.7,2.7,18.75,.02,0x3b2c24);for(let y of ROWS){F[5].box(5.1,7.8,y-.65,y+1.25,.02,0x24272a,{type:13});F[5].box(5.05,7.85,y-.65,y-.05,.16,tone(0x8f8f8c),{from:.02});F[5].box(5.05,7.85,y+.05,y+.13,.16,0xdedddb,{from:.1})}
 // the stairs between the two blocks, and the aerials on top of them
 shell([[1008.6,-45.8],[1012.6,-44],[1014.4,-47.8],[1010.4,-49.6]],18,21.6,tone(0x8d6a50),{top:0x8b8d8c,type:20});for(let i=0;i<7;i++){let [x,z]=C.spot(1009.4+i*.62,-46+(i%3)*1.2),h=23.4+i%3*.8;bar([x,Y+(i>4||!i?17:21),z],[x,Y+h,z],.09,0xb9bcbd);bar([x,Y+h-1.9,z],[x,Y+h-.2,z],.26,0xcfd1d1)}}}
}

// ================================================================ The eye hospital, s 1047 to 1103: a long low base with a band of grey metal and pale trees printed on its panes, and a white grid of windows on top of it that stands back
{const METAL=tone(0x8f8d88),PLASTER=tone(0xd2d1cd),PIER=tone(0xaba79e),DARK_=0x1d2327,LINE=[[1047.4,-9.7],[1093,-8.7],[1096.6,-12.8],[1103,-39]],PLAN=[...LINE,[1053.5,-40.5],[1047.2,-24]],IN=[1072,-25]
// a pane with trees on it, in pale lines
const trees=(W,a,b,y0,y1,o)=>{W.box(a,b,y0,y1,o,tone(0x9a9a86));let n=max(1,round((b-a)/2.3)),c=tone(0xd3d0b4),h=y1-y0;for(let i=0;i<n;i++){let x=a+(b-a)*(i+.5)/n,k=.8+.3*hash(x,2),L=(p,w)=>stroke(W,p.map(([u,v])=>[min(b-.03,max(a+.03,x+u*k)),y0+v*h]),w,c,o+.004);L([[0,0],[-.04,.36],[0,.55]],.1);L([[-.03,.36],[-.42,.66],[-.5,.96]],.05);L([[-.03,.42],[.4,.7],[.62,.98]],.05);L([[0,.55],[-.12,.8],[.05,.99]],.045);L([[-.25,.53],[-.75,.7],[-1,.82]],.035);L([[.2,.57],[.66,.66],[.95,.86]],.035);L([[-.42,.66],[-.75,.9]],.03);L([[.4,.7],[.32,.97]],.03)}}
const cross=(W,s,y,r,o)=>{let G=tone(0x5da06a);W.disc(s,y,r,0xe9ece8,o);W.disc(s,y,r*.84,G,o+.004);W.box(s-r*.5,s+r*.5,y-r*.15,y+r*.15,o+.008,0xf1f3ef);W.box(s-r*.15,s+r*.15,y-r*.5,y+r*.5,o+.009,0xf1f3ef)}
blocks.eye={plan:PLAN,draw(){
 let Y=26.95;level(Y);let W=side(LINE[0],LINE[1],IN,Y),K=side(LINE[1],LINE[2],IN,Y),S=side(LINE[2],LINE[3],IN,Y),l=W.l,a=s=>(s-1047.4)*l/45.6,turn=[1097.95,-18.3]
 shell(PLAN,-4,6.2,PLASTER,{top:0x55595c,skip:[0,1]});band([LINE[0],LINE[1],LINE[2],turn],IN,.02,5.3,6.24,tone(0xc4c3be),{from:-.4});band([LINE[0],LINE[1]],IN,.36,3.55,5.35,METAL,{from:-.3});lines(W,0,l,3.58,5.33,.362,tone(0x8b8983),1.02,.05);lines(W,0,l,5.38,6.2,.022,tone(0x9d9c97),3.4,.012);band([LINE[1],LINE[2],turn],IN,.34,3.55,5.35,PLASTER,{from:-.3})
 for(let F of [W,K,S]){F.box(0,F.l,6.62,6.66,-.1,0xb5b9bb,{from:-.14});step(0,F.l,2.2,s=>F.box(max(0,s-.02),min(F.l,s+.02),6.2,6.66,-.1,0xb5b9bb,{from:-.14}))}
 // ---- under the band: piers, and between them panes with trees, posters, doors and glass
 W.box(0,l,-4,3.6,-1.4,DARK_,{type:13,from:-1.6});W.box(0,l,-4,.62,-1,0x66686a,{from:-1.45});soffit([[1047.5,-9.7],[1093,-8.8],[1093.4,-10.6],[1047.5,-11.3]],3.56,0x8d8d88);W.box(0,.5,-4,3.56,-.02,PIER,{from:-1.6})
 for(let s of [1053.25,1059.1,1064.2,1069.6,1074.95,1080,1085.2,1090.8])W.box(a(s)-.18,a(s)+.18,-4,3.56,-.85,PIER,{from:-1.5});for(let [u,v] of [[1048.1,1050.3],[1053.5,1058.9],[1059.3,1064],[1085.5,1090.6],[1091,1093]])trees(W,a(u),a(v),.7,3.1,-1.37)
 W.box(a(1050.3),a(1053.1),-4,3.56,-1.3,tone(0xa29d92),{from:-1.5});W.box(a(1051.2),a(1052.45),.4,2.5,-1.28,0x3f4244);W.box(a(1050.5),a(1053),-1,.4,-.7,tone(0x8f8c85),{from:-1.4});W.box(a(1050.5),a(1053),-1,.2,-.4,tone(0x8f8c85),{from:-1.4})
 W.box(a(1064.5),a(1069.3),.7,3.1,-1.37,tone(0x7f93b0),{type:13});for(let [s,y,r,c] of [[1065.6,2.3,.34,0x7a4f3a],[1065.6,1.35,.55,0xe6e8ea],[1067.2,2.45,.3,0x23201e],[1067.2,1.6,.5,0x3f6fb0],[1068.5,2.1,.32,0xb98a6c],[1068.5,1.2,.52,0xd9dde4]])W.disc(a(s),y,r,tone(c),-1.36+y*.002);W.box(a(1064.5),a(1069.3),.72,.98,-1.352,0xe9ebee);for(let s of [1066.1,1067.75])W.box(a(s)-.03,a(s)+.03,.7,3.1,-1.34,0xb9bdc0)
 for(let [u,v,n] of [[1069.8,1074.75,4],[1075.15,1079.8,3],[1081.55,1085,2]]){for(let i=0;i<=n;i++){let s=a(u)+(a(v)-a(u))*i/n;W.box(s-.04,s+.04,.05,3.1,-1.34,0x8f9598,{from:-1.42})}for(let y of [.05,2.5,3.04])W.box(a(u),a(v),y,y+.07,-1.345,0x8f9598,{from:-1.42})}W.box(a(1080.25),a(1081.45),.7,3.1,-1.36,tone(0xd9d0a6),{type:13});W.sign('Clinic',a(1080.6),1.9,1.6,.34,0x7f7a5e,-1.35,true)
 // ---- its boards
 let ESS=tone(0xd9d6c8),INK_=0x23282b;W.box(a(1067.4),a(1073.7),4.08,4.86,.5,tone(0xe4e6ea),{type:13});W.sign('Life',a(1068.2),4.47,.95,.42,tone(0x343f7c),.51);W.sign('Peninsula Eye Hospital',a(1071.2),4.44,4.3,.27,tone(0x343f7c),.51)
 band([[1079.9,-8.99],LINE[1],LINE[2],[1097.85,-17.9]],IN,.5,3.95,5.2,INK_,{from:.3,type:13});W.sign('Essential Health',a(1085.4),4.6,4.9,.42,ESS,.51);W.sign('PHARMACY',a(1090.4),4.6,3.5,.36,ESS,.51);cross(W,a(1092.75),4.58,.3,.51);K.sign('Essential Health',K.l/2+.2,4.83,3.7,.32,ESS,.51);K.sign('Pharmacies',K.l/2+.2,4.35,2.5,.32,ESS,.51);cross(S,.7,4.58,.3,.51);S.sign('PHARMACY',2.95,4.58,3.6,.4,ESS,.51)
 // ---- the way in at the corner, and the side along Harfield Road
 K.box(0,K.l,-4,3.6,-1.1,DARK_,{type:13,from:-1.3});for(let s of [1.4,2.6,3.8,5])K.box(s-.05,s+.05,-.6,3,-1.05,0xdfe1e1,{from:-1.12});K.box(1.4,5,2.5,3,-1.06,tone(0x8d6a5a),{type:13});K.sign('ENTRANCE',3.2,2.75,1.8,.2,0xe9ebeb,-1.05);soffit([[1092.6,-8.9],[1093,-8.8],[1096.5,-12.8],[1096.6,-13.6],[1095,-13.4],[1091.6,-10]],3.56,0x8d8d88);K.box(-.15,.4,-4,3.56,-.05,PLASTER,{from:-.6});K.box(K.l-.4,K.l+.1,-4,3.56,-.05,PLASTER,{from:-.6})
 S.box(0,5.2,3.1,3.55,.02,DARK_,{type:13});trees(S,.15,4.6,.4,3.1,.02);S.box(6,7.2,3.3,4.1,.05,tone(0x3f5fb0),{type:13});S.box(6.15,7.05,3.75,3.85,.06,0xdfe4ec);S.box(6.15,6.8,3.5,3.58,.06,0xdfe4ec);for(let [u,v] of [[17,18.2],[18.7,20.2],[22,23.2],[25.1,26.7]])panes(S,u,v,-.8,1.3,{n:1,frame:0x6b6f71});for(let u of [12.5,16.6])S.box(u-.04,u+.04,-3,5.6,.03,0xb0afab);for(let [u,y] of [[11.3,2.6],[18.3,3],[19,3]])S.box(u-.25,u+.25,y,y+.45,.2,0x9a9d9e)
 // ---- the offices on top
 let T=[[1059.1,-16.8],[1091.2,-16.8],[1091.2,-32.6],[1059.1,-32.6]],GRID=tone(0xd9d8d5),SPAN=tone(0xaaa8a3),TOP=20.75,FLOORS=[9.4,12.3,15.2,18.15],walls=sides(T,Y),F=walls[0],b=s=>s-1059.1;shell(shrink(T,1),6.2,8.6,0x34393c,{top:null,type:13});shell(T,8.6,TOP,SPAN,{top:0xb5b6b3})
 for(let [i,G] of walls.entries())for(let y of [8.5,11.35,14.25,17.15,20.4])G.box(-.35,G.l+.35,y,y+.3,.36,GRID,{from:-.02});for(let s of [1059.1,1064.2,1069.5,1074.8,1080.05,1085.4,1091.2])F.box(b(s)-.16,b(s)+.16,8.6,TOP,.34,GRID);for(let [u,v] of [[1059.2,1064.1],[1085.5,1091.1]])F.box(b(u),b(v),8.6,TOP,.12,GRID)
 for(let y of FLOORS){for(let s of [1064.8,1070.1,1075.4,1080.7]){F.box(b(s),b(s)+4.1,y,y+1.78,.02,0x26364a,{type:13});for(let i=1;i<4;i++)F.box(b(s)+i*1.025-.02,b(s)+i*1.025+.02,y,y+1.78,.03,0x4a5a6c);if(hash(s,y)>.35)rect(F,b(s)+1+hash(y,s)*1.6,b(s)+2+hash(y,s)*1.6,y+.9,y+1.08,.026,0xa9b6bd,13)}for(let s of [1059.6,1062.2,1086.1,1088.8])F.pane(b(s)+.7,y,1.4,1.42,{nx:1,ny:1,out:.13,rim:.07,frame:0xb9bab8})}
 for(let y of FLOORS)for(let s=1.6;s<31;s+=4.2)walls[2].pane(s+1.4,y,2.8,1.6,{nx:3,ny:1,rim:.05,frame:0x8d9296});for(let y of FLOORS)for(let i=0;i<5;i++)walls[3].shape([[1.2+i*3,y],[2.9+i*3,y],[i%2?1.2+i*3:2.9+i*3,y+1.7]],0x2b343b,.02,13);F.box(-.1,.25,8.6,22.6,.4,GRID,{from:-1.6});F.box(0,32.1,20.72,20.8,.45,0x9fb4bd,{type:13,from:.36});step(.4,31.6,2.6,s=>F.box(s-.02,s+.02,TOP,TOP+.5,.2,0xb9bdbf,{from:.16}));F.box(.4,31.6,TOP+.46,TOP+.5,.2,0xb9bdbf,{from:.16})
 let TW=tone(0xc3c2be),E=[[1091.2,-19],[1094.6,-19],[1094.6,-28.6],[1088,-28.6],[1088,-19]];shell(E,6.2,23.2,TW,{top:0xaeafac});let e=sides(E,Y)[1];e.sign('Kingsbury Hospital',e.l/2,21.6,7,.6,0x4a4f55,.03);e.sign('Medical Suites',e.l/2,20.6,5.4,.6,0x4a4f55,.03);shell([[1055.3,-24],[1059.1,-24],[1059.1,-30],[1055.3,-30]],6.2,16.8,tone(0xaeada8),{top:0x9c9d9a});shell([[1066,-21],[1084,-21],[1084,-28],[1066,-28]],TOP,22.1,tone(0xb5b6b4),{top:0x9a9c9b});shell([[1071,-20.4],[1074,-20.4],[1074,-24],[1071,-24]],TOP,22.8,0x8d9294,{top:0x55595c})}}
}

// ================================================================ The cottages, s 1113 to 1151: one low white row under tiled roofs, with party walls that stand up above the tiles, a gable now and then, and front doors right on the pavement
{const LIME=tone(0xe9e7e2),TILE=tone(0x93503c),BROWN_=tone(0x7d5a45),DARK_=0x23282b,BLUE=tone(0x3f63a8)
const party=(W,s,b,ye,yr)=>{let m=b/2,a=at(W,s-.2,0,0),c=at(W,s+.2,0,0),way=c.map((v,i)=>v-a[i]);for(let [o,k] of [[-.2,-1],[.2,1]])plane([at(W,s+o,-.32,ye-.4),at(W,s+o,b,ye-.4),at(W,s+o,b,ye+.35),at(W,s+o,m,yr+.35)],LIME,{way:way.map(v=>v*k)}),plane([at(W,s+o,-.32,ye-.4),at(W,s+o,m,yr+.35),at(W,s+o,-.32,ye+.35),at(W,s+o,-.32,ye-.1)],LIME,{way:way.map(v=>v*k)})
 plane([at(W,s-.2,-.32,ye+.35),at(W,s+.2,-.32,ye+.35),at(W,s+.2,m,yr+.35),at(W,s-.2,m,yr+.35)],LIME);plane([at(W,s-.2,b,ye+.35),at(W,s+.2,b,ye+.35),at(W,s+.2,m,yr+.35),at(W,s-.2,m,yr+.35)],LIME);W.box(s-.2,s+.2,-1.5,ye+.35,.32,LIME,{from:-.1})}
const barred=(W,a,b,y0,y1,o=.02)=>{W.box(a-.07,b+.07,y0-.07,y1+.07,o,0xe9ebeb);W.box(a,b,y0,y1,o+.006,DARK_,{type:13});step(a,b,.32,s=>W.box(s-.022,s+.022,y0,y1,o+.05,0xe4e6e6,{from:o}));for(let y of [y0,(y0+y1)/2,y1-.04])W.box(a,b,y,y+.04,o+.052,0xe4e6e6,{from:o})}
const chimney=(W,s,b,y0,y1,w=.7)=>{hull(W,s-w/2,s+w/2,b-.35,b+.35,y0,y1,LIME);hull(W,s-w/2-.07,s+w/2+.07,b-.42,b+.42,y1-.18,y1-.06,tone(0xd2cfc8))}
// number 247, on the corner: a shop under a verandah with a frill of blue and white
blocks.cot247={plan:[[1113.6,-8.5],[1121.2,-8.4],[1121.2,-22],[1113.4,-22]],draw(){
 let Y=28.05;level(Y);let W=side([1113.6,-8.5],[1121.2,-8.4],[1118,-15],Y),l=W.l,N=side([1113.6,-8.5],[1113.4,-22],[1118,-15],Y)
 hull(W,0,l,0,9.2,-2,3.4,LIME,{top:null});saddle(W,0,l+.6,-.3,9.5,3.35,2.5,TILE,{ends:LIME});party(W,.2,9.2,3.35,5.85);hull(W,0,l,9.2,13.4,-2,2.8,LIME,{top:0xdfe0de});chimney(W,l-.7,4.6,4.6,6.5)
 for(let [a,b,n] of [[1,2.75,3],[3.1,4.8,3],[5.2,6.9,3]]){W.box(a-.08,b+.08,.3,2.4,.03,0xdfe1df);panes(W,a,b,.4,2.32,{n,out:.034})}W.sign('CAFE 247',3.95,1.55,1.3,.26,0xe6e4da,.05)
 plane([at(W,.35,-1.35,2.75),at(W,l+.1,-1.35,2.75),at(W,l+.1,0,3.25),at(W,.35,0,3.25)],tone(0xe4e6e4),{type:21});plane([at(W,.35,-1.35,2.7),at(W,l+.1,-1.35,2.7),at(W,l+.1,0,3.2),at(W,.35,0,3.2)],0xb9bab6,{way:[0,-1,0]});for(let i=0,n=28,w=(l-.25)/n;i<n;i++)W.box(.35+i*w,.35+(i+1)*w,2.42,2.76,1.36,i%2?0xe6e8ea:BLUE,{from:1.33})
 for(let a of [.45,l/2,l])W.column(a,1.25,2.75,.05,0xe3e5e3,{square:true});W.box(.8,3,-1,.55,.35,tone(0x5d6f45),{type:18,from:.02});W.box(5,6.9,-1,.55,.35,tone(0x5d6f45),{type:18,from:.02})
 for(let a of [2.6,6.4]){N.pane(a,.9,1.1,1.35,{nx:2,ny:2,out:.02,frame:0xe3e5e3});for(let k of [-1,1])N.box(a+k*.86-.27,a+k*.86+.27,.85,2.3,.05,0x39424a,{type:6})}}}
// number 249: a white gable beside a little porch with its number over the door
blocks.cot249={plan:[[1121.2,-8.2],[1132.4,-8.3],[1132.4,-25.2],[1121.2,-25.2]],draw(){
 let Y=28.85;level(Y);let W=side([1121.2,-8.5],[1132.4,-8.5],[1127,-15],Y),l=W.l,w=s=>s-1121.2
 hull(W,0,l,0,9.2,-2,3.3,LIME,{top:null});saddle(W,0,l,-.1,9.3,3.3,2.45,BROWN_,{ends:LIME});W.box(4.2,l,3.1,3.32,.14,LIME);wing(W,0,4.4,.25,4,-1.5,3.5,4.9,LIME,BROWN_,{over:.12,barge:.2});party(W,l-.2,9.2,3.3,5.7);chimney(W,w(1129.4),4.6,4.6,6.3,1.2);hull(W,0,l,9.2,16.7,-2,2.7,LIME,{top:0xb9bfc2})
 panes(W,w(1124),w(1124.5),1,2.2,{n:1,out:.27});for(let s of [1123,1124.55])W.box(w(s)-.18,w(s)+.18,2.45,2.68,.28,tone(0xc0a765));W.sign('249',w(1123),2.15,.42,.18,0x3a3f42,.26);W.box(-.1,2.2,-1.2,.8,.55,LIME,{from:.2});W.box(0,2.1,.8,1.15,.5,tone(0x7a7f6e),{type:18,from:.28})
 for(let [a,b] of [[1125.8,1127.2],[1129.9,1131.1]]){W.box(w(a)-.06,w(b)+.06,.55,2.45,.03,0xdfe1df);panes(W,w(a),w(b),.6,2.4,{n:3,up:3,out:.035,frame:0x4a4e4f})}
 wing(W,w(1127.3),w(1129.8),.55,.2,-1.5,3.3,4,LIME,tone(0xc9c7c0),{over:.1,barge:.22});W.box(w(1127.85),w(1129.25),-.6,3.05,.56,DARK_,{type:13});W.box(w(1128.5),w(1128.6),-.6,2.3,.59,0x3d4547);W.sign('249',w(1128.55),2.66,.85,.34,0xe6e8e4,.575)
 {let G=side([1131.9,-8.05],[1133.3,-8.05],[1132.6,-12],Y);G.box(0,G.l,-.6,2.05,0,0x2a2e30,{type:6,from:-.06})}}}
// number 251: a long low front with barred windows, and a gable in the middle of it
blocks.cot251={plan:[[1133.2,-8.4],[1151,-8.4],[1151,-22.4],[1133.2,-22.4]],draw(){
 let Y=29.85;level(Y);let W=side([1133.2,-8.4],[1151,-8.4],[1142,-15],Y),l=W.l,w=s=>s-1133.2
 hull(W,0,l,0,9.4,-2,3.15,LIME,{top:null});saddle(W,0,w(1142.1),-.1,9.5,3.15,2.4,BROWN_,{ends:LIME});saddle(W,w(1142.1),l,-.1,9.5,3.15,2.4,TILE,{ends:LIME});party(W,.2,9.4,3.15,5.5);party(W,l-.2,9.4,3.15,5.5);chimney(W,w(1142.2),4.7,4.4,6.1,.8);W.box(.4,l-.4,2.95,3.17,.16,LIME);hull(W,0,l,9.4,14,-2,2.6,LIME,{top:tone(0x9a5442)})
 wing(W,w(1139.6),w(1144.7),.2,4,-1.5,3.15,4.75,LIME,BROWN_,{over:.12,barge:.2});barred(W,w(1135.2),w(1137.4),1.05,2.3);barred(W,w(1138.3),w(1139.4),.05,2.4);barred(W,w(1145.2),w(1146.4),.1,2.4);barred(W,w(1147),w(1150.2),1.1,2.35);barred(W,w(1141),w(1141.5),1.1,2.1,.22);barred(W,w(1143),w(1143.4),1.2,2.1,.22)
 W.box(w(1142.5),w(1144.3),2.3,3.2,.26,0x2c3135);W.sign('PILATES',w(1143.4),2.95,1.15,.2,0xe3e5e5,.27);for(let y of [2.68,2.5])W.sign('082 000 0000',w(1143.4),y,1.1,.09,0xb9bdbe,.27);W.box(w(1140.2),w(1140.7),2.3,2.52,.23,tone(0xc0a765));W.sign('251',w(1140.4),1.95,.4,.18,0x3a3f42,.21);W.box(0,l,-2,.35,.06,tone(0xd6d3cc))
 let G=side([1151,-8.4],[1151,-22.4],[1142,-15],Y);for(let a of [2.4,4.4,6.4]){G.box(a-.42,a+.42,.9,1.55,.36,0xdfe1e1);G.disc(a-.1,1.22,.24,0x8d9294,.365)}}}
}

// ================================================================ The grey flats, s 1159 to 1181: three floors, balconies with solid fronts round both corners, a tall window of glass bricks over the door, and a flat roof that sticks out
{const GREY=tone(0x83878f),SOFT=tone(0x787c86),EDGE=tone(0x9da1a8),SASH=0xdfe1e0,PLAN=[[1159.6,-15],[1180.1,-15],[1180.1,-38.6],[1159.6,-38.6]]
blocks.greyFlats={plan:PLAN,draw(){
 let Y=31.35;level(Y);let F=sides(PLAN,Y),W=F[0],l=W.l;shell(PLAN,-2.5,11.5,GREY,{top:null});shell(shrink(PLAN,-1.05),11.45,11.95,EDGE,{top:0xc9cac8});soffit(shrink(PLAN,-1.05),11.45,tone(0x8b8f97))
 for(let [i,y] of [2.93,5.9,8.72].entries()){for(let [a,b,n] of [[.3,2.7,3],[4.2,7,6],[13.9,16.8,6],[18.1,20.2,3]])panes(W,a,b,y,y+1.32,{n,out:.03,frame:SASH,glass:hash(a,i)>.5?0x5d6a72:0x333d44});for(let G of [F[1],F[3]])for(let a of [1,5.2,9.4,13.6,17.8])panes(G,a,a+2.2,y,y+1.32,{n:3,out:.03,frame:SASH});for(let a of [2,7,12,17])panes(F[2],a,a+1.8,y,y+1.3,{n:2,out:.03,frame:SASH})
  // a balcony goes round each corner
  for(let k of [0,1]){let s=k?1180.1:1159.6,o=k?1:-1,line=[[s-o*4.5,-15],[s,-15],[s,-19.4]],q=i?[2.96,3.02][0]:0,y0=[1.95,4.72,7.46][i],y1=[2.85,5.8,8.6][i];band(line,[1170,-25],1.05,y0,y1,SOFT,{from:.93});soffit([[s-o*4.5,-13.95],[s+o*1.05,-13.95],[s+o*1.05,-19.4],[s,-19.4],[s,-15],[s-o*4.5,-15]],y0,tone(0x676b7a));flat([[s-o*4.5,-13.95],[s+o*1.05,-13.95],[s+o*1.05,-19.4],[s,-19.4],[s,-15],[s-o*4.5,-15]].map(p=>C.spot(...p)),y0+.12,tone(0x8f8f8c));plane([at(W,s-o*4.5-1159.6,0,y0),at(W,s-o*4.5-1159.6,-1.05,y0),at(W,s-o*4.5-1159.6,-1.05,y1),at(W,s-o*4.5-1159.6,0,y1)],SOFT,{way:at(W,k?0:l,0,0).map((v,j)=>v-at(W,k?l:0,0,0)[j])});band(line,[1170,-25],1.08,y1-.03,y1+.06,EDGE,{from:.9})}}
 // the stairs: glass bricks in a deep frame, and the door under it
 W.box(8.8,11.7,3.4,10.2,.12,SOFT);W.box(9.05,11.45,3.55,10,.13,0x3f4650,{type:13});for(let i=0;i<=10;i++)W.box(9.05+i*.24-.02,9.05+i*.24+.02,3.55,9.1,.14,0x9aa0a3);for(let y=3.55;y<9.2;y+=.26)W.box(9.05,11.45,y-.02,y+.02,.141,y>6.6?0xb9bfc0:0x8d9497);W.box(8.9,12,2.55,2.95,.5,EDGE);W.box(9,11.9,-.6,2.6,.05,0x22272a);step(9.1,11.8,.24,s=>W.box(s-.02,s+.02,-.6,2.55,.1,0x5b6266,{from:.06}))
 // two palm lilies behind the wall
 for(let a of [3.9,16.4]){let [x,,z]=at(W,a,-2.2,0),g=gnd(x,z);for(let j=0;j<3;j++){let q=[x+(j-1)*.5,z+(j%2)*.4],h=2.3+j*.55;bar([q[0],g-.1,q[1]],[q[0],g+h,q[1]],.13,0x7a6b58);for(let i=0;i<14;i++){let u=i*2.4,v=.35+(i%4)*.27,r=.85;bar([q[0],g+h,q[1]],[q[0]+cos(u)*r*cos(v),g+h+r*sin(v),q[1]+sin(u)*r*cos(v)],.06,tone(0x6f8a4e))}}}}}
}

// ================================================================ The house of BirdLife, s 1191 to 1208: two white gables with carved boards and spikes, a verandah between them, and an olive roof
{const LIME=tone(0xe6e5e1),OLIVE=tone(0x7b8158),SHUT=0x2b3a34,PLAN=[[1190.9,-13.2],[1207.7,-10.3],[1209.6,-21.2],[1200,-22.9],[1200.6,-27.9],[1193.7,-29.1]]
blocks.birdlife={plan:PLAN,draw(){
 let Y=32.35;level(Y);let W=side(PLAN[0],PLAN[1],[1200,-18],Y),l=W.l;hull(W,0,l,2.4,11,-2,3.1,LIME,{top:null});saddle(W,-.2,l+.2,1,11.4,3.05,2.5,OLIVE,{type:21,ends:LIME});hull(W,0,6.6,10,16,-2,3,LIME,{top:OLIVE})
 for(let [a,b] of [[.3,4.7],[12,16.7]]){let m=(a+b)/2;wing(W,a,b,0,7,-2,3.35,5.75,LIME,OLIVE,{over:.5,type:21,barge:.3,trim:0xeeeeea});W.shape([...oval(m,4.05,.36,.36,8,0,PI)],0x4d5450,.02);W.box(m-.42,m+.42,3.98,4.05,.05,0xeeeeea);let p=at(W,m,-.5,5.7);bar(p,[p[0],p[1]+.9,p[2]],.06,0x59605c)
  W.pane(m,.75,1.15,1.9,{nx:2,ny:2,out:.02,frame:0xe3e5e1});for(let k of [-1,1])W.box(m+k*.95-.3,m+k*.95+.3,.7,2.72,.05,SHUT,{type:6})}
 // the verandah
 plane([at(W,4.7,.2,2.75),at(W,12,.2,2.75),at(W,12,2.4,3.1),at(W,4.7,2.4,3.1)],OLIVE,{type:21});W.box(4.7,12,2.6,2.78,-.18,0xe3e3dd,{from:-.24});for(let a of [6.6,8.4,10.2])W.box(a-.05,a+.05,-1,2.7,-.2,0x2f3a35,{from:-.3});W.box(4.7,12,-1.5,.12,-.1,tone(0xa49a8c),{from:-2.4})
 for(let a of [5.8,7.6,11])if(a!==11){W.pane(a,.9,.95,1.6,{nx:1,ny:2,out:-2.38,frame:0xe3e5e1});plane([at(W,a-.7,1.7,2.15),at(W,a+.7,1.7,2.15),at(W,a+.7,2.38,2.65),at(W,a-.7,2.38,2.65)],tone(0x3f7a5c))}W.box(9.2,10.2,0,2.3,-2.37,0x39493f)
 for(let [a,b] of [[4.9,5.6],[12.2,5.6]]){hull(W,a-.27,a+.27,b-.27,b+.27,4.4,6.5,LIME);hull(W,a-.36,a+.36,b-.36,b+.36,6.15,6.32,LIME);hull(W,a-.15,a+.15,b-.15,b+.15,6.5,6.75,tone(0xb9a78f))}}}
}

// ================================================================ Number 259, s 1229 to 1266: three floors of cream flats round a narrow court, behind a wall and big trees
{const CREAM=tone(0xddd5c4),TILE=tone(0x776557),PLAN=[[1230.3,-14.6],[1260.7,-16],[1260.3,-28.4],[1265.8,-30.7],[1265.1,-41.5],[1234.6,-39.7],[1234.9,-34.9],[1230.1,-31]]
blocks.w259={plan:PLAN,draw(){
 let Y=34.1;level(Y);let F=sides(PLAN,Y),W=F[0],B=F[4],l=W.l;shell(PLAN,-3.5,8.9,CREAM,{top:null})
 for(let G of [W,B,F[1],F[7],F[3]])for(let [i,y] of [.1,3,5.9].entries()){for(let s=1.4,k=0;s+2.6<G.l;s+=3.9,k++){if(k%3===1&&G.l>15){G.box(s-.2,s+3,y,y+2.5,.012,0x3a3835,{type:13});G.box(s-.3,s+3.1,y-.15,y+(i?.95:.05),.85,CREAM,{from:.75});G.box(s-.3,s+3.1,y-.22,y-.08,.86,CREAM);for(let u of [s-.24,s+3.04])G.box(u-.09,u+.09,y-.1,y+2.75,.85,CREAM);panes(G,s+.3,s+2.5,y+.02,y+2.15,{n:3,out:.02,frame:0xdedcd4})}else panes(G,s,s+2.1,y+.9,y+2.2,{n:3,out:.02,frame:0xdedcd4})}G.box(-.1,G.l+.1,y+2.6,y+2.74,.1,tone(0xe9e3d5))}
 saddle(W,-.5,l+.5,-.6,14,8.85,2.6,TILE,{ends:CREAM});{let D=side([1234.6,-40.6],[1265.4,-42],[1250,-34],Y);let E=side([1265.3,-41.5],[1234.6,-39.7],[1250,-34],Y);saddle(E,-.5,E.l+.5,-.6,11.4,8.85,2.4,TILE,{ends:CREAM})}}}
}

// ================================================================ The white flats on the corner of Crescent Road, s 1281 to 1303: five floors between bands that run round soft corners, a rounded stair tower, and a top floor under a roof like a wing
{const LIME=tone(0xe9e9ea),LINE_=0x5f656b,GL=0x3b4751,Q=(cx,cd,r,a0,a1,n=5)=>Array.from({length:n+1},(_,i)=>{let a=(a0+(a1-a0)*i/n)*PI/180;return [cx+r*cos(a),cd+r*sin(a)]})
const PLAN=[[1288.2,-17.7],...Q(1302.2,-18.7,1,90,0,4),[1303.2,-31],[1281.6,-31],[1281.6,-19.6],[1285.4,-18.6]]
blocks.crescent={plan:PLAN,draw(){
 let Y=35.5;level(Y);let IN=[1293,-25],W=side([1288.2,-17.7],[1302.2,-17.7],IN,Y),w=s=>s-1288.2,front=[[1288.6,-17.7],...Q(1302.2,-18.7,1,90,0,4),[1303.2,-31]],FL=[2.4,5.27,8.13,10.9]
 shell([[1288.2,-17.7],[1302.2,-17.7],[1303.2,-18.7],[1303.2,-31],[1281.6,-31],[1281.6,-22],[1285,-19.4],[1287.4,-19.4]],-2,12.7,LIME,{top:0xb5b8ba})
 for(let [y0,y1] of [[3.98,5.2],[6.82,8.05],[9.7,10.82],[12.55,13.95]]){band(front,IN,.32,y0,y1,LIME,{from:-.1});for(let y of [y0+.1,y1-.04])band(front,IN,.335,y,y+.045,LINE_,{from:.3})}
 for(let y of FL){W.box(w(1290.9),w(1292.7),y,y+1.52,.02,0x24282b);panes(W,w(1290.95),w(1292.65),y+.04,y+1.48,{n:2,out:.03,glass:GL});panes(W,w(1295.4),w(1298.6),y,y+1.52,{n:4,out:.03,glass:hash(y,3)>.5?0x8f9aa2:GL})}
 for(let G of [side([1303.2,-18.7],[1303.2,-31],IN,Y)])for(let y of FL)for(let a of [2,6.4,9.6])panes(G,a,a+1.9,y,y+1.5,{n:2,out:.03,glass:GL})
 // the recess, and the round tower of the stairs with slits in it
 let R=side([1287.2,-18.5],[1288.4,-18.5],IN,Y);for(let y of [2.4,5.3,8.15,11,13.7]){R.box(-.1,1.4,y-1.4,y+1.45,.02,LIME,{from:-.4});panes(R,.2,1,y,y+1.35,{n:1,out:.03,glass:GL})}
 let [tx,tz]=C.spot(1286.4,-18.6);turned('shell',tx,tz,[[1.12,-2],[1.12,19.6]],20,LIME,8);flat(Array.from({length:20},(_,i)=>[tx+1.12*cos(i*PI/10),tz+1.12*sin(i*PI/10)]),19.6,0xb5b8ba);for(let y of [4,5.25,6.85,8.1,9.7,10.9,12.6,14,16.6,17.8])turned('trim',tx,tz,[[1.13,y],[1.13,y+.045]],20,LINE_);for(let y of [2.5,5.4,8.3,11.1,13.9,16.7]){let S=side([1285.7,-17.47],[1286.2,-17.47],IN,Y);S.box(.05,.5,y,y+1.6,.03,GL,{type:13,from:-.1})}
 // the balconies towards Crescent Road, one above the other, with round ends
 let bal=[[1285.4,-18.3],...Q(1282.2,-19.2,1.1,90,180,5),[1281.1,-30.5]];for(let [i,y] of [3.98,6.82,9.7,12.55,15.4].entries()){band(bal,IN,.3,y,y+1.05,LIME,{from:.16});soffit([...bal,[1283.4,-30.5],[1283.4,-21],[1285.4,-20]],y+.02,tone(0xd3d3d4));flat([...bal,[1283.4,-30.5],[1283.4,-21],[1285.4,-20]].map(p=>C.spot(...p)),y+.14,0xc9cac9)}
 for(let [s,d] of [[1281.7,-20],[1281.5,-25],[1281.5,-30]]){let [x,z]=C.spot(s,d);turned('trim',x,z,[[.17,-2],[.17,15.5]],10,LIME)}{let G=side([1283.4,-20.4],[1283.4,-31],IN,Y);G.box(0,G.l,-2,15.6,0,LIME,{from:-.3});for(let y of [.1,...FL.map(v=>v-.4),13.5])for(let a of [.4,4.2,7.4])panes(G,a,a+2.3,y,y+2.2,{n:2,out:.03,glass:GL});let H=side([1283.4,-20.4],[1285.6,-19.3],IN,Y);for(let y of FL)panes(H,.3,1.8,y-.4,y+1.7,{n:2,out:.03,glass:GL})}
 // the top floor, set back under a roof that ends in a point
 shell([[1287.4,-19.2],[1295.6,-20.4],[1295.6,-30],[1283.4,-30],[1283.4,-20.4]],12.7,15.5,LIME,{top:null});{let T=side([1287.4,-19.2],[1295.6,-20.4],IN,Y);panes(T,3.6,6.5,13.9,15.35,{n:3,out:.03,glass:GL})}
 let roof=[[1283,-18.6],[1287.6,-18],[1296.2,-18.4],...Q(1297.2,-19.6,1.2,80,-30,4),[1295.4,-30.6],[1282.4,-30.6],[1282,-20]];band([...roof,roof[0]],IN,.12,15.5,17.5,LIME,{from:-.1});for(let y of [15.7,17.3])band([...roof,roof[0]],IN,.135,y,y+.045,LINE_,{from:.1});soffit(roof,15.5,tone(0xd9d9da));flat(roof.map(p=>C.spot(...p)),17.45,0xb5b8ba)
 {let Z=side([1285.3,-12.25],[1304.2,-12.4],IN,35.3),P=side([1283.5,-12.5],[1285.4,-12.4],IN,35.3);level(35.3);Z.box(1,3,1.42,1.76,.03,0x1b1d1f);Z.sign('CRESCENT ROAD',2,1.59,1.75,.19,0xe6e8e8,.035);P.box(-.1,P.l+.15,2.35,2.85,.35,LIME,{from:-.6});for(let a of [-.1,P.l-.15])P.box(a,a+.3,-1,2.4,.35,LIME,{from:-.6});level(Y)}
 let drum=[[1286,-19.4],...Q(1293.4,-20.6,1.1,90,0,4),[1294.5,-28.6],[1285,-28.6]];band([...drum,drum[0]],IN,.02,17.4,19.4,LIME,{from:-.2});flat(drum.map(p=>C.spot(...p)),19.35,0xb5b8ba)}}
}

// ================================================================ 200 Main, s 800 to 853, on the mountain side at the corner of Bowwood Road: three storeys of taupe plaster over a row of flat arches, one tall arched window in the middle of its front, and a
// terrace all the way round under a pale roof on white columns
{const WALL=tone(0x9f978a),EDGE=tone(0xada598),LOW=tone(0x948c7f),ROOF_=tone(0xd9dad8),GREY_=0x4a5054,PLAN=[[852.8,17.7],[800.2,17.7],[800.2,42.2],[852.8,42.2]],IN=[826,30]
blocks.main200={plan:PLAN,draw(){
 let Y=27.05;level(Y);let F=PLAN.map((p,i)=>side(p,PLAN[(i+1)%4],IN,Y)),TOP=12.55
 shell(PLAN,-2,TOP,WALL,{top:0xaaa59b})
 let win=(W,s,y)=>{W.box(s-.93,s+.93,y-.14,y+2,.07,EDGE);W.box(s-1,s+1,y-.22,y-.1,.15,EDGE);W.pane(s,y,1.56,1.84,{nx:2,ny:1,out:.075,rim:.07,frame:0x8b8f8e})}
 // an arch as wide as a car, its flat vault and what is behind it
 let arch=(W,s,w,door)=>{let v=(h,r=0)=>[[s-w/2-r,-.4],[s+w/2+r,-.4],[s+w/2+r,2.35],...Array.from({length:9},(_,i)=>{let t=PI*(i+1)/10;return [s+(w/2+r)*cos(t),2.35+(h+r)*sin(t)]}),[s-w/2-r,2.35]];W.shape(v(1.1,.24),EDGE,.05);W.shape(v(1.1),0x3b4246,.06);W.box(s-w/2,s+w/2,-.4,.62,.075,door?0x2c3134:LOW);if(!door){for(let k of [-.3,0,.3])W.box(s+k*w-.03,s+k*w+.03,.6,3.3,.08,GREY_);W.box(s-w/2+.1,s+w/2-.1,2.3,2.36,.08,GREY_);for(let k of [-.38,.12])W.shape([[s+k*w,.7],[s+(k+.2)*w,.7],[s+(k+.24)*w,2.25],[s+(k+.04)*w,2.25]],0x7d8a8d,.07)}else{for(let u=s-w/2+.15;u<s+w/2;u+=.22)W.box(u-.02,u+.02,-.3,3,.09,0x14171a)}}
 // the bands between the floors, and grooves in the lowest one
 for(let [i,W] of F.entries()){let l=W.l;for(let [y,h,o] of [[4.62,.26,.16],[4.4,.1,.08],[7.72,.12,.06]])W.box(-o,l+o,y,y+h,o,EDGE,{from:-.05});for(let y of [.9,1.6,2.3,3,3.7])W.box(0,l,y,y+.035,.004,LOW)
  // the cornice, which leans outwards
  for(let k=0;k<4;k++)W.box(-.1-k*.13,l+.1+k*.13,TOP-.8+k*.2,TOP-.6+k*.2,.1+k*.13,k<3?WALL:EDGE,{from:-.05})}
 {let W=F[0],at_=s=>852.8-s
  for(let s of [848.6,845,841.4,837.8,834.2,830.6,820.1,816.6,813.1,809.6,806.1,802.7])for(let y of [5.72,9.1])win(W,at_(s),y)
  for(let s of [846.8,839.6,832.6,818.4,811.4,804.4])arch(W,at_(s),4.7,s===846.8)
  // the tall window in the middle, with the name on it
  let m=at_(825.3),a=m-2.35,b=m+2.35,V=(r,y)=>[[a-r,y-r],[b+r,y-r],[b+r,10.2],...Array.from({length:9},(_,i)=>{let t=PI*(i+1)/10;return [m+(2.35+r)*cos(t),10.2+(.72+r)*sin(t)]}),[a-r,10.2]]
  for(let k of [-1,1]){W.shape([[m+k*2.6,-.4],[m+k*3.75,-.4],[m+k*3.35,4.6],[m+k*2.6,4.6]],EDGE,.2);W.box(m+k*3.05-.45,m+k*3.05+.45,4.6,11.6,.14,WALL);W.box(m+k*3.05-.55,m+k*3.05+.55,11.6,12.5,.3,EDGE)}
  W.shape(V(.26,4.85),EDGE,.15);W.shape(V(0,4.85),0x39444c,.16);W.shape([[a,4.85],[b,4.85],[b,5.9],[m+.9,6],[m+.7,6.4],[m-.3,6.4],[m-.6,6],[a,5.8]],0x20272b,.165);W.shape([[a,8.2],[b,8.4],[b,10],[a,9.9]],0x6f7e88,.165)
  for(let i=1;i<6;i++)W.box(a+(b-a)*i/6-.03,a+(b-a)*i/6+.03,4.85,10.7,.19,0x596064);for(let y of [6.3,8.3,9.95])W.box(a,b,y-.03,y+.03,.19,0x596064);W.box(m-1.65,m+1.65,7.42,8,.21,tone(0x9fa5a8),{type:13});W.sign('200 main',m,7.72,2.9,.5,0xf3f4f3,.215)
  W.box(a,b,-.4,4.1,.08,0x2a3033,{type:13});for(let u of [a+.1,m-1,m,m+1,b-.1])W.box(u-.05,u+.05,0,3.2,.14,0x7b8184);W.box(a-.2,b+.2,3.2,3.55,.45,EDGE);W.box(a-.2,b+.2,4.1,4.7,.3,EDGE);W.box(a-.1,b+.1,-1,.3,.7,tone(0x8f8a82));W.box(a,b,1,1.05,.16,0xd7d9d9)}
 // round the corner in Bowwood Road, and the side towards the neighbour
 {let W=F[1],l=W.l;for(let i=0;i<7;i++)for(let y of [5.72,9.1])win(W,l*(i+.5)/7,y);for(let i=0;i<4;i++)arch(W,l*(i+.5)/4,4.4);let U=F[3];for(let i=0;i<7;i++)for(let y of [2.1,5.72,9.1])win(U,U.l*(i+.5)/7,y);let B=F[2];for(let i=0;i<14;i++)for(let y of [2.1,5.72,9.1])win(B,B.l*(i+.5)/14,y)}
 // letters of glass that stand out from the corner
 {let W=F[1];W.box(3.5,3.58,8.3,11.6,1.25,tone(0xb7bcbd),{type:13,from:.1});}
 // the terrace: glass behind, a rail in front, and the roof on its columns
 shell(shrink(PLAN,3.4),TOP,14.35,0x59656c,{top:null,type:13});let R=shrink(PLAN,-.5),r=shrink(PLAN,3.4),k=shrink(PLAN,5.6)
 for(let W of F){let l=W.l,n=round(l/3.5);W.box(.15,l-.15,TOP+.5,TOP+.56,-.12,0xe3e5e4,{from:-.17});for(let i=0;i<=n;i++){let s=.25+(l-.5)*i/n;W.box(s-.11,s+.11,TOP-.05,14.4,-.15,0xe6e6e2,{from:-.37})}step(.5,l-.5,1.17,s=>W.box(s-.02,s+.02,TOP,TOP+.5,-.13,0xd0d3d2,{from:-.16}));step(3.6,l-3.6,2.34,s=>W.box(s-.04,s+.04,TOP,14.3,-3.36,0xb9bdbd,{from:-3.42}))}
 band([...R,R[0]],IN,0,14.05,14.5,ROOF_,{from:-.3});soffit(R,14.08,tone(0xb9bab7));for(let i=0;i<4;i++){let j=(i+1)%4,P=(q,y)=>{let [x,z]=C.spot(...q);return [x,Y+y,z]};plane([P(R[i],14.5),P(R[j],14.5),P(k[j],15.7),P(k[i],15.7)],0x4b5157,{type:11,kind:'shell'})}
 flat(k.map(p=>C.spot(...p)),15.68,0xc9cbc9);for(let [a,b,c,d] of [[816,824,27,32],[806,812,26,34],[836,843,26,34]])shell([[a,c],[b,c],[b,d],[a,d]],15.5,16.7,tone(0xc3c5c3))}}
}

// ================================================================ The dark grey hall, s 857 to 877: a shut wall with four slits of windows and a roller door, and over it a balcony along a strip of milky glass
{const WALL=tone(0x5e6266),DARK_=tone(0x3f4347),LINE_=0x25292c,PLAN=[[876.7,17.9],[857.9,17.1],[857.2,44.4],[875.3,44.4]],IN=[866,30]
blocks.hall={plan:PLAN,draw(){
 let Y=27.15;level(Y);let F=PLAN.map((p,i)=>side(p,PLAN[(i+1)%4],IN,Y)),W=F[0],at_=s=>(876.7-s)*W.l/18.8
 shell(PLAN,-2,6.2,WALL,{top:0x6f757a});for(let s of [875,865.4,861.5])W.box(at_(s)-.02,at_(s)+.02,-1,3.9,.006,LINE_);W.box(0,W.l,-1,.5,.03,DARK_)
 for(let [s,w] of [[873.6,1.35],[872,1.35],[869.8,1.65],[867.8,1.65]]){let a=at_(s);W.pane(a,2.35,w,.5,{nx:4,ny:1,out:.03,rim:.05,frame:0x1f2326,bar:0x9da3a4});rect(W,a-w/2+.07,a+w/2-.07,2.42,2.62,.045,0xa9b0b0,13);W.box(a-w/2-.05,a+w/2+.05,2.27,2.35,.08,LINE_)}
 W.box(at_(861.2),at_(858.6),0,3.55,.02,0x2e3337);lines(W,at_(861.2),at_(858.6),.05,2.9,.03,0x42484c,.12,.4);W.box(at_(861.3),at_(858.5),2.95,3.6,.12,DARK_);W.box(at_(858.4),at_(858.25),0,3.9,.12,0x8f9596)
 // the balcony and what is over it
 let a=at_(875.4),b=at_(857.9);W.box(a,b,3.72,4,1.05,LINE_,{from:-.02});soffit([[875.4,16.85],[857.9,16.1],[857.9,17.1],[875.4,17.8]],3.7,0x4b5053);W.box(a,b,4,4.72,1.02,DARK_,{from:.96,type:21});W.box(a,b,5.12,5.18,1.04,LINE_,{from:.96});step(a,b,1.7,s=>W.box(s-.03,s+.03,4,5.15,1.03,LINE_,{from:.97}))
 W.box(a,b,4,6.05,.03,0x15191c,{type:13});{let n=14,p=at_(874.8),q=at_(859.4),w=(q-p)/n;for(let i=0;i<n;i++){let u=p+i*w;rect(W,u+.05,u+w-.05,4.78,5.32,.04,0x9ba3a5,13);rect(W,u+.05,u+w-.05,5.4,5.98,.04,0xc6cbcb,13);if(i%2)W.box(u+w-.09,u+w+.09,4,6.05,.07,LINE_)}W.box(at_(859.1),at_(858.3),4,5.95,.05,0xb9bebd)}
 for(let G of F)G.box(-.25,G.l+.25,6.1,6.42,G===W?.55:.2,LINE_,{from:-.1});flat(shrink(PLAN,-.2).map(p=>C.spot(...p)),6.44,0x7b8186)
 {let U=F[1];U.box(3,3.1,-1,6,.12,0x8f9596);panes(U,8,11,3.6,4.9,{n:3,frame:0x9da3a4})}}}
}

// ================================================================ The next two, s 876 to 894: a restaurant behind wooden railings under a black fascia with pictures of its food, and The Bed Centre under a big green board
{const BLACK_=tone(0x2c2e30),WOOD=tone(0x4a3b32),GREEN=tone(0x2c6b41),BLUE=tone(0x2d57b8),BOARD_=tone(0xe9ebec),PLAN=[[893.8,18.8],[878.4,17.4],[876.8,17.4],[876,47.5],[892.4,48.8]],IN=[885,32]
blocks.beds={plan:PLAN,draw(){
 let Y=27.3;level(Y);let W=side([893.8,18.8],[876.8,17.4],IN,Y),k=W.l/17,at_=s=>(893.8-s)*k,l=W.l;shell(PLAN,-2,4.5,BLACK_,{top:0x8d9396})
 // ---- the bed shop: its board, windows with posters, and the door
 let a=at_(893.3),b=at_(884.1),m=(a+b)/2;W.box(a,b,4.2,5.75,.45,BOARD_,{from:-.3});W.box(a+1.6,b-1.5,4.38,5.58,.46,GREEN,{type:13});W.box(a+1.95,a+4.2,4.5,5.46,.47,0x15191a,{type:13});W.sign('BED',a+3.08,4.98,1.95,.72,0xf2f3f2,.48);W.sign('CENTRE',a+5.9,4.98,2.9,.56,0xf2f3f2,.48);W.sign('THE',a+1.77,4.98,.3,.14,0xf2f3f2,.48)
 for(let s of [a+.8,b-.75]){W.box(s-.62,s+.62,4.45,5.5,.46,BLUE,{type:13});W.shape(oval(s,4.98,.6,.3,14),tone(0xdfe6f2),.466);W.sign('Sealy',s,4.98,.95,.3,BLUE,.475)}
 W.box(a-.1,b,-1,4.2,.03,0x1d2124,{type:13});showroom(W,a+.1,m-.75,.7,3.75,[a+.15,a+1.5,a+2.85,m-.8],{out:.03,cars:false,frame:0x23282b,rail:0});showroom(W,m+.75,b-.15,.7,3.75,[m+.8,m+2.1,b-.2],{out:.03,cars:false,frame:0x23282b,rail:0});W.box(m-.7,m+.7,.05,3.6,.05,0x39434a,{type:13});for(let s of [m-.7,m,m+.7])W.box(s-.05,s+.05,0,3.7,.1,0x171b1d)
 for(let s of [a+.95,a+2.3,m+1.5,m+2.85]){W.box(s-.58,s+.58,2.95,3.8,.14,tone(0x24473a),{type:13,from:.12});W.sign('BED',s,3.5,.7,.32,0xe9ecea,.15);W.sign('CENTRE',s,3.12,.8,.19,0x8fc79f,.15)}for(let s of [a+1.5,m+2.2]){W.box(s-1,s+1,.85,1.3,.075,tone(0xd9dbd8));W.box(s-1,s+1,1.3,1.42,.08,tone(0xf0f0ec))}W.box(a,b,-1,.68,.07,0x33383a)
 // ---- the restaurant
 let u=at_(884),v=at_(877.4),q=(u+v)/2;W.box(u,v+.4,4.05,5.2,.3,BLACK_,{from:-.3});W.box(u,v+.4,4.05,4.13,.33,0x4b5052)
 let FOOD=[0x2a1a14,0xb3542a,0xd9a24a,0x7b8b3a,0x8f2f22,0xe3c98a].map(tone);W.picture(at_(882),at_(878.6),4.3,5.15,FOOD,.32);W.sign('CUISINE',at_(883),4.66,1.5,.3,0xe9e6dd,.31)
 W.box(u,v,-.5,4.05,.02,0x14171a,{type:13});for(let i=0;i<5;i++)W.picture(u+.15+i*1.27,u+1.2+i*1.27,3.12,3.75,FOOD,.09);for(let s of [u+.05,u+2.25,q+.7,v-.05])W.box(s-.09,s+.09,-.5,4.05,.12,WOOD);W.box(u,v,2.95,3.05,.12,WOOD);for(let s of [u+1.2,q+1.9])W.pane(s,.9,1.5,1.9,{nx:3,ny:2,out:.05,frame:WOOD})
 W.box(q-.2,q+.6,0,2.9,.05,0x2f2620);W.box(u,v,-1.2,.42,1.75,WOOD,{from:0,type:6})
 for(let [c,d] of [[u,q-.45],[q+.85,v]]){for(let y of [.75,1.05,1.42])W.box(c,d,y,y+.13,1.72,WOOD,{from:1.64});for(let n=max(1,round((d-c)/.95)),i=0;i<=n;i++){let s=c+(d-c)*i/n;W.box(s-.05,s+.05,.3,1.55,1.75,WOOD,{from:1.63})}}for(let s of [u,v]){for(let y of [.75,1.05,1.42])W.box(s-.05,s+.05,y,y+.13,1.7,WOOD,{from:0})}W.box(q-.45,q+.85,-1.2,.2,2.1,WOOD,{from:1.7})
 stop_(...C.spot(884,16.3),.1,...C.spot(881.1,16.05));stop_(...C.spot(879.8,15.95),.1,...C.spot(877.4,15.75))
 // a pipe and a white box between this and the hall, and the higher roof behind
 W.box(at_(877.1),at_(876.95),.3,4,.12,0xc9cccb);W.box(at_(877.2),at_(876.8),2.2,3.1,.2,0xb5babb);shell([[892.8,24],[877.2,22.8],[876.4,47],[892,48]],4.4,5.5,tone(0x7d8386),{top:0x9da3a6})}}
}

// ================================================================ The grey house with white edges, s 893 to 917, behind a yard of red paving: three storeys, windows in white frames with round heads, and white arches along the ground
{const WALL=tone(0x9b9ea3),LIME=tone(0xe9eaea),PANEL=tone(0x6d747c),AWN=tone(0x9c3048),PLAN=[[916,40.7],[899.9,40.3],[900.1,35.9],[893.1,35.9],[892.3,57.5],[916.6,60.3]],IN=[904,50]
blocks.yardHouse={plan:PLAN,draw(){
 let Y=27.6;level(Y);let F=sides(PLAN,Y),W=F[0],G=F[2],TOP=13.1;shell(PLAN,-1,TOP,WALL,{top:0xc9cac6})
 for(let [i,Q] of F.entries()){Q.box(-.06,Q.l+.06,TOP-.35,TOP+.12,.14,LIME,{from:-.2});if(i!==1)for(let s of [.35,Q.l-.35])Q.box(s-.42,s+.42,4.3,TOP,.05,LIME)
  if(i!==1)for(let y of [7.35,10.6])Q.box(0,Q.l,y,y+.1,.03,LIME)}
 let win=(Q,s,y)=>{Q.shape([[s-.75,y-.2],[s+.75,y-.2],[s+.75,y+2.25],[s+.5,y+2.5],[s,y+2.6],[s-.5,y+2.5],[s-.75,y+2.25]],LIME,.07);Q.box(s-.85,s+.85,y-.24,y-.08,.16,LIME);rect(Q,s-.5,s+.5,y,y+.85,.08,PANEL);Q.pane(s,y+.85,1,1.35,{nx:1,ny:2,out:.08,rim:.05,frame:0xd9dcdc})}
 for(let s of [914.2,911,908.6,906.1,903.4])for(let y of [4.95,8.3])win(W,916-s,y);for(let s of [898.5,894.7])for(let y of [4.95,8.3])win(G,900.1-s,y);for(let y of [4.95,8.3])win(F[1],2.2,y);{let S=F[5],R=F[3];for(let Q of [S,R,F[4]])for(let i=0,n=round(Q.l/3.2);i<n;i++)for(let y of [4.95,8.3])win(Q,Q.l*(i+.5)/n,y)}
 for(let [Q,s] of [[W,7.3],[G,3.5]])Q.shape([[s-.3,TOP+.12],[s+.3,TOP+.12],[s+.12,TOP-.6],[s-.12,TOP-.6]],LIME,.18)
 // white arches: a row along the yard, and a porch in front of the wing. o: how far it stands out
 let arcade=(Q,a,b,at_,w,y,top,o,awn)=>{Q.box(a,b,top-1,top,o,LIME,{from:-.05});Q.box(a-.1,b+.1,top,top+.14,o+.1,LIME,{from:-.05});let e=[a,...at_.flatMap(s=>[s-w/2,s+w/2]),b];for(let i=0;i<e.length;i+=2)Q.box(e[i],e[i+1],-1,top-1,o,LIME,{from:-.05})
  for(let [i,s] of at_.entries()){Q.box(s-w/2,s+w/2,.5,top-1,.02,0x1f2427,{type:13});for(let k of [-1,1])Q.shape([[s+k*w/2,y],[s+k*w/2,top-.95],[s+k*w*.1,top-.95],[s+k*w*.3,top-1.1],[s+k*w*.43,y+.35]],LIME,o+.004);if(awn&&i<awn){Q.shape([[s-w/2,y+.1],[s+w/2,y+.1],[s+w*.36,top-1.05],[s-w*.36,top-1.05]],AWN,o-.05);for(let k=0;k<6;k++)Q.box(s-w/2+.2+k*.42,s-w/2+.25+k*.42,.7,y,o-.1,0xd9dcdb,{from:o-.13})}}}
 arcade(W,1.4,15.9,[3,6.05,9.2,12.6],2.45,2.9,4.55,.55,3);arcade(G,-.3,7.3,[1.75,5.25],2.7,2.8,4.4,1.3);flat([[900.4,34.6],[892.8,34.6],[892.8,35.9],[900.4,35.9]].map(p=>C.spot(...p)),4.5,LIME)
 // along the garage: shop windows, with a board of green and yellow
 {let S=F[5];S.box(1,S.l-1,3.2,4.3,.2,0x596064);S.box(3,8,3.3,4.2,.22,tone(0x2f7a3f),{type:13});S.box(4,7,3.45,4.05,.23,tone(0xe3cf3f),{type:13});S.shop(1,S.l-1,.6,3.15,0x3f464a,{bay:2.2,out:.03})}}}
}

// ================================================================ The BP garage, s 916 to 956: a big canopy with a green edge on green posts, a lower white one beside it, a white kiosk for coffee, and the shop at the back
{const LIME=tone(0xeceeee),GREEN=tone(0x1d8a48),LIGHT=tone(0x9fd06a),POST=tone(0x2f7a4a),RED=tone(0xb3352c),BIG=[[956.2,19.5],[935.7,19.9],[936.2,39.4],[956.3,39.2]],SMALL_=[[935.8,23.2],[926.7,23.2],[926.7,36.4],[936.1,36.2]],KIOSK=[[926,23.4],[919.4,23.2],[919.4,37.5],[926,37.6]]
const flower=(W,s,y,r,o)=>{W.disc(s,y,r,tone(0x3f9a4a),o);for(let i=0;i<12;i++){let a=i*PI/6;W.shape([[s,y],[s+r*.95*cos(a-.16),y+r*.95*sin(a-.16)],[s+r*1.08*cos(a),y+r*1.08*sin(a)],[s+r*.95*cos(a+.16),y+r*.95*sin(a+.16)]],LIGHT,o+.005)}W.disc(s,y,r*.6,tone(0xe9e77a),o+.01);W.disc(s,y,r*.33,0xf6f6ee,o+.015)}
blocks.bp={plan:BIG,draw(){
 let Y=27.5;level(Y);let IN=[946,30]
 // ---- the canopies
 for(let [P,y0,y1] of [[BIG,5.3,6.4],[SMALL_,5.05,5.75]]){soffit(P,y0,tone(0xd3d6d6));flat(P.map(p=>C.spot(...p)),y1-.08,0xaeb2b1);for(let [i,p] of P.entries()){let W=side(p,P[(i+1)%4],P===BIG?IN:[931,30],Y),l=W.l;W.box(0,l,y0,y1,0,LIME,{from:-.25});if(P===BIG){W.box(0,l,y0+.5,y0+.86,.02,GREEN,{type:13});W.box(0,l,y0+.7,y0+.86,.024,LIGHT,{type:13});flower(W,i===0?l*.48:i===1?1.3:l/2,y0+.68,.52,.05)}}}
 for(let [a,b,c,d] of [[938,944,22,37],[947,953,22,37]])for(let i=0;i<4;i++){let s=a+(b-a)*.5,q=c+(d-c)*(i+.5)/4;soffit([[s-.4,q-.4],[s+.4,q-.4],[s+.4,q+.4],[s-.4,q+.4]],5.27,0xfffdf0)}
 // ---- islands with a post at each end and two pumps between, the green leaf over them
 for(let s of [939.3,945.5,951.6])for(let d of [24.4,33.4]){let [x,z]=C.spot(s,d),g=gnd(x,z)-Y,W=side([s-.7,d-2.6],[s+.7,d-2.6],[s,d],Y);W.box(-.1,1.5,g-.3,g+.16,0,tone(0xc9cac6),{from:-5.2});for(let o of [-.25,-4.85])if(s!==945.5)W.box(.55,.85,g,5.3,o,POST,{from:o-.3})
  for(let o of [-1.2,-3.1]){W.box(.25,1.15,g+.1,g+1.95,o,0xe6e8e7,{from:o-.55});for(let q of [o+.012,o-.562])W.box(.33,1.07,g+1.15,g+1.7,max(q,q),0x22272a,{from:q-.012,type:13});W.box(.2,1.2,g+1.95,g+2.3,o+.03,GREEN,{from:o-.58});W.box(.23,1.17,g+.1,g+.5,o+.014,GREEN,{from:o-.564})}
  if(s!==945.5)for(let k of [-1,1]){let L=side([s,d-2.55],[s,d+.6],[s+k*4,d],Y);L.shape([[0,3],[0,4.4],[2,4.4],[2.8,3.9],[3,3]],tone(0x2f8a4a),.05);L.shape([[.3,3.1],[1.2,4],[2.6,4.1],[2.7,3.1]],LIGHT,.056)}
  stop_(...C.spot(s,d-2.5),.6,...C.spot(s,d+2.5))}
 for(let [s,d] of [[928.2,25],[928.2,35]]){let [x,z]=C.spot(s,d),g=gnd(x,z)-Y;turned('trim',x,z,[[.12,g-.1],[.12,5.1]],10,LIME);stop_(x,z,.12)}
 {let W=side([952.6,19.1],[935.4,19.2],IN,Y);W.box(0,W.l,-1,.62,0,LIME,{from:-.5});stop_(...C.spot(952.6,19.3),.2,...C.spot(935.4,19.4))}
 // ---- the kiosk: posters, and a red oval with the name of the coffee bar
 shell(KIOSK,-1,4.55,LIME,{top:0xb9bcba});{let W=side(KIOSK[0],KIOSK[1],[923,30],Y);W.shape(oval(3.2,4,1.25,.47,20),RED,.03);W.shape(oval(3.2,4,1.14,.38,20),tone(0xf0ece2),.035);W.sign('WILD BEAN',3.2,4.05,1.7,.24,RED,.045);W.sign('CAFE',3.2,3.79,.6,.13,RED,.045);for(let [s,c] of [[.6,0xb0452f],[1.15,0x3b3a38],[1.7,0xc08a3a]]){W.box(s-.24,s+.24,1.75,2.6,.03,LIME);W.box(s-.2,s+.2,1.8,2.55,.04,tone(c),{type:13})}W.box(2.4,6,.4,2.1,.7,tone(0xa88f6d),{type:6,from:.1})}
 for(let i=0;i<4;i++)stop_(...C.spot(...KIOSK[i]),.1,...C.spot(...KIOSK[(i+1)%4]));{let W=side(KIOSK[3],KIOSK[0],[923,30],Y);W.shop(1.5,8.5,.5,2.9,0x30363a,{bay:2.3,out:.03});W.box(1,9,3.1,3.7,.1,GREEN);W.sign('Shop',5,3.4,1.2,.4,0xf2f4f1,.11);W.box(12.4,13.4,.2,2,.6,RED,{from:.05})}
 // ---- the tall sign: white on top, green below, with the prices
 {let s=918.5,W=side([s+.65,20.9],[s-.65,20.9],[s,24],Y),B=side([s-.65,21.3],[s+.65,21.3],[s,18],Y);W.box(.75,1.3,-.5,7.05,0,LIME,{from:-.4});W.box(.15,.75,2,6.9,0,LIME,{from:-.4});W.box(-.15,.15,4.8,6.6,0,LIME,{from:-.4});for(let Q of [W,B]){Q.box(0,1.3,-.5,4.7,.03,GREEN,{type:13});Q.box(Q===W?.75:0,Q===W?1.3:.55,-.5,4.7,.035,LIGHT,{type:13});flower(Q,Q===W?.45:.85,5.6,.55,.04);for(let [y,c] of [[3.6,0xe3cf3f],[2.9,0xf0f0ea],[2.3,0xf0f0ea],[1.6,0xc94a55]])Q.box(.15,.62,y,y+.42,.045,tone(c),{type:13})}stop_(...C.spot(s-.5,21.1),.3,...C.spot(s+.5,21.1))}
 // ---- two white machines by the way out, and a blue one behind them
 shell([[962.6,21.6],[959.8,21.6],[959.8,24],[962.6,24]],-1,2.55,LIME);{let W=side([962.6,21.6],[959.8,21.6],[961,23],Y);for(let s of [.75,1.95]){W.box(s-.42,s+.42,.7,2.1,.02,0x3f8a5a,{type:13});W.box(s-.36,s+.36,1,2,.03,tone(0xd9b27a),{type:13});W.box(s-.3,s+.3,1.1,1.45,.035,tone(0x7a3f2a),{type:13})}}shell([[966.9,20.7],[965.2,20.7],[965.2,22.3],[966.9,22.3]],-1,2.75,LIME);side([966.8,20.7],[965.3,20.7],[966,22],Y).box(.25,1.45,.6,2.55,.03,tone(0x2f4f9a),{type:21})}}
blocks.bpShop={plan:[[952.4,46.8],[941.6,46.4],[941.3,52.7],[952.2,53.1]],draw(){
 let P=blocks.bpShop.plan,Y=28.2;level(Y);let W=side(P[0],P[1],[947,50],Y);shell(P,-1,3.5,LIME,{top:0xb9bcba});W.box(.4,W.l-.4,2.6,3.1,.06,GREEN,{type:13});W.shop(1,6.5,.2,2.4,0x30363a,{bay:1.8,out:.03});W.box(7.6,8.6,.1,2.2,.04,0x8d9396)}}
}

// ================================================================ The cream flats on the corner of Church Street, s 972 to 985: two floors between sunk balconies, a third one set back behind a rail
{const CREAM=tone(0xd9cfbf),SHADE_=tone(0xb3a897),PLAN=[[985,19.9],[971.8,19.9],[971.8,46],[984.4,46]],IN=[978,32]
blocks.cornerFlats={plan:PLAN,draw(){
 let Y=27.47;level(Y);let F=PLAN.map((p,i)=>side(p,PLAN[(i+1)%4],IN,Y)),W=F[0];shell(PLAN,-1,6.95,CREAM,{top:0x9a958c})
 for(let G of F){let l=G.l;G.box(-.06,l+.06,6.8,6.98,.08,CREAM,{from:-.2});G.box(.05,l-.05,7.25,7.3,-.05,0x4a4642,{from:-.1});step(.05,l-.05,1.15,s=>G.box(s-.02,s+.02,6.9,7.3,-.05,0x4a4642,{from:-.09}))}
 // a balcony sunk into the wall, with a door and a small window at the back of it
 let sunk=(G,a,b,y,low)=>{G.box(a,b,y,y+2.35,.012,SHADE_);G.box(a,b,y+2.05,y+2.35,.016,tone(0x8f8578));G.box(a+.15,a+.9,y,y+1.95,.02,0xc9cbc6);panes(G,a+.22,a+.83,y+.8,y+1.85,{n:1,out:.026,frame:0xc9cbc6});if(b-a>1.4)panes(G,a+1,b-.15,y+.9,y+1.95,{n:1,out:.02,frame:0xd9dad5});if(!low){G.box(a-.2,b+.55,y-.35,y+.85,.62,CREAM,{from:.52});for(let s of [a-.2,b+.45])G.box(s,s+.1,y-.35,y+.85,.55,CREAM,{from:0});G.box(a-.2,b+.55,y-.42,y-.28,.62,SHADE_,{from:0})}else G.box(a,b,y,y+.62,.05,CREAM)}
 let wide=(G,a,b,y)=>{panes(G,a,b,y,y+1.2,{n:3,out:.03,frame:0xe6e7e3});G.box(a-.08,b+.08,y-.12,y-.02,.12,tone(0x8f7f6f))}
 for(let y of [.95,3.95]){for(let [a,b] of [[.5,2.1],[4.8,6.3],[8.9,10.5]])sunk(W,a,b,y,y<2);for(let [a,b] of [[2.5,4.4],[7,8.6],[10.9,12.7]])wide(W,a,b,y+.6)}
 for(let G of [F[1],F[3],F[2]])for(let y of [.95,3.95])for(let s=1.6,i=0;s+2<G.l;s+=3.6,i++)i%3===1?sunk(G,s,s+1.5,y,y<2):wide(G,s,s+1.8,y+.6)
 // the top floor, under a flat roof that comes forward on both sides
 let U=[[984.2,21.6],[973.4,21.6],[973.4,44.6],[983.6,44.6]];shell(U,6.9,8.55,tone(0xcfc5b6),{top:null});let R=shrink(U,-.9);soffit(R,8.5,tone(0xb9ad9d));band([...R,R[0]],IN,0,8.5,8.75,tone(0xd3cabb),{from:-.2});flat(R.map(p=>C.spot(...p)),8.75,0x9a958c);{let T=side(U[0],U[1],IN,Y);for(let [a,b] of [[2.2,4],[6.6,8.4]])panes(T,a,b,7,8.35,{n:3,out:.03,frame:0x33383a});for(let a of [.8,9.2])panes(T,a,a+.6,7,8.35,{n:1,out:.03,frame:0xd9dad5});T.box(5.2,5.35,6.9,8.5,1,CREAM,{from:0})}}}
}

// ================================================================ The house with the steep roof on the corner of Firs Avenue, s 1182 to 1200: its gable stands over a garage, with one tall window in it
{const LIME=tone(0xe3e4e2),TILE=tone(0x8b8478),PLAN=[[1199.6,21.9],[1193.5,21.9],[1193.5,22.9],[1182.6,22.9],[1182.6,33],[1199.6,33]]
blocks.firs={plan:PLAN,draw(){
 let Y=30.9,[x,z]=C.spot(1197,20);Y=gnd(x,z);level(Y);let W=side([1199.6,21.9],[1193.2,21.9],[1196,28],Y),B=side([1193.5,22.9],[1182.6,22.9],[1188,28],Y);hull(B,-1,B.l,0,10,-1.5,4.2,LIME,{top:null});saddle(B,-2,B.l+.3,-.4,10.4,4.15,3.1,TILE,{ends:LIME});wing(W,0,6.4,0,11,-1.5,4.4,7.7,LIME,TILE,{over:.35,barge:.28,trim:LIME})
 W.box(.7,5.6,-.3,2.55,.04,0x23272a);lines(W,.75,5.55,-.2,2.5,.05,0x3a4044,.5,.06);step(.7,5.6,1.2,s=>W.box(s-.05,s+.05,-.3,2.55,.09,0x14171a))
 W.box(2,4.6,3.05,5.9,.05,0x2a3238,{type:13});step(2,4.6,.43,s=>W.box(s-.035,s+.035,3.05,5.9,.09,0xd3d6d4));for(let y of [3.05,4.6,5.85])W.box(2,4.6,y-.04,y+.04,.1,0xd3d6d4);W.box(1.8,4.8,2.85,3,.18,LIME)
 for(let a of [1.6,5,8.2])B.pane(a,1,1.3,1.4,{nx:2,ny:1,out:.03,frame:0xe3e5e3});{let S=side([1199.6,22],[1199.6,33],[1190,28],Y);for(let a of [2.5,6.5])S.pane(a,1,1.5,1.4,{nx:3,ny:1,out:.03,frame:0xe3e5e3})}}}
}
}
