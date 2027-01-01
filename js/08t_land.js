'use strict';
// ===================================================================
// NACHHALL  -  Gemalte Landschaften: laden, einhängen, Licht. Anleitung für die nächste Landschaft: docs/landschaften.md
//
// DREI SORTEN DATEIEN
//   js/08t_land.js          diese hier: lädt die Bögen, entscheidet je Karte und umhüllt die Zeichenfunktionen
//   js/08t_land_boden.js    malt den Boden: Wiese, Weg, Platz, Ufer, Wasser, Stege, Absätze, hohes Gras
//   js/08t_land_<name>.js   je Landschaft nur Daten: welche Karten, welches Bild an welche Stelle, wo es im Bogen liegt
//   js/08t_land_bildkarte.js  Karten, die als ganzes Bild gemalt sind (L.eigen). Diese Datei fragt sie nur nach Laden, Teilen und Zeichnen
//
// WAS UNVERÄNDERT BLEIBT
//   Kartenraster, Wege, Türen, Figuren, Funde. Ausgetauscht wird nur, wie ein Feld aussieht. Karten, die in keiner Landschaft stehen, reicht jede Hülle unverändert durch.
//
// WANN EINE KARTE GEMALT IST
//   k.gemalt wird beim Betreten festgelegt (ladeKarte) und gilt, bis man die Karte verlässt. Sind die Bilder noch nicht da, wartet das Spiel kurz hinter der schwarzen Blende
//   (LAND_WARTEN). Kommen sie nicht, gilt die alte Zeichnung. So springt nie etwas um, während man hinsieht. Beim nächsten Betreten wird es noch einmal versucht.
// ===================================================================
const LANDBILD = { laender: {}, vonKarte: {} };
const LAND_WARTEN = { start: 2500, wechsel: 1500 };      // Millisekunden, die es höchstens dunkel bleibt
{
const neu = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const X = c.getContext('2d'); X.imageSmoothingEnabled = false; return [c, X]; };
const lesen = (c) => { const n = document.createElement('canvas'); n.width = c.width; n.height = c.height; const Y = n.getContext('2d', { willReadFrequently: true }); Y.drawImage(c, 0, 0); return Y.getImageData(0, 0, c.width, c.height); };
LANDBILD.neu = neu; LANDBILD.lesen = lesen;

// ---------- Anmelden ----------
// daten: siehe js/08t_land_gruenwirr.js. Innenräume, Park und Unterwasserkarten nimmt keine Landschaft auf, auch wenn jemand sie aus Versehen einträgt (der Park nur seine eigene, park: true). Nur was sich selbst malt (eigen), darf ein Innenraum sein oder unter Wasser liegen
LANDBILD.melde = (name, daten) => {
  const L = LANDBILD.laender[name] = Object.assign({ name, zustand: 'fern', nr: Object.keys(LANDBILD.laender).length + 1, gras2: daten.gras, platz: daten.weg, kronen: [], halme: [], blumen: [], streuen: [], fuss: [], ecke: [], unterholz: [], ding: {}, haus: {}, tuer: {}, licht: {}, laub: {} }, daten);
  for (const id in L.sicht) FREIE_SICHT[id] = (FREIE_SICHT[id] || []).concat(L.sicht[id].split(' ').map(p => p.split(',').map(Number)));
  for (const id of daten.karten) { const k = KARTEN[id]; if (k && (L.raum || (!k.innen || L.eigen) && (!k.sg || L.park) && (L.eigen || !k.meerKarte && k.region !== 'Unterblau'))) LANDBILD.vonKarte[id] = L; }
};
// k.wieKarte: ein Probestück, das nicht in KARTEN steht, aber aussehen soll wie diese Karte (die treibende Wiese)
const landVon = LANDBILD.von = (k) => (k && LANDBILD.vonKarte[k.wieKarte || (KARTEN[k.id] === k ? k.id : '')]) || null;
const gemalt = (k) => { const L = landVon(k); return L && k.gemalt ? L : null; };

