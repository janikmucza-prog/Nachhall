'use strict';
// ===================================================================
// NACHHALL  -  Seiten 'buecher' und 'truhe', dazu jedes Buch im neuen Kleid
// Wie man eine Seite oder einen Gegenstand einträgt, steht in docs/menue.md.
// Schnittstelle und Malhilfen stehen am Kopf von js/08s_grund.js.
// ===================================================================
// SEITEN  buecher   das Regal: sieben Einbände. Was man noch nicht hat, steht blass da
//         chronik { nr, filter }   tagebuch { teil: ziele, seiten, briefe, revanche }   kochbuch { herd }   fangbuch { land }   grabbuch { teil }   wartbuch { teil }
//         truhe { teil: andenken, schlaefer, geschenke }
// LG.buch(name, o)   schlägt ein Buch auf, von überall. Im Menü eine Stufe tiefer, sonst allein über den ganzen Schirm, danach geht das Spiel weiter.
//                    Vom Kessel aus (kochbuch mit herd: true) bringt es das gewählte Gericht mit, sonst null
// Alle Bücher sind gleich gebaut: oben Reiter, darunter Kacheln (Feld 'gitter'), dazu das Blatt zur gewählten Kachel (Feld 'blatt', schiebbar, nichts wird gekürzt).
// ===================================================================
{
const { S, B, F } = LG, { X, re } = KS, UNBEKANNT = '? ? ?';
LG.buch = (name, o) => LG.auf(name, LG.offen ? o : Object.assign({ allein: true }, o));

// ---------- Gemeinsames: Aufteilung, Kacheln, Blatt ----------
const rolle = (feld) => { const r = KS.rollen()[feld], u = KS.PX * KS.U; return r ? Math.round(r[1] * u) / u : 0; }, seiteO = () => LG.o(LG.stand().zeigt === 'lager' ? undefined : LG.stand().zeigt);
// Reiter oben (oder im Kopf), Kacheln, Blatt. hoch(w): so hoch hätte das Gitter gern, auf dem Handy hoch steht das Blatt darunter
function einteilen(F, R, d) {
  let { x, y, w, h } = R; if (d.reiter && (d.immer || !LG.kopfFrei())) { F('reiter', x - 7, y, w + 14, d.reiter); y += d.reiter + 8; h -= d.reiter + 8; }
  if (w < 500) { const a = Math.round(Math.min(d.hoch(w), h * (d.teil || .42))); F('gitter', x, y, w, a, { rollt: true }); F('blatt', x - 4, y + a + 6, w, h - a - 4, { rollt: true, art: 'unten' }); }
  else { const l = Math.round(w * (d.links || .45)); F('gitter', x, y, l - 14, h, { rollt: true }); F('blatt', x + l, y - 2, w - l, h + 4, { rollt: true, art: 'neben' }); }
}
// Das Blatt: Pergament, das beim Schieben liegen bleibt. fn(x, y, w, o) malt und gibt zurück, wo es aufhört
const blatt = (seite, fn) => ({ male(w, h, o) { const r = rolle(seite + ':blatt'); LG.pergament(0, r, w + 8, h, 14); X.save(); X.beginPath(); X.rect(0, r + 7, w + 8, h - 14); X.clip(); const y = fn(14, 13, w - 20, o, h); X.restore(); LG.inhalt(y + 16); } });
const hell = (x, y, w, h) => { X.strokeStyle = '#8a4a22'; X.lineWidth = 2.5; X.strokeRect(x + 1.2, y + 1.2, w - 2.4, h - 2.4); };
// Kacheln in Gruppen: { t Überschrift, r rechts daneben, L Einträge { id, da }, soll Breite, sp Spalten, h Höhe, male(e, x, y, w, h), leer Satz }. Gemalt wird nur, was zu sehen ist. Auf dem Rechner sind die Kacheln größer
function gitter(seite, w, h, o, G) {
  const feld = seite + ':gitter', r = rolle(feld); let y = 0;
  for (const g of G) {
    if (g.t) { S(2, y + 16, g.t, { g: 16, c: F.kopf, fett: true }); if (g.r) S(w - 2, y + 16, g.r, { a: 'right', g: 14, c: F.braun }); y += 25; }
    if (!g.L.length) { if (g.leer) y = LG.absatz(4, y + 2, w - 8, g.leer, { c: F.braun }) + 8; continue; }
    const gr = w > 380 && !(g.h < 60) ? 1.35 : 1, sp = g.sp || Math.max(2, Math.floor((w + 5) / ((g.soll || 64) * gr + 5))), b = (w - (sp - 1) * 5) / sp, kh = Math.round((g.h || 72) * gr); g.L.forEach((e, i) => {
      const kx = (i % sp) * (b + 5), ky = y + Math.floor(i / sp) * (kh + 5), an = e.id === o.an, tu = () => { if (o.an !== e.id) LG.rolle('blatt', 0); o.an = e.id; if (g.tu) g.tu(e); };
      LG.tippe(kx, ky, b, kh, tu, 'kachel:' + e.id, { beiFokus: () => { if (g.tu !== undefined && g.nurTipp) return; tu(); KS.neu(); } }); if (an && o.springe) { o.springe = false; if (ky + kh > h) KS.rolle(feld, 0, ky - h / 2 + kh / 2); }
      if (ky + kh < r - 30 || ky > r + h + 30) return; LG.kasten(kx, ky, b, kh, an ? 'gold' : e.da ? '' : 'blass'); X.save(); X.beginPath(); X.rect(kx + 1, ky + 1, b - 2, kh - 2); X.clip(); g.male(e, kx, ky, b, kh); X.restore(); if (an) hell(kx, ky, b, kh); });
    y += Math.ceil(g.L.length / sp) * (kh + 5) + 5;
  } LG.inhalt(y); return y;
}
// Ein Bild so groß wie möglich in ein Rechteck, unten bündig oder mittig. Vergrößert wird nur in ganzen Schritten
function bild(c, x, y, w, h, o) {
  o = o || {}; const u = KS.PX * KS.U, a = o.ganz ? { x: 0, y: 0, w: c.width, h: c.height } : ausschnitt(c), q = Math.min(w / a.w, h / a.h) * u, k = q >= 1 ? Math.floor(q) : q, b = a.w * k / u, e = a.h * k / u; X.save(); X.imageSmoothingEnabled = k < 1; X.imageSmoothingQuality = 'high';
  X.drawImage(c, a.x, a.y, a.w, a.h, Math.round((x + (w - b) / 2) * u) / u, Math.round((o.unten ? y + h - e : y + (h - e) / 2) * u) / u, b, e); X.restore();
}
// Kopf eines Blatts: links das Bild auf seiner Bühne, rechts Name und kurze Zeilen. d: { typ, grau, t, z: [[Satz, Farbe, Größe]], wesen, male(x, y, w, h) }
function kopf(x, y, w, d) {
  const b = Math.round(d.klein ? 84 : Math.max(104, Math.min(136, w * .37))), h = Math.round(b * .94), a = x + b + 12, bw = w - b - 12; LG.buehne(d.typ, x, y, b, h, d.grau); X.save(); X.beginPath(); X.rect(x + 3, y + 3, b - 6, h - 6); X.clip(); d.male(x + 8, y + 8, b - 16, h - 17); X.restore(); if (d.siegel) LG.ding('siegel', x + b - 30, y + h - 30, 24);
  let q = LG.absatz(a, y - 1, bw, d.t, { g: 20, fett: true, zh: 24 }) + 3; for (const [t, c, g] of d.z || []) if (t) q = LG.absatz(a, q, bw, t, { g: g || 15, c: c || F.braun }) + 2;
  if (d.wesen) { q += 4; const T = [d.wesen.t1, d.wesen.t2].filter(Boolean); if (LG.typen && T.reduce((s, t) => s + 32 + B(TYP_NAME[t], 14.5), 0) <= bw + 10) { LG.typen(d.wesen, a, q); q += 22; } else for (const t of T) { LG.typen({ t1: t }, a, q); q += 22; } }
  return Math.max(q, y + h) + 10;
}
const tier = (nr, art) => (x, y, w, h) => LG.wesen(nr, x + w / 2, y + h, w, h, { art }), teile = (x, y, w, t) => LG.abschnitt(x, y + 2, w, t) + 3;
const waehle = (feld) => (id) => { const o = seiteO(); o[feld] = id; LG.rolle('gitter', 0); LG.rolle('blatt', 0); o.an = null; };      // ein anderer Reiter, von vorn
const reiterFeld = (feld, L) => ({ male(w, h, o) { LG.reiter(0, 0, w, h, L(o), o[feld], waehle(feld)); } }), reiterKopf = (feld, L) => (w, h, o) => LG.reiter(0, 0, w, h, L(o), o[feld], waehle(feld));

// ---------- Das Regal ----------
const LEDER = { rot: ['#3c0f0f', '#5a1816', '#7a2620', '#96382c', '#b4523c'], gelb: ['#3e2808', '#5e3e0e', '#805816', '#a07424', '#c0943c'], gruen: ['#0e2c20', '#174332', '#235c42', '#347854', '#52966c'], blau: ['#101f40', '#1a3060', '#284682', '#3a5ea0', '#5a80bc'], lila: ['#24123e', '#38205c', '#50307c', '#6a4698', '#8a66b4'], moos: ['#1e2c10', '#30441a', '#476226', '#628036', '#84a04e'], grau: ['#57483a', '#695848', '#7c6a57', '#8e7b66', '#a08c76'] };
function einband(x, y, w, h, d) {
  const W1 = Math.round(w) - 6, H1 = Math.round(h) - 7, P = LEDER[d.da ? d.leder : 'grau'].map(farbe3), c = stoff('bu_band' + (d.da ? d.leder : 'grau') + W1 + 'x' + H1, () => formBild(W1, H1, (a, b) => {
    const ecke = Math.min(a, W1 - 1 - a) + Math.min(b, H1 - 1 - b); if (ecke < 2 && a > W1 / 2) return null; if (a < 1 || b < 1 || a > W1 - 2 || b > H1 - 2) return P[0].map(v => v * .55); let v = .5 + (rausch2(a, b, 46, 4) - .5) * .5 + (rausch2(a, b, 5, 7) - .5) * .4;
    if (a < 15) v += .18 - Math.abs(a - 6) * .035; else if (a < 18) v -= .45; else if (a < 20) v += .12; if (b < 3) v += .16; if (b > H1 - 5) v -= .2; return tonVon(P, v, a, b, .6); }));
  re(x + 5, y + 5, W1 + 1, H1 + 2, 'rgba(40,20,8,.35)'); re(x + 8, y + 4, W1 - 3, H1 + 1, d.da ? '#8a6a3e' : '#8d7f6a'); for (let i = 0; i < 3; i++) re(x + 9, y + H1 + i * 1.4, W1 - 5, .9, d.da ? '#fbf0d0' : '#cfc2a4'); for (let i = 0; i < 3; i++) re(x + W1 + i * 1.4, y + 6, .9, H1 - 4, d.da ? '#fbf0d0' : '#cfc2a4');
  X.imageSmoothingEnabled = false; X.drawImage(c, x, y, W1, H1); const au = d.da ? '#e8b84a' : '#a8967a'; for (const q of [.17, .83]) { re(x + 1, y + H1 * q, 15, 1.5, au); re(x + 1, y + H1 * q + 4, 15, 1, au); } X.strokeStyle = au; X.globalAlpha = .85; X.lineWidth = 1; X.strokeRect(x + 23.5, y + 5.5, W1 - 29, H1 - 11); if (W1 >= 112) X.strokeRect(x + 26.5, y + 8.5, W1 - 35, H1 - 17); X.globalAlpha = 1;      // schmale Einbände haben nur einen Goldrand, sonst bleibt fürs Schild kein Platz
  const schmal = W1 < 112, m = x + 20 + (W1 - 20) / 2 - (schmal ? 1 : 0), zw = W1 - (schmal ? 28 : 42); re(m - zw / 2, y + 16, zw, 28, d.da ? '#5a3416' : '#6b5c4a'); re(m - zw / 2 + 1, y + 17, zw - 2, 26, d.da ? '#fbf0d0' : '#c8b996'); let g = 17; while (g > LG.g(13) && B(d.t, g) > zw - 6) g = Math.max(LG.g(13), g - .5); S(m, y + 36, d.t, { a: 'center', g, fett: true, c: d.da ? F.tinte : '#6e5f4a' });
  const by = y + 50, ut = d.da ? d.unter : 'fehlt noch', ug = B(ut, 14) <= W1 - 36 ? 14 : 13, U = B(ut, ug) <= W1 - 32 ? [ut] : / von /.test(ut) ? [ut.split(' von ')[0], 'von ' + ut.split(' von ')[1]] : LG.zeilen(ut, W1 - 32, ug), bh = H1 - 50 - 20 - U.length * 16; if (bh > 24) { X.save(); if (!d.da) X.globalAlpha = .32; d.bild(m - zw / 2 + 4, by, zw - 8, bh); X.restore(); } U.forEach((t, i) => S(m, y + H1 - 17 - (U.length - 1 - i) * 16, t, { a: 'center', g: ug, c: d.da ? '#fff2cc' : '#efe2c4', schatten: d.da ? 'rgba(20,8,4,.8)' : 'rgba(60,46,30,.7)' }));
  if (d.marke) { KS.rund(x + W1 - 6, y + 7, 9, '#1d4a24'); KS.rund(x + W1 - 6, y + 7, 7.4, '#58c04c'); }
}
const hat = (id) => SP.beutel[id] > 0, inDie = (c, o) => (x, y, w, h) => bild(typeof c === 'function' ? c() : c, x + 4, y + 4, w - 8, h - 8, o), wartet = () => revanche.H_IDS.some(h => !revanche.fehlt(h)) || revanche.stand().heute.some(revanche.willHeute);
const REGAL = [
  { id: 'chronik', t: 'Chronik', leder: 'rot', unter: () => Object.keys(SP.gebunden).length + ' von ' + WESEN_ANZAHL, bild: (x, y, w, h) => { const nr = SP.team.length ? SP.team[0].nr : 0; if (nr) LG.wesen(nr, x + w / 2, y + h / 2 + Math.min(w, h) * .45, w - 8, Math.min(w, h) * .9); else bild(symbolBild('chronik'), x, y, w, h); } },
  { id: 'tagebuch', t: 'Tagebuch', leder: 'gelb', unter: () => SP.post.length === 1 ? '1 Brief' : SP.post.length + ' Briefe', marke: wartet, bild: inDie(() => symbolBild('briefe')) },
  { id: 'kochbuch', ding: 'kochbuch', t: 'Kochbuch', leder: 'gruen', unter: () => BEET.gerichteDa().filter(g => BEET.stand().buch[g]).length + ' von ' + BEET.gerichteDa().length, bild: inDie(() => dingBild('koch_suppe')), wo: 'Das Kochbuch liegt neben einem Kessel. In jedem Rasthaus steht einer.' },
  { id: 'fangbuch', ding: 'angel_buch', t: 'Fangbuch', leder: 'blau', unter: () => { const n = ANGELN.buch.LAND_IDS.reduce((s, l) => s + fangZahl(l), 0); return n + ' von ' + ANGELN.buch.LAND_IDS.length * 9; }, bild: inDie(() => ANGELN.gross('fluesterbarsch')), wo: 'Das Fangbuch hat jemand, der den ganzen Tag am Wasser sitzt.' },
  { id: 'grabbuch', ding: 'graben_buch', t: 'Grabbuch', leder: 'lila', unter: () => graben.DING_IDS.filter(i => graben.stand().f[i]).length + ' von ' + graben.DING_IDS.length, bild: inDie(() => graben.hammerBild(0)), wo: 'Das Grabbuch hat jemand, der im Tieflicht an Wände klopft.' },
  { id: 'wartbuch', ding: 'sg_buch', t: 'Wartbuch', leder: 'moos', unter: () => schonung.buch.zahl() + ' von ' + schonung.buch.alle(), bild: inDie(() => dingBild('sg_sohlen')), wo: 'Das Wartbuch liegt in der Schonung auf einem Pult. Pst.' },
];
LG.regal = (b) => REGAL.push(b);                    // ein Buch aus einer späteren Datei (js/08w_feuerbuch.js)
LG.seite('buecher', { titel: 'Bücher', fokus: () => 'buch:chronik',
  einteilen(F, R) { F('regal', R.x - 5, R.y - 4, R.w + 10, R.h + 8); },
  felder: { regal: { male(w, h) { const L = REGAL;
    const buch = (sp) => { const rn = Math.ceil(L.length / sp), zh = h / rn, e = Math.min(zh - 22, 330), bb = Math.min((w - 20 - (sp - 1) * 12) / sp, e * .86, 250), bh = Math.min(e, bb * 1.75); return { sp, rn, zh, bb, bh, gut: bb * Math.min(bh, bb * 1.4) }; };      // so viele in einer Reihe, dass die Einbände am größten werden. Neben dem Lager zwei Reihen, außer das Fenster ist flach
    const { sp, rn, zh, bb, bh } = LG.gross && h > 300 ? buch(3) : [...new Set([L.length, Math.ceil(L.length / 2), 3, 2])].map(buch).sort((a, b) => b.gut - a.gut)[0], luft = (w - 20 - bb * sp) / (sp + 1); KS.holz(0, 0, w, h, 5);
    for (let r = 0; r < rn; r++) { const u = r * zh + (zh + bh) / 2 - 2; re(4, r * zh + 2, w - 8, u - r * zh - 2, 'rgba(14,6,3,.42)'); KS.holz(4, u, w - 8, 11, 8, .2); re(4, u, w - 8, 1, '#d8a866'); re(4, u + 11, w - 8, 3, 'rgba(10,4,2,.55)'); }
    L.forEach((b, i) => {
      const x = 10 + luft + (i % sp) * (bb + luft), y = Math.floor(i / sp) * zh + (zh - bh) / 2, da = !b.ding || hat(b.ding); einband(x, y, bb, bh, { da, t: b.t, leder: b.leder, unter: da ? b.unter() : '', bild: b.bild, marke: da && b.marke && b.marke() });
      LG.tippe(x, y, bb, bh, () => !da ? LG.sage(b.wo) : LG.SEITEN[b.id] ? LG.auf(b.id) : LG.aussen(ALTES[b.id]), 'buch:' + b.id); }); } } } });
const ALTES = { kochbuch: () => BEET.kochbuch(false), fangbuch: () => ANGELN.fangbuch(ANGELN.ORTE[W.karte.id] ? ANGELN.ORTE[W.karte.id][0] : null), grabbuch: () => graben.grabbuch(), wartbuch: () => schonung.wartbuch(W.karte.id) };
const fangZahl = (l) => ANGELN.buch.eintraege(l).filter(e => ANGELN.buch.hat(l, e)).length;

// ---------- Chronik ----------
const FILTER = [['alle', 'Alle'], ['gesehen', 'Gesehen'], ['gebunden', 'Gebunden'], ['hier', 'Hier']], FERTIG = new Set();
const lebtHier = () => KS.merk('bu_hier', () => { const H = new Set(), O = ortAussen(W.karte.id); for (const id in KARTEN) if (KARTEN[id].wesen && (id === W.karte.id || ortAussen(id) === O)) for (const a of KARTEN[id].wesen.arten) H.add(wesenNr(a[0])); if (typeof RITT !== 'undefined' && RITT[O] && hatKunst('Schwimmritt')) for (const a of RITT[O]) H.add(wesenNr(a[0])); return H; });
const chronikListe = (f) => { const L = []; for (let q = 1; q <= WESEN_ANZAHL; q++) if (f === 'alle' || (f === 'gesehen' ? SP.gesehen[q] : f === 'gebunden' ? SP.gebunden[q] : lebtHier().has(q))) L.push({ id: q, da: !!SP.gebunden[q] }); return L; };
function maleArt(e, x, y, w, h) {                     // höchstens drei neue Bilder je Mal, sonst stockt das Schieben
  if (!FERTIG.has(e.id)) { if (maleArt.zahl > 2) { maleArt.mehr = true; S(x + w / 2, y + h - 6, String(e.id).padStart(3, '0'), { a: 'center', g: 13, c: F.braun }); return; } maleArt.zahl++; FERTIG.add(e.id); }
  LG.wesen(e.id, x + w / 2, y + h - 21, w - 8, h - 26, { art: e.da ? '' : SP.gesehen[e.id] ? 'skizze' : 'riss' }); S(x + w / 2, y + h - 6, String(e.id).padStart(3, '0'), { a: 'center', g: 13, c: e.da ? F.rot : F.braun });
}
function chronikBlatt(x, y, w, o) {
  const nr = o.an; if (!nr) return LG.absatz(x, y + 10, w, o.filter === 'hier' ? 'Hier lebt nichts Wildes.' : 'Hier steht noch nichts.', { c: F.braun }); const v = WESEN[nr], ges = SP.gesehen[nr], geb = SP.gebunden[nr], Q = { c: F.tinte, g: 16 };
  y = kopf(x, y, w, { typ: ges ? v.t1 : 'schlicht', grau: !geb, t: ges ? v.name : UNBEKANNT, z: [['Nr. ' + nr], [geb ? 'gebunden' : ges ? 'gesehen' : 'nie gesehen', geb ? F.gruen : F.braun]], wesen: ges ? v : null, siegel: geb, male: tier(nr, geb ? '' : ges ? 'skizze' : 'riss') });
  if (!ges) return LG.absatz(x, y, w, v.kueken ? 'Noch nicht entdeckt. Im hohen Gras suchst du es vergeblich. Vielleicht raschelt es im Stroh.' : 'Noch nicht entdeckt. Vielleicht raschelt es irgendwo im hohen Gras.', Q);
  y = LG.absatz(x, y, w, geb ? CHRONIK_TEXT[nr] || '' : 'Gesehen, aber noch nicht gebunden. Mit einem Siegel wird aus der Skizze ein Eintrag.', Q) + 6;
  y = teile(x, y, w, 'Familie'); const L = familie(v), n = L.length, b = Math.min(104, (w - (n - 1) * 18) / n), x0 = x + (w - n * b - (n - 1) * 18) / 2; L.forEach((m, i) => {
    const a = x0 + i * (b + 18), sieht = SP.gesehen[m]; LG.kasten(a, y, b, 84, m === nr ? 'gold' : SP.gebunden[m] ? '' : 'blass'); LG.wesen(m, a + b / 2, y + 62, b - 10, 56, { art: SP.gebunden[m] ? '' : sieht ? 'skizze' : 'riss' }); const t = sieht ? WESEN[m].name : UNBEKANNT; let g = 14; while (g > 13 && B(t, g) > b - 4) g -= .5; S(a + b / 2, y + 78, LG.kurz(t, b - 2, g), { a: 'center', g }); if (i < n - 1) KS.pfeil(a + b + 14, y + 40, 1, '#a8402e');
    LG.tippe(a, y, b, 84, () => { if (!chronikListe(o.filter).some(e => e.id === m)) o.filter = 'alle'; o.an = m; o.springe = true; LG.rolle('blatt', 0); }, 'familie:' + m); }); y += 90;
  if (geb) y = LG.absatz(x, y, w, v.evo ? 'Entwicklung ' + entwicklungsText(v) + '.' : n > 1 ? 'Letzte Stufe.' : 'Bleibt, wie es ist.', { c: F.tinte }) + 6;
  y = teile(x, y, w, 'Schwach gegen'); if (geb) { let a = x; for (const t of schwaechen(v)) { const q = B(TYP_NAME[t], 14.5) + 34; if (a > x && a + q > x + w) { a = x; y += 25; } LG.typen({ t1: t }, a, y); a += q; } y += 28; } else y = LG.absatz(x, y - 2, w, 'Noch unbekannt.', { c: F.braun }) + 6;
  y = teile(x, y, w, 'Fundort'); const O = KS.merk('bu_ort' + nr, () => { const q = [...new Set(fundorte(v.name))]; if (!q.length && v.k > 0) q.push('entwickelt sich aus ' + (SP.gesehen[v.erste + v.k - 1] ? WESEN[v.erste + v.k - 1].name : UNBEKANNT)); if (v.kueken) q.unshift('nur in einem Ei'); return q.length ? q : ['ein besonderer Ort']; });
  for (const t of O) { KS.rund(x + 5, y + 12, 2.6, '#a8402e'); y = LG.absatz(x + 15, y, w - 15, t[0].toUpperCase() + t.slice(1), { c: F.tinte }) + 2; } return y;
}
LG.seite('chronik', { titel: 'Chronik', vorgabe: { filter: 'alle', an: null }, merkt: ['filter'], fokus: (o) => 'kachel:' + o.an, kopf: reiterKopf('filter', () => FILTER.map(([id, t]) => ({ id, t }))),
  auf(o) { if (o.nr && !chronikListe(o.filter).some(e => e.id === o.nr)) o.filter = 'alle'; o.an = o.nr || chronikStelle; o.springe = true; },
  einteilen(F, R) { einteilen(F, R, { reiter: 46, hoch: () => 999, teil: .4 }); },
  felder: { reiter: reiterFeld('filter', () => FILTER.map(([id, t]) => ({ id, t }))),
    gitter: { male(w, h, o) {
      const L = chronikListe(o.filter), geb = Object.keys(SP.gebunden).length, ges = Object.keys(SP.gesehen).length; if (!L.some(e => e.id === o.an)) { o.an = (L.find(e => e.id >= chronikStelle) || L[0] || { id: null }).id; o.springe = true; } if (o.an) chronikStelle = o.an; maleArt.zahl = 0; maleArt.mehr = false;
      gitter('chronik', w, h, o, [{ t: o.filter === 'hier' ? 'Hier lebt' : geb + ' gebunden', r: o.filter === 'hier' ? L.filter(e => e.da).length + ' von ' + L.length + ' gebunden' : ges + ' gesehen', L, soll: 62, h: 74, male: maleArt, leer: o.filter === 'hier' ? 'Hier lebt nichts Wildes.' : 'Hier steht noch nichts.' }]); if (maleArt.mehr) KS.neu('chronik:gitter'); } },
    blatt: blatt('chronik', chronikBlatt) } });

// ---------- Tagebuch: Ziele, Seiten des Versprechens, Briefe, Revanche ----------
const TB = () => [{ id: 'ziele', t: 'Ziele' }, { id: 'seiten', t: 'Seiten' }, { id: 'briefe', t: 'Briefe' }, { id: 'revanche', t: 'Revanche', punkt: wartet() }], zurKarte = (o) => LG.aussen(async () => { if (!fl('starter')) await sag('Du hast noch keine Karte. Ilva hat bestimmt eine.'); else return kartenMenue(Object.assign({ lager: 'Tagebuch' }, o)); });
function maleZiele(w, h) {
  const alle = ZIELE.filter(z => z.da()), offen = alle.filter(schrittVon), fertig = alle.filter(z => !schrittVon(z)), hier = zielHier(), sp = w >= 600 ? 2 : 1, b = (w - (sp - 1) * 10) / sp, Y = Array(sp).fill(0); offen.sort((a, c) => (satzVon(schrittVon(c)) === hier) - (satzVon(schrittVon(a)) === hier));
  const karte = (z) => {
    const s = schrittVon(z), i = Y.indexOf(Math.min(...Y)), x = i * (b + 10), y = Y[i], t = s ? satzVon(s) : z.fertig, n = z.schritte.length, ort = s && s.ort && s.ort(), kh = 38 + LG.zeilen(t, b - 24, 15.5).length * Math.round(LG.g(15.5) * 1.3) + (ort ? 27 : 8) + 2, art = !s ? 'gruen' : t === hier ? 'gold' : ''; LG.kasten(x, y, b, kh, art); const q = Math.min(13, (b - 30 - B(z.name, 17)) / n);
    S(x + 12, y + 24, z.name, { g: 17, fett: true }); z.schritte.forEach((e, k) => { const a = x + b - 12 - (n - k) * q; re(a, y + 12, q - 2, 12, '#6a4426'); re(a + 1, y + 13, q - 4, 10, e.ok() ? '#5aa050' : e === s ? '#ffd04a' : '#e8d8b0'); });
    const u = LG.absatz(x + 12, y + 33, b - 24, t, { g: 15.5, c: s ? F.tinte : F.gruen }); if (ort) { S(x + 12, u + 17, 'Auf der Karte zeigen', { g: 14, c: F.rot }); KS.pfeil(x + 12 + B('Auf der Karte zeigen', 14) + 16, u + 12, 1, F.rot); LG.tippe(x, y, b, kh, () => zurKarte({ ort }), 'ziel:' + z.name); } Y[i] += kh + 9;
  };
  const kopfz = (t, r) => { const m = Math.max(...Y); S(2, m + 16, t, { g: 16, c: F.kopf, fett: true }); S(w - 2, m + 16, r, { a: 'right', g: 14, c: F.braun }); Y.fill(m + 25); }, satz = (t) => Y.fill(LG.absatz(4, Math.max(...Y), w - 8, t, { c: F.braun }) + 10);
  kopfz('Offen', offen.length ? String(offen.length) : ''); offen.forEach(karte); if (!offen.length) satz('Alles geschafft! Mehr Ziele gibt es gerade nicht.'); else if (alle.length < 3) satz('Weiter im Süden liegt noch mehr. Sehr viel mehr.'); if (fertig.length) { kopfz('Geschafft', String(fertig.length)); fertig.forEach(karte); } satz('Gelbes ? über dem Kopf: neue Aufgabe. Grünes !: hier abgeben.'); LG.inhalt(Math.max(...Y));
}
const seitenGitter = (w) => ({ t: 'Das Versprechen', r: SEITEN.filter(s => s.da()).length + ' von 5', sp: w > 300 ? 5 : 3, h: 66, L: SEITEN.map((s, i) => ({ id: 's' + i, da: s.da() })), male(e, x, y, w, h) { const i = +e.id[1]; X.globalAlpha = e.da ? 1 : .35; LG.pergament(x + w / 2 - 15, y + 7, 30, 36, 50 + i); for (let q = 0; q < 4; q++) re(x + w / 2 - 9, y + 15 + q * 6, q === 3 ? 11 : 18, 1.5, '#7a5a3a'); X.globalAlpha = 1; S(x + w / 2, y + h - 7, 'Seite ' + (i + 1), { a: 'center', g: 13, c: e.da ? F.tinte : F.braun }); } });
function seitenBlatt(x, y, w, o) {
  const i = +(o.an || 's0')[1], s = SEITEN[i]; S(x, y + 18, 'Seite ' + (i + 1), { g: 20, fett: true }); S(x + w, y + 18, s.da() ? s.ort : 'fehlt noch', { a: 'right', g: 15, c: F.braun }); re(x, y + 27, w, 1, 'rgba(112,70,40,.45)'); y += 36;
  if (!s.da()) return LG.absatz(x, y, w, k2(i), { g: 16.5, c: F.braun }); for (const a of s.text) y = LG.absatz(x, y, w, a, { g: 16.5, c: F.tinte }) + 9; S(x + w, y + 14, s.wer, { a: 'right', g: 14.5, c: F.rot }); y += 24; return fl('seite_gruen') && fl('versprechen1') ? LG.absatz(x, y, w, 'Eine von beiden lügt.', { c: F.rot }) : y;
}
const briefeGitter = () => ({ t: 'Ilvas Briefe', r: SP.post.length + ' von ' + INHALT.briefe.length, soll: 56, h: 60, L: INHALT.briefe.map(b => ({ id: 'b' + b.nr, da: SP.post.includes(b.nr) })), male(e, x, y, w, h) { if (e.da) LG.ding('brief', x + w / 2 - 16, y + 5, 32); else S(x + w / 2, y + 27, '?', { a: 'center', g: 18, c: '#b49a70' }); S(x + w / 2, y + h - 7, e.id.slice(1), { a: 'center', g: 14, c: e.da ? F.tinte : F.braun }); } });
function briefBlatt(x, y, w, o) {
  const nr = +(o.an || 'b1').slice(1), b = INHALT.briefe.find(e => e.nr === nr), da = SP.post.includes(nr); S(x, y + 18, 'Brief ' + nr, { g: 20, fett: true }); S(x + w, y + 18, da ? b.fundort || '' : 'fehlt noch', { a: 'right', g: 15, c: F.braun }); re(x, y + 27, w, 1, 'rgba(112,70,40,.45)'); y += 36;
  if (!da) return LG.absatz(x, y, w, SP.post.length ? 'Der liegt noch irgendwo. Ilva verliert sie überall.' : 'Du hast noch keinen Brief von Ilva gefunden. Sie verliert sie überall.', { g: 16.5, c: F.braun });
  b.text.replace(/Liebe\(r\)/g, 'Hallo').replace(/\{SPIELER\}/g, SP.name).split(/\[Kritzelei: ([^\]]*)\]/).forEach((t, i) => { t = t.trim(); if (t) y = i % 2 ? LG.absatz(x, y + 3, w, '~ ' + t + ' ~', { g: 15.5, c: F.rot, a: 'center' }) + 7 : LG.absatz(x, y, w, t, { g: 16.5, c: F.tinte }) + 3; }); return y;
}
LG.seite('tagebuch', { titel: 'Tagebuch', vorgabe: { teil: 'ziele', an: null }, merkt: ['teil'], fokus: (o) => o.teil === 'ziele' ? 'reiter:ziele' : 'kachel:' + o.an, kopf: reiterKopf('teil', TB),
  einteilen(F, R, o) { if (o.teil !== 'ziele') return einteilen(F, R, { reiter: 46, hoch: (w) => o.teil === 'seiten' ? 102 : o.teil === 'briefe' ? 999 : 92 + Math.max(1, Math.ceil(besiegteH().length / Math.floor((w + 5) / 83))) * 93, teil: o.teil === 'briefe' ? .36 : .42 }); let { x, y, w, h } = R; if (!LG.kopfFrei()) { F('reiter', x - 7, y, w + 14, 46); y += 54; h -= 54; } F('ziele', x, y, w, h - 58, { rollt: true }); F('fuss', x, y + h - 50, w, 50); },
  felder: { reiter: reiterFeld('teil', TB), ziele: { male: maleZiele }, fuss: { male(w, h) { const n = KS.offene().length, b = Math.min(w, 420); LG.knopf((w - b) / 2, 0, b, h, 'Aufgaben auf der Karte', { gold: true, bild: symbolBild('karte'), unter: n === 1 ? 'eine offen' : n ? n + ' offen' : 'noch hat niemand gefragt', tu: () => zurKarte({ seite: 'aufgaben' }), id: 'knopf:aufgaben' }); } },
    gitter: { male(w, h, o) { if (o.teil === 'seiten') { if (!o.an) o.an = 's' + Math.max(0, SEITEN.findIndex(s => s.da())); gitter('tagebuch', w, h, o, [seitenGitter(w)]); } else if (o.teil === 'briefe') { if (!o.an) o.an = 'b' + (SP.post.length ? Math.min(...SP.post) : 1); gitter('tagebuch', w, h, o, [briefeGitter()]); } else revancheGitter(w, h, o); } },
    blatt: blatt('tagebuch', (x, y, w, o) => (o.teil === 'seiten' ? seitenBlatt : o.teil === 'briefe' ? briefBlatt : revancheBlatt)(x, y, w, o)) } });

