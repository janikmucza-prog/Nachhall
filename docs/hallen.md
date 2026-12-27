# Hallen, Zeichen und Wegkünste

Karten: `js/05e_hallen.js`. Rätsel, Hüter, Wegkünste und Rat: `js/08g_hallen.js`. Listen `ZEICHEN` und `WEGKUENSTE`: `js/06b_menue.js`. Granitas und Resas Hallen: Karten in `js/05a_biotope.js`, Bilder und Rätsel in `js/08j_alte_raeume.js`, Kampf und Zeichen in `js/08e_biotope.js`.

**Regel: genau eine Halle je Biotop.** Neue Biotope bringen ihre eigene mit, siehe `docs/biotop_bauen.md`.

| Biotop | Halle | Hüter | Rätsel | Level | Zeichen | Wegkunst |
|---|---|---|---|---|---|---|
| Grünwirr | Blätterdach | Imme | Kinderreim | 9 bis 11 | Wimmelzeichen | Schneise |
| Nebelmoor | Stelzenried | Grautvornix | Kerzen mit Nachbarn | ab 18 | Kerzenzeichen | Leuchten |
| Stufenland | Gipfeldorf | Granita | Trittsteine: nur die mit Hufspur halten | 23 bis 26 | Standzeichen | Windritt |
| Tieflicht | Pilzgarten | Resa Nanz | Trommelpilze werfen, Hornpilze wechseln die Tonlage | 29 bis 32 | Echozeichen | Ruf |
| Splitterküste | Fundhafen | Vera Gessen | Fundsachen nach Rätseln zuordnen | ab 37 | Fundzeichen | Tauchgang |

## Meister

Sie lehren eine Wegkunst, vergeben aber kein Zeichen.

| Ort | Meister | Rätsel | Level | Wegkunst | Neuer Ort |
|---|---|---|---|---|---|
| Wurzelheim, Ringstube | Berta Baumstark | Steine auf Platten schieben | ab 12 | Wuchtstoß | Kammer hinter dem Brocken |
| Lianenfurt, Werkstatt | Rohrbert | Rohre drehen | ab 14 | Schwimmritt | Quellsee |
| Die Stille, wenn alle Zeichen da sind | Säusel | 15 Sekunden nichts drücken | ab 41 | Kletterzug | Dach der Welt |

## Regeln

- Zeichen stehen mit Namen in `SP.zeichen`. Eine Wegkunst gilt, sobald ihr Zeichen dabei ist oder ihr Meister sie gelehrt hat (`kunstDa`). `STIMMEN` sind die acht Leute, die je eine Zeile des Liedes kennen, `ZEICHEN` die Hallen.
- Die neuen Hallen wachsen mit: `hallenStufe(basis)` nimmt den Schnitt der drei stärksten Kreaturen minus eins, höchstens 36 über der Grundstufe.
- Wuchtstoß gilt überall außer auf Karten, in denen Felsen ein Rätsel sind (`WUCHT_NICHT`). Weggerollte Felsen merkt sich `SP.felsen`.
- Schwimmritt gilt nur auf den Karten in `RITT`. Dort stehen auch die Fische. Karten mit Wasserrätseln fehlen absichtlich.
- `wasserTore` sind Ausgänge, die nur schwimmend zu erreichen sind.
- An jedem neuen Ort außer dem Dach der Welt wartet eine Kreatur mit seltenem Glanz (`glanz` in der Karte).
- Die fünf Hüter und drei Meister kennen je eine Zeile des alten Liedes. Alle acht zusammen ergeben es.

## Rat der Hüter

Auf dem Dach der Welt, vier Kämpfe zu zweit (`RAT`), dazwischen wird das Team geheilt. Der Fortschritt bleibt nach einer Niederlage (`rat_n`). Danach gehört dir der freie Platz (`rat`), und das Feuer bietet freundschaftliche Runden an.

## Test

`python3 tools/schnelltest.py H J` löst alle Rätsel mit echten Tastendrücken und benutzt jede Wegkunst.
