/* Independent timing infrastructure. No astrological rule is activated here. */
(function(root) {
  "use strict";
  function validInterval(p) {
    return p && Number.isFinite(p.start) && Number.isFinite(p.end) && p.start < p.end;
  }
  function intersect(a,b) {
    if (!validInterval(a) || !validInterval(b)) throw new TypeError("Invalid interval");
    const start = Math.max(a.start,b.start), end = Math.min(a.end,b.end);
    return start < end ? {start,end} : null;
  }
  function navamsaSign(longitude) {
    if (!Number.isFinite(longitude)) throw new TypeError("Invalid longitude");
    const normalized = ((longitude % 360) + 360) % 360;
    return Math.floor(((normalized * 9) % 360) / 30);
  }
  function dashaWindows(periods, children, bounds, depth) {
    if (!validInterval(bounds) || !Number.isInteger(depth) || depth < 1 || depth > 6)
      throw new TypeError("Invalid bounds or depth");
    const output = [];
    function visit(items, path) {
      for (const period of items) {
        const interval = intersect(period,bounds);
        if (!interval) continue;
        const lords = path.concat(period.lord);
        if (lords.length === depth) output.push({...interval,lords});
        else visit(children(period),lords);
      }
    }
    visit(periods,[]);
    return output;
  }
  const api = Object.freeze({intersect,navamsaSign,dashaWindows});
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.MarriageTimingCore = api;
})(globalThis);
