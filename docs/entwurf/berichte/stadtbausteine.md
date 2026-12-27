**js/08h_stadt_bild.js ist fertig** (einzige geänderte Projektdatei, kein git). Im echten Spiel per Playwright geprüft: alle Bilder auf Übersichtstafeln und alle 11 Stile in 7x6, 9x7, 15x12 und 28x22. Dazu kamen eine Außenkarte in Heide, Frost und Sand bei Nacht sowie alle 11 Kampfbilder. Es gab keine Seitenfehler. `tools/kartentest.js` meldet 97 Karten in Ordnung. `tools/eistest.js` läuft, hatte aber noch keine Eiskarten zu prüfen.

## Dinge
**Aufruf**
- Zierde: `deko: [['marktbude', x, y, 2]]`. Das vierte Feld ist die Variante.
- Mit Ereignis: `{ extra: 'marktbude:2', event: '...' }`.
- Direkt: `stadtBild(name, variante, phase)`.

**Lage**
- x, y ist das mittlere Fußfeld, bei gerader Breite das linke der beiden mittleren.
- Liegen dort genau so viele feste Felder nebeneinander, wie das Ding breit ist, rückt das Bild von selbst mittig darüber.
- deko sperrt nichts: Die Felder darunter muss die Karte selbst fest machen.
- In Innenräumen wird unter diesen Dingen Boden statt Regal gemalt, auch bei den alten Stilen.

| Name | Breite | Varianten (ab 0) |
|---|---|---|
| springbrunnen* | 3 | Stein, Sandstein, Basalt, Eis |
| stadtlaterne (leuchtet nachts) | 1 | Eisen, zweiarmig, Messing, Patina |
| denkmal | 1 | drei Figuren oder Kreaturname, z. B. `'Zephyra'` |
| blumenkuebel | 1 | 4 |
| uhrturm (zeigt die Spielstunde, Fenster leuchten nachts) | 3 | rotes, blaues, grünes, dunkles Dach |
| marktbude | 2 | Obst (rot), Fisch (blau), Stoffe (grün), Krüge (gelb) |
| wegweiser | 1 | 2 |
| plakatwand | 1 | 3 |
| parkbank | 1 | grün, grau |
| handkarren | 1 | Pflanzen, Kisten, Kohle |
| brunnenschale* | 1 | 2 |
| fahnenmast* | 1 | 5 Farben |
| wasserrad* | 3 | keine |
| kran | 2 | keine |
| fass | 1 | eins, zwei, mit Wasser |
| tonkrug | 1 | eins, Gruppe, zerbrochen |
| teppichstand | 2 | 2 |
| holzstapel | 2 | normal, verschneit |
| wassertrog* | 2 | Holz, Stein |
| schneemann | 1 | 2 |
| ofenrohr* | 1 | Eisen, Messing |
| ambossblock | 1 | 2 |
| lore | 1 | leer, Kohle, Glut, Kristall, Gold |
| kaktusgruppe | 1 | 2 |
| mumiensaeule | 1 | 2 |
| riesenknochen | 4 | Gerippe, Schädel mit Knochen |
| windrad* (Flügel drehen sich, Fenster leuchten nachts) | 5 | rot, blau, Sandstein |
| heuballen | 1 | eckig, gestapelt, rund |
| vogelscheuche | 1 | 2 |
| glocke | 1 | Messing, Patina, Eisen |
| schmelzofen* | 2 | Ziegel, Basalt |
| eisskulptur | 1 | Kreaturname, sonst Winterra |
| globus | 1 | 2 |
| vitrine | 1 | Krone, Knochen, Kristall, Vase, Muschel, Zahnrad |
| rolltreppe* | 2 | keine |

\* bewegt sich. Weitere Einzelstücke, je 1 breit: `zier_topf` (2 Varianten), `zier_windspiel`*, `zier_kristall`, `zier_koralle`, `zier_palme`, `zier_feuerschale`*. Ein unbekannter Kreaturname gibt nur eine Konsolenwarnung und eine normale Figur.

## Innenraum-Stile
`stil:` 'kaufhaus', 'museum', 'werkstatt', 'rathaus', 'bad', 'bibliothek', 'halle_heide', 'halle_frost', 'halle_kueste', 'halle_sand', 'halle_asche'

- **Wände:** Zwei Wandreihen übereinander (`|` über `|`) ergeben eine hohe Wand, das wirkt in großen Räumen besser. Fenster und Wandschmuck verteilen sich selbst.
- `~` Wasser, in halle_asche Lava, jeweils bewegt und mit Beckenrand.
- `=` Steg oder Rost. Mit eingetragenem Tor wird daraus eine Treppe, ebenso `a`. Abwärts gilt, wenn die Zahl am Ende der Kartenkennung zum Ziel hin kleiner wird. Sonst `k.treppab: ['zielkarte']` setzen.
- `%` Eis malt `eisMalen` aus js/08h_land_bild_a.js, meine Räume vertragen sich damit.
- `^` Brocken je Stil: Zahnrad, Eisblock, Riff, Obelisk oder Spiegel, Basalt, Bücherstapel, Kugel, Pakete.
- `:` und `h` Bodenplatte, ab 3x2 mit großem Zeichen in der Mitte. `r` Teppich, `m` Matte.
- `k` Regal und `c` Tresen als zusammenhängende Reihe mit Waren je Stil. `p` Säule, `f` Zierstück je Stil. Die übrigen Möbelzeichen wie bisher.
- **Stimmung:** Funken, Schnee, Blasen, Goldstaub, Glut oder Dampf in den Hallen, im Bad und in der Bibliothek. Bei `dunkelheit` leuchten in halle_asche Lava und Feuerschalen.

Der **Kampfhintergrund** folgt in allen 11 Stilen von selbst aus Wand und Boden des Raums. **Lieder:** `musik: 'stadt'` und `musik: 'kaufhaus'`, je 64 Schritte.

## Tempo
- Erster Aufbau eines 28x22-Raums etwa 90 bis 145 ms, danach zwischengespeichert. `k.neu` malt Innenräume ganz neu, bei großen Rätselhallen gibt das je Änderung einen kurzen Ruck.
- Kampfbild einmalig etwa 90 bis 130 ms.
- Außenkarte 40x26 mit allen Dingen etwa 3,5 ms je Bild.

## Offen
- Die Lieder sind nur auf Format und Länge geprüft, nicht angehört.
- Im Schneeland bleiben bewegte Dinge ohne Schneehaube, und der Uhrturm bekommt ebenfalls keinen Schnee ab, weil sein Bild je Stunde wechselt.
- `innenton` wirkt in den neuen Stilen nicht, sie haben eigene Farben.
- Fremder Hinweis aus kartentest, nicht angefasst: Karte `rathaus` hat keine Tür und keine Treppe.

Prüfskripte und Bilder: /tmp/claude-0/s/377240241359/scratchpad/stadt. Beispiel: `node tafel.js raum 1 halle_frost:gross`, weitere Tafeln sind `ding`, `klein`, `kampf`, `draussen` und `spiel`.