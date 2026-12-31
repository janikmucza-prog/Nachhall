# Hallen, Zeichen und Wegkünste

Karten: `js/05e_hallen.js`. Rätsel, Hüter, Wegkünste und Rat: `js/08g_hallen.js`. Listen `ZEICHEN` und `WEGKUENSTE`: `js/06b_menue.js`. Granitas und Resas Hallen: Karten in `js/05a_biotope.js`, Bilder und Rätsel in `js/08j_alte_raeume.js`, Kampf und Zeichen in `js/08e_biotope.js`. Die fünf jüngeren Hallen haben je zwei eigene Dateien: `js/05f_halle_<land>.js` (Karten) und `js/08j_halle_<land>.js` (Rätsel, Hüter, Zeichen) mit `heide`, `frost`, `kueste`, `sand` und `asche`. Vera Gessens Fundbüro steht in `js/05e_hallen.js` und `js/08g_hallen.js`, die Rathäuser in `js/05e_rathaus.js` und `js/08i_rathaus.js`.

**Regel: genau eine Halle je Biotop.** Neue Biotope bringen ihre eigene mit, siehe `docs/biotop_bauen.md`.

| Biotop | Halle | Hüter | Rätsel | Level | Zeichen | Wegkunst |
|---|---|---|---|---|---|---|
| Grünwirr | Blätterdach | Imme | Kinderreim | 9 bis 11 | Wimmelzeichen | Schneise |
| Nebelmoor | Stelzenried | Grautvornix | Kerzen mit Nachbarn | ab 18 | Kerzenzeichen | Leuchten |
| Stufenland | Gipfeldorf | Granita | Trittsteine: nur die mit Hufspur halten | 23 bis 26 | Standzeichen | Windritt |
| Tieflicht | Pilzgarten | Resa Nanz | Trommelpilze werfen, Hornpilze wechseln die Tonlage | 29 bis 32 | Echozeichen | Ruf |
| Goldheide | Großwinden | Wieke Flaute | Drehmühle: Kammern drehen, bis der Weg offen ist | ab 16 | Böenzeichen | keine |
| Frostkamm | Hohenfrost | Kantor Zapf | die gefrorene Orgel zum Klingen bringen | ab 30 | Reifzeichen | keine |
| Splitterküste | Wrack der Möwe Sieben vor Fundhafen, mit dem Segelboot am Steg | Lotte Lenz | Pumpen und Pegel im schiefen Schiff | ab 38 | Wellenzeichen | keine |
| Flimmersand | Tausendtor | Spieglinde | Falsche Türen | ab 39 | Trugzeichen | keine |
| Aschenland | Hammerglut | Fay Erabend | Schichtwechsel: Weichen, Lore und Schlacke | ab 48 | Glutzeichen | keine |
| Unterblau | Mittendrin | Marianne Graben | Dreizehn Schritte Luft: Strudelmuscheln drehen, bis die Glocken voll sind | ab 44 | Perlzeichen | keine |

Das Perlzeichen kam nach dem Finale dazu und trägt `spaet: true`: Der Rat der Hüter, Säusels Halle und das Ziel „Alle Zeichen“ zählen es nicht mit. Ein fertiger Stand bleibt fertig.

## Meister

Sie lehren eine Wegkunst, vergeben aber kein Zeichen.

| Ort | Meister | Rätsel | Level | Wegkunst | Neuer Ort |
|---|---|---|---|---|---|
| Wurzelheim, Ringstube | Berta Baumstark | Steine auf Platten schieben | ab 12 | Wuchtstoß | Brockenkammer |
| Lianenfurt, Werkstatt | Rohrbert | Rohre drehen | ab 14 | Schwimmritt | Quellsee |
| Fundhafen, Veras Halle | Vera Gessen | Fundsachen nach Rätseln zuordnen | ab 37 | Tauchgang | Nasse Gasse |
| Die Stille, wenn alle Zeichen da sind | Säusel | 15 Sekunden nichts drücken | ab 41 | Kletterzug | Dach der Welt |

## Regeln

