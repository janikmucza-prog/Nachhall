export const meta = {
  name: 'nachhall-schluss-vorbereitung',
  description: 'Schlussstand vorbereiten: neueste Länder einfügen, Prüflauf und Doku ergänzen, Gesamtspiel vom Anfang bis zum Ende prüfen',
  phases: [{ title: 'Einfügen' }, { title: 'Gesamtspiel' }, { title: 'Nachbessern' }],
}
const S = '/tmp/claude-0/s/377240241359/scratchpad'
const REGELN = `Du arbeitest am Browserspiel Nachhall (kein Bauschritt, klassische globale Skripte, deutsche Kommentare und Texte, KEINE Gedankenstriche in Spieltexten).
ZUERST LESEN: ${S}/BAUPLAN.md, ${S}/berichte/spielregeln.md, ${S}/zusammen/docs/biotop_bauen.md, ${S}/zusammen_liste.md, ${S}/orte/{heide,frost,sand,asche}.md.
Zwei Ordner: HOME = /home/user/Nachhall (dort bessern gerade zwei andere Leute die Orte in Flimmersand und Aschenland nach, Dateien 05g/08k/08h_stil von sand und asche; NICHTS in HOME ändern) und Z = ${S}/zusammen (Zusammenführung mit der Online-Fassung 21, dein Arbeitsort).
Verbote: js/06_spiel.js, js/07_kampf.js, js/09_update.js und version.json nicht ändern. Kein git commit, push, stash, checkout. Keine Tests abschwächen, überspringen oder Zeitgrenzen anheben. Beende nur Programme, die du selbst gestartet hast. Kein playwright install; Python mit ${S}/venv/bin/python3. Vorläufige Dateien nur in einen eigenen Unterordner von ${S}. Alte Außenkarten bleiben pixelgleich zu c887fa8. Der Rat der Hüter (vier Kämpfe, Lied mit acht Zeilen, Schluss) bleibt genau so.
Testtempo: ${S}/schneller.js und ${S}/endlauf.sh sind erlaubt (gleiche Prüfungen, nur schneller); ${S}/innen_frost/nspiel.js spielt ohne Browser. Der Rechner hat 4 Kerne und andere Leute laufen mit: höchstens zwei Browser gleichzeitig.
Berichte ehrlich: was geprüft ist mit Zahlen, was nicht geprüft ist.`
const BER = { type: 'object', required: ['gebaut', 'pruefungen', 'offen'], properties: { gebaut: { type: 'array', items: { type: 'string' } }, pruefungen: { type: 'array', items: { type: 'string' } }, offen: { type: 'array', items: { type: 'string' } } } }
const MANGEL = { type: 'object', required: ['urteil', 'maengel', 'geprueft'], properties: { urteil: { type: 'string' }, geprueft: { type: 'array', items: { type: 'string' } }, maengel: { type: 'array', items: { type: 'object', required: ['schwere', 'ort', 'was', 'vorschlag'], properties: { schwere: { type: 'string', enum: ['schwer', 'mittel', 'niedrig'] }, ort: { type: 'string' }, was: { type: 'string' }, vorschlag: { type: 'string' } } } } } }

phase('Einfügen')
const ein = await agent(`${REGELN}

AUFGABE: Mach aus Z den Schlussstand, soweit es jetzt schon geht.
1. Neueste Länderdateien holen: bash ${S}/zf/hole.sh. Goldheide und Frostkamm sind fertig, Sand und Asche werden noch nachgebessert (später wird noch einmal geholt; dein Ergebnis darf also nichts in den Dateien ändern, die HOME führt).
2. js/05z_probe.js und js/08z_probe.js überflüssig machen: prüfen, dass PROBE_FEHLT leer ist und beide Städte echte Türen haben, dann beide Dateien samt Zeilen in index.html, Doku und zusammen_liste.md entfernen (in Z sind sie von git erfasst, git rm ist nicht nötig, einfach löschen).
3. tools/schnelltest.py Abschnitt Q: echte Zwischenschritte (durch Hingehen und Ansprechen oder Drücken, nicht durch bloßes Setzen von Flaggen, wo immer möglich) für tt_tor, tt_suppe, tt_salz, tt_bild, sb_brunnen, hg_mahlzeit, hg_nachtschicht, hg_buch, hg_glut, rh_haus ergänzen, nach dem Muster von gw_kapelle, hh_streit usw. (steht in orte/sand.md und orte/asche.md und in den Quelltexten). Alle Aufgaben des Spiels müssen in Q fertig werden.
4. Aufräumen quer über die Dateien: (a) an Kartenkanten der neuen Länder liegt ein dünner brauner Balken quer über dem Weg (alter Torrahmen aus js/05b_bilder.js um Zeile 1284, zu sehen z. B. an Tausendtor, Siebenbrunn, Flimmerebene, Dünenweg, Glaswüste, Großwinden, Strohweiler). Für Karten der vier neuen Länder abschalten oder so zeigen, dass es stimmig ist, alte Karten bleiben pixelgleich. (b) docs/biotope.md: Tabelle um die vier neuen Länder ergänzen, README und docs auf den Stand bringen (Zahl der Länder, Karten, Hallen, Aufgaben), keine Verweise auf gelöschte Dateien. (c) "elf Jahre" in js/08j_halle_asche.js mit den dreißig Jahren der Stadt Hammerglut abgleichen (nur wenn wirklich widersprüchlich) und in js/08j_halle_frost.js die Häufung verringern. (d) js/08g_laender.js: Texte zum Rat der Hüter gegen das echte Spiel prüfen. (e) kartentest, vielfalt, eistest, lerntest, inhalte --pruefe, version --pruefe grün.
5. Prüfen: schnelltest A bis X vollständig (Einzelabschnitte dürfen parallel laufen), dazu alte Spielstände aus Fassung 20 und 21 (Werkzeuge vom letzten Mal in ${S}/zf). zusammen_liste.md nachziehen.`, { label: 'Einfügen, Prüflauf, Doku', phase: 'Einfügen', schema: BER })

