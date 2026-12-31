'use strict';
// Flimmersand gemalt: Sanduhr, zweite Kammer. Oben Angaben von Hand (Felder erklärt in docs/bildkarten.md), unten das Verzeichnis aus tools/stufenbogen.py
BILDKARTE.karte('sanduhr2',
// ANGABEN ANFANG (strenges JSON)
{
  "vorrat": {"haufen_koralle": {"bild": "u_haufen_rot", "passt": [52, 56]}, "uhr_koralle": {"bild": "u_uhr", "passt": [44, 70]}, "haufen_tuerk": {"bild": "u_haufen_tuerkis", "passt": [52, 56]}, "uhr_tuerk": {"bild": "u_uhr_tuerkis", "passt": [44, 70]}}
}
// ANGABEN ENDE
, { ordner: 'sand', kette: true, dazu: SANDDINGE, innen: true });
// BOGEN ANFANG (schreibt tools/stufenbogen.py, nicht von Hand ändern)
BILDKARTE.bogen("sanduhr2", {
  stand: "f6465715",
  farbe: "#747266",
  hoch: null,
  rauch: [],
  flicken: [],
  vorrat: {"haufen_koralle":[307,0,54,41],"uhr_koralle":[0,0,44,73],"haufen_tuerk":[157,0,54,47],"uhr_tuerk":[46,0,44,73]},
  extras: {},
  stanzen: [[213,0,46,45,313,116,156.1],[508,0,19,26,206,164,188.1],[593,0,18,26,256,164,188.1],[92,0,27,52,110,173,220.1],[121,0,34,48,319,177,220.1],[613,0,18,26,224,324,348.1],[419,0,17,34,168,316,349.0],[438,0,17,34,200,444,477.0],[457,0,17,34,263,444,477.0],[633,0,20,26,206,644,668.1],[529,0,19,26,255,644,668.1],[550,0,20,26,206,676,700.1],[572,0,19,26,255,676,700.1],[476,0,30,33,174,704,732.1],[261,0,44,43,314,758,796.1],[363,0,54,40,277,825,860.1]],
  licht: [],
  dinge: []
});
// BOGEN ENDE
