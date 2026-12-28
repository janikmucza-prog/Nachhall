'use strict';
// ===================================================================
// NACHHALL  -  Die Kreatur an deiner Seite: laufen, hüpfen, schweben, kriechen, und der Ritt übers Wasser
// Der Begleiter hat kein eigenes Tempo. Er legt seinen Schritt genau in der Zeit zurück, in der die Figur ihren macht, darum bleibt er auch beim Rennen dran.
// Alles hier ist Anzeige, bis auf partnerSchritt. Wo man reiten darf, steht in 08g_hallen.js (RITT) und 08g_laender.js (schwimm)
// ===================================================================
const GANGARTEN = {
  schweb: ['vogelflug', 'falter', 'geist', 'wolke', 'orb', 'fisch', 'rochen', 'qualle', 'wal', 'maske', 'stern', 'wirbel', 'flamme', 'krake', 'eule'],
  huepf: ['frosch', 'kugel', 'tropfen', 'pflanze', 'blume', 'pilz', 'kaktus', 'kokon', 'vogelseite', 'kristall', 'glocke', 'urne', 'totem', 'gong', 'tafel', 'gabel', 'baum', 'robbe', 'pinguin'],
  kriech: ['schlange', 'raupe', 'schnecke'],
};
const HUEPFER = ['Mümmel', 'Sprungohr', 'Weitsatz', 'Grashupf'];
function gangart(nr) { const w = WESEN[nr]; if (HUEPFER.includes(w.name)) return 'huepf'; for (const g in GANGARTEN) if (GANGARTEN[g].includes(w.arche)) return g; return 'lauf'; }

// ---------- Schritt halten ----------
function partnerSchritt() {
  if (!W.partner || !SP.team.length) return; const p = W.partner, s = W.s, zx = p.x * TS, zy = p.y * TS;
  if (p.herz > 0) p.herz--;
  if (s.geht > 0) {
    const vx = s.vx ?? (s.x - DX[s.dir]), vy = s.vy ?? (s.y - DY[s.dir]);
    if ((vx !== s.x || vy !== s.y) && (vx !== p.x || vy !== p.y)) {                     // neuer Schritt: dorthin, wo die Figur eben noch stand
      const dx = vx * TS - p.px, dy = vy * TS - p.py; if (Math.abs(dx) + Math.abs(dy) > 6 * TS) { p.px = vx * TS; p.py = vy * TS; }
      p.vonX = p.px; p.vonY = p.py; p.voll = s.geht + 1; p.nass = p.schwimmt && kachel(p.x, p.y) === '~'; p.schwimmt = false; p.satz = Math.abs(dx) + Math.abs(dy) > TS * 1.5; p.x = vx; p.y = vy; if (dx || dy) p.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 2 : 3) : (dy < 0 ? 1 : 0); p.voll = Math.max(p.voll, s.geht > 16 ? 32 : 16);
    }
  }
  const ax = p.px, ay = p.py;
  if (p.voll) { const q = Math.min(1, Math.max(0, 1 - s.geht / p.voll)), nx = p.x * TS, ny = p.y * TS; p.px = p.vonX + (nx - p.vonX) * q; p.py = p.vonY + (ny - p.vonY) * q; p.q = q; if (q >= 1) { p.px = nx; p.py = ny; p.voll = 0; } }
  else if (p.px !== zx || p.py !== zy) { const dx = zx - p.px, dy = zy - p.py, l = Math.hypot(dx, dy), t = Math.max(1.2, l / 8); if (l <= t) { p.px = zx; p.py = zy; } else { p.px += dx / l * t; p.py += dy / l * t; } }
  const weg = Math.abs(p.px - ax) + Math.abs(p.py - ay); p.weg = (p.weg || 0) + Math.min(4, weg); p.eil = weg > 1.5; p.ruhe = weg ? 0 : (p.ruhe || 0) + 1;
  if (p.eil && !W.karte.innen && !W.ritt && bildNr % 5 === 0 && !',~'.includes(kachel(p.x, p.y))) (W.tapser = W.tapser || []).push({ x: p.px * 2 + 16 + (Math.random() - 0.5) * 10, y: p.py * 2 + 29, t: 0 });
  if (p.ruhe === 50 && s.geht <= 0) { const dx = s.x - p.x, dy = s.y - p.y; if (Math.abs(dx) + Math.abs(dy) === 1) p.dir = dy > 0 ? 0 : dy < 0 ? 1 : dx < 0 ? 2 : 3; }      // steht man eine Weile, dreht er sich zu dir um
}

