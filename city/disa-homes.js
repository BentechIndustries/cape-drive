'use strict' // keeps the names of the functions below out of the game's own
// The homes round Disa Park in Vredehoek: Chelmsford Road, Escombe Road, Saint James Street and the south side of Davenport Road,
// mostly small blocks of flats of two and three floors under hipped roofs of tile. The map had them as white boxes. Their outlines
// stay those of the map. Storeys follow the heights in the City's survey, the roofs were read off aerial pictures by eye, and
// the walls along Chelmsford Road off Street View (September 2026). The pictures were only looked at. The colours of the walls
// further away, the windows and the backs are made up. Applied when the square arrives, before city/disa-park.js.
{
// [the middle of the outline, storeys, 1 for a pitched roof, colour of the roof, colour of the walls, 1 for face brick]
const HOMES=[[3964.9,2760.3,2,1,0x60564d,0xd8cbb2],[3975.2,2776.2,1,1,0x60564d,0xd8cbb2],[3986.6,2745.4,2,1,0x60564d,0xdccfb6],
 [3904.9,2751.2,2,1,0x723731,0xd3cec3],[3888.8,2746.7,1,0,0x6c4139,0xe9e7e2],[3888.2,2765.4,2,1,0x704c40,0xeceae3],[3658.3,2914.3,2,1,0xced0cd,0xe6e2d6],[3673.4,2905.6,3,0,0x454647,0x5b6066],[3689.4,2896.4,2,1,0x38393c,0xe2dfd5],
 [3705.8,2886.8,2,1,0x675247,0xe0d8c4],[3658.6,2882.2,2,1,0x6a5e58,0xece9e0],[3684.5,2867.8,3,1,0x5d5048,0xe9e7e2],[3732.7,2877.1,2,1,0x898e8d,0xeae8e1],[3686.1,2817.9,2,1,0x615a56,0xc7cace],[3654.4,2817.6,2,1,0x605d58,0xe9e6da],
 [3739.9,2829.8,2,1,0x666360,0xe8e0cc],[3790.8,2835.3,2,1,0x60534d,0xdcdbd8],[3842.8,2799.4,3,1,0x6a5d55,0xe8e7e4],[3816.4,2795.3,3,0,0x7e868b,0xa9c4ac],[3801.3,2805.3,3,0,0xcfd1d2,0xb4cbb5],[3769.1,2813.2,2,1,0x8d8578,0xe4dcc8],
 [3858.6,2788.6,3,1,0x6c3b31,0xeeece5],[3872.2,2776.9,2,1,0x6b3c32,0x8c7364,1],[3823.4,2774.5,3,0,0x5e5b59,0xf0eee8],[3843.4,2761.1,2,1,0xc0c1c0,0xece9e0],[3738.3,2786.4,2,0,0xcacccd,0xe9e7e2],[3709.8,2788.4,2,0,0xcacdce,0xdcd6c8],
 [3692.4,2789.1,2,0,0xcacdce,0xe4dcc8],[3664.3,2787,2,1,0xbfc2c4,0xd9d2c2],[3554.1,2786.3,3,0,0xc0c2c2,0xe8e0cc],[3578.3,2784.6,2,1,0x65645a,0xf0eee8],[3597.1,2784.4,4,0,0x6f6e6c,0xece9e0],[3617,2786.9,2,0,0x919394,0xe9e7e2],
 [3634.8,2786.4,4,0,0x454647,0xdcd6c8],[3636.9,2823.3,1,1,0x71443d,0xe8dcb8],[3613.4,2818.1,2,1,0x6e4842,0xe5dcc8],[3594.3,2817.7,3,1,0x615751,0xebe7dc],[3577.6,2817.4,2,1,0x64554e,0xe9e2d2],[3558.7,2818.8,2,1,0x57524f,0xd9d5ca],
 [3536.4,2816.6,3,0,0xbbbfc1,0xe9e7e2],[3504.5,2786.6,3,0,0xc7c9ca,0xdcd6c8],[3506.4,2909.8,2,1,0x8a8f92,0xe4dcc8],[3522.6,2899.8,2,1,0x4a4d4f,0xd9d2c2],[3537.3,2859.3,4,0,0x333537,0xe8e0cc],[3504.1,2878.7,2,1,0x7f4d3e,0xf0eee8],
 [3557.3,2876.9,2,1,0x665b51,0xece9e0],[3610.1,2857,3,1,0x8d9497,0xe9e7e2],[3641,2880,2,1,0x7e5248,0xdcd6c8],[3624.8,2895.8,2,1,0x743b37,0xe4dcc8],[3590.1,2914.3,3,0,0x3c3d3f,0xd9d2c2],[3575.2,2926.6,2,1,0x6d534c,0xe8e0cc],
 [3608.2,2907,3,0,0x717473,0xf0eee8],[3640.8,2924.4,2,1,0x5e4e45,0xe3d9c2],[3608.6,2942.2,2,0,0x686865,0xeceae4],[3624.9,2934.1,2,1,0x66564e,0x9a5c42,1],[3558.8,2933.3,2,1,0x7e5245,0xe4dcc8],[3581.2,2955.8,3,1,0x5a5553,0xcbc6ba],
 [3557.1,2970.4,2,1,0x5f5751,0xe4dfd2],[3535.2,2977.3,3,0,0xd7d8d8,0xeeedea],[3525.1,2951.6,2,1,0x64554e,0xece9e0],[3506.3,2960.3,2,1,0x565351,0xe9e7e2],[3538.8,2938.6,3,0,0x5e5b58,0xdcd6c8],[3515.1,2715.8,2,1,0x773734,0xd9d2c2],
 [3528.2,2702.6,2,1,0x745146,0xe8e0cc],[3542.9,2692.2,2,1,0x875340,0xf0eee8],[3651.6,2710.3,2,1,0x76797a,0xece9e0],[3637.5,2721.2,2,1,0xd2d4d4,0xe9e7e2],[3579.9,2711.1,1,1,0x864f3f,0xdcd6c8],[3565.1,2721.1,2,1,0x8e5c47,0xe4dcc8],
 [3549.3,2731.7,2,1,0x858888,0xd9d2c2],[3622.3,2732.1,3,1,0x696866,0xf0eee8],[3673.6,2736.3,2,1,0x5c5550,0xe9e7e2],[3687.9,2727.7,1,1,0x595451,0xdcd6c8],[3704.8,2714.3,1,1,0x76574f,0xe4dcc8],[3717.2,2703.6,1,1,0x65403e,0xd9d2c2],
 [3753.6,2728.2,2,0,0xc9cdd1,0xe8e0cc],[3730.8,2742.4,2,1,0x8a5b56,0xf0eee8],[3777.4,2742.4,2,1,0x793f3c,0xece9e0],[3801.9,2730.6,2,1,0x4a4b48,0xe9e7e2],[3865.2,2744.1,2,1,0xd5d7d8,0xdcd6c8],[3832.6,2708,2,1,0x635a51,0xe4dcc8],
 [3818.4,2719.3,2,1,0x919392,0xd9d2c2],[3765.7,2715.3,2,1,0x727370,0xe8e0cc],[3782.1,2703.3,3,0,0xc9cdd1,0xf0eee8],[3794.6,2693.1,4,0,0x484949,0xece9e0],[3852.2,2693.3,3,0,0xd2d1cd,0xe9e7e2],[3732.4,2690.3,1,1,0x8d5743,0xdcd6c8],
 [3667.7,2697.4,3,0,0xd5d8da,0xe4dcc8],[3907.9,2694.6,3,0,0x595956,0xe8e0cc],[3982.1,2697.8,2,0,0xc5c5c3,0xf0eee8],[3960.3,2716.6,2,0,0xb6b7b6,0xece9e0],[3921.8,2708.1,2,1,0x734d43,0xe9e7e2],[3885.8,2726.8,2,1,0xdbdcde,0xdcd6c8],
 [4017.8,2768.9,2,1,0x704d43,0xe4dcc8],[4012.4,2772.8,2,1,0x704d43,0xd9d2c2],[4003.2,2777.1,2,1,0x704d43,0xe8e0cc],[4027,2761.2,2,0,0xbbbebf,0xf0eee8],[4021.6,2801,2,1,0x6f4d47,0xece9e0]]
const STREETS=['Chelmsford Road','Escombe Road','Saint James Street','Davenport Road','Wexford Road']
const size=p=>{let s=0;p.forEach((q,i)=>{let r=p[(i+1)%p.length];s+=q[0]*r[1]-r[0]*q[1]});return s/2}
// how much of the smallest upright box along its own longest side an outline fills
const fill=p=>{let best=0,u;p.forEach((q,i)=>{let r=p[(i+1)%p.length],l=Math.hypot(r[0]-q[0],r[1]-q[1]);if(l>best){best=l;u=[(r[0]-q[0])/l,(r[1]-q[1])/l]}});let a=p.map(q=>q[0]*u[0]+q[1]*u[1]),b=p.map(q=>q[1]*u[0]-q[0]*u[1]);return Math.abs(size(p))/((Math.max(...a)-Math.min(...a))*(Math.max(...b)-Math.min(...b)))}
const half=(p,[x,z],[u,v],k)=>{let out=[],d=q=>((q[0]-x)*v-(q[1]-z)*u)*k;p.forEach((q,i)=>{let r=p[(i+1)%p.length],a=d(q),b=d(r);if(a>=-.01)out.push(q);if(a>.01&&b<-.01||a<-.01&&b>.01){let t=a/(a-b);out.push([q[0]+(r[0]-q[0])*t,q[1]+(r[1]-q[1])*t].map(n=>Math.round(n*100)/100))}});return out}
// an outline with a corner that points inwards comes apart there, so that each wing gets a roof of its own
function wings(p,deep=0){
 if(p.length>3&&p[0][0]===p.at(-1)[0]&&p[0][1]===p.at(-1)[1])p=p.slice(0,-1)
 if(deep>2||p.length<5||fill(p)>.8)return [p];let s=Math.sign(size(p)),best=null,score=fill(p)+.06
 p.forEach((q,i)=>{let a=p[(i+p.length-1)%p.length],b=p[(i+1)%p.length];if(((q[0]-a[0])*(b[1]-q[1])-(q[1]-a[1])*(b[0]-q[0]))*s>=-.5)return
  for(let r of [a,b]){let u=[q[0]-r[0],q[1]-r[1]],l=Math.hypot(...u);if(l<1.5)continue;u=u.map(t=>t/l);let A=half(p,q,u,1),B=half(p,q,u,-1);if(A.length<3||B.length<3||Math.min(Math.abs(size(A)),Math.abs(size(B)))<30)continue
   let w=(fill(A)*Math.abs(size(A))+fill(B)*Math.abs(size(B)))/Math.abs(size(p));if(w>score){score=w;best=[A,B]}}})
 return best?best.flatMap(q=>wings(q,deep+1)):[p]}
const Q=CITY.placeKit(),{frame,build,rect,deliver,inside,middle}=Q
// the hall with the green roof beside the park, from the City's survey
{let H=frame(3974.6,2817.1,-21.2);build(H,[{r:[0,19.6,0,15.5],h:3,f:1,roof:'gable',run:'d',pitch:.2,tile:12,col:0x6f9a72,wall:0xd9d3c4,win:[3,.45,1,2.1],doors:[['o-',9.8,1.8,2.1,0x4f5b52,7]]}])}
const near=(x,z)=>x<3785?(z-2992.3)*.873+(x-3558)*.488:(z-2865)*.804+(x-3785)*.595 // metres from the middle of Chelmsford Road, below zero to the north
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(area!=='bowl'||data.disaHomes||![[7,5],[8,5]].some(t=>t[0]===i&&t[1]===j))return;data.disaHomes=true
 data.B=data.B.flatMap(b=>{
  if(b.front||b.draw)return [b];let q=b[2],m=[0,1].map(k=>(Math.min(...q.map(p=>p[k]))+Math.max(...q.map(p=>p[k])))/2),h=HOMES.find(h=>Math.hypot(h[0]-m[0],h[1]-m[1])<1);if(!h)return [b]
  let [,,floors,pitched,roof,wall,brick]=h
  return (pitched?wings(q):[q]).map(p=>{let r=[...b];r.length=Math.min(r.length,6);r[0]=floors;r[1]=Math.round(Math.abs(size(p)));r[2]=p;r.wall=r.paint=wall
   r.front={look:'flats',floors,high:2.95,wall,brick:!!brick,trim:0xf1efe8,bay:3,frac:.5,sill:.9,head:2.3,top:pitched?0:.5,flat:!pitched,rails:false,cover:0,dark:0,shops:false,on:STREETS};if(pitched)r.roof=r.front.roof=roof;return r})})
 // on the side of the houses a low pale wall with black bars on it, in place of a plain one
 if(data.walls)data.walls=data.walls.map(w=>{let o=near(w[0],w[1]);return w[0]>3556&&w[0]<3990&&o<-3&&o>-10&&(w[4]<.4||w[4]>=.6)?[...w.slice(0,4),w[4]*40%1<.5?.413:.515,...w.slice(5)]:w})
 deliver(data,i*500,j*500)})
}
