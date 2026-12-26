// Does every drivable road have traffic? Fails when there is a stretch of road that no car ever drives on.
//
//   node tools/check_traffic.js [--at x,z,radius]
//
// city/traffic.js makes the lanes from the street tables, so a new area has cars by itself. What can go wrong is a
// street that doesn't join up with the others, or one that something blocks. Left out here are alleys too narrow for two
// cars, places where a car can't pass (under the bank of a raised road), and pieces shorter than LEAST metres.
//
// It also names roads that run on for ALONE metres with hardly another street within BESIDE metres of them and still have
// the traffic of a town. Scenic roads and mountain passes should have a car only now and then: add those to SCENIC in
// city/traffic.js. This is only a hint and never fails, because some such roads are busy in real life.
const path = require('path')
const { chromium } = require('playwright')
const LEAST = 100, ALONE = 1000, BESIDE = 100, TOWN = 400 // TOWN: metres from one car to the next, at the busiest time
// Three ramps at Hospital Bend and a ring of road at UCT that meet no road going the same way in the tables, by where they start
const KNOWN = [[7571, 3370], [7382, 3078], [7516, 3286], [7033, 4907]]

;(async () => {
 const at = process.argv.includes('--at') ? process.argv[process.argv.indexOf('--at') + 1].split(',').map(Number) : null
 const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] })
 const page = await browser.newPage({ viewport: { width: 320, height: 200 } })
 page.on('pageerror', e => { console.log('error on the page:', e.message); process.exitCode = 1 })
 await page.goto('file://' + path.resolve(__dirname, '../index.html'), { timeout: 180000 })
 await page.waitForFunction(() => typeof CITY !== 'undefined' && CITY.playable && CITY.traffic, null, { timeout: 180000, polling: 500 })
 const { total, bare, alone } = await page.evaluate(([at, LEAST, ALONE, BESIDE, TOWN]) => {
  const near = bucket(20), { lanes, shut, narrow } = CITY.traffic
  for (const e of new Set(lanes.map(l => l.e))) for (let i = 1; i < e.p.length; i++) {
   const [a, b] = [e.p[i - 1], e.p[i]], n = Math.ceil(hypot(b[0] - a[0], b[1] - a[1]) / 5)
   for (let k = 0; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, z = a[1] + (b[1] - a[1]) * k / n; near.add(x - 9, z - 9, x + 9, z + 9, [x, z]) }}
  const driven = (x, z) => near.at(x, z).some(q => hypot(q[0] - x, q[1] - z) < 9)
  const bare = []; let total = 0
  const rows = [...R.map(r => ['index.html', ...r]), ...CITY.areas.flatMap(a => a.R.map(r => [a.name, ...r]))]
  for (const [area, name, w, p] of rows) {
   if (w < narrow) continue
   let run = null
   const end = () => { if (run && run.length >= LEAST && (!at || hypot(run.x - at[0], run.z - at[1]) < at[2])) bare.push(run); run = null }
   for (let i = 1; i < p.length; i++) {
    const [a, b] = [p[i - 1], p[i]], l = hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l / 5)
    for (let k = 0; k < n; k++) {
     const x = a[0] + (b[0] - a[0]) * (k + .5) / n, z = a[1] + (b[1] - a[1]) * (k + .5) / n
     if (!inside(x, z, perimeter) && !CITY.has(x, z)) { end(); continue }
     total += l / n
     if (shut(x, z) || driven(x, z)) { end(); continue }
     run ??= { area, name, w, x: Math.round(x), z: Math.round(z), length: 0 }; run.length += l / n }}
   end() }
  // how much of a stretch has no street of another name beside it
  const first = new Map(), beside = bucket(100), alone = []
  for (const l of lanes) if (!first.has(l.e)) first.set(l.e, l)
  for (const [e, l] of first) for (let i = 1; i < e.p.length; i++) {
   const [[X, Z], [u, v]] = [e.p[i - 1], e.p[i]], m = BESIDE
   beside.add(Math.min(X, u) - m, Math.min(Z, v) - m, Math.max(X, u) + m, Math.max(Z, v) + m, { X, Z, u, v, l }) }
  const lonely = (e, l) => {
   let all = 0, free = 0
   each(e.p, (x, z) => { all++
    if (!beside.at(x, z).some(({ X, Z, u, v, l: o }) => {
     if (o.e === e || o.name === l.name) return false
     const t = clamp(((x - X) * (u - X) + (z - Z) * (v - Z)) / ((u - X) ** 2 + (v - Z) ** 2 || 1), 0, 1)
     return hypot(X + t * (u - X) - x, Z + t * (v - Z) - z) < BESIDE })) free++ }, 20)
   return free > all * .6 }
  let run = null
  const end = () => { if (run && run.length >= ALONE && (!at || hypot(run.x - at[0], run.z - at[1]) < at[2])) alone.push(run); run = null }
  for (const [e, l] of first) { // the stretches of a street follow each other in the table
   if (run && run.o !== e.o) end()
   if (e.length < 40) continue
   if (e.way || e.o.deck || l.spacing >= TOWN || !lonely(e, l)) { end(); continue }
   run ??= { o: e.o, name: l.name, spacing: l.spacing, x: Math.round(e.p[0][0]), z: Math.round(e.p[0][1]), length: 0 }; run.length += e.length }
  end()
  return { total, bare, alone: alone.map(({ o, ...rest }) => rest) }
 }, [at, LEAST, ALONE, BESIDE, TOWN])
 await browser.close()
 const fresh = bare.filter(b => !KNOWN.some(([x, z]) => Math.hypot(x - b.x, z - b.z) < 30)).sort((a, b) => b.length - a.length)
 for (const b of fresh) console.log(`no traffic: ${b.name || 'a road without a name'} in ${b.area}, ${b.w} m wide, ${Math.round(b.length)} m from ${b.x},${b.z}`)
 console.log(`${(total / 1000).toFixed(0)} km of road, ${fresh.length} stretches without traffic, ${bare.length - fresh.length} known ones`)
 for (const r of alone) console.log(`hint: ${r.name || 'a road without a name'} runs alone for ${(r.length / 1000).toFixed(1)} km from ${r.x},${r.z}, with a car every ${r.spacing} m. If it is a quiet road in real life, add it to SCENIC in city/traffic.js`)
 if (fresh.length) process.exitCode = 1
})()
