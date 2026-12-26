'use strict' // keeps the names of the functions below out of the game's own
// Dreyer Street in Claremont, from Protea Road to Vineyard Road, with the square under the plane trees at Corwen Street and the beds
// round Sunclare: kerbs, paving, paint, parked cars, trees and everything that stands on the pavements. Read off Street View of August
// 2025 and September 2026 by eye, the kerbs also off aerial pictures. The pictures were only looked at. Names are plain lettering.
// The houses are in city/sunclare.js and city/dreyer-houses.js, and this file puts them in their places.
//
// Places are the game's x and z. [u,v] is the grid of Sunclare: metres along Protea Road, and from there towards the square.
{
const {PI,sin,cos,hypot,round,min,max,abs}=Math
const {inside,size,slice,tub,bin}=CITY.streetKit,{beside,strip,outside,relay}=CITY.paving,{S,UV}=CITY.sunclare
const suv=p=>p.map(q=>S(...q)),towards=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1])

// ---------------------------------------------------------------- the kerbs
// The east side: round the corner of Protea Place and down to Vineyard Road
const EAST=[[7290,6838.3],[7287.3,6841.9],[7279.2,6850.2],[7275.6,6853.6],[7273.1,6856.6],[7272.2,6858.8],[7271.9,6860.6],[7272.2,6862.8],[7273.2,6864.8],[7275.6,6867.6],[7278.3,6870.4],[7284,6876.4],[7288.6,6882],[7291.6,6886.4],[7293.5,6890],[7294.9,6893.2],[7295.8,6896],[7296.6,6899.4],[7297,6903],[7296.9,6906.4],[7296.4,6909.8],[7294,6925],[7291.6,6940],[7289.1,6955],[7286.9,6968],[7285.3,6979],[7284.8,6988],[7284.7,7000],[7284.8,7010],[7285.2,7017],[7286,7024.4],[7286.6,7030],[7287,7035],[7287.6,7037.4],[7288.8,7039.6],[7290.4,7041],[7295.2,7040.5]]
// The block of Sunclare and its square, all the way round: down Dreyer Street, up Corwen Street and back along Protea Road
const WEST=[[7253.9,6876.2],[7257.8,6873.6],[7260.2,6872.9],[7262.4,6872.9],[7264.6,6873.5],[7267,6875],[7271.1,6878.6],[7275.4,6883.2],[7279,6887.6],[7282,6891.6],[7285.2,6894.8],[7286.2,6897.2],[7286.6,6900],[7286.8,6903.3],[7286.6,6906.7],[7285.6,6912.6],[7283.6,6925],[7281.1,6940],[7278.9,6953],[7276.6,6967],[7275.3,6977],[7274.9,6985],[7273.9,6990],[7273.7,6998.3],[7273.5,7002],[7272.8,7004.3],[7271.6,7006.2],[7269.6,7007.4],[7267.2,7007.8],[7256.2,7007.9],[7250.7,7004]]
const CORWEN=[[7245.6,6996.8],[7245.1,6995.7],[7235.6,6984.3],[7231.8,6980.3],[7227.7,6976],[7219.1,6970.3],[7214.4,6967.7],[7208.7,6964.5],[7205.6,6962.9],[7203.2,6961.5],[7198.6,6959.1],[7194.2,6956.8],[7188.5,6953.4],[7183.4,6950.4],[7180.4,6949],[7178.8,6947.4],[7178.2,6945.5],[7178.6,6943.6],[7179.9,6941.9]]
const PROTEA=[[7181.9,6939.9],[7184.5,6937.6],[7190.6,6932.4],[7197.9,6925.7],[7208.4,6915.7],[7220.8,6904.7],[7230.3,6895.9],[7240.9,6886.7],[7247.7,6881]]
const BLOCK=[...WEST,...CORWEN,...PROTEA]
// South of Corwen Street, round to Vineyard Road
const PODIUM=[[7243.1,7006.2],[7244.4,7007.9],[7246.4,7011.2],[7250,7015.8],[7252.6,7018.2],[7255.4,7019],[7262,7018.9],[7270.6,7018.8],[7273.2,7019.5],[7274.8,7020.8],[7276.2,7023.2],[7277,7026.6],[7277.2,7030.8],[7277,7034.4],[7276.8,7037],[7275.8,7039.6],[7274,7041.6],[7272.5,7042.9]]
// The middle of the road. The map gets it too, for traffic, and Corwen Street begins in it
const MIDDLE=[[7260.6,6859.2],[7268.3,6867.2],[7274.7,6873.6],[7280,6879.6],[7284.2,6884.6],[7288.4,6890.2],[7291.2,6895],[7292.1,6899.5],[7291.8,6905],[7290.8,6911.6],[7289.3,6920.5],[7286.9,6936.7],[7283.9,6956.5],[7282.4,6965],[7281,6975],[7279.8,6986.8],[7279.5,6991.7],[7279,7000],[7279.2,7011],[7280.1,7022.7],[7281.2,7036.5],[7284.6,7046.9]]
// the part of a line that runs south between two z, and the place d metres to the right of it at a z
const place=(line,z)=>{let i=max(1,line.findIndex((q,k)=>k&&line[k-1][1]<=z&&q[1]>=z)),[a,b]=line[i-1],[u,v]=line[i];return [a+(u-a)*(z-b)/(v-b),z]}
const part=(line,z0,z1)=>[place(line,z0),...line.filter(q=>q[1]>z0+.05&&q[1]<z1-.05&&q[0]>7262),place(line,z1)]
const off=(line,z,d)=>{let [a,b]=[place(line,z-.3),place(line,z+.3)],l=hypot(b[0]-a[0],b[1]-a[1]),p=place(line,z);return [p[0]-(b[1]-a[1])/l*d,p[1]+(b[0]-a[0])/l*d]}
// Everything that is laid out here: from the edge of Protea Road that the map has to the houses in the east, and to the middle of Corwen Street
const AREA=[[7167.5,6949],[7244,6880],[7260.5,6864],[7265.6,6859.4],[7289.2,6837.4],...beside(EAST,-1.2).slice(1,-2),[7291,7042.4],[7281.5,7043],[7273,7043.6],...beside(PODIUM,.8).slice(1,-1).reverse(),[7243.6,7006.4],...beside(CORWEN,-5).slice(0,-6),[7172,6953]]
const within=(p,x0,z0,x1,z1)=>p[0]>x0&&p[0]<x1&&p[1]>z0&&p[1]<z1
const KERBS=[...outside(EAST,(x,z)=>z>6886.4&&z<6899.4&&x>7285||z>6987&&z<6992.5||z>7010&&z<7016.6),...outside([...BLOCK,BLOCK[0]],(x,z)=>x>7270&&z>6898.5&&z<6910||z>7007&&x>7263.6&&x<7266.4||z>6950&&x>7205.8&&x<7213.2),...outside(PODIUM,()=>false),
 // the kerb turns in where cars drive over the pavement
 [[7291.6,6886.4],[7293.2,6888.2],[7295,6889.2],[7296.8,6889.5]],[[7296.6,6899.4],[7297.2,6898.1],[7298.6,6897.4],[7300,6897.3]],[[7286.4,6898.5],[7285.7,6899.4],[7284.4,6899.8]],[[7286.1,6910],[7285.2,6909.1],[7283.6,6908.6]]]

