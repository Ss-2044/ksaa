// All timing (seconds), shared by picture and sound.
globalThis.TL={DUR:12,FPS:30,LIGHT0:2,LIGHT1:4.65,RISE:.85,TILT:[5.5,9],WIN:[6.3,8.5],LINE1:9.5,LINE2:10,LOGO:10.45,STILL:11};
TL.day=Array.from({length:31},(_,i)=>TL.LIGHT0+(TL.LIGHT1-TL.LIGHT0)*i/30);
if(typeof module!=='undefined') module.exports=globalThis.TL;
