// Single timing source (seconds) for picture and sound.
(function(root){
  const TEXT='كيف أوصل 5 ملايين مشاهدة في شهر؟',A=1.1,B=4.1;
  // human typing: quick inside words, a breath between them, a small hunt for the digit and the question mark
  let sd=11;const R=()=>(sd=(sd*1664525+1013904223)>>>0)/4294967296,ch=[...TEXT],gaps=[];
  for(let i=1;i<ch.length;i++){let g=.62+.75*R();if(ch[i-1]===' ')g+=.75+.7*R();if(ch[i]==='5'||ch[i]==='؟')g+=1.1;if(ch[i]===ch[i-1])g*=.65;gaps.push(g)}
  const k=(B-A)/gaps.reduce((a,b)=>a+b);let t=A;const keys=[{t,c:ch[0]}];gaps.forEach((g,i)=>{t+=g*k;keys.push({t,c:ch[i+1]})});
  root.TL={TEXT,keys,BAR:[.15,.75],PRESS:4.62,RISE:[4.72,5.5],NOTE:[5.5,5.8],CARD:[5.72,6.45],HIT:5.8,OUT:8,LOGO:9,DUR:10,FPS:30};
  if(typeof module!=='undefined')module.exports=root.TL;
})(globalThis);
