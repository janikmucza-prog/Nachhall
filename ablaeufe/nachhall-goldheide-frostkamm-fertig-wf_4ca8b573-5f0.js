export const meta = {
  name: 'nachhall-goldheide-frostkamm-fertig',
  description: 'Goldheide und Frostkamm außerhalb der Orte fertig bauen, unabhängig durchspielen und nachbessern',
  phases: [{ title: 'Fertig bauen' }, { title: 'Durchspielen' }, { title: 'Nachbessern' }],
}
const S = '/tmp/claude-0/s/377240241359/scratchpad', R = '/home/user/Nachhall'
const L = [
  { x: 'heide', n: 'Goldheide', stadt: 'grosswinden', dorf: 'strohweiler', lv: '9 bis 17', orte: 'lerchenweg, mohnfelder, windallee, alterkanal, scheuchenfeld, muehle1 bis muehle4, geheim ernteglueck', extra: 'windallee hat nur 27 Felder hohes Gras. Schwarz am Rand zeigen muehle1 (32 %), muehle2 (30 %), muehle3 (50 %).' },
  { x: 'frost', n: 'Frostkamm', stadt: 'hohenfrost', dorf: 'daunendorf', lv: '23 bis 31', orte: 'schneepass, eisspiegel, tannengrund, lawinenhang, gletschertor, gletscher1 bis gletscher4, geheim nordlicht', extra: `Schwarz am Rand zeigen gletscher2 (30 %), gletscher3 (24 %), gletscher4 (27 %), nordlicht (53 %). ACHTUNG doppelter Einfall: Im Tieflicht gibt es jetzt den Zwillingsschacht (${S}/vorab/js/05e_wege_tief_kueste.js und 08k_wege_tief_kueste.js), in dem das eigene Spiegelbild mitläuft und beide ein freies Feld brauchen. Im Gletscher läuft ebenfalls ein Spiegelbild. Vergleiche beide im Bild und im Ablauf und gib dem Gletscher eine deutlich andere Regel und ein anderes Bild, die zum Eis und zur Landesgeschichte passen, ohne das übrige Rätsel umzuwerfen.` },
]
const BASIS = l => `Deutsches Browser-Rollenspiel Nachhall, klassische Skripte, kein Build. Arbeitsordner: ${R}. Kein commit, kein push. Lies zuerst ${S}/BAUPLAN.md (spätere Abschnitte gehen früheren vor, besonders NACHTRAG GRAS, NACHTRAG RAND, TESTTEMPO) und ${S}/berichte/spielregeln.md.
Land: ${l.n}, außerhalb von Stadt und Dorf. Karten: ${l.orte}. Deine Dateien: js/05e_${l.x}.js, js/08i_${l.x}.js. Andere Helfer arbeiten gleichzeitig an js/08h_stil_*.js und am anderen Land: diese Dateien nicht anfassen. js/05g_${l.x}.js enthält kleine Platzhalter für ${l.stadt} und ${l.dorf}, die später ersetzt werden, nur Tore dort anpassen, wenn nötig. js/06_spiel.js, js/07_kampf.js, js/09_update.js nie ändern. Fremde Fehler melden, nicht reparieren.
Technik für gemalte Umgebung: ${S}/vorab/js/08j_umgebung.js und 08j_umgebung_alt.js (UMGEBUNG[id], MALZEUG.UMFELD). Die Datei gibt es in ${R} noch nicht. Schreib deine Umgebungen so in js/08i_${l.x}.js, dass sie sich in UMGEBUNG eintragen, wenn es die Tafel gibt (if (typeof UMGEBUNG ...)), und prüfe sie in einer eigenen Kopie des Spiels unter ${S}/probe_${l.x}/, in die du die zwei Dateien samt Skriptzeilen legst.
Hilfen: ${S}/schneller.js beschleunigt Spielproben (Kopf lesen), node ${S}/kbild.js <wurzel> <ordner> <id...> ganze Karten, node ${S}/rand/sicht.js <wurzel> <ordner> <id:x,y>... Spielsicht, node ${S}/schwarz.js <wurzel>, ${S}/gras2.js, node ${S}/tafel.js ziel.png spalten breite hoehe bilder... Python mit Playwright: ${S}/venv/bin/python3. Höchstens zwei Browser gleichzeitig, jeder Befehl unter etwa einer Minute, Unabhängiges nebeneinander. Nur Programme beenden, die du selbst gestartet hast.
Maßstab für Güte: die acht neuesten Routen (${S}/altwege/ganz.png, t_a.png, t_b.png) und die alten Orte (${S}/alt15). Texte trocken, warm, konkret, mit Pointe, ohne Gedankenstriche und Füllsätze. Keine Mechanik, die es schon gibt.`
const FUND = { type: 'object', required: ['urteil', 'maengel'], properties: { urteil: { type: 'string' }, maengel: { type: 'array', items: { type: 'object', required: ['ort', 'schwere', 'was', 'vorschlag'], properties: { ort: { type: 'string' }, schwere: { type: 'string', enum: ['hoch', 'mittel', 'niedrig'] }, was: { type: 'string' }, vorschlag: { type: 'string' } } } } } }
const BAU = { type: 'object', required: ['gebaut', 'gras', 'tore', 'pruefungen', 'offen'], properties: { gebaut: { type: 'array', items: { type: 'string' } }, gras: { type: 'array', items: { type: 'string' } }, tore: { type: 'array', items: { type: 'string' } }, pruefungen: { type: 'array', items: { type: 'string' } }, offen: { type: 'array', items: { type: 'string' } } } }
const PRUEF = `Prüfungen: node --check, node tools/kartentest.js, node tools/vielfalt.js, tools/schnelltest.py X, R, F und Q einzeln (Abschnitte, die nur wegen noch fehlender Hallenanmeldung oder fremder Aufgaben scheitern, genau benennen, nichts abschwächen).`
return await pipeline(L,
  l => agent(`${BASIS(l)}

AUFTRAG: Das Land wurde von einem früheren Helfer weitgehend gebaut, der vor dem Abschluss unterbrochen wurde. Bring es zu Ende.
1. Vergleiche Karte für Karte mit dem Bauplan und stelle fest, was fehlt oder nur angefangen ist (Mechanik, Leute, Kämpfe, Funde, Aufgaben, Landesgeschichte, Weltkarte, Wächterwesen, Kartenfetzen, geheimer Ort). Baue es fertig.
2. Jede Route draußen hat mindestens 60 Felder hohes Gras in mehreren umgehbaren Flecken, in einem Aussehen, das zum Land gehört, mit 5 bis 8 Arten, einer seltenen, einer nächtlichen. ${l.extra}
3. Kein leeres Schwarz: alle Räume und Routen bekommen eine gemalte Umgebung, jede anders, ruhiger als der Raum.
4. Sieh jede Karte ganz und in vier Spielsichten an. Leere Stellen dichter machen, ohne Überladung. Level ${l.lv}.
5. Kein Festsitzen, auch nach Speichern und Laden und nach einseitigen Sprüngen.
Bilder nach ${S}/bilder/${l.x}/fertig/<id>.png und je eine Spielsicht <id>_a.png, dazu uebersicht.png.
${PRUEF}`, { label: `${l.n} fertig bauen`, phase: 'Fertig bauen', schema: BAU }),
  (bau, l) => agent(`${BASIS(l)}

Du hast nichts davon gebaut und änderst nichts am Spiel. Bericht des Erbauers: ${JSON.stringify(bau).slice(0, 7000)}
Spiele das Land mit Tasten durch, vom Eingang bis zum Wächterwesen und zurück: jede Mechanik in allen Zuständen, jedes Gespräch, jeder Kampf, Fund und geheime Ort, jede Aufgabe bis zum Ende, Speichern und Laden an heiklen Stellen, Niederlage, Rückweg. Versuche dich festzusetzen und Sperren zu umgehen. Sieh jede Karte ganz und in Spielsichten an: schön, dicht, lesbar, kein Schwarz, keine doppelte Form oder Idee gegenüber alten Orten und den acht neuen Routen? Genug Gras, faire Stärken? Lies alle Texte Wort für Wort auf Niveau, Fehler und Widersprüche zur Geschichte. Nur echte Mängel melden. Bilder nach ${S}/pruef4/${l.x}.`, { label: `${l.n} durchspielen`, phase: 'Durchspielen', schema: FUND }).then(sicht => ({ land: l.x, bau, sicht })),
  (v, l) => (v.sicht && v.sicht.maengel.length) ? agent(`${BASIS(l)}

Das Land ist gebaut und wurde unabhängig durchgespielt. Behebe diese Mängel, spiele die Stellen nach und erneuere die Bilder in ${S}/bilder/${l.x}/fertig. Wenn ein Mangel nicht stimmt, sag warum.
${JSON.stringify(v.sicht.maengel, null, 1)}
${PRUEF}`, { label: `${l.n} nachbessern`, phase: 'Nachbessern', schema: BAU }).then(fix => ({ ...v, fix })) : v
)
