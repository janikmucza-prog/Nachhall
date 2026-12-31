'use strict';
// Flimmersand gemalt: Sanduhr, vierte Kammer. Oben Angaben von Hand (Felder erklärt in docs/bildkarten.md), unten das Verzeichnis aus tools/stufenbogen.py
BILDKARTE.karte('sanduhr4',
// ANGABEN ANFANG (strenges JSON)
{
  "sperren": [[16, 17], [17, 17], [14, 8], [15, 8]]
}
// ANGABEN ENDE
, { ordner: 'sand', kette: true, dazu: SANDDINGE, innen: true });
// BOGEN ANFANG (schreibt tools/stufenbogen.py, nicht von Hand ändern)
BILDKARTE.bogen("sanduhr4", {
  stand: "2960e4ac",
  farbe: "#af907f",
  hoch: null,
  rauch: [],
  flicken: [],
  extras: {},
  stanzen: [[432,109,23,59,411,39,94.54],[849,109,10,26,302,72,94.94],[324,109,106,63,283,99,158.54],[623,109,58,41,536,121,158.94],[723,0,140,86,138,140,223.46],[279,0,145,91,408,135,223.57],[144,0,133,92,525,198,285.36],[108,109,106,66,459,288,350.54],[865,0,153,86,84,268,351.8],[0,109,106,83,563,335,405.8],[216,109,106,63,59,387,446.54],[766,109,81,38,391,412,446.94],[426,0,149,89,182,393,479.69],[577,0,144,88,472,426,511.53],[0,0,142,107,313,471,571.74],[540,109,81,50,167,528,573.36],[683,109,81,39,439,539,575.3],[457,109,81,54,231,556,605.36]],
  licht: [],
  dinge: []
});
// BOGEN ENDE