// Revanche: wer heute auf den Wegen wartet, jeder besiegte Hüter mit seinen drei Runden, am Ende das Bild
const STAND_SATZ = { '': 'Will eine Revanche!', zeit: 'Übt noch. Ungefähr einen Tag lang.', weg: 'Möchte erst sehen, wohin dein Weg noch führt.', feuer: 'Hebt sich die letzte Runde auf, bis du am Feuer der Hüter einen Platz hast.', fertig: 'Dreimal gefordert, dreimal gewonnen.' };
const vorname = (h) => revanche.HUETER[h].wer.replace('Kantor ', '').split(' ')[0], punkte = (x, y, n, g) => { for (let i = 0; i < 3; i++) { KS.rund(x + i * g * 2.8, y, g, '#5a3a20'); KS.rund(x + i * g * 2.8, y, g - 1.2, i < n ? '#f0b838' : '#d8c094'); } };
const besiegteH = () => { const L = revanche.H_IDS.filter(h => SP.flags[revanche.HUETER[h].flag]); return L.filter(h => !revanche.fehlt(h)).concat(L.filter(h => revanche.fehlt(h))); }, heute = () => { const r = revanche.stand(); return r.heute.filter(id => r.fertig[id] || revanche.willHeute(id)); };
function revancheGitter(w, h, o) {
  if (!o.geschaut) { o.geschaut = 1; revanche.schauNach(); if (revanche.H_IDS.some(q => !revanche.fehlt(q))) revanche.stand().hinweisH = 1; } if (!o.an) o.an = 'wege'; const n = revanche.H_IDS.filter(q => revanche.stufe(q) >= 3).length, mk = (x, y, g) => LG.bild(revanche.marke(), x, y, g), W = [['wege', 'Wege', heute().length ? heute().length + ' heute' : 'niemand']]; W.push(['andenken', 'Andenken', n + ' von ' + revanche.H_IDS.length]); if (revanche.stand().bild) W.push(['bild', 'Das Bild', 'ansehen']);
  gitter('tagebuch', w, h, o, [{ L: W.map(([id, t, u]) => ({ id, t, u, da: true })), sp: W.length, h: 50, male(e, x, y, w, h) { S(x + w / 2, y + 21, LG.kurz(e.t, w - 8, 16), { a: 'center', g: 16, fett: true }); S(x + w / 2, y + 40, e.u, { a: 'center', g: 14, c: F.braun }); if (e.id === 'wege' && heute().some(revanche.willHeute) && w > 96) mk(x + 5, y + 6, 18); } },
    { t: 'Hüter und Meister', L: besiegteH().map(q => ({ id: 'h:' + q, h: q, da: true })), soll: 78, h: 88, leer: 'Hüter und Meister wollen nach einer Weile noch dreimal. Nach der dritten Runde gibt es etwas geschenkt.', male(e, x, y, w, h) { KS.kopf(revanche.HUETER[e.h].look, x + w / 2 - 21, y + 6, 42); let g = 14; const t = vorname(e.h); while (g > 13 && B(t, g) > w - 4) g -= .5; S(x + w / 2, y + 64, LG.kurz(t, w - 2, g), { a: 'center', g }); punkte(x + w / 2 - 11.2, y + 76, revanche.stufe(e.h), 4); if (!revanche.fehlt(e.h)) mk(x + w - 24, y + 3, 21); } }]);
}
function revancheBlatt(x, y, w, o) {
  const r = revanche.stand(), an = o.an || 'wege', titel = (t, u) => { S(x, y + 18, t, { g: 20, fett: true }); if (u) S(x + w, y + 18, u, { a: 'right', g: 15, c: F.braun }); re(x, y + 27, w, 1, 'rgba(112,70,40,.45)'); y += 36; };
  if (an === 'wege') {
    titel('Auf den Wegen'); const L = heute(); if (!L.length) return LG.absatz(x, y, w, 'Noch schuldet dir niemand eine Revanche. Wer auf den Wegen einmal gegen dich verloren hat, meldet sich vielleicht am nächsten Tag.', { g: 16 });
    for (const id of L) { const T = revanche.leute()[id], ok = r.fertig[id]; if (ok) KS.haken(x + 12, y + 17, 9); else LG.bild(revanche.marke(), x + 1, y + 5, 24); S(x + 34, y + 15, LG.kurz(T.f.kampf.name, w - 34, 16), { g: 16, fett: !ok, c: ok ? F.braun : F.tinte }); y = LG.absatz(x + 34, y + 18, w - 34, revanche.wo(T.karte), { g: 14, c: F.braun }) + 9; } return LG.absatz(x, y, w, 'Morgen wollen andere.', { g: 15, c: F.rot });
  }
  if (an === 'andenken') { const n = revanche.H_IDS.filter(q => revanche.stufe(q) >= 3).length; titel('Andenken', n + ' von ' + revanche.H_IDS.length); y = LG.absatz(x, y, w, n ? 'Drei Runden, ein Andenken. Verkaufen kann man sie nicht. Das wäre ja noch schöner.' : 'Hüter und Meister wollen nach einer Weile noch dreimal. Nach der dritten Runde gibt es etwas geschenkt.', { g: 16 }) + 8; if (!n) return y; LG.knopf(x, y, w, 50, 'In die Truhe schauen', { gold: true, tu: () => LG.auf('truhe', { teil: 'geschenke' }), id: 'knopf:truhe' }); return y + 52; }
  if (an === 'bild') {
    titel('Das Bild'); const c = revanche.bildMalen(), h = Math.round(w * c.height / c.width); X.imageSmoothingEnabled = true; X.imageSmoothingQuality = 'high'; X.drawImage(c, x, y, w, h); KS.gold(x - 1, y - 1, w + 2, h + 2); y += h + 14; S(x + w / 2, y + 16, 'Für ' + SP.name, { a: 'center', g: 19, fett: true }); y += 28;
    for (const h of revanche.rueckseite()) { y = LG.absatz(x, y, w, revanche.HUETER[h].rueck, { g: 15 }); S(x + w, y + 14, vorname(h), { a: 'right', g: 14, c: F.rot }); y += 25; } return y;
  }
  const h = an.slice(2), H = revanche.HUETER[h], n = revanche.stufe(h), q = revanche.fehlt(h), z = y + 104; y = kopf(x, y, w, { typ: H.typ, t: H.wer, z: [[H.ort], [n + ' von 3 Runden', F.tinte]], male: (a, b, c, d) => bild(KS.merk('bu_fig' + H.look, () => { const k = KS.leinen(FIG_W, FIG_H); k.getContext('2d').drawImage(figurBild(LOOK[H.look]), 0, 0, FIG_W, FIG_H, 0, 0, FIG_W, FIG_H); return k; }), a, b, c, d, { unten: true }) }); punkte(x + w - 40, Math.min(z, y - 14), n, 6);
  y = LG.absatz(x, y, w, STAND_SATZ[q], { g: 17, fett: !q, c: q ? F.tinte : F.rot }) + 6; if (n >= 2 && !r.lehre[h]) y = LG.absatz(x, y, w, 'Schuldet dir noch ' + ATTACKEN[H.lehre].name + '.', { g: 16, c: F.gruen }) + 6;
  if (n >= 3) { y = teile(x, y, w, 'Andenken'); LG.bild(revanche.dingBildR(h), x, y, 56); const u = LG.absatz(x + 66, y - 2, w - 66, H.ding[0], { g: 17, fett: true }); return Math.max(y + 58, LG.absatz(x + 66, u, w - 66, H.ding[1], { c: F.braun })); }
  return LG.absatz(x, y, w, ['Nach der ersten Runde: etwas für den Beutel.', 'Nach der zweiten: eine Attacke, die sonst niemand zeigt.', 'Nach der dritten: ein Andenken.'][n], { c: F.braun });
}

