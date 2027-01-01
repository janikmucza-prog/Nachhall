# Nebenbei: Angeln, Beete, Revanchen, Eier, Vorstufen, Grabung, Schonung, Park

Alles hier ist freiwillig. Für die Geschichte ist nichts davon nötig.

## Angeln (`js/08l_angeln.js`)

Geangelt wird nur in echtem Wasser: keine Wolken, keine Lava, keine Luftspiegelungen. Deshalb hat das Stufenland kein Angelgewässer, im Aschenland gibt es nur das Meer am Aschenstrand, und Siebenbrunn fehlt (sechs der sieben Wasser dort sind Sand, das echte gehört zur Aufgabe „Sechs Schüchterne“). Von 94 Karten mit Wasserzeichen sind 18 Gewässer dabei (`ORTE`), überall sonst bleibt alles, wie es war. Der Steg im Schilfsee mit seiner Geschichte (`EREIGNIS.angeln`) ist unberührt.

### Bedienung
Vor das Wasser stellen, A drücken, Rute wählen. Beim Biss (Ausrufezeichen, Ton) A drücken und halten: Halten zieht, Loslassen gibt nach. Die Schnur soll im grünen Bereich bleiben, bis der Fisch am Ufer ist. Wer nur hält, dem reißt sie. Einholen (B) kostet vor dem Biss nichts, danach endet die Serie. Der Schwimmer landet da, wo man ihn sieht (`landung`), die Leiste liegt oben oder unten, je nachdem, wo sie nichts verdeckt (`leisteOben`). Verdecken Dach oder Baum das ganze Wasser oder steht man unter einem Eisloch, sagt das ein Satz, und es wird nicht geangelt. Etwa sieben von zehn Bissen sind Wesen, dann folgt ein normaler wilder Kampf. Der Rest sind kleine Fische (20 %) und Fundstücke (10 %).

### Die drei Ruten
| Rute | Von wem | Wofür |
|---|---|---|
| Weidenrute (`angel_rute1`) | Fischer, Lianenfurt, sobald man eine Kreatur hat. Dazu das Fangbuch | kleine und häufige Wesen. Nie stärker als das eigene Team minus zwei Level (Entwicklungsstufen zählen vor), in Lianenfurt Lv 3 bis 5 |
| Summrute (`angel_rute2`) | Tjark, Eisspiegel, wenn man die Weidenrute hat | größere, dazu Lagunix an stillen Stellen |
| Tiefenrute (`angel_rute3`) | Stegangler, Fundhafen. Er will dafür einen Dienstag, der mit jeder Rute an der Splitterküste beißt, im Fundhafen mit der Summrute am ehesten. Wer schon einen hat, gibt ihn gleich ab | die Großen und die besonderen Fänge |

Auch Summrute und Tiefenrute locken nichts an, was mehr als zwei Level über dem stärksten eigenen Wesen liegt (Entwicklungsstufen zählen vor). Rute, Buch und Schwimmer wechseln im selben Schritt den Besitzer wie das, was man dafür gibt, erst danach wird geredet und gezeigt. Fehlt einem Spielstand trotzdem etwas davon, reicht der Geber es beim nächsten Gespräch nach.

### Was beißt, je Rute und Land
Anteil an allen Würfen, gemessen mit je 40.000 Würfen, halb Tag, halb Nacht, Serie 0 bis 5. „nachts“ und „tags“ heißt: dann dreimal so gern. „selten“ wird mit der Serie häufiger. **Fett** kommt nirgends sonst wild vor, nur durch Entwicklung.

| Land | Weidenrute | Summrute | Tiefenrute |
|---|---|---|---|
| Grünwirr | Lv 5 bis 7: Glitsch 42 %, Plansch 28 % | Lv 15 bis 18: Schuppfin 39 %, Gleitpelz 31 % | Lv 24 bis 27: **Haifürst** 40 %, Gleitpelz 16 %, Dammwerk 14 % (selten) |
| Nebelmoor | Lv 10 bis 13: Matsch 42 %, Tintling 28 % | Lv 17 bis 20: Quallux 39 %, **Moorwatz** 31 % | Lv 26 bis 29: **Moorunke** 38 %, Bleicholm 18 % (selten, nachts), **Moorwatz** 15 % |
| Goldheide | Lv 9 bis 12: Glubsch 44 %, Teichnadel 26 % (tags) | Lv 17 bis 20: Kneifzang 41 %, Tupfquak 29 % (nachts) | Lv 27 bis 30: **Pfeilgift** 52 %, Tortugar 18 % (selten) |
| Frostkamm | Lv 21 bis 24: Watschel 42 %, Heuler 28 % | Lv 27 bis 30: Rutschwin 52 %, Zapfenzahn 18 % (selten) | Lv 33 bis 35: **Stromotter** 34 % (nachts), Walrox 24 %, Zapfenzahn 13 % (selten) |
| Tieflicht | Lv 24 bis 27: Ködrich 42 %, Riffast 28 % | Lv 30 bis 33: Tiefglimm 50 %, **Tiefenlock** 20 % | Lv 36 bis 38: **Tiefenlock** 52 %, **Nesselkron** 18 % (selten) |
| Splitterküste | Lv 31 bis 34: Zwack 40 % (tags), Sandstern 30 % (nachts) | Lv 36 bis 38: Zuckaal 39 %, Krakonos 31 % | Lv 41 bis 43: **Korallkron** 55 %, Brandungar 15 % (selten) |
| Flimmersand | Lv 32 bis 35: Teichkeim 40 % (tags), Schnuppe 30 % (nachts) | Lv 37 bis 40: Fünfarm 44 %, Perlmuta 26 % | Lv 43 bis 45: **Lotosia** 52 %, Nixengeist 18 % (selten) |
| Aschenland | Lv 39 bis 42: Kriechhaus 44 %, Klabaut 26 % (nachts) | Lv 44 bis 47: Spiralon 36 %, Wrackspuk 26 % (nachts), Reißkiefer 8 % (selten) | Lv 49 bis 51: **Riffknack** 52 %, Reißkiefer 18 % (selten) |

Der Quellsee liegt weiter hinten, dort beißt an der Weidenrute Lv 12 bis 14.

| Land (Buchstabe) | Gewässer | Fische und Fundstück |
|---|---|---|
| Grünwirr (E) | Lianenfurt, Flussaue, Quellsee | Moosling (nur Weidenrute), Flüsterer, Muschel |
| Nebelmoor (N) | Schilfsee, Stelzenried, Altried | Schleie (nur Weidenrute) (nachts öfter), Halmfisch, Klingel |
| Goldheide (G) | Alter Kanal, Großwinden | Treidling (nur Weidenrute), Raschler (tags öfter), Schweif |
| Frostkamm (E) | Eisspiegel, Daunendorf | Lachforelle (nur Summrute, Tiefenrute), Bettflunder (nur Weidenrute, Summrute) (nachts öfter), Nieser |
| Tieflicht (L) | Schwarzer See, Unterfluss | Funzler (nur Weidenrute), Dunkling, Haken |
| Splitterküste (B) | Fundhafen, Inselkette, Quallenbucht | Kofferfisch (nur Weidenrute), Ebbsprotte, Dienstag |
| Flimmersand (E) | Tausendtor, Sternenoase (geheim, dort ist immer Nacht) | Dünenhecht (nur Weidenrute), Wünschel (nachts öfter), Achtwasser |
| Aschenland (R) | Aschenstrand | Aschenbutt (nur Weidenrute), Zischel (nachts öfter), Bims |

Namen sind ein Wort mit höchstens 12 Zeichen, der Witz steht im Text. Die Fische liegen im Beutel im Fach Garten (Fischsuppe, siehe Beete) oder gehen zurück ins Wasser, dann beißt der nächste schneller.

### Serie, Glanz und stille Stellen
- **Serie:** Wer am selben Fleck stehen bleibt und nichts entwischen lässt, sammelt bis 10. Seltene Wesen werden damit häufiger, Glanz auch: Serie 0 1 zu 8192, Serie 5 etwa 1 zu 745, Serie 10 etwa 1 zu 390.
- **Stille Stellen:** Im Unterfluss und in der Quallenbucht liegt das Wasser an jedem Spieltag an sechs Uferstellen spiegelglatt. Dort beißt mit Summrute oder Tiefenrute bei jedem zweiten Wurf Lagunix. Der Dunkelangler und Glas sagen, wie weit es bis zur nächsten ist.

### Fangbuch und Belohnung
Acht Seiten, eine je Land. Die drei Funde einer Seite bringen ein Silbersiegel, die volle Seite den Lohn des Landes und einen Buchstaben. Dem Fischer fehlt sein Name, nur das T ist ihm geblieben. Mit allen acht Seiten heißt er wieder Engelbert und gibt seinen Schwimmer her: Die Serie wächst doppelt so schnell, und die Schnur verzeiht mehr.