// ---------------------------------------------------------------- the ground
const TAR=0,WALK=4,CONCRETE=14,DARK=24,CLAY=25,BROWN=26,EARTH=27,COBBLE=28 // layers of the ground: GROUND in index.html
// The back of the pavement in the east, inside the houses, from south to north
const BACK=[[7298,7037.6],[7296,7037],[7293,7034],[7291.5,7032],[7291,7027],[7293,7026],[7293,7024.5],[7291,7024],[7290,7017.5],[7294.6,7015.4],[7293.8,7009.7],[7288.8,7010],[7288.4,6998],[7288.2,6993.2],[7292.8,6992.4],[7292,6986],[7288.4,6986],[7290.2,6972.5],[7292,6971],[7292,6963.6],[7298.4,6962.5],[7298,6955],[7297.4,6941.4],[7299.2,6929.2],[7298,6920.5],[7301,6916.2],[7301,6898.4],[7301.6,6898],[7300.6,6893.8],[7299.8,6891.2],[7297,6885],[7293,6879.4],[7281,6867.6],[7282.2,6865],[7283.8,6863.6],[7283.8,6857.6],[7282.2,6856.8],[7281.3,6852.9],[7301.5,6832.7],[7309.5,6825.2],[7306,6823.2]]
const east=(z0,z1)=>slice(slice([...EAST,...BACK],(x,z)=>z-z0),(x,z)=>z1-z)
const bar=(a,b,w)=>strip([a,b],-w/2,w/2)
// how far it is from a place to a line in a direction
const reach=([x,z],[dx,dz],line)=>min(60,...line.slice(1).map(([u,v],i)=>{let [a,b]=line[i],n=dx*(v-b)-dz*(u-a),t=((a-x)*(v-b)-(b-z)*(u-a))/n,s=((a-x)*dz-(b-z)*dx)/n;return n&&t>.1&&s>=0&&s<=1?t:60}))
const bands=[] // red brick between the dark pavers: along the kerb, across the square to Corwen Street, and on that side
for(let k=0;k<10;k++){let z=6939.6+6.4*k,a=place(WEST,z),b=off(WEST,z,1),d=[b[0]-a[0],b[1]-a[1]],l=k<6?14:reach(a,d,beside([WEST.at(-1),...CORWEN.slice(0,8)],3.5));bands.push(...bar(a,[a[0]+d[0]*l,a[1]+d[1]*l],.35))}
for(let v of [46,53,60,67,74.6]){let l=[S(-9,v),S(9,v)],d=[(l[1][0]-l[0][0])/18,(l[1][1]-l[0][1])/18],t=reach(l[0],d,CORWEN),a=[l[0][0]+d[0]*t,l[0][1]+d[1]*t];bands.push(...bar(a,[a[0]+d[0]*3.5,a[1]+d[1]*3.5],.35))}
const PLANES=[[7267.6,6990],[7267.6,6997.2],[7261.3,6999.8],[7267,6982.2],[7270.9,6965.2]] // the trees that stand in the paving
const square=(x,z,r)=>{let [u,v]=UV(x,z);return suv([[u-r,v-r],[u+r,v-r],[u+r,v+r],[u-r,v+r]])}
const LAID=[
 [WALK,[[7281,6897.6],[7322,6897.6],[7322,7042],[7281,7042]],[1,2,3,5,6,7,8,12]], // nothing grows between the houses of the east side
 [TAR,[[...EAST,[7295,7042],[7276,7045],...PODIUM.slice(1).reverse(),...[...WEST].reverse(),[7250,6872],[7262.5,6860.2],[7268,6859.1]],...strip([...PROTEA,...WEST.slice(0,3)],-3,0),...strip([WEST.at(-1),...CORWEN.slice(0,12)],-3.4,0),[[7168,6950.5],[7190.6,6930.5],...[...CORWEN.slice(9),...PROTEA.slice(0,3)].reverse(),[7203.2,6966],[7186,6958]]]],
 [DARK,BLOCK],
 [EARTH,[[[7176,6960],[7170,6935],[7262,6850],[7300,6885],[7300,6912],[7281.4,6912],[7281,6918],[7280.4,6924],[7279.9,6930],[7262,6931],[7240,6935],[7203,6947]],suv([[-18,-12],[3,-12],[3,23],[-12.5,23]])],[DARK]],
 [WALK,[...strip(PROTEA,0,3),...strip([PROTEA.at(-1),...WEST.slice(0,10)],0,2.1),...strip(CORWEN.slice(8),0,1.8),[[7282,6891.6],[7285.2,6894.8],[7286.2,6897.2],[7286.4,6898.3],[7284.6,6898.1],[7284.4,6897.2],[7283.7,6895.4],[7282.7,6893.7],[7281.9,6892.7],[7280.4,6893]]],[EARTH,DARK]],
 [CLAY,[...strip([PROTEA.at(-1),...WEST.slice(0,10)],2.1,2.3),[[7286.5,6898.2],[7286.8,6903.3],[7286.6,6906.7],[7285.7,6912],[7279,6912],[7274,6911],[7268.1,6907],[7272,6903],[7275.7,6899.7],[7273.5,6897.5],[7277.6,6897.8]],suv([[-8.9,22.8],[-10.3,23.3],[-7.5,31.5],[-.2,32.3],[-.2,24]]),
  ...strip([[7281.4,6912],[7281,6918],[7280.4,6924],[7279.9,6930]],-.35,0),...strip(part(WEST,6931,7002),2.1,2.45),...strip(CORWEN.slice(0,8),1,1.35),...bands]],
 [EARTH,[...PLANES.map(q=>square(...q,.65)),square(7248.9,6997.1,1.4)]],
 // the east side: red brick round Protea Place with a few narrow lines of granite, tar in front of the houses, brown brick by the showrooms
 [CLAY,east(6820,6897.6)],[DARK,[[[7272.7,6860],[7281.3,6860.3]],[[7277.1,6863],[7273.4,6864.3]],[[7277.6,6857.6],[7273.6,6856]],[[7280.4,6868.1],[7278,6870.3]],[[7288.6,6876],[7285.7,6878.6]]].flatMap(([a,b])=>bar(a,b,.28)),[CLAY]],
 [WALK,[east(6897.6,6985),east(7017,7041)]],[BROWN,east(6985,7017)],[DARK,strip(part(EAST,6985,7017),-.55,-.1),[BROWN]],[CONCRETE,strip(part(EAST,6888.4,6897.5),-.3,0)],
 [TAR,[[7295,6934.2],[7297,6933.8],[7302,6933],[7303.4,6930.4],[7312.6,6932.6],[7306.2,6939.8],[7296.6,6941.4],[7294,6942]]],[DARK,[[7294.5,6942.6],[7296.6,6941.5],[7297.1,6955],[7297.6,6962.3],[7292,6961.6],[7292.6,6957.3],[7293.4,6954.6],[7294,6948]]],
 // the corner south of Corwen Street, and the crossing to it
 [COBBLE,[...PODIUM,[7271.5,7041],[7275,7035],[7274.8,7028],[7272.8,7025],[7269,7023],[7254.8,7024.5],[7250,7022],[7245,7013]]],[CONCRETE,[...PODIUM.slice(0,6),[7257,7024.2],[7254.8,7024.5],[7250,7022],[7245,7013]]],[CLAY,strip([[7237.6,7000],...PODIUM.slice(0,6),[7257,7019]],0,1)],
 [COBBLE,strip([[7275.6,7020.3],[7275.2,7019.6],[7274.4,7018.8],[7273.3,7017.6],[7270.7,7016.6],[7265.6,7015.5],[7261.5,7015.6]],-.25,.25),[TAR]],[BROWN,[[7276.7,7038.5],[7287.5,7037.3],[7288.5,7039.4],[7275,7040.8]],[TAR]]]

