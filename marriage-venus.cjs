// Offline research audit. From the checkout run: node marriage-venus.cjs
// Only a civil date or month is known. Overlap is an upper bound on
// matches at the actual ceremony time. No prediction or production flag.
const assert = require("node:assert/strict");
const {page, cases, earlierCases, localCalendar} = require("./marriage-validation.cjs");
const venus = 1; // Vimshottari sequence starts with Ketu.

function windows(data, start, end) {
  const overlaps = p => p.start < end && p.end > start;
  let periods = data.dasha.periods.filter(overlaps);
  for (let level = 2; level <= 5; level++) {
    periods = periods.flatMap(page.dashaChildren)
      .filter(p => overlaps(p) && (level < 4 || p.lord === venus));
  }
  return periods;
}

function check(row, shift, daily) {
  const [,birth,tzOffset,latitude,longitude,wedding,zone] = row;
  const time = new Date(Date.parse(birth + "Z") + shift * 60000);
  const data = page.calculate({year:time.getUTCFullYear(), month:time.getUTCMonth()+1,
    day:time.getUTCDate(), hour:time.getUTCHours(), minute:time.getUTCMinutes(),
    tzOffset,latitude,longitude});
  const calendar = localCalendar(zone);
  const [year,month] = wedding.split("-").map(Number);
  const [start,end] = daily ? calendar.day(wedding) : calendar.month(year,month);
  const matches = windows(data,start,end);
  const hours = matches.reduce((sum,p) =>
    sum + 24 * (Math.min(p.end,end) - Math.max(p.start,start)),0);
  assert.ok(hours >= 0 && hours <= (end-start)*24 + 1e-6);
  return {hit:matches.length > 0, hours};
}

function summarize(label, rows, daily) {
  const hits = shift => rows.filter(row => check(row,shift,daily).hit).length;
  const results = rows.map(row => check(row,0,daily));
  console.log(label, {records:rows.length, overlaps:results.filter(r=>r.hit).length,
    shiftedEarlier:hits(-1), shiftedLater:hits(1),
    meanOverlapHours: +(results.reduce((sum,r)=>sum+r.hours,0)/rows.length).toFixed(2)});
}

async function main() {
  await page.startSwiss();
  const sample = {dasha:{periods:[{start:0,end:120,lord:venus}]}};
  const first = windows(sample,0,1)[0];
  assert.equal(first.start,0);
  assert.ok(Math.abs(first.end - 120 / 6**4) < 1e-9);
  assert.equal(windows(sample,first.end,first.end+.001).length,0);
  summarize("Wedding day", [...cases,...earlierCases], true);
  summarize("Wedding month", require("./marriage-holdout.json"), false);
  summarize("India wedding month", require("./marriage-india.json"), false);
}
main().catch(error => {console.error(error);process.exitCode=1;});
