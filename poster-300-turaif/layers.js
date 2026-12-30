// each poster element as its own transparent layer, at the exact poster position
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1350}});await p.goto('file://'+__dirname+'/minimal-neo.html');await p.evaluate(()=>document.fonts.ready);
const L={emblem:'img:not(.neo)',num:'.n',phrase:'.t',neo:'.neo'};
for(const k in L){await p.evaluate(s=>{document.body.style.background='transparent';document.querySelectorAll('body>*').forEach(e=>e.style.visibility=e.matches(s)?'visible':'hidden')},L[k]);await p.screenshot({path:process.argv[2]+'/L_'+k+'.png',omitBackground:true})}
await b.close()})()
