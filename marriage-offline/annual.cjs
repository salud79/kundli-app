// Node 22+, run from repository root after node marriage-offline/build.cjs
const fs=require("node:fs"),vm=require("node:vm"),check=require("node:assert/strict");
const fresh=[
 [
  "Kim Kardashian",
  "1980-10-21T10:46",
  -7,
  34.05,
  -118.25,
  2000,
  "https://www.astro.com/adbvip/adbvip_10_21.htm",
  "https://people.com/kim-kardashian-makes-rare-comment-about-unconventional-bridal-look-she-wore-for-damon-thomas-wedding-11700083"
 ],
 [
  "Britney Spears",
  "1981-12-02T01:30",
  -6,
  31.25,
  -90.45,
  2004,
  "https://www.astro.com/adbvip/adbvip_12_02.htm",
  "https://people.com/britney-spears-life-in-photos-11834945"
 ],
 [
  "Miley Cyrus",
  "1992-11-23T16:19",
  -6,
  36.166666666666664,
  -86.78333333333333,
  2018,
  "https://www.astro.com/adbvip/adbvip_11_23.htm",
  "https://people.com/celebrity-couples-who-split-after-making-met-gala-debut-11963190"
 ],
 [
  "Ariana Grande",
  "1993-06-26T21:16",
  -4,
  26.366666666666667,
  -80.08333333333333,
  2021,
  "https://www.astro.com/adbvip/adbvip_06_26.htm",
  "https://people.com/who-has-ariana-grande-dated-11993777"
 ],
 [
  "Sophia Loren",
  "1934-09-20T14:10",
  1,
  41.9,
  12.483333333333333,
  1957,
  "https://www.astro.com/adbvip/adbvip_09_20.htm",
  "https://www.washingtonpost.com/archive/local/2007/01/11/carlo-ponti-94/233c0b39-d411-4eaa-b89c-0f95d45cecc9/"
 ],
 [
  "Beyonce",
  "1981-09-04T21:47",
  -5,
  29.766666666666666,
  -95.36666666666666,
  2008,
  "https://www.astro.com/adbvip/adbvip_09_04.htm",
  "https://people.com/inside-beyonce-jay-z-wedding-11941874"
 ]
];
const read=name=>fs.readFileSync("marriage-offline/"+name,"utf8");
const code=fs.readFileSync("engine.js","utf8")+"\n"+read("shortlist.js")+"\n"+String.raw`
function annual([birth,tzOffset,latitude,longitude],shift){
  const dt=new Date(Date.parse(birth+"Z")+shift*60000);
  const year=dt.getUTCFullYear(),month=dt.getUTCMonth()+1,day=dt.getUTCDate();
  const data=page.calculate({year,month,day,hour:dt.getUTCHours(),minute:dt.getUTCMinutes(),tzOffset,latitude,longitude});
  const at=evaluate(data,true,true),variants=["all","noPhala","noTransit","noAV","noChara","noKP","fourPlus","threePlus"];
  const counts=variants.map(()=>new Map());
  const end=Date.UTC(year+45,month-1,day);
  for(let d=Date.UTC(year+18,month-1,day);d<end;d+=86400000){
    const r=at(d/86400000+2440588-tzOffset/24);
    const flags=[r.Phala_any,r.double,r.AV_any,r.jaimini,r.KP];
    const n=flags.filter(Boolean).length;
    if((n===5)!==r.joint)throw Error("joint mismatch");
    if(n<3)continue;
    const y=new Date(d).getUTCFullYear();
    const matches=[r.joint,...flags.map(f=>n-Number(f)===4),n>=4,n>=3];
    matches.forEach((match,i)=>{
      if(match)counts[i].set(y,(counts[i].get(y)||0)+1);
    });
  }
  const comparisons=counts.map((days,i)=>({method:variants[i],picks:shortlist(days),active:days.size}));
  return {...comparisons[0],comparisons};
}
globalThis.onmessage=async ({data})=>{
  try{
    await page.startSwiss();
    for(const shift of data.shifts)postMessage({shift,...annual(data.birth,shift)});
    postMessage({done:true});
  }catch(e){postMessage({error:e.message})}
};
`;
if(require.main!==module){module.exports={code,fresh}}else if(process.argv.includes("--build")){
 const html=read("annual.html").replace("/*SOURCE*/",()=>JSON.stringify(code).replaceAll("<","\\u003c"));
 fs.writeFileSync("Annual.html",html);
}else{
 global.location={href:"file:///C:/app/"};
 vm.runInThisContext(code);
 check.deepEqual(shortlist(new Map()),[]);
 check.deepEqual(shortlist(new Map([[1,3],[2,2],[3,2],[4,2]])),[{year:1,count:3}]);
 check.equal(shortlist(new Map([[1,1],[2,1],[3,1],[4,1]])).length,0);
 check.equal(shortlist(new Map([[1,1],[2,2],[3,3],[4,4]]))[0].year,4);
 const prior=Object.values(pools).flat();
 check.equal(prior.length,124);
 const report=[["group","name","minute_shift","selected_years","joint_days","active_years","event","hit"]];
 async function run(){
   for(const row of process.argv.includes("--prior")?prior:fresh){
     const isNew=fresh.includes(row);
     if(isNew)check.ok(!prior.some(p=>p[0]===row[0] || p[1].slice(0,10)===row[1].slice(0,10)));
     const results=[];
     global.postMessage=m=>{if(m.error)throw Error(m.error);if(m.picks)results.push(m)};
     await onmessage({data:{birth:row.slice(1,5),shifts:isNew?shifts:[0]}});
     check.equal(results.length,isNew?7:1);
     const event=Number(String(row[5]).slice(0,4));
     for(const {shift,picks,active} of results){
       const years=picks.map(p=>p.year);
       check.ok(years.length<=3);
       report.push([isNew?"new":"prior",row[0],shift,years.join(" | "),picks.map(p=>p.count).join(" | "),active,event,+years.includes(event)]);
     }
   }
   const base=report.slice(1).filter(r=>!r[2]);
   if(base.length===6)console.table(base);
   console.log(base.length,base.filter(r=>r[7]).length,base.filter(r=>!r[3]).length);
   fs.writeFileSync(base.length===6?"new.csv":"prior.csv",report.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(",")).join("\r\n"));
 }
 run().catch(e=>{console.error(e);process.exitCode=1});
}