// ---------------------------------------------------------------- paint: x, z, heading, length, width, colour
const MARKS=[],RED=2
const stroke=(p,q,w=.12,c=0)=>MARKS.push([(p[0]+q[0])/2,(p[1]+q[1])/2,towards(p,q),hypot(q[0]-p[0],q[1]-p[1]),w,c,1]),path=(line,w,c)=>line.slice(1).forEach((q,i)=>stroke(line[i],q,w,c))
path(part(MIDDLE,6869.2,6909.5));for(let z=6920.4;z<7004;z+=7.45)stroke(off(MIDDLE,z-1.4,0),off(MIDDLE,z+1.4,0));path(part(MIDDLE,7022.7,7036.5));path([[7252,7010.5],[7261,7011.6],[7269.6,7011.9]])
stroke([7269.4,6871.3],[7266.6,6868.6])
// the ends of the parking bays: a T, with its foot at the kerb
const tee=(line,z,s)=>{let a=off(line,z,.25*s),b=off(line,z,2.2*s),l=hypot(b[0]-a[0],b[1]-a[1]),t=[(b[1]-a[1])/l*.45,(a[0]-b[0])/l*.45];stroke(a,b,.1);stroke([b[0]-t[0],b[1]-t[1]],[b[0]+t[0],b[1]+t[1]],.1)}
for(let z of [6870,6887.4,6907.8,6925.2,6939.5,6955,6967.9,6985.4])tee(EAST,z,1);for(let z of [6908.4,6936.7,6955.3,6967,6987.8])tee(WEST,z,-1)
// yellow: boxes that stay clear at the ways in, a loading bay, and the arrow of those who turn right
const box9=(z0,z1,d0,d1)=>{let q=[off(EAST,z0,d0),off(EAST,z1,d0),off(EAST,z1,d1),off(EAST,z0,d1)];path([...q,q[0]],.12,1);stroke(q[0],q[2],.12,1);stroke(q[1],q[3],.12,1)}
box9(6986.8,6993,.3,2.3);box9(7010,7017.2,.2,2.2);stroke([7283.9,7022.7],[7284.4,7031],.12,1);stroke([7284.4,7030.9],[7286.3,7030.8],.12,1)
path([[7269.7,6873.7],[7266.5,6870.6]],.17,1);stroke([7267.8,6870.9],[7266.4,6870.5],.17,1);stroke([7266.8,6871.9],[7266.4,6870.5],.17,1)
// red: no stopping
path(beside(EAST.slice(5,11),.45),.1,RED);path([...beside(WEST.slice(4,9),-.8),[7281.2,6892]],.1,RED);path(beside([...PROTEA.slice(-2),...WEST.slice(0,3)],-.6),.1,RED);path([place(EAST,6941.2),[7289.5,6941],[7288.3,6946.9],[7287.4,6952.6],place(EAST,6953)],.12,1);path([[7292.2,6931.5],[7291,6940.5]],.12,RED);path([[7295.2,6930],[7293.8,6942]],.12,RED);path([[7276.8,7022],[7277.5,7026],[7277.8,7030],[7277.7,7035]].map(([x,z])=>[x+.35,z]),.1,RED);path(beside(CORWEN.slice(4,10),-.5),.1,RED)
// ENTRANCE, as those read it who drive in from the street
{const LETTERS={E:[[0,0,0,1],[0,1,.8,1],[0,.5,.6,.5],[0,0,.8,0]],N:[[0,0,0,1],[0,1,.8,0],[.8,0,.8,1]],T:[[.4,0,.4,1],[0,1,.8,1]],R:[[0,0,0,1],[0,1,.75,1],[.75,1,.75,.5],[.75,.5,0,.5],[.3,.5,.8,0]],A:[[0,0,.4,1],[.4,1,.8,0],[.15,.38,.65,.38]],C:[[.8,1,0,1],[0,1,0,0],[0,0,.8,0]]}
 ;[...'ENTRANCE'].forEach((l,i)=>{let P=(a,b)=>[7295.7+b*.9,6935.4+(i+a*.8)*.5];for(let [a,b,c,d] of LETTERS[l])stroke(P(a,b),P(c,d),.07,RED)})}
path([[7276.7,7038.5],[7287.5,7037.3]],.12);path([[7275,7040.8],[7288.5,7039.4]],.12)

// parked cars, facing the way they came
const CARS=[]
{let row=(line,s,list)=>{for(let [x,z] of list){let a=place(line,z-1),b=place(line,z+1);CARS.push([x,z,towards(a,b)+(s<0?PI:0)])}}
 row(WEST,-1,[[7286.5,6911.6],[7286.2,6917.5],[7285.2,6923],[7284.6,6928.4],[7283.8,6934],[7282.9,6938.6],...Array.from({length:8},(_,i)=>off(WEST,6944.3+i*5.7,-1.15))])
 row(EAST,1,[[7279,6873],[7283,6877.5],[7289,6886],[7296,6904],[7294.6,6911],[7294,6917],[7293.2,6923],[7292.4,6929],[7290.2,6944],[7289.3,6949],[7288,6955],[7286.8,6961],[7286.2,6966.5],[7285.5,6972.5],[7284.9,6977.7],[7284,6982.8],[7282.9,6996.7],[7283.3,7001.8],[7283.5,7006.5],[7285,7020.5],[7285.2,7024.5],[7285.5,7028.8]])
 for(let i=0;i<3;i++)CARS.push([7254.2+i*5.4,7017.1,-PI/2]);for(let q of [[7234,6985.5],[7238.5,6990]])CARS.push([...q,towards(CORWEN[2],CORWEN[1])])}

// ---------------------------------------------------------------- trees: x, z, kind, height, width, which way the head leans, a tint of the leaves, and whether they grow thick
const TREES=[]
const plane=(x,z,h=18,w=11,lean)=>TREES.push([x,z,11,h,w,0,lean])
plane(7267.6,6990,22,14,[1.2,0]);plane(7267.6,6997.2,23,15,[1.8,.4]);plane(7261.3,6999.8,21,14,[0,1]);plane(7267,6982.2,22,14,[2,.2]);plane(7270.9,6965.2,22,17,[2.4,0]);plane(7271.4,6952.8,24,18,[2,.6]);plane(7270.6,6924.4,24,17,[1.6,0]);plane(7248.9,6997.1,20,13.5,[-1,1])
;[[75.6,-4.6,19,10.5],[70.9,-4.5,21,11],[61.8,-4.8,24,12.5],[56.8,-4.6,25,13],[51.4,-4.4,23,11.5],[46.3,-5,25,12.5],[41.9,-4.6,24,12],[36.6,-5,26,14],[27,-4.6,19.3,10],[21.4,-4.2,21.5,10],[10.6,-4.8,25,14],[4.9,-4.6,24,13],[.2,-4.4,22,11.5]].forEach(([u,v,h,w],i)=>plane(...S(u,v),h,w,[.5-(i*.37)%1,.4])) // along Protea Road
TREES.push([...S(65.8,-4.4),6,6.4,3.4],[...S(40.6,-2),1,3.2,3.4],[...S(34.4,-2.2),1,4,3.6],[...S(24.2,-2.4),1,2.8,2.8],[...S(31.5,-2),1,3.4,3.4])
plane(7202.6,6957.6,20,13);plane(7197.9,6944.9,17,10,[-1.5,1]);plane(7186,6952,15,9.5);plane(7194.5,6955.5,16,10)
plane(7266,6875.8,14,9,[1.2,-1]);plane(7251.5,6884.2,15,8.5);plane(7270.1,6882,13,8.4,[2.2,-.6]);plane(7281,6894.6,22,16,[1.4,.4,,1])
TREES.push([7280.2,6898.9,11,8,8.4,0,[.3,.2,[.8,.9,.8],1]],[7181.6,6941.8,-1,14.5,13.5], // the big oak at the corner of Protea Road and Corwen Street
 [7266.6,6928.5,1,7.6,4.4],[7276.4,6927.4,6,5.6,2.8],[7277.6,6929.8,6,5,2.6],[7279.4,6925.4,6,5.8,2.8],
 [7298.7,6915,11,12.2,5.6,0,[-.6,.3,[.95,.92,.8]]],[7296.6,6919.9,11,6.8,6.4,0,[.1,0,[1.12,1.15,.85],1]],[7278,6915.6,11,6.6,8,0,[0,0,[1.15,1.12,.95]]]) // thin and low ones, with leaves of their own colour
// small ones with a dense round crown: x, z, height, width, colour, and how high its foot is
const ROUND=[[7306.8,6931,6.4,6.4,0x7f9a5a,.22],[7279.8,6927.3,4,4.8,0x9fb56a,.2],[7266.1,6903.5,3.4,2.5,0x8fa862,.36],[7189,6943,7,5.5,0x9fb56a,.25]]

