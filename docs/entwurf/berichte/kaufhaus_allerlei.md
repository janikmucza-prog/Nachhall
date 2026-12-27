BERICHT kaufhaus

Das Kaufhaus Allerlei ist fertig und spielbar. Von außen erreichbar ist es erst, wenn Großwinden existiert.

**Dateien**
- `/home/user/Nachhall/js/05f_kaufhaus.js` (Karten)
- `/home/user/Nachhall/js/08j_kaufhaus.js` (Bild und Ablauf)

Sonst habe ich im Projekt nichts geändert und kein git benutzt. Beide Dateien stehen schon in `index.html` (nicht von mir eingetragen).

**Vier Etagen, vier Umrisse**

| Karte | Form | Inhalt |
|---|---|---|
| `kaufhaus1` Markthalle | Oval mit Galerie | Glasaufzug, laufende Rolltreppe, Teekessel, Brotofen, Fischboot auf dem Trockenen, Ausgang unten (Matten 16 bis 18, 24) |
| `kaufhaus2` Kleider und Hüte | Hut | Irrweg aus Kleiderständern: drei Schnüre verschieben Rundständer. Dazu Umkleiden mit Leihhüten und ein Hütchenspiel |
| `kaufhaus3` Spielzeug | Puzzleteil | Kleinbahn zum Mitfahren, Weiche, Geheimraum nur per Zug, Bällebad, Kasperltheater |
| `kaufhaus4` Dachgarten | Sichel um eine Glaskuppel | Riesenrad mit Aussicht, Fernrohr, Rutsche ins Erdgeschoss, Café, Lichterketten bei Nacht |

- **Verkäufer (6):** `kh_tee`, `kh_siegel`, `kh_kraut`, `kh_funkel`, `kh_wunder`, `kh_kaffee`, jeder mit eigenem Angebot aus vorhandenen Dingen.
- **Leute:** insgesamt 46 Figuren.
- **Trainer (3):** `kh_moda`, `kh_puppen`, `kh_beet`.
- **Aufgaben (2):** `kh_knoepfe`, `kh_mann`.
- **Kein Wasserbecken, kein Eis.**

**Geprüft (Playwright, mit Schritten gespielt)**
- **Schnurrätsel:** Alle 2482 erreichbaren Zustände durchgerechnet, keiner sperrt ein. Die kürzeste Lösung hat 5 Züge (Rot, Blau, Rot, Gelb, Blau) und wurde auf der Karte gespielt. Speichern und Laden mitten im Rätsel klappt, im Geheimraum auch.
- **Trainer:** alle drei besiegt, aber mit einem Testwesen, dessen starke Attacke 99 Einsätze hatte. Der Schwierigkeitsgrad ist damit nicht geprüft.
- **Läden:** in jedem der sechs einmal gekauft.
- **Aufgaben:** beide abgeschlossen.
- **Bahn:** Rundfahrt, Bergfahrt, Fund und Rückfahrt laufen. Der Zug hält vor dem Übergang, wenn jemand darauf steht.
- **Übrige Abläufe:** Riesenrad, Rutsche, Fernrohr, Aufzug, Treppen, Leihhut und Hütchenspiel laufen.
- **Hinein und hinaus:** nur gegen eine Ersatzkarte `grosswinden` in meiner Testkopie geprüft.
- **Echte `index.html`:** alle vier Karten geladen, keine Konsolenfehler.
- **Werkzeuge:** `node --check` in Ordnung. `kartentest` meldet „Karten in Ordnung: 107“, zu meinen Karten nur den Hinweis auf den fehlenden Weg nach draußen. `vielfalt --alle` meldet keine Doppelung in neuen Karten.
- **Bilder:** Gesamtbilder und Spielausschnitte in mehreren Runden angesehen und nachgebessert, `kaufhaus2` und `kaufhaus4` am häufigsten.

Beim Testen gefunden und behoben:
- Die Odette in `kaufhaus2` war verdeckt und ließ sich nicht ansprechen.
- Nach der Ankunft per Aufzug oder Rutsche stand der Begleiter falsch.

**Offen**
1. **Anschluss:** Großwinden braucht `tueren: ['kaufhaus1']`. Danach einmal echt hinein- und hinausgehen und `kartentest` wiederholen; die vier Hinweise sollten dann verschwinden.
2. **Bildaufbau:** Das Ziel von 200 ms ist beim Dachgarten verfehlt. Zuletzt gemessen: 178, 179, 164 und 251 ms (Etage 1 bis 4). Bei voll ausgelasteter Maschine waren es vorher bis 333 ms. Danach liegt das Bild im Zwischenspeicher, ein Spielbild braucht meist rund 2 ms.
3. **Nicht geprüft:** Speichern während einer laufenden Fahrt, echte Handys.

**Kennungen**
- **Ereignisse:** `kh_worte`, `kh_schnur0` bis `kh_schnur2`, `kh_siegelstand`, `kh_brot`, `kh_kaese`, `kh_auskunft`, `kh_gattin`, `kh_mann`, `kh_umkleide`, `kh_baelle`, `kh_weiche`, `kh_mitfahren`, `kh_glocke`, `kh_rutsche`, `kh_fernrohr`, `kh_rad`, `kh_radtat`, `kh_lift`, `kh_aufzug`, `kh_huetchen`
- **Lied:** `kh_walzer`
- **Globaler Name:** nur `KAUFHAUS`
- **Umhüllte Funktionen:** `08j_kaufhaus.js` umhüllt am Dateiende `ladeKarte`, `betreten`, `weltSchritt`, `frei`, `ansprechen`, `zeichneKarte`, `zeichneStimmung`, `kartenTeile` und `kampfHintergrund`. Das ist wichtig, wenn andere Dateien dieselben Funktionen umhüllen.

**Fertige Bilder**
- `/tmp/claude-0/s/377240241359/scratchpad/unikat/fertig/kaufhaus1.png`
- `/tmp/claude-0/s/377240241359/scratchpad/unikat/fertig/kaufhaus2.png`
- `/tmp/claude-0/s/377240241359/scratchpad/unikat/fertig/kaufhaus3.png`
- `/tmp/claude-0/s/377240241359/scratchpad/unikat/fertig/kaufhaus4.png`

**Für spätere Änderungen**
- Beide Projektdateien werden aus `/tmp/claude-0/s/377240241359/scratchpad/unikat/kaufhaus` gebaut: `python3 setz.py` für die Karten, `bash bau.sh` für das Bild. Wer direkt im Projekt ändert, darf danach nicht mehr von dort bauen.
- Merkenswert (aus dem Code von `05d_gebiete.js`): `baueGebiete` überschreibt `items`. Funde müssen deshalb als Zeichen im Raster plus `marken` angelegt werden.
- Aus der Erinnerung stammen die Vorlieben „weicher und runder, auch in den Texturen“ und „Gebäude passend zum Biotop“; danach habe ich gestaltet.