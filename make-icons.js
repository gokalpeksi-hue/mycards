// MyCards logo/ikon üreteci — saf Node (zlib). Camgöbeği→mavi degrade üzerinde 16:9 kart destesi + kaydırma noktaları.
const zlib = require('zlib');
const fs = require('fs');
const path = require('path');

const SS = 4; // süper-örnekleme (yumuşak kenar)

// ---- PNG kodlayıcı ----
const crcTable = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c; }
  return t;
})();
function crc32(buf) { let c = ~0; for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8); return ~c >>> 0; }
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const cd = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(cd));
  return Buffer.concat([len, cd, crc]);
}
function encodePNG(w, h, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 6;
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4); }
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]);
}

// ---- Geometri yardımcıları (512 referans uzayı) ----
function lerp(a, b, t) { return a + (b - a) * t; }
function mix(c1, c2, t) { return [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)]; }
function inRoundRect(px, py, x, y, w, h, r) {
  if (px < x || px > x + w || py < y || py > y + h) return false;
  const rx = Math.min(Math.max(px, x + r), x + w - r), ry = Math.min(Math.max(py, y + r), y + h - r);
  const dx = px - rx, dy = py - ry; return dx * dx + dy * dy <= r * r;
}
function inCircle(px, py, cx, cy, r) { const dx = px - cx, dy = py - cy; return dx * dx + dy * dy <= r * r; }

// Katmanlar (önden arkaya kontrol edilir):
// ön kart 16:9 (288x162), arka kart (sağ üstte hafif kaymış), altta 3 kaydırma noktası
function frontCard(ux, uy) { return inRoundRect(ux, uy, 96, 180, 288, 162, 22); }
function backCard(ux, uy)  { return inRoundRect(ux, uy, 140, 132, 288, 162, 22); }
function inDots(ux, uy) {
  return inCircle(ux, uy, 216, 412, 12) || inCircle(ux, uy, 256, 412, 12) || inCircle(ux, uy, 296, 412, 12);
}
// ön kartın içinde "dağ + güneş" foto simgesi
function inSun(ux, uy) { return inCircle(ux, uy, 330, 226, 18); }
function inMountain(ux, uy) {
  // iki üçgen tepe (ön kartın alt kısmı)
  const inTri = (x, y, x1, y1, x2, y2, x3, y3) => {
    const d1 = (x - x2) * (y1 - y2) - (x1 - x2) * (y - y2);
    const d2 = (x - x3) * (y2 - y3) - (x2 - x3) * (y - y3);
    const d3 = (x - x1) * (y3 - y1) - (x3 - x1) * (y - y1);
    const neg = d1 < 0 || d2 < 0 || d3 < 0, pos = d1 > 0 || d2 > 0 || d3 > 0;
    return !(neg && pos);
  };
  return inTri(ux, uy, 130, 322, 210, 232, 290, 322) || inTri(ux, uy, 240, 322, 300, 258, 360, 322);
}

function buildIcon(size, maskable) {
  const big = size * SS, S = big / 512;
  const buf = Buffer.alloc(big * big * 4);
  const top = [0x06, 0xb6, 0xd4], bot = [0x25, 0x63, 0xeb];   // camgöbeği → mavi
  const white = [0xff, 0xff, 0xff];
  const backC = [0xa5, 0xf3, 0xfc];                            // arka kart: açık camgöbeği
  const photoBg = [0xe0, 0xf2, 0xfe];                          // ön kart zemini
  const mount = [0x0e, 0x74, 0x90];                            // dağ
  const sunC = [0xfb, 0xbf, 0x24];                             // güneş (amber)
  const dotC = [0xcf, 0xfa, 0xfe];
  const corner = maskable ? 0 : 100 * S;
  for (let y = 0; y < big; y++) {
    for (let x = 0; x < big; x++) {
      let ux = x / S, uy = y / S;
      if (maskable) { ux = 256 + (ux - 256) / 0.8; uy = 256 + (uy - 256) / 0.8; }
      const i = (y * big + x) * 4;
      if (!maskable && !inRoundRect(x, y, 0, 0, big, big, corner)) { buf[i + 3] = 0; continue; }
      let c = mix(top, bot, y / big);
      if (ux >= 0 && ux <= 512) {
        if (frontCard(ux, uy)) {
          // kartın içi: foto simgesi
          if (inMountain(ux, uy) && uy <= 322) c = mount;
          else if (inSun(ux, uy)) c = sunC;
          else c = photoBg;
          // kart çerçevesi (beyaz kenar)
          if (!inRoundRect(ux, uy, 104, 188, 272, 146, 18)) c = white;
        }
        else if (backCard(ux, uy)) c = backC;
        else if (inDots(ux, uy)) c = dotC;
      }
      buf[i] = c[0]; buf[i + 1] = c[1]; buf[i + 2] = c[2]; buf[i + 3] = 255;
    }
  }
  // ortalama alarak küçült
  const out = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let r = 0, g = 0, b = 0, a = 0;
    for (let sy = 0; sy < SS; sy++) for (let sx = 0; sx < SS; sx++) {
      const i = ((y * SS + sy) * big + x * SS + sx) * 4;
      r += buf[i]; g += buf[i + 1]; b += buf[i + 2]; a += buf[i + 3];
    }
    const n = SS * SS, o = (y * size + x) * 4;
    out[o] = r / n; out[o + 1] = g / n; out[o + 2] = b / n; out[o + 3] = a / n;
  }
  return encodePNG(size, size, out);
}

const dir = __dirname;
fs.writeFileSync(path.join(dir, 'icon-192.png'), buildIcon(192, false));
fs.writeFileSync(path.join(dir, 'icon-512.png'), buildIcon(512, false));
fs.writeFileSync(path.join(dir, 'icon-maskable.png'), buildIcon(512, true));
console.log('icon-192.png, icon-512.png, icon-maskable.png üretildi.');
