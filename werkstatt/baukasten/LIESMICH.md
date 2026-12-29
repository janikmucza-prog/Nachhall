# Baukästen: gemalte Teile für alle Karten

* Je Landschaft ein Ordner: `stuecke.json` (Beschreibungen), `wahl.json` (gewählte Bilder), `kacheln.json` (Bodenflächen), `plan.json` (welches Teil an welche Stelle kommt).
* Malen: `ORDNER=<Ordner> KOPFDATEI=... python ../unterblau/mal.py KONTO STARTZAHL name ...`, verkleinern: `ORDNER=<Ordner> python ../unterblau/klein.py`, Bodenflächen: `python kacheln.py <Ordner>`.
* `probe.js` hängt die Teile zur Probe an `baumDing`, `busch`, `zubehoer`, `hochBild`, `kartenTeile` und `zeichneKarte`. Kartenraster, Wege, Türen und Figuren bleiben unverändert. Im Spiel ist davon noch nichts.
