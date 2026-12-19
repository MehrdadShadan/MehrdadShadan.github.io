// Weekday rides by start hour (% of each group's rides), from my Cyclistic analysis
const data = {
  member: [0.59, 0.31, 0.17, 0.14, 0.22, 1.12, 3.39, 6.76, 8.51, 4.55, 3.2, 3.71, 4.4, 4.33, 4.41, 6.22, 9.94, 11.78, 8.94, 6.02, 4.26, 3.34, 2.33, 1.36],
  casual: [1.54, 0.92, 0.54, 0.34, 0.37, 0.83, 1.84, 3.29, 4.46, 3.38, 3.34, 4.24, 5.13, 5.45, 5.72, 6.77, 8.97, 10.74, 9.33, 6.85, 5.13, 4.49, 3.79, 2.54],
};
const names = { member: "Members", casual: "Casual riders" };

const svg = document.getElementById("hourChart");
const tip = document.getElementById("tip");
const NS = "http://www.w3.org/2000/svg";
const W = 560, H = 260, m = { t: 10, r: 16, b: 26, l: 36 };
const yMax = 12;
const x = h => m.l + (h / 23) * (W - m.l - m.r);
const y = v => H - m.b - (v / yMax) * (H - m.t - m.b);

function el(name, attrs, parent = svg) {
  const n = document.createElementNS(NS, name);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  parent.appendChild(n);
  return n;
}

// grid and axes
const grid = el("g", { class: "grid" });
const axis = el("g", { class: "axis" });
for (let v = 0; v <= yMax; v += 3) {
  el("line", { x1: m.l, x2: W - m.r, y1: y(v), y2: y(v) }, grid);
  el("text", { x: m.l - 8, y: y(v) + 4, "text-anchor": "end" }, axis).textContent = v + "%";
}
for (let h = 0; h <= 21; h += 3) {
  el("text", { x: x(h), y: H - 6, "text-anchor": "middle" }, axis).textContent = h + ":00";
}

// lines
for (const key of ["casual", "member"]) {
  const d = data[key].map((v, h) => `${h ? "L" : "M"}${x(h).toFixed(1)},${y(v).toFixed(1)}`).join("");
  const p = el("path", { d, class: `series ${key} draw` });
  p.style.setProperty("--len", Math.ceil(p.getTotalLength()));
}

// direct labels at the two member commute peaks
el("text", { x: x(8) + 8, y: y(8.51) + 2, class: "end-label" }).textContent = "8:00 commute";
el("text", { x: x(17) - 8, y: y(11.78) + 4, class: "end-label", "text-anchor": "end" }).textContent = "17:00";

// hover layer
const cross = el("line", { class: "cross", y1: m.t, y2: H - m.b, visibility: "hidden" });
const dots = {
  member: el("circle", { r: 5, class: "dot", fill: "var(--member)", visibility: "hidden" }),
  casual: el("circle", { r: 5, class: "dot", fill: "var(--casual)", visibility: "hidden" }),
};
const hit = el("rect", { x: m.l, y: 0, width: W - m.l - m.r, height: H, fill: "transparent" });

function show(evt) {
  const r = svg.getBoundingClientRect();
  const px = (evt.clientX - r.left) * (W / r.width);
  const h = Math.max(0, Math.min(23, Math.round(((px - m.l) / (W - m.l - m.r)) * 23)));
  cross.setAttribute("x1", x(h)); cross.setAttribute("x2", x(h));
  cross.setAttribute("visibility", "visible");
  for (const k in dots) {
    dots[k].setAttribute("cx", x(h)); dots[k].setAttribute("cy", y(data[k][h]));
    dots[k].setAttribute("visibility", "visible");
  }
  tip.innerHTML = `<b>${h}:00 – ${h}:59</b><br>` +
    ["member", "casual"].map(k => `<i style="background:var(--${k})"></i>${names[k]}: ${data[k][h].toFixed(1)}%`).join("<br>");
  tip.hidden = false;
  tip.style.left = (x(h) / W) * r.width + "px";
  tip.style.top = (y(Math.max(data.member[h], data.casual[h])) / H) * r.height + "px";
}
function hide() {
  tip.hidden = true;
  cross.setAttribute("visibility", "hidden");
  for (const k in dots) dots[k].setAttribute("visibility", "hidden");
}
hit.addEventListener("pointermove", show);
hit.addEventListener("pointerleave", hide);
