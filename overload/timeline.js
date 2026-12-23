// All timing (seconds), shared by picture and sound.
(function(root){
  const FREEZE=2.2, OPEN=2.5, CLICK=7.8, HIT=8.5, PULL=9.5, FLASH=10, V0=128, V1=4987316;
  const value=t=>t>=FREEZE?V1:V0*Math.pow(V1/V0,Math.pow(Math.max(t,0)/FREEZE,1.6));
  const ticks=[]; for(let t=.02;t<FREEZE-.012;){ticks.push(t);t+=.17*Math.pow(.105,t/FREEZE)}
  root.TL={value,ticks,FREEZE,OPEN,CLICK,HIT,PULL,FLASH,DUR:11,FPS:30};
  if(typeof module!=='undefined') module.exports=root.TL;
})(globalThis);
