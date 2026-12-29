export const meta = {
  name: 'nachhall-main-zusammenfuehren',
  description: 'Stand 19 von main mit den neuen Ländern zusammenführen, genau eine Halle je Biotop anmelden, unabhängig prüfen',
  phases: [{ title: 'Zusammenführen' }, { title: 'Hallen' }, { title: 'Prüfen' }, { title: 'Nachbessern' }],
}
const S = '/tmp/claude-0/s/377240241359/scratchpad'
const Z = S + '/zusammen'
const R = `Du arbeitest am Browserspiel Nachhall (kein Bauschritt, klassische globale Skripte, deutsche Kommentare und Texte, warmer trockener Humor, nichts von fremden Marken).
ARBEITSORT ist NUR ${Z} : ein Arbeitsbaum auf dem Stand origin/main (Fassung 19 des Besitzers), in den unser unveröffentlichter Umbau (vier neue Länder, Stand auf Basis von Fassung 15) hineingemischt wurde. In /home/user/Nachhall bauen gerade andere Helfer weiter: dort NUR LESEN, nichts schreiben. Kein git commit, kein push, kein stash, kein checkout, kein worktree-Befehl. git diff/show/log zum Lesen sind erlaubt.
ZUERST LESEN: ${Z}/docs/biotop_bauen.md (vor allem "Die Halle des Biotops"), ${Z}/docs/hallen.md, in ${S}/BAUPLAN.md den letzten Abschnitt "NEUER STAND VON MAIN", ${S}/berichte/spielregeln.md.
LEITSATZ: main ist das Werk des Besitzers und gilt. Wo beide dasselbe regeln (Zeichen, Wegkünste, Weltkarte, Tagebuch, Gehege, Rat, Händler, Namen), bleibt main unverändert und unser Teil passt sich an. js/06_spiel.js, js/07_kampf.js, js/09_update.js, version.json müssen am Ende BYTEGLEICH mit origin/main sein (Prüfung: git diff --stat origin/main -- <datei>). Was unser Umbau dort brauchte, wandert als Umhüllung in js/08g_laender.js oder eine eigene Datei. Andere vorhandene Dateien so nah an main wie möglich.
Alte Karten im Freien bleiben im Aussehen, wie sie auf main sind.
Keine Tests abschwächen, überspringen oder löschen. Browserläufe immer über ${S}/b.sh <befehl> (begrenzt gleichzeitige Läufe), Python mit ${S}/venv/bin/python3, lange Läufe in Teile zerlegen, Hintergrundprogramme am Ende selbst beenden (nur eigene). Zwischendateien nach ${S}/merge_tmp.
Berichte ehrlich: was läuft, was nicht, mit der echten Ausgabe.`
const BER = { type: 'object', additionalProperties: false, required: ['geaendert', 'getan', 'pruefungen', 'offen'], properties: {
  geaendert: { type: 'array', items: { type: 'string' }, description: 'geänderte, neue, gelöschte Dateien relativ zum Arbeitsbaum, mit einem Halbsatz' },
  getan: { type: 'string' }, pruefungen: { type: 'array', items: { type: 'string' }, description: 'Befehl und tatsächliches Ergebnis' }, offen: { type: 'array', items: { type: 'string' } } } }
const MAENGEL = { type: 'object', additionalProperties: false, required: ['maengel', 'pruefungen', 'urteil'], properties: {
  maengel: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['schwere', 'datei', 'was', 'nachweis'], properties: { schwere: { type: 'string', enum: ['hoch', 'mittel', 'niedrig'] }, datei: { type: 'string' }, was: { type: 'string' }, nachweis: { type: 'string' } } } },
  pruefungen: { type: 'array', items: { type: 'string' } }, urteil: { type: 'string' } } }