// ---------- Kochbuch ----------
const riss = (c, key) => schattenriss(c, 'bu_' + key, '#a8895e'), auge = (id) => id === 'fisch' ? BEET.roh().find(q => BEET.sorteVon(q) === 'fisch') || Object.keys(ITEMS).find(q => ITEMS[q].fach === 'zutaten' && !ITEMS[q].beet) : 'ernte_' + id, vorrat = (z) => z === 'fisch' ? BEET.roh().filter(q => BEET.sorteVon(q) === 'fisch').reduce((n, q) => n + SP.beutel[q], 0) : SP.beutel['ernte_' + z] || 0;
function kochBlatt(x, y, w, o, bh) {
  const g = o.an, q = BEET.GERICHTE[g], n = BEET.stand().buch[g], Z = Object.entries(q.aus.reduce((m, z) => (m[z] = (m[z] || 0) + 1, m), {})); y = kopf(x, y, w, { typ: 'schlicht', klein: bh < 280, grau: !n, t: n ? ITEMS['koch_' + g].name : 'Noch leer', z: n ? [['Bisher gekocht: ' + n]] : [[q.aus.length + ' Zutaten']], male: inDie(n ? dingBild('koch_' + g) : BEET.schemen('koch_' + g)) });
  if (!n) return LG.absatz(x, y, w, 'Am Rand steht: „' + q.tipp + '“', { g: 16.5, c: F.tinte }); const satz = () => LG.absatz(x, y, w, q.text, { g: 16.5, c: F.tinte }) + 6; if (!o.herd) y = satz(); y = teile(x, y, w, 'Zutaten');
  for (const [z, k] of Z) { const da = vorrat(z), ok = da >= k; LG.kasten(x, y, w, 46, ok ? 'gruen' : 'rot'); LG.ding(auge(z), x + 7, y + 6, 34); S(x + 50, y + 20, (k > 1 ? k + ' mal ' : '') + (z === 'fisch' ? 'Fisch' : ITEMS['ernte_' + z].name), { g: 16 }); S(x + 50, y + 38, z === 'fisch' ? 'egal welcher' : ok ? 'reicht' : 'fehlt noch', { g: 14, c: F.braun }); S(x + w - 10, y + 28, 'x' + da, { a: 'right', g: 16, fett: true, c: ok ? F.gruen : F.rot }); y += 51; } return o.herd ? satz() : y;
}
LG.seite('kochbuch', { titel: 'Kochbuch', vorgabe: { an: null, herd: false }, merkt: ['an'], fokus: (o) => 'kachel:' + o.an,
  einteilen(F, R, o) { const u = o.herd ? 58 : 0; const neben = R.w >= 500, l = neben ? Math.round(R.w * .45) : 0; einteilen((n, x, y, b, h, q) => F(n, x, y, b, neben && n === 'gitter' ? h + u : h, q), { x: R.x, y: R.y, w: R.w, h: R.h - u }, { hoch: () => 999, teil: .43 }); if (u) F('fuss', R.x + l, R.y + R.h - 50, R.w - l, 50); },
  felder: { gitter: { male(w, h, o) { const G = BEET.gerichteDa(), b = BEET.stand().buch; if (!G.includes(o.an)) o.an = G.find(g => b[g] && o.herd && BEET.topfFuer(g)) || G.find(g => b[g]) || G[0];
      gitter('kochbuch', w, h, o, [{ t: 'Gerichte', r: G.filter(g => b[g]).length + ' von ' + G.length, L: G.map(id => ({ id, da: !!b[id] })), male(e, x, y, w, h) { bild(e.da ? dingBild('koch_' + e.id) : BEET.schemen('koch_' + e.id), x + 6, y + 6, w - 12, h - 12); if (o.herd && e.da && BEET.topfFuer(e.id)) KS.haken(x + w - 13, y + 13, 7); } }]); } }, blatt: blatt('kochbuch', kochBlatt),
    fuss: { male(w, h, o) { const g = o.an, ok = g && BEET.stand().buch[g] && BEET.topfFuer(g), b = Math.min(w, 420); LG.knopf((w - b) / 2, 0, b, h, ok ? 'Zutaten in den Topf' : g && BEET.stand().buch[g] ? 'Dafür fehlt noch etwas.' : 'Noch leer', { gold: ok, matt: !ok, tu: () => ok ? LG.fertig(g) : LG.sage(BEET.stand().buch[g] ? 'Dafür fehlt noch etwas.' : 'Das hat hier noch niemand gekocht.', 'rot'), id: 'knopf:topf' }); } } } });

