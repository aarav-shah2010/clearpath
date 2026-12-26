import { homography, measureWidth } from './js/geom.js';
import { PAPER_DOOR, J1, J2, inchToPx } from './js/demo.js';
const PAPER_IN = [{x:0,y:0},{x:8.5,y:0},{x:8.5,y:11},{x:0,y:11}];
const src = PAPER_DOOR.map(inchToPx);
const H = homography(src, PAPER_IN);
const m = measureWidth(src, PAPER_IN, H, inchToPx(J1), inchToPx(J2));
const zone = m.lo >= 32 ? 'PASS' : (m.hi < 32 ? 'FAIL' : 'RECHECK');
console.log('door width=' + m.width.toFixed(3) + ' (expect 36.000) sd=' + m.sd.toFixed(3) + ' CI=[' + m.lo.toFixed(2) + ',' + m.hi.toFixed(2) + '] ' + zone);
