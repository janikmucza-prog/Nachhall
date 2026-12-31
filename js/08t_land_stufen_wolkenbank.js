'use strict';
// Stufenland gemalt: Wolkenbank. Oben Angaben von Hand (Felder erklärt in docs/bildkarten.md), unten das Verzeichnis aus tools/stufenbogen.py
BILDKARTE.karte('wolkenbank',
// ANGABEN ANFANG (strenges JSON)
{
  "weg": [["o_wolkennest", 11.5, 9.0], ["wolkenschaf", 4.2, 9.6], ["wolkenschaf", 7.6, 12.4], ["wolkenschaf", 16.6, 6.4], ["wolkenschaf", 17.8, 13.2], ["wolkenschaf", 9.2, 4.4]],
  "regeln": {"wolkenschaf": {"wenn": ""}},
  "dinge": [{"bild": "wolkenschaf", "x": 3.5, "y": 9.95, "spiegel": 0, "schatten": 1, "regt": ""}, {"bild": "wolkenschaf", "x": 7.5, "y": 12.95, "spiegel": 1, "schatten": 1, "regt": ""}, {"bild": "wolkenschaf", "x": 16.5, "y": 6.95, "spiegel": 0, "schatten": 1, "regt": ""}, {"bild": "wolkenschaf", "x": 18.5, "y": 13.95, "spiegel": 1, "schatten": 1, "regt": ""}, {"bild": "wolkenschaf", "x": 9.5, "y": 3.95, "spiegel": 0, "schatten": 1, "regt": ""}],
  "sperren": [[3, 9], [7, 12], [16, 6], [18, 13], [9, 3], [13, 4], [14, 4], [15, 4], [16, 4], [8, 12], [16, 3]],
  "extras": {
    "wolkennest": [{"bild": "o_wolkennest", "wenn": "!@sturmaar"}]
  }
}
// ANGABEN ENDE
);
// BOGEN ANFANG (schreibt tools/stufenbogen.py, nicht von Hand ändern)
BILDKARTE.bogen("wolkenbank", {
  stand: "640e5c66",
  farbe: "#b1a686",
  hoch: [616,0,38,38],
  rauch: [],
  flicken: [],
  extras: {"wolkennest":[{"n":"o_wolkennest","wenn":"!@sturmaar","b":[0,0,112,77]}]},
  stanzen: [[656,0,40,36,404,126,159.13],[746,0,18,29,448,101,159.42],[114,0,17,61,526,101,159.42],[766,0,33,28,511,161,189.0],[801,0,33,28,383,225,253.0],[892,0,32,23,626,262,285.0],[698,0,46,36,251,382,415.42],[836,0,33,28,191,417,445.0],[871,0,19,28,543,417,445.0]],
  licht: [],
  dinge: [
    {"n":"wolkenschaf","wenn":"","regt":"schaf","x":77,"t":68,"y":95.33,"b":[460,0,50,40]},
    {"n":"wolkenschaf","wenn":"","regt":"schaf","x":634,"t":452,"y":479.33,"b":[512,0,50,40]},
    {"n":"wolkenschaf","wenn":"","regt":"schaf","x":435,"t":497,"y":538.84,"b":[408,0,50,40]},
    {"n":"wolkenschaf","wenn":"","regt":"schaf","x":672,"t":228,"y":255.33,"b":[564,0,50,40]},
    {"n":"wolkenschaf","wenn":"","regt":"","x":85,"t":276,"y":317.0,"b":[188,0,53,42]},
    {"n":"wolkenschaf","wenn":"","regt":"","x":213,"t":372,"y":413.0,"b":[133,0,53,42]},
    {"n":"wolkenschaf","wenn":"","regt":"","x":501,"t":180,"y":221.0,"b":[298,0,53,42]},
    {"n":"wolkenschaf","wenn":"","regt":"","x":565,"t":404,"y":445.0,"b":[353,0,53,42]},
    {"n":"wolkenschaf","wenn":"","regt":"","x":277,"t":84,"y":125.0,"b":[243,0,53,42]}]
});
// BOGEN ENDE
