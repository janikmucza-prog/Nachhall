'use strict';
// Flimmersand gemalt: Sanduhr, erste Kammer. Oben Angaben von Hand (Felder erklärt in docs/bildkarten.md), unten das Verzeichnis aus tools/stufenbogen.py
BILDKARTE.karte('sanduhr1',
// ANGABEN ANFANG (strenges JSON)
{
  "vorrat": {"haufen_koralle": {"bild": "u_haufen_rot", "passt": [52, 56]}, "uhr_koralle": {"bild": "u_uhr", "passt": [44, 70]}}
}
// ANGABEN ENDE
, { ordner: 'sand', kette: true, dazu: SANDDINGE, innen: true });
// BOGEN ANFANG (schreibt tools/stufenbogen.py, nicht von Hand ändern)
BILDKARTE.bogen("sanduhr1", {
  stand: "7817faba",
  farbe: "#a48672",
  hoch: null,
  rauch: [],
  flicken: [],
  vorrat: {"haufen_koralle":[366,0,54,41],"uhr_koralle":[0,0,44,73]},
  extras: {},
  stanzen: [[224,0,46,45,345,52,92.1],[46,0,51,52,662,77,124.1],[188,0,34,48,191,81,124.1],[422,0,54,40,437,153,188.1],[478,0,54,40,565,185,220.1],[631,0,19,24,703,229,252.1],[652,0,19,24,622,230,252.13],[99,0,51,52,630,269,316.1],[320,0,44,43,154,278,316.1],[553,0,56,33,276,320,348.1],[611,0,18,24,288,389,412.1],[534,0,17,34,200,380,413.0],[272,0,46,45,505,436,476.1],[152,0,34,48,319,465,508.1]],
  licht: [],
  dinge: []
});
// BOGEN ENDE
