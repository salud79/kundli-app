const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
global.location = {href: "https://localhost/"};
const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
require("./swiss-08fb05f6c708.js");
global.MarriagePhaladeepikaBala = require("./marriage-phaladeepika-bala.js");
require("./marriage-chart-bala.js");
const source = html.slice(html.indexOf("var AV_ORDER ="), html.indexOf("function avSvg(")) +
  html.slice(html.indexOf("const RASHI_FACTORS ="), html.indexOf("function workbookTable(")) +
   html.slice(html.indexOf("var DEG ="), html.indexOf("var HOUSES =")) +
  html.match(/const YOGAS = .*/)[0] + "\n" +
  html.slice(html.indexOf("function karana("), html.indexOf("function birthChartSvg("));
const page = vm.runInThisContext("(() => {" + source +
  "return {avCompute, shodhanCompute, dasha, dashaChildren, startSwiss, calculate, swissBody, SWISS_IDS, jdStamp, get swiss(){return swiss}};})()");

// Retrospective audit of e9e024e. Run with node marriage-validation.cjs.
// Sources: Astro-Databank, birth data and tropical Sun/Moon/Ascendant.
// Local birth time, UTC offset, coordinates, first wedding, wedding timezone,
// reference longitudes. Source links precede each case. Bush angles via Astrotheme. No fitted weights.
const cases = [
  // https://www.astro.com/adbvip/adbvip_06_21.htm
  // https://www.royal.uk/wedding-prince-william-and-miss-catherine-middleton
  ["William","1982-06-21T21:03",1,51+32/60,-.2,"2011-04-29","Europe/London",[90.1,94.967,267.433]],
  // https://www.astro.com/adbvip/adbvip_09_15.htm
  // https://www.royal.uk/wedding-duke-and-duchess-sussex
  ["Harry","1984-09-15T16:20",1,51+32/60,-.2,"2018-05-19","Europe/London",[172.95,51.333,281.35]],
  // https://www.astro.com/adbvip/adbvip_04_21.htm
  // https://www.royal.uk/family-life
  ["Elizabeth II","1926-04-21T02:40",1,51.5,-.15,"1947-11-20","Europe/London",[30.2,132.117,291.4]],
  // https://www.astro.com/astro-databank/Anne%2C_Princess_Royal
  // https://www.royal.uk/the-princess-royal
  ["Anne","1950-08-15T11:50",1,51.5,-1/6,"1973-11-14","Europe/London",[142.033,164.067,205.05]],
  // https://www.astro.com/astro-databank/Andrew%2C_Prince
  // https://www.westminster-abbey.org/abbey-commemorations/royals/andrew-mountbatten-windsor-son-of-elizabeth-ii
  ["Andrew","1960-02-19T15:30",0,51.5,-1/6,"1986-07-23","Europe/London",[330,235.483,131.55]],
  // https://www.astro.com/astro-databank/Edward%2C_Duke_of_Edinburgh
  // https://www.royal.uk/a-history-of-royal-weddings-at-windsor-castle
  ["Edward","1964-03-10T20:20",0,51.5,-1/6,"1999-06-19","Europe/London",[350.3,309.9,196.467]],
  // https://www.astrotheme.com/astrology/George_W._Bush
  // https://www.astro.com/astro-databank/Bush%2C_George_W.
  // https://www.georgewbushlibrary.gov/bush-family
  ["G.W. Bush","1946-07-06T07:26",-4,41.3,-72-56/60,"1977-11-05","America/Chicago",[103.783,196.7,127.1]],
  // https://www.astro.com/astro-databank/Clinton%2C_Bill
  // https://clintonhousemuseum.org/announcement/october-1975/
  ["B. Clinton","1946-08-19T08:51",-6,33+40/60,-93-35/60,"1975-10-11","America/Chicago",[146,50.3,185.517]]
];
// Keep the two earlier development cases separate from the eight-case audit.
const earlierCases = [
  // https://alabe.com/chartservice/BarackObama-YearlyTrans%26Progs-DB.pdf
  // https://www.obama.org/stories/five-lessons-about-love-from-president-and-mrs-obama/
  ["Obama","1961-08-04T19:24",-10,21.3,-157.86667,"1992-10-03","America/Chicago",[132.548,63.358,318.066]],
  // https://www.drstandley.com/pdf/Princess_Diana_of_Wales_Natal_Chart.pdf
  // https://www.royal.uk/diana-princess-wales
  ["Diana","1961-07-01T19:45",1,52.83333,.5,"1981-07-29","Europe/London",[99.65,325,258.4]]
];
const jd = milliseconds => milliseconds / 86400000 + 2440587.5;
const planets = ["Sun","Moon","Mars","Mercury","Jupiter","Venus","Saturn"];
const rulers = [2,5,3,1,0,3,5,2,4,6,6,4];
const jupiter = time => page.swissBody(time, 5).longitude;