phase('Zusammenführen')
const basis = await agent(`${R}

AUFGABE: Den Arbeitsbaum lauffähig machen. Er enthält noch Konfliktmarken (<<<<<<< MEINS / ||||||| BASIS / ======= / >>>>>>> MAIN) in index.html, js/06_spiel.js, js/06b_menue.js, js/08_gebiete.js, js/08b_geschichte.js, js/08e_biotope.js, tools/kartentest.js, tools/schnelltest.py. Unsere ursprünglichen Fassungen stehen in /home/user/Nachhall, unsere Änderungen zeigt dort: git diff HEAD -- <datei>.
1. Konflikte lösen nach dem Leitsatz. Am einfachsten: Datei von main nehmen und nur einfügen, was unsere neuen Länder wirklich brauchen (Aussehen und Bau neuer Karten in 05b/05d/08_gebiete, Blätter und Ziele der Länder). Unser Menü für Zeichen, unsere WEGKUENSTE mit "ab", unser verleiheZeichen mit eigener Belohnung, unsere Kartenansicht entfallen zugunsten von main.
2. Namensgleichheit: js/05e_hallen.js gibt es bei uns (nur Platzhalter rathaus, siehe /home/user/Nachhall/js/05e_hallen.js) und auf main (die echten Hallen). main behält den Namen. Das rathaus kommt nach js/05e_rathaus.js als gewöhnliches Rathaus, js/08i_hallen.js wird js/08i_rathaus.js, kein ratssaal. Alle globalen Namen auf Doppelungen prüfen (z. B. windritt, Felsen schieben, Schwimmen, Leuchten, EREIGNIS-Schlüssel, die in beiden vorkommen: ein Object.assign überschreibt sonst still das von main).
3. js/08g_laender.js an die Wegkünste von main anschließen: hatKunst, werKann, kunstFehlt, kunstDa. Unsere Kartenmarken {wucht:1}, {kletter:1}, k.schwimm, Eis, k.landung, k.keinFlug funktionieren weiter, fragen aber die Künste von main. Es darf je Kunst nur EIN Verhalten geben. windritt von main muss die Rasthäuser der neuen Länder kennen. WUCHT_NICHT, RITT von main bleiben gültig.
4. Die vier Länder in WELT (Namen Goldheide, Frostkamm, Flimmersand, Aschenland), BLATT, KARTEN_ORTE anschließen, wie docs/biotop_bauen.md es will, am besten in eigener Datei js/08g_laender.js. Die Weltansicht von main ist ein Ring aus WELT: prüfen, dass neun Biotope und neun Reiter lesbar sind (Bild ansehen), nötigenfalls minimal in 08_gebiete anpassen.
5. Sperren zeichen1, zeichen2, zeichen3, meer, ende der neuen Tore müssen mit den Flaggen von main weiter stimmen. Alte Spielstände (Fassung 15 und 19) laden.
6. index.html: Reihenfolge von main halten, unsere Karten so einreihen, dass INNEN_MEHR/GEBIETE_MEHR vor 05d gefüllt sind; js/05e_hallen.js von main nach 05d. tools/kartentest.js, eistest.js, vielfalt.js, kartenbild.js: Dateilisten beider Seiten. tools/schnelltest.py: ALLE Abschnitte und Prüfungen von main bleiben; unsere dazu, unter freien Buchstaben, falls einer doppelt belegt ist (X von main behält X).
7. Unsere Länderkarten js/05e_{heide,frost,sand,asche}.js, 05g_*, 08i_*, 08k_* sind in /home/user/Nachhall gerade im Bau. Hole dir zu Beginn und noch einmal am Ende deren aktuellen Stand; ändere sie nicht inhaltlich (die Fassungen im Arbeitsbaum werden NICHT zurückübernommen). Damit die Hallen schon jetzt eine Tür haben: Wo die Stadt eines Landes (grosswinden, hohenfrost, tausendtor, hammerglut) noch keine Karte hat, lege in ${Z}/js/05z_probe.js eine kleine Probestadt an, klar als vorläufig bezeichnet, erreichbar über das vorgesehene Tor, mit tueren auf die Halle; sie darf sich nur anlegen, wenn die echte Karte fehlt.
Prüfen: node --check aller Dateien, node tools/kartentest.js, node tools/eistest.js, node tools/vielfalt.js, dann schnelltest X, H, J, R, O, C, P, L und Start der echten index.html ohne Konsolenfehler. (X darf an dieser Stelle nur noch wegen der noch nicht angemeldeten vier Hallen und halle_kueste meckern.)`, { label: 'Zusammenführen', phase: 'Zusammenführen', schema: BER })
if (!basis) return { fehler: 'Zusammenführen gescheitert' }

