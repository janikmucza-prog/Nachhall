BERICHT alte_raeume: 15 Innenräume sind jetzt Einzelstücke, einschließlich turm3.

**Offen:** Der letzte Lauf von schnelltest F ist rot. Alle 80 Trainer sind gewonnen, aber es gibt einen Bildfehler „EXTRA_BILD[e.bild] is not a function“. Laut Gegenprobe fehlen dafür noch Bilder des Aschenlands (aschenstrand, lavafurt, obsidianfeld, glutpass, krater1 bis krater4, phoenixnest). Vorher war F mit 74 Trainern grün. F bitte wiederholen, sobald diese Bilder da sind.

## Geänderte Dateien
- /home/user/Nachhall/js/08j_alte_raeume.js: neu, alle Bilder, Texte und Abläufe. Ist in index.html schon eingetragen.
- /home/user/Nachhall/js/05a_biotope.js: neue Grundrisse für halle2, halle3, rueckgrat3, schlaf3, haus_t1, haus_t2, haus_g1, haus_g2, haus_p, haus_f1, haus_f2.
- /home/user/Nachhall/js/05d_gebiete.js: neue Grundrisse für atem, turm3, haus_stelz, haus_b2.

Figuren, Kennungen, ihre Texte, Ereignisse und Flags sind geblieben, nur Standplätze haben sich verschoben. Jeder Raum hat eigenen Umriss, eigenen Boden als ein Bild, eigene Einrichtung und eigenes Licht. Fast jedes Möbel hat einen kurzen Text.

## Räume
- **halle2 (19x24):** Bergkluft mit vier Simsen und Trittsteinen. Steine mit Hufspur halten, die anderen kippen, und man landet im Heu auf dem Sims darunter. Rutschen führen abwärts. Nach dem Standzeichen liegen Planken auf den losen Steinen.
- **halle3 (25x23):** Pilzhüte über dunkler Tiefe. Trommelpilze werfen bei tiefem Ton drei, bei hohem fünf Felder weit. Zwei Hornpilze wechseln die Tonlage, ein Ring zeigt den Landeplatz. Nach dem Echozeichen passt jede Tonlage.
- **haus_t1:** drei Etagen, dazwischen Treppen und Abendhimmel. Die anderen Etagen schweben vorbei, die Küche ist festgebunden.
- **haus_t2:** der ganze Raum ist schief.
- **haus_p:** rund um einen Stiel mit Ofen, zwei gleiche Betten.
- **haus_f1:** Schiffsrumpf mit Mast und Steuerrad.
- **haus_f2:** Pfad zwischen Dünen aus Knöpfen.
- **haus_stelz:** Bretter über dem Moor, Angelloch, Kahn.
- **haus_g1:** Schneefeld unter Glas und warme Stube, dazwischen ein Maßband.
- **haus_g2:** Halbrund mit Panoramafenster.
- **haus_b2:** zwei zusammengewachsene Stämme, Jahresringe als Boden. haus_l bleibt unverändert.
- **rueckgrat3:** Ohrmuschel aus goldenen Schuppen.
- **schlaf3:** riesiges Bett mit Flickendecke, Pantoffeln und Wecker.
- **atem:** Wurzelhöhle, die im Takt leuchtet.
- **turm3:** rundes Becken mit versunkener Glocke und gebogener Namenswand. Umgebaut, weil der Raum auch fürs Auge wie tempel3 aussah.
- In rueckgrat3, schlaf3 und atem wandert der Blick zum Schläfer hinauf, sobald man vor ihm steht.

## Geprüft
- **Durchgespielt im Browser mit echten Tastendrücken:**
  - beide Hallen mit Rätsel, Schüler, Hüterin, Rückweg und Laden mitten im Rätsel
  - alle neun Häuser: durch die Tür hinein, Figur und Dinge ansprechen, wieder hinaus
  - rueckgrat3, schlaf3, atem und turm3 mit ihren Ereignissen
  - In den Hallenkämpfen hatten die Gegner für den Test nur 1 KP. Geprüft ist also der Ablauf, nicht die Kampfstärke.
- **Festsitzen:**
  - halle3: alle 208 Zustände (Ort und Tonlage) durchgerechnet, aus jedem kommt man zum Ausgang und zu Resa.
  - halle2: alle 158 Sims- und Steinfelder sind ohne einen losen Stein erreichbar.
- **Alte Spielstände:** In jedem Raum jedes Feld als Ladepunkt probiert. Man steht immer frei und erreichbar.
- **Bauzeit:** 24 bis 169 ms beim ersten Aufbau auf ruhiger Maschine, danach zwischengespeichert. Bei hoher Last durch andere Helfer dauerte halle3 bis 740 ms.
- **Werkzeuge:**
  - `node --check` ist sauber.
  - vielfalt.js meldet nichts zu meinen Karten. Mit `--alle` bleiben nur Krämer und zwei alte Außenpaare: nebelinsel und flascheninsel, unterfluss und gezeiten.
  - kartentest hat keine Meldung zu meinen Karten. Zuletzt gab es 9 Fehler in duenenweg, flimmerebene und tausendtor, die noch auf fehlende Karten zeigen.
- **schnelltest:** C, P, X, E, R, V, W, O, U und Z waren grün, C, P, X und E vor den letzten kleinen Änderungen an halle2 und haus_b2. Kein Prüfskript wurde geändert, keine neuen Koordinaten sind nötig.
- **Bilder:** mehrere Runden an ganzen Karten und Spielausschnitten, dazu alle 15 nebeneinander, auch in Graustufen.

## Anschlüsse
- Neue Ereignisse: `arWorte` (Texte zu Dingen) und `arHorn` (Hornpilze in halle3).
- halle3 hat ein Feld `netz` mit den Sprungverbindungen, damit der Kartentest die Hüterin als erreichbar erkennt.
- `window.AR_PRUEFUNG` ist nur für Prüfskripte da.
- In meinen Räumen steht der unsichtbare Begleiter nach dem Laden auf dem Feld des Spielers. Sonst fing er das Ansprechen des Dings vor einem ab. In anderen Räumen kann das noch vorkommen.
- Der Kampfhintergrund der Hallen ist weiter die allgemeine Ziegelwand, das war nicht Teil der Aufgabe.

## Bilder
Je ein PNG pro Kartenkennung in /tmp/claude-0/s/377240241359/scratchpad/unikat/fertig/. Alle 15 nebeneinander: /tmp/claude-0/s/377240241359/scratchpad/unikat/alte_raeume/verg.png

Aus dem Gedächtnis des Nutzers verwendet: alte Orte gefallen sehr gut, alles weicher und runder, Gebäude passend zum Biotop.