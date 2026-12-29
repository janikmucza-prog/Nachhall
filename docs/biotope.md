# Biotope: Zonen und besondere Orte

Regel: Jedes Biotop bekommt sechs bis sieben Zonen und einen besonderen Ort mit mehreren Etagen. Der besondere Ort gehört zum Biotop, nutzt dessen Rätselart und verrät ein Stück der Hintergrundgeschichte (das gebrochene Versprechen zwischen Menschen und Kreaturen, die drei Schläfer, die Zunft der Leisen).

| Biotop | Zonen | Besonderer Ort | Rätsel | Was man dort erfährt | Stand |
| --- | --- | --- | --- | --- | --- |
| Grünwirr | Farnpfad, Moosgarten, Flussaue, Dickichtweg, Rankenpfad, Tempelhain | Tempel der Gesichter, drei Etagen | Kinderreim, Pflanzen | Jemand hat den Tempel aus allen Karten radiert | gebaut |
| Nebelmoor | Irrweg, Stelzenried, Schilfsee, Altried, Torfstich, Leisenlager | Versunkener Glockenturm, drei Etagen abwärts | Laternen, Klang der vier Glocken | Hier stehen die Namen, die bewahrt werden sollten, auch der eigene | gebaut |
| Stufenland | Nebeltreppe, Terrassengärten, Spiegelhof, Windgrat, Drehscheibenhof, Leisenarchiv, Gipfeldorf | Tempel auf dem Rückgrat, drei Etagen aufwärts | Spiegel und Lichtstrahl, Wind, Drehscheibe, Trittsteine | Der Berg ist der zweite Schläfer und wartet seit tausend Jahren auf eine Pointe | gebaut |
| Tieflicht | Tropfsteintor, Pilzgarten, Kristallhalle, Echogrotte, Unterfluss, Schwarzer See, Die Stille | Das Schlafzimmer, drei Räume | Melodie nachspielen, Echo als Licht, Strömung, Traumtüren | Der dritte Schläfer hält die Luft an, damit er nichts verrät | gebaut |
| Splitterküste | Klippenweg, Fundhafen, Gezeitenbecken, Inselkette, Leuchtturmfels, Wrackbucht, Kritzklippe | Das Wrack der Zusage, drei Decks, danach der Leuchtturm | Ebbe und Flut, Spiegelsplitter, Schlagseite | Die letzte Seite ist in der eigenen Handschrift | gebaut |
| Goldheide | Lerchenweg, Strohweiler, Mohnfelder, Windallee, Großwinden, Alter Kanal, Scheuchenfeld, Nesthof (`docs/nebenbei.md`) | Große Mühle, vier Stockwerke | Drei Wetterhähne, schläfriger Mohn, Windböen, Schleuse, Irrgarten im Korn | Seit das Land auf keiner Karte steht, bläst der Wind, ohne zu wissen, wohin | gebaut |
| Frostkamm | Schneepass, Daunendorf, Tannengrund, Eisspiegel, Hohenfrost, Lawinenhang, Gletschertor | Gletscher, vier Räume | Rutschen auf Eis, Lawinen, Rufen, Antworten auf eingefrorene Fragen | Hier friert ein, was nie eine Antwort bekommen hat | gebaut |
| Flimmersand | Dünenweg, Siebenbrunn, Flimmerebene, Knochental, Tausendtor, Glaswüste, Treibsand | Die große Sanduhr, vier Räume | Luftspiegelungen, Rippen als Trommel, Spiegelbilder ohne Vorbild, Sanduhren umdrehen | Die Zeit steht kurz vor zwölf, und eine Karawane ist seit tausend Jahren gleich da | gebaut |
| Aschenland | Aschenstrand, Rußheim, Schwefelweg, Lavafurt, Hammerglut, Obsidianfeld, Glutpass | Krater, vier Räume | Dampf, Lavasteine, Sonnenspiegel, Glutschalen und Säulen | Der Feuervogel ist nicht erloschen, ihm hat nur keiner Holz gebracht | gebaut |
| Unterblau | Buntriff, Wogenwiese, Tangwald, Mittendrin, Schummergraben, Atemgrund, Lauschsaal (geheim) | Der Dampfer Kopfüber, er steht auf dem Kopf | Tauchen, Strömung, Summmuscheln, fünf Kronleuchter | Was oben keiner mehr summt, sinkt hinunter und klingt dort weiter | gebaut |

Geheime Orte, die erst eine Aufgabe öffnet: Wolkenbank (`horn`), Zwischenstufe (`zaehlen`), Tanzhöhle (`bass`), Kristallherz (`ader`), Mondbucht (`mond`), Flascheninsel (`flaschen`), Irrlichthain (`sechzehn`), in den vergessenen Ländern Ernteglück (einschlafen im lila Mohn), Nordlicht, Sternenoase (`fssterne`) und Phönixnest. Jeder hat ein eigenes Wesen, das sonst nirgends vorkommt.