// ---------- Laufbilder: aus dem kleinen Bild der Kreatur, links und rechts hebt abwechselnd ein Bein ----------
const GANG_CACHE = {};
function leinwand(b, h) { const c = document.createElement('canvas'); c.width = b; c.height = h; return c; }
function bildRand(c) {                               // die belegte Fläche eines Bildes: { x0, y0, x1, y1, d }
  const w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 60) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < x0) { x0 = y0 = 0; x1 = w - 1; y1 = h - 1; } return { x0, y0, x1, y1, d, w, h };
}
function gangBild(nr, sicht, glanz, zu) {            // drei Bilder nebeneinander: steht, linkes Bein oben, rechtes Bein oben
  const key = nr + sicht + (glanz ? 'g' : '') + (zu ? 'z' : ''); if (GANG_CACHE[key]) return GANG_CACHE[key];
  const b = wesenBild(nr, sicht, glanz, true, zu), r = bildRand(b), c = leinwand(b.width * 3, b.height), g = c.getContext('2d'), h = r.y1 - r.y0 + 1, bein = Math.max(4, Math.round(h * 0.24)), yb = r.y1 - bein + 1, mitte = Math.round((r.x0 + r.x1 + 1) / 2);
  for (let n = 0; n < 3; n++) { const X = n * b.width; g.drawImage(b, 0, 0, b.width, yb, X, 0, b.width, yb); for (const l of [0, 1]) { const x = l ? mitte : 0, w = l ? b.width - mitte : mitte, hoch = n === l + 1 ? 3 : 0; g.drawImage(b, x, yb + hoch, w, b.height - yb - hoch, X + x, yb, w, b.height - yb - hoch); } }
  return GANG_CACHE[key] = { b: c, w: b.width, h: b.height, r: { x0: r.x0, y0: r.y0, x1: r.x1, y1: r.y1 } };
}
// Malt die Kreatur mit den Füßen auf fy, Mitte mx. o: { nr, glanz, dir, weg, geht, uhr, ruhe, froh }
function maleGang(X, mx, fy, o) {
  const art = gangart(o.nr), schlaf = o.ruhe > 1500, zu = schlaf || (bildNr + o.nr * 53) % 210 < 7, G = gangBild(o.nr, o.dir === 1 ? 'r' : 'f', o.glanz, zu), u = bildNr + o.nr * 17, atem = Math.sin(u / (schlaf ? 34 : 22)), froh = o.froh ? Math.abs(Math.sin(bildNr / 6)) * 6 : 0;
  let hoch = froh, sx = 1, sy = 1, n = 0, dreh = 0; const F = G.r.y1 + 1, P = o.weg || 0;
  if (art === 'schweb') { hoch += 5 + Math.sin(u / 15) * 2.4; if (['vogelflug', 'falter', 'eule'].includes(WESEN[o.nr].arche)) { sx = 1 - 0.09 * (0.5 + 0.5 * Math.sin(u / (o.geht ? 2.4 : 4.5))); sy = 2 - sx; } if (o.geht) dreh = o.dir === 3 ? 0.09 : o.dir === 2 ? -0.09 : 0; }
  else if (art === 'huepf') { if (o.geht) { const q = Math.abs(Math.sin(P / 16 * Math.PI)); hoch += q * 7; sy = 0.9 + q * 0.16; sx = 1.1 - q * 0.14; } else sy = 1 + atem * 0.025; }
  else if (art === 'kriech') { if (!o.geht) sy = 1 + atem * 0.03; }
  else if (o.geht) { n = [1, 0, 2, 0][Math.floor(P / 5) & 3]; if (!n) hoch += 2; dreh = n === 1 ? -0.05 : n === 2 ? 0.05 : 0; } else sy = 1 + atem * 0.025;
  X.save(); X.fillStyle = 'rgba(16,24,20,0.28)'; X.beginPath(); { const k = 1 - Math.min(0.45, hoch / 22); X.ellipse(mx, fy, Math.min(17, (G.r.x1 - G.r.x0) * 0.42) * k, 4.4 * k, 0, 0, 7); X.fill(); }
  X.translate(mx, fy - Math.round(hoch)); if (dreh) X.rotate(dreh); X.scale(o.dir === 3 ? -sx : sx, sy); const m = (G.r.x0 + G.r.x1 + 1) / 2;
  if (art === 'kriech' && o.geht) for (let x = 0; x < G.w; x += 3) X.drawImage(G.b, x, 0, 3, G.h, x - m, -F - Math.max(0, Math.sin(x * 0.32 + P * 0.42)) * 3, 3, G.h);
  else X.drawImage(G.b, n * G.w, 0, G.w, G.h, -m, -F, G.w, G.h);
  X.restore();
  if (schlaf && art !== 'schweb') { const t = (bildNr % 110) / 110; X.globalAlpha = 1 - t; X.fillStyle = '#f4f8ff'; const zx = Math.round(mx + 12 + t * 7), zy = Math.round(fy - (F - G.r.y0) - 2 - t * 12); X.fillRect(zx, zy, 5, 1); X.fillRect(zx + 3, zy + 1, 1, 1); X.fillRect(zx + 2, zy + 2, 1, 1); X.fillRect(zx + 1, zy + 3, 1, 1); X.fillRect(zx, zy + 4, 5, 1); X.globalAlpha = 1; }
}
function maleBegleiter(X, kx, ky) {
  const p = W.partner, w = SP.team[0], x = p.px * 2 - kx, y = p.py * 2 - ky; if (W.sprungW) return;
  if (p.schwimmt && !p.voll && kachel(p.x, p.y) === '~') { maleSchwimmer(X, x + 16, y + 22, w, p.dir, false, null); return; }                            // du bist schon an Land, er noch nicht
  const satz = p.voll && p.nass ? Math.sin((p.q || 0) * Math.PI) * 16 : 0, weit = p.voll && p.satz ? Math.sin((p.q || 0) * Math.PI) * 12 : 0;      // aus dem Wasser oder über eine Kante springt er
  maleGang(X, Math.round(x) + 16, Math.round(y) + 29 - Math.round(satz + weit), { nr: w.nr, glanz: w.glanz, dir: p.dir, weg: p.weg, geht: !!p.voll || p.ruhe === 0, ruhe: p.ruhe || 0, froh: p.herz > 0 });
}
function maleTritte(X, kx, ky) { for (let i = (W.tapser || []).length - 1; i >= 0; i--) { const t = W.tapser[i]; if (++t.t > 18) { W.tapser.splice(i, 1); continue; } const q = t.t / 18; X.fillStyle = 'rgba(244,236,214,' + (0.5 * (1 - q)).toFixed(2) + ')'; X.beginPath(); X.ellipse(t.x - kx, t.y - ky - q * 5, 2 + q * 3.5, 1.5 + q * 2.4, 0, 0, 7); X.fill(); } }

