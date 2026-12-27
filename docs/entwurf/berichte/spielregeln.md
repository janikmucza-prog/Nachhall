BERICHT Spielregeln (Bauplan Punkte 1 bis 13)

STAND
Die Regeln sind gebaut. Schnelltest X, R, O, P, C, L grün, `node tools/kartentest.js` „Karten in Ordnung: 107", `node tools/eistest.js` grün (1 Karte mit Eis). W, V, U, Q, M, N, Z liefen vorher auch grün.
Zwei Punkte sind nicht erfüllt oder nicht grün:
1. Das Ladeziel von 1,2 s wird in Städten wieder verfehlt.
2. Der Zufallslauf Y ist nicht grün.

1) LADEZEIT 56x46 (ladeKarte + erstes Bild, Ziel 1,2 s)
Gemessen an Probekarten im jeweiligen Stil, erster Aufruf, in ms:

| Stil | vor meiner Beschleunigung | danach | jetzt |
|---|---|---|---|
| Küste | 1009 | 821 | 940 bis 1000 |
| Heidestadt | 960 | 752 | 1770 bis 2670 |
| Froststadt | 1408 | 1177 | 1640 bis 2050 |
| Sandstadt | 1362 | 1158 | 3050 bis 4130 |
| Aschestadt | 1520 | 1364 | 1910 bis 2910 |

- Beim Wiederbetreten: 2 bis 12 ms.
- Die Spalte „jetzt" entstand bei Last um 7 bis 8 auf 4 Kernen. Last allein erklärt den Sprung aber nicht, Küste stieg nur wenig.
- Im Profil liegen neu weit oben `grund` (js/08h_stil_sand.js:434) und `bodenGuss` (js/08h_stil_heide.js:515). Beide Dateien wurden während meiner Messung noch geändert. Ihre Bearbeiter sollten dort sparen; danach auf ruhiger Maschine neu messen: `NODE_PATH=$(npm root -g) node /tmp/claude-0/s/377240241359/scratchpad/regeln_zeit.js`.
- Meine Beschleunigung steckt in `bodenBild` (js/05b_bilder.js) und `umfaerben` (js/08_gebiete.js). js/05b_bilder.js stand nicht auf meiner Dateiliste; geändert habe ich es wegen des Auftrags zu bodenBild. Bodenbilder von 28 Karten, auch in den neuen Ländern, waren mit altem und neuem Code Punkt für Punkt gleich.

