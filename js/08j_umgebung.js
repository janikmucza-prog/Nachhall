'use strict';
// ===================================================================
// NACHHALL  -  Was rund um die frei geformten Räume liegt. Früher war dort nur leeres Schwarz
// UMGEBUNG[id] = { malen(k, breite, hoehe, ox, oy) -> Blatt oder Bild, darueber, rand: [seitlich, oben] }
// Das Bild ist breite x hoehe groß, das Feld 0,0 der Karte liegt darin bei ox, oy. Es reicht ringsum so weit über die Karte hinaus, dass die Kamera nie ins Leere sieht.
// Gewöhnlich liegt es unter dem Raumbild. Mit darueber: true liegt es zwischen Raumbild und Möbeln und muss selbst durchsichtig sein, wo der Raum zu sehen bleiben soll:
// so wird aus dem Dunkel, das ein Raum selbst deckend malt, etwas Gemaltes, ohne dass der Raum geändert wird.
// ===================================================================
const UMGEBUNG = {};
{
const { RAUM, MALZEUG } = window.AR_PRUEFUNG, { Blatt, rausch2, P3, klemm, weich, raster, weichfeld, abstand } = MALZEUG;

// ---------- Einhängen: ein Bild je Raum, höchstens zwei bleiben im Speicher ----------
const LAGER = [];                                    // zuletzt benutzt steht vorn
function umgebungsBild(k) {
  let i = LAGER.findIndex(e => e.k === k); if (i === 0) return LAGER[0]; if (i > 0) { LAGER.unshift(LAGER.splice(i, 1)[0]); return LAGER[0]; }
  const jetzt = kartenTeile(k), U = UMGEBUNG[k.id], t0 = performance.now(), w = k.w * 32, h = k.h * 32, [sx, sy] = U.rand || [16, 48], ox = Math.max(sx, Math.ceil((480 - w) / 2) + 8), oy = Math.max(sy, Math.ceil((320 - h) / 2) + 8);
  let r; if (jetzt.umriss) k.teile = jetzt.umriss; try { r = U.malen(k, w + ox * 2, h + oy * 2, ox, oy); } finally { if (jetzt.umriss) k.teile = jetzt; } const bild = r.bild ? r.bild() : r;      // Ein gemalter Raum (js/08t_land_innen.js) füllt sein ganzes Bild, wo die Hauswand steht, weiß nur der alte
  U.zeit = performance.now() - t0; LAGER.unshift({ k, bild, ox, oy }); while (LAGER.length > 2) { const e = LAGER.pop(); e.bild.width = e.bild.height = 0; } return LAGER[0];      // Breite 0 gibt den Speicher auf dem iPad sofort frei
}
{ const alt = zeichneKarte; zeichneKarte = function (X, k, kx, ky, vw, vh, nr, bew, ...r) {
  const U = UMGEBUNG[k.id]; if (!U || (FERTIGMALER && !FERTIGMALER.umgebung) || KARTEN[k.id] !== k) return alt(X, k, kx, ky, vw, vh, nr, bew, ...r); const e = umgebungsBild(k), z = () => X.drawImage(e.bild, -kx - e.ox, -ky - e.oy);
  if (U.darueber && !FERTIGMALER) bew.push({ y: -1e6, z }); else z(); return alt(X, k, kx, ky, vw, vh, nr, bew, ...r);
}; }

// ---------- Helfer ----------
const misch = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], mod = (a, n) => ((a % n) + n) % n;
// Umriss aus dem fertigen Raumbild: A = Raum deckt hier, D = Abstand zum Raum in Dritteln von Bildpunkten
function umriss(k, B, H, ox, oy) { const c = kartenTeile(k).boden[0], w = c.width, h = c.height, p = c.getContext('2d').getImageData(0, 0, w, h).data, A = new Uint8Array(B * H); for (let y = 0; y < h; y++) for (let x = 0, i = (y + oy) * B + ox, q = y * w * 4 + 3; x < w; x++, i++, q += 4) A[i] = p[q] ? 1 : 0; return { A, D: abstand(A, B, H, false) }; }
// Umriss aus dem Grundriss, wenn der Raum sein Dunkel selbst malt: gleiche Rechnung wie in raumMalen, damit Schichten und Ringe genau weiterlaufen
function grundriss(k, B, H, ox, oy, drin, hoch) { const A = new Uint8Array(B * H), w = k.w * 32, h = k.h * 32; for (let x = 0; x < w; x++) for (let y = h - 1, n = 999, i = (y + oy) * B + x + ox; y >= 0; y--, i -= B) { if (drin(x, y)) { n = 0; A[i] = 1; } else if (++n <= hoch) A[i] = 1; } return { A, D: abstand(A, B, H, false), ox, oy, B, H }; }
const draussen = (U, x, y) => U.B && (x < U.ox || y < U.oy || x >= U.B - U.ox || y >= U.H - U.oy);      // jenseits der Karte malt der Raum nichts, dort deckt die Umgebung immer ganz
// alle freien Bildpunkte füllen, x und y zählen wie im Raum, d = Abstand zum Raum
function fuellen(b, U, ox, oy, ab, fn) { const { w, h, d } = b; for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { if (U.A[i] || (U.D[i] < ab * 3 && !draussen(U, x, y))) continue; const c = fn(x - ox, y - oy, U.D[i] / 3); if (c) { const p = i * 4; d[p] = c[0]; d[p + 1] = c[1]; d[p + 2] = c[2]; d[p + 3] = 255; } } }
// weich ins Raumbild übergehen, zwischen von und bis Bildpunkten Abstand. dicht(y) von 0 bis 1 zieht die Umgebung in dieser Höhe bis an den Boden heran
const einblenden = (b, U, von, bis, dicht) => { for (let y = 0, i = 0; y < b.h; y++) { const t = dicht ? dicht(y - U.oy) : 0, v = von * (1 - t), l = (bis - von) * (1 - t) + 3 * t; for (let x = 0; x < b.w; x++, i++) if (!draussen(U, x, y)) { const p = i * 4 + 3; b.d[p] = U.A[i] ? 0 : b.d[p] * weich((U.D[i] / 3 - v) / l); } } };
// ein kleines Bild auf das große setzen, x = Mitte, y = Unterkante. ton ändert die Farbe
function stempel(b, s, x, y, ton) { x = Math.round(x - s.w / 2); y = Math.round(y - s.h); for (let v = Math.max(0, -y); v < s.h && v + y < b.h; v++) for (let u = Math.max(0, -x); u < s.w && u + x < b.w; u++) { const p = (v * s.w + u) * 4, a = s.d[p + 3]; if (!a) continue; const c = [s.d[p], s.d[p + 1], s.d[p + 2]]; b.px(u + x, v + y, ton ? ton(c, u + x, v + y) : c, a / 255); } }
const klein = (w, h, rand, fn) => { const s = new Blatt(w, h); fn(s); if (rand) s.rand(rand); return s; };
const lichtpunkt = (b, x, y, r, c, a) => b.form(x - r, y - r, x + r + 1, y + r + 1, (u, v) => { const q = ((u - x) ** 2 + (v - y) ** 2) / (r * r); return q < 1 ? [c[0], c[1], c[2], a * (1 - q) * (1 - q)] : null; });
// Schuppe wie auf Gebirgons Rücken
const schuppe = (x, y, g, P, v) => { const r = Math.floor(y / (g * 0.62)), s = x + (r & 1) * g / 2, n = Math.floor(s / g), a = (s - n * g) / g * 2 - 1, c = (y - r * g * 0.62) / (g * 0.62), b = 1 - a * a * 0.8, u = c > b; let w = v + (hashI(n + (u && a > 0 ? 1 : 0), r + (u ? 1 : 0), 5) - 0.5) * 0.2; w += u ? (c - b < 0.1 ? -0.3 : 0.14) : 0.02 - c * 0.16 - a * 0.08 + (b - c < 0.13 ? 0.2 : 0); return tonVon(P, w + (rausch2(x, y, 5, 4) - 0.5) * 0.12, x, y, 0.5); };
MALZEUG.UMFELD = { misch, mod, umriss, draussen, fuellen, einblenden, stempel, klein, lichtpunkt, schuppe };      // Malhelfer für js/08j_umgebung_alt.js