### Gemessen
- Volle Seite: im Mittel 17 bis 21 Würfe, wenn man Rute und Tageszeit passend wählt, neun von zehn unter 29 bis 41.
- Lagunix an der stillen Stelle: neun von zehn nach höchstens 4 Würfen, längstens 13.
- Ein Wurf samt Kampf dauert 11 bis 17 Sekunden. EP je Minute 163 (Grünwirr) bis 7157 (Aschenland), Geld 19 bis 62. Trainerkämpfe ohne Laufwege bringen mehr: 2,3- bis 24-mal so viele EP und über 70-mal so viel Geld. Angeln ist also keine Geldpresse.
- Ein aufmerksamer Testspieler holt 98 bis 100 % heraus, einer, der nur nebenbei hinsieht, kleine und mittlere immer, große je nach Rute 33 bis 70 %.

### Spielstand
`SP.angel = { rute, b, w, halb, voll, s, wuerfe, gefangen, dank, dienstag, gelacht, muschel, name }`. `b` Funde, `w` Wesen (`land:Name`), `s` die Serie. Alles darf fehlen, `stand()` füllt auf. Neues Gewässer: Zeile in `ORTE` (Kennung, Land, `wasser`), Wasserzeichen mit `zeichen`, wenn es nicht `~` ist. `AN` in `tools/schnelltest.py` prüft das alles.

## Revanchen

Datei: `js/08l_revanche.js` (alles unter `revanche`), dazu der Reiter „Revanche“ im Tagebuch (`js/08s_buecher.js`) und der Abschnitt `RE` in `tools/schnelltest.py`.

**Hüter und Meister.** Alle vierzehn (zehn Hüter, vier Meister) fordern dich nach dem Sieg noch dreimal. Zeichen, Rat und Enden bleiben unberührt. Wer eine Runde will, trägt einen roten Kringel über dem Kopf. Man spricht ihn an, er fragt, und bei „Nein“ kommt das alte Gespräch wie immer.

| Runde | Wann | Belohnung |
| --- | --- | --- |
| 1 | ein Spieltag (2400 Sekunden) nach dem Sieg, und zwei Hüter weiter in der Geschichte | etwas für den Beutel (`lohn`) |
| 2 | ein Spieltag später, fünf Hüter weiter | eine Attacke, die sonst niemand zeigt (`lehre`), für eine Kreatur mit passendem Typ. Passt niemand, bleibt das Angebot stehen |
| 3 | ein Spieltag später, nach dem Rat der Hüter | ein Andenken (`ding`) und 3 Goldsiegel |

Dazu gibt es jedes Mal Geld. Eine Niederlage kostet nichts: Das Team ist danach wie vor dem Kampf (KP, Zustand, Einsätze), was man aus dem Beutel genommen hat, ist wieder da, und man darf sofort noch einmal. Die Erfahrung für schon besiegte Gegner bleibt, wie bei jedem Kampf. Geheilt wird nicht, sonst wäre jeder Kringel mit „Aufgeben“ ein Rasthaus. Runde und Lohn stehen im selben Schritt im Spielstand, die Sätze kommen danach.

**Uhr.** Alle Zeiten gehen nach der Uhr der Beete (`revanche.jetzt()`), nicht nach `SP.zeit`. Sie läuft auch im Flimmersand weiter. `takt` merkt sich, dass ein Stand schon umgestellt ist.

**Leute auf den Wegen.** Jeden Spieltag wollen bis zu fünf schon besiegte Trainer noch einmal, zwei davon aus dem Land, in dem man gerade ist. Jeder hat zwei eigene Sätze in `TRAINER` (Schlüssel ist die `id` der Figur). Er springt niemanden an, man muss ihn ansprechen. Zu den alten Bekannten kommt eine Kreatur aus der Gegend, ab dem zweiten Sieg eine weitere. Es gibt Geld und die halbe Erfahrung eines gewöhnlichen Trainers (`halbeErfahrung`), sonst wären fünf am Tag mehr als alle neuen Trainer zusammen. Auch hier kostet eine Niederlage nichts: Das Team ist wie vorher, man bleibt stehen, und der Gegner hat an dem Tag weiter Zeit. Wer gerade eine Aufgabe zu vergeben hat oder in einer mitspielt (`istGeber`), kommt nicht auf die Tagesliste. Das Tagebuch nennt bei Räumen auch den Ort vor der Tür (`revanche.wo`). Kommt ein neuer Trainer in eine Karte, bitte hier zwei Sätze ergänzen. Der Test `RE` meldet fehlende.

**Hinweise.** Ein einziges Mal meldet eine Zeile am unteren Rand, dass der erste Hüter noch einmal will (`hinweisH`), und ein einziges Mal, was der Kringel über den Leuten bedeutet (`hinweis`). Beide warten, bis unten nichts anderes steht, der zweite auch, bis so jemand im Bild ist. Danach hängt nur noch ein kleiner Kringel am Reiter „Revanche“, solange ein Hüter wartet. Die Reiter des Tagebuchs malt `revanche.reiter(TAGEBUCH, n)`, jedes Schild so breit wie sein Wort. Es kommt mit jeder Liste zurecht, die in die Zeile passt.

**Abschluss.** Nach allen dreizehn dritten Runden war bei Mama Besuch da. Danach hängt ein Bild an der Wand (ansprechen: ansehen, umdrehen), und es steht auch im Tagebuch. Marianne aus Unterblau trägt `spaet: true`: Ihr Andenken zählt mit (vierzehn), aber das Bild wartet nicht auf sie und zeigt weiter dreizehn. Hinten schreibt sie sich dazu, sobald ihre dritte Runde geschafft ist (`rueckseite`).

**Spielstand.** `SP.revanche = { s, t, lv, tr, tag, heute, fertig, lehre, lehrTag, bild, hinweis, hinweisH, takt }`. Jedes Feld darf fehlen (`stand()` füllt auf). Bei alten Spielständen melden sich die Hüter nach und nach, alle knapp zwei Minuten einer.

**Stärke.** Das Level hängt am Durchschnitt der drei stärksten Kreaturen des Spielers. Der Abstand steht für jeden Hüter und jede Runde in `PLUS`, für Trainer in `trainerLevel`. Wer nur mit drei oder weniger Kreaturen zu einem Hüter kommt, wird um etwa ein Zwanzigstel des Levels geschont (`klein`). Ausgemessen ist das mit einem gemütlichen Testspieler (nimmt die wirksamste Attacke, heilt erst unter einem Drittel, plant nicht voraus) auf 60 bis 80 Prozent Siege. Wer vorausplant und rechtzeitig wechselt, gewinnt etwa neun von zehn. Für Trainer, die danach zu leicht oder zu schwer waren, steht in `ANGLEICH` ein eigener Ausgleich in Leveln: eine Zahl, oder zwei (kurz nach dem ersten Sieg, und wenn das Team mehr als zehn Level weiter ist). Damit das messbar bleibt, bringt jeder Trainer immer dieselben neuen Kreaturen mit. Wer an Teams oder Attacken dreht, muss neu messen.

## Beete, Ernte und Kochen (`js/08l_beete.js`)

Freiwillig und ohne Zeitdruck. Es wachsen zwölf Beeren, jede mit eigener roher Wirkung. Die Kennungen (`radieschen`, `kohl` …) stammen aus der Zeit, als es noch Gemüse war, und bleiben wegen der Spielstände. Namen: ein Wort, höchstens 12 Zeichen. In 17 Dörfern und Städten stehen 32 Beete mit zusammen 90 Plätzen, in allen 15 Rasthäusern und bei dir zu Hause steht ein Kessel. Prüfabschnitt: `BE`, die beiden Aufgaben spielt `Q` mit.

### Bedienung
- **Beet:** davor stellen und A. Leerer Platz: Saat wählen (die zuletzt gesäte steht vorn, sonst die des Landes), danach auf Wunsch gleich den Rest des Beets damit. Wächst etwas und ist trocken: das ganze Beet wird gegossen. Gegossen: kurze Zeile, wie lange es noch dauert. Reif: ernten. Keine dieser Meldungen hält das Spiel an, nur die erste Ernte jeder Sorte zeigt einmal eine Karte.
- **Kessel:** zwei oder drei Zutaten antippen, umrühren. Eine Mischung, die kein Gericht ist, ergibt ein „Löffelding" (25 KP). Bekannte Gerichte lassen sich aus dem Kochbuch direkt in den Topf legen, unbekannte stehen dort als Schatten mit einem Hinweis.
- **Beutel:** Gerichte liegen im Fach Küche, Beeren, Saat und Fische im Fach Garten (`docs/menue.md`).
- **Roh essen:** jede Beere geht auch ungekocht, im Beutel und im Kampf, für eine Kreatur. Passt sie nicht, sagt das ein kurzer Satz und die Beere bleibt im Beutel. Die Wirkung steht als `roh` in `SORTEN` (`klar`: 1 für jeden Zustand oder eine Liste) und in Worten in `kurz`. Gekocht wirken dieselben Beeren klar stärker, `BE` rechnet das für jedes heilende Gericht nach. Tee und Sud vom Krämer kosten so wenig (Tee 60, Sud 200, Starksud 550, Klartee 100 Marken), dass sie neben Garten und Topf noch einen Kauf wert sind.
- **Im Kampf:** alles außer Duftkuchen, Happen und Dunbeere. Teamgerichte brauchen keine Auswahl.

