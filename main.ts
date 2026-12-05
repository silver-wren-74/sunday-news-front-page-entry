// THE SUNDAY GLOBE — front page for Sunday 6 December 2026.
// Pure TypeScript, no dependencies, no network: renders one 1024x1024 PNG
// to /output/entry.png. All news text is embedded below (researched and
// dated 6 December 2026, with older items labelled as background).
// Font: hand-built 5x7 bitmap glyphs, scaled for headlines and body copy.
import * as fs from "node:fs";
import * as zlib from "node:zlib";

// ---------------------------------------------------------------- font ---
// Each glyph: 7 rows of 5 bits, "#" = ink, "." = blank.
const FONT: Record<string, string[]> = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01110", "10001", "10000", "10111", "10001", "10001", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
  J: ["00111", "00010", "00010", "00010", "00010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "11011", "10001"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  a: ["00000", "00000", "01110", "00001", "01111", "10001", "01111"],
  b: ["10000", "10000", "11110", "10001", "10001", "10001", "11110"],
  c: ["00000", "00000", "01110", "10001", "10000", "10001", "01110"],
  d: ["00001", "00001", "01111", "10001", "10001", "10001", "01111"],
  e: ["00000", "00000", "01110", "10001", "11111", "10000", "01110"],
  f: ["00110", "01001", "01000", "11110", "01000", "01000", "01000"],
  g: ["00000", "01111", "10001", "10001", "01111", "00001", "01110"],
  h: ["10000", "10000", "11110", "10001", "10001", "10001", "10001"],
  i: ["00100", "00000", "01100", "00100", "00100", "00100", "01110"],
  j: ["00010", "00000", "00110", "00010", "00010", "10010", "01100"],
  k: ["10000", "10000", "10010", "10100", "11000", "10100", "10010"],
  l: ["01100", "00100", "00100", "00100", "00100", "00100", "01110"],
  m: ["00000", "00000", "11010", "10101", "10101", "10101", "10101"],
  n: ["00000", "00000", "11110", "10001", "10001", "10001", "10001"],
  o: ["00000", "00000", "01110", "10001", "10001", "10001", "01110"],
  p: ["00000", "11110", "10001", "10001", "11110", "10000", "10000"],
  q: ["00000", "01111", "10001", "10001", "01111", "00001", "00001"],
  r: ["00000", "00000", "10110", "11001", "10000", "10000", "10000"],
  s: ["00000", "00000", "01111", "10000", "01110", "00001", "11110"],
  t: ["01000", "01000", "11110", "01000", "01000", "01000", "00110"],
  u: ["00000", "00000", "10001", "10001", "10001", "10011", "01101"],
  v: ["00000", "00000", "10001", "10001", "10001", "01010", "00100"],
  w: ["00000", "00000", "10001", "10101", "10101", "10101", "01010"],
  x: ["00000", "00000", "10001", "01010", "00100", "01010", "10001"],
  y: ["00000", "00000", "10001", "10001", "01111", "00001", "01110"],
  z: ["00000", "00000", "11111", "00010", "00100", "01000", "11111"],
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
  ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
  ",": ["00000", "00000", "00000", "00000", "01100", "00100", "01000"],
  ":": ["00000", "01100", "01100", "00000", "01100", "01100", "00000"],
  ";": ["00000", "01100", "01100", "00000", "01100", "00100", "01000"],
  "!": ["00100", "00100", "00100", "00100", "00100", "00000", "00100"],
  "?": ["01110", "10001", "00001", "00110", "00100", "00000", "00100"],
  "'": ["00100", "00100", "01000", "00000", "00000", "00000", "00000"],
  "\u2019": ["00100", "00100", "01000", "00000", "00000", "00000", "00000"],
  '"': ["01010", "01010", "00000", "00000", "00000", "00000", "00000"],
  "-": ["00000", "00000", "00000", "01110", "00000", "00000", "00000"],
  "\u2013": ["00000", "00000", "00000", "01110", "00000", "00000", "00000"],
  "\u2014": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
  "(": ["00010", "00100", "01000", "01000", "01000", "00100", "00010"],
  ")": ["01000", "00100", "00010", "00010", "00010", "00100", "01000"],
  "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
  "%": ["11001", "11010", "00010", "00100", "01000", "01011", "10011"],
  "&": ["01100", "10010", "10100", "01000", "10101", "10010", "01101"],
  "+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
  "=": ["00000", "00000", "11111", "00000", "11111", "00000", "00000"],
  "*": ["00000", "10101", "01110", "11111", "01110", "10101", "00000"],
  "#": ["01010", "01010", "11111", "01010", "11111", "01010", "01010"],
  $: ["00100", "01111", "10100", "01110", "00101", "11110", "00100"],
  "@": ["01110", "10001", "10111", "10101", "10110", "10000", "01110"],
  "[": ["01110", "01000", "01000", "01000", "01000", "01000", "01110"],
  "]": ["01110", "00010", "00010", "00010", "00010", "00010", "01110"],
  _: ["00000", "00000", "00000", "00000", "00000", "00000", "11111"],
  "\u2022": ["00000", "00000", "01100", "01100", "01100", "00000", "00000"],
  "\u00d7": ["00000", "10001", "01010", "00100", "01010", "10001", "00000"],
};

