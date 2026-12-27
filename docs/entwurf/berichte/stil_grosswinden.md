**Großwinden und Strohweiler (Goldheide) sind fertig gestaltet.** Im Projekt habe ich nur `/home/user/Nachhall/js/08h_stil_heide.js` geändert, kein git benutzt.

**Bilder**
- Stadt, 56x46 Felder, 16 Häuser: `/tmp/claude-0/s/377240241359/scratchpad/entwurf/grosswinden.png`
- Dorf, 38x30 Felder, 7 Häuser: `/tmp/claude-0/s/377240241359/scratchpad/entwurf/grosswinden_dorf.png`
- Tafel der Stadtbauten: `/tmp/claude-0/s/377240241359/scratchpad/entwurf/grosswinden_tafel.png`
- Tafel der Dorfbauten: `/tmp/claude-0/s/377240241359/scratchpad/entwurf/grosswinden_dorf_tafel.png`

**Kartendaten** (`z`, `deko`, `tore`, dazu `w`, `h` und `landung`)
- `/tmp/claude-0/s/377240241359/scratchpad/entwurf/grosswinden.js`: bio `heidestadt`
- `/tmp/claude-0/s/377240241359/scratchpad/entwurf/grosswinden_dorf.js`: bio `heide`
- Die Zielnamen in `tore` (`haus_a`, `rasthaus_g`, `windallee` …) sind Platzhalter. `k` ist ein festes Feld unter einem Stadtmöbel. Alle Türen und Tore sind zu Fuß erreichbar (geprüft).

**Bauformen der Stadt** (n = Breite in Feldern, R = Reihen der Hausform, s = seed)

| Fall | Auswahl |
|---|---|
| n ≤ 5, R ≥ 4 | s%6 aus [Turmhaus, Windmühle, Turmhaus, Mützenhaus, Windmühle, Mützenhaus] |
| n ≤ 5, sonst | s%6 aus [Windmühle, Bienenkorb-Speicher, Turmhaus, Mützenhaus, Speicher, Windmühle] |
| n = 6 | s%5: Brotlaib-Haus, Heuscheuer, Mühle mit Anbau, drei Bienenkörbe, Turm mit Laib |
| n ≥ 7 | (s+n)%6: Laib mit Turm, Heuscheuer mit Korb, Laib mit Mühle, großer Laib, Mützenhaus mit Laib, zwei Körbe mit Turm |
| `rast` | Brotlaib mit Brotschnitten im Dach, ab n = 7 zwischen zwei Türmen |
| `kram` | rundes Strohhut-Haus, ab n = 7 mit Bienenkorb daneben |
| `halle` | Riesenmühle aus Kupfer und Holz mit zehnflügeligem Kranz und zwei Tonnenflügeln |

- Sitzt die Tür für eine Verbindung zu nah am Nachbarbau, wird es der große Laib.
- Das Turmhaus bekommt ab etwa 205 px Höhe zwei Hauben. Dach-, Putz- und Türfarben wechseln mit s.

**Bauformen des Dorfs**
- n ≤ 4, s%3: Heuhaus, Rundkate, Kate.
- n ≥ 5, s%5: graue Reetkate mit Storch, Heuhaus, Rundkate mit Heuhaus, Grasdachkate mit Blumen, braune Kate mit Heuhaus.
- `rast` ist eine goldene Reetkate mit Storch, `kram` eine runde Reetkate (ab n = 6 mit Heuhaus). `halle` ist dieselbe Mühle wie in der Stadt.

**Boden, Rand und Möbel**
- **Boden:** Warmer Lehm mit runden Feldsteinen und Halmen dazwischen, Wegkanten in Bögen, weich auslaufende Wiese. Im größten runden Pflasterplatz (Radius ab 4 Felder) liegen die Steine von selbst in Ringen. Holzstege, Uferkiesel und Grasböschungen an den Höhenkanten sind neu.
- **Rand:** Korn, Pappeln, Obstbäume, Kugelbäume, Hecken, Sonnenblumen und Heuschober. Versatz, verschiedene Größen und Lücken lösen die gleichmäßigen Baumsäulen auf.
- **Möbel:** Alle acht verlangten Stadtmöbel (Brunnen, Bude, Laterne, Bank, Kübel, Wegweiser, Denkmal, Uhrturm) haben eine eigene Heidefassung. Sie erscheint nur auf Karten mit bio `heide` oder `heidestadt`; in Küste und Frost sehen dieselben Namen weiterhin anders aus. Umhüllt ist `stadtBild`. Das deckt `deko` und `EXTRA_BILD` gemeinsam ab.
- **Kleine Dinge:** Busch, Stein, Zaun, Fass, Heuballen, Brunnen und Marktstand auf der Karte sind ebenfalls neu, dazu die Streuteile im Gras.

**Geprüft und offen**
- **Geprüft:** Tag und Nacht, Spielgröße 480x320, keine Seitenfehler im letzten Lauf.
- **Ladezeit:** Der erste Aufbau der Stadtkarte dauert knapp doppelt so lange wie ohne meine Datei: 5,8 statt 3,1 Sekunden auf dem stark ausgelasteten Rechner. Auf ruhigerem Rechner brauchte er im Ganzen rund 2 Sekunden.
- **Hauszeiten:** Häuser brauchen meist 8 bis 22 ms, die Halle rund 41 ms und liegt damit knapp über dem Ziel von 40. Das jeweils erste Haus nach dem Start braucht rund 60 ms. Unter Volllast lagen die Werte höher.
- **Rand:** Heuschober, Kürbisse und Schmetterlinge am Rand sind Zufallsstreu. Sie verschieben sich, wenn sich die Karte ändert.

**Fremdes, nur gemeldet**
- `node tools/kartentest.js` meldet 6 Fehler, soweit in der Ausgabe zu sehen alle in `halle_frost` (Figuren und Fund über das Eis nicht erreichbar).
- `js/08j_alte_raeume.js`, `js/08j_halle_asche.js` und `js/08j_halle_kueste.js` waren zwischendurch unvollständig, beim letzten Durchgang aber wieder in Ordnung.