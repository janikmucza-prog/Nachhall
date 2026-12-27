**Halle „Die gefrorene Orgel“ (`halle_frost`): fertig und durchspielbar. Offen sind die Tür in Hohenfrost und die Aufbauzeit beim Laden direkt in der Halle.**

**Dateien**
- `/home/user/Nachhall/js/05f_halle_frost.js` (Karte) und `/home/user/Nachhall/js/08j_halle_frost.js` (Bild, Rätsel, Ereignisse, Hüter, Lied). Sonst habe ich im Projekt nichts geändert. Beide sind in `index.html` schon eingebunden.
- Gesamtbild im Startzustand: `/tmp/claude-0/s/377240241359/scratchpad/unikat/fertig/halle_frost.png`
- Prüfskripte: `/tmp/claude-0/s/377240241359/scratchpad/unikat/halle_frost/` (`spiel.js`, `fallen.js`, `fall2.js`, `schau.js`, `zeit.js`)

**Was gebaut ist**
- **Raum:** 17x38, hoch und schmal, drei bauchige Terrassen mit geschwungenen Steilkanten. Ein gefrorener Wasserfall läuft hinunter und dient als Rutschbahn. Oben hängt die Orgel aus Eiszapfenpfeifen in einer hellen Kuppel.
- **Bild:** vollständig selbst gemalt, der Boden ist ein einziges Bild. Es gibt keine Säulenreihen, keinen Teppich und kein Regal.
- **Rätsel:** Man rutscht, bis etwas im Weg steht. Vier verschieden geformte Öfen tauen alles im Umkreis von zwei Schritten: Eisblöcke verschwinden, Pfützen bremsen. Jeder Ofen geht auch wieder aus und weckt eine Gruppe Pfeifen, die golden wird.
- **Trainer (Level 27 bis 29):** Puste, Falsett, Adagia, Rums.
- **Hüter:** Kantor Zapf mit vier Kreaturen, Level 28 bis 31. Er hat eigene Reden vor und nach dem Kampf. Nach dem Sieg erklingt der fehlende Schlusston, und `verleiheZeichen('zeichen_frost','Reifzeichen')` wird aufgerufen.
- **Dazu:** zwei Tafeln, ein Fund (`starksud`), Texte zu allen Dingen im Eis, eigener Kampfhintergrund. Das Lied bricht vor dem Schlusston ab und löst sich erst nach dem Sieg auf.

**Kennungen**
- **Ereignisse:** `hfOfen`, `hfDing`, `hfPfeife`, `hfTasten`, `hfZapf`
- **Flags:** `hf_ofen1` bis `hf_ofen4`, `hf_gelernt`, `hf_ton`, `hf_vorhang`, `zeichen_frost`
- **Lieder:** `frostorgel`, `frostorgel2`

**Wie geprüft**
- **Mit echten Schritten im Browser** (Kopie mit Probetür): hinein, Öfen, Treppen, Hüter besiegt, Zeichen erhalten, wieder hinaus. Das waren 74 Züge, alle wie vorausberechnet. Alle sieben Züge wurde gespeichert und geladen, Feld und Karte blieben gleich.
- **Alle vier Trainerkämpfe** liefen: Puste, Falsett und Adagia über Blickkontakt, Rums durch Ansprechen. Der Fund lässt sich einsammeln.
- **Niederlage beim Hüter:** man landet zu Hause, ohne Zeichen und ohne Hänger.
- **Festsitzen:** Eine Suche über alle erreichbaren Zustände fand bei den tatsächlichen Trainerplätzen keine Lage, aus der man nicht zur Tür oder zum Hüter kommt. **Bitte die Trainer nicht verschieben:** Falsett auf (13,25) oder Adagia auf (3,14) macht die Halle unlösbar.
- **Werkzeuge:** `node --check` ist in Ordnung, `vielfalt.js` meldet nichts. In der Kopie mit Probetür laufen Kartentest und Eistest ohne Fehler.
- **Bild:** sechs Runden angesehen und nachgebessert.

**Nötige Anschlüsse**
1. Hohenfrost braucht `halle_frost` in `tueren`. Bis dahin meldet `kartentest.js` sechs Fehler „über das Eis nicht erreichbar“, weil der Eingang fehlt. Mit Tür sind sie weg.
2. Falls die Handlung nach Hüterzeichen fragt, dort `zeichen_frost` berücksichtigen.

**Offen**
- **Aufbauzeit:** Die Vorgabe unter 200 ms ist beim ersten Laden direkt in der Halle nicht nachgewiesen. Bester Wert war 257 ms, unter voller Rechnerlast 460 bis 1100 ms. Auf einem freien Rechner konnte ich nicht messen.
- **Beim normalen Weg durch die Stadt** fällt das nicht auf: Die Halle malt sich dort in kleinen Stücken vor. In der Probe dauerte das Betreten danach 2 ms, die längste Pause beim Vormalen war 46 ms. Das greift nur, wenn die Stadt `halle_frost` in `tueren` hat. Ein Ofenwechsel kostet unter 1 ms.

**Fremder Befund, nicht geändert**
- `frage()` in `js/06_spiel.js`, Zeile 110, stürzt ab, wenn der Text schon weggedrückt ist, bevor ein Bild vergangen ist. Aufgetreten ist das nur mit einem Prüfskript, das schneller drückt, als das Spiel Bilder zeichnet. Beim normalen Spielen halte ich es für unwahrscheinlich.