// Melody in Frame — SYMPHONY Prelude Notes — make.fun entry.
//
// Writes one image to /output/entry.png: a carefully framed presentation of
// an original eight-note prelude melody, presented as a "Your Melody" section.
//
// The melody (composed for this entry, in C major, all inside the treble staff):
//   1:E4  2:G4  3:A4  4:C5  5:B4  6:A4  7:G4  8:E4
// A singable arch: it climbs step by step from E to a bright C, then settles
// back down the same path and comes home on E — a miniature prelude motif.
//
// The image is drawn entirely by this program (staff, note heads, lettering)
// and encoded as a PNG with Node's standard library only: no dependencies,
// no network, no files read. Gate: whole PNG, <= 1 MiB, <= 1024x1024 px.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { deflateSync } from 'node:zlib';

const W = 1024, H = 1024;
type RGB = [number, number, number];
const IVORY: RGB = [253, 248, 238];
const PAPER: RGB = [255, 254, 250];
const NAVY: RGB = [27, 42, 74];
const NAVY2: RGB = [38, 58, 96];
const GOLD: RGB = [176, 141, 62];
const GOLD_L: RGB = [216, 188, 120];
const GREY: RGB = [96, 100, 110];
const WHITE: RGB = [255, 255, 255];

const px = new Uint8Array(W * H * 3);
function set(x: number, y: number, c: RGB) {
  x = Math.round(x); y = Math.round(y);
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2];
}
function fillRect(x: number, y: number, w: number, h: number, c: RGB) {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) set(i, j, c);
}
function rectOutline(x: number, y: number, w: number, h: number, t: number, c: RGB) {
  fillRect(x, y, w, t, c); fillRect(x, y + h - t, w, t, c);
  fillRect(x, y, t, h, c); fillRect(x + w - t, y, t, h, c);
}
function line(x1: number, y1: number, x2: number, y2: number, t: number, c: RGB) {
  const steps = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1);
  const r = t / 2;
  for (let s = 0; s <= steps; s++) {
    const x = x1 + (x2 - x1) * (s / steps), y = y1 + (y2 - y1) * (s / steps);
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++)
      if (dx * dx + dy * dy <= r * r) set(x + dx, y + dy, c);
  }
}
function poly(pts: number[][], t: number, c: RGB) {
  for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t, c);
}
function ellipse(cx: number, cy: number, rx: number, ry: number, rot: number, c: RGB) {
  const cos = Math.cos(rot), sin = Math.sin(rot);
  for (let y = -ry - 2; y <= ry + 2; y++) for (let x = -rx - 2; x <= rx + 2; x++) {
    const u = x * cos + y * sin, v = -x * sin + y * cos;
    if ((u * u) / (rx * rx) + (v * v) / (ry * ry) <= 1) set(cx + x, cy + y, c);
  }
}
function ring(cx: number, cy: number, r: number, t: number, c: RGB) {
  for (let a = 0; a < Math.PI * 2; a += 0.01) {
    const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
    for (let dy = -t / 2; dy <= t / 2; dy++) for (let dx = -t / 2; dx <= t / 2; dx++) set(x + dx, y + dy, c);
  }
}