// ---------- Laden ----------
// zustand: fern (nie geladen), laedt, da, fehlt. Der Fingerabdruck stand hängt an der Adresse: Nach einem Update holt der Browser neue Bögen, sonst nimmt er seine alten
const bogenHolen = (L, bogen) => new Promise((gut, schlecht) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().then(() => gut(i), () => gut(i)) : gut(i)); i.onerror = () => schlecht(new Error('fehlt: ' + bogen)); i.src = 'grafik/land/' + L.name + '/' + bogen + '.webp?' + L.stand; });
LANDBILD.lade = (L) => {
  if (!L || L.zustand === 'da' || L.zustand === 'laedt') return L ? L.fertig : Promise.resolve(false);
  L.zustand = 'laedt';
  return L.fertig = (L.eigen ? L.eigen.lade(L) : Promise.all([bogenHolen(L, 'teile'), bogenHolen(L, 'boden')]).then(([t, b]) => zerlegen(L, t, b))).then(() => { L.zustand = 'da'; return true; }).catch(() => { L.zustand = 'fehlt'; return false; });
};
LANDBILD.bereit = () => Promise.all(Object.values(LANDBILD.laender).filter(L => !L.erstNah).map(LANDBILD.lade));      // für Prüfungen und Bilder: alles laden und warten (Innenräume: RAUMBILD.bereit)
// Die Bögen werden einmal in kleine Leinwände zerlegt, danach braucht sie niemand mehr. Darf der Browser sie nicht lesen (Datei ohne Webseite), gilt das als nicht geladen
function zerlegen(L, teile, boden) {
  const T = L.bild = {}, K = L.kachel = {};
  for (const n in L.teile) { const [x, y, w, h, licht] = L.teile[n], [c, X] = neu(w, h); X.drawImage(teile, x, y, w, h, 0, 0, w, h); c.licht = L.licht[n] || licht || []; T[n] = fertig(c); }
  for (const n in L.boden) { const [x, y, w, h] = L.boden[n], [c, X] = neu(w, h); X.drawImage(boden, x, y, w, h, 0, 0, w, h); K[n] = { w, h, c, d: lesen(c).data }; }
  for (const n of Object.keys(T)) if (T[n].licht.length) nachtBild(T[n]);
  const haeuser = new Set(Object.values(L.haus).flatMap(o => Object.values(o))); for (const n of haeuser) fussSchatten(T[n]);
  baumReihen(L); fleck(0, 0);
}
// Am Tag sind Scheiben und Laternen matt, wie Glas ohne Licht dahinter. Das helle Bild dazu liegt in c.nacht und kommt nachts über die Dunkelheit
function nachtBild(c) {
  const im = lesen(c), d = im.data, w = c.width, h = c.height, [n, N] = neu(w, h), hell = N.createImageData(w, h);
  for (const [lx, ly, r, bunt, hoch = r + 2] of c.licht) for (let y = Math.max(0, ly - hoch); y <= Math.min(h - 1, ly + hoch); y++) for (let x = Math.max(0, lx - r - 2); x <= Math.min(w - 1, lx + r + 2); x++) {
    if (((x - lx) / (r + 1.5)) ** 2 + ((y - ly) / (hoch + 0.5)) ** 2 > (hoch > r + 4 ? 1.4 : 1)) continue;
    const i = (y * w + x) * 4, R = d[i], G = d[i + 1], B = d[i + 2]; if (!d[i + 3] || hell.data[i + 3] || (bunt ? Math.max(R, G, B) < 170 : Math.abs(x - lx) < r - 1 && Math.abs(y - ly) < hoch - 2 ? R < 170 || G < 150 : R < 190 || G < 130 || R < B + 24)) continue;
    for (let j = 0; j < 4; j++) hell.data[i + j] = d[i + j]; if (bunt) continue; const g = R * 0.3 + G * 0.55 + B * 0.15; d[i] = R * 0.38 + g * 0.26 + 18; d[i + 1] = G * 0.38 + g * 0.32 + 34; d[i + 2] = B * 0.38 + g * 0.36 + 40;
  }
  N.putImageData(hell, 0, 0); c.getContext('2d').putImageData(im, 0, 0); c.nacht = n;
}
// Der Fuß des Hauses wird nach unten dunkler, damit es auf dem Boden steht statt darauf zu kleben
function fussSchatten(c) { const X = c.getContext('2d'); X.globalCompositeOperation = 'source-atop'; for (const [hoch, a] of [[16, 0.08], [9, 0.12], [4, 0.18]]) { X.fillStyle = 'rgba(18,30,14,' + a + ')'; X.fillRect(0, c.height - hoch, c.width, hoch); } X.globalCompositeOperation = 'source-over'; }

