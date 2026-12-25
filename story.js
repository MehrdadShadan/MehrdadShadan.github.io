// Charts for the three stories. All numbers come from my project notebooks and SQL queries.
const NS = "http://www.w3.org/2000/svg";
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

function el(name, attrs = {}, parent) {
  const n = document.createElementNS(NS, name);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(n);
  return n;
}

// ---------- data ----------
const hourly = {
  member: [0.59, 0.31, 0.17, 0.14, 0.22, 1.12, 3.39, 6.76, 8.51, 4.55, 3.2, 3.71, 4.4, 4.33, 4.41, 6.22, 9.94, 11.78, 8.94, 6.02, 4.26, 3.34, 2.33, 1.36],
  casual: [1.54, 0.92, 0.54, 0.34, 0.37, 0.83, 1.84, 3.29, 4.46, 3.38, 3.34, 4.24, 5.13, 5.45, 5.72, 6.77, 8.97, 10.74, 9.33, 6.85, 5.13, 4.49, 3.79, 2.54],
};

const hrSteps = [
  { title: "Employees who stayed and left (%)", labels: ["Stayed", "Left"], values: [83.4, 16.6], hi: [1], max: 100 },
  { title: "Turnover by number of projects (%)", labels: ["2", "3", "4", "5", "6", "7"], values: [54.2, 1.1, 6.4, 15.4, 44.9, 100], hi: [0, 4, 5], max: 100 },
  { title: "Turnover by monthly hours (%)", labels: ["Under 150", "150–199", "200–249", "250+"], values: [26.1, 8.7, 10.3, 28.9], hi: [0, 3], max: 50 },
  { title: "Turnover by salary level (%)", labels: ["Low", "Medium", "High"], values: [20.5, 14.6, 4.8], hi: [0], max: 50 },
  { title: "Turnover by salary level (%)", labels: ["Low", "Medium", "High"], values: [20.5, 14.6, 4.8], hi: [], max: 50 },
];

const wazeDays = [40, 36.8, 37.9, 32.4, 29.3, 26.2, 24.8, 22.4, 23.2, 19, 20.7, 14.9, 15.3, 12.4, 10.9, 11.5, 10.1, 7.5, 9.2, 6.5, 6.3, 6.9, 5.7, 4.1, 5.2, 3.9, 5.6, 1.8, 0.9, 2.2, 0];
const dayLabels = wazeDays.map((_, i) => String(i));
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const wazeSteps = [
  { title: "Users who stayed and churned (%)", labels: ["Stayed", "Churned"], values: [82.3, 17.7], hi: [1], max: 100 },
  { title: "Churn by driving days in the month (%)", labels: dayLabels, values: wazeDays, hi: range(0, 5), max: 50, every: 5, noValues: true },
  { title: "Churn by driving days in the month (%)", labels: dayLabels, values: wazeDays, hi: range(25, 30), max: 50, every: 5, noValues: true },
  { title: "Churn by km per driving day (%)", labels: ["Up to 1,000 km", "Over 1,000 km"], values: [15.2, 34.4], hi: [1], max: 50 },
  { title: "Churn by km per driving day (%)", labels: ["Up to 1,000 km", "Over 1,000 km"], values: [15.2, 34.4], hi: [], max: 50 },
];

