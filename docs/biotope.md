# Biotope: Zonen und besondere Orte

Regel: Jedes Biotop bekommt sechs bis sieben Zonen und einen besonderen Ort mit mehreren Etagen. Der besondere Ort gehört zum Biotop, nutzt dessen Rätselart und verrät ein Stück der Hintergrundgeschichte (das gebrochene Versprechen zwischen Menschen und Kreaturen, die drei Schläfer, die Zunft der Leisen).

| Biotop | Zonen | Besonderer Ort | Rätsel | Was man dort erfährt | Stand |
| --- | --- | --- | --- | --- | --- |
| Grünwirr | Farnpfad, Moosgarten, Flussaue, Dickichtweg, Verwachsener Pfad, Tempelhain | Tempel der Gesichter, drei Etagen | Kinderreim, Pflanzen | Jemand hat den Tempel aus allen Karten radiert | gebaut |
| Nebelmoor | Irrweg, Stelzenried, Schilfsee, Altried, Torfstich, Moorlager | Versunkener Glockenturm, drei Etagen abwärts | Laternen, Klang der vier Glocken | Hier stehen die Namen, die bewahrt werden sollten, auch der eigene | gebaut |
| Stufenland | Nebeltreppe, Terrassengärten, Spiegelhof, Windgrat, Drehscheibenhof, Archiv der Leisen, Gipfeldorf | Tempel auf dem Rückgrat, drei Etagen aufwärts | Spiegel und Lichtstrahl, Wind, Drehscheibe, Trittsteine | Der Berg ist der zweite Schläfer und wartet seit tausend Jahren auf eine Pointe | gebaut |
| Tieflicht | Tropfsteintor, Pilzgarten, Kristallhalle, Echogrotte, Unterfluss, Schwarzer See, Die Stille | Das Schlafzimmer, drei Räume | Melodie nachspielen, Echo als Licht, Strömung, Traumtüren | Der dritte Schläfer hält die Luft an, damit er nichts verrät | gebaut |
| Splitterküste | Klippenweg, Fundhafen, Gezeitenbecken, Inselkette, Leuchtturmfels, Wrackbucht, Kritzklippe | Das Wrack der Zusage, drei Decks, danach der Leuchtturm | Ebbe und Flut, Spiegelsplitter, Schlagseite | Die letzte Seite ist in der eigenen Handschrift | gebaut |

Geheime Orte, die erst eine Aufgabe öffnet: Wolkenbank (`horn`), Zwischenstufe (`zaehlen`), Tanzhöhle (`bass`), Kristallherz (`ader`), Mondbucht (`mond`), Insel der Flaschenpost (`flaschen`), Irrlichthain (`sechzehn`). Jeder hat ein eigenes Wesen, das sonst nirgends vorkommt.

Reihenfolge der Welt: Schilfsee (Treppe öffnet mit `moor_fertig`) → Stufenland → Abstieg im Gipfeldorf (`stufen_fertig`) → Tieflicht → Kahn auf dem Schwarzen See (`tief_fertig`) → Splitterküste → Segelboot zurück nach Lianenfurt. Die Welt ist ein Ring.

## Stufenland, Tieflicht, Splitterküste: Technik

