BERICHT Flimmersand außerhalb von Stadt und Dorf

STAND
Alle zehn Karten sind gebaut, gemalt und bespielbar, die Landesgeschichte läuft durch. Dateien: `/home/user/Nachhall/js/05e_sand.js` (Karten), `/home/user/Nachhall/js/08i_sand.js` (Bilder, Mechanik, Geschichte), `/home/user/Nachhall/js/05g_sand.js` (nur Platzhalter).
Die Kartendatei wird erzeugt: Quellen in `/tmp/claude-0/s/377240241359/scratchpad/sandwerk/`. Mit `node bau.js` entsteht 05e_sand.js, mit `cat teil*.js` 08i_sand.js. Wer diese zwei Dateien von Hand ändert, darf den Bau danach nicht mehr laufen lassen.

KARTEN
- **duenenweg** 42x26: schräge Dünenkämme als Einbahnkanten.
- **flimmerebene** 34x34: Salzebene mit neun Oasen. Sechs zerfließen beim Näherkommen. Über den drei echten (7,17), (25,12), (12,28) tanzt eine Libelle, sie heilen das Team.
- **knochental** 20x46: vom Schwanz durch acht klingende Rippen in den Schädel. Der Schädel wird durchsichtig, wenn man drin ist.
- **glaswueste** 36x30: Glasblitz in Zacken. Im Spiegel sieht man Dinge, die davor nicht stehen, und kann sie greifen.
- **treibsand** 38x38: Strudel mit Strömung nach innen und Felsen als Haltepunkten.
- **sanduhr1 bis 4**: Trichter, Hals, untere Kammer (alle stehen auf dem Kopf), zwischen den Körnern mit Sphinxa. Kleine Sanduhren schieben Sandhaufen von einer Lücke in die andere.
- **sternenoase** 30x27, geheim: Stern aus Sand um einen Sternenteich, immer Nacht. Zugang nachts durch das gespiegelte Tor in glaswueste (16,16).

TORE ZU STADT UND DORF (x,y)
Die Marken γ, δ, α, β müssen in der echten Stadt und im echten Dorf so heißen.

| Meine Karte | Marke dort | Platzhalter | Entwurf |
|---|---|---|---|
| duenenweg α (7,0) | siebenbrunn γ | (6,13) | unten (14,31) |
| flimmerebene α (7,33) | siebenbrunn δ | (14,0) | oben (25,0) |
| flimmerebene γ (8,0) | tausendtor α | (5,13) | unten, Mitte x 22 |
| glaswueste α (28,29) | tausendtor β | (12,0) | oben, Mitte x 36 |

ÜBRIGE TORE
- duenenweg γ (8,25) zum Klippenweg oben x 8, Sperre meer/sandZu.
- duenenweg β (34,0) zu knochental α (10,45); knochental β (10,0) zu flimmerebene β (26,33).
- glaswueste β (8,0) zu treibsand α (9,37).
- Abkürzung: treibsand β (28,37) zu flimmerebene δ (27,0), offen mit `fs_seil`. Das Seil wird oben im Treibsand gelöst.
- Sanduhr: durch die Strudelmitte hinein, Leiter oben zurück nach treibsand (10,31).
- Zwei Schleifen: duenenweg, siebenbrunn, flimmerebene, knochental und flimmerebene, tausendtor, glaswueste, treibsand.

GESCHICHTE
Seit das Land von den Karten radiert wurde, ist es immer fünf vor zwölf. Sphinxa hält das letzte Korn fest.
1. Karawanenführer Gleich (duenenweg) gibt die erste Glocke.
2. Drei Aufgaben bringen die übrigen drei Glocken.
3. Kamel Später im Treibsand (25,20) gibt Ballast, der für die Strudelmitte schwer genug macht.
4. Unten stellt Sphinxa drei Rätsel mit Tipps, ohne Strafe, dann kommt der Kampf (Level 41).
5. Danach gibt es den Kartenfetzen (`karte_sand`), die Zeit läuft wieder und die Karawane kommt in Tausendtor an.

AUFGABEN
- `fsoasen`: Schluck, flimmerebene
- `fstrommel`: Hauch, knochental; Lösung rotes, türkises, gelbes Tuch
- `fsspiegel`: Doppel, glaswueste; Krug, Uhr und Lampe
- `fssterne`: Lumi, glaswueste, nach dem Ende; sie wartet auf Wunsch mit bis zur Nacht

