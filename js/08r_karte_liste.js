'use strict';
// ===================================================================
// NACHHALL  -  Karte und Aufgaben, Teil 3 von 3: was offen ist, Dein Ziel, die Liste, der Ortszettel, Was gibt es hier
// Die Schnittstelle steht am Kopf von js/08r_karte_grund.js. Diese Datei malt die Felder zettel, ziel, unter, liste und info
// und stellt KS.name, KS.ziel, KS.offene, KS.weite, KS.wieWeit und KS.zielHoch.
//
// Kein Satz wird still abgeschnitten: Erst wird die Schrift kleiner (bis 13), dann wächst das Feld oder die Karteikarte. Nur der Ortszettel hat eine feste Größe.
// Reicht es dort nicht, steht am Ende „mehr“, und ein Tipp darauf zeigt alles unter „Was gibt es hier“. Passt „Dein Ziel“ nicht über die Liste, liegt es als erste Karte darin.
//
// Aufklappen: KS.Z.auf ist die Kennung einer Aufgabe (offen oder erledigt) oder 'ziel:' und der Name eines weiteren Ziels aus ZIELE.
// Tippflächen von hier: aufgabe:<id>, aufgabe:<id>:weg, aufgabe:<id>:flug, aufgabe:<id>:merk (Aufgaben ohne festen Ort), neu:<ort>, unter:<teil>, ziel, knopf:weg, knopf:flug, knopf:info, knopf:mehr, knopf:zurueck, info:<aufgabe>
// ===================================================================
{
const { X, Z, S, B, zeilen, kurz, re, rund, eck, papier, gold, knopf, pfeil, stern, zettel, haken, fahne, fluegel, nadel, kopf, F_TINTE, F_BRAUN, F_ROT, F_GRUEN } = KS, F_ZIEL = '#7a3a1c';

// ---------- Texte in feste Plätze ----------
const fest = (t) => KS.fest(t).replace(/(\d+) (Karten|Orte)/g, '$1\u00a0$2');                                        // eine Zahl bleibt bei ihrem Wort
const kleiner = (t, w, g, min) => { while (g > (min || 13) && B(t, g) > w) g -= .5; return g; };                          // so groß wie möglich, damit t in eine Zeile passt
const T1 = (x, y, t, w, o) => { const g = kleiner(t, w, o.g), k = kurz(t, w, g); S(x, y, k, Object.assign({}, o, { g })); return B(k, g); };      // eine Zeile, notfalls kleiner
const fragezeichen = (x, y) => S(x, y + 7, '?', { a: 'center', g: 20, c: '#b0702e', fett: true });

// ---------- Was offen ist ----------
// Wie ein Ort heißt, weiß man auch ungesehen, wenn ihn das Ziel oder eine angenommene Aufgabe beim Namen nennt
const genannt = (id) => KS.merk('genannt', () => { const G = new Set(), dazu = (o, t) => { const p = kartenPlatz(o); if (p && t.includes(KARTEN[p].titel)) G.add(p); }; for (const s of ZIELE.filter(z => z.da()).map(schrittVon).filter(Boolean)) dazu(s.ort(), satzVon(s)); for (const q of AUFGABEN) if (qStand(q) === 1) dazu(qOrt(q), qText(q)); for (const p in SP.gehoert || {}) G.add(p); return G; }).has(id);
// Ein Hinweis auf dem Ortszettel oder ein Grund, warum es nicht weitergeht, nennt oft einen anderen Ort. Wer das gelesen hat, findet ihn danach mit Namen auf der Karte (SP.gehoert)
const gelesen = (id) => { const t = [SP.besucht[id] ? '' : hinSatz(id), weg(id).grund || ''].join(' '); let neu = false; for (const p of Object.keys(KARTEN_ORTE)) if (kartenPlatz(p) && !SP.besucht[p] && !genannt(p) && t.includes(KARTEN[p].titel)) { (SP.gehoert = SP.gehoert || {})[p] = 1; neu = true; } if (neu) { KS.vergiss(); KS.neu(); } };
KS.bei('ort', (id) => { if (id) gelesen(id); });
const name = KS.name = (id) => !id ? 'Ort unbekannt' : SP.besucht[id] || genannt(id) ? KARTEN[id].titel : '? ? ?';
const zielZeile = (z) => { const s = schrittVon(z); return { z, satz: satzVon(s), ort: kartenPlatz(s.ort()) }; };
const ziel = KS.ziel = () => KS.merk('ziel', () => { const satz = zielHier(), L = ZIELE.filter(z => z.da() && schrittVon(z)), z = L.find(q => satz && satzVon(schrittVon(q)) === satz) || L[0]; return z ? zielZeile(z) : null; });
const weitere = () => KS.merk('weitere', () => { const zi = ziel(); return ZIELE.filter(z => z.da() && schrittVon(z) && !(zi && z === zi.z)).map(z => { const e = zielZeile(z); e.w = weite(e.ort); return e; }).sort((a, b) => rang(a) - rang(b)); });
const zahl = (q) => { if (q.dinge) return q.dinge.length > 1 ? [sammelZahl(q), q.dinge.length] : null; const m = /(\d+) von (\d+)/.exec(qText(q)); return m ? [+m[1], +m[2]] : null; };
// Karten bis zu einem Ort, 99: kein offener Weg oder kein fester Ort. Jeder Weg wird nur einmal je Öffnen gesucht, auch wenn KS.vergiss dazwischenkommt: Solange die Karte offen ist, geht niemand einen Schritt
let WEITEN = new Map(), weitWo = ''; KS.bei('zu', () => { WEITEN = new Map(); });
const weiten = () => KS.merk('weiten', () => { const wo = [W.karte.id, W.s.x, W.s.y, Object.keys(SP.flags).length, Object.keys(SP.besucht).length, (SP.zeichen || []).length].join(); if (wo !== weitWo) { weitWo = wo; WEITEN = new Map(); } return WEITEN; });
const weite = KS.weite = (id) => { if (!id) return 99; const M = weiten(); if (!M.has(id)) { const r = id === ortHier() ? null : wegNach(id); M.set(id, id === ortHier() ? 0 : r && !r.fehlt ? r.pfad.length - 1 : 99); } return M.get(id); };
const wieWeit = KS.wieWeit = (id) => { const n = weite(id); return n === 0 ? 'hier' : n === 1 ? 'nebenan' : n < 99 ? n + ' Orte weit' : ''; };
const rang = (e) => e.w < 99 ? e.w : e.ort ? 200 : 100;      // die nächste oben, dann was überall geht, zuletzt, wohin noch kein Weg offen ist
const offene = KS.offene = () => KS.merk('offene', () => AUFGABEN.filter(q => qStand(q) === 1).map(q => { const ort = kartenPlatz(qOrt(q)); return { q, ort, da: qGeschafft(q), z: zahl(q), w: weite(ort) }; }).sort((a, b) => (b.da - a.da) || rang(a) - rang(b)));
const figurVon = (wer) => KARTEN[wer[0]].figuren.find(e => e.id === wer[1]) || {}, werName = (wer) => (fl('moor_fertig') && MOOR_NAME[wer[1]]) || figurVon(wer).name || '';
const wer = (q) => qStand(q) === 1 && qGeschafft(q) ? qZiel(q) : q.geber;      // wessen Gesicht: wer die Aufgabe vergeben hat, und wenn alles getan ist, wer darauf wartet
const flug = (id) => KS.merk('flug ' + id, () => flugNach(id)), weg = (id) => KS.merk('wahl ' + id, () => wegWahl(id));
const landeSatz = (id) => { const f = flug(id); return f.l && f.text !== 'Hinfliegen' ? f.satz : ''; };

// ---------- Weg zeigen und Hinfliegen ----------
// Der Satz nach einem Tipp steht dort, wo getippt wurde: auf dem Ortszettel oder in der aufgeklappten Karte. bei: Kennung der Karte oder null
let RUF = { satz: '', bei: null, gut: false }; const rufe = (satz, bei, gut) => { RUF = { satz, bei: bei || null, gut: !!gut }; zeigen = bei || null; amEnde = true; KS.sage(satz); }, ruf = (bei) => Z.hinweis && (RUF.satz === Z.hinweis ? RUF.bei === (bei || null) : !bei) ? { t: Z.hinweis, c: RUF.satz === Z.hinweis && RUF.gut ? F_GRUEN : F_ROT } : null;
// Wo man schon steht, gibt es nichts zu gehen und nichts zu fliegen: statt zweier Knöpfe steht da das eigene Gesicht
const stehtHier = (id) => id === ortHier(), keinWeg = (id) => !SP.besucht[id] && !!weg(id).grund;      // noch nie da und kein Weg offen: ein einziger Streifen, ein Tipp nennt den Grund
const streifen = (x, y, w, h, f) => { re(x, y, w, h, 'rgba(110,70,36,.45)'); re(x + 1, y + 1, w - 2, h - 2, f); };
function hierStreifen(x, y, w, h, id) { streifen(x, y, w, h, '#fff3cc'); const t = W.karte.id === id ? 'Du bist hier' : 'Nur noch zur Tür hinaus', r = Math.min(12, h / 2 - 5), g = kleiner(t, w - 2 * r - 34, 17), b = B(t, g), a = x + (w - b - 2 * r - 12) / 2; KS.gesicht(a + r, y + h / 2, r); S(a + 2 * r + 12, y + h / 2 + g * .36, t, { g, fett: true }); }
function zweiKnoepfe(id, P, kh, vor, bei, q) {        // P: die Ecken beider Knöpfe und ihre Breite, vor: Anfang der festen Namen, q: die Aufgabe, für die man geht
  const [x, y] = P[0], bb = P[1][0] + P[1][2] - x, hh = P[1][1] - y + kh; if (stehtHier(id)) return hierStreifen(x, y, bb, hh, id);
  if (keinWeg(id)) { streifen(x, y, bb, hh, '#e6d2a4'); const t = 'Noch kein Weg dorthin', g = kleiner(t, bb - 50, 16), a = x + (bb - B(t, g) - 20) / 2; S(a, y + hh / 2 + g * .36, t, { g, c: F_BRAUN }); pfeil(a + B(t, g) + 18, y + hh / 2, 1, '#b08a5c'); return KS.tippe(x, y, bb, hh, () => { ton(50, .12, 'triangle', .05); rufe(weg(id).grund, bei); }, { id: vor + 'weg' }); }
  const w = weg(id), an = SP.wegziel === id && (!q || SP.flags.verfolgt === q.id), f = flug(id), zu = !!w.grund;
  knopf(P[0][0], P[0][1], P[0][2], kh, an ? 'Weg aus' : 'Weg zeigen', an || zu ? '' : 'gold', { id: vor + 'weg', sym: fahne, matt: zu, tu() { if (zu) { ton(50, .12, 'triangle', .05); return rufe(w.grund, bei); } if (an) return KS.setzeWeg(null); KS.setzeWeg(id, q && q.id); const n = weg(id), r = wegNach(id), e = r && r.pfad[1]; rufe(n.hilfe || (r && r.pfad.length > 2 ? (warIn(e) ? 'Zuerst: ' + KARTEN[e].titel : 'Zuerst dorthin, wo du noch nie warst') + '. ' : '') + 'Draußen zeigt dir ein roter Pfeil den Weg.', bei, true); } });
  knopf(P[1][0], P[1][1], P[1][2], kh, f.text, '', { id: vor + 'flug', sym: fluegel, matt: !!f.grund, tu() { if (f.grund) { RUF = { satz: f.grund, bei: bei || null, gut: false }; zeigen = bei || null; amEnde = true; } KS.fliege(id); } });
}

// ---------- Der Zettel zum gewählten Ort ----------
const arten = (id) => [...new Set(KARTEN[id].wesen.arten.map(a => a[0]))], wesenZahl = (id) => { const A = arten(id); return A.filter(q => SP.gebunden[wesenNr(q)]).length + ' von ' + A.length; };
const neuSatz = (n) => n === 1 ? 'Eine neue Aufgabe' : n + ' neue Aufgaben', neuZahl = () => KS.merk('neuzahl', neueAufgaben), neueHier = (id) => neuZahl()[id] || 0;
const hinSatz = (id) => { const w = biotopVon(id); return KS.kenntLand(w) ? 'Hier warst du noch nicht. ' + (KARTEN_HINWEIS[id] || 'Ein Weg führt hin.') : w.weg; };
const hausSatz = (id) => { const r = hatHaus(id, 'rasthaus'), k = hatHaus(id, 'kraemer'); return r && k ? 'Rasthaus und Krämer.' : r ? 'Hier gibt es ein Rasthaus.' : k ? 'Hier gibt es einen Krämer.' : ''; };
// Was auf dem Zettel steht: { t: Satz, c: Farbe, sym: Zeichen davor, knapp: derselbe Satz ohne Vorrede, rest: 1 darf fehlen, wenn kein Platz ist }
function zettelSaetze(id, eigenesFeld, viele) {
  const r = ruf(); if (r) return [r]; const zi = ziel(), L = [], Q = offene().filter(q => q.ort === id), n = neueHier(id), w = weg(id);
  if (zi && zi.ort === id) L.push(eigenesFeld ? { t: 'Hier ist dein Ziel.', c: F_ZIEL, sym: (x, y) => stern(x, y, 22) } : { t: zi.satz, c: F_ZIEL, lang: 1 }); for (const e of weitere()) if (e.ort === id) L.push({ t: e.z.name, c: F_ZIEL, sym: (x, y) => stern(x, y, 22) });
  if (Q.length > viele) L.push({ t: Q.length + ' Aufgaben warten hier.', sym: (x, y) => zettel(x, y, Q.length, .8) }); else for (const e of Q) L.push({ t: e.q.name, c: e.da ? F_GRUEN : F_TINTE, sym: e.da ? (x, y) => haken(x, y, 7) : (x, y) => zettel(x, y, 1, .8) });
  const haus = SP.besucht[id] && hausSatz(id), eng = haus && L.some(e => e.lang); if (eng) L.push({ t: haus, rest: 1 });      // ist wenig Platz, geht das Rasthaus vor: Neue Aufgaben zeigt auch das Gesicht auf der Karte
  if (n) L.push({ t: neuSatz(n), sym: fragezeichen, rest: L.some(e => e.lang) }); if (!SP.besucht[id]) L.push({ t: hinSatz(id), knapp: KS.kenntLand(biotopVon(id)) && KARTEN_HINWEIS[id], rest: L.length > 0 }); if (haus && !eng) L.push({ t: haus, rest: L.length > 0 }); if (w.hilfe) L.push({ t: w.hilfe, c: F_BRAUN, rest: 1 }); if (landeSatz(id)) L.push({ t: landeSatz(id), c: F_BRAUN, rest: 1 });
  if (SP.besucht[id] && !haus) L.push({ t: KARTEN[id].wesen ? wesenZahl(id) + ' Wesen gebunden' : 'Häuser und Leute.', rest: L.length > 0 }); return L;
}
// Verteilt die Sätze auf w x h: so groß wie möglich, was fehlen darf, fällt zuerst weg. Zurück kommt { g, Z: [[Text, Farbe, Zeichen, Einzug]], mehr }
function setze(L, w, h) {
  const baue = (M, g) => { const N = []; for (const e of M) zeilen(fest(e.t), w - (e.sym ? 22 : 0), g).forEach((t, i) => N.push([t, e.c || F_TINTE, i ? null : e.sym, e.sym ? 22 : 0])); return N; }, hoch = (z, g) => z[2] ? Math.max(g + 3, 19) : g + 3, summe = (N, g) => N.reduce((a, z) => a + hoch(z, g), 0);
  for (let M = L; ; M = M.filter((e, i) => i !== M.findLastIndex(q => q.rest))) { for (const g of [15, 14.5, 14, 13.5, 13]) { const N = baue(M, g); if (summe(N, g) <= h) return { g, Z: N, hoch }; } if (!M.some(e => e.rest) && L.some(e => e.knapp)) return setze(M.map(e => e.knapp ? { t: e.knapp, c: e.c } : e), w, h); if (!M.some(e => e.rest)) { const g = 13.5, N = baue(M, g); while (N.length && summe(N, g) + g + 3 > h) N.pop(); return { g, Z: N, hoch, mehr: true }; } }
}
KS.feld('zettel', { male(w, h, art) {
  const id = KS.wahlOrt(); papier(0, 0, w, h, 12); if (!id) return; const zi = ziel(), hierZiel = !!zi && zi.ort === id, eigenesFeld = KS.format === 'breit' || KS.format === 'lang', da = SP.besucht[id], hoch = art === 'hoch', breit = art === 'breit', steht = stehtHier(id), eins = steht || keinWeg(id), tb = hoch ? w - 28 : breit ? w * .52 - Math.min(h * 1.18, w * .24) - 24 : w - Math.min(104, w * .28) - 38, saetze = zettelSaetze(id, eigenesFeld, hoch ? 4 : 2);
  // Reicht der Platz nicht, werden erst die Knöpfe flacher (Handy hoch), das Bild niedriger (Handy quer) oder die zweite Zeile rückt neben den Namen (iPad, Handy hoch mit Kreuz)
  let kh = steht ? breit ? 40 : 36 : keinWeg(id) ? 44 : breit || h < 170 ? 44 : 48, hb = Math.max(70, Math.min(126, h - (eins ? 200 : 250))), eng = false; const hoehe = () => hoch ? h - hb - 81 - (eins ? kh - 6 : 2 * kh) : breit ? h - (eng ? 45 : 61) : h - (eng ? 55 : 68) - kh; let V = setze(saetze, tb, hoehe()); if (V.mehr) { if (hoch) hb = 70; else if (breit) eng = true; else kh = Math.min(kh, 44); V = setze(saetze, tb, hoehe()); if (V.mehr && !hoch && !breit) { eng = true; V = setze(saetze, tb, hoehe()); } }
  const bx = 12, by = 12, bw = hoch ? w - 24 : breit ? Math.min(h * 1.18, w * .24) : Math.min(104, w * .28), bh = hoch ? hb : breit ? h - 24 : h - kh - 32; KS.ortsBild(id, bx, by, bw, bh); if (hierZiel) stern(bx + 10, by + 10, 36);
  if (da) { re(bx + 4, by + bh - 28, bw - 8, 24, 'rgba(38,20,12,.82)'); re(bx + 4, by + bh - 28, bw - 8, 1, '#e0a83e'); const m = bw > 140 ? 'Was gibt es hier' : 'Ansehen', b = B(m, 15), a = bx + (bw - b - 12) / 2; S(a, by + bh - 11, m, { g: 15, c: '#ffeec4' }); pfeil(a + b + 13, by + bh - 16, 1); KS.tippe(bx, by, bw, bh, () => KS.zeigeInfo(true), { id: 'knopf:info' }); }
  const x0 = hoch ? 14 : bx + bw + 12, tk = breit ? w - bw - 40 : tb, n = name(id), nb = B(n, 20), dz = hierZiel && !eigenesFeld && nb + B('Dein Ziel', 15) + 12 < tk; let y = hoch ? by + bh + 24 : by + 17;
  const nah = steht ? '' : wieWeit(id), fb = steht ? '#d8402e' : F_BRAUN; if (eng && !breit) { const d = steht ? 'hier' : nah, db = d ? B(d, 14) + 24 : 0; T1(x0, y, n, tb - db, { g: 20, fett: true }); if (d) { nadel(x0 + tb - db + 14, y - 5, fb); S(x0 + tb, y, d, { a: 'right', g: 14, c: F_BRAUN }); } y += 7; }
  else {
    T1(x0, y, n, tk, { g: 20, fett: true }); if (dz) S(hoch ? x0 + nb + 12 : x0 + tb, y, 'Dein Ziel', { a: hoch ? 'left' : 'right', g: 15, c: F_ROT, fett: true });
    const xl = eng ? x0 + nb + 16 : x0; if (!eng) y += 19; nadel(xl + 5, y - 5, fb); const bl = tk - 14 - (xl - x0), lang = biotopVon(id).name + (nah ? ', ' + nah : ''); T1(xl + 14, y, nah && B(lang, 13) > bl ? nah : lang, bl, { g: 14, c: F_BRAUN }); y += eng ? 7 : 4;
  }
  const g = V.g, y1 = y; for (const z of V.Z) { const [t, c, sym, e] = z; y += V.hoch(z, g); if (sym) sym(x0 + 8, y - 6.5); S(x0 + e, y, t, { g, c }); }
  if (V.mehr) { y += g + 3; const b = B('mehr', g); S(x0, y, 'mehr', { g, c: F_ROT, fett: true }); pfeil(x0 + b + 14, y - 5, 1, F_ROT); KS.tippe(x0, y1, tb, y + 5 - y1, () => KS.zeigeInfo(true), { id: 'knopf:mehr' }); }
  const kb = breit ? w * .24 - 10 : (w - 30) / 2, xb = w - 18 - kb * 2; zweiKnoepfe(id, hoch ? eins ? [[10, h - 8 - kh, w - 20], [10, h - 8 - kh, w - 20]] : [[10, h - 14 - 2 * kh, w - 20], [10, h - 8 - kh, w - 20]] : breit ? [[xb, h - 14 - kh, kb], [xb + kb + 6, h - 14 - kh, kb]] : [[12, h - 12 - kh, kb], [18 + kb, h - 12 - kh, kb]], kh, 'knopf:', null);
} });

// ---------- Dein Ziel ----------
const zumZiel = () => { const zi = ziel(); if (zi && zi.ort) KS.waehleOrt(zi.ort); };
// Wie der Satz in w x max passt: { h, g, N, bild: mit Bild des Orts, tief: der Ort steht in einer eigenen Zeile unter dem Text }, oder null
function zielPlan(w, art, max) {
  const zi = ziel(), G = [15.5, 15, 14.5, 14, 13.5, 13], t = fest(zi.satz), o = name(zi.ort) + (wieWeit(zi.ort) ? ', ' + wieWeit(zi.ort) : ''), grund = KS.format === 'breit' ? 122 : KS.format === 'quer' ? 152 : 134;
  if (art === 'streifen') { const sp = Math.max(B(name(zi.ort), 14.5) + 14, B('Dein Ziel', 18) + (wieWeit(zi.ort) ? B(wieWeit(zi.ort), 14) + 10 : 0)) + 70; for (const zl of [2, 3, 4, 9]) for (const g of G) { const N = zeilen(t, w - sp - 16, g), h = Math.max(52, 15 + N.length * (g + 3.5)); if (N.length <= zl && h <= max) return { h, g, N, sp }; } return null; }
  if (zi.ort) for (const g of G) { const bw = w < 320 ? 100 : 112, N = zeilen(t, w - bw - 36, g), u = 47 + (N.length - 1) * (g + 3), tief = B(o, 15) > bw - 14 && u + 34 > grund, h = Math.max(grund, u + (tief ? 34 : 14)); if (h <= Math.min(max, 190)) return { h, g, N, bw, o, bild: 1, tief }; }
  for (const g of G) { const N = zeilen(t, w - 30, g), h = 70 + (N.length - 1) * (g + 3) + 14; if (h <= max) return { h, g, N, o }; } return null;
}
const zielPlatz = (art) => art === 'streifen' ? 110 : KS.format === 'quer' ? KS.BH - 166 : KS.format === 'hoch' ? KS.BH - 184 - 150 : 230;
let zielGemalt = false;                               // gibt es ein Feld dafür? Sonst liegt das Ziel oben in der Liste
KS.zielHoch = (w, art, max) => { zielGemalt = false; const p = ziel() && zielPlan(w, art, max === undefined ? zielPlatz(art) : max); return p ? p.h : 0; };
function maleZiel(w, h, art, P) {
  const zi = ziel(), lh = P.g + 3; if (art === 'streifen') { re(0, 0, w, h, '#fbe2a0'); gold(0, 0, w, h); stern(27, h / 2, 38); S(54, h / 2 - 3, 'Dein Ziel', { g: 18, c: F_ROT, fett: true }); S(54 + B('Dein Ziel', 18) + 10, h / 2 - 3, wieWeit(zi.ort), { g: 14, c: F_ZIEL }); nadel(59, h / 2 + 12, F_ROT); S(68, h / 2 + 17, name(zi.ort), { g: 14.5, c: F_ZIEL }); P.N.forEach((t, i) => S(P.sp, h / 2 + P.g * .36 + (i - (P.N.length - 1) / 2) * (P.g + 3.5), t, { g: P.g })); return; }
  X.save(); X.beginPath(); X.rect(3, 3, w - 6, h - 6); X.clip(); papier(-12, -12, w + 24, h + 24, 21); re(0, 0, w, h, 'rgba(255,206,96,.36)'); X.restore(); gold(0, 0, w, h);
  if (P.bild) { const x0 = P.bw + 23; KS.ortsBild(zi.ort, 11, 11, P.bw, Math.min(h - 44, P.bw * .95)); stern(17, 17, 38); S(x0, 27, 'Dein Ziel', { g: 18, c: F_ROT, fett: true }); P.N.forEach((t, i) => S(x0, 47 + i * lh, t, { g: P.g })); }
  else { stern(24, 24, 34); S(46, 30, 'Dein Ziel', { g: 18, c: F_ROT, fett: true }); P.N.forEach((t, i) => S(15, 54 + i * lh, t, { g: P.g })); }
  nadel(19, h - 17, F_ROT); T1(28, h - 12, P.o, w - 44, { g: 15, c: F_ZIEL, fett: true });
}
KS.feld('ziel', { male(w, h, art) { zielGemalt = true; if (!ziel()) return; KS.tippe(0, 0, w, h, zumZiel, { id: 'ziel' }); maleZiel(w, h, art, zielPlan(w, art, h + 1) || zielPlan(w, art, 999)); } });

// ---------- Die Reiter Offen, Neu, Erledigt ----------
const neueOrte = () => KS.merk('neue', () => { const n = neuZahl(); return Object.keys(n).map(id => ({ id, ort: id, n: n[id], w: weite(id) })).sort((a, b) => rang(a) - rang(b)); }), erledigte = () => KS.merk('erledigte', () => AUFGABEN.filter(q => qStand(q) === 2));
KS.feld('unter', { male(w, h, art) {
  const steil = art === 'steil', T = [['offen', 'Offen', offene().length], ['neu', 'Neu', Object.values(neuZahl()).reduce((a, b) => a + b, 0)], ['erledigt', 'Erledigt', erledigte().length]], bw = steil ? w : (w - 12) / 3, bh = steil ? (h - 16) / 3 : h;
  T.forEach(([id, t, n], i) => { const an = Z.teil === id, x = steil ? 0 : i * (bw + 6), y = steil ? i * (bh + 8) : 0; re(x, y, bw, bh, an ? '#8a4a22' : 'rgba(110,70,36,.6)'); re(x + 1.5, y + 1.5, bw - 3, bh - 3, an ? '#fff3cc' : '#e6d0a0'); if (an) re(x + 1.5, y + bh - 5, bw - 3, 3.5, '#d8902e'); T1(x + bw / 2, y + bh / 2 + 5, t + ' ' + n, bw - 10, { a: 'center', g: 16, c: an ? F_TINTE : F_BRAUN, fett: an }); KS.tippe(x, y, bw, bh, () => KS.zeigeTeil(id), { id: 'unter:' + id }); });
} });

// ---------- Die Liste ----------
const GRUND = { gruen: '#a8d08a', moor: '#8aa89a', stufen: '#f0d08a', tief: '#a898dc', kueste: '#a0dce4', heide: '#f8dc7c', frost: '#d4ecfc', sand: '#f8c898', asche: '#b89c98' }, grundVon = (id) => GRUND[KS.landBildDaten(biotopVon(ortAussen(id))).g];
const karteikarte = (x, y, w, h, f) => { re(x, y, w, h, 'rgba(110,70,36,.55)'); re(x + 1, y + 1, w - 2, h - 2, f); re(x + 1, y + h - 3, w - 2, 2, 'rgba(150,104,56,.18)'); };
let ausschnitt = [0, 1e9], zeigen = null, amEnde = false;             // was von der Liste gerade zu sehen ist, und welche Karte ins Bild soll
KS.bei('aufgabe', (id) => { zeigen = id; amEnde = false; }); KS.bei('teil', () => { zeigen = null; }); KS.bei('auf', () => { zeigen = Z.auf; amEnde = false; });
const zeilenHoehe = () => KS.format === 'breit' ? 45 : KS.format === 'lang' ? 51 : 54;
// Was unter einer aufgeklappten Karte steht: [Text, Schrift, Farbe, Luft darüber]
function koerper(e, w) {
  const L = [], dazu = (t, g, c) => { if (t) zeilen(fest(t), w - 24, g).forEach((z, i) => L.push([z, g, c, i || !L.length ? 0 : 3])); }, q = e.q, r = ruf(e.id), ort = e.ort;
  if (e.weg) { dazu('Erledigt. ' + (q.geheim ? 'Dabei hast du einen Ort gefunden, der auf keiner Karte stand: ' + KARTEN[q.geheim].titel + '.' : 'Gut gemacht.'), 15, F_GRUEN); dazu('Lohn: ' + lohnText(q).replace(/(\d) /g, '$1\u00a0'), 14, F_BRAUN); return L; }
  if (q) { const p = e.da ? qZiel(q) : q.geber; dazu((e.da ? 'Wartet auf dich: ' : 'Von: ') + werName(p) + ', ' + KARTEN[p[0]].titel, 14, F_BRAUN); if (e.da && !q.dinge && !q.an) dazu('Geschafft! Geh zurück und erzähl davon.', 15, F_GRUEN); dazu(qText(q), 15, F_TINTE); dazu('Lohn: ' + lohnText(q).replace(/(\d) /g, '$1\u00a0'), 14, F_BRAUN); } else dazu(e.satz, 15, F_TINTE);
  if (ort && e.w && !SP.besucht[ort]) dazu(name(ort) === '? ? ?' || !KARTEN_HINWEIS[ort] ? hinSatz(ort) : KARTEN_HINWEIS[ort], 14, F_BRAUN);
  if (ort && e.w && weg(ort).grund && !(r && r.t === weg(ort).grund)) dazu(weg(ort).grund, 14, F_ROT); if (ort && landeSatz(ort)) dazu(landeSatz(ort), 14, F_BRAUN); if (r) dazu(r.t, 14, r.c); return L;
}
const bau = (e, w, hz) => { if (Z.auf !== e.id) return { h: hz }; const L = koerper(e, w), t = L.reduce((a, z) => a + z[1] + 3 + z[3], 0); return { h: hz + t + (e.weg ? 8 : 60), L }; };
// Eine Karteikarte. e: { id, titel, ort, w (Karten bis dorthin), q, da, z, bild(x, y, g) (gibt seine Breite zurück), unten (statt des Orts), rechts(x, m) , farbe, tu, ohne: 1 klappt nicht auf }
function karte(x, y, w, hz, e, b) {
  const an = !!b.L; KS.tippe(x, y, w, b.h, e.tu || (() => KS.waehleAufgabe(e.id, e.weg ? null : e.ort)), { id: e.neu ? 'neu:' + e.ort : 'aufgabe:' + e.id, mitte: [x + w / 2, y + hz / 2] });
  if (y + b.h >= ausschnitt[0] && y <= ausschnitt[1]) {
    const g = Math.min(hz - 8, 48), m = y + hz / 2, farbe = e.da ? F_GRUEN : F_BRAUN, re2 = x + w - 12; karteikarte(x, y, w, b.h, an ? '#ffe9a0' : e.da ? '#e2f0c4' : e.weg ? '#efe4c4' : e.satz ? '#fbe6b4' : '#fbf2d6'); const x0 = x + 14 + e.bild(x + 5, y + (hz - g) / 2, g);
    // Oben rechts der Stand, unten rechts, wie weit es ist
    let r1 = re2; if (e.da) { const t = B('fertig', 15); S(re2, m - 3, 'fertig', { a: 'right', g: 15, c: F_GRUEN, fett: true }); haken(re2 - t - 14, m - 8, 8); r1 -= t + 28; } else if (e.weg) { haken(re2 - 9, m, 9); r1 -= 26; } else if (e.neu) { zettel(re2 - 9, m - 7, e.neu, .9); r1 -= 28; } else if (e.z) { const [a, c] = e.z, t = a + ' von ' + c, tb = B(t, 14.5), punkte = c <= 5 && B(e.titel, 16) + tb + 10 + c * 11 < r1 - x0; S(re2, m - 3, t, { a: 'right', g: 14.5 }); r1 -= tb + 6; if (punkte) { for (let i = 0; i < c; i++) { const px = r1 - 5 - (c - 1 - i) * 11; rund(px, m - 8, 4.6, '#6a4426'); rund(px, m - 8, 3.4, i < a ? '#58b04c' : '#fffaf0'); } r1 -= c * 11 + 4; } } else if (!an) { pfeil(re2 + 1, m - 8, 1, '#b08a5c'); r1 -= 16; }
    T1(x0, m - 3, e.titel, r1 - x0, { g: 17, fett: true }); if (e.q && !e.weg && e.ort && SP.wegziel === e.ort && SP.flags.verfolgt === e.q.id) { rund(x + g - 1, y + hz - 13, 9.5, '#5a1a10'); rund(x + g - 1, y + hz - 13, 8.2, '#8a4a22'); X.save(); X.translate(x + g - 7, y + hz - 12); X.scale(.72, .72); fahne(0, 0); X.restore(); }
    const d = e.weg ? '' : wieWeit(e.ort), db = d ? B(d, 14) + 10 : 0, r2 = e.weg ? r1 : re2; if (d) S(re2, m + 17, d, { a: 'right', g: 14, c: farbe }); let u = e.unten; if (!u) { u = !e.ort ? e.q && !qOrt(e.q) ? 'überall' : 'Ort unbekannt' : name(e.ort); if (e.ort && biotopVon(e.ort) !== biotopVon(ortHier()) && B(u + ', ' + biotopVon(e.ort).name, 14.5) <= r2 - x0 - 14 - db) u += ', ' + biotopVon(e.ort).name; }
    if (!e.unten) nadel(x0 + 5, m + 12, e.da ? F_GRUEN : F_ROT); T1(x0 + (e.unten ? 0 : 14), m + 17, u, r2 - x0 - (e.unten ? 0 : 14) - db, { g: 14.5, c: farbe });
    if (an) { let v = y + hz; for (const [t, g, c, d] of b.L) { v += g + 3 + d; S(x + 12, v - 4, t, { g, c }); } }
  }
  if (an && !e.weg) { const v = y + b.h - 52, kb = (w - 30) / 2; if (e.ort) zweiKnoepfe(e.ort, [[x + 12, v, kb], [x + 18 + kb, v, kb]], 44, 'aufgabe:' + e.id + ':', e.id, e.q); else if (e.q) { const an = SP.flags.verfolgt === e.id; knopf(x + 12, v, w - 24, 44, an ? 'Gemerkt' : 'Merken', an ? '' : 'gold', { id: 'aufgabe:' + e.id + ':merk', tu() { SP.flags.verfolgt = an ? 0 : e.id; ton(79, .1, 'square', .05); rufe(an ? 'Gut. Du findest das schon.' : 'Steht jetzt vorn in deinem Tagebuch.', e.id, true); } }); } }
  if (zeigen === e.id && !e.neu) { zeigen = null; return [y, b.h]; } return null;
}
const mitKopf = (wer) => (x, y, g) => { kopf(figurVon(wer).look, x, y, g, grundVon(wer[0])); return g; }, mitBild = (id, st) => (x, y, g) => { KS.ortsBild(id, x, y, g * 1.3, g); if (st) stern(x + 7, y + 7, 22); return g * 1.3; };
const alsOffen = (e) => ({ id: e.q.id, titel: e.q.name, ort: e.ort, w: e.w, q: e.q, da: e.da, z: e.z, bild: mitKopf(wer(e.q)) }), alsZiel = (e) => ({ id: 'ziel:' + e.z.name, titel: e.z.name, ort: e.ort, w: e.w, satz: e.satz, bild: mitBild(e.ort, true) });
const alsNeu = (e) => ({ id: 'neu:' + e.id, neu: e.n, titel: name(e.id), unten: neuSatz(e.n), ort: e.id, w: e.w, bild: mitBild(e.id), tu: () => KS.waehleOrt(e.id) }), alsWeg = (q) => ({ id: q.id, weg: 1, titel: q.name, unten: KARTEN[q.geber[0]].titel, q, bild: mitKopf(q.geber) });
KS.feld('liste', { male(w, h, spalten, f) {
  const hz = zeilenHoehe(), bw = (w - (spalten - 1) * 8) / spalten, u = KS.PX * KS.U, oben = f.y - X.getTransform().f / u; let y = 0, ziele = null; ausschnitt = [oben - 90, oben + h + 90];      // großzügig, damit beim Schieben nie etwas fehlt
  const leer = (t) => { zeilen(t, w - 20, 16).forEach((q, i) => S(w / 2, y + 40 + i * 21, q, { a: 'center', g: 16, c: F_BRAUN })); y += 90; }, titel = (t, c) => { S(3, y + 15, t, { g: 15, c, fett: true }); const b = B(t, 15) + 12; re(b, y + 9, w - b, 1, 'rgba(112,70,40,.45)'); y += 21; };
  // Karteikarten in einer oder zwei Spalten. Klappt eine auf, rückt nur ihre eigene Spalte nach unten
  const stapel = (L) => { const Y = Array(spalten).fill(y); L.forEach((e, i) => { const k = i % spalten, b = bau(e, bw, hz), z = karte(k * (bw + 8), Y[k], bw, hz, e, b); if (z) ziele = z; Y[k] += b.h + 4; }); y = Math.max(...Y) + 3; };
  if (!zielGemalt && ziel()) { const P = zielPlan(w, 'block', 999); KS.tippe(0, y, w, P.h, zumZiel, { id: 'ziel' }); X.save(); X.translate(0, y); maleZiel(w, P.h, 'block', P); X.restore(); y += P.h + 8; }
  if (Z.teil === 'offen') {
    const L = offene(), da = L.filter(e => e.da), nicht = L.filter(e => !e.da), Q = weitere(); if (!L.length && !Q.length) leer(neueOrte().length ? 'Noch nichts angenommen. Unter Neu steht, wo dich jemand sucht. Er hat ein gelbes ? über dem Kopf.' : ziel() ? 'Gerade braucht dich niemand. Wer ein gelbes ? über dem Kopf hat, sucht jemanden wie dich.' : 'Gerade ist nichts offen. Genieß es.');
    if (spalten > 1) { if (L.length) stapel(L.map(alsOffen)); } else { if (da.length) { titel('Fertig, bring es zurück', F_GRUEN); stapel(da.map(alsOffen)); } if (nicht.length) { titel('Noch offen', '#7a4a24'); stapel(nicht.map(alsOffen)); } }
    if (Q.length) { titel('Weitere Ziele', F_ROT); stapel(Q.map(alsZiel)); }
  } else if (Z.teil === 'neu') { const L = neueOrte(); if (L.length) stapel(L.map(alsNeu)); else leer('An den Orten, die du kennst, braucht gerade niemand Hilfe.'); }
  else { const L = erledigte(); if (L.length) { titel(L.length + ' von ' + AUFGABEN.length + ' erledigt', F_GRUEN); stapel(L.map(alsWeg)); } else leer('Noch nichts erledigt.'); }
  KS.inhalt(w, y + 6); if (ziele) { const n = amEnde ? Math.min(ziele[1], h - 16) : ziele[1]; KS.zeige('liste', 0, ziele[0] + ziele[1] - n, w, n); }  // nach einem Knopf bleiben die Knöpfe im Bild
} });

// ---------- Was gibt es hier ----------
const HERZ = (x, v) => { X.fillStyle = '#c8303a'; X.beginPath(); X.moveTo(x, v + 8); X.bezierCurveTo(x - 14, v - 2, x - 7, v - 11, x, v - 4); X.bezierCurveTo(x + 7, v - 11, x + 14, v - 2, x, v + 8); X.fill(); rund(x - 4, v - 3, 1.5, '#ffc0b8'); }, TASCHE = (x, v) => { X.fillStyle = '#7a4a1c'; X.beginPath(); X.ellipse(x, v + 2, 8.5, 7.5, 0, 0, 7); X.fill(); X.fillStyle = '#c88a3c'; X.beginPath(); X.ellipse(x, v + 2, 7, 6, 0, 0, 7); X.fill(); eck([[x - 5, v - 9], [x + 5, v - 9], [x + 2.5, v - 4], [x - 2.5, v - 4]], '#c88a3c'); re(x - 4, v - 5, 8, 2, '#7a3a1c'); rund(x, v + 2.5, 2.2, '#ffe08a'); };      // Rasthaus: hier wird man gesund. Krämer: hier kauft man ein
const HAUS = (x, v) => { eck([[x - 9, v], [x, v - 9], [x + 9, v]], '#b0502e'); re(x - 6, v, 12, 8, '#d8a860'); }, BEERE = (x, v) => { rund(x - 4, v + 3, 5, '#8a1f38'); rund(x - 4, v + 3, 4, '#d84858'); rund(x + 5, v + 2, 5, '#8a1f38'); rund(x + 5, v + 2, 4, '#e86a6a'); re(x - 1, v - 9, 2, 8, '#418c42'); eck([[x, v - 7], [x + 8, v - 10], [x + 4, v - 4]], '#63ae4c'); };
const FISCH = (x, v) => { eck([[x + 3, v], [x + 11, v - 6], [x + 11, v + 6]], '#2f6a98'); X.fillStyle = '#4a94c4'; X.beginPath(); X.ellipse(x - 2, v, 9, 5.5, 0, 0, 7); X.fill(); rund(x - 6, v - 1, 1.4, '#14283a'); }, HACKE = (x, v) => { X.lineCap = 'round'; X.strokeStyle = '#8a5a34'; X.lineWidth = 3; X.beginPath(); X.moveTo(x - 6, v + 8); X.lineTo(x + 4, v - 5); X.stroke(); X.strokeStyle = '#7a8494'; X.beginPath(); X.moveTo(x - 4, v - 8); X.quadraticCurveTo(x + 5, v - 8, x + 9, v + 1); X.stroke(); }, EI = (x, v) => { X.fillStyle = '#8a6a44'; X.beginPath(); X.ellipse(x, v, 7, 9, 0, 0, 7); X.fill(); X.fillStyle = '#fff4dc'; X.beginPath(); X.ellipse(x, v, 5.8, 7.8, 0, 0, 7); X.fill(); };
// Beete, Wasser zum Angeln, weiche Wände, das Nest: nur ansehen, nichts anlegen
function nebenbei(id) {
  const L = [], zahlwort = (n) => ['', 'Ein', 'Zwei', 'Drei', 'Vier', 'Fünf', 'Sechs'][n] || n; if (typeof BEET !== 'undefined' && BEET.ORTE && BEET.ORTE[id]) { const n = BEET.ORTE[id].length - 1, p = SP.beete && SP.beete.p || {}, P = BEET.plaetze(id), reif = P.filter(q => p[q.key] && p[q.key].s && BEET.wuchs(p[q.key], BEET.ORTE[id][0]) >= 1).length, leer = P.filter(q => p[q.key] === 0).length; L.push([zahlwort(n) + (n === 1 ? ' Beet' : ' Beete') + (reif ? '. ' + (reif === 1 ? 'Eine Pflanze ist reif.' : reif + ' Pflanzen sind reif.') : leer ? '. Da ist noch Platz.' : ''), BEERE]); }
  if (window.ANGELN && ANGELN.ORTE[id]) L.push(['Hier kann man angeln.', FISCH]); if (window.graben && graben.STELLEN[id]) L.push(['Weiche Wände zum Graben.', HACKE]);
  if (id === 'nesthof' && typeof eier !== 'undefined' && eier) { const p = SP.eier && SP.eier.paar; L.push([p ? 'Im Nest: ' + eier.beide(p) + '.' + (p.ei ? ' Und ein Ei.' : '') : 'Ein Nest mit Platz für zwei.', EI]); } return L;
}
const hausRang = (i) => i.startsWith('rasthaus') ? 0 : i.startsWith('kraemer') ? 1 : 2, HAEUSER = (id) => { const M = new Map(); for (const t of KARTEN[id].tore || []) if (!KARTEN_ORTE[t[2]] && !M.has(KARTEN[t[2]].titel)) M.set(KARTEN[t[2]].titel, hausRang(String(t[2]))); return [...M].sort((a, b) => a[1] - b[1]); };      // [Name, 0 Rasthaus, 1 Krämer, 2 sonst]
KS.feld('info', { male(w, h) {
  const id = KS.wahlOrt(); if (!id) return; const k = KARTEN[id], da = SP.besucht[id], n = neueHier(id), spalten = w > 560 ? 2 : 1, sb = (w - 32 - (spalten - 1) * 24) / spalten, Y = Array(spalten).fill(66); let x = 16, y = 0, sp = 0;
  const teil = (t, fn) => { sp = Y.indexOf(Math.min(...Y)); x = 16 + sp * (sb + 24); y = Y[sp]; S(x, y + 12, t, { g: 15, c: '#7a4a24', fett: true }); const b = B(t, 15) + 10; re(x + b, y + 7, sb - b, 1, 'rgba(112,70,40,.45)'); y += 24; fn(); Y[sp] = y + 8; };
  const satz = (t, o) => { o = o || {}; const g = o.g || 16, e = o.sym || o.ein ? 28 : 2; if (o.sym) o.sym(x + 10, y + 9); zeilen(fest(t), sb - e, g).forEach(q => { S(x + e, y + 14, q, { g, c: o.c, fett: !!o.fett }); y += g + 5; }); };
  if (!da) teil('So kommst du hin', () => satz(hinSatz(id)));
  if (da && k.wesen) teil('Wesen, ' + wesenZahl(id) + ' gebunden', () => { const A = arten(id), je = Math.max(3, Math.floor((sb + 6) / 126)), b = (sb - (je - 1) * 6) / je, hk = Math.round(b * .72) + 23;      // wie in der Chronik: gebunden in Farbe, gesehen als Zeichnung mit Namen, nie gesehen als Schatten
    A.forEach((a, i) => { const nr = wesenNr(a), geb = SP.gebunden[nr], ges = SP.gesehen[nr] || geb, u = x + (i % je) * (b + 6), v = y + Math.floor(i / je) * (hk + 6); re(u, v, b, hk, 'rgba(110,70,36,.5)'); re(u + 1, v + 1, b - 2, hk - 2, geb ? '#f8ecc8' : '#e6d2a4'); LG.wesen(nr, u + b / 2, v + hk - 22, b - 14, hk - 28, { art: geb ? '' : ges ? 'skizze' : 'riss' }); T1(u + b / 2, v + hk - 7, ges ? WESEN[nr].name : '? ? ?', b - 6, { a: 'center', g: 14, c: geb ? F_TINTE : F_BRAUN }); }); y += Math.ceil(A.length / je) * (hk + 6); });
  const zi = ziel(), G = (zi && zi.ort === id ? [zi] : []).concat(weitere().filter(e => e.ort === id)), Q = offene().filter(e => e.ort === id);
  if (G.length || Q.length || n) teil('Zu tun', () => {
    for (const e of G) { satz(e === zi ? 'Dein Ziel' : e.z.name, { sym: (a, b) => stern(a, b, 24), c: F_ROT, fett: 1 }); satz(e.satz, { ein: 1, g: 15 }); y += 4; }
    for (const e of Q) { const y0 = y; satz(e.q.name, { sym: e.da ? (a, b) => haken(a, b, 8) : (a, b) => zettel(a, b + 1, 1, .8), c: e.da ? F_GRUEN : F_TINTE, fett: 1 }); satz(qText(e.q), { ein: 1, g: 15 }); KS.tippe(x, y0 - 2, sb, y - y0 + 2, () => { KS.zeigeInfo(false); KS.zeigeSeite('aufgaben'); KS.zeigeTeil('offen'); KS.waehleAufgabe(e.q.id, e.ort); }, { id: 'info:' + e.q.id }); y += 4; }
    if (n) satz(neuSatz(n), { sym: fragezeichen });
  });
  const H = da ? HAEUSER(id) : [], N = da ? nebenbei(id) : []; if (N.length) teil('Nebenbei', () => { for (const [t, sym] of N) { satz(t, { sym }); y += 3; } });
  if (H.length) teil('Hier gibt es', () => { const zwei = H.length > 4 && H.every(([t]) => B(t, 16) < sb / 2 - 32), x1 = x, y1 = y, je = Math.ceil(H.length / (zwei ? 2 : 1)); H.forEach(([t, r], i) => { if (i === je) { x = x1 + sb / 2; y = y1; } satz(t, { sym: [HERZ, TASCHE, HAUS][r] }); y += 2; }); x = x1; if (zwei) y = y1 + je * 23; });
  if (da && !k.wesen && !H.length && !N.length && !G.length && !Q.length && !n) teil('Hier gibt es', () => satz('Weg und Wetter.'));
  if (weite(id)) teil('Weg und Flug', () => { const a = weg(id), f = flug(id); satz(a.grund || (SP.wegziel === id ? a.hilfe || 'Draußen zeigt dir ein roter Pfeil den Weg.' : a.satz), { sym: (p, q) => fahneDunkel(p - 7, q) }); y += 3; satz(f.grund || f.satz, { sym: (p, q) => { X.save(); X.translate(p - 10, q); fluegelDunkel(); X.restore(); } }); });
  KS.inhalt(w, Math.max(...Y) + 12);
}, fest(w) {                                          // Name und Zurück bleiben stehen
  const id = KS.wahlOrt(); if (!id) return; X.save(); X.beginPath(); X.rect(0, 0, w, 60); X.clip(); papier(-14, -14, w + 28, 120, 31); X.restore(); re(16, 59, w - 32, 1, 'rgba(112,70,40,.45)'); T1(16, 30, name(id), w - 136, { g: 22, fett: true }); const d = weite(id) ? wieWeit(id) : 'du bist hier'; nadel(21, 45, weite(id) ? F_BRAUN : '#d8402e'); T1(30, 50, biotopVon(id).name + (d ? ', ' + d : ''), w - 150, { g: 14, c: F_BRAUN });
  knopf(w - 108, 8, 96, 44, 'Zurück', '', { id: 'knopf:zurueck', tu: () => KS.zeigeInfo(false) });
} });
const fahneDunkel = (x, y) => { re(x + 1, y - 8, 2, 17, '#6a4426'); eck([[x + 3, y - 8], [x + 16, y - 3.5], [x + 3, y + 1]], '#d8402e'); }, fluegelDunkel = () => { fluegel(0, 0); X.strokeStyle = '#6a7a8a'; X.lineWidth = 1.2; X.stroke(); };
}
