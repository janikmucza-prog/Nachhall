export const meta = {
  name: 'nachhall-meldungen',
  description: 'Sechs Meldungen des Besitzers beheben: Karte mit Aufgaben, Ortsauswahl, Drehen, Dorfleute, Arenen, verdeckte Dinge',
  phases: [{ title: 'Beheben' }, { title: 'Nachspielen' }, { title: 'Nachbessern' }],
}
const S = '/tmp/claude-0/s/377240241359/scratchpad'
const KOPF = `Du arbeitest am Browserspiel Nachhall in /home/user/Nachhall. ZUERST vollständig lesen: ${S}/MELDPLAN.md (dein Auftrag), dann die Regeln am Anfang von ${S}/NEBENPLAN.md. Mehrere Bearbeiter sind gleichzeitig im selben Ordner: nur gezielte kleine Ersetzungen, nichts Fremdes zurücksetzen.
Teile lange Prüfungen in unabhängige Teile. Berichte ehrlich und genau: was geprüft ist mit Zahlen, was nicht geprüft ist.`
const BER = { type: 'object', required: ['gebaut', 'pruefungen', 'offen', 'bilder'], properties: { gebaut: { type: 'array', items: { type: 'string' } }, pruefungen: { type: 'array', items: { type: 'string' } }, offen: { type: 'array', items: { type: 'string' } }, bilder: { type: 'array', items: { type: 'string' } } } }
const MANGEL = { type: 'object', required: ['urteil', 'maengel', 'geprueft'], properties: { urteil: { type: 'string' }, geprueft: { type: 'array', items: { type: 'string' } }, maengel: { type: 'array', items: { type: 'object', required: ['schwere', 'ort', 'was', 'vorschlag'], properties: { schwere: { type: 'string', enum: ['schwer', 'mittel', 'niedrig'] }, ort: { type: 'string' }, was: { type: 'string' }, vorschlag: { type: 'string' } } } } } }
const T = [
  { k: 'A', n: 'Karte und Aufgaben', p: 'Bediene das neue Blatt mit Finger, Tasten und Steuerkreuz auf kleinem Handy hochkant und quer und am Rechner, früh im Spiel, mittendrin und am Ende. Findet man ohne Erklärung, was man tun kann? Stimmt der gezeigte Weg mit den echten Ausgängen überein, auch über Ländergrenzen und bei gesperrten Toren? Fliegt „Hinfliegen" wirklich dorthin, was dort steht? Ist etwas aus der alten Karte oder Aufgabenliste verloren gegangen?' },
  { k: 'B', n: 'Drehen, Dorfleute, Arenen', p: 'Prüfe das Drehen Bild für Bild (kurzer Druck, langer Druck, aus dem Laufen, an Wänden, auf Eis, beim Schieben, beim Rennen, auf dem Bildschirmkreuz), jede Siedlung auf ungefragte Kämpfe, jede geänderte Halle mit echten Tastendrücken vom Eingang bis zum Zeichen, auch mit einem Spielstand mitten in der Halle und einem mit schon gewonnenem Zeichen, und miss die Stärke nach.' },
  { k: 'C', n: 'Verdeckte Dinge', p: 'Miss mit einem eigenen zweiten Weg nach, ob wirklich alle Dinge, Leute und Türen zu sehen und zu erreichen sind. Spiele „Das sechzehnte Licht" von Anfang bis Ende, auch mit einem alten Spielstand, in dem zwei der drei Lichter schon gefunden sind. Prüfe, dass verschobene Dinge nicht doppelt auftauchen und nichts Altes an der alten Stelle bleibt.' },
]
const erg = await pipeline(T,
  (t) => agent(`${KOPF}
AUFGABE: Setze Abschnitt ${t.k} des MELDPLAN („${t.n}") vollständig um. Sieh dir das Ergebnis im Browser selbst an und bessere nach, bis es auf dem Niveau des Spiels ist. Ergänze in tools/schnelltest.py einen kleinen eigenen Prüfabschnitt am Ende ('M${t.k}') und ziehe die passende Doku nach.
Am Ende: node --check der geänderten Dateien, tools/kartentest.js und die Abschnitte von tools/schnelltest.py, die deine Änderung berührt. Bilder für den Besitzer (deviceScaleFactor 2) nach ${S}/bilder/meldungen/. Nenne in "bilder" zwei bis vier davon.`, { label: `${t.n}: beheben`, phase: 'Beheben', schema: BER }),
  (bau, t) => agent(`${KOPF}
Du bist unabhängiger Prüfer für Abschnitt ${t.k} („${t.n}") und änderst NICHTS am Spiel. Bericht (nicht ungeprüft glauben): ${JSON.stringify(bau)}
Arbeite in einer eigenen Kopie des Ordners unter ${S}. ${t.p} Vergleiche mit dem Wortlaut des Besitzers: Ist genau das erfüllt, was er wollte? Melde nur, was du nachgestellt oder im Quelltext eindeutig belegt hast.`, { label: `${t.n}: nachspielen`, phase: 'Nachspielen', schema: MANGEL }).then(m => ({ bau, m })),
  (r, t) => agent(`${KOPF}
AUFGABE: Behebe die Befunde zu Abschnitt ${t.k} („${t.n}"). Prüfe jeden erst selbst nach, falsche begründet liegen lassen. Bericht: ${JSON.stringify(r.bau)} Befunde: ${JSON.stringify(r.m)}
Danach die berührten Prüfungen noch einmal (Abschnitt 'M${t.k}', kartentest und was dazugehört), Doku nachziehen, Bilder neu machen. Nenne in "bilder" zwei bis vier Bilddateien für den Besitzer.`, { label: `${t.n}: nachbessern`, phase: 'Nachbessern', schema: BER }).then(n => ({ bereich: t.n, bau: r.bau, maengel: r.m, nach: n }))
)
return erg