**Halle „Der Bauch der Möwe Sieben“ (Kennung `halle_kueste`) ist gebaut und durchgespielt. Es fehlt nur noch die Tür in Fundhafen.**

## Was gebaut ist
Dateien, nur diese beiden, kein git:
- `/home/user/Nachhall/js/05f_halle_kueste.js`: Karte 40x17, Schalter, Figuren, Funde
- `/home/user/Nachhall/js/08j_halle_kueste.js`: Bild, Rätsel, Ereignisse, Hüterin, Kampfbild

**Raum**
- Ein auf der Seite liegender Schiffsrumpf als ein zusammenhängend gemaltes Bild, mit spitzem Bug, Galionsmöwe, Ruder, gebogenen Spanten und nächtlichem Watt draußen.
- Das Deck ist jetzt die Wand: Tür, Regal und Tisch hängen um 90 Grad gekippt. Der Mast liegt quer durch den Raum, der Eingang ist ein Leck im Kiel.
- Vom Raumbaukasten der Proberäume ist nichts übernommen.
- Das Wasser folgt einem Höhenfeld, die Ufer sind rund. Beim Pumpen steigt und fällt es sichtbar.

**Rätsel**
- Drei verschieden geformte Pumpen: Erna schaltet halb/voll, Gerda halb/leer, Kurt leer/voll.
- Fässer tragen nur bei halbem Wasser. Das Floß trägt nur bei vollem, und erst, wenn es bei leerem Bauch losgebunden wurde.
- Die Hinweistafel steht nahe am Eingang.

**Leute**
- Vier Schüler mit eigenem Aussehen: Pitt, Bea Blubb, Knut, Öle (Level 36 bis 38).
- Hüterin Lotte Lenz mit vier Kreaturen (Level 37 bis 39), eigener Rede vor und nach dem Kampf und `verleiheZeichen('zeichen_kueste','Wellenzeichen')`. Danach bietet sie eine Abkürzung zum Eingang an.
- Eigener Kampfhintergrund, drei Funde, elf ansprechbare Dinge.

## Wie geprüft
- **Durchgespielt im echten Spiel:** Mit Tastendrücken über eine Probekarte im Speicher hinein, das ganze Rätsel, drei Schüler besiegt, Hüterin verloren und gewonnen, Abkürzung, hinaus und wieder hinein. Nach jeder der vier Rätselaktionen gespeichert und geladen, ohne Fehler. Bea liegt nicht auf dem Weg, ihr Kampf ist nicht gelaufen.
- **Festsitzen:** Alle sechs Lagen (drei Wasserstände, Floß los oder fest) vom Eingang aus geprüft. Dabei gab es eine echte Sackgasse: Wer bei vollem Wasser einen Kampf verlor, kam danach nicht mehr weiter. Behoben: Am Eingang läuft Wasser ab, bis der Bauch wieder halb voll ist.
- **Bild gegen Begehbarkeit:** Felder und gemalte Ufer stimmen bei allen drei Wasserständen überein. Ein Feld (19,11) ist bei vollem Wasser nur knapp zur Hälfte nass gemalt.
- `node --check` ist in Ordnung. `vielfalt.js` meldet nichts zu meiner Karte, `kartentest.js` nur „keine Tür und keine Treppe“.
- Sechs Bildrunden angesehen und verbessert, ganz und in Spielgröße.

**Bildaufbau:**

| Fall | Dauer |
|---|---|
| Direkter erster Aufbau (z. B. Laden in der Halle) | 190 bis 300 ms Rechenzeit |
| Eintritt aus Fundhafen | 2 bis 5 ms |
| Wechsel des Wasserstands | etwa 10 bis 30 ms |

- Der direkte Aufbau liegt damit an der Grenze von 200 ms oder darüber. Der Rechner war stark ausgelastet, die Uhrzeit lag deshalb deutlich höher (270 bis 980 ms).
- Aus Fundhafen geht es so schnell, weil der Raum dort nebenbei vorgemalt wird. Das hängt an der Kartenkennung `fundhafen`.

## Nötige Anschlüsse
- `'halle_kueste'` in `tueren` von Fundhafen eintragen. Die Matten liegen bei (16,16) und (17,16), Ankunft bei (16,15).
- Der Eintrag für das Wellenzeichen in `06b_menue.js` war schon da.

**Flaggen**
- `moewe_pegel` (0 halb, 1 voll, 2 leer)
- `moewe_floss`
- `moewe_kennt0` bis `moewe_kennt2`
- `zeichen_kueste`

**Ereignisse:** `moewePumpe`, `moeweTau`, `moeweTafel`, `moeweLotte`, `moeweKoje`, `moeweOfen`, `moeweTisch`, `moeweAcht`, `moeweGlocke`, `moeweRad`, `moeweMast`, `moeweKram`, `moeweAnker`, `moeweNetz`; `moeweProbe` ist nur eine Prüfhilfe.

## Offen und fremd
- Der Weg durch die echte Stadttür ist noch nicht geprüft.
- `kartentest.js` meldete zuletzt sechs Fehler, alle zu `halle_frost` (Funde und Figuren über das Eis nicht erreichbar). Nicht von mir und nicht angefasst.

Endbild im Startzustand mit Figuren: `/tmp/claude-0/s/377240241359/scratchpad/unikat/fertig/halle_kueste.png`
Prüfskripte (`spiel.js`, `spiel2.js`, `schau.js`, `cpu.js`): `/tmp/claude-0/s/377240241359/scratchpad/unikat/halle_kueste/`