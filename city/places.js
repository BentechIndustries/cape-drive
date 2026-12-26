// Spots in the wider city for the map. Kept apart from start.js because the street tables have to be loaded first.
// Each is an id, a name, the street to stand on and a point near it.
// Suburbs are where fast travel goes. A new area gets one line here for each suburb, and no more. Sea Point, Green Point,
// Mouille Point and Lion's Head are in atlasPins in index.html.
for(let p of [
 ['waterfront','V&A Waterfront','Breakwater Boulevard',3150,-1300],
 ['waterkant','De Waterkant','Napier Street',2884,-36],
 ['bokaap','Bo-Kaap','Wale Street',2740,500],
 ['cbd','City Centre','Adderley Street',3557,610],
 ['foreshore','Foreshore','Heerengracht Street',3963,215],
 ['districtsix','District Six','Tennant Street',4094,1496],
 ['gardens','Gardens','Kloof Street',2361,1576],
 ['tamboerskloof','Tamboerskloof','Kloof Nek Road',1927,1758],
 ['oranjezicht','Oranjezicht','Upper Orange Street',2697,2557],
 ['vredehoek','Vredehoek','Davenport Road',3455,2763],
 ['signalhill','Signal Hill','Signal Hill Drive',1660,133],
 ['fresnaye','Fresnaye','Avenue Fresnaye',120,1000],
 ['bantry','Bantry Bay','Victoria Road',-830,1340],
 ['clifton','Clifton','Victoria Road',-640,2250],
 ['campsbay','Camps Bay','Victoria Road',-640,3950],
 ['bakoven','Bakoven','Victoria Road',-954,4991],
 ['woodstock','Woodstock','Albert Road',5750,1160],
 ['saltriver','Salt River','Victoria Road',6840,1972],
 ['observatory','Observatory','Lower Main Road',7600,2200],
 ['mowbray','Mowbray','Main Road',8030,3560],
 ['rosebank','Rosebank','Main Road',8039,4223],
 ['rondebosch','Rondebosch','Main Road',7900,5150],
 ['newlands','Newlands','Main Road',7345,6320],
 ['claremont','Claremont','Main Road',7399,7088],
 ['harfield','Harfield Village','2nd Avenue',8010,7620],
 ['kenilworth','Kenilworth','Main Road',7735,8940],
 ['wynberg','Wynberg','Main Road',7752,10080],
 ['plumstead','Plumstead','Main Road',7610,11600],
 ['diepriver','Diep River','Main Road',7420,13330],
 ['kirstenbosch','Kirstenbosch','Rhodes Avenue',4635,8130],
 ['bishopscourt','Bishopscourt','Canterbury Drive',4899,8671],
 ['constantia','Constantia','Constantia Main Road',5214,11638],
 ['houtbay','Hout Bay','Main Road',-2365,13920]])CITY.suburb(...p)
// Landmarks: for directions only. Streets need no line, because the map's search finds them all.
for(let p of [
 ['parade','City Hall','Darling Street',3640,1010],
 ['campsbaybeach','Camps Bay Beach','Victoria Road',-690,4040],
 ['nek','Kloof Nek','Kloof Nek Road',1250,2380],
 ['constantianek','Constantia Nek','Rhodes Drive',2010,10560],
 ['mall','Victoria Wharf mall','Breakwater Boulevard',3166,-1416],
 ['mocaa','Silo District','South Arm Road',3560,-880],
 ['canal','Yacht basin','West Quay Road',3290,-700],
 ['uct','University of Cape Town','University Avenue',7058,4550],
 ['rhodes','Rhodes Memorial','Rhodes Memorial',6856,4090],
 ['stpauls',"St Paul's Church",'Church Street',7797,5050],
 ['fountain','Rondebosch Fountain','Belmont Road',7872,5046],
 ['cricket','Newlands cricket ground','Campground Road',7850,6470],
 ['rugby','Newlands Stadium','Boundary Road',7600,6120],
 ['vineyard','Vineyard Hotel','Colinton Road',6830,6995],
 ['arderne','Arderne Gardens','Main Road',7514,7845],
 ['racecourse','Kenilworth Racecourse','Rosmead Avenue',8640,9100],
 ['village','Wynberg Village','Wolfe Street',7200,10020],
 ['maynardville','Maynardville Park','Church Street',7450,9792],
 ['houtbayharbour','Hout Bay Harbour','Harbour Road',-3440,14690],
 ['chapmans',"Chapman's Peak Drive","Chapman's Peak Drive",-1290,16150]])CITY.place(...p)
