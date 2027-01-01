# Gemalte Kampfplätze

**Stand: Probe, vom Besitzer noch nicht freigegeben, nicht im Spiel.** Fertig: `dschungel.png` (480 x 232), gedacht für alle Karten der Startwelt im Freien.

So entsteht einer:
1. `ORDNER=$PWD/kampf KOPFDATEI=... python unterblau/mal.py KONTO STARTZAHL NAME` malt nach `stuecke.json` in 960 x 720. Blick von weit oben, sonst liegt der Boden zu tief und der Gegner schwebt vor den Bäumen.
2. `python kampf/klein.py NAME ROHBILD [hoch]` nimmt die unteren 232 von 360 Zeilen.
3. `node kampf/probe.js SPIELORDNER BILD ZIEL karte eigen gegner [nacht]` zeigt ihn im echten Kampfbildschirm.

Maße im fertigen Bild: Füße des Gegners bei (356, 124), er ist 128 breit, dort muss freier Boden sein. Füße des eigenen Wesens bei (120, 230), 192 breit. Verdeckt sind (12, 16) bis (232, 68) und (248, 160) bis (468, 228).
Nacht: das Tagbild mit `rgba(18,22,78,0.5)` darüber. Podeste braucht es keine, die Schatten malt das Spiel.
