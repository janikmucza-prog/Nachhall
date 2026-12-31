'use strict';
// ===================================================================
// NACHHALL  -  Gemaltes Unterblau: malt mit den Teilen aus grafik/land/unterblau. Welche Karte was bekommt, steht in js/08t_land_unterblau.js, die Stadt in js/08t_land_unterblau_stadt.js
//
// WIE ES EINGEHÄNGT IST
//   js/08q_unterblau.js baut die Karten wie immer zusammen (Raster, Sprüche, Rätsel, alles Bewegte). Es fragt nur an wenigen Stellen UBMAL.gemalt, ob es ein gemaltes Bild gibt:
//   koralle, tang, halme, streifen, boden und karte[id]. karte[id] ersetzt UBMAL.karte[id], solange gemalt ist.
//   Geladen wird über LANDBILD (eigen: lade, teile). Fehlen die Bilder, bleibt UBMAL.gemalt null und alles sieht aus wie gezeichnet.
//
// GEMEINSAME REGELN
//   Nach außen wird das Riff blauer und dunkler (dunst). Korallen stehen in ruhigen Farbfeldern (familien), nicht kunterbunt.
//   Kein Riffwuchs ragt über ein Feld, auf dem jemand stehen kann.
// ===================================================================
const UBGEMALT = { karte: {}, plan: {} };
{
const { neu, lesen } = LANDBILD, { korn, lies, abstand } = UBMAL, klemm = (v, a, b) => v < a ? a : v > b ? b : v, weich = (t) => { t = klemm(t, 0, 1); return t * t * (3 - 2 * t); };
let T = {}, K = {}, L = null, PLAN = null;            // Teile, Kacheln, Landschaft, Angaben der Karte, die gerade gilt

// ---------- Laden ----------
const hole = (bogen) => new Promise((gut, schlecht) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().then(() => gut(i), () => gut(i)) : gut(i)); i.onerror = () => schlecht(new Error('fehlt: ' + bogen)); i.src = 'grafik/land/unterblau/' + bogen + '.webp?' + L.stand; });
const stueck = (bild, [x, y, w, h]) => { const [c, X] = neu(w, h); X.drawImage(bild, x, y, w, h, 0, 0, w, h); return c; };
UBGEMALT.lade = async (land) => {
  L = land; const [teile, boden] = await Promise.all([hole('teile'), hole('boden')]);
  for (const n in L.teile) { T[n] = stueck(teile, L.teile[n]); T[n].licht = L.teile[n][4] || []; T[n].wuchs = /^kor_/.test(n); }
  for (const n in L.boden) { const c = stueck(boden, L.boden[n]), d = lesen(c).data, m = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let j = 0; j < 3; j++) m[j] += d[i + j]; K[n] = { c, w: c.width, h: c.height, d, mittel: m.map(v => v / (d.length / 4)) }; }
};
const gilt = (k) => { PLAN = UBGEMALT.plan[k.id] || UBGEMALT.plan.ub_riff; UBMAL.gemalt = L && L.zustand === 'da' && k.gemalt !== false ? UBGEMALT : null; };
{ const alt = ladeKarte; ladeKarte = function (id, ...r) { const e = alt(id, ...r); if (KARTEN[id]) gilt(W.karte); return e; }; }
// Freie Sicht: Wuchs, der vor einem Feld aus PLAN.sicht steht und es zu mehr als einem Viertel deckt, bleibt weg
const deckt = (o, [x, y]) => { const b = o.b; if (!b || !(b.wuchs || o.gras) || o.y < y * 32 + 28) return false; const q = Math.min(o.x + b.width, x * 32 + 32) - Math.max(o.x, x * 32), h = Math.min(o.t + b.height, y * 32 + 32) - Math.max(o.t, y * 32 - 16); return q > 0 && h > 0 && q * h > 380; };
UBGEMALT.teile = (k, land, alt) => { gilt(k); UBMAL.gemalt = UBGEMALT; const t = alt(), P = PLAN; if (P.praegen) t.boden = [P.praegen(k, t.boden[0])]; t.dinge = t.dinge.filter(o => !o.weg && !(P.sicht || []).some(q => deckt(o, q))); return t; };

