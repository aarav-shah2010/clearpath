import { homography, measureWidth } from './js/geom.js';
const PAPER_IN = [{x:0,y:0},{x:8.5,y:0},{x:8.5,y:11},{x:0,y:11}];
const P = [10, 1.5, 120, -1, -8.5, 450, 0.002, 0.001];
function proj(p) { const w = P[6]*p.x + P[7]*p.y + 1; return { x: (P[0]*p.x+P[1]*p.y+P[2])/w, y: (P[3]*p.x+P[4]*p.y+P[5])/w }; }
const J1 = {x:-6,y:5}, J2 = {x:28,y:5};
function mulberry(s) { return function() { s|=0; s=s+0x6D2B79F5|0; let z=Math.imul(s^s>>>15,1|s); z=z+Math.imul(z^z>>>7,61|z)^z; return ((z^z>>>14)>>>0)/4294967296; }; }
function trial(rnd, nz) {
  const g = () => ((rnd()*2-1) + (rnd()*2-1) + (rnd()*2-1)) / 1.5;
  const src = PAPER_IN.map(q => { const t = proj(q); return { x: t.x + g()*nz, y: t.y + g()*nz }; });
  const a = proj(J1), b = proj(J2);
  const j1 = { x: a.x + g()*nz, y: a.y + g()*nz }, j2 = { x: b.x + g()*nz, y: b.y + g()*nz };
  let H; try { H = homography(src, PAPER_IN); } catch (e) { return null; }
  const m = measureWidth(src, PAPER_IN, H, j1, j2);
  return { w: m.width, cover: (m.lo <= 34 && 34 <= m.hi) };
}
for (const nz of [0, 1, 2, 3]) {
  const rnd = mulberry(42); let n = 0, sum = 0, sq = 0, cov = 0, fail = 0;
  for (let k = 0; k < 300; k++) { const r = trial(rnd, nz); if (!r) { fail++; continue; } n++; sum += r.w; sq += (r.w-34)*(r.w-34); if (r.cover) cov++; }
  console.log('tapNoise ' + nz + 'px: mean=' + (sum/n).toFixed(3) + ' rmse=' + Math.sqrt(sq/n).toFixed(3) + ' cover=' + (100*cov/n).toFixed(1) + '% failed=' + fail);
}
console.log('true width 34.0; internal MC jitterPx=2');