// ---------- Leuchtende Pilze, für den Pilzgarten und die Höhle ----------
const LI = P3('#241a4c', '#3a2870', '#573c94', '#7654b0', '#9a78c8', '#c0a6e0'), TE = P3('#0e2c44', '#164858', '#20666c', '#34847e', '#5ca496', '#94c8b4'), BL = P3('#1a2458', '#26387c', '#36529c', '#4f72b6', '#7698cc', '#a8c2e2'), RO = P3('#40204e', '#622e66', '#88447e', '#a86294', '#c48cac', '#deb8c8'), BO = P3('#1c1a46', '#262656', '#323466', '#40447a', '#535a90', '#6c74a6'), OG = P3('#4c2430', '#7c4030', '#ac643c', '#cc8c54', '#e2b47c', '#f4dab0'), LA = P3('#4a4270', '#645a88', '#8478a2', '#a498ba', '#c0b6cc', '#dcd4e0');
// Ein Pilz von schräg oben. art 0: runde Tupfen, 1: Ringe, 2: Rippen, 3: glatt mit hellem Saum
const pilz = (P, r, art, n) => klein(r * 2 + 4, Math.round(r * 1.42) + 6, [22, 18, 54], (s) => {
  const cx = r + 2, cy = r * 0.74 + 2, ry = r * 0.72; s.form(cx - r * 0.24, cy, cx + r * 0.24, s.h - 1, (x, y) => tonVon(LA, 0.34 - (x - cx) / r * 0.7 - (y - cy) / r * 0.24, x, y, 0.4));
  s.form(cx - r, cy, cx + r, cy + ry * 0.62 + 3, (x, y) => { const a = (x + 0.5 - cx) / (r * 0.94), c = (y - cy) / (ry * 0.62 + 3); return a * a + c * c < 1 ? tonVon(LA, 0.24 + (mod(a * 26 * (1 - c * 0.3), 2) < 1 ? 0.14 : 0) - c * 0.1, x, y, 0.4) : null; });
  s.form(cx - r, cy - ry, cx + r, cy + ry * 0.5 + 1, (x, y) => {
    const a = (x + 0.5 - cx) / r, c = (y + 0.5 - cy) / (y < cy ? ry : ry * 0.5), q = a * a + c * c; if (q > 1) return null; const z = Math.sqrt(1 - q), u = a / (0.5 + z * 0.5), w = (c * (y < cy ? 1 : 0.5) + 0.3) / (0.5 + z * 0.5); let v = 0.28 + z * 0.24 - a * 0.17 - c * 0.2 + (rausch2(x, y, 6, n) - 0.5) * 0.14;
    if (art === 0) { const gx = Math.floor(u * 2.6 + n * 0.37), gy = Math.floor(w * 3), h = hashI(gx, gy, n), e = Math.hypot(u * 2.6 + n * 0.37 - gx - 0.3 - h * 0.4, w * 3 - gy - 0.5); if (e < 0.17 + h * 0.18) v += 0.26; } else if (art === 1) v += Math.abs(mod(Math.hypot(u, w) * 3.6, 1) - 0.5) < 0.13 ? 0.15 : 0; else if (art === 2) v += Math.sin(Math.atan2(w + 0.5, u) * 15) > 0.6 ? -0.13 : 0.02; if (c > 0 && q > 0.8) v += 0.17; return tonVon(P, v, x, y, 0.55);
  });
});
MALZEUG.UMFELD.pilz = pilz;

