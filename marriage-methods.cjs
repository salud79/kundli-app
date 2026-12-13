// Retrospective research only. Run: node marriage-methods.cjs
// Same local-day midpoint sample for every method. A joint hit requires simultaneous
// conditions, never separate days within one calendar month.
const assert = require("node:assert/strict");
const {page, cases, earlierCases, localCalendar, planets, rulers} = require("./marriage-validation.cjs");
// References and limits:
// Phaladeepika X.12–14: https://www.wisdomlib.org/hinduism/book/phaladeepika-by-mantreswara-text-and-translation/d/doc1621582.html
// Patel: https://storage.yandexcloud.net/j108/library/lww9wzia/C.S._Patel_-_Ashtakavarga.pdf#page=188
// Transit and Chara AD: https://astrofoxx.wordpress.com/wp-content/uploads/2018/11/jyotish_astrology-and-timing-of-marriage_-k-n-rao_-english_hindi.pdf#page=13
// KP: https://astroreads.in/blog/kp-significators-four-levels/
// https://vedicdost.com/en/blog/kp-se-shadi-kab-hogi-saatven-kasp-ka-sub-lord-2-7-11/
// X13/X14 AD and PD are exploratory substitutions. Coverage is the share
// of distinct local months touched between birthdays 18 and 45. Same sample
// as the earlier audit, not an independent holdout. No live rule activation.
const parashari = require("./marriage-parashari.js");
const strength = require("./marriage-strength.js");
const order = [8,5,0,1,2,7,4,6,3];
const years = [7,20,6,10,7,18,16,19,17];
const wrap = n => (n % 12 + 12) % 12;
const sign = degree => Math.floor(degree / 30);
const ninth = degree => Math.floor(degree * 9 / 30) % 12;
const names = [...planets,"Rahu","Ketu"];

function dashaAt(periods) {
  let major, minor, sub;
  return time => {
    if (!major || time >= major.end || time < major.start) {
      major = periods.find(p => p.start <= time && time < p.end);
      minor = null;
    }
    if (!minor || time >= minor.end || time < minor.start) {
      minor = page.dashaChildren(major).find(p => p.start <= time && time < p.end);
      sub = null;
    }
    if (!sub || time >= sub.end || time < sub.start) {
      sub = page.dashaChildren(minor).find(p => p.start <= time && time < p.end);
    }
    return [major,minor,sub].map(p => order[p.lord]);
  };
}

// C.S. Patel, Ashtakavarga, Venus sloka 22, worked example pp. 150–151.
// Zero remainder maps to the final member of the cycle (research convention).
function venusTargets(pinda, bindus) {
  assert.ok(Number.isInteger(pinda) && pinda >= 0 && Number.isInteger(bindus) && bindus >= 0 && bindus <= 8);
  const product = pinda * bindus;
  return {star:(product + 26) % 27, sign:(product + 11) % 12};
}

// Chara periods: astroword.in/chara-dasha-calculator and /learn/u8-l4.
// Seven karakas, ordinary lords for padas, node co-lords for duration only.
function chara(data, detail=false) {
  const asc = data.lagna.signIndex;
  const positions = data.planets.map(p => p.signIndex);
  const degrees = data.planets.map(p => p.longitude % 30);
  const dk = degrees.indexOf(Math.min(...degrees.slice(0,7)));
  const direction = s => s % 6 < 3 ? 1 : -1;
  function pada(s) {
    const projected = wrap(2 * positions[rulers[s]] - s);
    return wrap(projected - s) % 6 === 0 ? wrap(projected + 9) : projected;
  }
  function duration(s) {
    let lord = rulers[s];
    if (s === 7 || s === 10) {
      const other = s === 7 ? 8 : 7;
      const count = id => positions.filter(pos => pos === positions[id]).length;
      const difference = count(other) - count(lord);
      if (positions[lord] === s || (positions[other] !== s &&
          (difference > 0 || (difference === 0 && degrees[other] > degrees[lord])))) lord = other;
    }
    return wrap((positions[lord] - s) * direction(s)) || 12;
  }
  const seventh = wrap(asc + 6);
  const points = [pada(wrap(asc - 1)), pada(seventh), positions[dk],
    ninth(data.planets[dk].longitude), positions[rulers[seventh]]];
  function linked(s) {
    return points.some(p => {
      const distance = wrap(p - s);
      if (distance % 6 === 0) return true;
      if (s % 3 === 2) return p % 3 === 2;
      return s % 3 + p % 3 === 1 && distance !== 1 && distance !== 11;
    });
  }
  const periods = [];
  let start = data.birthJd;
  for (let i = 0; i < 24; i++) {
    const s = wrap(asc + direction(wrap(asc + 8)) * i);
    const length = (i < 12 ? duration(s) : 12 - duration(s)) * 365.2425;
    for (let j = 1; j <= 12 && length; j++) {
      const ad = wrap(s + direction(wrap(s + 8)) * j);
      periods.push({end:start + length * j / 12, linked:linked(ad),ad,md:s,points});
    }
    start += length;
  }
  return time => {
    const p = periods.find(p => time < p.end);
    return detail ? p : p.linked;
  };
}

