const fs=require("fs");
const read=p=>fs.readFileSync(["ui.html","excel.js","worker.js"].includes(p)?"marriage-offline/"+p:p,"utf8").replace(/\r/g,"");
const html=read("index.html"), test=read("marriage-validation.cjs");
const between=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const engine=[
  read("swiss-08fb05f6c708.js").replace("create({wasmBinary:", "create({locateFile:file=>file,wasmBinary:"),
  ...["marriage-phaladeepika-bala.js","marriage-chart-bala.js","marriage-parashari.js","marriage-strength.js"].map(read),
  "const page=(()=>{",
  between(html,"var AV_ORDER =","function avSvg("),
  between(html,"const RASHI_FACTORS =","function workbookTable("),
  between(html,"var DEG =","var HOUSES ="),
  html.match(/const YOGAS = .*/)[0],
  between(html,"function karana(","function birthChartSvg("),
  "return {avCompute,shodhanCompute,dasha,dashaChildren,startSwiss,calculate,swissBody,SWISS_IDS,get swiss(){return swiss}};})();",
  between(test,"const cases =","// Count a month"),
  "const assert={ok(x){if(!x)throw Error('Invalid calculation')}};const strength=MarriageStrength,parashari=MarriageParashari;",
  between(read("marriage-methods.cjs"),"const order =","function audit("),
  between(read("marriage-venus.cjs"),"const venus =","function check("),
  "const publicRows="+read("marriage-holdout.json")+";const indiaRows="+read("marriage-india.json")+";",
  read("worker.js")
].join("\n");
new Function(engine);
fs.writeFileSync("engine.js",engine);
fs.writeFileSync("NikhilJyoti.html",read("ui.html").replace("/*ENGINE*/",()=>JSON.stringify(engine).replaceAll("<","\\u003c")).replace("/*EXCEL*/",()=>read("excel.js")));