- Karten: `js/05a_biotope.js`. Aussehen, Farben, Musik, Stimmung und Gegenstände: `js/08d_biotop_bild.js`. Ereignisse, Rätsel, Finale, Aufgaben, Kartenblätter: `js/08e_biotope.js`.
- `schalter`: Felder, die je nach Flag begehbar sind (Drehscheibe `dreh`, Gezeiten `flut`, Wrack `schlagseite`). `strom`: Felder, die einen weitertragen (der Kartentest prüft, dass man von jedem Ende wieder hinauskommt). `engen`: Felder, an deren Ding man sich quer vorbeizwängen kann. `portale`: Paare von Spiegelsplittern. `wind`: Zeilen mit Windrichtung, Schutz bietet ein Fels direkt darüber. `echo`: fast dunkel, A ins Leere macht für kurze Zeit Licht. `einweg`: Karte ohne Rückweg durch dasselbe Tor.
- Kleinkram am Boden, Teereihen, Fahnen, Kissen und Kristalle: `js/08f_schmuck.js`. Neue Bodendinge in `STREU` (je Biotop) oder `AUFWASSER` eintragen, sie verteilen sich von selbst. Begehbar bleibt, was in der Karte begehbar ist.
- `bio` an einer Karte: anderes Aussehen als das Biotop (Archiv der Leisen: Regale statt Bäume, Dielen statt Wiese). `dunkelheit: 1` macht einen Ort dämmrig, Laternen leuchten.
- Ufer, Wege und Wiesen: `bodenBild` in `js/05b_bilder.js` verbiegt die Kanten mit einem weichen Muster (`welle`), Flecken kommen aus `fleck`. Brücken, Plätze und Häuser bleiben gerade.
- Randbewuchs wird zum Weg hin niedriger (`randBild`), damit er niemanden verdeckt.
- Nur die letzten vier besuchten Karten bleiben fertig gemalt im Speicher (`speicherSparen`).
- Level: Stufenland 18 bis 26, Tieflicht 26 bis 33, Splitterküste 33 bis 39. Gemessen mit fünf durchschnittlichen Wesen ohne Hilfsmittel: etwa jeder zweite große Kampf geht knapp gut aus.

## Seitenwege (Fassung 21)

Acht Umwege mit Belohnung, je einer am Rand eines alten Weges. Keiner führt an einer Sperre der Hauptgeschichte vorbei. Karten in `js/05e_wege_*.js`, Regeln, Bilder und Aufgaben in `js/08k_wege_*.js`.

| Ort | Zugang | Regel |
|---|---|---|
| Liegender Riese | Flussaue | Ein Baum mit zwei Ebenen, oben drüber und unten durch |
| Treibwiese | Torfstich | Die Wiese treibt dorthin, wo man sich gegen den Rand stemmt |
| Zungengrat | Windgrat | Anlauf: so viele gerade Schritte, so weit der Sprung |
| Wendelstein | Nebeltreppe | Eine Runde um den Turm ist ein Stockwerk |
| Zwillingsschacht | Kristallhalle | Das Spiegelbild braucht auch ein freies Feld |
| Schneckenmoor | Schwarzer See, später auch Tropfsteintreppe | Nur die Schneckenspur trägt |
| Quallenbucht | Leuchtturm, später auch Gezeitenbecken | Rosa Quallen werfen drei Felder weit, blaue fünf |
| Horchbucht | Kritzklippe | Der eigene Nachhall hält den Klaffer offen |

## Gemalte Umgebung

Um Innenräume liegt ein gemaltes Bild statt Schwarz: `UMGEBUNG[id] = { malen(k, breite, hoehe, ox, oy), darueber, rand }` in `js/08j_umgebung.js` und `js/08j_umgebung_alt.js`. `darueber: true` gilt für Räume, die ihr Dunkel selbst malen. Höchstens zwei Bilder bleiben im Speicher.

## Nebelmoor im Einzelnen

- Altried: überflutetes Dorf. Glocke ohne Klöppel, der Klöppel liegt bei einem Leisen im Torfstich. Nach dem Läuten (`ebbe_altried`) sinkt das Wasser: Schulweg und Turmtür (`oeffnen`) sind frei. Ebbefelder stehen in der Karte als `°`.
- Glockenturm: `turm1` Läutstube mit Spruch, `turm2` Chor mit vier Glocken (Reihenfolge klein, dick, gesprungen, grün; Flag `turm_chor`), `turm3` Kammer der Namen mit Merk.
- Moorlager: Losungswort von der Schultafel, Säusel, Seite 2 von „Das Versprechen“ (siehe `docs/geschichte.md`). Danach Moorgeweih am Schrein im Schilfsee.
- Verfallene Räume: `verfall: 'nass'` oder `'staub'` bei einem Innenraum in `GEBIETE_INNEN`.
