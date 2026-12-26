# Lines on the road

For whoever adds or changes a street. `city/lanes.js` paints the lines of every street by these rules, so a new street needs none of its own. Paint by hand only
where the real street differs, and then by the same rules. The beach road in Camps Bay (`city/camps-bay-road.js`) is the example of a street done by hand.

## The sizes

One kind of line looks the same everywhere. All in metres.

| Line | Width | Length and gap | Colour |
| --- | --- | --- | --- |
| Middle of a two-way street of 10 m or more | .11 | unbroken | white |
| Middle of a smaller street that has a line | .11 | 3 long, one every 9 | white |
| Between two lanes the same way | .11 | 1.5 long, one every 4.5; unbroken for the last 27 before a stop line | white |
| Stop line | .3 | across the lanes of those who stop, not the whole road | white |
| Crossing at traffic lights | .12 | two lines 2.6 apart, from kerb to kerb | white |
| Zebra | .6 | stripes 2.6 long, one every 1.2, from kerb to kerb | white |
| Edge of the road | .1 to .12 | unbroken | yellow |
| Arrows | | `CITY.drawArrows`, or `data.arrows` in a square. Never put together from strokes | yellow at the stop line, white further back |

## The rules

1. **Every wide two-way street has one middle line,** and it runs from junction to junction. It never stops on the open road, also not where a part made by hand
   begins or ends, and a yellow line at the kerb doesn't replace it.
2. **Lines follow the kerbs.** Where the road bends, narrows or gets another lane they bend with it. They don't jump sideways, and no lane is narrower than 2.45 m.
3. **Nothing is painted twice.** One middle line, one stop line, one STOP and one crossing in a place. A street made by hand takes away what the rule has there, also
   in the next square and in the other area where two of them share the street.
4. **A crossing goes from kerb to kerb,** over both halves of a road. The map often has it on one half only. A zebra ends at an island if there is one. One that
   can reach no kerb, in the middle of a wide junction, is left out.
5. **From the junction outwards:** the crossing, then the stop line 1.2 m or more behind it, then STOP or the arrows. Nothing stands on anything else.
6. **Lane lines stop at crossings, stop lines and junctions,** and don't show between the two lines of a crossing.
7. **A stop line covers only the lanes of those who stop,** from the left kerb to the middle line, and there is a junction, a crossing or a traffic light ahead.
   There is none in a traffic circle, unless it has lights.
8. **Arrows match the lanes,** one in the middle of each, and point only where that lane can go.
9. **Where a slip road joins a freeway, one yellow line goes on,** the outer one. The other one ends where the two share their tar, and so do the dashes of the slip road.
10. **Paint lies on tar,** never on a pavement, an island or grass.

## How to paint by hand

* A mark is `[x, z, heading, length, width, colour, 1]` in `data.marks`. The 1 says that it was placed by hand. The rule then leaves out its own lines within
  3.6 m of it, and joins its middle line to the end of yours.
* If the street has a stop line and STOP of its own, put the place in `CITY.ownStops`, or set `painted: true` on the stop if only the sign is to stay.
* A square can't see the paint of the next one. If a street made by hand runs over the edge of a square and lines come double there, add its name to `MEASURED`
  and `ARROWED` in `city/lanes.js`.

## Afterwards

Run `node tools/check_lines.js --at x,z,radius`. It finds what breaks these rules. Then look at the street from straight above and from the driver's seat.