### Wachsen
Eigene Uhr `SP.beete.uhr` in Sekunden. Sie folgt `SP.zeit`, läuft aber auch im Flimmersand weiter, wo die Tageszeit auf Mittag steht. Vier Stufen (ab 0, 24, 62 und 100 Prozent). Gegossen (15 Minuten lang) wächst alles doppelt so schnell und gibt ein Stück mehr, im Heimatland um ein Viertel schneller. Nichts verdirbt, auch nach vielen Spieltagen nicht. Jede Ernte gibt mindestens eine Saat zurück. Beim ersten Besuch ist je Beet der erste Platz reif, der zweite meist auf halbem Weg.

| Beere | Kennung | roh | Saat | zu Hause in | Minuten | Ernte | Saat kostet | Verkauf je Beere | Verkauf je Saat |
|---|---|---|---|---|---|---|---|---|---|
| Rubibeere | `radieschen` | 15 KP | Rubisaat | Grünwirr | 15 | 3 | 40 | 7 | 4 |
| Mimbeere | `minze` | löst Schlaf und Fäule | Mimsaat | Grünwirr | 20 | 3, kommt zweimal wieder | 60 | 7 | 6 |
| Lumbeere | `bohne` | löst Dröhnen | Lumsaat | Nebelmoor | 25 | 3, kommt zweimal wieder | 80 | 9 | 8 |
| Wolbeere | `kohl` | 50 KP | Wolsaat | Stufenland | 40 | 2 | 120 | 22 | 12 |
| Glimbeere | `pilz` | löst Geblendet | Glimsaat | Tieflicht | 30 | 3, kommt zweimal wieder | 90 | 11 | 9 |
| Huibeere | `salat` | löst Umrankt und Starre | Huisaat | Splitterküste | 20 | 3 | 60 | 8 | 6 |
| Brumbeere | `kuerbis` | 3 Einsätze je Attacke | Brumsaat | Goldheide | 50 | 2 | 140 | 28 | 14 |
| Fribeere | `moehre` | löst Brand | Frisaat | Frostkamm | 30 | 3 | 80 | 11 | 8 |
| Gambeere | `kamille` | löst Furcht und Gewimmel | Gamsaat | Frostkamm | 30 | 3, kommt zweimal wieder | 90 | 11 | 9 |
| Dunbeere | `melone` | Vertrauen +5 | Dunsaat | Flimmersand | 50 | 2 | 140 | 28 | 14 |
| Glubeere | `tomate` | löst Frostbiss und Nass | Glusaat | Aschenland | 40 | 3 | 120 | 16 | 12 |
| Nixbeere | `ohne` | löst jeden Zustand | Nixsaat | nirgends | 25 | 2 | keiner | keiner | keiner |

### Gerichte

| Gericht | Kennung | Zutaten | Wirkung |
|---|---|---|---|
| Rubibrot | `brot` | Rubibeere, Rubibeere | 40 KP |
| Mimtee | `minztee` | Mimbeere, Mimbeere | 20 KP, löst Zustand |
| Ohrensuppe | `suppe` | Lumbeere, Mimbeere, Rubibeere | 35 KP (ganzes Team) |
| Lumbrei | `mus` | Lumbeere, Lumbeere | je 5 Einsätze |
| Wolkenkloß | `kloss` | Wolbeere, Wolbeere, Rubibeere | 140 KP |
| Glimpfanne | `pfanne` | Mimbeere, Glimbeere, Glimbeere | alle Einsätze |
| Windwickel | `wickel` | Lumbeere, Fribeere, Huibeere | 80 KP, löst Zustand |
| Brumsuppe | `brumm` | Brumbeere, Fribeere | 70 KP (ganzes Team) |
| Weckbrühe | `weck` | Mimbeere, Rubibeere, Glubeere | weckt eine besiegte Kreatur mit halber KP |
| Gähntee | `gaehn` | Gambeere, Mimbeere | löst Zustand (ganzes Team) |
| Duftkuchen | `duft` | Gambeere, Brumbeere | seltene Wesen im Gras fünfmal so schwer gewichtet, 10 Minuten |
| Happen | `happen` | Dunbeere, Fribeere | Vertrauen +20 |
| Gluttopf | `eintopf` | Lumbeere, Wolbeere, Glubeere | 120 KP (ganzes Team) |
| Festmahl | `fest` | Brumbeere, Dunbeere, Glubeere | 60 KP, je 3 Einsätze, Vertrauen +8 (ganzes Team) |
| Fischsuppe | `fisch` | Fisch, Glubeere | 160 KP |
| Nixkuchen | `kuchen` | Brumbeere, Mimbeere, Nixbeere | alle KP, löst Zustand, alle Einsätze (ganzes Team) |

Als Fisch zählt jeder Gegenstand mit `fach: 'zutaten'` aus `js/08l_angeln.js`. Ein Gericht verkauft sich für ungefähr so viel wie seine Zutaten, Kochen ist also kein Geschäft.

### Orte

| Ort | Land | Beete (Feld ganz links, Größe) |
|---|---|---|
| Wurzelheim | Grünwirr | (5, 7), 3 Plätze; (21, 12), 3 Plätze |
| Lianenfurt | Grünwirr | (10, 7), 3 Plätze |
| Blätterdach | Grünwirr | (13, 12), 2 Plätze; (8, 12), 2 Plätze |
| Stelzenried | Nebelmoor | (10, 7), 3 Plätze; (20, 13), 2 Plätze |
| Altried | Nebelmoor | (11, 11), 2 Plätze |
| Terrassengärten | Stufenland | (19, 15), 3 Plätze; (12, 9), 3 Plätze |
| Gipfeldorf | Stufenland | (17, 20), 3 Plätze; (11, 20), 3 Plätze |
| Pilzgarten | Tieflicht | (27, 12), 3 Plätze; (24, 21), 3 Plätze |
| Fundhafen | Splitterküste | (19, 21), 3 Plätze; (9, 9), 3 Plätze |
| Strohweiler | Goldheide | (4, 10), 3 Plätze; (18, 21), 3 Plätze |
| Großwinden | Goldheide | (46, 25), 2 Plätze; (3, 37), 3 Plätze |
| Daunendorf | Frostkamm | (14, 4), 3 Plätze; (31, 7), 3 Plätze |
| Hohenfrost | Frostkamm | (48, 20), 3 Plätze; (42, 33), 3 Plätze |
| Siebenbrunn | Flimmersand | (26, 17), 3 Plätze; (35, 11), 3 Plätze |
| Tausendtor | Flimmersand | (39, 26), 3 Plätze; (35, 13), 3 Plätze |
| Rußheim | Aschenland | (2, 17), 3 Plätze; (30, 21), 3 Plätze |
| Hammerglut | Aschenland | (4, 25), 2 Plätze; (13, 27), 3 Plätze |

Das Moorlager hat kein Beet, es ist das Leisenlager und kein Dorf. Neue Orte kommen in `ORTE`: Kennung der Karte, Land, dann je Beet `[x, y, Plätze, Rahmen, [was beim ersten Besuch wächst]]`. Rahmen stehen in `LANDART`. `BE` prüft für jedes Tor der Karte, dass kein Feld abgeschnitten wird, und für alle Orte, dass keine feste Runde (`f.gang`) durch ein Beet führt oder darin hält. Leute auf festen Runden fragen `frei()` nicht, deshalb muss das Beet ausweichen.

### Woher Saat kommt
Alle Krämer, als dritter Punkt „Saatgut". Auch die acht Krämer der vier späten Länder (Karten `kraemer_*`) führen das ganze Gespräch von `EREIGNIS.kraemer`, mit Ankauf, aber mit eigenen Waren, eigenem Namen und eigenen Sätzen (`laden`, `name`, `text`, `tschuess` an der Figur). Es gibt immer die Sorten des Landes, dazu Rubisaat und Mimsaat. Beim Verkaufen bringt Saat nur ein Zehntel. Saat kommt außerdem von jeder Ernte, von der Gärtnerin in Wurzelheim (führt ein und hilft höchstens einmal am Spieltag aus, wenn gar keine Saat mehr da ist; dann steht sie immer draußen) und von den Aufgaben. Andere Dateien geben sie mit `gib('saat_<kennung>', n)`.

### Aufgaben
- **Die dritte Zutat** (`suppe`, erste Hälfte): Der Koch in Lianenfurt hat eine Zutat seiner Suppe vergessen. Es ist die Mimbeere, die gegen das Vergessen hilft.
- **Die Nixbeere** (`kraut`, zweite Hälfte): Gärtner Hut im Pilzgarten hat eine Saat, auf der nichts steht. Sie blüht erst, wenn man ihr einen Namen gibt. Er steht in `SP.beete.name` und gilt danach überall: Aus „Lotte" werden Lotte, Lottesaat und Lottekuchen, eine Endung „beere" fällt bei Saat und Kuchen weg.

