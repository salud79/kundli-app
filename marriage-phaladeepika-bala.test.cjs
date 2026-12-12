const assert = require("node:assert/strict");
const bala = require("./marriage-phaladeepika-bala.js");
const binary = {favored: 1, unfavored: 0};
const weights = {
 kala: {dayNight: binary, paksha: binary},
 cheshta: binary,
 ayana: binary,
 sthana: {enemy: 0.0625, neutral: 0.125}
};
const planets = Object.keys(bala.minimum);
for (const planet of planets) {
 const night = ["Mars", "Moon", "Venus"].includes(planet);
 for (const daytime of [true, false]) {
  const result = bala.kalabala(planet, {
   daytime, paksha: "shukla", benefic: true,
   periodLords: {year: planet, month: planet, day: planet, hour: planet}
  }, weights.kala);
  assert.equal(result.dayNightFavored, planet === "Mercury" || daytime !== night);
  assert.deepEqual(
   ["year", "month", "day", "hour"].map(key => result.parts[key]), [.25, .5, .75, 1]
  );
  assert.equal(result.pakshaFavored, ["Moon", "Mercury", "Jupiter", "Venus"].includes(planet));
  assert.equal(result.rupa, 2.5 + Number(result.dayNightFavored) + Number(result.pakshaFavored));
 }
 const south = ["Mercury", "Saturn", "Moon"].includes(planet);
 assert.equal(bala.ayanabala(planet, -15, binary).rupa, Number(south));
 assert.equal(bala.ayanabala(planet, 15, binary).rupa, Number(!south));
 assert.equal(bala.ayanabala(planet, 0, binary).rupa, null);
 if (planet !== "Sun" && planet !== "Moon") {
  assert.equal(bala.cheshtabala(planet, {speed: -0.1}, binary).rupa, 1);
  assert.equal(bala.cheshtabala(planet, {speed: 0}, binary).rupa, 0);
  assert.equal(bala.cheshtabala(planet, {speed: 0.1}, binary).rupa, 0);
 }
 for (let longitude = 0; longitude < 360; longitude += .125) {
  const result = bala.sthanabala(planet, {longitude, house: 1, combust: false}, weights.sthana);
  assert.equal(Object.keys(result.vargas).length, 6);
  assert.ok(result.rupa >= 1 && result.rupa <= 7);
 }
}
assert.equal(bala.cheshtabala("Moon", {fullMoon: true}, binary).rupa, 1);
assert.equal(bala.cheshtabala("Moon", {fullMoon: false}, binary).rupa, 0);
assert.equal(bala.cheshtabala("Sun", {solarAyana: "north", speed: 1}, binary).rupa, 1);
assert.equal(bala.cheshtabala("Sun", {solarAyana: "south"}, binary).rupa, 0);
assert.equal(bala.cheshtabala("Sun", {solarAyana: "north"}).rupa, null);
assert.equal(bala.kalabala("Moon", {paksha: "krishna"}).pakshaFavored, null);
assert.equal(bala.kalabala("Saturn", {paksha: "krishna"}).pakshaFavored, true);
assert.equal(bala.kalabala("Moon", {paksha: "krishna", benefic: false}).pakshaFavored, true);
assert.equal(bala.kalabala("Sun", {periodLords: {year: "Moon"}}).parts.year, 0);
assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(bala.houseStrength),
 [1, .5, .25, 1, .5, .25, 1, .5, .25, 1, .5, .25]);
