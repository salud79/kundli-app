/* Read-only adapter for existing avCompute and shodhanCompute outputs.
No change to auspicious-line tables or shodhana. Independent comparison only. */
(function(root){
"use strict";
const names=["Sun","Moon","Mars","Mercury","Jupiter","Venus","Saturn"];
const hindi=["सूर्य","चंद्र","मंगल","बुध","गुरु","शुक्र","शनि"];
const rulers=["Mars","Venus","Mercury","Moon","Sun","Mercury","Venus","Mars","Jupiter","Saturn","Saturn","Jupiter"];
function sign(x){if(!Number.isFinite(x))throw new TypeError("Invalid longitude");return Math.floor(((x%360+360)%360)/30);}
function readStrength(av,shodhan){
 return Object.fromEntries(names.map((name,i)=>{
 const p=av.planets.find(p=>p.name===hindi[i] || (i===1&&["चन्द्र","चंद्रमा","चन्द्रमा"].includes(p.name)));
 const v=shodhan.pinda[i];
 return [name,{grahaPinda:v?.[1]??null,shodhyaPinda:v?.[2]??null,ownBindus:p?.own??null,sav:p?.sav??null}];
 }));
}
function compare(a,b,values){
 const x=values[a],y=values[b];
 if(!Number.isFinite(x)||!Number.isFinite(y))return {status:"missing",winners:[]};
 return {status:x===y?"tie":"ranked",winners:x===y?[...new Set([a,b])]:[x>y?a:b],values:[x,y]};
}
function compareMarriagePairs(natal,metrics){
 const seventhLord=rulers[(sign(natal.ascendant)+6)%12];
 const lon=natal.planets[seventhLord];
 const pairs=[[rulers[sign(lon)],rulers[sign(lon*9)]],["Venus","Moon"]];
 return {seventhLord,pairs:pairs.map(([a,b])=>({planets:[a,b],comparisons:Object.fromEntries(Object.entries(metrics).map(([k,v])=>[k,compare(a,b,v)]))})),jupiterTargets:[...new Set([sign(lon),sign(lon*9)].flatMap(s=>[s,(s+4)%12,(s+8)%12]))],status:"research-only"};
}
const api=Object.freeze({readStrength,compare,compareMarriagePairs});
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.MarriageStrength=api;
})(globalThis);
