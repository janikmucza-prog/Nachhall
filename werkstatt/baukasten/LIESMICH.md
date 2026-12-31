# Baukästen: gemalte Teile für alle Karten

* Je Landschaft ein Ordner: `stuecke.json` (Beschreibungen), `wahl.json` (gewählte Bilder), `kacheln.json` (Bodenflächen), `plan.json` (welches Teil an welche Stelle kommt).
* Malen: `ORDNER=<Ordner> KOPFDATEI=... python ../unterblau/mal.py KONTO STARTZAHL name ...`, verkleinern: `ORDNER=<Ordner> python ../unterblau/klein.py`, Bodenflächen: `python kacheln.py <Ordner>`.
* `probe.js` hängt die Teile zur Probe an `baumDing`, `busch`, `zubehoer`, `hochBild`, `kartenTeile` und `zeichneKarte`. Kartenraster, Wege, Türen und Figuren bleiben unverändert. Im Spiel ist davon noch nichts.

## Grünwirr (Startwelt) ist Dschungel
`gruenwirr/` enthält Bananenstauden, Urwaldriesen mit Lianen, Riesenblätter, Palmen und Blüten. Die Häuser liegen in `werkstatt/haeuser/wurzelheim`, `lianenfurt` und `blaetterdach`, die Zuordnung steht in `plan.json` unter `haus` (Ortsname, dann Hausart und Saat).
`probe.js` verlegt den Boden: zwei Wiesensorten, Weg mit Steinen und ausgefranstem Rand, Halme am Weg. Häuser bekommen Schatten nach rechts, einen dunklen Fuß, Pflanzen vor der Wand und einen Trampelfleck vor der Tür. Blätterdach liegt in den Kronen und bekommt überall Stege.
Neue Ladezeiten und Prüfungen gehören zum Einbau, `probe.js` ist nur ein Entwurf.
Reihenfolge für die Häuser: `klein.py`, dann `haeuser/putzen.py` (nur die Häuser, die im Verlauf dort genannt sind), dann `haeuser/lichter.py`. Lichtpunkte stehen in `liste.json` unter `licht` als [x, y, halbe Breite].
Gemessen auf dem Rechner hier, Karte aufbauen alt gegen neu: Wurzelheim 0,82 / 0,34 s, Moosgarten 0,43 / 0,63 s, Blätterdach 0,75 / 1,22 s, Liegeriese 0,96 / 1,49 s. Ein Einzelbild braucht unverändert rund 3 bis 5 ms.

## Splitterküste und Moor
`plan.json` der Küste hat `"sand": true`: Weg und Boden sind dort beide sandfarben, `probe.js` trennt sie am Farbstich. Fundstücke im Sand (`f_*`) stehen unter `streuen`.
Das Spiel färbt Teile für Moor und Küste nachträglich um (`umfaerben`) und ersetzt an der Küste die Häuser. `probe.js` nimmt gemalte Bilder davon aus und setzt die gemalten Häuser in derselben Reihenfolge ein.

## Unterblau
`plan.json` ordnet je Karte Boden, Wand, Rand und Kampfgras zu. Korallen heißen `kor_FORM_FARBE_GRÖSSE` (k, m, g), `licht` und `licht2` sind die leuchtenden für die Tiefe. Häuser heißen `h_*`, der Fußpunkt in `liste.json` ist die Türmitte.
Farbfassungen entstehen beim Verkleinern: `reihe` in `wahl.json` legt die Helligkeit auf eine eigene Farbreihe, `dreh` dreht den Farbton. `klein.py NAME ...` rechnet nur diese Stücke neu.

## Flimmersand

Ordner `sand/`: 8 Karten draußen und 4 Kammern der großen Sanduhr. Probebilder liegen als `sand/karten/NAME.entwurf.png`.

- `karte.py NAME ZIEL [FIGUREN]` setzt eine Karte draußen zusammen, `sanduhr.py` eine Kammer. Was wo steht, sagt `karten/NAME.json`, das Raster steht in `karten/NAME.plan.json`.
- `ausschneiden.py` schneidet die gemalten Teile zu, `haus.py` die Häuser und Sachen der beiden Orte. Bildgröße, Lage und Türen bleiben wie im alten Bild (`stadt/ORT/ID.png`, neu in `haeuser/ORT/ID.png`).
- Tausendtor: Sieben Häuser zum Betreten haben eine neue Form (Kochtopf, Ammonit, Teppichrollen, Sonnenschirm, Teekanne, Öllampe, Dattelpalme, siehe `haeuser/zeilen.json`), die übrigen behalten ihre alte Form in neuer Malweise. Die Häuserzeilen dahinter sind ganz neu. Stadtmauer, Pflaster und Teich sind noch das alte Bild.
- Siebenbrunn: Alle sieben Häuser behalten ihre Form in neuer Malweise.
- Rippen im Knochental (`rippen`) sind Bögen, unter denen man durchgeht. Oasen (`oasen`) sind einzelne Bilder, damit die falschen verschwinden können. Inseln im Treibsand heißen `felsen`.
- In der vierten Kammer fehlt das große Wesen auf dem Probebild, es kommt aus dem laufenden Spiel.
- Prüfen: `pruefen.py NAME FIGUREN` nennt die Felder, die zu sperren sind. `fuss.py` prüft die Häuser. In der Glaswüste wird ein einzelnes Feld (27,17) hinter dem Glasofen unerreichbar.

## Altried: Glockenturm, Dächer, Schornsteine

Ordner `moor/turm/`: `glockenturm.png`, `dach1.png`, `dach2.png`, `schornstein.png` ersetzen `EXTRA_BILD.turm`, `dach`, `schornstein` in Altried. Fuß und Mitte bleiben wie bisher, Probebild `altried.entwurf.png`. Weil der Turm breiter ist, rücken die versunkenen Reste zur Seite: `['dach',2,9]` (Bild 1), `['dach',17,14]` (Bild 2), `['dach',7,20]` (Bild 1), `['schornstein',10,5]`, `[24,8]`, `[9,12]`, `[21,19]`. Die Alte Schule (`alte_schule.png`, 211 mal 174, Tür bei x 105) ersetzt die aus `haeuser/altried/`, Unterkante wie bisher, Fensterlichter in `liste.json`. Neu schneiden mit `schnitt.py`.

## Innenräume (Probe)

Ordner `innen/`: Der alte Raum wird als ganzes Bild (ohne Figuren) vorgelegt und neu gemalt, danach auf die alte Größe verkleinert. Möbel, Wände und Wege bleiben dabei an ihrem Platz. Was vor der Figur stehen muss, lässt sich mit den Umrissen der alten Dinge aus dem neuen Bild ausschneiden. Erst eine Probe, noch nicht abgenommen.
