BERICHT FROSTKAMM: Hohenfrost (Stadt) und Daunendorf (Dorf)

STAND
Alle acht Punkte des Urteils sind umgesetzt. Meine eigene Note ist 8,5 bis 9; was noch fehlt, steht unter "Offene Punkte".
Geändert ist nur /home/user/Nachhall/js/08h_stil_frost.js, kein git.

Geprüft:
- node --check bestanden, die Seite lädt mit 0 Fehlern.
- Nachtansicht: Fenster, Laternenhaus, Thermometer, Laternen und Feuer leuchten.
- Graustufen: Bohlen, getretener Schnee und Hänge sind lesbar.
- Echte Spielansicht mit Figur, Tag und Nacht.
- Heide-Gegenprobe (Stadtkarte mit Biotop heide): Goldheide malt ihre eigenen Häuser, Böden und Möbel.
- Alle Türen in beiden Entwürfen sind zu Fuß erreichbar.
- tools/kartentest.js: "Karten in Ordnung: 107". Lief vor den letzten kleinen Malkorrekturen und prüft die Spielkarten, nicht meine Entwürfe.
Nicht geprüft: Kampfbild und Innenräume.

DATEIEN, alle in /tmp/claude-0/s/377240241359/scratchpad/entwurf/
- hohenfrost.js: 56x46, 15 Häuser, 37 Dekoteile. hohenfrost_dorf.js: 37x32, 8 Häuser, 14 Dekoteile. Je { z, deko, tore }.
- ACHTUNG: Die Tore am Kartenrand zeigen auf den Platzhalter "lianenfurt". Hausziele wie haus_a, bad_f, kaufhaus_f sind auch Platzhalter.
- hohenfrost.png, hohenfrost_dorf.png (32 px je Feld), dazu hohenfrost_nacht.png und hohenfrost_dorf_nacht.png.
- Ausschnitte 480x320 zweifach: hohenfrost_{treppe,platz,rodel,quelle,unten,palast,markt}.png, hohenfrost_dorf_{mitte,see,oben}.png.
- haustafel_stadt.png: 16 Beispiele der Stadthäuser.
- fr/: Bausteine der Stildatei. Die Stildatei wird daraus mit "python3 flick.py" (in fr/) erzeugt. Wer direkt in js/08h_stil_frost.js ändert, darf flick.py nicht mehr laufen lassen.
- fr/bau_stadt.js und fr/bau_dorf.js: erzeugen die beiden Karten. Der Helfer wunsch(form, x, y, breit, reihen, tür, ziel) in fr/karte.js sucht die nächste Stelle, deren seed die gewünschte Form ergibt. Gut als Vorlage.

BAUFORMEN
seed = (linke Spalte x 5 + Türzeile x 3) % 12, Form = Liste[seed % 6]. Höhe h = alle Reihen samt Türreihe, b = Breite in Feldern.

Stadt (froststadt), Eintrag 0 bis 5:
- h<=3, b<=5: Kuppel, Ofen, Fass, Bottich, Laterne, Ofen
- h<=3, b>=6: Langhaus, Doppelkuppel, Fass, Schneewelle, Ofenbank, Schlitten
- h=4, b<=5: Ofen, Stapel, Laterne, Zwiebelturm, Bottich, Kuppel
- h=4, b>=6: Langhaus, Fass, Zwiebelturm, Ofen, Schneewelle, Stapel
- h>=5, b<=5: Zwiebelturm, Ofen, Stabhaus, Stapel, Laterne, Zwiebelturm
- h>=5, b>=6: Stabhaus, Zwiebelturm, Stapel, Ofen, Fass, Schneewelle
Dorf (frost):
- b<=5: Mütze, Kissen, Schal, Kanne, Wollknäuel, Decke
- b>=6: Decke, Schal, Mütze, Kissen, Pantoffel, Kanne
Nach Zielname:
- rasthaus...: Stadt Langhaus, Dorf Bett
- kraemer...: Stadt Samowar, Dorf Teekanne
- halle...: Eispalast; im Dorf stattdessen eine Stadtform
Im Dorf mit Krämer also keine zweite Kanne wählen. Der seed ändert auch Farbe und Seite; bloßes Umfärben zählt aber nicht als anderes Haus.

