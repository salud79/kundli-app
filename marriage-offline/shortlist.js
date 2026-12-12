// Freeze before checking new marriage years. No event or cohort data accepted.
// Rank by days satisfying the existing five-way intersection at local
// midpoint, from 18th birthday inclusive to 45th exclusive. Never split
// a tie at the third slot. Abstain if no complete group fits.
function shortlist(days) {
  const groups = new Map();
  for (const [year,count] of days) {
    if (count<=0) continue;
    if (!groups.has(count)) groups.set(count,[]);
    groups.get(count).push(year);
  }
  const picks=[];
  for(const count of [...groups.keys()].sort((a,b)=>b-a)){
    const group=groups.get(count);
    if(picks.length+group.length>3)break;
    for(const year of group.sort((a,b)=>a-b))picks.push({year,count});
  }
  return picks;
}
