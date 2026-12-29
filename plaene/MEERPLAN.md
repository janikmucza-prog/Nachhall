# FASSUNG 28: DIE UNTERWASSERWELT
Das zehnte Biotop heißt **Unterblau**. Region `unterblau`, Karten und Flaggen beginnen mit `ub_`. Ein Fundament (eine Hand), danach fünf Trupps gleichzeitig.
Dieser Plan ist gegen den Code von Fassung 26 und gegen `PARKPLAN.md` (Fassung 27) geprüft. Kommt mit dem Park etwas dazu, sucht jeder Trupp seine Namen und globalen Kennungen vor dem ersten Schreiben noch einmal (`js/`, `inhalte/`, `docs/`).

## 1. Worum es geht
Man reitet auf der eigenen Wasserkreatur zu einer dunklen Stelle vor der Splitterküste und taucht ab. Unten läuft man in einer Luftblase am Grund entlang, die Kreatur schwimmt daneben her.
- **Die Idee.** Unter Wasser klingt alles gedämpft und länger nach. Was oben keiner mehr summt, ist hinuntergesunken und summt in Muscheln weiter. Und der Atem von Tiefatem steigt alle acht Sekunden als Blasen aus dem Grund: Davon lebt hier unten eine ganze Stadt. Diese acht Sekunden sind der Takt von allem.
- **Anknüpfung (steht schon im Spiel):**
  - Acheli, die Fährfrau, erzählt, der Atem sei früher pünktlich alle acht Sekunden von ganz unten gekommen. Hier sieht man, wo.
  - Schild in der Nassen Gasse: Nach dem Streit wollte keiner als Erster umziehen, dazugeschrieben „Beim nächsten Mal in der Mitte.“ Die Leute aus der Lichtergasse **sind** umgezogen, genau so. Ihre Stadt heißt **Mittendrin**. Menschen und Kreaturen wohnen dort in denselben Häusern, weil ihnen nie jemand gesagt hat, dass man damit aufhören kann. Vera Gessen lehrt den Tauchgang, er führte bisher zu genau einem Ort.
- **Nicht wiederholen:** Tieflicht (Vergessenes wird Stein: hier klingt es), Gletscher (keine eingefrorenen Worte), Sanduhr (keine Uhren), Wrackbucht (Strandgut und Geister: das neue Schiff liegt tief, kopfüber, mit Musik), Möwe Sieben (keine Pumpen, Räder, Pegel), Unterfluss und Gezeitenbecken (Strömung trägt hier Blasen, nicht dich, eine Ausnahme in der Wogenwiese), Riffgarten im Park (Lagune von oben: der Buntriff ist ein Kessel von innen, andere Farben, andere Korallen). Nasse Gasse und Mondbucht bleiben, die Gasse bekommt nur eine Kellertreppe.
- **Nicht angerührt:** fünf Seiten, Lied mit acht Zeilen, Rat, drei Enden. Niemand hier unten verrät, wer das Versprechen gab, und es gibt keine neunte Zeile.

## 2. Regeln für alle
1. Texte kurz, trocken, mit Herz, **ohne Gedankenstriche**, kein Witz doppelt. Namen ein Wort, höchstens 12 Zeichen, nichts, was an Pokémon erinnert.
2. Jede Karte eigen in Grundriss und Aussehen, weich und rund. Gemalte Umgebung statt Schwarz (`UMGEBUNG` innen, gemalter Rand draußen).
3. Nichts Altes zurückbauen. Alte Stände laufen ohne Umrechnung, fehlende Felder gelten als leer.
4. Nur die kämpfende Kreatur bekommt Erfahrung. Wilde Wesen stehen verborgen im Seegras `,`. Fliegen nur Vögel, Wolken, Drachen.
5. **Kein `~` in Unterblau.** Es löst Ritt, Angeln und Spiegelung aus und kostet dreifachen Speicher (`FELDER_MAX` 11000).
6. **Kein `.` und kein `*` in Unterblau.** `zeichneWelt` malt auf beide rosa und gelbe Blümchen, in jeder Region. Sand ist `:`, Weg ist `=`, Seegras `,`, Koralle, Tang und Fels `#`. Nebenwirkung: `vergrabenOrt` findet nichts, hier ist also nichts vergraben. `schmuckdicht: 0`.
7. Unberührt: `js/02_wesen_gfx.js`, `js/02b_formen.js`, `js/02c_wesen_neu.js`, `js/05b_figuren.js` (andere Sitzung), dazu `js/06_spiel.js`, `js/07_kampf.js`, `js/09_update.js`, `version.json`. Neue Figuren per `Object.assign(LOOK, …)` in der eigenen Datei wie in `js/08j_halle_kueste.js` Zeile 265.
8. Finger, Tasten, Gamepad. Umhüllen nach `{ const alt = fn; fn = function (...a) { …; return alt(...a); }; }`. Die eigene Figur bleibt die letzte in der Zeichenliste. Jede Datei ist ein Block `{ }` und gibt höchstens einen Namen nach außen.
9. Eigene Kopie je Trupp, keine Git-Befehle, die etwas ändern, höchstens ein Browser. Bilder nach `$S/bilder/f28`, Zwischendateien nach `$S/w28/<trupp>_tmp`.

## 3. Fundament (eine Hand, zuerst)
- **Dateien leer anlegen und eintragen.** Die Buchstaben `04c`, `05l`, `06e_park`, `08p` gehören dem Park.

| Stelle in `index.html` | Dateien |
| --- | --- |
| nach der letzten `04*_` | `04d_meerwesen.js` |
| nach der letzten `05l_` | `05m_unterblau.js`, `05m_kopfueber.js`, `05m_stadt.js`, `05m_halle_glocken.js` |
| nach der letzten `06e_` | `06f_meerwesen_bild.js` |
| nach `08j_umgebung_hallen.js` | `08q_tauchen.js`, `08q_unterblau.js`, `08q_kopfueber.js`, `08q_stadt.js`, `08q_halle_glocken.js`, `08q_meerkarte.js` |

`08q_*` steht **vor** `08l_beete`, `08l_revanche`, `08l_leute`, `08m_karte`, `08n_sicht`. Was erst dort entsteht (`WEG_STEGE`, `flugNach`, `TRAINER`, `HUETER`), wird direkt in der alten Datei ergänzt (Abschnitt 12). `BLATT`, `WELT`, `KARTEN_ORTE`, `KARTEN_WEGE`, `KARTEN_HINWEIS`, `ZIELE`, `AUFGABEN`, `ZEICHEN` gibt es schon früher.
- **Platzhalter:** jede Karte aus Abschnitt 5 in richtiger Größe, Rand `#`, innen `:`, mit `titel`, `region: 'unterblau'`, `keinFlug: true` und allen Toren, dazu alle Innenräume.
- **`TAUCHEN` in `js/08q_tauchen.js`** (der eine Name nach außen, zuerst als Attrappe):
```
const TAUCHEN = {
  unten: (k) => !!k && k.region === 'unterblau',                      // auch Innenräume
  nass:  (k) => TAUCHEN.unten(k) && !(typeof k.trocken === 'function' ? k.trocken() : k.trocken),   // Ton gedämpft
  blase: (k) => TAUCHEN.nass(k) && !k.ohneBlase,                      // nur die Glockenhalle hat ohneBlase
  takt:  () => (bildNr % 480) / 480,                                  // der Atem: 0 bis 0.25 Blasen steigen
  wer:   () => null,                                                  // der Taucher, siehe 6.5
  stimmung: (k, kx, ky, dunkel) => {},                                // Blauton, Licht, Netz, siehe 6.3
  runter: async (ziel, x, y) => {}, rauf: async (ziel, x, y) => {},
};
```
`trocken: true` haben die Häuser in Mittendrin und der Lauschsaal. Die Glockenhalle hat `ohneBlase: true` und `trocken: () => fl('tor_halle_glocken')`.
- **`'unterblau'` in `NEULAND`** ergänzen: `js/08g_laender.js` Zeile 13 und `tools/kartentest.js` Zeile 8. Das regelt Tore ohne Holzbalken, Wuchtstoß-Sperre, Zielzeile von allein. Die Landeplätze, die dadurch entstehen, streicht Trupp 1 wieder (6.5).
- **`landBild('unterblau', …)`** als erster Farbwurf, mit `stimmung: (…a) => TAUCHEN.stimmung(…a)`. Weil es damit einen Eintrag in `BIO` gibt, sind die Glühwürmchen von `zeichneAtmo` schon aus. Einzelne Karten bekommen über `bio:` ein eigenes `landBild` (`ub_tang`, `ub_schiff`, `ub_stadt`, `ub_tief`), die Region bleibt.