phase('Hallen')
const halle = (x) => `${R}

VORARBEIT (Bericht): ${JSON.stringify(basis).slice(0, 9000)}

Gleichzeitig arbeiten drei andere an den übrigen Hallen. Schreibe NUR deine unten genannten Dateien. Für jeden neuen oder geänderten Satz gilt der Abschnitt "TEXTE" am Ende von ${S}/BAUPLAN.md. Musst du eine gemeinsame Datei ändern, melde es unter "offen".
${x}`
const anmelden = `Je Halle nach docs/biotop_bauen.md, Abschnitt "Die Halle des Biotops":
- In der eigenen Datei js/08j_halle_<x>.js: ZEICHEN.push({ name, biotop (genau wie in WELT), bild, wer, look (aus LOOK), ort, karte, wo }) und ABZEICHEN.<bild> mit einem eigenen, gut erkennbaren Abzeichen von 30 mal 32 Punkten im Stil von abzeichenNeu (js/05c_symbole.js). Keine Form darf einer vorhandenen gleichen. Bild ansehen, auch im Menü und als Schattenriss.
- verleiheZeichen ersetzen durch: 3 Goldsiegel mit gib, dann await zeichenBekommen(name, eigene Flagge, '3 Goldsiegel', [[['Text'], 'Hüter']]). Prüfen, was zeichenBekommen sonst tut (Lied, Verse, Wegkunst) und dass es ohne vers und ohne Wegkunst sauber läuft. Belohnung nicht doppelt.
- Der Hüter kämpft mit hallenTeam(level, [['Name', 0], ...]) auf der bisherigen Grundstufe, die Kampfwerte wachsen dann mit. Die Schüler bleiben.
- Das Rätsel muss wirklich VOR dem Hüter stehen: ohne Lösung kein Weg zu ihm.
- Die Mängel zu deinen Hallen aus ${S}/unikat/maengel_runde1.md beheben (außer der überholten Anweisung, halle_kueste zum Ort moewe zu machen).
- Rätsel, Raum und Bild darüber hinaus nicht verändern, sie sind gut. Texte, die Hallenzahl, Rat oder Wegkünste nennen, an main anpassen.
- Die Hallentür muss in der Stadtkarte stehen (tueren), dort malt das Spiel das Haus als Halle.
Prüfe jede Halle im echten Spiel mit Tastendrücken: hinein durch die Tür, Rätsel lösen, Hüter besiegen, Zeichen im Menü, Tagebuch und auf der Karte sehen, verlieren und wiederkommen, speichern und laden, hinaus. Die Spielskripte der Erbauer liegen in ${S}/unikat/<halle>/ und dürfen als Vorlage dienen. Dazu eine echte Probe der Schwierigkeit: ein Team aus drei gewöhnlichen Wesen knapp über der Grundstufe, je zehn simulierte Kämpfe mit vernünftigen Zügen, Siegquote melden.`
const hallen = await parallel([
  () => agent(halle(`AUFGABE: halle_heide (mit halle_heide2 als zweitem Raum derselben Halle, Hüterin Wieke Flaute, Böenzeichen, Großwinden, Goldheide) und halle_frost (Kantor Zapf, Reifzeichen, Hohenfrost, Frostkamm). Dateien js/05f_halle_heide.js, js/08j_halle_heide.js, js/05f_halle_frost.js, js/08j_halle_frost.js.\n${anmelden}`), { label: 'Hallen Goldheide und Frostkamm', phase: 'Hallen', schema: BER }),
  () => agent(halle(`AUFGABE: halle_sand (Hüterin Spieglinde, Trugzeichen, Tausendtor, Flimmersand) und halle_asche (Hüterin Fay Erabend, Glutzeichen, Hammerglut, Aschenland). Dateien js/05f_halle_sand.js, js/08j_halle_sand.js, js/05f_halle_asche.js, js/08j_halle_asche.js.\n${anmelden}`), { label: 'Hallen Flimmersand und Aschenland', phase: 'Hallen', schema: BER }),
  () => agent(halle(`WICHTIG: Lies in ${S}/BAUPLAN.md den Abschnitt "ENTSCHEIDUNG DES BESITZERS ZU DEN HALLEN". Er gilt vor allem anderen, auch vor dem Bericht der Vorarbeit und dem Leitsatz.
AUFGABE: Unsere halle_kueste „Der Bauch der Möwe Sieben“ (Hüterin Lotte Lenz, Wellenzeichen, Fundhafen, Splitterküste) wird DIE Halle der Splitterküste. Dateien js/05f_halle_kueste.js, js/08j_halle_kueste.js.
${anmelden}
Dazu, als Einziger in gemeinsamen Dateien (js/06b_menue.js, js/08g_hallen.js, js/05b_bilder.js, tools/schnelltest.py, docs/hallen.md, docs/gebiete.md), so klein wie möglich:
- Vera Gessen wird Meisterin: STIMMEN-Eintrag mit flag 'zeichen_fund' statt name/biotop/bild, Liedzeile bleibt; WEGKUENSTE Tauchgang mit lehrt: 'Vera Gessen'; veraGessen vergibt kein Zeichen mehr, sondern lehrt wie Berta und Rohrbert (deren Ablauf übernehmen); alle Texte, die sie Hüterin nennen oder vom Fundzeichen reden, anpassen; ihr Haus in kartenTeile wie halle_kraft und halle_flut als gewöhnliches Haus malen. STIMMEN[7], ZIELE und Rat müssen weiter stimmen.
- Spielstände von Fassung 19 mit Fundzeichen: Tauchgang und Liedzeile bleiben (Flagge zeichen_fund ist gesetzt), das Fundzeichen wird beim Laden still aus SP.zeichen genommen, wer den Rat schon geschafft hat, behält ihn. Die Halle der Möwe Sieben ist für alle neu zu holen.
- Eingang in Fundhafen: Das Wrack der umgekippten Möwe Sieben als Hallengebäude mit Tor auf halle_kueste an einem freien Stück Strand. Eigenes weiches Bild, Leck im Kiel als Tür, gut als Halle erkennbar. Alles Übrige in Fundhafen (Vera, Krämer, Boje, Steg, Wege, Figuren) bleibt genau, wie es ist. Vorher und nachher ansehen.
- Abschnitt H in tools/schnelltest.py: Die Prüfung von Veras Rätsel bleibt ganz erhalten, erwartet am Ende aber den gelehrten Tauchgang statt des Zeichens; dazu ein neuer Teil, der die Möwe Sieben mit Tastendrücken löst.
- Rat der Hüter (RAT, Sitze am Feuer auf dem Dach der Welt): Mit den vier neuen Hüterinnen und Hütern und Lotte Lenz sind es neun Zeichen, Vera sitzt jetzt bei den Meistern. Die vier Kämpfe, das Lied mit acht Zeilen und das Ende bleiben genau, wie sie sind. Die fünf Neuen (Wieke Flaute, Kantor Zapf, Lotte Lenz, Spieglinde, Fay Erabend) sitzen dazu am Feuer, sobald man ihr Zeichen hat, jeder mit einem eigenen Satz, niemand fehlt oder steht übereinander. Bild ansehen, alle vier Kämpfe einmal spielen.
Auch Vera im echten Spiel durchspielen, danach tauchen.`), { label: 'Möwe Sieben ist die Halle, Vera Meisterin', phase: 'Hallen', schema: BER }),
  () => agent(halle(`WICHTIG: Lies in ${S}/BAUPLAN.md die Abschnitte "JEDE KARTE EINMALIG", "INNENRÄUME" und "ENTSCHEIDUNG DES BESITZERS ZU DEN HALLEN". Sie gelten vor dem Leitsatz.
AUFGABE: Vier Räume von main haben gute Rätsel, sehen aber alle gleich aus (rechteckig, grünlicher Stein, siehe ${S}/vergleich/halle_kerze.png, halle_kraft.png, halle_flut.png, halle_fund.png). Gib jedem ein eigenes, weich gemaltes Bild und einen eigenen Umriss in der Art unserer Hallen (ansehen: ${S}/unikat/fertig/*.png, Bauweise: js/08j_alte_raeume.js). In eigener neuer Datei js/08j_meister_raeume.js, eingetragen in index.html direkt nach js/08j_alte_raeume.js.
- halle_kerze (Grautvornix, Stelzenried, Nebelmoor): eine gemütliche, dunkle Schlafstube eines Mannes, der sich im Dunkeln fürchtet, auf Stelzen über dem Moor, neun ganz verschiedene Kerzen und Leuchter, Wachs, Schatten, warmes Licht, das mit jeder Kerze wächst.
- halle_kraft (Berta Baumstark, Wurzelheim): Ringstube in einem Baumstumpf, runder Ringplatz mit Sägespänen, Seile aus Wurzeln, Gewichte aus Steinen und Käselaiben.
- halle_flut (Rohrbert, Lianenfurt): Werkstatt voller Kupferrohre, Ventile, Eimer, nasse Dielen, ein Wasserfall als Vorhang.
- halle_fund (Vera Gessen, Fundhafen): übervolles Fundbüro mit Regalen bis zur Decke, einzelnen Schuhen, Schirmen, beschrifteten Zetteln, sechs verschiedenen Sockeln.
Kennung, Türen, Figuren, Texte, Rätselregeln, Felder der Rätselteile (KERZEN, Rohrfeld, Blöcke und Platten, FUND_X) und Ereignisse bleiben, damit Rätsel und Abschnitt H weiter gelten; der Umriss darf sich darum herum ändern, wenn alles erreichbar bleibt. Sonst keine Datei von main ändern. Kein Raum darf einem anderen im Spiel ähneln, auch nicht den Räumen in ${S}/unikat/fertig (haus_f1 ist schon ein Schiffsrumpf, haus_stelz schon Bretter über dem Moor, haus_b2 schon zwei Baumstämme mit Jahresringen). node tools/vielfalt.js laufen lassen.
Mehrere Runden Bilder ansehen und nachbessern, ganze Karten und Spielausschnitte. Alle vier Rätsel mit Tastendrücken spielen, speichern und laden, erster Bildaufbau möglichst unter 200 ms. Fertige Bilder nach ${S}/unikat/fertig/<kennung>.png.`), { label: 'Vier Räume bekommen ein eigenes Gesicht', phase: 'Hallen', schema: BER }),
])