// ---------- Fangbuch ----------
const LANDFARBE = { gruen: '#3f8a44', moor: '#6a5a9a', heide: '#c08a24', frost: '#4a86b8', tief: '#5a48a8', kueste: '#2a8a96', sand: '#c8783a', asche: '#a8443a' };
// Auf iPad und Rechner stehen die Namen darauf, dann in zwei Reihen. Auf dem Handy sagt die Farbe, welches Land es ist, der Name steht über den Kacheln
const landNamen = (w, h, o) => { const L = ANGELN.buch.LAND_IDS, b = (w - 6 - 18) / 4, z = (h - 6) / 2, voll = ANGELN.stand().voll; L.forEach((l, i) => {
  const x = 3 + (i % 4) * (b + 6), y = Math.floor(i / 4) * (z + 6), an = o.land === l; LG.kasten(x, y, b, z, an ? 'gold' : ''); re(x + 1.5, y + 1.5, 8, z - 3, LANDFARBE[l]); S(x + 13, y + z / 2 - 2, ANGELN.LAENDER[l].name, { g: 15, fett: an }); S(x + 13, y + z / 2 + 15, fangZahl(l) + ' von 9', { g: 15, c: F.braun });
  if (voll[l]) { re(x + b - 27, y + z - 25, 21, 20, LANDFARBE[l]); S(x + b - 16.5, y + z - 9, ANGELN.LAENDER[l].buchstabe, { a: 'center', g: 16, fett: true, c: '#fff6d8' }); } LG.tippe(x, y, b, z, () => waehle('land')(l), 'reiter:' + l, { reihe: 'reiter:land', offen: an }); }); };