// ---------- Schiefe Dinge: Teeterrassen, die so schief hängen wie das Haus ----------
{
  const GR = P3('#434a24', '#58602c', '#6e7636', '#858a42', '#9c9c50', '#b4b066'), TE = P3('#1c3826', '#28502e', '#386a36', '#508440', '#729e50', '#9cba6c'), ST = P3('#4a4038', '#665a4c', '#847662', '#a2927a', '#beae92', '#d6c8ac'), ZI = P3('#24402c', '#335a34', '#4a783e', '#66944a', '#88ae5c', '#aec880'), OR = P3('#6a3414', '#94501c', '#bc7228', '#d8943c', '#ecb45c', '#f8d48c'), ZY = P3('#2c4424', '#445e2c', '#607a38', '#7e9648', '#a0b05e', '#c0ca80');
  const kugelbaum = (P, r, n) => klein(r * 2 + 6, r * 2 + 12, [58, 44, 26], (s) => { s.schlauch([[r + 3, r * 2 + 10], [r + 3, r]], [2.6, 2], ST, { v: -0.1 }); for (let i = 0; i < 7; i++) { const w = i * 0.9 + n, q = i ? 0.44 : 0; s.kugel(r + 3 + Math.cos(w) * r * q, r + 3 + Math.sin(w) * r * q * 0.8, r * 0.6, r * 0.54, P, { v: 0.02 - i * 0.006, rau: 0.5, rausch: 0.4, s: i + n }); } });
  UMGEBUNG.haus_t2 = {
    malen(k, B, H, ox, oy) {
      const b = new Blatt(B, H), U = umriss(k, B, H, ox, oy), hang = (x, y) => y + 700 + (x - 200) * 0.3 + Math.sin(x / 74 + 0.8) * 13 + (rausch2(x, y, 60, 4) - 0.5) * 10;
      const duft = [142, 146, 104], dach = (x, y) => y > 236 ? 15 * weich((Math.abs(x - 176) - 20) / 20) : 15, feld = (x, y, d) => {
        if (d < dach(x, y)) {      // das aufgeschnittene Dach: ein Kranz aus grünen Ziegeln
          const quer = y < 40 || y > 246, a = quer ? x + (y < 40 ? y : 0) * 0.4 : y + x * 0.2, z = mod(a, 10), r = Math.floor(d / 6), t = d - r * 6; if (d > dach(x, y) - 2) return tonVon(ST, 0.3 + (x + y < 380 ? 0.12 : 0), x, y, 0.4); return tonVon(ZI, 0.48 + (z < 1.4 ? -0.2 : z < 3.4 ? 0.16 : z > 8 ? -0.08 : 0) + (t > 4.8 ? -0.2 : t < 1.4 ? 0.08 : 0) + (x + y < 380 ? 0.06 : -0.08) + (hashI(Math.floor(a / 10), r, 3) - 0.5) * 0.16, x, y, 0.4);
        }
        const h = hang(x, y), n = Math.floor(h / 58), q = h - n * 58, u = x * 1.04 + n * 37 + 900, sch = d < 24 && x + y > 380 ? -0.12 : 0;
        if (y > 274 && Math.abs(x - 176 - Math.sin(y / 9) * 3) < 15) { const t = mod(y, 8); return tonVon(ST, 0.62 + (t < 1.5 ? -0.26 : t < 3 ? 0.12 : 0) + (rausch2(x, y, 4, 2) - 0.5) * 0.16, x, y, 0.5); }      // Stufen vor der Tür
        if (q < 13) { const l = Math.floor(q / 6.5), v = u + l * 7 + hashI(l, n, 5) * 6, s = Math.floor(v / 15), w = v - s * 15; return tonVon(ST, 0.42 - q * 0.012 + (w < 1.3 || q - l * 6.5 < 1 ? -0.2 : 0) + (hashI(s, n * 2 + l, 6) - 0.5) * 0.2 + sch + (rausch2(x, y, 4, 3) - 0.5) * 0.14, x, y, 0.5); }
        for (const [m, g] of [[27, 12], [44, 11]]) { const s = Math.floor(u / g), a = (u - s * g - g / 2) / (g * 0.62), c = (q - m - Math.sin(u / 31 + m) * 1.6) / 7.4; if (hashI(s >> 2, n * 3 + m, 8) > 0.9) continue; if (a * a + c * c < 1) return tonVon(TE, 0.44 - a * 0.13 - c * 0.26 + sch + (rausch2(x, y, 3, 5) - 0.5) * 0.36, x, y, 0.6); if (c > 0 && c < 1.5) return tonVon(GR, 0.12 + sch, x, y, 0.5); }
        return tonVon(GR, 0.42 + (q < 18 ? -0.16 : q > 54 ? 0.3 : 0) + sch + (rausch2(x, y, 17, 6) - 0.5) * 0.24 + (rausch2(x, y, 3, 7) - 0.5) * 0.2, x, y, 0.6);
      };
      fuellen(b, U, ox, oy, 0, (x, y, d) => { const c = feld(x, y, d); return d < dach(x, y) ? c : misch(c, duft, 0.24); });
      const T = [kugelbaum(OR, 15, 1), kugelbaum(OR, 11, 2), kugelbaum(ZY, 13, 3), kugelbaum(ZY, 9, 4)];
      for (const [x, y, n] of [[-6, 34, 0], [24, 20, 2], [48, 40, 1], [10, 62, 3], [66, 16, 0], [440, 58, 2], [452, 84, 0], [434, 100, 3], [396, 296, 0], [424, 282, 2], [446, 300, 1], [372, 306, 3], [6, 300, 2], [-4, 276, 1], [30, 308, 0]]) { b.schatten(x + ox + 4, y + oy, 15, 5, 0.3); stempel(b, T[n], x + ox, y + oy + 3, (c) => misch(c, duft, 0.2)); }
      return b;
    },
  };
}

// ---------- Schneeforscher: Schneefeld im Abendblau, verschneite Tannen, das Dach voller Schnee ----------
{
  const SN = P3('#566c9c', '#6e86b2', '#8aa2c8', '#a6bcd8', '#c0d2e6', '#dae8f2'), TA = P3('#16303c', '#204650', '#2e5e60', '#44786e', '#669280', '#90b098'), HO = P3('#3a2830', '#54383a', '#745048', '#946c5a', '#b48c72', '#d0ac8c'), FE = P3('#363c5c', '#4c5474', '#666e8c', '#848ca4', '#a4aabc', '#c4cad4');
  const tanne = (h, n) => { const w = Math.round(h * 0.62) + 4; return klein(w, h + 3, [30, 44, 72], (s) => { s.re(w / 2 - 2, h - 5, 4, 7, HO[1]); for (let i = 3; i >= 0; i--) { const o = h * i * 0.19 + 1, t = h * (0.3 + i * 0.045), br = (w / 2 - 2) * (0.42 + i * 0.19); s.form(0, o, w, o + t + 4, (x, y) => { const f = (y - o) / t, a = (x + 0.5 - w / 2) / br; if (Math.abs(a) > Math.min(1, f + 0.08) || f > 1 - Math.abs(Math.sin(x * 0.9 + n)) * 0.16 - a * a * 0.12) return null; return f < 0.5 + (rausch2(x, y, 4, n + i) - 0.5) * 0.7 - a * 0.16 ? tonVon(SN, 0.86 - a * 0.22 - f * 0.2, x, y, 0.5) : tonVon(TA, 0.42 - a * 0.24 - f * 0.14, x, y, 0.5); }); } }); };
  UMGEBUNG.haus_g1 = {
    malen(k, B, H, ox, oy) {
      const b = new Blatt(B, H), U = umriss(k, B, H, ox, oy);
      fuellen(b, U, ox, oy, 0, (x, y, d) => {
        const quer = Math.abs(x - 399); if (y >= 256 && y < 272) {      // zwei verschneite Holzstufen vor der Tür, in der Mitte festgetreten
          const n = y < 264 ? 0 : 1, q = y - 256 - n * 8, br = 25 + n * 4 - (q > 5 ? q - 5 : q < 1 ? 1 : 0), schnee = q < 4.4 + (rausch2(x, n * 9, 5, 8) - 0.5) * 3 && quer > 9 + rausch2(x, y + n * 30, 5, 9) * 9; if (quer < br) return !schnee ? tonVon(HO, (q < 4 ? 0.74 + (q < 1 ? -0.3 : 0) : 0.42 - (q - 4) * 0.08) - (x - 399) / 300 + (mod(x + n * 5, 13) < 1.2 ? -0.16 : 0) + (rausch2(x / 4, y, 3, 8) - 0.5) * 0.14, x, y, 0.4) : tonVon(SN, 0.94 - (n && q < 1.5 ? 0.16 : 0) + (rausch2(x, y, 5, 5) - 0.5) * 0.16, x, y, 0.5);
        }
        const kalt = x < 250; const dach = (y > 226 ? 8 + 13 * weich((quer - 27) / 34) : 21) * weich((x - 240) / 26), mauer = 17 * weich((252 - x) / 22); if (!kalt && d < dach) {      // Dachkranz: unter dem Schnee schauen Schindeln hervor
          const de = Math.min(dach * 0.5, 5 + rausch2(x, y, 11, 6) * 7), z = mod(x + y * 0.2, 9); if (d < de) return tonVon(HO, 0.4 + (z < 1.2 ? -0.18 : 0) + (mod(d, 6) < 1.3 ? -0.14 : 0) + (rausch2(x, y, 3, 3) - 0.5) * 0.16, x, y, 0.4); const t = (d - de) / (dach - de); return tonVon(SN, 0.98 - t * t * 0.42 - (y > 130 && t > 0.7 ? 0.14 : 0) + (rausch2(x, y, 7, 5) - 0.5) * 0.14, x, y, 0.5);
        }
        if (kalt && d < mauer) { const l = Math.floor(d / 8.5), a = (Math.abs(x - 110) > 96 ? y : x) + l * 9, s = Math.floor(a / 19), w = a - s * 19, t = d - l * 8.5; return tonVon(SN, 0.74 - l * 0.1 + (w < 1.5 || t < 1.2 ? -0.22 : w < 4 || t < 3 ? 0.12 : 0) + (hashI(s, l, 4) - 0.5) * 0.12, x, y, 0.5); }      // Mauer aus Schneeziegeln
        const e = rausch2(x, y * 1.9, 52, 3) + (rausch2(x, y * 1.6, 17, 5) - 0.5) * 0.3, e2 = rausch2(x - 5, (y - 5) * 1.9, 52, 3) + (rausch2(x - 5, (y - 5) * 1.6, 17, 5) - 0.5) * 0.3; let v = 0.46 + (e - e2) * 2.1 + (rausch2(x, y, 5, 6) - 0.5) * 0.1 - (d < 30 && y > 128 ? 0.12 : 0); if (hashI(x, y, 9) > 0.996) v = 0.98;
        if (y > 262) { const pf = weich((19 + (rausch2(x, y, 9, 11) - 0.5) * 9 - Math.abs(x - 399 - Math.sin((y - 270) / 13) * 4)) / 11); v += (0.8 + (rausch2(x, y, 6, 12) - 0.5) * 0.2 - v) * pf; }      // der Weg von der Tür weg, hell getreten
        return tonVon(SN, v, x, y, 0.6);
      });
      for (let i = 0; i < 6; i++) { const y = 275 + i * 6, x = 398 + Math.sin((y - 270) / 13) * 4 + (i & 1 ? 4 : -5); b.re(x + ox, y + oy, 3, 4, SN[3]); b.re(x + ox, y + oy, 3, 1, SN[2]); }      // Stiefelabdrücke
      // eine Hasenspur quer durch den Schnee
      for (let i = 0; i < 16; i++) { const x = 176 + i * 12, y = 262 - Math.sin(i / 3) * 7 - i * 0.4; if (x > 340) break; for (const [u, v] of [[0, 0], [4, 1], [1, 5]]) b.re(x + u + ox, y + v + oy, 2, 2, SN[1]); }
      const T = [tanne(46, 1), tanne(38, 2), tanne(54, 3), tanne(30, 4)], S = [klein(30, 20, [60, 74, 112], (s) => { s.kugel(15, 13, 13, 8, FE, { rau: 0.4 }); s.kugel(14, 8, 11, 5, SN, { v: 0.26 }); }), klein(20, 14, [60, 74, 112], (s) => { s.kugel(10, 9, 8, 5, FE); s.kugel(9, 6, 7, 3.4, SN, { v: 0.26 }); })];
      const L = [[250, 12, T[0]], [276, 26, T[1]], [226, 30, T[2]], [204, 8, T[3]], [262, 48, T[2]], [238, 60, T[3]], [292, 52, T[3]], [150, 2, T[1]], [96, -4, T[0]], [30, 0, T[2]], [320, 4, T[0]], [6, -6, T[1]], [548, 40, T[2]], [534, 14, T[0]], [552, 100, T[1]], [550, 180, T[0]], [548, 236, T[2]], [526, 280, T[1]], [556, 288, T[0]], [500, 292, T[3]], [252, 236, T[3]], [276, 250, T[0]], [300, 272, T[2]], [238, 286, T[1]], [328, 290, T[1]], [262, 292, T[3]], [150, 290, T[0]], [120, 280, S[0]], [60, 288, T[2]], [84, 296, T[3]], [14, 284, T[1]], [204, 224, S[1]], [340, 262, S[1]], [470, 284, S[0]], [420, 4, S[0]], [470, 2, T[3]], [186, 50, S[1]]].sort((p, q) => p[1] - q[1]);
      for (const [x, y, s] of L) { b.schatten(x + ox + 5, y + oy - 1, s.w * 0.5, 5, 0.26); stempel(b, s, x + ox, y + oy + 2); }
      return b;
    },
  };
}