function localCalendar(timeZone) {
  const formatter = new Intl.DateTimeFormat("en-US", {timeZone, timeZoneName:"longOffset"});
  function midnight(time) {
    const offset = formatter.formatToParts(time).find(p => p.type === "timeZoneName").value;
    const zone = offset === "GMT" ? "Z" : offset.slice(3);
    return jd(Date.parse(new Date(time).toISOString().slice(0,10) + "T00:00" + zone));
  }
  return {
    day(date) {
      const utc = Date.parse(date);
      return [midnight(utc), midnight(utc + 86400000)];
    },
    month(year, month) {
      return [midnight(Date.UTC(year, month - 1, 1)), midnight(Date.UTC(year, month, 1))];
    }
  };
}

// Count a month once even if multiple intervals touch it. Clip the two
// partial birthday months so that both coverage measures use identical ages.
function monthlyAudit(calendar, date, intervals, from, to) {
  const [year, month] = date.split("-").map(Number);
  const overlaps = (a,b) => intervals.some(w => w.start < b && a < w.end);
  const monthHit = overlaps(...calendar.month(year, month));
  const firstYear = new Date((from - 2440587.5) * 86400000).getUTCFullYear();
  let months = 0, coveredDays = 0;
  for (let index = 0; ; index++) {
    const [a,b] = calendar.month(firstYear, index);
    if (a >= to) break;
    const start = Math.max(a, from), end = Math.min(b, to);
    if (start < end && overlaps(start, end)) {
      months++;
      coveredDays += end - start;
    }
  }
  return {monthHit, months, monthlyCoverage:coveredDays / (to - from)};
}

// Independent event-date check. Reconstruct Vimshottari from the lunar
// longitude. Compare divisional lords and Jupiter directly at local noon.
function direct(data, report, time) {
  const order = ["Ketu","Venus","Sun","Moon","Mars","Rahu","Jupiter","Saturn","Mercury"];
  const years = [7,20,6,10,7,18,16,19,17];
  const nak = data.moon.longitude * 27 / 360;
  let i = Math.floor(nak) % 9;
  let age = (time - data.birthJd) / 365.2425 + (nak % 1) * years[i];
  while (age >= years[i]) {
    age -= years[i];
    i = (i + 1) % 9;
  }
  const degree = data.planets[rulers[(data.lagna.signIndex + 6) % 12]].longitude;
  const signs = [Math.floor(degree / 30), Math.floor(degree / (30/9)) % 12];
  const pairs = [signs.map(sign => planets[rulers[sign]]), ["Venus","Moon"]];
  const dasha = pairs.some(([a,b]) => {
    const diff = report.results[a].total - report.results[b].total;
    if (a !== b && Math.abs(diff) < 1e-9) return false;
    return (diff > 0 ? a : b) === order[i];
  });
  const transit = signs.some(s => Math.floor(jupiter(time) / 30) % 4 === s % 4);
  return {lord:order[i], dasha, transit};
}