// ---------------------------------------------------------------- what stands on the pavements
const PIECES=[],H=CITY.byHand(),K=CITY.byHand([7196.9,6939],[.7205,-.6934]) // K: on the grid of Sunclare
const {box,beam,round:pillar,arc,wall,lying,sheet,text,solid,front,at,tone}=H
const put=(x,z,r,fn,...more)=>PIECES.push([x,z,r,()=>{H.Y=K.Y=gnd(x,z);fn(x,z,...more)}]),putK=(u,v,r,fn,...more)=>PIECES.push([...S(u,v),r,()=>{H.Y=K.Y=gnd(...S(u,v));fn(u,v,...more)}])
const GREEN=0x9fb56a,LEAF=[0x4c6b34,0x5a7a3d,0x3f5c2e]
// a leafy bush, or one in flower
const bush=(x,z,h,w,c=GREEN,g=shrub)=>shape(g,new T.Color(c),x,h*.44,z,w*1.1,h,w*1.1,0,(x*7+z*3)%6)
const pole=(x,z,h,c=0x8d9396,r=.035)=>{box('trim',x,z,-.1,h+.1,r*2,r*2,tone(c),13);solid([x,z],[x,z],.06)}
for(let [x,z,h,w,c,low] of ROUND)put(x,z,w*.6,()=>{let t=(x*7+z*3)%6,C=new T.Color(c),y=h*(1+low)/2,g=h*(1-low) // y: the middle of the crown, g: its height
 for(let k=0;k<2;k++)bough(gumTrunk,new T.Color(0x857a6c),x,-.2,z,x+w*.12*cos(t+k*2.7),y,z+w*.12*sin(t+k*2.7),.05+h*.014);solid([x,z],[x,z],.08+h*.012)
 shape(shrub,C,x,y+g*.1,z,w*.86,g*.98,w*.86,0,t);for(let k=0;k<5;k++){let a=t+k*1.257;shape(shrub,C,x+w*.23*cos(a),y-g*(k%2?.02:.14),z+w*.23*sin(a),w*.62,g*.66,w*.62,0,a)}})
function lantern(x,z,dark){ // a post of concrete with a glass cone under a flat cap, which shines at night
 pillar('trim',x,z,[[.17,-.2],[.17,.55],[.12,.65],[.085,4.25]],8,tone(dark?0x35383b:0xa39e94));pillar('trim',x,z,[[.1,4.25],[.17,4.31],[.31,4.72]],10,tone(0xe9d9b4));pillar('trim',x,z,[[.31,4.7],[.41,4.73],[.41,4.79],[.05,4.93]],10,tone(0xa9653f));lights9.push([x,z,4.5]);solid([x,z],[x,z],.17)}
for(let q of [[7279.3,6870.1],[7297.3,6896.5],[7296.7,6927],[7290.9,6953.7],[7285.8,7017.8]])put(...q,.6,lantern);put(7285.3,6984.1,.6,lantern,true)
function parking(x,z,h=2.1){ // the blue sign with a white P, on both sides
 pole(x,z,h+.62);box('trim',x,z,h,.62,.5,.05,tone(0x2358a6),13);for(let s of [1,-1])for(let [a,y,w,k] of [[-.1,.1,.075,.42],[0,.45,.2,.07],[0,.25,.2,.07],[.09,.27,.07,.24]])box('trim',x+a*s,z+s*.029,h+y,k,w,.012,tone(0xf1f1ee),13)}
for(let q of [[7284.9,6875.5],[7293.6,6966.4],[7272.5,6993.4]])put(...q,.5,parking);putK(-1.4,58.5,.5,(u,v)=>parking(...S(u,v)))
// a round sign with a red rim on its post
function forbids(x,z,y=2.3){pole(x,z,y+.25);for(let s of [1,-1]){let f=front([x-.3*s,z],[x+.3*s,z]);f.disc(.3,y,.29,.04,tone(0xb93a2e));f.disc(.3,y,.2,.05,tone(0x2a5fae));f.hoop(.3,y,0,.2,.056,.65,.95,tone(0xb93a2e));f.hoop(.3,y,0,.2,.056,.65+PI,.95+PI,tone(0xb93a2e))}}
put(7255.5,7007.1,.5,forbids);putK(-2.4,41,.5,(u,v)=>forbids(...S(u,v)))
// two boards of estate agents behind the oak, turned to those who wait at Protea Road
put(7186.6,6945.6,2.8,()=>{let f=front([7185.4,6943.2],[7187.8,6948]),l=f.l;for(let t of [.04,l/2,l-.04]){let [x,z]=f.P(t,-.06);box('trim',x,z,-.2,3.2,.09,.09,tone(0x6d5a45),13);solid([x,z],[x,z],.08)}
 for(let [a,b,c,t,k] of [[.05,l/2-.05,0xe6e8e6,'TO LET',0x3a3d40],[l/2+.05,l-.05,0x1d2740,'SPIRE',0xf4f4f2]]){for(let [g,o] of [[f,0],[front([7187.8,6948],[7185.4,6943.2]),0]])g.pane(g===f?a:l-b,g===f?b:l-a,1.15,2.95,.02+o,tone(0xd9c84a),13);f.pane(a+.07,b-.07,1.22,2.88,.04,tone(c),13);f.words(t,(a+b)/2,2.3,(b-a)*.62,.5,k,.06);f.pane(a+.3,b-.3,1.5,1.62,.05,tone(k),13)}})
const plate=(x,z,w,h,y,c=0xf1f1ee)=>{pole(x,z,y+h);box('trim',x,z,y,h,w,.05,tone(c),13)}
put(7266.9,7007.1,.6,plate,.55,.7,1.7);put(7282.9,6914.5,.6,plate,.42,1.7,3.8,0x3a4664)
// a green drum with a lid, for litter
for(let q of [[7271.6,6968.8],[7290.7,6953.3],[7275.4,6855.6]])put(...q,.7,(x,z)=>{pillar('trim',x,z,[[.3,-.05],[.35,.84],[.38,.85],[.38,.93],[.29,1.03],[.01,1.08]],14,[0x2f7d4a,0x276b3f,0x276b3f,0x2b7445,0x2b7445].map(tone));solid([x,z],[x,z],.3)})
put(7276.3,6854.9,.8,(x,z)=>{box('trim',x,z,-.05,1.05,.6,.6,tone(0x7d8286),13);box('trim',x,z,1,.08,.68,.68,tone(0x5d6266),13);solid([x,z],[x,z],.4)})
put(7294.1,6944.4,.4,(x,z)=>stone(x,z,.62,0x9d9c97,.19)) // a stump of concrete before the cafes
const stone=(x,z,h=.78,c=0xc9c2b2,r=.17)=>{pillar('trim',x,z,[[r,-.2],[r,h-.12],[r*.72,h-.03],[.02,h]],9,tone(c));solid([x,z],[x,z],r)}
// posts with chains between them round the brick seat, at Corwen Street
{let c=[[7249,6994.6],[7251.6,6997.3],[7254.9,6999.1],[7257.2,6999.1]];c.forEach((q,i)=>{put(...q,.4,(x,z)=>stone(x,z));if(i){let p=c[i-1];put((p[0]+q[0])/2,(p[1]+q[1])/2,2,()=>{let m=6,P=k=>{let t=k/m,x=p[0]+(q[0]-p[0])*t,z=p[1]+(q[1]-p[1])*t;return [x,gnd(p[0],p[1])*(1-t)+gnd(q[0],q[1])*t+.62-.9*t*(1-t),z]};for(let k=0;k<m;k++)CITY.mason.bar(P(k),P(k+1),.035,tone(0x3a3d40))})}})}
for(let q of [[-1.6,32.6],[-3.3,32.8],[-5.2,32.9],[-2.7,35.7],[-4.4,35.3],[-6.2,33.4],[-6.1,34.9]])putK(...q,.4,(u,v)=>stone(...S(u,v),.85,0xd9d6cc,.14))
for(let q of [[7284.3,6898.3],[7284,6896.9],[7283.4,6899.6],[7283.3,6895.7]])put(...q,.4,(x,z)=>stone(x,z,.95,0x6a5138,.1));for(let q of [[7283.5,6908.2],[7282.1,6909],[7280.4,6910]])put(...q,.4,(x,z)=>stone(x,z,.9,0xb9ab92,.11))
put(7287.9,7036,.5,(x,z)=>{pillar('trim',x,z,[[.2,-.1],[.2,.72],[.02,1]],4,tone(0x8a6a48))})
// a box turned to any direction, that of its depth
const tilt=(x,z,y,h,w,d,[a,b],c,type=13)=>block(store('trim',x,z),x,z,H.Y+y,h,w,d,a,b,C3(tone(c)),type,.3)
const wheel=(x,z,y,r,[a,b],wide=.1,c=0x1b1c1e)=>{let f=front([x+a*r-b*wide/2,z+b*r+a*wide/2],[x-a*r-b*wide/2,z-b*r+a*wide/2]),g=front([x-a*r+b*wide/2,z-b*r-a*wide/2],[x+a*r+b*wide/2,z+b*r-a*wide/2]);for(let e of [f,g]){e.disc(r,y,r,0,tone(c));e.disc(r,y,r*.55,.012,tone(0x9a9ea0))}tilt(x,z,y-r*.9,r*1.8,r*.8,wide*.9,[-b,a],c);tilt(x,z,y-r*.4,r*.8,r*1.8,wide*.9,[-b,a],c)}

