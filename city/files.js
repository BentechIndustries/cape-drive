// The files of the game in the order they load, one on each line, by their names without city/ and .js. To add one, write its
// name on a line of its own, where it has to load. That is all: index.html stays as it is.
//
//   houtbay-land                                     a file
//   near 6600 6800 7100 7160: vineyard oval          files that only build or change what lies between these two corners, west
//                                                    and north first. A computer runs them right there, an iPhone or iPad
//                                                    when somebody comes near: see CITY.part in city/start.js
//
// Nearly every change adds a line, often several people at the same time. .gitattributes tells git to keep the lines of both
// sides when it joins two branches, so nobody has to do that by hand. A file that stands here twice after that loads once.
CITY.files={
// Before the page's own code: the tables, and what the page builds the world with.
first:`
// the streets of each area. A new one goes last here, so that the streets of the others keep their numbers
bowl
camps
bantry
waterfront
seal-landing
port
woodstock
south
claremont
rhodes
newlands-ground
bakoven
llandudno
victoria
newlands-cricket
railway
signal
kirstenbosch
constantia
// streets and homes built by hand, and what plots, walls and pavements are made with
spencer-road
plots
walls
pavement
finsbury
strathmore
homes-data
homes
homes-open
south-landmarks
victoria-wharf
foreshore
landmarks
castle
tree-sites
street-trees
trail
// the ground and the coast. The ground of a new area goes after the last one
land
island
edge
map-view
bakoven-land
llandudno-land
victoria-land
kirstenbosch-land
constantia-land
ground
// names, places, shops and how the buildings of the tables look
rails
newlands-rugby
station
parade
rivers
places
suburbs
shops
uses
storeys
fronts
bowl-fronts
fuel
annandale
stadium
quays
bokaap
camps-bay
rondebosch
rondebosch-main
claremont-blocks
claremont-main
vineyard-road
// what drives and where it stops
taxis
myciti-stops
myciti
stops-data
stops
`,
// After it, when the world stands. Here a file can use everything in index.html.
then:`
// the ground and the city as the player comes near
distance
terrain
mountain
skyline
freeway
city
lions-head
near 3700 480 8460 8190: rail-fences-data rail-buildings-data rail-buildings trains rail-fences
// places built by hand. A big landmark needs a line with "near"
water
paradise-park
thibault-bridge
near 2600 700 3500 1800: garden-ground garden parliament garden-statues
newlands-avenue
near 6600 6800 7100 7160: vineyard
near 3300 7200 6900 9100: kirstenbosch-garden kirstenbosch-gate bishopscourt
constantia-streets
near 5350 9400 6450 14350: constantia-m3
near 1700 10800 5200 14700: vineyards-data vineyards
near 2900 12450 3450 13100: groot-constantia
near 5250 10500 6250 12700: constantia-village
bowl-towers
camps-beach
atlantic
uct
// fences, directions, the harbour, the edge of the map, statues and murals
site-fences-data
site-fences
gps
harbour-data
harbour-map
near 2560 -2700 8200 660: harbour seals
near 3400 -960 3580 -750: silo
map-edge
statues
murals
// the car and its sounds, and the player on foot
cockpit
skid-data
car-sounds
splash-data
splash
footsteps-data
footsteps
flow
combat
climbers
bodies
// what the player can do, and the people who mind
paragliding
banner-plane
wingsuit
residents
patrol
armed
response
witnesses
police
doors
riders
hustle
knock-data
knock
crash
carjack
bailout
garage
seated
passenger
tempers
bystanders
mugging
mall-guards
interior
stadium-guards
entrances
chasers
parkour
car-guards
mall
cavendish-inside
cavendish
warehouse
// the start screen, the buttons of a phone and the pause menu. These stay last
aerial
chooser
touch
pause
`}