Reihenfolge der Welt: Schilfsee (Treppe öffnet mit `moor_fertig`) → Stufenland → Abstieg im Gipfeldorf (`stufen_fertig`) → Tieflicht → Kahn auf dem Schwarzen See (`tief_fertig`) → Splitterküste → Segelboot zurück nach Lianenfurt. Die Welt ist ein Ring.

Die vier vergessenen Länder hängen außen daran und sind für die Hauptgeschichte nicht nötig:

| Land | Zugang | Level | Dorf | Stadt mit Halle |
| --- | --- | --- | --- | --- |
| Goldheide | Nordtor von Lianenfurt, mit dem Wimmelzeichen | 9 bis 16 | Strohweiler | Großwinden |
| Frostkamm | Nordtor im Gipfeldorf, mit dem Standzeichen | 23 bis 31 | Daunendorf | Hohenfrost |
| Flimmersand | Klippenweg landeinwärts, sobald man am Meer war | 33 bis 41 | Siebenbrunn | Tausendtor |
| Aschenland | Schiff ab Fundhafen nach dem Finale | 41 bis 50 | Rußheim | Hammerglut |

Unterblau liegt darunter. Man taucht mit dem Tauchgang (Vera in Fundhafen) an der dunklen Stelle vor der Inselkette hinunter, sobald man am Leuchtturm war. Level 38 bis 46, Stadt mit Halle ist Mittendrin. Acht Kreaturen gibt es nur dort (Daten in `js/04d_meerwesen.js`, die gemalten Bilder in `js/02e_meer_gemalt.js`, Gang und Eigenart in `js/06f_meerwesen_bild.js`): Kräusel und Fransolin, Prustel und Plustrich, Lauschel und Nachhorn, Blubbel. Girlandra ist nicht wild, sie wartet am Atemgrund, wenn die Altmuschel offen war. Bauweise: `docs/biotop_bauen.md`.


## Stufenland, Tieflicht, Splitterküste: Technik

- Karten: `js/05a_biotope.js`. Aussehen, Farben, Musik, Stimmung und Gegenstände: `js/08d_biotop_bild.js`. Ereignisse, Rätsel, Finale, Aufgaben, Kartenblätter: `js/08e_biotope.js`.
- `schalter`: Felder, die je nach Flag begehbar sind (Drehscheibe `dreh`, Gezeiten `flut`, Wrack `schlagseite`). `strom`: Felder, die einen weitertragen (der Kartentest prüft, dass man von jedem Ende wieder hinauskommt). `engen`: Felder, an deren Ding man sich quer vorbeizwängen kann. `portale`: Paare von Spiegelsplittern. `wind`: Zeilen mit Windrichtung, Schutz bietet ein Fels direkt darüber. `echo`: fast dunkel, A ins Leere macht für kurze Zeit Licht. `einweg`: Karte ohne Rückweg durch dasselbe Tor.
- Kleinkram am Boden, Teereihen, Fahnen, Kissen und Kristalle: `js/08f_schmuck.js`. Neue Bodendinge in `STREU` (je Biotop) oder `AUFWASSER` eintragen, sie verteilen sich von selbst. Begehbar bleibt, was in der Karte begehbar ist.
- `bio` an einer Karte: anderes Aussehen als das Biotop (Leisenarchiv: Regale statt Bäume, Dielen statt Wiese). `dunkelheit: 1` macht einen Ort dämmrig, Laternen leuchten.
- Ufer, Wege und Wiesen: `bodenBild` in `js/05b_bilder.js` verbiegt die Kanten mit einem weichen Muster (`welle`), Flecken kommen aus `fleck`. Brücken, Plätze und Häuser bleiben gerade.
- Randbewuchs wird zum Weg hin niedriger (`randBild`), damit er niemanden verdeckt.
- Fertig gemalte Karten bleiben im Speicher, bis ihre Fläche zusammen `FELDER_MAX` übersteigt, die ältesten gehen zuerst (`speicherSparen` in `js/08g_laender.js`).
- Level: Stufenland 18 bis 26, Tieflicht 26 bis 33, Splitterküste 33 bis 39. Gemessen mit fünf durchschnittlichen Wesen ohne Hilfsmittel: etwa jeder zweite große Kampf geht knapp gut aus.

## Die vier vergessenen Länder: Technik

Je Land dieselben Dateien, `<land>` ist `heide`, `frost`, `sand` oder `asche`:

| Datei | Inhalt |
| --- | --- |
| `js/05e_<land>.js` | Karten der Wege und des besonderen Ortes |
| `js/05g_<land>.js`, `js/05g_<land>_innen.js` | Karten von Stadt und Dorf, Räume darin |
| `js/08h_stil_<land>.js` | Baustil der Stadt: Häuser, Boden, Licht am Abend |
| `js/08i_<land>.js` | Bilder, Regeln und Geschichte der Wege, Ziele, Orte auf der Weltkarte |
| `js/08k_<land>.js`, `js/08k_<land>_innen.js` | Leute, Tagesablauf, Ereignisse und Aufgaben in Stadt und Dorf, Bilder der Räume |
| `js/05f_halle_<land>.js`, `js/08j_halle_<land>.js` | Halle, siehe `docs/hallen.md` |

Gemeinsam: `js/08g_laender.js` (Eis, Felsblöcke, Steilwände, Landeplätze, Läden, Grenzschilder, Weltkarte), `js/08g_laender_bild.js`, `js/08h_land_bild_a.js` (Heide und Frost), `js/08h_land_bild_b.js` (Sand und Asche), `js/08h_stadt_bild.js`. Das Kaufhaus Allerlei in Großwinden steht in `js/05f_kaufhaus.js` und `js/08j_kaufhaus.js`.

- Leute in den Städten haben je Tageszeit einen Platz. Wer eine Aufgabe zu vergeben hat, ist immer zu finden.
- Der Holzrahmen an den Ausgängen (`tor` in `zeichneKarte`, `js/05b_bilder.js`) gilt nur für die fünf alten Biotope.
- Am Ende jedes besonderen Ortes liegt ein Kartenfetzen (`karte_heide`, `karte_frost`, `karte_sand`, `karte_asche`). Odila Strich im Kartenhaus von Großwinden zeichnet das Land damit wieder auf die Karte.

## Seitenwege (Fassung 21)

Acht Umwege mit Belohnung, je einer am Rand eines alten Weges. Keiner führt an einer Sperre der Hauptgeschichte vorbei. Karten in `js/05e_wege_*.js`, Regeln, Bilder und Aufgaben in `js/08k_wege_*.js`.

| Ort | Zugang | Regel |
|---|---|---|
| Liegender Riese | Flussaue | Ein Baum mit zwei Ebenen, oben drüber und unten durch |
| Treibwiese | Torfstich | Die Wiese treibt dorthin, wo man sich gegen den Rand stemmt |
| Zungengrat | Windgrat | Anlauf: so viele gerade Schritte, so weit der Sprung |
| Park: Wartplatz mit neun Zonen, darunter Schonung, Stillsee, Mooshang | Terrassengärten, durch das Torhaus | Locken statt kämpfen, siehe docs/nebenbei.md |
| Wendelstein | Nebeltreppe | Eine Runde um den Turm ist ein Stockwerk |
| Doppelschacht | Kristallhalle | Das Spiegelbild braucht auch ein freies Feld. Wo nur drüben etwas im Weg steht, schimmert es auf der eigenen Seite blau |
| Schneckenmoor | Schwarzer See, später auch Tropfsteintreppe | Nur die Schneckenspur trägt |
| Quallenbucht | Leuchtturm, später auch Gezeitenbecken | Rosa Quallen werfen drei Felder weit, blaue fünf |
| Horchbucht | Kritzklippe | Der eigene Nachhall hält den Klaffer offen |

## Gemalte Umgebung

Um Innenräume liegt ein gemaltes Bild statt Schwarz: `UMGEBUNG[id] = { malen(k, breite, hoehe, ox, oy), darueber, rand }` in `js/08j_umgebung.js`, `js/08j_umgebung_alt.js` und `js/08j_umgebung_hallen.js` (Hallen der Hüter und Kaufhaus Allerlei). `darueber: true` gilt für Räume, die ihr Dunkel selbst malen. Höchstens zwei Bilder bleiben im Speicher.

## Nebelmoor im Einzelnen

- Altried: überflutetes Dorf. Glocke ohne Klöppel, der Klöppel liegt bei einem Leisen im Torfstich. Nach dem Läuten (`ebbe_altried`) sinkt das Wasser: Schulweg und Turmtür (`oeffnen`) sind frei. Ebbefelder stehen in der Karte als `°`.
- Glockenturm: `turm1` Läutstube mit Spruch, `turm2` Chor mit vier Glocken (Reihenfolge klein, dick, gesprungen, grün; Flag `turm_chor`), `turm3` Kammer der Namen mit Merk.
- Moorlager: Losungswort von der Schultafel, Säusel, Seite 2 von „Das Versprechen“ (siehe `docs/geschichte.md`). Danach Moorgeweih am Schrein im Schilfsee.
- Verfallene Räume: `verfall: 'nass'` oder `'staub'` bei einem Innenraum in `GEBIETE_INNEN`.