// ---------- Teile ----------
const spiegel = (n) => stoff('ubg_sp_' + n, () => { const q = T[n], [c, X] = neu(q.width, q.height); X.translate(q.width, 0); X.scale(-1, 1); X.drawImage(q, 0, 0); c.licht = q.licht.map(([x, ...r]) => [q.width - x, ...r]); c.wuchs = q.wuchs; return c; });
const bild = UBGEMALT.bild = (n, um) => um ? spiegel(n) : T[n];
// Etwas wiegt sich: jede Zeile etwas weiter zur Seite, je höher, desto mehr. st 0 bis 3, 4 und 5 drückt eine Welle um
const NEIG = [-1.5, -0.5, 0.5, 1.5, 3.6, 5.6];
const geneigt = (key, b, st, stark) => stoff('ubg_' + key + '~' + st, () => { const q = NEIG[st || 0] * stark, rand = 14, [c, X] = neu(b.width + rand * 2, b.height); for (let y = 0; y < b.height; y += 2) { const t = 1 - y / b.height; X.drawImage(b, 0, y, b.width, 2, rand + Math.round(q * t * t * 3 + Math.sin(t * 5 + (st & 3) * 0.7) * t * stark * 0.6), y, b.width, 2); } return c; });
const getoent = (b, f, a) => stoff('ubg_ton_' + b.nr0 + f + a, () => { const [c, X] = neu(b.width, b.height); X.drawImage(b, 0, 0); X.globalCompositeOperation = 'source-atop'; X.fillStyle = 'rgba(' + f + ',' + a + ')'; X.fillRect(0, 0, c.width, c.height); return c; });
let NR0 = 0; const nummer = (b) => { b.nr0 = b.nr0 || ++NR0; return b; };

// Die gezeichneten Orte bestellen Korallen nach Farbe. Nicht jede Gestalt gibt es in jeder Farbe gemalt: Dann gilt die nächste, die passt
const FARBE = { rosa: 'rosa lila rot orange', orange: 'orange gelb rot rosa', lila: 'lila rosa blau tuerkis', gelb: 'gelb orange gruen lila', tuerkis: 'tuerkis blau gruen lila', rot: 'rot rosa orange gelb', creme: 'gelb rosa gruen orange lila', blau: 'blau tuerkis lila', glutblau: 'licht', glutgruen: 'licht', glutrosa: 'licht2', glutgold: 'licht2', feder: 'lila tuerkis rosa', perlrosa: 'rosa lila', eistuerkis: 'tuerkis blau gruen lila' };
const BLASS = { feder: ['214,228,250', 0.62], perlrosa: ['232,220,246', 0.5], eistuerkis: ['214,240,250', 0.5] };      // im Atemgrund kommt das Licht von unten, dort ist alles hell
const GLIMM = { glutblau: 1, glutrosa: 1, glutgruen: 1, glutgold: 1 };      // im Graben ist die große Fingerkoralle eine mit leuchtenden Spitzen
const name = (art, farbe) => { for (const f of (FARBE[farbe] || farbe).split(' ')) if (T['kor_' + art + '_' + f + '_m']) return 'kor_' + art + '_' + f; return null; };
UBGEMALT.koralle = (art, f, n, st) => { if (typeof f !== 'string') return null; if (GLIMM[f] && n > 3 && (art === 'finger' || art === 'becher')) return bild('u_glimmkoralle', n & 1); const q = name(art, f); if (!q) return null; const g = q + (n > 3 ? '_g' : '_m'), b = nummer(bild(g, n & 1)), c = art === 'anemone' ? geneigt(g + (n & 1), b, st || 1, 0.7) : b; return BLASS[f] ? getoent(nummer(c), ...BLASS[f]) : c; };
UBGEMALT.tang = (n, hoch, st) => { const g = hoch > 105 ? ['tang1_g', 'tang2_g'][n & 1] : hoch > 74 ? ['tang1_m', 'tang2_m'][n & 1] : ['tang3_m', 'tang2_m'][n & 1]; return geneigt(g, T[g], st, 1.3); };