## 4. Trupps und Dateien (keine Datei gehört zwei Trupps)
| Trupp | Baut | Schreibt in | Prüfung |
| --- | --- | --- | --- |
| **1 Tauchen und Halle** | Abstieg, Blase, Licht, Klang, alle Regeln unter Wasser, Glockenhalle | `08q_tauchen`, `05m_halle_glocken`, `08q_halle_glocken`, Eingriffe in `08g_hallen` | `TA`, `GL` |
| **2 Helle Wege** | Buntriff, Wogenwiese, Tangwald, Lauschsaal, Grundaussehen, Seegras, Summmuscheln | `05m_unterblau`, `08q_unterblau` | `UB` |
| **3 Schiff und Tiefe** | Kopfüber mit drei Decks, Schummergraben, Atemgrund, Schluss | `05m_kopfueber`, `08q_kopfueber` | `KO` |
| **4 Mittendrin** | Stadt, sechs Räume, Leute mit Tageslauf, Beete, Aufgaben | `05m_stadt`, `08q_stadt`, je ein Eintrag in `08l_beete` | `DU` |
| **5 Wesen und Buchhaltung** | acht Kreaturen, Karte, Ziele, Revanche, Becken im Park, Doku | `04d_meerwesen`, `06f_meerwesen_bild`, `08q_meerkarte`, Einträge in `08m_karte`, `08l_revanche`, `tools/liste.js`, `tools/lerntest.js`, `tools/vorschau.html`, `docs/` | `MW` |
- Den Abschnitt für `ABSCHNITTE` liefert jeder als Textdatei `$S/w28/<trupp>_test.py`. Eingesetzt wird er beim Zusammenführen, zusammen mit neuen Zahlen in `KU` und `RE`.
- Trupp 2 legt früh `UBMAL` in `08q_unterblau.js` ab (Koralle, Muschel, Halm, Blasensäule). Das ist sein einziger äußerer Name, `ubMuschel` hängt daran: `UBMAL.muschel(nr)`. Schiff und Stadt malen **eigene** Bausteine, sie sollen anders aussehen.
- Bis die Wesen da sind, stehen in Artenlisten und Teams Platzhalter aus dem Bestand (Schlüpf, Quallux). `wesenNr` wirft bei unbekannten Namen einen Fehler. Eingesetzt wird beim Zusammenführen.
- Trupp 1 bis 4 geben Trupp 5 je Kämpfer zwei Revanchesätze.

## 5. Die Karten
### 5.1 Übersicht
| Kennung | Titel | Größe | Stufen | Kern |
| --- | --- | --- | --- | --- |
| `ub_riff` | Buntriff | 40 × 30 | 38 bis 40 | heller Korallenkessel, Ankunft |
| `ub_wiese` | Wogenwiese | 46 × 24 | 38 bis 41 | weites Seegras, eine Welle läuft hindurch |
| `ub_tang` | Tangwald | 36 × 34 | 39 bis 42 | Wald mit schwankenden Stämmen |
| `ub_lausch` | Lauschsaal | 17 × 13 | 42 | geheim, innen, eine Muschel von innen |
| `ub_schiff` | Kopfüber | 38 × 28 | 40 bis 43 | Schiff von außen, Kiel nach oben |
| `ub_deck1`, `2`, `3` | Kielgang, Tanzsaal, Steuerhaus | 30 × 16, 28 × 22, 18 × 13 | 41 bis 43 | innen, alles verkehrt herum |
| `ub_stadt` | Mittendrin | 52 × 38 | keine wilden | Stadt am Meeresgrund |
| `ub_graben` | Schummergraben | 30 × 44 | 43 bis 46 | tief, dunkel, leuchtende Wesen |
| `ub_grund` | Atemgrund | 34 × 26 | 44 bis 47 | hier kommt der Atem heraus |

Räume in Mittendrin: `rasthaus_ub`, `ub_kram`, `ub_haus_a`, `ub_haus_b`, `ub_haus_c`, `ub_glocke`, `halle_glocken`. Draußen zusammen rund 8800 Felder, größte Karte 1976, alles ohne Wasseranteil: unter der Speichergrenze.
### 5.2 Tore unter Wasser
| Paar | Tor und Ankunft hin | Tor und Ankunft zurück |
| --- | --- | --- |
| Riff, Wiese | `ub_riff` (39,14) nach (1,12) | `ub_wiese` (0,12) nach (38,14) |
| Riff, Tang | `ub_riff` (18,29) nach (20,1) | `ub_tang` (20,0) nach (18,28) |
| Wiese, Schiff | `ub_wiese` (45,10) nach (1,15) | `ub_schiff` (0,15) nach (44,10) |
| Wiese, Stadt | `ub_wiese` (30,23) nach (24,1) | `ub_stadt` (24,0) nach (30,22) |
| Tang, Stadt | `ub_tang` (35,20) nach (1,18) | `ub_stadt` (0,18) nach (34,20) |
| Stadt, Graben | `ub_stadt` (38,37) nach (14,1) | `ub_graben` (14,0) nach (38,36) |
| Graben, Grund | `ub_graben` (16,43) nach (20,1) | `ub_grund` (20,0) nach (16,42) |

Ein Rundweg (Riff, Wiese, Stadt, Tangwald), Schiff und Graben sind Abstecher. Wege dürfen am Rand drei Felder breit sein, dann bekommt jedes sein Tor.
### 5.3 Auf und ab: Stellen auf den alten Karten
Am Raster geprüft: alle Felder oben sind `~`, frei von `taten`, Toren, Figuren und Funden, ebenso das Feld darunter.

| Dunkle Stelle | Taucht nach | Steigblasen | Auf bei | Da, sobald |
| --- | --- | --- | --- | --- |
| `inselkette` **(12,18)** | `ub_riff` (8,10) | (8,9) | (12,19) | immer |
| `wrackbucht` **(28,14)** | `ub_schiff` (30,7) | (30,6) | (28,15) | `ub_auf_schiff` (einmal von unten aufgestiegen) |
| `klippenweg` **(27,12)** | `ub_stadt` (46,9) | (46,8) | (27,13) | `ub_auf_stadt` (ebenso) |
- **Kellertreppe:** `versunken` **(19,8)** (freier Boden, man steht auf (18,8)), Ereignis `ubGasse`, nach `ub_tang` (3,6); zurück über `ub_tang` (2,6) nach `versunken` (18,8). Da, sobald `warIn('ub_stadt')`. „Eine Kellertreppe. Auf der ersten Stufe steht mit Kreide: MITTE, bitte hier entlang.“

Stelle zwei und drei und die Treppe trägt `betreten` erst dann in `k.taten` und `k.extras` ein, wenn ihre Bedingung gilt. Vorher sieht man nichts, und `rufen` und die Karte verraten nichts. Die alten Raster bleiben, wie sie sind.
### 5.4 Grundrisse
- **Buntriff.** Ankommen und staunen. Runder Sandplatz in der Mitte (18..24, 12..17) mit Tischkoralle, drei Wege gehen davon ab wie Blütenblätter.
  - Ankunftslichtung (5..11, 6..12) mit Steigblasen auf (8,9). Norden (14..30, 3..8): Orgelpfeifen aus Röhrenkorallen, jede gibt im Atemtakt ihren Ton, sobald man näher als drei Felder ist.
  - Osten: Sandweg zum Tor, links und rechts Seegras (30..36, 9..12) und (29..35, 17..21). Süden: Korallentor zum Durchgehen (17..19, 23..24). Südosten (31..36, 24..27): Sackgasse mit Fund und Riesenmuschel. Dreimal angestupst klappt sie zu: „Sprechstunde beendet.“ Fischschwärme weichen der Figur aus.
- **Wogenwiese.** Weit und flach. Der Weg ist eine liegende Welle: (0,12), (12,7), (24,16), (36,9), (45,10), nach Süden Abzweig (29..31, 14) zum Tor (30,23).
  - **Besonderheit:** Alle acht Sekunden läuft eine Welle durchs Gras, von Westen nach Osten. Zwei Sekunden lang sieht man dann, **wo** etwas steht: nur den Schatten, nie wer es ist.
  - Strömungsband `strom`, y 18 bis 19, x 6 bis 26 nach Osten, setzt auf (27,18) ab. Zurück zu Fuß. Muschelhügel mit Fund (38..43, 3..6).
