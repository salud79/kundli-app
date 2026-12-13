// From root: node marriage-offline/build.cjs && node marriage-offline/relations.cjs
// Research hypotheses only. This is NOT the pair test in Phaladeepika X.14.
const {code,fresh}=require("./annual.cjs");
const vm=require("node:vm"),fs=require("node:fs"),check=require("node:assert/strict");
global.location={href:"file:///C:/app/"};
vm.runInThisContext(code);
function relation(p,a,b){
 if(a===b||a>6||b>6)return [];
 const sees=(i,j)=>(i===2?[3,6,7]:i===4?[4,6,8]:i===6?[2,6,9]:[6]).includes(wrap(p[j]-p[i]));
 const r=[];
 if(p[a]===p[b])r.push("conj");
 if(sees(a,b)||sees(b,a))r.push("aspect");
 if(rulers[p[a]]===b&&rulers[p[b]]===a)r.push("swap");
 if(r.length)r.push("any");
 return ["control",...r];
}
function annualPairs([birth,tzOffset,latitude,longitude]){
 const [year,month,day,hour,minute]=birth.split(/[-T:]/).map(Number);
 const data=page.calculate({year,month,day,hour,minute,tzOffset,latitude,longitude});
 const totals=MarriageChartBala.calculate(data,page.swiss,page.SWISS_IDS).results;
 const bala=planets.map(p=>totals[p].total);
 check.ok(bala.every(Number.isFinite));
 const at=dashaAt(data.dasha.periods);
 const maps=Array.from({length:3},()=>Array.from({length:81},()=>[]));
 const results=[];
 for(const [chart,signOf] of [["D1",sign],["D9",ninth]]){
  const p=data.planets.map(x=>signOf(x.longitude));
  const lord=rulers[wrap(signOf(data.lagna.longitude)+6)];
  const anchors=[...new Set([lord,5])];
  const best=anchors.filter(a=>bala[a]>=Math.max(...anchors.map(i=>bala[i]))-1e-9);
  for(const [pairIndex,pair] of ["MA","AP","MP"].entries()){
   for(const rel of ["control","conj","aspect","swap","any"]){
    for(const strong of [false,true]){
     const counts=new Map(),eligible=strong?best:anchors;
     results.push({chart,pair,rel,strong,counts,eligible:eligible.map(i=>names[i])});
     for(let a=0;a<7;a++)for(let b=0;b<7;b++){
      if(!eligible.includes(a)&&!eligible.includes(b))continue;
      if(relation(p,a,b).includes(rel))maps[pairIndex][9*a+b].push(counts);
     }
    }
   }
  }
 }
 // Require a link in both charts (the kind of link may differ).
 for(const [i,pair] of ["MA","AP","MP"].entries()){
  for(const strong of [false,true]){
   const [d1,d9]=results.filter(r=>r.pair===pair&&r.rel==="any"&&r.strong===strong);
   const counts=new Map();
   for(const list of maps[i])if(list.includes(d1.counts)&&list.includes(d9.counts))list.push(counts);
   results.push({chart:"both",pair,rel:"any",strong,counts,eligible:[d1.eligible.join("/"),d9.eligible.join("/")]});
  }
 }
 for(let ms=Date.UTC(year+18,month-1,day);ms<Date.UTC(year+45,month-1,day);ms+=86400000){
  const [a,b,c]=at(ms/86400000+2440588-tzOffset/24),y=new Date(ms).getUTCFullYear();
  for(const [i,k] of [a*9+b,b*9+c,a*9+c].entries())
   for(const map of maps[i][k])map.set(y,(map.get(y)||0)+1);
 }
 return results.map(({counts,...r})=>({...r,picks:shortlist(counts).map(p=>p.year),active:counts.size}));
}
async function run(){
 await page.startSwiss();
 check.deepEqual(relation([0,0],0,1),["control","conj","any"]);
 check.ok(relation([0,6],0,1).includes("aspect"));
 check.ok(relation([0,0,1,0,0,0],2,5).includes("swap"));
 check.deepEqual(relation([0,0],0,0),[]);
 check.deepEqual(relation([0,0],0,7),[]);
 check.ok(relation([3,0,0],0,2).includes("aspect"));
 const rows=[],prior=Object.values(pools).flat();
 for(const row of [...prior,...fresh]){
  const picks=annualPairs(row.slice(1,5));
  const event=Number(String(row[5]).slice(0,4));
  for(const p of picks){
   check.ok(p.picks.length<=3);
   rows.push({...p,name:row[0],group:prior.includes(row)?124:6,event,hit:+p.picks.includes(event)});
  }
 }
 check.equal(rows.length,8580);
 const summary=rows.slice(0,66).map(({chart,pair,rel,strong})=>{
  const a=rows.filter(r=>r.chart===chart&&r.pair===pair&&r.rel===rel&&r.strong===strong);
  check.equal(new Set(a.map(r=>r.name)).size,130);
  const hits=a.filter(r=>r.hit);
  return {chart,pair,rel,strong,hits:hits.length,six:hits.filter(r=>r.group===6).length,
   empty:a.filter(r=>!r.picks.length).length,mean:+(a.reduce((s,r)=>s+r.picks.length,0)/130).toFixed(2)};
 });
 fs.writeFileSync("relations.json",JSON.stringify({summary,rows}));
 for(const r of summary.filter(r=>!r.strong)){
  const b=summary.find(t=>t.strong&&t.chart===r.chart&&t.rel===r.rel&&t.pair===r.pair);
  console.log(r.chart,r.pair,r.rel,r.hits,b.hits,r.empty,b.empty,r.six,b.six);
 }
}
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1});
else module.exports={annualPairs,start:()=>page.startSwiss()};