// ---------- Einzelstücke, die sich aus zwei Teilen ergeben ----------
UBGEMALT.tisch = () => stoff('ubg_tisch', () => { const b = T.u_tischkoralle, [c, X] = neu(b.width, b.height + 40); X.drawImage(b, 0, 40); for (const [n, x, y] of [['kor_geweih_lila_k', 46, 66], ['kor_becher_tuerkis_k', 112, 58], ['kor_hirn_gelb_k', 160, 72], ['kor_kissen_rosa_k', 84, 78], ['kor_geweih_orange_k', 176, 64], ['kor_anemone_rosa_k', 132, 82], ['kor_kissen_gelb_k', 70, 60]]) if (T[n]) X.drawImage(T[n], x - (T[n].width >> 1), y - T[n].height); return c; });      // gedeckt mit allem, was gern im Hellen sitzt
// Die Altmuschel: 0 zu (kein Licht im Spalt), 1 einen Spalt offen wie gemalt, 2 die beiden Hälften weit auseinander, dazwischen die Perle
UBGEMALT.altmuschel = (auf) => auf === 1 ? T.u_altmuschel : stoff('ubg_altmuschel' + auf, () => {
  const b = T.u_altmuschel, w = b.width, h = b.height, m = 132, im = lesen(b), d = im.data, [z, Z] = neu(w, h), hell = (i) => d[i] > d[i + 2] + 26 && d[i] > 90 || d[i] + d[i + 1] + d[i + 2] > 570;
  for (let i = 0; i < d.length; i += 4) { const x = i / 4 % w; if (Math.abs(x - m) < 16 && hell(i)) { if (auf) d[i + 3] = 0; else { const v = d[i + 1] / 255; d[i] = 40 * v + 14; d[i + 1] = 30 * v + 12; d[i + 2] = 62 * v + 20; } } } Z.putImageData(im, 0, 0); if (!auf) return z;
  // beide Hälften kippen um das Scharnier unten nach außen
  const W2 = 27 * Math.PI / 180, rand = 70, oben = 16, hx = m + rand, hy = h - 8 + oben, r = h * 0.9, [c, X] = neu(w + rand * 2, h + oben + 24), g = X.createRadialGradient(hx, hy - r * 0.5, 6, hx, hy - r * 0.5, r * 0.62); g.addColorStop(0, '#fffbe0'); g.addColorStop(0.3, '#ffd880'); g.addColorStop(0.68, '#c46cac'); g.addColorStop(1, '#5a2c70');
  X.beginPath(); X.moveTo(hx, hy); for (let i = -10; i <= 10; i++) { const a = i / 10 * (W2 + 0.4), q = r * (0.93 + 0.035 * Math.abs(Math.cos(i * 0.94))); X.lineTo(hx + Math.sin(a) * q, hy - Math.cos(a) * q); } X.closePath(); X.fillStyle = g; X.fill(); X.lineWidth = 2; X.strokeStyle = '#2a1840'; X.stroke();
  X.strokeStyle = 'rgba(90,44,112,0.35)'; for (let i = -3; i <= 3; i++) { const a = i / 3 * W2 * 0.8; X.beginPath(); X.moveTo(hx + Math.sin(a) * r * 0.3, hy - Math.cos(a) * r * 0.3); X.lineTo(hx + Math.sin(a) * r * 0.9, hy - Math.cos(a) * r * 0.9); X.stroke(); }
  for (const q of [-1, 1]) { X.save(); X.translate(hx, hy); X.rotate(q * W2); if (q < 0) X.drawImage(z, 0, 0, m, h, -m, -(h - 8), m, h); else X.drawImage(z, m, 0, w - m, h, 0, -(h - 8), w - m, h); X.restore(); }
  X.drawImage(T.m_perle, hx - 21, Math.round(hy - r * 0.5) - 21); return c;
});

// ---------- Kampfplätze ----------
for (const [art, n] of [['hell', 'riff'], ['gruen', 'tangwald'], ['tief', 'tiefe'], ['bauch', 'schiffsbauch']]) { const alt = UBMAL.kampf[art] || UBMAL.kampf.tief; UBMAL.kampf[art] = () => (UBMAL.gemalt && UBMAL.gemalt.K['kampf_' + n] || { c: null }).c || alt(); }
for (const id of ['ub_deck1', 'ub_deck2', 'ub_deck3']) if (KARTEN[id] && !KARTEN[id].kampfplatz) KARTEN[id].kampfplatz = 'bauch';

