# Terrassengärten: Entwurf auf dem echten Raster
* `zusammensetzen.py plan.json ZIEL.png [FIGUREN.json]` baut das Probebild (`entwurf.png`). Im Spiel läuft davon nichts.
* Häuser (`t_*`) stehen mit der Tür auf den Türfeldern des Spiels. `spuren.json`: Dinge der Bewohner und Wolkenschafe, Angaben in Feldern (x Mitte, y Unterkante).
* Bäume, Felsen und Böden kommen aus `werkstatt/baukasten/stufen`. Wolkenmeer, Felskante, Treppen und Geländestufen werden gerechnet.
* Die niedrigen Geländestufen sind nur gezeichnet, das Raster bleibt dort begehbar.
