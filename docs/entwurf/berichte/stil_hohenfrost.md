**Hohenfrost und Daunendorf sind fertig gestaltet.**

- Geänderte Projektdatei: nur `/home/user/Nachhall/js/08h_stil_frost.js` (118 KB). Kein git.
- Der letzte Lauf der Stadt zeigte keine Seitenfehler.
- Die Seitenfehler davor kamen aus halbfertigen Dateien anderer Helfer: `08j_halle_kueste.js` und `08j_halle_asche.js`.
- Die Stadt ist nur als Probekarte geprüft. Echte Frostkarten gibt es noch nicht, `js/05e_frost.js` enthält bisher nur den Dateikopf.

## Bauformen Hohenfrost
| Form | Aussehen |
|---|---|
| Kuppel | Schneekuppel mit rundem Holztor, breit als Traube aus mehreren Kuppeln |
| Lang | Blockhaus unter dickem Schneebuckel |
| Turm | bunter Putzturm mit gedrehter Zwiebel und Anbau |
| Ofen | Kachelofen mit Feuerloch und Schornstein |
| Fass | liegendes Badefass mit Kupferrohr, meist mit Zuber |
| Stapel | schief gestapelte Holzstuben |
| Stab | Stabkirche mit gestaffelten Schneedächern |

Dazu kommen drei Sonderformen:
- `rast`: großes Langhaus mit zwei Schornsteinen
- `kram`: kupferner Samowar
- `halle`: Eispalast

**Auswahl** nach Breite b und Blockhöhe h (alle Reihen samt Türreihe). seed = (linke Spalte × 5 + Türzeile × 3) % 12.

| h | b bis 5 | b ab 6 |
|---|---|---|
| bis 3 | seed%3: Kuppel, Ofen, Fass | seed%3: Lang, Kuppel, Fass |
| 4 | seed%5: Ofen, Stapel, Fass, Turm, Kuppel | seed%6: Lang, Fass, Turm, Ofen, Kuppel, Stapel |
| ab 5 | seed%4: Turm, Ofen, Stab, Stapel | seed%6: Stab, Turm, Stapel, Ofen, Fass, Lang |

## Bauformen Daunendorf
- **Formen:** Bommelmütze, Kissenstapel, Schneekuppel mit Schal, Teekanne in Strickhaube, Haus unter Steppdecke.
- **Sonderformen:** Das Rasthaus ist ein Bett, der Krämer eine Teekanne. `halle` nimmt die Stadtform.
- **Auswahl b bis 5** (seed%5): Mütze, Kissen, Schal, Kanne, Decke.
- **Auswahl b ab 6** (seed%5): Decke, Schal, Mütze, Kissen, Kanne.

## Boden, Bewuchs, Möbel
- **Boden:** In einem Zug über die ganze Karte gemalt, ohne Kachelränder.
  - Weicher Schnee, Trampelpfade mit Fußspuren, krumme Holzbohlen; kein Pflaster.
  - Bohlen legen sich als Ring um Eisbahn und Quellen.
  - `L` ist eine geschwungene Schneekante mit Zapfen. Eine Lücke aus `=` oder `:` darin wird von selbst zur Holztreppe.
- **Wasser und Eis:** Dampfende türkise Quellen in der Stadt, Eissee mit Schollen im Dorf, eigene weiche Eisbahn. Das Eis in Innenräumen bleibt wie bisher.
- **Bewuchs:** Schneetannen, Wattebäume, runde Eisfelsen und Wehen. Nachbarn sind nie gleich, sie stehen versetzt und mit Lücken, also keine Säulen am Rand.
- **Möbel:** Alle acht haben eine eigene Frostform, zum Beispiel gefrorener Brunnen, Eiskugellaternen und Eisbär-Denkmal. Sie gelten nur in `frost` und `froststadt`; in einer Probe mit Biotop Heide blieb dort alles unverändert.

## Tempo
- **Häuser:** meist 3 bis 30 ms, das erste einer Sitzung rund 50 bis 130 ms.
- **Stadt, erstes Bild:** etwa 1,6 s, gleich viel wie dieselbe Karte in Heide. Bei hoher Rechnerlast war es das Dreifache.
- **Laufendes Bild:** etwa 10 ms.

## Grundrisse
- **`/tmp/claude-0/s/377240241359/scratchpad/entwurf/hohenfrost.js`:** 54×46, 15 Häuser auf drei Terrassen.
  - oben der Palast, in der Mitte der Eisplatz mit Markt, unten Kuppeln und Badeviertel
  - Ausgänge oben links und unten Mitte
- **`/tmp/claude-0/s/377240241359/scratchpad/entwurf/hohenfrost_dorf.js`:** 38×31, 7 Häuser um den Eissee.

Alle Türen sind erreichbar. Zielnamen wie `haus_a` oder `bad_f` sind Platzhalter, ebenso `lianenfurt` an den Ausgängen. Die Anfänge `rasthaus`, `kraemer` und `halle` müssen bleiben, sie steuern die Hausform.

**Für den echten Einbau:**
- Wird ein Haus verschoben, ändert sich sein seed und damit die Form.
- Zwei Hausblöcke dürfen sich nicht berühren, sonst verschmelzen sie zu einem Haus.

## Bilder
Alle in `/tmp/claude-0/s/377240241359/scratchpad/entwurf/`:
- **Ganze Karten:** `/tmp/claude-0/s/377240241359/scratchpad/entwurf/hohenfrost.png` und `/tmp/claude-0/s/377240241359/scratchpad/entwurf/hohenfrost_dorf.png`
- **Ausschnitte in Spielgröße, zweifach:**
  - Stadt: `hohenfrost_platz.png`, `hohenfrost_markt.png`, `hohenfrost_palast.png`, `hohenfrost_quelle.png`, `hohenfrost_unten.png`, `hohenfrost_rand2.png`
  - Dorf: `hohenfrost_dorf_oben.png`, `hohenfrost_dorf_see.png`, `hohenfrost_dorf_unten.png`
- **Im laufenden Spiel mit Figur:** `spiel_s1.png` (Stadt), `spiel_s2.png` (Dorf)
- **Haustafeln:** `t4.png` (Stadt), `t5.png` (Dorf). Sie sind älter als die letzten kleinen Korrekturen an Tür, Rohr und Kanne.

## Nicht von mir, nur gemeldet
- `node tools/kartentest.js` meldet 6 Fehler. Die sichtbaren betreffen alle `halle_frost`: Figuren und ein Fund sind über das Eis nicht erreichbar.
- Die Engine zeichnet an Kartenausgängen einen schmalen braunen Balken (`05b_bilder.js`, um Zeile 1284). Im Schnee fällt er als gerade Linie auf.
- Spielfigur und Begleiter haben noch harte schwarze Umrisse und wirken neben den weichen Häusern kantig.

Aus dem Gedächtnis habe ich nichts verwendet.