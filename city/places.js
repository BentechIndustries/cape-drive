// Spots in the wider city for the menu and the map. Kept apart from start.js because the street tables have to be loaded first.
for(let p of [['cbd','Adderley Street','Adderley Street',3557,610],['long','Long Street','Long Street',2960,870],['bokaap','Bo-Kaap','Wale Street',2740,500],['parade','City Hall','Darling Street',3640,1010],
 ['kloof','Kloof Street','Kloof Street',2361,1576],['orange','Oranjezicht','Upper Orange Street',2697,2557],['nek','Kloof Nek','Kloof Nek Road',1250,2380],
 ['clifton','Clifton','Victoria Road',-640,2250],['campsbay','Camps Bay beach','Victoria Road',-640,3950],['campsdrive','Camps Bay Drive','Camps Bay Drive',300,3900]])CITY.place(...p)
