// Genadendal, the president's house in Rondebosch: where things are, for city/genadendal.js, which builds them, and
// city/genadendal-guards.js, whose people have to find their way between them.
//
// The house, the forecourt and the gardens follow aerial pictures and two published photographs, only looked at. Everything
// about security is made up for the game: the wall and where it runs, the gate, the cameras, who stands where.
CITY.genadendal=(()=>{
const FLOOR=30.05,TERRACE=FLOOR-.35 // the floor of the house and the terrace behind it, in metres above the sea
// The house: a runs north along it, b into it from the front, which looks west
const at=(a,b)=>[7400+b,5360-a]
const HOUSE=[[34.5,-1.4],[14.4,-1.4],[14.4,2.6],[5.6,2.6],[5.6,.2],[-2,.2],[-2,2.6],[-11.8,2.6],[-11.8,-.6],[-24,-.6],[-24,1.8],[-36,1.8],[-36,13],[-32.5,13],[-32.5,20],[-11.8,20],[-11.8,23.6],[-11,23.6],[-10,26.2],[-7.6,26.2],[-6.6,23.6],[-5.8,23.6],[-5.8,20.6],[10.4,20.6],[10.4,23.6],[11,23.6],[12,26.2],[14.2,26.2],[15.2,23.6],[15.6,23.6],[15.6,14.6],[34.5,14.6]].map(q=>at(...q))
const DECK=[7420.6,7429,5343.5,5372.5] // the terrace: x from and to, z from and to
const STEPS={z:5358.2,wide:3.2,x:7429,deep:.32,rise:.18} // the flight from it down to the lawn
// Along Klipper Road, 3.6 m from the kerb. d runs east from the first corner, o is positive towards the street
const deg=Math.atan2(9.7,25.8),U=[Math.cos(deg),Math.sin(deg)],front=(d,o)=>[7404.3+d*U[0]-o*U[1],5682.6+d*U[1]+o*U[0]]
const GATE=[14,19.6],WICKET=[21.6,23.1],BOOTH=[24.6,28.4,-5.9,-2.1]
// The rest of the ring, from the east end of the wall round to its west end. The west side keeps to the kerb of The Grange Avenue
const EAST=[[7447,5698],[7446,5650],[7445,5621],[7444.6,5613],[7442,5585],[7442,5558],[7446,5530],[7454,5517],[7507,5517],[7517,5470],[7541,5440],[7552,5400],[7552,5360],[7540,5318],[7520,5291],[7470,5281],[7414,5281],[7400.9,5284]]
const WEST=[[7400.9,5284],[7398.1,5304],[7394.4,5322.4],[7388.4,5330.4],[7386,5338.8],[7384.3,5377.2],[7381.8,5384.4],[7375.6,5392],[7372.7,5398],[7370.3,5405.2],[7364.6,5414.5],[7363,5421],[7362,5478],[7366,5484.5],[7391,5486],[7392.5,5520],[7397,5550],[7400.6,5562],[7403.4,5571],[7411,5600],[7409,5640],[7404.3,5682.6]]
const RING=[front(0,0),front(27.56,0),...EAST,...WEST.slice(1,-1)]
const DRIVE=[front(16.8,3.4),front(16.8,-13),[7426.5,5650],[7428,5615],[7424,5592],[7416,5573],[7408,5550],[7404,5520],[7401.8,5490],[7400.6,5440],[7400.6,5414],[7397,5403]]
// other buildings in the grounds, for those who have to walk round them
const OTHERS=[[7366.5,7395.5,5412,5472.5],[7383,7389,5473.5,5479.5],[7367.8,7374.6,5472.7,5478.4]]
// where cameras stand, and which way they look
const CAMERAS=[[7415.2,5681.2,.6],[7431,5688,-.5],[7443.5,5640,-2],[7440,5575,-2.4],[7500,5512,2.6],[7546,5398,-1.7],[7536,5320,-2.4],[7470,5284.5,0],[7404.5,5288,.6],[7391,5342,.4],[7389,5388,2.1],[7365,5450,-.6],[7396,5520,1.3],[7431.5,5341,.9],[7431.5,5378,1.8],[7407,5660,.9]]
// people out for a walk turn up beside every lamp. Not beside those in here
;(CITY.keepOut??=[]).push(RING)
return {FLOOR,TERRACE,HOUSE,DECK,STEPS,at,front,deg,GATE,WICKET,BOOTH,EAST,WEST,RING,DRIVE,OTHERS,CAMERAS}})()
