# Nachhall Fassung 23: Angeln, Beete, Revanchen (Auftrag des Besitzers: „bau Angeln, Beete und Revanchen")

Grundlage: /home/user/Nachhall (= Online-Fassung 22). Kein Bauschritt, klassische globale Skripte, deutsche Kommentare und Texte.
Lesen: docs/biotop_bauen.md, docs/hallen.md, docs/welt.md, docs/gebiete.md, README.md, /tmp/claude-0/s/377240241359/scratchpad/berichte/spielregeln.md.

## Regeln des Besitzers
- Neues wird um das herum gebaut, was da ist (Figuren, Geschichte: die Welt vergisst, Namen und Klänge halten sie zusammen). Texte auf dem Niveau der vorhandenen: kurz, trocken komisch, warm, jede Figur mit eigener Stimme. KEINE Gedankenstriche in Spieltexten. Keine Pointe doppelt, vorher im Bestand suchen.
- Die alten Orte gefallen ihm sehr: nichts umbauen, nur behutsam ergänzen (ein Beet auf freier Wiese, ein Ding am Ufer). Aussehen weich und rund, passend zum Land, nirgends Schwarz.
- Keine Karte doppelt, in Dörfern höchstens vier Leute im Bildausschnitt, Wesen nur im hohen Gras verborgen (Fische im Wasser dürfen als Schatten zu sehen sein).
- Der Rat der Hüter (vier Kämpfe, Lied, Schluss) und die drei Enden bleiben genau so.
- Es ist freiwillig: Nichts davon wird für die Geschichte gebraucht, nichts nervt mit Meldungen. Bedienbar mit Finger, Tasten und Kreuz.
- Alte Spielstände laufen ohne Umwandlung weiter (fehlende Felder in SP immer mit Vorgabe lesen).

## Technik
- js/06_spiel.js, 07_kampf.js, 09_update.js, version.json NICHT ändern. Erweitern durch Umhüllen, wie überall im Bestand.
- Eigene Dateien: js/08l_beete.js, js/08l_angeln.js, js/08l_revanche.js (sind schon in index.html eingetragen, in dieser Reihenfolge, nach allen Ländern). Vorhandene Dateien nur mit gezielten kleinen Ersetzungen ändern und nur, wenn es über Umhüllen nicht geht. Vor jedem neuen globalen Namen prüfen, ob es ihn gibt. Am besten alles in einem Block { } mit Vorsilbe beet/angel/rev.
- Ein Spieltag sind 2400 Einheiten SP.zeit, eine Einheit ist eine Sekunde, ein Tag also 40 Minuten.
- Speicherplätze: SP.beete, SP.angel, SP.revanche (je ein Objekt).
- Gemeinsame Gegenstände (legt js/08l_beete.js in ITEMS an, js/08l_angeln.js benutzt sie nur, wenn ITEMS sie kennt): Saat `saat_<name>`, Ernte `ernte_<name>`, Gekochtes `koch_<name>`. Angeln legt `angel_<name>` an (Fundstücke, Zutaten aus dem Wasser). Neues Fach „Zutaten" im Beutel baut Beete; Angeln nutzt fach 'zutaten' für Kochbares aus dem Wasser.
- Tests: jeder Bereich ergänzt in tools/schnelltest.py einen eigenen Abschnitt am Ende von ABSCHNITTE: 'BE', 'AN', 'RE' (nur gezielt einfügen, andere arbeiten gleichzeitig in der Datei). Vorhandene Abschnitte nicht abschwächen.
- Doku: je ein Abschnitt in docs/nebenbei.md (eigene Überschrift, gezielt einfügen).
- Testtempo: /tmp/claude-0/s/377240241359/scratchpad/schneller.js, ohne Browser: /tmp/claude-0/s/377240241359/scratchpad/innen_frost/nspiel.js, Messprogramm für Kämpfe: /tmp/claude-0/s/377240241359/scratchpad/staerke. Python mit /tmp/claude-0/s/377240241359/scratchpad/venv/bin/python3. Kein playwright install. Höchstens ein Browser je Bearbeiter gleichzeitig, lange Prüfungen in unabhängige Teile zerlegen.
- Kein git commit, push, stash, checkout. Keine Tests überspringen. Nur eigene Programme beenden. Zwischenablagen in eigenem Ordner im Scratchpad.
- Bilder für den Besitzer nach /tmp/claude-0/s/377240241359/scratchpad/bilder/nebenbei/ (deviceScaleFactor 2).

