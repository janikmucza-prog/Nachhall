export const meta = {
  name: 'nachhall-drei-staedte-dichter',
  description: 'Großwinden, Tausendtor und Hammerglut nach dem Muster Hohenfrost zu dichten Städten mit Wahrzeichen ausbauen, unabhängig ansehen, nachbessern',
  phases: [{ title: 'Bauen' }, { title: 'Ansehen' }, { title: 'Nachbessern' }],
}
const S = '/tmp/claude-0/s/377240241359/scratchpad', R = '/home/user/Nachhall'
const STAEDTE = {
  grosswinden: { name: 'Großwinden', stil: 'heide', welt: `Mühlenstadt der Goldheide, warm, Korn, Reet und Wasser. Füllhäuser: niedrige und mittlere Häuserzeilen mit bauchigen Reethauben, die ineinander übergehen, krummes Fachwerk, Backstuben mit Vordach, Speicher mit Lastkran über dem Mühlbach, Stege und kleine Wasserräder zwischen den Häusern, begrünte Durchgänge, Hinterhöfe mit Bienenkörben und Wäsche. Straßen: runde Feldsteine und Backsteinmuster in Ringen um den Markt. WAHRZEICHEN: die große Windmühle mit dem bunten Rad oben in der Stadt wird zur Riesenmühle ausgebaut oder eine neue Riesenmühle kommt an den Markt, mit langsam drehenden Flügeln, deren Schatten über den Platz wandern darf. Hier ist später der Rat der Hüter: ein würdiges Rathaus muss gut zu finden sein, falls noch keines da ist.` },
  tausendtor: { name: 'Tausendtor', stil: 'sand', welt: `Lehmstadt mit Mauer im Flimmersand, die Stadt, die jetzt schon am dichtesten ist. Füllhäuser: ineinander gewachsene, gestapelte Lehmwürfel mit runden Ecken, Dachterrassen mit Teppichen und Kübeln, Stoffsegel über engen Basargassen, Treppen, Balkone, viele verschiedene Tore und Bögen, durch die man wirklich hindurchläuft (der Name ist Programm), schattige Innenhöfe mit Brunnen. Straßen: Mosaik- und Lehmpflaster, im Basar überdacht. WAHRZEICHEN: die große Sanduhr in der Oase wird zum riesigen Sanduhrturm mit rieselndem Sand, der über alle Dächer ragt.` },
  hammerglut: { name: 'Hammerglut', stil: 'asche', welt: `Schmiedestadt auf erkalteter Lava. ACHTUNG: Der Nutzer fand genau diese Stadt überladen. Sie soll dichter, aber RUHIGER werden: Füllhäuser sehr schlicht aus dunklem Basalt und Schiefer mit runden Dächern, wenigen warmen Fenstern, höchstens zwei Farbtönen, kein Rohrgewirr, keine zusätzlichen Kupferteile. Lava bleibt auf den einen Strom begrenzt. Klare breite Schmiedegasse, ruhige Höfe, Kettenbrücken, Kanäle mit Geländer. Straßen: glatte dunkle Platten mit hellerer Kante, Laufwege sofort lesbar. WAHRZEICHEN: die große Esse mit Hammerwerk, ein mächtiger runder Schmelzturm, dessen Hammer langsam schlägt und kurz Funken gibt, sonst ruhig glimmt.` },
}
const BASIS = (id) => { const s = STAEDTE[id]; return `Browserspiel Nachhall, kein Bauschritt, klassische Skripte. Arbeitsordner: ${R}. Kein commit, kein push. js/06_spiel.js, js/07_kampf.js, js/09_update.js nie ändern. Kommentare deutsch. Playwright ist installiert (Python: ${S}/venv/bin/python3), nichts nachinstallieren. Höchstens zwei Browser gleichzeitig, jeder Befehl unter etwa einer Minute, Unabhängiges nebeneinander starten. Nur Programme beenden, die du selbst gestartet hast. Bilder kleben: node ${S}/tafel.js ziel.png spalten breite hoehe bilder...
Stadt: ${s.name}. Deine Dateien: ${R}/js/08h_stil_${s.stil}.js, ${S}/entwurf/${id}.js und dein Werkstattordner ${S}/${id}_stadt/. Andere Städte und Dateien nicht anfassen, daran arbeiten andere Helfer zur selben Zeit.
Lies in ${S}/BAUPLAN.md "NACHTRAG STÄDTE", die Stadtregeln (Zeilen um 48 bis 73) und "URTEIL DES BESITZERS".
MUSTER, das dem Nutzer sehr gefällt: Hohenfrost. Sieh dir ${S}/stadt/karten.png (vorher und jetzt), ${S}/stadt/vn.png und ${S}/stadt/neu.png an, den Aufbau in ${S}/hf_stadt/ (bau.js Grundriss, neu_*.js Bausteine, mass.js misst Bauten je Spielausschnitt, zeit.js Ladezeit, gang.js Wege) und den Stil in ${R}/js/08h_stil_frost.js. Übernimm die Bauweise und die Tempo-Kniffe (Häuser erst malen, wenn sie in Sicht kommen, Stück für Stück, Boden nur einmal), nicht das Aussehen: ${s.name} muss auf den ersten Blick anders wirken.
CHARAKTER: ${s.welt}
Der Nutzer mag die vorhandenen Häuser und den weichen, runden Stil. Nichts wird zurückgebaut. Das Dorf und die Wege des Landes bleiben Punkt für Punkt gleich.` }
const FUND = { type: 'object', required: ['urteil', 'maengel'], properties: { urteil: { type: 'string' }, maengel: { type: 'array', items: { type: 'object', required: ['ort', 'schwere', 'was', 'vorschlag'], properties: { ort: { type: 'string' }, schwere: { type: 'string', enum: ['hoch', 'mittel', 'niedrig'] }, was: { type: 'string' }, vorschlag: { type: 'string' } } } } } }
const BAU = { type: 'object', required: ['gebaut', 'pruefungen', 'offen'], properties: { gebaut: { type: 'array', items: { type: 'string' } }, pruefungen: { type: 'array', items: { type: 'string' } }, offen: { type: 'array', items: { type: 'string' } } } }
const kette = async (id) => {
  const n = STAEDTE[id].name, b = BASIS(id)
  const bau = await agent(`${b}

AUFTRAG: Baue ${n} zu einer richtigen, dichten Stadt aus.
0. Zuerst sichern: ${S}/entwurf/${id}_alt.js und ${S}/entwurf/stil_${STAEDTE[id].stil}_alt.js, dazu Bilder des alten Stands (ganze Karte und acht Spielsichten) nach ${S}/stadt/alt/.
1. Alle vorhandenen besonderen Häuser bleiben mit Tür und Form auf ihren Feldern. Lücken füllen schlichtere Häuser im Stil der Stadt, Wand an Wand, verschieden breit, hoch und geformt, keins gleicht einem anderen. Sie treten hinter die besonderen zurück.
2. Klare Straßen (Hauptstraße 2 bis 3 Felder, Gassen 1 bis 2) mit eigenem Pflaster und Kanten, Durchgänge, Innenhöfe, ein großer umbauter Platz.
3. Genau ein Wahrzeichen, knapp doppelt so hoch wie das nächsthöhere Haus, höchstens 11 Felder, am Platz. Es darf keine Hauptstraße und keine Tür verdecken.
4. Maß mit eigenem mass.js über alle erreichbaren Felder: im Schnitt mindestens 4 Bauten je Spielausschnitt (15 x 10), mindestens zwei in 90 % der Felder. Hammerglut: 3,5 und 85 % genügen, Ruhe geht vor.
5. Lebendig durch Bewegung (Rauch, Fahnen, Wasser, Tiere), noch keine Leute setzen. Nichts flimmert, Laufwege sind sofort zu erkennen.
6. Kein Feld, von dem man nicht mehr wegkommt, auch nicht nach einseitigen Sprüngen. Alle Türen und Tore zu Fuß erreichbar. Nachtlichter nur dort, wo das Fenster wirklich zu sehen ist.
7. Karte höchstens 56 x 46. Erstes Bild unter 1,2 s an vier Stellen, Lauf ohne Hänger über etwa 60 ms.
Prüfe node --check, node tools/kartentest.js (Zahl der Karten bleibt gleich) und dass Dorf und Wege des Landes bildgleich sind. Sieh dir mindestens 30 Ausschnitte bei Tag und Nacht an und bessere nach, bis es so gut ist wie Hohenfrost. Bilder nach ${S}/stadt/: ${id}.png (ganze Karte), dazu ${id}_1.png bis ${id}_8.png an den Stellen der alten Bilder und ${id}_wahrzeichen.png, ${id}_gasse.png, ${id}_hof.png, ${id}_nacht.png.`, { label: `${n} bauen`, phase: 'Bauen', schema: BAU })
  const sicht = await agent(`${b}

Du hast das nicht gebaut und änderst nichts. ${n} wurde nach dem Muster Hohenfrost dichter gebaut (Karte ${S}/entwurf/${id}.js, alt ${S}/entwurf/${id}_alt.js, Bilder ${S}/stadt/${id}*.png und ${S}/stadt/alt/). Sieh kritisch hin wie ein Spieler auf dem iPad, mache mindestens fünfzehn eigene Spielsichten an zufälligen Stellen bei Tag und Nacht und laufe die Stadt mit der echten Laufmechanik ab. Wirkt es wie eine Stadt und ganz anders als Hohenfrost? Ein eindeutiges Wahrzeichen, das nichts Wichtiges verdeckt? Alle alten Häuser da? Zwei gleiche Häuser? Etwas überladen, eckig, abgeschnitten, falsch überlappt, im Weg? Fallen, von denen man nicht wegkommt? Türen erreichbar? Laufwege lesbar? Lichter durch Dinge hindurch? Ladezeit und Hänger? Dorf und Wege bildgleich? Nur echte Mängel melden. Eigene Bilder nach ${S}/pruef2/${id}.`, { label: `${n} ansehen`, phase: 'Ansehen', schema: FUND })
  const M = (sicht && sicht.maengel) || []
  const fix = M.length ? await agent(`${b}

${n} ist dichter gebaut. Behebe diese Mängel, sieh dir jedes Ergebnis in der Spielsicht an, erneuere die Bilder in ${S}/stadt und wiederhole Maß, Wegeprüfung, Ladezeit, node --check, node tools/kartentest.js und den Bildvergleich von Dorf und Wegen. Wenn ein Mangel nicht stimmt, sag warum.
${JSON.stringify(M, null, 1)}`, { label: `${n} nachbessern`, phase: 'Nachbessern', schema: BAU }) : null
  return { id, bau, sicht, fix }
}
// zwei Städte nebeneinander, Hammerglut folgt auf die erste fertige Kette, damit der Rechner für Zeitmessungen frei genug bleibt
const [a, b] = await parallel([() => kette('grosswinden'), async () => { const t = await kette('tausendtor'); return [t, await kette('hammerglut')] }])
return [a].concat(b || [])