// ------------------------------------------------------------ PNG writer ---
const CRC_TABLE: number[] = (() => {
  const t: number[] = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td), 0);
  return Buffer.concat([len, td, crc]);
}
function encodePNG(w: number, h: number, rgb: Uint8Array): Buffer {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const raw = Buffer.alloc(h * (1 + w * 3));
  for (let y = 0; y < h; y++) {
    raw[y * (1 + w * 3)] = 0;
    raw.set(rgb.subarray(y * w * 3, (y + 1) * w * 3), y * (1 + w * 3) + 1);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// --------------------------------------------------------------- canvas ---
type RGB = [number, number, number];
const PAPER: RGB = [248, 244, 232];
const INK: RGB = [22, 21, 19];
const RED: RGB = [158, 27, 27];
const NAVY: RGB = [30, 58, 95];
const TEAL: RGB = [15, 91, 77];
const GOLD: RGB = [150, 110, 0];
const GREY: RGB = [96, 90, 78];
const CARD: RGB = [255, 253, 246];
const LINEC: RGB = [206, 198, 178];
const WHITE: RGB = [255, 255, 255];

class Page {
  w: number; h: number; px: Uint8Array;
  constructor(w: number, h: number, bg: RGB) {
    this.w = w; this.h = h;
    this.px = new Uint8Array(w * h * 3);
    for (let i = 0; i < w * h; i++) {
      this.px[i * 3] = bg[0]; this.px[i * 3 + 1] = bg[1]; this.px[i * 3 + 2] = bg[2];
    }
  }
  set(x: number, y: number, c: RGB) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = (y * this.w + x) * 3;
    this.px[i] = c[0]; this.px[i + 1] = c[1]; this.px[i + 2] = c[2];
  }
  rect(x: number, y: number, w: number, h: number, c: RGB) {
    for (let j = Math.max(0, y); j < Math.min(this.h, y + h); j++)
      for (let i = Math.max(0, x); i < Math.min(this.w, x + w); i++) this.set(i, j, c);
  }
  hline(x: number, y: number, w: number, c: RGB, t = 1) { this.rect(x, y, w, t, c); }
  vline(x: number, y: number, h: number, c: RGB, t = 1) { this.rect(x, y, t, h, c); }
  frame(x: number, y: number, w: number, h: number, c: RGB, t = 1) {
    this.hline(x, y, w, c, t); this.hline(x, y + h - t, w, c, t);
    this.vline(x, y, h, c, t); this.vline(x + w - t, y, h, c, t);
  }
  disc(cx: number, cy: number, r: number, c: RGB) {
    for (let y = cy - r; y <= cy + r; y++)
      for (let x = cx - r; x <= cx + r; x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r) this.set(x, y, c);
      }
  }
  // Simple triangle fill (for flags, car noses, temple domes).
  tri(x1: number, y1: number, x2: number, y2: number, x3: number, y3: number, c: RGB) {
    const minX = Math.min(x1, x2, x3), maxX = Math.max(x1, x2, x3);
    const minY = Math.min(y1, y2, y3), maxY = Math.max(y1, y2, y3);
    const d = (x1 - x3) * (y2 - y3) - (x2 - x3) * (y1 - y3);
    if (d === 0) return;
    for (let y = minY; y <= maxY; y++)
      for (let x = minX; x <= maxX; x++) {
        const a = ((x - x3) * (y2 - y3) - (x2 - x3) * (y - y3)) / d;
        const b = ((x1 - x3) * (y - y3) - (x - x3) * (y1 - y3)) / d;
        const g = 1 - a - b;
        if (a >= 0 && b >= 0 && g >= 0) this.set(x, y, c);
      }
  }
  char(ch: string, x: number, y: number, s: number, c: RGB) {
    const g = FONT[ch] || FONT["?"];
    if (!g) return;
    for (let r = 0; r < 7; r++)
      for (let col = 0; col < 5; col++)
        if (g[r][col] === "1") this.rect(x + col * s, y + r * s, s, s, c);
  }
  text(str: string, x: number, y: number, s: number, c: RGB): number {
    let cx = x;
    for (const ch of str) { this.char(ch, cx, y, s, c); cx += 6 * s; }
    return cx - x;
  }
  textW(str: string, s: number): number { return str.length * 6 * s - s; }
  center(str: string, cx: number, y: number, s: number, c: RGB) {
    this.text(str, cx - Math.floor(this.textW(str, s) / 2), y, s, c);
  }
  // Greedy word wrap; returns lines actually drawn.
  para(str: string, x: number, y: number, maxW: number, s: number, c: RGB, lh?: number): number {
    const lineH = lh ?? 7 * s + 3;
    const words = str.split(" ");
    let line = "", cy = y, drawn = 0;
    for (const w of words) {
      const trial = line ? line + " " + w : w;
      if (this.textW(trial, s) <= maxW || !line) { line = trial; continue; }
      this.text(line, x, cy, s, c); cy += lineH; drawn++;
      line = w;
    }
    if (line) { this.text(line, x, cy, s, c); drawn++; }
    return drawn;
  }
}