## 1. Angeln
- Heute: nur am Steg im Schilfsee (angelSpiel in js/08b_geschichte.js, EREIGNIS.angeln, Geschichte von Edda). Diese Stelle samt Geschichte bleibt.
- Eigene Angel bekommt man von einer passenden, schon vorhandenen Figur (früh im Spiel, zum Beispiel an der Flussaue oder am Schilfsee), mit kleinem Anlass aus der Welt.
- Danach an jedem Wasser im Freien: davor stehen und A. Wo der Schwimmritt gilt, kurze Auswahl (angeln, schwimmen). Rätselwasser, Tore und vorhandene Taten gehen immer vor. Im Frostkamm im Eisloch oder offenen Wasser, im Flimmersand in Oasen.
- Das Spiel dazu: besser als „A beim Ausrufezeichen". Schatten im Wasser, Anbiss, dann kurzer Drill, bei dem man die Schnur im grünen Bereich hält. Große Fänge ziehen anders. In 10 bis 20 Sekunden vorbei, mit dem Finger angenehm, abbrechbar. Schwierigkeit fair für jemanden, der nur nebenbei angelt.
- Fang: je Land eigene Tabelle aus vorhandenen Wasserwesen (Level passend zum Land), dazu eigene kleine Fische und Fundstücke mit Größe oder Gewicht, abhängig von Land und Tageszeit. Wesen: Kampf wie wild. Fische: ins Fangbuch, zurücksetzen oder als Zutat.
- Fangbuch im Beutel oder Menü: je Land eine Seite, Bild, größter Fang, Ort, ein Satz. Eigene gemalte Bilder. Belohnung bei voller Seite und am Ende ein besonderes Stück, das zur Geschichte passt.
- Keine Geldpresse: Der Verkauf darf pro Minute nicht mehr bringen als Trainerkämpfe im selben Land.

### Nachtrag des Besitzers zum Angeln (gilt vor dem Text darüber)
Wunsch wörtlich: „man fischt da ja schon auch die Kreaturen und es gibt verschiedene Angeln für verschiedene Stärken und besondere Pokémon". Also wie im Vorbild, mit eigenen Namen und Einfällen:
- **Kreaturen sind die Hauptsache.** Gut zwei Drittel der Anbisse sind Wesen zum Kämpfen und Binden. Kleine Fische und Fundstücke sind Beigabe fürs Fangbuch und die Küche.
- **Drei Angeln, nacheinander zu bekommen**, jede von einer vorhandenen Figur mit eigenem kleinen Anlass, eigenem Namen aus der Welt und eigenem Bild:
  1. früh (Grünwirr oder Nebelmoor): beißt leicht an, häufige und schwache Wesen, etwas unter dem Level des Landes.
  2. mittlere Spielhälfte: mehr Arten, Level des Landes, erste entwickelte Wesen.
  3. spät (Küste oder danach): Tiefe Wasser, starke und seltene Wesen, etwas über dem Level des Landes.
  Eine bessere Angel lohnt auch in alten Ländern: dort kommen dann andere Arten, im Level spürbar höher als mit der ersten, ohne dass Anfängerland zur Levelfabrik wird. Hat man mehrere, wählt man beim Auswerfen mit einem Druck, die zuletzt benutzte ist vorgewählt. Die schwache Angel behält einen Sinn (eigene Arten oder Fundstücke).
- **Besondere Wesen nur an der Angel:** je Land mindestens eine Art, die man dort sonst nirgends wild trifft, am liebsten Arten, die bisher gar nicht oder kaum zu bekommen sind (nachrechnen, welche das sind). Dazu ein sehr seltenes Wesen, das nur an wenigen Uferstellen eines Gewässers beißt. Die Stellen wechseln, eine Figur und kleine Zeichen im Wasser geben Hinweise, und ist man richtig, beißt es oft (Vorbild: sechs Stellen auf einer Route, dort etwa jeder zweite Anbiss).
- **Fangserie:** Wer an derselben Stelle bleibt und nichts entwischen lässt, bekommt nach und nach seltenere Wesen und eine höhere Aussicht auf seltenen Glanz. Klar begrenzt, sichtbar an einem kleinen Zeichen, keine Strafe beim Aufhören.
- Uhrzeit (Tag, Nacht) und Wetter, wo vorhanden, ändern, was beißt.
- Das Fangbuch zeigt je Land Wesen und Fische getrennt, Unbekanntes als Schatten, mit Hinweis, welche Angel man braucht.
- Prüfen: Siegel, Kampf und Chronik laufen mit geangelten Wesen wie sonst. Tabellen je Angel und Land in docs/nebenbei.md.