// ---------- Schöne Aussicht: es sitzt auf einem Felsgrat, und darunter ist nur noch Luft ----------
{
  const FE = P3('#4a4868', '#62607e', '#7e7a92', '#9c96a6', '#bab2ba', '#d6ced0'), SN = P3('#7c94c4', '#98b0d6', '#b4cae6', '#cedff0', '#e4eff8', '#f6fafd'), TI = P3('#5c7cae', '#7092bf', '#88a9cf', '#a2bfdd', '#bed4e9', '#d8e7f2'), WO = P3('#94acd2', '#acc2e0', '#c4d6ea', '#d8e6f2', '#e8f1f8', '#f6fafd');
  UMGEBUNG.haus_g2 = {
    malen(k, B, H, ox, oy) {
      const b = new Blatt(B, H), U = umriss(k, B, H, ox, oy);
      fuellen(b, U, ox, oy, 0, (x, y) => tonVon(TI, 0.4 + (y - 20) / 900 + (rausch2(x, y * 1.8, 70, 3) - 0.5) * 0.5 + (rausch2(x, y * 1.5, 18, 4) - 0.5) * 0.16, x, y, 0.7));
      // Gipfel tief unten, je weiter weg, desto blasser. Links Sonne, rechts Schatten
      const gipfel = (x, y, w, h, fern) => b.form(x - w + ox, y - h + oy, x + w + ox, y + oy, (p, q) => { const X = p - ox, Y = q - oy, t = (Y - y + h) / h, a = (X - x) / w, g = t * (0.84 + rausch2(Math.sign(a) * 40 + 60, Y, 9, x & 63) * 0.3); if (Math.abs(a) > g) return null; const gr = a - Math.sin(t * 7 + x) * 0.09 * t, s = t < 0.42 + (rausch2(X, Y, 7, 3) - 0.5) * 0.5 - (gr > 0 ? 0.1 : 0), c = s ? tonVon(SN, gr < 0 ? 0.84 : 0.4, X, Y, 0.5) : tonVon(FE, (gr < 0 ? 0.6 : 0.3) + (rausch2(X * 1.6, Y / 1.6, 7, 5) - 0.5) * 0.36, X, Y, 0.6); return misch(c, TI[3], fern + weich((t - 0.55) / 0.45) * (0.96 - fern)); });
      for (const g of [[30, 26, 34, 34, 0.5], [92, 8, 40, 36, 0.55], [396, 14, 44, 40, 0.5], [454, 34, 36, 44, 0.46], [-8, 74, 46, 56, 0.34], [486, 96, 48, 60, 0.32], [40, 104, 30, 40, 0.26], [446, 132, 26, 38, 0.24]]) gipfel(...g);
      // Wolkenfetzen: runde Ballen, unten flach
      const wolke = (x, y, s, n) => { for (let i = 0; i < 9; i++) { const a = (i - 4) / 4, r = s * (0.3 + (1 - a * a) * 0.3 + hashI(i, n, 3) * 0.1); b.kugel(x + a * s * 1.7 + ox, y - r * 0.5 + (hashI(i, n, 5) - 0.5) * s * 0.2 + oy, r * 1.25, r * 0.8, WO, { v: 0.3, rausch: 0.1, ab: y + s * 0.2 + oy }); } };
      for (const [x, y, s, n] of [[70, 30, 17, 1], [-4, 40, 15, 2], [410, 34, 18, 3], [474, 52, 15, 4], [10, 92, 16, 5], [466, 118, 17, 6], [130, 6, 14, 8], [340, 2, 13, 9], [2, 150, 15, 11], [482, 170, 14, 12]]) wolke(x, y, s, n);
      // der Grat selbst: Schneekante am Haus, dann bricht der Fels ab
      fuellen(b, U, ox, oy, 0, (x, y, d) => {
        const u = y > 262 ? x * 1.1 + 700 : Math.atan2(Math.min(y - 262, -1), x - 240) * 150, vorn = weich((y - 150) / 90), sch = 7 + rausch2(u, 3, 13, 5) * 9 + vorn * 9, br = sch + 9 + rausch2(u, 5, 22, 7) * 15 + Math.abs(mod(u, 34) - 17) * 0.5 + vorn * 60; if (d > br) return null;
        if (d < sch) return tonVon(SN, 0.56 - d / sch * 0.16 + (d > sch - 3 ? 0.16 : 0) + (rausch2(x, y, 9, 4) - 0.5) * 0.24, x, y, 0.5);
        const t = (d - sch) / (br - sch), ri = rausch2(u * 1.3, d / 2.4, 9, 6), c = d - sch < 1.5 ? FE[1] : ri > 0.68 && t < 0.8 ? tonVon(SN, 0.6, x, y, 0.5) : tonVon(FE, 0.6 - t * 0.2 + (ri - 0.5) * 0.7 + (x < 240 ? 0.08 : -0.08), x, y, 0.6); return misch(c, TI[3], weich((t - 0.5) / 0.5) * 0.5);
      });
      for (const [x, y, s, n] of [[26, 292, 18, 21], [96, 304, 16, 22], [150, 316, 14, 26], [452, 296, 19, 23], [376, 308, 16, 24], [320, 318, 13, 25], [-6, 262, 13, 27], [488, 258, 13, 28]]) wolke(x, y, s, n);
      return b;
    },
  };
}

