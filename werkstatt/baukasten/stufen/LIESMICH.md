# Stufenland
* `karte.py NAME ZIEL.png [FIGUREN.json]` setzt eine Karte auf dem echten Raster zusammen: `karten/NAME.plan.json` (Raster aus dem Spiel) und `karten/NAME.json` (was wohin kommt).
* Angaben in Feldern, x Mitte, y Unterkante: `haeuser` (Bild, Feld unter dem Haus, Türfeld), `spuren` (je Haus, `frei`, `wolken`), `gross`, `mauern`, `fahnen`, `laternen`, `teehecken`. In Punkten: `pfade`, `beete`, `laub`. `stufen`: Geländekanten (Feld, Zufallszahl). `rand_frei`: hier keine Bäume. `schnee`: Anteil Schnee.
* Wolkenmeer, Felskante, Treppen, Geländekanten, Schneekappen, Bambus und Fahnen werden gerechnet, alles andere ist gemalt.
* Geländekanten sind nur gezeichnet, das Raster bleibt dort begehbar. Wolkenschafe gehören erst nach der Aufgabe „Die Wolkenherde“ auf die Karte.
* `orte/`: Dinge einzelner Karten (`o_*`), eigene `wahl.json`. Nach `klein.py` dort `spiegel.py` laufen lassen, das dreht den Spiegel schräg. `stege`: Holzstege in Feldern (x0, y0, x1, y1). `nebel`: Stärke der Nebelbänke.
* `wind`: schräge Halme, Böen und Blätter, Felsen (`^`) werden zu Schutzhöhlen. `platz_alt`: Moos, Risse und ausgetretene Spuren (Felder x0, y0, x1, y1) auf dem Platz.
* `o_ernststein` ist der ernste Zustand des lachenden Steins (`o_lachstein`), gleiche Breite und gleicher Fußpunkt.
* `zunge` [Mitte, oben, unten, Breite], `haube` (Wolke vor dem Turm), `wendel` [Breite, Zeile, Vorbild]: bis zu dieser Zeile sehen am Wendelstein alle Stockwerke gleich aus, nur knapp unter der Wolke unterscheidet sich der Turm. `fels` tauscht das Bild für `^`.
* Fertig als Entwurf: wolkenbank, zwischenstufe, gipfeldach, zungengrat, wendelstein.
* `gras_weich`, `wolken_tief` (Schwelle für Löcher) und `schnee_weich` gelten nur für die fünf kleineren Karten, die sechs zuerst freigegebenen bleiben damit unverändert.