### Spielstand
`SP.beete = { uhr, sah, p, buch, kennt, name, duft, gabe, rede, satz, zuletzt, ernten, gekocht }`. `p['wurzelheim:01'] = { s: Sorte, w: Wachstum bei t, t, n: nass bis, g: gegossen, r: wie oft schon nachgewachsen }` oder 0 für leer. Alles fehlt in alten Ständen und wird beim ersten Betreten ergänzt (`beetStand`). Steht ein alter Held genau auf einem neuen Beet, setzt ihn `sichererPlatz` daneben.

## Eier und der Nesthof (`js/08o_eier.js`, Karte `js/05k_nesthof.js`)

Ein Ei ist das Einzige auf der Welt, das noch nichts vergessen hat. Alles hier ist freiwillig, nichts verdirbt, und echte Zeit zählt nie. Prüfabschnitt: `EI`.

### Orte
- **Nesthof** (`nesthof`): Goldheide, Tor am rechten Rand des Lerchenwegs (Zeile 21, Schild daneben, darüber ein Stück Zaun statt Korn, damit man auf dem Weg zu sehen ist). Der ganze Hof liegt in einem uralten Nest, sein Rand ist das Geflecht. Henna (Nesthüterin, weiß angeblich von nichts) und Dotti (lernt bei ihr). Auslauf, Wäscheleine, Sonnenbank, Nester aller Größen, ein Riesennest zum Hineingehen mit einem Fund, drei Hühner (`stadtBild('huehner')`). Nachts leuchten Hennas Fenster und die Eitür (`fenster` und `licht` am Ding, wie in den Dörfern).
- **Hennas Stube** (`nesthof_stube`): Schalenwand (was schon geschlüpft ist, Zahl und Bilder), Ofen, Hennas Buch mit den Regeln auf der letzten Seite.
- Einziger Hinweis anderswo: Der dritte Korb in Ilvas Zelt (weder deiner noch Bos).

### Zwei hierlassen
Henna nimmt ein Paar aus Team oder Gehege. Eine kampffähige Kreatur bleibt immer im Team. Das erste Mal ist umsonst, danach 200 Marken oder drei gleiche Beeren. Abholen kostet nichts und geht jederzeit. Auf dem Hof lernt niemand etwas dazu. Jedes Rasthaus heilt die beiden mit, wie das Gehege.

`eier.passung(a, b)`: Einzelstücke (`tier` e, g, y) legen nie, gleiches Geschlecht nie, geschlechtslose (`geschl` 0) passen zu jedem, der sonst passt. Gemeinsam sein muss ein Typ oder der Bau (`arche`).

| Stufe | Wann | Schritte bis zum Ei |
|---|---|---|
| 1 „Sie dulden sich." | ein Typ oder der Bau | 600 |
| 2 „Sie verstehen sich." | Typ und Bau | 400 |
| 3 „Wie verabredet." | dieselbe Familie | 250 |

Liegt ein Ei im Nest, zählt nichts weiter, bis es abgeholt ist. Danach geht es von vorn los. Unterwegs kommt ein Zettel von Henna, nach 400 weiteren Schritten ein einziger zweiter.

Die erste Auswahl sagt zu jeder Kreatur, zu wie vielen der eigenen sie passt, die zweite zeigt Herzen und den Grund.

### Was herauskommt (`eier.legeEi`)
- Familie der Mutter, unterste Stufe. Ohne Mutter: die geschlechtslose, bei zweien die zuerst gewählte. Gibt es `KUEKEN = { bisherige erste Stufe: Vorstufe }` (Namen oder Nummern), dann die Vorstufe. Fehlt die Tabelle, ändert sich nichts.
- Drei der sechs Anlagen von den Eltern, das Gemüt in 35 von 100 Fällen.
- Eine Attacke, die ein Elternteil kann, das Kleine auf Level 1 noch nicht, und die zu seiner Familie oder seinem Typ passt, Stärke höchstens 95.
- Glanz: 1 zu 4096, bei fremden Ländern oder einem glänzenden Elternteil 1 zu 1024, bei beidem 1 zu 640, bei zwei glänzenden 1 zu 512. Wild ist es 1 zu 8192.

### Tragen
Eier liegen in `SP.eier.korb`, nie in `SP.team`. `teamPlatz()` zieht sie ab, höchstens drei. Das Lager und die Teamleiste zeigen sie hinter den Kreaturen, ein Tipp öffnet die Seite `ei`. Jede Kreaturwahl (`teamListe`) bleibt bei Kreaturen. Ist kein Platz, wartet das Ei bei Henna (`SP.eier.lager`), dort wird es weder wärmer noch kälter.

Schritte bis zum Schlüpfen: häufig 450, mittel 750, Startfamilien 900, selten 1300. Die beiden geschenkten Eier 420 und 600. `eier.nochEtwa(e)` rechnet Gericht und Glutkreatur ein. Vier Zustände ab 0, 25, 60 und 90 Prozent: still, warm, wackelt, klopft.

Ist es so weit, schlüpft es beim nächsten Schritt, aber nie auf dem Wasser und nie in den neun Zonen des Parks, wo sich gerade jemand anschleicht. Dort wartet es bis zum Wartplatz. Danach fragt das Spiel, ob das Kleine einen eigenen Namen bekommt. Der Zeiger steht auf Nein: Wer A weiterdrückt, behält den Artnamen.

| Was wärmt | Schritte, die doppelt zählen |
|---|---|
| Gluttopf | 300 |
| Brumsuppe, Fischsuppe | 200 |
| Ohrensuppe, Glimpfanne, Weckbrühe | 150 |
| Mimtee, Gähntee | 100 |
| Glubeere | 50 |
| Glutkreatur im Team, die noch steht | immer ein halber Schritt dazu |

### Lauschen
Jede Art hat eine eigene Stimme aus fünf Tönen (`eier.stimme(nr)`): Tonfolge aus `fseed`, Lage aus der Größe, Klang aus dem ersten Typ. Im Ei klingt sie dumpf, langsam und eine Oktave tiefer, je wärmer, desto mehr Töne (3, 4, 5). Vier Gestalten zur Wahl, ihre Stimmen unterscheiden sich deutlich. Mindestens eine der drei anderen hat denselben ersten Typ, sonst verriete die Schale allein schon alles. Jede Stimme läuft als Linie mit, hoch liegt oben: ohne Ton lösbar. Ein Tipp bleibt bis zum Schlüpfen, richtig gibt 25 Vertrauen, falsch kostet nichts.

### Geschenkte Eier und Aufgabe
1. Henna, erstes Gespräch: die Familie aus dem dritten Korb, von Ilva mit der Post geschickt.
2. Dotti, sobald ein Ei geschlüpft ist und drei Zeichen da sind: die Familie, die Bo gewählt hat, aus seinem Rucksack. So gibt es alle drei Startfamilien.
3. Aufgabe **Drei Gipseier** (`nest_gips`) bei Dotti: Lerchenweg, Mohnfelder, Strohweiler. Lohn: ein Gluttopf und drei Glubeeren.

### Spielstand
`SP.eier = { korb, lager, paar, raus, folge, zahl, erstes, gang, satz }`, entsteht erst beim ersten Lesen. Ein Ei ist `{ k: das fertige Kleine auf Level 1, s, soll, warm, vier, tipp, von, art, erbe }`, `paar = { a, b, s, soll, stufe, ei }`. Flaggen: `nest_da`, `nest_ei2`, `nest_stolz`, `fund_nesthof2`.

**Geschenk und Flagge gehören zusammen.** Lädt sich das Spiel neu, steht der Stand mitten im Gespräch fest. Wer etwas verschenkt, setzt die Flagge darum erst direkt vor dem Geschenk, ohne ein `await` dazwischen, nicht schon am Anfang der Rede. `EI` und `SG` prüfen das an jeder Stelle des Gesprächs bei Henna, Dotti und Schlich.


## Vorstufen aus dem Ei (`js/04b_kueken.js`, `js/06e_kueken_bild.js`)
Vier Familien haben eine kleinere Gestalt, die nirgends wild vorkommt. Geprüft von `KU`.

| Nr. | Name | wird zu | wodurch | Kinderattacke (Level 6) |
|---|---|---|---|---|
| 387 | Schmus | Schnurr | Vertrauen ab 160, frühestens Level 9 | Schnellgriff |
| 388 | Fussel | Wuschel | Level 9 | Verschnaufen |
| 389 | Huhu | Schuhu | Level 8, nachts | Abgucken |
| 390 | Knubbel | Stups | Level 10 | Abdecken |