- **Tangwald.** Hoch, grün und golden. Weg als lockeres Z: (20,0), (20,7), (9,9), (9,17), (24,19), (35,20).
  - Westen (2..6, 4..9): Kellertreppe und ein alter Laternenpfahl. Mitte (14..18, 12..15): Webstuhl aus Tang, Wencke webt Vorhänge, die sich selbst zuziehen. Süden (4..30, 24..31): drei runde Kammern voll Seegras, zwei davon hinter Tangvorhängen für die Schneise (nur Funde).
  - (5,29) dicke Muschel: drei Töne nachsummen (Leuchtpunkte zeigen sie auch), Ereignis `ubLauschTor`, nach `ub_lausch` (8,11), zurück durch das Tor (8,12) nach (5,30). Hinweis von Nuschel: „Die dicke Muschel macht nur auf, wenn man ihr nach dem Mund redet.“ `#` steht nie direkt südlich vor etwas zum Ansprechen, früh `sichttest.py`.
- **Lauschsaal** (`innen`, `trocken`, `geheim`). Perlmuttspirale, eine Runde bis (8,5). Dort ist es ganz still, kein Lied, und nach drei Sekunden hört man die eigene erste Kreatur atmen. Glanzplatz `glanz: ['Blubbel', 42]` mit `glanzPlatz` wie an den anderen geheimen Orten.
- **Kopfüber.** Der Dampfer „Zugabe“, Kiel nach oben, über fast die ganze Breite (6..33, 8..17), rostrot und elfenbein auf hellem Sand.
  - Weg von (1,15) um den Bug auf die Südseite (4..34, 19..21). Leck auf (20,18), davor (20,19). Tafel: „Rettungsboote: alle weg. Fahrgäste: alle an Land. Schirme: siebzehn vergessen.“ **Niemand ist hier umgekommen.**
  - Schornsteine stecken wie Pfähle im Sand (12,22), (17,23), (22,22), aus dem mittleren blubbert es im Takt. Seegras (6..30, 23..26). Schraubentunnel (Spalte 31, y 18 bis 8) hinauf zu den Steigblasen (30,6), neben der Schiffsschraube fahren Fische Karussell.
- **Die Decks** (`innen: true`, nass, mit Blase). Man läuft auf den Decken, über einem hängen Teppiche, Tische und ein sehr überraschter Topfkuchen. Je tiefer man klettert, desto weiter oben im Schiff ist man.

| Raum | Rein und zurück | Weiter | Idee |
| --- | --- | --- | --- |
| Kielgang | Leck nach (4,14), Tor (4,15) nach `ub_schiff` (20,19) | (27,0) nach Tanzsaal (14,20) | links Rippen wie in einem Wal, rechts ein Gang mit sieben Kabinentüren, Klinken ganz oben, drei offen. Seegras in den Ecken |
| Tanzsaal | (14,21) nach Kielgang (27,1) | (3,0) nach Steuerhaus (9,11) | fünf Kronleuchter stehen wie Bäume im Raum und brennen noch, hinten die Bühne |
| Steuerhaus | (9,12) nach Tanzsaal (3,1) | Fenster (16,6), `taten` `ubFenster`, nach `ub_schiff` (32,20) | Steuerrad an der Decke, Fenster in den Sand, Schiffsglocke |
- **Mittendrin.** Dicht, rund und warm: außen Ultramarin, innen Bernstein. Häuser aus Schneckenhäusern, umgedrehten Booten, Amphoren und Bootsglocken, Seilbrücken, Laternen aus dickem grünen Glas.
  - **Wahrzeichen: die Große Glocke** auf dem Markt (22..30, 13..19), eine kupferne Taucherglocke, elf Felder hoch, an einer Kette, die oben im Blau verschwindet. Niemand weiß, woran. Im Atemtakt hebt sie sich eine Handbreit. Darunter `ub_glocke`, Tür (26,19).
  - Links war die Straße der Menschen geplant, rechts die der Kreaturen. Dann haben alle in der Mitte angefangen, darum ist es dort so eng. Die Ränder sind Gärten.
  - Halle (38..45, 11..16) Tür (41,16). Rasthaus „Zur Luft“ (14..19, 11..15) Tür (16,15). Kramladen (33..37, 21..25) Tür (35,25). Häuser a (6..11, 21..25) Tür (8,25), b (15..20, 26..30) Tür (17,30), c (42..47, 24..28) Tür (44,28).
  - Steigblasen (46,8), daneben Bank (45,10) und Schild „Nach oben. Bitte Mund zu.“ Beete unter Glasglocken bei (9..11, 31).
  - Zwölf bis sechzehn weitere Häuser ohne Tür in zwei Ringen, Tangallee vom Westtor zum Markt, Treppe zum Südtor (36..40, 32..37), an der es dunkler wird.
- **Schummergraben.** Wendeltreppe aus Simsen: (14,0), (24,9), (5,18), (23,28), (10,36), (16,43). `dunkelheit: 1`, `stumm: 1` (sonst rieseln die bunten Sporen aus dem Tieflicht).
  - Alles, was leuchtet, leuchtet im Atemtakt. In den dunklen vier Sekunden sieht man weniger, nie nichts: Der Weg hat blasse Punkte. Leuchten hilft, ist nie Pflicht. Das Gras heißt Fadengras und glimmt blau an den Spitzen.
  - Ein Fenster in der Wand (y 20 bis 24), hinter dem etwas sehr Großes vorbeizieht. Erst ein Auge, dann sehr lange nichts. Kein Kampf, keine Erklärung.
- **Atemgrund.** Runde Senke, milchig blau von unten beleuchtet. Mitte (15..19, 11..14): die **Altmuschel**. Sieben Spalten darum: (17,6), (24,8), (27,14), (23,19), (12,20), (7,14), (10,8). Hier spielt der Schluss.
### 5.5 Wer wo lebt
Alle vom Typ Flut, **fett** heißt neu und nur hier. Form: Name, von, bis, Gewicht, Zusatz.

| Karte | Zahl | Arten |
| --- | --- | --- |
| Buntriff | 8 | **Kräusel** 38 39 16, **Prustel** 38 39 14, Riffast 38 39 12, Sandstern 38 39 12, Kneifzang 38 39 12, Korallkron 39 40 8, Quallux 38 39 10 nacht, Perlmuta 39 40 5 selten |
| Wogenwiese | 9 | **Kräusel** 38 40 16, **Lauschel** 38 40 12, Schlüpf 38 40 14, Tintling 38 40 14, Gleitwog 39 40 8, Tortugar 40 41 6, Fahl 38 40 10 nacht, Fünfarm 40 41 4 selten |
| Tangwald | 9 | **Prustel** 39 41 14, **Lauschel** 39 41 14, Dammwerk 39 41 10, Spiralon 40 42 12, Paddel 39 41 12, Bleicholm 40 42 10 nacht, Teichlord 41 42 5 selten, **Fransolin** 42 42 3 selten |
| Kopfüber | 8 | **Lauschel** 40 42 12, Klabaut 40 42 14, Nesselkron 41 43 10, Zuckaal 41 43 12, Krakonos 41 43 10, Wrackspuk 42 43 8 nacht, **Plustrich** 42 43 4 selten |
| Kielgang | 4 | Klabaut 41 42 16, Klappschal 41 42 12, Tränchen 41 42 12, Nixengeist 42 43 6 selten |
| Schummergraben | 9 | Ködrich 43 45 16, Tiefglimm 43 45 16, Tastfisch 43 44 14, Bleicholm 43 45 12, Krakonos 44 46 10, Kiemling 43 45 8, **Nachhorn** 45 46 4 selten |
| Atemgrund | 7 | Tiefglimm 44 46 16, Nixengeist 44 46 14, Wrackspuk 44 46 12, **Nachhorn** 45 47 6, Reißkiefer 45 47 6, **Blubbel** 45 45 3 selten |
- **In keine Karte dürfen:** Haifürst, Pfeilgift, Stromotter, Lotosia, Riffknack, Tiefenlock, Brandungar, Moorwatz, Moorunke. Sie gibt es nur an der Angel, und `AN` verlangt je Land mindestens eine solche Art (gerechnet, der Park braucht Nesselkron und Korallkron schon auf). Ebenso nicht: Lagunix, Tiefenahn, Tiefenwal, Tiefenkron.

