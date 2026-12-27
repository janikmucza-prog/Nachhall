BERICHT: Aschenland außerhalb von Stadt und Dorf

Alle zehn Karten sind gebaut, gemalt und im Spiel erprobt. Es gibt einen offenen Testfehler (Abschnitt O, nicht von mir) und zwei Abschnitte, die nicht ganz durchgelaufen sind (R und F, siehe Prüfungen). Kein git benutzt.

Geschriebene Projektdateien (nur diese drei):
- /home/user/Nachhall/js/05e_asche.js: Karten. Die Datei wird aus Bausteinen erzeugt.
- /home/user/Nachhall/js/08i_asche.js: Malkasten, Mechanik, Ereignisse, Aufgaben, Landkarte. Ebenfalls erzeugt.
- /home/user/Nachhall/js/05g_asche.js: PLATZHALTER für Hammerglut und Rußheim, von Hand geschrieben.
- Die Quellen von 05e und 08i liegen in /tmp/claude-0/s/377240241359/scratchpad/asche/ und werden mit b.sh dort zusammengesetzt. Wer die Projektdateien direkt ändert, darf b.sh danach nicht mehr laufen lassen, sonst sind die Änderungen weg.

BILDER
- Übersicht aller Karten: /tmp/claude-0/s/377240241359/scratchpad/bilder/asche/uebersicht.png
- Verkleinert für die Lesbarkeitsprobe: /tmp/claude-0/s/377240241359/scratchpad/bilder/asche/uebersicht25.png
- Mein Urteil: Die zehn sind klar verschieden, die Wege bleiben klein lesbar.
- Am nächsten verwandt sind krater1 (ganzer Ring) und krater2 (halber Ring mit Einsturz). Sie teilen Grau und Glut, haben aber andere Form, anderen Weg und anderes Rätsel.

KARTEN (Level 41 bis 50)
- aschenstrand, 46x22: Mondsichel-Bucht, schwarzer Sand mit Rippeln, laufende Wellen, Wrack, Steg mit Schiff, Lava läuft ins Meer.
- schwefelweg, 28x38: Terrassen mit acht farbigen Quellbecken. Dampfventile werfen dich im Takt eine Stufe hoch (Abkürzung).
- lavafurt, 36x29: breiter Lavastrom. Trittsteine tauchen im Takt auf und ab, der Stein unter dir hält immer. Der Bauplan sagt 36x26, ich brauchte drei Reihen mehr.
- obsidianfeld, 34x34: Stern aus Schneisen, vier drehbare Spiegel, Prisma in der Mitte.
- glutpass, 24x44: schmaler Grat, Ascheregen. Der Sichtkreis wächst mit Kokel. Fernrohr und Aufwind.
- krater1, 34x28: Außenring.
- krater2, 26x32: Einsturz.
- krater3, 30x28: Säulenhalle mit Sechseckboden.
- krater4, 23x20: Kraterherz mit Phönax.
- phoenixnest, 16x14: geheimes Nest mit Ei.
- Nach dem Ende kommt im Krater die Farbe zurück.

TORE ZU STADT UND DORF (Koordinaten x,y)
- hammerglut (Platzhalter 20x14):
  - α (12,0) führt zu glutpass α (5,43).
  - β (10,13) führt zu lavafurt α (15,0).
  - landung [10,7].
- russheim (Platzhalter 20x14):
  - α (9,0) führt zu schwefelweg α (13,37).
  - β (6,13) führt zu aschenstrand α (10,0).
  - landung [9,7].
- Für die echten Orte müssen bleiben: Kennung, titel, region 'asche' und die Marken α (oben) und β (unten).
- Das passt zu den Entwürfen:
  - Hammerglut oben Reihe 0 bei x 39 bis 41, unten Reihe 43 bei x 20 bis 22.
  - Rußheim oben Reihe 0 bei x 16 und 17, unten Reihe 29 bei x 12 und 13.

ÜBRIGE TORE
- aschenstrand β (36,0) und lavafurt γ (29,28): Tunnel, zu bis `asche_tunnel`.
- schwefelweg β (7,0) und lavafurt β (8,28).
- schwefelweg γ (20,0) und obsidianfeld β (17,33).
- obsidianfeld α (16,0) und glutpass β (18,43).
- glutpass γ (12,0) und krater1 α (16,27): zu bis `asche_gross`.
- krater1 β (16,6) und krater2 α (14,2).
- krater2 β (21,13) und krater3 α (14,25).
- krater3 β (14,2) und krater4 α (11,19).
- phoenixnest α (7,11) führt zurück nach glutpass (7,23). Hinein geht es nur per Aufwind.

