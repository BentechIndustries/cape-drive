// Writes city/skyline.js: every building of the city squares as one plain box, for the squares that are too far away
// to be loaded. It opens the game itself in a browser without a window, so that heights, colours and buildings changed
// by hand are the game's own. Run it again after the squares change: node tools/skyline.js  (needs playwright)
//
// Each square is 11 bytes a box: x and z in decimetres from 50 m outside the square's corner (2 each), height of the
// ground above -50 m in decimetres (2), height in half metres, width and depth (v = 255 sqrt(metres / 300)), heading in
// 1/256 of half a turn, and the number of a colour, plus 128 for a tiled roof.
const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path'),root=path.join(__dirname,'..')
const server=http.createServer((q,r)=>fs.readFile(path.join(root,decodeURIComponent(q.url.split('?')[0])),(e,b)=>{r.writeHead(e?404:200,{'content-type':q.url.endsWith('.js')?'text/javascript':'text/html'});r.end(b)}))
server.listen(0,'127.0.0.1',async()=>{
 const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}),page=await browser.newPage({viewport:{width:320,height:180}});page.setDefaultTimeout(3e5)
 await page.addInitScript(()=>{window.requestAnimationFrame=()=>0}) // the game stands still
 await page.goto(`http://127.0.0.1:${server.address().port}/index.html`);await page.waitForFunction(()=>!document.body.classList.contains('loading'),null,{polling:300})
 const {colours,squares,count}=await page.evaluate(async()=>{
  const real=CITY.tile,colours=[],squares={};let last,count=0
  CITY.tile=(area,i,j,data)=>{real(area,i,j,data);last=data}
  const colour=c=>{let v=[c.r,c.g,c.b].map(q=>Math.round(q*255)),k=colours.findIndex(o=>o.every((q,n)=>Math.abs(q-v[n])<5));if(k<0){if(colours.length<128)k=colours.push(v)-1;else k=colours.reduce((a,o,n)=>{let d=Math.hypot(...o.map((q,m)=>q-v[m]));return d<a[0]?[d,n]:a},[1e9,0])[1]}return k}
  for(let a of CITY.areas)for(let [i,j] of a.tiles){
   last=null;await new Promise((ok,no)=>{let s=document.createElement('script');s.src=`city/${a.name}/${i}_${j}.js`;s.onload=ok;s.onerror=no;document.head.append(s)})
   let out=[],two=v=>{v=Math.max(0,Math.min(65535,Math.round(v)));out.push(v&255,v>>8)}
   for(let b of last.B){
    let h=CITY.farBlock(b);if(!h)continue
    let p=b[2],best=[0,0];p.forEach(([x,z],k)=>{let [u,v]=p[(k+1)%p.length],l=Math.hypot(u-x,v-z);if(l>best[0])best=[l,Math.atan2(u-x,v-z)]})
    // the box along the longest side, made smaller where the outline does not fill it
    let r=best[1],s=Math.sin(r),c=Math.cos(r),A=p.map(([x,z])=>x*c-z*s),D=p.map(([x,z])=>x*s+z*c),a0=Math.min(...A),a1=Math.max(...A),d0=Math.min(...D),d1=Math.max(...D),w=a1-a0,d=d1-d0,f=Math.sqrt(Math.min(1,Math.abs(area2(p))/(w*d||1))),m=(a0+a1)/2,n=(d0+d1)/2
    let size=v=>Math.max(1,Math.min(255,Math.round(255*Math.sqrt(v*f/300))))
    two((m*c+n*s-i*500+50)*10);two((n*c-m*s-j*500+50)*10);two((h.ground+50)*10);out.push(Math.min(255,Math.round((h.top-h.ground)*2)),size(w),size(d),Math.round(((r%PI+PI)%PI)/PI*256)&255,colour(h.colour)+(h.tiled?128:0));count++}
   if(out.length)squares[a.name+i+'_'+j]=btoa(out.map(v=>String.fromCharCode(v)).join(''))}
  return {colours,squares,count}})
 const text='// Made by tools/skyline.js, which says what is in it.\nCITY.skyline='+JSON.stringify({colours:colours.map(c=>c.map(v=>v.toString(16).padStart(2,'0')).join('')).join(''),squares}).replace(/","/g,'",\n"')+'\n'
 fs.writeFileSync(path.join(root,'city/skyline.js'),text);console.log(count,'buildings,',Object.keys(squares).length,'squares,',Math.round(text.length/1024),'KB,',colours.length,'colours')
 await browser.close();server.close()})
