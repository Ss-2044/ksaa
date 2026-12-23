// The flip schedule (seconds). Picture and sound both read it, so every clack belongs to a flap you can see.
// Columns run right to left: 0 and 4 are blank side columns, 1..3 carry text. One flap = one whole word or number.
(function(root){
  let sd=7;const R=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296},pick=a=>a[Math.floor(R()*a.length)];
  const ROWS=11,COLS=5,WORDS=['سماء','مدينة','صباح','فكرة','ضوء','عدسة','مشهد','لقطة','طريق','نجوم','بوابة','موعد','مساء','قصة','صورة','حقيبة'];
  const NUMS=['27','1,204','308','46','9,150','715','63','2,480'];
  const comma=n=>String(n).replace(/\B(?=(\d{3})+$)/g,',');
  const any=()=>R()<.68?pick(WORDS):pick(NUMS);
  const cells=Array.from({length:ROWS*COLS},(_,i)=>({r:Math.floor(i/COLS),c:i%COLS,flips:[]}));
  const at=(r,c)=>cells[r*COLS+c];
  // flips from t0 until the last flap lands on `face` at t1
  function run(r,c,t0,t1,face,gen,per){
    const f=at(r,c).flips,L=.115,n=Math.max(1,Math.round((t1-L-t0)/per)),p=(t1-L-t0)/n;let last='';
    for(let i=0;i<n;i++){let g=gen(i/n,i,n);while(g===last&&g!=='')g=gen(i/n,i,n);last=g;f.push({t:t0+i*p,d:p*.94,face:g})}
    f.push({t:t1-L,d:L,face,last:1});
  }
  const climb=(k,i)=>comma(Math.round(1200*Math.pow(4990000/1200,Math.pow(k,.72))+i*37));
  run(4,1,1.55,2.55,'الرحلة:',any,.078);run(4,2,1.72,3.2,'ديسمبر',any,.078);
  run(5,1,3.5,4.15,'الركاب:',any,.076);run(5,2,3.66,5.6,'5,000,000',climb,.068);run(5,3,3.82,5.05,'مشاهدة',any,.076);
  run(6,1,6.0,6.45,'الحالة:',any,.076);run(6,2,6.1,6.92,'وصلت',any,.076);
  const BIG={1:'الرحلة*',2:'القادمة:*',3:'علامتك.*'};
  for(const q of cells){
    const{r,c}=q,t0=7.5+.15*c+.022*Math.abs(r-5)+.03*R(),text=c>0&&c<4;
    if(r===5&&text)run(r,c,t0,[0,9.0,9.16,9.32][c],BIG[c],any,.078);
    else run(r,c,t0,8.62+.14*c+.09*R(),'',text?any:()=>'',.078);
  }
  const TW=[[.92,.24,.62],[1.2,.14,.26]];                       // the twitch: start, length, angle (flap 4,2)
  const faces=[...new Set(cells.flatMap(q=>q.flips.map(f=>f.face)))].filter(Boolean);
  const hits=cells.flatMap(q=>q.flips.map(f=>({t:f.t+f.d,r:q.r,c:q.c,last:f.last||0,blank:f.face===''?1:0}))).sort((a,b)=>a.t-b.t);
  root.TL={ROWS,COLS,cells,faces,hits,TW,GLOW:6.92,WAVE:7.5,STOP:9.32,FADE:[10.35,10.8],LOGO:[10.62,11],DUR:12,FPS:30};
  if(typeof module!=='undefined')module.exports=root.TL;
})(globalThis);
