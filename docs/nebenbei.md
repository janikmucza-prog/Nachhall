# Nebenbei: Angeln, Beete, Revanchen

Alles hier ist freiwillig. Für die Geschichte ist nichts davon nötig.

## Angeln (`js/08l_angeln.js`)

Geangelt wird nur in echtem Wasser: keine Wolken, keine Lava. Deshalb hat das Stufenland kein Angelgewässer, und im Aschenland gibt es nur das Meer am Aschenstrand. Von 94 Karten mit Wasserzeichen sind 18 Gewässer dabei (`ORTE`), überall sonst bleibt alles, wie es war. Der Steg im Schilfsee mit seiner Geschichte (`EREIGNIS.angeln`) ist unberührt.

### Bedienung
Vor das Wasser stellen, A drücken, Rute wählen. Beim Biss (Ausrufezeichen, Ton) A drücken und halten: Halten zieht, Loslassen gibt nach. Die Schnur soll im grünen Bereich bleiben, bis der Fisch am Ufer ist. Wer nur hält, dem reißt sie. Etwa sieben von zehn Bissen sind Wesen, dann folgt ein normaler wilder Kampf. Der Rest sind kleine Fische (20 %) und Fundstücke (10 %).

### Die drei Ruten
| Rute | Von wem | Wofür |
|---|---|---|
| Weidenrute (`angel_rute1`) | Fischer am Steg, Lianenfurt, sobald man eine Kreatur hat. Dazu das Fangbuch | kleine und häufige Wesen. Nie stärker als das eigene Team minus zwei Level (Entwicklungsstufen zählen vor), in Lianenfurt Lv 3 bis 5 |
| Summrute (`angel_rute2`) | Eisfischer Tjark, Eisspiegel, wenn man die Weidenrute hat | größere, dazu Lagunix an stillen Stellen |
| Tiefenrute (`angel_rute3`) | Angler auf dem Steg, Fundhafen. Er will dafür einen Dienstag, der mit der Summrute an der Splitterküste beißt | die Großen und die besonderen Fänge |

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
| Grünwirr (E) | Lianenfurt, Flussaue, Quellsee | Moosforelle (nur Weidenrute), Flüsterbarsch, Polierte Muschel |
| Nebelmoor (N) | Schilfsee, Stelzenried, Altried | Nebelschleie (nur Weidenrute) (nachts öfter), Schilfstecher, Klingel aus Altried |
| Goldheide (G) | Alter Kanal, Großwinden | Treidelkarpfen (nur Weidenrute), Strohbrasse (tags öfter), Schwanz eines Drachens |
| Frostkamm (E) | Eisspiegel, Daunendorf | Lachforelle (nur Summrute, Tiefenrute), Bettflunder (nur Weidenrute, Summrute) (nachts öfter), Gefrorener Nieser |
| Tieflicht (L) | Schwarzer See, Unterfluss | Lampenzander (nur Weidenrute), Dunkelbarsch, Fremder Haken |
| Splitterküste (B) | Fundhafen, Inselkette, Quallenbucht | Kofferfisch (nur Weidenrute), Ebbsprotte, Ein Dienstag |
| Flimmersand (E) | Sternenoase, Siebenbrunn | Dünenhecht (nur Weidenrute), Wunschbarsch (nachts öfter), Das achte Wasser |
| Aschenland (R) | Aschenstrand | Aschenbutt (nur Weidenrute), Dampfmakrele (nachts öfter), Schwimmender Stein |

Die Fische liegen im Beutel unter Zutaten (Fischsuppe, siehe Beete) oder gehen zurück ins Wasser, dann beißt der nächste schneller.

### Serie, Glanz und stille Stellen
- **Serie:** Wer am selben Fleck stehen bleibt und nichts entwischen lässt, sammelt bis 10. Seltene Wesen werden damit häufiger, Glanz auch: Serie 0 1 zu 8192, Serie 5 etwa 1 zu 745, Serie 10 etwa 1 zu 390.
- **Stille Stellen:** Im Unterfluss und in der Quallenbucht liegt das Wasser an jedem Spieltag an sechs Uferstellen spiegelglatt. Dort beißt mit Summrute oder Tiefenrute bei jedem zweiten Wurf Lagunix. Der Angler im Dunkeln und Quallenfischer Glas sagen, wie weit es bis zur nächsten ist.