- **Daten**: Sie hängen hinten an `WESEN`, alte Nummern und alte Spielstände bleiben. Die bisherige erste Stufe behält `erste`, `k` und `n` und bekommt nur `vorstufe` (Nummer). Die Vorstufe hat `kueken` (Nummer der bisherigen ersten Stufe). `KUEKEN` ordnet die Namen zu: bisherige erste Stufe zu Vorstufe.
- **Familie**: Wer eine ganze Familie braucht, fragt `familie(w)`. Das gibt alle Nummern der Reihe nach. Nicht mit `w.erste + i` zählen, sonst fehlt die Vorstufe.
- **Werte**: 72 Prozent der ersten Stufe, Lernliste wie bei jeder Art aus den Regeln. Die Kinderattacke lernt sonst keine Art. Beim Entwickeln merkt sich `entwickle` alles, was das Kleine bis dahin lernen konnte. So lässt sie sich unter „Attacken tauschen" auch später zurückholen.
- **Bild**: Huhus Schale ist weiß mit goldenen Bändern wie sein Ei (`eier.eiBild`), auch mit Glanz. Jede hat Zeichnungen für vorn und hinten (`v`, `r`), Schmus dazu eine zum Laufen (`lauf`), denn im Sitzen hält es seinen Schwanz fest. `p.m` heißt klein (48 Punkte): weniger Einzelheiten, Augen erst nach dem Pixeln. `p.L` ist der Schritt: 1 linker Fuß, 2 rechter Fuß, 3 in der Luft, 4 Zwischenschritt.
- **Gang**: `gangBild` und `maleGang` sind nur für diese vier umhüllt. Schmus rennt, Knubbel watschelt, Fussel und Huhu hüpfen.
- **Klein sein**: `nochKlein(k)` gilt bis Level 11 für die vier und für alles, was mit `k.geschluepft = 1` aus einem Ei kommt. Wilde Wesen machen dann nur halben Schaden, Erfahrung zählt zweieinhalbfach. Trainer nehmen keine Rücksicht. Beides sagt das Spiel einmal je Kreatur (`k.sacht`, `k.lernt`). Gemessen auf dem Farnpfad: ohne das 40 bis über 120 Kämpfe bis zur nächsten Gestalt, jetzt etwa 10 bis 35.
- **Neue Vorstufe**: eine Zeile in `LISTE`, dazu eine Zeichnung unter demselben Namen in `NEU`. Danach `node tools/liste.js`.


## Grabung (`js/08o_graben.js`)

Was oben vergessen wird, sinkt. Im Tieflicht kommt es an und wird Stein. Mit Hammer und Pinsel holt man es wieder heraus, alles freiwillig.

### Wo und wann
28 Wandfelder in den sieben Höhlen im Freien (`STELLEN`, je Höhle vier, man steht ein Feld darunter). Je Spieltag (2400 in `SP.zeit`, also 40 Minuten Spielzeit) glimmen acht: eine je Höhle, im Pilzgarten zwei (`heute`). Jede Stelle ist innerhalb von vier Tagen dran. Nach dem Graben ist die Wand bis morgen offen. Eine Stelle braucht `y` ab 2 und keine hohe Krone davor, weil Randbäume tiefer sitzen und alles zudecken. Stehen am gewählten Feld doch Bäume, macht der Umbau von `kartenTeile` sie zu niedrigem Bewuchs, nur im Bild, nicht in der Karte. Abschnitt `GR` misst für alle 28 Stellen, ob Wand und Spieler zu sehen sind. Das Glimmen liegt in `zeichneStimmung` über dem Dunkel, man sieht es also auch in der Echogrotte, bevor Tiefatem wieder ausatmet. Die Höhlen selbst sind schon vor Tiefatem alle zu Fuß offen, Werkzeug und Funde hängen an keiner Marke der Handlung.

Werkzeug und Grabbuch gibt **Stollen** (Pilzgarten), nachdem er seine alte Bitte um die Ader vorgebracht hat. Sein Rätsel, das Kristallherz und seine alten Sätze sind unverändert, das Neue hängt nur hinten an. Ohne Werkzeug sagt eine Wand einen Satz. Der einzige Hinweis anderswo kommt vom Stegangler im Fundhafen, einmal und nur, solange man keinen Hammer hat.

### Das Spiel
10 mal 7 Felder, zwei bis sechs Schichten, darunter zwei bis vier Dinge mit eigener Form, dazu harte Steine. Ein Ding ist frei, wenn alle seine Felder frei sind.

| | nimmt | kostet Riss (100 = zu) |
|---|---|---|
| Hammer | 2 Schichten, ringsum je 1 | 6, auf hartem Stein 5, auf einem Fund 3 mehr und schlechte Laune |
| Pinsel | 1 Schicht | 1,6 |
| Anklopfen | nichts, zeigt wo es hohl klingt | 5, mit dem Lauschrohr 0 |

Beim Öffnen wird einmal umsonst angeklopft. Hohles klingt und wirft Ringe, man braucht also keinen Ton. Ist der Riss durch, rieselt die Wand zu, was frei liegt, behält man. Kaputt geht nie etwas. Tasten: Kreuz, A schlägt, M wechselt das Werkzeug, B hört auf, ganz rechts liegt die Knopfleiste. Finger: tippen, mit dem Pinsel auch wischen. Wer aufhört, ohne geschlagen zu haben, verbraucht die Stelle nicht. Sonst ruht die Wand bis morgen, das sagt auch die Frage beim Aufhören. Was darin liegt, steht aber ab dem ersten Öffnen für diesen Tag fest (`SP.graben.auf`), samt Riss (`r`), Schlägen (`n`) und der Tiefe aller Felder (`T`), geschrieben nach jedem Schlag. Wer mitten im Graben neu lädt, findet die Wand so vor wie verlassen. Weggehen und Wiederkommen würfelt also nicht neu. Solange ein Finger wischt, zählen die Richtungen der Wischsteuerung nicht (`wischt`), sonst springt der Zeiger, und beim Wecken klingt ein falscher Ton. Die Rechnung (`wuerfle`, `wandNeu`, `schlag`) ist vom Bild getrennt.

### Funde
Zwölf gemalte Dinge (`DINGE`, 10 bis 60 Marken, die seltenen Spieluhr 70 und Druse 80, Verkauf wie immer zum halben Preis), ab und zu ein Siegel, sehr selten (eine von fünfzig Wänden) ein Entwicklungsding, sechs Stücke einer Tafel und fünf Schläfer. Die erste Wand enthält immer Schnörkel und das erste Tafelstück. Wer lange keinen Schläfer hatte, bekommt ihn eher, und nach neun Wänden ohne neue Art liegt sicher eine neue darin (`seit`, `seitArt`, `seitTafel`).

| Schläfer | Stein | Level |
|---|---|---|
| Farnwedel | Farnstein | 27 bis 29 |
| Urschwing | Flugstein | 30 bis 32 |
| Eizahn | Zahnstein | 26 bis 28 |
| Knack | Beißstein | 26 bis 28 |
| Krüglein | Krugstein | 30 bis 32 |

Alle unterste Stufe, keine Einzelstücke, sie können also am Nesthof Eier legen. Wild gibt es sie sonst nur selten und woanders. Geweckt werden sie bei **Frau Quinte** oder am **Klangstein** der Kristallhalle: Der Stein spielt drei, vier, dann fünf Töne vor, man spielt nach (Pfeile oder Finger). Drei Fehler sind frei, danach schläft er weiter und bleibt im Beutel. Solange die Melodie des Klangsteins noch läuft, hat sie Vorrang. Danach oder ohne Stein im Beutel ist er wie immer.

### Die Tafel, der Kleine, der Kasten
Sechs Stücke ergeben ein Bild in drei Teilen. Zeigt man es Stollen, leuchtet hinter dem Laden eine Wand golden (`ECKE`), die nie zubricht. Darin liegt der Kleine. Stollens Lied hat fünf Töne, den letzten hat er vergessen, den sucht man selbst. Danach wohnt der Kleine neben ihm (`SP.graben.freund`: 1 erkannt, 2 gefunden, 4 geweckt). Die Szene verrät nichts über die Seiten 4 und 5.

Das Grabbuch (Bücher im Menü oder Schaukasten neben Stollen) zeigt Funde, Schläfer und wo es heute glimmt, Unbekanntes als Schatten. Der Kasten füllt sich sichtbar. Sind alle zwölf Funde da, alle fünf Arten geweckt und der Kleine wach, gibt Stollen sein **Lauschrohr**: Anklopfen kostet nichts mehr und zeigt Umrisse.

### Gemessen
Rechenspieler, je Art 50 bis 60 Läufe: alle fünf Arten nach 17 bis 18 (früh), 24 bis 26 (Mitte), 31 bis 36 (spät) Wänden, der erste nach etwa fünf, das Buch gleich danach. Alles frei in 82 bis 86 % der Wände, wer nur hämmert, schafft 56 %. Etwa 18 Schläge je Wand. Ein gemütlicher Spieler, der nur Glimmen, Klang und offene Felder kennt: 19, 28 und 35 Sekunden je Wand (schnell, mittel, langsam), 22 Schläge, alles frei in 61 %, nie ganz leer. Alle fünf Arten nach 19 bis 31 Wänden. Erlös etwa 55 Marken je Wand, bei acht Wänden am Spieltag rund 440 in 40 Minuten. Danach ist Schluss bis morgen.

