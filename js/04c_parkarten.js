'use strict';
// ===================================================================
// NACHHALL  -  Der Park: Daten der neun Arten, die es nur dort gibt. Bilder: js/06e_park_bild.js
// Jede steht für sich allein: keine Entwicklung, keine Vorstufe, nur ihre Zone. Sie hängen hinten an WESEN, damit keine alte Nummer wandert.
// Wo sie leben, steht nicht hier, sondern in den Artenlisten der Zonen (js/05k_schonung.js und js/05l_park_*.js). Eier legen sie wie jede andere seltene Art.
// ===================================================================
const PARKARTEN = {};                                 // Name -> Nummer, für Bilder, Chronik und Prüfung
{
  // Name, Typen, Bauplan (für Gang und Wegkünste), Werte [KP, Angriff, Verteidigung, SpAngriff, SpAbwehr, Tempo], eine Attacke, die sonst in ihrer Lernliste fehlte, Text der Chronik
  const LISTE = [
    ['Pfiffel', 'ranke/schall', 'vier', [62, 58, 54, 82, 66, 108], 'Zirpknall', 'Trägt sein Lied hinten. Bei Gegenwind kommt es immer eine Strophe zu spät und tut so, als gehöre das so.'],
    ['Räkel', 'flut/traum', 'robbe', [118, 48, 78, 72, 88, 26], 'Heilschlummer', 'Treibt, wohin der See möchte. Ist noch nie irgendwo zu spät gekommen, weil er nie irgendwohin wollte.'],
    ['Hügling', 'fels/ranke', 'vier', [88, 76, 112, 46, 78, 30], 'Moosfall', 'Wer auf einem Hügel sitzt und der Hügel seufzt, sollte aufstehen. Hügling sagt nichts. Es merkt sich nur die Hose.'],
    ['Ährwin', 'ranke/sturm', 'kugel', [48, 84, 56, 62, 62, 118], 'Gegenböe', 'Hält Wache im Korn. Wogegen, weiß es nicht mehr. Aber es ist noch nie etwas passiert, also macht es weiter.'],
    ['Stapfel', 'frost/kraft', 'zwei', [78, 102, 74, 52, 64, 60], 'Kniebrecher', 'Geht rückwärts, damit es sieht, wo es herkommt. Wohin es geht, erfährt es früh genug.'],
    ['Dimmel', 'licht/schatten', 'gnom', [64, 40, 62, 104, 92, 68], 'Nachtruhe', 'Findet sein eigenes Licht zu aufdringlich. Wer im Dunkeln stehen bleibt, bekommt trotzdem ein bisschen ab.'],
    ['Rüschel', 'flut/licht', 'schnecke', [76, 44, 70, 94, 104, 42], 'Spiegelglanz', 'Ist immer etwas zu fein angezogen. Auf dem Riff fragt niemand, wozu. Alle machen nur ein wenig Platz.'],
    ['Lugaus', 'fels/sturm', 'echse', [66, 84, 72, 60, 60, 88], 'Fahrtbrise', 'Schaut nach, ob du schon weg bist. Wenn nicht, schaut es später noch einmal. Das kann Tage dauern.'],
    ['Öfchen', 'glut/erz', 'golem', [96, 74, 102, 72, 62, 24], 'Wärmfeuer', 'Setzt sich zu jedem, der friert, und tut, als wäre ihm auch kalt. Im Winter haben die Leute oft einen Ofen mehr, als sie dachten.'],
  ];
  let fam = Math.max(...WESEN.filter(Boolean).map(w => w.fam));
  for (const [name, typen, arche, basis, attacke, text] of LISTE) {
    const nr = WESEN.length, [t1, t2] = typen.split('/'), bst = basis.reduce((a, b) => a + b, 0);
    WESEN.push({ nr, name, t1, t2, arche, fseed: hashStr(name + '#nachhall'), k: 0, n: 1, tier: 'r', fam: ++fam, erste: nr, vi: 0, ti: 0, feats: { x: [] }, basis, bst, evo: null, fang: 60, ep: Math.round(bst * 0.34 - 22), wachs: 3, geschl: 0.5, gleich: false, park: true });
    WESEN_NAME[name] = PARKARTEN[name] = nr; INHALT.chronik[nr] = text;
    const id = Object.keys(ATTACKEN).find(i => ATTACKEN[i].name === attacke), L = lernliste(WESEN[nr]);
    if (id && !L.some(e => e[1] === id)) { L.push([22, id]); L.sort((a, b) => a[0] - b[0]); }
  }
  WESEN_ANZAHL = WESEN.length - 1;
}