const landReiter = (w, h, o) => { if (h > 80) return landNamen(w, h, o); const L = ANGELN.buch.LAND_IDS, b = w / L.length, voll = ANGELN.stand().voll; L.forEach((l, i) => {
  const x = i * b, an = o.land === l, m = x + b / 2; re(x + 1.5, 2, b - 3, h - 4, an ? '#8a4a22' : '#a88050'); re(x + 2.5, 3, b - 5, h - 6, an ? '#fff4d0' : '#e8d2a0'); const u = h - 27; re(x + 2.5, 3, b - 5, u, LANDFARBE[l]); X.globalAlpha = an ? 0 : .28; re(x + 2.5, 3, b - 5, u, '#e8d2a0'); X.globalAlpha = 1; if (an) re(x + 2.5, h - 6, b - 5, 3, '#d8902e');
  if (voll[l]) S(m, 3 + u / 2 + 6, ANGELN.LAENDER[l].buchstabe, { a: 'center', g: 17, fett: true, c: '#fff6d8', schatten: 'rgba(20,8,4,.7)' }); else KS.rund(m, 3 + u / 2, 3, '#fff2cc'); S(m, h - 9, fangZahl(l) + '/9', { a: 'center', g: 13, c: an ? F.tinte : F.braun }); LG.tippe(x, 0, b, h, () => waehle('land')(l), 'reiter:' + l, { reihe: 'reiter:land', offen: an }); }); };