// a red trailer where airtime is sold, its hatch held open towards the road
put(7270.7,6997.6,2.7,(x,z)=>{let n=[-.568,.823],t=[.823,.568],at=(a,b)=>[x+t[0]*a+n[0]*b,z+t[1]*a+n[1]*b],R=0xc4302b,f=front(at(1.75,.95),at(-1.75,.95)),e=front(at(1.75,-.95),at(1.75,.95))
 tilt(x,z,.42,1.98,3.5,1.9,n,R);tilt(x,z,2.4,.1,3.6,2,n,0xe6e3dc);tilt(x,z,.3,.14,3.3,1.7,n,0x2a2c2e);for(let s of [-1,1])wheel(...at(-.3,s*.8),.3,.3,t);solid(at(-1.4,0),at(1.4,0),.95)
 for(let y of [1.55,.8]){f.pane(.5,1.75,y,y+.42,.03,tone(0x1c1d20));f.pane(.5,1.75,y-.24,y,.03,tone(0xf1efe9))}f.words('40GB',1.12,1.76,.9,.3,tone(0xf4f2ec),.06);f.words('100GB',1.12,1.01,1,.3,tone(0xf4f2ec),.06);f.pane(2.05,2.1,.5,2.3,.02,tone(0x8e211e))
 e.pane(.2,1.7,1.2,2.2,.03,tone(0x26282a));e.slab(.1,1.8,1.08,.1,.42,tone(R));for(let i=0;i<4;i++)e.slab(.3+i*.36,.56+i*.36,1.18,.2+.06*(i%2),.36,tone([0xe0b52c,0x2a5fae,0xf1efe9,0x3f7a4a][i]),13,.14)
 e.awning(.1,1.8,2.42,-.12,1.25,tone(0xeeebe4))})
// a white trailer with a hatch, shut
put(7256.9,7003.8,2.5,(x,z)=>{let n=[-.12,.993],t=[.993,.12],at=(a,b)=>[x+t[0]*a+n[0]*b,z+t[1]*a+n[1]*b],f=front(at(1.5,.95),at(-1.5,.95)),e=front(at(1.5,-.95),at(1.5,.95))
 tilt(x,z,.5,2.05,3,1.9,n,0xeceef0);tilt(x,z,.4,.12,2.9,1.8,n,0x4a4e52);for(let s of [-1,1])wheel(...at(.35,s*.86),.3,.3,t);for(let [a,b] of [[-1.35,.8],[-1.35,-.8]])tilt(...at(a,b),-.1,.55,.07,.07,n,0x4a4e52);let [X,Z]=at(1.95,0);tilt(X,Z,.42,.08,.08,.95,t,0x4a4e52);solid(at(-1.1,0),at(1.1,0),.95)
 for(let g of [f,e]){g.pane(0,g.l,.62,.76,.02,tone(0x3a6ea8));g.pane(0,g.l,.8,.86,.02,tone(0x3a6ea8))}e.pane(.35,1.55,1.35,2.15,.03,tone(0x8f979b));e.pane(.45,1.45,1.45,2.05,.045,tone(0x59626a));f.pane(.3,1.5,.9,2.4,.02,tone(0xdadddf))})
// public telephones under a green hood
put(7264.4,6998.6,.8,(x,z)=>{box('trim',x,z,-.1,2.35,.16,.16,tone(0x3f9a56),13);box('trim',x+.02,z,1.05,.95,.75,.5,tone(0xdfe5e2),13);box('trim',x+.02,z,1.95,.16,.85,.6,tone(0x3f9a56),13);box('trim',x+.02,z+.27,1.15,.7,.3,.05,tone(0x2a5fae),13);box('trim',x+.02,z-.27,1.15,.7,.3,.05,tone(0x2a5fae),13);solid([x,z],[x,z],.35)})
// a brick wall to sit on
const seat=([a,b],[c,d],h=.46,w=.42)=>put((a+c)/2,(b+d)/2,2.4,()=>{let l=hypot(c-a,d-b),n=[(d-b)/l,(a-c)/l],lo=min(gnd(a,b),gnd(c,d))-H.Y;tilt((a+c)/2,(b+d)/2,lo-.2,h-lo+.2,l,w,n,0x9a4f3c,20);tilt((a+c)/2,(b+d)/2,h,.07,l+.06,w+.06,n,0xa65a45,20);solid([a,b],[c,d],.2)})
seat([7252.1,6995.1],[7255.8,6996.1])

// delivery bikes side by side at the kerb of Corwen Street, each with a box behind the saddle
function bike(x,z,r,paint,crate){
 let f=[sin(r),cos(r)],P=(a,s=0)=>[x+f[0]*a+f[1]*s,z+f[1]*a-f[0]*s],Q=(a,s,y)=>{let [X,Z]=P(a,s);return [X,H.Y+y,Z]},bar3=(p,q,w,c)=>CITY.mason.bar(Q(...p),Q(...q),w,tone(c)),b=(a,s,y,h,w,d,c)=>tilt(...P(a,s),y,h,w,d,f,c)
 wheel(...P(.66),.3,.3,f,.1);wheel(...P(-.6),.3,.3,f,.12)
 bar3([.66,-.09,.3],[.4,-.09,.98],.05,0x8d9296);bar3([.66,.09,.3],[.4,.09,.98],.05,0x8d9296);b(.62,0,.6,.05,.13,.36,paint);bar3([.4,-.36,1.06],[.4,.36,1.06],.04,0x26282a);b(.52,0,.86,.2,.2,.14,0xd9dde0)
 b(.12,0,.68,.24,.26,.46,paint);b(-.32,0,.74,.11,.25,.66,0x1c1d20);b(.02,0,.24,.36,.24,.42,0x3a3d40);b(-.52,0,.52,.1,.15,.5,paint);bar3([-.05,.17,.3],[-.8,.19,.4],.08,0x9a9ea0);bar3([0,-.12,.3],[-.05,-.4,0],.03,0x4a4d50)
 b(-.74,0,.86,.44,.46,.44,crate);b(-.74,0,1.3,.05,.5,.48,crate===0x26282a?0x3a3d40:crate);solid(P(-.6),P(.6),.3)}
{let paints=[0xb8322c,0x26282a,0xe6e6e2,0x2a4f9a,0xb8322c,0xe6e6e2,0x4a4d50],crates=[0x26282a,0x26282a,0xecebe6,0x2f9a9a,0x26282a,0xd8a92c,0x26282a,0xb8322c,0x26282a,0x3a3d40]
 for(let i=0;i<16;i++){let v=40.6+i*2.05+(i>7?1.2:0),p=S(-12,v),d=[.7205,-.6934],t=reach(p,d,CORWEN)-1.2-(i*.37)%.3,a=[p[0]+d[0]*t,p[1]+d[1]*t];put(...a,1.4,(x,z)=>bike(x,z,((i*5)%7<4?2.337:-.805)+((i*.37)%1-.5)*.3,paints[i%7],crates[(i*3)%10]))}
 for(let v of [39.5,48.8,57.8,66,74.4]){let p=S(-12,v),d=[.7205,-.6934],t=reach(p,d,CORWEN);stroke([p[0]+d[0]*(t-.2),p[1]+d[1]*(t-.2)],[p[0]+d[0]*(t-2.5),p[1]+d[1]*(t-2.5)],.1)}}
