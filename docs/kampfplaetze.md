# Gemalte Kampfplätze
Einundsechzig Bilder, 480 x 232, in `grafik/kampf/`. Gemalt im Zeichen-Zweig, `werkstatt/kampf/` (Maße und Hinweise dort in `LIESMICH.md`).

- Packen: `python3 tools/kampfbilder.py ORDNER` schreibt die Bilder und `js/08t_kampfbilder.js`.
- Welche Karte welches Bild bekommt, steht in `js/08t_kampfplatz.js`: ein Bild mit dem Namen der Karte (Hallen, Kaufhaus), dann `st_` und der Name (Plätze in Orten), dann die Liste `KARTE`, dann drinnen `stube` und im Freien die Gegend (`REGION`). Eine neue Karte hat also sofort einen, und ein neues Bild mit passendem Namen gilt ohne weiteren Eintrag.
- Die gezeichneten Kampfplätze in den Dateien der Hallen, der Stadt, des Kaufhauses und von Unterblau sieht man nur noch, bis das Bild da ist. Der in der Eisorgel zeigte vier Rätselstände, das gemalte Bild zeigt einen.
- Bei Nacht liegt im Freien ein blauer Schleier darüber, nicht in Höhlen, unter Wasser und beim Nordlicht.
- Geladen wird beim Betreten der Karte. Bis dahin, oder wenn die Datei fehlt, gilt der alte gezeichnete.

Prüfen: `tools/schnelltest.py KP`.
