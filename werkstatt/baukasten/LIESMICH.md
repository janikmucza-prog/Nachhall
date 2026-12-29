# Baukästen: gemalte Teile für alle Karten

* Je Landschaft ein Ordner: `stuecke.json` (Beschreibungen), `wahl.json` (gewählte Bilder), `kacheln.json` (Bodenflächen), `plan.json` (welches Teil an welche Stelle kommt).
* Malen: `ORDNER=<Ordner> KOPFDATEI=... python ../unterblau/mal.py KONTO STARTZAHL name ...`, verkleinern: `ORDNER=<Ordner> python ../unterblau/klein.py`, Bodenflächen: `python kacheln.py <Ordner>`.
* `probe.js` hängt die Teile zur Probe an `baumDing`, `busch`, `zubehoer`, `hochBild`, `kartenTeile` und `zeichneKarte`. Kartenraster, Wege, Türen und Figuren bleiben unverändert. Im Spiel ist davon noch nichts.

## Grünwirr (Startwelt) ist Dschungel
`gruenwirr/` enthält Bananenstauden, Urwaldriesen mit Lianen, Riesenblätter, Palmen und Blüten. Die Häuser liegen in `werkstatt/haeuser/wurzelheim`, `lianenfurt` und `blaetterdach`, die Zuordnung steht in `plan.json` unter `haus` (Ortsname, dann Hausart und Saat).
`probe.js` verlegt den Boden: zwei Wiesensorten, Weg mit Steinen und ausgefranstem Rand, Halme am Weg. Häuser bekommen Schatten nach rechts, einen dunklen Fuß, Pflanzen vor der Wand und einen Trampelfleck vor der Tür. Blätterdach liegt in den Kronen und bekommt überall Stege.
Neue Ladezeiten und Prüfungen gehören zum Einbau, `probe.js` ist nur ein Entwurf.
