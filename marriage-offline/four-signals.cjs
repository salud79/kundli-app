// Research-only. From repo root: node marriage-offline/build.cjs
// then node marriage-offline/four-signals.cjs. No event input to chart().
const {code,fresh}=require("./annual.cjs");
const vm=require("node:vm"),fs=require("node:fs"),check=require("node:assert/strict");
global.location={href:"file:///C:/app/"};
vm.runInThisContext(code);
const gates=["none","J","S","either","both"];
function chart([birth,tzOffset,latitude,longitude]){
 const [year,month,day,hour,minute]=birth.split(/[-T:]/).map(Number);
 const data=page.calculate({year,month,day,hour,minute,tzOffset,latitude,longitude});
 const at=dashaAt(data.dasha.periods);
 const target=data.planets[rulers[wrap(data.lagna.signIndex+6)]].signIndex;
 const nav=rulers[wrap(ninth(data.lagna.longitude)+6)];
 const sav=[];
 for(const r of page.avCompute(data).rows)sav[r.signIndex]=r.sav;
 check.equal(sav.length,12);
 const [j,s,v]=[4,6,5].map(i=>page.SWISS_IDS[i]);
 const keys=["D",...["V","VB","DV","DVB"].flatMap(b=>gates.map(g=>b+"_"+g))];
 const counts=keys.map(()=>new Map());
 function signals(t){
  const vs=sign(transitAt(t,v));
  const D=at(t)[1]===nav,V=[0,6].includes(wrap(target-vs)),B=sav[vs]>=30;
  const J=[0,4,6,8].includes(wrap(target-sign(transitAt(t,j))));
  const S=[0,2,6,9].includes(wrap(target-sign(transitAt(t,s))));
  const support=[true,J,S,J||S,J&&S];
  return {D,V,B,J,S,points:sav[vs],flags:[D,...[V,V&&B,D&&V,D&&V&&B].flatMap(b=>support.map(x=>b&&x))]};
 }
 for(let ms=Date.UTC(year+18,month-1,day);ms<Date.UTC(year+45,month-1,day);ms+=86400000){
  const y=new Date(ms).getUTCFullYear();
  const {flags}=signals(ms/86400000+2440588-tzOffset/24);
  flags.forEach((yes,i)=>{if(yes)counts[i].set(y,(counts[i].get(y)||0)+1)});
 }
 for(const i of [1,6,11,16])for(const [y,n] of counts[i]){
  const val=k=>counts[i+k].get(y)||0;
  check.equal(val(1)+val(2),val(3)+val(4));
  check.ok(val(3)<=n);
 }
 return {signals,rows:keys.map((key,i)=>({key,counts:counts[i],picks:shortlist(counts[i]).map(p=>p.year)}))};
}
async function run(){
 await page.startSwiss();
 const prior=Object.values(pools).flat(),details=[];
 for(const row of [...prior,...fresh]){
  const {signals,rows}=chart(row.slice(1,5));
  const [name,,,,,date,zone]=row;
  const [y,m,d]=String(date).split("-").map(Number);
  const month=rows.map(()=>0),day=rows.map(()=>0);
  if(m){
   const cal=localCalendar(zone);
   for(let j=1;j<=new Date(Date.UTC(y,m,0)).getUTCDate();j++){
    const [lo,hi]=cal.day(new Date(Date.UTC(y,m-1,j)).toISOString().slice(0,10));
    signals((lo+hi)/2).flags.forEach((ok,i)=>{if(ok){month[i]++;if(d===j)day[i]++}});
   }
  }
  rows.forEach(({key,counts,picks},i)=>{
   check.ok(picks.length<=3);
   details.push({name,date,group:prior.includes(row)?124:6,key,picks,hit:+picks.includes(y),active:counts.size,days:counts.get(y)||0,month:m?month[i]:null,day:d?day[i]:null});
  });
 }
 check.equal(details.length,2730);
 const summary=details.slice(0,21).map(({key})=>{
  const r=details.filter(x=>x.key===key);
  check.equal(new Set(r.map(x=>x.name)).size,130);
  check.equal(r.filter(x=>x.month!==null).length,124);
  check.equal(r.filter(x=>x.day!==null).length,10);
  const count=f=>r.filter(f).length;
  return {key,hits:count(x=>x.hit),six:count(x=>x.hit&&x.group===6),empty:count(x=>!x.picks.length),mean:+(r.reduce((n,x)=>n+x.picks.length,0)/130).toFixed(2),year:count(x=>x.days),month:count(x=>x.month),day:count(x=>x.day)};
 });
 check.deepEqual([summary[0].hits,summary[1].hits,summary[6].hits],[8,14,15]);
 fs.writeFileSync("four-results.json",JSON.stringify({summary,details}));
 console.log(summary.map(r=>Object.values(r).join(" ")).join("\n"));
}
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1});
else module.exports={chart,start:()=>page.startSwiss()};
