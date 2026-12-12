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
const api=Object.freeze({minimum,components,audit,dignity,houseStrength,total,compare});
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.MarriagePhaladeepikaBala=api;
})(globalThis);
