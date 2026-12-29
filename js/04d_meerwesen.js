'use strict';
// ===================================================================
// NACHHALL  -  Unterblau: Daten der acht Arten, die es nur am Meeresgrund gibt. Bilder: js/02e_meer_gemalt.js, Gang: js/06f_meerwesen_bild.js
// Drei Paare und zwei Einzelne. Sie hängen hinten an WESEN, damit keine alte Nummer wandert. Nummern nie fest schreiben, immer wesenNr('Kräusel') oder MEERARTEN.
// Wo sie leben, steht in den Artenlisten der Karten (js/05m_*.js). Überraschungseier und die Auswahl beim Lauschen lassen sie aus (w.meer in js/08o_eier.js), sonst wüsste man oben schon alles.
// ===================================================================
const MEERARTEN = {};                                 // Name -> Nummer, für Bilder, Chronik und Prüfung
{
  // Name, Typen, Bauplan (für Gang und Körperform), Vorlage (Seltenheit, Wachstum), Werte [KP, Angriff, Verteidigung, SpAngriff, SpAbwehr, Tempo], Fang, Entwicklung in die nächste Zeile oder null, die Attacke, die auf Level 12 an die Stelle der üblichen tritt, Text der Chronik
  const LISTE = [
    ['Kräusel', 'flut/ranke', 'kugel', 'Schlüpf', [52, 46, 48, 60, 52, 47], 190, { art: 'level', lv: 41 }, 'Saftzug', 'Rollt sich bei jedem Geräusch zusammen. Danach schaut es nach, ob es wenigstens ein schönes Geräusch war.'],
    ['Fransolin', 'flut/ranke', 'pflanze', 'Zuckaal', [76, 68, 72, 96, 84, 84], 90, null, 'Saftzug', 'Tanzt, sobald das Rad aufgeklappt ist. Zwei der Wedel kennen die Schritte, der Rest schaut ab.'],
    ['Prustel', 'flut', 'fisch', 'Riffast', [58, 52, 60, 44, 50, 31], 190, { art: 'level', lv: 40 }, 'Abdecken', 'Lacht, seit es geschlüpft ist. Worüber, hat Prustel vergessen. Das macht es nur schlimmer.'],
    ['Plustrich', 'flut', 'fisch', 'Korallkron', [88, 76, 96, 58, 70, 42], 90, null, 'Abdecken', 'Hat genug Luft für zwei. Wer vor Plustrich erschrickt, bekommt etwas davon ab.'],
    ['Lauschel', 'flut/schall', 'krebs', 'Schlüpf', [48, 40, 66, 58, 60, 34], 190, { art: 'vertraut', lv: 40 }, 'Klangzug', 'Zieht nur in Muscheln, in denen schon ein Lied wohnt. Lauschel zahlt keine Miete, es summt die zweite Stimme.'],
    ['Nachhorn', 'flut/schall', 'krebs', 'Zuckaal', [78, 62, 98, 98, 90, 54], 90, null, 'Klangzug', 'Bläst einen Ton und wartet, bis er zurückkommt. Manche sind seit Jahren unterwegs. Nachhorn wartet.'],
    ['Blubbel', 'flut/sturm', 'qualle', 'Perlmuta', [70, 40, 62, 88, 90, 90], 90, null, 'Atemzug', 'Eine Luftblase, die nicht nach oben will. Oben, hat Blubbel gehört, hört man auf.'],
    ['Girlandra', 'flut/funke', 'qualle', 'Brandungar', [92, 60, 74, 108, 92, 76], 60, null, 'Flimmernetz', 'Sieht aus wie ein Fest und ist eine Wohngemeinschaft. Über die Farbe wird jeden Abend abgestimmt.'],
  ];
  let fam = Math.max(...WESEN.filter(Boolean).map(w => w.fam)), vor = null;
  for (const [name, typen, arche, vorlage, basis, fang, evo, attacke, text] of LISTE) {
    const g = WESEN[wesenNr(vorlage)], nr = WESEN.length, [t1, t2] = typen.split('/'), bst = basis.reduce((a, b) => a + b, 0), k = vor ? 1 : 0;
    WESEN.push({ nr, name, t1, t2: t2 || null, arche, fseed: hashStr((vor || name) + '#nachhall'), k, n: evo || vor ? 2 : 1, tier: g.tier, fam: vor ? fam : ++fam, erste: nr - k, vi: 0, ti: 0, feats: { x: [] }, basis, bst, evo: evo ? { ...evo, zu: nr + 1 } : null, fang, ep: Math.round(bst * 0.34 - 22), wachs: g.wachs, geschl: g.geschl, gleich: false, meer: true });
    WESEN_NAME[name] = MEERARTEN[name] = nr; INHALT.chronik[nr] = text; vor = evo ? name : null;
    const id = Object.keys(ATTACKEN).find(i => ATTACKEN[i].name === attacke), L = lernliste(WESEN[nr]), e = L.find(q => q[0] === 12);
    if (id && e && !L.some(q => q[1] === id)) e[1] = id;
  }
  WESEN_ANZAHL = WESEN.length - 1;
}
