**Halle „Haus der falschen Türen“ (Kartenkennung `halle_sand`): gebaut und im Spiel durchgespielt. Es fehlt nur die Tür in der Stadt Tausendtor.**

**Dateien**
- `/home/user/Nachhall/js/05f_halle_sand.js`: Karte 33x31 in INNEN_MEHR, Plan in `HALLE_SAND`, sechs neue LOOK-Einträge
- `/home/user/Nachhall/js/08j_halle_sand.js`: Rätsel, Ereignisse, Hüterin, ganzes Bild, eigener Kampfhintergrund
- Gesamtbild: `/tmp/claude-0/s/377240241359/scratchpad/unikat/fertig/halle_sand.png` (Startzustand, alle Kammern offen, mit Figuren)

Andere Projektdateien habe ich nicht angefasst, kein git.

**Was gebaut ist**
- **Aufbau:** 13 achteckige Kammern als Wabe, dazwischen Dunkel. Das sind Vorraum, fünf Spiegelpaare, die Teestube der Verirrten und der Spiegelsaal.
- **Kuppeln:** Ungesehene Kammern liegen unter gemusterten Kuppeln, die beim Betreten aufgehen.
- **Regel:** Gold gerahmt ist das Vorbild, Silber das Spiegelbild. Im Silber lügt genau ein Ding, und dessen Tür führt weiter. Bänder, Farbe oder Nähe zeigen, welche Tür zu welchem Ding gehört.

| Paar | Kammer | Fehler im Spiegelbild | Art der Türen |
|---|---|---|---|
| 1 | Krüge | grüner Krug steht auf dem Kopf | Vorhangtüren |
| 2 | Garten | Kaktus trägt einen Hut | Gartentüren und Rosenbogen |
| 3 | Lampen | Sternlampe ist aus, ihr Licht am Boden fehlt | Tür in der Wand und freistehende Türrahmen |
| 4 | Tiere | Kamel schaut in die falsche Richtung | Bodenklappen |
| 5 | Kerzen | eine Kerze fehlt | Spiegel; die Kammern liegen weit auseinander, man muss sich die Zahl merken |

- **Falsche Türen:** Sie bringen mit eigenem Text an den Anfang des Paars zurück und bekommen einen Zettel. Je Paar führt eine in die Teestube, die das Team heilt. Nach je drei Fehlern in einem Paar gibt es einen Tipp, Türsteher Klinke gibt ihn auch auf Nachfrage.
- **Hüterin Spieglinde:** Im Saal stehen zwei, nur die echte spiegelt sich im Wasser. Ihr Team ist Lv 38 bis 41, sie zahlt 4100 Münzen. Danach folgen `verleiheZeichen('zeichen_sand','Trugzeichen')` und eine Abkürzung zwischen Saal und Vorraum.
- **Schüler:** Lug, Schimmer, Dreher und Docht (Lv 37 bis 39). Dazu ein Fund: 2 Starker Sud.

**Wie geprüft**
- `node --check` ist sauber. `vielfalt.js` meldet keine Doppelung. `kartentest.js` meldet nur den erwarteten Hinweis ohne Tür.
- Mit Playwright und echten Schritten über eine Probekarte im Speicher hinein und wieder hinaus. Gespielt: alle 32 Türen, alle Rückwege, der Spiegelbogen in beide Richtungen, alle vier Schüler und beide Spieglinden.
- Den Hüterkampf habe ich mit einem starken Testteam (Lv 95 und 90) gewonnen. Er ist also durchspielbar, aber nicht ausbalanciert.
- Speichern und Laden nach jeder Tür und mitten im Rätsel ging ohne Verlust. Festgesessen hat man nirgends.
- **Tempo:** Das erste Bild braucht 123 bis 154 ms, das langsamste Bild im letzten Durchlauf 148 ms. Direkt nach dem Laden eines Stands mit allen Kammern gab es in einer Messung einmal kurz 168 ms.
- **Bilder:** fünf Runden, in ganzer Größe und in Spielgröße.

**Nötiger Anschluss**
- In Tausendtor eine Tür auf `halle_sand` setzen. Die Matte liegt bei (24,29), die Ankunft bei (24,28). Der Rückweg kommt über `tueren` der Stadt.

**Ereignisse:** `sandTafel`, `sandKlinke`, `sandZimt`, `sandDing`, `sandZier`, `sandWasser`, `sandHinten`, `trugspieglinde`, `spieglinde`

**Flaggen:** `sand_t1` bis `sand_t5`, `sandDa`, `sandProbe`, `sandFalsch`, `sandWarte`, `sandTrug`, `sandKlinke`, `sandTee`, `zeichen_sand`, `k_sand_s1` bis `k_sand_s4`

**Offen**
- Die Niederlage gegen Schüler oder Hüterin habe ich nicht eigens getestet, sie läuft über die normale Kampfroutine. Gefundene Türen bleiben danach offen.
- `tools/schnelltest.py` habe ich nicht gestartet, weil andere gerade daran arbeiten.

**Fremder Fehler, nur gemeldet:** `kartentest.js` zeigt sechs Fehler zu `halle_frost`: ein Fund und fünf Figuren sind über das Eis nicht erreichbar.