// ---------- Wohnpilz: mitten im dichten Pilzgarten, und der leuchtet leise ----------
{
  UMGEBUNG.haus_p = {
    malen(k, B, H, ox, oy) {
      const b = new Blatt(B, H), U = umriss(k, B, H, ox, oy); fuellen(b, U, ox, oy, 0, (x, y) => tonVon(BO, 0.32 + (rausch2(x, y, 30, 3) - 0.5) * 0.4 + (rausch2(x, y, 5, 4) - 0.5) * 0.16, x, y, 0.6));
      const S = [[LI, 30, 0], [TE, 26, 1], [LI, 21, 2], [BL, 25, 0], [TE, 34, 0], [RO, 18, 3], [BL, 17, 1], [TE, 14, 2], [LI, 38, 3], [RO, 12, 0], [BL, 10, 3], [LI, 13, 1]].map(([P, r, a], i) => pilz(P, r, a, i + 1)), L = [];
      for (let j = -1; j < 20; j++) for (let i = -1; i < 20; i++) { const h = hashI(i, j, 51), x = i * 27 + (j & 1) * 13 + (hashI(i, j, 52) - 0.5) * 14 - 10, y = j * 25 + (hashI(i, j, 53) - 0.5) * 12, p = klemm(Math.round(y), 0, H - 1) * B + klemm(Math.round(x), 0, B - 1), d = U.D[p] / 3; if (d < 4 || (d > 16 && rausch2(x, y, 58, 14) < 0.42)) continue; L.push([x, y, d < 26 ? [5, 6, 7, 9, 10, 11][(h * 6) | 0] : (h * 12) | 0]); }
      L.sort((a, c) => a[1] - c[1]); const warm = [255, 214, 190];
      // je weiter weg, desto mehr versinken Farben, Umrisse und Muster im Blau. Kräftig leuchtet nur, was am Haus steht
      for (const [x, y, n] of L) stempel(b, S[n], x, y + S[n].h * 0.5, (c, u, v) => { const d = U.D[v * B + u] / 3; return misch(misch(c, BO[1], 0.22 + 0.44 * weich((d - 6) / 52)), warm, 0.2 * Math.exp(-d / 13)); });      // was nah am Haus steht, bekommt etwas Licht aus der Stube ab
      for (let i = 0; i < 48; i++) { const x = hashI(i, 1, 61) * B, y = hashI(i, 2, 61) * H, c = [[150, 232, 214], [206, 170, 255], [255, 190, 150], [150, 190, 255]][i & 3]; lichtpunkt(b, x, y, i % 5 ? 5 : 9, c, 0.36); b.re(x, y, i % 5 ? 1 : 2, i % 5 ? 1 : 2, c); }
      return b;
    },
  };
}

