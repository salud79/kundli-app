const vm=require("node:vm"),fs=require("node:fs");
const {code,fresh}=require("./annual.cjs");
global.location={href:"file:///C:/app/"};
vm.runInThisContext(code);
const prior=Object.values(pools).flat();
const delta=r=>Number(String(r[5]).slice(0,4))-Number(r[1].slice(0,4));
for(const rows of [prior,fresh]){
 let hits=0;
 for(const target of rows){
  const freq=new Map();
  for(const r of prior){
   if(r===target)continue;
   const a=delta(r);
   freq.set(a,(freq.get(a)||0)+1);
  }
  // Same tie rule as the chart shortlist.
  const picks=shortlist(freq);
  if(picks.some(p=>p.year===delta(target))) hits++;
 }
 console.log(rows.length,hits);
}
