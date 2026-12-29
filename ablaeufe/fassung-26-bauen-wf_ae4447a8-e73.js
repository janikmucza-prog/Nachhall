export const meta = {
  name: 'fassung-26-bauen',
  description: 'Eier, kleine Vorstufen, Grabung und Schonung bauen, jeweils frisch durchspielen und nachbessern',
  phases: [{ title: 'Bauen' }, { title: 'Durchspielen' }],
}
const S = '/tmp/claude-0/s/377240241359/scratchpad'
const TEILE = [
  { id: 'eier', teil: 'A (Eier)', kz: 'EI', dateien: 'js/08o_eier.js, js/05k_nesthof.js, kleine Stellen in js/06b_menue.js', extra: 'Teil K (kleine Vorstufen) baut gleichzeitig jemand anderes: frage die Tabelle KUEKEN nur ab, wenn sie da ist, und teste mit einer selbst gesetzten Probetabelle.' },
  { id: 'kueken', teil: 'K (Kleine Vorstufen)', kz: 'KU', dateien: 'js/04b_kueken.js (wird direkt nach js/04_daten_kampf.js geladen; muss ein Bild erst später dazu, umhülle es dort, wo es geladen wird, oder trage eine zweite eigene Datei js/06e_kueken_bild.js in index.html ein), tools/liste.js und docs/kreaturen_liste.md', extra: 'Dein Schwerpunkt ist die Zeichnung. Schau dir viele vorhandene Kreaturen vergrößert an, bevor du anfängst. Teil A (Eier) baut gleichzeitig jemand anderes, du lieferst KUEKEN.' },
  { id: 'graben', teil: 'G (Grabung)', kz: 'GR', dateien: 'js/08o_graben.js', extra: '' },
  { id: 'schonung', teil: 'C (Schonung)', kz: 'SG', dateien: 'js/05k_schonung.js, js/08o_schonung.js', extra: 'Drei große Karten brauchen echte Gestaltung: sieh dir vorher Bilder von terrassen, nebeltreppe, wendelstein und zungengrat an und danach deine eigenen Karten als Ganzes und im Spielausschnitt.' },
]
const BERICHT = { type: 'object', required: ['fertig', 'fehlt', 'fremdeDateien', 'tests', 'messwerte', 'bilder', 'hinweiseFuerZusammenbau'], properties: {
  fertig: { type: 'string', description: 'Was gebaut ist, knapp, mit Namen der Figuren, Orte, Dinge' },
  fehlt: { type: 'array', items: { type: 'string' }, description: 'Was vom Plan fehlt oder bewusst anders ist, mit Grund' },
  fremdeDateien: { type: 'array', items: { type: 'string' }, description: 'Jede geänderte vorhandene Datei mit Stelle und Grund' },
  tests: { type: 'array', items: { type: 'string' }, description: 'Ausgeführte Prüfungen mit ehrlichem Ergebnis' },
  messwerte: { type: 'array', items: { type: 'string' } },
  bilder: { type: 'array', items: { type: 'string' }, description: 'Volle Pfade' },
  hinweiseFuerZusammenbau: { type: 'array', items: { type: 'string' } } } }
const PRUEF = { type: 'object', required: ['maengel', 'offen', 'tests', 'urteil', 'bilder'], properties: {
  maengel: { type: 'array', items: { type: 'object', required: ['was', 'schwere', 'behoben', 'beleg'], properties: { was: { type: 'string' }, schwere: { type: 'string', enum: ['schwer', 'mittel', 'klein'] }, behoben: { type: 'boolean' }, beleg: { type: 'string' } } } },
  offen: { type: 'array', items: { type: 'string' } }, tests: { type: 'array', items: { type: 'string' } }, urteil: { type: 'string' }, bilder: { type: 'array', items: { type: 'string' } } } }