### Fangbuch und Belohnung
Acht Seiten, eine je Land. Die drei Funde einer Seite bringen ein Silbersiegel, die volle Seite den Lohn des Landes und einen Buchstaben. Dem Fischer fehlt sein Name, nur das T ist ihm geblieben. Mit allen acht Seiten heißt er wieder Engelbert und gibt den Namensschwimmer her: Die Serie wächst doppelt so schnell, und die Schnur verzeiht mehr.

### Gemessen
- Volle Seite: im Mittel 17 bis 21 Würfe, wenn man Rute und Tageszeit passend wählt, neun von zehn unter 29 bis 41.
- Lagunix an der stillen Stelle: neun von zehn nach höchstens 4 Würfen, längstens 13.
- Ein Wurf samt Kampf dauert 11 bis 17 Sekunden. EP je Minute 163 (Grünwirr) bis 7157 (Aschenland), Geld 19 bis 62. Trainerkämpfe ohne Laufwege bringen mehr: 2,3- bis 24-mal so viele EP und über 70-mal so viel Geld. Angeln ist also keine Geldpresse.
- Ein aufmerksamer Testspieler holt 98 bis 100 % heraus, einer, der nur nebenbei hinsieht, kleine und mittlere immer, große je nach Rute 33 bis 70 %.

### Spielstand
`SP.angel = { rute, b, w, halb, voll, s, wuerfe, gefangen, dank, dienstag, gelacht, muschel, name }`. `b` Funde, `w` Wesen (`land:Name`), `s` die Serie. Alles darf fehlen, `stand()` füllt auf. Neues Gewässer: Zeile in `ORTE` (Kennung, Land, `wasser`), Wasserzeichen mit `zeichen`, wenn es nicht `~` ist. `AN` in `tools/schnelltest.py` prüft das alles.

## Revanchen

Datei: `js/08l_revanche.js` (alles unter `revanche`), dazu der Reiter „Revanche“ im Tagebuch (`js/08b_geschichte.js`, `TAGEBUCH`) und der Abschnitt `RE` in `tools/schnelltest.py`.

**Hüter und Meister.** Alle dreizehn (neun Hüter, vier Meister) fordern dich nach dem Sieg noch dreimal. Zeichen, Rat und Enden bleiben unberührt. Wer eine Runde will, trägt einen roten Kringel über dem Kopf. Man spricht ihn an, er fragt, und bei „Nein“ kommt das alte Gespräch wie immer.

| Runde | Wann | Belohnung |
| --- | --- | --- |
| 1 | ein Spieltag (2400 Sekunden `SP.zeit`) nach dem Sieg, und zwei Hüter weiter in der Geschichte | etwas für den Beutel (`lohn`) |
| 2 | ein Spieltag später, fünf Hüter weiter | eine Attacke, die sonst niemand zeigt (`lehre`), für eine Kreatur mit passendem Typ. Passt niemand, bleibt das Angebot stehen |
| 3 | ein Spieltag später, nach dem Rat der Hüter | ein Andenken (`ding`) und 3 Goldsiegel |

Dazu gibt es jedes Mal Geld. Eine Niederlage kostet nichts, das Team wird geheilt, und man darf sofort noch einmal.

**Leute auf den Wegen.** Jeden Spieltag wollen bis zu fünf schon besiegte Trainer noch einmal, zwei davon aus dem Land, in dem man gerade ist. Jeder hat zwei eigene Sätze in `TRAINER` (Schlüssel ist die `id` der Figur). Er springt niemanden an, man muss ihn ansprechen. Zu den alten Bekannten kommt eine Kreatur aus der Gegend, ab dem zweiten Sieg eine weitere. Auch hier kostet eine Niederlage nichts: Das Team wird geheilt, man bleibt stehen, und der Gegner hat an dem Tag weiter Zeit. Wer gerade eine Aufgabe zu vergeben hat oder in einer mitspielt (`istGeber`), kommt nicht auf die Tagesliste. Das Tagebuch nennt bei Räumen auch den Ort vor der Tür (`revanche.wo`). Kommt ein neuer Trainer in eine Karte, bitte hier zwei Sätze ergänzen. Der Test `RE` meldet fehlende.

