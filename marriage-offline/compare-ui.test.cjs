const vm=require("node:vm"),fs=require("node:fs"),assert=require("node:assert/strict");
const script=fs.readFileSync("Annual.html","utf8").split("<script>")[1].split("</script>")[0];
const els={};
function elem(){return {value:"",items:[],append(x){this.items.push(x)},replaceChildren(...x){this.items=x}}}
global.document={getElementById:id=>els[id]??=elem(),createElement:elem};
global.Option=class{};
let blob;
URL.createObjectURL=b=>{blob=b;return "blob:offline"};
URL.revokeObjectURL=()=>{};
global.Worker=class {
 terminate(){}
 async postMessage(data){
  assert.equal(data.birth.length,4);
  const ctx=vm.createContext({WebAssembly,URL,Blob,DecompressionStream,Response,TextDecoder,TextEncoder,atob,location:{href:"blob:offline"},console,performance,setTimeout,clearTimeout,postMessage:data=>this.onmessage({data})});
  vm.runInContext(await blob.text(),ctx);
  await ctx.onmessage({data});
  assert.equal(els.results.items.length,8);
  assert.equal(els.shift.items.length,7);
  assert.match(els.results.items[0].items[1].textContent,/2011/);
  assert.match(els.results.items[0].items[2].textContent,/✗.*✓/);
  els.shift.value="-5";
  els.shift.onchange();
  assert.equal(els.results.items.length,8);
  els.form.oninput();
  assert.equal(els.results.items.length,0);
  console.log("Passed worker, time shifts, year comparison, reset");
 }
};
vm.runInThisContext(script);
for(const [k,v] of Object.entries({dob:"1980-10-21",clock:"10:46",zone:-7,lat:34.05,lon:-118.25,events:"2000,2011"}))document.getElementById(k).value=v;
els.form.onsubmit({preventDefault(){}});
