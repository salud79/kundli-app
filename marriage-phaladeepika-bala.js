/* Phaladeepika IV.1-24: research-only, explicit input units (rupa).
Source: https://sanskritdocuments.org/doc_z_misc_sociology_astrology/phaladIpika.html
Numerical weights for qualitative rules must be supplied explicitly. */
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


const norm=x=>((x%360)+360)%360;
function angularDistance(a,b){if(!Number.isFinite(a)||!Number.isFinite(b))throw new TypeError("Finite angles required");return Math.abs(norm(a-b+180)-180);}
const rulers=["Mars","Venus","Mercury","Moon","Sun","Mercury","Venus","Mars","Jupiter","Saturn","Saturn","Jupiter"];
// III.4: lord-based divisions; hora and trimsamsa are not harmonic charts.
function vargaLords(longitude){
 if(!Number.isFinite(longitude))throw new TypeError("Finite longitude required");
 const l=norm(longitude),s=Math.floor(l/30),d=l-s*30,odd=s%2===0;
 const segments=odd?[[5,"Mars"],[10,"Saturn"],[18,"Jupiter"],[25,"Mercury"],[30,"Venus"]]:[[5,"Venus"],[12,"Mercury"],[20,"Jupiter"],[25,"Saturn"],[30,"Mars"]];
 return {D1:rulers[s],D2:(d<15)===odd?"Sun":"Moon",D3:rulers[(s+4*Math.floor(d/10))%12],D9:rulers[Math.floor(norm(l*9)/30)],D12:rulers[(s+Math.floor(d/2.5))%12],D30:segments.find(([end])=>d<end)[1]};
}
const friends={Sun:["Moon","Mars","Jupiter"],Moon:["Sun","Mercury"],Mars:["Sun","Moon","Jupiter"],Mercury:["Sun","Venus"],Jupiter:["Sun","Moon","Mars"],Venus:["Mercury","Saturn"],Saturn:["Mercury","Venus"]};
const neutral={Sun:["Mercury"],Moon:["Mars","Jupiter","Venus","Saturn"],Mars:["Venus","Saturn"],Mercury:["Mars","Jupiter","Saturn"],Jupiter:["Saturn"],Venus:["Mars","Jupiter"],Saturn:["Jupiter"]};
function friendship(planet,lord){if(!Object.hasOwn(friends,planet)||!Object.hasOwn(friends,lord))throw new RangeError("Unknown planet");return planet===lord?"own":friends[planet].includes(lord)?"friend":neutral[planet].includes(lord)?"neutral":"enemy";}
function vargaRelations(planet,longitude){return Object.fromEntries(Object.entries(vargaLords(longitude)).map(([k,lord])=>[k,{lord,relation:friendship(planet,lord)}]));}
// Conventional numerical models kept separate from the source's qualitative rules.
function conventionalPaksha(sun,moon){const rupa=angularDistance(sun,moon)/180;return {benefic:rupa,malefic:1-rupa,method:"conventional-linear",classicalFormulaVerified:false};}
function conventionalDig(planet,longitude,cusps){if(!Object.hasOwn(directionHouse,planet))throw new RangeError("Unknown planet");const target=cusps?.[directionHouse[planet]];return {rupa:1-angularDistance(longitude,target)/180,method:"conventional-linear",classicalFormulaVerified:false};}
function motionData(speed){if(!Number.isFinite(speed))throw new TypeError("Degrees/day required");return {speed,retrograde:speed<0,stationary:speed===0,cheshtaRupa:null};}
function declinationData(declination){if(!Number.isFinite(declination)||Math.abs(declination)>90)throw new RangeError("Invalid declination");return {declination,hemisphere:declination>0?"north":declination<0?"south":"equator",ayanaRupa:null};}

// IV.1–3, 7, 10: exact fractions and textual conditions are reported separately
// from caller-selected numerical weights. All weights and results are in rupa.
function sumRupa(parts) {
 const values = Object.values(parts);
 return values.every(Number.isFinite) ? values.reduce((sum, value) => sum + value, 0) : null;
}

function configuredRupa(value) {
 if (value == null) return null;
 if (!Number.isFinite(value) || value < 0 || value > 1) {
  throw new RangeError("Configured strength must be between 0 and 1 rupa");
 }
 return value;
}

function conditionRupa(favored, weights) {
 if (favored === null) return null;
 return configuredRupa(favored ? weights?.favored : weights?.unfavored);
}

function checkPlanet(planet) {
 if (!Object.hasOwn(minimum, planet)) throw new RangeError("Seven classical planets only");
}

// IV.1 and II.27. Moon and Mercury require their chart-specific classification.
function kalabala(planet, input = {}, weights = {}) {
 const {temporal, temporalLordParts} = conditions(planet, input);
 const {paksha, benefic} = input;
 const isBenefic = ["Moon", "Mercury"].includes(planet)
  ? (typeof benefic === "boolean" ? benefic : null)
  : ["Jupiter", "Venus"].includes(planet);
 const pakshaFavored = isBenefic === null || !["shukla", "krishna"].includes(paksha)
  ? null : isBenefic === (paksha === "shukla");
 const parts = {
  dayNight: conditionRupa(temporal, weights.dayNight),
  paksha: conditionRupa(pakshaFavored, weights.paksha),
  ...temporalLordParts
 };
 return {rupa: sumRupa(parts), parts, dayNightFavored: temporal, pakshaFavored, source: "IV.1"};
}

