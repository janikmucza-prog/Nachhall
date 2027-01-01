# Bildkarten

Eine Bildkarte ist eine Karte, die als ein fertiges Bild gemalt ist: die elf Karten des Stufenlands, das Leisenarchiv, die zwölf Karten des Tieflichts die neun der Goldheide, die zwölf des Frostkamms und die zwölf der Flimmersande. Wie bei jeder gemalten Landschaft (`docs/landschaften.md`) ändert sich nur das Aussehen. Raster, Türen, Figuren, Funde und Aufgaben bleiben. Fehlt ein Bild, gilt die alte Zeichnung.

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
| `ruecken` | `[n, x, y, neu x, neu y]` Teil versetzen. Bei Bäumen in einem Ort der Goldheide geht dahinter noch eine Größe, 1 ist unverändert |
| `dazu` | `[n, x, y, {…}]` Teil hinzufügen, das vierte Feld wie in karte.py |
| `saum` | `[von x, bis x, y]` Halme und Steine vor einer geraden Unterkante |
| `sperren` | `[x, y]` Feld, auf dem etwas steht und das man nicht mehr betreten kann. Darf keinen Weg und keine Aufgabe abschneiden |
| `lichten` | `[x, y]` Feld mit Figur, Fund oder Aufgabe, vor dem Bäume, Büsche und Säulen wegbleiben. `tools/sichttest.py` nennt solche Felder |
| `betretbar` | `[x0, y0, x1, y1]` Felder, die erst nach einem Rätsel oder Sprung betreten werden |
| `vorlage` | überschreibt Felder der Vorlage aus der Werkstatt |
| `staende.vorlagen` | je Schalterstand eine Vorlage (Drehscheibe). Gespeichert werden nur die Felder, die anders aussehen |
| `hoch` | Name des Teils, das als hohes Gras vor der Figur steht (Goldheide: `p_gerste\|halme`, `p_mohn\|halme`) |
| `vorrat` | Bilder, die eine ältere Datei selbst setzt, weil sie vom Spielstand abhängen: `{"schaedel": {"bild": "k_schaedel", "f": 0.8}}`, statt `f` auch `passt: [Breite, Höhe]`. Im Spiel holt `BILDKARTE.vorrat(k, name)` das Bild, ohne gemalte Karte kommt `null` |
| `masken` | Flächen, die das Spiel kennen muss, als Schablone in Viertelgröße: `["GLAS"]` für die Spiegelscherben der Glaswüste |
| `guete` | Güte des Bilds, sonst 82 |

## Angaben für Bewegliches

| Feld | Bedeutung |
|---|---|
| `regeln` | für alle Teile eines Namens auf dieser Karte: `{"wolkenschaf": {"wenn": ""}}` `davor` schiebt ein bewegtes Teil um so viele Punkte nach vorn |
| `wechsel` | Brücken, die erst später da sind: Merker und Felder, `{"frost_fr1": [[10, 21]]}`. Das Grundbild zeigt dort Wasser, die Brücke ist ein eigenes Stück |
| `dinge` | einzelne bewegliche Teile: `bild`, `x`, `y`, dazu die Felder unten |
| `extras` | Bilder für die Aufgabendinge der Karte (`k.extras`), nach Namen. Es gilt die erste Fassung, deren Bedingung stimmt. `[]` heißt: steckt schon im Bild. Fehlt der Name, bleibt das alte Bild |

Felder darin: `f` Größe, `spiegel`, `schatten` (0 oder 1), `dx` und `dy` Verschiebung in Punkten, `wenn` Bedingung, `regt` Bewegung.

- **Bedingung:** `lach1` Merker gesetzt, `!griff` nicht gesetzt, `q_horn=2` Merker hat diesen Wert, `@spiegel` Frage aus `BILDKARTE.frage`. Mit `&` verbunden müssen alle gelten.
- **Bewegung:** `schaf`, `schnur`, `fahnen`, `pendel`, `boot`, `drachen`, `wetterhahn`, `picken`, `windmuehle`, `radlinks`, `radrechts`, `brunnen`, `springbrunnen`, `uhrturm`, `sanduhr`. Eine neue kommt in `BILDKARTE.regt`.

Was nicht in Angaben passt, steht im dritten Wert von `BILDKARTE.karte`: `bewege(k, t, nr)` setzt in jedem Bild Dinge an ihren Ort (die springenden Scheuchen), `boden(X, k)` malt in den fertigen Boden (Kreidestriche am Zungengrat), `innen: true` heißt, dass das Licht schon im Bild ist und weder Nacht noch Dunkelheit darüber kommt (Leisenarchiv).

## Strohweiler und Großwinden

Häuser und Sachen heißen dort `stadt/NUMMER` und `haus/NUMMER`, die Nummern stehen in der Werkstatt unter `baukasten/heide/stadt`. Neu gemalte Bilder aus `baukasten/heide/haeuser` gehen vor. Alle stehen genau da, wo sie immer standen, darum meldet das Werkzeug bei ihnen keine begehbaren Felder. Die Bäume heißen wie sonst und lassen sich mit `ruecken` und `weg` verschieben. Zwei Angaben gibt es nur hier: `licht` nennt je Nummer die Fenster als `[x, y, halbe Breite, halbe Höhe, Art]` im Bild, `rauch` die Schornsteine in Punkten der Karte.

