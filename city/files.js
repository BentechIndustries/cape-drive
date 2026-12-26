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
// notes what goes wrong from here on
crash-log
// pieces of shader that many materials share
graphics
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
houtbay
tafelberg
newlands-cricket
railway
signal
east
paarden
kirstenbosch
newlandsforest
constantia
kenilworth
wynberg
plumstead
beach
peak
// streets and homes built by hand, and what plots, walls and pavements are made with
spencer-road
plots
stairs
slopes
plants
lay
flights
public-steps
walls
// the walls between neighbouring homes, and where their plots meet
plot-lines
plot-walls
pavement
road-signs
finsbury
villas
strathmore-finish
strathmore-houses
strathmore
lincoln-park
argyle-fairway
van-kamp-meadway
central-drive
the-drive
berkley-sedgemoor
link-crescent
homes-data
homes
homes-open
south-landmarks
mosterts-mill
victoria-wharf
foreshore
hospital
landmarks
castle
tree-sites
street-trees
trail
// the ground and the coast. The ground of a new area goes after the last one
land
rondebosch-ground
uct-junction-ground
lower-church-street-ground
uct-footbridge-ground
stanhope-crossing-ground
slip-roads
baxter-ground
rustenburg-gates
island
table-data
devils-peak-data
back-table-data
karbonkelberg-data
constantiaberg-data
edge
map-view
bakoven-land
llandudno-land
victoria-land
east-land
paarden-land
constantia-land
kirstenbosch-land
kenilworth-land
wynberg-land
plumstead-land
houtbay-land
tafelberg-land
karbonkelberg-land
houtbay-harbour-data
newlandsforest-land
constantiaberg-land
beach-land
peak-land
ground
// names, places, shops and how the buildings of the tables look
rails
paarden-data
newlands-rugby
newlands-rugby-outside
newlands-rugby-kelvin
station
rank
parade
rivers
ponds-data
places
suburbs
shops
uses
storeys
heights
levels
hand-heights
fronts
bowl-fronts
road-kit
kloof
kloof-plots
wale
strand
burg
darling
buitengracht-upper
buitengracht
fuel
annandale
annandale-corner
gardens-church
annandale-around
stadium
quays
bokaap
camps-bay
camps-bay-road
beach-row
newlands-road
camps-bay-corner
camps-bay-drive
victoria-road
rondebosch
rondebosch-main
rondebosch-road
rondebosch-sides
uct-junction
uct-footbridge
riverside-mall
rosendale-road
claremont-blocks
claremont-north
claremont-south
claremont-main
vineyard-road
riverlands
m5-places
kenilworth-centre
paarden-places
goods-yard-tracks
street-kit
wynberg-main
main-road
main-road-kenilworth
kenilworth-station
main-road-wynberg
wynberg-village
main-road-diep-river
main-road-plumstead
wynberg-station
wynberg-mosque-rank
diep-river-stations
plumstead-stations
by-hand
sunclare
dreyer-houses
corwen-street
dreyer-street
stegmann-houses
stegmann-east
stegmann-road
protea-houses
protea-road
cavendish-corner
kingsbury
// kerbs and road lines for all of them, then what drives and where it stops
kerbs
lanes-data
lanes
arrows
// what drives and where it stops
taxis
myciti-stops
myciti
supercar
sixty60
v12
stops-data
stops
// the player's own garage in Sea Point
home-garage-row
// the last word on the ground: hard bumps in the streets taken out
eased
`,
// After it, when the world stands. Here a file can use everything in index.html.
then:`
// what never moves is not worked out again
still
// the ground and the city as the player comes near
distance
terrain
mountain
skyline
islands
freeway
city
worn-data
who
lions-head
underpasses
steurhof-subway
near 3700 -920 8660 13600: rail-fences-data goods-yard-fences rail-buildings-data rail-buildings trains rail-fences
// places built by hand. A big landmark needs a line with "near"
water
ponds
molteno
paradise-park
paradise-road
thibault-bridge
near 2600 700 3500 1800: garden-ground garden parliament garden-statues
newlands-avenue
near 3300 7200 6900 9100: kirstenbosch-garden kirstenbosch-gate bishopscourt
place-kit
near 7780 5360 8060 5580: rouwkoop-churches
near 7800 11330 8330 11660: lidford-road
near 8330 5630 9200 6560: rondebosch-boys
near 9100 3980 9860 7540: milner-road
near 7770 4400 8000 4680: baxter college-of-music
near 7780 4600 8000 4840: rustenburg-junior
newlands-forries
newlands-homes
near 2470 13490 2760 13850: klein-constantia
constantia-streets
near 5350 9400 6450 14350: constantia-m3
near 1700 10800 5200 14700: vineyards-data vineyards
near 2900 12450 3450 13100: groot-constantia
near 1780 10520 2000 10780: constantia-nek
near 4600 10500 6250 12900: constantia-east-kit
near 5250 11450 5750 11900: constantia-village
near 4900 10500 6250 12700: constantia-east
near 3850 11750 4500 12350: high-constantia
near 6560 6800 7100 7290: vineyard feldhausen st-bernards
near 8530 9110 8630 9205: cedar-house
near 8110 9500 8220 9590: cedar-prep
near 8640 8130 9520 9660: racecourse
near 8110 8730 8660 9590: rosmead
genadendal-plan
near 7350 5270 7565 5710: genadendal
bowl-tall
bowl-towers
near 3490 2690 4040 3060: disa-homes disa-park
camps-beach
atlantic
table
paths
devils-peak
newlands-forest
constantiaberg
constantiaberg-forest
back-table
orangekloof-forest
forest
near -7400 10400 -3400 16300: karbonkelberg
cableway
roadside
apostles-steps
fynbos
chapmans-peak
houtbay-homes
houtbay-ways
uct
near 6690 4990 6930 5200: zoo
observatory-pool
// fences, directions, the harbour, the edge of the map, statues and murals
seafront-data
muizenberg-huts
seafront
site-fences-data
kenilworth-centre-fence
site-fences
gps
harbour-data
harbour-map
wharf
near 2560 -2700 8200 660: harbour seals
near 3400 -960 3580 -750: silo
map-edge
near -4000 12500 -2000 16000: houtbay-harbour houtbay-places houtbay-village houtbay-beach houtbay-road
near 7900 220 8700 1300: goods-yard
statues
murals
// the car and its sounds, and the player on foot
hero-look-data
hero-look
cockpit
skid-data
mix
car-sounds
places-sound
traffic-sounds
splash-data
splash
footsteps-data
footsteps
flow
limbs
airs
boxing
ragdoll
combat
weapons
batons
climbers
climbing
ladders
bodies
// what the player can do, and the people who mind
paragliding
banner-plane
wingsuit
residents
patrol
gunfire-data
cough-data
pistol
gunfire
firearm
knives
spray
armed
response
witnesses
police
stars
doors
own-doors
riders
hustle
knock-data
knock
crash
carjack
bailout
breakin
bike-ride
garage
home-garage
boarding
seated
passenger
headlights
rank-life
rank-people
tempers
bystanders
danger-data
danger
mall-guards
interior
stadium-guards
entrances
chasers
near 4180 1085 4500 1255: rough-data rough
parkour
car-guards
sixty60-life
strollers
genadendal-guards
mall
cavendish-inside
cavendish
cavendish-west
warwick-street
corwen-west
clareinch
warehouse
baboon-data
baboon-body
baboon-moves
baboons
// the start screen, the buttons of a phone and the pause menu. These stay last
aerial
map-photo
chooser
touch
pause
`}
