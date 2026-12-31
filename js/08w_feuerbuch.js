'use strict';
// ===================================================================
// NACHHALL  -  Die Feuerrunde: Feuerbuch (Seite 'feuerbuch', Einband im Regal) und Ratsglut. Der Ablauf steht in js/08w_feuer.js
// Jeder Sieg ist eine Tafel mit Datum und Team, der neueste zuerst, der allererste in Gold
// ===================================================================
{
  const { S, B, F } = LG, datum = (t) => new Date(t).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });
  ITEMS.feuerbuch = { name: 'Feuerbuch', fach: 'besonderes', preis: 0, text: 'Hier steht, mit wem du die Feuerrunde gewonnen hast.' };
  ITEMS.ratsglut = { name: 'Ratsglut', fach: 'besonderes', preis: 0, text: 'Ein Stück vom Ratsfeuer. Einmal am Tag wird davon das ganze Team wieder frisch.', nutz: { wort: 'Ans Feuer setzen',
    geht: () => FEUER.laeuft ? 'Imme sieht dich an. Das wäre gemogelt.' : !SP.team.length ? 'Allein am Feuer? Hol erst jemanden dazu.' : FEUER.stand().glut === revanche.tag() ? 'Die Glut ist heute nur noch lauwarm. Morgen knackt sie wieder.' : !SP.team.some(krank) ? 'Alle sind frisch. Heb die Glut für später auf.' : '',
    tu() { FEUER.stand().glut = revanche.tag(); heileTeam(); ton(72, 0.3, 'triangle', 0.07); ton(79, 0.5, 'triangle', 0.06); return 'Alle rücken ganz nah zusammen. Jetzt sind sie wieder frisch.'; } } };
  const krank = (k) => k.kp < maxKP(k) || !!k.zustand || k.att.some(a => a.e < ATTACKEN[a.id].einsaetze);
  DING_MALER.feuerbuch = DING_MALER.kochbuch; DING_MALER.ratsglut = DING_MALER.glutkern;

  // Eine Tafel: Nummer und Datum, darunter das Team mit Namen und Level
  function tafel(e, nr, y, w) {
    const sp = w > 460 ? 6 : 3, reihen = Math.ceil(e.team.length / sp), zh = 104, h = 38 + reihen * zh, b = (w - 16) / sp; LG.kasten(0, y, w, h, nr === 1 ? 'gold' : '');
    S(12, y + 25, nr === 1 ? 'Meister!' : 'Runde ' + nr, { g: 18, fett: true, c: F.kopf }); S(w - 12, y + 25, datum(e.t), { a: 'right', g: 14.5, c: F.braun });
    e.team.forEach(([art, name, lv, glanz], i) => { const x = 8 + (i % sp) * b, oben = y + 34 + Math.floor(i / sp) * zh; let g = 14; while (g > 13 && B(name, g) > b - 4) g -= 0.5; LG.wesen(art, x + b / 2, oben + 68, b - 8, 66, { glanz: !!glanz }); S(x + b / 2, oben + 83, LG.kurz(name, b - 2, g), { a: 'center', g }); S(x + b / 2, oben + 98, 'Lv ' + lv, { a: 'center', g: 13, c: F.braun }); });
    return y + h + 8;
  }
  LG.seite('feuerbuch', { titel: 'Feuerbuch', male(w) {
    const { n, buch } = FEUER.stand(), nummer = (i) => i ? n - (buch.length - 1 - i) : 1;      // fielen alte Siege heraus, zählt die Nummer trotzdem weiter
    let y = LG.absatz(4, 2, w - 8, !n ? 'Noch steht hier nur Bo. Dreimal, in verschiedenen Schriften.' : n === 1 ? 'Einmal gewonnen. Davor steht nur Bo. Dreimal, in verschiedenen Schriften.' : n + ' mal gewonnen. Dazwischen hat Bo Herzchen um seinen eigenen Namen gemalt.', { g: 15.5, c: F.braun }) + 8;
    for (let i = buch.length - 1; i >= 0; i--) y = tafel(buch[i], nummer(i), y, w); LG.inhalt(y);
  } });
  LG.regal({ id: 'feuerbuch', ding: 'feuerbuch', t: 'Feuerbuch', leder: 'gelb', unter: () => FEUER.stand().n === 1 ? '1 Sieg' : FEUER.stand().n + ' Siege', wo: 'Das Feuerbuch liegt ganz oben, wo ein Feuer keinen Rauch macht.', bild: (x, y, w, h) => { const e = FEUER.stand().buch.slice(-1)[0]; if (e) LG.wesen(e.team[0][0], x + w / 2, y + h / 2 + Math.min(w, h) * 0.45, w - 8, Math.min(w, h) * 0.9); } });
}
