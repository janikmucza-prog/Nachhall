'use strict';
// ===================================================================
// NACHHALL  -  Die Feuerrunde: fünf Kämpfe am Ratsfeuer auf dem Dach der Welt, dazwischen heilt nur der eigene Beutel (siehe docs/hallen.md)
// Hier steht nur, WIE eine Runde läuft. WER kommt und was gesagt wird, steht in js/08w_feuer_leute.js, das Feuerbuch in js/08w_feuerbuch.js.
//
// SP.feuer   { n: gewonnene Runden, tag: Spieltag des letzten Siegs, buch: [{ t, team: [[nr, Name, Level, Glanz]] }], davor: wer zuletzt dabei war, glut: Spieltag, an dem die Ratsglut zuletzt brannte }
// FEUER.offen()        kann man heute antreten?            FEUER.meister()   schon einmal gewonnen
// FEUER.laeuft         true, solange eine Runde läuft: Dann hilft kein Feuer außer dem hier
// FEUER.aufstellung()  die fünf Gegner der nächsten Runde: [{ wer, name, team, vor, nach, sieg, gast }]
// FEUER.LEUTE          füllt js/08w_feuer_leute.js: { hueter: { imme: [vor, nach] }, vierte: [...], gaeste: [...], bo }
// ===================================================================
const FEUER = { LEUTE: {}, laeuft: false, gast: null };
{
  const BUCH_MAX = 60;                               // so viele Siege stehen im Buch, dann fällt vorn einer heraus. Der allererste bleibt immer
  // [Wesen, Abstand zum Level des eigenen Teams, gerechnet für Level 50. Weiter oben wächst er mit]: gemessen, nicht geraten. Wer mit einem bunten Team immer nur den stärksten Schlag wählt und nie tauscht, schafft mit vollem Beutel die erste Runde etwa jedes zweite Mal, nach zwanzig Siegen jedes sechste
  const STAERKE = FEUER.STAERKE = { hueter: [[3, -4], [3, -3], [4, -3]], vierter: [4, -2], bo: [5, -2], jeSieg: 0.3, hoechstens: 3, mindestens: 44 };

  const stand = FEUER.stand = () => { const s = SP.feuer = SP.feuer || {}, leer = { n: 0, tag: -1, buch: [], davor: [], glut: -1 }; for (const k in leer) if (s[k] === undefined) s[k] = leer[k]; return s; };
  FEUER.meister = () => stand().n > 0;
  FEUER.da = () => !!(fl('rat') && fl('ende'));
  FEUER.offen = () => FEUER.da() && stand().tag !== revanche.tag();

  // ---------- Wer kommt ----------
  const level = (d) => { const s = STAERKE, ich = Math.max(s.mindestens, revanche.schnitt() - revanche.klein()); return Math.max(5, Math.min(100, Math.round(ich + d * Math.pow(ich / 50, 1.7) + Math.min(s.hoechstens, stand().n * s.jeSieg)))); };
  // L: [Name, Abstand, Kniffe]. Von einem längeren Team kommen die Letzten, das sind die Stärksten
  const team = ([zahl, d], L) => L.slice(-zahl).map(([name, plus, kniffe]) => revanche.attacken(reif(name, level(d) + (plus || 0)), 2, kniffe));
  const mische = (L) => { L = L.slice(); for (let i = L.length - 1; i > 0; i--) { const j = zufall(i + 1); [L[i], L[j]] = [L[j], L[i]]; } return L; };
  function gastHeute() {                             // ab der zweiten Runde drängelt sich manchmal jemand vor, bei der zweiten sicher
    const L = FEUER.LEUTE.gaeste.filter(g => g.wenn()), n = stand().n; if (!n || !L.length || (n > 1 && zufall(3))) return null;
    return L.find(g => !fl('feuer_gast_' + g.id)) || L[zufall(L.length)];
  }
  FEUER.aufstellung = function () {
    const st = stand(), H = revanche.HUETER, da = revanche.H_IDS.filter(h => FEUER.LEUTE.hueter[h] && SP.flags[H[h].flag]), frisch = mische(da.filter(h => !st.davor.includes(h))), drei = frisch.concat(mische(da.filter(h => st.davor.includes(h)))).slice(0, 3);
    const L = drei.map((h, i) => ({ id: h, wer: H[h].wer, name: H[h].name, team: team(STAERKE.hueter[i], H[h].stufen[2].team), vor: FEUER.LEUTE.hueter[h][0], nach: FEUER.LEUTE.hueter[h][1] }));
    const g = gastHeute(); if (g) L[2] = Object.assign({}, g, { team: team(STAERKE.hueter[2], g.team), gast: true, statt: L[2].wer });
    const v = FEUER.LEUTE.vierte[(st.n + (SP.flags.ende === 2 ? 1 : 0)) % 2], b = FEUER.LEUTE.bo; L.push(Object.assign({}, v, { team: team(STAERKE.vierter, v.team), gast: v.steht })); L.push(Object.assign({}, b, { team: team(STAERKE.bo, b.team()) }));
    return L;
  };

  // ---------- Die Runde ----------
  const ganz = (t) => typeof t === 'function' ? t() : t;
  const zeige = (g) => { FEUER.gast = g; FADEN.setzen(W.karte.id, W.karte); };      // wer nicht ohnehin am Feuer sitzt, steht so lange daneben
  const ZAHL = ['Noch vier.', 'Noch drei.', 'Noch zwei.', 'Noch einer.'];
  async function pauseAmFeuer(i) {                   // zwischen zwei Kämpfen: Beutel, Reihenfolge, weiter. false: aufgehört
    for (; ;) {
      const n = await wahl(['Weiter. ' + ZAHL[i], 'In den Beutel greifen', 'Wer fängt an?', 'Aufhören'], { x: 62, y: 62, w: 172, ab: false });
      if (n === 0) return true;
      if (n === 1) await LG.auf('beutel', { allein: true, fach: 'heilung' });
      if (n === 2) { const k = await teamListe({ titel: 'Wer fängt an?', ab: true }); if (k > 0) SP.team.unshift(SP.team.splice(k, 1)[0]); }
      if (n === 3 && await frage('Wirklich aufhören? Dann beginnt die Runde wieder beim Ersten.')) return false;
    }
  }
  async function kaempfe(L) {                        // true: alle fünf besiegt
    for (const [i, g] of L.entries()) {
      if (g.gast) { zeige(g); if (g.statt) await sag(g.statt + ' steht schon auf. Da drängelt sich jemand vorbei.'); }
      await rede(ganz(g.vor), g.wer);
      const sieg = await kampf(g.team, { name: g.name, lied: 'halle', ohneStrafe: true }); if (sieg && g.gast && g.statt) SP.flags['feuer_gast_' + g.id] = 1;
      if (!sieg) { await rede(ganz(g.sieg || 'Schade. Es war schön warm mit dir. Setz dich, und dann noch einmal von vorn.'), g.wer); return false; }
      await rede(ganz(g.nach), g.wer); if (g.gast) zeige(null);
      if (i < L.length - 1 && !(await pauseAmFeuer(i))) return false;
    }
    return true;
  }
  FEUER.runde = async function () {
    const L = FEUER.aufstellung(), vorher = revanche.merken(); let sieg = false; FEUER.laeuft = true;
    try { sieg = await kaempfe(L); } finally { FEUER.laeuft = false; if (W && W.karte) zeige(null); }
    if (!sieg) { revanche.zurueck(vorher); ton(76, 0.4, 'triangle', 0.08); return sag('Du setzt dich eine Weile ans Feuer. Danach ist dein Team so frisch wie vor der Runde, und im Beutel fehlt nichts.'); }
    const st = stand(); st.n++; st.tag = revanche.tag(); st.davor = L.slice(0, 3).filter(g => revanche.HUETER[g.id]).map(g => g.id);      // Sieg und Eintrag in einem Schritt, falls mitten in den Sätzen gespeichert wird
    st.buch.push({ t: Date.now(), team: SP.team.map(k => [k.nr, wesenName(k), k.lv, k.glanz ? 1 : 0]) }); if (st.buch.length > BUCH_MAX) st.buch.splice(1, 1);
    heileTeam(); await FEUER.feier(st.n); FADEN.setzen(W.karte.id, W.karte);
  };
}
