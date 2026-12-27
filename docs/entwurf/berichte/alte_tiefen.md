{
 "dateien": [
  "/home/user/Nachhall/js/08j_alte_tiefen.js (neu, 116 KB: Bilder, Licht, Texte und Umhüllungen der Ereignisse für alle elf Räume; trägt sie in AR_PRUEFUNG.RAUM aus js/08j_alte_raeume.js ein)",
  "/home/user/Nachhall/index.html (eine neue Zeile: js/08j_alte_tiefen.js, muss nach js/08j_alte_raeume.js geladen werden)",
  "/home/user/Nachhall/js/05a_biotope.js (Grundrisse rueckgrat1, rueckgrat2, schlaf1, schlaf2, wrack1, wrack2, wrack3; Kistenfelder der Schlagseite, Orte an Tisch und Regalen in wrack3)",
  "/home/user/Nachhall/js/05d_gebiete.js (Grundrisse turm1, turm2, schule_a, haus_archiv, deren taten, Turmtür zu Altried jetzt bei 9,18 mit Ankunft 9,17)",
  "/tmp/claude-0/s/377240241359/scratchpad/unikat/test_tiefen.py (Kopie von schnelltest.py mit den neuen Plätzen)",
  "/tmp/claude-0/s/377240241359/scratchpad/unikat/fertig/ (elf Bilder: wrack1, wrack2, wrack3, schule_a, haus_archiv, rueckgrat1, rueckgrat2, schlaf1, schlaf2, turm1, turm2, jeweils .png)",
  "/tmp/claude-0/s/377240241359/scratchpad/unikat/tiefen/ (Werkzeuge: karten.txt, einbau.py, teile/, bau.sh, pruef.js, spiel2.js, umgeh.js, ersetz.py; Spielausschnitte unter szene/)"
 ],
 "raeume": [
  "wrack1 (23x17): schräg nach rechts unten rutschender Laderaum aus graugrünem Treibholz mit Spanten, Leck mit Mondlicht, Wasser an der tiefen Seite, Flugblätter, pendelnde Laterne. Das Pendel ist jetzt ein echtes Rätsel: zwei Kistenwände, je nach Schlagseite ist eine offen. Das Silbersiegel liegt in einer Seitenkammer.",
  "wrack2 (27x11): schmaler, durchhängender Gang, Doppelkojen und Bullaugen in der Wand, Hängematten, Seekisten, Suppentopf, vier schaukelnde Laternen.",
  "wrack3 (16x13): Heck im Bogen mit Fensterfront, Mond und Meer, Mondstreifen auf dem Boden, eingelegte Kompassrose, Schreibtisch in der Mitte (zeigt erst Schnipsel, nach seite5 das ganze Blatt), Alkovenbett, Fernrohr, Globus.",
  "schule_a (17x15): Aula als Viertelfächer, drei Stufen im Bogen, 25 gedrehte Pulte, das Lehrerpult steht im Moorwasser, Licht durch das Loch im Dach. Die drei alten Sondertexte sitzen auf neuen Tischen, sechs weitere sind neu.",
  "haus_archiv (11x22): hoher Zettelschacht, vier versetzte Böden mit drei Leitern, Schubladenwände bis oben, rundes Oberlicht, der Korb steht ganz oben.",
  "rueckgrat1 (17x22): S-förmiger Gang aus goldenen Schuppen mit Rippenwänden und Wirbeln entlang der Mitte; die 20 Trittplatten leuchten beim Betreten, verschränkte Rippen dienen als Vorhang.",
  "rueckgrat2 (29x14): Grat im Freien über dem Wolkenmeer, helles Tageslicht, Rippenbögen, Moosbuchten, Bank mit Aussicht.",
  "schlaf1 (21x14): Garderobe unter dem Bett in T-Form, Bettsaum mit Goldfransen, Mäntel und Schlafmützen an der Stange, gedrechselte Pfosten, Wollmäuse, Knöpfe, Garnrolle, Teppichzunge.",
  "schlaf2 (27x15): Regenbogenflur im Halbkreis über Sternenhimmel und Mond, drei verschieden krumme Türen, dahinter der Vorhang mit den beiden Bildern.",
  "turm1 (19x19): runder Steinring um den Wasserschacht, darin das schaukelnde Glockenseil, Schießscharten mit Lichtbahnen, kleines rundes Treppentürmchen.",
  "turm2 (19x18): Vierpass unter Wasser, vier verschiedene Glocken im Holzstuhl, Klangringe im Boden mit Gold an den Kreuzungen, geschwungene Wasserrinne, die sich nach dem Chor teilt."
 ],
 "pruefungen": [
  "Graustufen gegen 44 andere Räume, auch gespiegelt: höchster Wert 0,75 (turm2 zu haus_g2), danach 0,71 (turm2 zu kaufhaus1); alle elf unter 0,80. Verglichen wurde mit den Bildern, die beim Lauf unter unikat/fertig lagen.",
  "Erster Bildaufbau je Raum im letzten Lauf 53 bis 126 ms. In einem früheren Lauf brauchte wrack1 als allererster Raum 213 ms.",
  "node --check für alle Dateien in js: fehlerfrei. tools/kartentest.js: Karten in Ordnung, 155. tools/vielfalt.js: keine Doppelungen in neuen Karten.",
  "Im Browser mit Tastendrücken: alle elf Räume von außen betreten, jeder Ausgang hinaus und wieder zurück, Dinge angesprochen. Nicht ansprechbar ist nur die hintere Betthälfte in wrack3 (1,11; derselbe Text steht nebenan). In wrack1 waren die Dinge hinter der ersten Kistenwand vom Eingang aus nicht erreichbar und wurden dort nicht einzeln angesprochen. In schlaf2 führte schon die erste falsche Tür hinaus; Türen und Bilder habe ich deshalb im Traumtür-Durchlauf geprüft.",
  "Rätsel durchgespielt: Pendel in wrack1 hin und zurück samt Siegel, 20 Platten in rueckgrat1, beide falschen Traumtüren und die richtige samt Vorhang und Bildern, Chor in turm2 (auch mit falscher Reihenfolge), Schreibtisch in wrack3 vor und nach den Schnipseln (seite5 gesetzt). Keine Seitenfehler in diesem Lauf.",
  "Alte Spielstände: alle 1166 begehbaren oder möblierten Felder der alten Grundrisse als Ladepunkt geprüft, je einmal ohne und mit den Rätsel-Flags; jedes führt auf ein freies, erreichbares Feld.",
  "schnelltest-Kopie test_tiefen.py: V, W, U und O grün im letzten Lauf, R grün im Lauf davor (danach nur noch kleine Bildänderungen). Q ist ROT, siehe offen."
 ],
 "offen": [
  "Q ist nicht grün: 11 Fehler, alle bei Aufgaben der neuen Länder und des Kaufhauses (heide_klee, heide_blatt, frostspuren, fsoasen, fstrommel, fsspiegel, fssterne, aschefeder, aschetraene, aschewurm, kh_mann). Eine Projektkopie ohne meine Änderungen liefert mit dem unveränderten schnelltest.py genau dieselben 11 Fehler, sie kommen also nicht aus diesen Räumen.",
  "tools/schnelltest.py ist unverändert und braucht 13 Ersetzungen. Ohne sie stehen O, W und U noch auf alten Feldern und werden voraussichtlich rot (mit der unveränderten Datei habe ich sie nicht laufen lassen). Alle 13 stehen auch in /tmp/claude-0/s/377240241359/scratchpad/unikat/tiefen/ersetz.py:",
  "O: an('haus_archiv', 3, 4, 1)  ->  an('haus_archiv', 5, 4, 1)",
  "W: bei('rueckgrat1', 8, 9, 1)  ->  bei('rueckgrat1', 7, 14, 1)   (die Schrittfolge bleibt gleich)",
  "W: KARTEN.rueckgrat1.z[3][8] === '_'  ->  KARTEN.rueckgrat1.z[3][7] === '_'",
  "W: bei('schlaf2', 13, 5, 1); await lauf(() => EREIGNIS.traumtuer(2, 4))  ->  bei('schlaf2', 6, 6, 1); await lauf(() => EREIGNIS.traumtuer(6, 5))",
  "W: bei('schlaf2', 13, 5, 1); await lauf(() => EREIGNIS.traumtuer(14, 4))  ->  bei('schlaf2', 20, 6, 1); await lauf(() => EREIGNIS.traumtuer(20, 5))",
  "W: KARTEN.schlaf2.z[3][5] === '_'  ->  KARTEN.schlaf2.z[8][20] === '_'",
  "W: bei('wrack1', 7, 5, 1)  ->  bei('wrack1', 15, 14, 2)",
  "W: KARTEN.wrack1.z[4][9] === '_'  ->  KARTEN.wrack1.z[11][13] === '_'",
  "W: bei('wrack3', 5, 4, 1)  ->  bei('wrack3', 9, 7, 1)",
  "U: ladeKarte('turm2', 7, 7, 1)  ->  ladeKarte('turm2', 9, 8, 1)",
  "U: [[11, 6], [11, 8], [3, 6], [3, 8]]  ->  [[15, 7], [15, 11], [3, 7], [3, 11]]",
  "U: KARTEN.turm2.z[3][7] === '_'  ->  KARTEN.turm2.z[5][9] === '_'",
  "U: marsch('turm2', 7, 5, 'up', 'turm3')  ->  marsch('turm2', 9, 7, 'up', 'turm3')",
  "Spielverhalten geändert: In wrack1 muss man das Pendel jetzt wirklich benutzen, vorher war der Weg immer frei. In wrack2 kommt man an Matrose und Smutje nicht mehr ohne Kampf vorbei, vorher konnte man beide umgehen. Falls das nicht gewollt ist, reicht je ein versetzter Standplatz.",
  "vielfalt.js --alle meldet als Hinweis: rueckgrat2 und schlaf2, Grundriss zu 63 % gleich. Vermutlich zählt vor allem die gemeinsame leere Fläche; im Bild ähneln sie sich nicht (rueckgrat2 liegt zu jedem anderen Raum bei höchstens rund 0,21).",
  "Die Malhelfer aus js/08j_alte_raeume.js stehen in js/08j_alte_tiefen.js noch einmal, weil sie dort nicht nach außen gegeben werden. Wer sie später zusammenlegt, muss beide Dateien anfassen.",
  "Den Abschnitt Z (Zufallstasten auf allen Karten) habe ich nicht laufen lassen.",
  "Kein git-Schreibbefehl von mir. Der Stand ist während der Arbeit von anderer Seite mit eingetragen worden (0194c52, Zwischenstand 2)."
 ]
}