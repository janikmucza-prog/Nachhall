# Stufenland
* `karte.py NAME ZIEL.png [FIGUREN.json]` setzt eine Karte auf dem echten Raster zusammen: `karten/NAME.plan.json` (Raster aus dem Spiel) und `karten/NAME.json` (was wohin kommt).
* Angaben in Feldern, x Mitte, y Unterkante: `haeuser` (Bild, Feld unter dem Haus, Türfeld), `spuren` (je Haus, `frei`, `wolken`), `gross`, `mauern`, `fahnen`, `laternen`, `teehecken`. In Punkten: `pfade`, `beete`, `laub`. `stufen`: Geländekanten (Feld, Zufallszahl). `rand_frei`: hier keine Bäume. `schnee`: Anteil Schnee.
* Wolkenmeer, Felskante, Treppen, Geländekanten, Schneekappen, Bambus und Fahnen werden gerechnet, alles andere ist gemalt.
* Geländekanten sind nur gezeichnet, das Raster bleibt dort begehbar. Wolkenschafe gehören erst nach der Aufgabe „Die Wolkenherde“ auf die Karte.