// ---------- Bäume ----------
// baumDing in js/05b_bilder.js nimmt sein Bild aus BAUM[Tiefe][baumNr(x, y)]. Die gemalten Bäume stehen dort in eigenen Reihen ab L.nr * 100.
// Darum gelten alle Regeln weiter, die sich an baumDing hängen: freie Sicht (js/08n_sicht.js), Kronen am Rand, Bäume, die einem Haus weichen
const ARTEN = 24;
function baumReihen(L) {
  baueBaeume(); const T = L.bild;
  for (let tiefe = 0; tiefe < 3; tiefe++) for (let i = 0; i < ARTEN; i++) {
    const gross = tiefe === 2 && i % 5 === 1 ? 'm' : 'kmg'[tiefe], b = T[L.baum[i % L.baum.length] + '_' + gross], schub = Math.round(Math.sin(i * 2.4) * 6), rand = Math.abs(schub);
    const [c, X] = neu(b.width + rand * 2, b.height); if (i % 2) { X.translate(c.width, 0); X.scale(-1, 1); } X.drawImage(b, rand + (i % 2 ? -schub : schub), 0); BAUM[tiefe][L.nr * 100 + i] = c;      // gespiegelt und etwas verschoben, damit keine geraden Reihen entstehen
  }
}
let SAAT = 0;                                          // je Karte anders, damit auf keinen zwei Karten dieselben Bäume und Blumen am selben Fleck stehen
const streuZahl = LANDBILD.zahl = (x, y, s) => ((Math.imul(SAAT ^ (x + 41) * 73856093 ^ (y + 87) * 19349663 ^ s * 83492791, 2654435761) >>> 15) & 0xffff) / 65536; LANDBILD.saat = () => SAAT;
let MALT = null;                                      // die Landschaft, für die gerade gebaut oder gezeichnet wird
{ const alt = baumNr; const art = (n) => MALT.baum[n % MALT.baum.length], wurf = (x, y) => Math.floor(streuZahl(x, y, 5) * ARTEN);
  baumNr = function (x, y) { if (!MALT) return alt(x, y); let n = wurf(x, y); for (let i = 0; i < 4 && (art(n) === art(wurf(x - 1, y)) || art(n) === art(wurf(x, y - 1))); i++) n = (n + 5) % ARTEN; return MALT.nr * 100 + n; }; }      // möglichst nie zweimal dieselbe Art nebeneinander

// Am oberen Kartenrand hängen Kronen herein, deren Bäume außerhalb stehen. Sie enden rund und über den Stämmen davor, nicht als gerade Kante auf der Wiese
{ const alt = kronenStueck; kronenStueck = function (b, h) { if (!MALT) return alt(b, h); return b.kronenrand || (b.kronenrand = (() => { const hoch = Math.min(h, 44), [c, X] = neu(b.width, hoch); X.drawImage(b, 0, 0); X.globalCompositeOperation = 'destination-in'; X.beginPath(); X.ellipse(b.width / 2, 0, b.width * 0.56, hoch, 0, 0, 7); X.fill(); return c; })()); }; }

// Länder mit eigener Baumzeichnung (LAND, BIO) nehmen ihr Bild nicht aus BAUM. Dort wird nur das Bild getauscht, Fußpunkt und Verschiebung für die freie Sicht bleiben
// Wo eine Karte bis zum Rand aus Meer besteht, geht das Meer weiter: Dort ragt kein Wald von außen herein
{ const alt = amAusgang; amAusgang = function (k, x, y) { return alt(k, x, y) || ((x < 0 || y < 0 || x >= k.w || y >= k.h) && !!gemalt(k) && kachelAussen(k, x, y) === '~'); }; }
{ const alt = baumDing; baumDing = function (x, y, tiefe) {
  if (!MALT) return alt(x, y, tiefe); const vor = [MOOR, BIOJETZT]; MOOR = false; BIOJETZT = null; let o; try { o = alt(x, y, tiefe); } finally { [MOOR, BIOJETZT] = vor; } if (!o || !o.b) return o;      // Küste und Moor setzen sonst eigene Bäume ein, und die freie Sicht rechnet mit deren Größe
  const b = BAUM[Math.min(2, tiefe)][baumNr(x, y)]; return o.b === b ? o : Object.assign({}, o, { b, x: o.x + ((o.b.width - b.width) >> 1), t: o.t + o.b.height - b.height }); }; }

// ---------- Busch, kleine Dinge, hohes Gras, Riesenwurzel ----------
const eins = (L, liste, x, y, s) => L.bild[liste[Math.floor(streuZahl(x, y, s) * liste.length)]];
{ const alt = busch; busch = function (x, y) { return MALT ? eins(MALT, MALT.busch, x, y, 9) : alt(x, y); }; }
{ const alt = zubehoer; zubehoer = function (name, v) { const L = MALT && MALT.ding[name]; return L ? MALT.bild[L[(v || 0) % L.length]] : alt(name, v); }; }
{ const alt = riesenwurzelBild; riesenwurzelBild = function () { return MALT && MALT.riese ? MALT.bild[MALT.riese] : alt(); }; }
// Der Halm, der vor der Figur steht (vorn), ist nur die untere Hälfte. Der Aufrufer malt 38 x 38 Punkte, drei Punkte über das Feld hinaus
{ const alt = hochBild; hochBild = function (saat, vorn) {
  const L = MALT || (W && gemalt(W.karte)); if (L && L.halm) return L.halm(L, alt(saat, vorn)); if (!L || !L.hoch) return alt(saat, vorn); const s = saat % 2;
  return stoff('landhoch' + L.name + s + (vorn ? 'v' : ''), () => { const q = L.bild[L.hoch], [c, X] = neu(38, 38), h = vorn ? Math.round(q.height * 0.5) : q.height; if (s) { X.translate(38, 0); X.scale(-1, 1); } X.drawImage(q, 0, q.height - h, q.width, h, (38 - q.width) >> 1, 38 - h, q.width, h); return c; });
}; }