## 6. Tauchen (Trupp 1)
### 6.1 Wann
Gebraucht werden Schwimmritt (Rohrbert), Tauchgang (Vera, ab Stufe 37) und der besuchte Leuchtturm, denn erst dann trägt einen das Wasser der Inselkette (`RITT_ZU.inselkette`). Das Ende der Geschichte ist nicht nötig. Unterblau liegt zwischen Splitterküste und Aschenland, die Halle wächst mit.
Vera, nach dem Tauchgang, bei alten Ständen beim nächsten Ansprechen: „Draußen bei der Inselkette ist das Meer an einer Stelle dunkler. Ich habe dort etwas verloren. Oder es mich.“ Netzkind: „Bei den Inseln summt es unter meinem Bauch.“
### 6.2 Der Abstieg
1. **Oben** ein weicher ovaler Fleck, 3 × 2 Felder, tiefblau, der Lichtrand dreht sich langsam. Im Atemtakt ein Dutzend Blasen und ein tiefer Ton. Schwimmt man darauf, sagt `kurzmeldung`: „Hier geht es tief hinunter. Drück A.“ Nichts hält einen auf.
2. **A** darauf oder davor: `ubAbstieg`. Es taucht das Reittier, wenn es den Tauchgang kann, sonst nimmt `werKann('Tauchgang')` seinen Platz ein (`platsch`). Kann es niemand: „<Name> hält den Kopf hinein und kommt mit einem Schnurrbart aus Schaum zurück. Noch zu klein für so viel Wasser.“ Fehlt die Wegkunst: `kunstFehlt('Tauchgang')`.
3. Nur beim ersten Mal die Frage „Mit <Name> hinuntertauchen?“ (`ub_getaucht`).
4. **90 Bilder:** Beide sinken, die Blase schließt sich von unten nach oben um die Figur, der Schirm läuft von oben blau voll, Blasen steigen, vier Lichtbahnen werden schmaler. Dazu die sechs fallenden Töne der Boje, jeder länger als der vorige. A überspringt ab dem zweiten Mal. Unten dasselbe rückwärts, Sand wirbelt.
- **Hinauf:** Steigblasen sind eine immer bewegte Säule, zwei Felder breit, mit runder Muschel am Boden (`ubSteig`). „Nach oben?“, 60 Bilder, oben sitzt man wieder auf der Kreatur: `rittMit` **vor** `starteWechsel` setzen. Kann niemand im Team mehr schwimmen, geht es nach `fundhafen` (27,19) auf den Steg: „Die Blase hält bis zum Steg. Dann macht sie Plopp und tut, als wäre nichts gewesen.“ **Man ist unten nie gefangen,** Steigblasen fragen nach nichts.
### 6.3 Bild
- **Blase:** 84 feine Punkte breit, zwei Lichtbögen, dünner Schatten, wabert höchstens einen Punkt über 90 Bilder. Beim Laufen hängt sie einen Punkt nach und verliert kleine Blasen. Zwei Einträge in `W.dinge` mit `get px()` und `get py()` (Vorbild `anlaufStaub`, `js/08k_wege_wald_stufen.js` Zeile 214): hintere Hälfte `tief: 0`, vordere `tief: 2`. Das Gesicht bleibt frei. `08g_hallen` setzt `W.dinge` bei jedem `betreten` auf null, darum legt der eigene `betreten`-Umschlag sie **nach** `alt()` neu an. Andere Leute bekommen eine kleinere, fertig gemalte Blase.
- **Licht und Farbe** in `TAUCHEN.stimmung`, das `landBild` vor allem anderen aufruft: Blauton über `NEBEL` mit `lichtLoch` um Figur und `k.glueh` (genau wie der Zweig `tief` in `js/08d_biotop_bild.js`), damit Lampen warm bleiben. Stärke `k.blau`: Riff 0,08, Wiese 0,10, Stadt 0,12, Tang 0,14, Schiff 0,16, Grund 0,24, Graben 0,34. Darüber höchstens fünf schräge Lichtbahnen und ein Lichtnetz (ein Bild 256 × 256, zweimal versetzt, Deckkraft 0,10), beides vorgemalt und nur verschoben. Abends kupfern, nachts silbern und dünn. `LAND.stimmung` läuft nicht in Innenräumen: für die Decks ruft der eigene `zeichneStimmung`-Umschlag nur Blauton und Schwebstaub auf.
- **Grüne Blättchen** aus dem Gras: In `stimmung` die Farbe aller Einträge in `W.blaetter` auf helles Blau setzen. `zeichneWelt` wird nicht umhüllt.
- **Bewegung:** Weiches schwankt im Atemtakt, versetzt nach x. Vier vorgemalte Stellungen je Ding, keine Animation je Feld. Ziel am iPad: höchstens ein Viertel teurer als ohne Wirkung, gemessen mit `$S/schneller.js`, zuerst im Graben.
### 6.4 Klang
`ton` umhüllen, nur bei `TAUCHEN.nass(W.karte)` und ohne offenes Menü, sonst unverändert durchreichen:
- `square` wird `triangle`, `sawtooth` wird `sine`, Dauer mal 1,7, Lautstärke mal 0,8, alles über Ton 84 eine Oktave tiefer. Klicks unter 0,06 s bleiben, wie sie sind.
- Nachhall: `ton` hat keine Verzögerung und geht direkt an den Ausgang, also zweimal `setTimeout` (380 ms mit einem Drittel, 760 ms mit einem Zehntel), direkt über `alt`. Höchstens zwölf offen, beim Auftauchen und bei Wechsel in einen trockenen Raum gelöscht.
- Lieder in `LIEDER`: `unterblau` (langsam, viele Pausen, rückwärts drei Töne aus `titel`), `mittendrin` (warm, Dreiertakt), `tiefe` (fast nur Bass im Atemtakt), `zugabe` (Walzer, der **vor dem letzten Ton abbricht** und von vorn beginnt), `glocken` (Halle).
### 6.5 Was jedes Alte unter Wasser tut
| Sache | Unter Wasser |
| --- | --- |
| **Kampf** | Regeln, Werte, Erfahrung unverändert, jeder darf kämpfen. Drei Hintergründe (hell, grün, tief) über einen eigenen Umschlag von `kampfHintergrund`, denn `landBild` merkt sich nur einen je Region. Eine große Blase um beide Plätze. Einmal: „Die Blase wird groß genug für alle. Sogar für die Glut. Sie schaut trotzdem misstrauisch.“ |
| **Begleiter** | `TAUCHEN.wer()`: der Erste, wenn er vom Typ Flut ist, sonst das Tier, das getaucht hat, sonst irgendeins vom Typ Flut, sonst niemand. Nur die Anzeige wechselt (`maleBegleiter`), das Team nie. `gangart` umhüllen: unter Wasser schwebt jedes Wesen vom Typ Flut. Ist der Taucher nicht der Erste, sagt Ansprechen: „<Name> macht drei Blasen. Das heißt wohl Ja.“ Freundschaft zählt weiter für den Ersten. In den Decks malt das Spiel keinen Begleiter (`innen`): Er wartet am Leck und dreht Runden. |
| **Surfen, Angeln** | Gibt es unten nicht, kein `~`, kein Eingriff nötig. Fiete dazu: „Angeln? Hier unten bist du der Köder.“ |
| **Fliegen** | Alle Karten `keinFlug`. `windritt` und `flugNach` mit eigenem Satz: „<Name> macht die Flügel auf und bekommt Wasser hinein. Erst auftauchen.“ **Nach** Unterblau fliegt niemand: `landeplaetze` umhüllen und alles mit Region `unterblau` streichen, denn `rasthaus_ub` wäre sonst von allein ein Landeplatz. `flugNach` dorthin: „Dorthin fliegt kein Vogel. Er müsste tauchen.“ |
| **Rasten** | `rasthaus_ub` ganz normal. Wer verliert, wacht auf, wo er zuletzt gerastet hat, auch oben. |
| **Karte** | Eigenes Blatt „Blau“, Wege und Pfeil laufen über `WEG_STEGE` durch die dunklen Stellen. |
| **Wuchtstoß** | Vier Felsen `^` an Nebenstellen. `felsStoss` eigene Fassung für Unterblau: Der Fels **steigt** weg, Feld wird `:`, darunter nur Dinge oder ein Wesen vom Typ Flut. „Der Fels ist oben. Hoffentlich ist oben niemand.“ |
| **Ruf** | Wie oben. In die Liste in `rufen` kommt `ubAbstieg: !warIn('ub_riff')`. |
| **Leuchten, Beutel, Eier, Speichern** | Wie immer. Unten gespeichert lädt unten, mit Blase. Kein Luftvorrat außer in der Halle. |
| **Wetter** | Aus. Dafür rieselt feiner heller Staub. |
- **Trupp 1 umhüllt:** `ton`, `zeichneStimmung`, `kampfHintergrund`, `maleBegleiter`, `gangart`, `ansprechen`, `angekommen`, `betreten`, `landeplaetze`, `windritt`, `felsStoss`. **Nie:** `frei`, `kampf`, `ereignis`, `starteWechsel`, `zeichneWelt`.

