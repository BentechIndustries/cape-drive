// The pictures of the city from above that the start screen and the map on M show, taken in the game itself. Run it again
// whenever an area is added or has changed much (needs Playwright with Chromium):
//   node tools/aerial.js                    everything, about 15 minutes
//   node tools/aerial.js --new              only the areas that are newer than the pictures
//   node tools/aerial.js --at x,z,radius    those, and a place that has changed. Can be given more than once
//
// It flies over the whole map in tiles, waits at each one until the game has built everything there, and looks straight
// down. It writes the pictures to city/aerial/ and where they lie to city/aerial.js, so nothing else has to change:
//   city.webp       the whole island, 10 m a pixel
//   sharp.webp      the part with the suburbs one can start in, about 4 m a pixel, for computers
//   <suburb>.webp   700 m round each start, 1.5 m a pixel
//   mid/, fine/     for the map on M, cut into squares that are fetched as they come into sight: all of the land at 4.5 m
//                   a pixel, and wherever one can walk or drive at 1.5 m. Each has a rim of one more pixel all round
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path')
const root = path.join(__dirname, '..'), out = root + '/city/aerial'
const BOX = [-9600, -8000, 13400, 17000], SCALE = 10 // the whole picture in game metres (west, north, east, south), and metres a pixel
const TILE = 800, OPEN = 3200, NEAR = 700 // flying tiles over the city and over open country, half the width of a close-up
const WORKERS = 2, LAPS = 25 // copies of the game at once, and after how many tiles each starts afresh: it keeps what it has built, and three of them ran out of 16 GB
const PIXELS = 768, LEVELS = [['mid', 4.5], ['fine', 1.5]] // the squares of the map on M, and metres a pixel
const args = process.argv.slice(2), places = args.flatMap((a, i) => a === '--at' ? [args[i + 1].split(',').map(Number)] : [])
const some = args.includes('--new') || places.length > 0 // the rest stays as it is in the pictures there are
const types = { '.js': 'text/javascript', '.html': 'text/html' }
const server = http.createServer((q, r) => {
  let f = path.join(root, decodeURI(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d) })
}).listen(0)

async function open(browser) {
  const page = await browser.newPage({ viewport: { width: 320, height: 180 } }); page.setDefaultTimeout(0)
  page.on('pageerror', e => console.error('in the game:', e.message))
  await page.addInitScript(() => localStorage.setItem('cape-drive-graphics', 'low'))
  await page.goto(`http://localhost:${server.address().port}/`, { waitUntil: 'commit' })
  await page.waitForFunction(() => typeof CITY !== 'undefined' && document.body && !document.body.classList.contains('loading'), null, { polling: 200 })
  await page.evaluate(() => {
    window.requestAnimationFrame = () => 0; CITY.chooser.leave() // the game stands still from here on
    quality = 'high'; rig.visible = false; S.fog = null; sky9.visible = false; ambientLight.intensity *= 1.5 // shadows are not as black from up here
     renderer.setPixelRatio(1)
    const cam9 = new T.OrthographicCamera(-1, 1, 1, -1, 1, 6000), wait = ms => new Promise(r => setTimeout(r, ms)); cam9.up.set(0, 0, -1)
    window.photo = async (x, z, half, pixels, city) => {
      pos.x = x; pos.z = z
      // the squares are fetched and built in steps, so it has to stay calm for a while
      for (let calm = 0, end = performance.now() + 12e4; city && calm < 8 && performance.now() < end;) {
        CITY.hurry(); CITY.step(x, z, .5); calm = CITY.ready(x, z) && !CITY.status().jobs ? calm + 1 : 0; await wait(calm ? 30 : 2) }
      townUniform.clockT.value = 20 // the same waves in every tile
      CITY.wideShadow(-9e5, -9e5); sunFollows(x, z); cullSectors(x, z)
      // the sharp shadows only reach some way round the player: out of sight with them
      sun.target.position.set(9e4, 0, 9e4); sun.position.copy(sun.target.position).addScaledVector(sunDir, 150); sun.target.updateMatrixWorld(); sun.updateMatrixWorld()
      Object.assign(cam9, { left: -half, right: half, top: half, bottom: -half }); cam9.updateProjectionMatrix(); cam9.position.set(x, 3000, z); cam9.lookAt(x, 0, z); cam9.updateMatrixWorld()
      renderer.setSize(pixels, pixels, false); renderer.setRenderTarget(null); renderer.toneMapping = T.ACESFilmicToneMapping; renderer.render(S, cam9)
      return renderer.domElement.toDataURL('image/jpeg', .95) } })
  return page }