phase('Prüfen')
const vor = JSON.stringify({ basis, hallen }).slice(0, 22000)
const urteile = await parallel([
  () => agent(`${R}

Du bist UNABHÄNGIGER PRÜFER, du änderst nichts am Arbeitsbaum. Glaube den Berichten nicht, prüfe selbst. Berichte der Erbauer: ${vor}
Lies zuerst in ${S}/BAUPLAN.md "ENTSCHEIDUNG DES BESITZERS ZU DEN HALLEN": unsere Hallen gelten, die Möwe Sieben ist die Halle der Splitterküste, Vera Gessen ist Meisterin. Das ist gewollt und kein Mangel.
SCHWERPUNKT REGEL DER HALLEN: Je Biotop in WELT genau ein Eintrag in ZEICHEN und genau ein Haus mit einer Tür halle_*, das ein Zeichen vergibt; je ein Hüter mit hallenTeam; je ein eigenes Rätsel, das wirklich vor dem Hüter steht und sich von allen anderen unterscheidet (Lage zählen, versuchen, den Hüter ohne Lösung zu erreichen). Auch Imme, Grautvornix, Granita und Resa Nanz ansehen und spielen (halle2 und halle3 haben neue Rätsel in js/08j_alte_raeume.js). Kein zweiter Weg zu einem Zeichen, kein Rest von Fundzeichen, verleiheZeichen, "ab n Zeichen" oder ratssaal in js/ oder docs/. Rat der Hüter und Säusel warten auf alle neun Zeichen: Folgen für bestehende Spielstände, die den Rat auf main schon geschafft haben, prüfen. Abzeichen, Menü "Zeichen", Tagebuch und Weltkarte als Bilder ansehen (Bilder in ${S}/merge_tmp/pruef_hallen).
Lies außerdem alle Texte der neun Hallen und vier Meister am Stück und lege sie neben alte Texte (BAUPLAN.md, Abschnitt "TEXTE"): Jeden Satz, der flacher, austauschbar oder doppelt ist, mit einem besseren Vorschlag als Mangel melden.
Führe aus: node tools/kartentest.js und ${S}/venv/bin/python3 tools/schnelltest.py X H R O (gern in Teilen).`, { label: 'Prüfung Hallenregel', phase: 'Prüfen', schema: MAENGEL }),
  () => agent(`${R}

Du bist UNABHÄNGIGER PRÜFER, du änderst nichts am Arbeitsbaum. Glaube den Berichten nicht, prüfe selbst. Berichte der Erbauer: ${vor}
Lies zuerst in ${S}/BAUPLAN.md "ENTSCHEIDUNG DES BESITZERS ZU DEN HALLEN": unsere Hallen gelten, die Möwe Sieben ist die Halle der Splitterküste, Vera Gessen ist Meisterin. Das ist gewollt und kein Mangel.
Lies in ${S}/BAUPLAN.md auch "ÜBERGABE DES ANDEREN FENSTERS". Prüfe mit Bildern und Tastendrücken: Weltkreis und Reiter mit neun Biotopen lesbar und mit dem Finger treffbar, zielHier und Tagebuch zeigen in jedem neuen Land dessen eigenes Ziel, im hohen Gras ist kein Wesen zu sehen.
SCHWERPUNKT NICHTS VON MAIN KAPUTT: js/06_spiel.js, js/07_kampf.js, js/09_update.js, version.json bytegleich mit origin/main? Jede Abweichung in den übrigen Dateien von main einzeln ansehen (git diff origin/main -- js docs tools index.html): nötig oder Rückfall auf Fassung 15? Ist irgendein Abschnitt, eine Prüfung oder ein Merkmal von Fassung 16 bis 19 verloren gegangen (Gehege, eigener Name, Optionen, Attackenvergleich, Ruf, Tauchgang, Fische, Weltkarte, erledigte Aufgaben, Glanzplätze)? Alle acht Wegkünste einmal auf alten UND einer neuen Probekarte benutzen. EREIGNIS-Schlüssel und globale Namen, die unsere Dateien still überschreiben, mit einem Skript aufspüren. Alle alten Karten als Bilder mit main vergleichen (tools/kartenbild.js in ${S}/zusammen gegen einen Auszug von origin/main unter ${S}/merge_tmp/main19, per git archive): jede Abweichung im Freien ist ein Mangel, außer den neuen Toren und dem Wrack in Fundhafen. Spielstände aus Fassung 15 (${S}/v15) und 19 laden und weiterspielen.
Führe die schnelltest-Abschnitte aus, die main hat und die X, H, R, O nicht abdecken, in Teilen; Y nur stichprobenweise.`, { label: 'Prüfung Bestand von main', phase: 'Prüfen', schema: MAENGEL }),
])

