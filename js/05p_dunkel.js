'use strict';
// ===================================================================
// NACHHALL  -  Dunkles Labyrinth: Bau und Regeln, ohne Bild und ohne Netz
// Aus einer Zahl entsteht auf beiden Geräten dasselbe Labyrinth, jedes Mal ein neues. Einer läuft mit kleinem Licht, der andere sieht die Karte.
//
//   DUNKELGANG.GROESSEN               [{ name, b, h, schluessel, waechter, gruben }]
//   DUNKELGANG.baue(saat, groesse)    { b, h, wand: Uint8Array, start: [x, y], ziel, schluessel: [[x, y]], gruben: [[x, y]], waechter: [[[x, y], ...]] }     immer zu schaffen
//   DUNKELGANG.wo(weg, t)             wo ein Wächter zur Zeit t steht (in Bildern), auch zwischen zwei Feldern: [x, y, Blickrichtung]
//   DUNKELGANG.loesbar(L)             geht es auch für jemanden, der nicht schneller ist als die Wächter und jeder Grube ausweicht? Gibt die Zahl der Schritte zurück, 0 heißt nein
// Ein Wächter geht seinen Weg hin und her, ein Feld in DUNKELGANG.SCHRITT Bildern. Gruben und Wächterwege sieht nur die Karte.
// ===================================================================
const DUNKELGANG = { SCHRITT: 32, LAUF: 12, GROESSEN: [
  { name: 'Klein', b: 15, h: 11, schluessel: 1, waechter: 1, gruben: 2 },
  { name: 'Mittel', b: 21, h: 15, schluessel: 2, waechter: 2, gruben: 4 },
  { name: 'Groß', b: 29, h: 17, schluessel: 3, waechter: 4, gruben: 7 }] };
{
  const RICHTUNG = [[0, 1], [0, -1], [-1, 0], [1, 0]], LAENGEN = [5, 7, 13], UMLAUF = 24;      // hin und zurück 8, 12 oder 24 Schritte, darum steht nach 24 alles wieder wie am Anfang
  const wuerfel = (s) => { s >>>= 0; return (n) => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) % n; }; };
  const mische = (L, w) => { for (let i = L.length - 1; i > 0; i--) { const j = w(i + 1); [L[i], L[j]] = [L[j], L[i]]; } return L; };

  function versuche(saat, G) {
    const w = wuerfel(saat), { b, h } = G, wand = new Uint8Array(b * h).fill(1), frei = (x, y) => x > 0 && y > 0 && x < b - 1 && y < h - 1 && !wand[y * b + x], neben = (x, y) => RICHTUNG.map(([a, c]) => [x + a, y + c]).filter(p => frei(...p));
    // Gänge graben, dann ein paar Wände herausnehmen: Ohne Rundwege käme man an keinem Wächter vorbei
    const start = [1, h - 2], stapel = [start]; wand[start[1] * b + start[0]] = 0;
    while (stapel.length) { const [x, y] = stapel[stapel.length - 1], L = RICHTUNG.filter(([a, c]) => x + 2 * a > 0 && y + 2 * c > 0 && x + 2 * a < b - 1 && y + 2 * c < h - 1 && wand[(y + 2 * c) * b + x + 2 * a]); if (!L.length) { stapel.pop(); continue; } const [a, c] = L[w(L.length)]; wand[(y + c) * b + x + a] = wand[(y + 2 * c) * b + x + 2 * a] = 0; stapel.push([x + 2 * a, y + 2 * c]); }
    const duenn = []; for (let y = 1; y < h - 1; y++) for (let x = 1; x < b - 1; x++) if (wand[y * b + x] && (x + y) % 2) duenn.push([x, y]); for (const [x, y] of mische(duenn, w).slice(0, Math.round(duenn.length * 0.2))) wand[y * b + x] = 0;
    const weite = (von, zu) => { const D = new Int16Array(b * h).fill(-1), R = [von]; D[von[1] * b + von[0]] = 0; for (let i = 0; i < R.length; i++) for (const [x, y] of neben(...R[i])) if (D[y * b + x] < 0 && !(zu && zu.has(x + ',' + y))) { D[y * b + x] = D[R[i][1] * b + R[i][0]] + 1; R.push([x, y]); } return { D, R }; };
    const fern = weite(start), an = (M, p) => M.D[p[1] * b + p[0]], ecken = fern.R.filter(([x, y]) => x % 2 && y % 2), ziel = ecken[ecken.length - 1];
    // Schlüssel: weit weg von allem, was schon liegt
    const schluessel = []; for (let i = 0; i < G.schluessel; i++) { const M = [start, ziel, ...schluessel].map(p => weite(p)), gut = ecken.map(p => [Math.min(...M.map(m => an(m, p))), p]).sort((p, q) => q[0] - p[0]); schluessel.push(gut[w(Math.min(3, gut.length))][1]); }
    // Wächter: ein Weg ohne Kreuzung mit sich selbst, nie nah am Start
    const waechter = [], belegt = new Set(); for (let v = 0; v < 400 && waechter.length < G.waechter; v++) {
      const n = LAENGEN[w(G.b > 20 ? 3 : 2)], weg = [fern.R[w(fern.R.length)]]; while (weg.length < n) { const L = neben(...weg[weg.length - 1]).filter(p => !weg.some(q => q[0] === p[0] && q[1] === p[1])); if (!L.length) break; const a = weg[weg.length - 2], e = weg[weg.length - 1], gerade = a && L.find(p => p[0] - e[0] === e[0] - a[0] && p[1] - e[1] === e[1] - a[1]); weg.push(gerade && w(3) ? gerade : L[w(L.length)]); }
      if (weg.length < n || weg.some(p => an(fern, p) < 5 || belegt.has(p.join()) || p.join() === ziel.join())) continue; weg.forEach(p => belegt.add(p.join())); waechter.push(weg);
    } if (waechter.length < G.waechter) return null;
    // Gruben: am liebsten dort, wo man ohne Karte entlangliefe. Alles muss daran vorbei erreichbar bleiben
    const gruben = new Set(), wichtig = [ziel, ...schluessel], tabu = new Set([start, ...wichtig].map(String).concat([...belegt])), kurz = new Set(); for (const p of wichtig) { let q = p; while (an(fern, q) > 0) { q = neben(...q).find(r => an(fern, r) === an(fern, q) - 1); kurz.add(q.join()); } }
    for (const p of mische([...kurz], w).concat(mische(fern.R.map(String), w))) { const [x, y] = p.split(',').map(Number); if (gruben.size >= G.gruben) break; if (tabu.has(p) || gruben.has(p) || an(fern, [x, y]) < 3 || neben(x, y).length < 2 || [...gruben].some(g => { const [a, c] = g.split(',').map(Number); return Math.abs(a - x) + Math.abs(c - y) < 3; })) continue; gruben.add(p); const M = weite(start, gruben); if (wichtig.some(q => an(M, q) < 0)) gruben.delete(p); }
    return gruben.size < G.gruben ? null : { b, h, wand, start, ziel, schluessel, gruben: [...gruben].map(p => p.split(',').map(Number)), waechter };
  }

  const stelle = (weg, n) => { const u = 2 * (weg.length - 1), i = n % u; return weg[i < weg.length ? i : u - i]; };
  DUNKELGANG.wo = (weg, t) => { const n = Math.floor(t / DUNKELGANG.SCHRITT), f = t / DUNKELGANG.SCHRITT - n, a = stelle(weg, n), e = stelle(weg, n + 1); return [a[0] + (e[0] - a[0]) * f, a[1] + (e[1] - a[1]) * f, RICHTUNG.findIndex(([x, y]) => x === e[0] - a[0] && y === e[1] - a[1])]; };
  DUNKELGANG.loesbar = (L) => {
    const { b, h } = L, alle = (1 << L.schluessel.length) - 1, grube = new Set(L.gruben.map(String)), nr = (x, y, t, k) => ((k * UMLAUF + t) * h + y) * b + x, da = new Uint8Array(b * h * UMLAUF * (alle + 1)), P = Array.from({ length: UMLAUF + 1 }, (_, t) => L.waechter.map(q => stelle(q, t).join()));
    let R = [[L.start[0], L.start[1], 0]]; da[nr(...L.start, 0, 0)] = 1;
    for (let n = 0; R.length; n++) { const N = [], t = n % UMLAUF, t2 = (n + 1) % UMLAUF; for (const [x, y, k] of R) { if (k === alle && x === L.ziel[0] && y === L.ziel[1]) return n || 1;
      for (const [a, c] of [[0, 0], ...RICHTUNG]) { const u = x + a, v = y + c, p = u + ',' + v; if (L.wand[v * b + u] || grube.has(p) || P[t2].includes(p) || P[t].some((q, i) => q === p && P[t2][i] === x + ',' + y)) continue; const i = L.schluessel.findIndex(q => q[0] === u && q[1] === v), k2 = i < 0 ? k : k | 1 << i; if (da[nr(u, v, t2, k2)]) continue; da[nr(u, v, t2, k2)] = 1; N.push([u, v, k2]); } } R = N; }
    return 0;
  };
  DUNKELGANG.baue = (saat, groesse) => { for (let i = 0; ; i++) { const L = versuche(Math.imul(saat, 1009) + i * 7919, DUNKELGANG.GROESSEN[groesse]); if (L && DUNKELGANG.loesbar(L)) return L; } };
}
if (typeof module !== 'undefined') module.exports = DUNKELGANG;
