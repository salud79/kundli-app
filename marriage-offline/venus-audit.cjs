// Run node marriage-offline/build.cjs then node marriage-offline/venus-audit.cjs
const fs=require("node:fs"),vm=require("node:vm"),check=require("node:assert/strict");
const {code,fresh}=require("./annual.cjs");
global.location={href:"file:///C:/app/"};
vm.runInThisContext(code);
const keys=["V","A","D","VA","VD","AD","twoPlus","VAD"];
function calculateSeries([birth,tzOffset,latitude,longitude]){
 const [year,month,day,hour,minute]=birth.split(/[-T:]/).map(Number);
 const data=page.calculate({year,month,day,hour,minute,tzOffset,latitude,longitude});
 const av=page.avCompute(data), sh=page.shodhanCompute(data,av);
 const pinda=strength.readStrength(av,sh).Venus.shodhyaPinda;
 const target=venusTargets(pinda,sh.raw[wrap(data.planets[5].signIndex+6)][5]).star;
 const navPoint=ninth(data.planets[rulers[wrap(ninth(data.lagna.longitude)+6)]].longitude);
 const at=dashaAt(data.dasha.periods), ca=chara(data,true), reference=evaluate(data,true,true);
 const counts=keys.map(()=>new Map());
 function signals(t,verify=false){
  const v=names[at(t)[1]]==="Venus";
  const a=Math.floor(transitAt(t,page.SWISS_IDS[planets.indexOf("Jupiter")])*27/360)===target;
  const d=ca(t).ad===navPoint;
  if(verify){
   const r=reference(t);
   check.equal(a,r.AV_star);check.equal(d,r.CharaD9);
   const md=data.dasha.periods.find(p=>p.start<=t&&t<p.end);
   check.equal(v,page.dashaChildren(md).find(p=>p.start<=t&&t<p.end).lord===1);
  }
  return [v,a,d,v&&a,v&&d,a&&d,v+a+d>=2,v&&a&&d];
 }
 const stop=Date.UTC(year+45,month-1,day);
 let i=0;
 for(let ms=Date.UTC(year+18,month-1,day);ms<stop;ms+=86400000){
  const y=new Date(ms).getUTCFullYear();
  signals(ms/86400000+2440588-tzOffset/24,i++%365===0).forEach((ok,k)=>{
   if(ok)counts[k].set(y,1+(counts[k].get(y)||0));
  });
 }
 return {signals,counts,picks:counts.map(shortlist)};
}
async function run(){
 await page.startSwiss();
 const rows=[],sample=[...Object.values(pools).flat(),...fresh];
 check.equal(new Set(sample.map(r=>r[1])).size,130);
 for(const row of sample){
  const result=calculateSeries(row.slice(1,5));
  const [name,,,,,date,zone]=row;
  const [y,m,d]=String(date).split("-").map(Number);
  const days=keys.map(()=>0),months=keys.map(()=>0);
  if(m){
   const cal=localCalendar(zone);
   for(let j=1;j<=new Date(Date.UTC(y,m,0)).getUTCDate();j++){
    const iso=new Date(Date.UTC(y,m-1,j)).toISOString().slice(0,10);
    const [lo,hi]=cal.day(iso);
    result.signals((lo+hi)/2,true).forEach((ok,k)=>{if(ok){months[k]++;if(j===d)days[k]++}});
   }
  }
  keys.forEach((method,k)=>{
   const picks=result.picks[k].map(x=>x.year);
   check.ok(picks.length<=3);
   rows.push({group:fresh.includes(row)?"six":"prior",name,date,method,years:picks.join(" | "),selected:picks.length,hit:+picks.includes(y),activeYears:result.counts[k].size,eventYearDays:result.counts[k].get(y)||0,monthDays:m?months[k]:null,day:d?days[k]:null});
  });
 }
 const summary=keys.map(method=>{
  const a=rows.filter(r=>r.method===method),hits=a.filter(r=>r.hit);
  return {method,hits:hits.length,prior:hits.filter(r=>r.group==="prior").length,six:hits.filter(r=>r.group==="six").length,empty:a.filter(r=>!r.selected).length,mean:+(a.reduce((n,r)=>n+r.selected,0)/130).toFixed(2),inYear:a.filter(r=>r.eventYearDays).length,inMonth:a.filter(r=>r.monthDays).length,onDay:a.filter(r=>r.day).length};
 });
 check.equal(rows.filter(r=>r.day!=null).length,80);
 check.equal(rows.filter(r=>r.monthDays!=null).length,992);
 console.table(summary);
 fs.writeFileSync("venus-results.json",JSON.stringify({summary,rows}));
}
run().catch(e=>{console.error(e);process.exitCode=1});
