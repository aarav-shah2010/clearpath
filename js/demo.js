// demo.js — synthetic door scene with KNOWN 36.0 in width (labeled demo, top-level DOM-free).
// Door-plane inches: paper at (0..8.5, 40..51), jambs at X=-6 and X=28, Y=45 -> width exactly 34.
export const PAPER_DOOR = [{ x: 0, y: 40 }, { x: 8.5, y: 40 }, { x: 8.5, y: 51 }, { x: 0, y: 51 }];
export const J1 = { x: -6, y: 45 }, J2 = { x: 30, y: 45 };
export function inchToPx(p) { return { x: 120 + 11 * p.x + 2 * p.y, y: 460 - 9 * p.y + 1.5 * p.x }; }
export function makeDemoScene() {
  const W = 640, H = 480;
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const x = cv.getContext("2d");
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#3a4356"); g.addColorStop(1, "#232936");
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  const corners = [{ x: -6, y: 0 }, { x: 30, y: 0 }, { x: 30, y: 95 }, { x: -6, y: 95 }].map(inchToPx);
  x.fillStyle = "#7a5c3e"; x.beginPath(); corners.forEach((p, i) => i ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y)); x.closePath(); x.fill();
  x.strokeStyle = "#2b2b2b"; x.lineWidth = 6; x.stroke();
  const pc = PAPER_DOOR.map(inchToPx);
  x.fillStyle = "#f5f2e8"; x.beginPath(); pc.forEach((p, i) => i ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y)); x.closePath(); x.fill();
  x.fillStyle = "#333"; x.font = "11px sans-serif"; x.fillText("8.5 x 11", pc[0].x + 8, pc[0].y + 22);
  const a = inchToPx(J1), b = inchToPx(J2);
  return { img: cv, paper: pc, jambs: [a, b], W, H };
}