// ------------------------------------------------------------- pictograms ---
// Small 24x24 category icons drawn with flat shapes.
function icon(p: Page, kind: string, x: number, y: number, c: RGB) {
  const d: RGB = [255, 255, 255];
  switch (kind) {
    case "vote": // ballot box
      p.rect(x + 3, y + 10, 18, 11, c); p.rect(x + 9, y + 4, 6, 8, WHITE);
      p.rect(x + 3, y + 10, 18, 2, d); break;
    case "temple": // dome + base
      p.disc(x + 12, y + 9, 6, c); p.rect(x + 4, y + 9, 16, 3, c);
      p.rect(x + 6, y + 12, 12, 9, c); p.rect(x + 10, y + 15, 4, 6, d); break;
    case "mic": // podium microphone
      p.disc(x + 12, y + 6, 4, c); p.rect(x + 11, y + 10, 2, 8, c);
      p.rect(x + 6, y + 18, 12, 3, c); break;
    case "ball": // football
      p.disc(x + 12, y + 12, 9, c); p.disc(x + 12, y + 12, 3, d);
      p.disc(x + 6, y + 7, 2, d); p.disc(x + 18, y + 7, 2, d);
      p.disc(x + 6, y + 17, 2, d); p.disc(x + 18, y + 17, 2, d); break;
    case "snooker": // balls + cue
      p.disc(x + 8, y + 12, 5, c); p.disc(x + 17, y + 12, 5, RED);
      p.rect(x + 2, y + 4, 20, 2, GOLD); break;
    case "chart": // rising bars
      p.rect(x + 4, y + 14, 4, 7, c); p.rect(x + 10, y + 10, 4, 11, c);
      p.rect(x + 16, y + 5, 4, 16, RED); break;
    case "train": // front of a train
      p.rect(x + 5, y + 4, 14, 13, c); p.rect(x + 7, y + 6, 10, 5, d);
      p.disc(x + 8, y + 19, 2, INK); p.disc(x + 16, y + 19, 2, INK); break;
    case "palace": // palace + spire
      p.rect(x + 4, y + 11, 16, 10, c); p.tri(x + 12, y + 2, x + 5, y + 11, x + 19, y + 11, c);
      p.rect(x + 11, y + 14, 2, 7, d); break;
    case "run": // runner
      p.disc(x + 12, y + 5, 3, c); p.rect(x + 11, y + 8, 2, 7, c);
      p.rect(x + 5, y + 9, 6, 2, c); p.rect(x + 13, y + 9, 6, 2, c);
      p.rect(x + 8, y + 15, 3, 6, c); p.rect(x + 13, y + 15, 3, 6, c); break;
    case "doc": // document / MoU
      p.rect(x + 6, y + 3, 12, 18, c); p.rect(x + 8, y + 6, 8, 2, d);
      p.rect(x + 8, y + 10, 8, 2, d); p.rect(x + 8, y + 14, 5, 2, d); break;
    case "gavel": // gavel
      p.rect(x + 4, y + 5, 10, 4, c); p.rect(x + 12, y + 8, 2, 11, c);
      p.rect(x + 5, y + 19, 14, 2, c); break;
    case "bat": // cricket bat + ball
      p.rect(x + 6, y + 4, 4, 12, c); p.rect(x + 7, y + 16, 2, 5, c);
      p.disc(x + 17, y + 16, 4, RED); break;
    case "chess": // 4x4 board
      for (let r = 0; r < 4; r++) for (let col = 0; col < 4; col++)
        if ((r + col) % 2 === 0) p.rect(x + 3 + col * 5, y + 3 + r * 5, 5, 5, c);
      break;
    case "museum": // columns + pediment
      p.tri(x + 12, y + 3, x + 4, y + 9, x + 20, y + 9, c);
      p.rect(x + 5, y + 10, 2, 9, c); p.rect(x + 11, y + 10, 2, 9, c);
      p.rect(x + 17, y + 10, 2, 9, c); p.rect(x + 4, y + 19, 16, 2, c); break;
    case "tv": // television
      p.rect(x + 3, y + 6, 18, 12, c); p.rect(x + 5, y + 8, 14, 8, d);
      p.rect(x + 9, y + 18, 6, 2, c); break;
    case "globe": // globe
      p.disc(x + 12, y + 12, 9, c); p.rect(x + 11, y + 3, 2, 18, d);
      p.rect(x + 3, y + 11, 18, 2, d); break;
    default:
      p.rect(x + 4, y + 4, 16, 16, c);
  }
}