const dignityAt = (planet, longitude) => bala.sthanabala(planet, {longitude, combust: false}).vargas.D1;
assert.equal(dignityAt("Sun", 10).rupa, 1);
assert.equal(dignityAt("Sun", 190).rupa, 0);
assert.equal(dignityAt("Sun", 139.999).rupa, .75);
assert.equal(dignityAt("Sun", 140).rupa, .5);
assert.equal(dignityAt("Moon", 33).rupa, 1);
assert.equal(dignityAt("Moon", 33.001).rupa, .75);
assert.equal(dignityAt("Mercury", 165).rupa, 1);
assert.equal(dignityAt("Mercury", 165.001).rupa, .75);
assert.equal(dignityAt("Mercury", 170).rupa, .5);
assert.equal(dignityAt("Sun", -350).rupa, 1);
assert.equal(bala.sthanabala("Mars", {longitude: 0, house: 2, combust: true}).rupa, .5);
assert.equal(bala.sthanabala("Mars", {longitude: 0, house: 2}).rupa, null);
assert.equal(bala.sthanabala("Mars", {longitude: 0, house: 2, combust: false, vargaDignities: {D2: "enemy"}}).rupa, null);
assert.equal(bala.sthanabala("Mars", {
 longitude: 0, combust: false, vargaDignities: {D2: "own"}
}).vargas.D2.rupa, .5);
assert.throws(() => bala.ayanabala("Mars", 91, binary), RangeError);
assert.throws(() => bala.sthanabala("Mars", {house: 13}), RangeError);
assert.throws(() => bala.cheshtabala("Rahu", {}), RangeError);
assert.throws(() => bala.cheshtabala("Mars", {speed: -1}, {favored: -1}), RangeError);
const complete = bala.calculateBala("Sun", {
 daytime: true, paksha: "krishna", solarAyana: "north", declination: -10,
 longitude: 10, house: 1, combust: false, uchchaRupa: 1, digRupa: .75,
 periodLords: {year: "Sun", month: "Mars", day: "Sun", hour: "Venus"},
 vargaDignities: {D2: "own", D3: "friend", D9: "neutral", D12: "enemy", D30: "own"}
}, weights);
assert.deepEqual(complete.missing, []);
assert.equal(complete.breakdown.sthana.rupa, 3.4375);
assert.equal(complete.total, 9.1875);
assert.equal(complete.meetsMinimum, true);
assert.equal(complete.eligibleForMarriage, false);
assert.equal(bala.calculateBala("Sun").total, null);
const fs = require("node:fs");
const sandbox = {};
require("node:vm").runInNewContext(fs.readFileSync(require.resolve("./marriage-phaladeepika-bala.js"), "utf8"), sandbox);
assert.equal(sandbox.MarriagePhaladeepikaBala.cheshtabala("Mars", {speed: -1}, binary).rupa, 1);
console.log("Passed seven-planet cases, 20,160 varga cases, integrated total and browser export.");

const timing = {sunrise: 6, sunset: 18, nextSunrise: 30, birth: 6, weekday: 0, elapsedDays: 31};
const chart = {
 lagna: {longitude: 10},
 planets: [10, 190, 298, 170, 95, 357, 200].map(longitude => ({
  longitude, declination: 0, combust: false, motionClass: "sama"
 }))
};
const cusps = {1: 10, 4: 100, 7: 190, 10: 280};
const run = () => bala.calculateChartBala(chart, timing, cusps);
const first = run();
assert.deepEqual(first.periods.periodLords, {year: "Jupiter", month: "Saturn", day: "Sun", hour: "Sun"});
assert.equal(first.results.Sun.values.kala, 2.75);
assert.equal(first.results.Moon.values.cheshta, 1);
assert.equal(first.results.Sun.values.ayana, .5);
assert.equal(first.results.Jupiter.breakdown.kala.parts.third, 1);
assert.equal(first.results.Sun.breakdown.sthana.drekkana, 0);
assert.equal(first.results.Jupiter.breakdown.sthana.drekkana, .25);
for (const planet of planets) {
 const result = first.results[planet];
 assert.ok(Number.isFinite(result.total));
 assert.equal(result.eligibleForMarriage, false);
 assert.equal(result.total, bala.components.reduce((sum, key) => sum + result.values[key], 0));
}
for (let hour = 0; hour < 24; hour++) {
 const period = bala.birthPeriods({...timing, birth: 6 + hour});
 assert.equal(period.hora, hour + 1);
 assert.equal(period.daytime, hour < 12);
 assert.equal(period.thirdLord, ["Mercury", "Sun", "Saturn", "Moon", "Venus", "Mars"][Math.floor(hour / 4)]);
}
assert.throws(() => bala.birthPeriods({...timing, birth: 30}), RangeError);
assert.throws(() => bala.birthPeriods({...timing, birth: 5}), RangeError);
assert.equal(bala.birthPeriods({...timing, elapsedDays: 360}).periodLords.year, "Sun");
assert.equal(bala.birthPeriods({...timing, elapsedDays: 30}).periodLords.month, "Sun");
const mars = chart.planets[2];
for (const [kind, expected] of Object.entries({
 vakra: 1, anuvakra: .5, vikala: .25, manda: .25, mandatara: .5, sama: .5, chara: .75, atichara: .5
})) {
 mars.motionClass = kind;
 assert.equal(run().results.Mars.values.cheshta, expected);
}
delete mars.motionClass;
mars.retro = false;
assert.deepEqual(run().results.Mars.missing, ["cheshta"]);
mars.retro = true;
assert.equal(run().results.Mars.values.cheshta, 1);
Object.assign(mars, {meanLongitude: 359, longitude: 1, fastApex: 180});
assert.equal(run().results.Mars.values.cheshta, 1);
mars.fastApex = 0;
assert.equal(run().results.Mars.values.cheshta, 0);
chart.planets[3].declination = -24;
assert.equal(run().results.Mercury.values.ayana, 1);
chart.planets[1].declination = 28;
assert.equal(run().results.Moon.values.ayana, 0);
chart.planets[1].longitude = 10;
assert.equal(run().results.Moon.values.cheshta, 0);
assert.equal(run().results.Sun.breakdown.kala.parts.paksha, 1);
console.log("Passed chart, period, declination and motion checks.");