phase('Gesamtspiel')
const blicke = [
  ['Weg und Fortschritt', `Spiele das ganze Spiel als neuer Spieler vom ersten Bild bis zum Schluss und danach weiter (über nspiel.js oder Browser, mit Tasten, Kämpfe darfst du mit starkem Team abkürzen, Flaggen aber nicht von Hand setzen). Frage: Kommt man in jeder vernünftigen Reihenfolge durch alle neun Biotope? Wann öffnen sich die Tore nach Goldheide, Frostkamm, Flimmersand und das Schiff ins Aschenland, und weiß der Spieler das aus dem Spiel selbst? Führen Ziel-Anzeige, Weltkarte, Windritt, Rasthäuser und Rückkehrpunkte überall richtig? Kann man sich irgendwo aussperren, zum Beispiel durch Speichern und Laden mitten in einem Rätsel, durch Ohnmacht in einem neuen Land oder durch Zurückgehen? Prüfe alle drei Enden des Aschenlands und den Rat der Hüter danach.`],
  ['Stärke, Geld und Stimmigkeit', `Prüfe das ganze Spiel als ein Stück: Steigen die Level der wilden Wesen und Trainer von Land zu Land sinnvoll (Goldheide 9 bis 17, Frostkamm 23 bis 31, Flimmersand 33 bis 41, Aschenland 41 bis 50; das Messprogramm in ${S}/staerke kannst du nutzen)? Reicht das Geld für die Preise, gibt es unsinnige Ausreißer oder eine unendliche Geldquelle? Sind alle Wesen fangbar und in der richtigen Gegend, hat jede Route genug hohes Gras, wird das Lexikon voll? Widersprechen sich Texte zwischen alten und neuen Ländern (Namen doppelt vergeben, Jahreszahlen, wer kennt wen, was nach dem Ende gilt)? Kommt dieselbe Pointe mehrfach vor? Verrät ein Text in einem frühen Land den Schluss?`],
]
const funde = (await parallel(blicke.map(([n, a]) => () => agent(`${REGELN}

Der Schlussstand in Z ist vorbereitet. Bericht des Vorgängers: ${JSON.stringify(ein)}
Du bist unabhängiger Prüfer und änderst NICHTS am Spiel. Arbeite in einer eigenen Kopie von Z (z. B. ${S}/pruef_${n.split(' ')[0]}), damit späteres Holen dich nicht stört.
BLICK "${n}": ${a}
Melde nur Dinge, die du selbst nachgestellt oder im Quelltext eindeutig belegt hast, mit Datei und Zeile. Schwere ehrlich einstufen. Die kleinen Befunde der Orte in Flimmersand und Aschenland werden schon behoben, melde dort nur Neues, das den Zusammenhang des ganzen Spiels betrifft.`, { label: 'Gesamtspiel: ' + n, phase: 'Gesamtspiel', schema: MANGEL })))).filter(Boolean)

phase('Nachbessern')
const nach = await agent(`${REGELN}

AUFGABE: Behebe die Befunde der zwei Prüfer zum ganzen Spiel. ${JSON.stringify(funde)}
Prüfe jeden Befund erst selbst nach; falsche oder reine Geschmacksfragen begründet liegen lassen. Dateien, die Z führt (zusammen_liste.md, Abschnitt 4), änderst du in Z. Dateien, die HOME führt: Goldheide und Frostkamm sind dort fertig und dürfen von dir in HOME geändert werden (nur 05e/05g/08h_stil/08i/08k von heide und frost). Für Sand und Asche gilt: 05e und 08i darfst du in HOME ändern; 05g, 08k und 08h_stil von sand und asche nur, wenn ihre Änderungszeit seit mehr als 15 Minuten steht, sonst schreibst du den genauen Änderungswunsch in "offen". Danach mit ${S}/zf/hole.sh nach Z holen.
Am Ende in Z: kartentest, vielfalt, eistest, lerntest und schnelltest X H R O F Q sowie die Abschnitte, die du berührt hast. zusammen_liste.md nachziehen.`, { label: 'Gesamtspiel nachbessern', phase: 'Nachbessern', schema: BER })
return { ein, funde, nach }