# Gemalte Innenräume

Jeder gemalte Innenraum ist ein ganzes Bild in Originalgröße (Feld = 32 Punkte): Boden, Wände, Möbel und der gemalte Rand. Gemalt werden die Bilder im Zweig `claude/figuren-wesen-design`, Ordner `werkstatt/baukasten/innen`. Am Raster, an Türen, Texten und Aufgaben ändert sich nichts.

| Datei | Inhalt |
|---|---|
| `js/08t_land_innen.js` | alles für Innenräume: Verzeichnis, Laden, Zusammensetzen, Zustände, Zeichnen |
| `js/08t_land.js` | Blende und Rückfall auf die alte Zeichnung, wie bei jeder Landschaft |
| `grafik/land/innen/<karte>.webp` | das Bild |
| `tools/innenbogen.py` | verkleinert die Bilder und schreibt den Block `BILDER` |
| `tools/innenversatz.py` | misst, welche Möbel ein paar Punkte neben ihrem alten Platz stehen, und schreibt den Block `VERSATZ` |
| Abschnitte `LI`, `LI2` und `LI3` in `tools/schnelltest.py` | Prüfung für alle gemalten Räume |

## Einen Raum dazunehmen oder ein Bild tauschen

1. `python3 tools/innenbogen.py BILDER raum1 raum2`, danach `python3 tools/innenversatz.py BILDER raum1 raum2`. Damit ist der Raum gemalt.
2. Ändert sich der Raum im Lauf des Spiels, in `js/08t_land_innen.js` eintragen, was sich ändert (siehe unten).
3. `python3 tools/schnelltest.py LI LI2 LI3` und `python3 tools/sichttest.py raum1 raum2`, dann den Raum im Spiel ansehen, auch in den geänderten Zuständen.

## Was woher kommt

- **Vor der Figur:** Der alte Raum sagt mit den Umrissen seiner Möbel, was verdecken kann. Ausgeschnitten wird aus dem neuen Bild.  Solche Ausschnitte tragen `imBild`, damit `tools/sichttest.py` weiß, dass das Möbel auch im Bild darunter steht.
- **Bewegtes** (`leben`, `stimmung`): malt der Raum weiter selbst.
- **Fundsachen:** Beutel stehen nie im Bild und werden immer gezeichnet.
- **Außen herum:** weiter `js/08j_umgebung.js`.

## Zustände

Das Bild zeigt den Raum, wie er am Anfang ist.

| Tabelle | Wofür |
|---|---|
| `WANDEL` | Merker, die Möbel verändern. Was jetzt anders ist als am Anfang, kommt aus der alten Zeichnung. `@name` steht für `W.name`, `name+` nimmt auch den Boden dazu |
| `STATT` | Ein Feld, das sich ändert (eine Tür geht auf), bekommt das Bild eines anderen Felds aus dem neuen Bild |
| `FLOSS` | Etwas, das der Schalter der Karte zwischen zwei Plätzen bewegt (die Flöße in `muehle1`): Ausschnitt, Weg und womit der alte Platz gefüllt wird |
| `FREI` | Stellen, an denen der Raum selbst etwas Bewegtes malt, das im Bild schon steht (Riesenrad, Wasserrad). Dort liegt der alte Boden oder ein Loch, sonst sähe man es doppelt |
| `k.schonImBild` | Steht an der Karte, nicht hier: Möbel, die der alte Raum an `kartenTeile` vorbei malt. Sie werden aus dem Bild geschnitten, und der Raum lässt sie bei `k.gemalt` weg |
| `k.fundSelbst` | Der Raum zeigt seinen Fund selbst (das Nest in `halle_heide`), es kommt kein Beutel dazu |
| `k.alles` | Baut den ganzen Raum auf einmal, wenn er sonst nur nach und nach erscheint (die Kammern in `halle_sand`) |
| `o.genau` | Steht an einem Möbel: Hier kommt es auf jede Einzelheit an (Kerzen, die man zählen muss), es behält seine alte Zeichnung |
| `HELL` | Räume, die ab einem Merker heller sind, und die Farbe, mit der das Bild aufgehellt wird |
| `SAUM` | So viele Punkte am Bildrand gehen weich in das über, was der alte Raum dort zeigt (Boden oder Umgebung) |
| `ECHT` | Möbel, die im Bild falsch gemalt sind, behalten ebenso ihre alte Zeichnung |

Ein geändertes Feld ohne Eintrag in `STATT` zeigt die alte Zeichnung. So geht keine Änderung verloren, auch wenn niemand daran gedacht hat.