// ---------- Seegras ----------
// Büschel dicht an dicht, hinten dunkler. m sagt, welche vier Büschel wachsen: So folgt das Gras dem Rand, den der Boden zeigt
const grasBild = (key, st, plaetze, w, h) => stoff('ubg_gras' + PLAN.gras + (PLAN.grashell || '') + key + '_' + st, () => { const [c, X] = neu(w, h), b = PLAN.grashell ? getoent(nummer(T['seegras_' + PLAN.gras]), ...PLAN.grashell) : T['seegras_' + PLAN.gras]; for (const [x, y, g, um] of plaetze) { const B = geneigt('gras' + PLAN.gras + (PLAN.grashell || ''), b, st, 1.5), bw = Math.round(B.width * g), bh = Math.round(B.height * g); X.save(); X.translate(x, y - bh); if (um) X.scale(-1, 1); X.drawImage(B, -(bw >> 1), 0, bw, bh); X.restore(); } return c; });
UBGEMALT.streifen = (n, m, st) => { const L = []; for (let i = 0; i < 4; i++) if (m >> i & 1) { const s = i + (n & 7) * 5, voll = (m >> (i - 1) & 1 || i === 0) && (m >> (i + 1) & 1 || i === 3); if (voll && (i + n) & 1) L.push([16 + i * 8 + hashI(s, 1, 9) * 5, 36 + hashI(s, 2, 9) * 3, 0.72 + hashI(s, 3, 9) * 0.26, hashI(s, 4, 9) > 0.5]); else if (!voll) L.push([16 + i * 8 + hashI(s, 1, 9) * 3, 35 + hashI(s, 2, 9) * 4, 0.42 + hashI(s, 3, 9) * 0.26, hashI(s, 4, 9) > 0.5]); } L.sort((a, b) => a[1] - b[1]); return grasBild('s' + (n & 7) + '_' + m, st, L, 64, 40); };
UBGEMALT.halme = (n, st) => grasBild('h' + (n & 7), st, [0, 1, 2, 3, 4].map(i => [(i < 3 ? 13 + i * 8 : 9 + (i - 2) * 8) + hashI(n, i, 1) * 3, (i < 3 ? 42 - (i & 1) * 4 : 28 + (i & 1) * 3) + hashI(n, i, 2) * 4, 0.62 + hashI(n, i, 3) * 0.16, hashI(n, i, 4) > 0.5]).sort((a, b) => a[1] - b[1]), 44, 46);