// ---------- Häuser ----------
// Alle Häuser einer Karte in der Reihenfolge, in der kartenTeile sie findet: Felder x0 bis x1, y0 bis y1, Tür tx, dazu das gemalte Bild
LANDBILD.haeuser = (k, L) => {
  const aus = [], war = new Set(), bau = (x, y) => 'RWDZH'.includes((k.z[y] || [])[x] || '#');
  for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) {
    if (!bau(x, y) || war.has(y * k.w + x)) continue; const h = { x0: x, x1: x, y0: y, y1: y, tx: -1, ty: -1 }, offen = [[x, y]]; war.add(y * k.w + x);
    while (offen.length) { const [a, b] = offen.pop(); h.x0 = Math.min(h.x0, a); h.x1 = Math.max(h.x1, a); h.y0 = Math.min(h.y0, b); h.y1 = Math.max(h.y1, b); if (k.z[b][a] === 'D') { h.tx = a; h.ty = b; } for (const [da, db] of N4) if (bau(a + da, b + db) && !war.has((b + db) * k.w + a + da)) { war.add((b + db) * k.w + a + da); offen.push([a + da, b + db]); } }
    const tor = (k.tore || []).find(t => t[0] === h.tx && t[1] === h.ty), plan = L.haus[k.id] || {}, name = (tor && plan[tor[2]]) || plan[h.tx + ',' + h.ty]; h.ziel = tor ? tor[2] : h.tx + ',' + h.ty;
    if (name) { h.b = L.bild[name]; const mitte = h.tx < 0 ? (h.x0 + h.x1 + 1) * 16 : h.tx * K2 + 16; h.tuer = mitte; h.x = mitte - (L.tuer[name] || h.b.width >> 1); h.unten = (h.y1 + 1) * K2; h.t = h.unten - h.b.height; }      // die gemalte Tür steht genau über dem Türfeld
    aus.push(h);
  }
  return aus;
};
LANDBILD.wurzel = (k, L) => { if (!L.riese) return null; let x0 = 99, x1 = -1, y1 = -1; for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) if (k.z[y][x] === 'O') { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y1 = y; } if (x1 < 0) return null; const b = L.bild[L.riese], spalte = (L.riesentuer || {})[k.id], m = spalte === undefined ? (x0 + x1 + 1) * 16 : spalte * K2 + 16, u = (y1 + 1) * K2 + 4; return { b, tuer: m, x: m - (L.tuer[L.riese] || b.width >> 1), unten: u, t: u - b.height, riese: true }; };
let HAUSREIHE = null;                                 // beim Zusammensetzen einer Karte: die Häuser, die hausBild gleich der Reihe nach fragt
{ const alt = hausBild; hausBild = function (...a) { const h = HAUSREIHE && HAUSREIHE.shift(); return h && h.b ? { c: h.b, licht: [] } : alt(...a); }; }      // ohne fenster: Küste und Moor tauschen sonst das Haus wieder aus

// ---------- Küste und Moor ----------
// Dort färbt das Spiel fertige Bilder nachträglich um (js/08_gebiete.js, js/08d_biotop_bild.js). Gemalte Bilder behalten ihre Farben
const FERTIG = new WeakSet(), fertig = LANDBILD.fertig = (c) => { FERTIG.add(c); return c; };
{ const alt = umfaerben; umfaerben = function (c, ...r) { return FERTIG.has(c) ? c : alt(c, ...r); }; }
{ const alt = bioBoden; bioBoden = function (c, k) { return FERTIG.has(c) ? c : alt(c, k); }; }