### Spielstand
Alles in `SP.graben`, wird erst bei Bedarf angelegt, fehlende Felder gelten als leer. Prüfung: Abschnitt `GR` in `tools/schnelltest.py`.


## Die Schonung (`js/05k_schonung.js`, `js/08o_schonung.js`)
Drei große Karten, in denen niemand kämpft. Man lockt mit Beeren, wartet und bindet erst, wenn man willkommen ist. Alles freiwillig, ohne Uhr, ohne Rat der Hüter.

### Weg und Besuch
Terrassengärten, unterste Straße nach rechts: Torhaus (`sg_tor`), dahinter der Wartplatz (`sg_platz`, siehe „Der Park“), an seinem Nordtor `schonung` (Bambuswald), rechts davon `stillwasser` (Moorsee, heißt im Spiel Stillsee, weil Stillwasser schon eine Attacke ist), nördlich `mooshang` (Hang mit Höhlen). Stillsee und Mooshang sind auch direkt verbunden. Der Weg in den Terrassengärten entsteht beim Laden in `05k`, die Karte selbst ist unverändert.

Beim Wart Schlich kostet ein Besuch 300 Marken: 7 Gastsiegel und 6 Beeren im Korb. Beides gilt nur hier. Wer weniger hat, bekommt den kleinen Besuch umsonst: 3 Siegel, 3 Rubibeeren. Der Besuch endet, wenn man zu den Terrassen hinausgeht, wegfliegt oder ihn bei Schlich beendet. Im Torhaus, auf dem Wartplatz, im Heuhaus und in allen neun Zonen läuft er weiter, auch über Speichern und Laden. Wer mit übrigen Siegeln durch die Haustür geht oder wegfliegt (Menü oder Karte), wird vorher gefragt. Eigene Beeren, die noch auf einem Stein liegen, wandern am Ende zurück in den Beutel. Ist das letzte Siegel weg, darf man bleiben und schauen. Der Begleiter wartet am Tor, geschwommen und gerufen wird hier nicht, Felsen bleiben liegen.

### Locken
A vor einem Lockstein (Zeichen `q`, Tat `sgStelle`): Beere wählen, aus dem Korb oder dem eigenen Beutel. Drei Schritte weg und still sein. Dann raschelt es im hohen Gras oder kräuselt sich das Wasser, und ein Gast geht zum Stein.

| Was der Gast tut | Was man tut |
|---|---|
| frisst (etwa 3 bis 4,5 Sekunden am Stück) | näher gehen |
| hebt den Kopf, zwei Töne, halbes Auge | noch einen halben Schritt lang Zeit |
| schaut (gut 2 Sekunden), rotes Auge, Rand wird dunkel | stehen bleiben |
| zuckt, Ausrufezeichen | abwarten. Beim zweiten Schreck läuft er weg. Drei ruhige Blicke hintereinander löschen den ersten |

**Lärm** (`schrittLaut`): gehen 1, rennen 3, Wiese 0,8, hohes Gras 0,6, Moos am Hang 0,45. Er wird mit dem Abstand leiser und klingt beim Gast ab. Ab 2,2 schaut er sofort auf, ab 3,4 erschrickt er. Jeder Schritt malt einen Ring, so groß wie er laut ist. Wer kurz stehen bleibt, hockt sich von allein hin, dann wächst das Zutrauen schneller.

| Karte | Eigene Regel |
|---|---|
| Schonung | Dürres Laub knackt (`laub`). Etwa alle 14 Sekunden klingelt der Klangbogen, danach deckt der Wind 5 Sekunden lang jeden Schritt zu, und niemand schaut auf |
| Stillsee | Dunkle Bretter knarren (`bretter`). Über den langen Steg führt ein Weg nur über helle |
| Mooshang | Steinstufen hallen: Der Hang sagt jeden Schritt noch einmal. Auf Moos nicht |

**Eigenart** (`SCHLAG`, steht im Wartbuch, sobald der Gast einmal da war): Scheue fressen kürzer am Stück, Hellhörige hören jeden Schritt 1,6fach, Gemütliche fressen länger und hören schlechter, bei Neugierigen füllt sich der ganze Halm auch von weitem (bis 6,5 Felder), solange man hockt. Die sehr Seltenen fassen langsamer Zutrauen, bleiben dafür länger.

**Der Halm** über dem Gast hat fünf Körner. Je näher man steht, desto mehr Körner sind möglich (direkt daneben alle fünf), und desto schneller füllen sie sich. Seine Lieblingsbeere hilft. Neben ihm A: Siegel hinhalten (5, 20, 40, 60, 80, 100 %, mit Lieblingsbeere 10 mehr, steht im Menü), aus der Hand füttern (ab drei Körnern), laufen lassen (voller Halm: ein kleines Geschenk, einmal je Art, und beim nächsten Mal fängt er mit zwei Körnern an), nur schauen.

### Wer hier lebt
Fett: läuft nirgends sonst wild herum. Herz: Lieblingsbeere. Stufe 20 bis 27, bei einem starken Team bis zu 10 mehr, nie über 36.

| Karte | Art | Stufe | wann | Herz | frisst auch |
|---|---|---|---|---|---|
| Schonung | Tupfkitz | 20 bis 23 | am Tag | Wolbeere | Rubibeere, Mimbeere, Huibeere |
| Schonung | **Schwingo** | 21 bis 24 | am Tag | Dunbeere | Brumbeere, Lumbeere |
| Schonung | Eitel | 20 bis 23 | am Tag | Glubeere | Rubibeere, Fribeere, Glimbeere |
| Schonung | **Bunthorn** | 22 bis 25 | am Tag, selten | Huibeere | Dunbeere, Glubeere |
| Schonung | **Zwölfender** | 26 | immer, selten | Brumbeere | Wolbeere, Gambeere |
| Schonung | Schuhu | 20 bis 21 | nachts | Lumbeere | Huibeere, Brumbeere, Fribeere |
| Schonung | **Lampyr** | 20 bis 23 | nachts | Glimbeere | Rubibeere, Mimbeere, Glubeere |
| Schonung | **Trödelast** | 24 bis 25 | nachts | Gambeere | Dunbeere, Lumbeere, Wolbeere |
| Schonung | **Blütenfee** | 25 bis 26 | immer, sehr selten | Nixbeere | nichts |
| Stillsee | Stakser | 20 bis 22 | am Tag | Lumbeere | Rubibeere, Huibeere |
| Stillsee | Teichnadel | 20 bis 21 | am Tag | Mimbeere | Glimbeere, Glubeere, Wolbeere |
| Stillsee | Teichkeim | 20 bis 23 | immer | Huibeere | Rubibeere, Wolbeere, Fribeere, Gambeere, Nixbeere |
| Stillsee | Tupfquak | 20 bis 23 | immer | Fribeere | Mimbeere, Lumbeere, Brumbeere |
| Stillsee | **Teichlord** | 23 bis 25 | am Tag, selten | Glubeere | Brumbeere |
| Stillsee | **Quallux** | 21 bis 24 | immer, selten | Wolbeere | Huibeere, Gambeere, Dunbeere |
| Stillsee | Fahl | 20 bis 23 | nachts | Gambeere | Glimbeere, Glubeere, Wolbeere |
| Stillsee | **Stillmar** | 24 bis 26 | nachts | Glimbeere | Rubibeere, Nixbeere |
| Stillsee | Nixengeist | 27 | immer, sehr selten | Dunbeere | nichts |
| Mooshang | Flechtling | 20 bis 23 | immer | Wolbeere | Fribeere, Rubibeere |
| Mooshang | Kriechhaus | 20 bis 21 | am Tag | Rubibeere | Huibeere, Mimbeere, Glubeere |
| Mooshang | Dämmerpilz | 20 bis 22 | am Tag | Glimbeere | Gambeere, Lumbeere |
| Mooshang | Runzel | 21 bis 24 | am Tag | Gambeere | Dunbeere, Mimbeere |
| Mooshang | **Wurzelgnom** | 22 bis 25 | immer | Lumbeere | Brumbeere, Nixbeere |
| Mooshang | **Altmoos** | 26 | immer, selten | Fribeere | Wolbeere, Dunbeere |
| Mooshang | Munkel | 20 bis 22 | nachts | Mimbeere | Huibeere, Glubeere, Glimbeere |
| Mooshang | **Glimmhut** | 24 bis 25 | nachts | Glubeere | Glimbeere, Gambeere |
| Mooshang | **Uraltus** | 25 bis 26 | immer, sehr selten | Brumbeere | nichts |

Arten, die es nur an der Angel gibt (`LAENDER` in `08l_angeln.js`), gehören nicht hierher: `AN` verlangt, dass jedes Land mindestens eine davon behält. Quallux beißt auch im Nebelmoor, dort bleiben Moorwatz und Moorunke.

Zu jeder Beere kommt bei Tag und bei Nacht auf jeder Karte jemand. Einzige Ausnahme: Die Nixbeere lockt im Bambuswald nur die Blütenfee. Die sehr Seltenen kommen mit 14 %, nach jedem vergeblichen Warten mit 9 % mehr, höchstens 60 %.

