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
 ['claremont','Claremont','Main Road',7375,6860]])CITY.suburb(...p)
// Landmarks: small dots for directions only. Streets need no line, because the map's search finds them all.
for(let p of [
 ['parade','City Hall','Darling Street',3640,1010],
 ['campsbaybeach','Camps Bay Beach','Victoria Road',-690,4040],
 ['nek','Kloof Nek','Kloof Nek Road',1250,2380],
 ['mall','Victoria Wharf mall','Breakwater Boulevard',3166,-1416],
 ['mocaa','Silo District','South Arm Road',3560,-880],
 ['canal','Yacht basin','West Quay Road',3290,-700],
 ['uct','University of Cape Town','University Avenue',7058,4550],
 ['rhodes','Rhodes Memorial','Rhodes Memorial',6856,4090],
 ['stpauls',"St Paul's Church",'Church Street',7797,5050],
 ['fountain','Rondebosch Fountain','Belmont Road',7872,5046],
 ['cricket','Newlands cricket ground','Campground Road',7850,6470],
 ['rugby','Newlands Stadium','Boundary Road',7600,6120]])CITY.place(...p)
// Where a new game can begin, by the names on the map: each time another one, until all have had their turn.
// Leave a single name to begin there every time. Lion's Head is not here, because it starts on foot.
CITY.starts=['Sea Point','Green Point','Mouille Point',...CITY.places.filter(p=>p.suburb).map(p=>p.name)]