// Where a new game can begin, by the names on the map: each time another one, until all have had their turn.
// Leave a single name to begin there every time. Lion's Head is not here, because it starts on foot.
// Kirstenbosch, Bishopscourt and Constantia are not in the pictures of the start screen yet.
CITY.starts=['Sea Point','Green Point','Mouille Point',...CITY.places.filter(p=>p.suburb&&!['kirstenbosch','bishopscourt','constantia'].includes(p.id)).map(p=>p.name)]
// More landmarks, right where they stand. Those of the harbour, the Company's Garden and Kirstenbosch are here and not in the
// files that draw them, because an iPhone only fetches those files when somebody comes near, see CITY.part in start.js.
CITY.sights=[[3186,989,"St George's Cathedral"],[3942,1087,'Castle of Good Hope'],[2772,1419,'South African Museum'],[3017,-890,'Two Oceans Aquarium'],
 [2978.2,1207.1,"Company's Garden"],[3207.9,1086.8,'Parliament'],[2980.1,1447.1,'National Gallery'],
 [3433.8,-1056,'Clock Tower'],[3456.5,-1077.3,'Seal Landing'],[3521.6,-843.3,'Zeitz MOCAA'],[3179,-1485,'The Cape Wheel'],[3328,-1099,'Table Mountain frame'],[3206,-1187,'Time Ball Tower'],[5626,296,'Sturrock Dry Dock'],
 [4512,8155,'Kirstenbosch Gardens'],[4160,8186,'Boomslang Tree Canopy Walkway'],[6530,8595,'Edinburgh Drive footbridge'],
 [3126,12767,'Groot Constantia'],[5490,11720,'Constantia Village'],[5555,12580,'Constantia Emporium'],[6035,10717,'Alphen'],
 [-4960,11910,'Sandy Bay Beach'],[-6064,12670,'Rocket House'],[-7079,13431,'Wreck of the BOS 400'],[-5950,13474,'Karbonkelberg radar station'],[-6700,12420,'Oudeschip'],[-7150,13640,'Duiker Point'],
 [2590,13610,'Klein Constantia'],[923,15995,"Elephant's Eye"],[167,15362,'Constantiaberg mast']]
CITY.peaks=[[2700,5350,'Table Mountain'],[5150,4560,"Devil's Peak"],[-5303,13007,'Suther Peak'],[-5606,13757,'Karbonkelberg'],[-4358,15914,'The Sentinel'],[-3838,11179,"Little Lion's Head"],[44,15326,'Constantiaberg']] // names of whole mountains

// ---------------------------------------------------------------- what the map on M shows, and from how close
// The whole city is in sight at about .07 pixels a metre in a window and .035 on a phone, and one street fills it at 3.
// A place without room for its name is left out until there is room, so the order here is also the order of importance.
{
 const always=["Lion's Head",'V&A Waterfront',"Company's Garden",'Sea Point','Camps Bay','Cape Town Stadium','Rhodes Memorial','University of Cape Town','Newlands Stadium','City Centre','Bo-Kaap','Castle of Good Hope',
  'Green Point','Clifton','Woodstock','Rondebosch','Newlands','Claremont','Gardens',"St George's Cathedral",'City Hall','Camps Bay Beach','Hout Bay','Newlands cricket ground']
 const nearer=['Hout Bay Harbour',"Chapman's Peak Drive",'Zeitz MOCAA','Two Oceans Aquarium','Parliament','South African Museum','National Gallery','Green Point Lighthouse','Green Point Park','Sea Point Pavilion','Sea Point Promenade','The Cape Wheel','Kloof Nek']
 // never drawn. The search still finds them, and shows the one that was picked
 const never=["Lion's Head summit",'The Rhinosaur','Outdoor Gym','Brokenbath Beach','Milton Road playground','Rocklands playground','Adventure Playground','Lower paragliding launch','Camps Bay landing field','Sea Point landing field','Sturrock Dry Dock','Silo District','Yacht basin']
 const rank=new Map([...always,...nearer].map((n,i)=>[n,i])),big=new Set(always),mid=new Set(nearer),off=new Set(never)
 const glides=pin=>/^fly/.test(pin[3])
 // pixels a metre from which a pin is drawn: small suburbs before statues and whatever is not listed
 CITY.mapFrom=pin=>big.has(pin[2])?0:off.has(pin[2])?Infinity:glides(pin)?.35:pin[5]?.13:mid.has(pin[2])?.2:.7
 CITY.mapFrom.closed=.3 // the signs where roads are closed
 CITY.fame=pin=>rank.get(pin[2])??999
 // a small suburb is only a name, without a dot, and further out only a small dot. It can be picked all the same
 CITY.mapPlain=pin=>!!pin[5]&&!big.has(pin[2])&&!glides(pin)}
