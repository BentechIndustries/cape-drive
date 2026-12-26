// Who is on the street: which people, in which suburb, at which hour, how rich or poor, and how that shows.
//
// The numbers follow who really lives and works in Cape Town, and who is poor there. The censuses of 2011 and 2022 give the
// people of each suburb, Stats SA the share of each population group below the poverty line, and the workforce of the Western
// Cape those who come in to work. All of it with its sources is in "Who is on the street" in README.md. How the day is divided
// between people who live somewhere, work there, are out for fun or have nowhere to be (WHY) is an estimate.
//
// CITY.who.dress(h) makes one of them out of h, by where h lives and the hour. Everybody who walks or sits about goes through
// it, and is somebody else a few hours later, out of sight of the player: in the morning those who come in to work, at
// night those who are still out. CITY.who.poor() and CITY.who.robber() are for somebody in particular: robbers, carjackers
// and hustlers come from the same poor people as everybody else in worn clothes, in the same mix.
CITY.who=(()=>{
const GROUPS=['Black African','Coloured','Indian or Asian','White'] // the words of the census, and the order of every list below
// Each suburb: who lives there in percent, how many households in a hundred have next to nothing (R3 200 a month or less
// in 2011), how many people pass through who have nowhere to be (1 in an ordinary suburb), and how dangerous its
// streets are, from 0 to 1, which city/danger.js uses.
const AREA={
 'City Centre':[31,13,8,48,18,2.2,1],Foreshore:[31,13,8,48,18,1.8,.75],'Bo-Kaap':[5,82,7,6,31,1,.4],'District Six':[28,35,5,32,39,1.8,.8],
 Gardens:[12,6,3,79,15,1.2,.5],Tamboerskloof:[7,4,3,86,14,.6,.3],Higgovale:[7,4,3,86,8,.3,.2],Oranjezicht:[7,4,3,86,18,.5,.25],Vredehoek:[7,4,3,86,18,.7,.3],"Devil's Peak":[16,34,8,42,20,.8,.35],
 'De Waterkant':[12,8,3,77,12,1,.45],'Green Point':[12,8,3,77,17,1.3,.45],'Mouille Point':[9,6,3,82,8,.5,.2],'Three Anchor Bay':[9,6,3,82,21,1,.35],'Sea Point':[9,6,3,82,21,1.2,.4],Fresnaye:[9,5,3,83,8,.3,.15],'Bantry Bay':[9,5,3,83,8,.3,.12],
 Clifton:[8,5,2,85,8,.2,.12],'Camps Bay':[8,5,2,85,17,.5,.15],'Glen Beach':[8,5,2,85,8,.2,.12],Bakoven:[8,5,2,85,8,.2,.1],'V&A Waterfront':[23,19,12,46,5,.3,.05],
 Woodstock:[16,51,9,24,28,2,.75],'Salt River':[28,51,8,13,38,2.2,.85],Observatory:[22,17,6,55,31,1.8,.65],'University Estate':[16,51,9,24,20,.6,.4],'Walmer Estate':[16,58,9,17,30,1,.5],
 'Paarden Eiland':[44,42,2,12,35,1.6,.6],Maitland:[44,42,2,12,35,1.8,.7],Mowbray:[20,21,8,51,29,1.8,.5],'Little Mowbray':[20,21,8,51,24,.8,.35],Rosebank:[18,14,9,59,24,1,.35],'University of Cape Town':[52,6,8,34,20,.2,.2],
 Rondebosch:[16,9,10,65,24,.8,.3],Newlands:[9,9,8,74,10,.5,.2],Claremont:[9,10,7,74,15,1.1,.35],'Harfield Village':[9,14,7,70,12,.6,.3],Kenilworth:[14,20,7,59,15,1,.35],Bishopscourt:[9,5,8,78,6,.2,.12],
 'Signal Hill':[16,18,6,60,5,.8,.5],"Lion's Head":[16,18,6,60,5,.5,.4],'Table Mountain':[16,18,6,60,5,.6,.45],
 // not on the map yet
 'Hout Bay':[13,22,2,63,15,.8,.3],Llandudno:[8,5,2,85,8,.2,.1],'Imizamo Yethu':[97,2,0,1,60,1.6,.8],Hangberg:[4,94,1,1,45,1.4,.7],Constantia:[17,15,3,65,8,.3,.15],Wynberg:[14,28,6,52,24,1.6,.55],Plumstead:[6,35,4,55,15,.9,.35],'Diep River':[6,35,4,55,18,1,.4],
 Athlone:[2,84,13,1,28,1.5,.7],Lansdowne:[4,69,20,7,18,1.1,.5],Pinelands:[19,28,7,46,12,.6,.3]}
const ELSE=[46,35,2,17,28,1,.35] // the whole city, for places without a line of their own
const POOR=[69,30,.3,.7] // poor people in Cape Town: how many of each group live here, times how many of a hundred of them are poor
const NEED=[43.8,24.6,5.8,1.4] // percent of each group below the lower poverty line, 2023
const WORK=[43,51,2,4],OFFICE=[42,42,1,15] // those who come in to work in shops, kitchens, homes and gardens and on building sites, and in offices
const OUT=[16,18,6,60] // out for the day, and tourists: an estimate
const DRIVE=[25,27,3,45] // at the wheel of a private car: an estimate, by what the households of each group live on. city/riders.js and fleetPaint in index.html have it too
// Why people are on a street, by the hour: they live there, work there, are out for fun, or have nowhere to be. For streets
// with shops, streets with homes, malls and the seafront. The four are only compared with each other. How many there are is up to busyHours in index.html.
const WHY={
 shops:{lives:[[0,30],[4,20],[5,8],[8,20],[12,32],[18,40],[22,34]],works:[[0,18],[3,14],[4.5,66],[7.5,70],[10,40],[15,40],[17.5,55],[19.5,22],[22,20]],out:[[0,24],[3,14],[4,0],[9,3],[11,16],[18,20],[20,30]],drifts:[[0,16],[4,16],[5,8],[12,9],[19,8],[22,13]]},
 homes:{lives:[[0,58],[4,40],[5,25],[8,34],[10,42],[16,48],[18.5,74],[22,66]],works:[[0,10],[3,8],[4.8,60],[8,56],[10,46],[15,46],[17,44],[19,14],[22,12]],out:[[0,4],[4,0],[10,2],[19,5]],drifts:[[0,16],[4,14],[5,6],[12,5],[19,6],[22,13]]},
 mall:{lives:[[0,38]],works:[[0,26]],out:[[0,14]],drifts:[[0,0]]}, // guards see to it that nobody hangs about inside
 sea:{lives:[[0,48],[4,40],[5,64],[8,56],[11,42],[17,50],[21,46]],works:[[0,10],[3.5,8],[5,26],[9,16],[17,16],[19,8]],out:[[0,18],[4,4],[9,26],[11,38],[18,36],[21,34]],drifts:[[0,14],[5,4],[12,4],[21,10]]}}
// and where a suburb is unlike others: an estimate too
const PLACE={'City Centre':{works:1.3},Foreshore:{works:1.5},'V&A Waterfront':{out:3},'Camps Bay':{out:1.6},Clifton:{out:1.6},'Glen Beach':{out:1.6},'Paarden Eiland':{works:2.5},Maitland:{works:1.4},'University of Cape Town':{lives:3},
 'Signal Hill':{out:5,works:.1,lives:.6},"Lion's Head":{out:5,works:.1,lives:.6},'Table Mountain':{out:5,works:.1,lives:.6}}
const WORN={works:.32} // how many of those at work wear worn-out clothes, on average. For everybody it follows from NEED who does
const WOMEN=[[0,.22],[5,.42],[7,.5],[18.5,.5],[20.5,.4],[22.5,.28]] // an estimate: after dark fewer women walk alone

const any=a=>a[Math.floor(Math.random()*a.length)],between=(a,b)=>a+Math.random()*(b-a)
const draw=list=>{let n=Math.random()*list.reduce((a,b)=>a+b,0);for(let i=0;i<list.length;i++)if((n-=list[i])<0)return i;return 0}

// ---------------------------------------------------------------- where
const known=new Map()
function at(x,z){ // the line of the suburb, looked up once for every 60 m
 let k=Math.round(x/60)*4096+Math.round(z/60),a=known.get(k)
 if(!a){let name=CITY.district?.(x,z);a=Object.assign([...(AREA[name]||ELSE)],{more:PLACE[name]});if(CITY.district)known.set(k,a)}
 return a}

// ---------------------------------------------------------------- one of them
// {why, group, poor, woman}. uses: how much of shops, homes and sea is around, as in h.habits
function person_(x,z,uses={homes:1},now=hour,run=false){
 let a=at(x,z),sum={lives:0,works:0,out:0,drifts:0}
 for(let use in WHY){let w=uses[use]||(use==='sea'&&uses.resting)||0;if(w)for(let k in sum)sum[k]+=w*shareAt(WHY[use][k],now)}
 sum.drifts*=a[5];for(let k in a.more)sum[k]*=a.more[k]
 if(run)sum.works=sum.drifts=0 // joggers
 if(!(sum.lives+sum.works+sum.out+sum.drifts))sum.lives=1
 let ways=Object.keys(sum),why=ways[draw(ways.map(k=>sum[k]))],live=a.slice(0,4)
 let mix=why==='lives'?live:why==='works'?a[6]>=.75&&a.more?WORK.map((v,i)=>(v+OFFICE[i])/2):WORK:why==='out'?OUT:POOR,group=draw(mix),poor
 if(run)poor=false
 else if(why==='drifts')poor=true
 else{let mean=mix.reduce((n,v,i)=>n+v*NEED[i],0)/100,many=why==='lives'?.8*a[4]/100:WORN[why]||0;poor=Math.random()<Math.min(.9,many*NEED[group]/mean)} // as many as the census has, and in the shares of NEED
 return {why,group,poor,woman:Math.random()<shareAt(WOMEN,now)*(why==='drifts'?.4:1)}}
// somebody poor from anywhere in the city
const poor=(more={})=>({why:'drifts',group:draw(POOR),poor:true,woman:false,...more})

// ---------------------------------------------------------------- how they look
// Which bodies of PEOPLE_PACK stand for whom, men and women, and the skin that each was made with. The woman in a headscarf,
// number 10, is one of the many Muslims of the Cape.
const BODY=[[[0,4],[7,9]],[[1,3],[6,11,10]],[[3],[11,6]],[[2,5,3],[8,11,6]]],RUNS=[[[1],[7]],[[1],[7]],[[1],[7]],[[1],[8]]]
const MADE=[[104,72,54],[162,118,88],[206,164,138],[146,106,78],[88,62,48],[204,162,134],[176,130,100],[112,78,58],[214,172,148],[98,68,52],[182,138,106],[160,116,86]]
const SKIN=[[[58,38,29],[92,62,46],[132,92,68]],[[104,70,51],[150,107,79],[200,154,122]],[[108,74,54],[146,104,76],[182,136,104]],[[196,148,122],[214,170,146],[236,200,178]]] // the darkest, the most usual and the lightest of each group
const HAIR=[[0x1d1917,0x241f1c,0x2b2522],[0x231d1a,0x2e2621,0x3d322c],[0x1c1816,0x29221e],[0x3d2f26,0x4a3a30,0x5a4636]],FAIR={2:[0x4a3a30,0x7d6549,0x9a7b54,0x5a4636],5:[0xc4c0b8,0xb3aea4],8:[0x7d6549,0x9a7b54,0xb08f60,0x5a4636]} // fair and grey hair only suits the heads made for it
const WEAR={ // clothes: of people with money, of people at work, and worn-out, faded and never quite matching
 top:[0xf1efe8,0xe6e2d6,0x2b2d30,0x36404f,0x7b8a94,0x84483f,0xa88a5c,0x5a6655,0xc9b8a0,0x9fadb5,0xc58a7c,0x55757a,0xcdbb82,0x8a8b8c],bottom:[0x5a6b7e,0x5a6b7e,0x434f60,0x8294a4,0x2a2c30,0x8a7d68,0xa79c86,0x55575a],shoe:[0xffffff,0xf0ece4,0x9a9a9a,0x6a5a50],
 workTop:[0xe8e6e0,0x23262c,0x23262c,0x2f4a63,0x7a2f2f,0x3b5a48,0x8d9296,0x4a7393],workBottom:[0x23262c,0x2a2c30,0x33383f,0x434f60,0x5a5348],workShoe:[0x4a4542,0x3a3633,0x6a5a50,0x9a9a9a],
 wornTop:[0x8d857a,0x6f7276,0x7c6a5e,0x5c6470,0x86796a,0x6b5f66,0x77806f,0x9a8d84,0x54524f,0x8a6a5c],wornBottom:[0x6a7078,0x5b5f63,0x6e675c,0x4c5057,0x77715f],wornShoe:[0x7c756b,0x6a6259,0x57524c,0x8d877c],
 sport:[0x1f2226,0xe9ebe9,0x4a7393,0xb5534a,0x4f8a80,0xe3a02f,0x6d6a78,0xe07fa0],scarf:[0x23262c,0x6b4c5b,0xb7a690,0x3c5a66,0x7d8b78,0xd8cdbd],cap:[0x23262c,0x2d3a52,0x8d3b34,0xd8d2c2,0x4e5f4c]}
const linear=v=>(v/255)**2.2
function skin(group,made){ // what turns the skin a body was made with into one of the group's
 let [a,b,c]=SKIN[group],k=(Math.random()+Math.random()+Math.random())/1.5-1
 let to=b.map((v,i)=>k<0?v+(v-a[i])*k:v+(c[i]-v)*k);return new T.Color(...to.map((v,i)=>linear(v)/linear(made[i])))}
// Bodies in worn clothes, from city/worn-data.js, which tools/people makes. In folk they are number 40 and up
const OWN=40;let old=[]
async function bodies(unpack){
 let pack=CITY.worn;if(!pack)return
 await unpack(pack,OWN);old=pack.meta.map((m,i)=>({look:OWN+i,woman:m.g==='f',...m}));CITY.worn=null
 for(let list of [people,indoors])for(let h of list)if(h.poor&&ours(h))wear(h,h)}
// h becomes that person: body, skin, hair and clothes. Everything else about h stays as it is. p.worn: in one of those bodies
// for certain, as robbers and carjackers are, and otherwise four out of five poor people
function wear(h,p){
 let {why,group,poor=false,woman=false}=p,own=poor&&(p.worn||Math.random()<.8)?old.filter(b=>b.woman===woman&&(b.works?why==='works'&&group<2:b.group===group)):[]
 h.why=why;h.group=group;h.poor=poor;h.woman=woman;h.body=null
 let hair=()=>new T.Color(any(FAIR[h.look]||HAIR[group])),white=new T.Color(1,1,1)
 if(own.length){ // the cloth of these is worn already
  let b=any(own),[top,bottom,shoe,hat]=b.dyes,suit=any(top);h.look=b.look;h.girth=between(.84,1)
  h.dye=[skin(group,b.skin),new T.Color(suit),new T.Color(b.works?suit:any(bottom)),new T.Color(any(shoe)),hair(),white,new T.Color(any(hat))]
 }else{
  let kind=poor?'worn':why==='works'?'work':'',from=k=>new T.Color(any(WEAR[kind?kind+k[0].toUpperCase()+k.slice(1):k]));h.look=any((h.run?RUNS:BODY)[group][woman?1:0]);h.girth=undefined
  let sport=!poor&&(h.run||h.look===7)
  h.dye=[skin(group,MADE[h.look]),sport?new T.Color(any(WEAR.sport)):from('top'),sport&&h.look===7?new T.Color(0x25272b):from('bottom'),from('shoe'),hair(),white,new T.Color(any(WEAR[h.look===4?'cap':'scarf']))]}
 h.gait=between(.94,1.06);h.arms=between(.75,1.25);h.stoop=between(0,.03)+(h.look===5?.04:0)+(poor?.015:0)
 h.nature=h.style=h.grit=h.rolled=h.saw=undefined;return h}

// ---------------------------------------------------------------- everybody
const SHIFT=2.5 // hours until somebody else walks there
// Those who are here for a reason of their own keep the looks they were given
const ours=h=>h.why&&!h.brawl&&!h.rag&&!h.hit&&!h.manner&&!h.fare&&!h.tough&&!h.guard&&!h.crew&&!h.jacker&&!h.robber&&!h.up
function dress(h){outNow(h);wear(h,person_(h.homeX,h.homeZ,h.habits,hour,h.run));h.since=hour;return h}
// Before anybody has seen them, and then a few at a time where the player can't see it. hidden(x,z) says where that is
let turn=0
function change(hidden,jump){
 for(let list of [people,indoors])for(let h of jump?list:list.slice(turn%list.length,turn%list.length+40)){
  let past=Math.abs(hour-(h.since??-99));if(Math.min(past,24-past)>SHIFT&&ours(h)&&(jump||list===indoors||hidden(h.x,h.z,126))){dress(h);if(list===people)pose(h)}}
 turn+=40}
// index.html sets out the first people before it knows this file
function all(){for(let list of [people,indoors])for(let h of list)if(!h.why&&!h.tough&&!h.guard&&!h.crew&&!h.manner){dress(h);pose(h)}}
return {numbers:{GROUPS,AREA,ELSE,POOR,NEED,WORK,OFFICE,OUT,WHY,PLACE,WORN,WOMEN,DRIVE},at,person:person_,poor,robber:h=>wear(h,poor({worn:true})),wear,dress,change,all,ours,bodies}})()
CITY.who.all()
