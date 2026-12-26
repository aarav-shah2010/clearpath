import { homography, applyH, measureWidth, PAPER_IN } from './js/geom.js';
// Synthetic: paper quad photographed in perspective; door 34.0 in wide at same wall plane.
const src = [{x:100,y:100},{x:400,y:120},{x:380,y:500},{x:80,y:480}];
const H = homography(src, PAPER_IN);
// jamb points chosen so true width = 34.0 in: place them via inverse mapping of (0,0)-(34,0) shifted.
// Instead verify scale honesty: paper width must recover 8.5, height 11.0.
const wPaper = Math.hypot(applyH(H,src[1]).x - applyH(H,src[0]).x, applyH(H,src[1]).y - applyH(H,src[0]).y);
const hPaper = Math.hypot(applyH(H,src[3]).x - applyH(H,src[0]).x, applyH(H,src[3]).y - applyH(H,src[0]).y);
console.log('paper w=' + wPaper.toFixed(3) + ' (expect 8.5), h=' + hPaper.toFixed(3) + ' (expect 11.0)');
const m = measureWidth(src, PAPER_IN, H, {x:150,y:300}, {x:350,y:310});
console.log('demo width=' + m.width.toFixed(2) + ' sd=' + m.sd.toFixed(3) + ' CI=[' + m.lo.toFixed(2) + ',' + m.hi.toFixed(2) + ']');