function fangGitter(w, h, o) {
  const A = ANGELN, U = A.buch, l = o.land, E = U.eintraege(l), mk = (e, i) => ({ id: 'e' + i, e, da: U.hat(l, e) }), L = E.map(mk), n = fangZahl(l); if (!o.an) o.an = (L.find(e => e.da) || L[0]).id;
  return gitter('fangbuch', w, h, o, [{ t: A.LAENDER[l].name, r: n + ' von ' + E.length, L: L.filter(e => e.e.id), sp: 3, h: 66, male(e, x, y, w, h) { bild(e.da ? A.gross(e.e.id) : U.schemen(e.e.id), x + 6, y + 6, w - 12, h - 12); } },
    { L: L.filter(e => e.e.wesen), sp: 3, h: 72, male(e, x, y, w, h) { LG.wesen(wesenNr(e.e.wesen), x + w / 2, y + h - 5, w - 10, h - 12, { art: e.da ? '' : 'riss' }); if (SP.gebunden[wesenNr(e.e.wesen)]) LG.ding('siegel', x + w - 21, y + 3, 18); } },
    { t: 'Volle Seiten', r: U.vollZahl() + ' von 8', L: [] }]);
}
const namenszug = (x, y, w) => { const A = ANGELN, L = A.buch.LAND_IDS, b = Math.min(26, w / 9); L.concat('t').forEach((l, i) => { re(x + i * b, y, b - 3, 24, '#c8a878'); re(x + i * b + 1, y + 1, b - 5, 22, '#fbf0d0'); const t = l === 't' ? 'T' : A.stand().voll[l] ? A.LAENDER[l].buchstabe : ''; if (t) S(x + i * b + b / 2 - 1.5, y + 18, t, { a: 'center', g: 16, fett: true, c: l === 't' ? '#b49a70' : F.rot }); }); return LG.absatz(x, y + 26, w, A.stand().name ? 'Engelbert. So steht es wieder vorn im Buch.' : 'Jede volle Seite bringt einen Buchstaben zurück.', { g: 14, c: F.braun }); };
function fangBlatt(x, y, w, o) {
  const A = ANGELN, U = A.buch, a = A.stand(), l = o.land, e = U.eintraege(l)[+(o.an || 'e0').slice(1)], da = U.hat(l, e), q = e.id && A.KLEIN[e.id], nr = e.wesen && wesenNr(e.wesen), v = nr && WESEN[nr], b = da && (e.id ? a.b[e.id] : a.w[l + ':' + e.wesen]), ort = b && KARTEN[b.o] ? KARTEN[b.o].titel : '';
  y = kopf(x, y, w, { typ: e.id ? 'flut' : v.t1, grau: !da, t: da ? e.id ? q.name : v.name : nr && SP.gesehen[nr] ? v.name : UNBEKANNT, wesen: nr && (da || SP.gesehen[nr]) ? v : null, siegel: nr && SP.gebunden[nr], z: [[e.id ? q.fund ? 'Fundstück' : 'Fisch' : 'Kreatur'], [da ? e.id ? b.n + ' mal gefangen' : b.n + ' mal am Haken' : 'noch nicht am Haken']], male: e.id ? inDie(da ? A.gross(e.id) : riss(A.gross(e.id), 'fang' + e.id)) : tier(nr, da ? '' : 'riss') });
  const wo = U.woUndWomit(l, e); if (e.id && da) { y = LG.absatz(x, y, w, q.text, { g: 16.5, c: F.tinte }) + 6; y = teile(x, y, w, q.fund ? 'Größe' : 'Größter'); y = LG.absatz(x, y, w, q.fund ? q.mass : b.cm + ' cm, ' + U.gramm(A.gewicht(e.id, b.cm)), { g: 16.5 }); return LG.absatz(x, y, w, ort, { c: F.braun }); }
  if (da) { y = LG.absatz(x, y, w, 'Bis Lv ' + b.lv + '. ' + (SP.gebunden[nr] ? 'Gebunden.' : 'Noch nicht gebunden.'), { g: 16.5, c: SP.gebunden[nr] ? F.gruen : F.tinte }); if (ort) y = LG.absatz(x, y, w, ort, { c: F.braun }); y += 6; } y = teile(x, y, w, 'So beißt es an'); for (const t of wo) if (t) y = LG.absatz(x, y, w, t, { g: 16, c: F.tinte }) + 3;
  if (!da) { y = teile(x, y + 4, w, 'Wasser'); y = LG.absatz(x, y, w, U.orteVon(l).filter(k => !KARTEN[k].geheim || warIn(k)).map(k => KARTEN[k].titel).join(', '), { c: F.braun }); } return y;
}
LG.seite('fangbuch', { titel: 'Fangbuch', vorgabe: { land: 'gruen', an: null }, merkt: ['land'], fokus: (o) => 'kachel:' + o.an, get kopf() { return KS.offen && LG.gross ? null : landReiter; },
  einteilen(F, R, o) { if (!ANGELN.buch.LAND_IDS.includes(o.land)) o.land = 'gruen'; einteilen(F, R, { reiter: LG.gross ? 106 : 50, immer: LG.gross, hoch: () => 25 + 71 + 5 + 154 + 5 + 57, teil: .44 }); },
  felder: { reiter: { male: landReiter }, gitter: { male(w, h, o) { const y = fangGitter(w, h, o) + 2; LG.inhalt(namenszug(2, y, w - 4) + 6); } }, blatt: blatt('fangbuch', fangBlatt) } });