// ---------- Resas Schallpilze: die Höhle geht unter den Hüten weiter, tief und voller Leben ----------
{
  const NE = P3('#1a1a4e', '#242662', '#303674', '#40488a', '#5660a2', '#7884bc'), RI = P3('#2a2050', '#3c2e68', '#544284', '#6e5a9e', '#8e7cba', '#b4a4d6'), DUNST = [54, 60, 126];
  // so malt der Raum seine Tiefe: diese Farben, und die fernen Hüte abgedunkelt. Nur solche Bildpunkte werden ersetzt, alles andere bleibt stehen
  const TIEF = new Set(); { const e = new Uint8ClampedArray(3), rein = (r, g, b) => { e[0] = r; e[1] = g; e[2] = b; TIEF.add(e[0] << 16 | e[1] << 8 | e[2]); };
    for (const h of '2c1c60 48309c 6c50cc 967ce8 c8b4fc f0e8ff 0c3c4c 146878 22a098 58ccac a4f0cc e8fff0 5c2c10 9c5018 dc8428 fcb854 ffe098 fffae0 501848 8c2c70 cc4c90 f07cac fcb8cc fff0f0 183c70 2864ac 4494dc 80c4f4 c0e8fc f4ffff 5c1c2c 9c3038 dc5848 fc9068 ffc8a0 fff4e0'.split(' ')) { const c = farbe3('#' + h); rein(c[0] * 0.34 + 7, c[1] * 0.34 + 8, c[2] * 0.4 + 24); } for (const h of ['#080818', '#100e2c', '#1a1848', '#2a2c6c', '#44589c', '#80b0d8']) rein(...farbe3(h)); }
  const STIEL = new Set([0x1c1430, 0x30204c, 0x4c3470, 0x705098, 0xa07cc4]);      // auch die Stiele der großen Hüte, die dort ins Schwarze laufen, werden neu gemalt
  UMGEBUNG.halle3 = {
    darueber: true,
    malen(k, B, H, ox, oy) {
      const b = new Blatt(B, H), d = b.d, W0 = k.w * 32, H0 = k.h * 32, F = raster(k, { grenze: 0.4, unruhe: 0.24 }), U = grundriss(k, B, H, ox, oy, F, 34), p = kartenTeile(k).boden[0].getContext('2d').getImageData(0, 0, W0, H0).data, M = new Uint8Array(B * H);      // 1 = Tiefe im Raum, 2 = Fels ringsum
      let zuletzt = -1, art = 0; for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < B; x++, i++) { const u = x - ox, v = y - oy, q = (v * W0 + u) * 4; if (!U.A[i]) M[i] = 2; else { const c = p[q] << 16 | p[q + 1] << 8 | p[q + 2]; if (c !== zuletzt) { zuletzt = c; art = c > 0xa07cc4 ? 0 : TIEF.has(c) ? 1 : STIEL.has(c) ? 2 : 0; } if (art === 1 || (art && F(u, v))) M[i] = 1; } }
      // die Seitenwände: L und R sind die Felskanten je Bildzeile, VL und VR wie weit Vorsprünge in die Tiefe ragen. Wo die Wand schräg läuft oder schon ihren Wulst hat, bleibt sie, wie sie ist
      const L0 = new Int16Array(H).fill(-1), R0 = new Int16Array(H).fill(-1); for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) if (F(x, y)) { if (L0[y + oy] < 0) L0[y + oy] = x + ox; R0[y + oy] = x + ox; }
      const vor = (K, n, r) => { const V = new Float32Array(H); for (let y = 14; y < H - 14; y++) { if (K[y] < 0 || K[y - 14] < 0 || K[y + 14] < 0 || U.A[y * B + K[y] - r * 14] || U.A[(y + 9) * B + K[y + 9] - r * 14] || U.A[(y - 9) * B + K[y - 9] - r * 14]) continue; const q = y / 41 + rausch2(n * 50, y, 60, 6) * 1.6 + n * 0.37, z = q - Math.floor(q); V[y] = weich(1.5 - Math.abs(K[y + 14] - K[y - 14]) / 12) * (5 + (6 + hashI(Math.floor(q), n, 4) * 14) * Math.sin(3.14 * Math.pow(z, 0.74)) ** 1.4 + (rausch2(n * 9, y, 9, 5) - 0.5) * 4); } return V.map((v, y) => { let m = 0; for (let j = -5; j <= 5; j++) m += V[klemm(y + j, 0, H - 1)]; return m / 11; }); }, VL = vor(L0, 1, 1), VR = vor(R0, 2, -1);
      const seite = (x, y) => L0[y] < 0 ? 999 : Math.min(x - L0[y] - VL[y], R0[y] - x - VR[y]);      // Bildpunkte bis zur gemalten Felskante
      const setz = (i, c) => { const q = i * 4; d[q] = c[0]; d[q + 1] = c[1]; d[q + 2] = c[2]; d[q + 3] = 255; };
      for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < B; x++, i++) if (M[i] === 1) setz(i, tonVon(NE, 0.06 + rausch2(x / 1.5, y, 70, 5) * 0.5 + rausch2(x, y, 21, 6) * 0.2, x, y, 0.8));
      // drei Lagen Hüte: was tiefer steht, ist kleiner und verschwindet im blauen Dunst
      const S = [[LI, 46, 1], [TE, 40, 0], [BL, 33, 2], [RO, 27, 0], [TE, 20, 3], [LI, 17, 0], [BL, 14, 1], [RO, 12, 3], [OG, 19, 2], [TE, 11, 0]].map(([P, r, a], i) => pilz(P, r, a, i + 3)), L = [];
      for (let t = 0; t < 3; t++) for (let i = 0; i < [26, 24, 17][t]; i++) L.push([t, hashI(i, t, 91) * W0 + ox, hashI(i, t, 92) * H0 + oy, t < 1 ? 5 + (hashI(i, t, 73) * 5 | 0) : t < 2 ? 2 + (hashI(i, t, 73) * 7 | 0) : hashI(i, t, 73) * 5 | 0]);
      L.sort((a, c) => a[0] - c[0] || a[2] - c[2]); for (const [t, x, y, n] of L) if (seite(Math.round(x), klemm(Math.round(y - S[n].h / 2), 0, H - 1)) > S[n].w / 2 + 6) stempel(b, S[n], x, y, (c, u, v) => M[v * B + u] === 1 ? misch(c, DUNST, [0.8, 0.66, 0.5][t]) : null);
      // die Stiele der großen Hüte, nach unten immer blasser
      for (const [x, y, br] of [[400, 180, 20], [366, 366, 22], [438, 366, 17], [648, 334, 30], [128, 622, 15]]) b.form(x - br * 1.5 + ox, y + oy, x + br * 1.5 + ox, y + 190 + oy, (u, v) => { const t = (v - oy - y) / 190, a = (u - ox - x - Math.sin(v / 34) * 4) / (br * (0.9 + t * 0.3)); return Math.abs(a) < 1 && M[v * B + u] === 1 ? misch(tonVon(RI, 0.56 - Math.abs(a + 0.3) * 0.32 + (Math.sin(a * 9 + v / 40) > 0.7 ? 0.09 : 0) - Math.max(0, 0.14 - t) * 1.4, u, v, 0.5), DUNST, weich(t) * 0.96) : null; });
      // Pilzfäden, von Wand zu Wand gespannt, mit Tropfen daran
      for (let i = 0; i < 15; i++) { const x = hashI(i, 1, 75) * W0, y = hashI(i, 2, 75) * H0 * 0.8, l = 70 + hashI(i, 3, 75) * 130, s = (hashI(i, 4, 75) - 0.5) * 90, e = 18 + hashI(i, 5, 75) * 34; for (let t = 0; t <= 1; t += 1 / l) { const u = Math.round(x + l * t + ox), v = Math.round(y + s * t + Math.sin(t * 3.14) * e + oy); if (u >= 0 && v >= 0 && u < B && v < H && M[v * B + u] === 1) b.px(u, v, NE[5], 0.6); if (hashI(t * l | 0, i, 76) > 0.95) b.re(u, v + 1, 1, 2, [170, 220, 232]); } }
      for (let i = 0; i < 80; i++) { const x = hashI(i, 1, 77) * W0 + ox, y = hashI(i, 2, 77) * H0 + oy, c = [[120, 226, 206], [190, 156, 255], [255, 176, 130], [140, 186, 255]][i & 3], g = i % 4 === 0; lichtpunkt(b, x, y, g ? 13 : 6, c, 0.34); b.re(x, y, g ? 2 : 1, g ? 2 : 1, c); }
      // der Fels um die Höhle: Falten wie Tropfstein, darin kleine Hüte
      for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < B; x++, i++) if (M[i] === 2 && U.D[i] > 3) setz(i, tonVon(RI, 0.32 + Math.sin((x + rausch2(x, y, 46, 3) * 90) / 13) * 0.08 + (rausch2(x, y, 24, 4) - 0.5) * 0.3 + (hashI(x >> 1, y >> 1, 5) - 0.5) * 0.09, x, y, 0.6));
      // Vorsprünge wie Tropfstein an den Seiten, mit demselben hellen Saum wie die Wand oben
      const NA = new Float32Array(B * H); for (let y = 1; y < H - 1; y++) if (L0[y] >= 0) for (const [K, V, r] of [[L0, VL, 1], [R0, VR, -1]]) { const w = V[y]; if (w < 2) continue; const hang = klemm((V[y + 1] - V[y - 1]) * 0.5, -1, 1), an = weich(w / 5); for (let j = -26; j < w + 5; j++) { const x = K[y] + j * r, i = y * B + x; if (x < 0 || x >= B || (j >= 5 && M[i] !== 1)) continue; const t = w - j; if (j >= w) { b.px(x, y, [22, 18, 54], 0.5 - (j - w) * 0.1); continue; } if (j < -5 && M[i] !== 2) continue;
        const c = tonVon(RI, 0.36 + Math.sin((x + rausch2(x, y, 46, 3) * 90) / 13) * 0.07 + (rausch2(x, y, 9, 4) - 0.5) * 0.24 + (t < 1.6 ? -0.1 : t < 5 ? 0.36 + hang * 0.16 : t < 9 ? 0.14 + hang * 0.16 : hang * 0.08) - weich((t - 9) / 14) * 0.08, x, y, 0.6); setz(i, c); if (j < 0 && M[i] === 2) NA[i] = an * weich((j + 26) / 18); else M[i] = 3; } }
      const G = []; for (let i = 0; i < 260; i++) { const x = hashI(i, 1, 81) * B, y = hashI(i, 2, 81) * H, a = U.D[(y | 0) * B + (x | 0)] / 3; if (a > 22 && rausch2(x, y, 44, 9) > 0.46) G.push([x, y, 3 + (hashI(i, 3, 81) * 7 | 0)]); } G.sort((a, c) => a[1] - c[1]); for (const [x, y, n] of G) { if (n > 3) lichtpunkt(b, x, y - 8, 22, [150, 130, 230], 0.2); stempel(b, S[n], x, y + 6, (c, u, v) => M[v * B + u] === 2 ? misch(c, RI[1], 0.34) : null); }
      for (let i = 0; i < M.length; i++) d[i * 4 + 3] = M[i] === 1 ? 255 : M[i] === 2 ? 255 * Math.max(NA[i], weich((U.D[i] / 3 - 1) / 14)) : M[i] === 3 ? 255 : 0;
      return b;
    },
  };
}