// a low rail beside them
putK(.1,70.5,1.6,(u,v)=>{let P=(b,y)=>{let [x,z]=S(u,v+b);return [x,H.Y+y,z]};for(let [p,q] of [[P(-1.3,-.1),P(-1.3,.82)],[P(1.3,-.1),P(1.3,.82)],[P(-1.3,.82),P(1.3,.82)]])CITY.mason.bar(p,q,.05,tone(0x9ea3a6));solid(S(u,v-1.3),S(u,v+1.3),.06)})
// the red cabinet of the power supply and what grows round it
putK(-1.15,17.9,2.4,(u,v)=>{K.box('trim',u,v,-.1,1.85,1.1,3.4,tone(0x8f3d30),13);K.box('trim',u,v,1.72,.12,1.3,3.6,tone(0xb3aca0),13);for(let i=0;i<9;i++)K.box('trim',u,v,.18+i*.17,.05,1.16,3.3,tone(0x74302a),13);for(let i=0;i<4;i++)K.box('trim',u,v-1.65+i*1.1,0,1.74,1.18,.07,tone(0xa04a3a),13);for(let i=0;i<3;i++)K.box('trim',u-.59,v-1.1+i*1.1,1.05,.42,.02,.32,tone(0xe6e3da),13);solid(S(u,v-1.3),S(u,v+1.3),.55)})
putK(-7.4,20.7,.4,(u,v)=>{K.round('trim',u,v,[[.17,-.1],[.15,.95],[.02,.97]],8,tone(0x7a5a40),18);solid(S(u,v),S(u,v),.17)});putK(-8.8,21.7,.3,(u,v)=>{K.box('trim',u,v,-.1,1.2,.06,.06,tone(0xeceae4),13)})

// bushes: x, z, height, width; the loose hedge at the corner of Protea Road, the bed along that road, and the one at Corwen Street
const DARKLEAF=0x7f9a5a,BUSHES=[]
for(let k=0;k<11;k++)BUSHES.push([...S(91.8+((k*.37)%1-.5)*.4,21.6-k*1.1),1.45+(k*.41)%.45,1.5+(k*.29)%.35,k%3?GREEN:DARKLEAF])
for(let [u,v,h,w,c] of [[80.8,.7,1.2,1.8,1],[77.8,.9,1.1,1.6,1],[74.3,.7,1.5,1.7,1],[72.4,1.1,1.2,1.5],[70.2,.5,1.7,2.1,1],[67.6,.9,1.3,1.6,1],[65.5,.5,1.5,1.8,1],[63.9,-3,.9,1.5],[61.4,.9,1.5,1.7],[56.9,-3.6,.9,1.7],[52.2,.7,1.2,1.8,1],[51,-3.2,.9,2],[49,-2.6,.8,1.5],[47.4,.9,3.4,2.5,1],[46.4,.3,1,1.5],[44.6,.7,1.6,1.7],[42.9,.3,1.3,1.6,1],[40.6,-3.6,.8,1.5],[38.2,.3,1.2,1.7],[37,.9,3,2.7],[35.4,.3,2.4,2.1],[32.3,.3,2.5,2.6],[29.6,.3,1.2,1.5],[28.4,-3,.9,1.4],[26,.5,1.2,1.5,1],[16.7,.35,1.6,1.7],[14.1,-2.4,.9,1.3],[12.3,.3,1.4,2.1],[10.4,.7,1.5,1.8,1],[8.2,.3,1.2,1.6],[6.4,.5,1.6,1.9,1],[3,.3,1.5,1.9,1],[.8,.9,1.2,1.7,1],[-3,.7,1.4,1.8,1],
 [-6.2,2.4,1.4,2.2,1],[-7,5.2,1.3,2.1,1],[-6.4,8,1.4,2.2,1],[-7.6,10.6,1.3,2.2,1],[-5.4,11.4,1.6,2.1],[-6.6,13.6,1.3,2.1,1],[-9,13.4,1.1,1.8,1],[-6.9,16.2,1.8,2.3,1],[-4.6,14.4,1.4,1.8],[-5.6,18.6,1.7,2.1,1],[-3.2,9,1.5,2.1,1],[-3,5,1.4,2,1],[-5,21.6,1.4,1.5,1],[-3.6,22.4,1.2,1.4],[-2.2,22.9,1.1,1.3]])BUSHES.push([...S(u,v),h,w,c?DARKLEAF:GREEN])
for(let [x,z,h,w,c] of [[7277.6,6913.9,.8,1.1],[7281,6920.6,.7,1.1],[7279,6921.6,.8,1.2],[7276,6918.4,1.1,1.5,1],[7273.6,6919.4,1.2,1.6,1],[7271.8,6916.6,1,1.4,1],[7274.2,6922.6,.9,1.4],[7278.4,6924,.7,1.1],[7274.6,6926.6,.9,1.3],[7270,6928.6,1.1,1.5,1],[7266.4,6929,1,1.4,1],[7267.4,6920.6,1.2,1.6,1],[7281.8,6893.8,.9,1.2],[7280.3,6895.4,1,1.3,1],[7282.6,6892.6,.6,1],[7281.9,6891.2,.7,1.1,1],[7281,6889.6,.6,1],[7279.8,6888,.7,1.1,1],[7282.4,6894.6,.7,1]])BUSHES.push([x,z,h,w,c?DARKLEAF:GREEN])
for(let [x,z,h,w,c] of BUSHES)put(x,z,w,(x,z)=>bush(x,z,h,w,c))
for(let [x,z,s] of [[7265.2,6902.6,.7],[7267.1,6902.4,.7],[7265,6904.4,.7],[7267,6904.6,.7],[7266.1,6905.2,.6]])put(x,z,.6,(x,z)=>bush(x,z,s,s*1.3,0xffb060,bloom)) // orange flowers round the small tree
for(let i=0;i<9;i++)put(7280.4-(i%3)*.9-i*.12,6916+i*1.35,.5,(x,z)=>bush(x,z,.42,.8,0xc9d6a8)) // tufts of pale grass at the edge
// clipped green: a block at the bed's corner, dark hedges by the panels, and one at Protea Road
const hedge=([a,b],[c,d],h,w,k,core=0x46592f)=>{let l=hypot(c-a,d-b),n=max(1,round(l/1.1)),N=[(d-b)/l,(a-c)/l];for(let i=0;i<n;i++){let p=[a+(c-a)*i/n,b+(d-b)*i/n],q=[a+(c-a)*(i+1)/n,b+(d-b)*(i+1)/n];put((p[0]+q[0])/2,(p[1]+q[1])/2,1.6,(x,z)=>{let g=l/n,lo=min(gnd(...p),gnd(...q))-H.Y
 tilt(x,z,lo-.1,h*.8-lo+.1,g+.02,w*(w>1.5?.45:.66),N,core,18);for(let j=0;j<max(2,round(h/.9));j++)for(let e of w>1.5?[-.28,.28]:[0])shape(shrub,new T.Color(k),x+N[0]*w*e,h*(j+.5)/max(2,round(h/.9)),z+N[1]*w*e,(w>1.5?w*.72:w*1.16)+.1,h/max(2,round(h/.9))*1.5,g*1.35,0,Math.atan2(N[1],-N[0])*0+Math.atan2(d-b,-(c-a))+PI/2);solid(p,q,w/2)})}}
hedge([7279.3,6917],[7281.7,6917],2.4,2.4,0xb2c878,0x2c4f14);hedge([7274,6899.4],[7277,6896.6],1.5,1,0x9fb56a);hedge(S(17.8,-3.2),S(21.8,-3.2),1.05,1.3,0xb9cf72);hedge(S(91.7,.6),S(91.7,7.6),1.5,1.25,0x8fa862)

