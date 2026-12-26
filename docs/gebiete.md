# Weitere Gebiete

Karten, Wesen und Leute stehen in `js/05d_gebiete.js`, Bilder, Stimmung und Ereignisse in `js/08_gebiete.js`. Beide hängen sich in die vorhandenen Dateien ein. An `js/05_welt.js` und `js/05b_bilder.js` (Groks Bereich) wurde dafür nichts geändert.

- Grünwirr, freiwillig: Moosgarten (nördlich von Wurzelheim), Flussaue (nördlich von Lianenfurt), Tempelhain mit Tempel in drei Etagen (nördlich vom Dickichtweg).
- Nebelmoor: Irrweg (Laternenrätsel), Stelzenried, Schilfsee. Zugang über das Südtor von Blätterdach, sobald das Wimmelzeichen da ist.
- Die Level im Nebelmoor (11 bis 16) passen zum heutigen Stand mit einer Halle. Im Konzept folgt es erst nach acht Hallen. Kommen die Hallen 2 bis 8 dazu, müssen die Level dort steigen.
- Tore in Groks Karten werden beim Laden an einer freien, erreichbaren Stelle in den Rand geschnitten. `node tools/kartentest.js` meldet, wenn das nach einer Kartenänderung nicht mehr geht.
