// All timing (seconds), shared by picture and sound. p = rotor position in faces (0 ar, 1 en, 2 fr, 3 zh, 4 ar ...).
(function(root){
  const FLIPS=[[1.8,.26],[3.2,.23],[4.25,.2]], SPIN=5, STOP=5.8, FADE=6.3, L1=6.5, L2=7.28, FLIP=.24, LOGO=8.3;
  const snap=x=>{if(x<=0)return 0;if(x>=1)return 1;
    if(x<.56)return Math.min(1,Math.pow(x/.56,2.1));const u=(x-.56)/.44;return 1+.045*Math.sin(u*Math.PI)*(1-u)};
  const K=4.4,A=.9, spin=t=>3+A*(Math.exp(K*(t-SPIN))-1);
  function rotor(t){
    if(t>=SPIN) return spin(Math.min(t,STOP));
    let p=0; for(const [a,d] of FLIPS) p+=snap((t-a)/d); return p;
  }
  // Moment each face arrives, for the flip sounds.
  const flips=FLIPS.map(([a,d])=>a+d*.56);
  for(let n=4;;n++){const t=SPIN+Math.log((n-3)/A+1)/K;if(t>=STOP-.01)break;flips.push(t)}
  root.TL={rotor,snap,flips,SPIN,STOP,FADE,L1,L2,FLIP,LOGO,L1HIT:L1+FLIP*.56,L2HIT:L2+FLIP*.56,DUR:10,FPS:30};
  if(typeof module!=='undefined') module.exports=root.TL;
})(globalThis);
