// Single source of truth for picture and sound timing (seconds).
(function(root){
  const TARGET=4999999, START=4980000;
  // Last counts: geometric slow-down; ARR[i] = moment the counter lands on TARGET-(N-1)+i.
  const STOP=1.93, LAST=.27, RATIO=.77, N=11;
  const ARR=[STOP]; let iv=LAST;
  for(let i=1;i<N;i++){ARR.unshift(ARR[0]-iv);iv*=RATIO;}
  const T1=ARR[0], V1=TARGET-(N-1), v1=1/iv, P=3;      // racing phase ends at T1 with speed v1
  const total=V1-START, v0=(total-v1*T1)*(P+1)/T1;
  const race=t=>V1-(v1*(T1-t)+v0*T1/(P+1)*Math.pow(1-t/T1,P+1));
  const snap=x=>x<=0?0:x>=1?1:x*x*(2.2-1.2*x);          // accelerates, then stops dead
  function value(t){
    if(t<=T1) return race(Math.max(t,0));
    if(t>=STOP) return TARGET;
    let i=0; while(ARR[i+1]<=t) i++;
    const d=Math.min(ARR[i+1]-ARR[i],.09);
    return V1+i+snap((t-(ARR[i+1]-d))/d);
  }
  // Cascade: landing time of each wheel, right to left. Seventh = 4 -> 5.
  const LAND=[6.18,6.31,6.43,6.54,6.64,6.74,7.00], ROLL=[.15,.14,.13,.12,.12,.12,.2];
  // Last wheel straining against its stop, 2.15-3.95s. Never more than ~4% of a step.
  function tremble(t){
    let y=0;
    for(const [a,d,k] of [[2.18,.42,.6],[2.78,.36,.75],[3.32,.6,1]]){
      const x=(t-a)/d; if(x<=0||x>=1) continue;
      const env=Math.pow(Math.sin(Math.PI*Math.pow(x,.8)),1.2);
      y+=.6*k*env*(.034+.024*Math.sin(2*Math.PI*13*(t-a))+.010*Math.sin(2*Math.PI*9.1*(t-a)));
    }
    return y;
  }
  function wheel(k,t){                                   // k=0 is the ones wheel
    if(t>=5){
      const base=k===6?4:9;
      return base+snap((t-(LAND[k]-ROLL[k]))/ROLL[k]);
    }
    const v=value(t), m=Math.pow(10,k);
    let p=k===0?v:Math.floor(v/m)+Math.max(0,(v%m)-(m-1));
    if(k===0&&t>=2) p+=tremble(t);
    return p;
  }
  // Audible ticks: every count at the end, a thinning stream while racing.
  const ticks=[]; for(let t=0;t<T1-.02;){ticks.push(t); t+=.017+(iv-.017)*Math.pow(t/T1,2);}
  ticks.push(...ARR);
  root.TL={value,wheel,ticks,LAND,STOP,HIT:LAND[6],LINE:4,DUR:10,FPS:30};
  if(typeof module!=='undefined') module.exports=root.TL;
})(globalThis);
