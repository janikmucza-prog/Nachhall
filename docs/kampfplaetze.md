# Gemalte Kampfplätze
Zwanzig Bilder, 480 x 232, in `grafik/kampf/`. Gemalt im Zeichen-Zweig, `werkstatt/kampf/` (Maße und Hinweise dort in `LIESMICH.md`).

- Packen: `python3 tools/kampfbilder.py ORDNER` schreibt die Bilder und `js/08t_kampfbilder.js`.
- Welche Karte welches Bild bekommt, steht in `js/08t_kampfplatz.js`: erst die Karte selbst (`KARTE`), sonst im Freien die Gegend (`REGION`). Eine neue Karte in einer vorhandenen Gegend hat also sofort einen.
- Hallen, Stadthäuser, Kaufhaus und Unterblau haben eigene Kampfplätze in ihren Dateien.
- Bei Nacht liegt im Freien ein blauer Schleier darüber, nicht in der Höhle und nicht beim Nordlicht.
- Geladen wird beim Betreten der Karte. Bis dahin, oder wenn die Datei fehlt, gilt der alte gezeichnete.

Prüfen: `tools/schnelltest.py KP`.