// ---------- Eine Karte zusammensetzen ----------
// Die alte Kette bleibt, wie sie ist: Sie fragt baumDing, busch, zubehoer, hausBild und bodenBild und bekommt hier andere Bilder. Der alte Boden wird gar nicht erst gemalt
let BAUT = null;
{ const alt = bodenBild; bodenBild = function (k) { return BAUT && BAUT.k === k ? LANDBILD.boden(k, BAUT.L, BAUT.haeuser).map(fertig) : alt(k); }; }
{ const alt = kartenTeile; kartenTeile = function (k) {
  const M = landVon(k); if (!M || (k.teile && !k.neu)) return M && M.kette && k.gemalt ? k.teile : alt(k);
  if (k.gemalt === undefined) k.gemalt = M.zustand === 'da';
  if (k.gemalt && M.eigen) { k.neu = false; return k.teile = M.eigen.teile(k, M, () => alt(k)); }      // fertig gemalte Karte: js/08t_land_bildkarte.js, Innenraum: js/08t_land_innen.js
  const vor = [MALT, HAUSREIHE, BAUT, SAAT], L = MALT = k.gemalt ? M : null; if (!L) { try { return alt(k); } finally { MALT = vor[0]; } }
  SAAT = hashStr(k.id) & 0xffffff; const titel = k.titel, dicht = k.schmuckdicht, haeuser = LANDBILD.haeuser(k, L), wurzel = LANDBILD.wurzel(k, L); HAUSREIHE = haeuser.slice(); BAUT = { k, L, haeuser: haeuser.filter(h => h.b).concat(wurzel || []) };
  if (L.kronen.includes(k.id)) k.titel = '';      // die alten Baumstützen und der alte Kronenboden hängen in 05b am Titel
  k.schmuckdicht = 1e-9;                                  // kein alter Streuschmuck auf dem gemalten Boden, nur die Seerosen bleiben
  try { const t = alt(k); einrichten(k, L, t, BAUT.haeuser); return t; } finally { [MALT, HAUSREIHE, BAUT, SAAT] = vor; k.titel = titel; if (dicht === undefined) delete k.schmuckdicht; else k.schmuckdicht = dicht; }
}; }
function einrichten(k, L, t, haeuser) {
  const laub = new Set((L.laub[k.id] || []).map(n => STOFF[n]));
  for (const o of t.dinge) {
    if (!o.b) continue; if (laub.has(o.b)) o.b = laubBild(L, o.b); const h = haeuser.find(q => q.b === o.b && Math.abs(o.t + o.b.height - q.unten) < 6 && Math.abs(o.x - q.x) < 60);
    if (h) { o.x = h.x; o.haus = h; if (o.s) o.s = null; if (h.riese) o.y -= 10; }      // vor dem Riesen steht später seine Tür
    if (o.b.licht && o.b.licht.length) o.licht = h ? [] : o.b.licht.map(l => [o.x + l[0], o.t + l[1], 1]);
  }
  ersetzt(k, L, t);
  if (!k.z.some(r => r.includes('C'))) { bewuchs(k, L, t, haeuser); streuen(k, L, t); }
  unterholz(k, L, t); aufgestellt(k, L, t);
}
// Alte Aufgaben- und Schmuckdinge (EXTRA_BILD) in neuem Bild (L.ersatz): Fuß und Mitte bleiben. null lässt das Ding weg
function ersetzt(k, L, t) {
  for (const [name, bild] of Object.entries((L.ersatz || {})[k.id] || {})) {
    const alt = EXTRA_BILD[name]({}, k); if (!bild) { t.dinge = t.dinge.filter(o => o.b !== alt); continue; }
    const b = L.bild[bild]; for (const o of t.dinge) if (o.b === alt) { o.x += (alt.width - b.width) >> 1; o.t += alt.height - b.height; o.b = b; }
  }
}
// Einzelne Dinge an festen Stellen (L.stellen): [Bild, Mitte x, Fuß y in Punkten, 'g' gespiegelt, 'f' flach auf dem Wasser]
function aufgestellt(k, L, t) {
  for (const [name, x, y, wie = ''] of (L.stellen || {})[k.id] || []) {
    const b = wie.includes('g') ? stoff('landspiegel' + L.name + name, () => { const q = L.bild[name], [c, X] = neu(q.width, q.height); X.translate(q.width, 0); X.scale(-1, 1); X.drawImage(q, 0, 0); return c; }) : L.bild[name];
    t.dinge.push({ extra: true, x: x - (b.width >> 1), y: wie.includes('f') ? -999 : y - 2, t: y - b.height, b });
  }
}
// Nur die Krone eines kleinen Baums, unten rund abgeschnitten
const wipfel = (L, art) => stoff('landwipfel' + L.name + art, () => { const b = L.bild[art + '_k'], h = Math.round(b.height * 0.62), [c, X] = neu(b.width, h); X.drawImage(b, 0, 0); X.globalCompositeOperation = 'destination-in'; X.beginPath(); X.ellipse(b.width / 2, h * 0.42, b.width * 0.52, h * 0.58, 0, 0, 7); X.fill(); return c; });
// Ein großer Laubhaufen aus der alten Zeichnung bekommt die Blätter der gemalten Bäume, Umriss und Platz bleiben
const laubBild = (L, alt) => alt.laub || (alt.laub = (() => {
  const w = alt.width, h = alt.height, bild = lesen(alt), d = bild.data, [c, X] = neu(w, h), [bl, Y] = neu(w, h), arten = [...new Set(L.baum)], voll = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[((y | 0) * w + (x | 0)) * 4 + 3] > 200;
  for (let y = 4, r = 0; y < h; y += 13, r++) for (let x = (r % 2) * 11; x < w; x += 22) {
    const a = x + Math.round(streuZahl(x, y, 3) * 8), n = streuZahl(x, y, 4), b = wipfel(L, arten[n < 0.6 ? 0 : Math.floor(n * 997) % arten.length]), bh = b.height; if (!voll(a - 13, y) || !voll(a + 13, y) || !voll(a, y + 12)) continue;
    X.save(); X.translate(a, y - 8); if (n * 31 % 1 < 0.5) X.scale(-1, 1); X.drawImage(b, -(b.width >> 1), 0); X.restore();
  }
  X.globalCompositeOperation = 'source-atop'; const g = X.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(200,255,110,0.26)'); g.addColorStop(0.6, 'rgba(150,220,110,0.14)'); g.addColorStop(1, 'rgba(8,40,30,0.34)'); X.fillStyle = g; X.fillRect(0, 0, w, h);
  for (let i = 0; i < d.length; i += 4) if (d[i] < 215 || d[i + 2] < 150) d[i + 3] = 0; Y.putImageData(bild, 0, 0); X.drawImage(bl, 0, 0); return c;      // die alten Blüten bleiben
})());
// Unter der vordersten Baumreihe wächst Gestrüpp, sonst stünden die Stämme alle auf einer geraden Linie
function unterholz(k, L, t) {
  const pflanzen = L.unterholz.map(n => L.bild[n]); if (!pflanzen.length) return;
  for (const o of t.dinge.slice()) {
    if (!o.baum || o.ty + 1 >= k.h || '#C'.includes(k.z[o.ty + 1][o.tx])) continue; const rand = o.ty <= 1 ? 26 : o.tx <= 1 || o.tx >= k.w - 2 ? 12 : 0, [c, X] = neu(56, 48);
    for (let i = 0; i < 3; i++) { const z = streuZahl(o.tx * 3 + i, o.ty, 91), b = pflanzen[Math.floor(z * pflanzen.length)]; if (z * 53 % 1 > 0.82) continue; X.save(); X.translate(12 + i * 13 + Math.floor(z * 97 % 1 * 8), 43 + Math.floor(z * 29 % 1 * 5) - b.height); if (z * 11 % 1 < 0.5) X.scale(-1, 1); X.drawImage(b, -(b.width >> 1), 0); X.restore(); }
    t.dinge.push({ extra: true, y: o.y + (rand ? 10.2 : 0.2), x: o.tx * K2 - 12, t: o.ty * K2 - 12 + rand, b: c });      // am Kartenrand stehen die Bäume etwas weiter unten (zeichneKarte)
  }
}
// Vor der Hauswand wachsen Halme und Farne, an den Ecken größere Pflanzen. Vor der Tür bleibt es frei
function bewuchs(k, L, t, haeuser) {
  for (const h of haeuser) {
    if (h.riese) continue; const w = h.b.width, im = lesen(h.b).data, zeile = h.b.height - 6; let l = w, r = 0; for (let x = 0; x < w; x++) if (im[(zeile * w + x) * 4 + 3]) { l = Math.min(l, x); r = Math.max(r, x); }
    const [c, X] = neu(w + 40, 60), setz = (n, x, tief) => { const b = L.bild[n]; if (!b) return; const f = (k.z[Math.min(k.h - 1, h.unten >> 5)] || [])[(h.x + x) >> 5]; if (Math.abs(h.x + x - h.tuer) < 24 + b.width / 2 || !'.=*'.includes(f || '#')) return; X.drawImage(b, Math.round(20 + x - b.width / 2), 48 + tief - b.height); };
    for (let x = l + 3; x < r - 2;) { const z = streuZahl(h.x + x, h.unten, 17); if (z < 0.74) setz(L.fuss[Math.floor(z * 997) % L.fuss.length], x, 1 + Math.floor(z * 31) % 5); x += 11 + Math.floor(z * 13); }
    const e = h.x0 % (L.ecke.length || 1); setz(L.ecke[e], l - 1, 5); setz(L.ecke[(e + 1) % L.ecke.length], r + 1, 6);
    t.dinge.push({ extra: true, y: h.unten - K2 + 0.5, x: h.x - 20, t: h.unten - 48, b: c });
  }
}
// Kleines Grün auf freier Wiese, nie neben etwas, das man ansprechen oder aufheben kann
function streuen(k, L, t) {
  if (!L.streuen.length) return;
  const belegt = new Set(), sperre1 = (x, y) => { for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) belegt.add((x + a) + ',' + (y + b)); };
  for (const liste of [k.extras, k.figuren, k.items, k.briefe]) for (const e of liste || []) sperre1(Math.round(e.x), Math.round(e.y)); for (const e of k.tore || []) sperre1(e[0], e[1]); for (const n of ['schilder', 'taten', 'marken']) for (const p in k[n] || {}) sperre1(...p.split(',').map(Number));
  for (let y = 1; y < k.h - 1; y++) for (let x = 1; x < k.w - 1; x++) if (k.z[y][x] === '.' && !belegt.has(x + ',' + y) && streuZahl(x, y, 41) < (L.streu || 0)) { const b = eins(L, L.streuen, x, y, 43); t.dinge.push({ extra: true, y: y * K2 + 24, x: x * K2 + 16 - (b.width >> 1) + Math.round((streuZahl(x, y, 44) - 0.5) * 8), t: y * K2 + 28 - b.height, b }); }
}

