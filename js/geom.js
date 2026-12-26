// geom.js — homography measurement core (student-owned).
// Maps photo pixels to inches using a letter-size (8.5 x 11 in) reference sheet.
// Solves H (3x3, h8 = 1) from 4 point pairs, then distances in inches.
export function solveN(A, b) {
  const n = A.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) < 1e-12) throw new Error('singular system');
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = M[r][c] / M[c][c];
      for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k];
    }
  }
  return M.map((row, i) => row[n] / row[i]);
}
// src: [{x,y} x4 photo px], dst: [{x,y} x4 inches]. Returns H rows.
export function homography(src, dst) {
  const A = [], b = [];
  for (let i = 0; i < 4; i++) {
    const { x, y } = src[i], { x: X, y: Y } = dst[i];
    A.push([x, y, 1, 0, 0, 0, -X * x, -X * y]); b.push(X);
    A.push([0, 0, 0, x, y, 1, -Y * x, -Y * y]); b.push(Y);
  }
  const h = solveN(A, b); // h0..h7, h8 = 1
  return [[h[0], h[1], h[2]], [h[3], h[4], h[5]], [h[6], h[7], 1]];
}
export function applyH(H, p) {
  const w = H[2][0] * p.x + H[2][1] * p.y + H[2][2];
  return { x: (H[0][0] * p.x + H[0][1] * p.y + H[0][2]) / w, y: (H[1][0] * p.x + H[1][1] * p.y + H[1][2]) / w };
}
export function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
// Reprojection RMSE in inches (maps dst corners back through inverse fit).
export function reprojErr(src, dst, H) {
  let s = 0;
  for (let i = 0; i < 4; i++) { const q = applyH(H, src[i]); s += (q.x - dst[i].x) ** 2 + (q.y - dst[i].y) ** 2; }
  return Math.sqrt(s / 4);
}
// Clear width in inches between two tapped jamb points + Monte Carlo CI from tap jitter.
export function measureWidth(src, dst, H, j1, j2, jitterPx = 2, trials = 60) {
  const w0 = dist(applyH(H, j1), applyH(H, j2));
  let rnd = 1234567;
  const gauss = () => { rnd = (rnd * 1103515245 + 12345) & 0x7fffffff; return (rnd / 0x7fffffff) * 2 - 1; };
  const ws = [];
  for (let k = 0; k < trials; k++) {
    const noisy = src.map(p => ({ x: p.x + gauss() * jitterPx, y: p.y + gauss() * jitterPx }));
    const n1 = { x: j1.x + gauss() * jitterPx, y: j1.y + gauss() * jitterPx };
    const n2 = { x: j2.x + gauss() * jitterPx, y: j2.y + gauss() * jitterPx };
    try { const Hk = homography(noisy, dst); ws.push(dist(applyH(Hk, n1), applyH(Hk, n2))); }
    catch (e) { /* skip singular */ }
  }
  ws.sort((a, b) => a - b);
  const mean = ws.reduce((a, b) => a + b, 0) / ws.length;
  const sd = Math.sqrt(ws.reduce((a, w) => a + (w - mean) ** 2, 0) / ws.length);
  return { width: w0, sd, lo: ws[Math.floor(ws.length * 0.025)] || w0, hi: ws[Math.floor(ws.length * 0.975)] || w0 };
}
export const PAPER_IN = [{ x: 0, y: 0 }, { x: 8.5, y: 0 }, { x: 8.5, y: 11 }, { x: 0, y: 11 }];
export const ADA_DOOR_MIN = 32, ADA_ROUTE_MIN = 36;

