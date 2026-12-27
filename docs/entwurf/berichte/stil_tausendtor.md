BERICHT TAUSENDTOR UND SIEBENBRUNN (Flimmersand)

Fertig. Einzige geänderte Projektdatei: `/home/user/Nachhall/js/08h_stil_sand.js` (119 kB, alles in einem `{ }`-Block). Kein git.

**Prüfung im Browser**
- Beide Karten zeichnen ohne Seitenfehler.
- Heide, Frost, Asche, Wald und Moor sind im Probeausschnitt pixelgleich, mit und ohne meine Datei.
- Eine Nachtansicht der Stadt habe ich angesehen. Die Fenster des Uhrturms saßen darin zu hoch. Das ist korrigiert, danach aber nicht noch einmal nachts angesehen.
- Die echten Sandkarten (`05e_sand.js`) sind noch leer, also ungeprüft. Im laufenden Spiel mit gehender Figur habe ich nicht getestet.

**Aussehen**
- **Tausendtor:** heller Sand, runde Kiesel Ton in Ton, Mosaikinseln aus runden Steinchen. Dazu eine dicke Lehmmauer mit Zinnen, Kuppeltürmen und Torbauten über den Ausgängen, dahinter Wüste mit Palmengruppen.
- **Siebenbrunn:** orange Dünen, heller Sandweg, eine große und sechs kleine Quellen. Der Rand besteht aus Rundfelsen, Kakteen, Akazien und Palmen mit Versatz, Größenwechsel und Lücken.
- **Beide:** weicher statt kantiger Hausschatten, Dünengras statt Kästchen, Lehmbrücke statt Holzsteg.

**Bauformen Stadt (`LAND.sandstadt`)**

Breite in Feldern, R = Zahl der Dachreihen:

| Form | Wann möglich |
|---|---|
| `stapel` (Lehmwürfel mit Leitern) | immer |
| `kuppeln` | immer |
| `tauben` (Taubentürme) | Breite bis 6 |
| `wind` (Windtürme mit Segel) | Breite ab 4 |
| `boegen` (Bogenterrassen mit Dachgarten) | Breite ab 5, R ab 3 |
| `tor` (Torburg) | Breite ab 6, R ab 3 |
| `hof` (Innenhof mit Becken) | Breite ab 6, R ab 3 |
| `segelhaus` | Breite ab 5, R bis 4 |
| `schnecke` (Rampenturm) | Breite bis 7, R ab 3 |

- **Auswahl:** `A[floor(hashI(seed + 155, breite, R + 7) * A.length)]`, A in der Reihenfolge der Tabelle.
- **Farbkleid:** 7 Stück, unabhängig gewählt aus `(seed*3 + round(w/32) + round(h/32)*2) % 7`.
- **Feste Formen:** `rast` Karawanserei, `kram` Basargewölbe, `halle` Spiegelkuppel mit Wasserbecken.

**Bauformen Dorf (`LAND.sand`)**
- `rundzelt`, `kuppeln3` (Bienenkorbkuppeln) und `vorzelt` (Kuppel mit Vorzelt) immer. Ab Breite 5 auch `zwilling` (Zwillingszelt) und `langzelt`.
- **Auswahl:** `A[floor(hashI(seed + 9, breite, R + 7) * A.length)]`.
- **Feste Formen:** `rast` korallenes Zwillingszelt mit Herzschild, `kram` Vorzelt mit Waren, `halle` wie in der Stadt.

**Wichtig für den Kartenbauer:** seed = `(x0*5 + yT*3) % 12`. Verschiebt man ein Haus, wechselt seine Form. Die Zahlen 155 und 9 sind auf die beiden Grundrisse abgestimmt. In Tausendtor kommen alle neun Wohnformen vor, keine öfter als zweimal.

**Möbel**
- Im Lehm- und Tuchkleid: `springbrunnen`, `marktbude` (4), `stadtlaterne` (4), `parkbank`, `blumenkuebel` (4), `wegweiser`, `denkmal` (Sandkatze), `uhrturm`, dazu `brunnenschale`, `tonkrug`, `teppichstand`. Ebenso die Kartenzeichen `u ^ l n w M x A`.
- **Neue Deko-Namen:** `lehmbogen2`, `lehmbogen3`, `lehmbogen4` (lichte Weite in Feldern, Zusatz `b` oder `c` für andere Farbe).
  - Bei gerader Weite sitzt der Bogen ein halbes Feld weiter rechts.
  - Weite 2 und 4 überspannen x bis x+1 bzw. x-1 bis x+2.
  - Die Pfostenfelder brauchen `k`.