// ---------- hero line ----------
(function hero() {
  const svg = document.getElementById("heroLine");
  const W = 1200, H = 500, max = 12;
  const pts = hourly.member.map((v, h) => [(h / 23) * W, H - 40 - (v / max) * (H - 120)]);
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("");
  // reveal the line from left to right with a growing clip rectangle
  const clip = el("clipPath", { id: "reveal" }, el("defs", {}, svg));
  const rect = el("rect", { width: reduceMotion ? W : 0, height: H }, clip);
  const g = el("g", { "clip-path": "url(#reveal)" }, svg);
  el("path", { d: d + `L${W},${H}L0,${H}Z`, class: "hero-area" }, g);
  el("path", { d, class: "hero-path" }, g);
  if (!reduceMotion) {
    const t0 = performance.now() + 300, dur = 2600;
    const step = now => {
      const k = Math.max(0, Math.min(1, (now - t0) / dur));
      const e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      rect.setAttribute("width", W * e);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
})();

// ---------- line chart (Cyclistic) ----------
function lineChart(svg) {
  const W = 600, H = 360, m = { t: 24, r: 18, b: 32, l: 40 }, max = 12;
  const x = h => m.l + (h / 23) * (W - m.l - m.r);
  const y = v => H - m.b - (v / max) * (H - m.t - m.b);
  const g = el("g", { class: "axis" }, svg);
  for (let v = 0; v <= max; v += 3) {
    el("line", { x1: m.l, x2: W - m.r, y1: y(v), y2: y(v), class: "gridline" }, g);
    el("text", { x: m.l - 8, y: y(v) + 4, "text-anchor": "end" }, g).textContent = v + "%";
  }
  for (let h = 0; h <= 21; h += 3) el("text", { x: x(h), y: H - 8, "text-anchor": "middle" }, g).textContent = h + ":00";

  const path = key => {
    const d = hourly[key].map((v, h) => `${h ? "L" : "M"}${x(h).toFixed(1)},${y(v).toFixed(1)}`).join("");
    const p = el("path", { d, class: `series ${key}` }, svg);
    const len = p.getTotalLength();
    p.style.strokeDasharray = len;
    p.style.strokeDashoffset = len;
    return p;
  };
  const lines = { casual: path("casual"), member: path("member") };

  const notes = el("g", { class: "notes" }, svg);
  const note = (h, key, text, dy = -12) => {
    const n = el("g", { class: "note" }, notes);
    el("circle", { cx: x(h), cy: y(hourly[key][h]), r: 5, class: `dot ${key}` }, n);
    el("text", { x: x(h), y: y(hourly[key][h]) + dy, "text-anchor": "middle" }, n).textContent = text;
    return n;
  };
  const n8 = note(8, "member", "8:00");
  const n17 = note(17, "member", "17:00");
  const nCas = note(14, "casual", "afternoon", 22);

  const states = [
    { member: "on", casual: "on", notes: [] },
    { member: "on", casual: "dim", notes: [n8, n17] },
    { member: "dim", casual: "on", notes: [nCas] },
    { member: "on", casual: "on", notes: [] },
  ];
  let drawn = false;
  return s => {
    if (!drawn) {
      drawn = true;
      Object.values(lines).forEach(p => (p.style.strokeDashoffset = 0));
    }
    const st = states[s];
    for (const k in lines) lines[k].dataset.state = st[k];
    [n8, n17, nCas].forEach(n => n.classList.toggle("show", st.notes.includes(n)));
  };
}

// ---------- bar chart (HR and Waze) ----------
function barChart(svg, steps) {
  const W = 600, H = 360, m = { t: 26, r: 10, b: 40, l: 40 };
  const maxBars = Math.max(...steps.map(s => s.values.length));
  const axis = el("g", { class: "axis" }, svg);
  const bars = el("g", {}, svg);
  const rects = [], vals = [], labs = [];
  for (let i = 0; i < maxBars; i++) {
    rects.push(el("rect", { class: "bar", rx: 3 }, bars));
    vals.push(el("text", { class: "val", "text-anchor": "middle" }, bars));
    labs.push(el("text", { class: "lab", "text-anchor": "middle" }, axis));
  }
  let cur = rects.map(() => ({ x: W / 2, w: 0, h: 0 }));
  let max = 100, anim;

  function drawAxis(mx) {
    axis.querySelectorAll(".gridline, .tick").forEach(n => n.remove());
    const stepV = mx <= 50 ? 10 : 25;
    for (let v = 0; v <= mx; v += stepV) {
      const yy = H - m.b - (v / mx) * (H - m.t - m.b);
      axis.prepend(el("line", { x1: m.l, x2: W - m.r, y1: yy, y2: yy, class: "gridline" }));
      el("text", { x: m.l - 8, y: yy + 4, "text-anchor": "end", class: "tick" }, axis).textContent = v + "%";
    }
  }

  return s => {
    const st = steps[s], n = st.values.length;
    if (st.max !== max) { max = st.max; drawAxis(max); }
    if (!axis.querySelector(".gridline")) drawAxis(max);
    const band = (W - m.l - m.r) / n;
    const bw = Math.min(band * (n > 10 ? 0.72 : 0.6), 120);
    const target = rects.map((_, i) => i < n
      ? { x: m.l + band * i + (band - bw) / 2, w: bw, h: (st.values[i] / max) * (H - m.t - m.b) }
      : { x: m.l + band * n, w: 0, h: 0 });

    rects.forEach((r, i) => {
      r.classList.toggle("hi", st.hi.includes(i));
      r.classList.toggle("muted", st.hi.length > 0 && !st.hi.includes(i));
      const show = i < n;
      labs[i].textContent = show && (!st.every || i % st.every === 0) ? st.labels[i] : "";
      vals[i].textContent = show && !st.noValues ? st.values[i] + "%" : "";
    });

    const from = cur.map(c => ({ ...c }));
    const t0 = performance.now(), dur = reduceMotion ? 0 : 650;
    cancelAnimationFrame(anim);
    const frame = now => {
      const k = dur ? Math.min(1, (now - t0) / dur) : 1;
      const e = 1 - Math.pow(1 - k, 3);
      cur = from.map((f, i) => ({
        x: f.x + (target[i].x - f.x) * e,
        w: f.w + (target[i].w - f.w) * e,
        h: f.h + (target[i].h - f.h) * e,
      }));
      cur.forEach((c, i) => {
        const yy = H - m.b - c.h;
        rects[i].setAttribute("x", c.x); rects[i].setAttribute("width", Math.max(0, c.w));
        rects[i].setAttribute("y", yy); rects[i].setAttribute("height", Math.max(0, c.h));
        vals[i].setAttribute("x", c.x + c.w / 2); vals[i].setAttribute("y", yy - 7);
        labs[i].setAttribute("x", c.x + c.w / 2); labs[i].setAttribute("y", H - m.b + 20);
      });
      if (k < 1) anim = requestAnimationFrame(frame);
    };
    anim = requestAnimationFrame(frame);
  };
}

// ---------- scroll steps ----------
// on small screens the chart covers the top half, so change it when the text enters from below
const phone = matchMedia("(max-width: 900px)");
const charts = {
  line: lineChart(document.getElementById("lineChart")),
  hr: barChart(document.getElementById("hrChart"), hrSteps),
  waze: barChart(document.getElementById("wazeChart"), wazeSteps),
};
const titles = { hr: hrSteps, waze: wazeSteps };

document.querySelectorAll(".scrolly").forEach(box => {
  const key = box.dataset.chart;
  const steps = [...box.querySelectorAll(".step")];
  const title = box.querySelector("[data-title]");
  let active = -1;
  const show = i => {
    if (i === active) return;
    active = i;
    steps.forEach((s, j) => s.classList.toggle("active", j === i));
    charts[key](i);
    if (titles[key]) title.textContent = titles[key][i].title;
  };
  if (titles[key]) title.textContent = titles[key][0].title;

  // the active step is the last one whose top has passed the trigger line
  const update = () => {
    const area = box.getBoundingClientRect();
    if (area.top > innerHeight || area.bottom < 0) return;
    const line = innerHeight * (phone.matches ? 0.74 : 0.5);
    let i = 0;
    steps.forEach((s, j) => { if (s.getBoundingClientRect().top <= line) i = j; });
    show(i);
  };
  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", update);
  update();
});