// ---- A clean single-stroke vector lettering set (grid 0..6 wide, 0..10 tall) ----
type Stroke = number[][];
const G: Record<string, Stroke[]> = {
  A: [[[0, 10], [3, 0], [6, 10]], [[1.2, 6.5], [4.8, 6.5]]],
  B: [[[0, 0], [0, 10]], [[0, 0], [3.8, 0], [5.4, 1.2], [5.4, 3.8], [3.8, 5], [0, 5]], [[0, 5], [4.2, 5], [5.6, 6.2], [5.6, 8.8], [4.2, 10], [0, 10]]],
  C: [[[5.8, 2.2], [4.4, 0.4], [2.2, 0], [0.6, 1.6], [0, 4], [0, 6], [0.6, 8.4], [2.2, 10], [4.4, 9.6], [5.8, 7.8]]],
  D: [[[0, 0], [0, 10]], [[0, 0], [3.6, 0], [5.4, 2], [6, 5], [5.4, 8], [3.6, 10], [0, 10]]],
  E: [[[5.8, 0], [0, 0], [0, 10], [5.8, 10]], [[0, 5], [4.4, 5]]],
  F: [[[5.8, 0], [0, 0], [0, 10]], [[0, 5], [4.4, 5]]],
  G: [[[5.8, 2.2], [4.4, 0.4], [2.2, 0], [0.6, 1.6], [0, 4], [0, 6], [0.6, 8.4], [2.2, 10], [4.4, 9.6], [5.8, 7.8], [5.8, 5.8], [3.8, 5.8]]],
  H: [[[0, 0], [0, 10]], [[6, 0], [6, 10]], [[0, 5], [6, 5]]],
  I: [[[1, 0], [5, 0]], [[3, 0], [3, 10]], [[1, 10], [5, 10]]],
  J: [[[6, 0], [6, 7.6], [4.6, 9.6], [2.4, 10], [0.6, 8.6]]],
  K: [[[0, 0], [0, 10]], [[5.8, 0], [0.4, 5.6]], [[1.6, 4.4], [6, 10]]],
  L: [[[0, 0], [0, 10], [5.8, 10]]],
  M: [[[0, 10], [0, 0], [3, 4.2], [6, 0], [6, 10]]],
  N: [[[0, 10], [0, 0], [6, 10], [6, 0]]],
  O: [[[2.2, 0], [4, 0], [5.6, 1.8], [6, 5], [5.6, 8.2], [4, 10], [2.2, 10], [0.4, 8.2], [0, 5], [0.4, 1.8], [2.2, 0]]],
  P: [[[0, 10], [0, 0], [4, 0], [5.6, 1.6], [5.6, 3.6], [4, 5.2], [0, 5.2]]],
  R: [[[0, 10], [0, 0], [4, 0], [5.6, 1.6], [5.6, 3.6], [4, 5.2], [0, 5.2]], [[3.4, 5.2], [6, 10]]],
  S: [[[5.8, 1.8], [4.2, 0.2], [2, 0], [0.4, 1.6], [0.4, 3.6], [2, 5], [4.2, 5.2], [5.8, 6.6], [5.8, 8.6], [4.2, 9.9], [1.8, 10], [0.2, 8.8]]],
  T: [[[0, 0], [6, 0]], [[3, 0], [3, 10]]],
  U: [[[0, 0], [0, 7.8], [1.4, 9.6], [3, 10], [4.6, 9.6], [6, 7.8], [6, 0]]],
  V: [[[0, 0], [3, 10], [6, 0]]],
  W: [[[0, 0], [1.5, 10], [3, 4], [4.5, 10], [6, 0]]],
  Y: [[[0, 0], [3, 4.2], [6, 0]], [[3, 4.2], [3, 10]]],
  '0': [[[2.2, 0], [4, 0], [5.6, 1.8], [6, 5], [5.6, 8.2], [4, 10], [2.2, 10], [0.4, 8.2], [0, 5], [0.4, 1.8], [2.2, 0]]],
  '1': [[[1.6, 2], [4, 0], [4, 10]], [[1.8, 10], [6, 10]]],
  '2': [[[0.4, 1.8], [1.8, 0.2], [4, 0], [5.6, 1.6], [5.6, 3.8], [0, 10], [6, 10]]],
  '3': [[[0.4, 1.6], [2, 0], [4.2, 0], [5.6, 1.8], [4.4, 4.2], [2.4, 4.8]], [[2.4, 4.8], [4.6, 5.2], [5.8, 7], [5.4, 9.2], [3.8, 10], [1.6, 9.8], [0.2, 8.4]]],
  '4': [[[4.4, 10], [4.4, 0], [0, 7], [6, 7]]],
  '5': [[[5.8, 0], [0.2, 0], [0.2, 4.8], [3.8, 4.6], [5.6, 6.2], [5.6, 8.4], [4, 10], [1.8, 10], [0.2, 8.8]]],
  '6': [[[5.4, 1.8], [3.8, 0.2], [1.8, 1], [0.4, 3.4], [0, 6.4], [0.8, 8.8], [2.4, 10], [4.4, 9.8], [5.8, 8], [5.6, 6], [4.2, 4.8], [2, 4.8], [0.2, 6.2]]],
  '7': [[[0, 0], [6, 0], [2.8, 10]]],
  '8': [[[2, 4.8], [0.6, 3.8], [0.6, 1.8], [2, 0.2], [4, 0.2], [5.4, 1.8], [5.4, 3.8], [4, 4.8], [2, 4.8]], [[2, 4.8], [0.4, 6.2], [0.4, 8.4], [1.8, 9.9], [4.2, 9.9], [5.6, 8.4], [5.6, 6.2], [4, 4.8]]],
  '9': [[[0.6, 8.2], [2.2, 9.8], [4.2, 9], [5.6, 6.6], [6, 3.6], [5.2, 1.2], [3.6, 0], [1.6, 0.2], [0.2, 2], [0.4, 4], [1.8, 5.2], [4, 5.2], [5.8, 3.8]]],
  '.': [[[3, 9.4], [3.4, 9.4], [3.4, 10], [3, 10], [3, 9.4]]],
  '-': [[[1, 5], [5, 5]]],
  ',': [[[3.2, 8.6], [2.6, 10.4]]],
  ':': [[[3, 2.6], [3.4, 2.6], [3.4, 3], [3, 3], [3, 2.6]], [[3, 7.4], [3.4, 7.4], [3.4, 7.8], [3, 7.8], [3, 7.4]]],
  '/': [[[6, 0], [0, 10]]],
  ' ': [],
};
function textWidth(text: string, size: number, ls: number) {
  const u = size / 10;
  return text.length === 0 ? 0 : text.length * (6 * u + ls) - ls;
}
function drawText(text: string, cx: number, yTop: number, size: number, c: RGB, weight: number, ls = 0) {
  const u = size / 10;
  let x = cx - textWidth(text, size, ls) / 2;
  for (const ch of text.toUpperCase()) {
    const strokes = G[ch] ?? [];
    for (const s of strokes) {
      const pts = s.map(([gx, gy]) => [x + gx * u, yTop + gy * u]);
      poly(pts, weight, c);
    }
    x += 6 * u + ls;
  }
}

