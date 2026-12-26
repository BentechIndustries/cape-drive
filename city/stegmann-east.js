'use strict' // keeps the names of the functions below out of the game's own
// The buildings along Stegmann Road in Claremont between the railway and Palmyra Road, drawn piece by piece: the mosque with its white
// gable and the wing beside it, the houses behind the long garden wall with their garages, and the green deli at the corner. Read off
// Street View of August 2025 to October 2026 by eye. The pictures were only looked at. Names are plain lettering. The places and
// heights are those of city/stegmann-houses.js, and city/stegmann-road.js puts the buildings in their places.
{
const {PI,sin,cos,hypot,round,min,max,abs}=Math
const {XZ,level,wall,lying,sheet,box,beam,pillar,ground,solid,rod,bush,front,south,north,east,west,H}=CITY.stegmann,{ONE,tone}=H
const HUES={white:0xf2f1ec,shade:0xc9c8c2,coping:0x5d5f62,dark:0x222528,glass:0x3f484d,frame:0xf0efea,iron:0x33363a,tile:0x6b5a48,metal:0x3f8f78,dome:0x7a7f78,bronze:0x55584f,stone:0xdedcd4,
 beige:0xc8b896,sand:0xb8a684,trim:0xefece2,door:0xe2dccb,roof:0x75604c,green:0x5f8a68,leaf:0x55795c,brown:0x8a4f3c,brick:0x9a5138,tin:0xb4bbb8,sign:0x2a5f9e,orange:0xd9602f,ochre:0xc99a5a}
const C={},paint=()=>{if(!C.white)for(let k in HUES)C[k]=tone(HUES[k])}
const house=(plan,storeys,high,draw)=>CITY.stegmannHouses.push({plan:plan.map(q=>XZ(...q)),storeys,high,draw(){paint();level();draw()}})
const up=f=>[f.n[0],-f.n[1]] // the way a wall looks, for sheet()
// a shape on a wall: its corners as places along it and heights
const shape_=(f,p,out,c,type=13)=>sheet('trim',p.map(([s,y])=>[...f.P(s,out),y]),[...up(f),0],c,type)
// a pointed arch: from a to b, foot, spring, top
const point=(a,b,y0,y1,y2)=>{let m=(a+b)/2,r=[];for(let i=0;i<=4;i++){let t=i/4;r.push([b-(b-m)*(1-cos(t*PI/2)),y1+(y2-y1)*sin(t*PI/2)*(.82+.18*t)])}for(let i=3;i>=0;i--){let t=i/4;r.push([a+(m-a)*(1-cos(t*PI/2)),y1+(y2-y1)*sin(t*PI/2)*(.82+.18*t)])}return [[a,y0],[b,y0],...r]}

// ---------------------------------------------------------------- the mosque
{
const F=-10.35,W=259.3,E=271.1,BACK=-33.2,g=19.9,MID=265.35
house([[W,F],[E,F],[E,BACK],[W,BACK]],2,4,()=>{
 let f=north(F),low=18.4,line=[[E-.3,25.9],[268.85,27.45],[268.85,28.35],[267.85,28.35],[MID,30.2],[262.95,28.35],[261.95,28.35],[261.95,27.55],[W+.7,25.9]]
 // the gable: its line steps twice on either side, under a white coping
 sheet('shell',[[W+.7,F,low],[E-.3,F,low],...line.map(([s,y])=>[s,F,y])],[0,1,0],C.white,8);sheet('shell',[[W+.7,F-.4,low],[E-.3,F-.4,low],...line.map(([s,y])=>[s,F-.4,y])],[0,-1,0],C.white,8)
 for(let i=1;i<line.length;i++){let [a,y]=line[i-1],[b,Y]=line[i],w=Y===y||a!==b;if(a===b){f.slab(a-.06,a+.06,min(y,Y),abs(Y-y),.1,C.white,8,-.45);continue}sheet('trim',[[a,F+.14,y],[b,F+.14,Y],[b,F-.45,Y],[a,F-.45,y]],[0,0,1],C.white,8);sheet('trim',[[a,F+.14,y-.2],[b,F+.14,Y-.2],[b,F+.14,Y],[a,F+.14,y]],[0,1,0],C.shade,8);sheet('trim',[[a,F+.14,y-.2],[b,F+.14,Y-.2],[b,F,Y-.2],[a,F,y-.2]],[0,0,-1],C.shade,8)}
 // a fluted pillar at each corner, with a ball on its cap
 for(let s of [270.75,259.95]){let v=F+.05,p=(y,h,w,c=C.white)=>box('trim',s,v,y,h,w,w,c,8);p(low,21.3-low,1.65);p(21.25,.14,1.8);p(21.35,4.7,1.02);for(let k=-2;k<3;k++)f.slab(s+k*.2-.035,s+k*.2+.035,21.6,4.3,.6,C.shade,8,.54);p(26,.16,1.25,C.shade);p(26.16,.45,1.1);p(26.6,.14,1.35);p(26.74,.62,1.05);p(27.3,.12,1.25);pillar(s,v,[[.62,27.4],[.66,27.6],[.4,27.95],[.18,28.05]],8,C.white,8);pillar(s,v,[[.05,28.02],[.24,28.2],[.24,28.36],[.05,28.55],[.01,28.56]],8,C.coping)}
 // two blind arches, the rose, the star, and the porch with its two tablets
 for(let m of [268.85,262.15]){shape_(f,point(m-.95,m+.95,21.6,23.3,24.75),.05,C.stone,8);shape_(f,point(m-.68,m+.68,21.75,23.2,24.3),.075,C.white,8);f.slab(m-1.15,m+1.15,21.45,.16,.14,C.white,8);for(let d of [-1.12,1.12])f.slab(m+d-.16,m+d+.16,23.2,.13,.14,C.white,8);for(let y of [21.7,22.3,22.9])for(let d of [-.98,.98])f.slab(m+d-.2,m+d+.2,y,.3,.08,C.stone,8)}
 f.disc(MID,27.8,.5,.03,C.coping);f.disc(MID,27.8,.3,.05,C.dark);f.slab(MID-.62,MID+.62,27.72,.16,.045,C.coping);f.slab(MID-.08,MID+.08,27.18,1.24,.045,C.coping);f.hoop(MID,24.85,.16,.24,.05,PI*.9,PI*2.1,C.shade);f.disc(MID,25.1,.1,.05,C.shade)
 for(let [a,b] of [[264.25,264.8],[266.5,267.05]])f.slab(a,b,low,23.4-low,.35,C.white,8);f.slab(264.1,267.2,23.3,.2,.5,C.white,8);f.slab(263.95,267.35,23.5,.22,.66,C.white,8);f.pane(264.8,266.5,low,23.3,.03,C.stone,8);f.pane(264.95,266.35,22.6,23.05,.06,C.shade,25);f.slab(264.85,266.45,19.8,2.2,.12,C.coping,13);f.pane(265.02,266.28,19.8,21.95,.14,C.white);f.hoop(MID,21.6,.55,.82,.2,.35,PI-.35,C.coping);for(let k=0;k<5;k++)f.pane(265.2,266.1-(k*.37%1)*.2,21.7-k*.14,21.74-k*.14,.15,C.shade)
 // the long side to the burial ground: pointed windows between flat pillars, and a roof of brown tiles
 let e=east(E);e.pane(BACK,F,low,25.45,0,C.white,8,ONE,'shell');e.slab(BACK,F-.8,25.2,.3,.3,C.white,8);for(let v=-13.2;v>BACK+2;v-=3.9){shape_(e,point(v-.85,v+.85,21.4,23.1,24.4),.03,C.frame);shape_(e,point(v-.68,v+.68,21.55,23.05,24.2),.05,C.dark);e.slab(v-.03,v+.03,21.55,2.4,.07,C.frame);e.slab(v-.68,v+.68,22.7,.06,.07,C.frame);e.slab(v-2.15,v-1.75,low,6.8,.14,C.white,8);e.slab(v-1,v+1,21.3,.12,.12,C.white,8)}
 west(W).pane(BACK,F,low,25.45,0,C.white,8,ONE,'shell');south(BACK).pane(W,E,low,25.45,0,C.white,8,ONE,'shell');for(let s of [262.5,268])shape_(south(BACK),point(s-.8,s+.8,21.4,23.1,24.4),.03,C.dark)
 for(let d of [-1,1]){let a=MID+d*(d>0?E-MID+.35:MID-W+.35);sheet('shell',[[a,F-.4,25.4],[a,BACK-.35,25.4],[MID,BACK+4.5,29.5],[MID,F-.4,29.5]],[d*4,0,6],C.tile,11)}sheet('shell',[[W-.35,BACK-.35,25.4],[E+.35,BACK-.35,25.4],[MID,BACK+4.5,29.5]],[0,-4,5],C.tile,11)
 // the dome over the old corner
 pillar(W+.4,-23.2,[[1.7,25],[1.7,30.2],[1.95,30.2],[1.95,30.5],[1.55,30.5]],12,C.white,8);pillar(W+.4,-23.2,[[1.6,30.5],[1.7,31.1],[1.45,31.8],[.9,32.35],[.2,32.6],[.06,32.7],[.05,33.8],[.01,33.85]],12,C.dome)
 pillar(E-1.6,-27,[[.4,26.2],[.4,29.6],[.55,29.7],[.55,30],[.1,30.5]],8,C.white,8)})
// the wing: a long white front with a straight parapet, pointed windows and green roofs behind it
const V=-14.7,A=229.7
house([[A,V],[W,V],[W,-36.3],[A,-36.3]],1,5.5,()=>{
 let f=north(V),low=18.6;f.pane(234.4,W,low,25.4,0,C.white,8,ONE,'shell');f.pane(A,234.4,low,24.3,0,C.white,8,ONE,'shell');west(234.4).pane(-20,V,24.2,25.4,0,C.white,8,ONE,'shell');f.slab(234.35,W,25.3,.14,.08,C.shade,8);f.slab(A,234.4,24.2,.12,.08,C.shade,8);f.slab(253.9,254.4,low,25.9-low,.3,C.white,8)
 for(let [a,b] of [[232,233.2],[237,238.6],[240.9,242.6],[248.5,250.3],[251.4,253.1]]){shape_(f,point(a-.12,b+.12,21.05,23.2,24.05),.03,C.stone);shape_(f,point(a,b,21.15,23.2,23.95),.05,C.dark);let m=(a+b)/2;f.window(a+.1,b-.1,21.2,23.1,C.glass,[2,2],{out:.06,lit:.2,bar:.04})}
 f.window(255.1,257.2,20.9,23.6,C.dark,[2,1],{out:.03});f.pane(244.1,245.8,20.1,22.5,.03,C.dark);f.pane(244.15,245.75,20.15,22.45,.06,C.iron,17,ONE,'rail');f.slab(243.8,246.1,22.6,.12,.9,C.white,8);for(let k=0;k<3;k++)f.slab(243.6-k*.1,246.3+k*.1,19.9-k*.12,.14,.5+k*.3,C.stone,8)
 west(A).pane(-36.3,V,low,24.3,0,C.white,8,ONE,'shell');south(-36.3).pane(A,W,low,24.3,0,C.white,8,ONE,'shell');for(let s of [233,238.5,244,250,255])south(-36.3).window(s-.8,s+.8,21,22.8,C.dark,[2,2])
 for(let [v0,v1,y] of [[V-.3,-28,25],[-28,-36.3,24.2]])lying('shell',[[A,v0],[W,v0],[W,v1],[A,v1]],y,1,C.metal,12)})
}

// ---------------------------------------------------------------- the houses behind the long wall: beige, with white windows of small panes and brown roofs
{
// a house with a hipped roof. rows: windows as [side, middle, foot above the ground, width, height, panes across, panes up]
function villa(a,b,Y,high,rise,windows,{wallColour='beige',over=.5}={}){
 let [s0,v0]=a,[s1,v1]=b,top=Y+high,side={S:south(v0),N:north(v1),W:west(s0),E:east(s1)}
 for(let k in side){let [p,q]=k==='S'||k==='N'?[s0,s1]:[v0,v1];side[k].pane(p,q,Y-1.6,top,0,C[wallColour],8,ONE,'shell');side[k].slab(p-.1,q+.1,top-.22,.22,.18,C.trim,8)}
 for(let [k,m,y,w,h,nx,ny] of windows){side[k].window(m-w/2,m+w/2,Y+y,Y+y+h,C.trim,[nx,ny],{out:.03,rim:.08,sill:.08,bar:.02,lit:.3})}
 let A=s0-over,B=s1+over,D=v0-over,E=v1+over,along=B-A>E-D,m=(along?E-D:B-A)/2,p=along?[A+m,(D+E)/2]:[(A+B)/2,D+m],q=along?[B-m,(D+E)/2]:[(A+B)/2,E-m],T=(...r)=>sheet('shell',r.map(([s,v],i)=>[s,v,s===p[0]&&v===p[1]||s===q[0]&&v===q[1]?top+rise:top]),r.d,C.roof,11)
 let roof=(pts,d)=>sheet('shell',pts.map(([s,v,h])=>[s,v,top+(h?rise:0)]),[d[0]*rise,d[1]*rise,m],C.roof,11)
 if(along){roof([[A,D],[B,D],[...q,1],[...p,1]],[0,-1]);roof([[A,E],[B,E],[...q,1],[...p,1]],[0,1]);roof([[A,D],[A,E],[...p,1]],[-1,0]);roof([[B,D],[B,E],[...q,1]],[1,0])}else{roof([[A,D],[A,E],[...q,1],[...p,1]],[-1,0]);roof([[B,D],[B,E],[...q,1],[...p,1]],[1,0]);roof([[A,D],[B,D],[...p,1]],[0,-1]);roof([[A,E],[B,E],[...q,1]],[0,1])}
 lying('trim',[[A,D],[B,D],[B,E],[A,E]],top-.02,-1,C.trim)}
// the garages: white doors with flat arches, under a row of little white blocks
house([[198,16],[225.4,16],[225.4,22.6],[198,22.6]],1,3,()=>{
 let f=south(16),Y=ground(212,16);for(let [w,a,b] of [[f,198,225.4],[east(225.4),16,22.6],[north(22.6),198,225.4],[west(198),16,22.6]]){w.pane(a,b,Y-1,Y+2.95,0,C.beige,8,ONE,'shell');w.slab(a-.1,b+.1,Y+2.95,.14,.2,C.trim,8);w.slab(a,b,Y+2.6,.08,.1,C.trim,8)}
 for(let s=198.2;s<225.4;s+=.42)f.slab(s,s+.2,Y+2.72,.2,.14,C.trim,8);for(let k=0;k<8;k++){let a=199+k*3.3,b=a+2.6;shape_(f,[[a,Y-.1],[b,Y-.1],[b,Y+1.95],[b-.5,Y+2.12],[(a+b)/2,Y+2.2],[a+.5,Y+2.12],[a,Y+1.95]],.03,C.door,8);for(let y of [.5,1,1.5])f.slab(a+.1,b-.1,Y+y,.03,.05,C.sand)}
 lying('shell',[[198,16],[225.4,16],[225.4,22.6],[198,22.6]],Y+2.96,1,C.sand,10)})
house([[198.3,29.3],[227,29.3],[227,39.2],[198.3,39.2]],2,3,()=>{let Y=ground(212,29),w=[];for(let k=0;k<9;k++){let s=200.2+k*3.15;w.push(['S',s,3.6,k%3===1?.8:1.25,1.15,k%3===1?2:4,4]);if(k%3)w.push(['S',s,.9,1.3,1.4,4,4]);w.push(['N',s,3.6,1.1,1.1,3,4])}villa([198.3,29.3],[227,39.2],Y,5.7,2.5,w)
 for(let k of [0,3,6]){let s=200.2+k*3.15,f=south(29.3);f.pane(s-.5,s+.5,Y,Y+2.1,.04,C.trim);f.pane(s-.38,s+.38,Y+.05,Y+2,.06,C.leaf);f.slab(s-.8,s+.8,Y+2.25,.12,.7,C.trim)}})
// the long house stands with its narrow end to the street: a plain wall with one white frame
house([[234.4,15.7],[245.4,15.7],[245.8,55.7],[234.8,55.7]],2,3,()=>{let Y=ground(240,15),w=[];for(let k=0;k<11;k++){let v=18+k*3.5;for(let e of ['W','E']){w.push([e,v,3.6,1.2,1.15,4,4]);if(k%2)w.push([e,v,.9,1.3,1.4,4,4])}}villa([234.6,15.7],[245.6,55.7],Y,5.7,2.9,w,{wallColour:'sand'})
 let f=south(15.7);f.slab(238.4,239.9,Y+3.1,1.9,.06,C.trim);f.pane(238.55,239.75,Y+3.25,Y+4.85,.075,C.white);f.disc(239.15,Y+4.2,.22,.09,C.shade);f.pane(239.02,239.28,Y+3.5,Y+4,.09,C.shade);f.slab(234.6,245.6,Y+.02,.3,.05,C.dark)
 for(let k of [1,4,7]){let v=18+k*3.5+1.7;for(let w of [west(234.6),east(245.6)]){w.pane(v-.5,v+.5,Y,Y+2.1,.04,C.trim);w.pane(v-.38,v+.38,Y+.05,Y+2,.06,C.leaf);w.slab(v-.8,v+.8,Y+2.25,.12,.7,C.trim)}}})
// three houses in steps, each with its garage towards the street
for(let [a,b,v0,v1,g0] of [[252.6,261.6,21.6,31,11.5],[262,269,24.4,34,16],[269.4,277,27.2,37,18.8]])house([[a,g0],[b,g0],[b,v1],[a,v1]],2,3,()=>{
 let Y=ground((a+b)/2,g0),m=(a+b)/2;villa([a,v0],[b,v1],Y,5.6,2.1,[['S',m-2,3.5,1.6,1.2,4,3],['S',m+1.9,3.5,1.6,1.2,4,3],['E',(v0+v1)/2,3.5,1.2,1.2,3,3],['W',(v0+v1)/2,3.5,1.2,1.2,3,3],['N',m-2,3.5,1.4,1.2,4,3],['N',m+2,3.5,1.4,1.2,4,3],['N',m,.9,2,1.4,6,3]])
 let f=south(g0);for(let [w,p,q] of [[f,a,b],[east(b),g0,v0],[west(a),g0,v0]]){w.pane(p,q,Y-1.4,Y+2.7,0,C.beige,8,ONE,'shell');w.slab(p-.08,q+.08,Y+2.7,.14,.16,C.trim,8)}lying('shell',[[a,g0],[b,g0],[b,v0],[a,v0]],Y+2.72,1,C.shade,10);f.pane(m-2.6,m+2.2,Y-.1,Y+2.2,.03,C.door,6);f.pane(b-1.5,b-.6,Y-.1,Y+2.1,.04,C.leaf)})
// the ochre house at the end of the park, with panels for the sun on its roof
{const P=[[343.6,17.9],[354.5,24.7],[349.7,32.3],[338.8,25.4]];house(P,1,3.2,()=>{let Y=ground(347,24),T=Y+3.1,O=(P[0][0]+P[2][0])/2,Q=(P[0][1]+P[2][1])/2
 for(let i=0;i<4;i++){let p=P[i],q=P[(i+1)%4],f=front(q,p),l=f.l;f.pane(0,l,Y-1.2,T,0,C.ochre,8,ONE,'shell');f.slab(-.3,l+.3,T-.05,.2,.4,C.trim,8);for(let s=1.6;s<l-1;s+=3.1)f.window(s-.6,s+.6,Y+.8,Y+2.1,C.trim,[2,2],{rim:.07,sill:.07});let r=[p,q].map(([s,v])=>[s+(s-O)*.05,v+(v-Q)*.05,T+.1]);let d=i%2===0,ridge=[[(P[3][0]+P[0][0])/2,(P[3][1]+P[0][1])/2,T+2],[(P[1][0]+P[2][0])/2,(P[1][1]+P[2][1])/2,T+2]]
  if(d)sheet('shell',[r[0],r[1],i?ridge[0]:ridge[1],i?ridge[1]:ridge[0]],[f.n[0]*2,-f.n[1]*2,4],C.roof,11);else sheet('shell',[r[0],r[1],i===1?ridge[1]:ridge[0]],[...up(f),0],C.ochre,8)}})}
}

// ---------------------------------------------------------------- the deli: green, with a brown edge that steps and rises to a low gable, over a roof of tin along the whole front
{
const uv=(x,z)=>[(x-7411)*.9902-(z-6994)*.1394,-(x-7411)*.1394-(z-6994)*.9902],A=uv(7756,6941.3),B=uv(7778.2,6938.6),G=uv(7780.6,6937.2),D=uv(7776.6,6927.1),E=uv(7770.6,6909.3),K=uv(7749.3,6943.6),L=uv(7789.8,6924.6),M=uv(7774.5,6916.3)
house([K,A,B,G,D,E],1,5.5,()=>{
 let f=front(B,A),l=f.l,t=s=>l-s,low=17.4,top=[[2.9,24.7],[7.4,24.7],[7.4,25.15],[10.6,25.35],[14.4,26],[18.2,25.3],[20.4,24.75],[l,24.75]] // places from the west end, as one reads it
 let face=(p,o,c)=>sheet('trim',p.map(([s,y])=>[...f.P(t(s),o),y]),[...up(f),0],c,13)
 sheet('shell',[[...f.P(t(2.9)),low],[...f.P(0),low],...[...top].reverse().map(([s,y])=>[...f.P(t(s)),y])],[...up(f),0],C.green,8);sheet('shell',[[...f.P(t(2.9),-.3),low],[...f.P(0,-.3),low],...[...top].reverse().map(([s,y])=>[...f.P(t(s),-.3),y])],[-f.n[0],f.n[1],0],C.green,8)
 for(let i=1;i<top.length;i++){let [a,y]=top[i-1],[b,Y]=top[i];if(a===b){f.slab(t(a)-.06,t(a)+.06,y,Y-y,.06,C.brown,13,-.32);continue}face([[a,y-.14],[b,Y-.14],[b,Y+.02],[a,y+.02]],.05,C.brown);sheet('trim',[[...f.P(t(a),.05),y+.02],[...f.P(t(b),.05),Y+.02],[...f.P(t(b),-.32),Y+.02],[...f.P(t(a),-.32),y+.02]],[0,0,1],C.brown)}
 f.pane(t(2.9),t(0),low,22.4,0,C.green,8,ONE,'shell');f.pane(0,l,low,19.25,.02,C.brown)
 // two round windows and a round sign between them, and the name
 for(let s of [10.6,17.7]){f.disc(t(s),23.95,.62,.04,C.brown);f.disc(t(s),23.95,.5,.06,C.dark)}f.disc(t(14.4),24.35,.55,.05,C.white);f.disc(t(14.4),24.35,.47,.065,C.sign);f.words('Palmyra',t(6.7),24,4.6,1.15,0xe6ece4,.05);f.words('DELI',t(8),23.25,1.5,.42,0xe6ece4,.05)
 // the tin roof on its posts, from the yard at the west end to the bottle store
 f.awning(-1.2,l+6.8,22.75,.35,1.35,C.tin,12);f.slab(-1.2,l+6.8,22.36,.09,1.38,C.shade,13,1.3)
 f.pane(t(16.3),t(15.3),19,21.6,.03,C.dark);f.pane(t(16.2),t(15.4),19.05,21.5,.045,C.glass,19,[1,3,.04,.4]);f.slab(t(17.9),t(17.3),low,22.3-low,.14,C.brick,20);f.slab(t(20.6),t(20),low,22.3-low,.14,C.brick,20);f.slab(t(20.6),t(17.3),21.7,.6,.14,C.brick,20);f.pane(t(20),t(17.9),18.6,21.7,.05,C.frame,27,[1,1,.03,2]);f.words('PALMYRA DELI',t(18.95),22,2.3,.34,0xf1efe9,.16)
 f.pane(t(l-.1),t(20.9),19,21.4,.03,C.orange)
 // the low yard at the west end
 let y=front(A,K);y.pane(0,y.l,low,22.2,0,C.leaf,8,ONE,'shell');y.slab(0,y.l,22.2,.1,.1,C.brown);y.pane(1.2,4.6,19.2,21.5,.03,C.iron,6)
 // round the corner: posters in the windows
 for(let [p,q,n] of [[G,B,1],[D,G,3]]){let w=front(p,q),m=w.l;w.pane(0,m,low,25.3,0,C.green,8,ONE,'shell');w.slab(-.05,m+.05,25.2,.16,.05,C.brown,13,-.32);w.pane(0,m,low,18.9,.02,C.brown);w.awning(-.2,m+.2,22.75,.35,1.35,C.tin,12);if(n>1)for(let k=0;k<n;k++){let a=.6+k*(m-.8)/n,b=a+(m-.8)/n-.5;w.pane(a,b,18.9,21.7,.03,C.frame,27,[2,1,.04,2]);w.pane(a+.2,b-.2,21,21.6,.05,tone([0x26406a,0xc8372d,0xe0b52c][k]))}}
 for(let [p,q] of [[E,D],[K,E]]){let w=front(p,q);w.pane(0,w.l,low,24,0,C.leaf,8,ONE,'shell')}lying('shell',[A,B,G,D,E,K],23.6,1,C.shade,12)})
// the bottle store on the corner of Palmyra Road: white, with posters
house([D,G,L,M],1,6,()=>{let f=front(L,G),l=f.l,low=17;f.pane(0,l,low,25.6,0,C.white,8,ONE,'shell');f.slab(-.05,l+.05,25.5,.18,.08,C.brown,13,-.3);f.awning(-.2,l+.2,22.75,.35,1.35,C.tin,12);f.words('LIQUOR CITY',l/2,24.2,6.4,1,0xc8372d,.06);for(let k=0;k<4;k++){let a=.5+k*(l-.8)/4,b=a+(l-.8)/4-.4;f.pane(a,b,18.3,21.6,.03,C.frame,27,[2,1,.04,1]);f.pane(a+.15,b-.15,20.9,21.5,.05,tone([0x3a2a5a,0x26282b,0xc8372d,0x2a5f9e][k]))}
 let e=front(M,L);e.pane(0,e.l,low,25.6,0,C.white,8,ONE,'shell');lying('shell',[D,G,L,M],25.3,1,C.shade,10)})
}
}
