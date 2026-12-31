'use strict';
// Frostkamm gemalt: Spaltenfeld. Oben Angaben von Hand (Felder erklärt in docs/bildkarten.md), unten das Verzeichnis aus tools/stufenbogen.py
BILDKARTE.karte('gletscher2',
// ANGABEN ANFANG (strenges JSON)
{
  "sperren": [[24, 18], [31, 18], [32, 18], [8, 14]],
  "weg": [["k_block", 31.5, 10]],
  "extras": {"frostwortschon": [{"bild": "k_block", "wenn": "!frost_wschon"}]},
  "wechsel": {"frost_fr3": [[10, 20], [11, 20], [12, 20]], "frost_fr4": [[17, 20], [18, 20], [19, 20], [20, 20], [21, 20]], "frost_fr5": [[21, 10], [22, 10], [23, 10], [24, 10], [25, 10], [26, 10], [27, 10]], "frost_fr6": [[15, 7], [15, 8]], "frost_fr7": [[16, 5], [17, 5], [18, 5], [19, 5], [20, 5], [21, 5], [22, 5], [23, 5]]}
}
// ANGABEN ENDE
, { ordner: 'frost', kette: true, dazu: FROSTDINGE, innen: true });
// BOGEN ANFANG (schreibt tools/stufenbogen.py, nicht von Hand ändern)
BILDKARTE.bogen("gletscher2", {
  stand: "bbc33d1c",
  farbe: "#4a7b9e",
  hoch: [975,0,38,38],
  rauch: [],
  flicken: [],
  extras: {"frostwortschon":[{"n":"k_block","wenn":"!frost_wschon","b":[36,0,56,50]}]},
  stanzen: [[162,68,29,17,469,113,127.42],[884,0,15,41,334,116,157.0],[53,68,28,32,514,285,317.0],[0,68,33,35,255,346,381.0],[83,68,16,32,910,349,381.0],[101,68,43,29,256,446,478.62],[901,0,72,39,748,566,606.13],[239,68,13,5,1016,573,606.13],[146,68,14,26,996,579,606.13],[846,0,36,44,158,593,637.0],[193,68,5,16,78,685,701.0],[200,68,30,13,961,661,701.9],[35,68,16,33,258,702,734.0],[232,68,5,5,195,733,766.45]],
  licht: [],
  dinge: [
    {"n":"frost_fr3","wenn":"frost_fr3","x":319,"t":640,"y":-900,"b":[94,0,98,45]},
    {"n":"frost_fr4","wenn":"frost_fr4","x":543,"t":640,"y":-900,"b":[194,0,162,45]},
    {"n":"frost_fr5","wenn":"frost_fr5","x":671,"t":320,"y":-900,"b":[358,0,226,45]},
    {"n":"frost_fr6","wenn":"frost_fr6","x":479,"t":223,"y":-900,"b":[0,0,34,66]},
    {"n":"frost_fr7","wenn":"frost_fr7","x":511,"t":160,"y":-900,"b":[586,0,258,45]}]
});
// BOGEN ENDE