// ---------- Granitas Steilwand: der Berg in Schichten, mit Schneeadern und sehr alten Schnecken ----------
{
  const FE = P3('#3a3246', '#524660', '#6e6070', '#8c7c80', '#ac9c94', '#ccbca8'), WA = P3('#382c40', '#524250', '#705a62', '#8e7470', '#ac9080', '#ccb090'), SN = P3('#6078b0', '#86a2cc', '#a8c2de', '#c8dcee', '#e2eef8', '#f6fbff');
  UMGEBUNG.halle2 = {
    darueber: true,
    malen(k, B, H, ox, oy) {
      const b = new Blatt(B, H), F = weichfeld(k, (c) => c !== '|', 0.16), U = grundriss(k, B, H, ox, oy, (x, y) => F(x, y) > 0.42, 40);
      fuellen(b, U, ox, oy, 0, (x, y, d) => {
        const yy = y + rausch2(x, y, 44, 3) * 34 + (rausch2(x, y, 9, 4) - 0.5) * 6, l = Math.floor(yy / 13), q = yy - l * 13, hoehe = klemm((560 - y) / 560, 0, 1);
        if (y < 330 && d > 5 && d < 26 - y / 22 + rausch2(x, y, 18, 6) * 22 - (y > 180 ? (y - 180) / 8 : 0)) return tonVon(SN, 0.66 + (rausch2(x, y, 14, 7) - 0.5) * 0.5 - d / 130, x, y, 0.6);
        const unten = weich((y - 500) / 80); let c = tonVon(mod(l, 3) ? WA : FE, 0.36 + mod(l * 7, 5) * 0.045 + (q < 1.6 ? 0.12 : q > 11.4 ? -0.16 : 0) * (1 - unten * 0.4) + (rausch2(x, y, 6, 5) - 0.5) * 0.16 - 0.06 * weich(d / 90) - 0.1 * unten, x, y, 0.6);
        // Schneeadern und Schnee auf den Absätzen: halb im Stein, an den Enden laufen sie dünn aus
        const ad = Math.abs(rausch2(x / 1.7 + y * 0.4, y, 52, 9) - 0.5), da = weich((rausch2(x, y, 30, 12) - 0.5) / 0.22), br = (0.002 + hoehe * 0.013) * da; if (d > 24 && ad < br) c = misch(c, tonVon(SN, 0.44 + hoehe * 0.16 + (rausch2(x, y, 5, 7) - 0.5) * 0.3, x, y, 0.6), 0.56 * weich((br - ad) / br * 2.4) * weich(da * 2));
        const la = weich((rausch2(x, l * 9, 36, 13) - 0.58) / 0.2); if (hoehe > 0.2 && mod(l, 5) === 2 && q < (2 + hoehe * 4 * rausch2(x, l, 16, 8)) * la) c = misch(c, tonVon(SN, 0.6 - q * 0.06, x, y, 0.5), 0.3 + la * 0.3);
        // unten an der Tür steht der Raum auf einem Absatz: ringsum kühler Schatten im Fels
        return unten ? misch(misch(c, [58, 54, 88], 0.26 * unten), [40, 34, 58], 0.74 * unten * Math.exp(-d * d / 150)) : c;
      });
      // Ammoniten im Stein
      for (const [x, y, r, s] of [[52, 90, 24, 0.4], [548, 170, 19, 2], [70, 268, 15, 1.2], [560, 330, 13, 3], [96, 26, 12, 4], [500, 40, 17, 5], [24, 420, 12, 0.6], [590, 60, 12, 1]]) b.form(x - r + ox, y - r + oy, x + r + ox, y + r + oy, (p, q) => { const X = p - ox - x, Y = q - oy - y, e = Math.hypot(X, Y) / r; if (e > 1) return null; const w = Math.atan2(Y, X) + s, g = mod(Math.log(e + 0.03) * 1.9 - w / 6.283, 1); if (e > 0.9 && g > 0.5) return null; return tonVon(WA, 0.42 + Math.sin(g * 3.14) * 0.3 - (g < 0.12 ? 0.3 : 0) - (X + Y) / r * 0.09 + (Math.sin(w * 15 + e * 4) > 0.5 ? 0.1 : 0), p, q, 0.5); });
      einblenden(b, U, 10, 32, (y) => weich((y - 500) / 80)); return b;
    },
  };
}

// ---------- Gebirgons Rücken: Schuppen und Moos gehen weiter, statt im Dunkeln zu enden ----------
{
  const GO = P3('#4a2c1c', '#80502a', '#b88040', '#e0b058', '#f6d888', '#fff4c8'), GR = P3('#24482c', '#3a6c38', '#5c9448', '#8cbc60', '#c4dc8c', '#f0fac8');
  UMGEBUNG.rueckgrat1 = {
    darueber: true,
    malen(k, B, H, ox, oy) {
      const b = new Blatt(B, H), F = raster(k, { grenze: 0.46, unruhe: 0.05 }), U = grundriss(k, B, H, ox, oy, (x, y) => y > 670 ? x > 190 && x < 226 && y < 700 : F(x, y), 40);
      fuellen(b, U, ox, oy, 8, (x, y, d) => { const f = d + (rausch2(x, y, 40, 5) - 0.5) * 16, r = Math.floor(f / 30), q = f / 30 - r, v = 0.5 - Math.min(d, 40) / 210 - (q < 0.12 ? 0.16 : 0) + (q > 0.12 && q < 0.3 ? 0.1 : 0) - q * 0.12; return r % 3 === 1 ? tonVon(GR, v * 0.86 + (rausch2(x, y, 4, 6) - 0.5) * 0.26, x, y, 0.6) : schuppe(x + r * 7, y * 1.1, 20, GO, v - 0.06); });
      einblenden(b, U, 8, 26); return b;
    },
  };
  UMGEBUNG.rueckgrat3 = {
    darueber: true,
    malen(k, B, H, ox, oy) {
      const b = new Blatt(B, H), U = grundriss(k, B, H, ox, oy, raster(k, { zu: '|', grenze: 0.44, unruhe: 0.05 }), 22);
      fuellen(b, U, ox, oy, 8, (x, y, d) => { const f = d + (rausch2(x, y, 34, 5) - 0.5) * 18, q = mod(f / 26, 1), fern = weich((d - 18) / 60), st = (1 - fern * 0.7) * (d > 40 && mod(Math.floor(f / 26), 2) ? 0.3 : 1);      // die goldenen Wellen werden nach außen schwächer und seltener, die Schuppen matter
        return misch(schuppe(x, y * 1.1, 17, GO, 0.6 - Math.min(d, 38) / 170 + (q < 0.16 ? -0.2 : q < 0.36 ? 0.17 : 0) * st - q * 0.1 * st + (x + y < 500 ? 0.03 : -0.04)), [116, 76, 42], 0.1 + fern * 0.48); });
      einblenden(b, U, 8, 26); return b;
    },
  };
}