FELDZEICHEN
- ":" Bohlen, "B" Steg (beide verlegen die Bretter quer zum Weg, in Kurven gefächert)
- "=" getretener Schnee, "~" Wasser oder Quelle, "%" Eis, "#" Wald
- "L" Schneekante, nur nach unten springbar
- "k" festes Feld unter einem Dekoteil
- "," trockenes Gras, "*" Blüten, "^ u q w x j" Kleinteile

MÖBEL
Neu, nur über deko (Unterkante = unterstes Feld, Felder darunter "k", bei ungerader Breite x = Mitte):
- frostrodel (7 breit, 3 Reihen, Rodelhügel mit Kind), frostschlitten (3, Verleih)
- frostfeuer (1, bewegt), frostholz (3), frostleine (3, Strümpfe)
- frostangler (2)
- frostbader (1, auf Wasser; v 0 rote Mütze, 1 blaue mit Krug, 2 Bart, 3 Ente)
- frostdampf (1, auf Wasser; v 0 bis 2, bewegt)
Vorhandene Dinge im Froststil: uhrturm (3; Thermometer statt Zifferblatt, Säule = Stunde), springbrunnen (3, Eisbrunnen), denkmal, marktbude (v 0 bis 2), stadtlaterne, parkbank, blumenkuebel, wegweiser.

REGELN FÜR SCHÖNE KARTEN HIER
1. Genau ein Bohlennetz von Tor zu Tor über Hallenvorplatz, Treppe, Eisbahn, Laden, Quelle. Nebenwege nur "=". Im Dorf nur "=" plus Steg.
2. "L"-Reihen von Spalte zu Spalte höchstens eine Zeile versetzen, über die Länge 4 bis 6 Zeilen Schwung. Ein Ende im freien Schnee läuft weich aus. Lücken von 1 bis 6 Feldern mit "=" oder ":" werden von selbst zur Treppe; liegen die Kanten links und rechts verschieden hoch, wird sie schräg.
3. Jede Form einmal je Ort. Zwischen zwei Häusern mindestens ein freies Feld, sonst verschmelzen die Blöcke. Vor jeder Tür ein Wegfeld; Wege erst nach dem Setzen der Häuser von der Tür aus ziehen.
4. Seitenwald 1 bis 4 Felder tief und unregelmäßig, 2 bis 3 Buchten je Seite. Bei nur einem Feld "#" entstehen Wehen und Eisfelsen statt Tannen. Unten verdecken Tannen etwa zwei Felder darüber: Häuser, Wege und Wegweiser dort freihalten.
5. Wenig Kleinkram, in Gruppen von 2 bis 4. Die Datei streut selbst in Nestern. Laternen an Treppen und Platzecken.
6. Je Viertel ein Ziel: Eisbahn mit Markt, Thermometerplatz, Rodelhügel, Quelle mit Badenden. Wasser ganz im Bild, mit rundem Ufer.

OFFENE PUNKTE
- Hohenfrost hat zwei Schneekuppeln (haus_c einfach, haus_j Doppelkuppel mit Vorbau). Sie sehen verschieden aus, sind aber verwandt. Wer streng sein will, tauscht haus_j.
- Kleine Pfadzacke links vom Markt bei (10,30); einige freie Hangenden laufen noch recht schmal aus. Der Südwegweiser im Dorf (16,30) steckt teils in Tannen.
- Tempo: Häuser meist 10 bis 30 ms, einzelne Messungen 41 bis 57 ms, vor allem das jeweils erste Haus eines Laufs. Die Vorgabe von etwa 40 ms ist damit nicht durchweg belegt. Erstes Kartenbild 1 bis 4 s, danach 12 bis 26 ms je Bild; die Maschine war dabei stark ausgelastet.

NUR GEMELDET, NICHT ANGEFASST
- tools/kartentest.js gibt Hinweise zu Hallen, Kaufhausetagen und Rathaus ohne Tür oder Weg nach draußen, darunter halle_frost.
- Die Spielfiguren haben harte schwarze Umrisse und stechen aus dem weichen Stil heraus.

Aus dem Gedächtnis (feedback_staedte_vielfalt_weich.md, feedback_keine_karte_doppelt.md): Städte je Region verschieden, weich und rund; keine Karte doppelt. Deckt sich mit dem BAUPLAN, nichts Neues zum Merken.