// ===================================================================
// DER BODEN: Kacheln, Riffkante, Schatten und Grasgrund in einem Guss. Ränder schwingen nach derselben Formel wie in js/08q_unterblau.js, damit Loch, Talblick und Wuchs daran passen
// ===================================================================
const aus = (q, x, y, o) => { const i = ((((y | 0) % q.h) + q.h) % q.h * q.w + (((x | 0) % q.w) + q.w) % q.w) * 4; o[0] = q.d[i]; o[1] = q.d[i + 1]; o[2] = q.d[i + 2]; return o; };
UBGEMALT.boden = (k, V) => {
  const P = PLAN, w = k.w * 32, h = k.h * 32, H = V.wand, hat = (c) => k.z.some(r => r.includes(c)), F = abstand(k, c => c === '#', 2), WE = hat('=') ? abstand(k, c => c === '=' || c === 'D', 2) : null, G = hat(',') ? abstand(k, c => c === ',', 3) : null;
  const A = korn(64, 1), B = korn(32, 2), C = korn(8, 3), D = korn(4, 4), sand = K[P.boden], wand = K[P.wand], N = P.tief || V.dunst, S = P.ton || [1, 1, 1], WT = P.wandton || [1, 1, 1], GR = P.grasgrund, [c, X] = neu(w, h), im = X.createImageData(w, h), d = im.data, o = [0, 0, 0], ruhe = P.ruhe === undefined ? 0.8 : P.ruhe, weg = P.wegton || [1.07, 1.06, 1.04]; k.ubF = F;
  const wob = (x, y) => B[(y & 255) << 8 | x & 255] * 13 + C[(y & 255) << 8 | x & 255] * 4, grasAn = (x, y) => { const p = (y & 255) << 8 | x & 255; return lies(G, x, y) + 3 + wob(x, y) * 1.2 + C[p] * 9 + A[((y + 50) & 255) << 8 | (x + 200) & 255] * 26; }; k.ubGras = G ? grasAn : null;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
    const p = (y & 255) << 8 | x & 255, e0 = lies(F, x, y) + wob(x, y); let r, g, b; d[i + 3] = 255;
    if (e0 > 0) {
      const e = lies(F, x, y + H) + wob(x, y + H); aus(wand, x, y, o); let v, t;
      if (e <= 0) { const s = e0 / (e0 - e); v = 0.4 + s * 0.42 + (s > 0.9 ? 0.2 : 0) + C[p] * 0.1; t = 0.16; }      // die Kante, von vorn gesehen
      else { v = 0.86 + A[p] * 0.3 + (e < 4 ? 0.16 : 0); t = 0.2 + weich((Math.min(e0, e) - 10) / 130) * 0.66; }
      r = o[0] * WT[0] * v; g = o[1] * WT[1] * v; b = o[2] * WT[2] * v; r += (N[0] - r) * t; g += (N[1] - g) * t; b += (N[2] - b) * t;
    } else {
      const M = sand.mittel; aus(sand, x + A[p] * 10, y + A[((y + 70) & 255) << 8 | x & 255] * 10, o); let v = 1 + A[p] * 0.14 + B[p] * 0.07 + D[p] * 0.02, q = WE ? lies(WE, x, y) + wob(x, y) * 0.7 : -99, a = q > 0 ? ruhe * 0.45 : ruhe;
      r = (M[0] + (o[0] - M[0]) * a) * S[0]; g = (M[1] + (o[1] - M[1]) * a) * S[1]; b = (M[2] + (o[2] - M[2]) * a) * S[2];
      if (q > -3) { const z = klemm((q + 3) / 8, 0, 1); r *= 1 + (weg[0] - 1) * z; g *= 1 + (weg[1] - 1) * z; b *= 1 + (weg[2] - 1) * z; if (q < 2 && hashI(x >> 1, y >> 1, 8) > 0.88) v += hashI(x >> 1, y >> 1, 9) > 0.5 ? 0.07 : -0.1; }
      if (e0 > -9) v -= 0.2 * (1 + e0 / 9); const sch = lies(F, x - 6, y - 14) + wob(x - 6, y - 14); if (sch > 0) v -= 0.17 * Math.min(1, sch / 6);
      if (G) { const n = grasAn(x, y); if (n > -4) { const z = klemm((n + 4) / 5, 0, 1) * 0.86; r += (GR[0] * (0.9 + C[p] * 0.5) - r) * z; g += (GR[1] * (0.9 + C[p] * 0.5) - g) * z; b += (GR[2] * (0.9 + C[p] * 0.5) - b) * z; } else if (n > -9) v -= 0.1; }
      r *= v; g *= v; b *= v;
      const f = P.ferne ? P.ferne(x, y) : 0; if (f > 0) { r += (N[0] - r) * f; g += (N[1] - g) * f; b += (N[2] - b) * f; }
    }
    d[i] = r; d[i + 1] = g; d[i + 2] = b;
  }
  X.putImageData(im, 0, 0); return c;
};
// Ein gezeichneter Boden mit eigener Form (Simse, Ringe im Sand) bekommt die Maserung einer Kachel. Umriss, Farbe und Durchsichtiges bleiben. kachel(x, y, r, g, b) nennt die Kachel und wie stark
UBGEMALT.praege = (alt, kachel) => {
  const im = lesen(alt), d = im.data, w = alt.width, [c, X] = neu(w, alt.height), o = [0, 0, 0];
  for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const x = i / 4 % w, y = i / 4 / w | 0, q = kachel(x, y, d[i], d[i + 1], d[i + 2]); if (!q) continue; const [n, a, misch = 0] = q, t = K[n], M = t.mittel, l = (d[i] * 0.3 + d[i + 1] * 0.55 + d[i + 2] * 0.15) / 128; aus(t, x, y, o); for (let j = 0; j < 3; j++) { const v = d[i + j] * (1 + (o[j] / M[j] - 1) * a); d[i + j] = v + (o[j] * l - v) * misch; } }
  X.putImageData(im, 0, 0); return c;
};

