// node render.js outDir   -> search-ad-1080x1350.png and search-ad-2160x2700.png
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch();for(const s of[1,2]){const p=await b.newPage({viewport:{width:1080,height:1350},deviceScaleFactor:s});await p.goto('file://'+path.join(__dirname,'ad.html'));await p.evaluate(()=>document.fonts.ready);
  if(s===1)console.log(await p.evaluate(()=>JSON.stringify([...document.querySelectorAll('.q,.n,h1,.u')].map(e=>{const r=document.createRange();r.selectNodeContents(e);const q=r.getBoundingClientRect();return[e.textContent,q.left|0,q.right|0]}))));
  await p.screenshot({path:path.join(process.argv[2],`search-ad-${1080*s}x${1350*s}.png`)})}await b.close()})();
