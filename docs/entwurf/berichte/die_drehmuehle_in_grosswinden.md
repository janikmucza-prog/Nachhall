BERICHT halle_heide „Die Drehmühle“ (Großwinden)

Die Halle ist fertig, mit Rätsel, Schülern, Hüterin und einem zweiten Raum. Offen ist nur die Verbindung zur Stadt.

DATEIEN (nur diese beiden geschrieben, kein git)
- /home/user/Nachhall/js/05f_halle_heide.js: zwei Karten in INNEN_MEHR
- /home/user/Nachhall/js/08j_halle_heide.js: Bild, Rätsel, Ereignisse, Hüterin, Stimmung, Kampfhintergründe

GEBAUT
1. halle_heide „Die Drehmühle“ (25x27, kreisrund, dunkle Leere drumherum)
- In der Mitte steht ein Mahlwerk mit drehendem Läuferstein. Darum liegt ein offener Schacht mit großen Zahnrädern.
- Außen liegen acht verschiedene Kammern: Treppe, Kornspeicher, Küche mit Bett im Fass, Siebkammer, Eingang, Sackkammer, Werkstatt, Taubenschlag.
- Der Boden ist ein einziges Bild aus gebogenen Mahlringen mit Mehlstaub. Jedes Möbelstück ist eigens gemalt. Säulen, Teppich vor der Tür und Regalecken gibt es nicht.
- Rätsel: Vier verschiedene Flügelstege drehen sich sichtbar um die Nabe, einer ist kaputt und zeigt anfangs genau auf die Treppe.
  - Drei Hebel tragen Kuchenscheiben: ein rotes Stück dreht eine Achteldrehung, zwei rote Stücke eine Vierteldrehung.
  - Kürzeste Lösung sind vier Züge: Küche, Sackkammer, Kornspeicher, Küche.
  - Eine kleine Scheibe oben rechts zeigt Flügel, Treppe, Tür und Spieler.
  - Das Glockenseil am Eingang stellt alles auf Anfang. Eine Hinweistafel steht daneben.
- Schüler: Grieß (Nabe), Dinkel (Sackkammer), Kleie (Kornspeicher), Spelz (Siebkammer), Level 13 bis 15. Müller Mahlzahn gibt Tipps. Fund: 2 Silbersiegel im Taubennest.

2. halle_heide2 „Der Flügelkopf“ (19x15, Haube von innen wie ein umgedrehtes Boot)
- Rundes Auge zum Himmel mit drehenden Flügeln, Kammrad, Windharfe, Drachen, Hängematte.
- Hüterin Wieke Flaute mit Wusch 15, Pusteblum 15, Sprungohr 16, Federik 17, Geld 1300, eigene Rede vor und nach dem Kampf. Danach verleiheZeichen('zeichen_heide', 'Böenzeichen').

GEPRÜFT
- node --check: beide Dateien in Ordnung. kartentest: keine Meldung zu meinen Karten. vielfalt: keine Doppelungen.
- Spieldurchlauf per Playwright mit echten Schritten, mit einer Probekarte nur im Speicher:
  - durch die Tür hinein; die Treppe war da noch zu
  - alle vier Züge; nach dem ersten gespeichert und geladen, Platz und Stand blieben gleich
  - Hüterin besiegt (Zündel Level 70, reiner Funktionstest), Zeichen erhalten, zurück und hinaus
  - keine Konsolenfehler
- Festsitzen: alle 17 erreichbaren Lagen durchgerechnet, aus jeder sind Treppe und Ausgang erreichbar.
- Bilder: fünf Runden für die Mühle, drei für den Flügelkopf, dazu Ausschnitte in Spielgröße, beim Drehen und im Kampf.
- Bauzeit bis zum ersten Bild, als Rechenzeit gemessen: Mühle 166 bis 217 ms, zuletzt 166 bis 189 ms. Flügelkopf 72 bis 114 ms.
  - Die Uhrzeit lag auf dem stark ausgelasteten Rechner höher, meist 200 bis 600 ms, einmal über 1 s. Auf freiem Rechner konnte ich nicht messen.
  - Beim Gang durch die Tür wird der Boden schon während der Blende gemalt. Danach kommt alles aus dem Vorrat.

FERTIGBILDER
- /tmp/claude-0/s/377240241359/scratchpad/unikat/fertig/halle_heide.png
- /tmp/claude-0/s/377240241359/scratchpad/unikat/fertig/halle_heide2.png

ANSCHLUSS
- Die Stadt grosswinden muss in `tueren` auf 'halle_heide' zeigen. Ausgang ist die Matte (12,26), Ankunft (12,25).
- Der Türeintritt über starteWechsel setzt das Rätsel zurück. Wer schon einmal oben war, bekommt gleich den geraden Weg zur Treppe.
- Ereignisse: muehlHebel, muehlSeil, muehlSchild, muehlGucken, wieke
- Flags: muehle_stand, muehle_oben, muehle_hebel, muehle_kuchen, zeichen_heide
- Neuer Look: wieke. Eigener stil 'drehmuehle'. Der alte Proberaum-Stil 'halle_heide' in js/08h_stadt_bild.js wird von mir nicht mehr benutzt.

OFFEN
- Die Schwierigkeit gegen ein Team mit passendem Level habe ich nicht erprobt.
- Schüler Grieß lässt sich umgehen, weil der Steg drei Felder breit ist.
- Fremd, nur gemeldet: kartentest zeigt derzeit 6 Fehler. Alle, die ich angesehen habe, betreffen halle_frost (Fund und Figuren über das Eis nicht erreichbar).