## 7. Die Glockenhalle (Trupp 1)
`halle_glocken`, 23 × 22, Tür in `ub_stadt` (41,16), Ankunft (11,19). Hüterin **Marianne Graben**, über dem Kopf „Marianne“: sehr alt, sehr freundlich, Taucheranzug mit Blumenmuster. Nach jedem Satz macht sie eine Pause, weil man das Echo abwarten muss.
- **Idee.** Die Halle steht voll stillem Wasser, die Blase passt nicht durch die Tür. Du hast **13 Schritte** Luft. Luft gibt es unter Glocken, Glocken füllen sich mit Blasen, und Blasen gehen dorthin, wohin die Strudelmuscheln sie schicken.
  - Zwei Quellen, vier Muscheln mit je drei Stellungen (zu, eins, zwei), A dreht weiter. **1:** eins füllt C, zwei geht zu Muschel 2. **2:** eins füllt F, zwei die linke Hälfte von E. **3:** eins füllt D, zwei geht zu Muschel 4. **4:** eins verpufft hübsch unter der Decke, zwei füllt die rechte Hälfte von E.
  - Eine Glocke ist nur voll, solange Blasen zu ihr gehen. B und der Haken A haben immer Luft. Unter Luft ist der Atem wieder ganz voll, und die Halle merkt sich die Muscheln.
  - Geht die Luft aus, treibt man zur letzten Glocke zurück, die Muscheln stehen wieder wie dort. Kein Schaden, kein Geld weg, kein schwarzes Bild. Stehen, Reden, Kämpfen, Drehen kosten nichts. Keine Uhr.
  - E auf beiden Seiten voll: Gitter `g` bleibt für immer oben (`tor_halle_glocken`), die Halle ist voll Luft, auch der Ton ist wieder klar.
  - Muscheln und Atem werden **nicht** gespeichert. Wer in der Halle lädt oder neu hereinkommt, steht am Haken A mit voller Luft und allen Muscheln auf zu.
```
     0         1         2
     01234567890123456789012
 0   |||||||||||||||||||||||
 1   |||||||||||||||||||||||
 2   |||||||_________|||||||
 3   |||||||____H____|||||||     H = Marianne
 4   |||||||_________|||||||
 5   |||||||||||g|||||||||||     g = Gitter
 6   ||___||||_____||||___||
 7   ||_______|_E_|__F____||     E = Große Glocke
 8   ||_2_||__|___|__||_4_||     1 bis 4 = Strudelmuscheln
 9   ||___||__||_||__||___||
10   ||||_||_________||_||||
11   ||||_||||_|_|||||__||||
12   ||_____||_|_||___|___||
13   ||__C__||_|_||__D____||     B C D F = Glocken
14   ||_____||_|_||_______||
15   ||||_||||_|_||||_||||||
16   ||_____||_|_||_____||||
17   ||_1_______B______3__||
18   ||_____||_____||_____||
19   |||||||||__A__|||||||||     A = Haken
20   ||||||||||_m_||||||||||
21   |||||||||||||||||||||||
```
- **Gerechnet** mit `$S/meer_halle_probe.js` (`node meer_halle_probe.js 13 1`; maßgeblich ist das Raster in dieser Datei): lösbar in 119 Schritten, von allen 81 Muschelstellungen aus, mit 11 gerade noch, mit 10 nicht, mit 14 fällt der Umweg über F weg. **Darum 13.** Lösung: 1 auf eins, C, 2 auf eins, C, 1 auf zwei, B, 3 auf eins, D, 4 auf zwei, F, D, 3 auf zwei, B, 1 auf eins, C, 2 auf zwei, C, 1 auf zwei, B, E.
Der Kniff: Die linke Seite hilft der rechten. Man **sieht** es, Lichtrohre am Boden zeigen, wohin gerade gepustet wird. Die Luft ist keine Zahl: kleine Blasen im Kreis um den Kopf, je Schritt platzt eine, unter vier wird der Ton höher. Schild am Haken: „Blasen bitte hier anhängen. Sie bekommen dieselbe zurück. Meistens.“ und „Dreizehn Schritte. Wer vierzehn sagt, hat gelogen.“
- **Drei Schüler** stehen **neben** ihrer Glocke, nicht darunter: **Ebba (2,14)** Kräusel, Dammwerk; **Hein (20,14)** Prustel, Tortugar; **Antje (20,6)** Lauschel, Bleicholm. Mit diesen drei Feldern als Wand nachgerechnet: gleiche Lösung, gleiche 119 Schritte, kein Festfahren. Keine `sicht`, Kampf nur auf Ansprechen mit `frage`.
- **Marianne:** `hallenTeam(44, [['Plustrich', -1], ['Fransolin', 0], ['Tiefglimm', 0], ['Nixengeist', 0], ['Nachhorn', 1]])`, Geld 4300. Ziel 55 bis 80 von 100 Siegen gegen ein passendes Team.
  - Vorher: „Ach. Du atmest ja noch. Schön. … Setz dich ruhig auf die Luft.“ „Ich bin Marianne Graben. Ich bin sehr tief. … Das sagen alle.“
  - Danach: „Weißt du, warum die Glocke läutet, wenn niemand zieht? … Ich auch nicht. Aber jetzt hören wir es beide.“
  - Belohnung: Perlzeichen, 3 Goldsiegel, eine Flutperle. **Keine neue Wegkunst.** Flagge `zeichen_blau`.
```
ZEICHEN.push({ name: 'Perlzeichen', biotop: 'Unterblau', bild: 'perle', wer: 'Marianne', look: 'marianne', ort: 'Mittendrin', karte: 'ub_stadt', spaet: true,
  wo: 'In Mittendrin am Meeresgrund läutet eine Halle ohne Seil. Darin wartet Marianne.',
  ratText: 'So hell hier. … Und so trocken. Ich habe mir einen Eimer mitgebracht.' });
ABZEICHEN.perle = () => …;   // 30 x 32: offene Muschel, Perle, Ring aus Blasen
```

## 8. Neue Kreaturen (Trupp 5)
Acht Stück, in dieser Reihenfolge ans Ende von `WESEN`. **Nummern nie fest schreiben:** Nach dem Park wären es 400 bis 407, immer `WESEN.length`. Muster `js/04b_kueken.js` (`WESEN.push({ ...g, … })`), `fam` neu, `feats: { x: [] }`, am Ende `WESEN_ANZAHL = WESEN.length - 1`. `g` ist die Vorlage, aus ihr kommen `tier`, `ep`, `wachs`, `geschl`. Werte: KP, Angriff, Verteidigung, Spezialangriff, Spezialabwehr, Tempo.

| Name | Typ | `arche` | Vorlage | Werte (Summe) | Wird zu | Fang |
| --- | --- | --- | --- | --- | --- | --- |
| **Kräusel** | flut, ranke | kugel | Schlüpf | 52 46 48 60 52 47 (305) | Fransolin, Level 41 | 190 |
| **Fransolin** | flut, ranke | stern | Zuckaal | 76 68 72 96 84 84 (480) | | 90 |
| **Prustel** | flut | fisch | Riffast | 58 52 60 44 50 31 (295) | Plustrich, Level 40 | 190 |
| **Plustrich** | flut | fisch | Korallkron | 88 76 96 58 70 42 (430) | | 90 |
| **Lauschel** | flut, schall | krebs | Schlüpf | 48 40 66 58 60 34 (306) | Nachhorn, `{ art: 'vertraut', lv: 40 }` | 190 |
| **Nachhorn** | flut, schall | krebs | Zuckaal | 78 62 98 98 90 54 (480) | | 90 |
| **Blubbel** | flut, sturm | qualle | Perlmuta | 70 40 62 88 90 90 (440) | einzeln | 90 |
| **Girlandra** | flut, funke | qualle | Brandungar | 92 60 74 108 92 76 (502) | einzeln | 60 |