// IV.2, 4–5. solarAyana describes the Sun's course, independently of
// whether the Sun's declination is north or south of the equator.
function cheshtabala(planet, input = {}, weights) {
 checkPlanet(planet);
 const {fullMoon, solarAyana, speed} = input;
 const {motion: favored} = conditions(planet, {
  fullMoon,
  ayana: solarAyana,
  retrograde: Number.isFinite(speed) ? motionData(speed).retrograde : input.retrograde
 });
 return {rupa: conditionRupa(favored, weights), favored, source: "IV.2, 4–5"};
}

// IV.2. Declination is signed equatorial declination in degrees.
function ayanabala(planet, declination, weights) {
 checkPlanet(planet);
 const hemisphere = declination == null ? null : declinationData(declination).hemisphere;
 const {ayanaFavored: favored} = conditions(planet, {ayana: hemisphere});
 return {rupa: conditionRupa(favored, weights), favored, hemisphere, source: "IV.2"};
}

// I.6–7 and IV.7. Degree ranges are half-open, except that the exact
// exaltation degree takes precedence at the Moon and Mercury boundaries.
const moolatrikona = Object.freeze({
 Sun: [120, 140], Moon: [33, 60], Mars: [0, 12], Mercury: [165, 170],
 Jupiter: [240, 250], Venus: [180, 185], Saturn: [300, 320]
});

function rasiDignity(planet, longitude, relation) {
 const position = norm(longitude);
 const sign = Math.floor(position / 30);
 const peak = exaltation[planet];
 const [start, end] = moolatrikona[planet];
 if (sign === Math.floor(norm(peak + 180) / 30)) return "debilitated";
 if (position !== peak && position >= start && position < end) return "moolatrikona";
 if (sign === Math.floor(peak / 30)) return "exalted";
 return relation;
}

// IV.3, 7, 10. D2 and D30 are lord-based. Optional dignity overrides
// let the caller supply its own divisional dignity conventions for D2–D30.
// IV.8's alternative angular ranking and IV.3's qualitative sign-third
// preference are outside this house-plus-varga aggregation.
function sthanabala(planet, input = {}, weights = {}) {
 checkPlanet(planet);
 const {longitude, house, combust, vargaDignities} = input;
 const houseRupa = house == null ? null : houseStrength(house);
 const vargas = longitude == null ? {} : vargaRelations(planet, longitude);
 const parts = Object.fromEntries(Object.entries(vargas).map(([key, entry]) => {
  const kind = key === "D1"
   ? rasiDignity(planet, longitude, entry.relation)
   : vargaDignities?.[key] ?? entry.relation;
  if (dignity(kind) === null && !["neutral", "enemy"].includes(kind)) {
   throw new RangeError("Unknown varga dignity: " + kind);
  }
  const rupa = combust === true ? 0 : combust === false
   ? dignity(kind) ?? configuredRupa(weights[kind])
   : null;
  return [key, {...entry, dignity: kind, rupa}];
 }));
 const vargaRupa = longitude == null ? null : sumRupa(
  Object.fromEntries(Object.entries(parts).map(([key, entry]) => [key, entry.rupa]))
 );
 return {
  rupa: sumRupa({houseRupa, vargaRupa}),
  houseRupa,
  vargaRupa,
  vargas: parts,
  source: "IV.3, 7, 10",
  method: "additive-house-plus-six-vargas"
 };
}

// The caller provides chart facts (including the four period lords), plus
// uchchaRupa and digRupa. Optional weights are grouped as kala.dayNight,
// kala.paksha, cheshta and ayana ({favored, unfavored}), and sthana
// ({neutral, enemy}). An unavailable fact or weight yields a null component.
// Source cross-check: Sastri, Phaladeepika, 2nd ed. (1950), scan pp. 70–73.
function calculateBala(planet, input = {}, weights = {}) {
 const kala = kalabala(planet, input, weights.kala);
 const cheshta = cheshtabala(planet, input, weights.cheshta);
 const ayana = ayanabala(planet, input.declination, weights.ayana);
 const sthana = sthanabala(planet, input, weights.sthana);
 const evaluation = total(planet, {
  kala: kala.rupa, cheshta: cheshta.rupa, ayana: ayana.rupa, sthana: sthana.rupa,
  uchcha: input.uchchaRupa, dig: input.digRupa
 }, {
  source: "Phaladeepika IV.1–7, 10, 22–23",
  method: "textual-rules-with-explicit-numerical-weights"
 });
 return {...evaluation, breakdown: {kala, cheshta, ayana, sthana}};
}

const api=Object.freeze({minimum,components,audit,dignity,houseStrength,total,compare,conditions,conventionalUchcha,vargaLords,vargaRelations,friendship,conventionalPaksha,conventionalDig,motionData,declinationData,kalabala,cheshtabala,ayanabala,sthanabala,calculateBala});
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.MarriagePhaladeepikaBala=api;
})(globalThis);
