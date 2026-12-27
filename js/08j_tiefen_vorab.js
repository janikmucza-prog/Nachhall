'use strict';
// ===================================================================
// NACHHALL  -  Eigene Bilder für den Tempel auf dem Rückgrat (rueckgrat1, rueckgrat2) und das Schlafzimmer (schlaf1, schlaf2)
// Aufbau wie js/08j_alte_raeume.js: RAUM[id] = { boden(k), dinge(k), stimmung(k, kx, ky), leben(k, X, kx, ky), worte }. Diese Datei meldet ihre Räume dort an
// (AR_PRUEFUNG.RAUM), das Einhängen macht jene Datei, von dort kommt auch das Malwerkzeug. Grundrisse: js/05a_biotope.js.
// ===================================================================
{
const { RAUM, MALZEUG } = window.AR_PRUEFUNG, { Blatt, rausch2, P3, klemm, ding, weichfeld, raster, raumMalen, licht, dielen, verzogen, schein, stell } = MALZEUG;
const NEU = [];                                      // die Räume dieser Datei
// Der Boden wird nur neu gemalt, wenn sich wirklich etwas daran ändert (stand), nicht bei jedem Vorhang und jeder Kiste
const neu = (id, R) => { const malen = R.boden; let c = null, s; R.boden = (k) => { const z = R.stand ? R.stand(k) : 0; if (c && c[0].width && s === z) return c; c = malen(k); s = z; return c; }; RAUM[id] = R; NEU.push(id); };
// goldene Schuppen wie bei Gebirgon: Reihen, die sich überdecken, g = Breite
const schuppe = (x, y, g, P, v) => { const e = g * 0.62, r = Math.floor(y / e), s = x + (r & 1) * g / 2, n = Math.floor(s / g), a = (s - n * g) / g * 2 - 1, c = (y - r * e) / e, u = 1 - a * a * 0.8, dr = c > u; let w = v + (hashI(n + (dr && a > 0 ? 1 : 0), r + (dr ? 1 : 0), 5) - 0.5) * 0.2; if (dr) w += c - u < 0.1 ? -0.3 : 0.14; else w += 0.02 - c * 0.16 - a * 0.08 + (u - c < 0.13 ? 0.2 : 0); return tonVon(P, w + (rausch2(x, y, 5, 4) - 0.5) * 0.12, x, y, 0.5); };
// Punkte gleichmäßig auf einem weichen Weg: [x, y, Richtung]
const weg = (L, ab) => { const A = []; let r = 0; for (let i = 0; i < L.length - 1; i++) { const p0 = L[Math.max(0, i - 1)], p1 = L[i], p2 = L[i + 1], p3 = L[Math.min(L.length - 1, i + 2)]; let v = p1; for (let j = 1; j <= 24; j++) { const t = j / 24, k = (a, b, c, d) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), q = [k(p0[0], p1[0], p2[0], p3[0]), k(p0[1], p1[1], p2[1], p3[1])]; r += Math.hypot(q[0] - v[0], q[1] - v[1]); if (r >= ab) { r = 0; A.push([q[0], q[1], Math.atan2(q[1] - v[1], q[0] - v[0])]); } v = q; } } return A; };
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
      // Früher kam man seitlich an den Ranken vorbei. Wer so nach oben gelangt ist, stünde jetzt dahinter fest: für den ist die Aufgabe erledigt
      ankunft(k) { if (fl('tritt')) return; const [a, b] = k.tore.find(t => t[2] === 'gipfel'), da = new Set([a + ',' + b]), offen = [[a, b]]; while (offen.length) { const [x, y] = offen.pop(); for (const [u, v] of N4) { const p = (x + u) + ',' + (y + v), c = (k.z[y + v] || [])[x + u]; if (c === undefined || FEST.includes(c) || da.has(p)) continue; da.add(p); offen.push([x + u, y + v]); } } const c = kachel(W.s.x, W.s.y); if (!da.has(W.s.x + ',' + W.s.y) && c && !FEST.includes(c)) { SP.flags.tritt = 1; vorhang(k, 'tritt'); } },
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
// ---------- Einhängen ----------
EXTRA_BILD.at_nichts = () => null; for (const id of NEU) for (const e of KARTEN[id].extras || []) e.bild = 'at_nichts';      // diese Dinge malen die Räume selbst
for (const id of NEU) { const k = KARTEN[id], T = k.taten = k.taten || {}; for (const p in RAUM[id].worte || {}) if (!T[p]) T[p] = 'arWorte'; }
}