### Wartbuch, Ziele, Lohn
Das Wartbuch (Bücher im Menü, Pult im Torhaus, Schlich) füllt sich mit allem, was man herausgefunden hat. Die Klappe im Ansitz und das Ohr am Hang verraten je Besuch eine Lieblingsbeere. Acht kleine Ziele zählen von allein mit, den Lohn gibt es bei Schlich: Ruhig, Hand, Wind, Steg, Hall, Nacht, Sechs, Frei. Nach vier Zielen die Filzsohlen (rennen ist so leise wie gehen), nach acht das Falterglas (draußen öffnen, nur zum Freuen).

### Spielstand
`SP.schonung = { besuch: { siegel, korb, da } oder null, liegt: [[Karte, x, y, Sorte, 1 wenn aus dem eigenen Beutel]], buch: { Art: { n, b, lieb, hand, freund, gebunden } }, ziele, lohn, hinweis, tipp, gruss, geduld, besuche, zuletzt, pech: { Zone: Zähler }, zielePk, kniff: { Zone: 1 }, schlief }`, dazu `SP.flags.sg_gast` nur während eines Besuchs. Alles fehlt in alten Ständen und wird beim ersten Gebrauch ergänzt (`stand`). Gäste selbst stehen nur in `W.sg`, sie werden nicht gespeichert.

### Prüfen
`python3 tools/schnelltest.py SG` spielt einen ganzen Besuch mit Tasten: anmelden, locken, warten, binden, erschrecken, laden, Steg, Hall, hinausgehen, kleiner Besuch, Hand, Lohn, Wartbuch.

## Der Park (`js/08p_begegnung.js`, `js/08p_park_*.js`, Karten in `js/05k_schonung.js` und `js/05l_park_*.js`)
Der Wartplatz (`sg_platz`) liegt hinter dem Torhaus, von ihm gehen neun Wege in neun Zonen. Drei davon sind die alten Karten. Schlich steht auf dem Platz, dort beginnt und endet ein Besuch auch. Alle Zonen stehen in `schonung.ZONEN`.

| Zone | Offen nach | Neu nur hier | Ziel |
|---|---|---|---|
| Schonung, Stillsee, Mooshang | sofort | Pfiffel, Räkel, Hügling | die alten acht |
| Kornmeer `pk_heide` | Strohweiler | Ährwin | Furche |
| Spurenhang `pk_schnee` | Daunendorf | Stapfel | Spur |
| Glimmgang `pk_kristall` | Pilzgarten | Dimmel | Licht |
| Riffgarten `pk_lagune` | Fundhafen | Rüschel | Geleit |
| Lugsand `pk_wueste` | Siebenbrunn | Lugaus | Lauer |
| Glutgarten `pk_vulkan` | Russheim | Öfchen | Glut |

Ein Tor hängt nur an `warIn(Dorf)` (`LANDTOR` in `js/08p_park_platz.js`), nie an der Geschichte. Die Flaggen `pk_auf_*` werden bei jedem Kartenwechsel neu gesetzt. `pk_stueck_*` steht für die Szene, in der Schlich etwas von einem behält und auf einen der neun Sockel legt.

### Die Begegnung
In `k.wiese` (hohes Gras, je Karte eine Liste von Feldern) kommt im Schnitt nach `grundrate` Schritten jemand hervor, nie sofort und spätestens nach 22 Schritten. Wer rennt, sieht nur noch jemanden verschwinden, außer mit Filzsohlen. Neben einem Gast an der Lockstelle raschelt nichts. Ohne Besuch kommt niemand, gekämpft wird nirgends.

Fünf Runden lang zeigt das Wesen eine Regung, in der Blase über dem Kopf und als Satz. Man antwortet mit Stillhalten, Beere, Siegel oder Laufen lassen (Tabelle `REGUNG`).

| Regung | Still | passende Beere | liebste Beere | Siegel |
|---|---|---|---|---|
| spitzt die Ohren | 1,2 | 0,5 | 1 | ein Korn weniger |
| schnuppert | 0,2 | 1,5 | 2,5 | wie der Halm |
| Fuß in der Luft | 0,8 | zuckt | zuckt | zuckt |
| kommt näher | 0,2 | 1 | 1,5 | ein Korn mehr |
| gähnt | 0,2 | 0,8 | 1,5 | fast ein Korn mehr |

Ein Zucken kostet ein Korn, beim zweiten ist es weg. Ein voller Halm gelingt immer. Dann gibt es nur noch „Siegel hinhalten“ und „Laufen lassen“. Wer immer nur stillhält, bekommt mit dem Kniff trotzdem nicht jedes Mal einen vollen Halm: Bei Neugier und Müdigkeit zählt die Beere oder das Siegel.

Wer den Kniff der Zone kennt, beginnt mit zwei bis drei Körnern, und nur dann kommt im Gras die neue Art: jedes Mal eher, beim zwölften Mal sicher (`pech`). Der Zähler bleibt oben, bis man sie getroffen hat, auch über Neuladen. Am Lockstein kommt die neue Art auch ohne Kniff, aber selten, am ehesten zu ihrer Lieblingsbeere. Dimmel folgt einem erst, wenn man dem Licht einmal richtig gefolgt ist. Rüschel traut sich erst aus dem Versteck, wenn ein Schatten neben einem schwimmt, und kommt dann bis dicht an einen heran (`heran`).

Beide müssen über das Feld der Begegnung passen: Wer ein Wesen selbst hinstellt (`x`, `y` bei `begegne`), bleibt höchstens zwei Felder über oder unter der Figur.

| Karte | Kniff |
|---|---|
| Schonung | bei Wind durchs Gras gehen |
| Stillsee | im Schilf stehen, bis alle drei Stimmen wieder singen |
| Mooshang | zum ersten Rascheln gehen (gelber Ring, der Farn wackelt), das zweite ist nur das Echo (blass) |
| Kornmeer | sich still hinstellen, wo die Furche hinläuft (3 Körner). Wer nachläuft, wird gehört. Bei Wind hört einen niemand, vom Hochsitz sieht man das ganze Feld |
| Spurenhang | neben einer frischen Spur hergehen und am Versteck anklopfen. Scharfe Ränder sind frisch, blasse kalt. Ein Tritt darauf kostet ein Korn, Neuschnee kommt nie, solange man folgt |
| Glimmgang | dem Licht nach, sich an jeder Gabelung merken, wohin es fliegt. Falscher Weg, Rennen und Anstoßen kosten je ein Korn |
| Riffgarten | ein, zwei Felder neben einem Schatten herschwimmen, bis der Halm voll ist. Wer ihn rammt, verscheucht ihn. Plansch trägt jeden, der keinen eigenen Schwimmer hat, und steht in keinem Spielstand |
| Lugsand | drei Schritte, dann Pause (Platten sind immer leise). Wer neben der Lugstelle steht, bevor die Welle ankommt, beginnt mit drei Körnern |
| Glutgarten | eine Glut hält 26 Schritte, Rennen kostet doppelt, Dampf gibt sechs zurück. Kleine Steine locken einen Gast, große bis zu drei |

Nach drei Fehlversuchen wird es in jeder Zone leichter. In Kornmeer, Spurenhang, Lugsand und Glutgarten laufen dazu Wesen sichtbar herum, im Riffgarten schwimmen sie als Schatten. Sie sind Teil von `W.sg.z` und stehen nie im Spielstand.

### Wer in den sechs neuen Zonen lebt
Fett: läuft nirgends sonst wild herum. In Schonung, Stillsee und Mooshang kommen Pfiffel, Räkel und Hügling zu den neun alten dazu.

