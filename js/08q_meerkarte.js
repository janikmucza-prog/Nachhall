'use strict';
// ===================================================================
// NACHHALL  -  Unterblau auf der gemalten Karte: Blatt, Land, Orte und Wege. Wie das geht: docs/karte.md. Farben und Lage: LAND.Unterblau in js/08r_karte_welt.js
// Das Land ist ganz unsichtbar, bis man zum ersten Mal getaucht ist
// ===================================================================
{
  const BL = BLATT.length; BLATT.push(['Blau', 'ub_riff']);
  // ohneHalle fällt weg, sobald die Glockenhalle ihr Zeichen mit biotop: 'Unterblau' anmeldet
  WELT.push({ name: 'Unterblau', blatt: BL, ohneHalle: true, weg: 'Das Meer hat auch einen Boden. Bei der Inselkette ist das Wasser an einer Stelle dunkler.', verborgen: () => !Object.keys(SP.besucht || {}).some(id => KARTEN[id] && KARTEN[id].region === 'unterblau') });
  Object.assign(KARTEN_ORTE, { ub_riff: [34, 34, 'wild', BL], ub_wiese: [78, 30, 'wild', BL], ub_schiff: [122, 42, 'wild', BL], ub_tang: [30, 76, 'wild', BL], ub_stadt: [78, 72, 'stadt', BL], ub_graben: [112, 96, 'wild', BL], ub_grund: [84, 128, 'wild', BL], ub_lausch: [38, 116, 'geheim', BL] });
  KARTEN_WEGE.push(['ub_riff', 'ub_wiese'], ['ub_riff', 'ub_tang'], ['ub_wiese', 'ub_schiff'], ['ub_wiese', 'ub_stadt'], ['ub_tang', 'ub_stadt'], ['ub_tang', 'ub_lausch'], ['ub_stadt', 'ub_graben'], ['ub_graben', 'ub_grund']);
  Object.assign(KARTEN_HINWEIS, {
    ub_riff: 'Korallen, bunt wie ein Jahrmarkt. Nur leiser.', ub_wiese: 'Alle paar Sekunden geht eine Welle durchs Gras. Niemand schiebt.', ub_tang: 'Ein Wald, der sich ausruht, während er steht.', ub_schiff: 'Ein Dampfer, der auf dem Kopf steht. Es stört ihn nicht.',
    ub_stadt: 'Eine Stadt am Meeresgrund. Alle haben in der Mitte angefangen.', ub_graben: 'Es geht hinunter. Dann geht es weiter hinunter.', ub_grund: 'Hier kommt der Atem heraus.', ub_lausch: 'So still, dass man sich selbst zuhört.',
  });
}
