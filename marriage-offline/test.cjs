// Run from repository root after node marriage-offline/build.cjs
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
global.location={href:"file:///C:/offline/"};
const rows=[];
global.postMessage=m=>{
  if(m.error) throw Error(m.error);
  if(m.results) rows.push(...m.results);
};
vm.runInThisContext(fs.readFileSync("engine.js","utf8"));
onmessage({data:{group:"all",sensitive:true}}).then(()=>{
assert.equal(rows.length,124*7*33);
const key=r=>JSON.stringify(r.slice(0,4));
const byKey=new Map(rows.map(r=>[key(r),r]));
assert.equal(byKey.size,rows.length);
if(fs.existsSync('phase1.json')){
 const old=require('./phase1.json');
 const diff=old.filter(r=>JSON.stringify(byKey.get(key(r)).slice(0,8))!==JSON.stringify(r));
 console.log('prior',old.length,'diff',diff.length);
}
for(const r of rows.filter(r=>!r[2])){
 const list=r[9]?r[9].split(', '):[];
 assert.equal(r[8],new Set(list).size);
 assert.equal(r[4],+list.includes(r[1].slice(0,4)));
}
vm.runInThisContext(fs.readFileSync('marriage-offline/excel.js','utf8'));
for(const [name,,n,y,m,,,c,a] of summary(rows).filter(x=>!x[1]))console.log(name,y,m,a);
const joint=rows.filter(r=>r[2]===0 && r[3]==='joint');
assert.equal(joint.length,124);
assert.equal(joint.filter(r=>r[4]).length,7);
assert.equal(joint.filter(r=>r[8]===1).length,15);
assert.equal(joint.filter(r=>r[8]===1 && r[4]).length,0);
return excel(rows,'124').arrayBuffer().then(a=>fs.writeFileSync('check.xlsx',Buffer.from(a)));
}).catch(e=>{console.error(e);process.exitCode=1});