// ---------- Tiefatems Schlafzimmer: draußen liegen die Falten der Bettdecke, und über dem Bett ziehen Schäfchenwolken ----------
{
  const VI = P3('#241c4c', '#362c6a', '#4c4288', '#665aa4', '#8a7ec0', '#b4aade'), DE = P3('#222a66', '#303e84', '#4454a0', '#5e70b8', '#8496cc', '#b2c0e4'), RO = P3('#40204e', '#5e2e66', '#80447e', '#a06094', '#bc88ac', '#d8b4c8'), PE = P3('#24344e', '#344a66', '#4a6680', '#66849a', '#8ca6b4', '#b8ccd2'), GE = P3('#6c4a20', '#a07838', '#c8a050', '#e4c474', '#f4e0a4', '#fff4d0');
  UMGEBUNG.schlaf1 = {
    darueber: true,
    malen(k, B, H, ox, oy) {
      const b = new Blatt(B, H), F0 = raster(k, { grenze: 0.46, unruhe: 0.03 }), U = grundriss(k, B, H, ox, oy, (x, y) => y > 414 ? x > 318 && x < 354 && y < 444 : F0(x, y), 90), G = 62;
      const muster = (x, y) => {
        // die Decke fällt in Falten: das Muster wird mitgezogen, das Licht liegt auf den Rücken
        const w = (x * 0.55 + y) / 25 + Math.sin(x / 61) * 1.5 + (rausch2(x, y, 70, 4) - 0.5) * 2.4, fa = Math.sin(w), u = x + Math.cos(w) * 6 + Math.sin(y / 47) * 8 + 620, v = y + Math.cos(w) * 8 + Math.sin(x / 58) * 9 + 620, i = Math.floor(u / G), j = Math.floor(v / G), a = u - i * G, c = v - j * G, n = (i * 2 + j * 3) % 5, P = [VI, DE, RO, VI, PE][n], e = Math.min(a, c, G - a, G - c); let t = 0.4 + fa * 0.13 + (rausch2(x, y, 3, 3) - 0.5) * 0.12;
        if (e < 1.3) return tonVon(P, t - 0.24, x, y, 0.5); if (e > 4 && e < 5.4 && mod(a + c, 8) < 4.6) return tonVon(GE, 0.4 + fa * 0.12, x, y, 0.4); t += e < 4 ? 0.08 : 0;
        const X = a - G / 2, Y = c - G / 2, h = hashI(i, j, 6); if (h < 0.3) { if (Math.hypot(X, Y) < 13 && Math.hypot(X - 6, Y - 3) > 11) return tonVon(GE, 0.5 + fa * 0.14, x, y, 0.4); } else if (h < 0.55) { const r = Math.hypot(X, Y), z = Math.abs(mod(Math.atan2(Y, X) * 5 / 6.283 + 0.25, 1) - 0.5) * 2; if (r < 6 + z * 8) t += 0.24; } else if (h < 0.8) { if (Math.hypot(mod(a, 15.5) - 7.7, mod(c, 15.5) - 7.7) < 2.6) t += 0.2; } else if (mod(a + c, 12) < 4) t += 0.1;
        return tonVon(P, t, x, y, 0.6);
      };
      fuellen(b, U, ox, oy, 9, (x, y, d) => misch(muster(x, y), VI[1], 0.22 + 0.2 * Math.exp(-(d - 9) / 9)));
      einblenden(b, U, 9.5, 14); return b;
    },
  };
  UMGEBUNG.schlaf3 = {
    darueber: true,
    malen(k, B, H, ox, oy) {
      const b = new Blatt(B, H), F = weichfeld(k, (c, x, y) => c !== '|' || (y < 3 && y > 0 && x > 2 && x < 21), 0.07), U = grundriss(k, B, H, ox, oy, (x, y) => F(x, y) > 0.42 && y > 40, 0);
      fuellen(b, U, ox, oy, 8, (x, y) => { if (hashI(x >> 1, y >> 1, 15) > 0.9975) return GE[4]; return tonVon(VI, 0.24 + (rausch2(x, y * 1.4, 40, 5) - 0.5) * 0.4 + (rausch2(x, y, 9, 6) - 0.5) * 0.1, x, y, 0.7); });
      const wolke = (x, y, s, n, schaf) => { for (let i = 0; i < 8; i++) { const a = (i - 3.5) / 3.5, r = s * (0.34 + (1 - a * a) * 0.3 + hashI(i, n, 3) * 0.1); b.kugel(x + a * s * 1.3 + ox, y - r * 0.5 + (hashI(i, n, 5) - 0.5) * s * 0.3 + oy, r * 1.2, r, VI, { v: 0.14, rausch: 0.12, ab: y + s * 0.24 + oy }); } if (schaf) { const u = x + schaf * s * 1.45 + ox, v = y - s * 0.42 + oy, g = s * 0.3; for (const f of [-0.8, -0.45, 0.35, 0.7]) b.re(x + f * s + ox, y + s * 0.22 + oy, 2, 5, VI[2]); for (const f of [-1, 1]) b.kugel(u + f * g * 1.3, v - g * 0.3, g * 0.62, g * 0.36, RO, { rausch: 0 }); b.kugel(u, v, g * 0.95, g * 1.15, RO, { v: 0.12, rausch: 0 }); b.kugel(u, v - g, g * 0.9, g * 0.6, VI, { v: 0.3, rausch: 0.1 }); for (const f of [-1, 1]) b.re(u + f * g * 0.45 - 1, v + g * 0.1, 2, 1, VI[0]); } };
      for (const [x, y, s, n, h] of [[40, 40, 20, 1, 1], [700, 30, 18, 2], [756, 70, 17, 3, -1], [6, 90, 15, 4], [24, 330, 20, 5], [98, 348, 17, 6, 1], [744, 326, 22, 7], [660, 346, 17, 8, -1], [330, 14, 13, 9, 1], [520, 12, 14, 10], [180, 8, 13, 11], [4, 246, 14, 12], [772, 250, 14, 13], [420, 354, 13, 14], [250, 352, 13, 15, -1]]) wolke(x, y, s, n, h);
      einblenden(b, U, 8, 26); return b;
    },
  };
}
}
