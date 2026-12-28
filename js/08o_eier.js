'use strict';
// ===================================================================
// NACHHALL  -  Eier: der Nesthof, das Ausbrüten und das Schlüpfen
// Ein Ei ist das Einzige auf der Welt, das noch nichts vergessen hat. Es summt schon, bevor es einen Namen hat.
// Karten: js/05k_nesthof.js. Stand: SP.eier = { korb, lager, paar, raus, … }, siehe stand(). Eier liegen nie in SP.team, sie nehmen dort nur Platz weg (teamPlatz).
// Ein Ei: { k: das fertige Kleine auf Level 1, s: gelaufene Schritte, soll, warm: so viele Schritte zählen noch doppelt, vier: Auswahl beim Lauschen, tipp, von: Eltern, art }
// Reihenfolge: Stand, Regeln, Schritte, Stimme, Eierbilder, Hofbilder, Hof, Fenster, Schlüpfen, Leute und Ereignisse, Aufgabe, Karte.
// Nach außen geht nur `eier`. js/06b_menue.js fragt damit nach den Eiern in den freien Plätzen des Teams.
// ===================================================================
let eier = null;
{
  // ---------- Stand: fehlt er im Spielstand, entsteht er beim ersten Lesen ----------
  const stand = () => { if (!SP) return { korb: [], lager: [], paar: null, raus: {}, zahl: 0 }; const e = SP.eier || (SP.eier = {}); e.korb = e.korb || []; e.lager = e.lager || []; e.raus = e.raus || {}; e.zahl = e.zahl || 0; if (e.paar === undefined) e.paar = null; return e; };
  const korb = () => SP && SP.eier && SP.eier.korb || [], HOECHSTENS = 3, PLAETZE = 6, da = (n) => !!(SP && SP.flags[n]);
  { const alt = teamPlatz; teamPlatz = function () { return alt() - korb().length; }; }
  // Wer auf Hennas Hof läuft, wird im Rasthaus mitgeheilt wie das Gehege
  { const alt = heileTeam; heileTeam = function () { const p = SP.eier && SP.eier.paar; if (!p) return alt(); const G = SP.gehege; SP.gehege = G.concat(p.a, p.b); try { alt(); } finally { SP.gehege = G; } }; }
  const passtInKorb = () => korb().length < HOECHSTENS && SP.team.length < teamPlatz();

  // ---------- Regeln: wer zusammenpasst und was herauskommt ----------
  const EINZEL = ['e', 'g', 'y'], beide = (p) => wesenName(p.a) === wesenName(p.b) ? 'Die beiden ' + wesenName(p.a) : wesenName(p.a) + ' und ' + wesenName(p.b);
  // Kommt Teil K dazu, gibt es unter manchen ersten Stufen noch eine kleinere. KUEKEN = { bisherige erste Stufe: Vorstufe }, mit Namen oder Nummern
  const alsNr = (v) => typeof v === 'number' ? v : /^\d+$/.test(v) ? +v : wesenNr(v);
  function unterste(nr) { const e = WESEN[nr].erste || nr, T = typeof KUEKEN !== 'undefined' && KUEKEN; if (T) for (const q in T) if (alsNr(q) === e) return alsNr(T[q]) || e; return e; }
  // Eine Vorstufe gehört zur Familie ihrer großen Geschwister, auch wenn sie in WESEN für sich steht
  const familie = (nr) => { const T = typeof KUEKEN !== 'undefined' && KUEKEN; if (T) for (const q in T) if (alsNr(T[q]) === nr) return alsNr(q); return WESEN[nr].erste || nr; }, typen = (nr) => [WESEN[nr].t1, WESEN[nr].t2].filter(Boolean);
  // Aus welchen Ländern eine Familie stammt: aus dem hohen Gras der Karten
  let HEIMAT = null; const heimat = (nr) => { if (!HEIMAT) { HEIMAT = {}; for (const id in KARTEN) { const k = KARTEN[id]; for (const a of (k.wesen || { arten: [] }).arten) { const w = wesenNr(a[0]); if (!w) continue; const f = familie(w); (HEIMAT[f] = HEIMAT[f] || new Set()).add(k.region || 'gruen'); } } } return HEIMAT[familie(nr)] || new Set(); };
  const fremd = (a, b) => { const A = heimat(a), B = heimat(b); return A.size > 0 && B.size > 0 && ![...A].some(r => B.has(r)); };
  // 0 = passt nicht, sonst 1 bis 3. grund sagt, woran es liegt
  function passung(a, b) {
    if (a === b) return { n: 0, grund: 'selbst' }; const A = WESEN[a.nr], B = WESEN[b.nr]; if (EINZEL.includes(A.tier) || EINZEL.includes(B.tier)) return { n: 0, grund: 'einzel' };
    if (a.geschl && a.geschl === b.geschl) return { n: 0, grund: 'gleich' }; const typ = typen(a.nr).some(t => typen(b.nr).includes(t)), bau = A.arche === B.arche; if (!typ && !bau) return { n: 0, grund: 'fremd' };
    return { n: familie(a.nr) === familie(b.nr) ? 3 : typ && bau ? 2 : 1, typ, bau };
  }
  const NEST_SCHRITTE = [0, 600, 400, 250], VERTRAGEN = ['', 'Sie dulden sich.', 'Sie verstehen sich.', 'Wie verabredet.'];
  const mutterVon = (a, b) => a.geschl === 2 ? a : b.geschl === 2 ? b : !a.geschl ? a : !b.geschl ? b : a;
  const BRUT = { c: 450, m: 750, s: 900, r: 1300 }, brutzeit = (nr) => BRUT[WESEN[nr].tier] || 900;
  const attackenVon = (k) => [...new Set(k.att.map(a => a.id).concat(k.kennt || []))].filter(id => ATTACKEN[id]);
  function erbAttacken(nr, eltern) {                  // was ein Elternteil kann, das Kleine noch nicht hat und was zu ihm passt
    const w = WESEN[nr], schon = lernliste(w).filter(e => e[0] <= 1).map(e => e[1]), reihe = new Set(); for (const v of WESEN) if (v && familie(v.nr) === familie(nr)) for (const e of lernliste(v)) reihe.add(e[1]);
    return [...new Set(eltern.flatMap(attackenVon))].filter(id => !schon.includes(id) && (reihe.has(id) || typen(nr).includes(ATTACKEN[id].typ)) && (ATTACKEN[id].staerke || 0) <= 95);
  }
  function glanzVon(a, b) { const n = (a.glanz ? 1 : 0) + (b.glanz ? 1 : 0), f = fremd(a.nr, b.nr); return n > 1 ? 512 : n && f ? 640 : n || f ? 1024 : 4096; }
  function vierFuer(nr, dazu) {                       // die Auswahl beim Lauschen: dieses und drei andere, deren Stimme anders klingt
    const L = [nr], geht = (q) => q && !L.includes(q) && L.every(o => anders(o, q) > 5); for (const q of dazu || []) if (L.length < 3 && geht(q)) L.push(q);
    const alle = WESEN.filter(w => w && w.k === 0 && !EINZEL.includes(w.tier) && unterste(w.nr) === w.nr).map(w => w.nr), bekannt = alle.filter(q => SP.gesehen[q]), farbig = (T) => T.filter(q => WESEN[q].t1 === WESEN[nr].t1);
    for (const topf of [farbig(bekannt), farbig(alle)]) for (let v = 0; v < 40 && topf.length && !L.some(q => q !== nr && WESEN[q].t1 === WESEN[nr].t1); v++) { const q = topf[zufall(topf.length)]; if (geht(q)) L.push(q); }      // eines hat denselben Typ, sonst verriete die Schale alles
    for (const topf of [bekannt.length > 8 ? bekannt : alle, alle]) for (let v = 0; v < 80 && L.length < 4; v++) { const q = topf[zufall(topf.length)]; if (geht(q)) L.push(q); }
    for (let i = L.length - 1; i > 0; i--) { const j = zufall(i + 1); [L[i], L[j]] = [L[j], L[i]]; } return L;
  }
  function neuesEi(nr, o) { o = o || {}; const k = neueKreatur(nr, 1); k.vertraut = 120; k.geschluepft = 1; return { k, s: 0, soll: o.soll || brutzeit(nr), warm: 0, vier: vierFuer(nr, o.dazu), tipp: 0, von: o.von || null, art: o.art || 'nest' }; }
  function legeEi(a, b) {
    const M = mutterVon(a, b), V = M === a ? b : a, nr = unterste(M.nr), e = neuesEi(nr, { von: [M.nr, V.nr], dazu: [unterste(V.nr)] }), k = e.k;
    const plaetze = [0, 1, 2, 3, 4, 5]; for (let i = 0; i < 3; i++) { const q = plaetze.splice(zufall(plaetze.length), 1)[0]; k.anl[q] = (zufall(2) ? a : b).anl[q]; }
    if (Math.random() < 0.35) k.gem = (zufall(2) ? a : b).gem; if (Math.random() < 1 / glanzVon(a, b)) k.glanz = true;
    const E = erbAttacken(nr, [a, b]); if (E.length) { const id = E[zufall(E.length)]; if (k.att.length > 3) k.att.length = 3; k.att.push({ id, e: ATTACKEN[id].einsaetze }); e.erbe = id; }
    k.kp = maxKP(k); return e;
  }

  // ---------- Schritte: wärmer wird ein Ei nur vom Getragenwerden. Echte Zeit zählt nicht ----------
  const GRENZE = [0, 0.25, 0.6, 0.9], ZUSTAND = ['still', 'warm', 'wackelt', 'klopft'], stufeVon = (e) => { const q = e.s / e.soll; return q >= GRENZE[3] ? 3 : q >= GRENZE[2] ? 2 : q >= GRENZE[1] ? 1 : 0; };
  // Was ein Ei warm hält: so viele Schritte zählen danach doppelt
  const WARM = { koch_eintopf: 300, koch_brumm: 200, koch_fisch: 200, koch_suppe: 150, koch_pfanne: 150, koch_weck: 150, koch_minztee: 100, koch_gaehn: 100, ernte_tomate: 50 };
  const warmDa = () => Object.keys(WARM).filter(id => ITEMS[id] && SP.beutel[id]), glutDabei = () => SP.team.find(k => k.kp > 0 && typen(k.nr).includes('glut'));
  const SATZ = [
    ['Das Ei liegt im Korb und tut nichts. Das macht es gut.', 'Eben hat es gesummt. Oder du.', 'Das Ei schläft. Man hört es an der Pause.'],
    ['Im Ei dreht sich jemand auf die andere Seite.', 'Beim Laufen summt es. Beim Stehen seufzt es.', 'Das Ei ist auf einer Seite wärmer. Da liegt der Bauch.'],
    ['Im Korb schubst jemand. Er ist allein darin.', 'Das Ei hat geniest. Von innen klingt das wie ein Knopf.', 'Es wackelt im Takt deiner Schritte. Fast.'],
    ['Zweimal kurz, einmal ungeduldig.', 'Es klopft. Du sagst „herein“. Es überlegt.', 'Jetzt klopft es an der anderen Seite. Es sucht die Tür.']];
  const WECHSEL = ['', 'Das Ei ist warm geworden.', 'Das Ei hat gewackelt.', 'Es klopft. Von innen.'];
  // In der Schonung schlüpft nichts: Wer sich gerade anschleicht, wird nicht unterbrochen. Das Ei wartet bis zum Torhaus
  function ruhig() { return !sperre && !K && !W.karte.sgArten && !W.wechsel && !UI.length && !W.ritt && !(W.s.geht > 0) && kachel(W.s.x, W.s.y) !== '~'; }
  function einSchritt() {
    const e = SP.eier; if (!e) return; const L = korb(), glut = L.length && glutDabei(); e.gang = (e.gang || 0) + 1;
    for (const q of L) {
      const vor = stufeVon(q), unreif = q.s < q.soll; q.s += 1 + (q.warm > 0 ? 1 : 0) + (glut && e.gang % 2 ? 1 : 0); if (q.warm > 0 && !--q.warm) q.kalt = 1;
      const n = stufeVon(q); if (n > vor) { e.satz = 0; kurzmeldung(L.length > 1 ? WECHSEL[n].replace('Das Ei', 'Ein Ei') : WECHSEL[n]); klopfTon(n); } else if (q.kalt) { q.kalt = 0; kurzmeldung('Das Gericht ist kalt geworden. Das Ei nicht.'); }
      if (unreif && q.s >= q.soll && W.karte.sgArten) kurzmeldung('Hier ist es dem Ei zu still. Es wartet.');
    }
    if (L.length && (e.satz = (e.satz || 0) + 1) > 140 && !zufall(60)) { const n = Math.max(...L.map(stufeVon)); e.satz = 0; kurzmeldung(SATZ[n][zufall(3)]); klopfTon(n); }
    const p = e.paar; if (p && p.ei && W.karte.id !== 'nesthof' && (p.wart = (p.wart || 0) + 1) === 400) kurzmeldung('Noch ein Zettel von Henna: „Es liegt immer noch da.“');      // ein einziges Mal, falls man den ersten verpasst hat
    if (p && !p.ei) { p.s++; if (p.s >= p.soll) { p.ei = legeEi(p.a, p.b); if (W.karte.id === 'nesthof') kurzmeldung('Hinter dir gackert jemand. Es war Henna.'); else kurzmeldung('Ein Zettel von Henna: „Da liegt eins. Ich war es nicht.“'); } }
  }
  const klopfTon = (n) => { if (n === 1) ton(60, 0.5, 'sine', 0.04); else for (let i = 0; i < n; i++) setTimeout(() => ton(n === 3 ? 74 : 55 + i * 2, 0.07, 'triangle', 0.05), i * 130); };
  { const alt = angekommen; angekommen = function () { const e = SP && SP.eier; if (e) einSchritt(); const vor = W; alt(); if (!e || W !== vor || !ruhig() || !SP.team.length) return; const reif = korb().find(q => q.s >= q.soll); if (reif) ereignis(() => schluepfen(reif)); }; }

  // ---------- Stimme: jede Art hat fünf Töne, die nur sie so sagt. Sie kommen aus ihrer Kennzahl, ihrer Größe und ihrem Typ ----------
  const LEITER = [0, 2, 4, 7, 9, 12, 14, 16], KLANG = { glut: 'sawtooth', funke: 'square', erz: 'square', schwarm: 'sawtooth', schall: 'square', fels: 'triangle', kraft: 'sawtooth' }, STIMMEN_NR = {};
  function stimme(nr) {
    if (STIMMEN_NR[nr]) return STIMMEN_NR[nr]; const w = WESEN[nr], r = mulberry((w.fseed ^ (nr * 7919)) >>> 0), gross = Math.max(0, Math.min(1, (w.basis[0] + w.basis[2] - 60) / 120)), grund = Math.round(72 - gross * 17), T = []; let q = Math.floor(r() * 8);
    for (let i = 0; i < 5; i++) { T.push({ t: grund + LEITER[q], h: q, d: [5, 8, 12][Math.floor(r() * 3)] }); let n; do n = Math.floor(r() * 8); while (n === q); q = n; } T.art = KLANG[w.t1] || 'triangle'; return STIMMEN_NR[nr] = T;
  }
  const anders = (a, b) => stimme(a).reduce((s, t, i) => s + Math.abs(t.h - stimme(b)[i].h), 0);
  let laeuft = 0;                                     // nur die letzte Stimme spielt, die davor hört auf
  function sing(nr, o) { o = o || {}; const T = stimme(nr), lauf = ++laeuft, lang = o.dumpf ? 30 : 15; let t = 0; T.slice(0, o.zahl || 5).forEach((n) => { setTimeout(() => { if (lauf === laeuft) ton(o.dumpf ? n.t - 12 : n.t, n.d / (o.dumpf ? 26 : 45), o.dumpf ? 'sine' : T.art, o.dumpf ? 0.09 : T.art === 'triangle' ? 0.08 : 0.035); }, t); t += (n.d * 0.8 + 5) * lang; }); return t; }
  const still = () => { laeuft++; };
  // Die Stimme als Linie: hohe Töne liegen oben und zittern schneller. So lässt sie sich auch ohne Ton vergleichen
  function welle(nr, x, y, w, h, o) {
    const T = stimme(nr), zahl = o.zahl || 5, summe = T.reduce((s, t) => s + t.d + 4, 0); let p = x; ctx.save(); ctx.lineWidth = o.dick || 1; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    T.forEach((t, i) => { const b = (t.d + 4) / summe * w, my = y + h - 2 - t.h / 7 * (h - 4), an = i < zahl; ctx.strokeStyle = an ? o.farbe : o.matt || 'rgba(120,80,50,0.4)'; ctx.setLineDash(an ? [] : [0.6, 2.4]); ctx.beginPath(); if (!an) { ctx.moveTo(p, y + h / 2); ctx.lineTo(p + b, y + h / 2); } else for (let q = 0; q <= b; q += 0.5) { const s = Math.sin(q / b * Math.PI), a = Math.sin((q * (0.7 + t.h * 0.17)) + (o.lauf ? bildNr / 5 : 0)) * s * 1.7; if (q) ctx.lineTo(p + q, my + a); else ctx.moveTo(p + q, my + a); } ctx.stroke(); p += b; }); ctx.restore();
  }

  // ---------- Eierbilder: Schale nach dem ersten Typ, Zeichnung nach dem Typ, Farbe der Zeichnung nach dem zweiten ----------
  const S = Math.sin, A = Math.abs, mischF = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t)), hexF = (c) => '#' + c.map(v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join(''), RAMPEN = {};
  const rampe = (key, c, hell) => RAMPEN[key + hell] || (RAMPEN[key + hell] = (() => { const f = mischF(farbe3(c), [255, 244, 220], hell), d = [38, 22, 34]; return heideRampe(hexF(mischF(f, d, 0.72)), hexF(mischF(f, d, 0.42)), hexF(mischF(f, d, 0.12)), hexF(mischF(f, [255, 250, 236], 0.45)), '#ffffff'); })());
  // a = Winkel um das Ei von links nach rechts, b = von oben (-1) nach unten (1), s = Saat. true heißt: hier liegt Zeichnung
  const wabe = (a, b, n, m) => { const y = b * m, z = Math.floor(y), x = a * n + (z & 1 ? 0.5 : 0); return [x - Math.floor(x) - 0.5, y - z - 0.5, Math.floor(x), z]; };
  const MUSTER = {
    glut: (a, b, s) => b > 0.34 - A(S(a * 3.4 + s)) * 0.62, flut: (a, b, s) => ((b * 2.6 + S(a * 3 + s) * 0.24 + 9) % 1) < 0.42, ranke: (a, b, s) => { const [x, y, i, j] = wabe(a, b, 1.5, 3.2); return x * x * 5 + y * y * 5 + (x * y) * (j & 1 ? 7 : -7) < 0.42; },
    fels: (a, b, s) => { const [x, y, i, j] = wabe(a + S(b * 4 + s) * 0.2, b + S(a * 3) * 0.1, 1.2, 2.4); return Math.max(A(x), A(y)) < 0.34 + hashI(i, j, 3) * 0.12; }, sturm: (a, b, s) => S((b * 1.6 + a * 0.62) * 6 + s) > 0.36, funke: (a, b, s) => { const z = A(((a * 1.4 + 9) % 1) - 0.5) * 0.7; return A(((b * 1.5 + z + 9) % 1) - 0.5) < 0.17; },
    frost: (a, b, s) => { const [x, y] = wabe(a, b, 1.4, 2.6), r = Math.hypot(x, y), w = Math.atan2(y, x); return r < 0.42 && (r < 0.09 || A(S(w * 3)) < 0.3); }, moder: (a, b, s) => { const [x, y, i, j] = wabe(a, b, 1.7, 3), r = Math.hypot(x, y), g = 0.2 + hashI(i, j, 5) * 0.2; return r < g && r > g - 0.13; }, kraft: (a, b, s) => A(a + S(s)) < 0.2 || A(b - 0.12) < 0.14,
    schall: (a, b, s) => { const r = Math.hypot(a - 0.1, (b + 0.05) * 1.3); return S(r * 11 - 1) > 0.1; }, licht: (a, b, s) => { const w = Math.atan2(b + 0.2, a), r = Math.hypot(a, b + 0.2); return r < 0.24 || (r > 0.36 && r < 0.95 && S(w * 8) > 0.35); }, schatten: (a, b, s) => { const [x, y] = wabe(a, b, 1.1, 2.1); return Math.hypot(x, y) < 0.34 && Math.hypot(x - 0.16, y - 0.06) > 0.27; },
    traum: (a, b, s) => { const r = Math.hypot(a, b), w = Math.atan2(b, a); return S(r * 8 - w * 2 + s) > 0.42 && r < 1.15; }, erz: (a, b, s) => { const [x, y] = wabe(a, b, 1.3, 2.4); return A(x) > 0.44 || A(y) > 0.43 || Math.hypot(A(x) - 0.3, A(y) - 0.28) < 0.09; }, schwarm: (a, b, s) => A(((b * 2.2 + 9) % 1) - 0.5) < 0.2 + 0.04 * S(a * 9), schlicht: (a, b, s) => { const [x, y, i, j] = wabe(a, b, 3, 5); return Math.hypot(x, y) < 0.1 + hashI(i, j, s | 0) * 0.32; },
  };
  const RISSE = [[], [[-0.1, -0.34, 0.12, -0.16, -0.04, -0.02, 0.2, 0.1]], [[-0.62, -0.1, -0.38, 0.04, -0.2, -0.12, 0.02, 0.02, 0.2, -0.12, 0.42, 0.02], [0.02, 0.02, 0.1, 0.24, -0.02, 0.4]], [[-0.98, 0.02, -0.66, -0.12, -0.44, 0.06, -0.2, -0.12, 0.02, 0.04, 0.24, -0.14, 0.48, 0.04, 0.7, -0.1, 0.98, 0], [0.02, 0.04, 0.1, 0.28, -0.04, 0.44, 0.06, 0.62], [-0.2, -0.12, -0.12, -0.34, -0.26, -0.5], [0.48, 0.04, 0.42, 0.24, 0.54, 0.4]]];
  // teil: 0 ganz, 1 nur oben (die Kappe), 2 nur unten. Getrennt wird an der langen Bruchlinie
  function maleEi(B, cx, cy, rx, ry, nr, o) {
    o = o || {}; const w = WESEN[nr], P = rampe(w.t1, TYP_RGB[w.t1], 0.5), Q = rampe(w.t2 || w.t1, TYP_RGB[w.t2 || w.t1], w.t2 ? 0.05 : 0), fn = MUSTER[w.t1] || MUSTER.schlicht, s = (w.fseed % 628) / 100, G = rampe('gold', '#f8d860', 0.2), bruch = RISSE[3][0], hoehe = (u) => { for (let i = 0; i + 3 < bruch.length; i += 2) if (u <= bruch[i + 2]) return bruch[i + 1] + (bruch[i + 3] - bruch[i + 1]) * (u - bruch[i]) / (bruch[i + 2] - bruch[i]); return 0; };
    for (let y = -ry; y <= ry; y++) for (let x = -rx * 1.1; x <= rx * 1.1; x++) {
      const v = (y + 0.5) / ry, u = (x + 0.5) / (rx * (0.93 + v * 0.13 - v * v * 0.02)), e = u * u + v * v; if (e >= 1) continue; if (o.teil && (v < hoehe(u)) !== (o.teil === 1)) continue; const z = Math.sqrt(1 - e), a = Math.asin(Math.max(-1, Math.min(1, u / Math.sqrt(1 - v * v)))), an = fn(a, v * (1 + 0.2 * v), s);
      let h = 0.4 + z * 0.26 - u * 0.19 - v * 0.2 + heideFein(x * 1.4 + 60, y * 1.4) * 0.05; const gl = (u + 0.36) * (u + 0.36) * 5 + (v + 0.46) * (v + 0.46) * 9; if (gl < 0.4) h += (0.4 - gl) * 0.62; if (e > 0.86) h -= (e - 0.86) * 0.9; B.p(cx + x, cy + y, an ? (o.glanz ? G : Q) : P, an ? h - 0.07 : h + 0.04);
    }
    for (const L of RISSE[o.riss || 0]) for (let i = 0; i + 3 < L.length; i += 2) { const X = (n) => cx + L[n] * rx * 0.95, Y = (n) => cy + L[n + 1] * ry; B.strich(X(i), Y(i), X(i + 2), Y(i + 2), Math.max(1.2, rx / 18), HP.nacht, 0.16); if (rx > 24) B.strich(X(i) + 1, Y(i) + 2, X(i + 2) + 1, Y(i + 2) + 2, 1, P, 0.95); }
  }
  const eiBild = (nr, gross, o) => { o = o || {}; const [w, h] = gross ? [132, 160] : [38, 46]; return heideBild('ei' + nr + (gross ? 'g' : 'k') + (o.riss || 0) + (o.teil || 0) + (o.glanz ? 'x' : ''), w, h, (B) => { maleEi(B, w / 2, h / 2, w / 2 - 6, h / 2 - 3, nr, o); if (!o.teil) B.rand(0.42); }); };

  // ---------- Hofbilder: alles aus Stroh, Weide und Tuch ----------
  const halme = (B, r, n, fn, P, d) => { for (let i = 0; i < n; i++) { const [x, y, dx, dy, v] = fn(i / n, i); B.zug(x, y, x + dx * 0.5, y + dy * 0.5 - 1, x + dx, y + dy, d || 1.6, P || HP.stroh, v, 0.7); } };
  // Ein Nest von schräg oben: teil 0 ganz, 1 nur der hintere Rand mit Mulde, 2 nur der vordere Rand
  function maleNest(B, r, cx, cy, rx, ry, dick, teil, offen) {
    const ring = (w, q) => [cx + Math.cos(w) * rx * q, cy + S(w) * ry * q], zu = (w) => offen && Math.cos(w) > offen; if (teil !== 2 && !offen) B.kugel(cx, cy, rx * 0.98, ry * 0.98, HP.stroh, { v: 0.24, rau: 0.6 }); if (teil !== 2 && !offen) for (let i = 0; i < rx * 2; i++) { const w = r() * 6.283, q = Math.sqrt(r()) * 0.8, [x, y] = ring(w, q); B.zug(x, y, x + 3, y - 1, x + (r() - 0.5) * 14, y + (r() - 0.5) * 6, 1.4, HP.stroh, 0.34 + q * 0.2 + r() * 0.2, 0.8); }
    const n = Math.round((rx + ry) * dick * 0.36); for (let i = 0; i < n; i++) { const t = i / n, w = teil === 1 ? Math.PI + r() * Math.PI : teil === 2 ? r() * Math.PI : r() * 6.283, vorn = S(w), h = t * dick, l = 0.16 + 9 / rx, q0 = 1 + (r() - 0.5) * 0.16, [x0, y0] = ring(w - l, q0), [x1, y1] = ring(w + l, q0 + (r() - 0.5) * 0.12), [xm, ym] = ring(w, q0 + 0.05 + (r() - 0.5) * 0.06); if ((teil === 2 && (w < 0.06 || w > 3.08)) || zu(w)) continue; B.zug(x0, y0 - h + dick * 0.35, xm, ym - h + dick * 0.35, x1, y1 - h + dick * 0.35, 2.6 + r() * 1.6, r() < 0.3 ? HP.holz : HP.stroh, 0.24 + t * 0.4 + r() * 0.14 - Math.cos(w) * 0.09 + (vorn < 0 ? -0.05 : 0), 1.2); }
    for (let i = 0; i < n * 0.12; i++) { const w = teil === 1 ? Math.PI + r() * Math.PI : teil === 2 ? r() * Math.PI : r() * 6.283, [x, y] = ring(w, 1.04), a = r() * 6.283; if (zu(w)) continue; B.zug(x, y - dick * 0.5, x + Math.cos(a) * 4, y - dick * 0.5 + S(a) * 3, x + Math.cos(a) * 9, y - dick * 0.5 + S(a) * 6, 1.3, HP.stroh, 0.7, 0.7); }
  }
  const ART_EI = ['Zündel', 'Plitsch', 'Knospel', 'Summ', 'Piep', 'Dösel', 'Buddel', 'Tschilp', 'Funzel'], eiIn = (B, x, y, g, n) => maleEi(B, x, y, g * 0.8, g, wesenNr(ART_EI[n % ART_EI.length]) || 1, {});
  const NESTBILD = {
    klein: (v) => heideBild('nest_klein' + v, 58, 44, (B, r) => { maleNest(B, r, 28, 27, 20, 9, 11, 1); [[[20, 23, 7, 0], [35, 24, 6.4, 3], [28, 27, 7.6, 4]], [[28, 25, 9, 5]], [[22, 25, 6, 2], [34, 25, 6, 7]], []][v % 4].forEach(([x, y, g, n]) => eiIn(B, x, y - 2, g, n)); maleNest(B, r, 28, 27, 20, 9, 11, 2); B.rand(0.4); }, [28, 34, 23, 6]),
    paar: (v) => heideBild('nest_paar' + v, 92, 62, (B, r) => { maleNest(B, r, 45, 38, 35, 14, 15, 1); B.kugel(45, 36, 22, 8, HP.tuch, { v: 0.4 }); for (let i = 0; i < 5; i++) B.kugel(30 + i * 7, 38 + (i % 2) * 2, 1.6, 1.4, HP.mohn, { v: 0.5 }); if (v) maleEi(B, 45, 27, 13, 16, v, {}); maleNest(B, r, 45, 38, 35, 14, 15, 2); B.rand(0.4); }, [45, 50, 40, 8]),
    hinten: () => heideBild('nest_hinten', 244, 120, (B, r) => { maleNest(B, r, 120, 104, 98, 62, 32, 1, 0.8); B.rand(0.42); }),
    vorn: () => heideBild('nest_vorn', 244, 110, (B, r) => { maleNest(B, r, 120, 20, 98, 62, 32, 2, 0.8); B.rand(0.42); }),
  };
  // Der Auslauf: Pfosten im Bogen, dazwischen Weidenruten. teil 1 hinten, 2 vorn mit einer Lücke für das Nest
  const zaunBild = (teil) => heideBild('nest_zaun' + teil, 268, 130, (B, r) => {
    const cx = 134, cy = teil === 1 ? 116 : 34, ort = (w, z) => { const c = Math.cos(w), q = S(w); return [cx + Math.sign(c) * Math.pow(A(c), 0.72) * 116, cy + Math.sign(q) * Math.pow(A(q), 0.72) * 80 - z]; }, von = teil === 1 ? Math.PI : 0, N = 22, luecke = (w) => teil === 2 && A(Math.cos(w)) < 0.17;
    for (let i = 0; i <= N; i++) { const w = von + i / N * Math.PI; for (const z of [7, 12, 17]) { if (i === N) break; const w2 = von + (i + 1) / N * Math.PI; if (luecke(w) || luecke(w2)) continue; const [x0, y0] = ort(w, z), [x1, y1] = ort(w2, z), b = ((i + z) & 1 ? 1 : -1) * 2; B.zug(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2 + b, x1, y1, 4, z === 12 ? HP.stroh : HP.holz, 0.5 + z * 0.008 + r() * 0.08); } }
    for (let i = 0; i <= N; i += 2) { const w = von + i / N * Math.PI; if (luecke(w)) continue; const [x, y] = ort(w, 0); B.strich(x, y, x + (i % 4 ? 1 : -1), y - 23, 6, HP.holz, 0.54); B.kugel(x, y - 24, 3.6, 2.6, HP.holz, { v: 0.62 }); if (i % 6 === 2) heideMohnbluete(B, x + 4, y - 18, 3.4, HP.weiss, HP.gold, r); } B.rand(0.4);
  });
  // Hennas Haus: ein umgestülpter Brutkorb mit einer Tür wie ein Ei
  const hausBild = () => heideBild('nest_haus', 250, 214, (B, r) => {
    const cx = 125, unten = 200, oben = 26, breitBei = (y) => { const t = (y - oben) / (unten - oben); return 104 * Math.sqrt(Math.max(0, 1 - (1 - t) ** 2.3)) * (1 - Math.max(0, t - 0.82) * 0.34); };
    for (let y = oben; y < unten + 8; y++) for (let x = 14; x < 236; x++) { const yy = Math.min(unten, y - (1 - ((x - cx) / 104) ** 2) * 7), b = breitBei(yy), a = (x + 0.5 - cx) / b; if (A(a) >= 1 || y > unten + 7 * Math.sqrt(1 - a * a)) continue; const rund = Math.sqrt(1 - a * a), w = Math.asin(a), z = (y - rund * 9) / 17, reihe = Math.floor(z), f = z - reihe, strang = Math.sin(w * 26 + reihe * 1.57 + f * 1.4), v = 0.42 + rund * 0.2 - a * 0.2 - (f < 0.13 ? 0.26 : f > 0.8 ? 0.1 : -0.04) + strang * 0.1 + heideFein(x * 1.2 + reihe * 40, y * 2.4) * 0.22; B.p(x, y, reihe % 5 === 2 ? HP.holz : HP.stroh, reihe % 5 === 2 ? v + 0.06 : v); }
    // Dachrand und Deckelknauf
    for (const [y, b, d] of [[68, 78, 9], [72, 80, 5]]) B.zug(cx - b, y - 4, cx, y + 26, cx + b, y - 4, d, HP.holz, 0.6 - (d < 6 ? 0.2 : 0)); B.kugel(cx, 24, 17, 9, HP.holz, { v: 0.46 }); B.zug(cx - 14, 22, cx, -8, cx + 14, 22, 5, HP.holz, 0.6); for (let i = 0; i < 9; i++) { const a = -1.2 + i * 0.3; B.zug(cx + S(a) * 12, 24, cx + S(a) * 26, 26, cx + S(a) * 34, 36 + r() * 8, 2, HP.stroh, 0.7, 0.8); }
    // Schornstein: ein Eierbecher mit Loch
    B.kasten(186, 34, 20, 40, 6, HP.kalk); B.kasten(182, 28, 28, 9, 4, HP.mohn); B.kugel(196, 29, 9, 3, HP.nacht, { v: 0.2 });
    // Eitür
    B.kugel(cx, 168, 27, 41, HP.kalk, { v: 0.46, ab: 206 }); for (let y = 132; y < 206; y++) for (let x = 98; x < 153; x++) { const v = (y - 170) / 37, u = (x + 0.5 - cx) / (21.5 * (1 + v * 0.14)); if (u * u + v * v >= 1 || y > 203) continue; B.p(x, y, HP.mohn, 0.5 - u * 0.14 - v * 0.06 + heideFein(x >> 1, y * 0.4) * 0.14 - (((x - 98) % 9) < 1 ? 0.16 : 0)); } B.kugel(cx + 13, 174, 2.6, 2.6, HP.gold, { v: 0.6 }); B.kugel(cx, 152, 7, 7, HP.holz, { v: 0.5 }); B.kugel(cx, 152, 5, 5, HP.gelb, { v: 0.62 }); B.strich(cx - 5, 152, cx + 5, 152, 1.4, HP.holz, 0.4); B.strich(cx, 147, cx, 157, 1.4, HP.holz, 0.4);
    // Fenster wie Spiegeleier, darunter Blumen
    for (const x of [66, 184]) { B.kugel(x, 142, 19, 16, HP.weiss, { v: 0.5, rau: 0.4, fransen: 0.5 }); B.kugel(x, 141, 11, 11, HP.holz, { v: 0.4 }); B.kugel(x, 141, 9, 9, HP.gelb, { v: 0.56 }); B.strich(x - 8, 141, x + 8, 141, 1.6, HP.holz, 0.44); B.strich(x, 133, x, 149, 1.6, HP.holz, 0.44); B.kasten(x - 20, 160, 40, 9, 4, HP.holz); for (let i = 0; i < 8; i++) { B.kugel(x - 17 + i * 5, 160 - (i % 2) * 2, 4, 4, HP.laub, { v: 0.44, s: i }); B.kugel(x - 17 + i * 5, 156 - (i % 3), 3, 2.8, [HP.mohn, HP.gelb, HP.weiss][i % 3], { v: 0.52 }); } }
    B.kasten(94, 203, 62, 8, 4, HP.stein); for (const [x, y, n] of [[24, 206, 4], [214, 206, 4]]) for (let i = 0; i < n; i++) B.kugel(x + (i - n / 2) * 8 + 4, y - (i % 2) * 5, 9, 8, HP.weide, { v: 0.38, rau: 0.5, fransen: 0.5, s: i + x }); halme(B, r, 40, (t) => { const x = 30 + r() * 190, y = 90 + r() * 100; return [x, y, (r() - 0.5) * 12, 5 + r() * 5, 0.6 + r() * 0.3]; }); B.rand(0.36);
  }, [125, 202, 108, 10]);
  // Die Leine: ein Tuch je Größe, das letzte wie ein Segel. ph: der Wind
  const TUCH = [[14, 13, 'mohn'], [19, 19, 'weiss'], [25, 27, 'blau'], [33, 40, 'gelb']], leineBild = (ph) => heideBild('nest_leine' + ph, 156, 96, (B) => {
    for (const x of [5, 150]) { B.strich(x, 14, x, 90, 5, HP.holz, 0.55); B.strich(x - 5, 18, x + 5, 18, 3, HP.holz, 0.64); B.kugel(x, 90, 6, 3, HP.stein, { v: 0.5 }); } const seil = (x) => 19 + S((x - 5) / 145 * Math.PI) * 9; for (let x = 5; x < 150; x++) { B.p(x, seil(x), HP.tuch, 0.5); B.p(x, seil(x) + 1, HP.tuch, 0.2); }
    let X = 14; TUCH.forEach(([b, h, P], n) => { for (let x = 0; x < b; x++) { const u = x / b, y0 = seil(X + x), zieh = S(ph * 1.571 + n * 1.3 + u * 4) * 2.6; for (let y = 0; y < h; y++) { const t = y / h, dx = S(ph * 1.571 + n + t * 3.4) * 3 * t; if (y > h - 3 + zieh * 0.6) continue; const falte = S(u * 9 + t * 2 + ph * 1.571) * 0.09, muster = n === 0 ? (x + y) % 6 < 2 : n === 1 ? (y % 8) < 2 : n === 2 ? Math.hypot((x % 9) - 4, (y % 9) - 4) < 2 : ((x / 8 | 0) + (y / 8 | 0)) & 1; B.p(X + x + dx, y0 + y + zieh * t, muster ? (n === 1 ? HP.laub : n === 3 ? HP.glut : HP.weiss) : HP[P], 0.62 + falte - t * 0.08); } } for (const q of [2, b - 3]) B.kasten(X + q - 1, seil(X + q) - 3, 3, 7, 1, HP.holz); X += b + 9; }); B.rand(0.4); }, [78, 91, 76, 4]);
  const bankBild = () => heideBild('nest_bank', 80, 58, (B, r) => { for (const x of [12, 66]) { B.strich(x, 34, x, 54, 5, HP.holz, 0.44); B.strich(x, 10, x, 34, 5, HP.holz, 0.55); } for (let i = 0; i < 3; i++) B.zug(5, 13 + i * 7, 39, 11 + i * 7 + (i ? 1 : 0), 73, 13 + i * 7, 5, HP.holz, 0.66 - i * 0.05); B.zug(3, 36, 39, 39, 75, 36, 9, HP.holz, 0.68); B.zug(3, 42, 39, 45, 75, 42, 3, HP.holz, 0.36); for (let j = 0; j < 9; j++) for (let i = 0; i < 26; i++) B.p(42 + i, 31 + j, ((i / 5 | 0) + (j / 4 | 0)) & 1 ? HP.mohn : HP.tuch, 0.6 - j * 0.01); B.kugel(17, 28, 7, 8.6, HP.weiss, { v: 0.5 }); B.zug(9, 31, 17, 38, 25, 31, 3, HP.stroh, 0.6); B.rand(0.38); }, [39, 53, 36, 4]);
  const trogBild = () => heideBild('nest_trog', 46, 30, (B) => { B.kugel(22, 17, 20, 9, HP.holz, { v: 0.42 }); B.kugel(22, 14, 16, 5.6, HP.wasser, { v: 0.5 }); B.zug(10, 13, 18, 10, 28, 12, 1.4, HP.wasser, 0.95); B.rand(0.4); }, [22, 24, 19, 4]);
  const korbBild = () => heideBild('nest_eierkorb', 44, 48, (B, r) => { B.zug(8, 26, 22, -8, 36, 26, 3.4, HP.holz, 0.6); [[14, 21, 6.6, 1], [23, 19, 7, 4], [31, 22, 6.4, 8]].forEach(([x, y, g, n]) => eiIn(B, x, y, g, n)); for (let y = 24; y < 42; y++) for (let x = 5; x < 40; x++) { const u = (x - 22) / (17 - (y - 24) * 0.2); if (A(u) < 1) B.p(x, y, HP.stroh, 0.56 - u * 0.14 + (((x >> 2) + (y >> 2)) & 1 ? 0.12 : -0.1) + heideFein(x, y) * 0.1); } B.zug(4, 25, 22, 29, 40, 25, 4, HP.holz, 0.66); B.rand(0.4); }, [22, 41, 17, 4]);

  // ---------- Der Hof: ein uraltes Nest im Korn. Boden, Geflecht und alles, was darin steht ----------
  const MITTE = [14.5 * 32, 11 * 32], RADIEN = [12.5 * 32, 9.5 * 32], imRing = (x, y) => { const q = Math.hypot((x - MITTE[0]) / RADIEN[0], (y - MITTE[1]) / RADIEN[1]); return q; };
  const LUFT = () => stoff('nest_luft', () => { const c = document.createElement('canvas'); c.width = c.height = 1; return c; });      // über dem Geflecht wächst nichts
  function hofBoden(X, k) {
    heideBoden(X, k, { wiese: HP.trift, weg: HP.sand, wand: HP.erde, fein: (x, y, art, t) => { const q = imRing(x, y), str = heideGrob(x * 1.3 + 30, y * 1.3) + heideFein(x * 2, y) * 0.3; if (q > 0.86 && art !== 'weg') return [HP.stroh, 0.34 + str * 0.3 + (0.95 - q) * 0.6]; if (art === 'wiese' && str > 0.13) return [HP.stroh, 0.6 + str * 0.24]; return art === 'wiese' ? t + 0.05 : t + 0.02; } });
    heideStreu(X, k, [[HEIDE_KLEIN.tuff(HP.gerste, 'nh'), '.', 0.3], [HEIDE_KLEIN.blumen(HP.weiss, HP.gold, 'nh'), '.*', 0.24], [HEIDE_KLEIN.blumen(HP.gelb, HP.glut, 'nh2'), '*', 1], [HEIDE_KLEIN.blumen(HP.mohn, HP.nacht, 'nh3'), '*', 1], [HEIDE_KLEIN.aehren, '.=', 0.3], [HEIDE_KLEIN.tuff(HP.stroh, 'nhs'), '.', 0.45]], 31);
    { const B = heideBlatt(232, 170), r = mulberry(5); B.kugel(116, 84, 98, 64, HP.stroh, { v: 0.36, rau: 0.5 }); halme(B, r, 420, (t) => { const w = r() * 6.283, q = Math.sqrt(r()) * 0.94; return [116 + Math.cos(w) * 94 * q, 82 + S(w) * 60 * q, (r() - 0.5) * 18, (r() - 0.5) * 8, 0.36 + t * 0.3 + (1 - q) * 0.1]; }); X.drawImage(B.bild(), 240 - 116, 500 - 84); }
    // Das Geflecht: Äste und Halme laufen in Bögen um den Hof. Links bleibt eine Lücke für den Weg
    const w = k.w * 32, h = k.h * 32, B = heideBlatt(w, h), r = mulberry(77), torOben = 11 * 32 - 14, torUnten = 12 * 32 + 14; const punkt = (a, q, z) => [MITTE[0] + Math.cos(a) * RADIEN[0] * q, MITTE[1] + S(a) * RADIEN[1] * q - z];
    for (let i = 0; i < 1500; i++) { const t = i / 1500, a = r() * 6.283, l = 0.09 + r() * 0.13, u = r() * 2 - 1, hoch = (1 - u * u) * 18 * (0.4 + t * 0.6), q = 1.02 + u * 0.09, [x0, y0] = punkt(a - l, q + (r() - 0.5) * 0.05, hoch), [xm, ym] = punkt(a, q * 1.012, hoch), [x1, y1] = punkt(a + l, q + (r() - 0.5) * 0.05, hoch); if (Math.min(x0, x1, xm) < 150 && Math.max(y0, y1, ym) > torOben && Math.min(y0, y1, ym) < torUnten) continue; const ast = r() < 0.34; B.zug(x0, y0, xm, ym, x1, y1, ast ? 6 + r() * 5 : 2.4 + r() * 2.4, ast ? HP.holz : r() < 0.16 ? HP.weide : HP.stroh, 0.2 + t * 0.34 + (1 - A(u)) * 0.12 + r() * 0.12 - Math.cos(a) * 0.05 + (S(a) > 0 ? -u * 0.1 : u * 0.08), 1.4); }
    for (const [y, v] of [[torOben - 6, 1], [torUnten + 4, 2]]) { for (let i = 0; i < 5; i++) B.zug(40 + i * 3, y + 8 - i * 3, 62, y - 8, 86 - i * 3, y + 6 - i * 3, 7, HP.holz, 0.36 + i * 0.07); B.kugel(63, y - 6, 11, 9, HP.stroh, { v: 0.48, rau: 0.5, fransen: 0.4 }); }
    for (let i = 0; i < 40; i++) { const a = r() * 6.283, [x, y] = punkt(a, 1.0 + (r() - 0.5) * 0.12, 12); if (x < 120 && y > torOben - 10 && y < torUnten + 10) continue; if (i % 5 === 0) heideMohnbluete(B, x, y, 4, [HP.mohn, HP.gelb, HP.weiss][i % 3], HP.gold, r); else B.kugel(x, y, 4 + r() * 4, 3 + r() * 3, HP.weide, { v: 0.42, rau: 0.4, s: i }); }
    const c = B.bild(), im = document.createElement('canvas'); im.width = w; im.height = h; X.save(); X.globalAlpha = 0.3; X.fillStyle = '#2c1a16'; X.lineWidth = 58; X.strokeStyle = '#2c1a16'; X.beginPath(); X.ellipse(MITTE[0] + 4, MITTE[1] + 12, RADIEN[0] * 1.02, RADIEN[1] * 1.02, 0, Math.PI + 0.17, Math.PI * 3 - 0.17); X.stroke(); X.restore(); X.drawImage(c, 0, 0);
  }
  HEIDE_LAND.nesthof = {
    rand: (x, y, t, a, b) => { const q = imRing(a * 32 + 16, b * 32 + 16); return q < 1.17 ? LUFT() : (b === 12 || b === 13) && a < 3 ? heideGerste(a) : q < 1.36 && b < 10 ? null : heideKornwand(Math.floor(hashI(x, y, 5) * 9)); }, hoch: (s) => heideGerste(s % 6), boden: hofBoden,
    dinge(k, t) {
      t.dinge = t.dinge.filter(d => !d.nest && !(d.extra && !d.b)); const setz = (b, mx, unten, tief, mehr) => t.dinge.push({ ...mehr, nest: 1, extra: true, b, x: Math.round(mx - b.width / 2), t: unten - b.height, y: unten + (tief || 0) });
      { const hx = 13 * 32 + 18 - 125, hy = 6 * 32 + 6 - 214, F = []; for (const [x, y, q] of [[66, 141, 6], [184, 141, 6], [125, 152, 3]]) for (const [a, b] of [[-q - 1, -q - 1], [1, -q - 1], [-q - 1, 1], [1, 1]]) F.push([x + a, y + b, q, q]); setz(hausBild(), 13 * 32 + 18, 6 * 32 + 6, -14, { fenster: F, licht: [[hx + 66, hy + 141, 1], [hx + 184, hy + 141, 1], [hx + 125, hy + 158, 1]] }); } setz(bankBild(), 8 * 32, 7 * 32 + 2); setz(NESTBILD.hinten(), 242, 516, -70); setz(NESTBILD.vorn(), 242, 590, -6); setz(zaunBild(1), 608, 398, -88); setz(zaunBild(2), 608, 480, -6);
      [[4, 8, 0], [12, 17, 1], [10, 18, 2], [16, 18, 3], [19, 18, 0]].forEach(([x, y, v]) => setz(NESTBILD.klein(v), x * 32 + 16, y * 32 + 32)); setz(trogBild(), 21 * 32 + 6, 11 * 32 - 4);
    },
  };
  { const alt = HEIDE_LAND.lerchenweg.rand; HEIDE_LAND.lerchenweg.rand = function (x, y, t, a, b) { return a > 27 && (b === 22 || b === 23) ? heideGerste(a % 6) : alt(x, y, t, a, b); }; }      // vor dem Tor zum Hof steht das Korn niedrig, sonst sähe man den Weg nicht

  // ---------- Hennas Stube: rund geflochten wie von innen in einem Korb ----------
  HEIDE_RAUM.nesthof_stube = function () {
    const B = heideBlatt(480, 320), r = mulberry(9), cx = 240, cy = 174, inn = (x, y) => Math.pow(A((x - cx) / 190), 2.5) + Math.pow(A((y - cy) / 94), 2.5);
    for (let y = 0; y < 320; y++) for (let x = 0; x < 480; x++) {
      const q = inn(x, y), oben = y < cy ? inn(x, y + 62) : 9; if (q < 1) { const d = Math.hypot((x - cx) / 1.5, y - cy), a = Math.atan2(y - cy, (x - cx) / 1.5), ring = Math.floor(d / 7), f = d / 7 - ring, teppich = d < 62; B.p(x, y, teppich ? [HP.mohn, HP.tuch, HP.stroh, HP.blau][ring % 4] : HP.holz, teppich ? 0.52 + S(a * (14 + ring * 6)) * 0.09 - (f < 0.16 ? 0.2 : 0) + heideFein(x, y) * 0.12 : heideDielen(x, y, HP.holz, 6)[1] + 0.08 - Math.max(0, q - 0.8) * 0.8); continue; }
      const u = (x - cx) / 240, z = (y - u * u * 26 + 40) / 13, reihe = Math.floor(z), f = z - reihe, strang = S(x * 0.24 + reihe * 2.1 + f * 1.3), wand = y < cy ? Math.max(0, Math.min(1, (1.9 - oben) / 0.9)) : 0, licht = Math.max(0, 1 - Math.hypot(x - cx, (y - 60) * 1.4) / 300) * 0.16; let v = 0.22 + wand * 0.19 + licht + strang * 0.06 - (f < 0.14 ? 0.18 : 0) + heideFein(x * 1.2, y * 2.4) * 0.14 - A(u) * 0.08; if (y > cy) v = 0.24 + strang * 0.05 - (f < 0.14 ? 0.12 : 0) + (q < 1.13 ? 0.24 : q < 1.17 ? 0.05 : 0) + heideFein(x * 1.2, y * 2.4) * 0.1; B.p(x, y, reihe % 6 === 3 ? HP.holz : HP.stroh, v);
    }
    for (let x = 48; x < 432; x++) { const h = Math.pow(1 - Math.pow(A((x - cx) / 190), 2.5), 0.4) * 94, y = cy - h; for (let i = 0; i < 7; i++) B.p(x, y - i, HP.holz, 0.52 - i * 0.03); for (let i = 0; i < 6; i++) B.dunkel(x, y + 1 + i, 0.72 + i * 0.045); }
    // Fenster links und rechts, davor Licht auf dem Boden
    for (const x of [72, 408]) { B.kugel(x, 58, 25, 27, HP.weiss, { v: 0.5, rau: 0.3 }); B.kugel(x, 57, 18, 20, HP.holz, { v: 0.4 }); for (let j = -17; j < 18; j++) for (let i = -15; i < 16; i++) if ((i / 15) ** 2 + (j / 17) ** 2 < 1) B.p(x + i, 57 + j, j < 5 ? HP.wind : HP.korn, j < 5 ? 0.86 - j * 0.004 : 0.7 + heideFein(x + i, j) * 0.2); B.strich(x, 41, x, 74, 2, HP.holz, 0.5); B.strich(x - 15, 58, x + 15, 58, 2, HP.holz, 0.5); }
    // Schalenbord: zwei geflochtene Borde mit Mulden
    for (const y of [30, 58]) { for (let j = 0; j < 7; j++) B.dunkel(240, y, 1); B.kasten(154, y, 172, 7, 3, HP.holz); for (let i = 0; i < 6; i++) for (let a = 0; a < 26; a++) B.dunkel(158 + i * 29 + a, y + 8 + (a % 2), 0.72); for (let i = 0; i < 7; i++) B.strich(156 + i * 28, y + 7, 156 + i * 28, y + 12, 3, HP.holz, 0.4); }
    // Ofen: ein großes Ei aus Kacheln
    B.kasten(108, 4, 15, 40, 3, HP.eisen); for (let j = -42; j < 42; j++) for (let i = -30; i < 31; i++) { const v = j / 42, u = i / (27 * (1 + v * 0.13)); if (u * u + v * v >= 1) continue; const k = (i + 60 + ((j + 90) / 11 & 1) * 6) % 12 < 1 || (j + 90) % 11 < 1; B.p(116 + i, 66 + j, HP.wasser, 0.56 - u * 0.2 - v * 0.14 - (k ? 0.2 : 0)); } B.kugel(116, 80, 13, 12, HP.eisen, { v: 0.4 }); B.kugel(116, 81, 10, 9, HP.glut, { v: 0.6, rau: 0.6 }); B.kugel(116, 84, 5, 4, HP.gelb, { v: 0.8 }); B.kasten(92, 104, 48, 7, 3, HP.stein); B.kugel(116, 23, 13, 6, HP.kupfer, { v: 0.5 }); B.zug(128, 22, 134, 20, 137, 14, 4, HP.kupfer, 0.56);
    for (let j = 0; j < 34; j++) for (let i = -40; i < 40; i++) { const d = Math.hypot(i / 40, j / 34); if (d < 1 && inn(116 + i, 112 + j) < 1) { const q = ((112 + j) * 480 + 116 + i) * 4, a = Math.ceil((1 - d) * 5 + (((i & 1) + (j & 1) * 2) % 3 - 1) * 0.4) * 0.075; B.d[q] += (255 - B.d[q]) * a; B.d[q + 1] += (170 - B.d[q + 1]) * a; B.d[q + 2] += (70 - B.d[q + 2]) * a; } }      // der Schein des Ofens läuft in Stufen aus
    // Lesepult mit Buch
    B.strich(352, 78, 352, 110, 8, HP.holz, 0.46); B.kugel(352, 111, 16, 5, HP.holz, { v: 0.44 }); B.kasten(326, 60, 52, 24, 4, HP.holz); B.kasten(330, 56, 22, 22, 3, HP.weiss); B.kasten(353, 56, 22, 22, 3, HP.weiss); B.strich(352, 57, 352, 78, 1.6, HP.holz, 0.3); B.zug(364, 56, 366, 74, 364, 86, 3, HP.mohn, 0.55);
    // Teppich vor der Tür, Kissennest am Rand
    for (let j = 0; j < 30; j++) for (let i = 0; i < 60; i++) if (j > 1 || i % 4 < 2) B.p(210 + i, 258 + j, (i / 6 | 0) & 1 ? HP.mohn : HP.tuch, 0.56 - j * 0.004 + heideFein(i, j) * 0.1); for (let j = 0; j < 32; j++) for (let i = 0; i < 64; i++) if (j > 26) B.dunkel(208 + i, 258 + j, 0.8);
    return B.bild();
  };
  const TISCH = () => heideBild('nest_tisch', 80, 74, (B, r) => { B.strich(18, 40, 14, 66, 6, HP.holz, 0.4); B.strich(60, 40, 64, 66, 6, HP.holz, 0.4); B.kugel(39, 36, 37, 17, HP.holz, { v: 0.42 }); B.kugel(39, 32, 36, 15, HP.holz, { v: 0.6 }); B.kugel(39, 31, 24, 10, HP.tuch, { v: 0.62 }); B.kugel(26, 24, 7, 8, HP.kalk, { v: 0.54 }); B.zug(18, 22, 15, 26, 19, 29, 2, HP.kalk, 0.5); eiIn(B, 45, 24, 9, 1); B.kugel(45, 32, 8, 4, HP.mohn, { v: 0.5 }); B.zug(54, 36, 60, 34, 66, 36, 2, HP.eisen, 0.7); B.rand(0.4); }, [39, 67, 34, 5]);

  // ---------- Was sich bewegt: Wäsche, Paar, Eier im Nest ----------
  const LAUF = { p: null, L: [] };
  function paarStellen() { const p = stand().paar; if (!p) { LAUF.p = null; LAUF.L = []; return; } if (LAUF.p === p) return; LAUF.p = p; LAUF.L = [p.a, p.b].map((k, i) => { const c = document.createElement('canvas'); c.width = 110; c.height = 110; return { k, c, px: (17 + i * 2.6) * 16, py: (11 + i) * 16, zx: 0, zy: 0, ruhe: 40 + i * 50, weg: 0, dir: i ? 2 : 3, bild: -1 }; }); }
  function paarLaeuft(g, i) {                          // sie schlendern, treffen sich, stehen herum. Liegt ein Ei da, bleiben sie in seiner Nähe
    if (g.bild === bildNr) return; g.bild = bildNr; const geht = g.ruhe <= 0; if (!geht) { if (!--g.ruhe) { const o = LAUF.L[1 - i], ei = LAUF.p && LAUF.p.ei, h = zufall(10); g.zx = ei ? (17.2 + i * 2.2) * 16 : h < 4 ? o.px + (g.px < o.px ? -26 : 26) : (16.2 + Math.random() * 4.6) * 16; g.zy = ei ? 12.7 * 16 : h < 4 ? o.py : (10.2 + Math.random() * 2.7) * 16; g.zx = Math.max(16.2 * 16, Math.min(20.8 * 16, g.zx)); g.zy = Math.max(10.1 * 16, Math.min(12.9 * 16, g.zy)); } }
    else { const dx = g.zx - g.px, dy = g.zy - g.py, d = Math.hypot(dx, dy), v = 0.34; if (d < 1) g.ruhe = 60 + zufall(200); else { g.px += dx / d * v; g.py += dy / d * v; g.weg += v; g.dir = A(dx) > A(dy) ? (dx < 0 ? 2 : 3) : dy < 0 ? 1 : 0; } }
    const X = g.c.getContext('2d'); X.clearRect(0, 0, 110, 110); maleGang(X, 55, 92, { nr: g.k.nr, glanz: g.k.glanz, dir: g.ruhe > 0 && LAUF.p.ei ? 0 : g.dir, weg: g.weg * 1.6, geht: g.ruhe <= 0, ruhe: 0, froh: g.froh > 0 && g.froh-- });
  }
  const winde = () => leineBild([0, 1, 2, 3, 2, 1][Math.floor(bildNr / 13) % 6]);
  { const alt = betreten; betreten = function (id, k) {
    alt(id, k); if (KARTEN[id] !== k) return; if (id === 'nesthof') {
      paarStellen(); W.dinge = (W.dinge || []).concat([{ x: -1, y: -1, px: 6.5 * 16, py: 9 * 16, hoch: 0, male: () => stadtBild('huehner', 1, Math.floor(bildNr / 22) % 4) }, { x: -1, y: -1, px: 19.5 * 16, py: 5 * 16, hoch: 0, male: winde }, { x: -1, y: -1, px: 18.5 * 16, py: 14 * 16, tief: -8, male: () => { const p = stand().paar; return NESTBILD.paar(p && p.ei ? p.ei.k.nr : 0); } }, ...[0, 1].map(i => ({ x: -1, y: -1, get px() { const g = LAUF.L[i]; return g ? g.px : 0; }, get py() { const g = LAUF.L[i]; return g ? g.py : 0; }, hoch: -14, tief: 2, male() { const g = LAUF.L[i]; if (!g) return null; paarLaeuft(g, i); return g.c; } }))]);
    }
    if (id === 'nesthof_stube') W.dinge = (W.dinge || []).concat([{ x: -1, y: -1, px: 11.5 * 16, py: 5 * 16, hoch: -2, bild: TISCH() }, { x: -1, y: -1, px: 2 * 16, py: 5 * 16, hoch: 0, bild: korbBild() }, ...zuletztRaus(12).map((nr, i) => ({ x: -1, y: -1, px: (170 + (i % 6) * 28.4 - 16) / 2, py: 16, flach: 1, hoch: i < 6 ? 33 : 5, bild: schalenBild(nr) }))]);
  }; }
  // Eine leere Schale: unten die Hälfte, oben nichts mehr drin
  const schalenBild = (nr) => heideBild('nest_schale' + nr, 26, 24, (B) => { B.kugel(13, 13, 8.6, 3, HP.nacht, { v: 0.3 }); maleEi(B, 13, 9, 9, 12.4, nr, { teil: 2 }); B.rand(0.4); });
  const zuletztRaus = (n) => { const e = stand(); return (e.folge || []).slice().reverse().filter((q, i, L) => L.indexOf(q) === i).slice(0, n); };

  // ---------- Fenster: Wer passt zu wem ----------
  const herz = (x, y, voll) => { ctx.fillStyle = voll ? '#d8485c' : 'rgba(112,70,40,0.3)'; ctx.fillRect(x, y + 0.5, 2, 2); ctx.fillRect(x + 2.5, y + 0.5, 2, 2); ctx.fillRect(x, y + 1.5, 4.5, 1.5); ctx.fillRect(x + 1, y + 3, 2.5, 1); ctx.fillRect(x + 1.75, y + 4, 1, 0.8); };
  const GRUND = { selbst: 'Das ist es selbst. Allein reicht nicht.', einzel: 'Davon gibt es nur eins. Es wäre seine eigene Tante.', gleich: 'Zweimal dasselbe Geschlecht. Sie mögen sich, aber hier geht es um Eier.', fremd: 'Anderer Typ, anderer Bau. Sie würden sich siezen.' }, WEIL = (p) => p.n === 3 ? 'Dieselbe Familie.' : p.n === 2 ? 'Gleicher Typ, gleicher Bau.' : p.typ ? 'Der Typ passt.' : 'Der Bau passt.';
  function hofWahl(zu) {                                // zu: die erste Wahl steht schon, jetzt fehlt die zweite
    const alle = SP.team.map(k => [k, 1]).concat(SP.gehege.slice().reverse().map(k => [k, 0])).filter(([k]) => k !== zu), wert = ([k]) => zu ? passung(zu, k).n : EINZEL.includes(WESEN[k.nr].tier) ? 0 : 1; const L = zu ? alle.map((e, i) => [e, i, wert(e)]).sort((a, b) => b[2] - a[2] || a[1] - b[1]).map(e => e[0]) : alle; let i = 0; const PASST = new Map(), passtZu = (k) => { if (!PASST.has(k)) PASST.set(k, alle.filter(([o]) => passung(k, o).n).length); const z = PASST.get(k); return z ? ' Passt zu ' + (z === 1 ? 'einer Kreatur' : z + ' Kreaturen') + ' von dir.' : ' Hier passt noch niemand dazu.'; }; const n = L.length, titel = zu ? 'Wer passt zu ' + passend(wesenName(zu), 60, 8) + '?' : 'Wer kommt auf den Hof?';
    const nimm = (f) => { if (wert(L[i])) { klick(); f.fertig(L[i][0]); } else ton(44, 0.12, 'square', 0.04); };
    return fenster({
      merk: 'hofwahl', zeiger() { return i; },
      zeichne() {
        const ab = Math.floor(i / 20) * 20; mb(holzGrund(4), 0, 0); mt(titel, 8, 3, { fett: true }); mb(pergament(302, 280, 93), 4, 17); mb(pergament(156, 280, 94), 158, 17); if (n > 20) tx('Seite ' + (ab / 20 + 1) + ' von ' + Math.ceil(n / 20), 80, 146, { a: 'center', g: 6, c: TINTE2 });
        for (let q = 0; q < 20 && ab + q < n; q++) { const [k, t] = L[ab + q], p = wert(L[ab + q]), x = 8 + (q % 5) * 28.6, y = 21 + Math.floor(q / 5) * 31; ctx.fillStyle = p ? 'rgba(255,252,236,0.8)' : 'rgba(150,120,90,0.16)'; ctx.fillRect(x, y, 27.5, 30); ctx.strokeStyle = 'rgba(112,70,40,0.45)'; ctx.lineWidth = 0.5; ctx.strokeRect(x + 0.25, y + 0.25, 27, 29.5); ctx.save(); ctx.beginPath(); ctx.rect(x + 0.5, y + 0.5, 26.5, 23.5); ctx.clip(); ctx.globalAlpha = p ? 1 : 0.35; miniMitte(k.nr, x + 13.7, y + 23.5, k.glanz); ctx.restore(); ctx.globalAlpha = 1; if (zu) for (let h = 0; h < 3; h++) { if (p) herz(x + 5.4 + h * 6, y + 24.5, h < p); } else tx('Lv ' + k.lv, x + 13.7, y + 22.5, { a: 'center', g: 5.5, c: '#a8402e' }); if (t) tx('Team', x + 1.5, y, { g: 5, c: TINTE2 }); if (ab + q === i) goldRahmen(x - 1, y - 1, 29.5, 32); }
        const [k, t] = L[i], w = WESEN[k.nr]; mb(typBuehne(w.t1, 132, 88), 164, 23); grossMitte(k.nr, 197, 64, 40, k.glanz); goldRahmen(163, 22, 68, 46); tx(passend(wesenName(k), 66, 8), 164, 70, { fett: true, c: TINTE }); tx('Lv ' + k.lv + (k.geschl === 1 ? ' ♂' : k.geschl === 2 ? ' ♀' : ''), 164, 81, { g: 7, c: TINTE2 }); mb(typMuenze(w.t1), 210, 80); if (w.t2) mb(typMuenze(w.t2), 220, 80); strich(164, 93, 66);
        const p = zu ? passung(zu, k) : null, text = !p ? (wert(L[i]) ? (t ? 'Läuft gerade mit dir.' : 'Ruht im Gehege.') + (k.geschl ? '' : ' Weder ♂ noch ♀.') + passtZu(k) : GRUND.einzel) : p.n ? VERTRAGEN[p.n] + ' ' + WEIL(p) : GRUND[p.grund]; if (p && p.n) for (let h = 0; h < 3; h++) { ctx.save(); ctx.translate(182 + h * 11, 97); ctx.scale(2, 2); herz(0, 0, h < p.n); ctx.restore(); } umbruch(text, 67, 7).slice(0, 5).forEach((z, q) => tx(z, 164, (p && p.n ? 109 : 97) + q * 8.6, { g: 7, c: TINTE })); if (wert(L[i])) tx('A: ' + (zu ? 'diese beiden' : 'auswählen'), 164, 147, { g: 6, c: '#b0402e' });
      },
      tipp(px, py) { if (px >= 158) return py > 17 ? nimm(this) : undefined; if (py > 144 && n > 20) { i = (Math.floor(i / 20) + 1) * 20 >= n ? 0 : (Math.floor(i / 20) + 1) * 20; return klick(); } const s = Math.floor((px - 8) / 28.6), z = Math.floor((py - 21) / 31), q = Math.floor(i / 20) * 20 + z * 5 + s; if (s < 0 || s > 4 || z < 0 || z > 3 || q >= n) return; if (q === i) return nimm(this); i = q; ton(76, 0.03, 'square', 0.03); },
      taste(k) { if (k === 'b') return this.fertig(null); if (k === 'a') return nimm(this); const alt = i; if (k === 'left') i = (i + n - 1) % n; else if (k === 'right') i = (i + 1) % n; else if (k === 'up') i = Math.max(0, i - 5); else if (k === 'down') i = Math.min(n - 1, i + 5); if (alt !== i) ton(76, 0.03, 'square', 0.03); },
    });
  }

  // ---------- Fenster: Lauschen. Das Ei klingt dumpf und langsam, die vier daneben klingen klar ----------
  const hoerbar = (e) => [3, 4, 5, 5][stufeVon(e)], wackel = (e) => { const n = stufeVon(e), t = bildNr % [400, 240, 110, 64][n]; return n && t < 24 ? S(t / 24 * Math.PI * 4) * n * 0.028 * (1 - t / 24) : 0; };
  const eiMalen = (e, cx, unten, k, o) => { const b = eiBild(e.k.nr, true, Object.assign({ riss: stufeVon(e) === 3 ? 1 : 0, glanz: e.k.glanz }, o)); ctx.save(); ctx.translate(cx, unten); ctx.rotate(wackel(e)); ctx.drawImage(b, -b.width / 4 * k, -b.height / 2 * k, b.width / 2 * k, b.height / 2 * k); ctx.restore(); };
  const heisst = (nr) => SP.gesehen[nr] ? WESEN[nr].name : '???';
  function lauschen(e) {
    let i = e.tipp ? e.vier.indexOf(e.tipp) : 0, an = -1, bis = 0; const X = (n) => 88 + (n % 2) * 75, Y = (n) => 18 + Math.floor(n / 2) * 71, spiel = (n) => { const ms = n < 4 ? sing(e.vier[n]) : sing(e.k.nr, { dumpf: 1, zahl: hoerbar(e) }); an = n; bis = bildNr + ms / 16.7 + 10; };
    return fenster({
      merk: 'lauschen', zeiger() { return i; },
      zeichne() {
        if (an < 0) { an = 9; spiel(4); } if (bildNr > bis) an = 9; mb(holzGrund(3), 0, 0); mt('Wer summt da?', 8, 3, { fett: true }); mt(e.tipp ? 'Du bleibst dabei.' : i < 4 && !(an === 4) ? 'A: Das ist es!' : 'Welche Stimme passt?', 235, 4, { a: 'right', g: 7, c: '#d8bc94' }); mb(pergament(158, 280, 61), 4, 17);
        ctx.fillStyle = 'rgba(120,80,40,0.2)'; ctx.beginPath(); ctx.ellipse(43, 91, 25, 5, 0, 0, 7); ctx.fill(); eiMalen(e, 43, 93, 0.84); ctx.fillStyle = i === 4 ? 'rgba(216,150,60,0.4)' : 'rgba(150,100,50,0.13)'; ctx.fillRect(9, 98, 69, 29); welle(e.k.nr, 13, 100, 61, 25, { farbe: '#8a4a2a', dick: 1.7, zahl: hoerbar(e), lauf: an === 4 }); tx('Noch mal hören', 43.5, 131, { a: 'center', g: 7, fett: i === 4, c: i === 4 ? '#a8402e' : TINTE }); tx(hoerbar(e) < 5 ? 'Warm hört man mehr.' : 'Jetzt ist es deutlich.', 43.5, 142, { a: 'center', g: 6, c: TINTE2 }); if (i === 4) goldRahmen(7, 96, 73, 47);
        e.vier.forEach((nr, n) => { const x = X(n), y = Y(n); mb(pergament(146, 136, 70 + n), x, y); if (e.tipp === nr) { ctx.fillStyle = 'rgba(216,150,60,0.32)'; ctx.fillRect(x + 3, y + 3, 67, 62); } umrissMitte(nr, x + 36.5, y + 41 - (an === n ? A(S(bildNr / 7)) * 2 : 0), 36); tx(passend(heisst(nr), 66, 7), x + 36.5, y + 42, { a: 'center', g: 7, fett: n === i, c: TINTE }); welle(nr, x + 8, y + 51, 57, 14, { farbe: n === i ? '#a8402e' : '#7a5a40', lauf: an === n }); if (e.tipp === nr) tx('dein Tipp', x + 69, y + 1.5, { a: 'right', g: 5.5, c: '#a8402e' }); if (n === i) goldRahmen(x - 1, y - 1, 75, 70); });
      },
      tipp(px, py) { if (py < 16) { still(); klick(); return this.fertig(); } if (px < 84) { i = 4; return spiel(4); } for (let n = 0; n < 4; n++) if (px >= X(n) && px < X(n) + 74 && py >= Y(n) && py < Y(n) + 70) { if (n === i && !e.tipp && an !== 4) return raten(this); if (n === i && e.tipp === nrVon(n) && an !== 4) { still(); klick(); return this.fertig(); } i = n; return spiel(n); } },
      taste(k) { if (k === 'b') { still(); return this.fertig(); } if (k === 'a') { if (i === 4) return spiel(i); if (e.tipp) { still(); klick(); return this.fertig(); } return raten(this); } const alt = i; if (k === 'left') i = i === 4 ? 4 : i % 2 ? i - 1 : 4; else if (k === 'right') i = i === 4 ? 0 : i | 1; else if (k === 'up') i = i > 3 ? 4 : i >= 2 ? i - 2 : i; else if (k === 'down') i = i > 3 ? 4 : i < 2 ? i + 2 : i; if (i !== alt) spiel(i); },
    });
    function nrVon(n) { return e.vier[n]; }
    function raten(f) { const nr = e.vier[i], n = i; (async () => { if (await frage((SP.gesehen[nr] ? 'Tippst du auf ' + WESEN[nr].name + '?' : 'Tippst du auf dieses hier?') + ' Dabei bleibt es bis zum Schlüpfen.')) { e.tipp = nr; ton(79, 0.2, 'triangle', 0.06); } i = n; })(); }
  }
  const UMRISS = {}; function umrissMitte(nr, cx, unten, hoch) { const b = wesenBild(nr, 'f', false), a = ausschnitt(b), c = UMRISS[nr] || (UMRISS[nr] = kampfMaske(b, '#5c4232')), k = Math.min(1, hoch * 2 / a.h, 128 / a.w); ctx.drawImage(c, a.x, a.y, a.w, a.h, cx - a.w / 4 * k, unten - a.h / 2 * k, a.w / 2 * k, a.h / 2 * k); }

  // ---------- Fenster: ein Ei ansehen ----------
  const ZUSTAND_SATZ = ['Es liegt da und denkt nach. Vielleicht auch nicht.', 'Es ist warm, und wenn du es ans Ohr hältst, ist jemand zu Hause.', 'Es wackelt. Nicht vor Kälte, eher vor Ungeduld.', 'Es klopft von innen. Zu spät, um es sich anders zu überlegen.'], HERKUNFT = { henna: 'Aus Ilvas Korb, von unter dem Tuch.', bo: 'Aus Bos Rucksack. Es hat ihn gedrückt.' };
  const wartet = (e) => e.s >= e.soll && !!W.karte.sgArten;
  const nochEtwa = (e) => { if (wartet(e)) return 'Hier ist es ihm zu still. Es wartet bis zum Torhaus.'; let n = 0; const g = glutDabei() ? 0.5 : 0; for (let r = e.soll - e.s, w = e.warm; r > 0; n++) r -= 1 + (w-- > 0 ? 1 : 0) + g;      // was wirklich noch zu gehen ist, Gericht und Glutkreatur eingerechnet
    return n < 25 ? 'Gleich.' : 'Noch etwa ' + (n < 100 ? Math.ceil(n / 25) * 25 : Math.ceil(n / 50) * 50) + ' Schritte.'; };
  function ansehen(e) {
    return fenster({
      merk: 'eisehen', zeichne() {
        const n = stufeVon(e), g = glutDabei(); mb(holzGrund(3), 0, 0); mt('Ein Ei', 8, 3, { fett: true }); mb(pergament(180, 280, 62), 4, 17); mb(pergament(278, 280, 63), 97, 17); ctx.fillStyle = 'rgba(120,80,40,0.2)'; ctx.beginPath(); ctx.ellipse(49, 114, 30, 6, 0, 0, 7); ctx.fill(); eiMalen(e, 49, 117, 1); tx(ZUSTAND[n], 49, 125, { a: 'center', g: 8, fett: true, c: TINTE }); for (let q = 0; q < 4; q++) { ctx.fillStyle = q <= n ? '#d8743a' : 'rgba(112,70,40,0.25)'; ctx.beginPath(); ctx.ellipse(34 + q * 10, 142, 3, 3.8, 0, 0, 7); ctx.fill(); }
        let y = 24; const Z = (t, o) => { for (const z of umbruch(t, 122, (o || {}).g || 7)) { tx(z, 105, y, Object.assign({ g: 7, c: TINTE }, o)); y += 9.4; } y += 3; }; Z(ZUSTAND_SATZ[n]); strich(105, y - 1, 122); y += 3; Z(nochEtwa(e), { fett: true }); if (!wartet(e)) Z(e.warm > 0 ? 'Das Gericht hält noch ' + e.warm + ' Schritte warm.' : 'Etwas Warmes daneben, und es geht schneller.', { c: TINTE2 }); if (g) Z(passend(wesenName(g), 50, 7) + ' wärmt mit. Jeder zweite Schritt zählt doppelt.', { c: '#a8402e' }); strich(105, y - 1, 122); y += 3; Z(e.von && e.von[0] === e.von[1] ? 'Beide Eltern sind ' + WESEN[e.von[0]].name + '.' : e.von ? 'Aus dem Nest von ' + WESEN[e.von[0]].name + ' und ' + WESEN[e.von[1]].name + '.' : HERKUNFT[e.art] || 'Aus einem Nest auf dem Hof.', { c: TINTE2 }); if (y < 138) Z(e.tipp ? 'Dein Tipp: ' + (SP.gesehen[e.tipp] ? WESEN[e.tipp].name : 'das ohne Namen') + '.' : 'Du hast noch nicht geraten.', { c: TINTE2 });
      }, tipp() { klick(); this.fertig(); }, taste(k) { if (k === 'a' || k === 'b') { klick(); this.fertig(); } },
    });
  }
  // So sieht ein Ei auf einem freien Platz im Team aus
  function maleTafel(n, x, y, an) { const e = korb()[n], q = stufeVon(e), b = eiBild(e.k.nr, false, { glanz: e.k.glanz, riss: q === 3 ? 1 : 0 }); mb(pergament(228, 90, 40 + n), x, y); mb(NESTBILD.klein(3), x + 8, y + 20); ctx.save(); ctx.translate(x + 22, y + 37); ctx.rotate(wackel(e) * 1.6); ctx.drawImage(b, -b.width * 0.36, -b.height * 0.72, b.width * 0.72, b.height * 0.72); ctx.restore(); tx('Ei', x + 47, y + 3, { fett: true, c: TINTE }); tx(ZUSTAND[q], x + 47, y + 14, { g: 7, c: TINTE2 }); for (let i = 0; i < 4; i++) { ctx.fillStyle = i <= q ? '#d8743a' : 'rgba(112,70,40,0.25)'; ctx.beginPath(); ctx.ellipse(x + 50 + i * 8, y + 29, 2.4, 3, 0, 0, 7); ctx.fill(); } if (e.warm > 0) tx('warm', x + 109, y + 14, { a: 'right', g: 6, c: '#a8402e' }); tx(e.tipp ? 'geraten' : '', x + 47, y + 34, { g: 6, c: TINTE2 }); if (an) goldRahmen(x - 1, y - 1, 116, 47); }
  const maleKlein = (n, cx, unten) => { const e = korb()[n], b = eiBild(e.k.nr, false, { glanz: e.k.glanz }); ctx.save(); ctx.translate(cx, unten); ctx.rotate(wackel(e)); ctx.drawImage(b, -b.width * 0.3, -b.height * 0.6, b.width * 0.6, b.height * 0.6); ctx.restore(); };
  async function menue(n, male) {
    for (let j = 0; ;) {
      const e = korb()[n]; if (!e) return; const sage = (t) => mitKulisse(male, () => sag(t)); j = await mitKulisse(male, () => wahl(['Lauschen', 'Ansehen', 'Warm halten', 'Ins Nest zurück', 'Zurück'], { x: 60, y: 40, w: 120, zh: 14, start: j }));
      if (j === 0) await lauschen(e); else if (j === 1) await ansehen(e); else if (j === 2) await waermen(e, male); else if (j === 3) { if (await mitKulisse(male, () => frage('Das Ei an Henna zurückgeben? Bei ihr wird es nicht wärmer, aber auch nicht kälter.'))) { const S0 = stand(); S0.lager.push(S0.korb.splice(n, 1)[0]); await sage(W.karte.id.startsWith('nesthof') ? 'Du legst es Henna ins Stroh. Sie deckt es zu und schaut dabei weg.' : 'Du hängst den Korb an den nächsten Wegweiser. Henna findet ihn. Sie findet immer alles, was Eier hat.'); return; } } else return;
    }
  }
  async function waermen(e, male) {
    const sage = (t) => mitKulisse(male, () => sag(t)), L = warmDa(); if (e.warm > 0) return sage('Das letzte Gericht hält noch ' + e.warm + ' Schritte. Zu heiß mag es niemand.'); if (!L.length) return sage('Du hast nichts Warmes dabei. Ein Gluttopf hält am längsten, eine Glubeere tut es zur Not.');
    const i = await mitKulisse(male, () => wahl(L.map(id => ({ text: ITEMS[id].name, rechts: WARM[id] + ' Schritte' })).concat('Doch nichts'), { x: 40, y: 30, w: 160, zh: 13, sicht: 6 })); if (i < 0 || i >= L.length) return; const id = L[i]; gib(id, -1); e.warm = WARM[id]; ton(60, 0.4, 'triangle', 0.06); ton(67, 0.5, 'sine', 0.06); await sage(ITEMS[id].name + ' kommt neben das Ei, gut eingewickelt. Die nächsten ' + WARM[id] + ' Schritte zählen doppelt.');
  }

  // ---------- Fenster: die Schalenwand ----------
  function schalenWand() {
    const e = stand(), L = Object.keys(e.raus).map(Number).sort((a, b) => a - b), n = L.length; let s = 0; const S1 = Math.max(1, Math.ceil(n / 15)); return fenster({
      merk: 'schalen', zeiger() { return s; }, zeichne() {
        mb(holzGrund(3), 0, 0); mt('Hier geschlüpft', 8, 3, { fett: true }); mt(e.zahl + (e.zahl === 1 ? ' Ei, ' : ' Eier, ') + n + (n === 1 ? ' Art' : ' Arten'), 235, 4, { a: 'right', g: 7, c: '#d8bc94' }); mb(pergament(464, 280, 64), 4, 17); if (!n) umbruch('Noch liegt hier nichts. Henna hat trotzdem schon Mulden in das Bord geschnitzt. Fünfzehn Stück. Sie glaubt an dich.', 170, 8).forEach((z, q) => tx(z, 120, 60 + q * 12, { a: 'center', c: TINTE2 }));
        L.slice(s * 15, s * 15 + 15).forEach((nr, q) => { const x = 10 + (q % 5) * 44.6, y = 21 + Math.floor(q / 5) * 41, b = schalenBild(nr); ctx.fillStyle = 'rgba(255,252,236,0.6)'; ctx.fillRect(x, y, 42, 39); mb(b, x + 27.5, y + 18.5); miniMitte(nr, x + 17, y + 29, false); tx(passend(WESEN[nr].name, 40, 6), x + 21, y + 30.5, { a: 'center', g: 6, c: TINTE }); if (e.raus[nr] > 1) tx('x' + e.raus[nr], x + 40, y + 1, { a: 'right', g: 6, c: '#a8402e' }); }); if (S1 > 1) tx('Seite ' + (s + 1) + ' von ' + S1, 120, 146, { a: 'center', g: 6, c: TINTE2 });
      }, tipp() { if (s + 1 < S1) { s++; return klick(); } klick(); this.fertig(); }, taste(k) { if (k === 'right' || k === 'down') s = Math.min(S1 - 1, s + 1); else if (k === 'left' || k === 'up') s = Math.max(0, s - 1); else if (k === 'a' || k === 'b') { klick(); this.fertig(); } },
    });
  }

  // ---------- Schlüpfen: Wackeln, Risse, Licht, dann schaut jemand heraus ----------
  // Ganz kleine Arten sind neben ihrem eigenen Ei kaum zu sehen. Beim Schlüpfen kommt man ihnen doppelt so nah
  const jungGross = (a) => a.h <= 64 && a.w <= 90 ? 2 : 1;
  function schluepfBild(e) {
    const k = e.k, w = WESEN[k.nr], N = wesenBild(k.nr, 'f', k.glanz), farbe = TYP_RGB[w.t1], farbe2 = TYP_RGB[w.t2 || w.t1], musik = liedId, AUF = 268, ENDE = 520, cx = 120, bod = 94; let t = 0; lied(null); still();
    const splitter = Array.from({ length: 26 }, (_, i) => ({ a: -Math.PI * (0.08 + 0.84 * ((i * 0.618) % 1)), v: 1 + (i % 5) * 0.34, g: 1.2 + (i % 3) * 0.7, c: i % 3 ? farbe : i % 2 ? farbe2 : '#fff6e0' })), STOSS = [30, 74, 112, 146, 176, 200, 220, 236, 248, 258], RISS = (q) => q < 112 ? 0 : q < 176 ? 1 : q < 236 ? 2 : 3;
    const schein = (r, s) => { const g = ctx.createRadialGradient(cx, 62, 2, cx, 62, r); g.addColorStop(0, '#fff0c0'); g.addColorStop(0.4, farbe); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalAlpha = s; ctx.fillStyle = g; ctx.fillRect(0, 0, 240, 116); ctx.globalAlpha = 1; };
    const ei = (dreh, dy, o, dx) => { const b = eiBild(k.nr, true, Object.assign({ glanz: k.glanz }, o)); ctx.save(); ctx.translate(cx + (dx || 0), bod + dy); ctx.rotate(dreh); ctx.drawImage(b, -33, -80, 66, 80); ctx.restore(); };
    return fenster({
      merk: 'schluepfen', zeichne() {
        t++; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 240, 116); ctx.clip(); const G = ctx.createLinearGradient(0, 0, 0, 116); G.addColorStop(0, '#2c1c2c'); G.addColorStop(1, '#6a4028'); ctx.fillStyle = G; ctx.fillRect(0, 0, 240, 116); for (let i = 0; i < 60; i++) { ctx.fillStyle = ['#c89a4a', '#a8763a', '#e4c070'][i % 3]; ctx.save(); ctx.translate(120 + (hashI(i, 1, 3) - 0.5) * 190, 98 + hashI(i, 2, 3) * 14); ctx.rotate((hashI(i, 3, 3) - 0.5) * 1.6); ctx.fillRect(-9, -0.6, 18, 1.2); ctx.restore(); }
        const st = STOSS.filter(q => q <= t).pop(), q0 = st === undefined ? 99 : t - st, wild = 0.05 + t / AUF * 0.09;
        if (t < AUF) { schein(44 + t * 0.14 + S(t / 11) * 3, 0.16 + t / AUF * 0.5); if (STOSS.includes(t)) { ton(50 + STOSS.indexOf(t) * 1.6, 0.09, 'triangle', 0.09); if (t === 112 || t === 176 || t === 236) { ton(90, 0.05, 'square', 0.04); ton(83, 0.07, 'square', 0.03); } } ctx.fillStyle = 'rgba(20,8,10,0.4)'; ctx.beginPath(); ctx.ellipse(cx, bod - 1, 27, 5, 0, 0, 7); ctx.fill(); ei(q0 < 22 ? S(q0 * 0.86) * wild * (1 - q0 / 22) : 0, q0 < 8 ? -S(q0 / 8 * Math.PI) * 2.4 : 0, { riss: RISS(t) }); if (t > 176) { ctx.globalAlpha = Math.min(0.75, (t - 176) / 100); ctx.fillStyle = '#fffbe0'; for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.44 + S(t / 30 + i) * 0.05; ctx.beginPath(); ctx.moveTo(cx, 58); ctx.lineTo(cx + Math.cos(a - 0.03) * 130, 58 + S(a - 0.03) * 130); ctx.lineTo(cx + Math.cos(a + 0.03) * 130, 58 + S(a + 0.03) * 130); ctx.fill(); } ctx.globalAlpha = 1; } if (t > AUF - 10) { ctx.globalAlpha = (t - AUF + 10) / 10; ctx.fillStyle = '#fffdf2'; ctx.fillRect(0, 0, 240, 116); ctx.globalAlpha = 1; } }
        else {
          const q = t - AUF; if (!q) { ton(84, 0.5, 'sine', 0.07); ton(48, 0.4, 'triangle', 0.08); } if (q === 44) { STIMMEN_NR[k.nr] = null; sing(k.nr); } const F = { 128: [60, 67], 138: [64, 72], 148: [67, 76], 162: [72, 79, 84] }[q]; if (F) for (const m of F) ton(m, q === 162 ? 0.9 : 0.2, 'square', 0.03); schein(100, 0.7);
          ctx.globalAlpha = 0.2; ctx.fillStyle = '#fff2c0'; for (let i = 0; i < 12; i++) { const a = q / 130 + i * Math.PI / 6; ctx.beginPath(); ctx.moveTo(cx, 60); ctx.lineTo(cx + Math.cos(a - 0.07) * 160, 60 + S(a - 0.07) * 160); ctx.lineTo(cx + Math.cos(a + 0.07) * 160, 60 + S(a + 0.07) * 160); ctx.fill(); } ctx.globalAlpha = 1;
          // Erst schaut es über den Rand der Schale, dann springt es heraus. Die Schale bleibt so lange fest und kippt danach weg
          const a0 = ausschnitt(N), gr = jungGross(a0), sprung = Math.max(0, Math.min(1, (q - 74) / 24)), draussen = q >= 86, sch = Math.min(1, 104 / (a0.w * gr), 118 / (a0.h * gr)), kl = gr * (sch + (1 - sch) * sprung), wx = a0.w / 2 * kl, wy = a0.h / 2 * kl, sanft = (v) => v * v * (3 - 2 * v), schau = sanft(Math.max(0, Math.min(1, (q - 16) / 20))), innen = 55 + wy * (1 - schau * 0.56) - (q > 40 && q < 74 ? A(S((q - 40) / 11)) * 2 : 0), unten = innen + (bod - 2 - innen) * sprung - S(sprung * Math.PI) * 17 - (q > 100 && q < 122 ? S((q - 100) / 22 * Math.PI) * 6 : 0), bild2 = (b) => ctx.drawImage(b, a0.x, a0.y, a0.w, a0.h, cx - wx / 2, unten - wy, wx, wy);
          const klein = () => { bild2(N); if (q < 40) { ctx.globalAlpha = 1 - q / 40; bild2(kampfMaske(N, '#fffbe8')); ctx.globalAlpha = 1; } }, weg = Math.max(0, q - 84); ctx.fillStyle = 'rgba(20,8,10,0.4)'; ctx.beginPath(); ctx.ellipse(cx, bod - 1, 27, 5, 0, 0, 7); ctx.fill();
          if (!draussen) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 240, 56); ctx.rect(cx - 27, 56, 54, 26); ctx.clip(); klein(); ctx.restore(); } if (q === 74) ton(72, 0.12, 'triangle', 0.06); if (q === 98) ton(45, 0.12, 'triangle', 0.08);
          if (weg < 56) { ctx.globalAlpha = Math.min(1, (56 - weg) / 26); ei((q > 40 && q < 74 ? S(q / 3.5) * 0.03 : 0) - weg * 0.022, 0, { teil: 2, riss: 0 }, -Math.min(46, weg * 1.5)); ctx.globalAlpha = 1; } if (q < 80) { ctx.globalAlpha = Math.max(0, Math.min(1, (80 - q) / 30)); ei(q * 0.034, -q * 1.5 + q * q * 0.017, { teil: 1, riss: 0 }, q * 0.9); ctx.globalAlpha = 1; } if (draussen) klein();
          for (const s of splitter) { const r = q * s.v * 1.3; ctx.globalAlpha = Math.max(0, 1 - q / 90); ctx.fillStyle = s.c; ctx.fillRect(cx + Math.cos(s.a) * r, 56 + S(s.a) * r + q * q * 0.018, s.g, s.g); } ctx.globalAlpha = 1; if (k.glanz && q > 50) for (let i = 0; i < 6; i++) { const a = q / 20 + i, g = 1.6 + S(q / 6 + i) * 1.4; ctx.fillStyle = '#fff6b0'; ctx.fillRect(cx + Math.cos(a) * 34 - g / 2, 62 + S(a * 1.3) * 26, g, 0.7); ctx.fillRect(cx + Math.cos(a) * 34 - 0.35, 62 + S(a * 1.3) * 26 - g / 2, 0.7, g); }
          if (q < 14) { ctx.globalAlpha = 1 - q / 14; ctx.fillStyle = '#fffdf2'; ctx.fillRect(0, 0, 240, 116); ctx.globalAlpha = 1; } if (q > 118) { const b = breite(w.name, 12) + 26, v = Math.min(1, (q - 118) / 10); ctx.fillStyle = 'rgba(20,16,36,0.82)'; ctx.fillRect(cx - b / 2 * v, 97, b * v, 17); ctx.fillStyle = farbe; ctx.fillRect(cx - b / 2 * v, 97, b * v, 1); ctx.fillRect(cx - b / 2 * v, 113, b * v, 1); if (v === 1) tx(w.name, cx, 100, { g: 12, a: 'center', fett: true, c: '#fff6e0' }); }
        }
        ctx.restore(); kasten(0, 116, 240, 44); tx(t < AUF ? (t < 112 ? 'Es klopft.' : t < 236 ? 'Es knackt.' : 'Zurücktreten. Oder näher kommen.') : t < AUF + 44 ? 'Oh.' : 'Es summt. Genau so klang es die ganze Zeit.', 9, 124, { c: '#3a2618' }); if (t > ENDE) { lied(musik); this.fertig(); }
      },
      tipp() { this.taste('a'); }, taste(q) { if ((q === 'a' || q === 'b') && t > AUF + 150) { lied(musik); this.fertig(); } },
    });
  }
  async function schluepfen(e) {
    const S0 = stand(), n = S0.korb.indexOf(e), k = e.k, nr = k.nr, neu = !SP.gebunden[nr]; if (n < 0) return; W.meldung = null; await sag(e.art === 'henna' ? 'Du bleibst stehen. Das Ei auch. Nur innen läuft jemand weiter.' : 'Aus dem Korb kommt ein Klopfen, das nicht mehr aufhört.'); await schluepfBild(e);
    S0.korb.splice(n, 1); k.kp = maxKP(k); SP.team.push(k); SP.gesehen[nr] = 1; SP.gebunden[nr] = 1; S0.raus[nr] = (S0.raus[nr] || 0) + 1; S0.zahl++; S0.folge = (S0.folge || []).concat(nr).slice(-60);
    const zeig = () => { mb(typBuehne(WESEN[nr].t1, 480, 232), 0, 0); schattenOval(120, 92, 26, 3.6); const b = wesenBild(nr, 'f', k.glanz), a = ausschnitt(b), g = jungGross(a); if (g < 2) grossMitte(nr, 120, 93, 80, k.glanz); else ctx.drawImage(b, a.x, a.y, a.w, a.h, 120 - a.w / 2, 93 - a.h, a.w, a.h); }, sage = (t) => mitKulisse(zeig, () => sag(t)); await sage(WESEN[nr].name + ' ist geschlüpft!' + (k.glanz ? ' Und es glänzt, als hätte es jemand poliert.' : '')); if (e.tipp === nr) { k.vertraut = Math.min(255, k.vertraut + 25); ton(76, 0.2, 'triangle', 0.07); ton(83, 0.3, 'triangle', 0.07); await sage('Du hattest recht. Es sieht dich an, als hätte es das auch so verabredet.'); } else if (e.tipp) await sage('Getippt hattest du auf ' + WESEN[e.tipp].name + '. ' + WESEN[nr].name + ' nimmt es dir nicht übel. Es kennt dich ja erst seit eben.');
    if (e.erbe) await sage('Es kann schon „' + ATTACKEN[e.erbe].name + '“. Das hat ihm niemand gezeigt. Jedenfalls nicht hier draußen.'); if (neu) { ton(79, 0.2, 'square', 0.05); await sage(WESEN[nr].name + ' steht jetzt in deiner Chronik.'); }
    if (await mitKulisse(zeig, () => frage('Magst du ' + WESEN[nr].name + ' gleich einen eigenen Namen geben?', undefined, 1))) await mitKulisse(zeig, () => umbenennen(k)); if (typeof speichern === 'function') speichern();      // Der Zeiger steht auf Nein: Wer A weiterdrückt, tauft niemanden aus Versehen
  }

  // ---------- Henna, die von nichts weiß ----------
  const STARTER = ['Zündel', 'Plitsch', 'Knospel'], BO_NIMMT = { Knospel: 'Zündel', Zündel: 'Plitsch', Plitsch: 'Knospel' }, meins = () => STARTER.includes(SP.flags.starter) ? SP.flags.starter : 'Zündel', bosKorb = () => BO_NIMMT[meins()], restKorb = () => STARTER.find(n => n !== meins() && n !== bosKorb());
  const H = (t) => rede(t, 'Henna'), D = (t) => rede(t, 'Dotti'), VOLL = 'Dein Team ist voll. Ein Ei braucht so viel Platz wie eine Kreatur. Es wartet bei Henna im Stroh.', VOLLER_KORB = 'Drei Eier trägst du schon. Mehr ist kein Tragen mehr, das ist Jonglieren. Es wartet bei Henna im Stroh.';
  // Legt das Ei ab, bevor ein Satz erscheint. Die Flagge zum Geschenk steht darum immer direkt davor: Wird mitten im Gespräch gespeichert und neu geladen, ist nie nur eines von beiden da
  async function nimmEi(e) { const S0 = stand(); if (passtInKorb()) { S0.korb.push(e); for (const t of [60, 67, 72]) { ton(t, 0.3, 'sine', 0.07); await pause(8); } await sag('Du trägst jetzt ein Ei. Du findest es im Menü bei deinem Team.'); return true; } S0.lager.push(e); await sag(korb().length >= HOECHSTENS ? VOLLER_KORB : VOLL); return false; }
  async function holNest() {                            // das fertige Ei im Paarnest
    const p = stand().paar, e = p.ei; p.ei = null; p.s = p.wart = 0; p.zahl = (p.zahl || 0) + 1; await nimmEi(e); if (await frage('Sollen die beiden noch bleiben?')) return H(p.soll < 500 ? 'Dann nehme ich an, es passiert wieder. Woher ich das weiß? Weiß ich nicht.' : 'Gut. Das dauert bei den beiden. Lauf ruhig ein paar Runden.'); return holPaar();
  }
  async function holPaar() {
    const S0 = stand(), p = S0.paar; if (!p) return; S0.paar = null; paarStellen(); const wo = [p.a, p.b].map(k => { if (SP.team.length < teamPlatz()) { SP.team.push(k); return 1; } SP.gehege.push(k); return 0; }); ton(79, 0.2, 'triangle', 0.07);
    await sag(wo[0] && wo[1] ? beide(p) + ' sind wieder in deinem Team.' : wo[0] ? (wesenName(p.a) === wesenName(p.b) ? 'Ein ' + wesenName(p.a) + ' kommt mit dir. Das andere geht ins Gehege.' : wesenName(p.a) + ' kommt mit dir. ' + wesenName(p.b) + ' geht ins Gehege.') : beide(p) + ' gehen ins Gehege.'); if (p.ei) await nimmEi(p.ei);
  }
  const beeren = () => Object.keys(SP.beutel).filter(id => id.startsWith('ernte_') && ITEMS[id] && SP.beutel[id] >= 3).sort((a, b) => SP.beutel[b] - SP.beutel[a]);
  async function gibPaar() {
    if (SP.team.length + SP.gehege.length < 3) return H('Du hast ja kaum selbst wen. Komm wieder, wenn dir zwei nicht fehlen.');
    for (let a = null; ;) {
      a = await hofWahl(null); if (!a) return; const b = await hofWahl(a); if (!b) continue; const p = passung(a, b), bleibt = SP.team.filter(k => k !== a && k !== b);
      if (!bleibt.some(k => k.kp > 0)) { await H('Und wer passt dann auf dich auf? Eine, die noch steht, bleibt bei dir.'); continue; }
      const e = stand(); let preis = null; if (!e.erstes) await H('Beim ersten Mal kostet es nichts. Beim zweiten Mal habe ich mich dran gewöhnt.'); else { const L = beeren(), Z = [], tu = []; if (SP.geld >= 200) { Z.push({ text: 'Futter bezahlen', rechts: '200 M' }); tu.push(() => { SP.geld -= 200; }); } for (const id of L.slice(0, 2)) { Z.push({ text: ITEMS[id].name, rechts: '3 Stück' }); tu.push(() => gib(id, -3)); } if (!Z.length) await H('Kein Geld, keine Beeren. Dann harkst du mir eben im Kopf den Hof. So. Danke.'); else { await H('Fressen müssen sie. Zweihundert Marken, oder du lässt drei Beeren da.'); const i = await wahl(Z.concat('Lieber nicht'), { x: 70, y: 40, w: 164, zh: 14 }); if (i < 0 || i >= tu.length) return; preis = tu[i]; } }
      if (preis) preis(); for (const k of [a, b]) for (const L of [SP.team, SP.gehege]) { const i = L.indexOf(k); if (i >= 0) L.splice(i, 1); } e.erstes = 1; e.paar = { a, b, s: 0, stufe: p.n, soll: NEST_SCHRITTE[p.n], ei: null }; paarStellen(); for (const g of LAUF.L) g.froh = 70; sing(a.nr); setTimeout(() => sing(b.nr), 900);
      await sag(beide(e.paar) + ' laufen jetzt auf dem Hof herum. ' + VERTRAGEN[p.n]); return H(['', 'Die zwei? Na gut. Das kann dauern. Sechshundert Schritte, schätze ich. Ich schätze nur.', 'Das wird. Vierhundert Schritte vielleicht. Lauf, dann schaut ihnen keiner zu.', 'Oha. Die kennen sich. Lauf zweihundertfünfzig Schritte und üb schon mal dein erstauntes Gesicht.'][p.n]);
    }
  }
  async function holLager() { const S0 = stand(), L = S0.lager; let i = 0; if (!passtInKorb()) return sag(korb().length >= HOECHSTENS ? VOLLER_KORB : VOLL); if (L.length > 1) { i = await wahl(L.map((e, n) => ({ text: 'Ei ' + (n + 1), rechts: ZUSTAND[stufeVon(e)] })).concat('Doch nicht'), { x: 110, y: 30, w: 124, zh: 13, sicht: 6 }); if (i < 0 || i >= L.length) return; } const e = L.splice(i, 1)[0]; await nimmEi(e); }
  async function erklaer() { await H(['Ich weiß es nicht. Ich habe höchstens eine Vermutung.', 'Zwei brauchen etwas gemeinsam: einen Typ oder den Bau. Und nicht beide dasselbe Geschlecht. Wer gar keins hat, kommt mit jedem zurecht.', 'Die ganz Seltenen legen nicht. Von denen gibt es eins, und das reicht ihnen.', 'Das Kleine kommt nach der Mutter. Vom Vater guckt es sich etwas ab. Hatten sie keine Mutter, zählt, wer weder das eine noch das andere ist. Sind das beide, zählt, wer zuerst auf dem Hof war.', 'Dann trägst du das Ei. Nur Laufen macht es warm. Etwas Heißes aus dem Kessel daneben, und es geht doppelt so schnell. Glutkreaturen heizen mit.', 'Alles nur vermutet.']); }
  const rucksack = () => da('nest_da') && !da('nest_ei2') && stand().zahl > 0 && SP.zeichen.length >= 3;      // Bos Ei liegt bei Dotti bereit. Es geht vor ihrer Aufgabe
  Object.assign(EREIGNIS, {
    async nestHenna() {
      const S0 = stand();
      if (!da('nest_da')) {
        await H(['Halt. Schuhe abklopfen. Leiser.', 'Das ist der Nesthof, ich bin Henna. Hier laufen Kreaturen herum, und ab und zu liegt da ein Ei. Mehr weiß ich auch nicht.', 'Schau nicht so. Ich drehe mich jedes Mal gerade um, wenn es passiert.']);
        const e = neuesEi(unterste(wesenNr(restKorb())), { art: 'henna', soll: 420 }); await H('Das hier ist allerdings nicht von hier. Das kam mit der Post. Von einer Ilva aus Wurzelheim.'); await sag('Am Ei klebt ein Zettel: „Lag im dritten Korb unter dem Tuch. Ich hielt es wochenlang für den Tee. Ilva“'); await H(['Angeblich summt es. Ich stehe seit vierzig Jahren neben Gegacker, ich höre nur noch, was mich ärgert.', 'Halt du mal das Ohr dran. Wer ist da drin?']); await sag('Im Ei summt es. Hör dir die vier Stimmen daneben an. Welche klingt genauso?'); await lauschen(e);
        await H(['Nein, sag es mir nicht. Sonst weiß ich es, und dann werde ich wieder gefragt.', 'Nimm es mit. Ein Ei wird nicht vom Warten warm, sondern vom Getragenwerden.']); SP.flags.nest_da = 1; await nimmEi(e); return H('Und wenn du zwei hast, die sich verstehen: Hier ist Platz. Ich schaue auch weg.');
      }
      if (S0.zahl && !da('nest_stolz')) { SP.flags.nest_stolz = 1; await H(['Das ist aus dem Ei gekommen? So groß? Aus so einem kleinen?', 'Jaja. Ich tue nur so. Die Schale liegt drinnen auf dem Bord. Ich hebe sie alle auf.']); }
      if (S0.paar && S0.paar.ei) { await H(['Da liegt eins. Ich war nur kurz Wasser holen.', 'Frag mich nicht, wie das passiert ist.']); return holNest(); }
      await H(S0.paar ? [['Sie gehen sich noch aus dem Weg. Auf so einem kleinen Hof ist das Arbeit.', 'Sie tun beide so, als wäre der andere ein Zaunpfahl.', 'Heute haben sie nebeneinander gestanden. Zufällig. Dreimal.'][Math.min(2, Math.floor(S0.paar.s / S0.paar.soll * 3))]] : [['Leise, die Nester schlafen. Was willst du?', 'Der Hof ist leer. Das macht mich nervös, ich kann nirgends wegschauen.', 'Bring zwei mit, die sich nicht siezen.'][zufall(3)]]);
      const A0 = [[S0.paar ? 'Beide zurückholen' : 'Zwei hierlassen', S0.paar ? holPaar : gibPaar]]; if (S0.lager.length) A0.push([S0.lager.length > 1 ? S0.lager.length + ' Eier abholen' : 'Ei abholen', holLager]); A0.push(['Wie passiert das?', erklaer], ['Nichts', null]); const i = await wahl(A0.map(a => a[0]), { x: 116, y: 40, w: 118, zh: 14 }); if (i >= 0 && A0[i][1]) return A0[i][1]();
    },
    async nestDotti(f) {
      if (rucksack()) { await D(['Du! Hier war einer. Der hieß Bo, und er war zuerst da. Das hat er dreimal gesagt.', 'Ihn hat etwas im Rucksack gedrückt. Er hat es ausgepackt und ist weitergerannt. Das hier hat gedrückt.', 'Henna sagt, sie hat nichts gesehen. Dabei hat sie es mir in die Hand gegeben.', 'Nimm du es. Du rennst nicht.']); SP.flags.nest_ei2 = 1; return nimmEi(neuesEi(unterste(wesenNr(bosKorb())), { art: 'bo', soll: 600 })); }
      if (korb().length && Math.random() < 0.5) return D('Du hast da ein Ei. Nicht drücken. Ich sage das nur, weil ich einmal gedrückt habe.'); return D(f.text);
    },
    async nestPaar() { const p = stand().paar; if (!p) return sag('Ein Nest für zwei, frisch aufgeschüttelt. Mit Tischdecke.'); if (!p.ei) return sag('Das Nest ist leer. ' + (p.s / p.soll > 0.6 ? 'Aber jemand hat schon das Tuch glatt gezogen.' : 'Noch wird darum herumgelaufen.')); await sag('Im Nest liegt ein Ei. Henna pfeift und betrachtet den Himmel.'); if (await frage('Das Ei mitnehmen?')) return holNest(); },
    async nestZaun() { const p = stand().paar; if (!p) return sag('Ein Auslauf mit Trinkschale. Das Gras ist an zwei Stellen platt gelegen.'); for (const g of LAUF.L) g.froh = 60; sing((zufall(2) ? p.a : p.b).nr); return sag(beide(p) + ' kommen kurz an den Zaun. ' + VERTRAGEN[p.stufe]); },
    async nestHuhn() { ton(79, 0.05, 'square', 0.03); return sag('Drei Hühner. Fragst du sie nach den Eiern, schauen alle drei zu Henna.'); },
    async nestLeine() { return sag('Vier Tücher, vom Taschentuch bis zum Segel. An jedem hängt ein Schild: „Für das Kleine“. Auch am Segel.'); },
    async nestBank() { return sag('Eine Sonnenbank. Auf dem halben Sitz liegt eine Decke, auf der Decke ein Ei aus Holz. Wer sich setzen will, soll üben.'); },
    async nestRiese() { return sag('Ein Nest, in dem ein Haus Platz hätte. Wer hier geschlüpft ist, hat nie zurückgeschaut. Man hätte es gehört.'); },
    async nestKlein(x, y) { return sag({ '4,8': 'Drei Eier. Sie liegen so, dass jedes eins von den anderen sehen könnte.', '12,17': 'Ein Ei. Es hat das ganze Nest für sich und liegt trotzdem am Rand.', '10,18': 'Zwei Eier. Beugst du dich vor, summen sie leiser. Du warst gerade Thema.', '16,18': 'Leer. Im Stroh ist noch eine Kuhle. Sie hat Zehen.', '19,18': 'Drei Eier. „Bitte täglich wenden“, steht auf dem Schild. Auf der anderen Seite steht: „Nicht das Schild.“' }[x + ',' + y] || 'Ein Nest.'); },
    async nestSchalen() { return schalenWand(); },
    async nestOfen() { return sag('Ein Kachelofen in Eiform. Man kann nicht sagen, ob er heizt oder brütet.'); },
    async nestBuch() { await sag('Ein dickes Buch: „Wie das passiert. Von Henna.“ Seite um Seite ist leer. Auf der letzten steht etwas, winzig klein.'); await rede(['„Zwei mit einem gemeinsamen Typ oder Bau. Nicht zweimal ♂, nicht zweimal ♀.“', '„Mit Glutkreatur und Gluttopf geht es am schnellsten. Kommen die Eltern von weit her, glänzt eines unter tausend.“', '„Falls das hier jemand liest: Ich habe es nicht geschrieben.“'], 'Buch'); },
    async nestTisch() { return sag('Ein Frühstückstisch. Im Eierbecher steckt ein Ei mit Mütze. Es ist eindeutig nur zu Besuch.'); },
    async nestKorb() { return sag('Ein Korb mit drei Eiern, in Wolle gepackt. „Zum Ausleihen“ ist durchgestrichen.'); },
  });
  for (const f of KARTEN.nesthof.figuren) if (f.id === 'nest_dotti') { f.fn = 'nestDotti'; f.text = ['Ich lerne hier. Bisher habe ich gelernt, wo man nicht hintritt.', 'Henna sagt, sie weiß nicht, woher die Eier kommen. Ich glaube ihr das. Sie wird dabei immer so rot.']; }
  // Der einzige Hinweis anderswo: im dritten Korb in Ilvas Zelt
  { const alt = EREIGNIS.korb; EREIGNIS.korb = async function (name) { const war = SP.flags.starter; await alt.call(this, name); if (war && name === restKorb()) await sag(da('nest_da') ? 'Das Tuch daneben liegt jetzt ganz flach.' : 'Unter dem Tuch daneben liegt noch etwas Rundes. Ilva hat einen Zettel darangeklebt: „Tee?“'); }; }

  // ---------- Dottis Aufgabe und die Weltkarte ----------
  EXTRA_BILD.nestgips = () => heideBild('nest_gips', 30, 32, (B) => { for (let y = 0; y < 26; y++) for (let x = 0; x < 24; x++) { const v = (y - 13) / 12, u = (x - 12) / (9 * (1 + v * 0.13)), e = u * u + v * v; if (e < 1) B.p(x + 3, y + 3, HP.kalk, 0.58 + Math.sqrt(1 - e) * 0.24 - u * 0.16 - v * 0.14 - (v > 0.4 && A(u) < 0.36 ? 0.2 : 0)); } B.rand(0.4); }, [15, 28, 10, 4]);
  { const q = { id: 'nest_gips', name: 'Drei Gipseier', geber: ['nesthof', 'nest_dotti'], ab: () => da('nest_da') && !rucksack(), bild: 'nestgips', wort: 'Ein Ei aus Gips. Es ist kalt, glatt und vollkommen zufrieden.', dinge: [['lerchenweg', 18, 18], ['mohnfelder', 3, 14], ['strohweiler', 4, 11]],
    start: ['Mir fehlen drei Gipseier. Henna legt sie zu den echten, damit sich keins allein fühlt.', 'Sie sind mir weggerollt. Alle drei. In drei verschiedene Richtungen. Das muss man erst einmal schaffen.'], text: 'Finde drei Gipseier: am Lerchenweg, in den Mohnfeldern und in Strohweiler.', ende: ['Alle drei! Und keins hat einen Sprung!', 'Henna hat gar nicht gemerkt, dass sie weg waren. Sie hat nur gefragt, warum es im Nest so still klingt.'], lohn: [['koch_eintopf', 1], ['ernte_tomate', 3]],
    danach: ['Ich binde sie jetzt fest. Eier an der Leine. Sag nichts.', 'Henna sagt, ich habe eine Hand dafür. Dann hat sie mir den Besen hineingelegt.'] }; AUFGABEN.push(q); aufgabeVorbereiten(q); }
  KARTEN_ORTE.nesthof = [106, 128, 'wild', 4]; KARTEN_WEGE.push(['lerchenweg', 'nesthof']); KARTEN_HINWEIS.nesthof = 'Rechts vom Lerchenweg, mitten im Korn.';


  eier = { stand, zahl: () => korb().length, maleTafel, maleKlein, menue, nochEtwa, beide, passung, legeEi, neuesEi, unterste, stufeVon, stimme, sing, eiBild, WARM, erbAttacken, mutterVon, brutzeit, schluepfen, lauschen, ansehen, schalenWand, hofWahl, SATZ, WECHSEL };
}
