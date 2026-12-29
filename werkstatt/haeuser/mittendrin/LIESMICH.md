# Häuser der Stadt Mittendrin

* Jedes Haus ist nach der gezeichneten Fassung gemalt: gleiche Umrisse, gleiche Türen, gleicher Maßstab. `feld` in `stuecke.json` nennt die Hausfelder, das Bild sitzt mittig darauf, Unterkante auf der Türreihe.
* Fenster und Lampen liegen dadurch dort, wo sie in der gezeichneten Fassung liegen.
* `zusammensetzen.py PLAN ZIEL` baut ein Probebild auf dem echten Raster (`entwurf.png`). Es läuft nicht im Spiel.
* `klein.py`: `nur` in `wahl.json` behält nur das größte zusammenhängende Stück, damit keine Nachbarn am Bildrand mitkommen.
* `spuren.json`: Dinge der Bewohner (`s_*`) je Haus und Gärten in den ruhigen Ecken, Angaben in Feldern (x Mitte, y Unterkante). Vor keinem Türfeld steht etwas.
