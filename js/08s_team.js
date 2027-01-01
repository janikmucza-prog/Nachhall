'use strict';
// ===================================================================
// NACHHALL  -  Seiten 'kreatur', 'gehege', 'zeichen', 'ausweis', 'optionen', 'ei', dazu alles, was daraus aufgeht
// Wie man eine Seite oder einen Gegenstand einträgt, steht in docs/menue.md.
// Schnittstelle und Malhilfen stehen am Kopf von js/08s_grund.js.
// ===================================================================
// SEITEN
//   'kreatur' { k, reiter }     Team oder Gehege: Bild, Entwicklung, Attacken, Werte, Wesen, unten die Knöpfe. Hoch steht das Team als Leiste oben, quer im Kopf
//   'attwahl' { k, platz }      eine Attacke gegen eine andere tauschen, die die Kreatur kennt
//   'womit'   { k }             Heilen: was hilft dieser Kreatur           'mehr' { k }   Name, Ins Gehege (nur Handy)
//   'tausch'  { k }             Platz im Team tauschen                     'gegen' { k }  aus dem Gehege holen, wenn das Team voll ist
//   'weggeben' { k }            Freilassen, mit Nachfrage                  'name' { k }   Buchstaben
//   'gehege'  { k }             alle, mit Sortieren und Typ                'element'      nach welchem Typ gefiltert wird
//   'zeichen' { teil }          Zeichen und Wegkünste                      'ritt'         wohin der Windritt geht
//   'ausweis', 'optionen'
//   'ei' { i }, 'eiwarm' { i }, 'eiweg' { i }     ein getragenes Ei (Regeln in js/08o_eier.js)
//   'teamwahl' { titel, ab }    ohne Lager: „Wen schickst du?“ im Kampf und „Wer lernt ...?“. teamListe ganz unten ruft sie
// Alle Regeln (wer ins Gehege darf, was eine Attacke kostet, was heilt) stehen in 06b_menue.js und 06c_gehege.js, hier werden sie nur gerufen.
// ===================================================================
{
const { S, B, F } = LG, { re, rund, eck } = KS, hoch = (art) => art === 'hoch' || art === 'breit';
const imTeam = (k) => SP.team.includes(k), daheim = (k) => SP.gehege.includes(k), gutTon = () => ton(79, .2, 'triangle', .07), fertigMit = (t, art) => { LG.zurueck(); LG.sage(t, art || 'gut'); };
const geschl = (k) => k.geschl === 1 ? '♂' : k.geschl === 2 ? '♀' : '', tippe = (...a) => LG.tippe(...a), eiZahl = () => eierZahl(), eiVon = (i) => eier.stand().korb[i];

// ---------- Kleine Malhilfen ----------
function herzen(x, y, n) { for (let q = 0; q < 5; q++) { const f = q < n ? '#c84438' : '#d8bc8c', a = x + q * 21; re(a, y, 7, 7, f); re(a + 9, y, 7, 7, f); re(a, y + 3, 16, 5, f); re(a + 2, y + 8, 12, 3, f); re(a + 5, y + 11, 6, 3, f); if (q < n) re(a + 2, y + 2, 3, 3, '#f0988c'); } }
function typen(w, x, y, b) { const L = [w.t1, w.t2].filter(Boolean), g = L.reduce((a, t) => a + 32 + B(TYP_NAME[t], 14.5), 0) > b + 8 ? 13 : 14.5; for (const t of L) { LG.bild(typMuenze(t), x, y, 18); S(x + 22, y + 14, TYP_NAME[t], { g }); x += (g < 14 ? 28 : 32) + B(TYP_NAME[t], g); } }
const pfeil = (x, y, f) => { re(x, y - 2, 9, 4, f || F.gruen); eck([[x + 8, y - 7], [x + 17, y], [x + 8, y + 7]], f || F.gruen); };
function eiBild(e, mitte, unten, h) { const n = eier.stufeVon(e), b = eier.eiBild(e.k.nr, true, { riss: n === 3 ? 1 : 0, glanz: e.k.glanz }), a = ausschnitt(b), k = h / a.h; KS.X.imageSmoothingEnabled = true; KS.X.imageSmoothingQuality = 'high'; KS.X.drawImage(b, a.x, a.y, a.w, a.h, mitte - a.w * k / 2, unten - h, a.w * k, h); }
const knoepfe = (w, h, L) => { const b = (w - (L.length - 1) * 6) / L.length; L.forEach(([t, o], i) => LG.knopf(i * (b + 6), 0, b, h, t, Object.assign({ g: 16 }, o))); };
const spalten = (w, y, L, sp) => { const rn = Math.ceil(L.length / sp), b = (w - (sp - 1) * 8) / sp; L.forEach(([t, o], i) => LG.knopf((i % sp) * (b + 8), y + Math.floor(i / sp) * 58, b, 50, t, o)); return y + rn * 58; };

// ---------- Was eine Attacke tut ----------
const ART = { zustand: 'ohne Schaden', koerperlich: 'körperlich', speziell: 'speziell' };
const attKurz = (A, b, g) => {                       // die längste Fassung, die in b passt
  const st = A.art === 'zustand' ? 'Ohne Schaden' : A.staerke ? 'Stärke ' + A.staerke : 'Fester Schaden', z = A.genauigkeit ? A.genauigkeit + ' %' : 'immer', art = A.art === 'zustand' ? '' : ', ' + ART[A.art]; return [st + art + ', trifft ' + z, st + art + ', ' + z, st + ', trifft ' + z, st + ', ' + z].find(t => B(t, g || 13.5) <= b) || st; };
// Was ein Zustand tut: vorn, hinten, dazu ein halber Satz. Dazwischen steht „manchmal“ oder „oft“
const GEGNER = {
  brand: ['Setzt den Gegner', 'in Brand', 'Das kostet jede Runde KP und halbiert körperliche Treffer.'], durchnaesst: ['Macht den Gegner', 'nass', 'Dann ist er nur halb so schnell.'], umrankt: ['Umrankt den Gegner', '', 'Drei Runden lang kommt er nicht weg.'],
  starre: ['Macht den Gegner', 'starr', 'Dann setzt er ab und zu aus.'], frostbiss: ['Gibt dem Gegner', 'Frostbiss', 'Spezielles trifft dann nur halb so hart.'], faeule: ['Befällt den Gegner', 'mit Fäule', 'Die tut jede Runde mehr weh.'],
  droehnen: ['Lässt dem Gegner', 'den Kopf dröhnen', 'Attacken ohne Schaden misslingen ihm dann.'], geblendet: ['Blendet den Gegner', '', 'Vier Runden lang trifft er schlechter.'], furcht: ['Jagt dem Gegner', 'Furcht ein', 'Zwei Runden lang schreckt er oft zurück.'],
  schlaf: ['Lässt den Gegner', 'einschlafen', 'Er verschläft bis zu drei Runden.'], gewimmel: ['Hetzt dem Gegner', 'ein Gewimmel auf', 'Das zwickt jede Runde ein bisschen.'] };
const SEITE = { rueckenwind: 'Vier Runden lang ist dein Team doppelt so schnell.', ruestung: 'Der nächste Treffer tut nur halb so weh.', durchbruch: 'Drei Runden lang helfen Schild und Rüstung nicht dagegen.', geroell: 'Legt drüben Geröll hin. Wer neu kommt, wird getroffen.' };
const FELD_DAZU = { rueckenwind: 'Alle sind doppelt so schnell', geroell: 'Wer drüben neu kommt, wird getroffen', durchbruch: 'Schild und Rüstung helfen nicht dagegen', ruestung: 'Der erste Treffer jeder Runde tut nur halb so weh' };
const FELD_SCHUTZ = { brand: 'Niemand bei dir gerät in Brand', durchnaesst: 'Niemand bei dir wird nass', umrankt: 'Niemand bei dir wird umrankt', starre: 'Niemand bei dir wird starr', frostbiss: 'Niemand bei dir bekommt Frostbiss', faeule: 'Niemand bei dir bekommt Fäule', droehnen: 'Niemandem bei dir dröhnt der Kopf', geblendet: 'Niemand bei dir wird geblendet', furcht: 'Niemand bei dir fürchtet sich', schlaf: 'Niemand bei dir schläft ein', gewimmel: 'Niemand bei dir wird umwimmelt' };
const ARTIKEL = { angriff: 'der', verteidigung: 'die', spezangriff: 'der', spezabwehr: 'die', tempo: 'das', genauigkeit: 'die', ausweichen: 'das' }, wieOft = (e) => !e.chance || e.chance >= 100 ? '' : e.chance < 45 ? ' manchmal' : ' oft', reihe = (L) => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' und ' + L[L.length - 1], gross1 = (t) => t[0].toUpperCase() + t.slice(1);
function werteSaetze(L) {                            // was gleich stark und gleich oft steigt oder sinkt, steht in einem Satz. 'team' wirkt im Kampf auf den, der gerade kämpft
  const G = []; for (const e of L) { const k = [e.wen === 'gegner', e.stufen, wieOft(e)].join(), g = G.find(q => q.k === k); if (g) g.W.push(e.wert); else G.push({ k, e, W: [e.wert] }); }
  return G.map(({ e, W }) => { const tut = (e.stufen > 0 ? 'steig' : 'sink') + (W.length > 1 ? 'en' : 't') + wieOft(e) + (Math.abs(e.stufen) > 1 ? ' stark' : ''), N = W.map(w => WERT_NAME[w]); return e.wen === 'gegner' ? 'Beim Gegner ' + tut.replace(' stark', '') + ' ' + reihe(W.map(w => ARTIKEL[w] + ' ' + WERT_NAME[w])) + (Math.abs(e.stufen) > 1 ? ' stark' : '') + '.' : (e.stufen < 0 ? 'Danach ' + tut.replace(' stark', '') + ' ' + reihe(W.map(w => ARTIKEL[w] + ' eigene ' + WERT_NAME[w])) + (Math.abs(e.stufen) > 1 ? ' stark' : '') : reihe(N) + ' ' + tut) + '.'; });
}
const TUT = {
  zustand: (e) => { const g = GEGNER[e.wert]; return g ? g[0] + wieOft(e) + (g[1] ? ' ' + g[1] : '') + '. ' + g[2] : (wieOft(e) ? gross1(wieOft(e).trim()) + ': ' : '') + SEITE[e.wert]; },
  feld: (e, A) => e.runden + ' Runden lang trifft ' + TYP_NAME[A.typ] + ' von dir 30 % härter. ' + (FELD_DAZU[e.wert] || FELD_SCHUTZ[e.wert]) + '.',
  rueckstoss: (e) => e.prozent + ' % des Schadens treffen es selbst.', saugen: (e) => 'Heilt sich um ' + e.prozent + ' % des Schadens.', mehrfach: (e) => 'Trifft ' + e.min + ' bis ' + e.max + ' Mal.', schild: () => 'Wehrt in dieser Runde alles ab.',
  heilen: (e) => 'Heilt ' + (e.wen === 'team' ? 'das ganze Team' : 'sich selbst') + (e.prozent >= 100 ? ' vollständig.' : ' um ' + e.prozent + ' %.'), aufladen: () => 'Sammelt erst eine Runde lang Kraft.', wechsel_erzwingen: () => 'Drängt den Gegner vom Platz. Wilde laufen davon.', stufen_weitergeben: () => 'Geht vom Platz. Wer kommt, übernimmt die veränderten Werte.',
  fest: (e) => 'Macht immer ' + e.schaden + ' Schaden.', kp_rest: () => 'Trifft härter, je weniger KP übrig sind.', nachahmen: () => 'Macht die letzte Attacke des Gegners nach.', opfer: () => 'Geht danach selbst zu Boden.' };
LG.attTut = attTut;
function attTut(A) {                                 // was eine Attacke außer Schaden tut, in ganzen Sätzen. '' heißt nichts. Die kurze Fassung für den Kampf ist attackenText in js/06b_menue.js
  const T = [], W = A.effekte.filter(e => e.was === 'wert'); let schon = false; for (const e of A.effekte) if (e.was !== 'wert') T.push(TUT[e.was] ? TUT[e.was](e, A) : ''); else if (!schon) { schon = true; T.push(...werteSaetze(W)); }
  if (A.prio > 0) T.push('Kommt zuerst dran.'); else if (A.prio < 0) T.push('Kommt zuletzt dran.'); return T.filter(Boolean).join(' ');
}

// ---------- Entwicklung ----------
const steinFuer = (k) => { const e = WESEN[k.nr].evo; return e && e.art === 'item' && fundPasst(e.item, k) ? e.item : null; }, steinDa = (k) => { const s = imTeam(k) && steinFuer(k); return s && SP.beutel[s] > 0 ? s : null; };
const zielName = (w) => SP.gesehen[w.evo.zu] ? WESEN[w.evo.zu].name : '? ? ?', maleZiel = (w, x, unten, b, h) => LG.wesen(w.evo.zu, x, unten, b, h, { art: SP.gesehen[w.evo.zu] ? '' : 'riss' });
function wodurch(k) { const w = WESEN[k.nr], e = w.evo; if (e.art === 'item') { const n = SP.beutel[e.item] || 0; return 'Mit ' + ITEMS[e.item].name + (n ? ', du hast ' + n : ', fehlt dir noch') + '.'; } if (e.art === 'vertraut') return 'Wenn es dir ganz vertraut' + (e.lv ? ', ab Level ' + e.lv : '') + '.'; return 'Ab Level ' + e.lv + (e.art === 'nacht' ? ', nur nachts' : e.art === 'tag' ? ', nur am Tag' : '') + '.'; }
function gebeStein(k) {                              // wie im Beutel: erst der Satz, dann die Entwicklung. Abgebrochen bleibt der Stein da
  const id = steinDa(k); if (!id) return; LG.aussen(async () => { await sag(wesenName(k) + ' starrt auf: ' + ITEMS[id].name + '. Gleich passiert etwas.'); if (await entwickle(k)) gib(id, -1); });
}

// ===================================================================
// Kreatur
// ===================================================================
const kEcht = (o) => imTeam(o.k) || daheim(o.k) ? o.k : o.k = SP.team[0] || SP.gehege[0] || null, waehle = (o, k) => { if (o.k !== k) { o.k = k; o.att = 0; LG.rolle('inhalt', 0); } };
const nachbarn = (o) => { const L = gListe(), i = L.indexOf(o.k); return L.length > 1 && i >= 0 ? [L[(i + L.length - 1) % L.length], L[(i + 1) % L.length], i + 1, L.length] : null; };
// Team als Leiste. o.k oder o.i (Ei) ist gewählt
function leiste(w, h, o, seite) {
  const n = SP.team.length, z = Math.max(6, n + eiZahl()), b = (w - (z - 1) * 5) / z, breitK = b > 84;
  for (let i = 0; i < z; i++) {
    const x = i * (b + 5), k = SP.team[i], ei = !k && i - n < eiZahl() ? eiVon(i - n) : null, an = k ? k === o.k : !!ei && seite === 'ei' && o.i === i - n; if (!k && !ei) { KS.X.globalAlpha = .4; KS.tafel(x, 0, b, h, false, 5); KS.X.globalAlpha = 1; continue; }
    KS.tafel(x, 0, b, h, an, 2 + i); const m = breitK ? x + 28 : x + b / 2, bh = breitK ? h - 10 : h - 19; if (ei) { eiBild(ei, m, breitK ? h - 6 : h - 8, breitK ? h - 14 : h - 18); if (breitK) S(x + 54, h / 2 + 5, 'Ei', { g: 14, c: F.holz }); }
    else { LG.wesen(k, m, breitK ? h - 6 : h - 14, breitK ? 44 : b - 12, bh, { art: k.kp > 0 ? '' : 'skizze' }); if (breitK) { S(x + 54, h / 2 - 1, 'Lv ' + k.lv, { g: 13, c: an ? '#fffbe8' : F.holz }); LG.balken(x + 54, h / 2 + 5, b - 64, 8, k.kp / maxKP(k)); } else LG.balken(x + 7, h - 13, b - 14, 7, k.kp / maxKP(k)); if (k.kp <= 0 || k.zustand) { rund(x + 10, 10, 5, '#fff0d8'); rund(x + 10, 10, 4, '#d8402e'); } }
    if (an) KS.gold(x, 0, b, h); tippe(x, 0, b, h, () => k ? seite === 'kreatur' ? waehle(o, k) : LG.ersetze('kreatur', { k }) : seite === 'ei' ? o.i = i - n : LG.ersetze('ei', { i: i - n }), k ? 'krea:' + i : 'ei:' + (i - n)); }
}
function blaettern(w, h, o, dunkel) { const N = nachbarn(o), c = dunkel ? F.holz : F.tinte; if (!N) return S(w / 2, h / 2 + 5, 'Im Gehege', { a: 'center', g: 16, c }); LG.knopf(0, 0, 54, h, '', { tu: () => waehle(o, N[0]), id: 'knopf:davor' }); KS.pfeil(20, h / 2, -1); LG.knopf(w - 54, 0, 54, h, '', { tu: () => waehle(o, N[1]), id: 'knopf:danach' }); KS.pfeil(w - 20, h / 2, 1); S(w / 2, h / 2 + 5, N[2] + ' von ' + N[3] + (w > 260 ? ' im Gehege' : ''), { a: 'center', g: 16, c }); }
function kopfbild(w, h, o) {                         // Bild und Kraftpunkte
  const k = o.k, v = WESEN[k.nr], g = GEMUET[k.gem], q = Math.min(h, Math.round(w * .42)), a = q + 12, b = w - a, eng = h < 130, z = LG.zustand(k), next = epFuerLevel(v.wachs, k.lv + 1), jetzt = epFuerLevel(v.wachs, k.lv), Y = eng ? [16, 33, 37, 68, 73, 95, 100] : h < 150 ? [19, 40, 49, 87, 92, 119, 124] : [21, 44, 55, 95, 100, 128, 133];
  LG.buehne(v.t1, 0, 0, q, h, k.kp <= 0); LG.wesen(k, q / 2, h - 10, q - 20, h - 24, { art: k.kp > 0 ? '' : 'skizze' }); const gs = geschl(k); S(a, Y[0], LG.kurz(wesenName(k), b - (gs ? 20 : 0) - (k.glanz ? 20 : 0), 21), { g: 21, fett: true }); if (gs) S(a + b, Y[0], gs, { a: 'right', g: 18, c: k.geschl === 1 ? '#2c5aa0' : F.rot }); if (k.glanz) S(a + b - (gs ? 20 : 0), Y[0], '✦', { a: 'right', g: 17, c: '#c88414' });
  S(a, Y[1], 'Level ' + k.lv, { g: 15, c: F.braun }); if (z) LG.schild(a + b, Y[1] - 15, z, 'rot', 'right'); typen(v, a, Y[2], b); S(a, Y[3], 'KP', { g: 15, fett: true }); S(a + b, Y[3], k.kp + ' von ' + maxKP(k), { a: 'right', g: 15 }); LG.balken(a, Y[4], b, eng ? 8 : 12, k.kp / maxKP(k)); if (eng && h < 108) return;
  if (k.lv >= 100) { S(a, Y[5], 'Höchstes Level', { g: 14, c: F.braun }); return LG.balken(a, Y[6], b, eng ? 7 : 10, 1, { farbe: '#58a8e0' }); }
  S(a, Y[5], (b > 180 ? 'Bis Level ' : 'Level ') + (k.lv + 1), { g: 14, c: F.braun }); S(a + b, Y[5], 'noch ' + Math.max(0, next - k.ep), { a: 'right', g: 14, c: F.braun }); LG.balken(a, Y[6], b, eng ? 7 : 10, (k.ep - jetzt) / Math.max(1, next - jetzt), { farbe: '#58a8e0' });
}
function evoFeld(w, h, o) {                          // „Kann sich entwickeln“, nur wenn der Stein im Beutel liegt
  const k = o.k, id = steinDa(k), v = WESEN[k.nr]; if (!id) return; LG.kasten(0, 0, w, h, 'gruen'); const gb = w > 340 ? 88 : 72; LG.ding(id, 6, h / 2 - 15, 30); pfeil(39, h / 2); maleZiel(v, 84, h - 6, 48, h - 14); const a = 114, b = w - a - gb - 14;
  let g = 16; while (g > LG.g(13) && B('Kann sich entwickeln', g) > b) g -= .5; const eng = B('Kann sich entwickeln', g) > b, satz = (m) => LG.zeilen('Mit ' + ITEMS[id].name + m + zielName(v).replace(/ /g, '\u00a0') + '.', b, 13.5); let T = satz(' wird es '); if (T.length > 2) T = satz(' zu '); let y = eng || T.length > 1 ? 18 : 26; S(a, y, eng ? 'Entwicklung' : 'Kann sich entwickeln', { g: eng ? 16 : g, fett: true, c: F.gruen }); for (const t of T.slice(0, 2)) S(a, y += 18, LG.kurz(t, b, 13.5), { g: 13.5, c: F.tinte });
  LG.knopf(w - gb - 8, h / 2 - 23, gb, 46, 'Geben', { gold: true, tu: () => gebeStein(k), id: 'knopf:entwickeln' });
}
const KREITER = [{ id: 'att', t: 'Attacken' }, { id: 'werte', t: 'Werte' }, { id: 'wesen', t: 'Wesen' }], kreiter = (w, h, o) => LG.reiter(0, 0, w, h, KREITER, o.reiter, (id) => { o.reiter = id; LG.rolle('inhalt', 0); });
function maleAttacken(w, o) {
  const k = o.k, frei4 = k.att.length < 4 && bekannteAttacken(k).length > k.att.length; let y = 0; const zh = Math.round(LG.g(13.5) * 1.3);
  k.att.forEach((q, i) => {
    const A = ATTACKEN[q.id], an = i === o.att, t = attTut(A) || (an ? 'Macht Schaden, sonst nichts.' : ''), b = w - (an ? 122 : 56), L = t ? LG.zeilen(t, b, 13.5).slice(0, 4) : [], h = an ? 50 + Math.max(L.length * zh + 8, 52) : 54 + (L.length ? L.length * zh + 2 : 0);
    LG.kasten(0, y, w, h, an ? 'gold' : ''); LG.bild(typMuenze(A.typ), 9, y + 12, 28); const e = q.e + ' von ' + A.einsaetze; S(w - 10, y + 22, e, { a: 'right', g: 15, c: q.e ? F.tinte : F.rot }); S(w - 10, y + 40, 'übrig', { a: 'right', g: 13, c: F.braun }); S(46, y + 23, LG.kurz(A.name, w - 66 - B(e, 15), 17), { g: 17, fett: true }); S(46, y + 41, attKurz(A, w - 62 - B('übrig', 13)), { g: 13.5, c: F.braun });
    L.forEach((z, n) => S(an ? 12 : 46, y + 50 + (n + 1) * zh - 5, z, { g: 13.5, c: F.tinte })); tippe(0, y, w, h, () => { o.att = i; }, 'att:' + i); if (an) LG.knopf(w - 104, y + h - 50, 96, 44, 'Wechseln', { g: 15, tu: () => LG.auf('attwahl', { k, platz: i, id: null }), id: 'knopf:wechseln' }); y += h + 6; });
  if (frei4) { LG.kasten(0, y, w, 54, 'blass'); S(12, y + 32, 'Freier Platz', { g: 16, c: F.braun }); LG.knopf(w - 104, y + 5, 96, 44, 'Belegen', { g: 15, tu: () => LG.auf('attwahl', { k, platz: k.att.length, id: null }), id: 'knopf:belegen' }); y += 60; } return y;
}
const WERTE = [['Kraftpunkte', 'so viel hält es aus'], ['Angriff', 'bei Körperlichem'], ['Verteidigung', 'gegen Körperliches'], ['Spezial-Angriff', 'bei Speziellem'], ['Spezial-Abwehr', 'gegen Spezielles'], ['Tempo', 'wer zuerst dran ist']];
function maleWerte(w, o) {
  const k = o.k, g = GEMUET[k.gem], egal = g.up === g.dn, a = Math.min(200, Math.max(134, w * .36)), wx = a + 38, bx = wx + 22, bb = (w - bx - 16) / 2; S(bx, 15, 'Anlage', { g: 13.5, c: F.braun }); S(bx + bb + 10, 15, 'Übung', { g: 13.5, c: F.braun }); let y = 22;
  WERTE.forEach(([n, u], i) => { if (i % 2 === 0) re(0, y, w, 40, 'rgba(150,100,50,.13)'); S(6, y + 18, n, { g: 15.5, fett: true }); S(6, y + 34, u, { g: 13, c: F.braun }); S(wx, y + 26, wertVon(k, i), { a: 'right', g: 18, fett: true }); if (!egal && g.up === i) eck([[wx + 4, y + 24], [wx + 10, y + 14], [wx + 16, y + 24]], F.gruen); if (!egal && g.dn === i) eck([[wx + 4, y + 15], [wx + 10, y + 25], [wx + 16, y + 15]], F.rot); LG.balken(bx, y + 14, bb, 11, k.anl[i] / 31, { farbe: '#e8a030' }); LG.balken(bx + bb + 10, y + 14, bb, 11, k.ueb[i] / 252, { farbe: '#58a8e0' }); y += 40; });
  y = LG.absatz(6, y + 6, w - 12, 'Gemüt ' + g.name + ': ' + (egal ? 'verändert keinen Wert.' : WERTE[g.up][0] + ' höher, ' + WERTE[g.dn][0] + ' niedriger.'), { g: 15 }) + 4; y = LG.absatz(6, y, w - 12, 'Anlage ist angeboren und bleibt, wie sie ist. Übung wächst mit jedem Gegner, den es besiegt.', { g: 14, c: F.braun }); return y + 6;
}
const NAEHE = ['Es kennt dich noch kaum.', 'Es gewöhnt sich an dich.', 'Es mag dich.', 'Es hängt an dir.', 'Es würde alles für dich tun.'], naehe = (k) => k.vertraut > 200 ? 5 : k.vertraut > 150 ? 4 : k.vertraut > 110 ? 3 : k.vertraut > 60 ? 2 : 1;
function maleWesenBlatt(w, o, art) {
  const k = o.k, v = WESEN[k.nr], n = naehe(k); let y = 4; if (k.ruf) y = LG.absatz(4, y, w - 8, 'Es ist ein ' + v.name + ' und hört auf ' + k.ruf + '.', { g: 15, c: F.braun }) + 4; y = LG.absatz(4, y, w - 8, CHRONIK_TEXT[k.nr] || '', { g: 15 }) + 8;
  y = LG.abschnitt(0, y, w, 'Vertrauen') + 6; herzen(4, y, n); LG.absatz(122, y - 4, w - 124, NAEHE[n - 1], { g: 15 }); y += 16; y = LG.absatz(4, y + 2, w - 8, 'Es wächst, wenn ihr zusammen gewinnt und wenn du es pflegst.', { g: 13.5, c: F.braun }) + 8;
  y = LG.abschnitt(0, y, w, 'Entwicklung') + 4; if (v.evo) { LG.kasten(0, y, w, 74, ''); LG.wesen(k, 38, y + 68, 60, 60); pfeil(74, y + 38, '#a87038'); maleZiel(v, 130, y + 68, 60, 60); const a = 168, T = LG.zeilen(wodurch(k), w - a - 8, 14); S(a, y + (T.length > 1 ? 22 : 32), LG.kurz(SP.gesehen[v.evo.zu] ? 'Wird zu ' + zielName(v) : 'Wird zu ? ? ?', w - a - 6, 15.5), { g: 15.5, fett: true }); T.slice(0, 3).forEach((t, i) => S(a, y + (T.length > 1 ? 40 : 52) + i * 17, t, { g: 14, c: F.braun })); y += 82; } else y = LG.absatz(4, y, w - 8, v.k > 0 ? 'Weiter geht es nicht. Größer wird es nur noch innerlich.' : 'Es bleibt, wie es ist.', { g: 15 }) + 8;
  y = LG.abschnitt(0, y, w, 'Schwach gegen') + 4; let x = 4; const L = schwaechen(v); for (const t of L) { const b = 32 + B(TYP_NAME[t], 14.5); if (x + b > w + 6) { x = 4; y += 25; } LG.bild(typMuenze(t), x, y, 18); S(x + 22, y + 14, TYP_NAME[t], { g: 14.5 }); x += b; } y += 30;
  y = LG.abschnitt(0, y, w, 'Wegkünste'); y = LG.absatz(4, y, w - 8, wegkuensteVon(v).join(', ') || 'Keine. Es läuft einfach mit.', { g: 15 }) + 8; return y;
}
function heilen(k) { if (k.kp >= maxKP(k) && !k.zustand) return LG.sage(wesenName(k) + ' ist wohlauf.'); LG.auf('womit', { k, id: null }); }
function nachVorn(o) { const k = o.k, i = SP.team.indexOf(k); if (i < 0) return; if (!i) return LG.sage(wesenName(k) + ' geht schon voran.'); SP.team.splice(i, 1); SP.team.unshift(k); gutTon(); LG.sage(wesenName(k) + ' geht jetzt voran.', 'gut'); }
const tauschen = (k) => SP.team.length < 2 ? LG.sage('Es ist niemand zum Tauschen da.') : LG.auf('tausch', { k });
let ruhe = null; const einmal = (tu) => LG.einmal(tu);      // nach dem Tausch steht unter dem Finger schon die Nächste: kurz Ruhe, damit ein Doppeltipp nicht auch sie wegschickt
const nichtsGewaehlt = () => { const g = LG.o('gehege'); if (g) { g.k = null; g.leer = true; } };      // im Gehege wählt dann erst wieder ein Tipp
function insGehege(k) {                              // eine Kreatur, die noch kämpfen kann, bleibt immer im Team
  if (!imTeam(k) || (ruhe && ruhe.o === LG.o('kreatur') && performance.now() < ruhe.bis)) return;
  if (SP.team.length < 2) return LG.sage('Ganz allein willst du nicht weitergehen. Eine Kreatur bleibt bei dir.', 'rot'); if (!bleibtFit(k)) return LG.sage('Dann könnte niemand in deinem Team mehr kämpfen. Heil erst jemanden.', 'rot');
  const o = LG.o('kreatur'); if (LG.stand().seite === 'mehr') LG.zurueck(); SP.team.splice(SP.team.indexOf(k), 1); SP.gehege.push(k); if (o) { ruhe = { o, bis: performance.now() + 450 }; waehle(o, SP.team[0]); } gutTon(); LG.sage(wesenName(k) + ' ruht sich jetzt im Gehege aus.', 'gut');
}
function insTeam(k) {
  if (!daheim(k)) return;
  if (SP.team.length >= teamPlatz()) return SP.team.length ? LG.auf('gegen', { k }) : LG.sage('Dein Team ist voll mit Eiern.', 'rot');
  SP.gehege.splice(SP.gehege.indexOf(k), 1); SP.team.push(k); nichtsGewaehlt(); gutTon(); LG.sage(wesenName(k) + ' ist jetzt in deinem Team.', 'gut');
}
function kKnoepfe(w, h, o) {
  const k = o.k, wund = k.kp < maxKP(k) || !!k.zustand, name = ['Name', { tu: () => LG.auf('name', { k }) }], weit = LG.gross;
  if (daheim(k)) return knoepfe(w, h, [['Ins Team', { gold: true, tu: () => insTeam(k) }], name, ['Freilassen', { tu: () => LG.auf('weggeben', { k }) }]]);
  knoepfe(w, h, [['Heilen', { gold: wund, matt: !wund, tu: () => heilen(k) }], ['Nach vorn', { matt: SP.team[0] === k, tu: () => nachVorn(o) }], ['Tauschen', { matt: SP.team.length < 2, tu: () => tauschen(k) }]].concat(weit ? [name, ['Ins Gehege', { tu: () => insGehege(k) }]] : [['Mehr', { tu: () => LG.auf('mehr', { k }) }]]));
}
LG.seite('kreatur', { titel: (o) => daheim(o.k) ? 'Gehege' : 'Team', vorgabe: { k: null, reiter: 'att', att: 0 }, merkt: ['reiter'], gilt: (o) => imTeam(o.k) || daheim(o.k),
  einteilen(Fe, R, o) {
    let { x, y, w, h } = R; const k = kEcht(o); if (!k) return Fe('leer', x, y, w, h); const evo = steinDa(k) ? 66 : 0, zu = daheim(k), kh = 50;
    if (R.art === 'hoch' || R.art === 'breit') {
      const eng = h < 640; if (R.art === 'hoch' || zu) { const lh = zu ? 46 : eng ? 54 : 58; Fe('leiste', x, y, w, lh); y += lh + 8; h -= lh + 8; } const bh = R.art === 'breit' ? (evo ? 140 : 156) : eng ? 112 : 146; Fe('bild', x, y, w, bh); y += bh + 8; h -= bh + 8; if (evo) { Fe('evo', x, y, w, evo - 2); y += evo + 5; h -= evo + 5; }
      Fe('reiter', x, y, w, 44); y += 51; h -= 51; Fe('inhalt', x, y, w, h - kh - 8, { rollt: true }); Fe('knoepfe', x, y + h - kh, w, kh);
    } else {
      const unten = R.art === 'lang', l = Math.round(unten ? w * .46 : Math.max(300, Math.min(360, w * .43))), r = w - l - 16, hh = h - kh - 8, bh = Math.min(unten ? 146 : 116, hh - evo - (evo ? 6 : 0)); Fe('bild', x, y, l, bh); if (evo) Fe('evo', x, y + bh + 7, l, evo - 2); const ny = bh + 7 + (evo ? evo + 5 : 0); if (hh - ny > 64) Fe('notiz', x, y + ny, l, hh - ny); Fe('knoepfe', x, y + h - kh, unten ? w : l, kh);
      Fe('reiter', x + l + 16, y, r, 44); Fe('inhalt', x + l + 16, y + 51, r, (unten ? hh : h) - 51, { rollt: true }); }
  },
  kopf(w, h, o, art) { const k = kEcht(o); if (!k) return; if (daheim(k)) return blaettern(w, h, o, true); if (art === 'quer') leiste(w, h, o, 'kreatur'); },
  felder: {
    leer: { male(w) { LG.absatz(6, 10, w - 12, 'Noch läuft niemand neben dir her. Das ändert sich bald.', { c: F.braun }); } },
    leiste: { male(w, h, o) { if (daheim(o.k)) blaettern(w, h, o); else leiste(w, h, o, 'kreatur'); } }, bild: { male: kopfbild }, evo: { male: evoFeld }, notiz: { male(w, h, o) { if (o.reiter === 'wesen') return; const zh = Math.round(LG.g(15) * 1.3); LG.absatz(4, 4, w - 8, CHRONIK_TEXT[o.k.nr] || '', { g: 15, max: Math.max(1, Math.floor((h - 6) / zh)) }); } },
    reiter: { male: kreiter }, knoepfe: { male: kKnoepfe },
    inhalt: { male(w, h, o, art) { LG.inhalt((o.reiter === 'werte' ? maleWerte : o.reiter === 'wesen' ? maleWesenBlatt : maleAttacken)(w, o, art)); } } },
  fokus: (o) => 'reiter:' + o.reiter, wesen: (k, o) => { waehle(o, k); return true; } });

// ---------- Attacke wechseln ----------
const attListe = (o) => { const L = bekannteAttacken(o.k); if (!L.includes(o.id)) o.id = L.find(id => !o.k.att.some(a => a.id === id)) || L[0]; return L; };
LG.seite('attwahl', { titel: 'Attacke wechseln', vorgabe: { platz: 0, id: null }, gilt: (o) => imTeam(o.k) || daheim(o.k),
  einteilen(Fe, R) { const { x, y, w, h } = R; if (R.art === 'hoch') { Fe('liste', x, y, w, h - 254, { rollt: true }); Fe('blatt', x - 4, y + h - 246, w + 8, 246); } else if (R.art === 'breit') { Fe('liste', x, y, w, h - 256, { rollt: true }); Fe('blatt', x - 4, y + h - 248, w + 8, 248); } else { const l = Math.round(w * .47); Fe('liste', x, y, l - 14, h, { rollt: true }); Fe('blatt', x + l, y, w - l, h); } },
  auf(o) { LG.rolle('liste', attListe(o).indexOf(o.id) * 60 - 30); }, fokus: (o) => 'attacke:' + o.id,
  felder: {
    liste: { male(w, h, o) { const alt = o.k.att[o.platz]; S(4, 17, LG.kurz(alt ? 'Was soll statt ' + ATTACKEN[alt.id].name + ' her?' : 'Was soll auf den freien Platz?', w - 6, 15), { g: 15, c: F.kopf, fett: true }); let y = 26; for (const id of attListe(o)) { const A = ATTACKEN[id], p = o.k.att.findIndex(a => a.id === id); LG.zeile(0, y, w, 54, { bild: (x, z, q) => LG.bild(typMuenze(A.typ), x + (q - 28) / 2, z + (q - 28) / 2, 28), t: A.name, unter: attKurz(A, w - 70), schild: p >= 0 ? [p === o.platz ? 'jetzt' : 'Platz ' + (p + 1), 'still'] : null, art: id === o.id ? 'gold' : '', tu: () => { o.id = id; }, id: 'attacke:' + id }); y += 60; } LG.inhalt(y); } },
    blatt: { male(w, h, o) {
      const k = o.k, A = ATTACKEN[o.id], alt = k.att[o.platz], V = alt && alt.id !== o.id ? ATTACKEN[alt.id] : null, p = k.att.findIndex(a => a.id === o.id); LG.pergament(0, 0, w, h, 14); const a = 16, b = w - 32; LG.bild(typMuenze(A.typ), a, 13, 26); S(a + 34, 33, LG.kurz(A.name, b - 34, 20), { g: 20, fett: true });
      const Z = [['Stärke', A.staerke || 0, V && (V.staerke || 0), A.staerke || (A.art === 'zustand' ? 'keine' : 'fest'), V && (V.staerke || 'keine')], ['Trifft', A.genauigkeit || 101, V && (V.genauigkeit || 101), A.genauigkeit ? A.genauigkeit + ' %' : 'immer', V && (V.genauigkeit ? V.genauigkeit + ' %' : 'immer')], ['Einsätze', A.einsaetze, V && V.einsaetze, A.einsaetze, V && V.einsaetze]], sp = b / 3;
      Z.forEach(([t, n, v, zeig, statt], i) => { const x = a + i * sp, anders = V && n !== v; S(x, 58, t, { g: 13.5, c: F.braun }); S(x, 78, zeig, { g: 18, fett: true, c: !anders ? F.tinte : n > v ? F.gruen : F.rot }); if (anders) S(x, 95, 'statt ' + statt, { g: 13, c: F.braun }); });
      const T = (A.art === 'zustand' ? '' : A.art === 'koerperlich' ? 'Körperlich. ' : 'Speziell. ') + (attTut(A) || 'Macht Schaden, sonst nichts.'), zh = Math.round(LG.g(14.5) * 1.3); LG.absatz(a, 102, b, T, { g: 14.5, max: Math.max(1, Math.floor((h - 102 - 66) / zh)) });
      const da = p === o.platz; LG.knopf(a - 2, h - 62, b + 4, 50, da ? 'Die kann es schon' : p >= 0 ? 'Plätze tauschen' : A.name + ' nehmen', { gold: !da, matt: da, id: 'knopf:nehmen', tu: () => { if (da) return LG.sage(A.name + ' ist schon auf diesem Platz.'); setzeAttacke(k, o.platz, o.id); gutTon(); const q = LG.o('kreatur'); if (q) q.att = o.platz; fertigMit(p >= 0 ? 'Die Plätze sind getauscht.' : wesenName(k) + ' nutzt jetzt ' + A.name + '.'); } }); } } } });

// ---------- Heilen: was hilft dieser Kreatur ----------
const speise = (it) => it.koch || it.roh, heilDinge = (k) => { const hilft = (id) => !hilftNicht(ITEMS[id], k); return Object.keys(ITEMS).filter(id => { if (!(SP.beutel[id] > 0)) return false; const it = ITEMS[id], q = speise(it); return q ? !q.team && !q.duft && !(q.lieb && !q.heil) && hilft(id) : !!(it.heil || it.klar || it.weck); }).map(id => ({ id, geht: hilft(id) })).sort((a, b) => b.geht - a.geht); };
const mittelKurz = (id, k, geht) => { const it = ITEMS[id]; return !geht ? k.kp <= 0 ? 'Hilft Besiegten nicht' : it.weck ? 'Weckt nur Besiegte' : it.klar ? 'Kein Zustand da, den es heilt' : 'Gerade nicht nötig' : it.klar ? 'Heilt ' + LG.zustand(k) : it.weck ? 'Weckt mit halben KP' : LG.text(id).wirkt; };
const heilt = (id) => ITEMS[id].heil || (speise(ITEMS[id]) || {}).heil || 0;
function bestes(k, L) {                              // das kleinste Mittel, das reicht, sonst das stärkste. Tee und Sud vor Essen
  const G = L.filter(q => q.geht).map(q => q.id), f = maxKP(k) - k.kp; if (!G.length) return null; if (k.kp <= 0) return G[0]; if (f <= 0) return G.find(id => ITEMS[id].klar) || G[0]; const H = G.filter(heilt).sort((a, b) => heilt(a) - heilt(b) || !!speise(ITEMS[a]) - !!speise(ITEMS[b])); return H.find(id => heilt(id) >= f) || H[H.length - 1] || G[0];
}
LG.seite('womit', { ueber: true, titel: (o) => 'Was hilft ' + wesenName(o.k) + '?', gilt: (o) => imTeam(o.k), hoehe: (w, o) => 72 + (heilDinge(o.k).length * 60 || 96) + 56, auf(o) { LG.rolle('liste', heilDinge(o.k).findIndex(q => q.id === womit(o)) * 60 - 30); },
  einteilen(Fe, R) { const { x, y, w, h } = R; Fe('wer', x, y, w, 64); Fe('liste', x, y + 72, w, h - 72 - 56, { rollt: true }); Fe('knopf', x, y + h - 50, w, 50); },
  felder: {
    wer: { male(w, h, o) { const id = womit(o); LG.kreatur(0, 0, w, 62, o.k, { dazu: id && o.k.kp > 0 ? Math.min(heilt(id), maxKP(o.k) - o.k.kp) : 0 }); } },
    liste: { male(w, h, o) { const L = heilDinge(o.k), an = womit(o); if (!L.length) LG.absatz(6, 8, w - 12, 'Kein Tee, kein Sud, nichts. Jeder Krämer hat welchen, und im Rasthaus heilt es sich umsonst.', { c: F.braun }); L.forEach(({ id, geht }, i) => LG.zeile(0, i * 60, w, 54, { bild: dingBild(id), t: ITEMS[id].name, unter: mittelKurz(id, o.k, geht), rechts: 'x' + SP.beutel[id], blass: !geht && id !== an, art: id === an ? 'gold' : '', id: 'ding:' + id, tu: () => { o.id = id; } })); LG.inhalt(L.length * 60); } },
    knopf: { male(w, h, o) { const id = womit(o), nein = id ? hilftNicht(ITEMS[id], o.k) : ''; if (!id) { const r = LG.rasthausWeg(); return LG.knopf(0, 0, w, h, r.wort.find(t => B(t, 17) <= w - 14) || r.wort[r.wort.length - 1], { gold: true, tu: einmal(r.tu), id: 'knopf:geben' }); } LG.knopf(0, 0, w, h, ITEMS[id].name + ' geben', { gold: !nein, matt: !!nein, bild: dingBild(id), id: 'knopf:geben', tu: einmal(() => {
      if (nein) return LG.sage(nein, 'rot'); const k = o.k, it = ITEMS[id]; wendeAn(it, k); gib(id, -1); if (!(speise(it) || {}).lieb) k.vertraut = Math.min(255, k.vertraut + 1); ton(76, .2, 'triangle', .07); o.id = null; const t = wesenName(k) + ' geht es besser.'; if (k.kp < maxKP(k) || k.zustand) LG.sage(t, 'gut'); else fertigMit(t); }) }); } } },
  fokus: () => 'knopf:geben' });
const womit = (o) => { const L = heilDinge(o.k); return L.some(q => q.id === o.id) ? o.id : bestes(o.k, L); };

// Unten liegt immer, was nichts anrichtet: dort lag eben noch der Knopf, der den Zettel geöffnet hat
// ---------- Kleine Zettel: Mehr, Platz tauschen, gegen wen, Freilassen ----------
LG.seite('mehr', { ueber: true, titel: (o) => wesenName(o.k), hoehe: () => 116, gilt: (o) => imTeam(o.k), male(w, h, o) { LG.inhalt(spalten(w, 0, [['Ins Gehege', { bild: symbolBild('team'), tu: einmal(() => insGehege(o.k)) }], ['Name geben', { bild: symbolBild('speichern'), tu: () => LG.ersetze('name', { k: o.k }) }]], 1)); } });
const teamZettel = (name, titel, dabei, tu, dazu) => LG.seite(name, Object.assign({ ueber: true, titel, gilt: (o) => imTeam(o.k) || daheim(o.k), hoehe: (w, o) => SP.team.filter(k => dabei(k, o)).length * 68, male(w, h, o) { let y = 0; SP.team.forEach((k, i) => { if (!dabei(k, o)) return; LG.kreatur(0, y, w, 62, k, { id: 'krea:' + i, tu: einmal(() => tu(k, o)) }); y += 68; }); LG.inhalt(y); }, wesen: (k, o) => { if (dabei(k, o)) tu(k, o); return true; } }, dazu));
teamZettel('tausch', (o) => wesenName(o.k) + ' mit wem tauschen?', (k, o) => k !== o.k, (k, o) => { const T = SP.team, i = T.indexOf(o.k), n = T.indexOf(k); if (i < 0 || n < 0) return; [T[i], T[n]] = [T[n], T[i]]; gutTon(); fertigMit(wesenName(o.k) + ' und ' + wesenName(k) + ' haben die Plätze getauscht.'); });
teamZettel('gegen', () => 'Gegen wen tauschen?', () => true, (weg, o) => {
  const r = o.k; if (!daheim(r) || !imTeam(weg)) return; if (!bleibtFit(weg, r)) return LG.sage('Dann könnte niemand in deinem Team mehr kämpfen. Heil erst jemanden.', 'rot'); SP.gehege[SP.gehege.indexOf(r)] = weg; SP.team[SP.team.indexOf(weg)] = r; const g = LG.o('gehege'); if (g) { g.k = weg; g.leer = false; } gutTon(); fertigMit(wesenName(r) + ' kommt mit. ' + wesenName(weg) + ' ruht sich im Gehege aus.'); });
LG.seite('weggeben', { ueber: true, titel: (o) => wesenName(o.k) + ' freilassen?', gilt: (o) => daheim(o.k), hoehe: (w) => LG.zeilen('Es geht dann seinen eigenen Weg. Das lässt sich nicht zurücknehmen.', w - 80, 16).length * 22 + 188, fokus: () => 'knopf:bleib', male(w, h, o) {
  const k = o.k; LG.wesen(k, 40, 68, 66, 64); let y = LG.absatz(86, 4, w - 90, 'Es geht dann seinen eigenen Weg. Das lässt sich nicht zurücknehmen.', { g: 16 }); y = Math.max(y, 72) + 10; LG.knopf(0, y + 58, w, 50, 'Nein, bleib hier', { gold: true, tu: LG.zurueck, id: 'knopf:bleib' });
  LG.knopf(0, y, w, 50, 'Ja, freilassen', { id: 'knopf:frei', tu: () => { if (!daheim(k)) return; const n = wesenName(k); SP.gehege.splice(SP.gehege.indexOf(k), 1); nichtsGewaehlt(); ton(60, .4, 'triangle', .06); LG.zurueck(); if (LG.stand().seite === 'kreatur') LG.zurueck(); LG.sage(n + ' dreht sich noch einmal um. Dann raschelt es, und es ist weg.'); } }); LG.inhalt(y + 108); } });

// ---------- Name: dieselben Buchstaben und Regeln wie namensFeld ----------
const ZEICHENSATZ = BUCHSTABEN.slice(0, -3), LAENGE = 10, grossS = (o) => o.gross === null || o.gross === undefined ? !o.s || o.s.endsWith(' ') : o.gross, zeig = (o, b) => b === 'ß' || grossS(o) ? b : b.toLowerCase();
function nameFertig(o) {
  const k = o.k, t = o.s.trim(), art = WESEN[k.nr].name; if (!t) return LG.sage('Ein Name braucht mindestens einen Buchstaben.', 'rot'); k.ruf = t === art ? null : t; fertigMit(k.ruf ? t + '! ' + ['Es hebt den Kopf. Der Name passt.', 'Es wiederholt ihn leise. Ungefähr.', 'Es dreht sich einmal im Kreis.'][zufall(3)] : 'Es heißt jetzt wieder ' + art + '.');
}
// Am Rechner schreibt man einfach los. Lauscht vor allen anderen, weil M, X und Umschalt sonst das Menü schließen. Wer mit den Pfeilen wandert, drückt mit Enter weiter die Taste unter dem Rahmen
addEventListener('keydown', (e) => {
  if (!LG.offen || LG.stand().seite !== 'name' || e.ctrlKey || e.metaKey || e.altKey) return; const o = LG.o('name'), t = e.key; if (!o || o.s === null) return; if (t.startsWith('Arrow')) { o.tippt = false; return; } if (t === 'Enter' && KS.Z.tasten && !o.tippt) return; if (t.length > 1 && !['Enter', 'Escape', 'Backspace', 'Delete', 'Shift', 'Tab', 'CapsLock'].includes(t)) return; e.preventDefault(); e.stopImmediatePropagation();
  if (t === 'Enter') { if (!e.repeat) nameFertig(o); } else if (t === 'Escape') { if (!e.repeat) LG.zurueck(); } else if (t === 'Backspace' || t === 'Delete') { o.s = o.s.slice(0, -1); o.tippt = true; }
  else if (t.length === 1) { const c = t === 'ß' ? t : t.toUpperCase(); if (!ZEICHENSATZ.includes(c) && !/[0-9]/.test(c)) return; o.tippt = true; if (o.s.length >= LAENGE) { ton(44, .1, 'square', .04); return; } o.s += c === ' ' ? c : grossS(o) || t !== t.toLowerCase() ? c : t; if (o.gross) o.gross = null; } if (LG.offen) LG.neu();
}, true);
LG.seite('name', { titel: 'Name geben', vorgabe: { s: null, gross: null }, gilt: (o) => imTeam(o.k) || daheim(o.k), auf(o) { if (o.s === null) o.s = o.k.ruf || ''; },
  einteilen(Fe, R) { const { x, y, w, h } = R, oh = h < 330 ? 54 : 88; Fe('oben', x, y, w, oh); Fe('tasten', x, y + oh + 8, w, Math.min(h - oh - 8, 520)); }, fokus: () => 'taste:A',
  felder: {
    oben: { male(w, h, o) { const k = o.k, q = h; LG.buehne(WESEN[k.nr].t1, 0, 0, q, q); LG.wesen(k, q / 2, q - 6, q - 14, q - 14); const a = q + 12, b = w - a, z = Math.min(26, b / LAENGE), y = h / 2 + 8; if (h > 60) S(a, 18, 'Wie soll ' + (b > 260 ? wesenName(k) : 'es') + ' heißen?', { g: 15, c: F.braun }); for (let i = 0; i < LAENGE; i++) { re(a + i * z + 2, y + 12, z - 4, 2, i === o.s.length ? F.rot : '#b08a58'); if (o.s[i]) S(a + i * z + z / 2, y + 6, o.s[i], { a: 'center', g: 22, fett: true }); } } },
    tasten: { male(w, h, o) {
      const sp = w >= 600 ? 12 : w >= 480 ? 9 : 6, rn = Math.ceil(ZEICHENSATZ.length / sp), kh = Math.min(56, (h - 56) / rn - 5), b = (w - (sp - 1) * 5) / sp; ZEICHENSATZ.forEach((c, i) => LG.knopf((i % sp) * (b + 5), Math.floor(i / sp) * (kh + 5), b, kh, c === ' ' ? '␣' : zeig(o, c), { g: 21, id: 'taste:' + (c === ' ' ? 'leer' : c), tu: () => { if (o.s.length >= LAENGE) return ton(44, .1, 'square', .04); o.s += zeig(o, c); if (o.gross) o.gross = null; } }));
      const y = rn * (kh + 5), art = WESEN[o.k.nr].name, L = [[grossS(o) ? 'abc' : 'ABC', { tu: () => { o.gross = !grossS(o); }, id: 'taste:gross' }], ['Löschen', { matt: !o.s, tu: () => { o.s = o.s.slice(0, -1); }, id: 'taste:weg' }]]; if (o.k.ruf) L.push([w > 480 ? 'Wieder ' + art : 'Ohne', { tu: () => { o.s = art; nameFertig(o); }, id: 'taste:ohne' }]); L.push(['Fertig', { gold: true, matt: !o.s.trim(), tu: () => nameFertig(o), id: 'taste:fertig' }]); const kb = (w - (L.length - 1) * 6) / L.length; L.forEach(([t, q], i) => LG.knopf(i * (kb + 6), y, kb, 50, t, Object.assign({ g: 16 }, q))); } } } });

// ===================================================================
// Gehege: bis zu einigen Hundert. Gemalt wird nur, was zu sehen ist
// ===================================================================
const GFILTER = { typ: null }, hatTyp = (k, t) => WESEN[k.nr].t1 === t || WESEN[k.nr].t2 === t, gListe = () => { const L = gehegeListe(); return GFILTER.typ ? L.filter(k => hatTyp(k, GFILTER.typ)) : L; };
const GEMALT = new Set(); let gUhr = 0;              // neue Gesichter kosten beim ersten Mal Zeit: je Bild nur ein paar davon, der Rest kommt im nächsten nach, damit das Wischen nicht stockt
const SORT = [{ id: 0, t: 'Neu' }, { id: 1, t: 'Level' }, { id: 2, t: 'Nummer' }];
function gFilter(w, h, o) {
  const fb = Math.max(106, w * .3); LG.reiter(0, 0, w - fb - 8, h, SORT, GEHEGE_WAHL.art, (i) => { GEHEGE_WAHL.art = i; LG.rolle('feld', 0); });
  LG.knopf(w - fb, 0, fb, h, GFILTER.typ ? TYP_NAME[GFILTER.typ] : 'Typ', { gold: !!GFILTER.typ, bild: GFILTER.typ ? typMuenze(GFILTER.typ) : null, g: 15, tu: () => LG.auf('element'), id: 'knopf:element' });
}
const zellen = (w) => { const sp = Math.max(3, Math.floor(w / 88)); return { sp, b: (w - (sp - 1) * 6) / sp, h: 98 }; }, gWahl = (o) => { const L = gListe(); return L.includes(o.k) ? o.k : o.k = o.leer ? null : L[0] || null; };      // o.leer: eben ist jemand gegangen, erst ein Tipp wählt wieder
LG.seite('gehege', { titel: () => 'Gehege' + (SP.gehege.length ? ', ' + SP.gehege.length : ''), vorgabe: { k: null },
  einteilen(Fe, R, o) {
    let { x, y, w, h } = R; if (!LG.kopfFrei() && SP.gehege.length) { Fe('filter', x, y, w, 46); y += 54; h -= 54; } gWahl(o); if (!gListe().length) return Fe('feld', x, y, w, h, { rollt: true });
    if (R.art === 'hoch' || R.art === 'breit') { const b = R.art === 'breit' ? 116 : 152; Fe('feld', x, y, w, h - b - 8, { rollt: true }); Fe('blatt', x, y + h - b, w, b); } else { const r = R.art === 'lang' ? 230 : 250; Fe('feld', x, y, w - r - 16, h, { rollt: true }); Fe('blatt', x + w - r, y, r, h); }
  },
  kopf(w, h, o, art) { if (SP.gehege.length) gFilter(w, h, o); else if (art === 'quer') S(4, h / 2 + 7, 'Gehege', { g: 21, c: F.holz, fett: true }); }, zurueck: (o) => !!o.k && LG.zurListe('hof:' + gListe().indexOf(o.k)), fokus: (o) => o.k ? 'hof:' + gListe().indexOf(o.k) : gListe().length ? 'hof:0' : 'reiter:0',
  felder: {
    filter: { male: gFilter },
    feld: { male(w, h, o) {
      const L = gListe(), z = zellen(w), roll = (KS.rollen()['gehege:feld'] || [0, 0])[1]; if (!L.length) { LG.absatz(8, 12, w - 16, SP.gehege.length ? 'Vom Typ ' + TYP_NAME[GFILTER.typ] + ' ist niemand hier.' : 'Noch ist es leer. Wenn dein Team voll ist, kommen neue Kreaturen hierher.', { g: 16, c: F.braun }); return LG.inhalt(90); }
      const start = performance.now(); let neue = 0, spaeter = false;
      L.forEach((k, i) => { const x = (i % z.sp) * (z.b + 6), y = Math.floor(i / z.sp) * (z.h + 6), an = k === o.k; tippe(x, y, z.b, z.h, () => { if (o.k !== k) { o.k = k; o.leer = false; } else if (KS.Z.tasten) LG.sprung(true, 'knopf:insteam'); else LG.auf('kreatur', { k }); }, 'hof:' + i); if (y + z.h < roll - 8 || y > roll + h + 8) return;
        LG.kasten(x, y, z.b, z.h, an ? 'gold' : ''); S(x + 6, y + 16, 'Lv ' + k.lv, { g: 13, c: F.braun }); if (k.glanz) S(x + z.b - 5, y + 17, '✦', { a: 'right', g: 15, c: '#c88414' }); const mal = k.nr + (k.glanz ? 'g' : '') + (k.kp > 0 ? '' : 't'); if (GEMALT.has(mal) || !neue || performance.now() - start < 14) { if (!GEMALT.has(mal)) neue++; LG.wesen(k, x + z.b / 2, y + 76, z.b - 14, 58, { art: k.kp > 0 ? '' : 'skizze' }); GEMALT.add(mal); } else spaeter = true; let g = 13.5; const n = wesenName(k); while (g > LG.g(13) && B(n, g) > z.b - 6) g -= .25; S(x + z.b / 2, y + 91, LG.kurz(n, z.b - 4, g), { a: 'center', g }); });
      if (spaeter) { clearTimeout(gUhr); gUhr = setTimeout(() => { if (LG.offen && LG.stand().zeigt === 'gehege') LG.neu(); }, 16); } LG.inhalt(Math.ceil(L.length / z.sp) * (z.h + 6)); } },
    blatt: { male(w, h, o) {
      const k = o.k; if (!k) { LG.pergament(0, 0, w, h); const Z = LG.zeilen('Tipp jemanden an.', w - 30, 16); return Z.forEach((t, i) => S(w / 2, h / 2 + 6 + (i - (Z.length - 1) / 2) * 22, t, { a: 'center', g: 16, c: F.braun })); } const v = WESEN[k.nr], steil = h > 180, q = steil ? Math.min(h - 58 * (h > 300 ? 2 : 1) - 84, w - 40) : w > 500 ? h : 94, kn = [['Ansehen', { tu: () => LG.auf('kreatur', { k }), id: 'knopf:ansehen' }], ['Ins Team', { gold: true, tu: () => insTeam(k), id: 'knopf:insteam' }]];
      if (steil) { const zwei = h > 300, x0 = (w - q) / 2; LG.buehne(v.t1, x0, 0, q, q, k.kp <= 0); LG.wesen(k, w / 2, q - 8, q - 16, q - 18, { art: k.kp > 0 ? '' : 'skizze' }); S(w / 2, q + 20, LG.kurz(wesenName(k) + ' ' + geschl(k), w, 18), { a: 'center', g: 18, fett: true }); const T = [v.t1, v.t2].filter(Boolean), tb = T.reduce((a, t) => a + 32 + B(TYP_NAME[t], 14.5), -10); LG.typen(v, Math.max(0, (w - tb) / 2), q + 28); LG.balken(10, q + 56, w - 20, 11, k.kp / maxKP(k)); if (zwei) { LG.knopf(0, h - 108, w, 50, kn[1][0], kn[1][1]); LG.knopf(0, h - 50, w, 50, kn[0][0], kn[0][1]); } else kn.forEach(([t, u], i) => LG.knopf(i * (w / 2 + 3), h - 50, w / 2 - 3, 50, t, Object.assign({ g: 16 }, u))); return; }
      const bw = w > 500 ? w - 152 : w; LG.kasten(0, 0, bw, w > 500 ? h : 94); LG.buehne(v.t1, 5, 5, q - 10, q - 10, k.kp <= 0); LG.wesen(k, q / 2, q - 11, q - 24, q - 24, { art: k.kp > 0 ? '' : 'skizze' }); const a = q + 6, b = bw - a - 12, z = LG.zustand(k); S(a, 23, LG.kurz(wesenName(k), b - B('Level 100', 14) - 10, 18), { g: 18, fett: true }); S(a + b, 23, 'Level ' + k.lv, { a: 'right', g: 14, c: F.braun }); typen(v, a, 32, b - (z && w > 500 ? 90 : 0)); S(a, 73, 'KP', { g: 14, fett: true }); S(a + b, 73, (z && w <= 500 ? z + ', ' : '') + k.kp + ' von ' + maxKP(k), { a: 'right', g: 14, c: z && w <= 500 ? F.rot : F.tinte }); LG.balken(a, 78, b, 10, k.kp / maxKP(k));
      if (w > 500) kn.reverse().forEach(([t, u], i) => LG.knopf(w - 144, i * (h / 2 + 3), 144, h / 2 - 3, t, u)); else kn.forEach(([t, u], i) => LG.knopf(i * (w / 2 + 3), h - 50, w / 2 - 3, 50, t, u)); } } } });
LG.seite('element', { ueber: true, titel: 'Welcher Typ?', hoehe: (w) => Math.ceil((TYPEN.length + 1) / Math.max(2, Math.floor(w / 118))) * 52, fokus: () => 'typ:' + (GFILTER.typ || 'alle'), male(w) {
  const sp = Math.max(2, Math.floor(w / 118)), b = (w - (sp - 1) * 6) / sp, zahl = (t) => SP.gehege.filter(k => hatTyp(k, t)).length; [null, ...TYPEN].forEach((t, i) => {
    const x = (i % sp) * (b + 6), y = Math.floor(i / sp) * 52, n = t ? zahl(t) : SP.gehege.length, an = GFILTER.typ === t; LG.kasten(x, y, b, 46, an ? 'gold' : n ? '' : 'blass'); if (t) { KS.X.save(); if (!n) KS.X.globalAlpha = .45; LG.bild(typMuenze(t), x + 7, y + 14, 18); KS.X.restore(); } S(x + (t ? 29 : 10), y + 28, t ? TYP_NAME[t] : 'Alle', { g: 14.5, c: n ? F.tinte : F.braun, fett: an }); S(x + b - 7, y + 28, n, { a: 'right', g: 14, c: F.braun });
    tippe(x, y, b, 46, () => { if (!n && t) return LG.sage('Vom Typ ' + TYP_NAME[t] + ' ist niemand hier.'); GFILTER.typ = t; LG.zurueck(); LG.rolle('feld', 0); }, 'typ:' + (t || 'alle')); }); LG.inhalt(Math.ceil((TYPEN.length + 1) / sp) * 52); } });

// ===================================================================
// Zeichen und Wegkünste
// ===================================================================
const ZR = [{ id: 'zeichen', t: 'Zeichen' }, { id: 'kunst', t: 'Wegkünste' }], zreiter = (w, h, o) => LG.reiter(0, 0, w, h, ZR, o.teil, (id) => { o.teil = id; LG.rolle('liste', 0); });
const zListe = () => { const p = (z) => WELT.findIndex(w => w.name === z.biotop); return ZEICHEN.slice().sort((a, b) => p(a) - p(b)); }, kunstBei = (g) => SP.team.find(q => g.kann(WESEN[q.nr]) && q.kp > 0) || SP.team.find(q => g.kann(WESEN[q.nr]));
function benutze(g) {
  if (!kunstDa(g)) return LG.sage('Das hast du noch nicht gelernt.', 'rot'); if (g.name === 'Ruf') return LG.aussen(rufen); if (!kunstBei(g)) return LG.sage('Dafür brauchst du die Wegkunst ' + g.name + ', aber niemand in deinem Team beherrscht sie. Das können: ' + g.wer + '.', 'rot');
  if (W.karte.innen) return LG.sage('Hier drinnen ist die Decke im Weg. Geh erst vor die Tür.', 'rot'); if (W.karte.keinFlug) return LG.sage('Etwas an diesem Ort hält den Wind fest. Geh ein Stück weiter weg.', 'rot'); LG.auf('ritt');
}
const kunstSatz = (g) => { const k = kunstBei(g); return !kunstDa(g) ? 'Noch nicht gelernt' : k ? wesenName(k) + ' kann das' : 'Niemand im Team kann das'; };
LG.seite('zeichen', { titel: 'Zeichen', vorgabe: { teil: 'zeichen', i: -1, j: 0 }, merkt: ['teil'],
  auf(o) { const Z = zListe(); if (o.i < 0) o.i = Math.max(0, Z.findIndex(z => z.name === SP.zeichen[SP.zeichen.length - 1])); },
  einteilen(Fe, R, o) { let { x, y, w, h } = R; if (!LG.kopfFrei()) { Fe('reiter', x, y, w, 46); y += 54; h -= 54; } if (hoch(R.art)) { const b = Math.min(o.teil === 'kunst' ? 218 : 196, h * .5); Fe('liste', x, y, w, h - b - 8, { rollt: true }); Fe('blatt', x - 4, y + h - b, w + 8, b); } else { const l = Math.round(w * .5); Fe('liste', x, y, l - 14, h, { rollt: true }); Fe('blatt', x + l, y, w - l, h); } },
  kopf: zreiter, fokus: (o) => o.teil === 'kunst' ? 'kunst:' + o.j : 'zeichen:' + o.i,
  felder: {
    reiter: { male: zreiter },
    liste: { male(w, h, o) {
      if (o.teil === 'kunst') { WEGKUENSTE.forEach((g, i) => { const da = kunstDa(g), k = da && kunstBei(g); LG.zeile(0, i * 60, w, 54, { bild: k ? (x, y, q) => LG.wesen(k, x + q / 2, y + q, q, q, { art: k.kp > 0 ? '' : 'skizze' }) : (x, y, q) => { rund(x + q / 2, y + q / 2, 15, da ? '#e8c8a0' : '#d8c49c'); S(x + q / 2, y + q / 2 + 7, da ? '!' : '?', { a: 'center', g: 19, c: F.braun, fett: true }); }, t: g.name, unter: kunstSatz(g), farbe: !da ? F.braun : k ? F.gruen : F.rot, art: i === o.j ? 'gold' : da ? '' : 'blass', tu: () => { o.j = i; }, id: 'kunst:' + i }); }); return LG.inhalt(WEGKUENSTE.length * 60); }
      const Z = zListe(), sp = w > 480 ? 5 : 3, b = (w - (sp - 1) * 7) / sp, rn = Math.ceil(Z.length / sp), ch = Math.max(96, Math.min(132, h / rn - 7)), g = ch - 40; Z.forEach((z, i) => { const x = (i % sp) * (b + 7), y = Math.floor(i / sp) * (ch + 7), da = SP.zeichen.includes(z.name), c = abzeichenBild(z.bild); LG.kasten(x, y, b, ch, i === o.i ? 'gold' : da ? '' : 'blass'); if (da) LG.bild(c, x + (b - g) / 2, y + 9, g); else { KS.X.save(); KS.X.globalAlpha = .55; LG.bild(schattenriss(c, 'abz' + z.bild, '#a88a5e'), x + (b - g) / 2, y + 9, g); KS.X.restore(); } S(x + b / 2, y + ch - 10, LG.kurz(z.biotop, b - 4, 14), { a: 'center', g: 14, c: da ? F.tinte : F.braun, fett: da }); tippe(x, y, b, ch, () => { o.i = i; }, 'zeichen:' + i); }); LG.inhalt(rn * (ch + 7) - 7); } },
    blatt: { male(w, h, o) {
      LG.pergament(0, 0, w, h, 18); const a = 16, b = w - 32; let y;
      if (o.teil === 'kunst') { const g = WEGKUENSTE[o.j], da = kunstDa(g), k = da && kunstBei(g), m = STIMMEN.find(z => g.lehrt ? z.wer === g.lehrt : z.name === g.zeichen) || ZEICHEN.find(z => z.name === g.zeichen), kn = g.nutzen && da ? 62 : 8; S(a, 32, g.name, { g: 20, fett: true }); y = LG.absatz(a, 38, b, da ? kunstText(g) : g.text + '. Das können: ' + g.wer + '.', { g: 15, max: Math.floor((h - kn - 66) / 20) }) + 4;
        S(a, Math.min(y + 16, h - kn - 8), LG.kurz(da ? kunstSatz(g) + '.' : (g.lehrt ? 'Lehrt ' + m.wer + ', ' : 'Kommt mit dem Zeichen, ') + m.ort + '.', b, 15), { g: 15, c: !da ? F.braun : k ? F.gruen : F.rot, fett: true }); if (kn > 8) LG.knopf(a - 2, h - 62, b + 4, 50, g.name === 'Ruf' ? 'Rufen' : 'Losfliegen', { gold: !!k, matt: !k, tu: () => benutze(g), id: 'knopf:kunst' }); return; }
      const z = zListe()[o.i], da = SP.zeichen.includes(z.name), g = WEGKUENSTE.find(q => q.zeichen === z.name); S(a, 32, LG.kurz(da ? z.name : 'Zeichen fehlt noch', b, 20), { g: 20, fett: true, c: da ? F.kopf : F.tinte }); S(a, 52, LG.kurz((da ? z.wer : '? ? ?') + ', ' + z.ort, b, 14.5), { g: 14.5, c: F.braun }); y = LG.absatz(a, 60, b, da ? z.vers ? 'Aus dem alten Lied: „' + z.vers + '“' : 'Die Halle von ' + z.biotop + ' ist bezwungen.' : z.wo, { g: 15.5 }) + 6; if (g) y = LG.absatz(a, y, b, 'Wegkunst ' + g.name + ': ' + g.text + '.', { g: 15, c: da ? F.gruen : F.braun }) + 6;
      if (da && STIMMEN.every(hatStimme) && ZEICHEN.every(q => q.spaet || SP.zeichen.includes(q.name))) LG.absatz(a, y, b, SP.flags.rat ? 'Du gehörst zum Rat der Hüter.' : 'Das Lied ist komplett. Im Gipfeldorf wartet jemand darauf.', { g: 15, c: F.kopf }); } } } });
const kunstText = (g) => g.lang.replace(' Wähl den Windritt im Menü unter Zeichen oder gleich den Ort auf der Karte.', ' Auch gleich von der Karte aus.').replace(' Wähl den Ruf im Menü unter Zeichen.', '');
LG.seite('ritt', { ueber: true, titel: 'Wohin soll es gehen?', hoehe: () => landeplaetze().length * 56, male(w) { landeplaetze().forEach((l, i) => { const b = biotopVon(l[1]); LG.zeile(0, i * 56, w, 50, { t: l[0], rechts: b ? b.name : '', tu: () => LG.aussen(async () => { await windFlug(l); return 'zu'; }), id: 'ziel:' + l[1] }); }); LG.inhalt(landeplaetze().length * 56); } });

// ===================================================================
// Ausweis
// ===================================================================
// iPad und Rechner haben darunter noch Platz: das Team als Gruppenbild und, wenn es reicht, die Zeichen
function ausweisUnten(w, y, h) {
  const Z = zListe(), mit = h > 250, zh = mit ? Math.min(150, Math.round(h * .32)) : 0, th = Math.min(h - zh - (mit ? 8 : 0), 330), T = SP.team, b = (w - 28) / T.length;
  LG.pergament(0, y, w, th, 21); T.forEach((k, i) => { const m = 14 + (i + .5) * b, n = wesenName(k); let g = 16; while (g > LG.g(13) && B(n, g) > b - 6) g = Math.max(LG.g(13), g - .5); LG.wesen(k, m, y + th - 36, Math.min(b - 10, 190), th - 54, { art: k.kp > 0 ? '' : 'skizze' }); S(m, y + th - 16, n, { a: 'center', g, c: k.kp > 0 ? F.tinte : F.braun }); tippe(m - b / 2, y + 6, b, th - 12, () => LG.auf('kreatur', { k }), 'krea:' + i); }); y += th;
  if (mit) { y += 8; LG.pergament(0, y, w, zh, 14); const zb = (w - 28) / Z.length, g = Math.min(zb - 8, zh - 28); Z.forEach((z, i) => { const c = abzeichenBild(z.bild), x = 14 + (i + .5) * zb - g / 2, a = y + (zh - g) / 2; if (SP.zeichen.includes(z.name)) return LG.bild(c, x, a, g); KS.X.save(); KS.X.globalAlpha = .5; LG.bild(schattenriss(c, 'abz' + z.bild, '#a88a5e'), x, a, g); KS.X.restore(); }); y += zh; }
  return y;
}
LG.seite('ausweis', { titel: 'Ausweis', male(w, h, o, art) {
  const min = Math.floor(SP.zeit / 60), Z = [['Marken', SP.geld + ' M'], ['Zeichen', SP.zeichen.length + ' von ' + ZEICHEN.length], ['Wegkünste', WEGKUENSTE.filter(kunstDa).length + ' von ' + WEGKUENSTE.length], ['Gebunden', Object.keys(SP.gebunden).length + ' von ' + WESEN_ANZAHL], ['Gesehen', Object.keys(SP.gesehen).length + ' von ' + WESEN_ANZAHL], ['Im Gehege', SP.gehege.length], ['Spielzeit', Math.floor(min / 60) + ':' + String(min % 60).padStart(2, '0') + ' Std.'], ['Gespeichert', LG.seitWann() || 'noch nie']];
  const neben = w > 480, q = neben ? 172 : 146, zwei = w > 600, H = neben ? zwei ? 204 : 256 : 176, ph = neben ? H : H + Z.length * 32 + 6; LG.pergament(0, 0, w, ph, 21); LG.buehne('ranke', 16, 16, q - 16, q); const b = figurBild(LOOK.spieler), g = Math.min((q - 26) / FIG_W, (q - 14) / FIG_H), m = 16 + (q - 16) / 2; KS.X.imageSmoothingEnabled = false; const u = KS.PX * KS.U, s = Math.max(1, Math.floor(g * u)) / u; KS.X.drawImage(b, 0, 0, FIG_W, FIG_H, Math.round((m - FIG_W * s / 2) * u) / u, Math.round((12 + q - FIG_H * s) * u) / u, FIG_W * s, FIG_H * s);
  if (neben) { const a = q + 24, bb = w - a - 18; S(a, 38, LG.kurz(SP.name, bb, 23), { g: 23, fett: true }); S(a + bb, 38, tageszeit(), { a: 'right', g: 15, c: F.braun }); S(a, 58, LG.kurz(W.karte.titel, bb, 14.5), { g: 14.5, c: F.braun }); const sp = zwei ? 2 : 1, zb = sp > 1 ? (bb - 20) / 2 : bb, zh = sp > 1 ? 32 : 22; Z.forEach(([t, v], i) => { const x = a + (sp > 1 ? i % 2 : 0) * (zb + 20), y = 70 + (sp > 1 ? Math.floor(i / 2) : i) * zh; re(x, y + zh - 2, zb, 1, 'rgba(112,70,40,.3)'); S(x, y + zh - 8, t, { g: 15, c: F.braun }); S(x + zb, y + zh - 8, v, { a: 'right', g: 15.5 }); }); }
  else { const a = q + 14, bb = w - a - 16; let y = 44; S(a, y, LG.kurz(SP.name, bb, 23), { g: 23, fett: true }); y = LG.absatz(a, y + 8, bb, W.karte.titel, { g: 15, c: F.braun, max: 3 }) + 2; LG.absatz(a, y, bb, tageszeit(), { g: 15, c: F.braun }); Z.forEach(([t, v], i) => { const z = H + i * 32; re(16, z - 4, w - 32, 1, 'rgba(112,70,40,.3)'); S(18, z + 17, t, { g: 15.5, c: F.braun }); S(w - 18, z + 17, v, { a: 'right', g: 16 }); }); }
  let y = ph + 10; y = spalten(w, y, [['Zeichen', { bild: symbolBild('zeichen'), tu: () => LG.auf('zeichen'), id: 'knopf:zeichen' }], ['Chronik', { bild: symbolBild('chronik'), tu: () => LG.auf('chronik'), id: 'knopf:chronik' }], ['Zu zweit', { tu: () => LG.auf('zuzweit'), id: 'knopf:zuzweit', gold: ZUZWEIT.stand !== 'aus' }]], w > 480 ? 3 : w > 340 ? 2 : 1); if (LG.gross && h - y > 116 && SP.team.length) y = ausweisUnten(w, y, h - y - 2); LG.inhalt(y); } });

// ===================================================================
// Optionen: jede wirkt sofort und bleibt auf dem Gerät
// ===================================================================
const kreuzWaehlbar = () => { const e = document.getElementById('steuer'), v = e.style.display; e.style.display = ''; const d = getComputedStyle(e).display !== 'none'; e.style.display = v; return d; };
let suchtUpdate = false;
const SCHALTER = [
  ['ton', 'Ton', 'Rufe, Schritte und alles, was klingt', () => tonAn, () => { tonAn = !tonAn; if (tonAn) { tonStart(); liedId = null; lied(W.karte.musik); klick(); } else if (liedZeit) clearTimeout(liedZeit); }],
  ['musik', 'Musik', 'Die Lieder der Orte', () => OPT.musik, () => { OPT.musik = !OPT.musik; }],
  ['kreuz', 'Steuerkreuz', 'Aus: Wischen, um zu laufen', () => mitKreuz, () => { setzeKreuz(!mitKreuz); LG.sage(mitKreuz ? 'Das Steuerkreuz ist wieder da. Du siehst es, sobald das Menü zu ist.' : 'Das Steuerkreuz ist weg. Wisch über den Bildschirm, um zu laufen.'); }, kreuzWaehlbar],
  ['voll', 'Vollbild', 'Die Welt füllt den ganzen Schirm', () => VOLL.gewollt(), () => VOLL.setze(!VOLL.gewollt()), () => VOLL.taugt()],
];
LG.seite('optionen', { titel: 'Optionen', auf() { PROBE.art = -1; }, fokus: () => 'opt:ton', male(w) {
  let y = 0; for (const [id, t, unter, an, um, da] of SCHALTER) { if (da && !da()) continue; const v = an(); LG.kasten(0, y, w, 58); S(12, y + 24, t, { g: 17, fett: true }); S(12, y + 43, LG.kurz(unter, w - 96, 13.5), { g: 13.5, c: F.braun }); schalter(w - 72, y + 14, v); tippe(0, y, w, 58, () => { um(); optMerken(); }, 'opt:' + id); y += 66; }
  LG.kasten(0, y, w, 122); S(12, y + 24, 'Texte laufen', { g: 17, fett: true }); LG.reiter(10, y + 34, w - 20, 44, TEXTTEMPO.map(([t], i) => ({ id: i, t })), OPT.text, (i) => { OPT.text = i; optMerken(); }); const T = 'So schnell laufen die Texte jetzt.', n = tempoZeigt(T); S(14, y + 104, T.slice(0, n), { g: 14, c: F.braun }); S(14 + LG.B(T.slice(0, n), 14), y + 104, T.slice(n), { g: 14, c: '#d8c8a4' }); y += 130;
  LG.zeile(0, y, w, 58, { t: 'Zu zweit spielen', unter: ZUZWEIT.freund ? 'Mit ' + ZUZWEIT.freund.name : 'Zwei Geräte, eine Welt', id: 'opt:zuzweit', tu: () => LG.auf('zuzweit') }); y += 66;
  LG.zeile(0, y, w, 58, { t: suchtUpdate ? 'Ich schaue nach ...' : 'Nach Update suchen', unter: UPDATE.neu ? 'Fassung ' + UPDATE.neu + ' ist da' : 'Du spielst Fassung ' + SPIEL_V, id: 'opt:update', tu: suche }); y += 68;
  y = LG.absatz(6, y, w - 12, 'Das Spiel speichert von selbst. Der Stand liegt ' + (WOLKE.bereit ? 'in deinem Claude Konto und wandert mit auf andere Geräte.' : 'in diesem Browser auf diesem Gerät.'), { g: 14, c: F.braun }); LG.inhalt(y + 6); } });
function schalter(x, y, an) { re(x, y, 62, 30, '#3a1e10'); re(x + 1, y + 1, 60, 28, an ? '#3f9444' : '#b8a27a'); re(x + 1, y + 1, 60, 2, 'rgba(255,255,255,.3)'); const k = an ? x + 34 : x + 3; re(k, y + 3, 25, 24, '#3a1e10'); re(k + 1, y + 4, 23, 22, '#fbf0d0'); re(k + 1, y + 22, 23, 4, '#d8bc8c'); S(an ? x + 18 : x + 45, y + 20, an ? 'an' : 'aus', { a: 'center', g: 13.5, c: an ? '#fffdf0' : F.tinte }); }
const PROBE = { t0: 0, art: -1 }; function tempoZeigt(T) { if (PROBE.art !== OPT.text) { PROBE.art = OPT.text; PROBE.t0 = performance.now(); } const n = Math.floor((performance.now() - PROBE.t0) * .06 * TEXTTEMPO[OPT.text][1]); if (n < T.length) setTimeout(() => { if (LG.offen && LG.SEITEN.optionen && LG.stand().zeigt === 'optionen') LG.neu(); }, 30); return n; }
async function suche() {
  if (suchtUpdate) return; suchtUpdate = true; LG.neu(); try { await updateSuchen(); } finally { suchtUpdate = false; } if (!LG.offen) return; LG.sage(UPDATE.neu ? 'Fassung ' + UPDATE.neu + ' ist da. Oben in der Leiste kannst du sie laden.' : 'Du hast die neueste Fassung, die ich finden kann: Nummer ' + SPIEL_V + '.', 'gut');
}

// ===================================================================
// Ei im Team. Regeln und Lauschen in js/08o_eier.js
// ===================================================================
const EIWORT = ['Es ist still.', 'Es ist warm.', 'Es wackelt.', 'Es klopft.'];
LG.seite('ei', { titel: 'Ei', vorgabe: { i: 0 }, gilt: (o) => o.i < eiZahl(),
  einteilen(Fe, R, o) { let { x, y, w, h } = R; if (R.art === 'hoch') { Fe('leiste', x, y, w, 58); y += 66; h -= 66; } if (hoch(R.art)) { const bh = h < 560 ? 124 : 160; Fe('bild', x, y, w, bh); Fe('text', x, y + bh + 8, w, h - bh - 74, { rollt: true }); Fe('knoepfe', x, y + h - 50, w, 50); } else { const l = Math.round(w * .36); Fe('bild', x, y, l, h - 58); Fe('text', x + l + 16, y, w - l - 16, h - 60, { rollt: true }); Fe('knoepfe', x, y + h - 50, w, 50); } },
  kopf(w, h, o, art) { if (art === 'quer') leiste(w, h, o, 'ei'); }, fokus: () => 'knopf:Lauschen',
  felder: {
    leiste: { male(w, h, o) { leiste(w, h, o, 'ei'); } },
    bild: { male(w, h, o) { const e = eiVon(o.i); if (!e) return; const n = eier.stufeVon(e), g = Math.min(h - 34, w * .8), b = h > g + 80 ? 60 : 14; LG.buehne('schlicht', 0, 0, w, h); KS.X.fillStyle = 'rgba(60,34,18,.3)'; KS.X.beginPath(); KS.X.ellipse(w / 2, h - b - 4, g * .3, 8, 0, 0, 7); KS.X.fill(); eiBild(e, w / 2, h - b, g); for (let q = 0; q < 4; q++) { rund(w - 18, h - 20 - q * 18, 7, '#3a1e10'); rund(w - 18, h - 20 - q * 18, 5.5, q <= n ? '#e8843a' : '#e8d8b4'); } } },
    text: { male(w, h, o) { const e = eiVon(o.i); if (!e) return; let y = 0; const Z = (t, q) => { y = LG.absatz(4, y, w - 8, t, Object.assign({ g: 15.5 }, q)) + 6; }, n = eier.stufeVon(e), g = eier.glutDabei(); Z(EIWORT[n], { g: 20, fett: true }); Z(eier.ZUSTAND_SATZ[n]); Z(eier.nochEtwa(e), { fett: true, c: F.kopf }); if (!eier.wartet(e)) Z(e.warm > 0 ? 'Das Gericht hält noch ' + e.warm + ' Schritte warm.' : 'Etwas Warmes daneben, und es geht schneller.', { c: F.braun }); if (g) Z(wesenName(g) + ' wärmt mit. Jeder zweite Schritt zählt doppelt.', { c: F.gruen });
      y = LG.abschnitt(0, y + 2, w, 'Woher') + 2; Z(e.von && e.von[0] === e.von[1] ? 'Beide Eltern sind ' + WESEN[e.von[0]].name + '.' : e.von ? 'Aus dem Nest von ' + WESEN[e.von[0]].name + ' und ' + WESEN[e.von[1]].name + '.' : eier.HERKUNFT[e.art] || 'Aus einem Nest auf dem Hof.'); Z(e.tipp ? 'Dein Tipp: ' + (SP.gesehen[e.tipp] ? WESEN[e.tipp].name : 'das ohne Namen') + '.' : 'Du hast noch nicht geraten, wer da drin ist. Lauschen hilft.', { c: F.braun }); LG.inhalt(y); } },
    knoepfe: { male(w, h, o) { const e = eiVon(o.i); if (!e) return; knoepfe(w, h, [['Lauschen', { gold: true, tu: () => LG.aussen(() => eier.lauschen(e)) }], ['Warm halten', { matt: e.warm > 0, tu: () => { if (e.warm > 0) return LG.sage('Das letzte Gericht hält noch ' + e.warm + ' Schritte. Zu heiß mag es niemand.'); if (!eier.warmDa().length) return LG.sage('Du hast nichts Warmes dabei. Ein Gluttopf hält am längsten, eine Glubeere tut es zur Not.'); LG.auf('eiwarm', { i: o.i }); } }], ['Zurückgeben', { tu: () => LG.auf('eiweg', { i: o.i }) }]]); } } } });
LG.seite('eiwarm', { ueber: true, titel: 'Was kommt daneben?', auf(o) { o.e = eiVon(o.i); }, gilt: (o) => eier.stand().korb.includes(o.e), hoehe: () => eier.warmDa().length * 60 + 26, male(w, h, o) {
  let y = LG.absatz(2, 0, w - 4, 'So lange zählt jeder Schritt doppelt:', { g: 14, c: F.braun }) + 6; for (const id of eier.warmDa()) { LG.zeile(0, y, w, 54, { bild: dingBild(id), t: ITEMS[id].name, unter: eier.WARM[id] + ' Schritte', rechts: 'x' + SP.beutel[id], id: 'ding:' + id, tu: () => { const e = o.e; if (!eier.stand().korb.includes(e) || e.warm > 0 || !(SP.beutel[id] > 0)) return; gib(id, -1); e.warm = eier.WARM[id]; ton(60, .4, 'triangle', .06); ton(67, .5, 'sine', .06); fertigMit(ITEMS[id].name + ' kommt neben das Ei, gut eingewickelt. Die nächsten ' + e.warm + ' Schritte zählen doppelt.'); } }); y += 60; } LG.inhalt(y); } });
LG.seite('eiweg', { ueber: true, titel: 'Das Ei an Henna geben?', auf(o) { o.e = eiVon(o.i); }, gilt: (o) => eier.stand().korb.includes(o.e), hoehe: (w) => LG.zeilen('Bei ihr wird es nicht wärmer, aber auch nicht kälter. Du kannst es im Nesthof wieder holen.', w - 4, 16).length * 22 + 122, fokus: () => 'knopf:bleib', male(w, h, o) {
  const y = LG.absatz(2, 0, w - 4, 'Bei ihr wird es nicht wärmer, aber auch nicht kälter. Du kannst es im Nesthof wieder holen.', { g: 16 }) + 10; LG.knopf(0, y + 58, w, 50, 'Nein, ich trage es', { gold: true, tu: LG.zurueck, id: 'knopf:bleib' }); LG.knopf(0, y, w, 50, 'Ja, zu Henna', { id: 'knopf:weg', tu: () => {
    const S0 = eier.stand(), i = S0.korb.indexOf(o.e); if (i < 0) return; S0.lager.push(S0.korb.splice(i, 1)[0]); LG.zurueck(); if (eiZahl()) LG.o('ei').i = 0; else LG.geh('kreatur', { k: SP.team[0] }); LG.sage(W.karte.id.startsWith('nesthof') ? 'Du legst es Henna ins Stroh. Sie deckt es zu und schaut dabei weg.' : 'Du hängst den Korb an den nächsten Wegweiser. Henna findet ihn. Sie findet immer alles, was Eier hat.'); } }); LG.inhalt(y + 108); } });

// ===================================================================
// Teamwahl im Kampf und beim Lernen: große Karten über den ganzen Schirm
// ===================================================================
const twGrund = (o, k) => !o.kampf ? '' : k.kp <= 0 ? wesenName(k) + ' kann nicht mehr kämpfen.' : K && k === K.ich.k ? wesenName(k) + ' kämpft schon.' : '', twSpalten = () => KS.format === 'hoch' ? 1 : 2;
LG.seite('teamwahl', { allein: true, titel: (o) => o.titel, muss: (o) => !o.ab, vorgabe: { i: 0, ab: true, kampf: false },
  einteilen(Fe, R) { const { x, y, w, h } = R; Fe('karten', x, y, w, h - 60, { rollt: true }); Fe('knopf', x, y + h - 52, w, 52); }, zurueck(o) { if (o.ab) return false; LG.sage('Jemand muss jetzt hinaus.'); return true; }, fokus: (o) => 'krea:' + o.i,
  felder: {
    karten: { male(w, h, o) { const T = SP.team, sp = twSpalten(), rn = Math.ceil(T.length / sp), b = (w - (sp - 1) * 10) / sp, zh = Math.max(78, Math.min(150, h / Math.max(sp > 1 ? 3 : 6, rn) - 6)); T.forEach((k, i) => {
      const x = (i % sp) * (b + 10), y = Math.floor(i / sp) * (zh + 6), v = WESEN[k.nr], tot = k.kp <= 0, q = Math.min(zh - 8, b * .36), z = LG.zustand(k), kaempft = o.kampf && K && k === K.ich.k; LG.kasten(x, y, b, zh, i === o.i ? 'gold' : tot ? 'blass' : ''); LG.buehne(v.t1, x + 4, y + 4, q, zh - 8, tot); LG.wesen(k, x + 4 + q / 2, y + zh - 10, q - 12, zh - 20, { art: tot ? 'skizze' : '' });
      const a = x + q + 14, c = b - q - 26, m = y + zh / 2; let r = x + b - 10; if (z || kaempft) r -= LG.schild(r, m - 35, z || 'kämpft', z ? 'rot' : 'still', 'right') + 6; S(a, m - 20, LG.kurz(wesenName(k), r - a, 18), { g: 18, fett: true, c: tot ? F.braun : F.tinte }); typen(v, a, m - 13, c - 50); S(a + c, m + 1, 'Lv ' + k.lv, { a: 'right', g: 14, c: F.braun }); const kp = k.kp + ' von ' + maxKP(k), kb = B(kp, 14) + 10; LG.balken(a, m + 14, c - kb, 12, k.kp / maxKP(k)); S(a + c, m + 25, kp, { a: 'right', g: 14 });
      tippe(x, y, b, zh, () => { if (o.i === i && !twGrund(o, k)) return LG.fertig(i); o.i = i; }, 'krea:' + i); }); LG.inhalt(rn * (zh + 6) - 6); } },
    knopf: { male(w, h, o) { const k = SP.team[o.i], g = twGrund(o, k), zwei = o.ab && w > 0, b = zwei ? Math.min(150, w * .34) : 0; if (zwei) LG.knopf(0, 0, b, h, o.kampf ? 'Zurück' : 'Niemand', { tu: () => LG.fertig(null), id: 'knopf:nein' }); LG.knopf(b + (b ? 8 : 0), 0, w - b - (b ? 8 : 0), h, o.kampf ? wesenName(k) + ' schicken' : wesenName(k), { gold: !g, matt: !!g, tu: () => g ? LG.sage(g, 'rot') : LG.fertig(o.i), id: 'knopf:schicken' }); } } } });
LG.teamwahl = async function (o) {
  const s = { titel: o.titel, i: Math.max(0, Math.min(SP.team.length - 1, o.start || 0)), ab: o.ab !== false, kampf: !!K };
  for (let nochmal = false; ; nochmal = true) {
    const p = LG.auf('teamwahl', s), f = UI[UI.length - 1], q = LG.o('teamwahl'), n = SP.team.length; if (nochmal) LG.sage('Jemand muss jetzt kämpfen.', 'rot'); f.merk = 'team'; f.zeiger = () => q.i;      // Tasten: Pfeile wählen, A schickt los, B geht zurück
    f.taste = (t) => { const sp = twSpalten(), a = q.i; if (t === 'left') q.i = (q.i + n - 1) % n; else if (t === 'right') q.i = (q.i + 1) % n; else if (t === 'up') q.i = q.i >= sp ? q.i - sp : q.i; else if (t === 'down') q.i = q.i + sp < n ? q.i + sp : q.i; else if (t === 'a') { klick(); return LG.fertig(q.i); } else if (t === 'b' || t === 'm') return LG.zurueck(); if (a !== q.i) { ton(76, .03, 'square', .03); KS.setzeFokus('krea:' + q.i); } };
    const i = await p; if (i !== null) return i; if (s.ab) return -1; s.i = q.i; }
};
}
// Eine Kreatur aus dem Team wählen: { titel, start, ab }. ab: false, wenn man wählen muss. Gibt den Platz zurück, -1 heißt niemand
function teamListe(o) { return LG.teamwahl(o); }