;(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
  const pages = [await open(browser)]
  const { old, starts, squares, core, cut } = await pages[0].evaluate(({ levels, pixels, box }) => ({
    old: CITY.aerial,
    starts: CITY.starts.flatMap(name => { let s = startIn(name); return s ? [{ name, x: s.x, z: s.z }] : [] }),
    squares: CITY.areas.flatMap(a => a.tiles.map(([i, j]) => [i * 500 + 250, j * 500 + 250])),
    core: perimeter.reduce((b, [x, z]) => [Math.min(b[0], x), Math.min(b[1], z), Math.max(b[2], x), Math.max(b[3], z)], [1e9, 1e9, -1e9, -1e9]),
    // which squares of the map have land on them, or ground to walk on
    cut: levels.map(([name, scale]) => {
      const size = scale * pixels, found = [], sides = 32, hit = name === 'fine' ? (x, z) => inside(x, z, perimeter) : (x, z) => CITY.coast.some(p => inside(x, z, p))
      for (let i = Math.floor(box[0] / size); i * size < box[2]; i++) for (let j = Math.floor(box[1] / size); j * size < box[3]; j++) {
        let yes = false
        for (let a = 0; a <= sides && !yes; a++) for (let b = 0; b <= sides && !yes; b++) yes = hit((i + a / sides) * size, (j + b / sides) * size)
        if (yes) found.push([i, j]) }
      return found }) }), { levels: LEVELS, pixels: PIXELS, box: BOX })
  while (pages.length < WORKERS) pages.push(await open(browser))

  const xs = starts.map(s => s.x), zs = starts.map(s => s.z)
  const wide = [Math.min(...xs) - 1500, Math.min(...zs) - 1800, Math.max(...xs) + 1500, Math.max(...zs) + 1800].map(v => Math.round(v / 100) * 100)
  const fine = Math.max(4, Math.sqrt((wide[2] - wide[0]) * (wide[3] - wide[1]) / 9e6)) // nine million pixels at most, for the graphics card's sake
  const sheets = [
    { file: 'city', box: BOX, scale: SCALE, quality: .82 }, { file: 'sharp', box: wide, scale: fine, quality: .78 },
    ...starts.map(({ name, x, z }) => { x = Math.round(x - NEAR); z = Math.round(z - NEAR); return { near: name, file: name.toLowerCase().replace('&', '').replaceAll(' ', '-'), box: [x, z, x + 2 * NEAR, z + 2 * NEAR], scale: 1.5, quality: .78 } }),
    ...LEVELS.flatMap(([name, scale], n) => cut[n].map(([i, j]) => { const m = scale * PIXELS; return { level: name, file: `${name}/${i}_${j}`, box: [i * m - scale, j * m - scale, (i + 1) * m + scale, (j + 1) * m + scale], scale, quality: .74 } }))]
  for (const s of sheets) s.size = [Math.round((s.box[2] - s.box[0]) / s.scale), Math.round((s.box[3] - s.box[1]) / s.scale)]

  // the tiles: small ones wherever there is a city to build, in strips from north to south so that most of it is there already
  const near = (x, z, r) => squares.some(([u, v]) => Math.abs(u - x) < r + 250 && Math.abs(v - z) < r + 250) || x > core[0] - r && x < core[2] + r && z > core[1] - r && z < core[3] + r
  const jobs = []
  for (let x = BOX[0]; x < BOX[2]; x += OPEN) for (let z = BOX[1]; z < BOX[3]; z += OPEN)
    if (!near(x + OPEN / 2, z + OPEN / 2, OPEN / 2 + 100)) jobs.push([x, z, OPEN, false])
    else for (let a = 0; a < OPEN; a += TILE) for (let b = 0; b < OPEN; b += TILE) jobs.push([x + a, z + b, TILE, near(x + a + TILE / 2, z + b + TILE / 2, TILE / 2 + 100)])
  jobs.sort((p, q) => p[0] - q[0] || p[1] - q[1])

  // what there is already, and what of it can stay
  const meets = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1], tile = ([x, z, size]) => [x, z, x + size, z + size]
  const before = !some ? [] : [['city', old.city[0], SCALE], ...LEVELS.flatMap(([name, scale]) => old.levels[name][2].split(' ').map(q => {
    const m = scale * PIXELS, [i, j] = q.split('_'); return [`${name}/${q}`, [i * m - scale, j * m - scale, i * m + m + scale, j * m + m + scale], scale] })),
    ['sharp', old.sharp[0], 0], ...Object.values(old.near).map(([file, box]) => [file, box, 0])] // 0: no source for others
  const kept = s => before.some(([file, box]) => file === s.file && box.every((v, n) => Math.abs(v - s.box[n]) < .01))
  const later = squares.filter(([x, z]) => !old.built.split(' ').includes((x - 250) / 500 + '_' + (z - 250) / 500)).map(([x, z]) => [x - 350, z - 350, x + 350, z + 350])
  const gaps = sheets.filter(s => s.scale < 2 && !kept(s)).map(s => s.box)
  const flights = !some ? jobs : jobs.filter(j => { const b = tile(j)
    return [...later, ...gaps].some(q => meets(b, q)) || places.some(([x, z, r]) => Math.hypot(Math.max(b[0] - x, 0, x - b[2]), Math.max(b[1] - z, 0, z - b[3])) < r) })
  const fresh = sheets.filter(s => !some || !kept(s) || flights.some(j => meets(tile(j), s.box)))

  const table = await browser.newPage(); table.setDefaultTimeout(0)
  await table.evaluate(sheets => { window.sheets = sheets.map(s => { let c = document.createElement('canvas'); [c.width, c.height] = s.size; let g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; return { ...s, c, g } })
    window.lay = async (url, [x, z, x1, z1], only) => { let img = new Image; img.src = url; await img.decode()
      for (let { file, box, scale, g } of window.sheets) { if (x >= box[2] || z >= box[3] || x1 <= box[0] || z1 <= box[1] || only && !only.includes(file)) continue
        // on whole pixels, so that no seam shows between two tiles
        let at = (v, o) => Math.round((v - o) / scale), u = at(x, box[0]), v = at(z, box[1]); g.drawImage(img, u, v, at(x1, box[0]) - u, at(z1, box[1]) - v) } } }, fresh)
  // a picture that is only changed in part starts as it was, and one that lies elsewhere now is put together from the others
  for (const [file, box, scale] of before) {
    const only = fresh.filter(s => meets(box, s.box) && (kept(s) ? s.file === file : scale && (scale > 2 || s.scale < 2))).map(s => s.file)
    if (only.length) await table.evaluate(a => lay(...a), ['data:image/webp;base64,' + fs.readFileSync(`${out}/${file}.webp`, 'base64'), box, only]) }

  let done = 0; const began = Date.now(), share = Math.ceil(flights.length / WORKERS)
  console.log(`${flights.length} tiles for ${fresh.length} of ${sheets.length} pictures`)
  await Promise.all(pages.map(async (page, n) => {
    let laps = 0
    for (const [x, z, size, city] of flights.slice(n * share, n * share + share)) {
      if (laps++ === LAPS) { await page.close(); page = await open(browser); laps = 1 }
      const from = Date.now()
      const url = await page.evaluate(a => photo(...a), [x + size / 2, z + size / 2, size / 2, 1600, city])
      if (Date.now() - from > 6e4) console.log(`${Math.round((Date.now() - from) / 1000)} s for ${x},${z}: is something there never ready?`)
      await table.evaluate(a => lay(...a), [url, tile([x, z, size])])
      if (++done % 20 === 0) console.log(`${done} of ${flights.length} tiles, ${Math.round((Date.now() - began) / 1000)} s`) } }))

  for (const [name] of LEVELS) fs.mkdirSync(`${out}/${name}`, { recursive: true })
  for (const f of fs.readdirSync(out, { recursive: true })) if (f.endsWith('.webp') && !sheets.some(s => s.file + '.webp' === f)) fs.rmSync(`${out}/${f}`)
  for (let i = 0; i < fresh.length; i++) {
    const url = await table.evaluate(i => window.sheets[i].c.toDataURL('image/webp', window.sheets[i].quality), i)
    fs.writeFileSync(`${out}/${fresh[i].file}.webp`, Buffer.from(url.split(',')[1], 'base64')) }
  const [city, sharp] = sheets, close = sheets.filter(s => s.near), rows = v => JSON.stringify(v)
  fs.writeFileSync(root + '/city/aerial.js', `// Made by tools/aerial.js: where the pictures in city/aerial/ lie, as west, north, east and south in game metres, and their width in pixels.
CITY.aerial={city:${rows([city.box, city.size[0]])},sharp:${rows([sharp.box, sharp.size[0]])},near:{${close.map(s => `${rows(s.near)}:${rows([s.file, s.box, s.size[0]])}`).join(',\n')}},
// the squares for the map on M: metres a pixel, the side of one in metres, and which there are
levels:{${LEVELS.map(([name, scale], n) => `${name}:[${scale},${scale * PIXELS},${rows(cut[n].map(c => c.join('_')).join(' '))}]`).join(',\n')}},
// the squares of the city that stood when the pictures were taken. The map draws the houses of later ones itself
built:${rows([...new Set(squares.map(([x, z]) => (x - 250) / 500 + '_' + (z - 250) / 500))].join(' '))}}\n`)
  console.log('done in', Math.round((Date.now() - began) / 1000), 's:', fresh.length, 'new pictures of', sheets.length + ',', Math.round(sheets.reduce((n, s) => n + fs.statSync(`${out}/${s.file}.webp`).size, 0) / 1024), 'KB')
  await browser.close(); server.close()
})()
