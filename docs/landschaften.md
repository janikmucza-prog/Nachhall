# Gemalte Landschaften

Eine gemalte Landschaft tauscht nur das Aussehen: Bäume, Boden, Häuser, kleine Dinge, hohes Gras, Kampfplatz. Raster, Wege, Türen, Figuren, Funde und Geschichte bleiben, wie sie sind. So gemalt sind Grünwirr, die Startwelt als Dschungel, die Splitterküste und das Nebelmoor. Karten, die als ein einziges fertiges Bild gemalt sind (Stufenland, Leisenarchiv), stehen in `docs/bildkarten.md`.

| Datei | Inhalt |
|---|---|
| `js/08t_land.js` | Laden, Entscheidung je Karte, Hüllen um die Zeichenfunktionen, Licht, Blende |
| `js/08t_land_boden.js` | Boden aus Kacheln, Ufer, Wasser, Stege, Absätze, hohes Gras, Kampfplatz |
| `js/08t_land_<name>.js` | je Landschaft nur Daten und das Verzeichnis der Bögen |
| `grafik/land/<name>/teile.webp`, `boden.webp` | die Bilder, verlustfrei gepackt |
| `tools/landbogen.py` | packt die Bilder aus der Werkstatt und schreibt das Verzeichnis |
| Abschnitt `LD` in `tools/schnelltest.py` | Prüfung für alle Landschaften |

In `index.html` stehen die drei Sorten in dieser Reihenfolge als letzte vor `09_update.js`, weil sie alles andere umhüllen.

## Eine neue Landschaft einbauen

1. **Vorlage ansehen.** Die Werkstatt liegt nicht im Spiel. Sie hat `baukasten/<land>/plan.json` (`dateien`: Name und Datei) und je Ordner `liste.json` (`licht`: Fenster als `[x, y, halbe Breite]`). Ordner `roh/` und `gross/` braucht niemand.
2. **Daten anlegen.** `js/08t_land_gruenwirr.js` als `js/08t_land_<land>.js` kopieren, Namen in `LANDBILD.melde` ändern, Felder ausfüllen (Tabelle unten). Die beiden Zeilen `// BOGEN ANFANG` und `// BOGEN ENDE` müssen stehen bleiben, was dazwischen steht, schreibt das Werkzeug.
3. **Packen.** `python3 tools/landbogen.py <land> <ordner der werkstatt>`. Es nimmt nur Bilder auf, deren Name in der Datei vorkommt. Nach jeder Änderung an einem Bild noch einmal laufen lassen: Der Fingerabdruck `stand` hängt an der Adresse, nur so holen Handys nach einem Update den neuen Bogen.
4. **Einhängen.** Eine Zeile in `index.html` nach der letzten Landschaft.
5. **Prüfen.** `python3 tools/schnelltest.py LD`, `python3 tools/sichttest.py`, `node tools/kartentest.js`. Dann jede Karte ganz ansehen (`node tools/kartenbild.js`), Tag und Nacht, und am Handy.

## Die Felder

| Feld | Bedeutung |
|---|---|
| `karten` | Kennungen der Außenkarten. Innenräume, Park (`sg`) und Unterwasserkarten (`meerKarte`, Region Unterblau) werden auch dann nicht gemalt, wenn sie hier stehen |
| `kronen` | Karten ohne Grund: überall Stege, darunter ein Meer aus Wipfeln |
| `gras`, `weg`, `planken` | Bodenkacheln, nahtlos, beliebig groß. Pflicht |
| `gras2`, `platz` | zweite Wiese, die in Flecken durchwächst, und Pflaster für `:`. Fehlen sie, gelten `gras` und `weg` |
| `baum` | Bäume ohne Größe. Jeder braucht `_k`, `_m` und `_g`. Mehrfach genannt heißt öfter |
| `busch`, `hoch` | Busch auf `u`, Halme für das hohe Gras |
| `halme`, `steine` | am Wegrand |
| `blumen` | auf `*` |
| `streuen`, `streu` | Pflanzen auf freier Wiese und wie oft. Nie neben Figuren, Funden, Türen und Schildern |
| `fuss`, `ecke` | Bewuchs an Hauswand und Hausecken, damit Häuser nicht wie draufgesetzt aussehen. Vor der Tür bleibt es frei |
| `unterholz` | Gestrüpp vor der vordersten Baumreihe |
| `laub` | alte Laubhaufen (Namen in `STOFF`), die gemalte Blätter bekommen, der Umriss bleibt |
| `ding` | Name in `zubehoer()` und die Bilder dafür. Was fehlt, bleibt alt |
| `haus` | je Karte: Ziel der Tür, bei Häusern ohne Innenraum das Feld `'x,y'` der Tür, und das Bild |
| `tuer` | wo die Tür im Bild sitzt, wenn sie nicht in der Mitte ist. Das Haus wird so gestellt, dass sie genau über dem Türfeld steht |
| `licht` | eigene Lichter statt derer aus `liste.json`: `[x, y, halbe Breite, bunt, halbe Höhe]` |
| `riese`, `riesentuer` | das eine große Bild auf den Feldern `O`, und über welcher Spalte seine Tür sitzt |
| `wasser` | eigene Wasserfarben, fünf Töne von tief bis Schaum. Fehlt das Feld, gilt das Wasser von Grünwirr |
| `schatten` | wie viel Rot, Grün und Blau der Schatten unter Bäumen wegnimmt. Auf Sand weich und warm, auf Gras kräftig und kühl |
| `kampf` | Farben für Luft und Licht auf dem Kampfplatz, Namen siehe `LANDBILD.kampf` in `js/08t_land_boden.js`. Zu sehen nur, bis der gemalte Kampfplatz da ist |
| `steg` | je Karte: Zeichen, die auf Stegen stehen. Darunter laufen die Bretter weiter, und die Häuser der Karte stehen auf Pfählen im Wasser |
| `stellen` | je Karte: einzelne Dinge an festen Stellen, `[Bild, Mitte x, Fuß y, 'g' gespiegelt, 'f' flach auf dem Wasser]` in Punkten |
| `ersatz` | je Karte: altes Aufgaben- oder Schmuckding (Name in `EXTRA_BILD`) und das neue Bild, `null` lässt es weg |
| `sicht` | Felder, vor denen die Bäume niedriger wachsen, wie `FREIE_SICHT` in `js/08n_sicht.js` |

