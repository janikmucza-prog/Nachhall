# Gemalte Kampfplätze

**Stand: 17 gemalt (der Gletscher in vier Farbtönen, also 20 Bilder), vom Besitzer für das Spiel freigegeben, nicht im Spiel.** Jedes Bild `NAME.png` ist 480 x 232, zusammen gut 1 MB.

| Bild | Karten |
|---|---|
| dschungel | Startwelt im Freien (farnpfad, dickichtweg, moosgarten, flussaue, tempelhain, verwachsen, lichtung, liegeriese, quellsee) |
| moor, stufen, kueste, heide, frost, sand, asche | alle Karten im Freien der gleichnamigen Gegend |
| nordlicht | nordlicht |
| gletscher, gletscher2, gletscher3, gletscher4 | gletscher1 bis gletscher4 |
| tiefe_hoehle | alle Karten der Gegend tief |
| tempel | tempel1 bis 3, grotte, geroell, stollen |
| turm | turm1 bis 3, versunken |
| rueckgrat, traum, wrack, muehle | rueckgrat1/2, schlaf1/2, wrack1/2, muehle2 |

Im Park passen die vorhandenen Bilder auch: pk_lagune wie kueste, pk_kristall wie tiefe_hoehle, pk_heide wie heide, pk_schnee wie frost, pk_wueste wie sand, pk_vulkan wie asche.

So entsteht einer:
1. `ORDNER=$PWD/kampf KOPFDATEI=... python unterblau/mal.py KONTO STARTZAHL NAME` malt nach `stuecke.json` in 960 x 720. Blick von weit oben, sonst liegt der Boden zu tief und der Gegner schwebt vor den Bäumen.
2. Bild und erste Zeile in `wahl.json` eintragen, `python kampf/klein.py NAME` schneidet zu.
3. `node kampf/probe.js SPIELORDNER ZIELORDNER NAME:eigen:gegner[:1]` zeigt ihn im echten Kampfbildschirm, mit 1 bei Nacht.

Maße im fertigen Bild: Füße des Gegners bei (356, 124), er ist 128 breit, dort muss freier Boden sein. Füße des eigenen Wesens bei (120, 230), 192 breit. Verdeckt sind (12, 16) bis (232, 68) und (248, 160) bis (468, 228).
Nacht, nur im Freien und nicht beim Nordlicht: das Tagbild mit `rgba(18,22,78,0.5)` darüber. Podeste braucht es keine, die Schatten malt das Spiel.
