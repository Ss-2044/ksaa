// Render the NEO CAPTA end card from promo.html for N frames at 24fps, time-stretched to fill the segment.
const {chromium}=require('playwright');const path=require('path');const fs=require('fs');
(async()=>{const out=process.argv[2],N=+process.argv[3];fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+path.resolve(__dirname,'../promo.html'));await p.evaluate(()=>window.ready);await p.waitForTimeout(400);
for(let i=0;i<N;i++){const t=Math.min(15,13+(i/24)*0.55);await p.evaluate(t=>window.render(t),t);
await p.screenshot({path:path.join(out,`L${String(i).padStart(4,'0')}.png`)});}
await b.close();})();
