TAUSENDTOR und SIEBENBRUNN: beide überarbeitet, alle 8 Punkte des Artdirectors bearbeitet. Eigenes Urteil: Stadt 9/10, Dorf knapp 9/10.

DATEIEN
- Stil (einzige geänderte Projektdatei): /home/user/Nachhall/js/08h_stil_sand.js
- Karten: /tmp/claude-0/s/377240241359/scratchpad/entwurf/tausendtor.js (56x46, 20 Häuser) und /tmp/claude-0/s/377240241359/scratchpad/entwurf/tausendtor_dorf.js (40x32, 7 Häuser). Beide exportieren { z, deko, tore, bauform }.
- Bilder: /tmp/claude-0/s/377240241359/scratchpad/entwurf/tausendtor.png und tausendtor_dorf.png, Ausschnitte tausendtor_s1..s4.png und tausendtor_dorf_s1..s4.png, Nachtbild sand_bau/nacht.png
- Quellen (nur für spätere Änderungen): entwurf/teile_sand/*.js. `bash sand_bau/alles.sh` baut die Stildatei, die beiden Karten und die Bilder neu.

WICHTIG FÜR DEN KARTENBAUER
1. `bauform` muss mit in die Spielkarte, neben z, deko und tore. /home/user/Nachhall/js/05e_sand.js enthält beim Durchsuchen weder „bauform“ noch „sandstadt“.
2. Ohne `bauform` verteilt der Stil die Formen selbst: jede passende Form möglichst nur einmal je Karte, gleiche Farben möglichst weit auseinander.

BAUFORMEN
Wunsch je Haus: bauform: { 'x,y' des Türfelds oder Zielname: 'form' oder 'form:kleid' }, kleid 0 bis 6. b = Breite in Feldern, r = Dachreihen.

Stadt (bio sandstadt):
- stapel: immer
- kuppeln, faerber (Tücher auf dem Dach), tonnen: b ab 5
- tauben: b bis 6
- wind: b ab 4
- boegen (Stufenhaus mit Dachgarten), treppe: b ab 5, r ab 3
- tor, hof: b ab 6, r ab 3
- segelhaus: b ab 5, r bis 4
- schnecke, badgir (Windfänger), sternwarte: b bis 7, r ab 3
- toepfer (glühender Ofen, Rauch), bad (Dampf): b ab 6, r bis 4
- laube: b bis 7, r bis 4
- palmenhaus: b bis 6, r bis 4
- krughaus: b bis 5, r ab 2
- Halle (Spiegelkuppel), Rasthaus und Krämer kommen automatisch über ihren Zielnamen.

Dorf (bio sand):
- rundzelt: b bis 6
- kuppeln3, jurte, vorzelt: immer
- langzelt, zwilling: b ab 5
- karawane (offenes Zelt mit Kamel): b ab 6
- quellhaus: b ab 4
- Das Rasthaus ist das Doppelzelt, der Krämer die Kuppel mit Segel. Deshalb zwilling und vorzelt dort nicht noch einmal wählen.

DEKO
- Zwischen Hauswänden, n = Gassenbreite 2 bis 4: 'wandbogen<n>', 'gassenhaus<n>' (bewohnte Brücke), jeweils auch mit Endung b oder c für andere Farben. x = Gassenmitte (bei gerader Breite das linke der beiden Mittelfelder), y = Fußreihe der Nachbarhäuser. Man läuft darunter durch, die Felder bleiben frei.
- 'gassensegel<0-3>x<2-7>' hängt an zwei Hauswänden. Mit Endung p steht es auf eigenen Pfosten, dann die Pfostenfelder in z auf k setzen. Schatten entstehen von selbst.
- 'hausfuge0' bis 'hausfuge4' füllt eine 1 Feld breite Lücke (Wandbrunnen, Treppe, Teppich, Blüten, Tuchballen). Die Felder dahinter mit k füllen.
- Neue Möbel mit Variante als 4. Wert: gewuerze (3), teeplatz (2), waescheleine (2), kamel (2). Auf Wasser: seerosen (3), dattelboot (2).
- uhrturm ist hier eine große Sanduhr, deren Sandstand der Spielstunde folgt.
- Die übrigen Stadtmöbel (springbrunnen, marktbude, denkmal, blumenkuebel, brunnenschale, wegweiser, tonkrug, teppichstand) und die alten Namen lehmbogen und gassensegel0-3 gibt es weiter.

REGELN FÜR SCHÖNE KARTEN IN DIESEM LAND
- Häuser in versetzten Zeilen dicht setzen, aber nie orthogonal berühren lassen, sonst werden sie ein Haus. Die Lücke mit hausfuge, Bogen oder Segel schließen.
- `:` ist Pflaster mit runder Randreihe und nur für Hauptweg und Plätze. `=` ist dunkler Lehm für Gassen und Höfe, 2 bis 3 breit. `.` ist Sand und immer mit etwas füllen.
- Mosaike entstehen von selbst auf Kreuzungen und Plätzen aus `:`. Dort höchstens ein Brunnen in der Mitte.
- Vor Türen, Brückenköpfen und unter Bögen 2 Felder frei lassen.
- Brücken waagerecht, 2 Reihen B, 4 bis 5 Felder lang, über eine Insel versetzt.
- Wasser als unregelmäßiges Oval, Radius mindestens 1,5 Felder, sonst wirkt es eckig.
- Die Stadtmauer folgt dem Rand aus #. Mindestens 4 Felder Rand lassen, große runde Kurven. Tore nur oben und unten, 3 breit.
- Im Dorf entstehen Dünen, Felsen und Palmen am Rand von selbst, Palmen am Wasser.

GEPRÜFT
- node --check bestanden. Seite lädt ohne Fehler, beide Karten liefen testweise in der Spielseite (Tag und Nacht gezeichnet).
- 20 von 20 Häusern in der Stadt und 7 von 7 im Dorf haben eigene Bilder. Alle Zeilen gleich lang, alle Türen und Tore laut Wegsuche erreichbar.
- Heide-, Frost- und Aschestadt sowie heide, asche, wald und moor sind mit und ohne meine Datei bildgleich (Prüfsumme eines Ausschnitts von 960x900).
- Nacht: Fenster, Laternen und Ofen leuchten. Verdeckte Fenster leuchten nicht mehr durch.
- Hausbilder bis etwa 33 ms. Ausreißer einmal 42 ms bei einem Dorfhaus (8x4); die Karte nutzt dort höchstens 6 Felder Breite.

SCHWÄCHEN UND OFFENES
- Der erste Aufbau der Stadt dauerte 2,8 bis 3,0 s auf dem stark belasteten Rechner (Load rund 6), das Dorf rund 1 s. Danach aus dem Zwischenspeicher wenige ms. Das liegt über 1,2 s. Auf einem freien Rechner habe ich nicht gemessen. Die Zeit verteilt sich breit, der größte Einzelposten ist mein Bodenbau mit etwa 0,4 s, dazu kommen auch allgemeine Teile (bodenBild, umfaerben).
- Selbst durch die Karten gelaufen bin ich nicht, die Erreichbarkeit ist nur berechnet.
- Einzelne Randfelder sind nicht begehbar: Stadt 51,15 / 4,28 / 10,40, Dorf ein kleines Stück bei 34-36,19-24. Dort keine Gegenstände ablegen.
- Zwei Kleinigkeiten: In der Stadt liegt ein Teppich halb hinter dem Mauerturm unten rechts, im Dorf ist die südliche Quelle bei 27,27 halb von Felsen verdeckt.

Aus dem Gedächtnis genutzt: Wunsch nach verschiedenen, weichen Städten, keine Karte doppelt, alte Orte unverändert lassen. Nichts Neues zum Merken.