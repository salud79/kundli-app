// From repo root run node marriage-offline/build.cjs then node marriage-offline/transit-audit.cjs
// Exploratory Lahiri transit signs to natal D1/D9 signs. No live prediction.
const {code,fresh}=require("./annual.cjs");
const vm=require("node:vm"),fs=require("node:fs"),check=require("node:assert/strict");
global.location={href:"file:///C:/app/"};
vm.runInThisContext(code);
const contacts=["J","S","V","JS","JSV"];
const conditions=["free","AD","MDAD"];
function testMasks(j,s,v,target){
 return ([0,4,6,8].includes(wrap(target-j))?1:0) |
        ([0,2,6,9].includes(wrap(target-s))?2:0) |
        ([0,6].includes(wrap(target-v))?4:0);
}
const required=[1,2,4,3,7];
function chart([birth,tzOffset,latitude,longitude]){
 const [year,month,day,hour,minute]=birth.split(/[-T:]/).map(Number);
 const data=page.calculate({year,month,day,hour,minute,tzOffset,latitude,longitude});
 const at=dashaAt(data.dasha.periods);
 const ctx=parashari.natalContext({ascendant:data.lagna.longitude,planets:Object.fromEntries(planets.map((p,i)=>[p,data.planets[i].longitude]))});
 const eligible=new Set([...ctx.dashaLords.map(n=>names.indexOf(n)),5,rulers[wrap(ninth(data.lagna.longitude)+6)]]);
 const targets=[];
 for(const [chart,of] of [["D1",sign],["D9",ninth]]){
  const seventh=wrap(of(data.lagna.longitude)+6),lord=of(data.planets[rulers[seventh]].longitude),venus=of(data.planets[5].longitude);
  for(const [key,points] of Object.entries({seventh:[seventh],lord:[lord],venus:[venus],any:[...new Set([seventh,lord,venus])]}))
   targets.push({chart,key,points});
 }
 const rows=[];
 const add=(chart,key,contact)=>conditions.map(condition=>{
  const r={chart,key,contact,condition,counts:new Map()};
  rows.push(r);return r;
 });
 const controls=add("base","none","none");
 for(const target of targets)target.groups=contacts.map(c=>add(target.chart,target.key,c));
 const ids=[4,6,5].map(i=>page.SWISS_IDS[i]);
 function visit(t,record){
  const [md,ad]=at(t),depth=!eligible.has(ad)?0:eligible.has(md)?2:1;
  const j=sign(transitAt(t,ids[0])),s=sign(transitAt(t,ids[1])),v=sign(transitAt(t,ids[2]));
  for(let l=0;l<=depth;l++)record(controls[l]);
  for(const x of targets){
   const masks=x.points.map(p=>testMasks(j,s,v,p));
   for(let k=0;k<5;k++){
    const req=required[k];
    if(masks.some(m=>(m&req)===req))for(let l=0;l<=depth;l++)record(x.groups[k][l]);
   }
  }
 }
 for(let ms=Date.UTC(year+18,month-1,day);ms<Date.UTC(year+45,month-1,day);ms+=86400000){
  const y=new Date(ms).getUTCFullYear();
  visit(ms/86400000+2440588-tzOffset/24,r=>r.counts.set(y,(r.counts.get(y)||0)+1));
 }
 for(const r of rows)r.picks=shortlist(r.counts).map(p=>p.year);
 for(let i=0;i<rows.length;i+=3)for(let k=1;k<3;k++)
  for(const [y,n] of rows[i+k].counts)check.ok(n<=rows[i+k-1].counts.get(y));
 return {rows,visit};
}
async function run(){
 await page.startSwiss();
 check.equal(testMasks(8,10,6,0),7);
 check.equal(testMasks(1,1,1,0),0);
 const prior=Object.values(pools).flat(),details=[];
 for(const row of [...prior,...fresh]){
  const {rows}=chart(row.slice(1,5));
  const event=Number(String(row[5]).slice(0,4));
  check.equal(rows.length,123);
  for(const {counts,...r} of rows){
   check.ok(r.picks.length<=3);
   details.push({...r,name:row[0],group:prior.includes(row)?124:6,event,hit:+r.picks.includes(event),days:counts.get(event)||0,active:counts.size});
  }
 }
 const summary=details.slice(0,123).map(({chart,key,contact,condition})=>{
  const a=details.filter(r=>r.chart===chart&&r.key===key&&r.contact===contact&&r.condition===condition);
  check.equal(new Set(a.map(r=>r.name)).size,130);
  const hits=a.filter(r=>r.hit);
  return {chart,key,contact,condition,hits:hits.length,six:hits.filter(r=>r.group===6).length,
   empty:a.filter(r=>!r.picks.length).length,mean:+(a.reduce((s,r)=>s+r.picks.length,0)/130).toFixed(2)};
 });
 check.equal(summary[1].hits,7);check.equal(summary[2].hits,9);
 fs.writeFileSync("transit-results.json",JSON.stringify({summary,details}));
 console.table([...summary].slice(3).sort((a,b)=>b.hits-a.hits).slice(0,8));
}
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1});
else module.exports={chart,start:()=>page.startSwiss()};
