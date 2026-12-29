'use strict';
// ===================================================================
// NACHHALL  -  Seite 'beutel': die sechs Fächer, Liste und Blatt
// Wie man eine Seite oder einen Gegenstand einträgt, steht in docs/menue.md.
// Schnittstelle und Malhilfen stehen am Kopf von js/08s_grund.js. Zeile, Blatt und Geben stehen in js/08s_blatt.js
// ===================================================================
// LG.auf('beutel', { fach, id }) schlägt gleich das Richtige auf. Bücher liegen bei den Büchern, Andenken und Schläfer in der Truhe
// o.hand: der Gegenstand, den man selbst angetippt hat. Nur dann bekommt ihn, wer am Feuer angetippt wird (iPad). o.nein: wer ihn gerade nicht wollte, der nächste Tipp öffnet die Kreatur
{
const FACH = [['siegel', 'Siegel', 'siegel'], ['heilung', 'Heilung', 'kraeutersud'], ['entwicklung', 'Entwicklung', 'flutperle'], ['kueche', 'Küche', 'koch_suppe'], ['garten', 'Garten', 'ernte_radieschen'], ['werkzeug', 'Werkzeug', 'angel_rute1']];
const LEER = { siegel: () => SP.team.length ? 'Gerade kein Siegel. Der Krämer hat welche.' : 'Noch kein Siegel. Ilva hat bestimmt welche.', heilung: () => SP.team.length ? 'Gerade kein Tropfen Tee. Der Krämer hilft gern, gegen Geld.' : 'Noch kein Tee. Es ist ja auch noch niemand müde.', kueche: 'Noch nichts gekocht. In jedem Rasthaus steht ein Kessel.', garten: 'Keine Beeren, keine Saat. In jedem Dorf steht ein Beet.', werkzeug: 'Kein Werkzeug. So ordentlich war es hier noch nie.' };
const { F } = LG, STEINE = () => BESCHRIFTUNG.STEINE, inhalt = (f) => f === 'entwicklung' ? STEINE() : Object.keys(ITEMS).filter(id => SP.beutel[id] && LG.fach(id) === f);      // die vier Steine stehen immer da, fehlende blass
const gruppen = (f) => { const L = inhalt(f); if (f !== 'garten') return L; const G = {}; for (const id of L) (G[BESCHRIFTUNG.gruppe(id)] = G[BESCHRIFTUNG.gruppe(id)] || []).push(id); return ['Beeren', 'Saat', 'Fische'].flatMap(t => G[t] ? [{ t }].concat(G[t]) : []); };
const erster = (f) => { const L = inhalt(f); return f === 'entwicklung' ? L.find(id => BESCHRIFTUNG.passtJetzt(id) && SP.beutel[id]) || L.find(id => SP.beutel[id]) || L[0] : L[0] || null; }, wahl = (o) => inhalt(o.fach).includes(o.id) ? o.id : erster(o.fach);
const reiter = () => FACH.map(([id, t, d]) => ({ id, t, bild: dingBild(d), punkt: id === 'entwicklung' && STEINE().some(s => SP.beutel[s] && BESCHRIFTUNG.passtJetzt(s) > 0) })), nimm = (f) => { const o = LG.o('beutel'); o.fach = f; o.id = o.hand = o.nein = null; LG.rolle('liste', 0); };
const blattO = (o) => { const id = wahl(o); return id && !SP.beutel[id] ? { rechts: 'fehlt', wo: SP.flags.stufen_da ? 'Fehlt dir noch. Beim Krämer oder unterwegs.' : 'Fehlt dir noch. Manche liegen unterwegs herum.' } : { geben: true, leer: typeof LEER[o.fach] === 'function' ? LEER[o.fach]() : LEER[o.fach] }; };
let mass = ['', 0]; const blattMass = (w, o) => { const L = inhalt(o.fach), s = [w, KS.U, SP.team.length, eierZahl(), o.fach, L.map(id => id + (SP.beutel[id] ? 1 : 0))].join(); if (mass[0] !== s) mass = [s, Math.max(120, ...L.map(id => LG.blattHoch(w, id, blattO({ fach: o.fach, id }))))]; return mass[1]; };      // je Fach gleich hoch, damit beim Wählen nichts springt
const sechs = (w) => Math.max(...FACH.map(f => LG.B(f[1], 13))) + 12 <= (w - 30) / 6;      // passen alle Wörter in eine Reihe, sonst zwei Reihen zu drei
LG.seite('beutel', { titel: 'Beutel', geld: true, vorgabe: { fach: 'siegel', id: null, hand: null, nein: null }, merkt: ['fach'],
  einteilen(F, R, o) {
    let { x, y, w, h } = R; if (!LG.kopfFrei()) { const rh = sechs(w) ? 60 : 96; F('reiter', x, y, w, rh); y += rh + 8; h -= rh + 8; }
    if (R.art === 'quer' || R.art === 'lang') { const l = Math.round(w * .43); F('liste', x, y, l - 12, h, { rollt: true }); F('blatt', x + l, y, w - l, h); } else { const b = Math.round(Math.min(h * .63, h - 150, blattMass(w + 8, o))); F('liste', x, y, w, h - b - 8, { rollt: true }); F('blatt', x - 4, y + h - b, w + 8, b); } },
  kopf(w, h, o) { LG.reiter(0, 0, w, h, reiter(), o.fach, nimm); },
  felder: {
    reiter: { male(w, h, o) { LG.reiter(0, 0, w, h, reiter(), o.fach, nimm, sechs(w) ? 6 : 3); } },
    liste: { male(w, h, o) {
      const an = wahl(o); let y = LG.dingListe(w, gruppen(o.fach), (id) => { const da = SP.beutel[id]; return { an: id === an, blass: !da, rechts: da ? undefined : 'fehlt', tu: () => { LG.sprung(id === an); o.id = id; o.hand = da ? id : null; o.nein = null; } }; });
      if (o.fach === 'entwicklung') y = LG.absatz(6, y + 6, w - 12, 'Manche Kreaturen wachsen nicht von allein. Sie warten auf den richtigen Stein.', { g: 14, c: F.braun }) + 4; LG.inhalt(y); } },
    blatt: { male(w, h, o) { LG.dingBlatt(0, 0, w, h, wahl(o), blattO(o)); } } },
  zurueck: (o) => LG.zurListe('ding:' + wahl(o)), fokus: (o) => wahl(o) ? 'ding:' + wahl(o) : 'reiter:' + o.fach,
  wesen(k, o) { const id = o.hand; if (!id || !SP.beutel[id] || id !== wahl(o) || !LG.werWill(id).length || o.nein === k) return false; o.nein = LG.hilft(id, k) ? k : null; LG.gib(id, k); return true; },
  passt: (k, o) => { const id = o.hand; if (!id || !SP.beutel[id] || id !== wahl(o)) return true; const L = LG.werWill(id); return !L.length || L.includes(k); } });
}
