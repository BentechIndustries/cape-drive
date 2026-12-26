// The banks on both sides of Cross Campus Road where the footbridge at the lower entrance of the university leaves them: the measured
// heights are a net of 14 m and flatten their edges. Loaded after city/uct-junction-ground.js and before index.html, which makes the ground.
CITY.heights.push([7372,4276,52.7],[7372,4290,52.7],[7372,4304,52.3],[7386,4276,50],
 [7414,4304,52.6],[7414,4318,52.7],[7414,4332,52.7],[7414,4346,52.4],[7428,4304,46.9],[7428,4318,52.4],[7428,4332,52.6],[7428,4346,52.2],[7442,4318,47.6],[7442,4332,51.8],[7442,4346,50.8],[7456,4332,47],[7456,4346,47.8])
// city/uct-footbridge.js draws it. Two metres wide, from the bank in the west to the one in the east, and arched a little
CITY.uctFootbridge={from:[7371.5,4281.5],to:[7412.5,4306.7],half:1.05,level:t=>53.05-.6*t+.55*Math.sin(Math.PI*t)}
{const {from:[x,z],to:[u,v],half,level}=CITY.uctFootbridge,GROUND=[[0,52.9],[.03,52.48],[.08,52],[.13,51.47],[.17,50.92],[.22,50.33],[.27,49.7],[.32,49.04],[.41,48.33],[.5,47.99],[.6,47.67],[.69,47.35],[.74,47.83],[.79,48.48],[.83,49.27],[.88,50.19],[.93,51],[.97,51.71],[1,52.2]] // t along it, and how high the ground under it lies
 CITY.land.decks.push([2*half,GROUND.map(([t,g])=>[x+(u-x)*t,z+(v-z)*t,level(t),level(t)-g]),[0,0,0,0],'',{own:true}])}
