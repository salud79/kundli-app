// node marriage-offline/compare.cjs after building engine.js
const {code,fresh}=require("./annual.cjs");
const fs=require("node:fs"),vm=require("node:vm"),check=require("node:assert/strict");
global.location={href:"file:///C:/app/"};
vm.runInThisContext(code);
async function run(){
 const rows=[];
 for(const [group,sample] of [["six",fresh],["prior",Object.values(pools).flat()]]){
  for(const row of sample){
   const results=[];
   global.postMessage=m=>{if(m.error)throw Error(m.error);if(m.comparisons)results.push(m)};
   await onmessage({data:{birth:row.slice(1,5),shifts:group==="six"?shifts:[0]}});
   check.equal(results.length,group==="six"?7:1);
   const event=Number(String(row[5]).slice(0,4));
   for(const {shift,comparisons} of results){
    check.equal(comparisons.length,8);
    for(const {method,picks,active} of comparisons){
     const years=picks.map(p=>p.year);
     check.ok(years.length<=3 && new Set(years).size===years.length);
     rows.push({group,name:row[0],shift,method,years:years.join(" | "),days:picks.map(p=>p.count).join(" | "),active,event,hit:Number(years.includes(event)),selected:years.length});
    }
   }
  }
 }
 const summary=[];
 for(const group of ["prior","six"]){
  for(const method of new Set(rows.map(r=>r.method))){
   const base=rows.filter(r=>r.group===group && !r.shift && r.method===method);
   const hits=base.filter(r=>r.hit).length,empty=base.filter(r=>!r.selected).length;
   check.equal(base.length,group==="prior"?124:6);
   if(method==="all")check.deepEqual([hits,empty],group==="prior"?[5,53]:[0,2]);
   summary.push({group,method,hits,miss:base.length-hits-empty,empty,meanYears:+(base.reduce((n,r)=>n+r.selected,0)/base.length).toFixed(2)});
  }
 }
 console.table(summary);
 for(const [file,table] of [["comparison",rows],["summary",summary]]){
  fs.writeFileSync(file+".csv",[Object.keys(table[0]),...table.map(Object.values)].map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(",")).join("\r\n"));
 }
}
run().catch(e=>{console.error(e);process.exitCode=1});