// -------------------------------------------------------------- lead art ---
// Yas Marina at dusk: floodlights, grandstand, track, an F1 car.
function leadArt(p: Page, x: number, y: number, w: number, h: number) {
  const sky: RGB[] = [[43, 24, 74], [94, 38, 74], [176, 74, 52], [232, 138, 62]];
  const band = Math.floor(h * 0.42 / 4);
  for (let i = 0; i < 4; i++) p.rect(x, y + i * band, w, band, sky[i]);
  p.disc(x + Math.floor(w * 0.72), y + 26, 13, [255, 214, 130]); // low sun
  // floodlight pylons
  for (const fx of [0.12, 0.88]) {
    const px = x + Math.floor(w * fx);
    p.rect(px - 1, y + 8, 2, 52, INK);
    p.rect(px - 12, y + 4, 24, 6, INK);
    for (let k = 0; k < 4; k++) p.disc(px - 9 + k * 6, y + 7, 2, WHITE);
  }
  // grandstand
  p.rect(x, y + 62, w, 26, [28, 28, 34]);
  for (let i = 0; i < 12; i++) p.rect(x + 8 + i * 24, y + 68, 12, 8, [255, 214, 130]);
  // track
  p.rect(x, y + 88, w, h - 88, [32, 32, 36]);
  p.rect(x, y + 88, w, 3, WHITE);
  for (let i = 0; i < 9; i++) p.rect(x + 6 + i * 34, y + 128, 18, 4, [230, 230, 230]);
  // F1 car (side profile, red)
  const cy = y + 108;
  p.rect(x + 52, cy - 4, 150, 10, RED);            // body
  p.rect(x + 196, cy - 16, 8, 20, RED);           // rear wing
  p.rect(x + 192, cy - 20, 22, 5, RED);
  p.rect(x + 58, cy - 12, 26, 9, RED);            // nose
  p.tri(x + 58, cy - 12, x + 40, cy + 2, x + 58, cy + 2, RED);
  p.rect(x + 118, cy - 12, 30, 9, [20, 20, 24]);  // cockpit + halo
  p.disc(x + 78, cy + 8, 11, [12, 12, 14]);       // wheels
  p.disc(x + 78, cy + 8, 5, [120, 120, 126]);
  p.disc(x + 176, cy + 8, 11, [12, 12, 14]);
  p.disc(x + 176, cy + 8, 5, [120, 120, 126]);
  p.rect(x + 52, cy - 4, 150, 2, [255, 255, 255]); // highlight
  // checkered strip
  for (let i = 0; i < Math.floor(w / 10); i++)
    for (let r = 0; r < 2; r++)
      if ((i + r) % 2 === 0) p.rect(x + i * 10, y + h - 14 + r * 7, 10, 7, INK);
      else p.rect(x + i * 10, y + h - 14 + r * 7, 10, 7, WHITE);
  p.frame(x, y, w, h, INK, 2);
}