// ---- Compose the frame ----
fillRect(0, 0, W, H, IVORY);
rectOutline(34, 34, W - 68, H - 68, 5, NAVY);
rectOutline(50, 50, W - 100, H - 100, 2, GOLD);

// Header
drawText('SYMPHONY', 512, 84, 34, GOLD, 4, 14);
drawText('YOUR MELODY', 512, 138, 78, NAVY, 7, 4);
drawText('PRELUDE NOTES', 512, 240, 30, NAVY2, 4, 10);
line(312, 292, 482, 292, 3, GOLD); line(542, 292, 712, 292, 3, GOLD);
ellipse(512, 292, 9, 9, 0, GOLD);

// Melody No. — the Prelude Pass number, large and unmissable
fillRect(222, 316, 580, 66, NAVY);
rectOutline(222, 316, 580, 66, 3, GOLD);
drawText('MELODY NO. 2026-1129', 512, 334, 30, WHITE, 4, 2);

drawText('TREBLE CLEF - KEY OF C MAJOR - 4/4', 512, 388, 17, GREY, 3, 3);

// Staff card
fillRect(96, 412, 832, 238, PAPER);
rectOutline(96, 412, 832, 238, 3, NAVY);
rectOutline(104, 420, 816, 222, 1, GOLD_L);

const staffL = 150, staffR = 900;
const lineYs = [470, 498, 526, 554, 582]; // F5 D5 B4 G4 E4 (top to bottom)
for (const y of lineYs) line(staffL, y, staffR, y, 3, NAVY2);
line(staffL, 470, staffL, 582, 3, NAVY2);
line(staffR - 10, 470, staffR - 10, 582, 3, NAVY2);
line(staffR, 470, staffR, 582, 7, NAVY2);
// 4/4 time signature, stacked at the head of the staff
drawText('4', 172, 478, 30, NAVY, 4);
drawText('4', 172, 534, 30, NAVY, 4);

