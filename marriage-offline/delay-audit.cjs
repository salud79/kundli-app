// Node 22+. Run after node marriage-offline/build.cjs from repository root.
// BPHS kalatra 30-34: https://sanskritdocuments.org/doc_z_misc_sociology_astrology/par1120.html
// Experimental whole-sign readings, not production. Age ranks use calendar-year
// differences, excluding the test subject from training, including tie handling.
const {code,fresh}=require("./annual.cjs");
const vm=require("node:vm"),fs=require("node:fs"),check=require("node:assert/strict");
global.location={href:"file:///C:/app/"};
vm.runInThisContext(code);
function features([birth,tzOffset,latitude,longitude]){
 const [year,month,day,hour,minute]=birth.split(/[-T:]/).map(Number);
 const data=page.calculate({year,month,day,hour,minute,tzOffset,latitude,longitude});
 const a=data.lagna.signIndex,nav=ninth(data.lagna.longitude);
 const pos=i=>data.planets[i].signIndex,d9=i=>ninth(data.planets[i].longitude);
 const house=n=>wrap(a+n-1),lord=n=>rulers[house(n)];
 const sat=s=>[0,2,6,9].includes(wrap(s-pos(6)));
 const flags={
  S7:pos(6)===house(7),S7contact:sat(house(7)),
  Slord:lord(7)!==6&&sat(pos(lord(7))),SV:sat(pos(5)),
  Sboth:sat(house(7))&&sat(pos(5))
 };
 const rules={
  BP30:pos(5)===house(2)&&lord(2)!==2&&pos(lord(2))===pos(2)?[22,27]:[],
  BP31:d9(lord(1))===wrap(nav+6)&&pos(lord(7))===house(12)?[23,26]:[],
  BP32:pos(lord(8))===house(7)&&d9(5)===nav?[25,33]:[],
  BP33:pos(5)===house(5)&&pos(7)===house(6)?[31,33]:[],
  BP34:pos(5)===house(3)&&pos(lord(7))===house(9)?[27,30]:[]
 };
 const scores=new Map();
 for(const n of new Set(Object.values(rules).flat())){
  const start=Date.UTC(year+n-1,month-1,day),end=Date.UTC(year+n,month-1,day);
  for(let t=start;t<end;t+=86400000){
   const y=new Date(t).getUTCFullYear();
   scores.set(y,(scores.get(y)||0)+1);
  }
 }
 return {year,flags,rules,direct:shortlist(scores).map(p=>p.year)};
}
function predict(target,training,flag){
 const freq=new Map();
 for(const r of training){
  if(r===target || (flag && r.flags[flag]!==target.flags[flag]))continue;
  freq.set(r.age,(freq.get(r.age)||0)+1);
 }
 return shortlist(freq).map(p=>target.year+p.year);
}
async function run(){
 await page.startSwiss();
 const prior=Object.values(pools).flat();
 const rows=[...prior,...fresh].map(row=>{
  const f=features(row.slice(1,5)),event=Number(String(row[5]).slice(0,4));
  return {...f,name:row[0],event,age:event-f.year,group:prior.includes(row)?"prior":"six"};
 });
 check.equal(new Set(rows.map(r=>r.name)).size,130);
 const training=rows.filter(r=>r.group==="prior");
 const flags=Object.keys(rows[0].flags);
 for(const r of rows){
  r.picks={base:predict(r,training),direct:r.direct};
  for(const key of flags)r.picks[key]=predict(r,training,key);
  for(const p of Object.values(r.picks))check.ok(p.length<=3&&new Set(p).size===p.length);
 }
 const summary=Object.keys(rows[0].picks).map(key=>{
  const hit=r=>r.picks[key].includes(r.event);
  const subset=b=>rows.filter(r=>r.flags[key]===b);
  const mean=a=>a.length?+(a.reduce((s,r)=>s+r.age,0)/a.length).toFixed(2):null;
  return {key,prior:training.filter(hit).length,six:rows.filter(r=>r.group==="six"&&hit(r)).length,
   empty:rows.filter(r=>!r.picks[key].length).length,avg:+(rows.reduce((n,r)=>n+r.picks[key].length,0)/130).toFixed(2),
   count:subset(true).length,yes:mean(subset(true)),no:mean(subset(false))};
 });
 check.deepEqual([summary[0].prior,summary[0].six],[24,2]);
 // Paired 5-fold repeats on the original 124, without tuning on the six.
 let seed=20261213;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const runs=Array.from({length:100},()=>{
  const shuffled=training.slice();
  for(let i=shuffled.length-1;i>0;i--){
   const j=Math.floor(rand()*(i+1));
   [shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];
  }
  const scores={base:0,...Object.fromEntries(flags.map(k=>[k,0]))};
  for(let i=0;i<5;i++){
   const train=shuffled.filter((_,j)=>j%5!==i);
   for(const target of shuffled.filter((_,j)=>j%5===i)){
    for(const k of Object.keys(scores)){
     if(predict(target,train,k==="base"?null:k).includes(target.event))scores[k]++;
    }
   }
  }
  return scores;
 });
 for(const r of summary)if(r.key!=="direct"){
  r.cv=+(runs.reduce((sum,t)=>sum+t[r.key],0)/100).toFixed(2);
  r.wins=runs.filter(t=>t[r.key]>t.base).length;
 }
 console.table(summary);
 for(const key of Object.keys(rows[0].rules))console.log(key,rows.filter(r=>r.rules[key].length).length);
 console.log(rows.filter(r=>r.direct.length).map(r=>[r.name,r.event,r.direct]));
 fs.writeFileSync("delay.json",JSON.stringify({summary,rows}));
}
run().catch(e=>{console.error(e);process.exitCode=1});