// ---------- Grabbuch ----------
const GB = () => [{ id: 'funde', t: 'Funde' }, { id: 'schlaefer', t: 'Schläfer' }, { id: 'heute', t: 'Heute' }];
const tafel = (x, y, f) => { for (let n = 0; n < 6; n++) { const [a, b] = graben.buch.TAFEL_ORT[n], c = graben.buch.tafelStueck(n), da = graben.stand().tafel >> n & 1; X.globalAlpha = da ? 1 : .3; X.imageSmoothingEnabled = true; X.drawImage(da ? c : riss(c, 'tafel' + n), x + a * f, y + b * f, c.width / 36 * f, c.height / 36 * f); X.globalAlpha = 1; } };
const hier = (o) => warIn(o) || o === W.karte.id, offenIn = (o) => graben.heute().filter(k => k.startsWith(o + ':') && graben.stand().t[k] !== graben.buch.tagNr());
function grabGitter(w, h, o) {
  const R = graben, g = R.stand(); let G;
  if (o.teil === 'funde') G = { t: 'Angekommen', r: R.DING_IDS.filter(i => g.f[i]).length + ' von 12', L: R.DING_IDS.map(id => ({ id, da: !!g.f[id] })), sp: w < 340 ? 4 : 0, h: 66, male(e, x, y, w, h) { const c = R.bildVon({ art: 'ding', id: e.id }); bild(e.da ? c : riss(c, 'ding' + e.id), x + 6, y + 6, w - 12, h - 12); } };
  else if (o.teil === 'schlaefer') G = { t: 'Schläfer', r: R.ARTEN.filter(a => g.w[a]).length + ' von 5 wach', sp: 3, h: 84, L: R.ARTEN.map(id => ({ id, da: !!g.f['stein_' + id] })).concat({ id: 'tafel', da: g.tafel > 0 }), male(e, x, y, w, h) { if (e.id === 'tafel') { const f = Math.min((w - 12) / 6, (h - 12) / 4); return tafel(x + w / 2 - f * 3, y + h / 2 - f * 2, f); } if (g.w[e.id]) return LG.wesen(wesenNr(e.id), x + w / 2, y + h - 6, w - 10, h - 12); const c = R.steinBild(e.id, 108); bild(e.da ? c : riss(c, 'stein' + e.id), x + 6, y + 6, w - 12, h - 12); } };
  else { const H = R.heute(); G = { t: 'Heute', r: H.filter(k => g.t[k] !== R.buch.tagNr()).length + ' von ' + H.length + ' offen', sp: w < 340 ? 1 : 2, h: 46, L: R.buch.HOEHLEN.map(id => ({ id, da: offenIn(id).length > 0 })), male(e, x, y, w, h) { const n = H.filter(k => k.startsWith(e.id + ':')).length, da = offenIn(e.id).length; S(x + 10, y + 28, LG.kurz(hier(e.id) ? KARTEN[e.id].titel : UNBEKANNT, w - 24 - n * 15, 15), { g: 15, c: da ? F.tinte : F.braun }); for (let i = 0; i < n; i++) { const m = x + w - 14 - i * 15; KS.rund(m, y + 23, 5.5, i < da ? '#b4641c' : '#b49a70'); KS.rund(m, y + 23, 4, i < da ? '#ffc84a' : '#d8c49a'); } } }; }
  if (!o.an || !G.L.some(e => e.id === o.an)) o.an = o.teil === 'heute' && R.buch.HOEHLEN.includes(W.karte.id) ? W.karte.id : (G.L.find(e => e.da) || G.L[0]).id; gitter('grabbuch', w, h, o, [G]);
}
const mal_ = (n, w) => (n === 1 ? 'Einmal' : n + ' mal') + ' ' + w;
function grabBlatt(x, y, w, o) {
  const R = graben, g = R.stand(), id = o.an, T = (t, c, q) => { y = LG.absatz(x, y, w, t, { g: q || 16.5, c: c || F.tinte }) + 5; }; if (!id) return y;
  if (o.teil === 'funde') { const n = g.f[id], q = R.DINGE[id], c = R.bildVon({ art: 'ding', id }); y = kopf(x, y, w, { typ: 'fels', grau: !n, t: n ? q.name : UNBEKANNT, z: [[n ? mal_(n, 'gefunden') : 'noch nicht gefunden'], [n && SP.beutel['fund_' + id] ? 'Liegt in der Truhe.' : '']], male: inDie(n ? c : riss(c, 'ding' + id)) }); T(n ? q.text : q.selten ? 'Liegt tief und meldet sich selten.' : 'Liegt noch irgendwo in einer Wand. Es hat Zeit.', n ? F.tinte : F.braun); return y; }
  if (o.teil === 'schlaefer' && id === 'tafel') {
    S(x, y + 18, 'Tafel', { g: 20, fett: true }); S(x + w, y + 18, R.buch.stuecke(g.tafel) + ' von 6 Stücken', { a: 'right', g: 15, c: F.braun }); y += 30; const f = Math.min(w - 16, 300) / 6, h = f * 3 + 16; LG.buehne('fels', x, y, w, h, !g.tafel); tafel(x + (w - f * 6) / 2, y + 8, f); y += h + 10;
    T(g.freund > 3 ? 'Ein Kind mit Helm, ein Kleiner mit langem Hals und ein Abschied bis morgen. Das Morgen hat etwas länger gedauert.' : g.freund ? g.freund === 1 ? 'Hinter dem Laden im Pilzgarten glimmt eine Wand golden.' : 'Der Kleine ist gefunden. Stollen wartet.' : g.tafel === 63 ? 'Vollständig. Stollen im Pilzgarten sollte das sehen.' : g.tafel ? 'Jemand hat hier etwas in den Stein gemalt. Oder der Stein hat es selbst getan.' : 'Hier könnte etwas hingehören, das in Stücke gegangen ist.', g.tafel ? F.tinte : F.braun); return y;
  }
  if (o.teil === 'schlaefer') {
    const da = g.f['stein_' + id], wach = g.w[id], q = R.SCHLAEFER[id], v = WESEN[wesenNr(id)], c = R.steinBild(id, 108), n = SP.beutel[R.steinId(id)] || 0; y = kopf(x, y, w, { typ: wach ? v.t1 : 'fels', grau: !da, t: wach ? id : da ? q.stein : UNBEKANNT, wesen: wach ? v : null, z: [[wach ? mal_(wach, 'geweckt') : da ? 'schläft noch' : 'noch nicht gefunden'], [n ? 'In der Truhe: ' + n : '']], male: wach ? tier(wesenNr(id), '') : inDie(da ? c : riss(c, 'stein' + id)) });
    if (!da) T('Hier schläft noch jemand, den keiner vermisst. Noch nicht.', F.braun); else if (wach) T('War ' + q.stein + '. ' + q.wach); else { T(q.text); T('Frau Quinte im Pilzgarten oder der Klangstein in der Kristallhalle kennen den Ton.', F.braun, 15.5); } return y;
  }
  const war = hier(id), L = offenIn(id); S(x, y + 18, war ? KARTEN[id].titel : UNBEKANNT, { g: 20, fett: true }); re(x, y + 27, w, 1, 'rgba(112,70,40,.45)'); y += 36; T(!war ? 'Da warst du noch nicht. Glimmen wird es trotzdem.' : L.length > 1 ? 'Hier glimmen heute zwei Wände.' : L.length ? 'Hier glimmt heute eine Wand.' : 'Hier war heute schon jemand. Du.');
  if (war && L.length) T(L.map(k => R.buch.lage(id, k)).join(' '), F.braun); if (id === 'pilzgarten' && g.freund === 1) T('Und eine hinter dem Laden leuchtet golden.', F.rot); y = teile(x, y + 2, w, 'Bisher'); T(g.n + (g.n === 1 ? ' Wand' : ' Wände') + ' aufgemacht, ' + (g.frei || 0) + (g.frei === 1 ? ' Ding' : ' Dinge') + ' freigelegt.', F.tinte, 16); T('Jeden Tag glimmt es woanders.', F.braun, 15.5); return y;
}
LG.seite('grabbuch', { titel: 'Grabbuch', vorgabe: { teil: 'funde', an: null }, merkt: ['teil'], fokus: (o) => 'kachel:' + o.an, kopf: reiterKopf('teil', GB),
  einteilen(F, R, o) { einteilen(F, R, { reiter: 46, hoch: (w) => o.teil === 'schlaefer' ? 208 : o.teil === 'heute' ? 234 : 25 + 12 / (w < 340 ? 4 : Math.floor((w + 5) / 69)) * 71 + 6, teil: .5 }); },
  felder: { reiter: reiterFeld('teil', GB), gitter: { male: grabGitter }, blatt: blatt('grabbuch', grabBlatt) } });

