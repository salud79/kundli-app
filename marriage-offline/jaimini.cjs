// Node 22+, from root: node marriage-offline/build.cjs then node marriage-offline/jaimini.cjs
// BPHS: Sanskrit Documents par0110 ch.8, par2130 pada and upapada,
// par3140 ch.32. Timing combinations are experiments, not textual claims.
const {code,fresh}=require("./annual.cjs");
const vm=require("node:vm"),fs=require("node:fs"),check=require("node:assert/strict");
global.location={href:"file:///C:/app/"};
vm.runInThisContext(code);
function sees(s,p){
 if(s===p)return false;
 if(s%3===2)return p%3===2;
 return s%3+p%3===1 && ![1,11].includes(wrap(p-s));
}
function linked(s,p,mode){
 return mode==="same"?s===p:mode==="aspect"?sees(s,p):s===p||sees(s,p);
}
function chart([birth,tzOffset,latitude,longitude]){
 const [year,month,day,hour,minute]=birth.split(/[-T:]/).map(Number);
 const data=page.calculate({year,month,day,hour,minute,tzOffset,latitude,longitude});
 const at=dashaAt(data.dasha.periods),period=chara(data,true);
 const ctx=parashari.natalContext({ascendant:data.lagna.longitude,planets:Object.fromEntries(planets.map((p,i)=>[p,data.planets[i].longitude]))});
 const eligible=new Set([...ctx.dashaLords.map(n=>names.indexOf(n)),5,rulers[wrap(ninth(data.lagna.longitude)+6)]]);
 const [UL,A7,DK]=period(data.birthJd).points;
 const points={UL,A7,DK},unique=[...new Set(Object.values(points))];
 const groups=[],rows=[];
 function add(key,mode,level){
  groups.push({key,mode,level});
  for(const gate of ["none","AD","MDAD"])rows.push({key,mode,level,gate,counts:new Map()});
 }
 add("control","-","-");add("legacy","-","AD");
 for(const key of ["UL","A7","DK","any","two"]){
  for(const mode of ["same","aspect","either"]){
   if(key==="two"&&mode==="same")continue;
   for(const level of ["MD","AD","both"])add(key,mode,level);
  }
 }
 const cache=new Map();
 function visit(t,fn){
  const p=period(t),[major,minor]=at(t);
  const depth=!eligible.has(minor)?0:eligible.has(major)?2:1;
  if(!cache.has(p)){
   const active=[];
   const ok=(s,k,m)=>k==="any"||k==="two"?unique.filter(v=>linked(s,v,m)).length>=(k==="two"?2:1):linked(s,points[k],m);
   groups.forEach(({key,mode,level},i)=>{
    if(key==="control"||(key==="legacy"?p.linked:
      (level==="AD"||ok(p.md,key,mode))&&(level==="MD"||ok(p.ad,key,mode))))active.push(i*3);
   });
   cache.set(p,active);
  }
  for(const k of cache.get(p))for(let i=0;i<=depth;i++)fn(rows[k+i]);
 }
 for(let ms=Date.UTC(year+18,month-1,day);ms<Date.UTC(year+45,month-1,day);ms+=86400000){
  const y=new Date(ms).getUTCFullYear();
  visit(ms/86400000+2440588-tzOffset/24,r=>r.counts.set(y,(r.counts.get(y)||0)+1));
 }
 for(const r of rows)r.picks=shortlist(r.counts).map(p=>p.year);
 for(let i=0;i<rows.length;i+=3)for(let k=1;k<3;k++)
  for(const [y,n] of rows[i+k].counts)check.ok(n<=rows[i+k-1].counts.get(y));
 return {rows,visit,points,period};
}
async function run(){
 await page.startSwiss();
 for(let s=0;s<12;s++){
  let n=0;
  for(let p=0;p<12;p++){check.equal(sees(s,p),sees(p,s));n+=+sees(s,p)}
  check.equal(n,3);
 }
 check.ok(!sees(0,6)&&!sees(0,1)&&sees(0,4)&&sees(2,8));
 const prior=Object.values(pools).flat(),details=[];
 for(const row of [...prior,...fresh]){
  const {rows,visit,points}=chart(row.slice(1,5));
  const [name,,,,,date,zone]=row;
  const [y,m,d]=String(date).split("-").map(Number);
  if(m){
   const cal=localCalendar(zone);
   for(let j=1;j<=new Date(Date.UTC(y,m,0)).getUTCDate();j++){
    const [lo,hi]=cal.day(new Date(Date.UTC(y,m-1,j)).toISOString().slice(0,10));
    visit((lo+hi)/2,r=>{r.month=(r.month||0)+1;if(j===d)r.day=1});
   }
  }
  check.equal(rows.length,132);
  for(const {counts,...r} of rows){
   check.ok(r.picks.length<=3);
   details.push({...r,name,date,points,group:prior.includes(row)?124:6,hit:+r.picks.includes(y),active:counts.size,days:counts.get(y)||0,month:m?r.month||0:null,day:d?r.day||0:null});
  }
 }
 const summary=details.slice(0,132).map(({key,mode,level,gate},i)=>{
  const a=details.filter((_,j)=>j%132===i);
  check.equal(new Set(a.map(r=>r.name)).size,130);
  check.equal(a.filter(r=>r.day!=null).length,10);
  check.equal(a.filter(r=>r.month!=null).length,124);
  const hits=a.filter(r=>r.hit);
  return {key,mode,level,gate,hits:hits.length,six:hits.filter(r=>r.group===6).length,
   empty:a.filter(r=>!r.picks.length).length,mean:+(a.reduce((s,r)=>s+r.picks.length,0)/130).toFixed(2),
   month:a.filter(r=>r.month).length,day:a.filter(r=>r.day).length};
 });
 check.deepEqual([summary[1].hits,summary[2].hits],[7,9]);
 fs.writeFileSync("jaimini.json",JSON.stringify({summary,details}));
 for(const key of ["legacy","UL","A7","DK","any","two"]){
  const a=summary.filter(x=>x.key===key);
  for(const gate of ["none","AD","MDAD"])console.log(Object.values(a.filter(x=>x.gate===gate).sort((a,b)=>b.hits-a.hits)[0]).join(" "));
 }
}
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1});
else module.exports={chart,start:()=>page.startSwiss()};