// ---------- Zeichnen ----------
// Eine fertig gemalte Karte malt sich selbst. Mit kette: true läuft davor noch die alte Kette, weil dort Lebendiges in bew gelegt wird (Lawine, Karren, Fluss, Fragen im Eis)
function malen(alt, L, X, k, ...r) {
  if (!L.eigen.male) return alt(X, k, ...r);              // gemalt sind nur die Teile, gezeichnet wird wie immer (Unterblau)
  if (!L.kette) return L.eigen.male(X, k, L, ...r);
  const vor = FERTIGMALER; FERTIGMALER = { k, umgebung: L.eigen.umgebung, male: (Y, q, ...s) => L.eigen.male(Y, q, L, ...s) }; try { return alt(X, k, ...r); } finally { FERTIGMALER = vor; }
}
{ const alt = zeichneKarte; zeichneKarte = function (X, k, kx, ky, vw, vh, nr, bew, dunkel, ...rest) {
  if (bew && W && k === W.karte) for (const f of DAZWISCHEN) f(X, k, kx, ky, nr, bew);
  const M = landVon(k); if (!M) return alt(X, k, kx, ky, vw, vh, nr, bew, dunkel, ...rest); if (M.eigen && k.gemalt) return malen(alt, M, X, k, kx, ky, vw, vh, nr, bew, dunkel, ...rest);
  const t = kartenTeile(k), vor = MALT; MALT = gemalt(k); if (!MALT) { try { return alt(X, k, kx, ky, vw, vh, nr, bew, dunkel, ...rest); } finally { MALT = vor; } }
  // Die alten Holzbalken an den Kartenausgängen passen nicht dazu: Der Bodenstreifen kommt noch einmal darüber, bevor Bäume und Figuren gemalt werden
  const boden = t.boden[t.boden.length > 1 ? (nr >> 4) % t.boden.length : 0], H = k.h * K2, streifen = { y: -1e6, z(Y) { for (const [y, h] of [[0, 34], [H - 24, 24]]) if (y + h > ky && y < ky + vh) { const x0 = Math.max(0, kx), b = Math.min(vw, k.w * K2 - x0); Y.drawImage(boden, x0, y, b, h, x0 - kx, y - ky, b, h); } } };
  try { alt(X, k, kx, ky, vw, vh, nr, [streifen, ...bew], dunkel, ...rest); } finally { MALT = vor; }
  if (dunkel > 0) nachtLicht(X, k, t, kx, ky, vw, vh, dunkel);
}; }
// Nachts leuchten die gemalten Scheiben selbst: erst der weiche Schein, dann das helle Glas. Was fest davor steht (Bäume, Büsche), deckt beides zu
const schein = (r) => stoff('landschein' + r, () => { const [c, X] = neu(r * 2, r * 2), g = X.createRadialGradient(r, r, 0, r, r, r); g.addColorStop(0, 'rgba(255,190,92,0.42)'); g.addColorStop(0.35, 'rgba(255,170,76,0.2)'); g.addColorStop(1, 'rgba(255,150,60,0)'); X.fillStyle = g; X.fillRect(0, 0, r * 2, r * 2); return c; });
function lichtBild(o, dinge) {
  const R = 34, w = o.b.width + R * 2, h = o.b.height + R * 2, [glanz, G] = neu(w, h), [glas, A] = neu(w, h); G.globalCompositeOperation = 'lighter';
  for (const [x, y, r] of o.b.licht) { const s = schein(r < 3 ? 9 : Math.min(R, 14 + r * 2)); G.drawImage(s, R + x - (s.width >> 1), R + y - (s.width >> 1)); } A.drawImage(o.b.nacht, R, R);
  for (const q of dinge) if (q !== o && q.b && q.y > o.y && q.x < o.x + o.b.width && q.x + q.b.width > o.x && q.t < o.t + o.b.height && q.t + q.b.height > o.t) for (const Y of [G, A]) { Y.globalCompositeOperation = 'destination-out'; Y.drawImage(q.b, q.x - o.x + R, q.t - o.t + R); }
  return { glanz, glas, R };
}
function nachtLicht(X, k, t, kx, ky, vw, vh, dunkel) {
  X.save();
  for (const o of t.dinge) {
    if (!o.b || !o.b.nacht || o.x - 40 > kx + vw || o.x + o.b.width + 40 < kx || o.t - 40 > ky + vh || o.t + o.b.height + 40 < ky) continue;
    const l = o.lichtBild || (o.lichtBild = lichtBild(o, t.dinge)), x = o.x - l.R - kx, y = o.t - l.R - ky; X.globalAlpha = Math.min(1, dunkel); X.globalCompositeOperation = 'source-over'; X.drawImage(l.glas, x, y); X.globalCompositeOperation = 'lighter'; X.drawImage(l.glanz, x, y);
  }
  X.restore();
}

