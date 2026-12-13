// Node 22+: node marriage-offline/build.cjs then node marriage-offline/dasha-audit.cjs
// Phaladeepika X.13 https://sanskritdocuments.org/doc_z_misc_sociology_astrology/phaladIpika.html
// Only X13_MD includes the ascendant lord transit with the original three roles.
// Other tests isolate period factors or explore extensions. No production use.
const {code,fresh}=require("./annual.cjs");
const vm=require("node:vm"),fs=require("node:fs"),check=require("node:assert/strict");
global.location={href:"file:///C:/app/"};
vm.runInThisContext(code);
function chart([birth,tzOffset,latitude,longitude]){
 const [year,month,day,hour,minute]=birth.split(/[-T:]/).map(Number);
 const data=page.calculate({year,month,day,hour,minute,tzOffset,latitude,longitude});
 const c=parashari.natalContext({ascendant:data.lagna.longitude,planets:Object.fromEntries(planets.map((p,i)=>[p,data.planets[i].longitude]))});
 const d9=names[rulers[wrap(ninth(data.lagna.longitude)+6)]];
 const groups={lord:[c.seventhLord],occupant:c.occupants,aspect:c.aspecting,venus:["Venus"],nav:[d9],core:c.dashaLords,extended:[...new Set([...c.dashaLords,"Venus",d9])]};
 const tests=[];
 for(const [key,lords] of Object.entries(groups)){
  const masks=key==="core"||key==="extended"?[1,2,4,3,5,6,7]:[1,2,4];
  for(const mask of masks)tests.push({key,mask,lords,transit:false});
 }
 tests.push({key:"X13",mask:1,lords:c.dashaLords,transit:true});
 const at=dashaAt(data.dasha.periods),ref=evaluate(data,true,true);
 const transitID=page.SWISS_IDS[planets.indexOf(c.firstLord)];
 const matrix=tests.map(test=>({...test,counts:new Map()}));
 function match(t,verify=false){
  const ids=at(t),bits=ids.map(id=>names[id]);
  const go=sign(transitAt(t,transitID))===c.seventh;
  const flags=matrix.map(({mask,lords,transit})=>(!transit||go)&&bits.every((planet,i)=>!(mask&(1<<i))||lords.includes(planet)));
  if(verify){
   check.equal(flags.at(-1),ref(t).X13_MD);
   let periods=data.dasha.periods;
   for(const id of ids){
    const p=periods.find(x=>x.start<=t&&t<x.end);
    check.equal(names[id],["Ketu","Venus","Sun","Moon","Mars","Rahu","Jupiter","Saturn","Mercury"][p.lord]);
    periods=page.dashaChildren(p);
   }
  }
  return flags;
 }
 let tick=0;
 for(let ms=Date.UTC(year+18,month-1,day);ms<Date.UTC(year+45,month-1,day);ms+=86400000){
  const y=new Date(ms).getUTCFullYear();
  match(ms/86400000+2440588-tzOffset/24,tick++%365===0).forEach((yes,i)=>{
   if(yes){const map=matrix[i].counts;map.set(y,(map.get(y)||0)+1)}
  });
 }
 return {match,rows:matrix.map(({key,mask,lords,counts})=>({key,mask,lords,counts,picks:shortlist(counts).map(p=>p.year)}))};
}
async function run(){
 await page.startSwiss();
 const prior=Object.values(pools).flat(),sample=[...prior,...fresh];
 check.equal(new Set(sample.map(r=>r[1])).size,130);
 const details=[];
 for(const row of sample){
  const {match,rows}=chart(row.slice(1,5));
  const [name,,,,,event,zone]=row;
  const [y,m,d]=String(event).split("-").map(Number);
  const month=rows.map(()=>0),day=rows.map(()=>0);
  if(m){
   const cal=localCalendar(zone);
   for(let j=1;j<=new Date(Date.UTC(y,m,0)).getUTCDate();j++){
    const [lo,hi]=cal.day(new Date(Date.UTC(y,m-1,j)).toISOString().slice(0,10));
    match((lo+hi)/2,true).forEach((f,i)=>{if(f){month[i]++;if(j===d)day[i]++}});
   }
  }
  rows.forEach(({key,mask,lords,counts,picks},i)=>{
   check.ok(picks.length<=3&&new Set(picks).size===picks.length);
   details.push({name,event,group:prior.includes(row)?124:6,key,mask,lords,picks,hit:+picks.includes(y),active:counts.size,yearDays:counts.get(y)||0,monthDays:m?month[i]:null,day:d?day[i]:null});
  });
 }
 check.equal(details.length,3900);
 const summary=details.slice(0,30).map(({key,mask})=>{
  const rows=details.filter(r=>r.key===key&&r.mask===mask);
  check.equal(rows.length,130);
  check.equal(rows.filter(r=>r.monthDays!=null).length,124);
  check.equal(rows.filter(r=>r.day!=null).length,10);
  const count=f=>rows.filter(f).length;
  return {key,mask,prior:count(r=>r.group===124&&r.hit),six:count(r=>r.group===6&&r.hit),hits:count(r=>r.hit),empty:count(r=>!r.picks.length),mean:+(rows.reduce((n,r)=>n+r.picks.length,0)/130).toFixed(2),inYear:count(r=>r.yearDays),inMonth:count(r=>r.monthDays),onDay:count(r=>r.day)};
 });
 console.log(summary.map(r=>Object.values(r).join(" ")).join("\n"));
 fs.writeFileSync("dasha-results.json",JSON.stringify({summary,details}));
}
run().catch(e=>{console.error(e);process.exitCode=1});
