const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});
await p.goto('file://'+path.resolve(__dirname,'rows.html'));await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
for(const id of ['r1','r2','r3','tag'])await (await p.$('#'+id)).screenshot({path:path.join(process.argv[2],id+'.png'),omitBackground:true});
await b.close();})();
