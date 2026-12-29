# Tieflicht (Pilzgarten und die Höhlen darum herum)

Nur Entwürfe, nichts davon läuft im Spiel. `karte.py NAME ZIEL.png [FIGUREN.json]` setzt eine Karte auf dem echten Raster zusammen, `pruefen.py NAME FIGUREN.json` rechnet nach, ob eine Spur auf einem Weg oder einer Figur steht, und nennt die Felder zum Sperren.

* `karten/NAME.json`: `gross` sind Häuser und Extras, `spuren` die Dinge der Bewohner, `leer` Felder ohne Kleinteil, `trommel` runde Klangplätze (Mitte, Mitte, Radius in Feldern).
* Das Leuchtnetz im Boden gehört zur Geschichte: Klang macht hier Licht.
* `h_halle` ist aus zwei Bildern zusammengesetzt (`roh/h_halle_9.png`), `t_tor` hat einen gereinigten Fuß (`roh/t_tor_9.png`).
* Kein Bild trägt Schrift.

Alle elf Karten: tropfstein, pilzgarten, kristallhalle, echogrotte, unterfluss, schwarzersee, stille, tanzhoehle, kristallherz, zwillingsschacht, schneckenmoor. Eigene Schalter in `karten/NAME.json`:

* `strom` (unterfluss): Kopie der Strömungsfelder aus dem Spiel, die hellen Schlieren zeigen die Richtung.
* `sterne` und `wasser` (schwarzersee): Lichter tief im See, Farbstufen vom Ufer zur Mitte.
* `tanzboden` (tanzhoehle): Feld von, bis. Im Spiel dürfen die Felder im Takt wechseln.
* `waende` (echogrotte): Felsrücken aus dem Raster gerechnet, Vorderseite 20 Punkte hoch, verdeckt niemanden.
* `spiegel` (zwillingsschacht): links Türkis, rechts Violett.
* `netz`, `hell`, `farben`: Stärke des Leuchtnetzes, der Lampen und die Bodenfarben.
* `n_bett` (stille): steht mit dem Fuß auf Reihe 22 und wird VOR den Figuren gezeichnet (`unter` = -192), damit niemand hinter dem Kopfteil verschwindet.

Lichter: `LICHTER=1 karte.py NAME ZIEL FIGUREN` schreibt `karten/NAME.licht.json` (x, y, radius in Bildpunkten, farbe). `beete` in `karten/pilzgarten.json` hält die zwei Beete aus js/08l_beete.js frei. Die Grabungsstellen (STELLEN in js/08o_graben.js) liegen auf Randfeldern, ihr Zeichen muss im Spiel über den Rand gezeichnet werden.

Zwölfte Karte: `wispersaal` (hinter dem Steinmund). Das Raster ist nur umgeschrieben (`|` ist `#`, `_` ist `.`, `m` ist `=`), Größe und Plätze sind gleich. `i_tafel` ist leer, die Zeichen des Rätsels zeichnet das Spiel darüber.
Reihenfolge beim Neubauen: erst `klein.py`, dann `nachputzen.py`, dann `karte.py`.