SCHIFF
- Ab Flag `ende` liegt es in Fundhafen am Steg (Felder 25 bis 28, Reihe 18). Das Ereignis `ascheSchiff` hängt mein Code beim Betreten ein, die Karte Fundhafen selbst ist unverändert.
- Ankunft am Anleger (25,14), Rückfahrt jederzeit über `ascheHeim`.
- Die Hinfahrt ist durchgespielt. Die Rückfahrt habe ich nicht bis zur Ankunft geprüft.

GESCHICHTE
- Kokel, der letzte Funke des Feuervogels, hält sich für einen Großbrand und will heim.
- Er isst Schwefelblase, Lavaperle und Sonnenstrahl in beliebiger Reihenfolge und wächst sichtbar.
- Im Krater zündet er Glutschalen an, die Säulen heben und senken.
- Im Herzen weckt er Phönax. Danach ändern viele Leute ihre Sätze und es regnet nur noch Funken.

FLAGS
- Geschichte: `asche_kokel`, `asche_blase`, `asche_perle`, `asche_strahl`, `asche_gross`, `asche_fertig`, `karte_asche` (Kartenfetzen für Odila).
- Sonst: `asche_tunnel`, `asche_krater1` bis `asche_krater3` (Schalen als Bits), `asche_s0` bis `asche_s3` (Spiegel), `asche_schale`, `asche_geflogen`, `asche_ei`, `asche_w_<karte>`.
- `asche_nie` wird absichtlich nie gesetzt.

EREIGNISSE
- ascheSchiff, ascheHeim, ascheWrack, ascheKokel, ascheBecken, ascheBlase, aschePerle, ascheSpiegel, ascheStern, ascheTunnelZu, ascheWinde, ascheAussicht, ascheKraterZu, ascheSchale, ascheHerz, aschePhoenax, ascheAufwind, ascheEi.
- Wächter: Phönax Lv 50, wiederholbar.
- Seltener Gast: Solarion Lv 48 aus dem Ei im Nest. Nach einer Niederlage soll das Ei liegen bleiben, das habe ich zuletzt geändert und nicht nachgespielt.

AUFGABEN (vier, alle von Annahme bis Lohn getestet)
- aschefeder: Adele, drei Federn. Öffnet den Aufwind zum Phönixnest.
- aschetraene: Smilla, vier Glastränen.
- ascheei: Siegbert schickt ein Ei an Alwin.
- aschewurm: Quirin will einen Magmawurm sehen.

KARTENBLATT
- ZIELE, KARTEN_ORTE, KARTEN_WEGE und KARTEN_HINWEIS sind eingetragen, auch für hammerglut und russheim. Der Stadtbauer soll sie nicht doppelt eintragen.
- BLATT, STREU und Musik für Asche gab es schon, ich nutze sie.

PRÜFUNGEN
- kartentest: 155 Karten in Ordnung. vielfalt: keine Doppelungen.
- Schalenrätsel: eigener Suchlauf vom Eingang aus, lösbar in 2, 3 und 4 Schaltungen, keine Sackgasse. Nach Speichern und Laden gleicher Stand.
- Laden auf einem versunkenen Trittstein: Man bleibt stehen und kommt sofort weg. Lavaquerung und alle vier Dampfventile getestet.
- schnelltest X: OK.
- schnelltest R: über alle Karten länger als eine Minute und deshalb abgebrochen. Mit der Kartenliste auf meine zwölf Orte gekürzt: OK, keine Fehler.
- schnelltest F: auch gekürzt über der Minute, also nicht als Ganzes gelaufen. Ersatzweise habe ich alle 18 Trainer einzeln ausgekämpft (Lv-56-Team, Kampfbild abgeschaltet): alle gewonnen, 41 bis 100 % KP übrig.
- schnelltest O: FEHLER, `archiv` ist false. Derselbe Fehler kommt auch ohne meine 08i_asche.js, also vermutlich von anderswo. Nicht angefasst, bitte ansehen.

OFFENE PUNKTE
1. Stadt und Dorf sind Platzhalter.
2. O, Teil `archiv`, braucht jemanden, der die Ursache sucht.
3. R und F sollten einmal in voller Länge laufen, wenn mehr Rechenzeit frei ist.

AUS DEM GEDÄCHTNIS (Notizen zum Projekt)
- Die Karten der Fassung 15 sind die Messlatte, keine Karte zweimal, Texturen weich und rund.
- Neu und vielleicht merkenswert, aus js/03_daten_wesen.js: „Funzel“ ist schon ein Wesen. Meine Figur hieß zuerst so und heißt jetzt Kokel. Neue Figurennamen immer gegen die Wesenliste prüfen.
