// Spots in the wider city for the map. Kept apart from start.js because the street tables have to be loaded first.
for(let p of [['cbd','Adderley Street','Adderley Street',3557,610],['long','Long Street','Long Street',2960,870],['bokaap','Bo-Kaap','Wale Street',2740,500],['parade','City Hall','Darling Street',3640,1010],
 ['kloof','Kloof Street','Kloof Street',2361,1576],['orange','Oranjezicht','Upper Orange Street',2697,2557],['nek','Kloof Nek','Kloof Nek Road',1250,2380],
 ['fresnaye','Fresnaye','Avenue Fresnaye',120,1000],['bantry','Bantry Bay','Victoria Road',-830,1340],
 ['clifton','Clifton','Victoria Road',-640,2250],['campsbay','Camps Bay beach','Victoria Road',-640,3950],['campsdrive','Camps Bay Drive','Camps Bay Drive',300,3900]])CITY.place(...p)
// and in the Waterfront
for(let p of [['portswood','Portswood Road','Portswood Road',3080,-1215],['breakwater','V&A Waterfront','Breakwater Lane',3150,-1300],['mall','Victoria Wharf mall','Breakwater Lane',3166,-1416],['mocaa','Silo District','South Arm Road',3560,-880],['canal','Yacht basin','West Quay Road',3290,-700]])CITY.place(...p)
// and east along the old Main Road
for(let p of [['woodstock','Woodstock','Albert Road',5750,1160],['saltriver','Salt River','Victoria Road',6500,1720],['observatory','Observatory','Lower Main Road',7600,2200]])CITY.place(...p)
// and at the end of the road over Signal Hill
CITY.place('lookout','Signal Hill lookout','Signal Hill Drive',1660,133)
// and south along the Main Road
for(let p of [['mowbray','Mowbray','Main Road',8030,3560],['rondebosch','Rondebosch','Main Road',7900,5150],['uct','University of Cape Town','University Avenue',7058,4550],['rhodes','Rhodes Memorial','Rhodes Memorial',6856,4090],
 ['newlands','Newlands','Dean Street',7300,6150],['cricket','Newlands cricket ground','Campground Road',7850,6470],['rugby','Newlands Stadium','Boundary Road',7600,6120],['finsbury','Finsbury Avenue','Finsbury Avenue',6300,6700]])CITY.place(...p)