- **Leute vor dem Hüter.** In jeder Halle stehen drei oder vier Trainer, in den Werkstätten von Berta und Rohrbert zwei. Sie stehen auf den Karten selbst (`figuren` mit `sicht` und `kampf`), nie auf einem Feld, das ein Rätsel braucht: kein Landeplatz eines Trommelpilzes, kein Weg eines Steins, kein Ende einer Rutsche. Sie trennen auch kein Feld vom Rest seiner Fläche, sonst sitzt ein alter Spielstand dahinter fest. `MB` prüft das. Namen sind kurz, höchstens zwölf Zeichen, meist nur der Vorname. Jeder hat ein eigenes Aussehen in `LOOK`, eigene Sätze davor und danach und zwei Sätze für die Revanche in `TRAINER` (`js/08l_revanche.js`, der Test `RE` verlangt sie).
- **`ruht: '<Flagge des Hüters>'`** an einer Figur heißt: Hat man das Zeichen schon, springt sie einen nicht mehr an, kämpft aber, wenn man sie anspricht (`js/08l_leute.js`). Wer später Leute in eine alte Halle stellt, gibt ihnen das mit. Steht ein alter Spielstand genau auf ihrem Platz, rückt man ein Feld zur Seite.
- Zeichen stehen mit Namen in `SP.zeichen`. Eine Wegkunst gilt, sobald ihr Zeichen dabei ist oder ihr Meister sie gelehrt hat (`kunstDa`). `STIMMEN` sind die acht Leute, die je eine Zeile des Liedes kennen, `ZEICHEN` die Hallen. Stände bis Fassung 21 können noch ein Fundzeichen tragen. Es wird beim Laden aussortiert (`KEIN_ZEICHEN`), der Tauchgang bleibt gelernt.
- Die neuen Hallen wachsen mit: `hallenStufe(basis)` nimmt den Schnitt der drei stärksten Kreaturen minus eins, höchstens 36 über der Grundstufe.
- Stärke, gemessen mit Teams von den Wegen des Landes (vier bis sechs Wesen auf Landeslevel, stärkste passende Attacke, ein paar Heilmittel, kein Wechsel aus Taktik): Imme 71, Grautvornix 98, Granita 88, Resa 77, Wieke 83, Zapf 81, Lotte 76, Spieglinde 82, Fay 76, Marianne 45 bis 76 (je nach Team, ab Level 42 bis 44) von 100 Kämpfen gewonnen. Wer Typen abpasst und wechselt, gewinnt 90 und mehr, außer bei Imme (78). Ziel für neue Hüter: 55 bis 80 bei der ersten Spielweise.
- Wuchtstoß gilt überall außer auf Karten, in denen Felsen ein Rätsel sind (`WUCHT_NICHT`). Weggerollte Felsen merkt sich `SP.felsen`.
- Schwimmritt gilt auf den Karten in `RITT` (dort stehen auch die Fische) und in `SCHWIMMT` (ohne Fische). Karten mit einem Rätsel im Wasser stehen zusätzlich in `RITT_ZU` und öffnen erst, wenn man es einmal ohne Schwimmen geschafft hat. Mehr dazu in `biotop_bauen.md`.
- `wasserTore` sind Ausgänge, die nur schwimmend zu erreichen sind.
- An jedem neuen Ort außer dem Dach der Welt wartet eine Kreatur mit seltenem Glanz (`glanz` in der Karte).
- Vier Hüter (Imme, Grautvornix, Granita, Resa Nanz) und die vier Meister kennen je eine Zeile des alten Liedes. Alle acht zusammen ergeben es.

## Rat der Hüter

Auf dem Dach der Welt, vier Kämpfe zu zweit (`RAT`), dazwischen wird das Team geheilt. Die Hüter der fünf jüngeren Hallen sitzen mit am Feuer, sobald man ihr Zeichen hat (`ratText`), kämpfen aber nicht mit. Der Fortschritt bleibt nach einer Niederlage (`rat_n`). Danach gehört dir der freie Platz (`rat`), und das Feuer bietet freundschaftliche Runden an.

## Feuerrunde

Das Turnier am selben Feuer, sobald `rat` und `ende` gesetzt sind. Fünf Kämpfe hintereinander, dazwischen heilt nur der eigene Beutel: drei Hüter (jedes Mal andere als zuletzt), dann Ilva oder Säusel im Wechsel (zuerst, wer am Leuchtfeuer nur zugesehen hat), zuletzt Bo. Wer verliert oder aufhört, bekommt Team und Beutel zurück, wie sie vor der Runde waren, und fängt vorn an.

| Datei | Was darin steht |
|---|---|
| `js/08w_feuer.js` | `FEUER`: Stand, Stärke, Aufstellung, Ablauf |
| `js/08w_feuer_leute.js` | wer kommt, alle Sätze, Lohn, Bo am Feuer, Bos Vater, das Ziel im Tagebuch |
| `js/08w_feuerbuch.js` | Feuerbuch und Ratsglut |

- **Stand** in `SP.feuer`: `n` Siege, `tag` letzter Sieg (Spieltag der Revanchen), `buch` Einträge mit Datum und Team (höchstens 60, der erste bleibt), `davor`, `glut`. Gewinnen kann man einmal je Spieltag, versuchen beliebig oft.
- **Stärke** in `FEUER.STAERKE`: Abstand zum Level des eigenen Teams, mindestens Level 44. Je Sieg kommt etwas dazu, höchstens drei Level. Ausgemessen mit gelosten Teams, die nie tauschen und immer den stärksten Schlag nehmen: erste Runde etwa jedes zweite Mal, nach zwanzig Siegen jedes sechste bis achte.
- **Gäste** (`FEUER.LEUTE.gaeste`): In der zweiten Runde sicher, danach etwa jedes dritte Mal drängelt sich jemand vor den dritten Hüter. Nur Leute, bei denen man schon war. Ein neuer Gast ist ein Eintrag: `id, wenn, wer, name, look, team, vor, nach, sieg`.
- **Lohn**: beim ersten Sieg Feuerbuch, Ratsglut (heilt einmal am Tag das Team, nur nicht in der Runde), 5 Goldsiegel und 10000 Marken. Danach je Sieg ein Stein zum Entwickeln, 3 Goldsiegel, 2 Starke Sude und Marken.
- **Bo** (`feuer_bo`) sitzt am Feuer, solange die Runde heute offen ist, sonst ist er daheim. Wartet er dort noch auf ein Gespräch (`bo_regal` ohne `bo_heim`), gibt es so lange keine Runde. Nach dem ersten Sieg hat sein Vater etwas zu sagen (`feuer_papa`).

Geprüft mit `FE` in `tools/schnelltest.py`.

## Test

`python3 tools/schnelltest.py H J` löst alle Rätsel mit echten Tastendrücken und benutzt jede Wegkunst.
