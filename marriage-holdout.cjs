// Run from the repository with node marriage-holdout.cjs [--india]
// Row fields: name, local birth, offset hours, latitude, longitude, first
// wedding YYYY-MM, sample zone, tropical Sun/Moon/Asc, Rodden rating,
// Astro-Databank birth source and separate wedding reference.
const assert = require("node:assert/strict");
const india = process.argv.includes("--india");
const original = require("./marriage-holdout.json");
const sample = india ? require("./marriage-india.json") : original;
const {page,cases,earlierCases} = require("./marriage-validation.cjs");
const {audit} = require("./marriage-methods.cjs");

function monthNumber(value) {
  const [year, month] = value.slice(0,7).split("-").map(Number);
  return 12 * year + month - 1;
}

function monthKey(value) {
  return Math.floor(value / 12) + "-" + String(value % 12 + 1).padStart(2,"0");
}

// Compare each chart with each of the other ages at first marriage.
// This is a descriptive control, not independent observations.
function controls(rows, method) {
  const births = sample.map(r => monthNumber(r[1]));
  const ages = rows.map((r,i) => monthNumber(r.wedding) - births[i]);
  let matched = 0;
  for (const [i,row] of rows.entries()) {
    for (const [j,age] of ages.entries()) {
      if (i !== j && row.found[method].has(monthKey(births[i] + age))) matched++;
    }
  }
  return +(100 * matched / (rows.length * (rows.length - 1))).toFixed(2);
}

async function main() {
  assert.equal(sample.length,india ? 14 : 100);
  const births = new Set([...cases,...earlierCases].map(row => row[1]));
  if (india) original.forEach(row => births.add(row[1]));
  for (const [name,birth,,,,month,zone,,rating,birthSource,weddingSource] of sample) {
    assert.ok(!births.has(birth),name);
    births.add(birth);
    assert.ok(["A","AA"].includes(rating) && zone === (india ? "Asia/Kolkata" : "UTC"));
    assert.ok(month >= String(+birth.slice(0,4)+18) + birth.slice(4,7));
    assert.ok(month < String(+birth.slice(0,4)+45) + birth.slice(4,7));
    assert.ok(new URL(birthSource).hostname !== new URL(weddingSource).hostname);
  }
  await page.startSwiss();
  const rows = sample.map(row => audit(row, {compareReadings:india}));
  console.log("Max chart deviation",Math.max(...rows.map(r=>r.maxError)));
  const stats = Object.keys(rows[0].found).map(method => {
    const hits = rows.filter(row => row.found[method].has(row.wedding));
    const coverage = 100 * rows.reduce((sum,r) => sum + r.found[method].size / r.count,0) / rows.length;
    const aaHits = rows.filter((r,i) => sample[i][8] === "AA" && r.found[method].has(r.wedding)).length;
    const months = rows.reduce((sum,r) => sum + r.found[method].size,0);
    return {method,hits:hits.length,coveragePercent:+coverage.toFixed(2),
      control:controls(rows,method),aaHits,months,empty:rows.filter(r=>!r.found[method].size).length};
  });
  console.log(JSON.stringify(stats));
}
main().catch(error => {console.error(error);process.exitCode=1;});