**Hinweise.** Ein einziges Mal meldet eine Zeile am unteren Rand, dass der erste Hüter noch einmal will (`hinweisH`), und ein einziges Mal, was der Kringel über den Leuten bedeutet (`hinweis`). Danach hängt nur noch ein kleiner Kringel am Reiter „Revanche“, solange ein Hüter wartet. Die Reiter des Tagebuchs malt `revanche.reiter(TAGEBUCH, n)`, jedes Schild so breit wie sein Wort. Es kommt mit jeder Liste zurecht, die in die Zeile passt.

**Abschluss.** Nach allen dreizehn dritten Runden war bei Mama Besuch da. Danach hängt ein Bild an der Wand (ansprechen: ansehen, umdrehen), und es steht auch im Tagebuch.

**Spielstand.** `SP.revanche = { s, t, lv, tr, tag, heute, fertig, lehre, lehrTag, bild, hinweis, hinweisH }`. Jedes Feld darf fehlen (`stand()` füllt auf). Bei alten Spielständen melden sich die Hüter nach und nach, alle knapp zwei Minuten einer.

**Stärke.** Das Level hängt am Durchschnitt der drei stärksten Kreaturen des Spielers. Der Abstand steht für jeden Hüter und jede Runde in `PLUS`, für Trainer in `trainerLevel`. Wer nur mit drei oder weniger Kreaturen zu einem Hüter kommt, wird um etwa ein Zwanzigstel des Levels geschont (`klein`). Ausgemessen ist das mit einem gemütlichen Testspieler (nimmt die wirksamste Attacke, heilt erst unter einem Drittel, plant nicht voraus) auf 60 bis 80 Prozent Siege. Wer vorausplant und rechtzeitig wechselt, gewinnt etwa neun von zehn. Für Trainer, die danach zu leicht oder zu schwer waren, steht in `ANGLEICH` ein eigener Ausgleich in Leveln: eine Zahl, oder zwei (kurz nach dem ersten Sieg, und wenn das Team mehr als zehn Level weiter ist). Damit das messbar bleibt, bringt jeder Trainer immer dieselben neuen Kreaturen mit. Wer an Teams oder Attacken dreht, muss neu messen.

## Beete, Ernte und Kochen (`js/08l_beete.js`)

Freiwillig und ohne Zeitdruck. In 17 Dörfern und Städten stehen 32 Beete mit zusammen 91 Plätzen, in allen 15 Rasthäusern und bei dir zu Hause steht ein Kessel. Prüfabschnitt: `BE`, die beiden Aufgaben spielt `Q` mit.

### Bedienung
- **Beet:** davor stellen und A. Leerer Platz: Saat wählen. Wächst etwas und ist trocken: das ganze Beet wird gegossen. Gegossen: kurze Zeile, wie lange es noch dauert. Reif: ernten. Keine dieser Meldungen hält das Spiel an, nur die erste Ernte jeder Sorte zeigt einmal eine Karte.
- **Kessel:** zwei oder drei Zutaten antippen, umrühren. Eine Mischung, die kein Gericht ist, ergibt „Etwas mit Löffel" (25 KP). Bekannte Gerichte lassen sich aus dem Kochbuch direkt in den Topf legen, unbekannte stehen dort als Schatten mit einem Hinweis.
- **Beutel:** zwei neue Fächer, `kueche` und `zutaten`, dazu Blättern bei mehr als sechs Zeilen. Die Reihenfolge der alten drei Fächer ist unverändert.
- **Im Kampf:** alles außer Duftkuchen und Lieblingshappen. Teamgerichte brauchen keine Auswahl.

