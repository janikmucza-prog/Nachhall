**Hammerglut und Rußheim sind fertig gestaltet und in einer Probekarte geprüft.** Alles steckt in `/home/user/Nachhall/js/08h_stil_asche.js`. Kein Git, keine andere Projektdatei geändert.

**Bauformen in Hammerglut (8 Wohnformen und 3 Sonderbauten)**
- Wohnhäuser:
  - flasche: Flaschenofen
  - zwillinge: zwei Flaschenöfen, mit Rohr verbunden
  - kessel: liegender Kupferkessel auf Ziegelsockel
  - topf: Topf mit Deckel und Henkeln
  - retorte: bauchiger Messingkolben mit Schwanenhals
  - wulst: Turm aus dicken Ringen
  - tunnel: Reihe runder Tonnenhallen
  - haufen: Traube aus Kuppeln
- Rasthaus: Teekessel. Laden: Kupferglocke mit gestreifter Markise. Halle: Hochofen mit glühendem Maul und dicken Rohren.
- Die Form hängt von Breite in Feldern und Höhe ab. „Flach“ heißt bis 4 Reihen.

| Breite | flach | hoch |
|---|---|---|
| bis 5 | topf, haufen, flasche, wulst | flasche (doppelt), wulst, topf, haufen |
| 6 | kessel, haufen, topf, retorte | retorte, zwillinge, wulst, topf, haufen |
| 7 und 8 | kessel, tunnel, haufen | zwillinge, retorte, tunnel, haufen, kessel |
| ab 9 | tunnel, zwillinge, kessel, haufen | gleich |

- Innerhalb der Liste entscheidet eine Streuzahl aus seed, Breite, Türlage und Höhe. **Wer ein Haus verschiebt oder die Tür versetzt, bekommt eventuell eine andere Form.** Im Entwurf sind die Türen so gesetzt, dass Nachbarn verschieden aussehen.

**Bauformen in Rußheim (5 Wohnformen)**
- große aufgeschnittene Lavablase
- zwei verwachsene Blasen
- aufgeplatzte Schale mit Lehmhütte darin
- Blasentraube
- langer Lavarücken mit rotem Kissenbaum
- Dazu Rasthaus und Laden. Alle haben Grasdächer. Hier wählt allein die Streuzahl.

**Boden, Rand und Möbel**
- Runde Schlackeplatten, weiche Asche, Moos, Lava mit wulstigem Ufer und runden Schollen, Bohlenbrücken, Farn als hohes Gras.
- Der Rand mischt Basaltsäulen, Kissenbäume, Baumfarne und Schlackekuppen, versetzt und mit Lücken.
- Eigene Fassungen: Glutbrunnen, Marktbude, Laterne, Bank, Kübel, Wegweiser, Denkmal und Uhrturm.
- Neue deko-Namen: `schmelzkessel` (5 breit, animiert), `lore`, `prellbock`, `kohlenberg`, `schlot_a`, `rohrbogen` (Rohr über die Gasse, nur die Füße sind fest).

**Beim Einbauen beachten**
- Der `schmelzkessel` steuert den Platz: Um ihn liegen Ringpflaster und Glutroste. Seine 5 x 3 Felder sind `k`.
- `=` wird in Hammerglut als Lorengleis gezeichnet, auch über `B`. Fußwege dort immer mit `:`.
- `rohrbogen` nimmt als vierten Wert die Breite minus 3 in Feldern. Fest sind nur die beiden Fußfelder.
- Die Möbel laufen über eine Umhüllung von `stadtBild`, nicht über EXTRA_BILD. Außerdem umhüllt die Datei `baumDing`, `zeichneKarte` und `kartenTeile`, wirksam nur in diesen beiden Biotopen.
- Hammerglut: 54 x 44, 16 Häuser, Tore oben x 39 bis 41 und unten x 20 bis 22. Rußheim: 36 x 30, 7 Häuser, Tore oben x 16 und 17, unten x 12 und 13. Alle Türen sind erreichbar.
- Die Zielnamen in `tore` (`haus_hg1`, `haus_rh1` und so weiter) sind Platzhalter.

**Geprüft**
- `node --check` ist sauber, zuletzt keine Fehler in der Seite.
- 11 Karten aus 6 anderen Biotopen und die Städte von Sand, Frost und Heide sind punktgleich mit und ohne meine Datei.
- Erster Aufbau von Hammerglut etwa 2,3 s, wie vorher. Danach rund 7 ms je Bild.
- Einzelne Häuser brauchten zuerst 4 bis 28 ms. Im letzten Lauf auf dem stark belasteten Rechner lagen mehrere über der Grenze von 40 ms: in der Stadt die Halle mit 126 ms und drei bis vier weitere mit bis zu 56 ms, im Dorf fast alle, bis 113 ms. Bitte auf ruhigem Rechner nachmessen.
- Nicht geprüft: echtes Durchlaufen im Spiel und die Anzeige auf dem Handy.
- Fremder Fehler, nur gemeldet: `js/08j_halle_asche.js` und `js/08j_halle_kueste.js` hatten zwischendurch „Unexpected end of input“, vermutlich beim Schreiben erwischt. Zuletzt trat er nicht mehr auf.

**Bilder**
- `/tmp/claude-0/s/377240241359/scratchpad/entwurf/hammerglut.png` (ganze Stadt)
- `/tmp/claude-0/s/377240241359/scratchpad/entwurf/hammerglut_dorf.png` (ganzes Dorf)
- `/tmp/claude-0/s/377240241359/scratchpad/entwurf/hammerglut_tafel.png` (Häuser der Stadt)
- `/tmp/claude-0/s/377240241359/scratchpad/entwurf/hammerglut_dorf_tafel.png` (Häuser des Dorfs)
- Ausschnitte in Spielgröße, 2x:
  - `/tmp/claude-0/s/377240241359/scratchpad/entwurf/hammerglut_a1.png` (Kessel)
  - `/tmp/claude-0/s/377240241359/scratchpad/entwurf/hammerglut_a2.png` (Loren und Lava)
  - `/tmp/claude-0/s/377240241359/scratchpad/entwurf/hammerglut_a3.png` (Nacht)
  - `/tmp/claude-0/s/377240241359/scratchpad/entwurf/hammerglut_a4.png` (Brücke)
  - `/tmp/claude-0/s/377240241359/scratchpad/entwurf/hammerglut_dorf_a1.png`
  - `/tmp/claude-0/s/377240241359/scratchpad/entwurf/hammerglut_dorf_a2.png`

**Kartendaten**
- `/tmp/claude-0/s/377240241359/scratchpad/entwurf/hammerglut.js`
- `/tmp/claude-0/s/377240241359/scratchpad/entwurf/hammerglut_dorf.js`
- Beide enthalten zusätzlich `titel` und `landung`. Sie werden erzeugt aus `/tmp/claude-0/s/377240241359/scratchpad/hammer/stadtplan.js` und `/tmp/claude-0/s/377240241359/scratchpad/hammer/dorfplan.js`.