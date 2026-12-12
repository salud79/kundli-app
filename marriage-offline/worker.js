const pools = {public: publicRows, india: indiaRows, dated: [...cases,...earlierCases]};
const shifts = [0,-1,1,-2,2,-5,5];
function analyse(row, offsets) {
  const [name,birth,tzOffset,latitude,longitude,event,zone] = row;
  const calendar = localCalendar(zone);
  const [y,m,d] = birth.split("T")[0].split("-").map(Number);
  const start = Date.UTC(y+18,m-1,d), end = Date.UTC(y+45,m-1,d);
  const [ey,em] = event.split("-").map(Number);
  const [ms,me] = calendar.month(ey,em);
  const day = event.length === 10 ? calendar.day(event) : null;
  const year = [calendar.month(ey,1)[0],calendar.month(ey+1,1)[0]];
  const bounds = [start,end].map(t=>calendar.day(new Date(t).toISOString().slice(0,10))[0]);
  const span=[];
  for(let i=y+18;i<=y+45;i++){
    const a=Math.max(bounds[0],calendar.month(i,1)[0]);
    const b=Math.min(bounds[1],calendar.month(i+1,1)[0]);
    if(b>a) span.push([i,a,b]);
  }
  const samples = offsets.map(offset=>{
    const dt = new Date(Date.parse(birth+"Z")+offset*60000);
    const data = page.calculate({year:dt.getUTCFullYear(),month:dt.getUTCMonth()+1,
      day:dt.getUTCDate(),hour:dt.getUTCHours(),minute:dt.getUTCMinutes(),tzOffset,latitude,longitude});
    const at = evaluate(data,true,true);
    const venus = windows(data,...(offset?year:bounds));
    const match = (a,b)=>venus.some(w=>w.start<b && w.end>a);
    return {offset,at,match,stats:{},ages:yr=>lifeYears(data,dt.toISOString(),String(yr))};
  });
  let lastMonth="", months=0;
  for(let date=start;date<end;date+=86400000){
    const iso = new Date(date).toISOString().slice(0,10);
    const key = iso.slice(0,7);
    const yr=Number(iso.slice(0,4)), sameYear=yr===ey;
    if(key!==lastMonth){lastMonth=key; months++;}
    const t = zone==="UTC" ? date/86400000+2440588 :
      zone==="Asia/Kolkata" ? date/86400000+2440588-5.5/24 :
      calendar.day(iso).reduce((a,b)=>(a+b)/2);
    for(const s of samples){
      if(s.offset && !sameYear) continue;
      const result=s.at(t);
      for(const method in result){
        const st=s.stats[method]??={year:false,month:false,day:false,count:0,years:new Set()};
        if(!result[method]) continue;
        st.years.add(yr);
        if(st.last!==key){st.count++;st.last=key;}
        if(sameYear) st.year=true;
        if(key===event.slice(0,7)) st.month=true;
        if(iso===event) st.day=true;
      }
    }
  }
  return samples.flatMap(s=>{
    const extra=list=>s.offset?[null,null]:[list.length,list.join(", ")];
    s.stats.VenusPair={years:span.filter(([,a,b])=>s.match(a,b)).map(([i])=>i),year:s.match(...year),month:s.match(ms,me),day:day && s.match(...day)};
    const ages=Object.entries(s.ages(ey)).map(([method,hit])=>[name,event,s.offset,method,+hit,null,null,null,...extra(span.map(([i])=>i).filter(i=>s.ages(i)[method]))]);
    return Object.entries(s.stats).map(([method,st])=>[name,event,s.offset,method,+st.year,+st.month,
      day?+st.day:null,!s.offset && st.count!=null?st.count/months:null,...extra([...st.years])]).concat(ages);
  });
}
globalThis.onmessage=async ({data})=>{
  try{
    await page.startSwiss();
    const rows=data.group==="all"?Object.values(pools).flat():pools[data.group];
    for(let i=0;i<rows.length;i++){
      postMessage({progress:i,total:rows.length,name:rows[i][0]});
      const results=analyse(rows[i],data.sensitive?shifts:[0]);
      postMessage({results});
    }
    postMessage({done:true});
  }catch(e){postMessage({error:String(e.message || e)})}
};
