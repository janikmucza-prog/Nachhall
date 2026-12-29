'use strict';
// ===================================================================
// NACHHALL  -  Seiten 'kampfbeutel' und 'laden', beide ohne Lager über den ganzen Schirm
// Wie man eine Seite oder einen Gegenstand einträgt, steht in docs/menue.md.
// Schnittstelle und Malhilfen stehen am Kopf von js/08s_grund.js. Zeile und Blatt kommen aus js/08s_blatt.js (LG.dingZeile, LG.dingBlatt), hier kommt nur die Theke darunter dazu.
// ===================================================================
// kampfBeutel(wild)                       gibt den Zug zurück: { art: 'siegel', id } oder { art: 'mittel', id, k }, sonst null. Der Kampf (js/07_kampf.js) ruft das
// EREIGNIS.kraemer(f), handel(waren, wer, hallo, tschuess)      Gruß, Laden, Abschied. Jeder Laden im Spiel geht durch eine der beiden
{
const { S, B, F } = LG, hoch = (art) => art === 'hoch' || art === 'lang';
// Liste links oder oben, Blatt, darunter die Theke (th hoch) mit allem, was man tut. Reiter stehen auf dem Handy quer im Kopf
function aufteilen(F, R, th, reiter, bmax) {
  let { x, y, w, h } = R; if (reiter && !LG.kopfFrei()) { const rh = LG.gross ? 56 : 48; F('reiter', x, y, w, rh); y += rh + 8; h -= rh + 8; }
  if (hoch(R.art)) { const frei = h - th - 16, b = Math.round(Math.max(Math.min(150, frei * .5), Math.min(bmax || (R.art === 'lang' ? 330 : 262), frei * .52))); F('liste', x, y, w, frei - b, { rollt: true }); F('blatt', x - 4, y + frei - b + 8, w + 8, b); F('theke', x, y + h - th, w, th); }
  else { const l = Math.round(w * (R.art === 'breit' ? .5 : .47)); F('liste', x, y, l - 16, h, { rollt: true }); F('blatt', x + l, y, w - l, h - th - 8); F('theke', x + l, y + h - th, w - l, th); }
}
// Der Satz über dem Knopf. Rot sagt er, warum es nicht geht, und wer trotzdem drückt, bei dem wird er zum roten Schild. Keine Meldung: die läge auf der Liste
const satz = (o, w, y, t, c) => { let g = LG.g(15); while (g > LG.g(13) && B(t, g) > w - 16) g = Math.max(LG.g(13), g - .5); t = LG.kurz(t, w - 16, g); if (c === F.rot && o.nein) return LG.schild(w / 2, y - 15.5, t, 'rot', 'center'); S(w / 2, y, t, { a: 'center', g, c }); }, nein = (o) => { o.nein = true; ton(50, .12, 'triangle', .05); };
// Zeilen mit Überschriften. L: [{ kopf: 'Wort' }] oder [{ id, ... }]
function maleListe(w, h, L, an, tu, leer, o, wer) {
  if (!L.length) { LG.absatz(8, 14, w - 16, leer, { g: 16, c: F.braun, a: 'center' }); return LG.inhalt(80); }
  let y = 0, da = null; for (const z of L) if (z.kopf) { LG.abschnitt(0, y, w, z.kopf); y += 28; } else { const q = { an: z.id === an, rechts: z.rechts, schild: z.schild, tu: () => { LG.sprung(z.id === an); tu(z.id); } }, zh = LG.dingHoch(w, z.id, q); LG.dingZeile(0, y, w, zh, z.id, q); if (q.an) da = [y, zh]; y += zh + 6; }
  LG.inhalt(y - 6); if (o.zeig) { o.zeig = false; if (da && da[0] + da[1] > h) LG.zeige('liste', 0, da[0], 10, da[1]); } if (wer && LG.gross && h - y > 170) stand(w, h, y, wer, L.filter(z => z.id).map(z => z.id));
}
// Ist unter wenigen Waren noch Platz (iPad, Rechner), steht dort der Stand: Regal mit der Ware, davor, wem er gehört
function stand(w, h, y0, wer, L) {
  const f = (W.fig || []).concat(W.karte.figuren || []).find(q => q.name === wer) || (W.fig || []).find(q => q.fn === 'kraemer'), look = f && (typeof f.look === 'string' ? LOOK[f.look] : f.look); if (!look) return;
  const { X, re, holz } = KS, u = KS.PX * KS.U, bh = Math.min(340, h - y0 - 14), y = h - bh, g = Math.max(1, Math.floor(Math.min(4.2, (bh - 66) / 26) * u)) / u, b = FIG_W / 2 * g, fh = FIG_H / 2 * g, th = 46, mitte = w / 2, seite = (w - b * 1.25) / 2 - 14;
  re(0, y, w, bh, '#3a1e10'); re(1, y + 1, w - 2, bh - 2, '#c08a3c'); re(3, y + 3, w - 6, bh - 6, '#6a4226'); for (let x = 3; x < w - 3; x += 26) re(x, y + 3, 1, bh - 6, 'rgba(30,14,8,.35)'); const l = X.createRadialGradient(mitte, y + bh * .35, 10, mitte, y + bh * .35, w * .5); l.addColorStop(0, 'rgba(255,206,120,.55)'); l.addColorStop(1, 'rgba(255,206,120,0)'); X.fillStyle = l; X.fillRect(3, y + 3, w - 6, bh - 6);
  const rn = bh > 210 ? 2 : 1, zh = (bh - th - 12) / rn, q = Math.min(38, zh - 18), sp = Math.max(1, Math.floor(seite / (q + 8))); for (let r = 0; r < rn; r++) for (const s of [0, 1]) { const x = s ? w - 12 - seite : 12, v = y + 8 + (r + 1) * zh - 8; re(x, v, seite, 5, '#a8743c'); re(x, v + 5, seite, 3, '#3a1e10'); for (let i = 0; i < sp; i++) LG.ding(L[(i + sp * (s + 2 * r)) % L.length], x + (i + .5) * seite / sp - q / 2, v - q + 1, q); }
  X.save(); X.beginPath(); X.rect(3, y + 3, w - 6, bh - th); X.clip(); X.imageSmoothingEnabled = false; X.drawImage(figurBild(look), 0, 0, FIG_W, FIG_H, Math.round((mitte - b / 2) * u) / u, Math.round((h - th + g * 5 - fh) * u) / u, b, fh); X.restore(); holz(3, h - th, w - 6, th - 3, 7); re(3, h - th, w - 6, 3, '#e8b868'); re(3, h - th + 3, w - 6, 2, '#5a3418');
}
const muenze = (x, y, g) => { const m = x + g / 2, n = y + g / 2, r = g * .4; KS.rund(m, n, r + 1.5, '#5a3410'); KS.rund(m, n, r, '#e8b440'); KS.rund(m, n, r * .72, '#b07a20'); KS.rund(m, n, r * .6, '#ffdc78'); KS.re(m - r * .16, n - r * .34, r * .32, r * .68, '#a06a18'); };      // eine Marke, für Verkaufen

// ===================================================================
// Kampfbeutel: vier Fächer, unten wer es bekommt. Ein Tipp wählt, der Knopf tut es
// ===================================================================
const KF = [['siegel', 'Siegel', 'siegel', 'Kein Siegel mehr. Jeder Krämer hat welche.'], ['heilung', 'Heilung', 'kraeutersud', 'Kein Tee und kein Sud. Jeder Krämer hat welchen.'], ['beeren', 'Beeren', 'ernte_radieschen', 'Keine Beeren. In jedem Dorf steht ein Beet.'], ['kueche', 'Küche', 'koch_suppe', 'Noch nichts gekocht. In jedem Rasthaus steht ein Kessel.']];
const kfach = (id) => { const f = LG.fach(id); return f === 'garten' ? ITEMS[id].beet === 'ernte' ? 'beeren' : '' : f; }, kinhalt = (f) => Object.keys(ITEMS).filter(id => SP.beutel[id] > 0 && kfach(id) === f), essen = (it) => it.koch || it.roh;
const kwahl = (o) => { const L = kinhalt(o.fach); return L.includes(o.id) ? o.id : L[0] || null; };
const alle = (id) => { const q = essen(ITEMS[id]); return !!(q && q.team); }, nieImKampf = (id) => { const q = essen(ITEMS[id]); return !!q && !!(q.duft || (q.lieb && !q.heil)); };      // Duftkuchen, Bissen, Dunbeere: nicht im Kampf
// Womit der Beutel aufgeht: im selben Kampf dort, wo man zuletzt war. Sonst gegen Wilde bei den Siegeln, es sei denn, wer kämpft, ist schon halb am Ende
let ZULETZT = null; const kStart = (o) => { if (ZULETZT && ZULETZT.kampf === K) return Object.assign(o, { fach: ZULETZT.fach, id: ZULETZT.id }); const k = K && K.ich && K.ich.k; o.id = null; o.fach = o.wild && !(k && (k.kp <= maxKP(k) / 2 || k.zustand) && kinhalt('heilung').some(id => !hilftNicht(ITEMS[id], k))) ? 'siegel' : 'heilung'; };
// Warum es gerade nicht geht, oder ''.
function grund(o, id, k) { const it = ITEMS[id]; if (it.bind) return o.wild ? '' : 'Kreaturen anderer lassen sich nicht binden.'; if (nieImKampf(id)) return 'Dafür ist gerade zu viel los.'; return hilftNicht(it, k); }
const empfaenger = (o, id) => { if (SP.team.includes(o.k)) return o.k; const hilft = (k) => !hilftNicht(ITEMS[id], k); return hilft(K.ich.k) ? K.ich.k : SP.team.find(hilft) || K.ich.k; };
const kreiter = () => KF.map(([id, t, d]) => ({ id, t, bild: dingBild(d) })), knimm = (f) => { const o = LG.o('kampfbeutel'); o.fach = f; o.id = o.k = null; o.nein = false; LG.rolle('liste', 0); };
function kampfTheke(w, h, o) {
  const id = kwahl(o); if (!id) return LG.knopf(0, h - 50, w, 50, 'Zurück in den Kampf', { tu: LG.zurueck, id: 'knopf:blatt' }); const it = ITEMS[id], T = SP.team, kh = h - 50 - 30;
  if (it.bind) {                                     // wen es trifft: die wilde Kreatur mit ihrem Balken, wie sie im Kampf steht
    const k = K.er.k, g = grund(o, id), hoch = kh > 170, a = hoch ? w : Math.min(150, w * .42), bh = hoch ? kh - 48 : kh, x = hoch ? 12 : a + 2, m = hoch ? kh - 24 : kh / 2, z = LG.zustand(k), n = LG.kurz(wesenName(k), w - x - 60 - (hoch ? 0 : 60), 17); LG.kasten(0, 0, w, kh); LG.buehne(WESEN[k.nr].t1, 5, 5, a - 10, bh - 10, !!g); LG.wesen(k, a / 2, bh - (hoch ? 14 : 7), a - 24, bh - (hoch ? 28 : 14), { blass: !!g });
    S(x, m - 6, n, { g: 17, fett: true }); S(x + 8 + B(n, 17), m - 6, 'Lv ' + k.lv, { g: 13, c: F.braun }); LG.balken(x, m + 3, w - x - 12, 12, k.kp / maxKP(k)); if (z) LG.schild(w - 8, m - (hoch ? 21 : 25), z, 'rot', 'right');
    satz(o, w, kh + 20, g || (k.kp > maxKP(k) / 2 && !k.zustand ? 'Geschwächt lässt sie sich leichter binden.' : 'Noch ' + SP.beutel[id] + ' davon im Beutel.'), g ? F.rot : F.braun); return LG.knopf(0, h - 50, w, 50, 'Werfen', { gold: !g, matt: !!g, bild: dingBild(id), id: 'knopf:blatt', tu: () => g ? nein(o) : LG.fertig({ art: 'siegel', id }) });
  }
  const team = alle(id), nie = nieImKampf(id), k = team ? K.ich.k : empfaenger(o, id), g = grund(o, id, k), zwei = kh > 220, n = zwei ? 3 : Math.max(4, T.length), rh = zwei ? (kh - 6) / 2 : kh, bw = (w - (n - 1) * 5) / n;      // auf dem iPad quer zwei Reihen, sonst alle nebeneinander
  T.forEach((q, i) => {                              // das Team als kleine Karten. Grün: hilft hier
    const nm = bw > 84, u = nm ? 40 : 20, x = (i % n) * (bw + 5), y = Math.floor(i / n) * (rh + 6), gut = !nie && (team ? !g && q.kp > 0 : !hilftNicht(it, q)), an = !team && !nie && q === k; LG.kasten(x, y, bw, rh, an ? 'gold' : gut ? 'gruen' : 'blass'); if (an) { KS.re(x, y + rh - 4, bw, 4, '#d8902e'); }
    LG.wesen(q, x + bw / 2, y + rh - u, bw - 8, rh - u - 6, { art: q.kp > 0 ? '' : 'skizze', blass: !gut && !an }); if (q.kp > 0 && q.zustand) KS.rund(x + bw - 9, y + 9, 5, '#c8432e'); if (nm) S(x + bw / 2, y + rh - 23, LG.kurz(wesenName(q), bw - 8, 14), { a: 'center', g: 14, fett: an, c: gut || an ? F.tinte : F.braun }); LG.balken(x + 5, y + rh - 16, bw - 10, 9, q.kp / maxKP(q), { dazu: an && it.heil ? Math.min(it.heil, maxKP(q) - q.kp) / maxKP(q) : an && essen(it) && essen(it).heil ? Math.min(essen(it).heil, maxKP(q) - q.kp) / maxKP(q) : 0 });
    if (!team) LG.tippe(x, y, bw, rh, () => { o.k = q; o.nein = false; }, 'krea:' + i); });
  const z = LG.zustand(k); satz(o, w, kh + 20, g || (team ? 'Alle bekommen etwas davon.' : wesenName(k) + ', ' + k.kp + ' von ' + maxKP(k) + ' KP' + (z ? ', ' + z : '')), g ? F.rot : F.tinte);
  LG.knopf(0, h - 50, w, 50, nie ? 'Nicht im Kampf' : team ? 'Allen geben' : B('An ' + wesenName(k) + ' geben', 15) + 50 <= w ? 'An ' + wesenName(k) + ' geben' : wesenName(k) + ' geben', { gold: !g, matt: !!g, bild: dingBild(id), id: 'knopf:blatt', tu: () => g ? nein(o) : LG.fertig({ art: 'mittel', id, k }) });
}
LG.seite('kampfbeutel', { allein: true, titel: 'Beutel', vorgabe: { fach: 'siegel', id: null, wild: false }, zu(o) { ZULETZT = { kampf: K, fach: o.fach, id: o.id }; },
  einteilen(F, R) { aufteilen(F, R, R.h < 300 ? 140 : R.art === 'hoch' || R.art === 'quer' ? 152 : R.art === 'breit' ? Math.max(204, Math.min(380, R.h - 64 - 220)) : 204, true, R.art === 'lang' ? 230 : 160); },
  kopf(w, h, o) { LG.reiter(0, 0, w, h, kreiter(), o.fach, knimm); },
  auf(o) { kStart(o); o.k = null; o.nein = false; if (!kinhalt(o.fach).length || (!o.wild && o.fach === 'siegel')) { const f = KF.map(z => z[0]).filter(f => o.wild || f !== 'siegel').find(f => kinhalt(f).length); if (f) o.fach = f; } o.zeig = true; },
  zurueck: (o) => !!kwahl(o) && LG.zurListe('ding:' + kwahl(o)), fokus: (o) => kwahl(o) ? 'ding:' + kwahl(o) : 'reiter:' + o.fach,
  felder: {
    reiter: { male(w, h, o) { LG.reiter(0, 0, w, h, kreiter(), o.fach, knimm); } },
    liste: { male(w, h, o) { maleListe(w, h, kinhalt(o.fach).map(id => ({ id })), kwahl(o), (id) => { o.id = id; o.k = null; o.nein = false; }, KF.find(f => f[0] === o.fach)[3], o); } },
    blatt: { male(w, h, o) { if (kwahl(o)) LG.dingBlatt(0, 0, w, h, kwahl(o), {}); } },
    theke: { male: kampfTheke } } });

// ===================================================================
// Laden: o.waren, dazu beim Krämer o.kauftAn (Verkaufen) und o.saat (Saatgut). Links die Ware, rechts Blatt, Menge und Knopf
// ===================================================================
const GRUPPEN = [['siegel', 'Siegel'], ['heilung', 'Heilung'], ['entwicklung', 'Entwicklung'], ['kueche', 'Küche'], ['garten', 'Garten'], ['werkzeug', 'Werkzeug'], ['schlaefer', 'Schläfer'], ['andenken', 'Andenken']];
const meins = () => Object.keys(ITEMS).filter(id => SP.beutel[id] > 0 && ITEMS[id].preis), wert = (o, id) => o.teil === 'verkaufen' ? BESCHRIFTUNG.verkauf(id) : ITEMS[id].preis;      // Ankauf zum halben Preis, Saat zu einem Zehntel, wie immer
function ware(o) {
  const z = (id) => ({ id, rechts: wert(o, id) + ' M', schild: o.teil === 'verkaufen' ? ['x' + SP.beutel[id], 'still'] : SP.beutel[id] ? ['hast ' + SP.beutel[id], 'still'] : null }); if (o.teil !== 'verkaufen') return (o.teil === 'saat' ? o.saat : o.waren).map(z);
  const L = meins(), aus = []; for (const [f, t] of GRUPPEN) { const M = L.filter(id => LG.fach(id) === f); if (M.length) aus.push({ kopf: t }, ...M.map(z)); } const rest = L.filter(id => !GRUPPEN.some(g => g[0] === LG.fach(id))); return aus.concat(rest.map(z));
}
const ids = (o) => ware(o).filter(z => z.id).map(z => z.id), lwahl = (o) => { const L = ids(o); return L.includes(o.id) ? o.id : o.leer ? null : L[0] || null; }, hoechst = (o, id) => o.teil === 'verkaufen' ? SP.beutel[id] || 0 : Math.min(99, Math.floor(SP.geld / wert(o, id)));
const lreiter = (o) => [{ id: 'kaufen', t: 'Kaufen', bild: symbolBild('beutel') }].concat(o.kauftAn ? { id: 'verkaufen', t: 'Verkaufen', bild: muenze } : [], o.saat ? { id: 'saat', t: 'Saatgut', bild: dingBild('saat_radieschen') } : []), lnimm = (t) => { const o = LG.o('laden'); o.teil = t; o.id = null; o.leer = false; o.n = 1; o.satz = ''; o.nein = false; LG.rolle('liste', 0); };      // o.leer: nichts gewählt, bis man selbst etwas antippt
function handle(o, id, n) {                          // das Geschäft selbst
  const was = o.teil === 'verkaufen', p = wert(o, id); if (n < 1 || n > hoechst(o, id)) return; SP.geld += was ? n * p : -n * p; gib(id, was ? -n : n); ton(84, .08, 'square', .05); setTimeout(() => ton(88, .12, 'square', .05), 70);
  o.satz = (n > 1 ? n + ' ' : '') + ITEMS[id].name + (was ? ' verkauft, ' + n * p + ' M bekommen.' : ' gekauft. Du hast jetzt ' + SP.beutel[id] + '.'); o.n = 1; o.nein = false; if (was && !SP.beutel[id]) { o.id = null; o.leer = true; }      // das letzte Stück ist weg: der nächste Tipp verkauft nicht einfach das Nächste
}
function ladenTheke(w, h, o) {
  const id = lwahl(o), was = o.teil === 'verkaufen';
  if (!id && ids(o).length) { satz(o, w, KS.format === 'quer' ? 15 : 66, o.satz || (was ? 'Tipp an, was du verkaufen willst.' : 'Tipp an, was du brauchst.'), o.satz ? F.gruen : F.braun); return LG.knopf(0, h - 50, w, 50, was ? 'Verkaufen' : 'Kaufen', { matt: true, id: 'knopf:blatt', tu: () => { o.satz = ''; ton(50, .12, 'triangle', .05); } }); }
  if (!id) { if (o.satz) S(w / 2, h - 66, LG.kurz(o.satz, w - 4, 15), { a: 'center', g: 15, c: F.gruen }); return LG.knopf(0, h - 50, w, 50, 'Lieber einkaufen', { id: 'knopf:blatt', tu: () => { lnimm('kaufen'); o.leer = true; } }); }
  const p = wert(o, id), max = hoechst(o, id), n = o.n = Math.max(1, Math.min(max || 1, o.n || 1)), arm = !max, flach = KS.format === 'quer', mh = flach ? 50 : 46, my = flach ? h - 50 : 0, schmal = flach && was && w < 370, lu = schmal ? 3 : 5, kb = schmal ? 96 : flach ? Math.max(118, w * .32) : w, mb = flach ? w - kb - 6 : w, da = SP.beutel[id] || 0;      // Handy quer: Menge und Knopf in einer Reihe, damit das Blatt Platz hat
  const setz = (v) => { const a = o.n; o.n = Math.max(1, Math.min(max || 1, v)); o.satz = ''; ton(a === o.n ? 44 : 76, .03, 'square', .03); }, eng = flach && mb < 260, M = flach && (was || eng) ? [[-1, '-1'], null, [1, '+1'], [10, '+10']].concat(was ? [['alle', 'Alle']] : []) : [[-10, '-10'], [-1, '-1'], null, [1, '+1'], [10, '+10']].concat(was ? [['alle', 'Alle']] : []), bw = Math.max(Math.ceil(44 / Math.min(1, KS.U) * 10) / 10, Math.min(64, (mb - (flach ? 56 : 98) - (M.length - 1) * lu) / (M.length - 1))), mw = mb - (M.length - 1) * (bw + lu);
  let x = 0; for (const k of M) { if (!k) { LG.kasten(x, my, mw, mh); S(x + mw / 2, my + 24, n, { a: 'center', g: 22, fett: true }); S(x + mw / 2, my + 40, max ? 'von ' + max : 'zu teuer', { a: 'center', g: 13, c: max ? F.braun : F.rot }); x += mw + lu; continue; } const [d, t] = k, ziel = d === 'alle' ? max : n + d, matt = arm || (d === 'alle' || d > 0 ? n >= max : n <= 1); LG.knopf(x, my, bw, mh, t, { g: 18, matt, id: 'menge:' + d, tu: () => setz(ziel) }); x += bw + lu; }
  satz(o, w, flach ? 15 : mh + 20, o.satz || (arm ? 'Dafür reicht dein Geld nicht. Dir fehlen ' + (p - SP.geld) + ' M.' : da ? 'Du hast ' + da + ' davon.' : 'Davon hast du noch keins.'), o.satz ? F.gruen : arm ? F.rot : F.braun);
  LG.knopf(w - kb, h - 50, kb, 50, flach ? was ? 'Verkaufen' : 'Kaufen' : (n > 1 ? n + ' ' + (was ? 'verkaufen' : 'kaufen') : was ? 'Verkaufen' : 'Kaufen') + ' für ' + n * p + ' M', { gold: !arm, matt: arm, unter: flach ? 'für ' + n * p + ' M' : '', bild: flach ? null : dingBild(id), id: 'knopf:blatt', tu: LG.einmal(() => arm ? nein(o) : handle(o, id, n)) });
}
LG.seite('laden', { allein: true, geld: true, titel: (o) => o.wer || 'Laden', vorgabe: { teil: 'kaufen', id: null, n: 1, satz: '', waren: [] },
  einteilen(F, R, o) { aufteilen(F, R, KS.format === 'quer' ? 74 : 46 + 28 + 50, lreiter(o).length > 1); },
  kopf(w, h, o) { const L = lreiter(o), t = SP.geld + ' M', b = B(t, 17) + 14; S(w - 6, h / 2 + 7, t, { a: 'right', g: 17, c: '#ffe08a', fett: true, schatten: '#2a160e' }); if (L.length > 1) LG.reiter(0, 0, w - b - 8, h, L, o.teil, lnimm); else S(4, h / 2 + 7, LG.kurz(o.wer, w - b - 12, 21), { g: 21, c: F.hell, fett: true, schatten: '#2a160e' }); },
  zurueck: (o) => !!lwahl(o) && LG.zurListe('ding:' + lwahl(o)), fokus: (o) => lwahl(o) ? 'ding:' + lwahl(o) : 'knopf:blatt',
  felder: {
    reiter: { male(w, h, o) { LG.reiter(0, 0, w, h, lreiter(o), o.teil, lnimm); } },
    liste: { male(w, h, o) { maleListe(w, h, ware(o), lwahl(o), (id) => { if (o.id !== id) { o.n = 1; o.satz = ''; o.nein = false; } o.id = id; o.leer = false; }, 'Du hast nichts dabei, was ich brauchen könnte.', o, o.wer); } },
    blatt: { male(w, h, o) { if (ids(o).length) LG.dingBlatt(0, 0, w, h, lwahl(o), { leer: o.teil === 'verkaufen' ? 'Was darf noch weg? Tipp es in der Liste an.' : 'Was darf es sein? Tipp es in der Liste an.' }); } },
    theke: { male: ladenTheke } } });
}
function kampfBeutel(wild) { return LG.auf('kampfbeutel', { wild: !!wild }); }
async function handel(waren, wer, hallo, tschuess) { await rede(hallo, wer); await LG.auf('laden', { wer, waren }); await rede(tschuess, wer); }
// f.laden: feste Waren (die Krämer der vier späten Länder), dazu f.name, f.text (Begrüßung) und f.tschuess
EREIGNIS.kraemer = async function (f) {
  const eigen = f && f.laden, wer = eigen && f.name || 'Krämer'; await rede(eigen && f.text || HAUSGRUSS[W.karte.id] || 'Siegel, Tee und Sud. Was darf es sein?', wer);
  await LG.auf('laden', { wer, waren: kraemerWaren(f), kauftAn: true, saat: BEET.ladenSaat() }); await rede(eigen && f.tschuess || 'Beehre mich bald wieder.', wer);
};