### Zweiter Nachtrag des Besitzers zum Angeln: kleiner halten (gilt vor allem darüber)
Wunsch wörtlich: „Es müssen doch auch nicht in alle Karten angeln hinein."
- Geangelt wird nur an etwa 20 ausgesuchten Gewässern, zwei bis drei je Land, NICHT an jedem Wasser. Vorschlag: Grünwirr Flussaue, Lianenfurt, Quellsee. Nebelmoor Schilfsee, Stelzenried, Altried. Tieflicht Schwarzer See, Unterfluss. Splitterküste Fundhafen, Inselkette, Quallenbucht. Goldheide Alter Kanal, Großwinden. Frostkamm Eisspiegel (Loch), Daunendorf. Flimmersand Sternenoase, Siebenbrunn. Aschenland Aschenstrand (Meer). Tauschen ist erlaubt, wenn ein Wasser wegen eines Rätsels schlecht passt.
- Dort springt ab und zu sichtbar etwas im Wasser, damit man die Stellen erkennt. Überall sonst bleibt das Wasser wie heute, ohne neue Meldung.
- Kleinere Mengen: je Land vier bis sechs Wesen über alle drei Angeln, zwei oder drei kleine Fische oder Fundstücke. Ein seltenes Wesen an wechselnden Stellen reicht für das ganze Spiel in zwei Gewässern, nicht in jedem Land.
- Geprüft werden die ausgesuchten Gewässer gründlich, bei allen anderen genügt der Nachweis, dass sich nichts geändert hat.