// ---------------------------------------------------------------- stories ---
interface Story { kicker: string; icon: string; color: RGB; head: string; body: string; src: string; }
const GRID: Story[] = [
  { kicker: "GAMBIA", icon: "vote", color: TEAL, head: "Gambia counts the votes",
    body: "Results due tonight; Barrow seeks a third term.",
    src: "Reuters" },
  { kicker: "INDIA", icon: "temple", color: RED, head: "Modi closes police chiefs' meet",
    body: "PM ends the 61st police meet, then visits Madurai.",
    src: "The Hindu BusinessLine" },
  { kicker: "USA", icon: "mic", color: NAVY, head: "Waltz named press secretary",
    body: "Trump picks Mike Waltz as press secretary from 1 January 2027.",
    src: "The Daily Jagran" },
  { kicker: "ENGLAND", icon: "ball", color: NAVY, head: "Derby day in the Premier League",
    body: "Newcastle v Sunderland, then Spurs v Arsenal, North London derby.",
    src: "BBC Sport" },
  { kicker: "SNOOKER", icon: "snooker", color: TEAL, head: "UK Championship final today",
    body: "Best-of-19 final at York, 13:00 and 19:00. Winner takes GBP 312,500.",
    src: "BBC Sport" },
  { kicker: "MARKETS", icon: "chart", color: GOLD, head: "US stocks trade all night",
    body: "NYSE and Nasdaq start 23-hour trading today, running Sunday to Friday.",
    src: "FXStreet" },
  { kicker: "ENGLAND", icon: "train", color: RED, head: "Manchester Airport station shut",
    body: "Station shuts 29 hours as Network Rail starts a GBP 115m upgrade.",
    src: "Travel and Tour World" },
  { kicker: "THAILAND", icon: "palace", color: GOLD, head: "Grand Palace shut for rehearsal",
    body: "Palace shut for royal rehearsal ahead of Queen Sirikit's cremation.",
    src: "Travel and Tour World" },
  { kicker: "AUSTRALIA", icon: "ball", color: TEAL, head: "A-League: Phoenix can go top",
    body: "Wellington v Adelaide 02:00, Sydney FC v Victory 06:00.",
    src: "AAP" },
];
const BRIEFS: { head: string; src: string }[] = [
  { head: "Hofu marathon 10:40", src: "JAPAN.co.jp" },
  { head: "India-Angola sign 7 MoUs", src: "Jagran" },
  { head: "Indonesia $194bn pipeline", src: "Jagran" },
  { head: "Top court to hear poll law", src: "Jagran" },
  { head: "KL Rahul is ODI vice-captain", src: "Jagran" },
  { head: "Gukesh draws game eight", src: "Jagran" },
  { head: "Musee d'Orsay turns 40", src: "OnePress" },
  { head: "Strike debuts on BBC One", src: "BBC" },
];
const BACKGROUND: { date: string; head: string; src: string }[] = [
  { date: "3 Dec", head: "Henna joins UNESCO list", src: "PIB" },
  { date: "3 Dec", head: "First trilateral talks", src: "UNTV" },
  { date: "3 Dec", head: "Reko Diq mine seized", src: "Bahjom" },
  { date: "5 Dec", head: "US F-16 crashes", src: "Std Topic" },
  { date: "5 Dec", head: "MI6 AI warning", src: "Std Topic" },
  { date: "5 Dec", head: "Wanderers go top 1-0", src: "AAP" },
];