// ---------- Wartbuch ----------
// Zehn Reiter sind zu viele für Wörter, darum tragen sie Bilder: von jeder Zone das Stück, das auf ihrem Sockel liegt. Der Name steht darunter über den Kacheln
const wartReiter = (w, h, o) => LG.reiter(0, 0, w, h, WB().map(q => ({ id: q.id, t: '', bild: (x, y, n) => { if (q.id === 'ziele') { re(x + n * .14, y + n * .14, n * .72, n * .72, '#8a6a42'); re(x + n * .2, y + n * .2, n * .6, n * .6, '#fff8e0'); KS.haken(x + n / 2, y + n / 2, n * .3); return; } X.save(); if (zuIst(q.id)) X.globalAlpha = .22; bild(schonung.stueckBild(q.id), x - 5, y - 5, n + 10, n + 10); X.restore(); } })), o.teil, waehle('teil'), w < 480 ? 5 : 10);
const WB = () => schonung.buch.KARTEN.map(k => ({ id: k.id, t: k.titel })).concat({ id: 'ziele', t: 'Ziele' }), zuIst = (id) => id !== 'ziele' && !schonung.offen(id), herz = (x, y, g) => S(x, y, '♥', { g, c: '#c84858' });
function wartGitter(w, h, o) {
  const U = schonung.buch; if (o.teil === 'ziele') { const Z = schonung.ZIELE, Z2 = schonung.ZIELE_PK, s = schonung.stand(), male = (e, x, y, w, h) => { y += (h - 46) / 2; re(x + 10, y + 14, 18, 18, '#8a6a42'); re(x + 11, y + 15, 16, 16, '#fff8e0'); if (e.ok) KS.haken(x + 19, y + 23, 8); S(x + 38, y + 29, e.t, { g: 16, c: e.ok ? F.gruen : e.da ? F.tinte : F.braun }); }; if (!Z.concat(Z2).some(z => z[0] === o.an)) o.an = (Z.find(z => !s.ziele[z[0]]) || Z[0])[0];
    return gitter('wartbuch', w, h, o, [{ t: 'Kleine Ziele', r: U.zahlZiele() + ' von 8', sp: 2, h: 44, L: Z.map(z => ({ id: z[0], t: z[1], da: true, ok: s.ziele[z[0]] })), male }, { t: 'Ziele im Park', r: Z2.filter(z => s.zielePk[z[0]]).length + ' von ' + Z2.length, sp: 2, h: 44, L: Z2.map(z => ({ id: z[0], t: z[4] && zuIst(z[4]) ? UNBEKANNT : z[1], da: !z[4] || !zuIst(z[4]), ok: s.zielePk[z[0]] })), male }]); }
  if (zuIst(o.teil)) { o.an = null; return gitter('wartbuch', w, h, o, [{ t: UNBEKANNT, L: [], leer: 'Hier ist noch Papier.' }]); }
  const k = U.KARTEN.find(q => q.id === o.teil), kn = !!schonung.stand().kniff[k.id], L = k.sgArten.map(a => ({ id: a.name, da: !!(U.kennt(a.name) || {}).n })); if (o.an !== 'kniff' && !L.some(e => e.id === o.an)) o.an = (L.find(e => e.da) || L[0]).id;
  // Der Kniff steht ganz oben, gleich unter dem Namen der Zone: Unten am Rand hat ihn niemand gefunden
  gitter('wartbuch', w, h, o, [{ t: k.titel, L: [{ id: 'kniff', da: kn }], sp: 1, h: 42, male(e, x, y, w, h) { S(x + w / 2, y + 27, kn ? 'Der Kniff: den kennst du.' : 'Der Kniff: ' + UNBEKANNT, { a: 'center', g: 16, c: kn ? F.gruen : F.braun }); } }, { t: 'Wer hier wohnt', r: L.filter(e => e.da).length + ' von ' + L.length, L, sp: w > 340 ? 5 : 3, h: 76, male(e, x, y, w, h) { const b = U.kennt(e.id); LG.wesen(wesenNr(e.id), x + w / 2, y + h - 5, w - 10, h - 12, { art: e.da ? '' : 'riss' }); if (b && b.gebunden) LG.bild(U.siegelBild(), x + w - 21, y + 3, 18); if (b && b.freund) herz(x + 4, y + 17, 15); } }]);
}
function wartBlatt(x, y, w, o) {
  const U = schonung.buch, s = schonung.stand(), T = (t, c, g) => { y = LG.absatz(x, y, w, t, { g: g || 16.5, c: c || F.tinte }) + 5; };
  if (o.teil !== 'ziele' && zuIst(o.teil)) { S(x, y + 18, UNBEKANNT, { g: 20, fett: true }); re(x, y + 27, w, 1, 'rgba(112,70,40,.45)'); y += 36; T('Hier ist noch Papier.'); T(schonung.torSatz(o.teil), F.braun); return y; }
  if (o.teil === 'ziele') { const pk = schonung.ZIELE_PK.find(q => q[0] === o.an), z = pk || schonung.ZIELE.find(q => q[0] === o.an) || schonung.ZIELE[0], da = (pk ? s.zielePk : s.ziele)[z[0]], n = U.zahlZiele(); if (pk && z[4] && zuIst(z[4])) { S(x, y + 18, UNBEKANNT, { g: 20, fett: true }); re(x, y + 27, w, 1, 'rgba(112,70,40,.45)'); y += 36; T('Dafür fehlt noch eine Seite.'); T(schonung.torSatz(z[4]), F.braun); return y; } S(x, y + 18, z[1], { g: 20, fett: true }); if (da) KS.haken(x + w - 14, y + 13, 10); re(x, y + 27, w, 1, 'rgba(112,70,40,.45)'); y += 36; T(z[2]); if (z[0] === 'sechs' && !da) T('Bisher: ' + U.zahlLieb() + '.', F.braun); if (z[0] === 'neun' && !da) T('Bisher: ' + schonung.neunZahl() + '.', F.braun); y = teile(x, y + 2, w, 'Lohn'); T(s.lohn[z[0]] ? 'Geschafft. Den Lohn hast du schon.' : da ? 'Geschafft. Schlich hat etwas für dich.' : U.wert(z[3]) + '.', da ? F.gruen : F.tinte); if (pk) T(schonung.ZIELE_PK.every(q => s.zielePk[q[0]]) && n > 7 ? 'Alle fünfzehn. An der Bank hängt ein Schild.' : 'Wer alle fünfzehn hat, bekommt ein Schild. Schlich hat die Schrauben schon.', F.braun, 15.5); else T(n < 4 ? 'Nach vier Zielen holt Schlich etwas aus dem Regal, nach acht etwas aus der Schublade.' : n < 8 ? 'Nach acht Zielen macht Schlich die Schublade auf.' : 'Alle acht. Das Buch ist jetzt sehr zufrieden.', F.braun, 15.5); return y; }
  if (o.an === 'kniff') { const id = o.teil, z = schonung.ZONE[id] || {}, q = z.kniff || {}, kn = s.kniff[id]; S(x, y + 18, 'Der Kniff', { g: 20, fett: true }); re(x, y + 27, w, 1, 'rgba(112,70,40,.45)'); y += 36; if (!kn) { T('Den hast du noch nicht heraus. Es kommt auch jemand, wenn man ihn nicht kennt. Mit ihm trauen sie dir aber gleich mehr.', F.braun); return y; }
    if (q.male) { const h = Math.min(120, w * .4); LG.buehne('ranke', x, y, w, h); X.save(); X.beginPath(); X.rect(x + 3, y + 3, w - 6, h - 6); X.clip(); q.male(X, x + 3, y + 3, w - 6, h - 6); X.restore(); y += h + 10; } T(q.satz || 'Du weißt schon, wie.'); return y; }
  const k = U.KARTEN.find(q => q.id === o.teil), a = k.sgArten.find(q => q.name === o.an) || k.sgArten[0], e = U.kennt(a.name), nr = wesenNr(a.name), v = WESEN[nr], n = e && e.n, weiss = (s.hinweis || {})[a.name], B2 = schonung.BEEREN.filter(q => e && e.b[q] || weiss && a.lieb === q);
  y = kopf(x, y, w, { typ: v.t1, grau: !n, t: n || SP.gesehen[nr] ? a.name : UNBEKANNT, wesen: n ? v : null, z: [[n ? n + (n === 1 ? ' Besuch' : ' Besuche') : 'war noch nicht da'], [n && e.gebunden ? 'gebunden' : n && e.freund ? 'befreundet' : '', F.gruen]], male: tier(nr, n ? '' : 'riss') });
  T(a.ur && !n ? U.UR_WORT[a.name] || (schonung.ZONE[k.id] || {}).urWort || '' : U.zeitWort(a) + (a.selten ? ' Selten.' : '') + (n ? ' ' + schonung.SCHLAG[a.schlag].wort : '')); { const Z = schonung.ZONE[k.id] || {}, sb = n && Z.spurBild && Z.spurBild(a.name); if (sb) { y = teile(x, y + 2, w, 'Spur'); const b1 = Math.min(w, 240), h1 = b1 * sb.height / sb.width; LG.kasten(x, y, b1, h1); X.drawImage(sb, x + 3, y + 3, b1 - 6, h1 - 6); y += h1 + 8; } }      // nur am Spurenhang: wie der Abdruck aussieht
  y = teile(x, y + 2, w, 'Kommt zu'); if (!B2.length) { T('Zu welcher Beere, steht hier noch nicht.', F.braun); return y; }
  const sp = w > 300 ? 2 : 1, b = (w - (sp - 1) * 6) / sp; B2.forEach((q, i) => { const a1 = x + (i % sp) * (b + 6), y1 = y + Math.floor(i / sp) * 40; LG.kasten(a1, y1, b, 35, a.lieb === q ? 'gold' : ''); LG.ding('ernte_' + q, a1 + 5, y1 + 4, 27); S(a1 + 38, y1 + 23, LG.kurz(U.beere(q), b - 62, 15), { g: 15 }); if (a.lieb === q) herz(a1 + b - 20, y1 + 23, 15); }); y += Math.ceil(B2.length / sp) * 40 + 4;
  if (e && e.lieb || weiss) T('Am liebsten: ' + U.beere(a.lieb) + '.'); else if (1 + a.auch.length - B2.length) T('Die liebste fehlt noch.', F.braun); return y;
}
LG.seite('wartbuch', { titel: 'Wartbuch', vorgabe: { teil: null, an: null }, merkt: ['teil'], fokus: (o) => 'kachel:' + o.an, kopf: wartReiter,
  einteilen(F, R, o) { if (!WB().some(q => q.id === o.teil)) o.teil = WB()[0].id; einteilen(F, R, { reiter: R.w < 480 ? 94 : 46, hoch: (w) => o.teil === 'ziele' ? 300 : 25 + (w > 340 ? 2 : 3) * 81 + 5, teil: o.teil === 'ziele' ? .57 : .46 }); },
  felder: { reiter: { male: wartReiter }, gitter: { male: wartGitter }, blatt: blatt('wartbuch', wartBlatt) } });

// ---------- Truhe: was nichts tut und trotzdem bleibt ----------
const FT = () => [{ id: 'andenken', t: 'Andenken' }, { id: 'schlaefer', t: 'Schläfer' }, { id: 'geschenke', t: 'Geschenke' }], TRUHE_LEER = { andenken: 'Noch leer. Sie riecht aber schon nach Abenteuer.', schlaefer: 'Hier schläft noch niemand. Im Tieflicht liegen Steine, die atmen.', geschenke: 'Hüter und Meister wollen nach einer Weile noch dreimal. Nach der dritten Runde gibt es etwas geschenkt.' };
const truhe = (t) => t === 'geschenke' ? revanche.H_IDS.filter(h => revanche.stufe(h) >= 3) : Object.keys(ITEMS).filter(id => SP.beutel[id] > 0 && LG.fach(id) === t);
LG.seite('truhe', { titel: 'Truhe', vorgabe: { teil: 'andenken', an: null }, merkt: ['teil'], fokus: (o) => 'kachel:' + o.an, kopf: reiterKopf('teil', FT),
  einteilen(F, R, o) { const n = truhe(o.teil).length; einteilen(F, R, { reiter: 46, hoch: (w) => n ? 25 + Math.ceil(n / Math.floor((w + 5) / 69)) * 77 + 6 : 90, teil: .5 }); },
  felder: { reiter: reiterFeld('teil', FT),
    gitter: { male(w, h, o) { const L = truhe(o.teil), G = o.teil === 'geschenke'; if (!L.includes(o.an)) o.an = L[0] || null; gitter('truhe', w, h, o, [{ t: G ? 'Von den Hütern' : o.teil === 'schlaefer' ? 'Schlafende Steine' : 'Andenken', r: G ? L.length + ' von ' + revanche.H_IDS.length : L.length ? String(L.length) : '', L: L.map(id => ({ id, da: true })), leer: TRUHE_LEER[o.teil], male(e, x, y, w, h) { LG.bild(G ? revanche.dingBildR(e.id) : dingBild(e.id), x + w / 2 - 24, y + (h - 48) / 2, 48); if (!G && SP.beutel[e.id] > 1) S(x + w - 5, y + h - 6, 'x' + SP.beutel[e.id], { a: 'right', g: 14, fett: true }); } }]); } },
    blatt: { male(w, h, o) {
      const L = truhe(o.teil), id = L.includes(o.an) ? o.an : L[0]; if (id && o.teil !== 'geschenke') return LG.dingBlatt(0, 0, w + 8, h, id, { knopf: o.teil === 'schlaefer' ? ['Ohr daran halten', () => { ton(43, .9, 'sine', .07); LG.sage('Innen summt es im Schlaf. Frau Quinte im Pilzgarten und der Klangstein in der Kristallhalle verstehen so etwas.'); }] : null });
      if (!id) return; LG.pergament(0, 0, w + 8, h, 12); const H = revanche.HUETER[id], g = Math.min(96, h * .4); LG.bild(revanche.dingBildR(id), (w + 8 - g) / 2, 12, g); let y = 16 + g; for (const [t, q] of [[H.ding[0], { g: 21, fett: true }], [H.ding[1], { g: 16 }], ['Von ' + H.wer + ', ' + H.ort + '.', { c: F.braun }]]) y = LG.absatz(14, y, w - 20, t, Object.assign({ a: 'center' }, q)) + 6; } } } });
}
