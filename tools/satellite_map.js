// What the game knows from above, for tools/satellite.py: node tools/satellite_map.js /tmp/satellite_map.json
// Streets, outlines and heights of the buildings, trees, and where each suburb begins. Needs Playwright with Chromium.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path')
const root = path.join(__dirname, '..'), out = process.argv[2]
const types = { '.js': 'text/javascript', '.html': 'text/html' }
const server = http.createServer((q, r) => {
  let f = path.join(root, decodeURI(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d) })
}).listen(0)
;(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), page = await browser.newPage()
  await page.addInitScript(() => localStorage.setItem('cape-drive-graphics', 'low'))
  await page.goto(`http://localhost:${server.address().port}/`, { waitUntil: 'commit' })
  await page.waitForFunction(() => typeof CITY !== 'undefined' && document.body && !document.body.classList.contains('loading'), null, { timeout: 180000, polling: 100 })
  const map = await page.evaluate(() => ({
    streets: [...R, ...CITY.allStreets()].map(r => [r[1], r[2]]), buildings: blocks.map(b => [3, b[4]]), trees: [],
    starts: CITY.chooser.spots.map(s => { let q = startIn(s.name); return [s.name, q.x, q.z] }) }))
  const CITY = { area() {}, tile(n, i, j, t) { for (let q of t.B || []) map.buildings.push([+q[0] || 2, q[2]]); for (let q of t.trees || []) map.trees.push([q[0], q[1], q[3] || 6, q[4] || 5]) } }
  for (const e of fs.readdirSync(root + '/city', { withFileTypes: true })) if (e.isDirectory())
    for (const f of fs.readdirSync(`${root}/city/${e.name}`)) if (/^-?\d+_-?\d+\.js$/.test(f)) new Function('CITY', fs.readFileSync(`${root}/city/${e.name}/${f}`, 'utf8'))(CITY)
  fs.writeFileSync(out, JSON.stringify(map)); console.log(out, map.buildings.length, 'buildings,', map.trees.length, 'trees')
  await browser.close(); server.close()
})()