// ---------------------------------------------------------------- fences. Each goes from wall to wall and has a gate, and every piece stands on the ground under it
function fence(line,draw,reach=2.2){for(let i=1;i<line.length;i++){let [a,b]=line[i-1],[u,v]=line[i],n=max(1,round(hypot(u-a,v-b)/reach));for(let k=0;k<n;k++){let p=[a+(u-a)*k/n,b+(v-b)*k/n],q=[a+(u-a)*(k+1)/n,b+(v-b)*(k+1)/n];put((p[0]+q[0])/2,(p[1]+q[1])/2,2,()=>{draw(p,q);solid(p,q,.08)})}}}
const foot=p=>gnd(...p)-H.Y,rail=(p,q,y,r,c)=>CITY.mason.bar([p[0],gnd(...p)+y,p[1]],[q[0],gnd(...q)+y,q[1]],r,tone(c)),post=(p,h,r,c)=>box('trim',...p,foot(p)-.15,h+.15,r,r,tone(c),13)
const bars=(h,c)=>(p,q)=>{let l=hypot(q[0]-p[0],q[1]-p[1]),n=[(q[1]-p[1])/l,0,(p[0]-q[0])/l],P=(a,y)=>[a[0],gnd(...a)+y,a[1]];post(p,h+.06,.06,c);post(q,h+.06,.06,c);rail(p,q,h,.045,c);rail(p,q,.12,.045,c);CITY.mason.face('rail',[P(p,.12),P(q,.12),P(q,h),P(p,h)],n,tone(c),17,H.ONE)}
// The gates stand open, with a leaf of the same bars turned inwards
const BLACK=0x1d1f22,GALVANISED=0x8d9396
fence([[7297.2,6954.6],[7293.6,6954.9]],bars(1.08,BLACK));fence([[7293.6,6954.9],[7292.8,6956],[7292.4,6957.6]],bars(1.08,BLACK));fence([[7292.2,6959],[7291.7,6960.9]],bars(1.08,BLACK));fence([[7292.4,6957.6],[7293.6,6958.2]],bars(1.08,BLACK))
fence([[7298.4,6929.1],[7303.5,6930.2],[7307.6,6931.2]],bars(1.8,GALVANISED));fence([[7307.6,6931.2],[7308.3,6929]],bars(1.75,GALVANISED));fence([[7310.2,6931.9],[7312.6,6932.6]],bars(1.8,GALVANISED))
fence([[7297.9,6915.9],[7297.6,6916.9],[7298.2,6919],[7298.9,6920.6]],(p,q)=>{post(p,1,.055,0x8d9396);post(q,1,.055,0x8d9396);rail(p,q,1,.055,0x8d9396);rail(p,q,.52,.045,0x8d9396)})
fence([[7272.3,6910.5],[7267.6,6914.5]],(p,q)=>{post(p,1.7,.09,0xe9e7e0);post(q,1.7,.09,0xe9e7e0);for(let y=.2;y<1.6;y+=.17)rail(p,q,y,.09,0xf1efe8)},2.9)
// the planter at the way into the private parking, with a low railing on it, and the board beside it
put(7299.5,6931.7,3,()=>{let p=[[7297.6,6930.2],[7301.5,6929.6],[7302,6932.9],[7296.9,6933.7]],c=tone(0x85878a);for(let i=0;i<4;i++){let [a,b]=[p[i],p[(i+1)%4]];wall('trim',a,b,-.4,.75,c);let l=hypot(b[0]-a[0],b[1]-a[1]);for(let k=0;k<=round(l/.5);k++){let t=k/round(l/.5),q=at(a,b,.02+t*.96);box('trim',...q,.75,.42,.03,.03,tone(BLACK),13)}beam('trim',a,b,1.15,.04,.04,tone(BLACK),13);solid(a,b,.1)}lying('trim',p,.62,1,tone(0x6d5a45),18);for(let [x,z,h] of [[7298.6,6931.2,.9],[7300.2,6931,1.1],[7301.2,6932,.8],[7299.4,6932.4,1],[7298,6932.6,.8]])shape(shrub,new T.Color(0xc4c46a),x,.62+h*.4,z,h*1.3,h,h*1.3,0,x)})
put(7297.8,6933.6,1.4,(x,z)=>{let a=[7296.9,6934],b=[7298.8,6933.7],DARK_=tone(0x26282b),NAVY=tone(0x1c2f58);for(let q of [a,b])box('trim',...q,foot(q)-.1,2.85-foot(q),.09,.09,DARK_,13)
 for(let f of [front(b,a),front(a,b)]){let l=f.l;f.pane(0,l,1.15,2.8,.025,DARK_);f.pane(.06,l-.06,1.21,2.74,.04,tone(0xe6e8e8));f.pane(.12,.52,2.36,2.66,.05,tone(0xc6504a));f.words('RENEWAL HOUSE',l/2+.22,2.51,1.15,.17,0x1c2f58,.06)
  for(let [y,w] of [[2.2,.5],[2.08,.42]])f.pane(l*(1-w)/2,l*(1+w)/2,y,y+.05,.05,tone(0x7a8288));f.pane(.06,l-.06,1.5,1.98,.05,NAVY);f.words('PRIVATE PARKING',l/2+.25,1.74,1.05,.2,0xf4f2ec,.07);f.pane(.2,.5,1.71,1.77,.06,tone(0xf4f2ec));H.sheet('trim',[[...f.P(.48,.06),1.64],[...f.P(.62,.06),1.74],[...f.P(.48,.06),1.84]],[...f.n,0],tone(0xf4f2ec))}solid(a,b,.08)})
// a tall black sign for the cafes
put(7293.5,6950.7,.9,(x,z)=>{let B=tone(0x232527),W=.65,D=.2,V=(i,k,y)=>[x+i*W,z+k*D,y],top=i=>4.78+i*.17;box('trim',x,z,-.1,4.6,W*2,D*2,B,13)
 for(let s of [1,-1])sheet('trim',[V(-1,s,4.5),V(1,s,4.5),V(1,s,top(1)),V(-1,s,top(-1))],[0,s,0],B),sheet('trim',[V(s,-1,4.5),V(s,1,4.5),V(s,1,top(s)),V(s,-1,top(s))],[s,0,0],B);sheet('trim',[V(-1,-1,top(-1)),V(1,-1,top(1)),V(1,1,top(1)),V(-1,1,top(-1))],[-.3,0,1],B)
 for(let s of [1,-1]){let f=s>0?front([x+W,z+D],[x-W,z+D]):front([x-W,z-D],[x+W,z-D]);for(let [y,h,c] of [[4.05,.46,0x2a4f9a],[2.35,.62,0xe9e7e0],[1.62,.6,0xd8408a]])f.pane(.12,1.18,y,y+h,.012,tone(c));for(let y of [3.75,3.6,3.45,3.3])f.pane(.3+((y*20)%3)*.06,.95,y,y+.05,.012,tone(0xb9bcbe));for(let y of [2.5,2.65,2.8])f.pane(.35,.95,y,y+.05,.02,tone(0x55585b));f.words('RENEWAL HOUSE',.65,4.28,.95,.2,0xf4f2ec,.02)}solid([x-.4,z],[x+.4,z],.22)})
