# Bilder für die Unterwasserwelt Unterblau

* `NAME.png`: Spielbild in Zielgröße, freigestellt, wenige Farben. `gross/NAME.png`: das große Original, freigestellt.
* `liste.json`: Name, Datei, Breite, Höhe, Fußpunkt (x der Tür oder der Standmitte, y unterste Zeile).
* Neu malen: Beschreibung in `stuecke.json`, dann `KOPFDATEI=... python mal.py KONTO STARTZAHL name ...` (Schlüssel nie ins Projekt). Ergebnis liegt in `roh/`.
* Auswahl in `wahl.json` eintragen, dann `python klein.py` (braucht pillow, numpy, scipy).
* `vorlage/`: Häuser aus dem Spiel, sie geben nur die Malweise vor. Jedes Biotop bekommt eigene Formen.

## Kampfhintergründe und Wesen
`kampf/riff.png`, `tangwald.png`, `tiefe.png`, `schiffsbauch.png`: je 480 x 232, untere Hälfte freier Sandboden.
`wesen/`: acht Wesen. `einbau.json` hat dieselbe Form wie `werkstatt/malen/einbau.json` (Bildpfade ab `werkstatt/malen`), die Einträge lassen sich dort anhängen. `rechnen.py` schreibt `wesen_zeilen.json` (fertige Zeilen für `js/02e_gemalt.js`) und Ansichten in `klein/`.