// ---------- Betreten, vorausladen, hinter der Blende warten ----------
const nahe = (k) => [k, ...(k.tore || []).map(t => KARTEN[t[2]])].map(landVon).filter((L, i) => L && (!i || !L.erstNah));      // die eigene Landschaft und alles, wohin hier eine Tür oder ein Weg führt. erstNah: lädt sich selbst, wenn man vor der Tür steht (js/08t_land_innen.js)
LANDBILD.vorab = (id) => { if (KARTEN[id]) for (const L of nahe(KARTEN[id])) if (L.zustand === 'fern' || L.zustand === 'fehlt') LANDBILD.lade(L); };
// Felder, auf denen im gemalten Bild etwas steht: Sie sind gesperrt wie jedes feste Ding in W.dinge (frei in js/08g_hallen.js)
function feldSperren(k) { const L = gemalt(k); if (W && W.karte === k) W.dinge = (W.dinge || []).filter(d => !d.gemalt).concat((L && (Array.isArray(L.sperren) ? L.sperren : (L.sperren || {})[k.id]) || []).map(([x, y]) => ({ gemalt: true, fest: true, x, y, px: x * TS, py: y * TS, male: () => null }))); }
function entscheide(k) { const L = landVon(k); if (!L) return; const soll = L.zustand === 'da'; if (k.gemalt !== soll) { if (k.teile || k.bodenJe) bodenFrei(k); k.gemalt = soll; } }
let WARTET = null;                                    // { k, bis }: Das Spiel steht still und dunkel, bis die Bilder da sind oder die Zeit um ist
{ const alt = ladeKarte; ladeKarte = function (id, ...rest) {
  LANDBILD.vorab(id); const k = KARTEN[id], L = landVon(k); WARTET = null; entscheide(k); const wechsel = W && W.wechsel; alt(id, ...rest); feldSperren(k);
  if (L && L.zustand === 'laedt' && !(wechsel && wechsel.gewartet)) WARTET = { k, bis: performance.now() + (wechsel ? LAND_WARTEN.wechsel : LAND_WARTEN.start) };
}; }
{ const alt = wechselSchritt; wechselSchritt = function () {      // ist die Landschaft hinter der Tür noch nicht da, bleibt die Blende zu
  const w = W.wechsel; if (w && w.phase === 'aus' && w.t <= 1) { const L = landVon(KARTEN[w.ziel]); if (L && !w.gewartet) { if (L.zustand === 'fern') LANDBILD.lade(L); if (L.zustand === 'laedt') { w.bis = w.bis || performance.now() + LAND_WARTEN.wechsel; if (performance.now() < w.bis) { W.fade = 12; return; } w.gewartet = true; } } }
  return alt();
}; }
{ const alt = weltSchritt; weltSchritt = function () {
  if (WARTET) { const L = landVon(WARTET.k); if (W.karte === WARTET.k && L.zustand === 'laedt' && performance.now() < WARTET.bis) return; if (W.karte === WARTET.k) { entscheide(WARTET.k); feldSperren(WARTET.k); W.fade = 12; } WARTET = null; }
  return alt();
}; }
{ const alt = zeichneWelt; zeichneWelt = function () {
  if (WARTET) { ctx.fillStyle = '#080a10'; ctx.fillRect(0, 0, LW, LH); return; }
  const k = W.karte; if (!gemalt(k) || k.kahl) return alt(); const L = landVon(k), d = k.dunkelheit; k.kahl = true; if (L.innen) k.dunkelheit = 0; try { return alt(); } finally { delete k.kahl; if (L.innen) k.dunkelheit = d; }      // kahl: ohne die bunten Blütenpunkte, die zur alten Wiese gehören. Gemalte Innenräume haben ihr Halbdunkel schon im Bild
}; }
LANDBILD.wartet = () => !!WARTET;
// Schon hinter dem Startbild: die Landschaft des gespeicherten Orts, bei einem neuen Spiel die der Startkarte
document.addEventListener('DOMContentLoaded', () => { let id = null; try { const s = laden(); id = s && s.karte; } catch (e) { } LANDBILD.vorab(id || neuerStand('').karte); });

// ---------- Kampf ----------
{ const alt = kampfHintergrund; kampfHintergrund = function (n) { const L = modus !== 'titel' && W && gemalt(W.karte); return L && !L.eigen ? stoff('landkampf' + L.name + (n ? 'n' : ''), () => LANDBILD.kampf(L, n, alt(n))) : alt(n); }; }
}
