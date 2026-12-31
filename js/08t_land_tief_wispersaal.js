'use strict';
// Tieflicht gemalt: Wispersaal. Oben Angaben von Hand (Felder erklärt in docs/bildkarten.md), unten das Verzeichnis aus tools/stufenbogen.py
BILDKARTE.karte('wispersaal',
// ANGABEN ANFANG (strenges JSON)
{
  "extras": {"glanznest": [], "spruch": []}
}
// ANGABEN ENDE
, { ordner: 'tief', innen: true });
// BOGEN ANFANG (schreibt tools/stufenbogen.py, nicht von Hand ändern)
BILDKARTE.bogen("wispersaal", {
  stand: "dde4d83c",
  farbe: "#425178",
  hoch: [305,0,38,38],
  rauch: [],
  flicken: [],
  extras: {"glanznest":[],"spruch":[]},
  stanzen: [[132,0,18,61,46,0,61.0],[152,0,32,61,192,0,61.0],[186,0,32,61,256,0,61.0],[220,0,18,61,416,0,61.0],[404,0,16,28,14,70,94.29],[422,0,17,28,449,70,94.29],[66,0,31,82,33,75,157.0],[99,0,31,82,416,75,157.0],[345,0,38,30,221,127,157.36],[441,0,16,28,14,166,190.29],[385,0,17,28,449,166,190.29],[0,0,31,82,33,203,285.0],[33,0,31,82,416,203,285.0],[240,0,63,48,304,239,286.0]],
  licht: [],
  dinge: []
});
// BOGEN ENDE
