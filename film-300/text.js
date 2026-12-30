const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:2160,height:1000}});
const css=`<style>@font-face{font-family:Bo;src:url(BodoniModa.ttf);font-weight:400 900}@font-face{font-family:Am;src:url(Amiri-Bold.ttf);font-weight:700}@font-face{font-family:Am;src:url(Amiri-Regular.ttf);font-weight:400}body{margin:0;text-align:center}div{white-space:nowrap}</style>`;
const T={num:`<div style="font:400 760px/1 Bo;font-variation-settings:'opsz' 28;letter-spacing:.05em;color:#fff;padding-top:80px">300</div>`,
line1:`<div dir=rtl style="font:700 132px/2 Am;color:#4A3220">300 عام من التوحيد والعدل</div>`,line2:`<div dir=rtl style="font:400 98px/2.2 Am;color:#5E4630">إرثٌ راسخ.. ومجدٌ ممتد</div>`};
const fs=require('fs');for(const k in T){fs.writeFileSync(__dirname+'/_t.html','<!doctype html><meta charset=utf-8>'+css+T[k]);await p.goto('file://'+__dirname+'/_t.html');await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:__dirname+'/t_'+k+'.png',omitBackground:true})}
fs.unlinkSync(__dirname+'/_t.html');await b.close()})()