Einzelne brauchen `k: 0, n: 1`, `erste` ist die eigene Nummer. Flut mit Schall gab es noch nie.
- **Kräusel.** Ein junger Federstern, eingerollt wie frischer Farn: ein grünes Knäuel, oben eine offene Locke, darunter zwei Augen, rosa Füßchen. „Rollt sich bei jedem Geräusch zusammen. Danach schaut es nach, ob es wenigstens ein schönes Geräusch war.“ **Fransolin.** Der Federstern, ganz aufgegangen: zwölf lange, gefiederte Arme, die nacheinander schwingen. „Tanzt mit zwölf Armen. Zwei davon kennen die Schritte, der Rest schaut ab.“ Weder flach wie Sandstern und Fünfarm noch gerüscht wie Rüschel im Park.
- **Prustel.** Kugelfisch, Backen voll, Augen zugekniffen. „Verkneift sich seit dem Schlüpfen das Lachen. Worüber, hat Prustel vergessen. Das macht es nur schlimmer.“ **Plustrich.** Groß, rund, weiche Stacheln, sehr würdevoll. „Hat genug Luft für zwei. Wer vor Plustrich erschrickt, bekommt etwas davon ab.“
- **Lauschel.** Einsiedlerkrebs in viel zu großer Muschel, ein Auge schaut heraus. „Zieht nur in Muscheln, in denen schon ein Lied wohnt. Lauschel zahlt keine Miete, es summt die zweite Stimme.“ **Nachhorn.** Das Haus passt jetzt, es ist ein Horn, in das er bläst. „Bläst einen Ton und wartet, bis er zurückkommt. Manche sind seit Jahren unterwegs. Nachhorn wartet.“
- **Blubbel.** Luftblase mit Gesicht, darin eine kleine zweite, die auch schaut. „Eine Luftblase, die nicht nach oben will. Oben, hat Blubbel gehört, hört man auf.“ **Girlandra.** Lange Staatsqualle, viele Lampen an einer Schnur, keine zwei gleich. „Sieht aus wie ein Fest und ist eine Wohngemeinschaft. Über die Farbe wird jeden Abend abgestimmt.“ Nicht wild, sie wartet am Atemgrund.
- **Zeichnen** in `06f_meerwesen_bild.js` von Hand wie in `js/06e_kueken_bild.js`: je Wesen `v` (vorn, Blick nach links) und `r` (hinten, Blick nach rechts), `lauf` nur für Lauschel und Nachhorn. `p.zu`, `p.m`, `p.L` und Glanzfarben übernehmen. Die Helfer (`schlauch`, `wolke`, `punkt`, `blick`, `auge`) abschreiben, nicht herausziehen. Umhüllt werden `wesenCanvas`, `gangBild`, `maleGang` mit Weitergabe an die alte Kette samt Park. Vergleichsbild mit `$S/angel/neu/mosaik.js`.
- **Mitziehen:** zwölf bis vierzehn Attacken bis Level 60 (auch Flut mit Schall und Flut mit Ranke prüfen), keine der acht als Überraschungsei in `js/08o_eier.js`, feste Dateilisten in `tools/liste.js`, `tools/lerntest.js`, `tools/vorschau.html`. Drittes Ende bleibt bei 120 gebundenen.

## 9. Geschichte und Aufgaben
### 9.1 Hauptfaden „Unterblau“ (`ZIELE.push`, `region: 'unterblau'`, `da: () => fl('zeichen_fund') && warIn('leuchtturm')`)
| Nr | Schritt | Fertig | Trupp |
| --- | --- | --- | --- |
| 1 | „Reite vor der Inselkette zu der dunklen Stelle und tauch hinunter.“ | `warIn('ub_riff')` | 1 |
| 2 | „Unten summt etwas. Finde drei Summmuscheln und hör sie an.“ | drei Muscheln | 2 |
| 3 | „In Mittendrin weiß man, woher das Summen kommt. Frag Senta unter der Großen Glocke.“ | `ub_senta` | 4 |
| 4 | „Hol dir in der Glockenhalle bei Marianne das Perlzeichen.“ | `zeichen_blau` | 1 |
| 5 | „Auf dem Schiff Kopfüber hört seit hundert Jahren ein Lied nicht auf. Finde den letzten Ton.“ | `ub_zugabe` | 3 |
| 6 | „Durch den Schummergraben zum Atemgrund. Dort liegt die Altmuschel.“ | `ub_fertig` | 3 |

4 und 5 in beliebiger Reihenfolge. Der Graben ist offen, nur die Altmuschel wartet auf beide: „Sie ist zu. Sie hört dir zu, aber sie hat noch keine Lust.“ Fertigsatz: „Was oben keiner mehr summt, wird unten nicht leiser. Manchmal steigt etwas davon wieder hinauf.“
- **Senta:** „Alles, was einer summt und dann vergisst, wird schwer und sinkt.“ „Hier unten kommt es an. Meistens nachts. Man gewöhnt sich ans Klirren.“ „Und wir passen auf, dass es weiterklingt. Einer muss ja mitsummen.“ Zur Luft: „Lange kam keine mehr von unten. Da haben wir geflüstert, um zu sparen. Jetzt atmet er wieder, und keiner hier kann noch leise sein.“ Nach dem Ende (`fl('ende')`): „Oben ist es auch wieder besser geworden, sagt das Klirren. Es klirrt weniger.“ Mehr Bezug auf die Enden gibt es nicht.
- **Das Schiff „Zugabe“.** Auf der Bühne steht Kapellmeister **Theobald** mit vier Instrumenten, in denen Lauschels sitzen. „Das Publikum hat nie aufgehört zu klatschen. Da kann man doch nicht einfach aufhören!“ Der Beifall steckt in Muschel 8, der letzte Ton hängt in der Schiffsglocke im Steuerhaus.
Rätsel: Der Walzer bricht nach vier Tönen ab. Diese vier zupft man an den fünf Kronleuchtern nach, der fünfte Ton ist der der Schiffsglocke (vorher dort anhören). Jeder Leuchter leuchtet beim Klingen in seiner Farbe, es geht also auch ohne Ton. Falsch heißt: von vorn, die Kapelle hustet. Danach drei Sekunden Stille. Dann klatscht **eine** Kreatur. Es ist deine. „Danke. Jetzt habe ich Hunger.“ Theobald zieht ins Rasthaus.
- **Atemgrund.** Die Altmuschel öffnet sich im Takt. Darin liegt kein Schatz und keine Zeile, sondern der Klang deines ersten Tages: Schritte auf Holz, eine Tür, ein Ruf, dann die Stimme deiner ersten Kreatur (`SP.flags.starter`, fehlt sie: „eine kleine Stimme, die du kennst“). „Du hast das längst vergessen. Es hat dich nicht vergessen.“ Mitnehmen oder dalassen, beides ist richtig und ändert nur einen Satz bei Senta. Danach steigen aus allen Steigblasen manchmal drei Töne mit hinauf, und Lisbeth in Fundhafen sagt: „Heute Nacht hat das Meer gepfiffen. Eine ganze Melodie. Ich habe mitgemacht.“ Von da an wartet hier Girlandra (`hueter('Girlandra', 46, …)` aus `js/08e_biotope.js`).
### 9.2 Zwölf Summmuscheln (Trupp 2 baut `UBMAL.muschel(nr)`, jeder setzt die auf seinen Karten)
A davor: vier Töne und ein Satz. Flaggen `ub_m1` bis `ub_m12`. Nach 4: 3 Heiltee und ein Goldsiegel. Nach 8: eine Flutperle. Nach 12: der **Muschelkamm** (Andenken), und Mittendrin summt nachts dein Lied.
- **1** Buntriff (12,14) „Ein Wiegenlied. Die zweite Strophe fehlt. Da ist wohl schon jemand eingeschlafen.“ **2** Buntriff (34,25) „Die Klingel von einem Laden, der längst zu ist. Kundschaft!“
- **3** Wogenwiese (13,5) „Jemand pfeift nach einem Hund. Man hört ihn schon kommen.“ **4** Wogenwiese (41,4) „Zwei üben ein Lied. Sie hören beim selben falschen Ton auf und lachen.“
- **5** Tangwald (15,14) „Regen auf einem Blechdach. Hier unten klingt das fast frech.“ **6** Tangwald (27,29) „Ein Abzählreim. Beim letzten Wort rennen alle weg.“
- **7** Kopfüber (34,23) „Jemand hustet. Genau in die leiseste Stelle.“ **8** Tanzsaal (24,17) „Beifall. Er wird nicht leiser. Er wartet auf etwas.“
- **9** Mittendrin (11,28) „Ein Topfdeckel klappert. Gleich gibt es Essen.“ **10** Schummergraben (6,19) „Jemand übt, Entschuldigung zu sagen. Beim siebten Mal ist es gut.“
- **11** Schummergraben (11,35) „Lange nichts. Dann sagt einer: Ach, DU bist es.“ **12** Atemgrund (29,20) „Ein Atemzug. Acht Sekunden. Noch einer.“
### 9.3 Drei Nebenaufgaben (Trupp 4, Form wie `AUFGABEN`)
- `ub_heim` **Heimklang**: Vier Klänge wollen nach oben, zu jemandem, der sie erkennt: Ladenklingel nach Wurzelheim, Regen nach Stelzenried, Pfiff in den Pilzgarten, Topfdeckel nach Fundhafen (Muscheln 2, 5, 3, 9). Der Text nennt Leute, wie sie über dem Kopf heißen.
- `ub_lach` **Zu viel Luft**: Das Prustel von Krämer Krabbert darf nicht lachen, sonst fliegt der Laden davon. Man wählt unter drei Sätzen den langweiligsten.
- `ub_bank` **Freier Platz**: Auf der Bank sitzt links Onno und rechts niemand. Er hält seit Jahren die Mitte frei. Man setzt eine Kreatur hin, irgendeine.