- **Ebenfalls neu:** `gassensegel0` bis `gassensegel3`, 5 Felder breit, hängen über den Köpfen, ohne `k`.

**Grundrisse (reine Daten, Zeilen gleich lang)**
- **Tausendtor:** 56 x 46, 16 Häuser. Basarplatz im Westen, Hallenplatz im Osten, Oase mit Brücke in der Mitte, Gassen durch vier Torbögen, zwei Ausgänge.
- **Siebenbrunn:** 38 x 32, 7 Häuser mit Rasthaus und Krämer.
- Alle Türen sind erreichbar. Abgeschnitten ist je Karte ein leeres Feld: Stadt (5,37), Dorf (32,7).
- Die Zielnamen in `tore` sind Platzhalter (`haus1`, `hausa` usw.). `halle_sand`, `rasthaus_s`, `kraemer_s`, `rasthaus_b` und `kraemer_b` steuern die Hausart über den Wortanfang.

**Rechenzeit**
- Je Haus meist 5 bis 30 ms (bester von drei Läufen, Rechner stark belastet). Zwei Ausreißer über 40 ms: 42 und 46 ms bei Breite 7, R 5.
- Der erste Aufbau der ganzen Stadt dauerte unter Last 2,5 bis 5 s. Das Asche-Aussehen brauchte auf demselben Grundriss im selben Test etwas länger.

**Schwächen, die bleiben**
- Die kleinen Quellen wirken teils leicht rautenförmig.
- Die Felsen am linken und rechten Dorfrand stehen stellenweise noch dicht.

**Bilder**
- Stadt: `/tmp/claude-0/s/377240241359/scratchpad/entwurf/tausendtor.png`
- Dorf: `/tmp/claude-0/s/377240241359/scratchpad/entwurf/tausendtor_dorf.png`
- Bauformen Stadt: `/tmp/claude-0/s/377240241359/scratchpad/entwurf/tafel_sand1.png`
- Bauformen Dorf (`rast` und `kram` erscheinen dort in der Stadtform, richtig sind sie im Dorfbild): `/tmp/claude-0/s/377240241359/scratchpad/entwurf/tafel_sand2.png`
- Möbel und Randbewuchs (früher Stand): `/tmp/claude-0/s/377240241359/scratchpad/entwurf/tafel_sand3.png`
- Spielgröße Stadt, zweifach:
  - `/tmp/claude-0/s/377240241359/scratchpad/entwurf/tausendtor_s1.png`
  - `/tmp/claude-0/s/377240241359/scratchpad/entwurf/tausendtor_s2.png`
  - `/tmp/claude-0/s/377240241359/scratchpad/entwurf/tausendtor_s3.png`
  - `/tmp/claude-0/s/377240241359/scratchpad/entwurf/tausendtor_s4.png`
- Spielgröße Dorf, zweifach:
  - `/tmp/claude-0/s/377240241359/scratchpad/entwurf/tausendtor_dorf_s1.png`
  - `/tmp/claude-0/s/377240241359/scratchpad/entwurf/tausendtor_dorf_s2.png`
- Nacht (vor der Fensterkorrektur): `/tmp/claude-0/s/377240241359/scratchpad/entwurf/sand_bau/nacht.png`

**Daten und Werkzeug**
- `/tmp/claude-0/s/377240241359/scratchpad/entwurf/tausendtor.js`
- `/tmp/claude-0/s/377240241359/scratchpad/entwurf/tausendtor_dorf.js`
- Zeichenskript: `/tmp/claude-0/s/377240241359/scratchpad/entwurf/bild_sand.js`
- Grundrisse ändern: `/tmp/claude-0/s/377240241359/scratchpad/entwurf/sand_bau/bau_tausendtor.js` und `/tmp/claude-0/s/377240241359/scratchpad/entwurf/sand_bau/bau_siebenbrunn.js`

**Hinweis:** Im gemeinsamen Ordner `entwurf` gab es kurz zwei Dateien namens `bau_dorf.js`, meine und die des Frost-Helfers. Seine liegt dort, meine Bauskripte sind jetzt in `sand_bau`. Falls bei Frost etwas fehlt, dort nachsehen.