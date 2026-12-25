// Small parkour for ordinary people, and only when they really need it: somebody who is set on getting at the player, is
// shut off by a fence and has nothing to throw, or somebody who is desperate to get away. They step over a low wall, vault a
// railing, or scramble up a fence and drop down behind it. Nobody does it on a stroll and older people never do. How high
// somebody gets, how fast and how neatly depends on their body, and the player stays much quicker than any of them.
//
// This is one move over one thing, worked out from the shapes right in front of the person, without a search for a way.
// Climbing for real, up drainpipes and onto roofs, is in city/climbers.js and city/chasers.js.
CITY.parkour=(()=>{
const {room,inBounds,solids,hero}=onfoot,fight=CITY.combat,{climbers}=CITY,{limb}=climbers,{blocked}=fight
const chance=(a,b)=>a+Math.random()*(b-a),V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const ground=(x,z)=>gnd(x,z)-shoreDrop(x,z) // what somebody without a height of their own stands on
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}

// ---------------------------------------------------------------- what each of them can do
// How well the bodies move, in the order of tools/people/cast.py. 1 is an adult in fair shape, and 0 is the older man.
const NIMBLE=[1,1.2,.78,1.02,.86,0,.96,1.2,1.05,.6,.86,.72,.72]
const grey=c=>c&&Math.max(c.r,c.g,c.b)>.3&&Math.min(c.r,c.g,c.b)>.8*Math.max(c.r,c.g,c.b) // hair
const own=(h,n)=>((h.step0||0)*n+(h.look||0)*.37)%1 // 0 to 1, always the same for the same person
function nimble(h){
 let n=h.tikkop?1.25:grey(h.dye?.[4])?0:NIMBLE[(h.look??0)%20]??1
 if(h.girth>1.12)n*=.72
 if(h.jacker&&!h.tikkop)n*=1.1
 return n*(.9+.2*own(h,3.7))}
const reach=h=>{let n=nimble(h);return n&&Math.max(1.88,(1.45+.58*n)*(h.scale||1))} // the highest top they get over, above the ground they stand on. An ordinary garden fence is 1.8, and that much they all manage

// ---------------------------------------------------------------- what is in the way
// The flat map that people walk by says where something starts and ends, and the solid shapes the player climbs on say how
// high it is. Those are only there near a player on foot, so nobody hops anything far away.
const LOOK=2.6 // metres ahead
const TIGHT=.16 // half as wide as a body that is squeezed to get over something
const THICK=[1.05,.62] // the thickest thing they get over: something low, and a fence
const LOW=1.25 // up to here it is a vault, and above it a scramble
// the thing on the flat map at a point. Cars, trees and lamp posts are not for hopping
const thing=(x,z)=>{let o=null;local(x,z,.28,q=>{let dx=q.u-q.x,dz=q.v-q.z,t=clamp(((x-q.x)*dx+(z-q.z)*dz)/(dx*dx+dz*dz||1),0,1);return (x-q.x-t*dx)**2+(z-q.z-t*dz)**2<(.28+q.r)**2&&(o=q,true)});return o}
// where the way that direction is blocked, and where it is free again: [from, to] in metres, or null
function ahead(x,z,r,far=LOOK){
 let u=sin(r),w=cos(r),a=null
 for(let s=.05;s<=far+1.7;s+=.12)if(blocked(x+u*s,z+w*s)){if(a===null){if(s>far)return null;a=s}else if(s-a>1.65)return null}
  else if(a!==null&&!blocked(x+u*(s+.15),z+w*(s+.15)))return [a,s]
 return null}
// the lowest height at which a body gets past a point, or Infinity
function passes(x,z,lo,hi){
 let fits=h=>room(x,z,h,h+1,TIGHT);if(fits(lo))return lo
 for(let h=lo;h<hi;h+=.25)if(fits(Math.min(hi,h+.25))){let a=h,b=Math.min(hi,h+.25);for(let i=0;i<3;i++){let m=(a+b)/2;if(fits(m))b=m;else a=m}return b}
 return Infinity}
// the electric fence between two points, if there is one
function wire(x,z,X,Z){
 if(CITY.wired)for(let o of CITY.wired.values()){
  if(Math.max(x,X)<o.x0-.3||Math.min(x,X)>o.x1+.3||Math.max(z,Z)<o.z0-.3||Math.min(z,Z)>o.z1+.3)continue
  let dx=o.u-o.x,dz=o.v-o.z,l=hypot(dx,dz)||1,side=(a,b)=>((a-o.x)*dz-(b-o.z)*dx)/l,p=side(x,z),q=side(X,Z);if(p>0===q>0&&Math.min(Math.abs(p),Math.abs(q))>.3)continue
  let k=p===q?.5:clamp(p/(p-q),0,1),t=((x+(X-x)*k-o.x)*dx+(z+(Z-z)*k-o.z)*dz)/l;if(t>-.3&&t<l+.3)return {o,ground:gnd(x+(X-x)*k,z+(Z-z)*k)}}
 return null}
// somebody else sits, stands or climbs on the way over
const crowded=(x,z,u,w,s)=>people.some(o=>{let X=o.x-x,Z=o.z-z,l=X*u+Z*w;return l>.35&&l<s+.6&&Math.abs(X*w-Z*u)<.55})
// What somebody at x,z would have to get over that way, up to `most` metres high. null if there is nothing, or no way over it.
//  e, f: metres to its near and its far side · top: its height above the ground here · low: the ground behind it, above
//  the ground here · s: metres to where they land · live: an electric fence
function probe(x,z,r,most){
 let k=ahead(x,z,r);if(!k)return null
 let u=sin(r),w=cos(r),[a,b]=k,at=s=>[x+u*s,z+w*s],o=thing(...at(a));if(!o||o.car||o.tree||o.mast)return null
 // wide enough that walking round it isn't the obvious thing to do
 for(let e of [-.7,.7]){let q=ahead(x+w*e,z-u*e,r,a+.5);if(!q&&!blocked(x+w*e+u*a,z-u*e+w*a))return null}
 if(crowded(x,z,u,w,b+.12))return null
 let n=Math.max(0,a-.1),y0=ground(...at(n)),s=b+.12,to=at(s),y1=ground(...to),low=y1-y0
 if(Math.abs(footing(...to)-y1)>.1||!inBounds(...to)||shoreDrop(...to)>0||houseAt(...to))return null
 let live=wire(...at(n),...to),lift=0,e=0,f=0
 if(live){let l=live.ground+live.o.low-y0;if(l>most)return null;most=l} // up to the lowest wire
 for(let i=0,m=Math.ceil((b-a)/.13);i<=m;i++){
  let t=a+(b-a)*i/m,p=at(t),g=ground(...p)+.2,h=passes(...p,g,Math.max(y0+most,g));if(h===Infinity){if(!live)return null;h=y0+most}
  if(h>g+.02){lift=Math.max(lift,h-y0);if(!e)e=t;f=t}}
 if(!e)return null // the shapes aren't there yet, or it is only a bush
 // its two faces, to a centimetre or two
 let solid_=t=>!room(...at(t),y0+lift-.22,y0+lift-.03,.12),edge=(i,j)=>{for(let n=0;n<5;n++){let m=(i+j)/2;if(solid_(m))j=m;else i=m}return j}
 if(solid_(e)||solid_((e+f)/2)){let mid=solid_(e)?e:(e+f)/2;e=edge(e-.3,mid)+.12;f=edge(f+.3,solid_(f)?f:mid)-.12}else{e+=.1;f-=.1}
 if(f<e)e=f=(e+f)/2
 if(f-e>THICK[lift>LOW?1:0]||lift-low>2.6||!solids.free(...to,y1,.22)||Math.abs(solids.floor(...to,y1+.45)-y1)>.3)return null
 return {x,z,r,e,f,top:lift,low,s,y:y0,live}}

// ---------------------------------------------------------------- the moves
// A few keys each, in seconds, for the hips, the feet and the hands. They are measured from where the move starts:
//  hips   [time, s: metres on, y: height, lean: forward, roll and turn: towards the side they go over on, look: up or down]
//  feet   [time, s, y, a: to the side, toes: up, out: how far the knee points to the side]
//  hands  [time, how much of the pose is this, s, y, a]
// feet and hands: first the one that goes over first, then the other. e and f are the two faces of the thing, H is how high
// the hips are of somebody who stands, and q is how slow they are.
const fallTime=y=>Math.sqrt(2*Math.max(.03,y)/9.8)
const MOVES={
 // a stride over something low, with a foot on it if there is room for one. At a run it hardly slows them down
 step({e,f,top,low,s,H,v,feet:[A,B],side,k}){
  let m=(e+f)/2,on=f-e>.13,up=Math.max(.24,(m-.3)/v),mid=up+.2+.12*top,down=mid+.26+.1*Math.max(0,top-low),T=down+Math.max(.14,(s-f-.32)/v)
  return on?{T,hips:[[0,0,H,.08,0,0,.35],[up*.6,Math.max(m-.42,m*.25),H*.95,.14,0,0,.5],[up,Math.max(m-.26,m*.45),H*.93+top*.3,.2,0,0,.45],[mid,m+.03,H*.93+top,.16,0,0,.4],[down,f+.32,H*.9+low,.16,0,0,.3],[T,s,H*.98+low,.08,0,0,0]],
   feet:[[[0,...A],[up*.62,(A[0]+m)/2-.06,top+.1,side*.1,.25,0],[up,m,top,side*.09,.05,0],[mid+.06,m,top,side*.09,-.25,0],[down,f+.2,top*.55+low*.45+.05,side*.1,-.7,0],[T,s+.12,low+.05,side*.09,.1,0]],
    [[0,...B],[up*.95,B[0],0,-side*.1,-.35,0],[mid-.02,m-.08,top+.17,-side*.12,-.2,.2],[(mid+down)/2,f+.3,low+(top-low)*.6+.06,-side*.1,.2,0],[down,f+.44,low,-side*.1,.05,0],[T,f+.44,low,-side*.1,-.3,0]]],
   hands:null,sounds:[[up,'run',2],[down,'run',3]]}
  :{T,hips:[[0,0,H,.08,0,0,.35],[up*.7,Math.max(m-.4,m*.3),H*.96,.14,0,0,.5],[up+.12,m-.04,H*.97+top*.45,.2,0,0,.5],[mid+.04,f+.16,H*.95+low+(top-low)*.3,.18,0,0,.4],[down,f+.4,H*.95+low,.14,0,0,.3],[T,s,H*.98+low,.08,0,0,0]],
   feet:[[[0,...A],[up*.7,e-.12,top+.1,side*.11,.25,0],[up+.04,f+.12,top+.1,side*.11,.25,0],[mid,f+.34,low,side*.1,.05,0],[T,f+.34,low,side*.1,-.4,0]],
    [[0,...B],[up,B[0],0,-side*.1,-.4,0],[mid-.06,e-.1,top+.05,-side*.12,-.6,.3],[mid+.08,f+.08,top+.13,-side*.14,-.2,.3],[down+.06,f+.62,low,-side*.1,.1,0],[T+.01,f+.62,low,-side*.1,0,0]]],
   hands:null,sounds:[[mid,'run',2],[down+.06,'run',2]]}},
 // a hand on it, the other foot on top, and through between the two
 vault({e,f,top,low,s,H,q,feet:[A,B],side,k}){
  let m=(e+f)/2,up=Math.max(top+.36*k,H+.12),a=.14*q,b=.4*q,c=.57*q,d=c+fallTime(up+.05-low-H*.84)*.95,T=d+.26*q,step_=Math.min(top,.98*k)<top?top:top
  return {T,hips:[[0,0,H,.12,0,0,.4],[a,Math.max(.04,e*.35),H-.09*k,.26,0,0,.45],[b,Math.max(e-.04,.06),up,.44,.2,.12,.5],[c,m+.06,up+.05,.46,.24,.2,.55],[(c+d)/2,f+.27,low+H*.84+(up+.05-low-H*.84)*.72,.36,.12,.14,.6],[d,f+.46,low+H*.83,.32,0,.05,.5],[T,s,low+H*.98,.1,0,0,.05]],
   feet:[[[0,...A],[a*1.2,A[0],0,A[2],-.2,0],[b*1.04,m,step_+.02,side*.2,.1,.5],[c+.03*q,m+.02,step_,side*.2,-.35,.4],[(c+d)/2+.04,f+.4,low+(top-low)*.55,side*.16,-.4,.2],[d+.06,f+.72,low,side*.12,.1,0],[T,f+.72,low,side*.12,0,0]],
    [[0,...B],[a*1.5,B[0],0,B[2],-.4,0],[b*.98,e-.1,top*.72,-side*.06,-.6,0],[c,m+.06,top+.2,-side*.04,-.1,0],[(c+d)/2,f+.42,low+(top+.12-low)*.5,-side*.08,.15,0],[d,f+.5,low,-side*.1,.1,0],[T,f+.5,low,-side*.1,-.1,0]]],
   hands:[null,[[0,0,e*.6,top*.8,-side*.3],[a*1.7,1,m,top,-side*.34],[c+.06*q,1,m,top,-side*.34],[(c+d)/2+.03,0,f+.1,top*.9,-side*.36]]],
   sounds:[[a*1.1,'jump',1],[a*1.7,'climb',3],[d,'land',2+2*Math.max(0,top-low)]]}},
 // hands on it, one leg over, astride for a moment, then the other: for those who aren't in shape
 astride({e,f,top,low,s,H,q,feet:[A,B],side,k}){
  let m=(e+f)/2,sit=Math.max(top+.15*k,H*.98),T=1.95*q
  return {T,hips:[[0,0,H,.08,0,0,.4],[.2*q,Math.max(.02,e-.3),H-.05,.3,0,.15,.5],[.55*q,Math.max(.05,e-.14),sit+.04,.52,-.18,.5,.6],[.9*q,m-.01,sit,.3,-.1,1.1,.3],[1.15*q,m+.05,sit+.03,.42,.1,1.15,.4],[1.45*q,f+.2,sit-.04,.34,.1,.9,.7],[1.65*q,f+.34,low+H*.86,.25,0,.55,.5],[T,s,low+H*.98,.08,0,0,.05]],
   feet:[[[0,...A],[.22*q,A[0],0,A[2],-.2,0],[.5*q,e-.1,top+.1,side*.42,-.1,1],[.68*q,m+.08,top+.17,side*.42,0,1],[.9*q,f+.22,Math.max(low,top-.72*k),side*.12,.1,.4],[1.3*q,f+.26,Math.max(low,top-.76*k),side*.1,0,.2],[1.5*q,f+.4,low,side*.1,0,0],[T,f+.4,low,side*.1,0,0]],
    [[0,...B],[.42*q,B[0],0,B[2],-.5,0],[.7*q,e-.13,Math.max(.02,top-.74*k),-side*.1,-.4,0],[1.02*q,e-.13,Math.max(.03,top-.7*k),-side*.12,-.3,0],[1.24*q,m-.04,top+.14,-side*.34,-.1,1],[1.42*q,f+.22,top-.12,-side*.24,.1,.6],[1.66*q,f+.42,low,-side*.13,0,0],[T,f+.62,low+.02,-side*.1,.1,0]]],
   hands:[[[0,0,e*.7,top,side*.2],[.2*q,1,m,top,side*.22],[.52*q,1,m,top,side*.2],[.64*q,1,m,top,-side*.06],[1.1*q,1,m,top,-side*.08],[1.36*q,0,m,top,-side*.1]],
    [[0,0,e*.7,top,-side*.2],[.2*q,1,m,top,-side*.26],[1.5*q,1,m,top,-side*.3],[1.66*q,0,f,top,-side*.3]]],
   sounds:[[.2*q,'climb',3],[.68*q,'climb',2],[1.52*q,'land',2+1.5*Math.max(0,top-low)]]}},
 // up at it, hold on, pull, belly on top, a leg over and down the other side
 scramble({e,f,top,low,s,H,q,feet:[A,B],side,k}){
  let m=(e+f)/2,g=q*(.62+.38*clamp((top-1.2)/.6,0,1.5)),near=e-.3*k
  let j=.2*g,h=.4*g,p=.72*g,o=1.08*g,l=1.32*g,r=1.56*g,d=1.8*g,hang=top-.3*k,land_=d+fallTime(hang-low-H*.8)*.95,T=land_+.32*q
  return {T,hips:[[0,0,H,.06,0,0,-.35],[j,near-.03,H-.19*k,.2,0,0,-.6],[h,near+.02,Math.max(H+.1,top-.62*k),.02,0,0,-.5],[p,e-.25*k,top-.36*k,.1,0,0,-.2],[o,e-.13*k,top+.02,.42,0,0,.2],[l,m-.03,top+.17*k,.98,-.08,.35,.75],[r,f+.1,top+.17*k,.85,.05,.95,.7],[d,f+.27,hang,.36,.05,1.25,.7],[land_,f+.36,low+H*.76,.34,0,.6,.5],[T,s,low+H*.98,.1,0,0,.05]],
   feet:[[[0,...A],[h*.86,A[0],0,A[2],-.6,0],[h*1.12,e-.09,Math.min(.42*k,top*.3),side*.12,.9,.3],[p,e-.09,top-.98*k,side*.14,.9,.3],[o,e-.12,top-.52*k,side*.28,.6,.8],[(o+l)/2,e-.05,top+.06,side*.5,.1,1],[l,m+.05,top+.13,side*.52,0,1],[r,f+.24,top-.3*k,side*.3,-.2,.6],[d,f+.33,top-1.12*k,side*.14,-.5,.1],[land_,f+.44,low,side*.13,.05,0],[T,f+.44,low,side*.13,0,0]],
    [[0,...B],[h*.95,B[0],0,B[2],-.6,0],[p*.86,e-.09,Math.min(.5*k,top*.36),-side*.12,.9,.3],[o*.92,e-.09,top-.86*k,-side*.12,.9,.3],[l*.94,e-.12,top-.72*k,-side*.1,.4,.2],[r*.96,m-.03,top+.1,-side*.2,-.2,.8],[(r+d)/2,f+.16,top-.25*k,-side*.18,-.3,.4],[d,f+.24,top-1.05*k,-side*.12,-.5,.1],[land_+.03,f+.3,low,-side*.14,.05,0],[T,f+.3,low,-side*.14,-.3,0]]],
   hands:[[[0,0,e*.5,H*.8,side*.24],[j,.7,e*.4,H*.9,side*.22],[h*.92,1,e+.03,top,side*.2],[l,1,e+.03,top,side*.17],[(l+r)/2,.8,m,top+.05,side*.05],[r,1,f-.02,top,-side*.02],[d,1,f-.02,top,-side*.04],[d+.12,0,f+.1,top-.1,0]],
    [[0,0,e*.5,H*.8,-side*.24],[j,.7,e*.4,H*.9,-side*.22],[h*.92,1,e+.03,top,-side*.2],[r,1,e+.05,top,-side*.24],[d+.06,1,f-.02,top,-side*.28],[d+.2,0,f+.15,top-.1,-side*.3]]],
   sounds:[[j*1.4,'jump',1],[h*.92,'climb',4],[p,'climb',3],[o,'climb',3],[land_,'land',3+1.4*Math.max(0,top-low)]]}},
 // the same way up, but the hands or the feet don't hold, and down they slide where they came from
 slip({e,top,H,q,feet:[A,B],side,k}){
  let g=q*(.62+.38*clamp((top-1.2)/.6,0,1.5)),near=e-.3*k,j=.2*g,h=.4*g,p=.76*g,x=p+.14*g,land_=x+fallTime(top-.5*k-H*.8),T=land_+.42*q
  return {T,hips:[[0,0,H,.06,0,0,-.35],[j,near-.03,H-.19*k,.2,0,0,-.6],[h,near+.02,Math.max(H+.1,top-.62*k),.02,0,0,-.5],[p,e-.25*k,top-.42*k,.12,0,0,-.4],[x,e-.28*k,top-.5*k,.05,.12,0,-.2],[land_,e-.4*k,H*.8,.02,0,.12,.1],[T,Math.max(-.1,e-.5*k),H*.98,.08,0,0,-.2]],
   feet:[[[0,...A],[h*.86,A[0],0,A[2],-.6,0],[h*1.12,e-.09,Math.min(.42*k,top*.3),side*.12,.9,.3],[p*.9,e-.09,top-1.02*k,side*.16,.9,.3],[p,e-.09,top-1.2*k,side*.18,.7,.3],[x,e-.1,top-1.1*k,side*.2,.5,.3],[land_,e-.32,0,side*.17,0,0],[T,e-.32,0,side*.17,0,0]],
    [[0,...B],[h*.95,B[0],0,B[2],-.6,0],[p*.8,e-.09,Math.min(.5*k,top*.36),-side*.12,.9,.3],[p*.96,e-.09,Math.max(.06,top-1.35*k),-side*.12,.8,.3],[x,e-.12,Math.max(.05,top-1.36*k),-side*.13,.3,.3],[land_-.04,e-.44,0,-side*.15,0,0],[T,e-.44,0,-side*.15,0,0]]],
   hands:[[[0,0,e*.5,H*.8,side*.24],[j,.7,e*.4,H*.9,side*.22],[h*.92,1,e+.03,top,side*.2],[p,1,e+.03,top,side*.2],[x,.5,e-.1,top-.1,side*.24],[land_,0,e-.1,top-.5,side*.3]],
    [[0,0,e*.5,H*.8,-side*.24],[j,.7,e*.4,H*.9,-side*.22],[h*.92,1,e+.03,top,-side*.2],[x,1,e+.03,top,-side*.22],[x+.12,0,e-.1,top-.2,-side*.3]]],
   sounds:[[j*1.4,'jump',1],[h*.92,'climb',4],[p*.9,'climb',3],[land_,'land',4]]}}}
// a smooth line through the keys that never swings past them, so that a hand or a foot stays where it holds
function along(keys,t){
 let n=keys.length-1;if(t<=keys[0][0])return keys[0];if(t>=keys[n][0])return keys[n]
 let i=1;while(keys[i][0]<t)i++
 let a=keys[i-1],b=keys[i],L=b[0]-a[0],u=(t-a[0])/L,out=[t]
 let slope=(x,j,own_)=>{if(x<1||x>=n)return own_*.7;let l=(keys[x][j]-keys[x-1][j])/(keys[x][0]-keys[x-1][0]||1e-6),r=(keys[x+1][j]-keys[x][j])/(keys[x+1][0]-keys[x][0]||1e-6);return l*r<=0?0:2*l*r/(l+r)}
 for(let j=1;j<a.length;j++){let d=b[j]-a[j],v=d/L,p=slope(i-1,j,v)*L,r=slope(i,j,v)*L;out.push(a[j]+u*(p+u*(3*d-2*p-r+u*(p+r-2*d))))}
 return out}

// ---------------------------------------------------------------- one person on the way over
// h.hop has where they are, and `over` stands in for CITY.combat.live() as h.move until they are down again. Their act is
// 'still' meanwhile; o.act is what they go back to. A blow in the middle of it changes the act, and they fall off.
const hopping=new Set(),way_=V3(),pole=V3(),want=V3(),pitch_=new T.Quaternion(),xAxis=V3(1,0,0)
function begin(h,to,how){
 let b=h.brawl;h.hop={...to,b,act:b.act,bt:b.t,move:h.move||null,phase:'run',t:0,side:Math.random()<.5?1:-1,...how}
 h.scaling=b.act;b.act='still';b.arm=0;b.guard=0;h.move=over;hopping.add(h);return h.hop} // h.scaling tells the other files that somebody is off the ground
// on their own feet, and back to what they were doing
function end(h){
 let o=h.hop,b=h.brawl;h.hop=null;hopping.delete(h);if(h.move===over)h.move=o.move
 h.up=h.lift=h.scaling=h.from=undefined;h.drop=0;h.shoved=false;h.shut=0;h.fists=0
 if(b!==o.b)return
 if(b.act==='still'){b.act=o.act;b.t=o.bt}
 b.way=undefined;b.look2=0;b.round=null;b.shutAt=0}
const place=(o,s)=>[o.x+sin(o.r)*s,o.z+cos(o.r)*s]
// the move starts here: worked out again from where they really stand
function takeOff(h){
 let o=h.hop,B=h.body,k=h.scale||1,u=sin(o.r),w=cos(o.r),gone=(h.x-o.x)*u+(h.z-o.z)*w
 o.x=h.x;o.z=h.z;for(let i of ['e','f','s'])o[i]-=gone
 if(hypot(h.q[0].x-h.x,h.q[0].z-h.z)>.4)pose(h)
 let y=ground(h.x,h.z);o.top+=o.y-y;o.low+=o.y-y;o.y=y
 o.e=Math.max(.12,o.e);o.f=Math.max(o.e,o.f)
 let sole=B?B.ankle*k:.08*k,foot=n=>{let p=h.q[n?8:5],X=p.x-h.x,Z=p.z-h.z;return [X*u+Z*w,Math.max(0,p.y-sole),X*w-Z*u,0,0]} // where the feet are now
 let lead=o.side>0?1:0
 Object.assign(o,MOVES[o.kind]({...o,k,H:B?(B.thigh+B.shin+B.ankle)*k*.985:.92*k,feet:[foot(lead),foot(1-lead)]}))
 o.phase='move';o.t=0;o.heard=0;h.drop=2;h.r=o.r}
// the body at a moment of the move
function shape(h){
 let o=h.hop,{t,side}=o,[,s,y,lean,roll,turn,look]=along(o.hips,t),u=sin(o.r),w=cos(o.r),k=h.scale||1
 h.x=o.x+u*s;h.z=o.z+w*s;h.r=h.yaw=o.r-side*turn;h.run=false;h.speed=2;h.go=(h.go??1)*.8;pose(h)
 let {q,body:B}=h;if(!B){h.up=o.y;h.lift=climbers.lift(h.x,h.z);return}
 let hip=q[0],S=sin(h.yaw),C=cos(h.yaw),end_=smooth((o.T-t)/.16),in_=smooth(t/.12)
 h.up=o.y+y-hip.y;h.lift=climbers.lift(h.x,h.z)
 // the trunk turns about the hips: forward, and to the side
 let cl=cos(lean*in_),sl=sin(lean*in_),R=-side*roll,cr=cos(R),sr=sin(R)
 for(let j of [1,2,9,10,11,12,13,14]){
  let X=q[j].x-hip.x,Y=q[j].y-hip.y,Z=q[j].z-hip.z,a=X*C-Z*S,b=X*S+Z*C
  ;[Y,b]=[Y*cl-b*sl,Y*sl+b*cl];[a,Y]=[a*cr+Y*sr,Y*cr-a*sr];q[j].set(hip.x+a*C+b*S,hip.y+Y,hip.z-a*S+b*C)}
 { // the head stays more upright than the back
  let l=way_.subVectors(q[2],q[1]).length();way_.normalize();way_.y+=.9*Math.abs(sl);q[2].copy(q[1]).addScaledVector(way_.normalize(),l)}
 for(let j of [3,6]){let X=q[j].x-hip.x,Z=q[j].z-hip.z,a=X*C-Z*S;q[j].y-=a*sr*.7}
 let at=(s,y,a)=>want.set(o.x+u*s+w*a,o.y+y-h.up,o.z+w*s-u*a),sole=B.ankle*k,lead=side>0?1:0
 // knees point ahead, or out to the side for a leg that swings over
 for(let i of [0,1]){
  let n=i?1-lead:lead,j=n?6:3,[,s,y,a,toes,out]=along(o.feet[i],t),e=n?1:-1;at(s,y+sole,a);if(end_<1)want.lerp(q[j+2],1-end_)
  pole.set(S*(1-out)+C*e*(.12+out*.9),.15+.5*out,C*(1-out)-S*e*(.12+out*.9));limb(q,j,want.clone(),pole.clone(),B.thigh*k,B.shin*k)
  h.feet2[n].setFromAxisAngle(upVector,h.yaw+e*(.1+out*.5)).multiply(pitch_.setFromAxisAngle(xAxis,-toes*end_))}
 let most=0
 for(let i of [0,1]){let keys=o.hands?.[i];if(!keys)continue
  let n=i?1-lead:lead,j=n?12:9,[,m,s,y,a]=along(keys,t),e=n?1:-1;if(m<.01)continue
  most=Math.max(most,m);at(s,y+.03,a);want.lerpVectors(q[j+2],want.clone(),smooth(m));pole.set(C*e*.8-S*.5,-.45,-S*e*.8-C*.5);limb(q,j,want.clone(),pole.clone(),B.upper*k,B.fore*k)}
 h.fists=.4*most
 h.face.setFromAxisAngle(upVector,h.yaw).multiply(pitch_.setFromAxisAngle(xAxis,look*in_))}
// one frame
function over(h,dt){
 let b=h.brawl,o=h.hop;if(!o||o.b!==b){if(h.move===over)h.move=null;return fight.live(h,dt)}
 if(h.rag||b.act!=='still'||b.lay||b.rise)return knocked(h,dt)
 o.t+=dt
 if(o.phase==='run'){
  let u=sin(o.r),w=cos(o.r),gone=(h.x-o.x)*u+(h.z-o.z)*w,left=o.e-o.from-gone,v=o.pace*(left<.5?.75:1)
  if(left>.02&&o.t<1.6){let l=Math.min(left,v*dt);h.x+=u*l;h.z+=w*l;h.speed=v;h.run=v>2.6;fight.face(h,o.r,dt,13);pose(h);return}
  if(o.wait>0){o.wait-=dt;h.speed=1.2;h.run=false;fight.face(h,o.r,dt,13);pose(h);h.face.setFromAxisAngle(upVector,h.yaw).multiply(pitch_.setFromAxisAngle(xAxis,-.35));return}
  takeOff(h)}
 while(o.sounds[o.heard]?.[0]<=o.t){let [,name,power]=o.sounds[o.heard++];impactSound(name,power,h)}
 if(o.live&&o.t>o.T*.24)return shocked(h,dt)
 if(o.t<o.T){shape(h);return}
 o.t=o.T;shape(h);let {kind,r,clumsy}=o,k=b.leap,u=sin(r),w=cos(r);end(h)
 if(kind==='slip'){if(++k.fails<2){k.cut=9;k.next=clock+chance(.15,.7)}else{k.fails=0;k.until=clock+chance(4,8)}} // once more, and then they leave it alone for a while
 else if(clumsy&&b.act!=='leave'){b.act='stun';b.t=0;b.reel={T:chance(.6,.85),x:u,z:w,deep:.42,met:new Set()};b.push=[u*1.7,w*1.7]}} // stumbles on
// An electric fence: the hand gets to the wire, and they are thrown back. It doesn't count as a blow from the player
function shocked(h,dt){
 let o=h.hop,b=h.brawl,u=sin(o.r),w=cos(o.r),[x,z]=place(o,o.e),d=hypot(x-person.x,z-person.z)
 onfoot.zap(x,o.y+o.top+.15,z,1/(1+.12*d));b.leap.burnt=true;b.leap.until=clock+12
 b.act='stun';b.t=0;b.arm=0;b.reel={T:1.25,x:u,z:w,deep:.45,met:new Set()};b.push=[-u*4.4,-w*4.4];knocked(h,dt)}
// Hit in the middle of it: off, and down. Whoever is on top falls the way the blow sends them, so that a kick can put
// them back where they came from. Everybody else comes down on the side they are on.
function knocked(h,dt){
 let o=h.hop,b=h.brawl,u=sin(o.r),w=cos(o.r)
 if(o.phase==='run'){end(h);(h.move||fight.live)(h,dt);return}
 if(!o.off){
  let s=(h.x-o.x)*u+(h.z-o.z)*w,push=h.rag?h.rag.vel[0].x*u+h.rag.vel[0].z*w:b.push?b.push[0]*u+b.push[1]*w:0,top=h.up+h.q[0].y>o.y+o.top-.1&&s>o.e-.3&&Math.abs(push)>.3
  o.back=top?push<0:s<(o.e+o.f)/2;o.off=place(o,o.back?Math.min(s,o.e-(blocked(...place(o,o.e-.55))?.36:.55)):Math.max(s,o.s));h.drop=1.01;h.from=h.up;o.since=0
  o.limbs=h.q.map(p=>V3(p.x-h.x,p.y,p.z-h.z))}
 o.since+=dt;let clear=true
 if(h.rag){ // a limp body is moved off the fence in one piece, because its joints can't get through by themselves
  let l=o.back?Math.max(...h.q.map(p=>(p.x-o.x)*u+(p.z-o.z)*w))-o.e+.16:o.f+.16-Math.min(...h.q.map(p=>(p.x-o.x)*u+(p.z-o.z)*w))
  if(l>0&&o.since<1.6){clear=false;l=Math.min(l,3.4*dt)*(o.back?-1:1);for(let p of h.q){p.x+=u*l;p.z+=w*l}}
 }else if(!o.free){let dx=o.off[0]-h.x,dz=o.off[1]-h.z,d=hypot(dx,dz),l=Math.min(1,2.8*dt/(d||1));h.x+=dx*l;h.z+=dz*l;clear=o.free=d<.06}
 let air=climbers.ground(h,dt);fight.live(h,dt);h.lift=climbers.lift(h.x,h.z)
 if(!h.rag&&!b.lay){if(air)climbers.falling(h);if(o.since<.26){let m=smooth(o.since/.26);h.q.forEach((p,i)=>{want.copy(o.limbs[i]);want.x+=h.x;want.z+=h.z;p.lerpVectors(want,p,m)})}} // out of the pose they were in
 if(!air&&(clear||o.since>4))end(h)}

// ---------------------------------------------------------------- who goes over, and when
// b.leap is what somebody in a fight knows about the thing in front of them: cut is for how long it has kept them from where
// they want to go, fails how often they have slipped, over how often they have been over something, and until when they
// leave it alone after that.
const MOST=4 // how many are on their way over something at the same time
let clock=0
const able=(h,b)=>(b.act==='square'||b.act==='flee'||b.act==='leave')&&!h.hop&&!h.rag&&!b.lay&&!b.rise&&!b.out&&!(b.wait>0)&&!b.flung&&!h.tossed&&!h.seated&&!h.ride&&!h.crew&&!h.climb&&!h.scaling&&!h.way&&!h.descends&&(h.up===undefined||h.up<ground(h.x,h.z)+.12)
// how much room there is at a place, up to 3 metres, in the best of a few directions round r
function openAt(x,z,r){let best=0;for(let t of [0,.7,-.7,1.4,-1.4]){let s=0;while(s<3&&!blocked(x+sin(r+t)*(s+.3),z+cos(r+t)*(s+.3)))s+=.3;best=Math.max(best,s*(1-.12*Math.abs(t)))}return best}
// The best way over whatever is that way. turns are the directions to try beside r, worth() says how good a way is, or null
function find(h,r,turns,far,most,worth){
 let near=[];for(let t of turns){let k=ahead(h.x,h.z,r+t,far);if(k)near.push([t,k[0]+.3*Math.abs(t)])}
 near.sort((a,b)=>a[1]-b[1]);let best=null
 for(let [t] of near.slice(0,3)){let w=probe(h.x,h.z,r+t,most);if(!w)continue
  let [X,Z]=place(w,w.s),v=worth(w,X,Z,t);if(v!==null&&(!best||v>best.worth)){best=w;w.worth=v}
  if(best&&Math.abs(t)<.4)break}
 return best}
// After the player, who is on the other side. As long as they have something to throw at somebody up there they do that
function toReach(h,b,k,dx,dz,d){
 let p=person,up=hero.y-ground(h.x,h.z);if(d<1.25||d>24||hero.mode!=='foot'||up>=1.1||up<-3||fight.state().out||CITY.glide?.flying)return null
 let free=clearPath(h.x,h.z,p.x,p.z,.25);if(free===1||free*d>LOOK)return null // nothing in the way, or not there yet
 let w=find(h,Math.atan2(dx,dz),[0,.35,-.35,.7,-.7],LOOK,reach(h),(w,X,Z,t)=>{
  let left=hypot(p.x-X,p.z-Z);if(w.live||left<.7||left>d-.2)return null
  let on=clearPath(X,Z,p.x,p.z,.25);return on<1&&on*left<1.1&&openAt(X,Z,w.r)<1.2?null:on-Math.abs(t)*.4-w.top*.2})
 if(!w)return null
 let hard=w.top/reach(h),keen=clamp((b.keen??18)/20,.5,1.8)*(h.jacker?1.7:1),ahead_=0;for(let o of hopping)if(o.hop.act==='square')ahead_++
 // the harder it is, the longer they look for a way round first, and some take a long time to make up their mind. The second waits for the first
 let doubt=h.jacker?1:own(h,7.7)
 w.patience=(.05+2*hard**2.2)/keen*(.7+.6*own(h,5.1))+(w.top>LOW?4*clamp(1-doubt*4,0,1):w.top>.6?1.5*clamp(1-doubt*5,0,1):0)+ahead_*1.1+.6*k.fails+.3*k.over;w.hard=hard
 return w}
// Away from the player: when there is no other way out, or with the player on their heels
function toGetAway(h,b,k,dx,dz,d){
 let shut=b.way===null,calm=b.act==='leave',most=reach(h),back=Math.atan2(-dx,-dz)
 if(calm){ // the fight is over, and they are still in the garden they got into
  if(!k.over||!shut||b.t<3)return null
  let w=find(h,back,[0,.6,-.6,1.2,-1.2,1.9,-1.9,2.6,-2.6],2,most,(w,X,Z)=>w.live?null:openAt(X,Z,w.r)-w.top);if(w){w.patience=1.2;w.hard=w.top/reach(h)}
  return w}
 if(d>18)return null
 let closing=-(vx*dx+vz*dz)/d,heels=d<6&&(closing>.8||d<3.2),aside=Math.abs(b.way||0)
 if(!shut&&aside<1.3&&!heels)return null
 let fear=.3+(b.hp<b.hp0?.35:0)+.45*clamp((8-d)/7,0,1)+(closing>1.2&&d<10?.25:0)+(shut?.5:0)+((h.saw?.fear||0)>2.6?.15:0),run=!shut&&aside<1.3 // could just as well run on
 if(run)most=Math.min(most,own(h,6.3)<.35?1.9:LOW)
 let w=find(h,back,[0,.5,-.5,1,-1,1.5,-1.5],run?1.8:2.4,most,(w,X,Z,t)=>{
  if(w.live&&(fear<1.1||k.burnt||own(h,2.9)>.35))return null
  if(fear<.35+.55*w.top/reach(h)+(run?.3:0)||hypot(X-person.x,Z-person.z)<d-(shut?.4:-.2))return null
  let room_=openAt(X,Z,w.r);return room_<1.2?null:cos(t)*1.2+.3*room_-w.top*.35})
 if(w){w.hard=w.top/reach(h);w.patience=((run?.3:.12)+.45*w.hard)*(.7+.6*own(h,5.1))+.3*k.fails;w.fear=fear}
 return w}
function consider(h){
 let b=h.brawl,k=b.leap,gap=Math.min(.6,clock-k.seen);k.seen=clock;k.next=clock+chance(.2,.36)
 let dx=person.x-h.x,dz=person.z-h.z,d=hypot(dx,dz)||.01
 let w=b.act==='square'?toReach(h,b,k,dx,dz,d):toGetAway(h,b,k,dx,dz,d)
 if(!w){k.cut=Math.max(0,k.cut-gap*.5);return}
 k.cut+=gap;if(k.cut<w.patience||hopping.size>=MOST)return
 let n=nimble(h),hard=w.hard,tall=h.scale||1,kind=w.top<=.5*tall?'step':w.top>LOW*tall?'scramble':n<.8||n<1&&own(h,4.3)<.3&&b.act!=='flee'?'astride':'vault'
 let pace=clamp(b.act==='leave'?1.4:b.pace,1.4,4.6),flees=b.act==='flee'
 // the harder it is for them, the sooner they slip or land badly. An electric fence is touched on the way up
 if(kind==='scramble'&&(w.live||Math.random()<clamp((hard-.72)*1.4,0,.38)*(k.fails?.4:1)))kind='slip'
 let clumsy=kind!=='slip'&&Math.random()<clamp(.04+.3*(1-n)+.15*Math.max(0,w.top-w.low-1.5),0,.35)
 k.cut=0;if(kind!=='slip')k.over++
 begin(h,w,{kind,clumsy,pace,v:clamp(pace*.72,1.5,3.2),q:clamp(1.06/n**.7,.84,1.6)*(flees?.94:1),from:kind==='step'?.6:kind==='vault'?.55:.36,
  wait:kind==='step'||kind==='vault'&&n>.9?0:(.08+.6*hard*hard)*Math.max(.1,1.55-n)*(.5+own(h,8.1))*(flees?.6:1)})}

function step(dt){
 clock+=dt
 for(let h of hopping){ // whoever has been sent home in the middle of it, or has had h.move taken away
  if(!h.brawl||h.brawl!==h.hop.b||!people.includes(h)){let b=h.brawl;end(h);if(!b)pose(h)}
  else if(h.move!==over){h.hop.move=h.move||null;h.move=over}}
 if(!walk||mall?.on||mall?.mission)return
 let next=null,late=0 // one of them a frame, whoever has waited longest
 for(let h of fight.brawlers){let b=h.brawl,k=b.leap??={next:clock+Math.random()*.3,seen:clock,cut:0,fails:0,over:0,until:0}
  if(clock-k.next<late||clock<k.until||!able(h,b)||hypot(h.x-person.x,h.z-person.z)>28||!nimble(h))continue
  next=h;late=clock-k.next}
 if(next)consider(next)}

return {nimble,reach,probe,ahead,begin,step,over,hopping,MOVES,consider,state:()=>({hopping:hopping.size})}})()
