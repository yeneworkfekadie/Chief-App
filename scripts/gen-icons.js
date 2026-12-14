// Generates app icon/splash PNGs without external deps.
// Design: near-black background, terracotta ring, cream center, teal dot —
// an abstract "wat bowl on injera" mark matching the app palette.
const zlib = require('zlib');
const fs = require('fs');
const path = require('path');

const BG = [0x1c, 0x19, 0x17, 255];      // near-black stone-900
const RING = [0xea, 0x58, 0x0c, 255];    // terracotta-600
const CREAM = [0xfa, 0xfa, 0xf9, 255];   // off-white
const TEAL = [0x0d, 0x94, 0x88, 255];    // teal-600

const crcTable = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

function encodePNG(width, height, pixels) {
  // pixels: Buffer of width*height*4 RGBA
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; ihdr[9] = 6; // 8-bit RGBA
  const raw = Buffer.alloc(height * (1 + width * 4));
  for (let y = 0; y < height; y++) {
    const rowStart = y * (1 + width * 4);
    raw[rowStart] = 0; // filter: none
    pixels.copy(raw, rowStart + 1, y * width * 4, (y + 1) * width * 4);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

// Render the mark. scale = fraction of canvas used by outer ring diameter.
function render(size, { bg = BG, scale = 0.72, mono = null } = {}) {
  const px = Buffer.alloc(size * size * 4);
  const cx = size / 2;
  const cy = size / 2;
  const rOuter = (size * scale) / 2;
  const rMid = rOuter * 0.62;
  const rInner = rOuter * 0.34;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      let c;
      if (mono) {
        c = d <= rOuter ? [mono[0], mono[1], mono[2], 255] : [0, 0, 0, 0];
      } else if (bg) {
        if (d <= rInner) c = TEAL;
        else if (d <= rMid) c = CREAM;
        else if (d <= rOuter) c = RING;
        else c = BG;
      } else {
        if (d <= rInner) c = TEAL;
        else if (d <= rMid) c = CREAM;
        else if (d <= rOuter) c = RING;
        else c = [0, 0, 0, 0];
      }
      const i = (y * size + x) * 4;
      px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2]; px[i + 3] = c[3];
    }
  }
  return px;
}

const out = (name, size, opts) => {
  const png = encodePNG(size, size, render(size, opts));
  fs.writeFileSync(path.join(__dirname, '..', 'assets', name), png);
  console.log('wrote', name, png.length, 'bytes');
};

out('icon.png', 1024, { bg: BG, scale: 0.8 });
out('android-icon-foreground.png', 1024, { bg: null, scale: 0.62 });
out('android-icon-background.png', 1024, { bg: BG, scale: 0 });
out('android-icon-monochrome.png', 1024, { bg: null, scale: 0.5, mono: [255, 255, 255] });
out('splash-icon.png', 1024, { bg: null, scale: 0.5 });
out('favicon.png', 64, { bg: BG, scale: 0.8 });
