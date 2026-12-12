/* Research-only predicates: Phaladeepika 10.12–13.
Sources: https://sanskritdocuments.org/doc_z_misc_sociology_astrology/phaladIpika.html
https://kundalivigyan.com/phaladeepika/10-kalatra-bhav
Whole-sign houses; full aspects of seven visible planets; nodes excluded. */
(function(root){
"use strict";
const planets=["Sun","Moon","Mars","Mercury","Jupiter","Venus","Saturn"];
const rulers=["Mars","Venus","Mercury","Moon","Sun","Mercury","Venus","Mars","Jupiter","Saturn","Saturn","Jupiter"];
function norm(x){if(!Number.isFinite(x))throw new TypeError("Invalid longitude");return ((x%360)+360)%360;}
const sign=x=>Math.floor(norm(x)/30);
const navamsa=x=>sign(norm(x)*9);
const trines=s=>[s,(s+4)%12,(s+8)%12];
function natalContext(natal){
 const asc=sign(natal.ascendant), seventh=(asc+6)%12;
 const firstLord=rulers[asc], seventhLord=rulers[seventh];
 const positions=Object.fromEntries(planets.map(p=>[p,sign(natal.planets[p])]));
 const occupants=planets.filter(p=>positions[p]===seventh);
 const aspecting=planets.filter(p=>{
 const offsets=p==="Mars"?[3,6,7]:p==="Jupiter"?[4,6,8]:p==="Saturn"?[2,6,9]:[6];
 return offsets.includes((seventh-positions[p]+12)%12);
 });
 return {firstLord,seventhLord,seventh,occupants,aspecting,dashaLords:[...new Set([seventhLord,...occupants,...aspecting])],
 targets:[...new Set([...trines(positions[firstLord]),...trines(navamsa(natal.planets[firstLord]))])]};
}
function phaladeepika1012(natal,transit){
 const c=natalContext(natal);
 return {ruleId:"PH-10-12",matchedPlanets:[...new Set(["Venus",c.seventhLord])].filter(p=>c.targets.includes(sign(transit[p]))),targetSigns:c.targets};
}
function phaladeepika1013(natal,transit,dashaLord){
 const c=natalContext(natal);
 return {ruleId:"PH-10-13",matched:c.dashaLords.includes(dashaLord)&&sign(transit[c.firstLord])===c.seventh,eligibleDashaLords:c.dashaLords};
}
const api=Object.freeze({natalContext,phaladeepika1012,phaladeepika1013});
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.MarriageParashari=api;
})(globalThis);
