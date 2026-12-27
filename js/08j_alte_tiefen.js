'use strict';
// ===================================================================
// NACHHALL  -  Eigene Bilder für die Tiefen: Wrack der Zusage, versunkene Schule, Zettelschacht, Rückgrat, Schlafzimmer, Glockenturm
// Aufbau wie js/08j_alte_raeume.js: RAUM[id] = { boden(k), dinge(k), stimmung(k, kx, ky), leben(k, X, kx, ky), worte }. Diese Datei meldet ihre Räume dort an
// (AR_PRUEFUNG.RAUM), das Einhängen macht jene Datei. Das Malwerkzeug steht hier noch einmal, damit beide Dateien einzeln getauscht werden können.
// Grundrisse: js/05a_biotope.js und js/05d_gebiete.js. Die Tempel (tempel1 bis tempel3) behalten ihren alten Stein.
// ===================================================================
{
// eigenes schnelles Rauschen aus einer Tafel (die Raeume haben bis zu 600000 Bildpunkte)
const RT = new Float32Array(65536); for (let i = 0; i < 65536; i++) RT[i] = hashI(i & 255, i >> 8, 77);
const rausch2 = (x, y, g, s) => { const u = x / g + s * 17.37 + 512, v = y / g + s * 9.71 + 512, i = u | 0, j = v | 0; let a = u - i, b = v - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const i0 = i & 255, i1 = (i + 1) & 255, j0 = (j & 255) << 8, j1 = ((j + 1) & 255) << 8, p = RT[j0 | i0], q = RT[j1 | i0]; const o = p + (RT[j0 | i1] - p) * a; return o + (q + (RT[j1 | i1] - q) * a - o) * b; };
const RAUM = window.AR_PRUEFUNG.RAUM, P3 = (...L) => L.map(farbe3), rgb = (c) => 'rgb(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ')', klemm = (v, a, b) => v < a ? a : v > b ? b : v, weich = (t) => { t = klemm(t, 0, 1); return t * t * (3 - 2 * t); };
const hell = (c, f) => [Math.min(255, c[0] * f), Math.min(255, c[1] * f), Math.min(255, c[2] * f)];

// ---------- Ein Blatt zum Malen: Bildpunkte im Speicher, runde Formen mit Licht von links oben ----------
class Blatt {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint8ClampedArray(w * h * 4); }
  px(x, y, c, a) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h || !c) return; const p = (y * this.w + x) * 4, d = this.d; if (a === undefined || a >= 1) { d[p] = c[0]; d[p + 1] = c[1]; d[p + 2] = c[2]; d[p + 3] = 255; } else if (!d[p + 3]) { d[p] = c[0]; d[p + 1] = c[1]; d[p + 2] = c[2]; d[p + 3] = a * 255; } else { d[p] += (c[0] - d[p]) * a; d[p + 1] += (c[1] - d[p + 1]) * a; d[p + 2] += (c[2] - d[p + 2]) * a; } }
  form(x0, y0, x1, y1, fn) { x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(this.w, Math.ceil(x1)); y1 = Math.min(this.h, Math.ceil(y1)); for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const c = fn(x, y); if (c) this.px(x, y, c, c[3]); } return this; }
  re(x, y, w, h, c, a) { return this.form(Math.round(x), Math.round(y), Math.round(x) + Math.round(w), Math.round(y) + Math.round(h), () => a === undefined ? c : [c[0], c[1], c[2], a]); }
  kugel(cx, cy, rx, ry, P, o) { o = o || {}; const s = o.s || 3, ra = o.rausch === undefined ? 0.16 : o.rausch, h = o.v || 0, rau = o.rau || 0; return this.form(cx - rx - 1, cy - ry - 1, cx + rx + 1, o.ab !== undefined ? o.ab : cy + ry + 1, (x, y) => { const a = (x + 0.5 - cx) / rx, b = (y + 0.5 - cy) / ry, d = a * a + b * b + (rau ? (rausch2(x, y, 6, s) - 0.5) * rau : 0); if (d >= 1) return null; const z = Math.sqrt(1 - Math.max(0, d)), v = 0.34 + h + z * 0.26 - a * 0.2 - b * 0.32 + (ra ? (rausch2(x, y, o.korn || 5, s + 3) - 0.5) * ra : 0); return tonVon(P, v, x, y, 0.55); }); }
  scheibe(cx, cy, rx, ry, P, v, o) { o = o || {}; return this.form(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => { const a = (x + 0.5 - cx) / rx, b = (y + 0.5 - cy) / ry, d = a * a + b * b; if (d >= 1) return null; return tonVon(P, v - a * 0.06 - b * 0.08 + (o.ring && d > o.ring ? 0.2 : 0) + (rausch2(x, y, 5, o.s || 2) - 0.5) * (o.rausch === undefined ? 0.12 : o.rausch), x, y, 0.5); }); }
  // dicke Linie als runder Schlauch: Punkte werden weich verbunden, r = Dicke am Anfang und Ende oder Funktion
  schlauch(pkt, r, P, o) {
    o = o || {}; const rf = typeof r === 'function' ? r : (t) => r[0] + (r[1] - r[0]) * t, L = o.eckig ? [] : [], n = pkt.length; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < n - 1; i++) { const p0 = pkt[Math.max(0, i - 1)], p1 = pkt[i], p2 = pkt[i + 1], p3 = pkt[Math.min(n - 1, i + 2)], len = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]), m = Math.max(2, Math.ceil(len / 1.5)); for (let j = 0; j < m; j++) { const t = j / m, t2 = t * t, t3 = t2 * t, k = (a, b, c, d) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (3 * b - a - 3 * c + d) * t3), x = k(p0[0], p1[0], p2[0], p3[0]), y = k(p0[1], p1[1], p2[1], p3[1]), q = rf((i + t) / (n - 1)); L.push([x, y, q, (i + t) / (n - 1)]); x0 = Math.min(x0, x - q); y0 = Math.min(y0, y - q); x1 = Math.max(x1, x + q); y1 = Math.max(y1, y + q); } }
    { const e = pkt[n - 1], q = rf(1); L.push([e[0], e[1], q, 1]); x0 = Math.min(x0, e[0] - q); y0 = Math.min(y0, e[1] - q); x1 = Math.max(x1, e[0] + q); y1 = Math.max(y1, e[1] + q); }
    x0 = Math.max(0, Math.floor(x0) - 1); y0 = Math.max(0, Math.floor(y0) - 1); x1 = Math.min(this.w, Math.ceil(x1) + 1); y1 = Math.min(this.h, Math.ceil(y1) + 1); const w = x1 - x0, h = y1 - y0; if (w < 1 || h < 1) return this; const best = new Float32Array(w * h).fill(9), idx = new Int32Array(w * h);
    for (let i = 0; i < L.length; i++) { const [cx, cy, q] = L[i], a0 = Math.max(x0, Math.floor(cx - q)), a1 = Math.min(x1 - 1, Math.ceil(cx + q)), b0 = Math.max(y0, Math.floor(cy - q)), b1 = Math.min(y1 - 1, Math.ceil(cy + q)); for (let y = b0; y <= b1; y++) for (let x = a0; x <= a1; x++) { const a = (x + 0.5 - cx) / q, b = (y + 0.5 - cy) / q, d = a * a + b * b, p = (y - y0) * w + x - x0; if (d < 1 && d < best[p]) { best[p] = d; idx[p] = i; } } }
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const p = (y - y0) * w + x - x0; if (best[p] >= 1) continue; const q = L[idx[p]], a = (x + 0.5 - q[0]) / q[2], b = (y + 0.5 - q[1]) / q[2], z = Math.sqrt(1 - best[p]); let v = 0.34 + (o.v || 0) + z * 0.26 - a * 0.22 - b * 0.32 + (rausch2(x, y, 5, o.s || 4) - 0.5) * (o.rausch === undefined ? 0.2 : o.rausch); if (o.ringe) v += Math.sin(q[3] * o.ringe) > 0.75 ? -0.16 : 0; const c = o.farbe ? o.farbe(q[3], a, b, v, x, y) : tonVon(P, v, x, y, 0.55); if (c) this.px(x, y, c); }
    return this;
  }
  // runder Kasten von schräg oben: Platte w x t, darunter die Vorderseite h hoch, Eckenradius r. o.vorn eigene Töne, o.maser Holz
  kiste(x, y, w, t, h, r, P, o) {
    o = o || {}; const V = o.vorn || P, s = o.s || 5, drin = (px, py) => { const a = Math.abs(px - x - w / 2) - w / 2 + r, b = Math.abs(py - y - t / 2) - t / 2 + r; return a <= 0 || b <= 0 ? Math.max(a, b) <= r : a * a + b * b <= r * r; };
    return this.form(x, y, x + w, y + t + h, (px, py) => {
      const X = px + 0.5, Y = py + 0.5; if (drin(X, Y)) { const kante = !drin(X, Y - 1.2) || !drin(X - 1.2, Y - 0.5), unten = !drin(X, Y + 1.6); let v = (o.v === undefined ? 0.7 : o.v) - (px - x) / w * 0.08 + (o.maser ? (rausch2(px / 9, py, 2.2, s) - 0.5) * 0.34 : (rausch2(px, py, 5, s) - 0.5) * 0.14); if (kante) v += 0.2; if (unten) v += 0.12; if (o.oben) { const c = o.oben(px - x, py - y, v); if (c) return c; } return tonVon(P, v, px, py, 0.5); }
      let j = 1; while (j <= h && !drin(X, Y - j)) j++; if (j > h) return null; let v = (o.u === undefined ? 0.4 : o.u) - Math.abs((px - x) / w - 0.3) * 0.22 - j / h * 0.14 + (o.maser ? (rausch2(px / 9, py, 2.4, s + 1) - 0.5) * 0.3 : (rausch2(px, py, 5, s) - 0.5) * 0.12); if (j < 2.2) v -= 0.16; if (o.front) { const c = o.front(px - x, j, v); if (c) return c; } return tonVon(V, v, px, py, 0.5);
    });
  }
  schatten(cx, cy, rx, ry, st) { return this.form(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => { const a = (x + 0.5 - cx) / rx, b = (y + 0.5 - cy) / ry, d = a * a + b * b; return d < 1 ? [12, 12, 26, (st || 0.34) * (1 - d * d)] : null; }); }
  glanz(x, y, g) { for (let i = -g; i <= g; i++) { const a = 0.9 - Math.abs(i) / (g + 1) * 0.7; this.px(x + i, y, [255, 255, 255], a); this.px(x, y + i, [255, 255, 255], a); } return this; }
  rand(c) { const w = this.w, h = this.h, d = this.d, neu = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = (y * w + x) * 4; if (d[p + 3] === 255) continue; if ((x && d[p - 1] === 255) || (x < w - 1 && d[p + 7] === 255) || (y && d[p - w * 4 + 3] === 255) || (y < h - 1 && d[p + w * 4 + 3] === 255)) neu.push(p); } for (const p of neu) { d[p] = c[0]; d[p + 1] = c[1]; d[p + 2] = c[2]; d[p + 3] = 255; } return this; }
  bild() { const c = document.createElement('canvas'); c.width = this.w; c.height = this.h; c.getContext('2d').putImageData(new ImageData(this.d, this.w, this.h), 0, 0); return c; }
}
const PUNKT = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001111', '?': '111001011000010', '+': '000010111010000', ' ': '000000000000000', '-': '000000111000000', m: '000000111111101', E: '111100110100111' };
function schrift(b, s, x, y, c, g) { g = g || 1; for (const z of String(s)) { const p = PUNKT[z]; if (p) for (let i = 0; i < 15; i++) if (p[i] === '1') b.re(x + (i % 3) * g, y + ((i / 3) | 0) * g, g, g, c); x += 4 * g; } }
const ding = (key, w, h, fn, rand) => stoff('at_' + key, () => { const b = new Blatt(w, h); fn(b); if (rand !== null) b.rand(rand || [38, 26, 24]); return b.bild(); });