phase('Nachbessern')
const alle = urteile.filter(Boolean).flatMap(u => u.maengel)
let fix = null
if (alle.length) fix = await agent(`${R}

Zwei unabhängige Prüfer haben Mängel gefunden: ${JSON.stringify(alle)}
Vorberichte: ${vor.slice(0, 9000)}
Prüfe jeden Mangel nach und behebe alle berechtigten an der Ursache. Unberechtigte mit Grund zurückweisen. Danach docs/hallen.md auf den Stand bringen (neun Hallen mit Hüter und Rätsel, auch Granita und Resa Nanz; Meister Berta, Rohrbert, Vera, Säusel), docs/biotop_bauen.md nur, falls ein Dateiname nicht mehr stimmt, und README nur in den betroffenen Zahlen ergänzen.
Zum Schluss den aktuellen Stand der Länderdateien 05e_/05g_/08i_/08k_{heide,frost,sand,asche}.js aus /home/user/Nachhall holen und ausführen: node --check aller Dateien, node tools/kartentest.js, node tools/eistest.js, node tools/vielfalt.js, schnelltest X H R O J C P L. Echte Ausgaben melden, auch Fehler, die aus halbfertigen Länderdateien kommen.`, { label: 'Nachbessern', phase: 'Nachbessern', schema: BER })
return { basis, hallen, urteile, fix }