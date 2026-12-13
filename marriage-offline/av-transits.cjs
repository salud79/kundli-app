// From repo root run node marriage-offline/build.cjs then node marriage-offline/av-transits.cjs
// Exploratory Lahiri transit signs to natal D1/D9 signs. No live prediction.
const {code,fresh}=require("./annual.cjs");
const vm=require("node:vm"),fs=require("node:fs"),check=require("node:assert/strict");
global.location={href:"file:///C:/app/"};
vm.runInThisContext(code);
const contacts=["J","S","V","JS","JSV"];
const conditions=["free","B","S","BS","P","BSP","star"];
function testMasks(j,s,v,target){
 return ([0,4,6,8].includes(wrap(target-j))?1:0) |
        ([0,2,6,9].includes(wrap(target-s))?2:0) |
        ([0,6].includes(wrap(target-v))?4:0);
}
const required=[1,2,4,3,7];
// Use native SAV including Lagna as supplied by the app. Majority BAV >=5
// and the app band SAV >=30 are experimental screens, not classical promises.
// P = Jupiter in Venus shodhya-pinda target star OR sign. No node proxies.
function chart([birth,tzOffset,latitude,longitude]){
 const [year,month,day,hour,minute]=birth.split(/[-T:]/).map(Number);
 const data=page.calculate({year,month,day,hour,minute,tzOffset,latitude,longitude});
 const av=page.avCompute(data),sh=page.shodhanCompute(data,av);
 const sav=Array(12);
 for(const row of av.rows){
  sav[row.signIndex]=row.sav;
  check.equal(row.sav,sh.raw[row.signIndex].reduce((s,n)=>s+n,0));
  for(const [i,key] of [[4,"jup"],[6,"sat"],[5,"ven"]])check.equal(row.b[key],sh.raw[row.signIndex][i]);
 }
 const pinda=strength.readStrength(av,sh).Venus.shodhyaPinda;
 const target=venusTargets(pinda,sh.raw[wrap(data.planets[5].signIndex+6)][5]);
 const rows=[],groups=[];
 for(const [chart,of] of [["D1",sign],["D9",ninth]]){
  const seventh=wrap(of(data.lagna.longitude)+6),lord=of(data.planets[rulers[seventh]].longitude),venus=of(data.planets[5].longitude);
  for(const [key,points] of Object.entries({seventh:[seventh],lord:[lord],venus:[venus],any:[...new Set([seventh,lord,venus])]})){
   const tests=contacts.map(contact=>conditions.map(condition=>{
    const r={chart,key,contact,condition,counts:new Map()};
    rows.push(r);return r;
   }));
   groups.push({points,tests});
  }
 }
 const ids=[4,6,5].map(i=>page.SWISS_IDS[i]);
 const masks=new Array(12);
 function visit(t,record){
  const gl=transitAt(t,ids[0]),j=sign(gl),s=sign(transitAt(t,ids[1])),v=sign(transitAt(t,ids[2]));
  const B=(sh.raw[j][4]>=5?1:0)|(sh.raw[s][6]>=5?2:0)|(sh.raw[v][5]>=5?4:0);
  const S=(sav[j]>=30?1:0)|(sav[s]>=30?2:0)|(sav[v]>=30?4:0);
  const star=Math.floor(gl*27/360)===target.star,P=star||j===target.sign;
  for(let i=0;i<12;i++)masks[i]=testMasks(j,s,v,i);
  for(const g of groups){
   for(let k=0;k<5;k++){
    const req=required[k];
    if(!g.points.some(p=>(masks[p]&req)===req))continue;
    const a=g.tests[k],b=(B&req)===req,h=(S&req)===req;
    record(a[0]);if(b)record(a[1]);if(h)record(a[2]);if(b&&h)record(a[3]);
    if(P)record(a[4]);if(b&&h&&P)record(a[5]);if(star)record(a[6]);
   }
  }
 }
 for(let ms=Date.UTC(year+18,month-1,day);ms<Date.UTC(year+45,month-1,day);ms+=86400000){
  const y=new Date(ms).getUTCFullYear();
  visit(ms/86400000+2440588-tzOffset/24,r=>r.counts.set(y,(r.counts.get(y)||0)+1));
 }
 for(const r of rows)r.picks=shortlist(r.counts).map(p=>p.year);
 for(let i=0;i<rows.length;i+=7)for(const [a,b] of [[1,0],[2,0],[3,1],[3,2],[4,0],[5,3],[5,4],[6,4]])
  for(const [y,n] of rows[i+a].counts)check.ok(n<=rows[i+b].counts.get(y));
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
  check.equal(rows.length,280);
  for(const {counts,...r} of rows){
   check.ok(r.picks.length<=3);
   details.push({...r,name:row[0],group:prior.includes(row)?124:6,event,hit:+r.picks.includes(event),days:counts.get(event)||0,active:counts.size});
  }
 }
 const summary=details.slice(0,280).map(({chart,key,contact,condition})=>{
  const a=details.filter(r=>r.chart===chart&&r.key===key&&r.contact===contact&&r.condition===condition);
  check.equal(new Set(a.map(r=>r.name)).size,130);
  const hits=a.filter(r=>r.hit);
  return {chart,key,contact,condition,hits:hits.length,six:hits.filter(r=>r.group===6).length,
   empty:a.filter(r=>!r.picks.length).length,mean:+(a.reduce((s,r)=>s+r.picks.length,0)/130).toFixed(2)};
 });
 check.equal(summary.length,280);
 fs.writeFileSync("av-results.json",JSON.stringify({summary,details}));
 console.table([...summary].slice(3).sort((a,b)=>b.hits-a.hits).slice(0,8));
}
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1});
else module.exports={chart,start:()=>page.startSwiss()};
