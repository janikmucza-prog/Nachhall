# Bauplan: Die vergessenen Länder (Nachhall, Fassung 16)

Auftrag des Besitzers: Nachhall soll so viele gut gestaltete Orte haben wie die Smaragd-Edition (16 Städte und Dörfer, 34 Routen, 8 Arenen, viele besondere Orte), endlich echte STÄDTE und mehr BIOTOPE.
Bestand: 8 bewohnte Dörfer, etwa 24 Wege, 3 Hallen, 5 Biotope. Neu: 4 Biotope mit je 1 Stadt + 1 Dorf + mindestens 4 Wegen + 1 mehrstöckigem besonderen Ort + 1 Halle + 1 bis 2 geheimen Orten; dazu Halle in Fundhafen und der Rat der Hüter in Großwinden.

EIGENE WELT: keine Namen, Figuren, Karten oder Texte aus Pokémon. Alles eigenständig im trockenen, warmen Humor des Spiels. Texte auf Deutsch mit echten Umlauten, kurze Sätze, kein Gedankenstrich als Satzzeichen, je Textkasten höchstens etwa 150 Zeichen. Vorbild für Ton und Technik: js/05a_biotope.js (Karten), js/08e_biotope.js (Ereignisse), js/08c_aufgaben.js (Aufgaben), docs/*.md.

## Rahmengeschichte
Seite 1 des Versprechens sagt: „Darum löschen wir den Weg zu ihnen aus allen Karten.“ Genau das sind die vier neuen Länder: ausradiert, auf keiner Karte, aber noch bewohnt. Die Leute dort finden es etwas unhöflich. In Großwinden lebt die Kartografin Odila Strich (Haus `kartenhaus`, gehört dem Heide-Bauer). Sie zeichnet weiße Flecken neu. Am Ende jedes besonderen Ortes liegt ein Kartenfetzen (Flag `karte_heide`, `karte_frost`, `karte_sand`, `karte_asche`). Je Fetzen Belohnung bei Odila, bei allen vieren etwas Großes. Die Hauptgeschichte (fünf Seiten, drei Schläfer, Finale im Leuchtturm) bleibt unverändert und ist ohne die neuen Länder spielbar.

## Länder, Zugang, Karten-Ids (verbindlich)
| Land | region | Level | Zugang |
| Goldheide | heide | 9 bis 17 | Lianenfurt, neues Nordtor: `{ an: 'lianenfurt', oben: true, x: 14, sperre: ['zeichen1', 'heideZu'] }` |
| Frostkamm | frost | 23 bis 31 | Gipfeldorf, neues Nordtor rechts vom Tempel: `{ an: 'gipfel', oben: true, x: 23, sperre: ['zeichen2', 'frostZu'] }` |
| Flimmersand | sand | 33 bis 41 | Klippenweg, neues Nordtor: `{ an: 'klippenweg', oben: true, x: 8, sperre: ['meer', 'sandZu'] }` |
| Aschenland | asche | 41 bis 50 | Schiff ab Fundhafen nach dem Finale (Flag `ende`), Anlegestelle im Aschenstrand |

- Goldheide: `lerchenweg` (Weg, Tor nach Lianenfurt unten), `strohweiler` (Dorf), `mohnfelder` (Weg), `windallee` (Weg mit Wind), `grosswinden` (STADT, Hauptstadt), `alterkanal` (Weg am Wasser), `scheuchenfeld` (Irrgarten im Korn), besonderer Ort Große Mühle `muehle1` bis `muehle4`, Halle `halle_heide`, geheim z. B. `ernteglueck`. Wächterwesen: Zephyra.
- Frostkamm: `schneepass`, `daunendorf` (Dorf), `eisspiegel` (Rutsch-See), `tannengrund`, `hohenfrost` (STADT, am Hang gestuft), `lawinenhang`, `gletschertor`, besonderer Ort `gletscher1` bis `gletscher4`, Halle `halle_frost`, geheim z. B. `nordlicht`. Wächterwesen: Winterra.
- Flimmersand: `duenenweg`, `siebenbrunn` (Oasendorf), `flimmerebene` (Luftspiegelungen), `knochental`, `tausendtor` (STADT mit Mauer, Basar, Kuppeln), `glaswueste`, `treibsand`, besonderer Ort `sanduhr1` bis `sanduhr4`, Halle `halle_sand`, geheim z. B. `sternenoase`. Wächterwesen: Sphinxa.
- Aschenland: `aschenstrand`, `russheim` (Dorf), `schwefelweg`, `lavafurt`, `hammerglut` (Schmiedestadt = STADT), `obsidianfeld`, `glutpass`, besonderer Ort `krater1` bis `krater4`, Halle `halle_asche`, geheim z. B. `phoenixnest`. Wächterwesen: Phönax.
- Hallen-Bauer: `halle_kueste` in Fundhafen (Flut, Level 36 bis 39), `rathaus` und `ratssaal` (Rat der Hüter, ab 8 Zeichen, Level 50 bis 56), Bo-Auftritte in den neuen Städten.

Die Wege eines Landes sollen ein Netz bilden (mindestens eine Schleife, eine Abkürzung, die sich später öffnet, zwei Seitenstellen hinter Wegkünsten), kein Schlauch. Tore am Kartenrand nur oben (y 0) und unten (letzte Zeile).

## Dateien (jeder schreibt NUR in seine)
Reihenfolge beim Laden: 05_welt, 05a_biotope, 05e_heide, 05e_frost, 05e_sand, 05e_asche, 05e_hallen, 05d_gebiete, 05b, 05c, 06, 06b, 07, 08, 08b, 08c, 08d, 08e, 08f, 08g_laender_bild (Anschluss, fertig), 08g_laender (Spielregeln), 08h_stadt_bild, 08h_land_bild_a (Heide+Frost), 08h_land_bild_b (Sand+Asche), 08i_heide, 08i_frost, 08i_sand, 08i_asche, 08i_hallen, 09_update.
Es sind klassische Skripte im selben globalen Raum: eigene Hilfsnamen mit Landkürzel beginnen lassen (heide…, frost…, sand…, asche…, halle…), damit nichts doppelt deklariert wird. Vorhandene Funktionen werden erweitert, indem man sie umhüllt: `{ const alt = fn; fn = function (...a) { …; return alt(...a); }; }`.
Karten: `Object.assign(GEBIETE_MEHR, { id: { titel, region, musik, z: [...], marken: {...}, tueren: [...], schildtext: [...], wesen: {...}, leute: [...] } })`, Häuser von innen: `Object.assign(INNEN_MEHR, { ... })`. Einträge für Karte, Hinweise, Aufgaben, Ziele im jeweiligen 08i: `Object.assign(KARTEN_ORTE, …)`, `KARTEN_WEGE.push(…)`, `Object.assign(KARTEN_HINWEIS, …)`, `AUFGABEN.push(…)` (danach für Aufgaben mit `dinge` `aufgabeVorbereiten(q)`), `ZIELE.push({ region, name, da, fertig, schritte })`, `Object.assign(EREIGNIS, …)`.

## Spielregeln, die js/08g_laender.js und der Kartenbauer bereitstellen (verbindliche Schnittstelle)
1. Innenräume beliebiger Größe in INNEN_MEHR: Breite = längste Zeile. Ankunft und Rückweg richten sich nach der Matte `m` in der untersten Zeile (Ankunft ein Feld darüber). Klassisch 9x7 bleibt gültig. Häuser mit mehreren Etagen: Etagen als Karte in GEBIETE_MEHR mit `innen: true` und Treppen `{ innen: 'andere_id' }` auf beiden Seiten (siehe Tempel in 05d) oder in INNEN_MEHR mit `treppen: [[x, y, 'zielId', zx, zy], ...]` (Feld wird zu `a`, beidseitig eintragen).
2. Marken: `nurAb` wird auch bei Marken übernommen. `sperre: ['flag', 'ereignis']` bei `an` mit `oben/x` sperrt das Tor auf der ALTEN Karte, bis das Flag gesetzt ist (das Ereignis erklärt es). `wenn/sonst` wie bisher für die eigene Karte.
3. `{ wucht: 1 }` = Felsblock, den die Wegkunst Wuchtstoß wegschiebt. `{ kletter: 1 }` = Steilwand, die man mit Kletterzug überwindet. Beide fest bis gelöst, danach dauerhaft frei (Flag `weg_<karte><marke>`). Sie dürfen nur Nebenstellen und Abkürzungen versperren, nie den Hauptweg.
4. `schwimm: true` an der Karte: Wasser `~` ist mit der Wegkunst Schwimmritt befahrbar. Ebenfalls nur für Nebenstellen.
5. Rutschfläche: Feld `%` (begehbar, man gleitet geradeaus weiter bis zu einem Hindernis oder einem anderen Boden). Rätsel damit müssen lösbar sein und dürfen nie einsperren.
6. `strom: { 'x,y': [dx, dy] }`, `wind: { zeile: ±1 }`, `portale`, `schalter: { flag, auf, zu, zustand, felder }`, `echo`, `dunkelheit: 1` gibt es schon (docs/biotope.md, Beispiele in 05a). Wegkunst Leuchten vergrößert den Lichtkreis.
7. `landung: [x, y]` an Städten und Dörfern: Ankunft mit Windritt (Schnellreise über die Karte). Feld muss frei sein.
8. `laden: ['item', …]` an einer Figur mit `fn: 'laden'`: verkauft genau diese Dinge.
9. `verleiheZeichen('zeichen_heide', 'Böenzeichen')` in den Hallen: setzt Flag, SP.zeichen, 3 Goldsiegel, Klang, Meldung mit neuer Wegkunst. Flags und Namen: zeichen_heide Böenzeichen, zeichen_frost Reifzeichen, zeichen_kueste Wellenzeichen, zeichen_sand Trugzeichen, zeichen_asche Glutzeichen (dazu alt: zeichen1 Wimmelzeichen, zeichen2 Standzeichen, zeichen3 Echozeichen).
10. Wegkünste nach Zahl der Zeichen: 1 Schneise, 2 Wuchtstoß, 3 Windritt, 4 Leuchten, 5 Schwimmritt, 6 Kletterzug.
11. Kartenblätter: KARTEN_ORTE[id] = [x, y, art, blatt], Fläche x 12 bis 148, y 20 bis 148, mindestens 14 Abstand zwischen Orten. Arten: 'dorf', 'stadt', 'wild', 'fluss', 'moor', 'tempel', 'stufe', 'hoehle', 'strand', 'geheim'. Blätter: 0 Wald, 1 Stufen, 2 Tief, 3 Küste, 4 Heide, 5 Frost, 6 Sand, 7 Asche. Jede Außenkarte und jede Etage muss über Tore zu einem Eintrag führen (`ortAussen`).
12. ZIELE-Einträge haben `region`, das Tagebuch und die Zielanzeige finden sie darüber.
13. Neue Dinge als Bild: `Object.assign(EXTRA_BILD, { name: (e, k) => canvas })`, Verwendung `{ extra: 'name', event: 'ereignis' }` oder reine Zierde `deko: [['name', x, y]]` (Feld darunter in der Karte fest machen, wenn man nicht hindurchlaufen soll).

## Aussehen
`landBild(id, L)` aus js/08g_laender_bild.js. Ids: `heide`, `frost`, `sand`, `asche` für Wege und Dörfer, `heidestadt`, `froststadt`, `sandstadt`, `aschestadt` für die Städte (Karte setzt `region: 'heide', bio: 'heidestadt'`). Lieder: `heide`, `frost`, `sand`, `asche` und `stadt` (in LIEDER). Bodendinge: STREU[id], AUFWASSER[id].
Häuser zeichnen sich aus R-, W- und D-Feldern (rechteckiger Block, unterste Reihe W mit einem D). Mehr R-Reihen = höheres Haus: Stadthäuser 5 bis 9 breit und 4 bis 6 Reihen hoch. Ids der Türen bestimmen das Schild: `rast…`, `kraemer…`, `halle…`.
Stadtmöbel aus js/08h_stadt_bild.js als `deko`/`extra`: 'springbrunnen' (3 Felder breit), 'stadtlaterne', 'denkmal', 'blumenkuebel', 'uhrturm' (3 breit), 'marktbude' (2 breit, Farben 0 bis 3 über den dritten Wert), 'wegweiser', 'plakatwand', 'parkbank', 'handkarren', 'brunnenschale', 'fahnenmast'. Innenräume mit `stil`: zusätzlich 'kaufhaus', 'museum', 'werkstatt', 'rathaus', 'bad', 'bibliothek', 'halle_heide', 'halle_frost', 'halle_kueste', 'halle_sand', 'halle_asche'.

## Gütemaß für Karten
- STADT: 46 bis 56 breit, 38 bis 46 hoch, mindestens 14 Häuser, davon mindestens 11 betretbar, klar erkennbare Viertel (Markt, Wohnen, Handwerk oder Hafen, etwas Besonderes), Hauptplatz mit Wahrzeichen, breite Pflasterstraßen `:` (2 bis 3 Felder), Seitengassen, Grün, mindestens 16 Leute mit eigenen, lustigen Sätzen, Rasthaus, Krämer oder Kaufhaus, Halle, mindestens 3 Aufgaben. Keine leeren Flächen, keine Häuser in Reih und Glied ohne Grund.
- DORF: 32 bis 40 breit, 26 bis 32 hoch, 5 bis 7 Häuser, mindestens 8 Leute, Rasthaus, Krämer.
- WEG: 24 bis 40 breit, 24 bis 36 hoch (gern auch breit und flach), organische Ränder (Wald `#` in wechselnder Tiefe, mindestens 2 Felder am Rand), ein klarer Hauptweg `=`, dazu Schlaufen, Nischen mit Funden, Hochgras-Inseln, Höhenkanten `L`, Wasser, eine eigene Idee je Weg (Mechanik oder Bild), 2 bis 4 Trainer mit sicht 3 bis 5, 1 bis 3 Funde, 5 bis 8 Wesensarten passend zum Land (bisher ungenutzte bevorzugen, Entwicklungsstufen passend zum Level, seltene als 'selten', eigene Nachtwesen).
- BESONDERER ORT: 3 bis 4 Etagen, ein Rätsel in zwei Steigerungen, Wächterwesen ganz am Ende (Vorbild `hueter`), Kartenfetzen.
- Zeilenlängen einer Karte exakt gleich. Prüfen: `node tools/kartentest.js`.

## Werkzeuge
- `node tools/kartentest.js` (Tore, Erreichbarkeit).
- `node tools/kartenbild.js <ordner> <mass> <id> [...]` malt ganze Karten als PNG (rote Kästchen = Leute). Ansehen mit dem Read-Werkzeug. Zielordner unter /tmp/claude-0/s/377240241359/scratchpad/bilder/<dein Land>.
- `/tmp/claude-0/s/377240241359/scratchpad/venv/bin/python3 tools/schnelltest.py <Buchstabe>` (Spieltests, Abschnitt F spielt alle Trainer, R läuft alle Ausgänge, Z drückt Zufallstasten). Einzelne Abschnitte, nicht alles.
- `node /tmp/claude-0/s/377240241359/scratchpad/frei.js` zeigt Wesen, die noch nirgends vorkommen; docs/kreaturen_liste.md alle Wesen.
Kein git commit, kein git stash, kein git checkout: andere arbeiten gleichzeitig im selben Ordner. Fremde Fehler in anderen Dateien nicht reparieren, nur melden.

## NEUE VORGABE DES BESITZERS (geht allem anderen vor)
Zitat: „Die Städte sehen ja gar nicht unterschiedlich aus, soll ja schon divers sein und die Region einen anderen Flair haben mit passenden Gebäuden zum Biotop, und das Ganze soll auch etwas weicher und runder aussehen in den Texturen.“
Eine Stadt muss schon als schwarzer Schattenriss erkennbar sein. Verboten: dasselbe schmale Mehrfamilienhaus mit Fensterraster in anderer Farbe.

GROSSWINDEN (Goldheide), Mühlenstadt: runde Turmhäuser mit bauchigen Reethauben, die wie Brotlaibe und Mützen über die Wände hängen; bewohnte Windmühlen mit Flügeln; bienenkorbförmige Kornspeicher; Fachwerk mit krummen, geschwungenen Balken und runden Türen; Heuluken, Sonnenblumen, Efeu. Halle: die größte Mühle der Stadt aus Kupfer und Holz mit Flügelkranz. Boden: warmer Lehm und runde Feldsteine, Kornsaat dazwischen. Rand: Kornfelder, Pappeln, Hecken in Bögen. Grundriss: Ringe um den Mühlenhügel mit rundem Marktplatz und einem Mühlbach mit Stegen.
HOHENFROST (Frostkamm), Stadt der Öfen im Schnee: Kuppelhäuser aus Schnee mit Holzfront und rundem Eingang; lange Holzhäuser mit geschwungenem, dickem Schneebuckel; Stabbauten mit gestaffelten Zwiebeldächern; dampfende Badehäuser mit Fässern und Rohren; Laternen in Eiskugeln. Halle: Palast aus rund geschliffenem Eis mit durchscheinender Kuppel. Boden: Holzbohlen und festgetretener Schnee, kein Pflaster. Rand: Schneewehen, Eiszapfenfelsen, Tannen. Grundriss: Terrassen am Hang mit Treppen, dampfende Quellen, zugefrorener Platz als Eisbahn.
TAUSENDTOR (Flimmersand), Lehmstadt: ineinander gewachsene, gestapelte Lehmwürfel mit abgerundeten Ecken, Dachterrassen, Leitern, Stoffsegeln von Haus zu Haus, bauchige Windtürme, Kuppeln, überall Bögen und Tore; Halle: Spiegelkuppel mit Wasserbecken. Boden: Sand mit Mosaikinseln. Rand: dicke runde Stadtmauer mit Toren und Palmen statt Baumreihen. Grundriss: enge verwinkelte Basargassen durch Torbögen, Innenhöfe, Oase in der Mitte.
HAMMERGLUT (Aschenland), Schmiedestadt: Flaschenöfen als Wohnhäuser, kesselrunde Häuser aus Nieten und Kupfer, Bullaugen mit Glut, dicke gebogene Rohre zwischen den Häusern, Kuppeln, die wie Topfdeckel sitzen, Schornsteine mit Rauch; Halle: riesiger Hochofen mit glühendem Maul. Boden: gerundete Schlackeplatten und Eisenroste. Rand: Basaltsäulen und Lavarinnen. Grundriss: um den großen Schmelzkessel herum, Lavakanäle mit Brücken, Lorengleise.
Auch die DÖRFER unterscheiden sich vom Stadtbau ihres Landes (Strohweiler: niedrige Reetkaten und Heuhäuser; Daunendorf: Schneekuppeln, dick eingepackt wie Kissen; Siebenbrunn: Zelte und Lehmkuppeln um Quellen; Rußheim: Häuser in hohlen Lavablasen mit Grasdach).

WEICH UND RUND: keine harten Raster und Lineallinien. Ecken gerundet, Dachkanten geschwungen und bauchig, Mauern leicht unregelmäßig. Flächen mit weichen Verläufen in vielen Tonstufen (knolle, tonVon, rausch2) statt harter Ziegelfugen; Fugen nur angedeutet und Ton in Ton. Umriss in dunkler Eigenfarbe statt Schwarz, innen keine schwarzen Linien. Pflaster aus runden Kieseln, Wegränder in Bögen. Wenige, größere, runde Fenster statt vieler kleiner eckiger. Büsche, Bäume, Schnee, Dünen als weiche Polster. Trotzdem klar lesbar in Spielgröße.
Bei hohen Blöcken aus R- und W-Feldern darf der Umriss des Bildes frei sein (Kuppel, Turm, mehrere verwachsene Körper), nur die unterste Reihe mit der Tür muss sitzen. Art und seed sollen je Aussehen mindestens fünf WIRKLICH verschiedene Bauformen ergeben, auch abhängig von Breite und Höhe.
Bäume am linken und rechten Kartenrand stapeln sich noch als gleichmäßige Säule: durch Versatz, Größenunterschiede und Lücken auflösen.

## NACHTRAG DES BESITZERS
„Die alten Orte gefallen mir sehr gut bisher.“ Die bestehenden Karten, Häuser, Farben und Bodenbilder der ersten fünf Biotope dürfen sich NICHT ändern (nur die neuen Tore und die Halle in Fundhafen kommen dazu). Die alten Orte sind zugleich die Messlatte für Charme und Dichte: ansehen unter /tmp/claude-0/s/377240241359/scratchpad/alt15/<id>.png (z. B. wurzelheim, lianenfurt, blaetterdach, pilzgarten, fundhafen, gipfel).

## INNENRÄUME (Hallen, Kaufhaus): gleiche Vorgabe wie draußen
Die Proberäume haben alle denselben Grundriss und harte Bodenraster. Für die echten Räume gilt:
- Jede Halle bekommt einen EIGENEN Grundriss und ein eigenes Rätsel (siehe Hallenabschnitt), nie den Proberaum abwandeln. Eis (%) nur in halle_frost.
- Böden weicher: Fugen Ton in Ton, Platten mit runden Ecken und leicht unregelmäßig, Beckenränder in Bögen. Wasser- und Lavabecken nicht als exaktes Rechteck mit Kreuzsteg bauen.
- Möbel passend zum Stil: Büroecke (Tische, Papiere, Holzregal) und Stühle in halle_frost, halle_sand und halle_asche nicht aus hellem Standardholz.
- Kaufhaus: mehrere Stockwerke mit eigenen Abteilungen, Verkäufern und Kundschaft, kein Wasserbecken und kein Eis.

## JEDE KARTE EINMALIG (Vorgabe des Besitzers, geht allem anderen vor)
Zitat: „Ich möchte, dass sich jede Karte und alles Mögliche unterscheidet von dem anderen. Es soll nicht zweimal das gleiche Feld oder zweimal dieselbe Karte im Spiel zu finden sein, außer vielleicht bei Händlern und bei dem Rasthaus.“
Umfärben zählt NICHT als Unterschied. Verschieden sein müssen: Umriss des Raums oder der Karte, Größe und Seitenverhältnis, Laufweg, Mechanik, Bodenbild, Hauptdinge, Licht. Gilt für jeden Weg, jede Stadt, jedes Dorf, jede Etage, jedes Wohnhaus innen, jede Halle, auch gespiegelt oder verschoben. Keine Schablonenräume (HAUS_INNEN) mehr für Wohnhäuser. Rasthaus und Krämer dürfen sich gleichen.
Jeder Weg bekommt eine eigene Form (Schleife, Schlucht, Inselkette, Serpentine, Kessel, Damm, Gabelung, Stufen …), die im Land und in den Nachbarländern kein zweites Mal vorkommt.
Prüfen: `node tools/vielfalt.js` darf für neue Karten nichts melden. Es findet gleiche Grundrisse und gleiche Ausschnitte. Zusätzlich mit den Augen: Bilder nebeneinander, in Graustufen.
Die Außenkarten der alten Orte bleiben unverändert. Alte INNENRÄUME, die doppelt sind, werden neu gebaut.

### Die Hallen (eigene Dateien, Daten js/05f_halle_<x>.js, Bild und Ablauf js/08j_halle_<x>.js; x = heide, frost, kueste, sand, asche)
Alle fünf haben einen anderen Umriss, eine andere Art sich zu bewegen und ein eigenes Bild. Keine benutzt den gemeinsamen Raumbaukasten sichtbar (Säulen links und rechts, Teppich vor der Tür, Regal in der Ecke).
- halle_heide „Die Drehmühle“: KREISRUND, etwa 25x25, dunkle Leere drumherum. In der Mitte ein stehendes Mahlwerk, vier Flügelstege führen hinaus. Windhebel drehen die Stege um eine Achtel- oder Vierteldrehung und verbinden so andere Nischen. Boden: Mahlringe aus Holz und Mehlstaub. Hüterin oben im Flügelkopf.
- halle_frost „Die gefrorene Orgel“: HOCH UND SCHMAL, etwa 17x38, drei Terrassen, die ein gefrorener Wasserfall hinunterläuft. Man rutscht, und Öfen, die man anheizt, schmelzen Eisblöcke oder lassen Pfützen, die bremsen. Hinten Orgelpfeifen aus Eiszapfen.
- halle_kueste „Der Bauch der Möwe Sieben“: ein auf der Seite liegender SCHIFFSRUMPF, BREIT UND FLACH, etwa 40x17, spitz zulaufend, Spanten als Rippen, Wasser im Rumpf. Pumpen heben und senken den Wasserstand in drei Stufen, Fässer und Planken werden dabei zu Brücken.
- halle_sand „Haus der falschen Türen“: VIELE KLEINE ACHTECKIGE KUPPELKAMMERN als Wabe, dazwischen Dunkel, zusammen etwa 33x31, alle verschieden eingerichtet. Jede Kammer ist ein Spiegelbild einer anderen mit einem Fehler. Nur wer den Fehler findet, wählt die richtige Tür. Falsche Türen führen freundlich zurück.
- halle_asche „Der Schichtwechsel“: gebogene HÖHLE in HUFEISENFORM um einen riesigen Schmelzkessel, etwa 35x27. Loren auf Schienen tragen einen über Lava, Weichen stellen die Strecke, Abstiche kühlen Lava kurz zu festem Boden. Dunkel, nur Glut leuchtet.
- Kaufhaus (js/05f_kaufhaus.js, js/08j_kaufhaus.js) „Kaufhaus Allerlei“ in Großwinden, `kaufhaus1` bis `kaufhaus4`: vier Stockwerke mit vier verschiedenen Umrissen: Markthalle oval mit Galerie, Kleider und Hüte als Irrweg aus Kleiderständern, Spielzeug mit fahrender Kleinbahn, Dachgarten im Freien mit kleinem Riesenrad.
- Alte doppelte Innenräume (js/08j_alte_raeume.js, Karten an ihrer bisherigen Stelle in 05a_biotope.js und 05d_gebiete.js): halle2, halle3, rueckgrat3, schlaf3, atem, haus_stelz, haus_t1, haus_t2, haus_g1, haus_g2, haus_p, haus_f1, haus_f2, dazu haus_l gegen haus_b2.

## ANMERKUNGEN DER LEITUNG ZUM ERSTEN STADTENTWURF (Bilder in /tmp/claude-0/s/377240241359/scratchpad/entwurf/runde1/) – beim Verfeinern abarbeiten
Die Richtung stimmt in allen vier Städten, Bauformen und Weichheit so beibehalten. Zu bessern:
- Alle: kein Haus zweimal gleich in einer Stadt (seed so wählen, dass jedes Haus ein Einzelstück ist). Denkmäler sind noch kantige Figuren in alter Machart: runder und größer.
- Großwinden: Marktstand steht vor dem Rasthaus und verdeckt es; der Uhrturm verdeckt einen Marktstand; die Stege über den Bach sind versetzte Rechtecke, bitte als gebogene Holzbrücken; der See oben rechts wirkt eckig.
- Hohenfrost: Bohlenwege reißen ab und liegen als einzelne Flecken herum; die Geländestufen sind schnurgerade Linien quer durchs Bild, sie sollen in Bögen am Hang laufen; große Schneeflächen in der Mitte leer.
- Tausendtor: ist eher ein offener Platz als eine enge Basarstadt: mehr und dichter stehende Häuser, Gassen durch Torbögen; unten rechts schneidet die Stadtmauer ein Haus an, unten Mitte steht ein Haus auf der Mauer; die Brücke über die Oase ist ein gerades Brett quer durch.
- Hammerglut: der grüne Kessel steht unten zweimal gleich, der Haufen aus Bienenkorb-Öfen dreimal fast gleich; Lava läuft an den Brücken in Ecken unter dem Holz hervor; ein Schornstein steht unten in der Lava; das Pflaster hat ein gleichmäßiges Raster.

## URTEIL DES BESITZERS ZUM ERSTEN STADTENTWURF (verbindlich)
„Alle gefallen mir, auch wenn die letzte mit der Lava echt etwas überladen wirkt.“
Großwinden, Hohenfrost, Tausendtor: Stil ist bestätigt, nur verfeinern, nicht neu erfinden.
HAMMERGLUT BERUHIGEN, das ist dort die wichtigste Aufgabe (Bauformen der Häuser bleiben):
- Boden: Pflaster viel ruhiger, Steine Ton in Ton mit wenig Kontrast und ohne helle Kanten, Plätze und Wege klar als wenige große Flächen. Zwischen den Häusern ruhige dunkle Aschefläche mit weichem Verlauf. Gras höchstens an zwei, drei Stellen.
- Streu und Kleinkram (Farne, Zahnräder, Blumenbüschel, Roste, Steine, Töpfe) auf etwa ein Drittel, in Gruppen statt überall.
- Farben: höchstens drei Leitfarben (dunkles Violettgrau, Kupfer, Glut), Türkis nur als kleiner Akzent. Orange Bäume am Rand weniger grell und weniger zahlreich, damit nur Lava, Kessel und Hochofen leuchten.
- Lavafluss schmaler, mit wenigen Schollen, ein ruhiger Lauf. Nur EIN Blickfang in der Mitte: der Schmelzkessel. Lavabrunnen, zweites Denkmal und freistehende Schornsteine weg oder an den Rand.
- Probe: Bild auf 25 % verkleinern. Wege, Häuser und Kessel müssen sofort lesbar sein, und das Auge muss ruhige Flächen finden. Vergleich: Großwinden.
Das gilt auch für alle anderen Karten des Aschenlands: lieber wenige starke Dinge als viele kleine.

## AUFTEILUNG JE LAND (ersetzt die Dateiliste weiter oben, x = heide, frost, sand, asche)
- Wege, besonderer Ort, geheime Orte: js/05e_<x>.js (Karten), js/08i_<x>.js (Ereignisse, Aufgaben, KARTEN_ORTE, ZIELE, STREU).
- Stadt, Dorf und alle ihre Innenräume: js/05g_<x>.js (Karten), js/08k_<x>.js (Ereignisse, Aufgaben). Bis sie gebaut sind, steht dort eine kleine Platzhalterkarte mit den richtigen Toren.
Berichte der Vorarbeit: /tmp/claude-0/s/377240241359/scratchpad/berichte/*.md (spielregeln.md, stadtbausteine.md, stil_*.md, verfeinern_*.md, Hallen). VOR dem Bauen spielregeln.md lesen.

## FORM UND IDEE JEDES WEGES (damit sich keiner wiederholt; Maße sind Richtwerte)
HEIDE
- lerchenweg 30x34: Hohlweg in weicher S-Kurve zwischen Kornwällen, Lerchen steigen auf und verraten, wo etwas liegt.
- mohnfelder 42x24, breit und flach: runde Mohn-Inseln wie Farbkleckse, dazwischen viele Wege, der Mohn macht müde (Wesen dort schlafen, man selbst gähnt).
- windallee 24x40: Zickzack zwischen Pappelreihen, Windböen schieben, Schuppen und Hecken geben Windschatten.
- alterkanal 46x20: Treidelpfad am Kanal mit Schleusenkammern, Schleusentore öffnen und schließen Übergänge.
- scheuchenfeld 36x36: Kornlabyrinth als Spirale, Vogelscheuchen drehen sich um, sobald man wegsieht, und versetzen Gassen.
- muehle1 bis 4, uralte Große Mühle, NICHT kreisrund wie die Halle: 1 überfluteter Radkeller (L-Form), 2 Kornrutschen (Rutschbahnen schräg), 3 Gebälk mit Balancierbalken über Tiefe, 4 offene Haube unterm Himmel auf den stehenden Flügeln (Kreuzform).
FROST
- schneepass 26x42: Serpentine, jede Kehre hat ein anderes Wetter.
- eisspiegel 38x28: zugefrorener See, ganz offen, Rutschrätsel mit eingefrorenen Dingen.
- tannengrund 38x32: Wald aus runden Lichtungen wie Perlen, Spurenlesen im Schnee führt zu den Funden.
- lawinenhang 22x46: steiler Hang, in Abständen rollt Schnee herab, Felsnasen schützen, man wird nur sanft zurückgetragen.
- gletschertor 42x22: Halbrund wie ein Amphitheater unter einem Eisbogen.
- gletscher1 bis 4: 1 gewundener blauer Tunnel, 2 Spaltenfeld mit Brücken, 3 gefrorener Fluss in einer Röhre, 4 Kathedrale in Tropfenform mit Winterra.
SAND
- duenenweg 42x26: Dünenkämme als Einbahnkanten, schräg versetzt.
- flimmerebene 34x34: weite Ebene, falsche Oasen verschwinden beim Näherkommen, echte erkennt man an etwas Kleinem.
- knochental 20x46: man läuft durch das Gerippe eines Riesenwesens vom Schwanz zum Schädel.
- glaswueste 36x30: zersplitterte Glasflächen in Zacken, Spiegelbilder zeigen Dinge, die man sonst nicht sieht.
- treibsand 38x38: ein großer Strudel, Strömungen drehen nach innen, Felsen als Haltepunkte.
- sanduhr1 bis 4: zwei Kegel übereinander; 1 obere Kammer (Trichterform), 2 der Hals (sehr schmal), 3 untere Kammer kopfüber gedacht, 4 zwischen den Körnern mit Sphinxa.
ASCHE (nach dem Urteil des Besitzers: ruhig, wenige starke Dinge)
- aschenstrand 46x22: Mondsichel-Bucht mit schwarzem Sand, Schiffsanleger.
- schwefelweg 28x38: Terrassen aus farbigen Quellbecken, manche blubbern im Takt.
- lavafurt 36x26: breiter ruhiger Lavastrom, Trittsteine tauchen auf und ab.
- obsidianfeld 34x34: sternförmig von einer Mitte ausgehende Schneisen zwischen schwarzem Glas.
- glutpass 24x44: schmaler Grat mit Aussicht, links und rechts Tiefe, Ascheregen verdeckt die Sicht.
- krater1 bis 4: 1 Außenring, 2 halber Ring mit Einsturz, 3 Säulenhalle aus Basalt, 4 Kraterherz mit Phönax auf einer kleinen Insel.
Geheime Orte bekommen jeweils eine ganz eigene kleine Form.

## NEUER STAND VON MAIN (27.12., 12 Uhr). Gilt vor allem Früheren
Auf main liegen die Fassungen 16 bis 19 des Besitzers. Sie werden gerade in `/tmp/claude-0/s/377240241359/scratchpad/zusammen` mit unserem Umbau zusammengeführt und danach nach /home/user/Nachhall übernommen. Anleitung: `zusammen/docs/biotop_bauen.md` und `zusammen/docs/hallen.md` LESEN.
REGEL DES BESITZERS: Jedes Biotop hat GENAU EINE Halle mit einem Hüter und einem eigenen Rätsel, angemeldet mit `ZEICHEN.push`. Nicht mehr, nicht weniger.
- Goldheide: halle_heide (halle_heide2 ist nur ihr zweiter Raum), Frostkamm: halle_frost, Flimmersand: halle_sand, Aschenland: halle_asche. Splitterküste hat schon `halle_fund` (Vera Gessen). Unsere `halle_kueste` ist deshalb KEINE Halle mehr, sondern der besondere Ort `moewe` „Der Bauch der Möwe Sieben“ ohne Zeichen.
- Der Rat der Hüter steht schon auf dem Dach der Welt (`gipfeldach`). Unser `ratssaal` entfällt, `rathaus` wird ein gewöhnliches Rathaus. Der Rat wartet von allein auf alle Zeichen in `ZEICHEN`.
- Es gelten Zeichen und Wegkünste von main, nicht unsere „ab n Zeichen“: Schneise (Imme), Wuchtstoß (Berta Baumstark, Wurzelheim), Schwimmritt (Rohrbert, Lianenfurt), Leuchten (Kerzenzeichen, Nebelmoor), Windritt (Standzeichen, Stufenland), Ruf (Echozeichen, Tieflicht), Tauchgang (Fundzeichen, Splitterküste), Kletterzug (Säusel, erst NACH der Geschichte und mit ALLEN Zeichen). Abfrage mit `hatKunst(name)`.
- Folge für Karten: Kletterzug (`{kletter:1}`) darf NIE auf einem Hauptweg, vor einer Halle oder vor einer Aufgabe liegen, nur vor freiwilligen Geheimnissen. Eine Wegkunst auf einem Hauptweg ist nur erlaubt, wenn man sie nach der Reihenfolge der Länder sicher schon haben kann (Goldheide: höchstens Schneise; Frostkamm: dazu Leuchten und Windritt), sonst muss es einen Weg ohne sie geben.
- In einem DORF stehen höchstens vier Leute gleichzeitig draußen, die übrigen sind in den Häusern.
- Wilde Wesen nur im hohen Gras.
- Ein Rasthaus heißt `rasthaus_<kürzel>`, dann kennt der Windritt es von allein.
- js/06_spiel.js, js/07_kampf.js, js/09_update.js und version.json fasst niemand mehr an. In anderen vorhandenen Dateien nur ergänzen, was in docs/biotop_bauen.md steht. Alles Übrige in die eigenen Dateien, Vorhandenes umhüllen.
- Jede Karte im Freien braucht einen Platz in KARTEN_ORTE (x 12 bis 150, y 20 bis 148, mindestens 13 Abstand auf demselben Blatt) und einen Weg in KARTEN_WEGE; das Land eine Zeile in WELT.
- NACHTRAG: Granitas halle2 (Simse und Trittsteine mit Hufspuren) und Resas halle3 (Trommelpilze und Hornpilze) haben in js/08j_alte_raeume.js jetzt je ein eigenes Rätsel. In docs/hallen.md dort „keins“ ersetzen. Grundrisse sind neu: Prüfungen in tools/schnelltest.py, die feste Felder in halle2/halle3/rueckgrat3/schlaf3 nutzen (Abschnitte H und W), müssen auf den Platz der Figur zeigen und weiter dasselbe prüfen, besser zusätzlich das Rätsel mitlösen.

## ENTSCHEIDUNG DES BESITZERS ZU DEN HALLEN (27.12., gilt vor dem Abschnitt darüber)
Frage war: Hallen von main oder unsere? Seine Antwort: „Vergleiche eher was besser ist, deine Hallen fand ich auch super!“ und dann „Deine!“. Also gelten UNSERE Hallen, wo es beide gibt:
- Splitterküste: `halle_kueste` „Der Bauch der Möwe Sieben“ (Lotte Lenz, Wellenzeichen) IST die eine Halle. Kein besonderer Ort `moewe`.
- Vera Gessen (`halle_fund` auf main) bleibt mit Raum-Kennung, Rätsel, Texten und Liedzeile erhalten, wird aber MEISTERIN wie Berta und Rohrbert: Sie LEHRT den Tauchgang (WEGKUENSTE: lehrt statt zeichen, STIMMEN: flag 'zeichen_fund' statt name/biotop), vergibt kein Zeichen. Ihr Haus wird nicht als Halle gemalt (wie halle_kraft und halle_flut in kartenTeile, js/05b_bilder.js).
- Stufenland halle2 (Granita) und Tieflicht halle3 (Resa Nanz): unsere neuen Räume mit Rätsel.
- Die Räume halle_kerze, halle_kraft, halle_flut, halle_fund von main haben gute Rätsel und Texte, sehen aber alle gleich aus (grünlicher Stein). Sie bekommen je einen eigenen Raum in unserer Art; Rätsel, Figuren und Texte bleiben.
Wegkünste, Zeichenmenü, Weltkarte und Rat bleiben die von main.

## TEXTE (Vorgabe des Besitzers, 27.12.): „Texte gern immer auf dem Niveau was du schon vorfindest“
Gilt für JEDEN neuen Satz: Leute, Schilder, Hüter, Trainer, Aufgaben, Dinge zum Ansehen, Funde, Karten-Hinweise, Tagebuch. Vor dem Schreiben mindestens 40 vorhandene Texte lesen (js/05_welt.js, 05d_gebiete.js, 08b_geschichte.js, 08c_aufgaben.js, 08e_biotope.js, auf main auch 05e_hallen.js und 08g_hallen.js) und den eigenen Text danebenlegen.
Woran man das Niveau erkennt:
- Jede Figur hat EINE klare, eigene Macke und bleibt dabei. „Ich drehe den Fluss morgens auf und abends vergesse ich es.“
- Trocken, warm, knapp. Meist zwei bis drei kurze Sätze, die Pointe steht am Ende und wird nicht erklärt. „Plumps. Darum heiße ich so.“
- Wortwitz sitzt im Deutschen (Namen wie Vera Gessen, Grautvornix, Resa Nanz), nie Klamauk, nie Internetsprache, keine Ausrufezeichen-Ketten.
- Dahinter liegt oft etwas Leises oder Trauriges: das Vergessen, das Warten, der Klang, der nachhallt. Texte tragen die Geschichte weiter, statt nur Platz zu füllen.
- Rätselhinweise stecken im Gesagten und sind lösbar. „Es wird größer, je mehr man davon wegnimmt.“
- Verboten: Füllsätze („Willkommen in unserer schönen Stadt!“), dieselbe Pointe zweimal, Lexikontexte, Texte, die auch eine andere Figur sagen könnte.
Probe zum Schluss: alle eigenen Texte am Stück lesen. Was man in eine andere Karte schieben könnte, ohne dass es auffällt, neu schreiben.

## HANDLUNG (Vorgabe des Besitzers, 27.12.): „Genau so die Handlung um das herum bauen, was du schon vorfindest“
Die neuen Länder erzählen die VORHANDENE Geschichte weiter, sie bekommen keine eigene daneben. Vor dem Schreiben lesen: docs/geschichte.md, inhalte/briefe_mentorin.json, SEITEN und ZIELE in js/08b_geschichte.js und js/08e_biotope.js, dazu docs/hallen.md (das alte Lied).
Fest steht und wird nie verändert oder widerlegt: die fünf Seiten, wer sie erzählt, die drei Enden, Bo, Ilva, Säusel, Runhild, Urwurz, Gebirgon, Tiefatem, die Wendung (die Spielfigur war schon einmal hier und hat es vergessen), das Lied mit acht Zeilen, der Rat. KEINE sechste Seite, KEIN neuer Oberbösewicht, KEIN zweites Finale, keine neunte Liedzeile.
Der Anschluss liegt schon da: Seite 1 sagt, dass die Wege aus allen Karten gelöscht wurden. Die vier Länder sind genau diese gelöschten Orte. Jeder Ort dort beantwortet auf seine Art: Was macht es mit einem, vergessen worden zu sein?
- GOLDHEIDE (früh, nach Immes Zeichen, neben Grünwirr und Nebelmoor): sieht aus wie Seite 1. Die Leute sind beleidigt, dass niemand mehr kommt. Odila Strich zeichnet nach, was fehlt. Die Spielfigur wird manchmal gegrüßt wie jemand, der schon einmal da war. Nur ein kurzer Stich, nie eine Erklärung, wie bei Runhild und Urwurz.
- FROSTKAMM (neben Stufenland und Tieflicht): gehört zu Seite 3, das Vergessen als Geschenk. Dinge sind eingefroren, damit man sie nicht vergisst oder nicht fühlen muss. Die Leisen kennen den Ort. Kantor Zapf fehlt der letzte Ton: der Ton, den sie im Stufenland leise gestellt haben.
- FLIMMERSAND (neben Splitterküste): gehört zu Seite 4 und 5, falsche und echte Erinnerung. Spiegel und Trugbilder zeigen, was jemand gern gewesen wäre. Darf nach `seite5` offen sagen, dass die Spielfigur schon hier war, vorher nur andeuten.
- ASCHENLAND (nach dem Ende): Was kommt nach dem Versprechen? Leute, die auf Ablösung, Rückkehr, Feierabend warten. Texte müssen zu ALLEN drei Enden passen: `SP.flags.ende` 1 laut, 2 leise, 3 neu. Mindestens drei Figuren reden je Ende anders.
Wächterwesen in den besonderen Orten sind keine weiteren Schläfer, sondern solche, die wach geblieben sind und gewartet haben. Die Kartenfetzen gehören zu Odilas Karte: Wird sie voll, ist der gelöschte Weg wieder eingezeichnet, und das ist ihr ganzer Lohn.
Alte Fäden aufgreifen statt neue erfinden: Bo taucht so auf, wie `rivale` und `edda`/`ilva_antwort` es vorgeben; Ilva hat hier Briefe verloren; alte Bekannte schicken Grüße, haben Verwandte hier (der Quellwart ist Rohrberts Bruder) oder schulden jemandem etwas. Jedes Land enthält mindestens vier solche Verbindungen in beide Richtungen, davon mindestens eine Aufgabe, die zwischen einem alten und dem neuen Ort spielt.
Keine Figur darf etwas wissen oder verraten, was zu diesem Zeitpunkt noch offen ist. Flaggen prüfen (`fl('seite5')`, `fl('ende')`, `stufen_fertig`, `tief_fertig`).
Eigene Texte und Abläufe in den Länderdateien halten; alte Figuren bekommen neue Sätze nur durch Umhüllen, ihre bisherigen Texte bleiben.

## ÜBERGABE DES ANDEREN FENSTERS (27.12., vom Besitzer eingefügt; Baugrundlage)
Was der Besitzer wollte: dichte statt leerer Orte, vor allem in Städten; Gras, Ufer, Wege organisch. Alle Wesen unterscheiden sich. Im hohen Gras KEINE Wesen zeigen, nur Rascheln („das ist doch der Clou“). Handlung verspielt, etwas mystisch, gern komplexer. Je Biotop 6 bis 7 verschiedene Zonen und ein besonderer Ort, passend zu Thema und Geschichte, dazu ein richtiges Ziel. Randorte sollen etwas bedeuten. Aufgaben mit ? und !, geheime Zonen erst nach dem Entdecken auf der Karte. Viel erkunden, kleine Rätsel, manchmal Sackgassen. Nicht zu viele Leute auf einmal, und sie bewegen sich. Steuerkreuz bleibt Standard. Keine Gedankenstriche.
Folgen für uns:
- STÄDTE: dicht durch Häuser, Dinge und Grün, nicht durch Menschenmengen. In einem Spielausschnitt (15x10 Felder) stehen höchstens drei bis vier Leute, sie laufen umher, die übrigen sind in den Häusern. Die alte Angabe „mindestens 16 Leute“ zählt Straße UND Häuser zusammen.
- Karte: Weltkreis und Reiter müssen mit NEUN Biotopen lesbar sein, auch mit dem Finger treffbar (kartenMenue in 08_gebiete.js).
- Ziele: zielHier (08e) und tagebuchMenue (08b) müssen die neuen Regionen kennen, sonst zeigen sie das Ziel von Grünwirr. Jedes neue Land hat ein eigenes Ziel in ZIELE.
- Rat der Hüter: Sitze und Aufstellung für ALLE neun Hüter und die Meister prüfen, auch für Lotte Lenz.
- Level: Küste 33 bis 39, Rat ab 41. Flimmersand 33 bis 41 und Aschenland 41 bis 50 müssen dazu passen, der Rat bleibt die letzte Herausforderung.
- Alte Spielstände laufen weiter, nichts Gebautes geht verloren.

## NACHTRAG FLIMMERSAND (aus dem Bericht der Wege)
- Tausendtor: nach `fs_fertig` stehen Gleich und seine Karawane dort (Aussehen „karawane“ in 05e_sand.js), das letzte Ziel schickt dorthin.
- Tageszeit steht in region 'sand' bis `fs_fertig` auf Mittag, auch in Tausendtor und Siebenbrunn: ist gewollt, die Leute dort sollen darüber reden.
- Odilas Antwort auf `karte_sand` ist ungeprüft. schnelltest O meldete im gemeinsamen Ordner „archiv: false“ (Korb im Archiv, Flag archiv2): Ursache suchen.

## NACHTRAG RAND (Wunsch des Nutzers, 27.12.2026, nach Bildern der neuen Räume und Routen)
„Bei den neuen fehlt mir der Rand der einfach schwarz ist das finde ich etwas blöd.“
Regel: In keinem neuen Raum und auf keiner neuen Route darf rund um die begehbare Fläche leeres Schwarz stehen, auch nicht außerhalb der Karte, wenn der Raum kleiner als der Bildschirm ist. Überall ist eine gemalte Umgebung, die zum Raum und zum Biotop passt, und keine zwei sind gleich. Sie bleibt ruhiger und etwas dunkler oder blasser als der Raum, damit man sofort sieht, wo man laufen kann.
Technik: js/08j_umgebung.js (zuerst im Vorab gebaut), UMGEBUNG[id].
Gemessener Schwarzanteil in /home/user/Nachhall (Prozent der Karte): wrack1 55, nordlicht 53, muehle3 50, kaufhaus3 43, wrack2 42, sanduhr2 39, kaufhaus2 39, haus_t2 38, halle3 35, haus_b2 34, sanduhr1 34, muehle1 32, halle_heide2 32, turm2 31, muehle2 30, gletscher2 30, haus_b 29, sanduhr3 29, gletscher4 27, kaufhaus1 27, halle_asche 25, gletscher3 24, halle_heide 24, haus_g2 23, sanduhr4 21, halle_sand 21, schule_a 20, haus_g1 18, schlaf1 17, haus_p 17, glutpass 15, haus_f1 15, haus_f2 15, wrack3 14, haus_archiv 13, halle2 13, turm1 10. Messen mit schwarz.js (Wurzelordner angeben), Spielsicht mit rand/sicht.js.

## NACHTRAG ALTE LÄNDER (vom Nutzer bestätigt am 27.12.2026: „Ja bitte“), Bau NACH der ersten spielbaren Fassung
1. Gemalter Rand auch um die alten Häuser und Innenräume (Rasthäuser, Krämer, haus_*, Tempel, Hallen aus Fassung 19). Die Räume selbst bleiben unverändert, nur das Schwarz drumherum wird ersetzt.
2. Acht neue Routen: je zwei in Grünwirr/Moor, Stufenland, Tieflicht und an der Splitterküste. Die alten Wege bleiben, wie sie sind; nur je ein Zugang wird angeschlossen. Jede Route hat einen eigenen Einfall und eigenen Grundriss, keine gleicht einer vorhandenen. Handlung um die vorhandene Geschichte herum, Texte auf dem vorhandenen Niveau, alte Spielstände müssen weiterlaufen.
3. Noch offen, vom Nutzer nicht beantwortet: Randfelder im Drehscheibenhof schließen, damit man die Scheibe drehen muss. Nicht ohne sein Ja ändern.

## NACHTRAG GRAS (Nachfrage des Nutzers, 27.12.2026)
Jede Route braucht genug hohes Gras. Maß sind die alten Routen mit 66 bis 77 Feldern. Zu knapp sind bisher: windallee 27, aschenstrand 29, glutpass 29, glaswueste 31, schwefelweg 35, treibsand 42. Beim Weiterbau mehr Gras pflanzen, passend zum Land. Zählen mit gras2.js.
OBSIDIANFELD (Wunsch des Nutzers: „Ja Gras Inseln mit Asche bedeckten Gras oder so“): fünf bis sieben Grasinseln zwischen dem schwarzen Glas, zusammen etwa 60 bis 70 Felder `,`, erreichbar über die Schneisen. Eigenes Bild: graues, mit Asche bedecktes Gras, nur an den Spitzen noch grün, beim Durchlaufen stäubt Asche auf. Mit 7 bis 8 Arten Level 45 bis 47, darunter eine seltene und eine nur nachts. Das aschebedeckte Gras auch auf den anderen Routen im Aschenland verwenden, damit das Land ein eigenes Gras hat. Spiegelrätsel darf dadurch nicht umgehbar werden.
RAND BESTÄTIGT (Nutzer, nach den Bildern von haus_t2, haus_g1, haus_g2: „ja, mach die anderen Räume auch so“): Maßstab ist /tmp/claude-0/s/377240241359/scratchpad/rand_zeig/stufenland_rand.png. Gilt für alle neuen Räume und Routen in allen Ländern, auch Hallen, Kaufhaus, Mühle, Gletscher, Sanduhr, Wrack, Turm, und danach für die alten Häuser. Umgebung ruhiger als der Raum, keine harten Kanten am Eingang.

## TESTTEMPO (Wunsch des Nutzers, 27.12.2026: Testläufe schneller)
Beim Durchspielen schneller.js aus dem Scratchpad einbinden (malt nur jedes 8. Bild). Lange Läufe in Teile von höchstens drei Minuten schneiden und von gespeicherten Ständen aus zwei Teile gleichzeitig laufen lassen. Nach jedem Teil sofort auswerten. Zum Schluss je Biotop eine Stichprobe mit echter Bildschleife in normalem Tempo.
Wenn ein Fehler nur mit schneller.js auftritt, mit MAL_JEDES = 1 gegenprüfen. Am Spiel selbst ändert sich nichts.

## ENTSCHEIDUNGEN DES NUTZERS (27.12.2026, etwa 15:30 UTC)
- Stufenland/Tieflicht dürfen als Fassung 20 auf main, sobald alles grün ist (gilt nur für diese Fassung).
- Drehscheibenhof: Randfelder schließen, damit die Scheibe nötig ist.
- Granita bleibt so stark, wie sie ist.
- Fundhafen: noch offen, der Nutzer wollte erst ein Bild sehen.

## NACHTRAG STÄDTE (Nutzer, 27.12.2026, nach dem Vergleich mit HeartGold)
Wortlaut: „so viel Platz … an sich schön … Sorge das es im Spiel dann so leer wirkt, zurückbauen würde ich nichts, aber Wahrzeichen machen schon Sinn … unsere Städte sehen nicht so richtig wie Städte aus“.
- Nichts zurückbauen: alle vorhandenen Häuser und Dinge bleiben.
- In der Spielsicht (15 x 10 Felder) zeigt fast jeder Ausschnitt nur ein Haus und viel Boden (Beleg: hf.png, Hohenfrost). Ziel: je Ausschnitt mindestens zwei bis drei Bauten oder eine geschlossene Kante aus Mauer, Zaun, Hecke, Marktstand.
- Lücken mit schlichten Reihenhäusern des Landes füllen (Seite an Seite, gemeinsame Wände, Torbögen, Durchgänge, Innenhöfe), Pflaster mit Bordsteinen statt Wiese oder Schnee zwischen den Häusern, Straßen mit klaren Kanten, ein richtiger Platz, Gassen von 1 bis 2 Feldern.
- Je Stadt genau ein Wahrzeichen, etwa doppelt so hoch wie jedes andere Haus, von weitem zu sehen.
- Grenze bleibt: höchstens 3 bis 4 Leute je Ausschnitt; dafür Bewegung durch Rauch, Fahnen, Wasser, Tiere.
- Zuerst Muster in EINER Stadt (Hohenfrost), Bilder zeigen, dann die übrigen drei. Dörfer bleiben locker und ruhig.

## EINBAU DER ORTE (27.12.2026, 19:45 UTC), verbindlich für alle, die Städte und Dörfer spielbar machen
Kürzel: Großwinden `gw`, Strohweiler `sw` (Goldheide); Hohenfrost `hh`, Daunendorf `dd` (Frostkamm); Tausendtor `tt`, Siebenbrunn `sb` (Flimmersand); Hammerglut `hg`, Rußheim `rh` (Aschenland).
Türnamen: In den Entwürfen (entwurf/<stadt>.js, entwurf/<stadt>_dorf.js, Feld `tore`) heißt jede Tür `haus_a`, `haus_b` … Im Spiel heißt der Raum `<kürzel>_haus_a`, `<kürzel>_haus_b` … (die alten Namen `haus_l`, `haus_b2` usw. sind schon vergeben). Rasthaus `rasthaus_<kürzel>`, Krämer `kraemer_<kürzel>`, Halle `halle_<land>`, Bad `<kürzel>_bad`, Odila `kartenhaus`, Rathaus Großwinden `rathaus` (Raum steht in js/05e_rathaus.js bzw. js/05e_hallen.js, prüfen und passend machen). Kaufhaus Allerlei (`kaufhaus1`) gehört NUR nach Großwinden, Tür `haus_i` bei 50,13. In Hohenfrost ist `kaufhaus_f` deshalb KEIN Kaufhaus, sondern `hh_markthalle`, in anderen Städten sinngemäß. Weitere Räume (Obergeschoss, Keller) bekommen einen Zusatz: `gw_haus_a_oben`.
Dateien je Land x:
- AUSSEN: js/05g_<x>.js (Karten Stadt und Dorf mit allen Türen, Toren, Leuten draußen, Dingen), js/08k_<x>.js (Ereignisse, Aufgaben, Ziele, Karte, Leben auf der Straße).
- INNEN: js/05g_<x>_innen.js (alle Innenräume beider Orte in INNEN_MEHR oder GEBIETE_MEHR, mit Bewohnern), js/08k_<x>_innen.js (Bilder der Räume, Umgebungen, Ereignisse in den Räumen).
AUSSEN und INNEN werden gleichzeitig von zwei Leuten gebaut. Die Namensliste oben ist die Schnittstelle. Wer was braucht, das der andere hat, schreibt es in die Datei S/orte/<x>.md (anhängen, nie überschreiben) und liest dort nach. INNEN legt in den ersten Minuten alle Räume mit Titel, Umriss und einem Bewohner als lauffähigen Rohbau an, damit AUSSEN die Türen prüfen kann. Zuerst steht in S/orte/<x>.md eine Liste: Tür, wer wohnt da, eine Zeile Macke.