## Regeln

- **Nie umspringen.** `k.gemalt` wird beim Betreten festgelegt. Sind die Bilder noch unterwegs, bleibt die Blende zu, höchstens so lange, wie `LAND_WARTEN` erlaubt. Danach gilt bis zum nächsten Betreten die alte Zeichnung. Geladen wird schon hinter dem Startbild und sobald eine Tür in die Landschaft führt.
- **Die alte Kette bleibt.** `kartenTeile` läuft wie immer und fragt `baumDing`, `busch`, `zubehoer`, `hausBild` und `bodenBild`. Dort kommen andere Bilder heraus. Darum gelten freie Sicht (`js/08n_sicht.js`), Bäume, die Häusern weichen, und besondere Orte (Stamm, Boote, Beete) weiter.
- **Der alte Boden wird nicht gemalt**, der neue kommt direkt aus `bodenBild`. Seine Ränder schwingen nach derselben Formel, darum liegen Stege und Boote richtig.
- **Eine Seite Licht.** Am Tag sind Scheiben matt. Das helle Bild liegt daneben und kommt nachts über die Dunkelheit, was davor steht, deckt es zu.
- **Keine zwei gleichen Karten.** Jeder Zufall kommt aus `LANDBILD.zahl`, der die Kennung der Karte mitrechnet.
- **Nichts Neues darf etwas verdecken.** Neue Dinge in `teile.dinge` brauchen `y` (Fußpunkt, danach wird sortiert). Höher als ein Feld nur, wo dahinter niemand steht. `tools/sichttest.py` misst nach.
- Hohes Gras, Weg und Wasser müssen auf den ersten Blick verschieden sein.

## Zeiten

Eine Karte baut in 0,02 bis 0,4 Sekunden (Grenze 1,2), ein Bild in iPad-Größe unter 6 ms (Grenze 12). `LD` misst beides für jede Karte. Teuer ist nur, was je Bildpunkt rechnet: `grundriss`, `bodenFarben` und `wasser`. Neues lieber als Stempel in die Auflage.

## Fallen

- `python3 -m http.server` oder eine Webseite geht immer. Bei `file://` darf Chrome die Bilder nur mit `--allow-file-access-from-files` lesen, sonst gilt die alte Zeichnung.
- Prüfungen, die gleich nach dem Laden Karten ansehen, rufen vorher `LANDBILD.bereit()`.
- Karten mit Wasserfall, Schluchten oder eigenem Boden (`SEITENWEG`) malen ihren Teil in den fertigen Boden. Nach dem Einbau dort zuerst hinsehen.
- Küste und Moor färben fertige Bilder nachträglich um und tauschen Häuser aus. Alles aus einem Bogen steht in `FERTIG` (`js/08t_land.js`) und behält seine Farben. Selbst gebaute Leinwände, die an `kartenTeile` gehen, mit `LANDBILD.fertig(c)` anmelden.
- Probestücke außerhalb von `KARTEN` (die treibende Wiese in `js/08k_wege_wald_stufen.js`) nennen mit `wieKarte` die Karte, nach der sie aussehen sollen.
- Reicht Meer bis an den Kartenrand, wächst draußen kein Wald, das Meer geht weiter.
- Länder mit eigenen Bäumen (`LAND`, `BIO`) bekommen nur das Bild getauscht. Ob Randstreifen und Wetter dazu passen, zeigt erst das Bild.

## Unterblau

Unter Wasser zeichnet `js/08q_unterblau.js` die Karten, nicht `kartenTeile`. Darum hängt sich das gemalte Unterblau dort ein: Ist `UBMAL.gemalt` gesetzt, kommen Korallen, Tang, Seegras und Boden aus dem Bogen.

- `js/08t_land_unterblau_malen.js` (`UBGEMALT`): die Technik. Boden aus Kacheln mit Riffkante, Wuchs nach Farbfamilien, Seegras, Kampfplätze. `praege` legt gemalte Oberfläche auf Karten, deren Boden eine eigene Form hat (Schummergraben, Atemgrund).
- `js/08t_land_unterblau.js`: Angaben je Karte (`G.nimm`), oben in der Datei erklärt, und der Bogen. Der Packer nimmt nur Namen, die hier stehen, auch die der Stadt.
- `js/08t_land_unterblau_stadt.js`: Mittendrin. Häuser und Dinge in der Reihenfolge, in der die alte Stadt sie hinstellt, dazu Spuren der Bewohner und gesperrte Felder.
- Gezeichnet bleiben: Orgelpfeifen, Dampfer Zugabe, Webstuhl, Kettenglieder und Leute. Dafür gab es keine passenden Vorlagen.