## 10. Mittendrin: Leute und Räume (Trupp 4)
- **Senta** (`ub_glocke`): hütet die Atemstube, erklärt den Faden. **Loreley** (`rasthaus_ub`): Wirtin. „Früher auf einem Felsen. Hier sind die Arbeitszeiten besser.“
- **Krabbert** (`ub_kram`): Krämer, geht nur seitwärts, weil der Laden so schmal ist. **Bente** (morgens und mittags Markt, sonst `ub_haus_a`): Kind, gibt Blasen Namen.
- **Onno** (tags an der Bank (45,10), nachts `ub_haus_b`): hält die Mitte frei. **Kunigunde** (mittags Westallee, sonst `ub_haus_c`): war nie oben, hat dazu viele Meinungen.
- **Silja** (abends und nachts Markt): zündet Laternen an, Kampf nur auf `frage`. **Theobald** (nach dem Schiff im Rasthaus): spielt abends leise.

Tageslauf nach dem Muster `gwZeit`, `gwPlatz`, `GW_TAG` in `js/08k_heide.js` (Zeile 30 bis 126), **nicht** in `js/08l_leute.js`. Höchstens vier Leute gleichzeitig draußen, nachts mindestens eine Figur und zwei wache Kreaturen. Niemand hat `sicht`.
- **In jedem Haus wohnt eine Kreatur mit**, mit eigenem Stuhl, nicht als Haustier. Das wird **nie erklärt**. Nur Kunigunde wundert sich: „Oben wohnt ihr GETRENNT? Und wer weckt euch dann?“
- **Räume** (alle `trocken`, mit `UMGEBUNG`): `rasthaus_ub` 15 × 11 liegende Amphore, Betten wie Muschelhälften, Kessel (Eintrag in `HERDE`), Gehege wie in jedem Rasthaus. `ub_kram` 9 × 14 schmal, Regale als Wendeltreppe, Küstenbestand und am Tag eine Flutperle, teuer. `ub_haus_a` 12 × 10 umgedrehtes Boot, Ruderbänke als Regale. `ub_haus_b` 11 × 11 Schneckenhaus. `ub_haus_c` 13 × 9 lauter Dinge von oben, falsch beschriftet („Gabel: wohl ein Kamm“). `ub_glocke` 11 × 9 mit einem Kreis Wasser im Boden (gemalt, kein `~`), aus dem Fenster sieht man die Stadt kurz kleiner werden, wenn die Glocke sich hebt.
- **Kämpfer auf den Wegen** (mit `sicht`, gebaut vom Trupp der Karte): Buntriff Gunnar 39, Rosamunde 39. Wogenwiese Fiete 40, Tamsen 40. Tangwald Wencke 41, Nuschel 41. Kopfüber Sprotte 42. Schummergraben Ragnar 45, Merle 45.

## 11. Karte, Zeichen, Revanche (Trupp 5)
```
const n = BLATT.length; BLATT.push(['Blau', 'ub_riff']);                       // Nummer nie fest schreiben
WELT.push({ name: 'Unterblau', blatt: n, art: 'blau', farbe: 'rgba(40,120,190,0.30)', schrift: '#1c4a86',
  weg: 'Das Meer hat auch einen Boden. Bei der Inselkette ist das Wasser an einer Stelle dunkler.' });
KARTEN_ORTE: ub_riff [34,34,'blau',n]  ub_wiese [78,30,'blau',n]  ub_schiff [122,42,'blau',n]  ub_tang [30,76,'blau',n]
             ub_stadt [78,72,'stadt',n]  ub_graben [112,96,'blau',n]  ub_grund [84,128,'blau',n]  ub_lausch [38,116,'geheim',n]
KARTEN_WEGE: riff-wiese, riff-tang, wiese-schiff, wiese-stadt, tang-stadt, tang-lausch, stadt-graben, graben-grund
```
- `kartenZeichen` für die Art `blau`: Muschel mit drei Blasen. Papier mit blauer Tusche, unten dunkler. `KARTEN_HINWEIS` je Karte ein Satz.
- **Reiter:** Mit Unterblau sind es zehn statt neun, der Park bringt keinen dazu. Jeder ist dann 17 statt 19 breit: ansehen und mit `fingertest.py --karte` prüfen. Wird die Karte bis dahin neu gebaut (das steht als eigene Aufgabe an), gilt deren Form, die Einträge bleiben dieselben.
- **`WEG_STEGE`** (`[von, nach, ereignis, offen, Satz]`; ohne Satz bleibt die Verbindung unsichtbar, solange sie zu ist):
  - `['inselkette','ub_riff','ubAbstieg', () => hatKunst('Tauchgang') && warIn('leuchtturm'), 'Dorthin geht es nur tauchend. Den Tauchgang lehrt Vera in Fundhafen.']` und `['ub_riff','inselkette','ubSteig']`
  - `['wrackbucht','ub_schiff','ubAbstieg', () => fl('ub_auf_schiff')]`, `['ub_schiff','wrackbucht','ubSteig']`, `['klippenweg','ub_stadt','ubAbstieg', () => fl('ub_auf_stadt')]`, `['ub_stadt','klippenweg','ubSteig']`
  - `['versunken','ub_tang','ubGasse', () => warIn('ub_stadt')]` und zurück ebenso, `['ub_tang','ub_lausch','ubLauschTor']`
- `WEG_RIEGEL`: keiner. Zeichenseite im Menü: fünf Spalten, zwei Reihen, zehn passen genau.
- **Der Rat bleibt.** Zeichen mit `spaet: true` zählen in `js/08g_hallen.js` nicht mit: `saeuselHalle` (128), `ratsfeuer` (150), Ziel „Alle Zeichen“ (303). Sonst wäre bei jedem fertigen Stand wieder etwas offen. Säusel: „Das unter Wasser zähle ich nicht mit. Da hört mich ja keiner.“ `ZEICHEN_FOLGE` (302): Perlzeichen zwischen Trugzeichen und Glutzeichen. Am Feuer (251): `slice(0, 6)`, sechster Platz **(4,6), Blick 3** (freie Wiese, kein anderer Sitz).
- **Revanche.** `marianne` in `HUETER`: rang 11, basis 44, geld 4300, typ `flut`, lehre `schall_18` (Weckton, noch frei), dazu vollständig wie `imme`: `ding: ['Glöckchen', 'Läutet nur, wenn man nicht hinhört.']`, drei `stufen` mit `will`, `frage`, `vor`, `nach`, `team`, dazu `verloren`, `rueck` („Setz dich auf die Luft. Sie hält.“), `lohn`. Ein handgemaltes `DING.marianne(m)` und gemessene Werte `PLUS.marianne`. In `TRAINER` **dreizehn** neue Einträge zu je zwei Sätzen: neun Wegkämpfer, Ebba, Hein, Antje, Silja.
Die festen 13 in den Zeilen 481, 482 und 588 werden zur Länge der Liste. **Das Gruppenbild bleibt, wie es ist:** `alleDrei` (619) zählt ohne Marianne, Bild und Text „Dreizehn Leute“ bleiben, sie steht nur auf Andenkenseite und Rückseite (zwei Spalten zu sieben, vierzehn passen).
- **Das Becken im Park.** Fassung 27 lässt auf `sg_platz` ein leeres rundes Becken um (9,23) stehen. Sobald `warIn('ub_riff')`, ist es gemalt voll (`extras`, kein `~`) und blubbert im Atemtakt. Schlich: „Seit du unten warst, ist es voll. Es wollte wohl mithalten.“ Kein Tor, keine Zone. Die acht neuen Wesen gibt es im Park **nicht**. Fehlt die Karte, geschieht nichts.