### Wachsen
Eigene Uhr `SP.beete.uhr` in Sekunden. Sie folgt `SP.zeit`, läuft aber auch im Flimmersand weiter, wo die Tageszeit auf Mittag steht. Vier Stufen (ab 0, 24, 62 und 100 Prozent). Gegossen (15 Minuten lang) wächst alles doppelt so schnell und gibt ein Stück mehr, im Heimatland um ein Viertel schneller. Nichts verdirbt, auch nach vielen Spieltagen nicht. Jede Ernte gibt mindestens eine Saat zurück. Beim ersten Besuch ist je Beet der erste Platz reif, der zweite meist auf halbem Weg.

| Sorte | Kennung | zu Hause in | Minuten | Ernte | Saat kostet | Verkauf je Stück |
|---|---|---|---|---|---|---|
| Rufradieschen | `radieschen` | Grünwirr | 15 | 3 | 40 | 7 |
| Merkminze | `minze` | Grünwirr | 20 | 3, kommt zweimal wieder | 60 | 7 |
| Lauschbohne | `bohne` | Nebelmoor | 25 | 3, kommt zweimal wieder | 80 | 9 |
| Wolkenkohl | `kohl` | Stufenland | 40 | 2 | 120 | 22 |
| Glimmpilz | `pilz` | Tieflicht | 30 | 3, kommt zweimal wieder | 90 | 11 |
| Windsalat | `salat` | Splitterküste | 20 | 3 | 60 | 8 |
| Brummkürbis | `kuerbis` | Goldheide | 50 | 2 | 140 | 28 |
| Frostmöhre | `moehre` | Frostkamm | 30 | 3 | 80 | 11 |
| Gähnkamille | `kamille` | Frostkamm | 30 | 3, kommt zweimal wieder | 90 | 11 |
| Schattenmelone | `melone` | Flimmersand | 50 | 2 | 140 | 28 |
| Gluttomate | `tomate` | Aschenland | 40 | 3 | 120 | 16 |
| Kraut ohne Namen | `ohne` | nirgends | 25 | 2 | keiner | keiner |

### Gerichte

| Gericht | Kennung | Zutaten | Wirkung |
|---|---|---|---|
| Radieschenbrot | `brot` | Rufradieschen, Rufradieschen | 30 KP |
| Merkminztee | `minztee` | Merkminze, Merkminze | 20 KP, löst Zustand |
| Suppe mit Ohren | `suppe` | Lauschbohne, Merkminze, Rufradieschen | 35 KP (ganzes Team) |
| Bohnenmus | `mus` | Lauschbohne, Lauschbohne | je 5 Einsätze |
| Wolkenkloß | `kloss` | Wolkenkohl, Wolkenkohl, Rufradieschen | 110 KP |
| Glimmpfanne | `pfanne` | Merkminze, Glimmpilz, Glimmpilz | alle Einsätze |
| Windwickel | `wickel` | Lauschbohne, Frostmöhre, Windsalat | 80 KP, löst Zustand |
| Brummsuppe | `brumm` | Brummkürbis, Frostmöhre | 70 KP (ganzes Team) |
| Weckbrühe | `weck` | Merkminze, Rufradieschen, Gluttomate | weckt eine besiegte Kreatur mit halber KP |
| Gähntee | `gaehn` | Gähnkamille, Merkminze | löst Zustand (ganzes Team) |
| Duftkuchen | `duft` | Gähnkamille, Brummkürbis | seltene Wesen im Gras fünfmal so schwer gewichtet, 10 Minuten |
| Lieblingshappen | `happen` | Schattenmelone, Frostmöhre | Vertrauen +20 |
| Gluteintopf | `eintopf` | Lauschbohne, Wolkenkohl, Gluttomate | 120 KP (ganzes Team) |
| Festmahl für sechs | `fest` | Brummkürbis, Schattenmelone, Gluttomate | 60 KP, je 3 Einsätze, Vertrauen +8 (ganzes Team) |
| Fischsuppe | `fisch` | Zutat aus dem Wasser, Gluttomate | 160 KP |
| Kuchen mit Namen | `kuchen` | Brummkürbis, Merkminze, Kraut ohne Namen | alle KP, löst Zustand, alle Einsätze (ganzes Team) |

