export const meta = {
  name: 'nachhall-gemalter-rand',
  description: 'Schwarzen Rand der neuen Räume in Stufenland und Tieflicht durch gemalte Umgebung ersetzen, unabhängig ansehen, nachbessern',
  phases: [{ title: 'Malen' }, { title: 'Ansehen' }, { title: 'Nachbessern' }],
}
const S = '/tmp/claude-0/s/377240241359/scratchpad'
const BASIS = `Browserspiel Nachhall, kein Bauschritt, klassische Skripte. Arbeitskopie: ${S}/vorab (nur dort arbeiten). Lies zuerst in ${S}/BAUPLAN.md den Abschnitt "NACHTRAG RAND".
WICHTIG: Gleichzeitig bessert ein anderer Helfer im selben Ordner andere Dateien nach (05a, 08c, 08e, 08f, 08j_alte_raeume, 08j_tiefen_vorab, 06b). Diese Dateien NICHT ändern. Erlaubt sind nur die neue Datei js/08j_umgebung.js und genau eine neue Skriptzeile in index.html direkt nach js/08j_tiefen_vorab.js (mit dem Edit-Werkzeug, vorher frisch lesen). Kein commit, kein push. js/06_spiel.js, js/07_kampf.js, js/09_update.js nie ändern.
Kommentare deutsch, Stil wie in js/08j_alte_raeume.js. Hilfen: node ${S}/rand/sicht.js <wurzel> <zielordner> <id[:x,y]>... macht Bilder der echten Spielsicht (Held an der Tür oder am Feld x,y); node ${S}/schwarz.js <wurzel> misst dunkle Flächen je Karte; node ${S}/tafel.js ziel.png spalten breite hoehe bilder... klebt Übersichten. Playwright ist installiert, nichts nachinstallieren. Höchstens zwei Browser gleichzeitig, Befehle kurz halten.`
const RAEUME = `Räume mit schwarzem Rand: haus_t2 (Werkstatt für schiefe Dinge, Terrassengärten), haus_g1 (Haus der Schneeforscher, Gipfeldorf), haus_g2 (Haus mit Aussicht, Gipfeldorf), halle2 (Granitas Steilwand im Berg), haus_p (Wohnpilz, Pilzgarten), halle3 (Resas Halle mit Schallpilzen), schlaf1 (Vorzimmer von Tiefatems Schlafzimmer). Prüfe zusätzlich rueckgrat1, rueckgrat2, rueckgrat3, schlaf2, schlaf3, haus_t1 an ihren Ecken und dort, wo die Karte kleiner als der Bildschirm ist (15 x 10 Felder).`
const FUND = { type: 'object', required: ['urteil', 'maengel'], properties: { urteil: { type: 'string' }, maengel: { type: 'array', items: { type: 'object', required: ['raum', 'schwere', 'was', 'vorschlag'], properties: { raum: { type: 'string' }, schwere: { type: 'string', enum: ['hoch', 'mittel', 'niedrig'] }, was: { type: 'string' }, vorschlag: { type: 'string' } } } } } }
const BAU = { type: 'object', required: ['gebaut', 'pruefungen', 'offen'], properties: { gebaut: { type: 'array', items: { type: 'string' } }, pruefungen: { type: 'array', items: { type: 'string' } }, offen: { type: 'array', items: { type: 'string' } } } }

