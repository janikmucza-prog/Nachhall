export const meta = {
  name: 'nachhall-nebenbei',
  description: 'Angeln in allen Ländern, Beete mit Kochen und Revanchen bauen, unabhängig durchspielen, nachbessern und zusammen prüfen',
  phases: [{ title: 'Bauen' }, { title: 'Durchspielen' }, { title: 'Nachbessern' }, { title: 'Zusammen prüfen' }],
}
const S = '/tmp/claude-0/s/377240241359/scratchpad'
const KOPF = `Du arbeitest am Browserspiel Nachhall in /home/user/Nachhall. ZUERST vollständig lesen: ${S}/NEBENPLAN.md (Vertrag mit allen Regeln). Drei Bereiche entstehen gleichzeitig im selben Ordner: Angeln, Beete, Revanchen. Halte dich an deine eigene Datei und ändere Gemeinsames nur mit kleinen gezielten Ersetzungen.
Berichte ehrlich und genau: was geprüft ist mit Zahlen, was nicht geprüft ist.`
const BER = { type: 'object', required: ['gebaut', 'pruefungen', 'offen', 'bilder'], properties: { gebaut: { type: 'array', items: { type: 'string' } }, pruefungen: { type: 'array', items: { type: 'string' } }, offen: { type: 'array', items: { type: 'string' } }, bilder: { type: 'array', items: { type: 'string' } } } }
const MANGEL = { type: 'object', required: ['urteil', 'maengel', 'geprueft'], properties: { urteil: { type: 'string' }, geprueft: { type: 'array', items: { type: 'string' } }, maengel: { type: 'array', items: { type: 'object', required: ['schwere', 'ort', 'was', 'vorschlag'], properties: { schwere: { type: 'string', enum: ['schwer', 'mittel', 'niedrig'] }, ort: { type: 'string' }, was: { type: 'string' }, vorschlag: { type: 'string' } } } } } }
const B = [
  { k: 'Angeln', d: 'js/08l_angeln.js', t: 'AN', n: 1, p: 'Prüfe besonders: jedes Wasser jeder Außenkarte (kein Rätselwasser, kein Tor, keine vorhandene Tat wird überdeckt), das Drillspiel mit Finger, Tasten und Kreuz, ob es Spaß macht und fair ist, Fangtabellen gegen die Level der Länder, das Fangbuch und die Belohnungen.' },
  { k: 'Beete und Kochen', d: 'js/08l_beete.js', t: 'BE', n: 2, p: 'Prüfe besonders: Beete passen ins Bild jedes Ortes, versperren nichts und kein alter Spielstand steckt darin fest, Wachstum über Speichern und Laden und sehr lange Pausen, jede Sorte und jedes Gericht im Menü und im Kampf, Beutel mit neuem Fach auf dem Handy, Geld-Gleichgewicht.' },
  { k: 'Revanchen', d: 'js/08l_revanche.js', t: 'RE', n: 3, p: 'Prüfe besonders: alle neun Hüter und vier Meister mit allen drei Stufen, dass alte Gespräche, Aufgaben, Zeichen und der Rat unberührt sind, Trainerauswahl je Tag, Niederlage, Speichern dazwischen, gemessene Siegquoten.' },
]
const erg = await pipeline(B,
  (b) => agent(`${KOPF}
AUFGABE: Baue Abschnitt ${b.n} des Plans, „${b.k}", vollständig und mit Liebe zum Einzelnen in ${b.d}. Schreibe den Prüfabschnitt '${b.t}' in tools/schnelltest.py und deinen Abschnitt in docs/nebenbei.md. Sieh dir deine Bilder im Browser selbst an (Handy hochkant, Handy quer, Rechner; Tag und Nacht) und bessere nach, bis sie auf dem Niveau des Spiels sind.
Am Ende: node --check, tools/kartentest.js, tools/vielfalt.js, tools/schnelltest.py ${b.t} und die Abschnitte, die du berührst (mindestens H, T, X und bei geänderten Karten R). Spiele deinen Bereich von einem frischen Spielstand und von einem Stand am Ende des Spiels aus. Nenne in "bilder" die wichtigsten Bilddateien.`, { label: `${b.k}: bauen`, phase: 'Bauen', schema: BER }),
  (bau, b) => agent(`${KOPF}
Du bist unabhängiger Prüfer für „${b.k}" und änderst NICHTS am Spiel. Bericht des Erbauers (nicht ungeprüft glauben): ${JSON.stringify(bau)}
Arbeite in einer eigenen Kopie des Ordners unter ${S}. Spiele es wie jemand, der es zum ersten Mal sieht: früh im Spiel, mittendrin und nach dem Ende. ${b.p} Beurteile auch, ob man ohne Erklärung versteht, was zu tun ist, ob es nach zehn Malen noch Freude macht oder nervt, ob Texte zur Welt passen (mit dem Bestand vergleichen, Doppeltes suchen) und ob die Bilder auf dem Niveau des Spiels sind. Melde nur, was du nachgestellt oder im Quelltext eindeutig belegt hast.`, { label: `${b.k}: durchspielen`, phase: 'Durchspielen', schema: MANGEL }).then(m => ({ bau, m })),
  (r, b) => agent(`${KOPF}
AUFGABE: Behebe die Befunde zu „${b.k}" in ${b.d}. Prüfe jeden erst selbst nach, falsche begründet liegen lassen. Bericht des Erbauers: ${JSON.stringify(r.bau)} Befunde: ${JSON.stringify(r.m)}
Danach wieder die Prüfungen aus dem Bau (Abschnitt '${b.t}', kartentest, vielfalt, berührte Abschnitte), Doku nachziehen und die Bilder neu machen. Nenne in "bilder" zwei bis vier Bilddateien, die dem Besitzer das Neue am besten zeigen.`, { label: `${b.k}: nachbessern`, phase: 'Nachbessern', schema: BER }).then(n => ({ bereich: b.k, bau: r.bau, maengel: r.m, nach: n }))
)
phase('Zusammen prüfen')
const ende = await agent(`${KOPF}
Alle drei Bereiche sind gebaut und nachgebessert. Berichte: ${JSON.stringify(erg.filter(Boolean).map(e => ({ bereich: e.bereich, nach: e.nach })))}
AUFGABE: Prüfe und glätte das Zusammenspiel. Fische als Zutaten, Saat aus dem Wasser, gekochte Sachen in einer Revanche, Beutel mit allen neuen Dingen auf dem kleinen Handy, Menü und Tagebuch nicht überladen, gleiche Wörter für gleiche Dinge, Geldfluss insgesamt, keine doppelten Pointen untereinander und mit dem Bestand. Alte Spielstände aus Fassung 21 und 22 (Werkzeuge: ${S}/ende/altstand.js, ${S}/altstand20.js; Fassung 21 liegt in ${S}/ende/alt, Fassung 22 in ${S}/pruef_voll). Alte Außenkarten: außer den ergänzten Beeten und Dingen kein Bildpunkt anders als in Fassung 22. Startzeit und Ladezeiten (${S}/ende/start.js, laden.js) nicht spürbar schlechter. Fehler behebst du selbst mit kleinen Änderungen.
Danach kartentest, vielfalt, eistest, lerntest und schnelltest mit ALLEN Abschnitten A bis X, AN, BE, RE in unabhängigen Teilen (höchstens drei Browser zugleich), dazu tools/fingertest.py und tools/updatetest.py. README ergänzen.`, { label: 'Zusammenspiel prüfen', phase: 'Zusammen prüfen', schema: BER })
return { erg, ende }