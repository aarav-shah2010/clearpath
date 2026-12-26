// app.js — ClearPath UI. Core math in geom.js (student-owned).
import { homography, applyH, dist, reprojErr, measureWidth, PAPER_IN, ADA_DOOR_MIN } from "./geom.js";
const el = (id) => document.getElementById(id);
const photo = el("photo"), rectView = el("rectView");
const S = { img: null, paper: [], jambs: [], demo: false, W: 640, H: 480 };
function draw() {
  const x = photo.getContext("2d");
  x.fillStyle = "#101418"; x.fillRect(0, 0, photo.width, photo.height);
  if (S.img) x.drawImage(S.img, 0, 0, photo.width, photo.height);
  const dot = (p, c, n) => { x.fillStyle = c; x.beginPath(); x.arc(p.x, p.y, Math.max(5, photo.width / 130), 0, 7); x.fill(); x.fillStyle = "#fff"; x.fillText(n, p.x + 9, p.y - 7); };
  S.paper.forEach((p, i) => dot(p, "#facc15", "P" + (i + 1)));
  if (S.paper.length === 4) { x.strokeStyle = "#facc15"; x.lineWidth = 3; x.beginPath(); S.paper.forEach((p, i) => i ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y)); x.closePath(); x.stroke(); }
  S.jambs.forEach((p, i) => dot(p, "#7dd3fc", "J" + (i + 1)));
  if (S.jambs.length === 2) { x.strokeStyle = "#7dd3fc"; x.lineWidth = 4; x.beginPath(); x.moveTo(S.jambs[0].x, S.jambs[0].y); x.lineTo(S.jambs[1].x, S.jambs[1].y); x.stroke(); }
}
function cvPoint(e, cv) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * cv.width, y: (e.clientY - r.top) / r.height * cv.height }; }
function invalidate() { S.last = null; el("results").innerHTML = "<p>No measurement yet.</p>"; const rx = rectView.getContext("2d"); rx.fillStyle = "#101418"; rx.fillRect(0, 0, rectView.width, rectView.height); }
el("fileInput").addEventListener("change", () => {
  const f = el("fileInput").files[0]; if (!f) return;
  const img = new Image();
  img.onload = () => { S.img = img; S.demo = false; S.paper = []; S.jambs = []; photo.width = img.naturalWidth; photo.height = img.naturalHeight; el("paperOut").textContent = "0 / 4 corners"; invalidate(); draw(); URL.revokeObjectURL(img.src); };
  img.src = URL.createObjectURL(f);
});
photo.addEventListener("click", (e) => {
  if (!S.img && !S.demo) return;
  const p = cvPoint(e, photo);
  if (e.altKey) { if (S.jambs.length) S.jambs.pop(); else if (S.paper.length) { S.paper.pop(); S.jambs = []; el("paperOut").textContent = S.paper.length + " / 4 corners"; } invalidate(); draw(); return; }
  if (S.paper.length < 4) { S.paper.push(p); el("paperOut").textContent = S.paper.length + " / 4 corners"; }
  else if (S.jambs.length < 2) S.jambs.push(p);
  else { S.jambs = [p]; }
  invalidate(); draw();
});
el("resetPaper").addEventListener("click", () => { S.paper = []; S.jambs = []; el("paperOut").textContent = "0 / 4 corners"; invalidate(); draw(); });
el("resetJambs").addEventListener("click", () => { S.jambs = []; invalidate(); draw(); });
// Demo: synthetic scene with known 34.0 in door; taps predefined and labeled.
el("demoBtn").addEventListener("click", async () => {
  const { makeDemoScene } = await import("./demo.js");
  const d = makeDemoScene();
  S.img = d.img; S.demo = true; S.paper = d.paper; S.jambs = d.jambs;
  photo.width = d.W; photo.height = d.H;
  el("paperOut").textContent = "4 / 4 corners (demo)";
  invalidate(); draw(); doMeasure();
});
function stat(k, v, s, cl) { return '<div class="stat"><span>' + k + '</span><b class="' + cl + '">' + v + '</b><span>' + s + '</span></div>'; }
function doMeasure() { el("measureBtn").click(); }
el("measureBtn").addEventListener("click", () => {
  const box = el("results");
  if (S.paper.length !== 4) { box.innerHTML = "<p>Tap all 4 paper corners first.</p>"; return; }
  if (S.jambs.length !== 2) { box.innerHTML = "<p>Tap both door jambs first.</p>"; return; }
  let H;
  try { H = homography(S.paper, PAPER_IN); }
  catch (e) { box.innerHTML = "<p>Bad corner geometry (nearly collinear). Reset and tap again, straight-on photo.</p>"; return; }
  const err = reprojErr(S.paper, PAPER_IN, H);
  if (err > 0.5) { box.innerHTML = "<p>High reprojection error (" + err.toFixed(2) + " in). Retake straighter, 6-10 ft back.</p>"; return; }
  const m = measureWidth(S.paper, PAPER_IN, H, S.jambs[0], S.jambs[1]);
  const _ja = applyH(H, S.jambs[0]), _jb = applyH(H, S.jambs[1]);
  const _dy = Math.abs(_ja.y - _jb.y);
  const zone = m.lo >= ADA_DOOR_MIN ? "PASS" : (m.hi < ADA_DOOR_MIN ? "FAIL" : "RECHECK");
  const cls = zone === "PASS" ? "good" : zone === "FAIL" ? "bad" : "warn";
  box.innerHTML =
    stat("clear width", m.width.toFixed(1) + " in", "95pct CI [" + m.lo.toFixed(1) + ", " + m.hi.toFixed(1) + "]", cls) +
    stat("ADA 32 in", zone, (zone === "RECHECK" ? "CI straddles 32 - confirm with tape" : "needs full CI above 32") + (S.demo ? " (demo)" : ""), cls) +
    stat("tap jitter SD", m.sd.toFixed(2) + " in", "reproj err " + err.toFixed(2) + " in", err > 0.25 ? "warn" : "") +
    stat("jamb heights", _dy.toFixed(1) + " in apart", _dy > 2 ? "RETAP at same height — width overstated" : "same-height ok", _dy > 2 ? "warn" : "") +
    stat("route 36 in", "see step 4", "door plane only; route by tape", "");
  S.last = { H, m, zone, pass: zone === "PASS", err };
  drawRect(H);
});
function drawRect(H) {
  // Top-down inches view: paper rect + jamb points.
  const W = 420, Hh = 300, cv = rectView;
  cv.width = W; cv.height = Hh;
  const x = cv.getContext("2d");
  x.fillStyle = "#101418"; x.fillRect(0, 0, W, Hh);
  const pts = S.paper.map(p => applyH(H, p)).concat(S.jambs.map(p => applyH(H, p)));
  const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
  const x0 = Math.min(...xs) - 4, x1 = Math.max(...xs) + 4, y0 = Math.min(...ys) - 4, y1 = Math.max(...ys) + 4;
  const sx = (W - 20) / (x1 - x0), sy = (Hh - 20) / (y1 - y0), s = Math.min(sx, sy);
  const X = v => 10 + (v - x0) * s, Y = v => 10 + (v - y0) * s;
  x.strokeStyle = "#facc15"; x.lineWidth = 2; x.beginPath();
  PAPER_IN.forEach((p, i) => i ? x.lineTo(X(p.x), Y(p.y)) : x.moveTo(X(p.x), Y(p.y)));
  x.closePath(); x.stroke();
  x.fillStyle = "#8fa1c7"; x.fillText("paper (8.5x11 in, top-down)", 14, 18);
  const a = applyH(H, S.jambs[0]), b = applyH(H, S.jambs[1]);
  x.strokeStyle = S.last.zone === "PASS" ? "#4ade80" : S.last.zone === "FAIL" ? "#f87171" : "#fbbf24"; x.lineWidth = 4; x.beginPath(); x.moveTo(X(a.x), Y(a.y)); x.lineTo(X(b.x), Y(b.y)); x.stroke();
  x.fillStyle = "#fff"; x.fillText(S.last.m.width.toFixed(1) + " in", (X(a.x) + X(b.x)) / 2 + 6, (Y(a.y) + Y(b.y)) / 2);
}
el("reportBtn").addEventListener("click", () => {
  if (!S.last) { el("report").innerHTML = "<p>Measure first.</p>"; return; }
  const route = parseFloat(el("routeIn").value);
  const thr = el("thrBox").checked;
  const doorOK = S.last.pass, routeOK = route >= 36, thrOK = !thr;
  const allOK = doorOK && routeOK && thrOK;
  el("report").innerHTML = "<table><tr><th>Check</th><th>Value</th><th>Standard</th><th>Result</th></tr>" +
    "<tr><td>Clear door width</td><td>" + S.last.m.width.toFixed(1) + " in [" + S.last.m.lo.toFixed(1) + "-" + S.last.m.hi.toFixed(1) + "]</td><td>32 in min</td><td>" + (doorOK ? "PASS" : "FAIL") + "</td></tr>" +
    "<tr><td>Route width (tape)</td><td>" + route.toFixed(1) + " in</td><td>36 in min</td><td>" + (routeOK ? "PASS" : "FAIL") + "</td></tr>" +
    "<tr><td>Threshold</td><td>" + (thr ? "over 0.5 in" : "ok") + "</td><td>0.5 in max</td><td>" + (thrOK ? "PASS" : "FAIL") + "</td></tr>" +
    "<tr><td><b>Overall</b></td><td></td><td></td><td><b>" + (allOK ? "ACCESSIBLE" : (S.last.zone === "FAIL" ? "BARRIER — report to facilities" : "RECHECK with tape")) + "</b></td></tr></table>" +
    (S.demo ? "<p class='labels'>Demo data, synthetic scene.</p>" : "");
});