// ===================================================================
// RIFFWUCHS: gerufen für jedes Feld #, das nicht frei bleiben soll. Rückgabe true heißt: hier ist alles erledigt
// ===================================================================
const FELD = korn(64, 9);
const wuchs = UBGEMALT.wuchs = (k, x, y, liste, V) => {
  const P = PLAN, F = k.ubF, w = P.dicht === undefined ? 0.8 : P.dicht;
  for (let i = 0; i < 2; i++) {
    const px = x * 32 + 2 + hashI(x, y, 40 + i) * 28, py = y * 32 + 8 + i * 15 + hashI(x, y, 44 + i) * 9, d = lies(F, px, py); if (d < 6 || lies(F, px, py + V.wand) < -3 || hashI(x, y, 48 + i) > w * (d < 90 ? 1 : 0.72)) continue;
    let raum = 0; while (raum < 210 && lies(F, px, py - raum) > 0) raum += 8; if (py - raum < 10) raum = 210; raum += 8; const q = hashI(x, y, 52 + i), ferne = klemm((d - 26) / 200, 0, 0.72) + (P.dunkler || 0);
    if (hashI(x, y, 60 + i) < (P.tang || 0) && raum > 66) { const n = P.tangarten.filter(a => T[a].height < raum); if (n.length) { const a = n[Math.floor(q * n.length)], b = T[a]; liste.push(regt({ x: Math.round(px - b.width / 2 - 14), t: Math.round(py + 4 - b.height), y: Math.round(py), extra: true }, () => UBMAL.dunst(geneigt(a, b, UBMAL.wiege(x, y), 1.3), ferne, P.tief || V.dunst))); continue; } }
    const v = FELD[((y * 7 + i * 3) & 255) << 8 | (x * 7) & 255] + 0.5 + (q - 0.5) * 0.12, fam = P.familien[klemm(Math.floor((v - 0.2) / 0.6 * P.familien.length), 0, P.familien.length - 1)], bunt = P.tupfer && hashI(x, y, 68 + i) < 0.07 ? P.tupfer : fam, n = bunt[Math.floor(hashI(x, y, 72 + i) * bunt.length)];
    const passt = ['_g', '_m', '_k'].filter(g => T[n + g].height <= raum), g = passt[d < 16 ? Math.max(0, passt.length - 1 - (q > 0.5 ? 1 : 0)) : hashI(x, y, 64 + i) > (d > 70 ? 0.35 : 0.68) ? 0 : Math.min(1, passt.length - 1)]; if (!g) continue;
    const b = nummer(bild(n + g, q * 37 % 1 > 0.5)); liste.push({ x: Math.round(px - b.width / 2), t: Math.round(py + 4 - b.height), y: Math.round(py), extra: true, b: UBMAL.dunst(b, ferne, P.tief || V.dunst) });
  }
  return true;
};
const regt = (D, fn) => Object.defineProperty(D, 'b', { enumerable: true, configurable: true, get: fn, set(v) { Object.defineProperty(this, 'b', { value: v, writable: true, configurable: true, enumerable: true }); } });
Object.assign(UBGEMALT, { regt, geneigt, spiegel, K, T, plan: UBGEMALT.plan, nummer });
// Die Karte wie gezeichnet, nur mit anderem Wuchs und dem, was in mehr steht
UBGEMALT.nimm = (id, plan, mehr) => { UBGEMALT.plan[id] = plan; UBGEMALT.karte[id] = Object.assign({}, UBMAL.karte[id], { riff: (k, x, y, l, V) => wuchs(k, x, y, l, V) }, mehr); };
}
