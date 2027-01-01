'use strict';
// ===================================================================
// NACHHALL  -  Ein Wesen, ein Typ. Nur Legenden und ein paar seltene letzte Gestalten haben zwei, drei hat niemand.
// So kann man sich auf die Gegensätze verlassen: Funke gegen Flut wirkt stark, egal welches Wasserwesen da steht.
// Die Zeilen in 03_daten_wesen.js, 04c_parkarten.js und 04d_meerwesen.js nennen die Anlage: Aus ihr kommen Werte, Aussehen, Lernliste und Wegkünste. Sie bleibt in w.anlage stehen.
// Im Kampf zählen nur w.t1 und w.t2. Was hier nicht steht, behält den ersten Typ seiner Anlage.
// ===================================================================
{
  // Diese Familien zeigen ihren zweiten Typ deutlicher als den ersten (Name der ersten Gestalt, wie in der Anlage)
  const ZWEITER = `
    flut: Glubsch Tränchen
    kraft: Hangel
    schall: Rassel
    moder: Knollhut Matsch
    licht: Funzel Dämmerpilz Splitter
    ranke: Pusteblum
    glut: Emsig Flämmlein
    schatten: Husch Krah Krüglein
    erz: Dong Schildbub Truhgrimm
    schwarm: Summ
    funke: Wumms Flausch Schlüpf
    fels: Dunkelkrab Kerb Flechtling`;
  // Diese behalten beide. Der zweite Typ nimmt dem ersten keine Schwäche weg (das prüft tools/typentest.js), nur Legenden dürfen das
  const BEIDE = 'Phönax Prunkrad Mammutan Solarion Aschaar Polarhorn Lohgreif Mondwyrm Sturmaar Tiefenkron Urwurz Gebirgon Tiefatem Animara'.split(' ');

  const haupt = {}; for (const zeile of ZWEITER.trim().split('\n')) { const [typ, namen] = zeile.split(':'); for (const n of namen.trim().split(' ')) haupt[wesenNr(n)] = typ.trim(); }
  for (const w of WESEN) {
    if (!w || !w.t2) continue;
    w.anlage = [w.t1, w.t2]; if (BEIDE.includes(w.name)) continue;
    const typ = haupt[w.kueken ? WESEN[w.kueken].erste : w.erste] || w.t1; if (!w.anlage.includes(typ)) throw new Error(w.name + ' hat ' + typ + ' nicht in der Anlage');
    w.t1 = typ; w.t2 = null;
  }
}
