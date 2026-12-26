// The ground of the university's upper campus. Mostert's Mill is in city/mosterts-mill.js, the stadiums of Newlands are in
// city/newlands-cricket.js and city/newlands-rugby.js, and the buildings and steps of the campus are in city/uct.js.
// Loaded after city/south.js.
{
// The measured ground of the university's upper campus is one smooth slope. These points, [z,x,height...] every 14 m to the
// east, level the avenue in front of the hall and the rugby fields, and keep the slope below the steps that city/uct.js draws.
// The fields lie about 5 m below Rugby Road, as measured on a photograph. The grid is too coarse for the wall between the
// two, so city/uct.js cuts the bank away in front of it (CITY.shelves).
// They stand here because the ground is made before that file is loaded.
const GROUND=[[4458,7190,70,70,70,70,70,70],[4472,7190,70,70,70,70,70,70],[4486,7190,70,70,70,70,70,70],[4500,7190,70,70,70,70,70,70],[4514,7190,70,70,70,70,70,70],[4528,7190,70,70,70,70,70,70],[4542,7190,70,70,70,70,70,70],[4556,7190,70,70,70,70,70,70],[4570,7190,70,70,70,70,70],[4584,6994,102.9,97.5],[4584,7190,70,70,70,70,70],[4598,6994,101.8,95.9,95.6,92.9,92.9,92.9],[4598,7176,70,70,70,70,70,70],[4612,6994,100.9,95.1,94.6,92.9,92.9],[4612,7120,82.7,80.5],[4612,7176,70,70,70,70,70,70],[4626,6994,99.8,94.7,91.9,92.9,92.9],[4626,7078,85],[4626,7120,82.2],[4626,7176,70,70,70],[4626,7232,70,70],[4640,6994,96.1,93.5,93,92.9,92.9],[4640,7078,85],[4640,7120,81.8],[4640,7176,70,70,70,70,70,70],[4654,6994,97,94.9],[4654,7036,92.9,92.9],[4654,7078,85.1],[4654,7120,81.4],[4654,7176,70,70,70,70,70],[4668,7022,92.9,92.9,92.9],[4668,7120,80.9],[4668,7176,70,70,70,70,70],[4682,7106,82.7,80.5],[4682,7162,70,70,70,70,70,70],[4696,7162,70.4,70.4,70.4,70.4,70.4,70.4],[4710,7162,70.9,70.9,70.9,70.9,70.9],[4724,7162,71.2,71.2,71.2,71.2,71.2],[4738,7162,71.2,71.2,71.2,71.2,71.2],[4752,7162,71.2,71.2,71.2,71.2,71.2],[4766,7148,71.2,71.2,71.2,71.2,71.2],[4780,7148,71.2,71.2,71.2,71.2,71.2],[4794,7148,71.2,71.2,71.2,71.2,71.2],[4808,7148,71.2,71.2,71.2,71.2],[4822,7134,71.2,71.2,71.2,71.2,71.2],[4836,7134,71.2,71.2,71.2,71.2,71.2]]
CITY.heights.push(...GROUND.flatMap(([z,x,...h])=>h.map((y,i)=>[x+14*i,z,y])))
}