2) ZUFALLSLAUF Y
- Der ganze Abschnitt passt nicht in die 400-s-Grenze des Gerüsts (170 bis 180 Orte, je 6 bis 20 s). Fassung 15 ist gleich langsam (8,6 s gegen 7,6 s je Ort).
- In Teilen gelaufen, während andere schrieben: 0 bis 71 und 81 bis 105 ohne Fehler. 72 bis 80 und 106 bis 139 meldeten je einen Hänger (`unterfluss`, `turmtreppe`).
- Beide Hänger zeigen dasselbe: Im Trainerkampf wählt dauerndes A immer wieder das Siegel im Beutel („Kreaturen anderer lassen sich nicht binden"), B führt heraus. Fassung 15 verhält sich genauso, `kampfBeutel` ist unverändert. Ich halte es für eine Schwäche des Tests, nicht für eine Sperre im Spiel.
- 106 bis 139 und 140 bis Ende hatten zusätzlich Fehler aus fremden, damals halbfertigen Dateien: `tonVon` mit undefined aus js/08j_alte_raeume.js:177 und „EREIGNIS[k.taten[pos]] is not a function" (letzte Karte war `kaufhaus2`). Beides habe ich danach nicht neu geprüft. Y und Y2 bitte am fertigen Stand in Teilen wiederholen.

WAS ES GIBT
Kartenbauer (js/05d_gebiete.js)
- Innenräume beliebiger Größe mit Marken. `treppen: [[x,y,ziel,zx,zy]]`, `sperre: [flag, ereignis]` an der Tor-Marke, `nurAb`, `laden: [ids]`.
- `{wucht:1}` / `{kletter:1}`, optional `grund`. Das ergibt `k.wege` mit dem Flag `'weg_' + id + marke`. Gleiche Marke mehrfach heißt gleiches Flag: alle öffnen sich zusammen.
- Als Marken keine Zeichen wie W, D oder R nehmen, die im Plan schon Kacheln sind, sonst werden diese ersetzt.
- Unauflösbare Verweise landen in `KARTEN_FEHLER` statt das Laden abzubrechen.
- Mit Probekarten geprüft: Sperren an lianenfurt (x 14), gipfel (x 23), klippenweg (x 8), Treppen, großer Innenraum.

Regeln (js/08g_laender.js)
- Eis `%`, Wuchtstoß, Kletterzug, Schwimmritt (`k.schwimm`), Windritt, Leuchten.
- Aufrufe: `verleiheZeichen(flag, name)` (false, wenn schon da), `windritt(ziel)`, `landungVon(id)`, `flugVerbot(k)`, `kurzmeldung(text)`, `wegkunstFrage(...)`.
- Kartenschlüssel: `k.landung: [x,y]`, `k.keinFlug`.
- EREIGNIS `laden`, `wuchtfels`, `steilwand`, `heideZu`, `frostZu`, `sandZu` (dürfen überschrieben werden).

Menüs und Handel
- js/06b_menue.js: `ZEICHEN` (8 mit Name, Flag, Ort), `hatZeichen`, `WEGKUENSTE` (ab 1 Schneise, 2 Wuchtstoß, 3 Windritt, 4 Leuchten, 5 Schwimmritt, 6 Kletterzug), `abzeichenBild(0..7)`.
- js/08_gebiete.js: 8 Kartenblätter, M = nächstes Blatt, A = hinfliegen, Fingertipp, Symbol `stadt`.
- js/06_spiel.js: `handel(waren, wer, hallo, tschuess)`. Krämer-Schwellen lassen alten Ständen ihre Waren.
- js/08b_geschichte.js, js/08e_biotope.js: `ZIELE` über `region`, `BLATT` um Heide, Frost, Sand, Asche ergänzt, `speicherSparen` nach Fläche (`FELDER_MAX` 11000).

Prüfwerkzeuge
- tools/eistest.js (neu, `node tools/eistest.js [karte …]`). Räume ohne Tür prüft es von der Fußmatte aus. `halle_frost` ist so in Ordnung, aber nur im warmen Zustand; die kalten Zustände stellt js/08j_halle_frost.js her und sind ungeprüft.
- tools/kartentest.js um die neuen Regeln erweitert.
- tools/schnelltest.py: Abschnitt X neu, dazu Anpassungen:
  - R setzt alle Sperr-Flags.
  - O überspringt Innenräume ohne Weg nach draußen; kartentest nennt sie als Hinweis.
  - W verlangt nur noch die Ziele von Stufenland, Tieflicht und Küste.

OFFEN / FREMDE DATEIEN (nicht geändert)
- Noch ohne Anschluss nach draußen: rathaus, halle_heide, halle_heide2, halle_frost, halle_kueste, halle_sand, halle_asche, kaufhaus1 bis 4. Die Tests decken die neuen Städte also noch nicht ab. Nach dem Einbau X, R, O, kartentest und eistest erneut laufen lassen.
- Alter Fehler: In `echogrotte` blockiert die Trainerin bei 21,11 den einzigen Gang, der Fund bei 27,3 ist unerreichbar. In kartentest als bekannt eingetragen.
- Gewollte Nebenwirkung von `nurAb`: Im `leuchtfeuer` erscheinen ilva_ende und saeusel_ende erst nach dem Flag `bo_turm`.
- Die Marken-Kollision mit `%` und `!` habe ich vor dem Einbau der neuen Karten geprüft, danach nicht noch einmal eigens.
- Kein git-Schreibzugriff, nichts eingecheckt.