function starSub(longitude) {
  const position = longitude * 27 / 360;
  const index = Math.floor(position) % 9;
  let fraction = (position % 1) * 120;
  for (let i = 0; i < 9; i++) {
    const sub = (index + i) % 9;
    if (fraction < years[sub] || i === 8) return {star:order[index], sub:order[sub]};
    fraction -= years[sub];
  }
}

// KP screening variant: Krishnamurti ayanamsa, Placidus, four levels of
// occupation/ownership through the star lord and planet. No node proxies.
// Require a seventh-cusp link and all three period lords to contribute,
// covering 2,7,11 collectively. This joint criterion is exploratory.
function kp(data, detail=false) {
  const {module:m, cusps, angles} = page.swiss;
  const time = data.birthJd;
  try {
    m._swe_set_sid_mode(5,0,0);
    if (m._swe_houses_ex(time,65536,data.latitude,data.longitude,80,cusps,angles) < 0)
      throw new Error("Placidus unavailable");
    const edges = Array.from({length:12}, (_,i) => m.getValue(cusps + (i+1)*8,"double"));
    const bodies = [...page.SWISS_IDS,10].map(id => page.swissBody(time,id).longitude);
    bodies.push((bodies[7] + 180) % 360);
    const houses = bodies.map((degree,id) => {
      const occupied = edges.findIndex((edge,i) =>
        (degree-edge+360)%360 < (edges[(i+1)%12]-edge+360)%360);
      assert.ok(occupied >= 0);
      return edges.flatMap((edge,i) => occupied === i || rulers[sign(edge)] === id ? [i+1] : []);
    });
    const links = bodies.map((degree,i) =>
      [...houses[i], ...houses[starSub(degree).star]].filter(h => [2,7,11].includes(h)));
    const cusp = links[starSub(edges[6]).sub];
    const promise = cusp.length > 0;
    const at = dashaAt(page.dasha(bodies[1],time,time).periods);
    return t => {
      const periods = at(t).map(id => links[id]);
      const match = promise && periods.every(list => list.length) && new Set(periods.flat()).size === 3;
      return detail ? {match, strict:match && cusp.includes(7)} : match;
    };
  } finally {
    m._swe_set_sid_mode(1,0,0);
  }
}

// Transit parameters adapted from Astrology and Timing of Marriage, ch. 2.
// Double transit requires Jupiter and Saturn to activate the same sign among
// Lagna, seventh, and the natal positions of their lords. No retrograde offset.
// Cache only Lahiri transits during the audit. KP calls the original
// ephemeris directly in its own sidereal frame.
const transitDays = new Map();
function transitAt(time, id) {
  if (!transitDays.has(time)) transitDays.set(time, new Map());
  const day = transitDays.get(time);
  if (!day.has(id)) day.set(id, page.swissBody(time,id).longitude);
  return day.get(id);
}

