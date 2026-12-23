// Timing (seconds) and receipt layout (paper units, measured down from the top edge), shared by picture and sound.
(function(root){
  const V={logo:.6,items:[4,5,6],rule:6.85,total:7.85,thanks:9.25,url:9.95,cut:11.2};
  // paper feeds: start, end, length out at the end, jerks per second, kind
  const FEED=[[.62,1.5,3.7,13,'logo'],[1.62,2.3,5,10,'line'],[2.68,3.36,6,10,'line'],
    [3.76,4.06,6.36,10,'line'],[4.24,4.36,6.42,16,'tired'],[4.58,4.72,6.5,14,'tired'],[4.92,5.36,7,11,'line'],
    [5.55,5.88,7.6,10,'line'],[6.45,7.25,9,9,'total'],[8.5,9.12,10.2,11,'line'],[9.3,9.68,10.75,11,'line'],[9.84,10.24,11.5,13,'tail']];
  const CUT=10.5;
  function out(t){
    let L=.12;
    for(const[a,b,to,rate]of FEED){
      if(t>=b){L=to;continue} if(t<=a)break;
      const n=Math.max(1,Math.round((b-a)*rate)),x=(t-a)/(b-a)*n,i=Math.floor(x),f=Math.min(1,(x-i)/.62);
      L+=(to-L)*(i+f*f*(3-2*f))/n;break;
    }
    return L;
  }
  const feeding=t=>FEED.some(([a,b])=>t>a&&t<b);
  root.TL={V,FEED,CUT,out,feeding,DUR:12,FPS:30,STILL:11.35};
  if(typeof module!=='undefined') module.exports=root.TL;
})(globalThis);