async function audit(sample) {
  const rows = [];
  for (const [name, birth, tzOffset, latitude, longitude, date, zone, reference] of sample) {
    const [year,month,day,hour,minute] = birth.split(/[-T:]/).map(Number);
    const input = {year,month,day,hour,minute,tzOffset,latitude,longitude};
    const data = page.calculate(input);
    const calendar = localCalendar(zone);
    const [start,end] = calendar.day(date);
    const noon = (start + end) / 2;
    const birthday = age => jd(Date.UTC(year+age,month-1,day,hour,minute)-tzOffset*3600000);
    const from = birthday(18), to = birthday(45);
    assert.ok(start >= from && end <= to);
    const error = Math.max(...[data.sun,data.moon,data.lagna].map((body,i) =>
      Math.abs((body.longitude + data.ayanamsa - reference[i] + 540) % 360 - 180)));
    assert.ok(error < .12, name + " chart mismatch " + error);
    const report = MarriageChartBala.calculate(data, page.swiss, page.SWISS_IDS);
    assert.ok(Object.values(report.results).every(r => Number.isFinite(r.total)));
    const intervals = MarriageChartBala.windows(data, report, jupiter);
    const match = intervals.find(w => w.start < end && start < w.end);
    const hit = Boolean(match);
    if (hit) console.log(name, "UTC interval", page.jdStamp(match.start), page.jdStamp(match.end));
    const coverage = intervals.reduce((sum,w) =>
      sum + Math.max(0, Math.min(to,w.end) - Math.max(from,w.start)),0) / (to-from);
    const check = direct(data, report, noon);
    assert.equal(intervals.some(w => w.start <= noon && noon < w.end), check.dasha && check.transit);
    const sensitivity = [-5,5].map(delta => {
      const shiftedTime = new Date(Date.parse(birth + "Z") + delta * 60000);
      const shifted = page.calculate({...input,year:shiftedTime.getUTCFullYear(),
        month:shiftedTime.getUTCMonth()+1,day:shiftedTime.getUTCDate(),
        hour:shiftedTime.getUTCHours(),minute:shiftedTime.getUTCMinutes()});
      const strengths = MarriageChartBala.calculate(shifted,page.swiss,page.SWISS_IDS);
      const test = direct(shifted,strengths,noon);
      return Number(test.dasha && test.transit);
    });
    const monthly = monthlyAudit(calendar, date, intervals, from, to);
    assert.ok(!hit || monthly.monthHit);
    assert.ok(monthly.monthlyCoverage >= coverage - 1e-10);
    rows.push({name,date,hit,...monthly,...check,coverage,error,sensitivity:sensitivity.join("/")});
  }
  console.table(rows);
  return rows;
}

function summarize(rows) {
  const mean = key => rows.reduce((sum,row) => sum + Number(row[key]),0) / rows.length;
  console.log({sample:rows.length, dayRate:mean("hit"), monthRate:mean("monthHit"),
    rawCoverage:mean("coverage"), monthCoverage:mean("monthlyCoverage")});
}

async function main() {
  const calendar = localCalendar("Europe/London");
  const [a,b] = calendar.month(2024,2);
  assert.equal(b-a,29);
  assert.equal(monthlyAudit(calendar,"2024-02-01",[{start:b,end:b+1}],a,b).monthHit,false);
  const sample = monthlyAudit(calendar,"2024-02-01",[{start:b-1,end:b},{start:a+2,end:a+3}],a,b);
  assert.equal(sample.monthHit,true);
  assert.equal(sample.months,1);
  await page.startSwiss();
  const primary = await audit(cases);
  summarize(primary);
  const previous = await audit(earlierCases);
  summarize([...primary,...previous]);
}
module.exports = {page, cases, earlierCases, localCalendar, jd, planets, rulers};
if (require.main === module) main().catch(error => { console.error(error); process.exitCode = 1; });
