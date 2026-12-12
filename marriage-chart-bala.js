// Read-only bridge to the page's Swiss Ephemeris and Vimshottari periods.
(function (root) {
  "use strict";
  const planets = ["Sun","Moon","Mars","Mercury","Jupiter","Venus","Saturn"];
  const labels = ["सूर्य","चन्द्र","मंगल","बुध","गुरु","शुक्र","शनि"];
  const signLords = [2,5,3,1,0,3,5,2,4,6,6,4];
  const dashaIds = [null,5,0,1,2,null,4,6,3];
  const norm = x => ((x % 360) + 360) % 360;

  function calculate(data, swiss, ids) {
    const {module: m, error} = swiss;
    const {birthJd: jd, latitude, longitude, tzOffset} = data;
    const buffer = m._malloc(50 * 8);
    if (!buffer) throw new Error("गणना के लिए मेमोरी उपलब्ध नहीं है।");
    const read = i => m.getValue(buffer + 8 * i, "double");
    function event(start, type) {
      // Disc centre, geocentric, no refraction or solar ecliptic latitude.
      const location = buffer + 16;
      [longitude, latitude, 0].forEach((x, i) => m.setValue(location + 8 * i, x, "double"));
      const status = m._swe_rise_trans(start, 0, 0, 4, type | 256 | 512 | 128,
        location, 0, 0, buffer, error);
      if (status !== 0) throw new Error("इस स्थान पर सूर्योदय या सूर्यास्त उपलब्ध नहीं है।");
      return read(0);
    }
    function orbitalMean(id) {
      // Swiss Ephemeris 2.10, osculating elements, J2000 mean longitude.
      const status = m._swe_get_orbital_elements(jd + m._swe_deltat(jd), id, 4 | 8 | 32, buffer, error);
      if (status < 0) throw new Error("ग्रह की कक्षा उपलब्ध नहीं है।");
      return read(9);
    }
    function coordinate(id, flags, index) {
      if (m._swe_calc_ut(jd, id, 4 | 16 | flags, buffer, error) < 0) {
        throw new Error("ग्रह की स्थिति उपलब्ध नहीं है।");
      }
      return read(index);
    }
    try {
      let sunrise = event(jd - 1.5, 1);
      let nextSunrise = event(sunrise + .01, 1);
      if (nextSunrise <= jd) {
        sunrise = nextSunrise;
        nextSunrise = event(sunrise + .01, 1);
      }
      const sunset = event(sunrise, 2);
      if (nextSunrise - sunrise > 1.1) throw new Error("सामान्य सौर दिवस उपलब्ध नहीं है।");
      const day = Math.floor(sunrise + tzOffset / 24 + .5);
      const timing = {sunrise, sunset, nextSunrise, birth: jd,
        elapsedDays: day - 588466, weekday: (day + 1) % 7};
      // Ascendant and MC in the page's sidereal frame.
      if (m._swe_houses_ex(jd, 65536, latitude, longitude, 65, buffer, buffer + 104) < 0) {
        throw new Error("भाव मध्य उपलब्ध नहीं हैं।");
      }
      const asc = read(13), mc = read(14);
      const cusps = {1: asc, 4: norm(mc + 180), 7: norm(asc + 180), 10: mc};
      const meanSun = norm(orbitalMean(14) + 180);
      const bodies = ids.map((id, i) => {
        const body = data.planets[i];
        // Conventional combustion arcs in longitude, including retrograde exceptions.
        const limit = [0,12,17,body.retro ? 12 : 14,11,body.retro ? 8 : 10,15][i];
        const distance = Math.abs(norm(body.longitude - data.sun.longitude + 180) - 180);
        const result = {...body, declination: coordinate(id, 2048, 1), combust: distance < limit};
        if (i >= 2) {
          const offset = body.longitude - coordinate(id, 32, 0);
          const mean = orbitalMean(id);
          const inner = i === 3 || i === 5;
          result.meanLongitude = norm((inner ? meanSun : mean) + offset);
          result.fastApex = norm((inner ? mean : meanSun) + offset);
        }
        return result;
      });
      return root.MarriagePhaladeepikaBala.calculateChartBala({lagna: data.lagna, planets: bodies}, timing, cusps);
    } finally {
      m._free(buffer);
    }
  }

  // Phaladeepika X.14, Sastri translation. Keep the two comparisons
  // independent. A tie between distinct planets selects neither.
  function windows(data, report, jupiter) {
    const seventhLord = signLords[(data.lagna.signIndex + 6) % 12];
    const degree = data.planets[seventhLord].longitude;
    const signs = [Math.floor(degree / 30), Math.floor(norm(degree * 9) / 30)];
    const pairs = [signs.map(s => signLords[s]), [5, 1]];
    const selected = new Set();
    for (const [a, b] of pairs) {
      const left = report.results[planets[a]].total;
      const right = report.results[planets[b]].total;
      if (left == null || right == null || (a !== b && Math.abs(left - right) < 1e-9)) continue;
      selected.add(left >= right ? a : b);
    }
    const matches = jd => {
      const sign = Math.floor(norm(jupiter(jd)) / 30);
      return signs.some(s => (sign - s) % 4 === 0);
    };
    const intervals = [];
    for (const period of data.dasha.periods) {
      const lord = dashaIds[period.lord];
      if (!selected.has(lord)) continue;
      const start = Math.max(data.birthJd, period.start);
      const end = Math.min(data.dasha.cutoff, period.end);
      if (start >= end) continue;
      let active = matches(start), from = start;
      // Daily samples, then bisect each detected transition to one minute.
      for (let t = start; t < end; t += 1) {
        let low = t, high = Math.min(t + 1, end);
        if (matches(high) === active) continue;
        while (high - low > 1 / 1440) {
          const mid = (low + high) / 2;
          if (matches(mid) === active) low = mid;
          else high = mid;
        }
        if (active) intervals.push({lord, start: from, end: high});
        from = high;
        active = !active;
      }
      if (active && from < end) intervals.push({lord, start: from, end});
    }
    return intervals;
  }

  function mount(box, data, swiss, ids, jupiter, stamp) {
    const panel = document.createElement("details");
    panel.innerHTML = "<summary>ग्रहबल और विवाह काल · फलदीपिका १०.१४ (शोध)</summary>";
    box.appendChild(panel);
    panel.addEventListener("toggle", function render() {
      if (!panel.open || !panel.isConnected) return;
      panel.removeEventListener("toggle", render);
      try {
        const report = calculate(data, swiss, ids);
        const rows = planets.map((name, i) => {
          const result = report.results[name];
          const values = root.MarriagePhaladeepikaBala.components.map(k => result.values[k]);
          return "<tr><th>" + labels[i] + "</th>" +
            [...values, result.total].map(v => "<td>" + (v == null ? "—" : v.toFixed(2)) + "</td>").join("") + "</tr>";
        });
        panel.insertAdjacentHTML("beforeend", '<p class="sub">बल रूप में हैं। फलदीपिका के साथ पूरक गणना विधियाँ प्रयुक्त हैं।</p>' +
          '<div class="scrollx"><table><thead><tr><th>ग्रह</th><th>काल</th><th>चेष्टा</th><th>उच्च</th><th>दिक्</th><th>अयन</th><th>स्थान</th><th>योग</th></tr></thead><tbody>' +
          rows.join("") + "</tbody></table></div>");
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = "महादशा और गुरु गोचर का मेल देखें";
        panel.appendChild(button);
        button.onclick = () => {
          try {
            const periods = windows(data, report, jupiter);
            const list = document.createElement("div");
            list.innerHTML = '<p class="sub">सप्तमेश की राशि और नवांश के स्वामियों में बलवान ग्रह तथा शुक्र और चन्द्र में बलवान ग्रह की महादशा में गुरु का त्रिकोण गोचर। ये शोध संकेत हैं। समय UTC में है।</p>' +
              periods.map(p => "<p>" + labels[p.lord] + " · " + stamp(p.start).slice(0,16) + " – " + stamp(p.end).slice(0,16) + "</p>").join("");
            if (!periods.length) list.append("कोई संगत अवधि नहीं मिली।");
            button.replaceWith(list);
          } catch (error) {
            button.textContent = "गोचर की गणना पुनः करें";
            console.error(error);
          }
        };
      } catch (error) {
        panel.append("ग्रहबल की गणना उपलब्ध नहीं है।");
        console.error(error);
      }
    });
  }
  root.MarriageChartBala = Object.freeze({calculate, windows, mount});
})(globalThis);