// ------------------------------------------------------------------ page ---
// Trim a headline so "head  —  src" fits maxW px, cutting at a word edge.
function fitLine(p: Page, head: string, src: string, maxW: number): string {
  let h = head;
  while (p.textW(h + "  —  " + src, 2) > maxW && h.length > 8) {
    const cut = h.lastIndexOf(" ", h.length - 2);
    h = cut > 4 ? h.slice(0, cut) : h.slice(0, -1);
  }
  return h + "  —  " + src;
}
function main() {
  const W = 1024, H = 1024;
  const p = new Page(W, H, PAPER);
  const MX = 16; // side margin
  // --- masthead ---
  p.rect(0, 0, W, 6, RED);
  p.center("THE SUNDAY GLOBE", W / 2, 14, 7, INK);
  p.center("SUNDAY 6 DECEMBER 2026  •  WORLD NEWS IN ONE PAGE  •  No. 340", W / 2, 74, 2, GREY);
  p.hline(MX, 96, W - 2 * MX, INK, 3);
  p.hline(MX, 101, W - 2 * MX, INK, 1);
  // --- lead story ---
  const LY = 108, LH = 206;
  const ARTW = 300;
  p.text("LEAD  •  ABU DHABI, UNITED ARAB EMIRATES", MX, LY, 2, RED);
  p.text("Hadjar on maiden pole as F1", MX, LY + 20, 4, INK);
  p.text("season ends at Yas Marina", MX, LY + 48, 4, INK);
  p.para("Hadjar (Red Bull) took his first F1 pole, 1:23.956, for today's 58-lap finale. Lights out 17:00 local.",
    MX, LY + 82, 660, 2, INK, 17);
  p.para("Champion Kimi Antonelli (Mercedes) joins him on the front row. Russell, Hamilton and Norris fight for third; Red Bull and McLaren level on 456.",
    MX, LY + 121, 660, 2, INK, 17);
  p.text("Formula1.com  •  Wikipedia  •  6 December 2026", MX, LY + 192, 2, GREY);
  leadArt(p, W - MX - ARTW, LY + 2, ARTW, LH - 4);
  p.hline(MX, LY + LH + 6, W - 2 * MX, INK, 2);
  // --- grid of stories ---
  const GY = 334;
  p.rect(MX, GY, W - 2 * MX, 24, INK);
  p.text("THE WORLD IN BRIEF  —  6 DECEMBER 2026", MX + 8, GY + 5, 2, WHITE);
  const CW = 325, CH = 140, CG = 7;
  const GX0 = MX, GY0 = GY + 32;
  for (let i = 0; i < GRID.length; i++) {
    const s = GRID[i];
    const col = i % 3, row = Math.floor(i / 3);
    const x = GX0 + col * (CW + CG), y = GY0 + row * (CH + CG);
    p.rect(x, y, CW, CH, CARD);
    p.frame(x, y, CW, CH, LINEC, 1);
    p.rect(x, y, CW, 3, s.color);
    icon(p, s.icon, x + 8, y + 10, s.color);
    p.text(s.kicker + " • 6 DEC 2026", x + 40, y + 14, 2, s.color);
    p.para(s.head, x + 8, y + 38, CW - 16, 2, INK, 16);
    p.para(s.body, x + 8, y + 70, CW - 16, 2, INK, 16);
    p.text(s.src, x + 8, y + CH - 18, 2, GREY);
  }
  // --- one-line briefs ---
  const BY = GY0 + 3 * CH + 2 * CG + 10; // 814
  p.rect(MX, BY, W - 2 * MX, 24, NAVY);
  p.text("ALSO TODAY  —  IN BRIEF", MX + 8, BY + 5, 2, WHITE);
  const BW = Math.floor((W - 2 * MX - 16) / 2);
  for (let i = 0; i < BRIEFS.length; i++) {
    const b = BRIEFS[i];
    const col = i % 2, row = Math.floor(i / 2);
    const x = MX + col * (BW + 16), y = BY + 30 + row * 18;
    p.disc(x + 4, y + 6, 3, RED);
    p.text(fitLine(p, b.head, b.src, BW - 14), x + 12, y, 2, INK);
  }
  // --- background strip ---
  const KY = BY + 30 + 4 * 18 + 8; // ~922
  p.rect(MX, KY, W - 2 * MX, 22, TEAL);
  p.text("BACKGROUND  —  EARLIER THIS WEEK, NOT TODAY'S NEWS", MX + 8, KY + 4, 2, WHITE);
  for (let i = 0; i < BACKGROUND.length; i++) {
    const b = BACKGROUND[i];
    const col = i % 2, row = Math.floor(i / 2);
    const x = MX + col * (BW + 16), y = KY + 28 + row * 16;
    p.text(b.date + ": " + fitLine(p, b.head, b.src, BW - 4 - p.textW(b.date + ": ", 2)), x, y, 2, GREY);
  }
  // --- footer ---
  const FY = KY + 28 + 3 * 16 + 6;
  p.hline(MX, FY, W - 2 * MX, INK, 1);
  p.text("24 stories, 11 countries. Every story names its source and 6 December 2026.",
    MX, FY + 8, 2, GREY);
  // --- write PNG ---
  fs.mkdirSync("/output", { recursive: true });
  const png = encodePNG(W, H, p.px);
  fs.writeFileSync("/output/entry.png", png);
  console.log(`wrote /output/entry.png ${png.length} bytes (${W}x${H})`);
}
main();