phase('Malen')
const bau = await agent(`${BASIS}

AUFTRAG: Der Nutzer findet den schwarzen Rand rund um die neuen Räume blöd. Ersetze ihn durch gemalte Umgebung.
${RAEUME}
So geht es: Die Raumbilder (RAUM[id].boden) sind außerhalb des Umrisses durchsichtig, das Schwarz kommt vom geleerten Bildschirm. Lege in js/08j_umgebung.js eine Tafel UMGEBUNG = { id: { malen(k, breite, hoehe, ox, oy) } } an und umhülle zeichneKarte: Vor dem alten Aufruf wird das zwischengespeicherte Umgebungsbild gezeichnet. Es reicht so weit über die Karte hinaus, dass die Kamera nie etwas Leeres zeigt, auch bei Räumen, die kleiner als der Bildschirm sind. Malwerkzeug: window.AR_PRUEFUNG.MALZEUG. Wo ein Raum sein Dunkel selbst deckend malt (halle2, halle3 prüfen), das im Umgebungsbild oder als Zeichnung darüber nur außerhalb des Umrisses lösen, ohne die fremde Datei zu ändern. Der weiche Übergang am Rand muss sauber aussehen: kein dunkler Saum, kein Kasten, keine Kante am Kartenrand. Lichtstimmung des Raums muss dazu passen.
Jede Umgebung ist anders und erzählt, wo der Raum steht, von schräg oben gesehen wie das übrige Spiel, weich und rund: zum Beispiel schiefe Teeterrassen und Dach um die Werkstatt, verschneites Dach und Schneefeld mit Tannen um die Schneeforscher, Felsgrat mit Schnee und Wolkenfetzen unter dem Haus mit Aussicht, geschichteter Fels mit Schneeadern um die Steilwand, dichter leuchtender Pilzgarten um den Wohnpilz, eine tiefe Höhle mit Pilzhüten, Fäden und Leuchtpunkten um Resas Schallpilze, Falten der riesigen Bettdecke oder Dielen und Staubflocken um das Schlafzimmer. Eigene bessere Einfälle sind willkommen. Ruhiger, etwas dunkler oder blasser als der Raum, keine Dinge, die begehbar oder ansprechbar wirken. Kein Raum selbst wird verändert, Grundrisse und Ereignisse bleiben.
Ladezeit: das Malen je Umgebung unter 120 ms, danach nur ein drawImage je Bild. Zwischenspeicher begrenzen (nur die letzten zwei Räume halten), damit das iPad keinen Speicher verliert.
Sieh dir jedes Ergebnis in der Spielsicht an mehreren Stellen an (Tür, Ecken, Mitte) und bessere nach, bis es wirklich gut aussieht. Prüfe: node --check, node tools/kartentest.js, python3 tools/schnelltest.py H (python: ${S}/venv/bin/python3, falls python3 kein Playwright hat), keine Seitenfehler. Lege Spielbilder nach ${S}/rand/fertig/<id>.png (je eines, aussagekräftige Stelle).`, { label: 'Umgebungen malen', phase: 'Malen', schema: BAU })

phase('Ansehen')
const sicht = await agent(`${BASIS}

Du hast nichts davon gebaut und änderst nichts. Ein Helfer hat den schwarzen Rand der neuen Räume durch gemalte Umgebung ersetzt (js/08j_umgebung.js). ${RAEUME}
Mach selbst Bilder der Spielsicht an Tür, Ecken und Mitte jedes Raums und sieh sie kritisch an, wie ein Spieler auf dem iPad: Ist irgendwo noch leeres Schwarz, ein Kasten, eine harte Kante, ein dunkler Saum? Erkennt man sofort, wo man laufen kann? Passt die Umgebung zu Raum und Ort, ist sie weich und schön, sehen zwei gleich aus? Wirkt etwas überladen? Prüfe auch: Umgebung bleibt nach Betreten und Verlassen richtig, Menü und Gespräch darüber sind lesbar, Rasthäuser und alte Räume sehen aus wie vorher, Zeit des ersten Bildes je Raum. Nur echte Mängel melden.`, { label: 'Rand ansehen', phase: 'Ansehen', schema: FUND })

phase('Nachbessern')
const M = (sicht && sicht.maengel) || []
let fix = null
if (M.length) fix = await agent(`${BASIS}

Behebe diese Mängel an den gemalten Umgebungen in js/08j_umgebung.js, sieh dir jedes Ergebnis in der Spielsicht an und erneuere die Bilder in ${S}/rand/fertig. Wenn ein Mangel nicht stimmt, sag warum. Danach node --check, node tools/kartentest.js und schnelltest H.
${JSON.stringify(M, null, 1)}`, { label: 'Rand nachbessern', phase: 'Nachbessern', schema: BAU })
return { bau, sicht, fix }