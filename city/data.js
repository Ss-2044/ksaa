// Daily views, day 1 to day 31. Column heights are exactly proportional to these numbers.
// !!! PLACEHOLDER NUMBERS, invented for the preview. Replace with the real figures and set PLACEHOLDER to false. !!!
globalThis.PLACEHOLDER=true;
globalThis.DATA=[
  62000, 71000, 88000, 96000, 84000,
  79000, 104000, 126000, 118000, 143000, 162000, 152000,
  131000, 164000, 193000, 232000, 371000, 271000, 199000,
  176000, 174000, 218000, 248000, 206000, 182000, 158000,
  142000, 167000, 179000, 168000, 136000];
if(typeof module!=='undefined') module.exports={DATA:globalThis.DATA,PLACEHOLDER:globalThis.PLACEHOLDER};
if(globalThis.DATA.length!==31||globalThis.DATA.some(v=>!(v>0))) throw Error('DATA needs 31 positive numbers');