## 12. Eingriffe in alte Dateien, vollständig
| Datei | Stelle | Was | Wer |
| --- | --- | --- | --- |
| `index.html` | Skriptliste | zwölf Zeilen | Fundament |
| `js/08g_laender.js`, `tools/kartentest.js` | 13 und 8 | `'unterblau'` in `NEULAND` | Fundament |
| `js/08g_hallen.js` | 128, 150, 303 | `!z.spaet`, Säusels Satz | 1 |
| `js/08g_hallen.js` | 233, 251, 302 | Rufliste, sechster Sitz, Reihenfolge | 1 |
| `js/08l_beete.js` | `ORTE`, `HERDE` | `ub_stadt: ['kueste', [9, 31, 3, 'kueste', ['salat', 'bohne']]]`, `rasthaus_ub` | 4 |
| `js/08l_revanche.js` | `HUETER`, `TRAINER`, `PLUS`, `DING`, 481, 482, 588, 619 | Marianne und dreizehn Kämpfer | 5 |
| `js/08m_karte.js` | `WEG_STEGE`, Anfang von `flugNach` (97) | neun Einträge, zwei Sätze | 5 |
| `tools/schnelltest.py` | Ende von `ABSCHNITTE`, `KU` | die fünf neuen Abschnitte, Zahl der Wesen, `RE` `kaempfe` 36 auf 39 | Zusammenführung |
| `docs/` | welt, biotope, hallen, geschichte, karte, nebenbei, kreaturen_liste | je ein Absatz | 5 |

Zeilennummern gelten für Fassung 26, nach dem Park nach dem Inhalt suchen.

## 13. Prüfen
Zuerst `node tools/kartentest.js`. Dann der eigene Abschnitt, unter 90 Sekunden, mit echten Tasten.
- **TA** (1): Stelle anschwimmen, A, unten ankommen, Blase da, Taucher daneben. Alle drei Säulen hin und zurück, oben sitzt man im Wasser auf der Kreatur. Ohne Tauchgang, ohne ausgewachsene Flut, ganz ohne Flut (Steg in Fundhafen). Stellen zwei und drei erst nach dem Auftauchen da. Speichern und Laden unten. Windritt in beide Richtungen abgelehnt, `landeplaetze()` ohne Unterblau. Oben klingt `ton` genau wie vorher. In keiner Karte der Region ein `~`, `.` oder `*`.
- **GL** (1): Lösung mit echten Tasten, Luft aus nach 13 Schritten, Zurücktreiben stellt Muscheln zurück, 200 Zufallsschritte ohne Festfahren, Laden mitten in der Halle, Gitter bleibt offen, Perlzeichen genau einmal. Dazu die Rechnung über 81 Stellungen in Node am **fertigen** Raster.
- **UB** (2): Jedes Wesen aus 5.5 ist vom Typ Flut und steht nur im Seegras, keins der neun Angelwesen kommt vor. Strömung setzt richtig ab. Zwölf Muscheln, Belohnungen einmal. Lauschsaal nur nach drei Tönen.
- **KO** (3): alle Decks hin und zurück, Fenster, Kronleuchter richtig und falsch, Theobald zieht um, Altmuschel zu ohne 4 und 5, offen mit beiden, mit und ohne `starter`, Girlandra genau einmal.
- **DU** (4): zu jeder Tageszeit höchstens vier draußen, alle Türen, drei Aufgaben, Rasten, Beete, Kessel.
- **MW** (5): fortlaufende Nummern, alle Bilder und Gänge, drei Entwicklungen, Attacken bis 60. Alter fertiger Stand: „Alle Zeichen“ und Rat bleiben fertig, Bild hängt. Zehn Reiter mit dem Finger zu treffen.
- **Alte Abschnitte:** `X H R O MA MC MB BG BW RE AN BE Q EI KU SG PK`, dazu `sichttest.py` für alle neuen Karten. **Alte Stände** von Hand: vor der Küste, mit Tauchgang, nach dem Ende mit Rat, mit Gruppenbild.

## 14. Reihenfolge
1. Fundament, `kartentest` grün, dann Kopien ziehen.
2. Alle fünf gleichzeitig. Nach dem Grundriss je Karte ein Bild ohne Dinge, alle nebeneinander, auch neben Riffgarten und Wrackbucht. **Sehen zwei sich ähnlich, wird eine geändert, bevor jemand Möbel malt.**
3. Zusammenführen: 5, 1, 2, 3, 4. Platzhalternamen durch die neuen Wesen ersetzen. Einmal ganz durchspielen, von Vera bis zur Altmuschel, mit Stufe 38. Dann Marianne und die Wegkämpfer messen.
- **Wird die Zeit knapp,** in dieser Reihenfolge weglassen: Becken im Park, Lauschsaal (Muschelsatz von Nuschel und Steg mit), Kellertreppe, Aufgabe „Zu viel Luft“. Nie: Stadt, Halle, Schiff, Graben, acht Wesen.

## 15. Gefahren
1. **Fertige Stände.** Jede Zählung über `ZEICHEN` oder `H_IDS` kann etwas wieder aufmachen. Vor dem Zusammenführen noch einmal nach beiden suchen.
2. **Nummern der Wesen** stehen nach dem Einspielen für immer fest, erst den Park einspielen, dann diese acht.
3. **Tempo und Speicher am iPad.** Graben zuerst messen: Dunkelheit, Blauton und Leuchtpunkte liegen dort übereinander.
4. **Blase:** verdeckt das Gesicht, fehlt nach einem Kartenwechsel oder schiebt die Figur aus der letzten Stelle der Zeichenliste. Dann misst `sichttest.py` falsch.
5. **`ton`** läuft auch durch Kampf, Lied und Menü. Nachhall begrenzen, nie den Nachhall selbst wieder umhüllen.
6. **`rittMit`** muss vor `starteWechsel` stehen, das Zielfeld muss `~` sein. Sonst setzt `ladeKarte` einen ans nächste Land.
7. **Angelprüfung:** Ein einziges der neun Angelwesen in einer Artenliste, und `AN` wird rot. **Halle:** Grundriss, Schüler und Luft hängen zusammen. Kein Möbel auf begehbare Felder ohne neue Rechnung.
8. **Reihenfolge der Umschläge:** Was erst in `08l_*` und `08m_*` entsteht, ist aus `08q_*` nicht zu fassen. Spätere Umschläge von `zeichneStimmung` liegen außen, Dunkelheit und Lampen einmal nachts in der Stadt ansehen.
9. **Ton des Ganzen.** Versunkenes wird schnell traurig. Hier ist niemand ertrunken, hier wohnt man gern.

**Der Besitzer kann später mit einem Wort drehen:** die Namen Unterblau und Mittendrin, dass das Perlzeichen für den Rat nicht zählt, dass der Graben ohne Perlzeichen offen ist, dass die Luft nur in der Halle ausgeht. Der Name Dümpel wäre für die Stadt wieder frei, der Park hat darauf verzichtet.

## 16. Gemalte Stücke (Nachtrag 29.12., 10:25 UTC)
Der andere Chat malt Einzelstücke. Sie liegen freigestellt in /tmp/claude-0/s/377240241359/scratchpad/w28/gemalt/*.png mit liste.json (Fußpunkt = Tür x, unterste Zeile). Sie werden ERST NACH dem Zusammenführen in einem eigenen Schritt eingebaut. Beim Zusammenführen dafür nur sicherstellen, dass Schiff, Große Glocke, Halle, Häuser und große Korallen je über eine eigene Malfunktion laufen, die man austauschen kann. haus_boot bleibt ausdrücklich so, wie es ist (Wunsch des Nutzers, sieht aus wie ein hölzerner Taucherhelm); die Tür mit Fußmatte und Weg davor kenntlich machen.

**Entscheidung des Nutzers (29.12., 11 Uhr UTC): „Alles von dem anderen Chat was Design angeht“.** Für Unterblau gelten also die gemalten Bilder des anderen Chats: acht Wesen (gemalt/wesen), Kampfhintergründe (gemalt/kampf), Schiff, Glocke, Halle, Häuser, Korallen, Kleinteile. Fehlendes malt er nach. Der Austausch ist ein eigener Schritt nach dem Zusammenführen; Grundrisse, Rätsel, Texte und Regeln bleiben.
