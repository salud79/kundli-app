const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
global.location = {href: "https://localhost/"};
const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
require("./swiss-08fb05f6c708.js");
global.MarriagePhaladeepikaBala = require("./marriage-phaladeepika-bala.js");
require("./marriage-chart-bala.js");
const source = html.slice(html.indexOf("var DEG ="), html.indexOf("var HOUSES =")) +
  html.match(/const YOGAS = .*/)[0] + "\n" +
  html.slice(html.indexOf("function karana("), html.indexOf("function birthChartSvg("));
const page = vm.runInThisContext("(() => {" + source +
  "return {startSwiss, calculate, swissBody, SWISS_IDS, jdStamp, get swiss(){return swiss}};})()");
async function check(input, expected) {
  const data = page.calculate(input);
  const before = JSON.stringify(data);
  const report = MarriageChartBala.calculate(data, page.swiss, page.SWISS_IDS);
  const tropical = [data.sun, data.moon, data.lagna].map(body => (body.longitude + data.ayanamsa) % 360);
  console.log(input.place, tropical, report.periods, Object.values(report.results).map(r => r.total.toFixed(3)));
  expected.forEach((value, i) => assert.ok(Math.abs(tropical[i] - value) < .12));
  for (const result of Object.values(report.results)) {
    assert.ok(Number.isFinite(result.total));
    assert.equal(result.eligibleForMarriage, false);
  }
  const jupiter = jd => page.swissBody(jd, 5).longitude;
  const windows = MarriageChartBala.windows(data, report, jupiter);
  console.log("Windows:", windows.length);
  assert.ok(windows.length);
  const wedding = {Honolulu:"1992-10-03", Sandringham:"1981-07-29"}[input.place];
  if (wedding) {
    const day = Date.parse(wedding) / 86400000 + 2440587.5;
    console.log(wedding, "overlap", windows.some(w => w.start < day + 1 && day < w.end));
  } else {
    assert.equal(report.periods.daytime, false);
    assert.equal(report.periods.periodLords.day, "Sun");
  }
  const signLords = [2,5,3,1,0,3,5,2,4,6,6,4];
  const seventh = data.planets[signLords[(data.lagna.signIndex + 6) % 12]];
  const targets = [seventh.signIndex, Math.floor(seventh.longitude / (30/9)) % 12];
  for (const w of windows) {
    const sign = Math.floor(jupiter((w.start + w.end) / 2) / 30);
    assert.ok(targets.some(s => s % 4 === sign % 4));
  }
  // Trigger the same lazy handlers as the marriage panel.
  const elements = {};
  global.document = {createElement(tag) {
    const el = {isConnected:true, open:true, addEventListener(key, fn){this[key] = fn;},
      removeEventListener(){}, appendChild(){}, insertAdjacentHTML(_, markup){this.table = markup;},
      replaceWith(other){this.result = other.innerHTML;}};
    elements[tag] = el;
    return el;
  }};
  MarriageChartBala.mount({appendChild(){}}, data, page.swiss, page.SWISS_IDS, jupiter, page.jdStamp);
  elements.details.toggle();
  assert.equal(elements.details.table.match(/<tr>/g).length, 8);
  elements.button.onclick();
  assert.ok(elements.button.result.includes(page.jdStamp(windows[0].start).slice(0,16)));
  for (const [i, interval] of windows.entries()) {
    assert.ok(interval.start < interval.end && interval.start >= data.birthJd && interval.end <= data.dasha.cutoff);
    if (i) assert.ok(windows[i - 1].end <= interval.start);
  }
  assert.equal(JSON.stringify(data), before);
}
(async () => {
  await page.startSwiss();
  // alabe.com/chartservice/BarackObama-YearlyTrans%26Progs-DB.pdf
  await check({year:1961, month:8, day:4, hour:19, minute:24, tzOffset:-10,
    place:"Honolulu", latitude:21.3, longitude:-157.86667}, [132.548,63.358,318.066]);
  // drstandley.com/pdf/Princess_Diana_of_Wales_Natal_Chart.pdf
  await check({year:1961, month:7, day:1, hour:19, minute:45, tzOffset:1,
    place:"Sandringham", latitude:52.83333, longitude:.5}, [99.65,325.0,258.4]);
  await check({year:2001, month:1, day:22, hour:4, minute:5, tzOffset:5.5,
    place:"Aligarh", latitude:27.88, longitude:78.08}, []);
})().catch(error => { console.error(error); process.exitCode = 1; });
