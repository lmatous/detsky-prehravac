// Vyrobí ikony stránky do src/icons/ (PNG 192, 512, maskovatelná 512 a SVG) bez knihoven: node tools/dev/make-icons.mjs
// Kresba: žlutý podklad, oranžový kruh, bílý trojúhelník „hraj“. Vlastní jednoduchý tvar, žádné cizí značky.
import { writeFileSync, mkdirSync } from 'node:fs';
import { deflateSync, crc32 } from 'node:zlib';

const out = new URL('../../src/icons/', import.meta.url);
mkdirSync(out, { recursive: true });

const BG = [255, 210, 63];
const CIRCLE = [255, 112, 67];
const WHITE = [255, 255, 255];

// Barva bodu (x, y) v souřadnicích 0–1; maskable = podklad přes celou plochu, kresba v bezpečné zóně.
function color(x, y, maskable) {
  const scale = maskable ? 0.8 : 1;
  const cx = (x - 0.5) / scale + 0.5;
  const cy = (y - 0.5) / scale + 0.5;
  // podklad: zaoblený čtverec (u maskovatelné celá plocha)
  if (!maskable) {
    const r = 0.2;
    const dx = Math.max(r - x, 0, x - (1 - r));
    const dy = Math.max(r - y, 0, y - (1 - r));
    if (dx * dx + dy * dy > r * r) return null;
  }
  // trojúhelník hraj
  const tx = cx - 0.5, ty = cy - 0.5;
  if (tx > -0.12 && tx < 0.2 && Math.abs(ty) < (0.2 - tx) * 0.62) return WHITE;
  if (tx * tx + ty * ty < 0.33 * 0.33) return CIRCLE;
  return BG;
}

function png(size, maskable) {
  const ss = 4;
  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let sy = 0; sy < ss; sy++) for (let sx = 0; sx < ss; sx++) {
        const c = color((x + (sx + 0.5) / ss) / size, (y + (sy + 0.5) / ss) / size, maskable);
        if (c) { r += c[0]; g += c[1]; b += c[2]; a += 255; }
      }
      const n = ss * ss, o = y * (size * 4 + 1) + 1 + x * 4;
      const cov = a / 255;
      raw[o] = cov ? Math.round(r / cov) : 0;
      raw[o + 1] = cov ? Math.round(g / cov) : 0;
      raw[o + 2] = cov ? Math.round(b / cov) : 0;
      raw[o + 3] = Math.round(a / n);
    }
  }
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type), data]);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
    return Buffer.concat([len, td, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0)),
  ]);
}

writeFileSync(new URL('icon-192.png', out), png(192, false));
writeFileSync(new URL('icon-512.png', out), png(512, false));
writeFileSync(new URL('icon-maskable-512.png', out), png(512, true));
writeFileSync(new URL('icon.svg', out), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <rect width="100" height="100" rx="20" fill="#ffd23f"/>
  <circle cx="50" cy="50" r="33" fill="#ff7043"/>
  <path d="M38 37.6v24.8L70 50z" fill="#fff"/>
</svg>
`);
console.log('ikony hotové: src/icons/');
