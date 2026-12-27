**Bericht für den Kartenbauer: Hammerglut (`aschestadt`) und Rußheim (`asche`)**

Die Kritik ist umgesetzt. Im Projekt habe ich nur `/home/user/Nachhall/js/08h_stil_asche.js` geändert, kein git.

**Offen**
- **Erster Aufbau:** Hammerglut braucht rund 2 s, Rußheim 0,8 s, gemessen auf einem ausgelasteten Rechner (Last etwa 6). Das meiste geht in den Boden, ein Teil davon in den Grundboden in `05b_bilder.js`. Danach sind es 1 bis 2,4 ms je Bild.
- **Rand:** Er ist lockerer, aber weiter sichtbar dicht. Zur Karte hin bleibt höchstens jedes zweite Felsfeld leer, sonst stünde man vor unsichtbaren Wänden.
- **Nicht geprüft:** ein echter Spieldurchlauf mit Figuren und Türwechsel sowie das Handy.

**Dateien**
- Hammerglut, 54x44, 15 Gebäude: `/tmp/claude-0/s/377240241359/scratchpad/entwurf/hammerglut.js` und `/tmp/claude-0/s/377240241359/scratchpad/entwurf/hammerglut.png`
- Rußheim, 36x30, 7 Gebäude: `/tmp/claude-0/s/377240241359/scratchpad/entwurf/hammerglut_dorf.js` und `/tmp/claude-0/s/377240241359/scratchpad/entwurf/hammerglut_dorf.png`
- Die Stildatei stammt aus einem Bauskript in `/tmp/claude-0/s/377240241359/scratchpad/hammer/r2/`. Du kannst sie direkt bearbeiten. Dann aber `/tmp/claude-0/s/377240241359/scratchpad/hammer/los.sh` nicht mehr starten, es überschreibt sie.

**Bauformen**
Die Form hängt am Torziel, Tabelle `HAUSFORM` in der Stildatei: `[Form, Wandfarbe 0–6, Grünspan]`, im Dorf nur `[Nummer]`. Heißen die Ziele im Spiel anders, dort die Namen anpassen.

| Ziel | Form | Ziel | Form |
|---|---|---|---|
| haus_hg1 | Kanonenofen | haus_hg7 | Topf |
| haus_hg2 | Flaschenofen | haus_hg8 | Kuppelhaufen |
| haus_hg3 | Hammerwerk | haus_hg9 | Retorte (Grünspan) |
| haus_hg4 | Glocke | haus_hg10 | Dampfkessel |
| haus_hg5 | Fingerhut | haus_hg11 | Amboss |
| haus_hg6 | Blasebalg | haus_hg12 | Wulstturm |

- **Feste Bilder:** Hochofen (`halle…`), Teekessel (`rasthaus…`) und Kupferkuppel mit Vordach (`kraemer…`).
- **Rußheim:** rh1 bis rh6 sind sechs verschiedene Formen, dazu der Kramladen: Blasenhäuser, Blasentraube, offene Schale und der neue Spritzkegel (rh2).
- **Ohne Eintrag** wählt das Land nach Breite, Höhe und seed. Eine Form wiederholt sich erst, wenn keine passende mehr frei ist. `zwillinge` und `tunnel` sind in der Stadt noch frei.

Passende Größen in Feldern (Breite x Höhe mit Wand):
- schmal und hoch: ofen und fingerhut 4–5 x 5–8, flasche und wulst 4–6 x 4–9, topf 4–7 x 4–7
- mittel: glocke 5–7 x 5–8, balg und amboss 5–8 x 4–6, haufen 5–9 x 4–7, retorte 6–8 x 5–8
- breit: hammerwerk 7–9 x 4–6, kessel und tunnel 6–10 x 4–6, zwillinge 6–10 x 5–9

**Möbel (`deko`)**
- **schmelzkessel:** genau einer je Stadt. Gießgrube und Glutrinne zum Hochofen entstehen von selbst. Die Halle gehört seitlich oberhalb des Kessels.
- **uhrturm:** Glutmesser mit Dampfpfeife, die Säule steigt über die Stunde in 12 Stufen.
- **Neu, je 2 Felder breit:** `gussformen`, `schrott`.
- **Außerdem:** `lore`, `prellbock`, `kohlenberg`, `rohrbogen` (Ortstor), `marktbude`, `stadtlaterne`, `parkbank`, `blumenkuebel`, `wegweiser`.

**Zeichen**
- `:` ist Pflaster. `=` ist in der Stadt ein Gleis, im Dorf ein Weg.
- `,` und `*` sind in der Stadt die einzige Quelle für Bodengrün.
- `B` immer als volles Rechteck setzen. Jedes Rechteck wird eine ganze Brücke, längs oder quer.
- `L` ist eine Höhenkante, `#` der Rand.

**Regeln für schöne Karten in diesem Land**
1. Wenige starke Dinge, dazwischen glatte dunkle Asche. Kleinkram in höchstens sechs Gruppen, Grün an zwei bis drei Stellen.
2. Straßen 3 breit, zusammenhängend und geschwungen. Keine zwei parallelen Hauptstraßen.
3. Ein Lavalauf, genau 2 Felder breit, mit höchstens drei Schollen (`k` oder einzelne Lücken vermeiden). Keine Lavabrunnen, keine Vulkane im Ort.
4. Zwischen zwei Häusern mindestens eine freie Spalte, sonst verschmelzen sie zu einem.
5. Türkis nur an zwei bis drei Dächern. Sonst Violettgrau, Kupfer, Rost und Glut.
6. Den Rand 2 bis 4 Felder dick und ausgefranst bauen, mit Buchten.
7. Wegweiser und Rohrtor mindestens zwei Felder von der Lava weg.

**Nacht**
Statt gelber Rechtecke leuchten jetzt nur die Glutstellen der Bilder, rund und mit weichem Hof: Fenster, Ofenmäuler, Kessel, Rinne und Glutmesser. Neue Bilder brauchen dafür `fensterlicht = [[x, y, breite, höhe]]`, gemessen von der Mitte. Der Lavalauf selbst wird nachts mit abgedunkelt.

**Geprüft**
- `node --check` ist sauber, die Seite lädt ohne Fehler, beide Bilder sind frisch gerendert.
- Alle 15 Türen in Hammerglut sind erreichbar. In Rußheim meldete die Prüfung ebenfalls keine unerreichbare.
- Jedes Hausbild braucht höchstens 14 ms (Ziel 40).
- 5580 Größen- und Türkombinationen liefen ohne Absturz.
- 11 vorhandene Karten und die drei anderen Stadtstile sind im geprüften Tagesausschnitt mit und ohne meine Datei bildgleich.
- Auf 25 % verkleinert sind Straßen, Häuser, Kessel und Lava neben Großwinden sofort lesbar.

Neues fürs Gedächtnis habe ich nicht gefunden.