Als Fisch zählt jeder Gegenstand mit `fach: 'zutaten'` aus `js/08l_angeln.js`. Ein Gericht verkauft sich für ungefähr so viel wie seine Zutaten, Kochen ist also kein Geschäft.

### Orte

| Ort | Land | Beete (Feld ganz links, Größe) |
|---|---|---|
| Wurzelheim | Grünwirr | (5, 7), 3 Plätze; (21, 12), 3 Plätze |
| Lianenfurt | Grünwirr | (10, 7), 3 Plätze |
| Blätterdach | Grünwirr | (14, 12), 3 Plätze; (8, 12), 2 Plätze |
| Stelzenried | Nebelmoor | (10, 7), 3 Plätze; (23, 13), 2 Plätze |
| Altried | Nebelmoor | (14, 11), 2 Plätze |
| Terrassengärten | Stufenland | (19, 15), 3 Plätze; (12, 9), 3 Plätze |
| Gipfeldorf | Stufenland | (17, 20), 3 Plätze; (11, 20), 3 Plätze |
| Pilzgarten | Tieflicht | (27, 12), 3 Plätze; (24, 21), 3 Plätze |
| Fundhafen | Splitterküste | (19, 21), 3 Plätze; (9, 9), 3 Plätze |
| Strohweiler | Goldheide | (4, 10), 3 Plätze; (18, 21), 3 Plätze |
| Großwinden | Goldheide | (46, 25), 2 Plätze; (3, 37), 3 Plätze |
| Daunendorf | Frostkamm | (14, 4), 3 Plätze; (31, 7), 3 Plätze |
| Hohenfrost | Frostkamm | (46, 12), 3 Plätze; (42, 33), 3 Plätze |
| Siebenbrunn | Flimmersand | (26, 17), 3 Plätze; (35, 11), 3 Plätze |
| Tausendtor | Flimmersand | (39, 26), 3 Plätze; (29, 39), 3 Plätze |
| Rußheim | Aschenland | (2, 17), 3 Plätze; (30, 21), 3 Plätze |
| Hammerglut | Aschenland | (7, 21), 2 Plätze; (13, 27), 3 Plätze |

Das Moorlager hat kein Beet, es ist das Lager der Leisen und kein Dorf. Neue Orte kommen in `ORTE`: Kennung der Karte, Land, dann je Beet `[x, y, Plätze, Rahmen, [was beim ersten Besuch wächst]]`. Rahmen stehen in `LANDART`. `BE` prüft für jedes Tor der Karte, dass kein Feld abgeschnitten wird.

### Woher Saat kommt
Krämer (dritter Punkt „Saatgut", die Sorten des Landes, dazu Radieschen und Minze), jede Ernte, die Gärtnerin an den Wurzeln in Wurzelheim (führt ein und hilft höchstens einmal am Spieltag aus, wenn gar keine Saat mehr da ist), die Aufgaben. Andere Dateien geben sie mit `gib('saat_<kennung>', n)`.

### Aufgaben
- **Die dritte Zutat** (`suppe`, erste Hälfte): Der Koch vor dem Rasthaus in Lianenfurt hat eine Zutat seiner Suppe vergessen. Es ist das Kraut gegen das Vergessen.
- **Das Kraut ohne Namen** (`kraut`, zweite Hälfte): Gärtner Hut im Pilzgarten hat Saat ohne Namen. Sie blüht erst, wenn man ihr einen gibt. Er steht in `SP.beete.name` und gilt danach überall.

### Spielstand
`SP.beete = { uhr, sah, p, buch, kennt, name, duft, gabe, rede, ernten, gekocht }`. `p['wurzelheim:01'] = { s: Sorte, w: Wachstum bei t, t, n: nass bis, g: gegossen, r: wie oft schon nachgewachsen }` oder 0 für leer. Alles fehlt in alten Ständen und wird beim ersten Betreten ergänzt (`beetStand`). Steht ein alter Held genau auf einem neuen Beet, setzt ihn `sichererPlatz` daneben.