// ===================================================================
// DER RITT: Dein eigenes Wasserwesen trägt dich. Es liegt im Wasser, nicht darauf: unter der Linie sieht man nur sein Spiegelbild
// ===================================================================
const REIT_CACHE = {};
function reitBild(nr, dir, glanz) {                // doppelt fein: { b, w, h, sx, sy } in Bildpunkten der Karte. sx/sy ist der Platz auf dem Rücken, h die Höhe über Wasser
  const sicht = dir === 1 ? 'r' : 'f', quer = dir > 1, key = nr + sicht + (quer ? 'q' : '') + (glanz ? 'g' : ''); if (REIT_CACHE[key]) return REIT_CACHE[key];
  const q = wesenBild(nr, sicht, glanz), r = bildRand(q), bw = r.x1 - r.x0 + 1, bh = r.y1 - r.y0 + 1, f = Math.min(1, Math.max(0.5, 66 / bw)), eng = quer ? 1 : 0.8, fx = f * eng;                     // auf dich zu und von dir weg ist es schmaler als von der Seite
  let M = 0, sitz = 0; for (let y = r.y0; y <= r.y1; y++) for (let x = r.x0; x <= r.x1; x++) if (r.d[(y * r.w + x) * 4 + 3] > 60) { M++; sitz += x; } sitz = Math.round(sitz / Math.max(1, M));
  const oben = (x) => { for (let y = r.y0; y <= r.y1; y++) if (r.d[(y * r.w + x) * 4 + 3] > 60) return y; return r.y1; }, H = []; for (let x = sitz - 7; x <= sitz + 7; x++) H.push(oben(Math.max(r.x0, Math.min(r.x1, x)))); H.sort((a, b) => a - b); const ruecken = H[7];
  const linie = Math.round(Math.min(r.y1 - bh * 0.2, ruecken + 26 / f)), unten = Math.min(r.y1 + 1, linie + Math.ceil(9 / f)), w = Math.ceil(bw * fx), h = Math.ceil((unten - r.y0) * f), c = leinwand(w * 2, h * 2), g = c.getContext('2d'); g.imageSmoothingEnabled = f !== 0.5 && f !== 1; g.imageSmoothingQuality = 'high';
  g.drawImage(q, r.x0, r.y0, bw, unten - r.y0, 0, 0, w * 2, h * 2);
  // wie breit der Körper an der Wasserlinie ist
  let a = bw, e = 0; for (let x = 0; x < bw; x++) if (r.d[(Math.min(r.y1, linie - 2) * r.w + r.x0 + x) * 4 + 3] > 60) { a = Math.min(a, x); e = Math.max(e, x); } if (e <= a) { a = 0; e = bw; }
  return REIT_CACHE[key] = { b: c, w, h, l: Math.round((linie - r.y0) * f), sx: (sitz - r.x0) * fx, sy: (linie - ruecken) * f, a: a * fx, e: e * fx };
}
// Schwimmende Kreatur, Mitte des Sitzes auf mx, Wasserlinie auf wy. reiter: malt die Figur, bekommt die Höhe des Rückens
function maleSchwimmer(X, mx, wy, w, dir, faehrt, reiter) {
  const R = reitBild(w.nr, dir, w.glanz), sp = dir === 3, u = bildNr, wipp = Math.sin(u / 17) * 1.7 + (faehrt ? Math.sin(u / 6) * 0.7 : 0), amp = faehrt ? 1.5 : 0.7, tempo = faehrt ? 0.26 : 0.09, S = 2, kopfLinks = dir !== 1;
  const links = sp ? mx - (R.w - R.sx) : mx - R.sx, welle = (x) => Math.sin(u * tempo + (kopfLinks ? -x : x) * 0.11) * amp * (0.35 + 0.65 * (kopfLinks ? x / R.w : 1 - x / R.w)), bauch = (x) => { const t = (x - (R.a + R.e) / 2) / Math.max(8, (R.e - R.a) / 2 + 2); return Math.abs(t) >= 1 ? 0 : 4.5 * Math.sqrt(1 - t * t); }, ziel = (x) => sp ? links + R.w - x - S : links + x;
  // Schatten und Spiegelbild im Wasser
  const m0 = (R.a + R.e) / 2, bx = sp ? links + R.w - m0 : links + m0, br = (R.e - R.a) / 2; X.save(); X.fillStyle = 'rgba(8,40,64,0.34)'; X.beginPath(); X.ellipse(bx, wy + 5, br + 5, 7.5, 0, 0, 7); X.fill();
  X.globalAlpha = 0.2; for (let q = 0; q < 14; q += 1) { const sy = (R.l - q * 1.7) * 2; if (sy < 2) break; X.drawImage(R.b, 0, sy - 2, R.w * 2, 2, links + Math.sin(u / 9 + q * 0.8) * (0.6 + q * 0.16), wy + 5 + q, R.w, 1); } X.globalAlpha = 1;
  // der Körper in schmalen Streifen: eine Welle läuft vom Kopf zum Schwanz, unten schneidet ihn das Wasser rund ab
  const streifen = (ab) => { for (let x = 0; x < R.w; x += S) { const o = wipp + welle(x), unten = Math.min(R.h, R.l + bauch(x) - o); if (unten <= ab) continue; if (sp) { X.save(); X.translate(ziel(x) + S, wy - R.l + o); X.scale(-1, 1); X.drawImage(R.b, x * 2, ab * 2, S * 2, (unten - ab) * 2, 0, ab, S, unten - ab); X.restore(); } else X.drawImage(R.b, x * 2, ab * 2, S * 2, (unten - ab) * 2, ziel(x), wy - R.l + o + ab, S, unten - ab); } };
  const sitz = () => reiter && reiter(wy - R.sy + wipp + welle(R.sx));
  streifen(0); if (reiter) { sitz(); streifen(Math.min(R.l - 5, R.l - R.sy + 5)); }                // die Beine stecken links und rechts am Rücken
  // Schaum dort, wo der Körper ins Wasser taucht, und zwei Ringe, die langsam aufgehen
  for (let x = Math.floor(R.a) - 2; x <= R.e + 2; x += 2) { const t = Math.sin(x * 0.9 + u / 7) + Math.sin(x * 0.37 - u / 11), b = wy + bauch(x); if (t > -0.9) { X.fillStyle = t > 0.5 ? '#ffffff' : '#c8ecf6'; X.fillRect(Math.round(ziel(x)), Math.round(b + (t > 1.2 ? -1 : 0)), S, t > 0.9 ? 2 : 1); } }
  for (const v of [0, 0.5]) { const q = (u / (faehrt ? 46 : 90) + v) % 1; X.strokeStyle = 'rgba(206,240,250,' + (0.5 * (1 - q)).toFixed(2) + ')'; X.lineWidth = 1; X.beginPath(); X.ellipse(bx, wy + 3, br + 3 + q * 13, 5 + q * 7, 0, 0.15, Math.PI - 0.15); X.stroke(); }
  if (faehrt) { const v = [[0, 1], [0, -1], [-1, 0], [1, 0]][dir], t = (u >> 2) & 1; X.fillStyle = '#ffffff'; if (v[0]) { const k = bx + v[0] * (br + 2); for (const [a, b, c] of [[0, -1, 3], [1, 1, 3], [-1, 3, 4], [-3, 5, 5], [-7, 7, 5]]) X.fillRect(Math.round(k + v[0] * (a + t) - (v[0] < 0 ? 0 : c)), Math.round(wy + b), c, a % 2 ? 1 : 2); } else for (const l of [-1, 1]) for (let q = 0; q < 4; q++) X.fillRect(Math.round(bx + l * (4 + q * 5 + t) - 2), Math.round(wy + (v[1] > 0 ? 9 - q * 1.6 : -1 + q * 1.4)), 4, q < 2 ? 2 : 1); }
  X.restore();
}
// Die Figur im Sitzen: Beine angewinkelt
function reiterBild(X, dir, mx, sitz, lehnt) { const b = figurBild(LOOK.spieler), x = dir * FIG_FRAMES * FIG_W, H = 43; X.save(); X.translate(mx, sitz + 9); if (lehnt) X.rotate(lehnt); X.drawImage(b, x, H, FIG_W, FIG_H - H, -FIG_W / 2, -6, FIG_W, 7); X.drawImage(b, x, 0, FIG_W, H, -FIG_W / 2, -6 - H, FIG_W, H); X.restore(); }
function maleRitt(X, x, y) {
  const s = W.s, geht = s.geht > 0, q = geht ? 1 - s.geht / 16 : 1, ab = geht && kachel(s.x, s.y) !== '~', auf = geht && W.aufsprung;
  if (auf || ab) {                                   // beim Aufsitzen wartet das Wesen draußen, beim Absteigen bleibt es am Ufer zurück
    const wx = (auf ? s.x : s.vx) * 32 + x - s.px * 2, wy = (auf ? s.y : s.vy) * 32 + y - s.py * 2, R = reitBild(W.ritt.nr, s.dir, W.ritt.glanz), hoehe = (R.sy - 6) * (auf ? q : 1 - q);
    const wesen = () => maleSchwimmer(X, wx + 16, wy + 22, W.ritt, s.dir, false, null), mensch = () => X.drawImage(figurBild(LOOK.spieler), (s.dir * FIG_FRAMES + 1) * FIG_W, 0, FIG_W, FIG_H, Math.round(x) - 8, Math.round(y - 24 - Math.sin(q * Math.PI) * 17 - hoehe), FIG_W, FIG_H); wesen(); mensch(); return;
  }
  W.aufsprung = false; const faehrt = geht || bildNr - (s.lief || -99) < 4; maleSchwimmer(X, x + 16, y + 22, W.ritt, s.dir, faehrt, (h) => reiterBild(X, s.dir, Math.round(x) + 16, Math.round(h), faehrt ? (s.dir === 3 ? 0.07 : s.dir === 2 ? -0.07 : 0) : 0));
}
function kielwasser(X, kx, ky) {                     // zwei Schaumspuren, die hinter euch auseinanderlaufen, und Tropfen am Bug
  const s = W.s, K = W.kiel = W.kiel || [], G = W.gischt = W.gischt || []; if (W.ritt && s.geht > 0 && kachel(s.x, s.y) === '~' && kachel(s.vx, s.vy) === '~') { if (W.kielBild !== bildNr) { W.kielBild = bildNr; K.push({ x: s.px * 2 + 16, y: s.py * 2 + 26, d: s.dir, t: 0 }); if (bildNr % 3 === 0) for (const l of [-1, 1]) G.push({ x: s.px * 2 + 16 + DX[s.dir] * 24 + (DX[s.dir] ? 0 : l * 14), y: s.py * 2 + 24 + DY[s.dir] * 6 + (DX[s.dir] ? l * 3 : 0), vx: DX[s.dir] * 0.8 + (DX[s.dir] ? 0 : l * 0.9) + (Math.random() - 0.5) * 0.6, vy: -1.1 - Math.random() * 0.8, t: 0 }); } }
  for (let i = K.length - 1; i >= 0; i--) { const p = K[i]; if (p.bild !== bildNr) { p.bild = bildNr; p.t++; } if (p.t > 62) K.splice(i, 1); }
  for (const p of K) {                               // die Spur läuft auseinander, wird dünner und zerfällt in einzelne Flocken
    const a = p.t / 62, quer = p.d > 1, r = hashI(p.x | 0, p.y | 0, 9), px = p.x - kx - DX[p.d] * 8, py = p.y - ky - (p.d ? -4 : 8), fleck = (l, o, lang, dick) => { if (quer) X.fillRect(Math.round(px + l), Math.round(py + o), lang, dick); else X.fillRect(Math.round(px + o), Math.round(py + l), dick, lang); };
    if (p.t < 4) continue; const o = (quer ? 5 : 8) + p.t * (quer ? 0.2 : 0.46), z = Math.sin((p.x + p.y) * 0.16) * 1.8 * a;
    for (const l of [-1, 1]) { X.fillStyle = 'rgba(112,190,212,' + (0.5 * (1 - a)).toFixed(2) + ')'; fleck(0, l * (o - 2) + z, 4, 2); if (hashI(p.x | 0, p.y | 0, 20 + l) > a * 0.95) { X.fillStyle = 'rgba(240,251,255,' + (0.9 * (1 - a * a)).toFixed(2) + ')'; fleck(0, l * o + z, a < 0.5 ? 4 : 2, a < 0.22 ? 2 : 1); } }
    if (r > a * 1.6) { X.fillStyle = 'rgba(214,242,250,' + (0.7 * (1 - a * 1.6)).toFixed(2) + ')'; const q = hashI(p.y | 0, p.x | 0, 5) * 2 - 1; fleck(0, q * o * 0.7, 3 + r * 3, 1); if (a < 0.3) fleck(2, -q * o * 0.45, 3, r > 0.6 ? 2 : 1); }
  }
}
function maleGischt(X, kx, ky) { const G = W.gischt || []; for (let i = G.length - 1; i >= 0; i--) { const g = G[i]; if (++g.t > 22) { G.splice(i, 1); continue; } g.x += g.vx; g.y += g.vy; g.vy += 0.13; X.fillStyle = g.t < 12 ? '#ffffff' : '#bfe8f4'; X.fillRect(Math.round(g.x - kx), Math.round(g.y - ky), 2, 2); } }
function platsch(x, y, n) { const G = W.gischt = W.gischt || []; for (let i = 0; i < n; i++) { const a = i / n * 6.3; G.push({ x: x + Math.cos(a) * 9, y: y + Math.sin(a) * 4, vx: Math.cos(a) * (0.7 + Math.random() * 0.7), vy: -1.3 - Math.random() * 1.4, t: 0 }); } W.ring = { x, y, t: 0 }; }
function maleRing(X, kx, ky) { const r = W.ring; if (!r) return; if (++r.t > 34) { W.ring = null; return; } const q = r.t / 34; for (const v of [0, 0.3]) { const k = Math.max(0, q - v); if (!k) continue; X.strokeStyle = 'rgba(236,250,255,' + (0.8 * (1 - q)).toFixed(2) + ')'; X.lineWidth = 2 - q; X.beginPath(); X.ellipse(r.x - kx, r.y - ky, 8 + k * 26, 4 + k * 13, 0, 0, 7); X.stroke(); } }
async function insWasser(w) {                        // das Wesen springt vor: vom Platz des Begleiters, wenn es der erste im Team ist, sonst neben dir heraus
  const s = W.s, p = W.partner, mit = SP.team[0] === w && p, von = mit ? [p.px, p.py] : [s.px, s.py], nach = [(s.x + DX[s.dir]) * TS, (s.y + DY[s.dir]) * TS], N = 20; W.sprungW = { w, von, nach, q: 0, dir: s.dir }; ton(67, 0.12, 'triangle', 0.06);
  for (let i = 1; i <= N; i++) { W.sprungW.q = i / N; await pause(1); } platsch(nach[0] * 2 + 16, nach[1] * 2 + 24, 16); ton(50, 0.25, 'triangle', 0.08); ton(64, 0.3, 'sine', 0.07); W.sprungW.da = true; await pause(9); W.sprungW = null;
}
function maleSprung(X, kx, ky) {
  const p = W.sprungW, q = p.q, x = (p.von[0] + (p.nach[0] - p.von[0]) * q) * 2 - kx, y = (p.von[1] + (p.nach[1] - p.von[1]) * q) * 2 - ky; if (p.da) return maleSchwimmer(X, x + 16, y + 22, p.w, p.dir, false, null);
  maleGang(X, Math.round(x) + 16, Math.round(y + 29 - Math.sin(q * Math.PI) * 26), { nr: p.w.nr, glanz: p.w.glanz, dir: p.dir, weg: q * 20, geht: true, ruhe: 0 });
}
