# Nebenbei: Angeln, Beete, Revanchen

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

Namen sind ein Wort mit höchstens 12 Zeichen, der Witz steht im Text. Die Fische liegen im Beutel unter Zutaten (Fischsuppe, siehe Beete) oder gehen zurück ins Wasser, dann beißt der nächste schneller.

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

Datei: `js/08l_revanche.js` (alles unter `revanche`), dazu der Reiter „Revanche“ im Tagebuch (`js/08b_geschichte.js`, `TAGEBUCH`) und der Abschnitt `RE` in `tools/schnelltest.py`.

**Hüter und Meister.** Alle dreizehn (neun Hüter, vier Meister) fordern dich nach dem Sieg noch dreimal. Zeichen, Rat und Enden bleiben unberührt. Wer eine Runde will, trägt einen roten Kringel über dem Kopf. Man spricht ihn an, er fragt, und bei „Nein“ kommt das alte Gespräch wie immer.

| Runde | Wann | Belohnung |
| --- | --- | --- |
| 1 | ein Spieltag (2400 Sekunden) nach dem Sieg, und zwei Hüter weiter in der Geschichte | etwas für den Beutel (`lohn`) |
| 2 | ein Spieltag später, fünf Hüter weiter | eine Attacke, die sonst niemand zeigt (`lehre`), für eine Kreatur mit passendem Typ. Passt niemand, bleibt das Angebot stehen |
| 3 | ein Spieltag später, nach dem Rat der Hüter | ein Andenken (`ding`) und 3 Goldsiegel |

Dazu gibt es jedes Mal Geld. Eine Niederlage kostet nichts: Das Team ist danach wie vor dem Kampf (KP, Zustand, Einsätze), was man aus dem Beutel genommen hat, ist wieder da, und man darf sofort noch einmal. Die Erfahrung für schon besiegte Gegner bleibt, wie bei jedem Kampf. Geheilt wird nicht, sonst wäre jeder Kringel mit „Aufgeben“ ein Rasthaus. Runde und Lohn stehen im selben Schritt im Spielstand, die Sätze kommen danach.

**Uhr.** Alle Zeiten gehen nach der Uhr der Beete (`revanche.jetzt()`), nicht nach `SP.zeit`. Sie läuft auch im Flimmersand weiter. `takt` merkt sich, dass ein Stand schon umgestellt ist.

**Leute auf den Wegen.** Jeden Spieltag wollen bis zu fünf schon besiegte Trainer noch einmal, zwei davon aus dem Land, in dem man gerade ist. Jeder hat zwei eigene Sätze in `TRAINER` (Schlüssel ist die `id` der Figur). Er springt niemanden an, man muss ihn ansprechen. Zu den alten Bekannten kommt eine Kreatur aus der Gegend, ab dem zweiten Sieg eine weitere. Es gibt Geld und die halbe Erfahrung eines gewöhnlichen Trainers (`halbeErfahrung`), sonst wären fünf am Tag mehr als alle neuen Trainer zusammen. Auch hier kostet eine Niederlage nichts: Das Team ist wie vorher, man bleibt stehen, und der Gegner hat an dem Tag weiter Zeit. Wer gerade eine Aufgabe zu vergeben hat oder in einer mitspielt (`istGeber`), kommt nicht auf die Tagesliste. Das Tagebuch nennt bei Räumen auch den Ort vor der Tür (`revanche.wo`). Kommt ein neuer Trainer in eine Karte, bitte hier zwei Sätze ergänzen. Der Test `RE` meldet fehlende.

**Hinweise.** Ein einziges Mal meldet eine Zeile am unteren Rand, dass der erste Hüter noch einmal will (`hinweisH`), und ein einziges Mal, was der Kringel über den Leuten bedeutet (`hinweis`). Beide warten, bis unten nichts anderes steht, der zweite auch, bis so jemand im Bild ist. Danach hängt nur noch ein kleiner Kringel am Reiter „Revanche“, solange ein Hüter wartet. Die Reiter des Tagebuchs malt `revanche.reiter(TAGEBUCH, n)`, jedes Schild so breit wie sein Wort. Es kommt mit jeder Liste zurecht, die in die Zeile passt.

**Abschluss.** Nach allen dreizehn dritten Runden war bei Mama Besuch da. Danach hängt ein Bild an der Wand (ansprechen: ansehen, umdrehen), und es steht auch im Tagebuch.

**Spielstand.** `SP.revanche = { s, t, lv, tr, tag, heute, fertig, lehre, lehrTag, bild, hinweis, hinweisH, takt }`. Jedes Feld darf fehlen (`stand()` füllt auf). Bei alten Spielständen melden sich die Hüter nach und nach, alle knapp zwei Minuten einer.

**Stärke.** Das Level hängt am Durchschnitt der drei stärksten Kreaturen des Spielers. Der Abstand steht für jeden Hüter und jede Runde in `PLUS`, für Trainer in `trainerLevel`. Wer nur mit drei oder weniger Kreaturen zu einem Hüter kommt, wird um etwa ein Zwanzigstel des Levels geschont (`klein`). Ausgemessen ist das mit einem gemütlichen Testspieler (nimmt die wirksamste Attacke, heilt erst unter einem Drittel, plant nicht voraus) auf 60 bis 80 Prozent Siege. Wer vorausplant und rechtzeitig wechselt, gewinnt etwa neun von zehn. Für Trainer, die danach zu leicht oder zu schwer waren, steht in `ANGLEICH` ein eigener Ausgleich in Leveln: eine Zahl, oder zwei (kurz nach dem ersten Sieg, und wenn das Team mehr als zehn Level weiter ist). Damit das messbar bleibt, bringt jeder Trainer immer dieselben neuen Kreaturen mit. Wer an Teams oder Attacken dreht, muss neu messen.

## Beete, Ernte und Kochen (`js/08l_beete.js`)

Freiwillig und ohne Zeitdruck. Es wachsen zwölf Beeren, jede mit eigener roher Wirkung. Die Kennungen (`radieschen`, `kohl` …) stammen aus der Zeit, als es noch Gemüse war, und bleiben wegen der Spielstände. Namen: ein Wort, höchstens 12 Zeichen. In 17 Dörfern und Städten stehen 32 Beete mit zusammen 90 Plätzen, in allen 15 Rasthäusern und bei dir zu Hause steht ein Kessel. Prüfabschnitt: `BE`, die beiden Aufgaben spielt `Q` mit.

### Bedienung
- **Beet:** davor stellen und A. Leerer Platz: Saat wählen (die zuletzt gesäte steht vorn, sonst die des Landes), danach auf Wunsch gleich den Rest des Beets damit. Wächst etwas und ist trocken: das ganze Beet wird gegossen. Gegossen: kurze Zeile, wie lange es noch dauert. Reif: ernten. Keine dieser Meldungen hält das Spiel an, nur die erste Ernte jeder Sorte zeigt einmal eine Karte.
- **Kessel:** zwei oder drei Zutaten antippen, umrühren. Eine Mischung, die kein Gericht ist, ergibt ein „Löffelding" (25 KP). Bekannte Gerichte lassen sich aus dem Kochbuch direkt in den Topf legen, unbekannte stehen dort als Schatten mit einem Hinweis.
- **Beutel:** zwei neue Fächer, `kueche` und `zutaten`, dazu Blättern bei mehr als sechs Zeilen. Die Reihenfolge der alten drei Fächer ist unverändert.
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
