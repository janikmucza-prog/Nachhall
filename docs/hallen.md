# Hallen, Zeichen und Wegkünste

Karten: `js/05e_hallen.js`. Rätsel, Hüter, Wegkünste und Rat: `js/08g_hallen.js`. Listen `ZEICHEN` und `WEGKUENSTE`: `js/06b_menue.js`.

| Nr. | Halle | Hüter | Rätsel | Level | Zeichen | Wegkunst | Neuer Ort |
|---|---|---|---|---|---|---|---|
| 1 | Blätterdach | Imme | Kinderreim | 9 bis 11 | Wimmelzeichen | Schneise | Verwachsener Pfad |
| 2 | Wurzelheim | Berta Baumstark | Steine auf Platten schieben | ab 12 | Wurzelzeichen | Wuchtstoß | Kammer hinter dem Brocken (Flussaue) |
| 3 | Lianenfurt | Rohrbert | Rohre drehen | ab 14 | Tropfenzeichen | Schwimmritt | Quellsee, Inseln in Teichen und Seen |
| 4 | Stelzenried | Grautvornix | Kerzen mit Nachbarn | ab 18 | Kerzenzeichen | Leuchten | Vergessener Stollen (Torfstich) |
| 5 | Gipfeldorf | Granita | keins, dafür der Weg dorthin | 23 bis 26 | Standzeichen | Windritt | jedes bekannte Rasthaus |
| 6 | Pilzgarten | Resa Nanz | keins, dafür der Weg dorthin | 29 bis 32 | Echozeichen | Ruf | Wispersaal (Kristallhalle), Vergrabenes auf 30 Karten |
| 7 | Fundhafen | Vera Gessen | Fundsachen nach Rätseln zuordnen | ab 37 | Fundzeichen | Tauchgang | Versunkene Gasse |
| 8 | Die Stille, nach dem Ende | Säusel | 15 Sekunden nichts drücken | ab 41 | Stillezeichen | Kletterzug | Dach der Welt |

## Regeln

- Zeichen stehen mit Namen in `SP.zeichen`. Eine Wegkunst gilt, sobald ihr Zeichen dabei ist, nicht nach Anzahl. Alte Spielstände laufen dadurch weiter.
- Die neuen Hallen wachsen mit: `hallenStufe(basis)` nimmt den Schnitt der drei stärksten Kreaturen minus eins, höchstens 36 über der Grundstufe.
- Wuchtstoß gilt überall außer auf Karten, in denen Felsen ein Rätsel sind (`WUCHT_NICHT`). Weggerollte Felsen merkt sich `SP.felsen`.
- Schwimmritt gilt nur auf den Karten in `RITT`. Dort stehen auch die Fische. Karten mit Wasserrätseln fehlen absichtlich.
- `wasserTore` sind Ausgänge, die nur schwimmend zu erreichen sind.
- An jedem neuen Ort außer dem Dach der Welt wartet eine Kreatur mit seltenem Glanz (`glanz` in der Karte).
- Jeder Hüter kennt eine Zeile des alten Liedes. Alle acht zusammen ergeben es, zu lesen im Menü unter Zeichen.

## Rat der Hüter

Auf dem Dach der Welt, vier Kämpfe zu zweit (`RAT`), dazwischen wird das Team geheilt. Der Fortschritt bleibt nach einer Niederlage (`rat_n`). Danach gehört dir der neunte Platz (`rat`), und das Feuer bietet freundschaftliche Runden an.

## Test

`python3 tools/schnelltest.py H J` löst alle Rätsel mit echten Tastendrücken und benutzt jede Wegkunst.
