/* Marriage rule registry: candidate references are not verified quotations. */
(function(root){
"use strict";
const candidates=[
["PAR-01","Parashari","Brihat Parashara Hora Shastra","Jaya Bhava","Seventh house and lord","marriage-yoga"],
["PAR-02","Parashari","Phaladeepika","10.12–14 (candidate locator)","Marriage timing and transit","timing"],
["PAR-03","Parashari","Jataka Parijata","14.28–30, 14.46 (candidate locators)","Marriage timing","timing"],
["LEG-01","Legacy","Existing application","renderLifeAnalysis","MD tenth lord and AD eighth lord","timing"],
["LEG-02","Legacy","Existing application","renderLifeAnalysis","MD seventh lord and AD seventh-house occupant","timing"],
["AV-01","Ashtakavarga","C. S. Patel (secondary reference to locate)","Unconfirmed","Venus shodhyapinda and seventh-sign bindus; remainder convention unresolved","timing"],
["JAI-01","Jaimini","Jaimini Sutras","Unconfirmed","Upapada, Darakaraka and Chara Dasha; variant conventions unresolved","timing"],
["TR-01","Modern transit","K. N. Rao methodology (reference to locate)","Unconfirmed","Jupiter–Saturn double transit","timing"],
["KP-01","KP","KP Readers (edition and passage to locate)","Unconfirmed","Seventh cusp sublord and 2/7/11 significators","timing"]
];
const rules=Object.freeze(candidates.map(([ruleId,tradition,sourceBook,locator,interpretation,category])=>Object.freeze({
ruleId,tradition,sourceBook,locator,interpretation,category,
sourceText:null,edition:null,chapter:null,verse:null,conditions:null,
verificationStatus:"unverified",enabled:false
})));
function isEligible(rule){
return !!rule && rule.enabled===true && rule.verificationStatus==="verified" &&
["sourceBook","sourceText","edition","locator"].every(k=>typeof rule[k]==="string"&&rule[k].trim().length>0) &&
typeof rule.conditions==="function";
}
function activeRules(){return rules.filter(isEligible);}
function getRule(id){return rules.find(r=>r.ruleId===id)||null;}
const api=Object.freeze({rules,isEligible,activeRules,getRule});
if(typeof module!=="undefined"&&module.exports)module.exports=api;
else root.MarriageRules=api;
})(globalThis);