// ---------- Umriss: aus einer Form (true = Boden) werden Abstände, Rückwand und Rand berechnet ----------
function weichfeld(k, test, un) {                     // 0..1: wie sehr ein Bildpunkt zu den gewaehlten Feldern gehoert, mit weichen Ecken
  const w = k.w, h = k.h, wert = new Float32Array((w + 2) * (h + 2)); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) wert[(y + 1) * (w + 2) + x + 1] = test(k.z[y][x], x, y) ? 1 : 0;
  return (x, y) => { const u = x / 32 + 0.5, v = y / 32 + 0.5, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, p = j * (w + 2) + i, f = (wert[p] * (1 - a) + wert[p + 1] * a) * (1 - b) + (wert[p + w + 2] * (1 - a) + wert[p + w + 3] * a) * b; return un ? f + (rausch2(x, y, 26, 7) - 0.5) * un : f; };
}
function raster(k, o) { const zu = o.zu || '|', th = o.grenze || 0.42, f = weichfeld(k, (c, x, y) => !zu.includes(c) && !(o.ohne && o.ohne(x, y)), o.unruhe === undefined ? 0.1 : o.unruhe); return (x, y) => f(x, y) > th; }
function abstand(M, W, H, innen) {                   // Entfernung zum anderen Ufer in Bildpunkten
  const d = new Uint16Array(W * H), G = 60000; for (let i = 0; i < d.length; i++) d[i] = !!M[i] === innen ? G : 0;
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { if (!d[i]) continue; let m = d[i]; if (x) m = Math.min(m, d[i - 1] + 3); else if (innen) m = 3; if (y) { m = Math.min(m, d[i - W] + 3); if (x) m = Math.min(m, d[i - W - 1] + 4); if (x < W - 1) m = Math.min(m, d[i - W + 1] + 4); } else if (innen) m = 3; d[i] = m; }
  for (let y = H - 1, i = W * H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--, i--) { if (!d[i]) continue; let m = d[i]; if (x < W - 1) m = Math.min(m, d[i + 1] + 3); if (y < H - 1) { m = Math.min(m, d[i + W] + 3); if (x) m = Math.min(m, d[i + W - 1] + 4); if (x < W - 1) m = Math.min(m, d[i + W + 1] + 4); } d[i] = m; }
  return d;
}
function raumMalen(k, o) {                           // o: { drin, boden(x, y, d, oben), wand(x, y, hoehe), hoch, rand(x, y, d), aussen(x, y, d), sockel(x, y, tiefe), tief }
  const W = k.w * 32, H = k.h * 32, M = new Uint8Array(W * H), b = new Blatt(W, H), hoch = o.hoch || 0, tief = o.tief || 0, unten = new Uint16Array(W * H), ob = new Uint16Array(W * H); for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) M[i] = o.drin(x, y) ? 1 : 0;
  for (let x = 0; x < W; x++) { let n = 999; for (let y = H - 1; y >= 0; y--) { const i = y * W + x; if (M[i]) n = 0; else n++; unten[i] = Math.min(999, n); } n = 999; let m = 0; for (let y = 0; y < H; y++) { const i = y * W + x; if (M[i]) { n = 0; ob[i] = Math.min(999, ++m); } else { m = 0; ob[i] = Math.min(999, ++n); } } }
  const dI = abstand(M, W, H, true), M2 = new Uint8Array(W * H); for (let i = 0; i < M.length; i++) M2[i] = M[i] || (hoch && unten[i] <= hoch) || (tief && ob[i] <= tief) ? 1 : 0; const dA = abstand(M2, W, H, false), d = b.d;
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { const c = M[i] ? o.boden(x, y, dI[i] / 3, ob[i]) : hoch && unten[i] <= hoch ? o.wand(x, y, unten[i]) : tief && ob[i] <= tief ? o.sockel(x, y, ob[i]) : dA[i] / 3 <= (o.dick || 0) ? o.rand(x, y, dA[i] / 3) : o.aussen ? o.aussen(x, y, dA[i] / 3) : null; if (c) { const p = i * 4; d[p] = c[0]; d[p + 1] = c[1]; d[p + 2] = c[2]; d[p + 3] = 255; } }
  b.M = M; b.dI = dI; return b;
}
const licht = (L) => (x, y) => { let v = 0; for (const [a, b, r, s] of L) { const p = (x - a) / r, q = (y - b) / r; v += s / (1 + (p * p + q * q) * 2.2); } return v; };
// Dielen: Holz mit Maserung, Fugen nur angedeutet. (u quer zur Diele, l längs)
function dielen(u, l, breit, s, P, v, x, y) { const n = Math.floor(u / breit), q = u - n * breit, m = l + hashI(n, 5, s) * 180, st = Math.floor(m / 118), lm = m - st * 118; let w = v + (hashI(n, st, s) - 0.5) * 0.13 + (rausch2(u * 1.1 + n * 31, l / 9, 2.6, s + 1) - 0.5) * 0.22; if (q < 1) w -= 0.17; else if (q < 2) w += 0.05; if (lm < 1.2) w -= 0.15; return tonVon(P, w, x, y, 0.55); }
// ein fertiges Bild Zeile fuer Zeile verschieben: schief oder wacklig
function verzogen(b, f, rand) { const n = Array.from({ length: b.h }, (_, y) => Math.round(f(y))), lo = Math.min(...n), c = new Blatt(b.w + Math.max(...n) - lo, b.h); for (let y = 0; y < b.h; y++) c.d.set(b.d.subarray(y * b.w * 4, (y + 1) * b.w * 4), (y * c.w + n[y] - lo) * 4); if (rand) c.rand(rand); return c; }
// weicher Lichtschein auf dem fertigen Bild (Punkte des kleinen Bildes), rgb als Text
const schein = (x, y, rx, ry, c, a) => { ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, 'rgba(' + c + ',' + a.toFixed(3) + ')'); g.addColorStop(0.5, 'rgba(' + c + ',' + (a * 0.45).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + c + ',0)'); ctx.fillStyle = g; ctx.fillRect(-rx, -rx, rx * 2, rx * 2); ctx.restore(); };
const stell = (D, b, mx, reihe, o) => { o = o || {}; const y = reihe * 32 + 30 + (o.vor || 0); D.push({ x: Math.round(mx - b.width / 2), y, t: Math.round((reihe + 1) * 32 - b.height + (o.dy || 0)), b, extra: true }); };
const HOLZ = { hell: P3('#5c3d28', '#84603c', '#a98152', '#c8a26c', '#e2c48c', '#f4e0b4'), warm: P3('#3e2418', '#65402a', '#8c5e3a', '#b0804e', '#d0a468', '#eccb92'), dunkel: P3('#1e1418', '#352328', '#523838', '#74524a', '#987262', '#c0a088'), grau: P3('#2c2e36', '#464a50', '#646864', '#868878', '#aaa890', '#d2ccb0') };
const NEU = [];                                      // die Räume dieser Datei
// Lichtbahn: weiche Farbe zwischen vier Ecken (oben links, oben rechts, unten rechts, unten links), nach unten schwächer
const bahn = (b, [ax, ay], [bx, by], [cx, cy], [dx, dy], c, st) => { const y0 = Math.min(ay, by), y1 = Math.max(cy, dy); return b.form(Math.min(ax, dx) - 2, y0, Math.max(bx, cx) + 2, y1, (x, y) => { const t = (y - y0) / (y1 - y0), l = ax + (dx - ax) * t, r = bx + (cx - bx) * t; if (x < l || x > r) return null; const m = (x - l) / (r - l), k = Math.min(1, Math.min(m, 1 - m) * 7), p = b.d[(y * b.w + x) * 4 + 3]; return p ? [c[0], c[1], c[2], st * k * (1 - t * 0.75)] : null; }); };
// Pfütze mit unruhigem Ufer: dunkler Rand, darin Wasser mit einem hellen Streifen. nur wo Boden ist
const pfuetze = (b, cx, cy, rx, ry, P, s) => b.form(cx - rx * 1.3, cy - ry * 1.3, cx + rx * 1.3, cy + ry * 1.3, (x, y) => { if (b.M && !b.M[y * b.w + x]) return null; const a = (x - cx) / rx, c = (y - cy) / ry, d = Math.sqrt(a * a + c * c) + (rausch2(x, y, 17, s) - 0.5) * 0.5; if (d > 1) return null; if (d > 0.93) return [...P[0], 0.5]; const w = rausch2(x / 2.4, y, 5, s + 2); return [...tonVon(P, 0.36 + w * 0.3 - c * 0.12 + (w > 0.66 && c < 0.2 ? 0.26 : 0), x, y, 0.5), 0.82]; });
const kraut = (b, x, y, h, n, P, s) => { for (let j = 0; j < n; j++) { const q = (j - (n - 1) / 2) * 3.4, k = (hashI(j, s, 3) - 0.5) * 9; b.schlauch([[x + q * 0.6, y], [x + q + k * 0.4, y - h * 0.5], [x + q * 1.3 + k, y - h * (0.7 + hashI(j, s, 5) * 0.3)]], [1.8, 0.8], P, { v: 0.04, s: s + j }); } };
// Der Boden wird nur neu gemalt, wenn sich wirklich etwas daran ändert (stand), nicht bei jedem Vorhang und jeder Kiste
const neu = (id, R) => { const malen = R.boden; let c = null, s; R.boden = (k) => { const z = R.stand ? R.stand(k) : 0; if (c && c[0].width && s === z) return c; c = malen(k); s = z; return c; }; RAUM[id] = R; NEU.push(id); };
// gedrehter Kasten: Platte um w verdreht (halbe Länge a, halbe Tiefe c), darunter h hoch die Seite. oben(u, v) in Kastenrichtung
const dreh = (b, cx, cy, a, c, w, h, P, o) => { o = o || {}; const co = Math.cos(w), si = Math.sin(w), q = a + c + 2, in1 = (x, y) => { const X = x + 0.5 - cx, Y = y + 0.5 - cy; return Math.abs(X * co + Y * si) <= a && Math.abs(Y * co - X * si) <= c; }; return b.form(cx - q, cy - q, cx + q, cy + q + h, (x, y) => { if (in1(x, y)) { const X = x + 0.5 - cx, Y = y + 0.5 - cy, u = X * co + Y * si, v = Y * co - X * si, e = !in1(x, y - 1) || !in1(x - 1, y); const f = o.oben && o.oben(u, v); return f || tonVon(P, (o.v || 0.7) + (e ? 0.2 : 0) + (!in1(x, y + 1) ? 0.1 : 0) + (rausch2(u / 7 + 40, v + 40, 2.4, o.s || 3) - 0.5) * 0.3, x, y, 0.5); } let j = 1; while (j <= h && !in1(x, y - j)) j++; return j > h ? null : tonVon(P, (o.u || 0.36) - j / h * 0.12 + (rausch2(x / 5, y, 3, 4) - 0.5) * 0.16, x, y, 0.5); }); };
// goldene Schuppen wie bei Gebirgon: Reihen, die sich überdecken, g = Breite
const schuppe = (x, y, g, P, v) => { const e = g * 0.62, r = Math.floor(y / e), s = x + (r & 1) * g / 2, n = Math.floor(s / g), a = (s - n * g) / g * 2 - 1, c = (y - r * e) / e, u = 1 - a * a * 0.8, dr = c > u; let w = v + (hashI(n + (dr && a > 0 ? 1 : 0), r + (dr ? 1 : 0), 5) - 0.5) * 0.2; if (dr) w += c - u < 0.1 ? -0.3 : 0.14; else w += 0.02 - c * 0.16 - a * 0.08 + (u - c < 0.13 ? 0.2 : 0); return tonVon(P, w + (rausch2(x, y, 5, 4) - 0.5) * 0.12, x, y, 0.5); };
// Punkte gleichmäßig auf einem weichen Weg: [x, y, Richtung]
const weg = (L, ab) => { const A = []; let r = 0; for (let i = 0; i < L.length - 1; i++) { const p0 = L[Math.max(0, i - 1)], p1 = L[i], p2 = L[i + 1], p3 = L[Math.min(L.length - 1, i + 2)]; let v = p1; for (let j = 1; j <= 24; j++) { const t = j / 24, k = (a, b, c, d) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), q = [k(p0[0], p1[0], p2[0], p3[0]), k(p0[1], p1[1], p2[1], p3[1])]; r += Math.hypot(q[0] - v[0], q[1] - v[1]); if (r >= ab) { r = 0; A.push([q[0], q[1], Math.atan2(q[1] - v[1], q[0] - v[0])]); } v = q; } } return A; };
// ---------- Wrack, Laderaum: das Schiff liegt auf der Seite. Ein langer Raum, der nach rechts unten wegrutscht, mit Spanten wie Rippen ----------
{
  const HO = P3('#0e1a20', '#1e3236', '#38504a', '#5a7060', '#86967a', '#c0c8a4'), KI = P3('#2a1c1a', '#4c3428', '#76543a', '#a07a52', '#c8a474', '#ecd4a4'), WA = P3('#04141e', '#0a2c38', '#14505a', '#2a7e80', '#6cb8a8', '#d0f4dc'), ME = P3('#2c2014', '#5a4020', '#94702c', '#cca044', '#f0d47c', '#fff6c8'), AL = P3('#0c2820', '#174436', '#2c6a48', '#56945a', '#94c07c', '#d8ecb0'), PA = P3('#6c6458', '#9c927c', '#c8bc9c', '#e6dcbc', '#f8f2d8', '#ffffff');
  const LOCH = [452, 160];                           // hier fehlt ein Stück Bordwand, das Mondlicht fällt herein
  const Li = licht([[430, 246, 120, 0.34], [250, 112, 80, 0.12], [520, 452, 70, 0.14]]);
  const schiebt = (x, y) => W.karte.z[y][x] === 'x' ? 'Diese Kiste steht nicht fest. Sie steht nur gerade hier. Liegt das Schiff anders, liegt sie auch anders.' : [];
  neu('wrack1', {
    boden: (k) => {
      const drin = (x, y) => { y -= 32; const v = y - x + (rausch2(x, y, 9, 3) - 0.5) * 5, u = x + y, b = (v + 128) / 164, e = Math.pow(Math.abs(b), 4) * 60; return (v > -292 && v < 36 && u > 176 + e && u < 1064 - e && y < 445) || (x > 512 && x < 544 && y > 400 && y < 478); };
      const b = raumMalen(k, {
        hoch: 50, dick: 26, drin,
        boden(x, y, d, ob) {
          y -= 32; const u = x + y, v = y - x; if (y > 446) return tonVon(KI, 0.5 + ((y >> 2) & 1 ? 0.14 : 0) + (d < 3 ? 0.2 : 0), x, y, 0.4);
          const nass = v + (rausch2(x, y, 22, 6) - 0.5) * 34; let w = 0.52 + Li(x, y) - (v + 290) / 900 - (ob < 14 ? (14 - ob) * 0.013 : 0);
          const sp = ((u - 214) % 118 + 118) % 118;                                  // die Füße der Spanten ziehen sich ein Stück über den Boden
          if (sp < 17 && v < -232 + Math.sin(sp) * 3) return tonVon(HO, 0.52 + Li(x, y) - Math.abs(sp - 6) * 0.03 - (v + 292) / 260, x, y, 0.5); if (sp >= 17 && sp < 24 && v < -226) w -= 0.18;
          if (nass > 2) { const f = (nass - 2) / 26, r = rausch2(u / 3, v, 6, 5); if (nass < 6) return tonVon(WA, 0.62, x, y, 0.5); return tonVon(WA, 0.46 - f * 0.24 + (r - 0.5) * 0.36 + Li(x, y) * 0.5 + (r > 0.74 ? 0.22 : 0), x, y, 0.5); }
          if (nass > -14) w -= 0.12; const al = rausch2(x, y, 26, 8) + (v + 130) / 900; if (al > 0.8) return tonVon(AL, w - 0.04 + (rausch2(x, y, 3, 9) - 0.5) * 0.4, x, y, 0.6);
          return dielen(v + 900, u * 0.72, 31, 3, HO, w, x, y);
        },
        wand(x, y, h) {
          const u = x + y + h - 32, sp = ((u - 214) % 118 + 118) % 118, l = Math.hypot((x - LOCH[0]) / 1.15, y - LOCH[1] + 6) + (rausch2(x, y, 7, 4) - 0.5) * 12; if (l < 27) return l > 23 ? HO[0] : tonVon(PA, 0.5 - (y - LOCH[1]) / 90, x, y, 0.4).map((c, i) => c * [0.62, 0.9, 1][i]);
          if (sp < 20) return tonVon(HO, 0.66 - Math.abs(sp - 7) * 0.032 + (h > 44 ? 0.1 : 0) + (rausch2(x * 2, y, 6, 3) - 0.5) * 0.16, x, y, 0.5); if (sp < 25) return HO[0];
          const z = h % 12; return tonVon(HO, 0.3 + h / 240 + Li(x, y) * 0.4 - (z < 1.4 ? 0.22 : z < 3 ? -0.06 : 0) + (rausch2(x / 6, y, 3, 7) - 0.5) * 0.24, x, y, 0.5);
        },
        rand(x, y, d) { const u = ((x + y - 246) % 118 + 118) % 118, l = Math.sin(d / 2.4) * 0.1; if (u < 20 && d < 25) return tonVon(HO, 0.56 - d / 60 - Math.abs(u - 7) * 0.02, x, y, 0.5); return d > 15 ? null : tonVon(HO, 0.4 - d / 42 + l + (rausch2(x, y, 5, 3) - 0.5) * 0.2, x, y, 0.5); },
        aussen(x, y, d) { const n = rausch2(x, y, 40, 5) * 0.7 + rausch2(x, y, 12, 6) * 0.3, v = 0.34 - d / 340 + (n - 0.5) * 0.5; return v < 0.06 ? null : tonVon(WA, v * 0.62, x, y, 0.7); },
      });
      bahn(b, [430, 182], [476, 182], [500, 362], [330, 362], [190, 240, 220], 0.34);
      for (const [x, y, rx, ry, s] of [[196, 246, 30, 11, 3], [398, 362, 40, 13, 5], [300, 182, 22, 8, 7]]) pfuetze(b, x, y, rx, ry, WA, s);
      // Flugblätter, vom Regen verklebt
      for (let i = 0; i < 46; i++) { const u = 230 + hashI(i, 1, 9) * 780, v = -240 + Math.pow(hashI(i, 2, 9), 0.6) * 236, x = (u - v) / 2, y = (u + v) / 2 + 32, w = hashI(i, 3, 9) * 3; if (!drin(x, y) || !drin(x + 8, y + 8)) continue; b.form(x - 7, y - 6, x + 8, y + 7, (p, q) => { const a = (p - x) * Math.cos(w) + (q - y) * Math.sin(w), c = (q - y) * Math.cos(w) - (p - x) * Math.sin(w); if (Math.abs(a) > 5 || Math.abs(c) > 3.6) return null; return tonVon(PA, 0.46 + Li(p, q) - (Math.abs(c % 2) < 0.7 && Math.abs(a) < 3.6 ? 0.2 : 0), p, q, 0.4); }); }
      return [b.bild()];
    },
    dinge(k) {
      const D = [], x0 = (x) => x * 32 + 16;
      const kiste = (n) => ding('w1_kiste' + n, 46, 52, (b) => { b.schatten(24, 46, 21, 6); const w = n % 3 ? 40 : 34; b.kiste(23 - w / 2, 6 + n % 2 * 3, w, 16, 24 - n % 2 * 3, 3, KI, { v: 0.66, maser: 1, s: n + 2, front: (x, y) => { const r = x < 4 || x > w - 5 || y < 4 || y > 20; if (r) return tonVon(KI, 0.62 - y / 90 + (x < 2 ? 0.1 : 0), x, y, 0.4); if (n === 1 && Math.abs(x - y * 1.4 - 4) < 2.4) return KI[4]; if (n === 2 && Math.hypot(x - w / 2, y - 12) < 6) return PA[3]; if (n === 0 && y > 8 && y < 15 && x > 8 && x < w - 8) return hashI(x >> 1, y >> 1, 4) > 0.4 ? PA[2] : PA[1]; return null; } }); if (n % 2) b.re(12, 13, 20, 1, KI[1]); });
      const fass = ding('w1_fass', 46, 40, (b) => { b.schatten(24, 34, 21, 5); b.form(3, 8, 43, 36, (x, y) => { const a = (x - 23) / 20, h = 11 + (1 - a * a) * 3, c = (y - 21) / h; if (Math.abs(c) > 1 || Math.abs(a) > 1) return null; const r = Math.abs(Math.abs(a) - 0.52) < 0.08 || Math.abs(a) > 0.93; return tonVon(r ? HO : KI, 0.66 - c * 0.3 - (r ? 0 : (Math.abs((c * 4 + 9) % 1) < 0.14 ? 0.18 : 0)), x, y, 0.4); }); });
      const sack = ding('w1_sack', 46, 44, (b) => { b.schatten(23, 38, 20, 5); b.kugel(14, 28, 12, 11, PA, { v: -0.1 }); b.kugel(31, 27, 13, 12, PA, { v: -0.04, s: 6 }); b.kugel(22, 17, 12, 10, PA, { v: 0.04, s: 9 }); b.schlauch([[17, 9], [22, 7], [28, 9]], [2, 2], KI); b.re(27, 26, 8, 6, KI[3]); });
      const tau = ding('w1_tau', 44, 34, (b) => { b.schatten(22, 28, 19, 5); for (let i = 0; i < 4; i++) b.form(3, 4, 41, 32, (x, y) => { const d = Math.hypot((x - 22) / (18 - i * 3.4), (y - 23 + i * 3.4) / (8 - i * 1.5)); return Math.abs(d - 0.9) < 0.16 + i * 0.03 ? tonVon(ME, 0.6 + ((x + y * 2 + i * 3) % 5 < 2 ? -0.18 : 0.06), x, y, 0.4) : null; }); });
      const ART = [0, 'f', 1, 's', 2, 't', 1, 0, 's', 2, 'f'];
      k.z.forEach((r, y) => r.forEach((c, x) => { if (c === 'x') { const q = ART[(x * 7 + y * 3) % ART.length]; stell(D, q === 'f' ? fass : q === 's' ? sack : q === 't' ? tau : kiste(q), x0(x) + ((x * 5 + y) % 3) - 1, y, { dy: 2 }); } }));
      const sch = fl('schlagseite') ? 1 : 0;         // das Lot zeigt, zu welcher Seite das Schiff gerade liegt
      const lot = ding('w1_lot' + sch, 60, 84, (b) => { b.schatten(30, 78, 26, 5); for (const x of [6, 50]) b.kiste(x, 12, 5, 3, 62, 2, HO, { v: 0.8, u: 0.6 }); b.kiste(2, 6, 56, 5, 6, 3, HO, { v: 0.86, u: 0.6 }); b.form(8, 40, 52, 74, (x, y) => { const d = Math.hypot(x - 30, y - 14); if (d < 50 || d > 57) return null; return Math.abs(((Math.atan2(x - 30, y - 14) * 13) % 1 + 1) % 1) < 0.2 ? HO[1] : tonVon(ME, 0.62, x, y, 0.4); }); const e = sch ? [43, 56] : [17, 56]; b.schlauch([[30, 14], [(30 + e[0]) / 2, 34], e], [1.3, 1.3], PA); b.kugel(e[0], e[1] - 1, 8, 9, ME, { v: 0.1, rausch: 0.05 }); b.kugel(e[0], e[1] + 8, 3, 5, ME); b.kugel(30, 13, 4, 4, ME); });
      for (const [x, y] of [[10, 5], [14, 14]]) stell(D, lot, x0(x), y, { dy: 2 });
      // Regale stehen gegen die Schräge verkeilt
      const regal = (n) => ding('w1_regal' + n, 48, 66, (b) => { const c = new Blatt(40, 60); c.kiste(1, 2, 38, 8, 48, 2, HO, { v: 0.8, maser: 1, front: (x, y) => { if (x < 3 || x > 34 || y < 2) return null; const f = (y / 15) | 0, l = y - f * 15; if (l > 12) return HO[4]; const q = (x / 7) | 0, h = hashI(q, f, n); if (h > 0.86) return HO[0]; return l > 3 + h * 5 && x % 7 ? tonVon(h > 0.5 ? PA : h > 0.24 ? KI : AL, 0.6 - (x % 7) * 0.06, x, y, 0.3) : HO[0]; } }); const s = verzogen(c, (y) => (n ? 1 : -1) * (30 - y) / 7); b.schatten(24, 60, 21, 5); b.form(0, 0, 48, 64, (x, y) => { const p = (y * s.w + x - 1) * 4; return x > 0 && x <= s.w && y < s.h && s.d[p + 3] ? [s.d[p], s.d[p + 1], s.d[p + 2]] : null; }); });
      stell(D, regal(0), x0(8), 2, { dy: 2 }); stell(D, regal(1), x0(4), 4, { dy: 2 }); stell(D, regal(2), x0(13), 14, { dy: 2 });
      // Leiter ins Mannschaftsdeck
      stell(D, ding('w1_leiter', 40, 62, (b) => { b.kiste(2, 2, 36, 22, 4, 4, HO, { v: 0.8, oben: (x, y) => x > 3 && x < 32 && y > 3 ? tonVon(ME, 0.76 - y / 60, x, y, 0.5) : null }); for (const x of [9, 29]) b.schlauch([[x, 6], [x, 32], [x - 2, 58]], [2.4, 2.8], KI, { v: 0.1 }); for (let i = 0; i < 6; i++) b.kiste(8, 12 + i * 8, 23, 2, 3, 1, KI, { v: 0.9 }); }), x0(5), 2, { vor: -20, dy: 0 });
      return D;
    },
    leben(k, X, kx, ky, nr) {                        // eine Laterne pendelt an der Decke, immer senkrecht, und verrät so die Schräge
      const w = Math.sin(nr / 34) * 5; return [{ y: 9e6, z() { const x = 330 + w - kx, y = 246 - ky; X.fillStyle = 'rgba(20,26,28,0.9)'; X.fillRect(330 - kx, y - 74, 1, 74); X.drawImage(ding('w1_laterne', 22, 30, (b) => { b.kiste(5, 6, 12, 3, 16, 3, ME, { v: 0.7, front: (a, c) => a > 1 && a < 9 && c > 2 && c < 14 ? tonVon(ME, 1.02 - Math.abs(a - 5) * 0.06, a, c, 0.3) : null }); b.schlauch([[7, 7], [11, 2], [15, 7]], [1.2, 1.2], ME); }), Math.round(x - 11), y - 4); } }];
    },
    stimmung(k, kx, ky) { schein(165 + Math.sin(bildNr / 34) * 2.5 - kx / 2, 128 - ky / 2, 56, 46, '255,190,90', 0.26); schein(210 - kx / 2, 128 - ky / 2, 70, 50, '170,240,230', 0.12 + 0.04 * Math.sin(bildNr / 60)); for (let i = 0; i < 9; i++) { const t = (bildNr / 210 + hashI(i, 1, 4)) % 1, x = 206 + hashI(i, 2, 4) * 40 - t * 26, y = 88 + t * 90; ctx.fillStyle = 'rgba(220,250,236,' + (Math.sin(t * 3.14) * 0.6).toFixed(2) + ')'; ctx.fillRect(x - kx / 2, y - ky / 2, 1, 1); } },
    worte: {
      '8,2': 'Lieferscheine. „Vierzigtausend Blatt, Aufschrift: Bitte erinnert euch.“ Unterschrieben hat keiner. Vergessen.',
      '4,4': 'Einmachgläser, sauber beschriftet: „Montag“, „Dienstag“, „Pflaume“.',
      '13,14': 'Ein Regal voller Megafone. Die „Zusage“ wollte wirklich allen Bescheid sagen.',
      '12,11': 'Ein Sack Konfetti. Für den Tag, an dem sich alle wieder erinnern. Es ist sehr viel Konfetti.', '16,9': 'Auf dieser Kiste steht „oben“. Der Pfeil zeigt nach links. Das Schiff war anderer Meinung.',
      '8,7': () => schiebt(8, 7), '10,9': () => schiebt(10, 9), '13,11': () => schiebt(13, 11),
      '11,4': 'Ein Fass mit der Aufschrift „Mut“. Es klingt hohl. Es ist auch hohl.', '9,6': 'Glocken, in Stroh gepackt. Auf dem Lieferschein steht: „Bitte nicht läuten, bevor alle da sind.“',
      '7,8': 'Bis unter die Decke gestapelt. Ganz unten hat jemand „hilf mir“ in das Holz gekratzt. Es war das Holz.', '8,8': 'Eine Kiste mit Taschentüchern. Sie waren für hinterher gedacht.', '9,8': 'Ein Fass voller Tinte. Halb leer. Oder halb geschrieben.', '11,10': 'Ein Sack voller Bindfäden, jeder mit einem Knoten darin. Woran sie erinnern sollten, steht nirgends.',
      '15,9': 'Eine Kiste Flugblätter. Der Regen hat alle Buchstaben zu einem einzigen gemacht. Es ist ein O.',
      '4,3': 'In der Kiste liegen Glocken, in Stroh gepackt. Eine bewegt sich ein bisschen. Dong, sagt das Stroh.',
      '12,12': 'Ein Seesack. Auf dem Namensschild steht „Ich“. Das hilft jetzt auch nicht.',
      '14,10': 'Diese Ladung ist festgebunden. Als Einzige. Jemand hat ihr mehr vertraut als dem Kapitän.',
    },
  });
}
// ---------- Wrack, Mannschaftsdeck: ein schmaler Gang, der wie das ganze Deck durchhängt. Oben Kojen in der Wand, unten Hängematten und Seekisten ----------
{
  const HO = P3('#160e14', '#2c1a1e', '#4a2c28', '#6e4634', '#946648', '#c49468'), WA = P3('#06121c', '#0e2a3a', '#1c4a58', '#387884', '#7cbcb4', '#dcf6e4'), GE = P3('#4a2a10', '#8a541c', '#d0902c', '#f8c850', '#ffec9c', '#fffde8'), TU = P3('#4a5058', '#747c80', '#a0a8a4', '#c8ccc0', '#e6e6d6', '#fbfbf0'), ROT = P3('#30121e', '#5a1e2c', '#8c3438', '#b85a4c', '#dc8c70', '#f8c8a4'), BL = P3('#101c38', '#1e3258', '#34547c', '#5880a0', '#90b4c4', '#d4ecec'), GR = P3('#122a26', '#20483c', '#386c50', '#5c946a', '#98c090', '#dcf0c4');
  const C = 13.5 * 32, sinkt = (x) => 3.62 * 32 * (1 - ((x - C) / (12.4 * 32)) ** 2), oben = (x) => 58 + sinkt(x), unten = (x) => oben(x) + 140, LAMPE = [120, 326, 548, 746];
  const Li = licht(LAMPE.map((x) => [x, oben(x) + 56, 62, 0.3]).concat([[C, 280, 60, 0.04]]));
  const KOJE = [[176, 0], [258, 1], [346, 2], [428, 3], [510, 4], [598, 5], [682, 6]];      // Mitte und Bewohner jeder Koje
  neu('wrack2', {
    boden(k) {
      const b = raumMalen(k, {
        hoch: 62, tief: 13, dick: 12, drin: (x, y) => x > 26 + (y & 1) && x < 838 && y > oben(x) && y < unten(x) + Math.sin(x / 40) * 2,
        boden(x, y, d, ob) {
          const v = y - oben(x), sp = ((x - 40) % 82 + 82) % 82; let w = 0.34 + Li(x, y) - (ob < 16 ? (16 - ob) * 0.013 : 0) - (d < 8 ? 0.06 : 0); if (v > 92) w -= (v - 92) * 0.003;
          if (v > 46 && v < 72) {                    // ein ausgetretener Läufer aus Segeltuch
            if (v < 49 || v > 69) return tonVon(ROT, w + 0.1, x, y, 0.4); const ab = rausch2(x, y, 20, 8); if (ab < 0.66) return tonVon(ROT, w + 0.06 + (rausch2(x, y, 3, 3) - 0.5) * 0.22 + (((x + (v | 0)) % 26) < 3 ? 0.16 : 0), x, y, 0.5);
          }
          return dielen(v + 400, x, 19, 5, HO, w + 0.06 - (sp < 2 ? 0.05 : 0), x, y);
        },
        wand(x, y, h) {
          const li = Li(x, y + h) * 0.7; let K = null; for (const q of KOJE) if (Math.abs(x - q[0]) < 33) K = q;
          if (K && h > 5 && h < 55) {                // Koje: ein Kasten in der Bordwand mit Matratze, Decke und Vorhang
            const a = x - K[0], n = K[1], eck = Math.abs(a) > 27 && h > 48; if (Math.abs(a) > 29 || h < 8 || h > 52 || eck) return tonVon(HO, 0.72 + li - (Math.abs(a) > 31 ? 0.2 : 0), x, y, 0.4);
            const z = h < 30 ? 0 : 1, l = h - (z ? 30 : 8), P = [BL, ROT, GR, TU, ROT, BL, GR][(n + z * 3) % 7]; if (l < 2) return tonVon(HO, 0.8 + li, x, y, 0.4);
            if (n === 3 && !z) return l < 3 ? HO[4] : tonVon(HO, 0.1 + l / 160, x, y, 0.5); const zu = [9, -30, 30, 0, 12, -30, 20][n] * (z ? -1 : 1);      // zugezogene Vorhänge: hier will keiner geweckt werden
            if (zu > 0 ? a > 29 - zu * 1.6 : a < -29 - zu * 1.6) return tonVon(P, 0.56 + li + Math.sin(a * 1.1) * 0.13 - (l > 19 ? 0.2 : 0), x, y, 0.4);
            if (l < 11) { const kopf = a < -14; if (l > 7 + Math.sin(a / 5) * 2 + (kopf ? 2 : 0)) return tonVon(HO, 0.08, x, y, 0.4); return kopf ? tonVon(TU, 0.74 + li, x, y, 0.4) : tonVon(P, 0.5 + li + l / 40 + ((a + n * 5) % 12 < 2 ? 0.16 : 0), x, y, 0.4); }
            return tonVon(HO, 0.06 + li * 0.3, x, y, 0.5);
          }
          const B = [84, 217, 302, 387, 469, 554, 640, 724, 784]; for (const c of B) { const r = Math.hypot(x - c, h - 36); if (r < 8) return tonVon(WA, 0.66 - (x - c) / 30 + (h - 36) / 30, x, y, 0.4); if (r < 11) return tonVon(GE, 0.46 - (x - c) / 40 + li, x, y, 0.4); }
          if (h < 6) return tonVon(HO, 0.5 + li, x, y, 0.4); return tonVon(HO, 0.32 + li + h / 260 - (h % 13 < 1.4 ? 0.18 : 0) + (rausch2(x / 7, y, 3, 4) - 0.5) * 0.2, x, y, 0.5);
        },
        sockel(x, y, t) { return tonVon(HO, 0.5 - t / 34 + ((x % 82) < 9 ? 0.16 : 0) + (rausch2(x / 6, y, 3, 5) - 0.5) * 0.2, x, y, 0.5); },
        rand(x, y, d) { return tonVon(HO, 0.34 - d * 0.022 + (rausch2(x, y, 6, 3) - 0.5) * 0.18, x, y, 0.5); },
      });
      for (const [x, y, rx, ry, s] of [[238, 214, 26, 8, 4], [466, 296, 40, 9, 9], [700, 206, 20, 7, 2]]) pfuetze(b, x, y, rx, ry, WA, s);
      return [b.bild()];
    },
    dinge(k) {
      const D = [], x0 = (x) => x * 32 + 16;
      const matte = (n, P) => ding('w2_matte' + n, 84, 50, (b) => {      // Hängematte quer über zwei Felder
        b.schatten(42, 43, 34, 6); for (const [x, q] of [[5, 1], [79, -1]]) { b.kiste(x - 3, 4, 6, 3, 36, 2, HO, { v: 0.8, u: 0.62 }); for (let i = 0; i < 4; i++) b.schlauch([[x, 9], [x + q * 13, 14 + i * 4]], [0.8, 0.8], TU); }
        b.form(14, 10, 70, 44, (x, y) => { const a = (x - 42) / 27, o = 13 + (1 - a * a) * 9, u = 25 + (1 - a * a) * 15; if (Math.abs(a) > 1 || y < o || y > u) return null; const t = (y - o) / (u - o); return tonVon(P, 0.8 - t * 0.44 - a * 0.06 + (((x + n * 3) % 9) < 2 ? 0.12 : 0) + (t < 0.14 ? 0.14 : 0), x, y, 0.4); });
        if (n % 2) { b.kugel(28, 21, 9, 6, TU, { v: 0.12 }); b.form(34, 18, 64, 34, (x, y) => { const a = (x - 48) / 15, c = (y - 25) / 6; return a * a + c * c < 1 ? tonVon(n === 1 ? GR : BL, 0.6 - c * 0.2 - a * 0.1, x, y, 0.4) : null; }); }
      });
      const M = [[3, 6, ROT], [7, 8, TU], [12, 9, BL], [17, 8, GR], [22, 6, TU]]; M.forEach(([x, y, P], n) => stell(D, matte(n, P), x * 32 + 32, y, { dy: 6 }));
      const truhe = (n) => ding('w2_truhe' + n, 42, 40, (b) => { b.schatten(22, 34, 19, 5); b.kiste(3, 8, 36, 13, 16, 4, n ? GR : HO, { v: 0.74, maser: 1, front: (x, y) => x === 6 || x === 29 || y === 1 ? GE[2] : Math.abs(x - 18) < 3 && y > 2 && y < 9 ? GE[3] : null }); });
      stell(D, truhe(0), x0(4), 7, { dy: 4 }); stell(D, truhe(1), x0(15), 9, { dy: 4 });
      stell(D, ding('w2_eimer', 34, 36, (b) => { b.schatten(17, 31, 13, 4); b.kiste(5, 10, 24, 11, 14, 8, TU, { v: 0.6, oben: (x, y) => Math.hypot((x - 12) / 9, (y - 5) / 4) < 1 ? WA[3] : null }); b.schlauch([[6, 14], [17, 2], [28, 14]], [1, 1], TU); }), x0(10), 8, { dy: 2 });
      // der große Suppentopf von Pökel
      stell(D, ding('w2_topf', 48, 48, (b) => { b.schatten(24, 42, 20, 6); for (const x of [12, 36]) b.schlauch([[x, 34], [x + (x > 20 ? 4 : -4), 44]], [2, 2], HO); b.kugel(24, 28, 20, 16, BL, { v: -0.12 }); b.scheibe(24, 17, 19, 8, BL, 0.6); b.scheibe(24, 17, 16, 6, GE, 0.42, { rausch: 0.4 }); b.kugel(18, 16, 3, 2, ROT); b.kugel(30, 18, 3, 2, GR); b.schlauch([[28, 16], [38, 3]], [1.6, 1.6], HOLZ.hell); }), x0(20), 7, { dy: 4 });
      const tr = (key, P) => ding('w2_treppe' + key, 40, 58, (b) => { b.kiste(1, 1, 38, 50, 5, 5, HO, { v: 0.62, oben: (x, y) => x > 4 && x < 34 && y > 4 && y < 46 ? tonVon(P, 0.3 + (y / 46) * 0.5 - (y % 9 < 2 ? 0.26 : 0) + (y % 9 === 2 ? 0.2 : 0), x, y, 0.4) : null }); });
      stell(D, tr('hinten', GE), x0(25), 2, { vor: -24, dy: 2 }); stell(D, tr('vorn', WA), x0(1), 2, { vor: -24, dy: 2 });
      return D;
    },
    leben(k, X, kx, ky, nr) {                        // Laternen schaukeln im Takt der Wellen, die es hier unten nicht mehr gibt
      const L = ding('w2_laterne', 20, 28, (b) => { b.kiste(4, 6, 12, 3, 15, 3, GE, { v: 0.6, front: (a, c) => a > 1 && a < 9 && c > 2 && c < 12 ? tonVon(GE, 1.05 - Math.abs(a - 5) * 0.07, a, c, 0.3) : null }); b.schlauch([[6, 7], [10, 2], [14, 7]], [1.1, 1.1], HO); });
      return LAMPE.map((x, i) => ({ y: 9e6, z() { const w = Math.sin(nr / 30 + i * 0.7) * 0.22, y = oben(x) - 62; X.fillStyle = '#160e14'; for (let t = 0; t < 44; t++) X.fillRect(Math.round(x + Math.sin(w) * t - kx), Math.round(y + t - ky), 1, 1); X.drawImage(L, Math.round(x + Math.sin(w) * 46 - 10 - kx), Math.round(y + 40 - ky)); } }));
    },
    stimmung(k, kx, ky) { LAMPE.forEach((x, i) => schein(x / 2 + Math.sin(bildNr / 30 + i * 0.7) * 5 - kx / 2, oben(x) / 2 + 4 - ky / 2, 46, 40, '255,186,84', 0.3 + 0.03 * Math.sin(bildNr / 7 + i * 2))); },
    worte: {
      '3,6': 'Eine Hängematte. Sie schaukelt noch. Seit dreihundert Jahren.', '4,6': 'Eine Hängematte. Sie schaukelt noch. Seit dreihundert Jahren.',
      '7,8': 'Unter dem Kissen liegt ein Brief: „Liebe Mutter, wir haben vergessen, wohin wir fahren. Das Essen ist gut.“', '8,8': 'Unter dem Kissen liegt ein Brief: „Liebe Mutter, wir haben vergessen, wohin wir fahren. Das Essen ist gut.“',
      '12,9': 'Hier schläft niemand. Es schnarcht trotzdem.', '13,9': 'Hier schläft niemand. Es schnarcht trotzdem.',
      '17,8': 'In das Tuch sind elf Namen gestickt. Zehn sind wieder aufgetrennt.', '18,8': 'In das Tuch sind elf Namen gestickt. Zehn sind wieder aufgetrennt.',
      '22,6': 'Eine Hängematte mit einem Loch. Darunter steht ein Eimer. Falls man tropft.', '23,6': 'Eine Hängematte mit einem Loch. Darunter steht ein Eimer. Falls man tropft.',
      '4,7': 'Eine Seekiste. Darin liegt nur ein Fahrplan. Alle Häfen sind durchgestrichen, bis auf „zu Hause“.',
      '15,9': 'Eine Seekiste voller Socken. Alles rechte. Die linken holt sich der Fluss.',
      '10,8': 'Ein Putzeimer. Das Wasser darin schwappt nach links. Der Rest des Schiffs nach rechts.',
      '20,7': 'Der Eintopf blubbert. Auf dem Löffel steht „Dienstag“. Welcher, steht nicht da.',
      '5,3': 'Zugezogen. Dahinter sagt jemand: „Noch fünf Minuten.“ Das sagt er schon sehr lange.', '8,4': 'Eine Koje mit Aussicht. Im Bullauge schwimmt ein Fisch vorbei und schaut sich deine Mütze an.',
      '10,4': 'In den Balken sind Striche geritzt, für jeden Tag einer. Irgendwann kommt ein Fragezeichen, danach nichts mehr.', '13,5': 'Die untere Koje ist leer und die Decke gefaltet. Auf dem Kissen liegt ein Zettel: „Bin Bescheid sagen.“', '15,5': 'Zwei Kissen, eine Decke. Es wurde gestritten, wer oben schläft. Oben ist jetzt unten.', '18,4': 'Ein Vorhang mit Ankern. Jemand hat jeden Anker einzeln gestreichelt. Der Stoff ist an den Stellen ganz dünn.', '21,3': 'Eine kurze Koje. Der Schiffsjunge hat an die Wand geschrieben: „Ich merke mir das alles.“',
    },
  });
}
// ---------- Wrack, Kapitänskajüte: das runde Heck. Rechts eine Fensterfront im Bogen, dahinter Nacht und Meer, davor der Schreibtisch ----------
{
  const HO = P3('#1c0e14', '#3a1a1c', '#602c24', '#8c4a30', '#b87444', '#e4ac70'), GE = P3('#4a300c', '#8a5e18', '#c89830', '#f0cc5c', '#fff0a8', '#fffde4'), NA = P3('#081030', '#12245a', '#1e4080', '#3c70a8', '#80b4d0', '#e4f8f4'), SA = P3('#0e2430', '#143c48', '#1c5c60', '#30847c', '#6cb8a0', '#c8ecd0'), PA = P3('#746450', '#a89470', '#d0bc94', '#ecdcb8', '#faf2dc', '#ffffff'), ROT = P3('#38101c', '#701c2c', '#a83438', '#d85c48', '#f49c78', '#ffdcc0');
  const CX = 208, CY = 221, RX = 294, RY = 163, W0 = -1.44, DW = 0.262;            // Fenster stehen in gleichen Winkeln auf dem Bogen
  const Li = licht([[300, 190, 60, 0.2], [70, 340, 40, 0.06]]);
  neu('wrack3', {
    boden(k) {
      const drin = (x, y) => { if (x < 30) return false; if (x < CX) return Math.abs(y - CY) < RY; const a = (x - CX) / RX, c = (y - CY) / RY; return a * a + c * c < 1; };
      return [raumMalen(k, {
        hoch: 56, dick: 16, drin,
        boden(x, y, d, ob) {
          const a = x - 250, c = y - 238, r = Math.hypot(a, c * 1.15), w = Math.atan2(c * 1.15, a), st = Math.atan2(y - CY, 640 - x), q = ((st / DW * 1.9 + 40.5) % 1 + 1) % 1, mond = x > 200 && q > 0.2 && q < 0.8 && Math.abs(st) < 1.05 ? klemm((x - 200) / 260, 0, 1) * 0.3 * (1 - Math.abs(q - 0.5) * 0.7) : 0;
          let v = 0.32 + Li(x, y) - (d < 12 ? (12 - d) * 0.014 : 0) - (ob < 14 && x < 300 ? 0.08 : 0), P = HO;
          if (r < 116) {                             // Kompassrose aus zweierlei Holz. Die Nadel fehlt
            const s8 = ((w / 0.7854 + 8.5) % 1) - 0.5, n = Math.round(w / 0.7854 + 8) % 2, len = n ? 62 : 96, br = (1 - r / len) * 0.5 / Math.max(0.25, r / 60); if (r > 108 || (r > 100 && r < 103)) { P = GE; v = 0.4 + Li(x, y); } else if (r < len && Math.abs(s8) * r * 0.7854 < (len - r) * 0.2) { P = s8 > 0 ? GE : HO; v = s8 > 0 ? 0.5 + Li(x, y) : 0.12; } else return mischen(dielen(a * 0.4 + 300, c + 300, 200, 8, HO, v + 0.1, x, y), mond);
            return mischen(tonVon(P, v + (rausch2(x, y, 5, 4) - 0.5) * 0.14, x, y, 0.5), mond);
          }
          return mischen(dielen(Math.max(Math.abs(c), Math.abs(a) * 0.55) + 200, Math.abs(c) > Math.abs(a) * 0.55 ? a + 500 : c + 500, 17, 4, HO, v, x, y), mond);
        },
        wand(x, y, h) {
          const a = klemm((x - CX) / RX, -1, 1); if (x < CX - 20) { if (h < 5 || (h > 30 && h < 34)) return tonVon(HO, 0.66 + Li(x, y), x, y, 0.4); return tonVon(HO, h < 30 ? 0.36 + (x % 26 < 2 ? -0.2 : x % 26 < 4 ? 0.14 : 0) : 0.5 + (Math.hypot(x % 14 - 7, h % 12 - 6) < 2.4 ? 0.2 : 0), x, y, 0.4); }
          const w = -Math.acos(a), n = (w - W0) / DW, i = Math.floor(n), f = n - i; if (h < 7 || h > 53 || f < 0.16) return tonVon(GE, (h > 53 ? 0.6 : h < 7 ? 0.34 : 0.5) - Math.abs(f - 0.07) * 2 + (h % 16 < 3 ? 0.14 : 0), x, y, 0.4);
          const bo = 50 - Math.pow(Math.abs(f - 0.58) / 0.42, 2) * 13; if (h > bo) return tonVon(HO, 0.4, x, y, 0.4); if (Math.abs(f - 0.58) < 0.025 || Math.abs(h - 28) < 1 || h > bo - 2) return GE[1]; const hor = 17, mo = Math.hypot(x - 338, h - 38); if (h > hor) { if (mo < 9) return NA[5]; if (mo < 13) return NA[4]; return tonVon(NA, 0.2 + (1 - (h - hor) / 34) * 0.34 + (hashI(x, h, 4) > 0.985 ? 0.6 : 0) + 0.2 / (1 + mo * mo / 500), x, y, 0.6); }
          return tonVon(SA, 0.3 + (rausch2(x, h * 3, 5, 6) - 0.5) * 0.5 + (Math.abs(x - 338) < 14 - h * 0.3 && hashI(x >> 2, h, 5) > 0.4 ? 0.5 : 0), x, y, 0.5);
        },
        rand(x, y, d) { const w = Math.atan2((y - CY) / RY, (x - CX) / RX), f = ((w - W0) / DW % 1 + 1) % 1; if (x > CX && y > CY - 30 && d < 10) return f < 0.2 ? tonVon(GE, 0.62 - d / 24, x, y, 0.4) : d > 6 || d < 2 ? tonVon(GE, 0.34, x, y, 0.4) : tonVon(NA, 0.7 - Math.abs(f - 0.58) * 0.5, x, y, 0.5); return tonVon(HO, 0.42 - d * 0.02 + (d < 3 ? 0.2 : 0), x, y, 0.4); },
        aussen(x, y, d) { if (x < CX - 40) return null; const v = 0.34 - d / 130 + (rausch2(x, y * 2, 13, 3) - 0.5) * 0.3 + (rausch2(x / 2, y * 2, 4, 5) > 0.76 ? 0.2 : 0); return v < 0.04 ? null : tonVon(SA, v, x, y, 0.6); },
      }).bild()];
      function mischen(c, m) { return m > 0.01 ? [c[0] + (120 - c[0] * 0.4) * m, c[1] + (170 - c[1] * 0.3) * m, c[2] + (220 - c[2] * 0.3) * m] : c; }
    },
    dinge() {
      const D = [], x0 = (x) => x * 32 + 16;
      const schrank = (n) => ding('w3_schrank' + n, 72, 82, (b) => { b.schatten(36, 76, 34, 6); b.kiste(3, 6, 66, 12, 58, 5, HO, { v: 0.74, u: 0.46, maser: 1, front: (x, y) => { if (y < 4 || y > 54) return GE[y > 54 ? 1 : 2]; if (x < 4 || x > 61 || Math.abs(x - 32.5) < 1.6) return null; const f = ((y - 4) / 17) | 0, l = y - 4 - f * 17, q = (x / 6) | 0, s = hashI(q, f, n + 2); if (l > 14) return HO[4]; if (n) { const m = ((x / 15) | 0) * 15 + 7.5, r = Math.hypot(x - m, l - 9); if (r < 4.6) return tonVon([SA, GE, NA][(m + f) % 3 | 0], 0.7 - (x - m + l - 9) / 16, x, y, 0.3); return Math.abs(x - m) < 1.6 && l > 1 && l < 6 ? SA[4] : HO[0]; } return l > 2 + s * 5 && x % 6 ? tonVon(s > 0.6 ? ROT : s > 0.3 ? SA : HO, 0.62 - x % 6 * 0.05 + (l > 9 && l < 11 ? 0.3 : 0), x, y, 0.3) : HO[0]; } }); });
      stell(D, schrank(0), 3 * 32, 2, { dy: 2 }); stell(D, schrank(1), 7 * 32, 2, { dy: 2 });
      stell(D, ding('w3_mantel', 34, 60, (b) => { b.kiste(3, 6, 28, 3, 4, 1, GE, { v: 0.6 }); b.form(6, 12, 28, 56, (x, y) => { const t = (y - 12) / 44, w = 5 + t * 5, a = (x + 0.5 - 17) / w; return Math.abs(a) < 1 ? tonVon(ROT, 0.5 - a * 0.12 - t * 0.1 + (Math.abs(a) < 0.12 ? -0.24 : 0) + Math.sin(x * 1.2) * 0.06, x, y, 0.4) : null; }); for (let i = 0; i < 4; i++) b.re(18, 22 + i * 8, 2, 2, GE[4]); b.kugel(17, 10, 8, 5, HO, { v: 0.1 }); }), x0(4) + 16, 1, { dy: 2 });
      const S = fl('seite5');                         // danach liegt die ganze Seite da
      D.push({ extra: true, x: 7 * 32 + 22, y: 6 * 32 + 28, t: 5 * 32 - 4, b: ding('w3_tisch' + (S ? 1 : 0), 116, 74, (b) => {
        b.schatten(58, 66, 54, 7); b.kiste(4, 16, 108, 26, 26, 7, HO, { v: 0.66, u: 0.42, maser: 1, oben: (x, y) => x > 26 && x < 82 && y > 4 && y < 22 ? (x < 28 || x > 80 || y < 6 || y > 20 ? GE[2] : tonVon(SA, 0.4 + (rausch2(x, y, 4, 3) - 0.5) * 0.1, x, y, 0.4)) : null, front: (x, y) => { const a = x % 36; return a > 4 && a < 32 && y > 4 && y < 21 ? (a < 6 || a > 30 || y < 6 || y > 19 ? HO[4] : Math.hypot(a - 18, y - 12) < 2.4 ? GE[4] : tonVon(HO, 0.5, x, y, 0.4)) : null; } });
        if (S) b.kiste(48, 20, 21, 15, 1, 1, PA, { v: 0.86, oben: (x, y) => x > 2 && x < 18 && y > 2 && y < 13 && y % 3 === 0 ? HO[1] : null }); else { for (const [x, y] of [[46, 24], [58, 20], [66, 27]]) b.form(x - 5, y - 4, x + 6, y + 5, (p, q) => Math.abs(p - x) + Math.abs(q - y) * 1.4 < 5.6 + hashI(p, q, 3) ? PA[q % 3 ? 4 : 2] : null); }
        b.kiste(92, 18, 9, 5, 8, 4, NA, { v: 0.5 }); b.schlauch([[96, 18], [101, 8], [109, 1]], [1.6, 3], PA); b.kiste(12, 20, 12, 7, 3, 5, GE, { v: 0.6 }); b.kiste(15, 9, 6, 3, 12, 3, PA, { v: 0.86 }); b.kugel(18, 6, 3, 5, GE, { v: 0.4, rausch: 0 }); b.kiste(76, 30, 15, 6, 2, 1, ROT, { v: 0.7 });
      }) });
      stell(D, ding('w3_fernrohr', 60, 62, (b) => { b.schatten(28, 56, 18, 5); for (const x of [12, 28, 44]) b.schlauch([[28, 30], [x, 56]], [2, 1.6], HO, { v: 0.1 }); b.schlauch([[10, 38], [30, 27]], [4, 5], GE, { v: 0.05, ringe: 9 }); b.schlauch([[30, 27], [52, 13]], [6, 7], GE, { v: 0.05 }); b.kugel(53, 12, 5, 7, NA, { v: 0.3 }); }), x0(13), 6, { dy: 0 });
      stell(D, ding('w3_kiste', 50, 48, (b) => { b.schatten(25, 42, 22, 5); b.kiste(4, 14, 42, 14, 16, 5, HO, { v: 0.6, maser: 1, front: (x, y) => x % 14 < 2 ? GE[1] : null }); b.form(6, 0, 44, 18, (x, y) => { const c = (y - 16) / 15, a = (x - 25) / 19; return c < 0 && a * a + c * c < 1 ? tonVon(HO, 0.7 + c * 0.2 - a * 0.1 + (x % 14 < 2 ? 0.2 : 0), x, y, 0.4) : null; }); b.kugel(17, 17, 6, 3, ROT, { v: 0.2 }); b.kugel(30, 17, 8, 3, PA, { v: 0.1 }); }), x0(2), 9, { dy: 2 });
      stell(D, ding('w3_globus', 44, 60, (b) => { b.schatten(22, 54, 17, 5); b.kiste(8, 42, 28, 6, 8, 6, HO, { v: 0.7 }); b.schlauch([[22, 42], [22, 36]], [3, 3], GE); b.kugel(22, 21, 16, 16, PA, { v: 0 }); for (const [x, y, r] of [[15, 16, 4], [26, 25, 5], [28, 13, 3]]) b.form(x - r, y - r, x + r + 1, y + r + 1, (p, q) => Math.hypot(p - x, q - y) < r + (hashI(p, q, 2) - 0.5) * 2 ? PA[1] : null); b.form(2, 2, 42, 42, (x, y) => { const d = Math.hypot((x - 22) / 19, (y - 21) / 19); return d > 0.93 && d < 1.03 && x - 22 < (y - 21) * -0.4 + 8 ? GE[3] : null; }); }), x0(10), 10, { dy: 2 });
      // das Alkovenbett in der Ecke, zwei Felder breit und zwei tief
      stell(D, ding('w3_bett', 74, 92, (b) => { b.schatten(37, 84, 35, 7); b.kiste(3, 22, 68, 50, 12, 6, HO, { v: 0.6, maser: 1 }); b.kiste(8, 25, 58, 42, 4, 8, PA, { v: 0.86 }); b.kugel(24, 34, 13, 7, PA, { v: 0.2, rausch: 0.05 }); b.kiste(8, 42, 58, 26, 6, 8, NA, { v: 0.56, oben: (x, y, v) => { const s = hashI((x / 9) | 0, (y / 8) | 0, 6) > 0.5 && Math.hypot(x % 9 - 4, y % 8 - 4) < 1.6; return y < 4 ? tonVon(PA, 0.8, x, y, 0.3) : s ? GE[4] : null; } }); for (const x of [6, 68]) b.schlauch([[x, 70], [x, 6]], [2.6, 2.2], HO, { v: 0.1 }); b.form(3, 2, 71, 26, (x, y) => { const u = 13 + Math.abs(Math.sin(x / 7)) * 6 + (Math.abs(x - 37) > 27 ? 7 : 0); return y > 3 && y < u ? tonVon(ROT, 0.6 - (y - 3) / 60 + Math.sin(x / 2.4) * 0.12 + (y > u - 2 ? 0.3 : 0), x, y, 0.4) : null; }); }), 2 * 32, 11, { dy: 2 });
      stell(D, ding('w3_tuer', 30, 54, (b) => { b.kiste(1, 2, 28, 4, 46, 4, HO, { v: 0.7, u: 0.3, front: (x, y) => { if (x < 3 || x > 24 || y < 3) return tonVon(GE, 0.5, x, y, 0.4); return tonVon(HO, 0.06 + y / 190, x, y, 0.5); } }); }), x0(1) - 2, 5, { vor: -20, dy: 0 });
      return D;
    },
    stimmung(k, kx, ky) { const f = 0.5 + 0.5 * Math.sin(bildNr / 5) * Math.sin(bildNr / 13); schein(132 - kx / 2, 78 - ky / 2, 50 + f * 3, 36, '255,190,90', 0.26 + f * 0.05); schein(212 - kx / 2, 96 - ky / 2, 70, 70, '130,190,255', 0.15 + 0.03 * Math.sin(bildNr / 80)); for (let i = 0; i < 12; i++) { const x = 130 + hashI(i, 1, 6) * 110 + Math.sin(bildNr / 90 + i) * 5, y = (((hashI(i, 2, 6) * 150 + bildNr * 0.03 * (1 + i % 3)) % 150) + 150) % 150 + 34; ctx.fillStyle = 'rgba(200,230,255,' + (0.15 + 0.3 * Math.sin(bildNr / 40 + i * 2) ** 2).toFixed(2) + ')'; ctx.fillRect(x - kx / 2, y - ky / 2, 1, 1); } },
    worte: {
      '4,1': 'Am Haken hängt ein Mantel. Du probierst ihn an. Er passt. Du hängst ihn schnell wieder hin.', '5,1': 'Am Haken hängt ein Mantel. Du probierst ihn an. Er passt. Du hängst ihn schnell wieder hin.',
      '13,6': ['Ein Fernrohr, auf den Leuchtturm gerichtet. Oben ist es dunkel.', 'Die Linse ist abgewischt. Von innen.'], '2,9': 'Eine Schatzkiste ohne Schatz. Drinnen liegen eine rote Mütze zum Wechseln und eine Packliste. Punkt eins: „Nichts vergessen.“',
      '10,10': 'Ein Globus. Alle Länder sind wegradiert, nur das Meer ist noch da. Es sieht größer aus als früher.', '1,10': 'Das Bett des Kapitäns. Die Decke hat Sterne, und einer fehlt. Er klebt an der Wand, damit das Bett weiß, wo Norden ist.', '2,10': 'Das Bett des Kapitäns. Die Decke hat Sterne, und einer fehlt. Er klebt an der Wand, damit das Bett weiß, wo Norden ist.',
      '1,11': 'Unter dem Bett stehen Stiefel. Kleine. Der Kapitän war noch gar nicht ausgewachsen.', '2,11': 'Unter dem Bett stehen Stiefel. Kleine. Der Kapitän war noch gar nicht ausgewachsen.',
    },
  });
}
// ---------- Versunkene Schule: eine Aula als Viertelfächer. Die Bänke steigen im Bogen auf, das Pult steht im Moorwasser ----------
{
  const PG = P3('#22342c', '#3c5444', '#648064', '#8ea888', '#bccca6', '#eaf0d0'), HO = P3('#2c2018', '#54402c', '#806648', '#a88c64', '#ceb48a', '#f0dcb4'), MW = P3('#141c10', '#26341c', '#40562c', '#68803c', '#a4b85c', '#e8f0a8'), TA = P3('#0c2020', '#143430', '#1e4840', '#2c6052', '#7ca890', '#f0fae4'), ZI = P3('#3c1c18', '#6c3428', '#9c5440', '#c47c5c', '#e0a884', '#f8dcc0'), GE = P3('#5c4010', '#94701c', '#c8a030', '#ecc850', '#fce88c', '#fffcdc');
  const AX = 48, AY = 80, rr = (x, y) => Math.hypot(x - AX, (y - AY) * 1.3) / 32, ww = (x, y) => Math.atan2((y - AY) * 1.3, x - AX), STUFE = [4.55, 7.75, 10.95], Li = licht([[360, 200, 95, 0.3], [90, 380, 60, 0.1]]);
  neu('schule_a', {
    boden(k) {
      const b = raumMalen(k, {
        hoch: 60, dick: 18, drin: (x, y) => x > 28 && y > 62 && (rr(x, y) + (rausch2(x, y, 14, 3) - 0.5) * 0.25 < 14.35 && y < 416 && (x > 208 || y < 416) || (x > 96 && x < 128 && y > 380 && y < 446)) && !(y > 415 && (x <= 96 || x >= 128)),
        boden(x, y, d, ob) {
          if (y > 416) return tonVon(ZI, 0.6 + (y % 8 < 2 ? -0.16 : 0) + (rausch2(x, y, 3, 3) - 0.5) * 0.2, x, y, 0.5); const r = rr(x, y) + (rausch2(x, y, 30, 5) - 0.5) * 0.06, w = ww(x, y); let n = 0; while (n < 3 && r > STUFE[n]) n++;
          let v = 0.3 + n * 0.075 + Li(x, y) - (d < 9 ? (9 - d) * 0.014 : 0) - (ob < 12 ? 0.08 : 0); const vor = n < 3 ? STUFE[n] - r : 9, nach = n ? r - STUFE[n - 1] : 9;
          if (nach < 0.24) return tonVon(HO, 0.66 + Li(x, y) * 0.7 - nach * 0.7 + (rausch2(w * 60, r * 9, 3, 5) - 0.5) * 0.24, x, y, 0.5);      // Kante aus Holz, blank getreten
          if (vor < 0.3) return tonVon(PG, 0.14 + n * 0.03 + (0.3 - vor) * 0.3, x, y, 0.5);
          if (n === 0) {                             // unten steht das Moor
            const u = r - 3.7 + (rausch2(x, y, 26, 8) - 0.5) * 1.5; if (u < 0) { if (u > -0.1) return tonVon(MW, 0.74, x, y, 0.5); const q = rausch2(x / 2.6, y, 6, 9); return tonVon(MW, 0.34 + (q - 0.5) * 0.34 + (q > 0.72 ? 0.24 : 0) + Li(x, y) * 0.6, x, y, 0.5); } if (u < 0.3) v -= 0.1;
          }
          const mo = rausch2(x, y, 24, 12) + (rausch2(x, y, 5, 13) - 0.5) * 0.3; if (mo > 0.8 && nach > 0.4) return tonVon(MW, v + 0.12 + (rausch2(x, y, 3, 14) - 0.5) * 0.4, x, y, 0.6);
          const bo = Math.floor(r * 2.4), ph = w * (5 + bo * 1.3) + (bo % 2) * 0.5, f = ((ph % 1) + 1) % 1; if (((r * 2.4) % 1) < 0.07 || f < 0.05) v -= 0.13; return tonVon(PG, v + (hashI(bo, Math.floor(ph), 4) - 0.5) * 0.12 + (rausch2(x, y, 4, 6) - 0.5) * 0.14, x, y, 0.55);
        },
        wand(x, y, h) {
          if (h < 20) return tonVon(HO, 0.44 + (h > 17 ? 0.26 : 0) - (x % 22 < 2 ? 0.2 : x % 22 < 4 ? -0.12 : 0) + (rausch2(x, h, 5, 3) - 0.5) * 0.16, x, y, 0.5); const f = (x - 190) / 72, i = Math.floor(f), q = (x - 190) - i * 72;
          if (i >= 0 && i < 4 && q > 14 && q < 56 && h > 24 && h < 56 - Math.pow(Math.abs(q - 35) / 21, 2) * 8) { if (q < 17 || q > 53 || Math.abs(q - 35) < 1.4 || Math.abs(h - 40) < 1.2 || h < 27) return PG[5]; const fi = Math.hypot((x - 252 - i * 40) / 7, (h - 34 - i * 3) / 3); if (fi < 1) return MW[4]; return tonVon(MW, 0.3 + (h - 24) / 70 + (rausch2(x, h * 2, 6, 7 + i) - 0.5) * 0.34, x, y, 0.5); }      // vor den Fenstern steht das Moor
          const put = rausch2(x, y, 17, 9) > 0.66; if (put) { const z = Math.floor(h / 7), e = (x + (z & 1) * 8) % 16; return tonVon(ZI, 0.42 - (h % 7 < 1.2 || e < 1.2 ? 0.2 : 0), x, y, 0.5); } return tonVon(PG, 0.64 + h / 400 + (rausch2(x, y, 7, 2) - 0.5) * 0.16, x, y, 0.5);
        },
        rand(x, y, d) { return tonVon(ZI, 0.4 - d * 0.018 + (((d | 0) % 6) < 1 ? -0.14 : 0) + (rausch2(x, y, 6, 4) - 0.5) * 0.24, x, y, 0.5); },
        aussen(x, y, d) { const v = 0.32 - d / 260 + (rausch2(x, y, 20, 6) - 0.5) * 0.34; return v < 0.05 ? null : tonVon(MW, v * 0.8, x, y, 0.7); },
      });
      bahn(b, [300, 66], [356, 66], [452, 280], [292, 280], [232, 250, 190], 0.36);      // hier ist das Dach durch
      for (let i = 0; i < 26; i++) { const x = 300 + hashI(i, 1, 21) * 140, y = 150 + hashI(i, 2, 21) * 110, s = 2 + hashI(i, 3, 21) * 4; b.kugel(x, y, s * 1.4, s, i % 3 ? ZI : PG, { v: 0.04 }); }
      pfuetze(b, 250, 250, 26, 10, MW, 3); pfuetze(b, 88, 356, 24, 13, MW, 6); pfuetze(b, 452, 128, 18, 8, MW, 8);
      return [b.bild()];
    },
    dinge(k) {
      const D = [], x0 = (x) => x * 32 + 16;
      stell(D, ding('sa_tafel', 118, 66, (b) => { b.kiste(4, 4, 110, 3, 48, 3, HO, { v: 0.8, front: (x, y) => { if (x < 4 || x > 105 || y < 3 || y > 43) return tonVon(HO, 0.62, x, y, 0.4); let v = 0.36 + (rausch2(x / 2, y, 9, 3) - 0.5) * 0.24; if (y > 7 && y < 38 && y % 6 < 2 && x > 9 && x < 100 && !((x + (y / 6 | 0) * 0) % 23 < 4) && hashI(x >> 1, y, 5) > 0.34) v = 0.86; return tonVon(TA, v, x, y, 0.4); } }); b.kiste(14, 50, 90, 4, 3, 1, HO, { v: 0.8 }); b.re(24, 50, 7, 2, TA[5]); b.re(37, 50, 4, 2, ZI[3]); }), x0(3), 2, { dy: -12, vor: -8 });
      stell(D, ding('sa_pult', 62, 58, (b) => { b.form(4, 44, 58, 57, (x, y) => { const d = ((x - 31) / 27) ** 2 + ((y - 50) / 6) ** 2; return d < 1 ? [...MW[d > 0.7 ? 4 : 1], 0.7] : null; }); b.kiste(8, 14, 46, 16, 22, 3, HO, { v: 0.72, maser: 1, front: (x, y) => Math.abs(x - 22) < 14 && y > 5 && y < 17 && (Math.abs(x - 22) > 12 || y < 7 || y > 15) ? HO[1] : null }); b.kugel(18, 14, 6, 6, ZI, { v: 0.12 }); b.schlauch([[18, 9], [20, 4]], [1, 1], MW); b.kiste(32, 14, 15, 7, 4, 1, TA, { v: 0.66 }); b.schlauch([[44, 24], [54, 6]], [1.2, 1], HO, { v: 0.2 }); }), x0(2), 4, { dy: 4 });
      const tisch = (n, w) => ding('sa_tisch' + n, 56, 62, (b) => {
        b.schatten(28, 48, 23, 8); const co = Math.cos(w), si = Math.sin(w), nx = -si, ny = co, S = [28 - nx * 13, 27 - ny * 9]; dreh(b, S[0], S[1] + 8, 15, 4, w, 7, HO, { v: 0.52, s: n }); for (const u of [-11, 11]) b.re(28 + co * u - 1.5, 30 + si * u, 3, 16, HO[0]);
        dreh(b, 28, 27, 17, 9.5, w, 6, n % 5 === 2 ? PG : HO, { v: 0.72, s: n + 3 }); const a = (u, v) => [28 + co * u - si * v, 27 + si * u + co * v];
        const [p, q] = a(-10, -4); b.kugel(p, q, 3, 3, n % 3 ? TA : MW, { v: 0.1 }); const [g, h] = a(4, 1);
        if (n % 4 === 0) dreh(b, g, h - 1, 7, 5, w + 0.2, 2, GE, { v: 0.9, oben: (u, v) => Math.abs(u) > 0.7 && (v + 5) % 2.4 < 0.8 ? HO[2] : null }); else if (n % 4 === 1) { b.kugel(g, h - 3, 6, 5, ZI, { v: 0.1 }); b.schlauch([[g - 7, h + 1], [g + 5, h + 1], [g + 8, h - 5]], [2, 2], MW, { v: 0.2 }); } else if (n % 4 === 2) dreh(b, g, h - 2, 6, 4, w - 0.3, 3, ZI, { v: 0.7 }); else kraut(b, g, h + 2, 13, 4, MW, n);
      });
      let n = 0; k.z.forEach((r, y) => r.forEach((c, x) => { if (c === 't') { const w = Math.atan2((y - 2) * 1.3, x - 1); stell(D, tisch(n++, Math.atan2(Math.cos(w), -Math.sin(w) * 1.3) + Math.PI), x0(x), y, { dy: 12 }); } }));
      const regal = (n) => ding('sa_regal' + n, 40, 72, (b) => { b.schatten(20, 66, 18, 5); b.kiste(2, 4, 36, 9, 52, 3, HO, { v: 0.76, maser: 1, front: (x, y) => { if (x < 3 || x > 32 || y < 3) return null; const f = ((y - 3) / 16) | 0, l = y - 3 - f * 16, s = hashI(x >> 2, f, n); if (l > 13) return HO[4]; return l > 3 + s * 6 && s < 0.86 ? tonVon(s > 0.6 ? ZI : s > 0.3 ? TA : PG, 0.62 - (x & 3) * 0.08, x, y, 0.3) : HO[0]; } }); kraut(b, 30, 8, 9, 3, MW, n); });
      stell(D, regal(0), x0(15), 2, { dy: 0 }); stell(D, regal(1), x0(1), 10, { dy: 2 });
      return D;
    },
    stimmung(k, kx, ky) { schein(186 - kx / 2, 100 - ky / 2, 78, 64, '240,255,190', 0.16 + 0.04 * Math.sin(bildNr / 70)); for (let i = 0; i < 5; i++) { const t = (bildNr / 80 + i / 5) % 1, x = 176 + i * 3, y = 34 + t * 86; ctx.fillStyle = 'rgba(230,250,200,' + (0.7 - t * 0.4).toFixed(2) + ')'; ctx.fillRect(x - kx / 2, y - ky / 2, 1, 3); } for (let i = 0; i < 4; i++) { const t = (bildNr / 130 + i * 0.27) % 1; ctx.strokeStyle = 'rgba(220,236,150,' + (0.5 * (1 - t)).toFixed(2) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(34 + i * 16 - kx / 2, 62 + (i * 37) % 34 - ky / 2, t * 11, t * 5, 0, 0, 7); ctx.stroke(); } },
    worte: { '2,4': 'Das Lehrerpult. In der Schublade liegen ein Apfel, ein Rotstift und eine Entschuldigung. Die Entschuldigung ist vom Lehrer.' },
  });
  // jede Bank hat ihre eigene Geschichte. Die drei alten Tische stehen jetzt woanders
  const alt = EREIGNIS.schulTisch, UM = { '6,4': '5,3', '3,8': '1,3', '9,5': '3,3' }, NEUE = {
    '6,3': 'Zwei Namen im Holz, ein Herz dazwischen. Der eine Name ist ein Pfotenabdruck.', '6,7': 'Jemand hat das Einmaleins in die Platte geritzt. Bei sieben mal acht steht: „ungefähr viel“.', '9,3': 'Ein Klassenfoto. In der ersten Reihe sitzen Kinder, in der zweiten Wesen. In der dritten sieht man nicht, wer was ist.',
    '13,4': 'Ganz hinten. Hier saß, wer aus dem Fenster schauen wollte. Der Tisch ist um diese Zeit schon ganz warm.', '12,6': 'Ein Pausenbrot, zu Torf geworden. Es ist immer noch besser belegt als deins.', '7,10': 'Ein Zettel unter dem Tintenfass: „Willst du mit mir gehen? Ja, nein, vergessen.“ Angekreuzt ist nichts.',
  };
  EREIGNIS.schulTisch = async function (x, y, ...r) { if (W.karte && W.karte.id === 'schule_a') { const p = x + ',' + y; if (NEUE[p]) return sag(NEUE[p]); if (UM[p]) { const [a, b] = UM[p].split(',').map(Number); return alt.call(this, a, b, ...r); } } return alt.call(this, x, y, ...r); };
}
// ---------- Verlassenes Haus der Leisen: ein Schacht voller Zettelkästen. Vier schmale Böden, dazwischen Leitern ----------
{
  const SE = P3('#1e140e', '#3a281a', '#5c4028', '#84603c', '#b48c5c', '#e0c090'), PA = P3('#74644c', '#a08c68', '#c8b48c', '#e4d4b0', '#f6ecd0', '#fffdf0'), ME = P3('#4c3810', '#806020', '#b48c34', '#dcb858', '#f8e098', '#fffbdc'), RO = P3('#341414', '#602420', '#8c3c30', '#b46048', '#d89070', '#f4ccaa'), BL = P3('#1c2430', '#303e4c', '#4c6070', '#748c94', '#a8bcb8', '#e0ece0');
  const BODEN = [[2, 6, 3, 4], [3, 9, 8, 9], [1, 7, 13, 14], [2, 8, 18, 19]], LEITER = [[4, 5, 7], [6, 10, 12], [3, 15, 17]], li = (x, y) => 0.4 / (1 + Math.max(0, y - 40) / 260) * (1 - Math.min(1, Math.abs(x - 176 + (y - 60) * 0.12) / 230)) + 0.02;
  const lade = (x, y, v) => { const zy = Math.floor(y / 19), g = 17 + (hashI(zy, 3, 6) > 0.6 ? 17 : 0), zx = Math.floor((x + zy * 7) / g), a = x + zy * 7 - zx * g, c = y - zy * 19, h = hashI(zx, zy, 9); if (a < 2 || c < 2) return tonVon(SE, v - 0.24, x, y, 0.4);
    if (h > 0.93) return c < 12 ? tonVon(SE, 0.02, x, y, 0.4) : tonVon(SE, v - 0.1, x, y, 0.4); const auf = h > 0.8; if (auf && c < 7) return a > 3 && a < g - 2 ? tonVon(PA, v + 0.3 - (a % 3 === 0 ? 0.24 : 0), x, y, 0.4) : tonVon(SE, 0.06, x, y, 0.4);
    const m = a - g / 2 - 1; if (c > 6 && c < 11 && Math.abs(m) < 5) return tonVon(h < 0.1 ? RO : PA, v + 0.14 - (c === 8 && Math.abs(m) < 3 ? 0.36 : 0), x, y, 0.4); if (c > 12 && c < 16 && Math.abs(m) < 2) return tonVon(ME, v + 0.2, x, y, 0.4); return tonVon(SE, v + (hashI(zx, zy, 2) - 0.5) * 0.12 + (c === 2 || a === 2 ? 0.14 : 0) + (auf ? 0.12 : 0) + (rausch2(x / 6, y, 3, 5) - 0.5) * 0.12, x, y, 0.4); };
  neu('haus_archiv', {
    boden(k) {
      const L = (y) => 26 + Math.sin(y / 61) * 5, R = (y) => 326 + Math.sin(y / 47 + 1) * 5, b = raumMalen(k, {
        dick: 20, drin: (x, y) => (y > 22 + ((x - 176) / 30) ** 2 && y < 640 && x > L(y) && x < R(y)) || (x > 160 && x < 192 && y > 630 && y < 670),
        boden(x, y, d) {
          if (y > 640) return tonVon(RO, 0.56 - (y % 9 < 2 ? 0.14 : 0), x, y, 0.4); const Lx = li(x, y); let v = 0.36 + Lx - (d < 16 ? (16 - d) * 0.012 : 0);
          for (const [a, e, y0, y1] of BODEN) { const l = a * 32 - 6 + Math.sin(y / 9) * 2, r = e * 32 + 38 + Math.sin(y / 11 + 2) * 2, o = y0 * 32 - 4, u = y1 * 32 + 32; if (x > l && x < r && y >= o && y < u) { const kan = Math.min(x - l, r - x); return dielen(y + 300, x, 17, y0, SE, 0.6 + Lx * 0.8 - (y - o < 10 ? (10 - y + o) * 0.02 : 0) - (kan < 3 ? 0.2 : 0), x, y); } if (x > l && x < r && y >= u && y < u + 9) return tonVon(SE, 0.24 - (y - u) * 0.012 + ((x % 40) < 5 ? 0.14 : 0), x, y, 0.4); if (x > l + 4 && x < r + 6 && y >= u + 9 && y < u + 40) v -= (u + 40 - y) * 0.0085; }
          return lade(x, y, v);
        },
        rand(x, y, d) { const z = Math.floor(y / 11), e = (x + (z & 1) * 9) % 18; return tonVon(BL, 0.42 - d * 0.018 - (y % 11 < 1.4 || e < 1.4 ? 0.14 : 0) + (rausch2(x, y, 6, 3) - 0.5) * 0.2, x, y, 0.5); },
        aussen(x, y, d) { const v = 0.15 - d / 260 + (rausch2(x, y, 18, 5) - 0.5) * 0.16; return v < 0.02 ? null : tonVon(BL, v, x, y, 0.6); },
      });
      // Oberlicht: ein rundes Fenster, durch das der Tag hereinfällt
      b.form(120, 26, 232, 74, (x, y) => { const a = (x - 176) / 50, c = (y - 52) / 20, r = a * a + c * c; if (r > 1.16) return null; if (r > 0.9 || Math.abs(a) < 0.035 || Math.abs(c) < 0.07) return tonVon(ME, 0.4 - c * 0.2, x, y, 0.4); return tonVon(PA, 0.86 - a * 0.1 - c * 0.12, x, y, 0.4); }); bahn(b, [134, 74], [218, 74], [196, 560], [40, 560], [255, 236, 180], 0.26);
      for (const [x, y0, y1] of LEITER) { const m = x * 32 + 16; b.form(m - 16, y0 * 32 - 10, m + 18, y1 * 32 + 40, (p, q) => [14, 8, 6, 0.3]); for (const s of [-12, 12]) b.schlauch([[m + s, y0 * 32 - 26], [m + s + 0.6, y0 * 32 + 40], [m + s, y1 * 32 + 42]], [2.6, 3], SE, { v: 0.3 }); for (let y = y0 * 32 - 16; y < y1 * 32 + 40; y += 11) { const c = hashI(y, x, 2) * 2 - 1; b.schlauch([[m - 12, y + c], [m, y + 1], [m + 12, y - c]], [2, 2], PA, { v: -0.06 }); } }
      for (let i = 0; i < 54; i++) { const f = BODEN[i % 4], x = f[0] * 32 + 6 + hashI(i, 1, 31) * ((f[1] - f[0]) * 32 + 20), y = f[2] * 32 + 14 + hashI(i, 2, 31) * 44, w = hashI(i, 3, 31) * 3; b.form(x - 6, y - 5, x + 7, y + 6, (p, q) => { const a = (p - x) * Math.cos(w) + (q - y) * Math.sin(w), c = (q - y) * Math.cos(w) - (p - x) * Math.sin(w); return Math.abs(a) < 4.6 && Math.abs(c) < 3 ? tonVon(PA, 0.5 + li(p, q) - (Math.abs(c) < 0.6 && Math.abs(a) < 3 ? 0.24 : 0), p, q, 0.4) : null; }); }
      return [b.bild()];
    },
    dinge() {
      const D = [], x0 = (x) => x * 32 + 16;
      // ein Regal je Boden, keines wie das andere
      stell(D, ding('ha_regal0', 42, 74, (b) => { b.schatten(21, 68, 19, 5); b.kiste(2, 6, 38, 9, 54, 3, SE, { v: 0.86, maser: 1, front: (x, y) => { if (x < 3 || x > 34 || y < 3) return tonVon(SE, 0.62, x, y, 0.4); const f = ((y - 3) / 13) | 0, l = y - 3 - f * 13, s = hashI(x >> 2, f, 4); if (l > 10) return SE[4]; return l > 2 + s * 4 && s < 0.9 ? tonVon(PA, 0.42 - (x & 3) * 0.08 + s * 0.3, x, y, 0.3) : SE[0]; } }); }), x0(3), 3, { dy: 2 });
      stell(D, ding('ha_regal1', 54, 66, (b) => { b.schatten(27, 60, 24, 5); b.kiste(3, 26, 48, 12, 24, 4, SE, { v: 0.8, maser: 1, front: (x, y) => x % 16 < 1.6 ? SE[0] : Math.hypot(x % 16 - 8, y - 12) < 2.4 ? ME[4] : null }); for (let i = 0; i < 6; i++) b.kiste(8 + (i % 3) * 12, 20 - (i > 2 ? 10 : 0) - (i % 3 === 1 ? 2 : 0), 11, 6, 9, 1, i % 2 ? RO : BL, { v: 0.76, u: 0.5 }); b.schlauch([[14, 9], [42, 5]], [3, 3], PA); }), x0(7), 8, { dy: 2 });
      stell(D, ding('ha_regal2', 48, 78, (b) => { b.schatten(24, 72, 21, 5); b.kiste(3, 4, 42, 8, 60, 2, SE, { v: 0.84, maser: 1, front: (x, y) => { if (x < 3 || x > 38) return null; const q = Math.floor((x - 3) / 9), f = Math.floor((y - 2) / 10), a = (x - 3) - q * 9 - 4.5, c = (y - 2) - f * 10 - 5, r = a * a + c * c; if (r < 14) return r < 3 ? SE[1] : tonVon(hashI(q, f, 8) > 0.7 ? BL : PA, 0.72 - (a + c) * 0.04, x, y, 0.3); return SE[0]; } }); }), x0(2), 13, { dy: 2 });
      stell(D, ding('ha_regal3', 46, 70, (b) => { b.schatten(23, 64, 21, 5); const c = new Blatt(40, 62); c.kiste(1, 2, 38, 8, 50, 2, SE, { v: 0.84, maser: 1, front: (x, y) => { if (x < 3 || x > 34 || y < 3) return null; const f = ((y - 3) / 15) | 0, l = y - 3 - f * 15, s = hashI((x / 5) | 0, f, 7); if (l > 12) return SE[4]; return l > 2 + s * 5 && s < 0.8 ? tonVon(s > 0.5 ? BL : s > 0.25 ? RO : PA, 0.6 - (x % 5) * 0.06, x, y, 0.3) : SE[0]; } }); const s = verzogen(c, (y) => (30 - y) / 11); b.form(0, 2, 46, 66, (x, y) => { const p = ((y - 2) * s.w + x - 2) * 4; return x > 1 && x < s.w + 2 && y - 2 < s.h && s.d[p + 3] ? [s.d[p], s.d[p + 1], s.d[p + 2]] : null; }); }), x0(7), 18, { dy: 2 });
      stell(D, ding('ha_korb', 44, 42, (b) => { b.schatten(22, 36, 19, 5); b.form(4, 10, 40, 38, (x, y) => { const t = (y - 14) / 23, w = 17 - t * 4, a = (x + 0.5 - 22) / w; if (Math.abs(a) > 1 || t < -0.1 || t > 1) return null; return tonVon(ME, 0.5 - a * 0.14 - t * 0.1 + (((x >> 2) + (y >> 2)) & 1 ? 0.13 : -0.08), x, y, 0.4); }); b.scheibe(22, 14, 18, 7, ME, 0.66); b.scheibe(22, 14, 15, 5, PA, 0.5, { rausch: 0.8 }); for (let i = 0; i < 14; i++) b.kugel(10 + hashI(i, 1, 5) * 24, 10 + hashI(i, 2, 5) * 5, 2.4, 2, i % 4 ? PA : RO, { v: 0.1 }); }), x0(5), 3, { dy: 2 });
      return D;
    },
    worte: (() => { const T = ['Eine Schublade mit der Aufschrift „Dinge, die mir auf der Zunge liegen“. Leer.', 'Unter „M“ steckt eine einzige Karte: „Mama. Siehe auch: Zuhause.“ Beides ist durchgestrichen. Mit Bleistift, nicht mit Tinte.', 'Auf jeder Karte steht ein Name, und hinter jedem Namen ein Häkchen. Du findest keinen einzigen ohne Häkchen.', 'Eine offene Lade. Darin liegt ein Butterbrot, ordentlich abgeheftet unter „B“.', '„Bitte leise schließen“ steht auf dem Schild. Die Lade quietscht trotzdem. Man merkt, dass sie das genießt.', 'Leere Karten, fein säuberlich nach dem Alphabet sortiert.'], A = {}; let n = 0; for (const [a, e, y] of BODEN) for (let x = a; x <= e; x++) A[x + ',' + (y - 1)] = T[(n++ * 5 + y) % 6]; for (const [x, , y] of LEITER) delete A[x + ',' + y]; for (const p of ['3,2', '5,2', '7,7', '9,7', '2,12', '7,17']) delete A[p]; return A; })(),
    stimmung(k, kx, ky) { schein(88 - kx / 2, 28 - ky / 2, 90, 60, '255,240,200', 0.22); for (let i = 0; i < 9; i++) { const t = (bildNr / (420 + i * 40) + hashI(i, 1, 8)) % 1, x = 40 + hashI(i, 2, 8) * 100 + Math.sin(t * 18 + i) * 9, y = 30 + t * 285, w = Math.abs(Math.sin(t * 40 + i)) * 4 + 1; ctx.fillStyle = 'rgba(250,240,208,' + (Math.min(1, (1 - t) * 5, t * 9) * 0.85).toFixed(2) + ')'; ctx.fillRect(Math.round(x - w / 2 - kx / 2), Math.round(y - ky / 2), Math.round(w), 2); } },
  });
}
// ---------- Das Rückgrat: ein Gang, der sich wie ein schlafendes Tier windet, dann der Grat im Freien über den Wolken ----------
{
  const GO = P3('#3c1e18', '#74441e', '#b07a34', '#dcac50', '#f6d480', '#fff4c8'), CR = P3('#6a5444', '#987c60', '#c4aa84', '#e2cea8', '#f6ecd0', '#fffdf2'), GR = P3('#24482c', '#3c6c38', '#5c9448', '#88b85c', '#bcdc88', '#ecf8c0'), TK = P3('#0c4450', '#187084', '#2ca4b0', '#64d4d0', '#b4f4e4', '#f4fffa'), HI = P3('#5880b8', '#7ca8d4', '#a4cce6', '#cce6f0', '#ecf6f4', '#ffffff'), TI = P3('#1c1218', '#3a1e22', '#5e3028', '#8c4c30', '#c88444', '#f4cc74'), GL = P3('#48140c', '#8c2c10', '#cc5c18', '#f49c34', '#fcd46c', '#fff6c0');
  const kristall = (n) => ding('rg_kristall' + n, 40, 44, (b) => { b.schatten(20, 38, 17, 5); for (const [x, h, s] of [[12, 22, -4], [28, 18, 5], [20, 34, 1]]) b.form(x - 8, 38 - h, x + 9, 40, (p, q) => { const t = (q - 38 + h) / h, m = x + s * (1 - t), w = Math.min(t * 9, 4.6); const a = p + 0.5 - m; return Math.abs(a) < w ? tonVon(n ? GR : TK, 0.76 - (a > 0 ? 0.24 : 0) - t * 0.16 + (Math.abs(a) < 0.8 ? 0.16 : 0), p, q, 0.3) : null; }); });
  const moos = (n) => ding('rg_moos' + n, 40, 30, (b) => { for (let i = 0; i < 9; i++) { const x = 4 + i * 4 + hashI(i, n, 2) * 2, h = 13 + hashI(i, n, 3) * 11; b.schlauch([[x, 29], [x + 1, 29 - h * 0.5], [x + (hashI(i, n, 4) - 0.5) * 9, 29 - h]], [2, 0.8], GR, { v: 0.1 }); if (hashI(i, n, 6) > 0.7) b.kugel(x + (hashI(i, n, 4) - 0.5) * 9, 29 - h, 2, 2, GO, { v: 0.2 }); } }, null);
  // ein Wirbel von oben: runde Scheibe mit zwei Fortsätzen
  const wirbel = (b, x, y, w, g, v) => b.form(x - g * 2, y - g * 2, x + g * 2, y + g * 2, (p, q) => { if (!b.M[q * b.w + p]) return null; const X = p + 0.5 - x, Y = (q + 0.5 - y) * 1.15, a = X * Math.cos(w) + Y * Math.sin(w), c = Y * Math.cos(w) - X * Math.sin(w), r = Math.hypot(a, c), f = Math.abs(a - Math.abs(c) * 0.22 + 2) < g * (0.44 - Math.abs(c) / g * 0.17) && Math.abs(c) < g * 1.9; if (r > g && !f) return null; const e = r < g ? g - r : 9, aus = r >= g ? 0.1 : 0; return tonVon(CR, v - aus + (e < 2 ? -0.24 : 0) - (X + Y) / g * 0.06 + (r < g * 0.4 ? -0.16 : r < g * 0.52 ? 0.12 : 0) + (rausch2(p, q, 6, 3) - 0.5) * 0.16, p, q, 0.5); });
  {
    const Li = licht([[232, 384, 120, 0.24], [150, 110, 80, 0.12], [420, 520, 90, 0.12], [410, 90, 60, 0.18]]);
    const BAHN = [[212, 666], [230, 600], [330, 575], [420, 560], [440, 500], [400, 440], [330, 400], [200, 330], [110, 280], [88, 200], [130, 124], [220, 112], [330, 112], [430, 100]];
    neu('rueckgrat1', {
      boden(k) {
        const F0 = raster(k, { grenze: 0.46, unruhe: 0.05 }), F = (x, y) => y > 670 ? x > 190 && x < 226 && y < 700 : F0(x, y), P = weg(BAHN, 46), b = raumMalen(k, {
          hoch: 40, dick: 0, drin: F,
          boden(x, y, d, ob) {
            if (y > 672) return tonVon(GR, 0.5 + (y % 7 < 2 ? -0.14 : 0) + (rausch2(x, y, 3, 2) - 0.5) * 0.2, x, y, 0.5); let v = 0.46 + Li(x, y) - (d < 18 ? (18 - d) * 0.014 : 0) - (ob < 12 ? 0.1 : 0);
            const px = Math.abs(x - 240), py = Math.abs(y - 384), q = Math.max(px - 80, py - 64); if (q < 11) { if (q > 8 || q < 1) v = q > 8 ? 0.8 : 0.3; else return tonVon(CR, 0.5 + Li(x, y) * 0.6 + (Math.abs(((x + y) % 14) - 7) < 1.2 ? -0.16 : 0), x, y, 0.5); const u = x % 32, w = y % 32; if (q < 1) { if (u < 2 || w < 2 || u > 29 || w > 29) return GO[0]; return tonVon(GO, 0.5 + Li(x, y) * 0.6 + (u < 4 || w < 4 ? 0.2 : u > 27 || w > 27 ? -0.18 : 0) + (rausch2(x, y, 6, 3) - 0.5) * 0.12, x, y, 0.4); } return tonVon(GO, v, x, y, 0.4); }
            return schuppe(x, y, 28, GO, v);
          },
          wand(x, y, h) { const q = ((x + h * 0.3) % 34 + 34) % 34; if (q < 13) return tonVon(CR, 0.62 + Li(x, y) * 0.4 - Math.abs(q - 5) * 0.045 - (h > 36 ? -0.12 : h < 6 ? 0.16 : 0) + (rausch2(x, y, 5, 4) - 0.5) * 0.12, x, y, 0.5); if (q < 17) return GO[0]; return tonVon(TI, 0.14 + h / 130 + (rausch2(x, y, 9, 5) - 0.5) * 0.3 + Li(x, y) * 0.5 + (rausch2(x, y, 5, 8) > 0.78 ? 0.3 : 0), x, y, 0.5); },
          aussen(x, y, d) { const n = (rausch2(x, y, 40, 5) - 0.5) * 16, f = d + n, r = Math.floor(f / 30), q = f / 30 - r, v = 0.5 - d / 210 - (q < 0.12 ? 0.22 : 0) + (q > 0.12 && q < 0.3 ? 0.1 : 0) - q * 0.12; if (v < 0.03) return null; return r % 3 === 1 ? tonVon(GR, v * 0.86 + (rausch2(x, y, 4, 6) - 0.5) * 0.26, x, y, 0.6) : schuppe(x + r * 7, y * 1.1, 20, GO, v - 0.06); },
        });
        for (const [x, y, w] of P) if (!(Math.abs(x - 240) < 112 && Math.abs(y - 384) < 92) && y < 664) wirbel(b, x, y, w, 15, 0.62 + Li(x, y) * 0.5);
        for (const [x, y, rx, ry] of [[70, 235, 34, 18], [420, 600, 38, 14], [150, 620, 30, 12], [350, 470, 26, 11]]) b.form(x - rx * 1.4, y - ry * 1.4, x + rx * 1.4, y + ry * 1.4, (p, q) => b.M[q * b.w + p] && ((p - x) / rx) ** 2 + ((q - y) / ry) ** 2 + (rausch2(p, q, 9, 7) - 0.5) * 1.3 < 0.9 ? tonVon(GR, 0.52 + (rausch2(p, q, 3, 8) - 0.5) * 0.44, p, q, 0.6) : null);
        return [b.bild()];
      },
      dinge(k) {
        const D = []; stell(D, ding('rg_tor', 44, 60, (b) => { b.kiste(2, 3, 40, 5, 50, 12, CR, { v: 0.84, front: (x, y) => { const a = (x - 20) / 13, c = (y - 24) / 22; if (y > 24 ? Math.abs(a) < 1 : a * a + c * c < 1) return tonVon(HI, 0.5 + y / 130, x, y, 0.4); return null; } }); b.kugel(22, 6, 5, 6, TK, { v: 0.2 }); }), 13 * 32 + 16, 2, { dy: -8, vor: -20 });
        stell(D, ding('rg_spruch', 44, 50, (b) => { b.schatten(22, 44, 19, 5); b.form(4, 4, 40, 46, (x, y) => { const a = (x + 0.5 - 22) / 17, c = (y - 22) / 19, r = Math.abs(a) ** 2.4 + Math.abs(c) ** 2.6; if (y > 22 ? Math.abs(a) > 1 - (y - 22) / 120 : r > 1) return null; const in1 = Math.abs(a) < 0.66 && y > 11 && y < 38; return tonVon(in1 ? CR : GO, 0.66 - a * 0.14 - c * 0.12 - (in1 && (y - 12) % 5 < 1.4 && Math.abs(a) < 0.56 && hashI(x >> 1, y, 3) > 0.25 ? 0.46 : 0), x, y, 0.4); }); }), 4 * 32 - 16 + 0, 19, { dy: 2 });
        for (const [x, y, n] of [[1, 5, 0], [15, 17, 0]]) if (k.z[y][x] !== '_') stell(D, kristall(n), x * 32 + 16, y);
        k.z.forEach((r, y) => r.forEach((c, x) => { if (c === 'K') stell(D, ding('rg_rippe' + (y & 1), 40, 66, (b) => { b.schatten(20, 60, 16, 4); b.schlauch([[4, 6], [20, 16], [27, 36], [18, 60]], [5, 3.6], CR, { v: 0.12 }); b.schlauch([[36, 4], [22, 20], [12, 38], [22, 60]], [5, 3.6], CR, { v: 0.02 }); b.schlauch([[14, 2], [10, 24], [26, 46]], [3, 2.4], GO, { v: 0.1 }); }), x * 32 + 16, y); }));
        return D;
      },
      leben(k, X, kx, ky, nr) {                      // zwanzig Schuppen, jede nur einmal: die betretenen klappen auf und leuchten
        return [{ y: -1, z() { for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) if (k.z[y][x] === ':') { const an = fl('tritt') || (W.tritt && W.tritt[x + ',' + y]); X.drawImage(ding('rg_platte' + (an ? 1 : 0), 32, 32, (b) => b.form(3, 3, 29, 29, (p, q) => { const a = (p + 0.5 - 16) / 12, c = (q + 0.5 - 14) / 14, r = a * a + (c > 0 ? c * c * 1.2 : c * c * 1.6); if (r > 1) return null; if (r > 0.8) return an ? GL[4] : GO[1]; if (r > 0.42 && r < 0.54) return an ? GL[5] : GO[2]; return tonVon(an ? GL : GO, (an ? 0.84 : 0.56) - c * 0.14 - a * 0.08, p, q, 0.4); }), null), x * 32 - kx, y * 32 - ky); } } }];
      },
      stimmung(k, kx, ky) { const a = 0.5 + 0.5 * Math.sin(bildNr / 55); schein(120 - kx / 2, 192 - ky / 2, 92, 70, '255,200,96', 0.12 + a * 0.08); schein(214 - kx / 2, 40 - ky / 2, 34, 34, '210,236,255', 0.24); for (let i = 0; i < 12; i++) { const t = (bildNr / 260 + hashI(i, 1, 3)) % 1, x = 60 + hashI(i, 2, 3) * 180 + Math.sin(t * 9 + i) * 6, y = 130 + hashI(i, 3, 3) * 180 - t * 34; ctx.fillStyle = 'rgba(255,232,150,' + (Math.sin(t * 3.14) * 0.7).toFixed(2) + ')'; ctx.fillRect(x - kx / 2, y - ky / 2, 1, 1); } },
    });
    // die alte Zeichnung der Platten gilt nur noch für die gerade Halle, die es nicht mehr gibt
    const alt = zeichneStimmung; zeichneStimmung = function (k, kx, ky, dunkel) { if (k.id !== 'rueckgrat1') return alt(k, kx, ky, dunkel); RAUM.rueckgrat1.stimmung(k, kx, ky); alt(Object.create(k, { tempel: { value: 0 }, id: { value: 'rueckgrat1_eigen' } }), kx, ky, dunkel); };
  }
  {
    const MITTE = [[10, 208], [80, 290], [170, 300], [270, 220], [370, 130], [450, 106], [530, 128], [610, 210], [690, 290], [780, 280], [860, 200], [880, 130]], FERN = P3('#7ca0cc', '#94b8dc', '#b4d4e8', '#d4eaf0', '#f0faf6', '#ffffff');
    neu('rueckgrat2', {
      boden(k) {
        const F = raster(k, { grenze: 0.44, unruhe: 0.07 }), WG = weichfeld(k, (c) => c === ',', 0.5), P = weg(MITTE, 62), b = raumMalen(k, {
          hoch: 0, tief: 46, dick: 0, drin: F,
          boden(x, y, d, ob) { const v = 0.6 - (d < 5 ? -0.12 : d < 16 ? (16 - d) * 0.012 : 0) - (x + y - 600) / 5200; if (d < 2) return GO[1]; const m = WG(x, y); if (m > 0.62) return tonVon(GR, v - 0.02 + (rausch2(x, y, 4, 9) - 0.5) * 0.36, x, y, 0.6); if (m > 0.54) return tonVon(GR, 0.24, x, y, 0.5); return schuppe(x + y * 0.24, y, 38, CR, v); },
          sockel(x, y, t) { return schuppe(x + y * 0.2, y * 1.25, 19, GO, 0.62 - t / 74); },      // die Flanke fällt ab
          aussen(x, y, d) {                          // Wolkenmeer. Unten am Bildrand liegt die Welt
            const q = y / 448, n = rausch2(x / 2.2, y, 34, 5) * 0.55 + rausch2(x / 1.8, y, 14, 6) * 0.3 + rausch2(x, y, 6, 7) * 0.15, w = n + q * 0.42 - 0.2; if (d < 14 && d > 1) { const s = 0.5 - d / 40; if (w < 0.42) return tonVon(HI, 0.24 + s * 0.2, x, y, 0.5); }
            if (w > 0.5) return tonVon(FERN, 0.5 + (w - 0.5) * 0.62 + (rausch2(x / 1.5, y, 9, 11) - 0.5) * 0.16 - (rausch2(x / 2.2, y - 5, 34, 5) * 0.55 + rausch2(x / 1.8, y - 5, 14, 6) * 0.3 + 0.07 - n) * -1.6, x, y, 0.5); return tonVon(HI, 0.16 + q * 0.4 + Math.max(0, w - 0.4), x, y, 0.6);
          },
        });
        P.forEach(([x, y, w], i) => wirbel(b, x, y, w, 15, 0.7));
        // Rippenbögen links und rechts des Weges: nach außen gebogen, unter dem Rand verschwunden
        return [b.bild()];
      },
      dinge(k) {
        const D = [], x0 = (x) => x * 32 + 16; let n = 0; k.z.forEach((r, y) => r.forEach((c, x) => { if (c === ',') stell(D, moos(n++ % 3), x0(x), y); }));
        const rippe = (s) => ding('rg_bogen' + s, 70, 118, (b) => { const m = (x) => s ? 70 - x : x; b.schlauch([[m(56), 114], [m(24), 92], [m(12), 52], [m(34), 8]], (t) => 7 - t * 4.6, CR, { v: 0.08 }); b.schlauch([[m(56), 114], [m(46), 109]], [9, 8], GO, { v: 0.05 }); b.schlauch([[m(17), 72], [m(12), 56]], [3, 2], GR, { v: 0.1 }); });
        // sie stehen neben dem Weg, nie davor
        for (const [x, y, s] of [[4, 6, 1], [7, 4, 0], [20, 4, 1], [17, 10, 0], [24, 5, 0], [10, 10, 1], [27, 10, 1]]) D.push({ x: x * 32 - 19, y: y * 32 - 2, t: y * 32 - 70, b: rippe(s), extra: true });
        stell(D, ding('rg_bank', 58, 44, (b) => { b.schatten(29, 38, 26, 5); for (const x of [12, 46]) b.kugel(x, 32, 7, 8, CR, { v: -0.1 }); b.kiste(3, 16, 52, 9, 6, 5, GO, { v: 0.84, maser: 1 }); b.kiste(3, 4, 52, 3, 12, 4, GO, { v: 0.9, u: 0.56 }); b.kiste(38, 14, 13, 8, 2, 1, TK, { v: 0.8 }); }), x0(14), 8, { dy: 2 });
        stell(D, ding('rg_tuer2', 48, 66, (b) => { b.kiste(2, 4, 44, 6, 52, 14, GO, { v: 0.86, front: (x, y) => { const a = (x - 22) / 14, c = (y - 26) / 22; if (y > 26 ? Math.abs(a) < 1 : a * a + c * c < 1) return tonVon(GL, 0.16 + y / 120, x, y, 0.4); return null; } }); for (const x of [12, 24, 36]) b.kugel(x, 7 - (x === 24 ? 2 : 0), 4, 5, TK, { v: 0.1 }); }), x0(26), 4, { dy: -10, vor: -20 });
        stell(D, ding('rg_loch', 42, 50, (b) => { b.kiste(2, 4, 38, 5, 38, 14, CR, { v: 0.8, front: (x, y) => { const a = (x - 19) / 12, c = (y - 20) / 16; if (y > 20 ? Math.abs(a) < 1 : a * a + c * c < 1) return tonVon(GO, 0.06 + y / 260, x, y, 0.4); return null; } }); }), x0(1) + 2, 6, { dy: -10, vor: -20 });
        return D;
      },
      leben(k, X, kx, ky, nr) { return [0, 1, 2].map(i => ({ y: -1, z() { const x = ((nr * (0.12 + i * 0.05) + i * 340) % 1140) - 120, y = [40, 352, 210][i]; X.globalAlpha = 0.5; X.drawImage(ding('rg_wolke' + i, 120, 40, (b) => { for (let j = 0; j < 6; j++) b.kugel(20 + j * 16, 24 - Math.sin(j / 5 * 3.14) * 8, 19, 11 + (j * i) % 4, FERN, { v: 0.36, rausch: 0.05 }); }, null), Math.round(x - kx), y - ky); X.globalAlpha = 1; } })); },
      worte: { '14,8': ['Eine Bank mit Aussicht. Auf der Lehne steht: „Hier saßen Stufa und Podest. Neun Jahre lang, abwechselnd.“', 'Das Gästebuch liegt daneben. Letzter Eintrag: „Wolken.“'] },
      stimmung(k, kx, ky) { schein(232 - kx / 2, 20 - ky / 2, 170, 90, '255,246,206', 0.24 + 0.03 * Math.sin(bildNr / 90)); for (let i = 0; i < 9; i++) { const t = (bildNr / 190 + hashI(i, 1, 5)) % 1, x = t * 500 - 18, y = 20 + hashI(i, 2, 5) * 190 + Math.sin(t * 12 + i) * 7; ctx.fillStyle = 'rgba(255,255,255,' + (Math.sin(t * 3.14) * 0.55).toFixed(2) + ')'; ctx.fillRect(x - kx / 2, y - ky / 2, 5, 1); } },
    });
  }
}
// ---------- Unter dem Bett: hier hängt die Garderobe des Riesen, und man ist so klein wie eine Wollmaus ----------
{
  const VI = P3('#1a1434', '#2e2458', '#4a3c84', '#7460ac', '#a48ed0', '#dccef4'), HO = P3('#1e1028', '#3a2040', '#5e3858', '#8a5872', '#bc8890', '#ecc8c0'), RO = P3('#3c1238', '#6c2454', '#a43c70', '#d86c8c', '#f8aca8', '#ffe4d8'), GE = P3('#5c3c1c', '#9c6c2c', '#dca844', '#f8d878', '#fff0b4', '#fffdea'), WE = P3('#5c6090', '#8c90bc', '#bcc0dc', '#e2e4f4', '#f8f8ff', '#ffffff'), DE = P3('#141c50', '#24347c', '#3c54a8', '#6480d0', '#9cb4f0', '#e0ecff'), GR = P3('#143830', '#24604c', '#3c8c68', '#6cb888', '#a8e0ac', '#e4fcd4'), FL = P3('#34305c', '#565088', '#7c78b0', '#a8a4d0', '#d4d0ec', '#f6f4ff');
  {
    const Li = licht([[336, 330, 90, 0.34], [600, 130, 60, 0.2], [90, 210, 90, 0.08]]);
    neu('schlaf1', {
      boden(k) {
        const F0 = raster(k, { grenze: 0.46, unruhe: 0.03 }), F = (x, y) => y > 414 ? x > 318 && x < 354 && y < 444 : F0(x, y), b = raumMalen(k, {
          hoch: 90, dick: 10, drin: F,
          boden(x, y, d, ob) {
            if (y > 415) return tonVon(GE, 0.56 + (y % 8 < 2 ? -0.16 : 0), x, y, 0.4); const v = 0.36 + Li(x, y) - (d < 12 ? (12 - d) * 0.014 : 0) - (ob < 30 ? (30 - ob) * 0.007 : 0);
            // Teppichzunge: sie kommt von draußen herein und rollt sich im Raum auf
            const a = x - 336, r = Math.hypot(a / 1.35, y - 236), br = 84 + Math.sin(y / 22) * 3; if (r < 66 || (y > 236 && Math.abs(a) < br)) { const e = y > 236 ? Math.min(br - Math.abs(a), 99) : 99, q = Math.min(e, r > 66 ? 99 : (66 - r) * 1.3), kr = y < 292 ? r / 13 : Math.abs(a) / 13; const e2 = y > 236 && r > 66 ? e : r < 66 && y <= 236 ? q : 99; if (e2 < 5) return tonVon(GE, ((x + y) % 5 < 2 ? 0.44 : 0.7) + Li(x, y) * 0.3, x, y, 0.4); return tonVon(RO, v + 0.08 + (Math.abs((kr % 2) - 1) < 0.26 ? 0.2 : 0) + (rausch2(x, y, 3, 3) - 0.5) * 0.24, x, y, 0.6); }
            return dielen(y + 500, x, 52, 7, HO, v, x, y);
          },
          wand(x, y, h) {                            // Der Bettsaum: Stoff in Falten mit Fransen, dahinter ist es dunkel
            if (y > 200) return h < 12 ? tonVon(HO, 0.6 - h / 40, x, y, 0.4) : tonVon(HO, 0.3 + (rausch2(x / 7, y, 3, 4) - 0.5) * 0.24, x, y, 0.5); const s = 34 + Math.abs(Math.sin(x / 26)) * 12; if (y < s) { const fa = Math.sin(x / 5.2 + Math.sin(x / 19) * 2); if (y > s - 9) return (x + (y >> 3)) % 4 < 3 ? tonVon(GE, 0.62 + fa * 0.12 - (y - s + 9) * 0.02, x, y, 0.4) : VI[0]; return tonVon(DE, 0.48 + fa * 0.15 - y / 190 + (Math.hypot((x % 44) - 22, (y % 30) - 14) < 3 ? 0.4 : 0), x, y, 0.5); }
            const la = h % 46; if (h > 10 && Math.abs(y - 62) < 4) return tonVon(HO, 0.7 - (y - 58) * 0.05, x, y, 0.4);      // Kleiderstange
            return tonVon(VI, 0.13 + (rausch2(x, y, 18, 4) - 0.5) * 0.14 + (h < 10 ? 0.1 : 0) + (la < 1 ? 0 : 0) + Li(x, y) * 0.3, x, y, 0.6);
          },
          rand(x, y, d) { return tonVon(HO, 0.5 - d * 0.03 + (d < 3 ? 0.16 : 0), x, y, 0.4); },
          aussen(x, y, d) { if (hashI(x >> 1, y >> 1, 14) > 0.9985) return GE[4]; const v = 0.24 - d / 320 + (rausch2(x, y, 28, 5) - 0.5) * 0.18; return v < 0.03 ? null : tonVon(VI, v, x, y, 0.7); },
        });
        // an der Stange: was ein Riese nachts so trägt
        const mantel = (x, w, u, P, n) => b.form(x - w, 60, x + w, u + 4, (p, q) => { const t = (q - 62) / (u - 62), br = w * (0.34 + t * 0.62), a = (p + 0.5 - x) / br; if (q < 62 || Math.abs(a) > 1 || q > u - Math.abs(Math.sin(p / 7)) * 4) return null; if (Math.abs(a) < 0.03 + t * 0.02) return P[0]; const m = n === 1 ? (p % 14 < 3 ? 0.14 : 0) : n === 2 ? (Math.hypot(p % 18 - 9, q % 16 - 8) < 3 ? 0.26 : 0) : 0; return tonVon(P, 0.54 - a * 0.14 - t * 0.12 + Math.sin(a * 9) * 0.07 + m + (t > 0.9 ? 0.16 : 0), p, q, 0.5); });
        const muetze = (x, y, P, s) => { b.schlauch([[x, y], [x + s * 12, y + 16], [x + s * 22, y + 34]], [11, 2], P, { v: 0.04, ringe: 26 }); b.schlauch([[x - 13, y], [x + 13, y]], [5, 5], WE, { v: 0.1 }); b.kugel(x + s * 23, y + 38, 5, 5, WE, { v: 0.16 }); };
        mantel(178, 40, 98, RO, 1); mantel(296, 26, 100, GR, 2); mantel(400, 44, 97, DE, 2); mantel(478, 24, 99, VI, 1); muetze(120, 66, DE, 1); muetze(236, 66, GE, 1); muetze(346, 66, RO, -1); muetze(532, 66, GR, -1);
        return [b.bild()];
      },
      dinge(k) {
        const D = [], x0 = (x) => x * 32 + 16; let n = 0;
        const fluse = (s) => ding('s1_fluse' + s, 38, 26, (b) => { for (let i = 0; i < 7; i++) b.kugel(6 + hashI(i, s, 2) * 26, 25 - hashI(i, s, 3) * 13, 6 + hashI(i, s, 4) * 4, 5 + hashI(i, s, 5) * 3, FL, { v: 0.02 + hashI(i, s, 6) * 0.14, rau: 0.9, rausch: 0.4 }); }, null);
        k.z.forEach((r, y) => r.forEach((c, x) => { if (c === ',') stell(D, fluse(n++ % 4), x0(x), y); }));
        // Bettpfosten: gedrechselt, so dick wie ein Turm
        const pfosten = (key, tuer) => ding('s1_pfosten' + key, 62, 150, (b) => { b.schatten(31, 142, 29, 7); b.form(0, 0, 62, 148, (x, y) => { const t = y / 148, w = 20 + Math.sin(t * 19) * 5 + (t > 0.86 ? 6 : 0) + (t < 0.1 ? 4 : 0), a = (x + 0.5 - 31) / w; if (Math.abs(a) > 1 || y > 140 + Math.sqrt(1 - a * a) * 6) return null; if (tuer && Math.abs(x - 31) < 13 && y > 96 && ((x - 31) / 13) ** 2 + Math.min(0, (y - 110) / 14) ** 2 < 1) return Math.abs(x - 31) > 10 || y < 100 ? GE[3] : tonVon(GE, 0.5 + (y - 96) / 130, x, y, 0.4); return tonVon(HO, 0.56 - a * 0.26 - (1 - Math.sqrt(1 - a * a)) * 0.2 + Math.cos(t * 19) * 0.12 + (rausch2(x, y / 4, 4, 3) - 0.5) * 0.14, x, y, 0.5); }); });
        stell(D, pfosten('l'), x0(2), 3, { dy: 0 }); stell(D, pfosten('r'), x0(19) - 14, 3, { dy: 0 }); stell(D, pfosten('v'), x0(4), 8, { dy: 0 }); stell(D, pfosten('w'), x0(16), 8, { dy: 0 });
        stell(D, ding('s1_tuer', 42, 62, (b) => { b.kiste(3, 3, 36, 4, 52, 12, GE, { v: 0.8, front: (x, y) => { const a = (x - 18) / 13, c = (y - 22) / 19; if (y > 22 ? Math.abs(a) < 1 : a * a + c * c < 1) return Math.hypot(x - 26, y - 34) < 2 ? GE[4] : tonVon(RO, 0.5 + (Math.abs(a) > 0.8 ? 0.2 : 0) - y / 300, x, y, 0.4); return null; } }); }), x0(17) - 10, 3, { dy: -14, vor: -24 });
        // Knöpfe und eine Garnrolle, vom Hemd eines Riesen
        const knopf = (s, P) => ding('s1_knopf' + s, 42, 40, (b) => { b.schatten(21, 34, 18, 5); b.form(4, 2, 38, 38, (x, y) => { const a = (x + 0.5 - 21) / 16, c = (y - 19) / 17, r = a * a + c * c; if (r > 1) return null; for (const [u, v] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) if (Math.hypot(x - 21 - u, y - 19 - v) < 2.2) return P[0]; return tonVon(P, 0.56 - a * 0.14 - c * 0.18 + (r > 0.7 ? 0.14 : r > 0.62 ? -0.2 : 0), x, y, 0.4); }); });
        const rolle = ding('s1_rolle', 42, 48, (b) => { b.schatten(21, 42, 19, 5); b.kiste(3, 31, 36, 8, 5, 4, HO, { v: 0.9 }); b.kiste(8, 12, 26, 6, 20, 4, RO, { front: (x, y) => tonVon(RO, 0.56 - Math.abs(x - 10) * 0.016 + (y % 3 === 0 ? -0.16 : 0), x, y, 0.4) }); b.kiste(3, 4, 36, 9, 5, 4, HO, { v: 0.9 }); b.schlauch([[32, 26], [40, 32], [36, 44]], [1, 1], RO); });
        stell(D, rolle, x0(7), 3, { dy: 2 }); stell(D, knopf(0, GE), x0(9), 3, { dy: 0 }); stell(D, knopf(1, DE), x0(8), 7, { dy: 0 });
        stell(D, ding('s1_pantoffel', 82, 62, (b) => { b.schatten(41, 54, 39, 7); b.kugel(44, 42, 36, 13, RO, { v: -0.1 }); b.kugel(48, 38, 31, 9, HO, { v: -0.24 }); b.form(4, 6, 50, 54, (x, y) => { const a = (x + 0.5 - 28) / 25, c = (y - 34) / 21; return a * a + c * c < 1 && x < 46 - (y - 14) * 0.12 ? tonVon(RO, 0.62 - a * 0.16 - c * 0.24 + (x > 41 ? 0.16 : 0) + (rausch2(x, y, 3, 3) - 0.5) * 0.18, x, y, 0.5) : null; }); b.kugel(24, 15, 10, 9, WE, { v: 0.08, rau: 0.5 }); b.kugel(18, 11, 5, 3, GR, { v: 0.1 }); }), x0(8), 12, { dy: 4 });
        stell(D, ding('s1_schild', 40, 48, (b) => { b.schatten(20, 42, 13, 4); b.schlauch([[20, 24], [20, 44]], [2.6, 3], HO, { v: 0.2 }); b.kiste(3, 6, 34, 3, 20, 4, GE, { v: 0.9, u: 0.66, front: (x, y) => y > 4 && y < 17 && y % 4 < 1.4 && x > 5 && x < 28 ? HO[1] : null }); }), x0(13), 8, { dy: 2 });
        return D;
      },
      stimmung(k, kx, ky) { schein(168 - kx / 2, 184 - ky / 2, 92, 60, '255,206,150', 0.2 + 0.03 * Math.sin(bildNr / 60)); schein(280 - kx / 2, 58 - ky / 2, 44, 40, '255,220,140', 0.24); for (let i = 0; i < 14; i++) { const t = (bildNr / 420 + hashI(i, 1, 6)) % 1, x = 20 + hashI(i, 2, 6) * 300 + Math.sin(t * 14 + i) * 8, y = 50 + hashI(i, 3, 6) * 150 - t * 20; ctx.fillStyle = 'rgba(220,214,250,' + (Math.sin(t * 3.14) * 0.55).toFixed(2) + ')'; ctx.fillRect(x - kx / 2, y - ky / 2, 1, 1); } },
      worte: {
        '2,3': 'Ein Bettpfosten. Er ist dicker als der Glockenturm von Altried. Er knarrt auch schöner.', '19,3': 'Ein Bettpfosten. Auf Kniehöhe hat jemand mit Kreide gemessen, wie groß die Kleinen geworden sind. Der letzte Strich ist sehr alt.',
        '4,8': 'Unten am Pfosten sitzt ein Filzgleiter. Damit niemand aufwacht, wenn sich das Bett dreht.', '16,8': 'Am Pfosten klebt ein Kaugummi, so groß wie ein Schaf. Vierzig Jahre Pfefferminz.',
        '7,3': 'Eine Garnrolle. Mit dem Faden daran könnte man ein Schiff festmachen. Oder einen Traum.', '9,3': 'Ein Knopf vom Schlafanzug. Vier Löcher. Durch eins passt du mit dem Kopf. Nur mit dem Kopf.', '8,7': 'Noch ein Knopf. Er passt zu keinem Schlafanzug hier. Irgendwo friert ein anderer Riese.',
      },
    });
  }
  // ---------- Der Türenflur: ein Regenbogen aus Dielen über dem Sternenhimmel. Drei krumme Türen, eine davon ist wahr ----------
  {
    const CX = 432, CY = 432, REG = [P3('#3c1440', '#6c2860', '#a04880', '#d078a0', '#f4b4c4', '#ffe8ec'), P3('#4c2410', '#8c4c1c', '#c88434', '#f0b85c', '#fce4a0', '#fffae0'), P3('#143c34', '#246854', '#409474', '#74c098', '#b4e8bc', '#ecfee4'), P3('#141c58', '#28388c', '#4460bc', '#7090e0', '#a8c8f8', '#e8f4ff')];
    const rr = (x, y) => Math.hypot(x - CX, y < CY ? (y - CY) * 1.09 : 0), ww = (x, y) => Math.atan2((CY - y) * 1.09, x - CX), LAMPE = [[290, 124], [574, 124], [106, 300]], Li = licht(LAMPE.map(([x, y]) => [x, y + 40, 60, 0.26]).concat([[690, 340, 70, 0.14]]));
    neu('schlaf2', {
      boden(k) {
        const b = raumMalen(k, {
          hoch: 58, dick: 7, drin: (x, y) => { if (y > 446) return false; const a = (x - CX) / 406, c = (y - 445) / 374, e = (x - CX) / 232, g = (y - 445) / 200; return a * a + c * c < 1 && e * e + g * g > 1 && Math.abs(x - CX) < 402; },
          boden(x, y, d, ob) {
            const r = rr(x, y), w = ww(x, y), v = 0.4 + Li(x, y) - (d < 9 ? (9 - d) * 0.014 : 0) - (ob < 12 ? 0.08 : 0), l = klemm((r - 268) / 52, 0, 2.999); if (r > 268 && r < 372) { const n = ((r - 268) / 26) | 0, q = (r - 268) % 26; return tonVon(REG[n], v + 0.08 + (q < 2 ? 0.24 : q > 24 ? -0.14 : 0) + (rausch2(x, y, 3, 4) - 0.5) * 0.24 + (((w * 21 + n * 0.5) % 1 + 1) % 1 < 0.1 && q > 7 && q < 19 ? 0.3 : 0), x, y, 0.6); }
            return dielen(w * 340 + 900, r, 23, 9, HO, v, x, y);
          },
          wand(x, y, h) { const w = ww(x, y + h) * 340 + 900, s = ((w % 30) + 30) % 30; if (h < 7) return tonVon(HO, 0.62 - h * 0.03, x, y, 0.4); if (h > 54) return tonVon(GE, 0.6, x, y, 0.4); const m = Math.hypot(s - 15, ((h + ((w / 30) & 1) * 9) % 19) - 9); return tonVon(s < 15 ? VI : DE, 0.4 + Li(x, y + h) * 0.7 - h / 420 + (m < 3 ? 0.36 : 0) + (rausch2(x, y, 4, 3) - 0.5) * 0.12, x, y, 0.5); },
          rand(x, y, d) { return tonVon(GE, 0.62 - d * 0.07, x, y, 0.4); },
          aussen(x, y, d) {                          // unter dem Bogen ist nichts. Nur Nacht, und die hat einen Mond
            const mx = x - 432, my = y - 356, mo = Math.hypot(mx, my), si = Math.hypot(mx - 26, my + 12); if (mo < 62 && si > 54) { if (Math.hypot(mx + 34, my + 4) < 3 || (Math.abs(mx + 30) < 6 && Math.abs(my - 14 + Math.abs(mx + 30) * 0.4) < 1.6)) return GE[1]; return tonVon(GE, 0.72 - mx / 190 - my / 260 + (rausch2(x, y, 9, 5) - 0.5) * 0.18, x, y, 0.5); } const st = hashI(x >> 1, y >> 1, 15); if (st > 0.9965) return st > 0.9985 ? GE[4] : WE[3];
            const ne = rausch2(x, y, 60, 5) * 0.6 + rausch2(x, y, 22, 6) * 0.4; return tonVon(DE, 0.06 + Math.max(0, ne - 0.4) * 0.8 + 0.16 / (1 + mo * mo / 9000) + (d < 14 ? (14 - d) * 0.006 : 0), x, y, 0.8);
          },
        });
        return [b.bild()];
      },
      dinge(k) {
        const D = [], x0 = (x) => x * 32 + 16; let n = 0;
        // drei Türen, jede anders krumm. An der Form sieht man noch nicht, welche die Wahrheit sagt
        const tuer = (i) => ding('s2_tuer' + i, 72, 92, (b) => { const P = [REG[0], REG[2], REG[3]][i], c = new Blatt(46, 88); c.form(0, 0, 46, 88, (x, y) => { const a = (x + 0.5 - 23) / 21, o = [16 - (1 - a * a) * 12, 4 + Math.abs(a) * 14, 5 + (a + 1) * 6][i], q = Math.min(21 - Math.abs(x + 0.5 - 23), y - o); if (q < 0 || y > 84) return null; if (q < 4 || y > 80) return tonVon(GE, 0.62 - a * 0.14 - (q > 3 ? 0.24 : 0), x, y, 0.4); const br = Math.floor((x - 4) / 9.5); return tonVon(P, 0.5 - a * 0.1 - y / 400 + ((x - 4) % 9.5 < 1 ? -0.18 : 0) + (hashI(br, 3, i) - 0.5) * 0.1 + (rausch2(x, y / 5, 3, 4) - 0.5) * 0.16, x, y, 0.5); });
          c.kiste(13, 26, 20, 2, 13, 1, GE, { v: 0.9, u: 0.7, front: (x, y) => y > 3 && y < 11 && y % 3 === 0 && x > 2 && x < 17 ? HO[1] : null }); c.kugel(35, 52, 3, 3, GE, { v: 0.3 }); if (i === 0) c.form(17, 12, 29, 24, (x, y) => Math.hypot(x - 23, y - 18) < 5 ? (Math.hypot(x - 25, y - 17) < 4 ? null : GE[4]) : null); if (i === 1) for (const [x, y] of [[18, 20], [28, 20]]) c.kugel(x, y, 2.4, 2.4, GE, { v: 0.3 }); if (i === 2) c.schlauch([[14, 20], [20, 17], [26, 21], [32, 18]], [1.6, 1.6], GE, { v: 0.2 });
          const s = verzogen(c, [(y) => Math.sin(y / 17) * 6, (y) => (88 - y) / 7, (y) => Math.sin(y / 30 + 1.4) * 9][i]); const dx = (72 - s.w) >> 1; b.form(0, 0, 72, 92, (x, y) => { const p = (y * s.w + x - dx) * 4; return x >= dx && x < dx + s.w && y < s.h && s.d[p + 3] ? [s.d[p], s.d[p + 1], s.d[p + 2]] : null; }); });
        stell(D, tuer(0), x0(6), 5, { dy: -8 }); stell(D, tuer(1), x0(13), 2, { dy: -4 }); stell(D, tuer(2), x0(20), 5, { dy: -8 });
        k.z.forEach((r, y) => r.forEach((c, x) => { if (c === ',') stell(D, ding('s2_wolle' + n % 3, 36, 24, (b) => { const s = n % 3; for (let i = 0; i < 6; i++) b.kugel(6 + hashI(i, s, 12) * 24, 22 - hashI(i, s, 13) * 9, 6, 5, FL, { v: hashI(i, s, 4) * 0.16, rau: 0.8, rausch: 0.4 }); }, null), x0(x), y), n++; if (c === 'K') stell(D, ding('s2_vorhang' + (x & 1), 34, 88, (b) => { b.schatten(17, 82, 16, 4); b.form(1, 4, 33, 84, (p, q) => { const f = Math.sin((p + (x & 1) * 3) / 3.1), u = 80 + f * 2; if (q > u) return null; if (q < 9) return tonVon(GE, 0.66 - (q - 4) * 0.06, p, q, 0.4); return tonVon(RO, 0.46 + f * 0.2 - q / 520 + (q > u - 5 ? 0.3 : 0) + (Math.hypot(p % 17 - 8, q % 24 - 12) < 2 ? 0.36 : 0), p, q, 0.5); }); }), x0(x), y, { dy: 4 }); }));
        const rahmen = (i) => ding('s2_bild' + i, 60, 58, (b) => { b.schatten(30, 53, 24, 4); for (const x of [14, 46]) b.schlauch([[30, 8], [x, 55]], [2, 2], HO, { v: 0.1 }); b.kiste(3, 5, 54, 3, 39, 4, GE, { v: 0.86, u: 0.6, front: (x, y) => { if (x < 5 || x > 48 || y < 5 || y > 34) return null; if (i === 0) { const f = Math.hypot((x - 27) / 6, (y - 23) / 8); if (f < 1) return GE[f < 0.5 ? 5 : 3]; for (const [a, P] of [[11, DE], [18, GR], [36, VI], [43, RO]]) { if (Math.hypot(x - a, y - 19) < 3) return WE[3]; if (Math.abs(x - a) < 4 && y > 21 && y < 29) return P[3]; } if (Math.abs(x - 27) < 4 && y > 8 && y < 11) return RO[3]; if (Math.abs(x - 27) < 3 && y > 10 && y < 14) return WE[3]; return y > 28 ? GR[1] : DE[(x + y * 3) % 17 === 0 ? 4 : 0]; } for (const [a, P] of [[13, GR], [27, RO], [41, DE]]) { const d = ((x - a) / 7) ** 2 + ((y - 24) / 6) ** 2; if (d < 1) return y > 24 ? WE[3 - ((x + y) % 5 === 0)] : Math.abs(Math.abs(x - a) - 2) < 1 && y === 21 ? P[0] : P[3]; if (Math.abs(x - a - 5) < 1.4 && y > 13 && y < 18) return GE[4]; } return y > 28 ? HO[2] : DE[y < 14 && (x * 7 + y * 5) % 23 === 0 ? 5 : 1]; } }); });
        stell(D, rahmen(0), x0(19), 9, { dy: 2 }); stell(D, rahmen(1), x0(24), 10, { dy: 2 });
        const tor = (key, P) => ding('s2_ausgang' + key, 44, 44, (b) => { b.kiste(3, 3, 38, 34, 4, 10, HO, { v: 0.86, oben: (x, y) => { const a = (x - 18.5) / 15, c = (y - 16.5) / 13; return a * a + c * c < 1 ? tonVon(P, 0.3 + y / 60 + (y % 7 < 2 ? 0.16 : 0), x, y, 0.4) : null; } }); });
        stell(D, tor('zurueck', RO), x0(3), 13, { dy: 6, vor: -28 }); stell(D, tor('weiter', DE), x0(23), 13, { dy: 6, vor: -28 });
        for (const [i, [x, y]] of [[0, [9, 3]], [1, [17, 3]]].entries()) { const L = ding('s2_lampe', 30, 70, (b) => { b.schatten(15, 65, 9, 3); b.schlauch([[15, 64], [13, 40], [17, 20]], [2, 1.6], GE, { v: 0.1 }); b.form(3, 2, 27, 24, (x, y) => { const t = (y - 3) / 19, w = 5 + t * 7; return Math.abs(x + 0.5 - 15) < w && t > 0 && t < 1 ? tonVon(GE, 0.9 - Math.abs(x - 13) * 0.02 - (t > 0.86 ? 0.3 : 0), x, y, 0.4) : null; }); }); stell(D, L, x0(x) + (i ? 6 : -6), y, { vor: -26, dy: -22 }); }
        return D;
      },
      stimmung(k, kx, ky) { for (const [x, y] of [[144, 62], [288, 62]]) schein(x + (x < 200 ? 0 : 0) - kx / 2, y + 8 - ky / 2, 50, 42, '255,216,130', 0.24 + 0.02 * Math.sin(bildNr / 40 + x)); schein(206 - kx / 2, 178 - ky / 2, 60, 60, '255,232,160', 0.16); for (let i = 0; i < 16; i++) { const x = hashI(i, 1, 9) * 432, y = hashI(i, 2, 9) * 240, a = Math.sin(bildNr / 30 + i * 2); if (a < 0.4 || W.karte.z[(y / 16) | 0]?.[(x / 16) | 0] !== '|') continue; ctx.fillStyle = 'rgba(255,250,210,' + (a * 0.8).toFixed(2) + ')'; ctx.fillRect(x - kx / 2, y - ky / 2, 1, 1); ctx.fillRect(x - 1 - kx / 2, y - ky / 2, 3, 0.5); ctx.fillRect(x - kx / 2, y - 1 - ky / 2, 0.5, 3); } if (fl('traum')) schein(326 - kx / 2, 92 - ky / 2, 40, 50, '255,190,150', 0.4); },
    });
    // Türen und Bilder stehen woanders, die Fragen dahinter sind dieselben. Unbekannte Plätze gehen unverändert weiter
    const tuerAlt = EREIGNIS.traumtuer, TX = { '6,5': 2, '13,2': 8, '20,5': 14 }; EREIGNIS.traumtuer = function (x, y, ...r) { const n = W.karte && W.karte.id === 'schlaf2' ? TX[x + ',' + y] : undefined; return n === undefined ? tuerAlt.call(this, x, y, ...r) : tuerAlt.call(this, n, 4, ...r); };
    const bildAlt = EREIGNIS.traumbild; EREIGNIS.traumbild = function (x, y, ...r) { if (!W.karte || W.karte.id !== 'schlaf2' || (x !== 19 && x !== 24)) return bildAlt.call(this, x, y, ...r); const m = W.s.x; W.s.x = x === 19 ? 7 : 11; const p = bildAlt.call(this, x, y, ...r); W.s.x = m; return p; };
  }
}
// ---------- Glockenturm im Moor: oben ein Steinring um den Schacht, in dem das Seil hängt. Darunter die Kammer der vier Glocken ----------
{
  const ST = P3('#2a2620', '#4c463a', '#716a56', '#989074', '#c0b894', '#ecE6c4'.toLowerCase()), MO = P3('#1c3820', '#345828', '#588038', '#84a84c', '#b8d078', '#ecf4b8'), WA = P3('#04101c', '#08222e', '#0e3c48', '#1c6468', '#5ca89c', '#d4f4e0'), BR = P3('#2c2820', '#4a4830', '#6c7044', '#9aa060', '#ccd08c', '#f4f4c8'), GE = P3('#4c3010', '#8c5c1c', '#c89434', '#f0c85c', '#fceca4', '#fffde4'), BA = P3('#38200c', '#643c18', '#946030', '#c08c50', '#e4bc80', '#fae8c0'), BLAU = P3('#0c1828', '#183044', '#285060', '#447c84', '#80b4ac', '#d0ece0');
  {
    const CX = 304, CY = 304, LICHT = [[304, 58], [178, 110], [430, 110]], Li = licht([[304, 130, 70, 0.2], [170, 190, 60, 0.14], [440, 190, 60, 0.14], [96, 500, 50, 0.16]]);
    const rr = (x, y) => Math.hypot(x - CX, (y - CY) * 1.02), tt = (x, y) => Math.hypot(x - 88, y - 506);
    neu('turm1', {
      boden(k) {
        const b = raumMalen(k, {
          hoch: 58, dick: 22, drin: (x, y) => rr(x, y) < 252 || tt(x, y) < 62 || (x > 284 && x < 324 && y > 520 && y < 598),
          boden(x, y, d, ob) {
            if (y > 572 && x > 270) return tonVon(GE, 0.4 + (y % 8 < 2 ? -0.14 : 0) + (rausch2(x, y, 3, 2) - 0.5) * 0.2, x, y, 0.5); const r = rr(x, y), w = Math.atan2(y - CY, x - CX);
            if (r < 104) {                            // Der Schacht: Ringe aus Mauerwerk, immer dunkler, ganz unten steht Wasser
              if (r > 97) return tonVon(ST, 0.92 - (y - CY) / 420, x, y, 0.4); const t = (r + (CY - y) * -0.16) / 97, tief = (y - CY + 60) / 160; const rw = Math.hypot(x - CX, y - CY - 16); if (rw < 62) { const q = rausch2(x / 2, y, 8, 9), z = Math.abs(rw - 26) < 1.6 || Math.abs(rw - 43) < 1.2; return tonVon(WA, 0.2 + (q - 0.5) * 0.2 + (z ? 0.22 : 0) + 0.34 / (1 + ((x - CX + 14) ** 2 + (y - CY - 4) ** 2) / 260), x, y, 0.6); }
              const la = Math.floor((r + (y - CY) * 0.16 * -1) / 9), f = ((w * 9 + (la & 1) * 0.5) % 1 + 1) % 1; return tonVon(ST, 0.1 + klemm(t - 0.6, 0, 0.5) * 0.7 - (y < CY ? 0.0 : -0.06) - (((r - (y - CY) * 0.16) % 9 + 9) % 9 < 1.4 || f < 0.06 ? 0.12 : 0) + (rausch2(x, y, 12, 4) > 0.7 ? 0.05 : 0), x, y, 0.5);
            }
            let v = 0.44 + Li(x, y) - (d < 14 ? (14 - d) * 0.014 : 0) - (ob < 16 && y < 200 ? 0.08 : 0) - (r < 116 ? (116 - r) * 0.012 : 0); const T = tt(x, y); if (T < 62 && r > 246) { const f = ((Math.atan2(y - 506, x - 88) * 1.9) % 1 + 1) % 1; return tonVon(ST, v + 0.02 - (f < 0.06 || Math.abs(T - 30) < 1 ? 0.14 : 0) + (rausch2(x, y, 5, 3) - 0.5) * 0.16, x, y, 0.5); }
            const m = rausch2(x, y, 28, 11) + (rausch2(x, y, 5, 12) - 0.5) * 0.3; if (m > 0.77 && r > 122) return tonVon(MO, v + (rausch2(x, y, 3, 13) - 0.5) * 0.44, x, y, 0.6);
            const ri = Math.floor((r - 104) / 37), q = (r - 104) - ri * 37, n = 14 + ri * 5, a = (w / 6.2832 + 0.5) * n + ri * 0.37, i = Math.floor(a), e = Math.min(a - i, 1 - a + i) * 6.2832 * r / n; if (q < 1.5 || e < 1) v -= 0.2; else if (q < 3.4 || e < 2.4) v += 0.07; return tonVon(ST, v + (hashI(i, ri, 5) - 0.5) * 0.16 + (rausch2(x, y, 6, 6) - 0.5) * 0.16, x, y, 0.55);
          },
          wand(x, y, h) {
            if (h < 7) return tonVon(ST, 0.62 - h * 0.03, x, y, 0.4); const w = Math.asin(klemm((x - CX) / 252, -1, 1)); for (const c of [-0.98, -0.52, 0.52, 0.98]) { const a = (w - c) * 252 / 13, u = (h - 34) / 20; if (Math.abs(a) < 1 && h > 12 && (h < 34 || a * a + u * u < 1)) return Math.abs(a) > 0.76 || h < 15 ? tonVon(ST, 0.86, x, y, 0.4) : tonVon(h < 24 ? MO : BLAU, 0.94 - (h < 24 ? 0.3 : 0) - (54 - h) / 200 + (rausch2(x, y, 5, 3) - 0.5) * 0.14, x, y, 0.5); }      // Schießscharten, dahinter das helle Moor
            const la = Math.floor(h / 10), s = (w * 252 + (la & 1) * 10) % 20; return tonVon(ST, 0.4 + h / 300 - (h % 10 < 1.3 || (s + 20) % 20 < 1.3 ? 0.17 : 0) + (hashI(Math.floor((w * 252 + (la & 1) * 10) / 20), la, 5) - 0.5) * 0.12 + Li(x, y) * 0.3, x, y, 0.5);
          },
          rand(x, y, d) { const w = Math.atan2(y - CY, x - CX); return tonVon(ST, 0.32 - d * 0.012 + (((w * 36) % 1 + 1) % 1 < 0.09 || Math.abs(d - 11) < 0.8 ? -0.12 : 0) + (rausch2(x, y, 5, 4) - 0.5) * 0.18, x, y, 0.5); },
          aussen(x, y, d) { const v = 0.36 - d / 190 + (rausch2(x, y, 22, 5) - 0.5) * 0.4 + (rausch2(x, y, 4, 6) - 0.5) * 0.12; return v < 0.04 ? null : tonVon(MO, v * 0.8, x, y, 0.6); },
        });
        for (const [x, l] of [[104, 60], [168, 20], [440, -20], [504, -60]]) bahn(b, [x - 12, 160], [x + 12, 160], [x + l + 34, 330], [x + l - 34, 330], [240, 250, 200], 0.24);
        pfuetze(b, 474, 372, 28, 12, WA, 4); pfuetze(b, 150, 344, 18, 9, WA, 7); pfuetze(b, 390, 494, 30, 10, WA, 2);
        return [b.bild()];
      },
      dinge(k) {
        const D = [], x0 = (x) => x * 32 + 16; let n = 0; k.z.forEach((r, y) => r.forEach((c, x) => { if (c === ',') stell(D, ding('t1_farn' + n % 3, 38, 26, (b) => kraut(b, 19, 25, 22, 8, MO, n), null), x0(x), y), n++; }));
        stell(D, ding('t1_spruch', 58, 58, (b) => { b.schatten(29, 52, 24, 5); b.form(3, 3, 55, 54, (x, y) => { const a = (x + 0.5 - 29) / 24, o = 18 - Math.sqrt(Math.max(0, 1 - a * a)) * 15; if (Math.abs(a) > 1 || y < o) return null; const m = Math.hypot(x - 29, (y - 16)); if (m < 6) return tonVon(GE, 0.8 - (x + y - 45) / 40, x, y, 0.4); return tonVon(ST, 0.7 - a * 0.12 - (y > 24 && y < 48 && y % 5 < 1.6 && Math.abs(a) < 0.74 && hashI(x >> 1, y, 8) > 0.22 ? 0.4 : 0) + (rausch2(x, y, 5, 3) - 0.5) * 0.14, x, y, 0.4); }); kraut(b, 9, 55, 12, 3, MO, 4); }), x0(9), 2, { dy: 0 });
        stell(D, ding('t1_wendel', 62, 60, (b) => b.form(1, 2, 61, 58, (x, y) => { const a = (x + 0.5 - 31) / 29, c = (y - 30) / 27, r = Math.hypot(a, c); if (r > 1) return null; if (r > 0.88) return tonVon(ST, 0.8 - c * 0.2, x, y, 0.4); if (r < 0.2) return tonVon(BA, 0.7 - a - c, x, y, 0.4); const w = (Math.atan2(c, a) / 6.2832 + 1.2) % 1, i = Math.floor(w * 13); return tonVon(ST, 0.66 - i * 0.045 - (w * 13 - i < 0.14 ? 0.24 : 0), x, y, 0.4); })), x0(2), 17, { vor: -28, dy: 10 });
        return D;
      },
      leben(k, X, kx, ky, nr) {                      // das Seil: kommt von ganz oben und reicht tiefer, als man schauen möchte
        return [{ y: 330, z() { const s = Math.sin(nr / 70) * 7, S = ding('t1_seil', 9, 24, (b) => b.form(1, 0, 8, 24, (x, y) => tonVon(BA, 0.62 - (x - 4) * 0.07 + ((x + y) % 6 < 2 ? -0.24 : 0.04), x, y, 0.4)), null); X.fillStyle = 'rgba(4,16,24,0.5)'; X.beginPath(); X.ellipse(304 + s * 1.2 - kx, 328 - ky, 12, 5, 0, 0, 7); X.fill(); for (let y = -8; y < 288; y += 4) X.drawImage(S, 0, (y + 8) % 24 > 20 ? 0 : (y + 8) % 24, 9, 4, Math.round(300 + s * (y / 300) ** 2 - kx), y - ky, 9, 4); X.drawImage(ding('t1_quaste', 26, 42, (b) => { b.kugel(13, 8, 9, 7, BA, { v: 0.12 }); b.form(4, 11, 22, 40, (x, y) => tonVon(GE, 0.6 - (x - 11) * 0.03 + (x % 3 === 0 ? -0.2 : 0), x, y, 0.4)); b.kiste(5, 12, 16, 2, 3, 1, GE, { v: 0.8 }); }), Math.round(291 + s - kx), 282 - ky); } }];
      },
      stimmung(k, kx, ky) { schein(152 - kx / 2, 60 - ky / 2, 90, 50, '236,248,196', 0.14 + 0.02 * Math.sin(bildNr / 80)); schein(44 - kx / 2, 250 - ky / 2, 36, 32, '255,214,140', 0.2); for (let i = 0; i < 3; i++) { const t = (bildNr / 200 + i / 3) % 1; ctx.strokeStyle = 'rgba(180,230,220,' + (0.34 * (1 - t)).toFixed(2) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(152 - kx / 2, 162 - ky / 2, 4 + t * 24, 2 + t * 18, 0, 0, 7); ctx.stroke(); } for (let i = 0; i < 9; i++) { const t = (bildNr / 340 + hashI(i, 1, 3)) % 1, x = 60 + hashI(i, 2, 3) * 190 + Math.sin(t * 10 + i) * 7, y = 80 + t * 80; ctx.fillStyle = 'rgba(244,250,206,' + (Math.sin(t * 3.14) * 0.6).toFixed(2) + ')'; ctx.fillRect(x - kx / 2, y - ky / 2, 1, 1); } },
    });
  }
  {
    const BL = [[163, 320], [445, 320], [304, 198], [304, 414]], GL = [[112, 250], [496, 250], [112, 380], [496, 380]], Li = licht([[304, 300, 70, 0.14], [112, 270, 46, 0.18], [496, 270, 46, 0.18], [112, 400, 46, 0.16], [496, 400, 46, 0.16], [304, 110, 50, 0.24]]);
    neu('turm2', {
      stand: () => fl('turm_chor') ? 1 : 0,
      boden(k) {
        const WF = weichfeld(k, (c, x, y) => c === '~' || ((y === 5 || y === 6) && (x === 5 || x === 13 || (c === '|' && x > 4 && x < 14))), 0.3), b = raumMalen(k, {
          hoch: 46, dick: 18, drin: (x, y) => BL.some(([a, c]) => Math.hypot(x - a, y - c) < 137) || (Math.abs(x - 304) < 100 && Math.abs(y - 320) < 110),
          boden(x, y, d, ob) {
            let v = 0.36 + Li(x, y) - (d < 12 ? (12 - d) * 0.014 : 0) - (ob < 14 ? 0.08 : 0); const f = y > 140 && y < 246 ? WF(x, y - 9 + ((x - 304) / 140) ** 2 * 20 + Math.sin(x / 17) * 2) : 0;
            if (f > 0.5) { if (f < 0.58) return tonVon(BLAU, 0.9, x, y, 0.4); const q = rausch2(x / 2.6, y, 6, 8); return tonVon(WA, 0.3 + (q - 0.5) * 0.4 + (q > 0.72 ? 0.26 : 0) + Li(x, y) * 0.4, x, y, 0.5); }
            if (f > 0.4) return tonVon(BLAU, 0.24, x, y, 0.5); if (y > 162 && y < 242 && Math.abs(x - 304) < 52 && fl('turm_chor')) { const s = (y - 150) % 14; return tonVon(BLAU, 0.62 - s * 0.018 - (s < 2 ? 0.24 : 0) + (rausch2(x, y, 5, 3) - 0.5) * 0.3, x, y, 0.5); }
            // Klangringe im Boden: von jeder Glocke laufen sie los, und wo sie sich treffen, liegt Gold
            let n = 0, s = 0; for (const [a, c] of GL) { const r = Math.hypot(x - a, (y - c) * 1.1), e = Math.abs((r / 27) % 1 - 0.5) * 27; if (r < 178 && e < 1.7) n++; if (e < 3.4 && r < 178) s = 1; } if (n > 1) return tonVon(GE, 0.6 + Li(x, y) * 0.6, x, y, 0.4); if (n) return tonVon(BLAU, v + 0.24, x, y, 0.4); if (s) v -= 0.05;
            const m = rausch2(x, y, 26, 14) + (rausch2(x, y, 5, 15) - 0.5) * 0.3; if (m > 0.8) return tonVon(MO, v - 0.04 + (rausch2(x, y, 3, 16) - 0.5) * 0.4, x, y, 0.6); return tonVon(BLAU, v + (rausch2(x, y, 13, 5) - 0.5) * 0.16 + (rausch2(x, y, 4, 6) - 0.5) * 0.14, x, y, 0.55);
          },
          wand(x, y, h) {                            // Spitzbögen, dahinter steht das tiefe Wasser
            if (h < 5) return tonVon(BLAU, 0.66, x, y, 0.4); const q = (((x - 304) % 44) + 66) % 44 - 22, a = Math.abs(q), bo = 40 - a * a * 0.12 - a * 0.7; if (a < 14 && h > 8 && h < bo) { if (a > 11.6 || h < 10.5 || h > bo - 3) return tonVon(GE, 0.42 - h / 300, x, y, 0.4); return tonVon(WA, 0.42 + h / 120 + (rausch2(x, y * 2, 6, 5) - 0.5) * 0.4, x, y, 0.5); } return tonVon(BLAU, 0.34 + h / 260 + (a > 20 ? 0.14 : 0) + (rausch2(x, y, 6, 3) - 0.5) * 0.16, x, y, 0.5);
          },
          rand(x, y, d) { return tonVon(BLAU, (d < 5 ? 0.6 : d < 7 ? 0.14 : 0.34 - d * 0.01) + (rausch2(x, y, 6, 4) - 0.5) * 0.16, x, y, 0.5); },
          aussen(x, y, d) { const v = 0.3 - d / 280 + (rausch2(x, y, 30, 6) - 0.5) * 0.3 + (rausch2(x * 2, y / 2, 9, 7) - 0.5) * 0.1; return v < 0.02 ? null : tonVon(WA, v, x, y, 0.7); },
        });
        pfuetze(b, 236, 300, 26, 9, WA, 3); pfuetze(b, 388, 456, 22, 9, WA, 5); pfuetze(b, 214, 452, 15, 7, WA, 9);
        return [b.bild()];
      },
      dinge(k) {
        const D = [], x0 = (x) => x * 32 + 16; let n = 0; k.z.forEach((r, y) => r.forEach((c, x) => { if (c === ',') stell(D, ding('t2_tang' + n % 3, 36, 30, (b) => kraut(b, 18, 29, 27, 6, n % 2 ? MO : BR, n + 5), null), x0(x), y), n++; }));
        // vier Glocken, vier Stimmen: jede in ihrem eigenen Stuhl
        const glocke = (i) => ding('t2_glocke' + i, 66, 78, (b) => { const [P, g, h] = [[GE, 15, 24], [BR, 25, 40], [BLAU, 19, 32], [MO, 21, 35]][i - 1]; b.schatten(33, 71, 30, 6); for (const x of [5, 59]) b.schlauch([[x, 72], [x + (x < 33 ? 4 : -4), 40], [x + (x < 33 ? 7 : -7), 8]], [4, 3], BA, { v: 0 }); b.kiste(8, 5, 50, 5, 6, 2, BA, { v: 0.8, maser: 1 }); const y0 = 15; b.kugel(33, y0 + 1, 4, 5, P); b.form(33 - g - 3, y0, 33 + g + 4, y0 + h + 6, (x, y) => { const t = (y - y0) / h, w = g * (0.42 + 0.3 * Math.sqrt(Math.max(0, t)) + Math.pow(Math.max(0, t), 4) * 0.34), a = (x + 0.5 - 33) / w; if (t < 0 || Math.abs(a) > 1 || t > 1 + Math.sqrt(1 - a * a) * 0.1) return null; if (i === 3 && Math.abs(x - 36 - Math.sin(y * 0.8) * 2.4) < 1.1 && t > 0.3) return P[0]; const rin = (t > 0.22 && t < 0.27) || (t > 0.8 && t < 0.86); return tonVon(P, 0.52 - a * 0.26 + (Math.abs(a + 0.4) < 0.12 ? 0.22 : 0) + (rin ? 0.2 : 0) - t * 0.08 + (rausch2(x, y, 5, i) - 0.5) * (i === 4 ? 0.4 : 0.14), x, y, 0.4); }); if (i !== 3) b.kugel(33, y0 + h + 4, 4, 4, P, { v: -0.1 }); });
        stell(D, glocke(3), x0(3), 7, { dy: 2 }); stell(D, glocke(1), x0(15), 7, { dy: 2 }); stell(D, glocke(4), x0(3), 11, { dy: 2 }); stell(D, glocke(2), x0(15), 11, { dy: 2 });
        stell(D, ding('t2_pult', 42, 56, (b) => { b.schatten(21, 50, 16, 5); b.schlauch([[21, 28], [21, 48]], [6, 8], BLAU, { v: 0.1 }); b.kiste(3, 6, 36, 20, 6, 3, BLAU, { v: 0.76, oben: (x, y) => x > 3 && x < 32 && y > 3 && y < 17 ? ((y - 4) % 3 === 0 ? BLAU[1] : [[7, 6], [13, 12], [26, 9]].some(([p, q]) => Math.hypot(x - p, y - q) < 2) ? GE[4] : (x > 17 && x < 22 && y === 9) ? GE[3] : tonVon(BLAU, 0.5, x, y, 0.4)) : null }); }), x0(9), 9, { dy: 2 });
        const tor = (key, P) => ding('t2_tor' + key, 46, 64, (b) => { b.kiste(2, 4, 42, 4, 54, 3, BLAU, { v: 0.86, front: (x, y) => { const a = Math.abs(x - 20.5), o = 4 + a * a * 0.07 + a * 0.4; if (a > 15 || y < o) return null; return a > 12.5 || y < o + 3 ? GE[3] : tonVon(P, 0.16 + (y / 54) * 0.6 - (y % 10 < 2 && y > 18 ? 0.16 : 0), x, y, 0.5); } }); });
        stell(D, tor('tief', WA), x0(9), 2, { dy: -6, vor: -20 }); stell(D, tor('hoch', ST), x0(9), 16, { dy: 0, vor: -24 });
        return D;
      },
      stimmung(k, kx, ky) { const F = W.chor || [], an = fl('turm_chor'), G = [[248, 125], [248, 190], [56, 125], [56, 190]]; G.forEach(([x, y], i) => { const da = an || F.includes(i + 1); for (let j = 0; j < 2; j++) { const t = (bildNr / (da ? 90 : 240) + i * 0.23 + j / 2) % 1; ctx.strokeStyle = 'rgba(' + (da ? '255,226,130' : '150,220,220') + ',' + ((da ? 0.6 : 0.24) * (1 - t)).toFixed(2) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(x - kx / 2, y - ky / 2, 8 + t * 46, 6 + t * 38, 0, 0, 7); ctx.stroke(); } }); schein(152 - kx / 2, 50 - ky / 2, 60, 46, an ? '255,230,160' : '110,220,220', 0.22 + 0.04 * Math.sin(bildNr / 60)); for (let i = 0; i < 14; i++) { const t = (bildNr / 260 + hashI(i, 1, 4)) % 1, x = 30 + hashI(i, 2, 4) * 244 + Math.sin(t * 16 + i) * 4, y = 250 - t * 200; ctx.fillStyle = 'rgba(190,244,236,' + (Math.sin(t * 3.14) * 0.6).toFixed(2) + ')'; ctx.fillRect(x - kx / 2, y - ky / 2, i % 3 ? 1 : 2, i % 3 ? 1 : 2); } },
      worte: { '9,9': 'Ein Notenpult aus Stein. Drei Noten und eine Pause. Die Pause ist am schönsten geschrieben.' },
    });
    const alt = EREIGNIS.chorglocke, UM = { '3,7': [3, 6], '15,7': [11, 6], '3,11': [3, 8], '15,11': [11, 8] }; EREIGNIS.chorglocke = function (x, y, ...r) { const p = W.karte && W.karte.id === 'turm2' && UM[x + ',' + y]; return p ? alt.call(this, p[0], p[1], ...r) : alt.call(this, x, y, ...r); };
  }
}
// ---------- Einhängen ----------
EXTRA_BILD.at_nichts = () => null; for (const id of NEU) for (const e of KARTEN[id].extras || []) e.bild = 'at_nichts';      // diese Dinge malen die Räume selbst
for (const id of NEU) { const k = KARTEN[id], T = k.taten = k.taten || {}; for (const p in RAUM[id].worte || {}) if (!T[p]) T[p] = 'arWorte'; }
}
