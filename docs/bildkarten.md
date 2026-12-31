# Bildkarten

Eine Bildkarte ist eine Karte, die als ein fertiges Bild gemalt ist: die elf Karten des Stufenlands, das Leisenarchiv und die zwölf Karten des Tieflichts. Wie bei jeder gemalten Landschaft (`docs/landschaften.md`) ändert sich nur das Aussehen. Raster, Türen, Figuren, Funde und Aufgaben bleiben. Fehlt ein Bild, gilt die alte Zeichnung.

| Datei | Inhalt |
|---|---|
| `js/08t_land.js` | Laden, Blende, Rückfall, gesperrte Felder. Gilt für alle Landschaften |
| `js/08t_land_bildkarte.js` | Zusammensetzen, Zustände, Bewegung, Nacht. Die eine Stelle für alle Bildkarten |
| `js/08t_land_<land>_<karte>.js` | je Karte: oben Angaben von Hand, unten das Verzeichnis vom Werkzeug |
| `grafik/land/<land>/<karte>.webp` | das Bild der Karte |
| `grafik/land/<land>/<karte>_teile.webp` | Schablonen, Bewegliches, leuchtende Scheiben |
| `tools/stufenbogen.py` | packt die Bilder aus der Werkstatt |
| Abschnitt `LB` in `tools/schnelltest.py` | Prüfung für alle Bildkarten |

## Etwas ändern

1. Angaben in `js/08t_land_<land>_<karte>.js` ändern (zwischen `ANGABEN ANFANG` und `ANGABEN ENDE`, strenges JSON).
2. `python3 tools/stufenbogen.py WERKSTATT <karte> --nur-pruefen --probe ORDNER`. Das nennt Teile, die auf begehbaren Feldern stehen, und Felder, die durch Sperren unerreichbar werden. Das Probebild zeigt beides.
3. Ohne `--nur-pruefen` packen. Danach `python3 tools/schnelltest.py LB` und die Karte im Spiel ansehen, am Tag und in der Nacht.

## Angaben für das Bild

Orte sind Felder mit Nachkommastellen: x ist die Mitte des Teils, y seine Unterkante. `n` ist der Name des Teils im Entwurf.

| Feld | Bedeutung |
|---|---|
| `weg` | `[n, x, y]` Teil weglassen |
| `ruecken` | `[n, x, y, neu x, neu y]` Teil versetzen |
| `dazu` | `[n, x, y, {…}]` Teil hinzufügen, das vierte Feld wie in karte.py |
| `saum` | `[von x, bis x, y]` Halme und Steine vor einer geraden Unterkante |
| `sperren` | `[x, y]` Feld, auf dem etwas steht und das man nicht mehr betreten kann. Darf keinen Weg und keine Aufgabe abschneiden |
| `lichten` | `[x, y]` Feld mit Figur, Fund oder Aufgabe, vor dem Bäume, Büsche und Säulen wegbleiben. `tools/sichttest.py` nennt solche Felder |
| `betretbar` | `[x0, y0, x1, y1]` Felder, die erst nach einem Rätsel oder Sprung betreten werden |
| `vorlage` | überschreibt Felder der Vorlage aus der Werkstatt |
| `staende.vorlagen` | je Schalterstand eine Vorlage (Drehscheibe). Gespeichert werden nur die Felder, die anders aussehen |
| `guete` | Güte des Bilds, sonst 82 |

## Angaben für Bewegliches

| Feld | Bedeutung |
|---|---|
| `regeln` | für alle Teile eines Namens auf dieser Karte: `{"wolkenschaf": {"wenn": ""}}` |
| `dinge` | einzelne bewegliche Teile: `bild`, `x`, `y`, dazu die Felder unten |
| `extras` | Bilder für die Aufgabendinge der Karte (`k.extras`), nach Namen. Es gilt die erste Fassung, deren Bedingung stimmt. `[]` heißt: steckt schon im Bild. Fehlt der Name, bleibt das alte Bild |

Felder darin: `f` Größe, `spiegel`, `schatten` (0 oder 1), `dx` und `dy` Verschiebung in Punkten, `wenn` Bedingung, `regt` Bewegung.

- **Bedingung:** `lach1` Merker gesetzt, `!griff` nicht gesetzt, `q_horn=2` Merker hat diesen Wert, `@spiegel` Frage aus `BILDKARTE.frage`. Mit `&` verbunden müssen alle gelten.
- **Bewegung:** `schaf`, `schnur`, `fahnen`, `pendel`. Eine neue kommt in `BILDKARTE.regt`.

Was nicht in Angaben passt, steht im dritten Wert von `BILDKARTE.karte`: `boden(X, k)` malt in den fertigen Boden (Kreidestriche am Zungengrat), `innen: true` heißt, dass das Licht schon im Bild ist und weder Nacht noch Dunkelheit darüber kommt (Leisenarchiv).

## Regeln

- **Nichts doppelt malen.** Was vor einer Figur steht, schneidet das Spiel mit einer Schablone aus dem fertigen Bild. Darum passt es immer genau.
- **Was sich im Spiel ändert, darf nicht im Bild stecken.** Rollende Felsen, Spiegel, Lachgesichter, Griff und Kurbel sind einzelne Dinge.
- **Was im Weg steht, sperrt.** Lieber ein Teil an den Rand rücken als ein Feld sperren.
- **Beete, Sprungstellen und Aufgabenfelder bleiben frei.**
- Fenster und Lampen stehen in der Tabelle `LICHT` im Werkzeug, nach Bildnamen.

## Zeiten

Eine Karte baut in unter 0,1 Sekunden (Grenze 1,2), ein Bild in iPad-Größe in rund 2 ms (Grenze 12). `LB` misst beides.
