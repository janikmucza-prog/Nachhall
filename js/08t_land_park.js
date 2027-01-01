'use strict';
// ===================================================================
// NACHHALL  -  Der Park gemalt: Wartplatz und neun Zonen als Bildkarten (docs/bildkarten.md). Bilder und Maße kommen aus tools/parkbogen.py, das Verzeichnis steht in js/08t_land_park_bogen.js
// Korn, Fährten, Schatten im Wasser, Ringe im Sand, Gluten und Köder malen weiter die Parkdateien (kette: true)
// ===================================================================
let PARKBOGEN;
{
const { neu } = LANDBILD;
// Was an einem Ländertor des Wartplatzes steht, gibt es zweimal: [Tor, 0 zu oder 1 offen]
const gilt = (tor) => !tor || schonung.torOffen(tor[0]) === !!tor[1];
// Das Bild mit allen Toren offen kommt je offenem Tor weich in das Bild mit allen Toren zu
function toreAuf(X, k) {
  const L = LANDBILD.von(k), [c, Y] = neu(k.w * K2, k.h * K2); Y.imageSmoothingEnabled = true;
  for (const n in L.lager) { if (!n.startsWith('tor_') || !schonung.torOffen(n.slice(4))) continue; Y.globalCompositeOperation = 'source-over'; Y.clearRect(0, 0, c.width, c.height); Y.drawImage(L.lager[n], 0, 0, c.width, c.height); Y.globalCompositeOperation = 'source-in'; Y.drawImage(L.grundZweit, 0, 0); X.drawImage(c, 0, 0); }
}
const MEHR = { sg_platz: { zweit: 'offen', boden: toreAuf, dazu(k, t) { t.dinge = t.dinge.filter(o => gilt(o.tor)); }, finster: (licht) => !gilt(licht.tor) },
  pk_kristall: { innen: true } };      // der Gang hat sein eigenes Licht, Tag und Nacht sind dort gleich
PARKBOGEN = (id, daten) => { BILDKARTE.karte(id, {}, { ordner: 'park', park: true, kette: true, ...MEHR[id] }); BILDKARTE.bogen(id, daten); };

// Einzelstücke: Höhlen, Ohr, Ansitz und Kahn auf ihren Karten, die neun Fundstücke auf den Sockeln
const gemalt = (n, vorrat) => { const alt = EXTRA_BILD[n]; EXTRA_BILD[n] = (e, k) => BILDKARTE.vorrat(k || W.karte, vorrat(e)) || alt(e, k); };
gemalt('sgHoehle', (e) => e && e.v ? 'hoehle2' : 'hoehle'); for (const [n, v] of [['sgOhr', 'ohr'], ['sgAnsitz', 'ansitz'], ['sgKahn', 'kahn']]) gemalt(n, () => v);
{ const alt = schonung.stueckBild; schonung.stueckBild = (z) => BILDKARTE.vorrat(KARTEN.sg_platz, z) || alt(z); }
}
