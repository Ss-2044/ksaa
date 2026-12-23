// node render.js out.mp4 [audio.wav]      full film
// node render.js --times 0,1.5,3 outDir   stills
const {chromium}=require('playwright'),{spawn}=require('child_process'),path=require('path'),os=require('os'),fs=require('fs');
const DIR=process.env.AD_DIR||__dirname,TL=require(path.join(DIR,'timeline.js'));
const open=async()=>{
  const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});
  p.on('pageerror',e=>{console.error(e);process.exit(1)});
  await p.goto('file://'+path.resolve(DIR,'ad.html'));const info=await p.evaluate(()=>window.ready);if(process.env.VERBOSE)console.log(info);
  return{b,p,shot:async(t,f)=>{await p.evaluate(t=>render(t),t);await p.screenshot({type:'png',path:f})}};
};
(async()=>{
  if(process.argv[2]==='--times'){
    const d=process.argv[4],{b,shot}=await open();fs.mkdirSync(d,{recursive:true});
    for(const t of process.argv[3].split(',').map(Number))await shot(t,path.join(d,`t${t.toFixed(3)}.png`));
    return b.close();
  }
  // Every frame is a pure function of time, so frames are shared out between browsers.
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'ad-frames-')),total=TL.DUR*TL.FPS,png=i=>path.join(dir,String(i).padStart(4,'0')+'.png');let next=0;
  // An ad may define frameKey(t): frames with equal keys are identical and drawn once.
  const first=new Map(),copies=[],todo=[];
  {const{b,p}=await open(),keys=await p.evaluate(ts=>window.frameKey?ts.map(t=>window.frameKey(t)):null,Array.from({length:total},(_,i)=>i/TL.FPS));await b.close();
   for(let i=0;i<total;i++){const k=keys?keys[i]:i;if(first.has(k))copies.push([first.get(k),i]);else{first.set(k,i);todo.push(i)}}}
  await Promise.all(Array.from({length:Math.min(4,os.cpus().length)},async()=>{
    const{b,shot}=await open();
    while(next<todo.length){const i=todo[next++];await shot(i/TL.FPS,png(i))}
    await b.close();
  }));
  for(const[from,to]of copies)fs.linkSync(png(from),png(to));
  const a=process.argv[3],ff=spawn('ffmpeg',['-y','-loglevel','error','-framerate',TL.FPS,'-i',path.join(dir,'%04d.png'),...(a?['-i',a]:[]),
    '-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','medium','-crf','13','-tune','grain','-profile:v','high',
    '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv',...(a?['-c:a','aac','-b:a','256k']:[]),
    '-t',TL.DUR,'-movflags','+faststart',process.argv[2]],{stdio:'inherit'});
  const code=await new Promise(r=>ff.on('close',r));fs.rmSync(dir,{recursive:true});process.exitCode=code;
})();
