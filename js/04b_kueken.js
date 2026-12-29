'use strict';
// ===================================================================
// NACHHALL  -  Vorstufen, die nur aus Eiern schlüpfen: Schmus, Fussel, Huhu, Knubbel
// Hier stehen nur die Daten. Gezeichnet werden sie in 06e_kueken_bild.js. Sie hängen hinten an WESEN, damit keine alte Nummer wandert.
// Die bisherige erste Stufe behält erste, k und n. Wer eine ganze Familie braucht, fragt darum familie(w) und zählt nicht selbst.
// ===================================================================
const KUEKEN = {};                                    // Name der bisherigen ersten Stufe -> Name der Vorstufe
{
  // Entwicklung, Bauplan (für Gang und Körperform), Attacke, die nur das Kleine lernt, Text der Chronik
  const LISTE = [
    ['Schmus', 'Schnurr', { art: 'vertraut', lv: 9 }, 'vier', 'Schnellgriff', 'Fängt jeden Tag denselben Ringelschwanz und lässt ihn nicht mehr los. Dass es der eigene ist, sagt ihm niemand.'],
    ['Fussel', 'Wuschel', { art: 'level', lv: 9 }, 'kugel', 'Verschnaufen', 'Eine Handvoll Lamm in sehr viel Wolle. Fussel rollt im Schlaf bergab und wacht jeden Morgen woanders auf.'],
    ['Huhu', 'Schuhu', { art: 'nacht', lv: 8 }, 'kugel', 'Abgucken', 'Ist geschlüpft, aber nur oben. Den Rest der Schale behält Huhu an, bis es sicher ist, dass es draußen bleibt.'],
    ['Knubbel', 'Stups', { art: 'level', lv: 10 }, 'igel', 'Abdecken', 'Besitzt drei Nadeln und zählt sie jeden Abend nach. Kommt es auf vier, war jemand Freundliches da.'],
  ];
  const ANTEIL = 0.72;                                // vom Bestand der ersten Stufe, gleich verteilt: das Kind kommt nach den Eltern
  for (const [name, gross, evo, arche, attacke, text] of LISTE) {
    const g = WESEN[wesenNr(gross)], nr = WESEN.length, basis = g.basis.map(v => Math.max(15, Math.round(v * ANTEIL)));
    WESEN.push({ ...g, nr, name, arche, k: 0, n: g.n + 1, erste: nr, basis, bst: basis.reduce((a, b) => a + b, 0), evo: { ...evo, zu: g.nr }, fang: 255, ep: 36, gleich: false, feats: { ...g.feats, x: [] }, kueken: g.nr });
    WESEN_NAME[name] = nr; KUEKEN[gross] = name; g.vorstufe = nr; INHALT.chronik[nr] = text;
    // Auf Level 6 lernt es etwas, woran sich später nur erinnert, wer wirklich klein angefangen hat (entwickle in 07_kampf.js merkt es sich)
    const id = Object.keys(ATTACKEN).find(i => ATTACKEN[i].name === attacke), L = lernliste(WESEN[nr]);
    if (id && !L.some(e => e[1] === id)) { L.push([6, id]); L.sort((a, b) => a[0] - b[0]); }
  }
  WESEN_ANZAHL = WESEN.length - 1;
}
// Alle Nummern einer Familie der Reihe nach, von der Vorstufe aus dem Ei bis zur letzten Gestalt
function familie(w) { const e = w.kueken ? WESEN[w.kueken] : WESEN[w.erste], L = e.vorstufe ? [e.vorstufe] : []; for (let q = 0; q < e.n; q++) L.push(e.erste + q); return L; }
// Frisch aus dem Ei und noch keine zwölf Level alt: Wilde schlagen nur halb so fest zu, und es lernt schneller (schaden und erfahrung in 07_kampf.js).
// Auch andere Arten schlüpfen auf Level 1. Wer sie ausbrütet, setzt k.geschluepft = 1, dann gilt es für sie genauso
function nochKlein(k) { return k.lv < 12 && !!(WESEN[k.nr].kueken || k.geschluepft); }
