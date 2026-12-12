/* Phaladeepika IV.1-24: research-only, explicit input units (rupa).
Source: https://sanskritdocuments.org/doc_z_misc_sociology_astrology/phaladIpika.html
No invented interpolation or substitution of Parashari components. */
(function(root){
"use strict";
const minimum=Object.freeze({Sun:6.5,Moon:6,Mars:5,Mercury:7,Jupiter:6.5,Venus:5.5,Saturn:5});
const components=Object.freeze(["kala","cheshta","uchcha","dig","ayana","sthana"]);
const audit=Object.freeze(["Six categories; temporal conditions","Motion, exaltation, direction, ayana conditions","Varga and house strength; natural order","Retrogression and obscured rays","Special strengths and nodes","Ascendant and sign strength","Dignity fractions","Alternative angular ranking","Aspect doctrine","Natural friendship","Benefic efficacy and lunar strength","Lunar indices; time basis needs verification","Lunar kriya results","Lunar kriya results","Lunar kriya results","Lunar avastha results","Lunar vela results","Lunar vela results","Lunar vela results","Application of lunar indices","Priority of lunar phase and positional strength","Minimum totals","Sum of six strengths","House strength; separate from planetary total"]);
function dignity(kind){
 const values={exalted:1,moolatrikona:.75,own:.5,friend:.25,debilitated:0,combust:0};
 return Object.hasOwn(values,kind)?values[kind]:null;
}
function houseStrength(h){if(!Number.isInteger(h)||h<1||h>12)throw new RangeError("House 1-12 required");return [1,.5,.25][(h-1)%3];}
function total(planet,parts,provenance){
 if(!Object.hasOwn(minimum,planet))throw new RangeError("Seven classical planets only");
 const missing=components.filter(k=>!Number.isFinite(parts?.[k])||parts[k]<0);
 const sum=missing.length?null:components.reduce((s,k)=>s+parts[k],0);
 return {planet,minimum:minimum[planet],total:sum,meetsMinimum:sum===null?null:sum>=minimum[planet],missing,provenance:provenance??null,status:"research-only",eligibleForMarriage:false};
}
function compare(a,b){if(a.total===null||b.total===null)return {status:"incomplete",winner:null};return {status:a.total===b.total?"tie":"ranked",winner:a.total===b.total?null:a.total>b.total?a.planet:b.planet};}

// IV.1-2: textual conditions, not numerical interpolation.
const dayPlanets=["Sun","Jupiter","Saturn"], nightPlanets=["Mars","Moon","Venus"];
const directionHouse=Object.freeze({Sun:10,Mars:10,Moon:4,Venus:4,Mercury:1,Jupiter:1,Saturn:7});
const southPlanets=["Mercury","Saturn","Moon"];
function conditions(planet,input){
 if(!Object.hasOwn(minimum,planet))throw new RangeError("Unknown planet");
 const {daytime,house,ayana,retrograde,fullMoon,periodLords}=input;
 const temporal=planet==="Mercury"?true:typeof daytime==="boolean"?(daytime?dayPlanets:nightPlanets).includes(planet):null;
 const directional=Number.isInteger(house)&&house>=1&&house<=12?house===directionHouse[planet]:null;
 const ayanaFavored=["north","south"].includes(ayana)?ayana===(southPlanets.includes(planet)?"south":"north"):null;
 const motion=planet==="Moon"?(typeof fullMoon==="boolean"?fullMoon:null):planet==="Sun"?(["north","south"].includes(ayana)?ayana==="north":null):typeof retrograde==="boolean"?retrograde:null;
 const temporalLordParts={};
 for(const [key,value] of Object.entries({year:.25,month:.5,day:.75,hour:1})){
 const lord=periodLords?.[key];temporalLordParts[key]=Object.hasOwn(minimum,lord)?(lord===planet?value:0):null;
 }
 return {temporal,directional,ayanaFavored,motion,temporalLordParts,status:"textual-conditions-only"};
}
// Linear angular interpolation is a separate conventional model, not stated in IV.2.
const exaltation=Object.freeze({Sun:10,Moon:33,Mars:298,Mercury:165,Jupiter:95,Venus:357,Saturn:200});
function conventionalUchcha(planet,longitude){
 if(!Object.hasOwn(exaltation,planet)||!Number.isFinite(longitude))throw new TypeError("Invalid planet or longitude");
 const d=((longitude-exaltation[planet]+180)%360+360)%360-180;
 return {rupa:1-Math.abs(d)/180,method:"conventional-linear",classicalFormulaVerified:false};
}

const api=Object.freeze({minimum,components,audit,dignity,houseStrength,total,compare,conditions,conventionalUchcha});
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.MarriagePhaladeepikaBala=api;
})(globalThis);