// umbrellas, tables and chairs of the cafes under Renewal House
function umbrella(x,z,c=0xefe8d6,r=1.6){pillar('trim',x,z,[[.28,-.05],[.28,.06],[.04,.08],[.04,2.75]],8,tone(0x8d9396));pillar('trim',x,z,[[r*.985,2.1],[r,2.28],[.03,2.92]],8,tone(c));pillar('trim',x,z,[[.05,2.86],[r*.96,2.26]],8,tone(0xb9b19e));solid([x,z],[x,z],.2)}
function table(x,z,k){pillar('trim',x,z,[[.2,-.05],[.2,.03],[.035,.06],[.035,.72]],7,tone(0x2a2c2e));pillar('trim',x,z,[[.4,.72],[.4,.76],[.01,.77]],10,tone(0x8a6a48));for(let i=0;i<3;i++){let a=k+i*2.1,X=x+.72*cos(a),Z=z+.72*sin(a);tilt(X,Z,.44,.05,.4,.4,[cos(a),sin(a)],0x3a3d40);tilt(X+.19*cos(a),Z+.19*sin(a),.48,.42,.4,.04,[cos(a),sin(a)],0x3a3d40);for(let s of [-1,1])tilt(X-sin(a)*.16*s,Z+cos(a)*.16*s,-.05,.5,.04,.36,[cos(a),sin(a)],0x2a2c2e)}}
for(let q of [[7294.6,6945.1],[7294.8,6948.8]])put(...q,2,(x,z)=>umbrella(x,z,0xefe8d6,1.6));for(let q of [[7294.8,6956.4],[7293.7,6960],[7296.5,6959]])put(...q,2,(x,z)=>umbrella(x,z,0xf1f0ec,1.45))
;[[7295,6944.4],[7295.1,6949.3],[7295,6951.9],[7295,6957],[7293.7,6959.2],[7295.9,6960]].forEach((q,i)=>put(...q,1.2,(x,z)=>table(x,z,i*.7)))
for(let q of [[7296.2,6955.3],[7294.6,6955.4],[7293.7,6956.4],[7293,6958.6],[7292.6,6960.4]])put(...q,.6,(x,z)=>bush(x,z,.9,.7))
// in front of the brick house and its neighbour
for(let q of [[7298.9,6903.4],[7298.9,6908.6]])put(...q,.7,(x,z)=>{box('trim',x,z,-.1,.7,.72,.72,tone(0xe9e7e0),8);box('trim',x,z,.6,.02,.6,.6,tone(0x5a4a3a),18);box('trim',x,z,.6,.4,.07,.07,tone(0x6a5a48),18);bush(x,z,.1,.1);shape(shrub,new T.Color(GREEN),x,1.3,z,1.05,.95,1.05,0,x);solid([x,z],[x,z],.4)})
put(7297.1,6925.4,1.1,(x,z)=>{pillar('trim',x,z,[[.3,-.05],[.44,.2],[.55,.5],[.5,.78],[.56,.8],[.56,.88],[.46,.88]],14,tone(0xeceae4));pillar('trim',x,z,[[.46,.82],[.02,.84]],10,tone(0x5a4a3a),18);box('trim',x,z,.8,.5,.06,.06,tone(0x6a5a48),18);shape(shrub,new T.Color(DARKLEAF),x,1.9,z,1.5,1.5,1.5,0,1);solid([x,z],[x,z],.56)})
// at the corner of Vineyard Road: a box of the telephone company, a dark blue pillar, and boards on the pavement
put(7288.2,7036.7,.8,(x,z)=>{box('trim',x,z,-.1,1.35,.42,.3,tone(0x27b04a),13);box('trim',x,z,1.22,.05,.48,.36,tone(0x1f8a3a),13);solid([x-.08,z],[x+.08,z],.16)});put(7274.4,7024.7,.6,(x,z)=>{box('trim',x,z,-.1,1.3,.42,.42,tone(0x24365c),13);box('trim',x,z,1.2,.05,.48,.48,tone(0xd9dce0),13);solid([x,z],[x,z],.24)})
for(let [x,z,c] of [[7289.6,7029,0xe0b6ae],[7294.4,7035.9,0x26282a],[7295.6,7037.6,0xe9e7e0]])put(x,z,.6,(x,z)=>{for(let s of [1,-1])sheet('trim',[[x-.3,z+s*.24,0],[x+.3,z+s*.24,0],[x+.3,z+s*.03,1],[x-.3,z+s*.03,1]],[0,s,.2],tone(c),13,true);solid([x-.2,z],[x+.2,z],.18)})

// ---------------------------------------------------------------- lamps with an arm, and the names of the streets
const LAMPS=[[7240.6,6887.4,-2.377],[7211.7,6913.8,-2.377],[7275.8,6854.7,-2.36],[7260.1,7019.8,-3.11]]
const SIGNS=[[7260.6,6873.9,.74,'Dreyer Street'],[7268.3,7006.6,-1.54,'Corwen Street'],[7285.6,7003,.06,'Dreyer Street'],[7298,6915.5,1.415,'Niekerks Lane'],[7273.4,7040.3,1.66,'Vineyard Road']]
// where people stop: the middle of the road at the line, the heading, twice as wide as their half, and the sign
const STOPS=[[7281.3,7037,.1,11.6,[7287.87,7034.96]],[7265.7,6865.6,-2.36,18.9,[7269,6875.8]],[7269.75,7011.9,PI/2,8.4,[7267.6,7007.2]]]

// ---------------------------------------------------------------- the houses
const middle=p=>[0,1].map(k=>p.reduce((n,q)=>n+q[k],0)/p.length)
// The map's own buildings make room: two long ones on Main Road end where the houses of this street begin, and Vineyard Centre gets its corner
function dress(rows,area,j){
 let find=(x,z)=>rows.findIndex(b=>!b.draw&&b[5]!=='roof'&&inside(x,z,b[2])),reshape=(b,p)=>{b[2]=p;b[1]=round(size(p))},add=(storeys,plan,kind,high,draw,pipes)=>{let q=[storeys,round(size(plan)),plan,'',999,kind];q.front={high};q.draw=draw;q.pipes=pipes;rows.push(q)}
 for(let [z,to] of [[6977,7318],[7003,7332.1]]){let b=rows[find(7300,z)];if(b)reshape(b,slice(b[2],x=>x-to))}
 {let b=j===14&&rows[find(7320,7024)];if(b)reshape(b,[[7340.8,7009.9],[7304.2,7015.5],[7305.4,7034.3],[7297.5,7035.4],[7297.5,7036.9],[7343.2,7031.8]])}
 let old=CITY.sunclare,mine=[...CITY.dreyerHouses.map(h=>h.plan),old.plan];for(let i=rows.length;i--;){let b=rows[i];if(!b.draw&&b[5]!=='roof'&&(mine.some(p=>inside(...middle(b[2]),p)||inside(...middle(p),b[2]))||b[1]<120&&inside(7266.8,6940.6,b[2])))rows.splice(i,1)} // the last is a round porch, not a house
 if(area!==(j===13?'south':'claremont'))return
 if(j===13)add(8,old.plan,'office',3.4,old.draw);for(let h of CITY.dreyerHouses)if(Math.floor(middle(h.plan)[1]/500)===j)add(h.storeys,h.plan,'commercial',h.high,h.draw,h.pipes)}

// ---------------------------------------------------------------- called by city/city.js when a square has loaded
const SHOPS=[[7197,6972],[7210,6974],[7262,7012],[7256,7028],[7190,6986]] // and so do the shops along Corwen Street
const GARDENS=[[7276,6860],[7306,6826],[7345,6860],[7345,7010],[7300,7015],[7284,6990]] // the houses in the east stand without the garden walls and the trees of the map
CITY.local=CITY.local||[]
CITY.local.push((area,i,j,data)=>{
 if(area!=='claremont'&&area!=='south'||i!==14||j!==13&&j!==14||data.dreyerStreet)return
 data.dreyerStreet=true
 let own=area===(j===13?'south':'claremont'),here=r=>Math.floor(r[1]/500)===j,laid=r=>inside(r[0],r[1],AREA)
 relay(data,[7165,6818,7330,7044],LAID);dress(data.B,area,j)
 data.curbs=(data.curbs||[]).flatMap(c=>c.some(q=>within(q,7165,6818,7330,7050))?outside(c,(x,z)=>inside(x,z,AREA)):[c])
 for(let kind of ['cars','marks','lamps','signs','things'])if(data[kind])data[kind]=data[kind].filter(r=>!laid(r))
 for(let kind of ['walls','trees'])if(data[kind])data[kind]=data[kind].filter(r=>!laid(r)&&!inside(r[0],r[1],GARDENS)&&!inside(r[0],r[1],SHOPS))
 if(!own)return // of the two scenes that share a square, only one brings what is new
 for(let q of STOPS){let [x,z,r,w,post]=q,s=CITY.stops().find(s=>s.stop&&hypot(s.x-x,s.z-z)<11&&cos(s.r-r)>.7);if(s)Object.assign(s,{x,z,r,w,post,fixed:true})}
 data.curbs.push(...KERBS.filter(l=>here(l[0].map((v,k)=>(v+l[1][k])/2))))
 for(let [kind,list] of [['trees',TREES],['marks',MARKS],['cars',CARS],['lamps',LAMPS],['signs',SIGNS],['local',PIECES]])(data[kind]??=[]).push(...list.filter(here))})

// The roads of the map, for traffic: their real middle, and Corwen Street has one lane each way
for(let a of CITY.areas)if(a.name==='south'||a.name==='claremont')for(let r of a.R){
 if(r[0]==='Dreyer Street'&&r[1]>6)r[2]=MIDDLE.filter(q=>a.name==='south'?q[1]<6992:q[1]>6991)
 if(r[0]==='Corwen Street'){r[3]=0;if(a.name==='claremont')r[2]=[[7279.2,7011],...r[2].slice(1)]}
 if(r[0]==='Toffie Lane')r[2]=[[7281.9,6968.7],...r[2].slice(1)]}
}