// BPHS, kalatra chapter 31–32. Experimental D9 reading. Only whole
// life years are specified. For a month-only record use interval overlap.
function lifeYears(data, birth, event) {
  const a = data.lagna.signIndex, nav = ninth(data.lagna.longitude);
  const pos = id => data.planets[id].signIndex;
  const d9 = id => ninth(data.planets[id].longitude);
  const [y,m,d] = birth.slice(0,10).split("-").map(Number);
  const [ey,em,ed] = event.split("-").map(Number);
  const lo = Date.UTC(ey,(em || 1)-1,ed || 1);
  const hi = ed ? lo+86400000 : Date.UTC(ey,em || 12,1);
  const overlaps = n => Date.UTC(y+n-1,m-1,d)<hi && Date.UTC(y+n,m-1,d)>lo;
  return {
    BP31: d9(rulers[a])===wrap(nav+6) && pos(rulers[wrap(a+6)])===wrap(a-1) && [23,26].some(overlaps),
    BP32: pos(rulers[wrap(a+7)])===wrap(a+6) && d9(5)===nav && [25,33].some(overlaps)
  };
}

function evaluate(data, compareReadings = false, phase2 = false) {
  const av = page.avCompute(data);
  const shodhan = page.shodhanCompute(data,av);
  const pinda = strength.readStrength(av,shodhan).Venus.shodhyaPinda;
  const target = venusTargets(pinda, shodhan.raw[wrap(data.planets[5].signIndex + 6)][5]);
  const natal = {ascendant:data.lagna.longitude,
    planets:Object.fromEntries(planets.map((p,i) => [p,data.planets[i].longitude]))};
  const ctx = parashari.natalContext(natal);
  const points = [data.lagna.signIndex,ctx.seventh,sign(natal.planets[ctx.firstLord]),sign(natal.planets[ctx.seventhLord])];
  const report = MarriageChartBala.calculate(data,page.swiss,page.SWISS_IDS);
  const totals = Object.fromEntries(planets.map(p => [p,report.results[p].total]));
  assert.ok(Object.values(totals).every(Number.isFinite));
  const pairs = strength.compareMarriagePairs(natal,{totals});
  const selected = pairs.pairs.flatMap(pair => {
    const winners = pair.comparisons.totals.winners;
    return winners.length === 1 ? winners : [];
  });
  const period = dashaAt(data.dasha.periods);
  const charaAt = chara(data,phase2);
  const kpAt = kp(data,phase2);
  const second = rulers[wrap(data.lagna.signIndex+1)];
  const dispositor = rulers[data.planets[second].signIndex];
  const navLord = rulers[wrap(ninth(data.lagna.longitude)+6)];
  const navPoint = ninth(data.planets[navLord].longitude);
  const product = pinda * shodhan.raw[wrap(data.planets[5].signIndex+6)][5];
  return time => {
    const ids = period(time);
    const lords = ids.map(i => names[i]);
    const transit = {};
    for (const p of new Set(["Jupiter","Saturn","Venus",ctx.firstLord,ctx.seventhLord])) {
      transit[p] = transitAt(time,page.SWISS_IDS[planets.indexOf(p)]);
    }
    const guru = sign(transit.Jupiter);
    const saturn = sign(transit.Saturn);
    const x12 = ctx.targets.includes(sign(transit.Venus)) || ctx.targets.includes(sign(transit[ctx.seventhLord]));
    const inSeventh = sign(transit[ctx.firstLord]) === ctx.seventh;
    const x13 = lords.map(lord => inSeventh && ctx.dashaLords.includes(lord));
    const x14 = lords.map(lord => pairs.jupiterTargets.includes(guru) && selected.includes(lord));
    const double = points.some(s => [0,4,6,8].includes(wrap(s-guru)) && [0,2,6,9].includes(wrap(s-saturn)));
    const avStar = Math.floor(transit.Jupiter * 27 / 360) === target.star;
    const avSign = guru === target.sign;
    const avLord = ids.slice(0,2).includes(rulers[target.sign]);
    const ad = charaAt(time), screen = kpAt(time);
    const jaimini = phase2 ? ad.linked : ad;
    const kpMatch = phase2 ? screen.match : screen;
    const classical = x12 || x13[0] || x14[0];
    const avMatch = avStar || avSign || avLord;
    // Jataka Parijata XIV.29. Keep the conflicting Sanskrit (8) and
    // English (9) bhukti readings separate; neither enters the joint rule.
    const asc = data.lagna.signIndex;
    const tenth = ids[0] === rulers[wrap(asc + 9)];
    const variants = compareReadings ? {
      JP_10_8: tenth && ids[1] === rulers[wrap(asc + 7)],
      JP_10_9: tenth && ids[1] === rulers[wrap(asc + 8)]
    } : {};
    return {
      ...variants,
      ...(phase2 ? {
        JP_first:ids[0]===rulers[points[2]] || ids[1]===rulers[points[2]],
        JP_second:ids[0]===dispositor || ids[1]===dispositor,
        X13_both:x13[0] && x13[1],
        X14_both:x14[0] && x14[1],
        double7:[points[1],points[3]].some(s =>
          [0,4,6,8].includes(wrap(s-guru)) && [0,2,6,9].includes(wrap(s-saturn))),
        CharaD9:ad.ad===navPoint,
        KP7:screen.strict,
        AV_nonzero:(product%27!==0 && avStar) || (product%12!==0 && (avSign || avLord)),
        Phala7:classical && kpMatch && double
      } : {}),
      X12:x12, X13_MD:x13[0], X13_AD:x13[1], X13_PD:x13[2],
      X14_MD:x14[0], X14_AD:x14[1], X14_PD:x14[2],
      AV_star:avStar, AV_sign:avSign, AV_lord:avLord, AV_any:avMatch,
      double, jaimini, KP:kpMatch, Phala_any:classical,
      Phala_all:x12 && x13[0] && x14[0],
      Phala_double:classical && double,
      Phala_AV:classical && avMatch,
      joint:classical && double && avMatch && jaimini && kpMatch
    };
  };
}