const kopf = (t) => `Du arbeitest am Browserspiel Nachhall (eigenes Sammelrollenspiel, deutsch, ohne Bauschritt). Dein Ordner ist ${S}/w26/${t.id} (eigene vollständige Kopie, nur hier schreiben, nie in /home/user/Nachhall). Zwischendateien nach ${S}/w26/${t.id}_tmp.
Lies zuerst vollständig ${S}/EIPLAN.md. Es gilt mit allen Regeln des Besitzers. Dein Teil ist ${t.teil}, Prüfkürzel ${t.kz}. Deine Dateien: ${t.dateien}. ${t.extra}
Beim Testen NH=${S}/w26/${t.id} für w.py setzen, die Prüfprogramme aus deiner Kopie starten. Auf der Maschine (4 Kerne) arbeiten vier Leute gleichzeitig: höchstens ein Browser zur Zeit, nichts endlos laufen lassen, Programme mit timeout starten. Keine Tests abschwächen oder überspringen, ehrlich berichten. Kein git commit, push, checkout, stash.`
phase('Bauen')
const erg = await pipeline(TEILE,
  t => agent(`${kopf(t)}

AUFTRAG: Baue deinen Teil vollständig, spielbar und schön. Lies erst den Bestand, an den du andockst, und die Vorbilder (js/08l_angeln.js, js/08l_beete.js). Schreib dir einen kurzen Bauplan nach ${S}/w26/${t.id}_tmp/plan.md, dann bau. Spiele deinen Teil mit echten Tasten und mit Fingertipps durch, von einem neuen und von einem weit fortgeschrittenen Spielstand aus, sieh dir viele Bilder an (Hochformat Handy, Querformat, Rechner) und bessere nach. Schreibe den Prüfabschnitt ${t.kz}, die Doku und lass am Ende laufen: node --check über deine Dateien, node tools/kartentest.js, python3 tools/schnelltest.py ${t.kz}, dazu die Abschnitte, die dein Teil berühren kann. Lege vier bis acht schöne Bilder für den Besitzer nach ${S}/bilder/f26/ (Name beginnt mit ${t.id}_). Dein Schlussbericht geht an den Zusammenbauer.`, { label: `bauen:${t.id}`, phase: 'Bauen', schema: BERICHT }),
  (b, t) => b ? agent(`${kopf(t)}

Jemand anderes hat diesen Teil gerade gebaut. Sein Bericht: ${JSON.stringify(b)}
AUFTRAG: Du bist der frische Blick. Spiele den Teil wie ein neugieriger Spieler auf dem Handy, der nichts erklärt bekommt, und wie einer, der alles kaputt machen will. Prüfe gegen den Plan, vor allem alles, was dort „versprochen" heißt. Suche: Sackgassen und Festhängen, Speichern und Laden mittendrin, alte Spielstände ohne die neuen Felder, volles Team und volle Körbe, letzte kampffähige Kreatur, Karten verlassen im falschen Moment, Tag und Nacht, Ritt und Begleiter, doppelte Namen, Texte über den Rand, Gedankenstriche, Witze, die es schon gibt, unklare Bedienung, hässliche oder leere Stellen im Bild, Verdecktes, Langeweile, Unfaires, Geldpresse, Einbußen beim Laden. Miss Schwierigkeit und Dauer mit einem gemütlichen Testspieler nach. Belege jeden Mangel (Ablauf oder Bild) und BEHEBE ihn dann selbst in dieser Kopie, auch gestalterisch. Danach alle Prüfungen des Teils noch einmal, dazu schnelltest.py-Abschnitte E F G I N P und bei neuen Karten X R MA MC sowie sichttest.py für die neuen und geänderten Karten (in unabhängigen Stücken). Erneuere die Bilder für den Besitzer, wenn sich das Aussehen geändert hat.`, { label: `pruefen:${t.id}`, phase: 'Durchspielen', schema: PRUEF }).then(p => ({ teil: t.id, bau: b, pruef: p })) : { teil: t.id, bau: null })
return erg