// The eight notes. Diatonic step = half the line spacing (14 px).
// Bottom line (582) is E4; each diatonic step up subtracts 14.
const notes = [
  { name: 'E', oct: 4, step: 0 }, { name: 'G', oct: 4, step: 2 },
  { name: 'A', oct: 4, step: 3 }, { name: 'C', oct: 5, step: 5 },
  { name: 'B', oct: 4, step: 4 }, { name: 'A', oct: 4, step: 3 },
  { name: 'G', oct: 4, step: 2 }, { name: 'E', oct: 4, step: 0 },
];
const noteXs = notes.map((_, i) => 212 + i * 94);
// Bar line between the two 4/4 bars (after the fourth note)
line((noteXs[3] + noteXs[4]) / 2, 470, (noteXs[3] + noteXs[4]) / 2, 582, 3, NAVY2);
// Phrase slur over the arch of the melody
const slur: number[][] = [];
for (let i = 0; i <= 40; i++) {
  const t = i / 40;
  slur.push([noteXs[0] + (noteXs[7] - noteXs[0]) * t, 456 - Math.sin(Math.PI * t) * 14]);
}
poly(slur, 3, GOLD);

notes.forEach((n, i) => {
  const x = noteXs[i], y = 582 - n.step * 14;
  const stemDown = n.step >= 4;
  if (stemDown) line(x - 14, y, x - 14, y + 76, 4, NAVY);
  else line(x + 14, y, x + 14, y - 76, 4, NAVY);
  ellipse(x, y, 16, 11, -0.35, NAVY);
  drawText(n.name, x, 600, 27, NAVY, 4);
});

// Eight note tiles — the same melody, letter by letter, legible at a glance
const tileW = 92, tileGap = 12, tilesX = (W - (8 * tileW + 7 * tileGap)) / 2, tileY = 684;
notes.forEach((n, i) => {
  const x = tilesX + i * (tileW + tileGap);
  fillRect(x, tileY, tileW, 142, PAPER);
  rectOutline(x, tileY, tileW, 142, 3, NAVY);
  fillRect(x, tileY, tileW, 10, GOLD);
  drawText(String(i + 1), x + tileW / 2, tileY + 20, 17, GOLD, 3);
  drawText(n.name, x + tileW / 2, tileY + 46, 52, NAVY, 6);
  drawText('OCT ' + n.oct, x + tileW / 2, tileY + 112, 15, GREY, 3, 1);
});

// Tidy annotation, secondary to the notes and the number
drawText('AN ORIGINAL EIGHT-NOTE PRELUDE MOTIF', 512, 856, 24, NAVY, 4, 2);
drawText('CLIMBS FROM E TO C, THEN SETTLES HOME ON E', 512, 896, 19, GREY, 3, 2);
line(362, 940, 662, 940, 2, GOLD_L);
drawText('FRAMED WITH CARE FOR THE SYMPHONY PRELUDE', 512, 952, 15, GOLD, 3, 3);

// ---- PNG encoding (standard library only) ----
const crcTable = new Int32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c;
});
function crc32(buf: Buffer) {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
const raw = Buffer.alloc((W * 3 + 1) * H);
for (let y = 0; y < H; y++) {
  raw[y * (W * 3 + 1)] = 0;
  Buffer.from(px.buffer, y * W * 3, W * 3).copy(raw, y * (W * 3 + 1) + 1);
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8; ihdr[9] = 2; // 8-bit, truecolour RGB
const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk('IHDR', ihdr),
  chunk('IDAT', deflateSync(raw, { level: 9 })),
  chunk('IEND', Buffer.alloc(0)),
]);
if (png.length > 1_048_576) throw new Error(`entry.png is ${png.length} bytes, over the 1 MiB gate`);

const out = process.env.MAKEFUN_OUTPUT ? `${process.env.MAKEFUN_OUTPUT}/entry.png` : '/output/entry.png';
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, png);
console.log(`wrote ${out}: ${png.length} bytes, ${W}x${H}`);