function audit(row, options = {}) {
  const [name,birth,tzOffset,latitude,longitude,wedding,zone] = row;
  const [year,month,day,hour,minute] = birth.split(/[-T:]/).map(Number);
  const data = page.calculate({year,month,day,hour,minute,tzOffset,latitude,longitude});
  const errors = [data.sun,data.moon,data.lagna].map((body,i) =>
    Math.abs((body.longitude + data.ayanamsa - row[7][i] + 540) % 360 - 180));
  const maxError = Math.max(...errors);
  assert.ok(maxError < .12, name + " chart mismatch: " + maxError);
  const at = evaluate(data, options.compareReadings === true, options.phase2 === true);
  assert.ok(Math.abs(page.swissBody(data.birthJd,0).longitude - data.sun.longitude) < 1e-7,
    "KP must restore the page's sidereal mode");
  const calendar = localCalendar(zone);
  const start = Date.UTC(year+18,month-1,day);
  const end = Date.UTC(year+45,month-1,day);
  const months = new Set();
  const found = {};
  for (let ms = start; ms < end; ms += 86400000) {
    const date = new Date(ms).toISOString().slice(0,10);
    const key = date.slice(0,7);
    months.add(key);
    // Only the month is known for the independent cohort. Sample at
    // 12:00 UTC to avoid assuming the wedding took place at birthplace.
    const time = zone === "UTC" ? ms / 86400000 + 2440588 : calendar.day(date).reduce((a,b) => (a+b)/2);
    const result = at(time);
    for (const [method,matched] of Object.entries(result)) {
      found[method] ??= new Set();
      if (matched) found[method].add(key);
    }
  }
  return {name, maxError, count:months.size, found, wedding:wedding.slice(0,7)};
}

async function main() {
  assert.deepEqual(venusTargets(148,4),{star:24,sign:3});
  assert.deepEqual(venusTargets(27,4),{star:26,sign:11});
  assert.deepEqual(starSub(0),{star:8,sub:8});
  assert.deepEqual(starSub(120),{star:8,sub:8});
  await page.startSwiss();
  const rows = [...cases,...earlierCases].map(audit);
  const summary = Object.keys(rows[0].found).map(method => {
    const hits = rows.filter(row => row.found[method].has(row.wedding));
    const coverage = rows.reduce((sum,row) => sum + row.found[method].size / row.count,0) / rows.length;
    return {method, primary:hits.filter(row => cases.some(c => c[0] === row.name)).length,
      total:hits.length, coveragePercent:+(100*coverage).toFixed(2), hits:hits.map(row => row.name)};
  });
  console.log(JSON.stringify(summary));
}
module.exports = {audit};
if (require.main === module) main().catch(error => {console.error(error);process.exitCode=1;});
