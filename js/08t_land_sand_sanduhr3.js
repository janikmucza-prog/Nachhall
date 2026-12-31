'use strict';
// Flimmersand gemalt: Sanduhr, dritte Kammer. Oben Angaben von Hand (Felder erklärt in docs/bildkarten.md), unten das Verzeichnis aus tools/stufenbogen.py
BILDKARTE.karte('sanduhr3',
// ANGABEN ANFANG (strenges JSON)
{
  "vorrat": {"haufen_koralle": {"bild": "u_haufen_rot", "passt": [52, 56]}, "uhr_koralle": {"bild": "u_uhr", "passt": [44, 70]}, "haufen_tuerk": {"bild": "u_haufen_tuerkis", "passt": [52, 56]}, "uhr_tuerk": {"bild": "u_uhr_tuerkis", "passt": [44, 70]}, "haufen_safran": {"bild": "u_haufen_lila", "passt": [52, 56]}, "uhr_safran": {"bild": "u_uhr_lila", "passt": [44, 70]}}
}
// ANGABEN ENDE
, { ordner: 'sand', kette: true, dazu: SANDDINGE, innen: true });
// BOGEN ANFANG (schreibt tools/stufenbogen.py, nicht von Hand ändern)
BILDKARTE.bogen("sanduhr3", {
  stand: "a99ba4ef",
  farbe: "#9b7c6c",
  hoch: null,
  rauch: [],
  flicken: [],
  vorrat: {"haufen_koralle":[560,0,54,41],"uhr_koralle":[0,0,44,73],"haufen_tuerk":[316,0,54,47],"uhr_tuerk":[92,0,44,73],"haufen_safran":[616,0,54,41],"uhr_safran":[46,0,44,73]},
  extras: {},
  stanzen: [[42,75,18,24,288,229,252.1],[62,75,19,24,558,230,252.11],[784,0,11,34,238,220,253.0],[797,0,11,34,615,220,253.0],[0,75,19,26,462,260,284.1],[325,75,18,24,384,261,284.1],[191,0,51,52,502,269,316.1],[868,0,56,33,244,288,316.1],[21,75,19,26,462,292,316.1],[345,75,18,24,384,293,316.1],[926,0,19,26,462,324,348.1],[83,75,18,24,384,325,348.1],[244,0,34,48,671,337,380.1],[372,0,46,45,313,339,380.1],[947,0,19,26,462,356,380.1],[103,75,18,24,384,357,380.1],[468,0,44,43,506,374,412.1],[672,0,54,40,149,377,412.1],[968,0,19,26,462,388,412.1],[123,75,18,24,384,389,412.1],[989,0,19,26,174,420,444.1],[143,75,18,24,256,421,444.1],[163,75,18,24,672,421,444.1],[183,75,18,24,590,421,444.12],[728,0,54,40,629,473,508.1],[810,0,56,33,340,480,508.1],[280,0,34,48,255,497,540.1],[138,0,51,52,726,525,572.1],[203,75,18,24,448,581,604.1],[223,75,18,24,398,581,604.12],[243,75,18,24,448,613,636.1],[263,75,19,24,398,614,636.11],[284,75,18,24,448,645,668.1],[304,75,19,24,398,646,668.11],[420,0,46,45,185,659,700.1],[514,0,44,43,570,662,700.1]],
  licht: [],
  dinge: []
});
// BOGEN ENDE