FLAGS
- Fortschritt: fs_da, fs_glocke1, fs_quelle0 bis 2, fs_wach, fs_ballast, fs_seil, fs_unten, fs_raetsel (Zahl), fs_sphinx, fs_warum, **fs_fertig**, **karte_sand**, fs_stern.
- Zustand: fs_uhr1 bis 6, fs_s<x>_<y> (Spiegelfunde), fs_trug (Bits der falschen Oasen).
- Tipps: fs_fels, fs_sogtipp, fs_kopf, fs_uhrtipp, fs_uhrtipp2.

EREIGNISSE
- Leute: fsGleich, fsSchluck, fsHauch, fsDoppel, fsPauk, fsLumi, fsKamel, fsSphinxa.
- Mechanik: fsRippe, fsOase, fsUnsichtbar, fsUhr, fsPflock, fsSeilOben, fsSeilUnten.
- Umgebung: fsMann, fsBoot, fsHand, fsKarren, fsKnochen, fsUhrwrack, fsKram, fsFernrohr, fsStern, fsScherbe, fsWirbel.

Eingetragen sind KARTEN_ORTE, KARTEN_WEGE und KARTEN_HINWEIS (auch für tausendtor und siebenbrunn) sowie ZIELE. BLATT und STREU hatten den Sand schon. Musik: „sand“, in Sanduhr und Sternenoase „stille“.

GEPRÜFT
- kartentest: 155 Karten in Ordnung. vielfalt: keine Doppelungen in neuen Karten.
- Ganze Geschichte im Browser durchgespielt, Sphinxa mit echtem Kampf, keine Skriptfehler. Die Gespräche wurden dabei direkt ausgelöst, nicht zu Fuß erlaufen.
- Sog: alle 71 geprüften Einstiege enden auf festem Boden.
- Sanduhren: Rechnung über alle Uhrstellungen vom oberen Eingang, nirgends eine Falle. Speichern und Laden wurde nur für die Uhr-Flags geprüft.
- Tore: alle zu Fuß durchlaufen. Kurzer Zufallslauf ohne Hänger, kam aber nur bis zum Treibsand.
- Trainer (Level 33 bis 40): 42 von 42 Kämpfen gewonnen, mit fünf voll entwickelten Wesen ein Level über dem Gegner. Vier knappe danach noch leichter gemacht, diese nicht neu gemessen.
- Übersicht nebeneinander: keine zwei Karten ähneln sich in der Form. Dünenweg und Flimmerebene teilen sich Rand und Bodenfarbe des Landes. Zwei Bildrunden je Karte, beim Dünenweg, bei der Flimmerebene und beim Treibsand war die zweite nur noch eine Durchsicht.

SCHNELLTEST
- X: in Ordnung.
- F und R: **kein Ergebnis**, beide brauchen unter Last länger als eine Minute. Dafür liefen eigene Prüfungen nur für meine Karten. Bitte F und R in Ruhe nachholen.
- O: **Fehler „archiv: false“** (Flag archiv2, Korb im Archiv), zweimal gleich. Das ist keine meiner Karten, die Ursache habe ich nicht gesucht. Die Meldung „kein Ort auf der Karte für ernteglueck“ war beim zweiten Lauf weg.

OFFEN
1. Bis `fs_fertig` steht die Tageszeit in allen Karten mit region „sand“ auf Mittag, also auch in Tausendtor und Siebenbrunn. Dort wird es vorher nie Nacht.
2. Nach `fs_fertig` verschwindet Gleich vom Dünenweg. Der Text sagt, die Karawane sei in Tausendtor. Stadt bitte: Gleich und am besten die Karawane dort aufstellen (nurAb fs_fertig, Aussehen „karawane“ liegt in 05e_sand.js).
3. Odilas Antwort auf `karte_sand` habe ich nicht geprüft.
4. Der letzte Zielschritt schickt nach tausendtor und wartet auf `zeichen_sand`.

AUS DEM GEDÄCHTNIS (Repository-Notizen, nicht aus dem Auftrag): keine Karte doppelt, Regionen deutlich verschieden, Texturen weich und rund. Neues zum Merken habe ich nicht.

BILDER
- `/tmp/claude-0/s/377240241359/scratchpad/bilder/sand/uebersicht.png`
- `/tmp/claude-0/s/377240241359/scratchpad/bilder/sand/spielsicht.png`
- `/tmp/claude-0/s/377240241359/scratchpad/bilder/sand/sp_karte.png`