| Zone | Art | Stufe | wann | Herz | frisst auch |
|---|---|---|---|---|---|
| Kornmeer | Sprungohr | 20 bis 23 | immer | Huibeere | Fribeere, Nixbeere |
| Kornmeer | Federik | 20 bis 22 | am Tag | Rubibeere | Mimbeere, Wolbeere |
| Kornmeer | Schirmflug | 22 bis 24 | am Tag | Mimbeere | Lumbeere, Glubeere |
| Kornmeer | Florabell | 21 bis 24 | immer | Lumbeere | Gambeere, Rubibeere |
| Kornmeer | **Brummbass** | 22 bis 25 | immer | Brumbeere | Mimbeere, Dunbeere |
| Kornmeer | **Liedrik** | 21 bis 24 | am Tag | Wolbeere | Glimbeere |
| Kornmeer | Fiedelbein | 20 bis 22 | nachts | Gambeere | Wolbeere, Rubibeere |
| Kornmeer | Samtpfot | 22 bis 24 | nachts | Glimbeere | Glubeere, Huibeere |
| Kornmeer | **Konzertan** | 28 | immer, sehr selten, nur am Lockstein | Dunbeere | nichts |
| Kornmeer | **Ährwin** | 22 bis 25 | immer, nur hier | Glubeere | Glimbeere, Brumbeere |
| Spurenhang | Bibber | 24 bis 26 | immer | Glubeere | Wolbeere, Nixbeere |
| Spurenhang | Zottel | 24 bis 26 | immer | Wolbeere | Rubibeere, Brumbeere |
| Spurenhang | Rutschwin | 24 bis 27 | am Tag | Mimbeere | Dunbeere, Huibeere |
| Spurenhang | **Nadelrund** | 25 bis 28 | immer | Fribeere | Glimbeere, Lumbeere |
| Spurenhang | Polartatz | 28 bis 30 | am Tag | Dunbeere | Gambeere, Fribeere |
| Spurenhang | Schneenas | 25 bis 27 | immer | Rubibeere | Mimbeere, Gambeere |
| Spurenhang | **Jaulwolf** | 28 bis 30 | nachts | Brumbeere | Glubeere, Huibeere |
| Spurenhang | Flöckchen | 24 bis 26 | nachts | Huibeere | Wolbeere, Dunbeere |
| Spurenhang | Polarfux | 31 | immer, sehr selten, nur am Lockstein | Glimbeere | nichts |
| Spurenhang | **Stapfel** | 26 bis 29 | immer, nur hier | Lumbeere | Huibeere, Mimbeere |
| Glimmgang | Glitz | 26 bis 28 | immer | Mimbeere | Nixbeere, Lumbeere |
| Glimmgang | Splitter | 26 bis 28 | immer | Huibeere | Rubibeere, Wolbeere |
| Glimmgang | Flimmer | 27 bis 29 | am Tag | Glubeere | Dunbeere, Gambeere |
| Glimmgang | **Treppan** | 28 bis 30 | immer | Wolbeere | Fribeere, Brumbeere |
| Glimmgang | **Bernbrumm** | 30 bis 31 | immer | Brumbeere | Lumbeere, Glubeere |
| Glimmgang | Leuchtan | 28 bis 30 | am Tag | Lumbeere | Glimbeere, Mimbeere |
| Glimmgang | Flattrix | 26 bis 28 | nachts | Glimbeere | Gambeere, Huibeere |
| Glimmgang | Mucks | 26 bis 28 | nachts | Rubibeere | Dunbeere, Fribeere |
| Glimmgang | **Störgeist** | 34 | immer, sehr selten, nur am Lockstein | Gambeere | nichts |
| Glimmgang | **Dimmel** | 28 bis 31 | immer, nur hier | Dunbeere | Glimbeere, Rubibeere |
| Riffgarten | Sandstern | 30 bis 31 | immer | Huibeere | Rubibeere, Nixbeere |
| Riffgarten | Schuppfin | 30 bis 32 | am Tag | Rubibeere | Lumbeere, Fribeere |
| Riffgarten | Klappschal | 30 bis 32 | immer | Wolbeere | Mimbeere, Glimbeere |
| Riffgarten | Gleitwog | 30 bis 33 | am Tag | Mimbeere | Dunbeere, Glubeere |
| Riffgarten | Heuler | 30 bis 33 | immer | Dunbeere | Brumbeere, Wolbeere, Fribeere |
| Riffgarten | **Korallkron** | 32 bis 34 | immer | Lumbeere | Gambeere, Huibeere |
| Riffgarten | Tintling | 30 bis 32 | nachts | Glimbeere | Glubeere, Rubibeere |
| Riffgarten | **Nesselkron** | 33 bis 35 | nachts | Gambeere | Mimbeere, Lumbeere |
| Riffgarten | Perlmuta | 35 | immer, sehr selten, nur am Lockstein | Fribeere | nichts |
| Riffgarten | **Rüschel** | 32 bis 35 | immer, nur hier | Glubeere | Gambeere, Brumbeere |
| Lugsand | Dünenstich | 32 bis 34 | immer | Glubeere | Nixbeere, Glimbeere |
| Lugsand | Gürtelpanz | 32 bis 34 | am Tag | Fribeere | Wolbeere, Mimbeere |
| Lugsand | Panzwurm | 32 bis 34 | immer | Brumbeere | Lumbeere, Huibeere |
| Lugsand | Grabbax | 33 bis 35 | immer | Rubibeere | Fribeere, Dunbeere |
| Lugsand | **Nagbold** | 32 bis 34 | am Tag | Lumbeere | Gambeere, Glubeere |
| Lugsand | Grottzang | 33 bis 35 | immer | Wolbeere | Rubibeere, Brumbeere |
| Lugsand | **Spinnax** | 32 bis 34 | nachts | Glimbeere | Mimbeere, Wolbeere |
| Lugsand | Klapperzahn | 34 bis 36 | nachts | Mimbeere | Gambeere, Dunbeere |
| Lugsand | **Sphinxa** | 37 | immer, sehr selten, nur am Lockstein | Gambeere | nichts |
| Lugsand | **Lugaus** | 34 bis 37 | immer, nur hier | Dunbeere | Huibeere, Mimbeere |
| Glutgarten | Brandemse | 38 bis 40 | immer | Rubibeere | Nixbeere, Fribeere |
| Glutgarten | Schmelzpanz | 38 bis 40 | immer | Brumbeere | Wolbeere, Lumbeere |
| Glutgarten | Glutrute | 38 bis 40 | immer | Gambeere | Mimbeere, Huibeere |
| Glutgarten | Lavamol | 39 bis 41 | am Tag | Wolbeere | Glimbeere, Dunbeere |
| Glutgarten | Wutglut | 40 bis 42 | immer | Glubeere | Rubibeere, Lumbeere |
| Glutgarten | **Lodrian** | 38 bis 41 | am Tag | Mimbeere | Huibeere, Brumbeere |
| Glutgarten | Glutmolch | 39 bis 41 | nachts | Glimbeere | Glubeere, Mimbeere |
| Glutgarten | Irrwisch | 38 bis 40 | nachts | Huibeere | Dunbeere, Gambeere |
| Glutgarten | **Kratergroll** | 42 | immer, sehr selten, nur am Lockstein | Dunbeere | nichts |
| Glutgarten | **Öfchen** | 40 bis 42 | immer, nur hier | Lumbeere | Glimbeere, Wolbeere |

Die neun neuen Arten (Nr. 391 bis 399) stehen in `js/04c_parkarten.js`, ihre handgemalten Bilder und Gangarten in `js/06e_park_bild.js`. `maleGang` nimmt bei ihnen `o.tut`: `true` erzwingt die Eigenart im Stehen, `false` verhindert sie. Seit alle neun in `js/02e_gemalt.js` gemalt sind, gelten diese Zeichnungen nur noch als Ersatz. Die gemalten laufen wie alle anderen, nur Räkel treibt und Stapfel geht rückwärts.

### Eine Zone bauen
Die Schnittstelle steht am Kopf von `js/08p_begegnung.js`: `schonung.zone(kennung, { herein, takt, schritt, laut, unter, ueber, grundrate, fund, neu, urWort, bank, spur, kniff })` und `await schonung.begegne({ ... })`. Karten und Arten meldet `parkKarten(karten, arten)` an (`js/05k_schonung.js`), dort steht auch `wiese`. Eine weitere Art ist eine Zeile mehr in der Liste der Karte, dazu die Zahl in `SG` (dort sind es neun je Zone und die neue). Böden, auf denen keine Blüten schimmern sollen (Sand, Schnee, Stein, Asche), bekommen `kahl: true`. Kennt das Spiel den Namen noch nicht, wartet sie in `parkKarten.fehlt`: Wartbuch, Zähler und Gewichte rechnen mit der Länge.

### Das Becken

Auf dem Wartplatz steht ein leeres rundes Becken um (9,23). Sobald man in Unterblau war (`warIn('ub_riff')`), ist es voll, atmet im Takt des Meeres (`TAUCHEN.takt`), und das Schild daneben sagt etwas anderes. Es ist nur gemalt (`js/08q_meerkarte.js`), knöcheltief und begehbar. Kein Tor, keine Zone, die Kreaturen aus Unterblau leben nicht im Park.

### Heuhaus
Waltraud heilt. Während eines Besuchs schläft man bis zum Abend oder bis zum Morgen, höchstens alle zwanzig Minuten nach der Uhr der Beete (`schlief`). Die Beete schlafen mit, der Rastplatz (`SP.rast`) bleibt, wo er war.

### Wartbuch und Lohn
Zehn Seiten: neun Zonen und die Ziele. Geschlossene Zonen sind leeres Papier. Zu den acht alten Zielen kommen sieben (`schonung.ZIELE_PK`), Sohlen und Glas hängen weiter nur an den alten. Alle fünfzehn: Der Einlass kostet nie wieder etwas, und an der Bank auf dem Platz hängt ein Schild mit dem eigenen Namen.

### Prüfen
`PK` geht durch alle elf Tore und prüft Stücke, Schlaf, alte Stände und Lohn. `PB` prüft jede Regung mit jeder Antwort und die drei Kniffe. `PL` (Riffgarten, Glimmgang), `PC` (Kornmeer, Spurenhang) und `PD` (Lugsand, Glutgarten) spielen jeden Kniff mit echten Tasten, `PN` prüft die neun neuen Arten.