## Regeln

- **Nichts doppelt malen.** Was vor einer Figur steht, schneidet das Spiel mit einer Schablone aus dem fertigen Bild. Darum passt es immer genau.
- **Was sich im Spiel ändert, darf nicht im Bild stecken.** Rollende Felsen, Spiegel, Lachgesichter, Griff und Kurbel sind einzelne Dinge.
- **Was im Weg steht, sperrt.** Lieber ein Teil an den Rand rücken als ein Feld sperren.
- **Beete, Sprungstellen und Aufgabenfelder bleiben frei.**
- Fenster und Lampen stehen in der Tabelle `LICHT` im Werkzeug, nach Bildnamen. Häuser der Orte stehen in der Angabe `licht`: Nummer und Liste aus x, y, halbe Breite, halbe Höhe, Art. Art 0 ist eine Scheibe, 1 eine Lampe in ihrer Farbe, 2 Feuer, 3 eine dunkle Öffnung ohne Glas.

## Zeiten

Eine Karte baut in unter 0,1 Sekunden (Grenze 1,2), ein Bild in iPad-Größe in rund 2 ms (Grenze 12). `LB` misst beides.

## Wenn die alte Karte noch mitredet

Im Frostkamm legen ältere Dateien Lebendiges auf die Karte: Lawine, Karren, Fluss, Fragen im Eis. Solche Karten bekommen am Schluss `kette: true`. Dann läuft die alte Zeichenkette mit, gemalt wird aber nur das fertige Bild (`FERTIGMALER` in `js/05b_bilder.js`).

- `dazu(k, t)` hängt Dinge an, die vom Spielstand abhängen (im Frostkamm `FROSTDINGE` am Ende von `js/08i_frost.js`).
- `finster(licht, k)` sagt, welche Fenster noch dunkel bleiben.

In den Flimmersanden ist es genauso, dort heißt die Stelle `SANDDINGE` (Ende von `js/08i_sand.js`). Oasen, Schädel, Spiegelbilder, Treibgut, Sanduhren und Sandhaufen kommen aus dem `vorrat`, weil sie verschwinden, sich umdrehen oder rieseln. Der Strudel im Treibsand ist ein runder Ausschnitt des fertigen Bodens, der sich dreht. Das Glas der großen Sanduhr in Tausendtor malt `SANDUHRTURM` aus `js/08h_stil_sand.js`, weil es die Stunde zeigt.

## Aschenland

Diese zwölf Karten kommen als ganze Bilder, nicht als Einzelteile. Darum packt sie ein eigenes Werkzeug: `python3 tools/aschebogen.py BILDER [--probe ORDNER] [karte …]`. BILDER ist der Ordner `werkstatt/baukasten/asche` des Zeichen-Zweigs.

- Was vor einer Figur steht, sagt der Umriss des alten Dings. Das Werkzeug zieht ihn am neuen Bild nach. Mit `--probe` ist es rosa eingefärbt, Lava blau, eigene Dinge grün, Fenster türkis.
- Aufgabendinge und ihre Fassungen stehen in `DINGE` im Werkzeug. Was der Zeichner schon ins Bild gemalt hat, steht in `IM_BILD`.
- `js/08t_land_asche.js` meldet die Karten an und enthält, was sich bewegt oder vom Spielstand abhängt. `js/08t_land_asche_bogen.js` schreibt das Werkzeug.
- `kalt(k)`: Solange das stimmt, gilt `<karte>_kalt.webp`. So werden die Krater bunt, sobald Phönax brennt.
- `strom`: Schablonen für Lava. Dort schwankt der Boden, und nachts bleibt es hell.
- Säulen, Trittsteine, Dampf, Strahlen und Flammen malt weiter `js/08i_asche.js`.

`LB` prüft diese Karten mit, `AS` prüft den Wechsel kalt und warm, Lava, Häuser am Abend, Spiegel und Schalen.

## Park

Der Wartplatz und die neun Zonen kommen ebenfalls als ganze Bilder: `python3 tools/parkbogen.py BILDER [--probe ORDNER] [karte …]`. BILDER ist der Ordner `werkstatt/baukasten/park` des Zeichen-Zweigs. Ohne Kartennamen packt es alle zehn, das dauert eine knappe Minute.

- `js/08t_land_park.js` meldet die Karten an, `js/08t_land_park_bogen.js` schreibt das Werkzeug.
- Den Wartplatz gibt es zweimal: alle Ländertore zu und alle offen (`sg_platz_offen.webp`, Angabe `zweit`). Je offenem Tor blendet `boden` eine weiche Fläche aus dem offenen Bild ein (`tor_<zone>` im Vorrat). Schablonen und Lampen, die nur zu einem Zustand gehören, tragen am Ende `[zone, 0 zu oder 1 offen]`.
- Laub auf Wiese lässt sich an der Farbe nicht trennen. Findet das Nachziehen zu wenig, gilt der alte Umriss.
- Höhlen, Ohr, Ansitz, Kahn und die neun Fundstücke liegen als Einzelstücke im Vorrat. Korn, Fährten, Wellen, Schatten, Ringe und Gluten malen weiter die Dateien `js/08p_*.js`.

`LB` prüft diese Karten mit, `PG` prüft Tore, Einzelstücke und Bewegliches.