### Dritter Nachtrag des Besitzers zum Angeln: nur in echtem Wasser (gilt vor allem darüber)
Wunsch wörtlich: „Ich wusste nicht, dass man in Wolken angeln kann, in Lava, das finde ich ja noch halbwegs verständlich, aber eigentlich auch das nicht. Eigentlich nur da, wo wirklich Wasser ist."
- KEIN Angeln in Wolken und KEIN Angeln in Lava. Terrassengärten, Wolkenbank, Wendelstein, Lavafurt und Rußheim fallen ganz weg, samt Zeichen, Springern, Farben, Texten und Fischen, die nur dafür da sind (Wolkenhering, Föhnfisch, Verlorene Stufe, Glutbutt, Funkenstint, Henkel, soweit sie nicht in echtes Wasser passen).
- Stufenland hat nur Wolken und bekommt daher keine Seite im Fangbuch. Das Aschenland hat am Aschenstrand echtes, dunkles Meer (Zeichen 'p' in der Karte): dort darf geangelt werden, mit Wesen und Fischen, die in Meerwasser passen. Eisspiegel und Daunendorf sind Wasser und bleiben.
- Das Fangbuch hat damit acht Seiten. Vorschlag für den Namen ENGELBERT mit neun Buchstaben: Der Fischer weiß den letzten Buchstaben noch („das T ist mir geblieben"), acht fischt man ihm zurück. So bleibt die Pointe.
- Besondere Wesen, die nur im weggefallenen Wasser gebissen hätten und sonst nirgends zu bekommen sind, passend auf die übrigen Gewässer verteilen (keine Vögel und Lavawesen ins Wasser).
- Auch keine anderen Figuren dürfen vom Angeln in Wolken oder Lava als neuer Möglichkeit reden. Der vorhandene Wolkenangler Piet bleibt, wie er ist.

## 2. Beete, Ernte, Kochen
- In jedem Dorf und jeder Stadt ein bis drei Beete auf freiem Platz, dem Land angepasst (Grünwirr Erde, Moor Hochbeet im Torf, Frostkamm Gewächshäuschen oder warmer Stein, Sand am Wasser, Asche in warmer Erde, Tieflicht Pilze). Der Weg bleibt frei, alle Plätze erreichbar, Figuren laufen nicht hinein.
- Saat bekommt man bei Krämern, beim Angeln, als Geschenk und durch Nachwachsen. Etwa acht bis zwölf Sorten mit eigenem Bild in vier Wachstumsstufen. Gießen hilft, nichts verdirbt gemein schnell (wer einen Tag nicht spielt, verliert nichts).
- Kochen an vorhandenen Herden oder Kesseln in Rasthäusern: kleine Bedienung zum Mischen, Kochbuch, das sich beim Ausprobieren füllt. Etwa zwölf bis sechzehn Gerichte mit nützlicher Wirkung: heilen, Zustand lösen, ganzes Team, Vertrauen heben, seltene Wesen im Gras für eine Weile häufiger, Attacken-Einsätze auffüllen. Wirkungen sauber über Umhüllen, auch im Kampf nutzbar, wo es Sinn ergibt.
- Eine Figur, die einen einführt, und eine kleine Aufgabe je Hälfte der Welt, die zur Geschichte passt.
- Gleichgewicht: Kochen lohnt sich, ersetzt aber Krämer nicht. Keine Geldpresse.

## 3. Revanchen
- Alle neun Hüter und die vier Meister nehmen nach dem Sieg eine Revanche an, sobald es Sinn ergibt (nicht sofort: zum Beispiel ein Spieltag später und ein Stück weiter in der Geschichte). Man spricht sie an, sie fragen. Drei Stufen je Hüter mit wachsendem Level und jedes Mal klügerem Team (bis sechs Wesen, passende Gegenstände oder Attacken), eigene Sätze vor und nach jeder Stufe. Das Zeichen und die Geschichte bleiben unberührt, vorhandene Gespräche dürfen nicht verloren gehen.
- Trainer auf den Wegen: jeden Spieltag wollen ein paar schon Besiegte noch einmal, an einem kleinen Zeichen über dem Kopf zu erkennen, stärker geworden und mit eigenem Satz. Niemand springt einen zweimal ungefragt an.
- Tafel im Dorf oder Eintrag im Tagebuch: wer gerade eine Revanche will.
- Belohnung: Geld wie üblich, für Hüterstufen etwas Besonderes, am Ende aller dritten Stufen ein kleiner Abschluss (kein neuer Rat, keine neue Halle).
- Stärke messen: Ziel 60 bis 80 Prozent Sieg bei gemütlicher Spielweise mit einem Team auf dem Stand, den man dann hat.

# VIERTER NACHTRAG DES BESITZERS (28.12., gilt vor allem Älteren)
Wortlaut: „Das ist eine sehr gute Idee" (rohe Pflanzen haben eine eigene kleine Wirkung) und „Wir sind die Namen aber auch immer was zu lang. Nenn das lieber einfach FantasieNamebeere halt kürzer, fällt total oft auf, dass die in diesem Spiel so umständlich lang sind".

## Kurze Namen für alles Neue
Höchstens 12 Zeichen, am besten 6 bis 10, ein Wort. Gilt für Pflanzen, Saat, Gerichte, Fische, Fundstücke, Angeln, Andenken, neue Aufgaben (höchstens 18). Der Witz steht im Text, nicht im Namen.

## Beete: aus den zwölf Pflanzen werden zwölf Beeren
Wer nach diesem Nachtrag an js/08l_beete.js nachbessert, baut das ein (Prüfer: noch nicht umgesetzt ist kein Mangel, die Umsetzung kommt mit dem Nachbessern). Kennungen im Code (radieschen, minze …) bleiben, geändert wird, was man sieht. Bilder so umzeichnen, dass jede Sorte eine Beerenpflanze mit eigener Form und Farbe ist, in vier Stufen, klar voneinander zu unterscheiden, im weichen Stil des Spiels. Keine Namen aus Pokémon.

| Kennung | Beere | roh essen |
|---|---|---|
| radieschen | Rubibeere | 15 KP |
| minze | Mimbeere | löst Schlaf und Fäule |
| bohne | Lumbeere | löst Dröhnen |
| kohl | Wolbeere | 50 KP |
| pilz | Glimbeere | löst Geblendet |
| salat | Huibeere | löst Umrankt und Starre |
| kuerbis | Brumbeere | jede Attacke 3 Einsätze |
| moehre | Fribeere | löst Brand |
| kamille | Gambeere | löst Furcht und Gewimmel |
| melone | Dunbeere | Vertrauen +5 |
| tomate | Glubeere | löst Frostbiss und Nass |
| ohne | Nixbeere, bis man ihr selbst einen Namen gibt | löst jeden Zustand |

- Roh essen geht im Beutel und im Kampf (Dunbeere nur unterwegs), eine Kreatur, eine Beere. Passt sie nicht, sagt das ein kurzer Satz, und die Beere bleibt im Beutel. Die Wirkung steht im Beutel und beim Säen.
- Kochen bleibt klar stärker als roh. Saat heißt kurz (Rubisaat, Mimsaat …).
- Gerichte: Rubibrot, Mimtee, Ohrensuppe, Lumbrei, Wolkenkloß, Glimpfanne, Windwickel, Brumsuppe, Weckbrühe, Gähntee, Duftkuchen, Happen, Gluttopf, Festmahl, Fischsuppe, Nixkuchen (trägt den Namen, den man der Beere gegeben hat). Texte, Hinweise, Aufgaben, Beutelfächer und Doku passen dazu (keine Möhren, Kürbisse oder Kräuter mehr, wo jetzt Beeren sind). Aufgabe „Das Kraut ohne Namen" heißt „Die Nixbeere".
- Prüfabschnitt BE um jede rohe Wirkung ergänzen, unterwegs und im Kampf.
