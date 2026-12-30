// usage: node shot.js PAGE HEIGHT OUT
const{chromium}=require('playwright');const[,,pg,h,out]=process.argv;(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:+h},deviceScaleFactor:2});await p.goto('file://'+__dirname+'/'+pg);await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:__dirname+'/'+out});await b.close()})()
