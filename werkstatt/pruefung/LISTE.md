# Große Prüfung, Reparaturliste

Geprüft auf 382575b, Kampfplätze und Prüfreihe auch auf 57d78cc. Der Besitzer hat dazu geschrieben: „Ja, behebe die Fehler wenn alles geprüft ist“. Das gilt für Teil 1. Teil 2 sind Vorschläge, darüber entscheidet der Besitzer.

Stufe: A = Stand verloren, Hänger oder Fortschritt unmöglich. B = deutlich falsch. C = klein.
Beleg: N = nachgestellt, G = nur gelesen.

## Teil 1: Fehler

### Speichern, Update (zuerst beheben)
| Nr | Stufe | Was, wie auslösen | Stelle und Ursache | Vorschlag | Beleg |
|---|---|---|---|---|---|
| S1 | A | Spiel in zwei Tabs: Der ältere geht in den Hintergrund und überschreibt den neueren Stand. Ebenso alte Fassung neben neuer (53 mit 5000 Münzen wird 52 mit 100) | 06_spiel.js `speichern` (ab 139), `sichern` (574): schreibt immer, mit frischer Zeit | vor dem Schreiben `gespeichert` im Speicher lesen. Neuer als das, was dieser Tab zuletzt geladen oder geschrieben hat: nicht schreiben, sondern fragen | N, Stelle gegengelesen |
| S2 | A | Zwei Geräte am Konto: iPad bleibt offen, Handy spielt weiter, iPad weglegen schreibt den alten Stand ins Konto, Handy lädt ihn ohne Frage | 06_spiel.js `wolkeSchreib` (132), Konto wird nur beim Start gelesen | vor `doc.set` lesen und `t` vergleichen, beim Zurückkommen neu lesen, bei neuerem Stand fragen | N (Konto nachgebaut), Stelle gegengelesen |
| S3 | A | Update bei vollem oder gesperrtem Speicher lädt neu, obwohl nicht gespeichert wurde | 09_update.js:20 bis 25 `updateLaden` beachtet das false von `speichern()` nicht | bei false nicht neu laden, sondern melden | N, Stelle gegengelesen |
| S4 | B | Automatisches Speichern scheitert ohne Hinweis | 06_spiel.js `speichern(true)` | einmal deutlich melden, auch beim Start | N |
| S5 | B | „Speichern und neu laden“ mitten im Gespräch: Flagge gesetzt, Belohnung fehlt für immer (Rasmus in hohenfrost) | 09_update.js:21 prüft nur `K`. Muster Flagge, Rede, Gabe: 08k_frost.js:211, weitere nur gelesen: 08i_frost:633, 08b_geschichte:114, 08c_aufgaben:104, 08k_heide_innen:459, 08k_sand:156, 08k_sand_innen:292, 425, 469, 08i_heide:352 | Knopf wartet auf `sperre === 0` | N |
| S6 | B | Automatisches Update lädt mitten im kleinen Spiel und im Tempel neu | 09_update.js:29 | auch auf `!SPIELE.lauf && !GLUTFLUT.lauf` warten | N |
| S7 | C | Update-Leiste verdeckt im Vollbild die obersten 48 Punkte (updatetest schlägt fehl) | index.html, 09_update.js | Bild um die Leiste nach unten schieben | N |

### Zu zweit
| Nr | Stufe | Was, wie auslösen | Stelle und Ursache | Vorschlag | Beleg |
|---|---|---|---|---|---|
| Z1 | B | Gast schließt die App ganz und kommt mit demselben Code 15 Minuten lang nicht zurück | 08x_zuzweit.js:77, Marke liegt in sessionStorage | im Zustand `kurzweg` anklopfen lassen und den Gastgeber fragen, oder localStorage | N |
| Z2 | C | Geschenk weg, wenn der andere im selben Moment geht | 08x_zuzweit.js:56, `schluss` leert `gaben` | in `schluss` zurückgeben | N |
| Z3 | C | Geschenk doppelt, wenn der Empfänger vor der Bestätigung neu lädt | 08x_zuzweit.js:53 | letzte Nummern in sessionStorage | N |
| Z4 | C | Tempel und kleines Spiel gleichzeitig gefragt: beides startet | 08y_glutflut.js:32, 08z_spiele.js:41 | eine gemeinsame Bitte | N |
| Z5 | C | Geschenke ohne Grenze, nur mit verändertem Spiel | 08x_zuzweit.js | höchstens eines je Sekunde | N |
| Z6 | C | Tastatur: gehaltene Taste läuft nach Fokusverlust weiter | 06_spiel.js:565 `alleLos` | auch `gehalten` leeren | N |

### Kampf (js/07_kampf.js, wenn nicht anders genannt)
| Nr | Stufe | Was, wie auslösen | Stelle und Ursache | Vorschlag | Beleg |
|---|---|---|---|---|---|
| K1 | B | Erster Kampf gegen Bo nicht zu gewinnen: 0 Siege in rund 17.000 Kämpfen mit allen drei Startern | 06_spiel.js:355. Bo hat den Gegentyp und dessen Attacke schon auf Level 5, zwei Treffer reichen ihm | Nur seine zwei schlichten Attacken: Siege Knospel 65 %, Zündel 72 %, Plitsch 21 %. Plitsch ist damit noch zu schwer, mit Level 4 sind es 98 bis 100 %. Ziel: alle drei Starter etwa 60 bis 80 % | N |
| K2 | B | Trainer und Wilde wählen Attacken mit mehreren Treffern nie (0 von 1.705 Zügen) | :205 waehleGegner zählt die Treffer nicht | `if (h('mehrfach')) p *= 2.6;`. Nur zusammen mit Stärke 25 statt 40 für diese Attacken, sonst werden alle Trainer viel härter (40 schlägt Stärke 90 zu 94 %, 25 zu 55 %) | N |
| K3 | B | Dröhnen endet nicht nach drei Runden, wenn der Betroffene nur angreift | :127 und :196. Zähler sinkt nur bei misslungener Zustandsattacke | in die Liste in :196 aufnehmen, Zählen in :127 streichen | N |
| K4 | C | Verlorene Revanche behält Erfahrung, KP sind wieder voll, beliebig oft | 08l_revanche.js merken/zurueck | ep, lv, ueb, Attacken mit merken und zurücksetzen | N (Hüter: G) |
| K5 | C | In der Runde mit einem K.o. entfällt das Rundenende: Erz-Feld halbiert danach nicht, Brand und Fäule tun nichts | `if (K.ich.k.kp > 0 && K.er.k.kp > 0) rundenEnde` | rundenEnde für jede Seite, die noch steht | N, Folgen G |
| K6 | C | Umranken hilft dem Spieler nie, weil Gegner nicht wechseln und nicht fliehen | :236 | zusätzlich ein Sechzehntel KP je Runde | G |
| K7 | C | Auf Level 100 einmal abgebrochene Entwicklung kommt nie wieder | :365, :372 keinEvo | `k.keinEvo === k.lv && k.lv < 100` | N |
| K8 | C | Fluchtchance fällt nach vielen Versuchen plötzlich auf 4 bis 7 % | :263 `% 256` | streichen | N (gerechnet) |

### Menü, Bedienung, Speichern
| Nr | Stufe | Was, wie auslösen | Stelle und Ursache | Vorschlag | Beleg |
|---|---|---|---|---|---|
| M1 | A | „Neues Spiel“, dann 10 bis 12 Mal A: alter Stand ist weg, ohne Sicherung | 06_spiel.js:402 Nachfrage steht auf Ja, :405 kein Zurück | Start auf „Nein“ (`frage(..., null, 1)`), Name und Spielzeit des alten Stands nennen, ihn als `…_alt` aufheben, Zurück in der Namenwahl | N |
| M2 | B | Steuerkreuz: Daumen rutscht von links auf runter, Figur läuft weiter nach links | 06_spiel.js:526 bis 530, jede Taste hört nur auf pointerdown | Kreuz als eine Fläche, bei pointermove Richtung aus der Lage zur Mitte, kleine tote Zone | N |
| M3 | B | Team, Gehege oder Laden geändert, App ohne X weggewischt: nicht gespeichert | 06_spiel.js:574 `sichern` verlangt sperre === 0 | auch sichern, wenn Lager oder Laden offen ist | N |
| M4 | B | Unter 360 px Breite liegt B auf dem rechten Pfeil (320: 40 von 54 px) | index.html:25, :31 | `--k` unter 360 px verkleinern, 320 in fingertest.py aufnehmen | N |
| M5 | C | „Ton aus“ schaltet auch die Musik stumm, Schalter zeigt weiter „an“ | 06_spiel.js:33 bis 42, 08s_team.js:311 | getrennt prüfen | N |
| M6 | C | „Speichern“ im Lager ohne sichtbares Zeichen, wenn dort schon „gerade eben“ steht | 08s_grund.js:145 | `LG.sage('Gespeichert.', 'gut')` | N |
| M7 | C | A und B leuchten beim Drücken nicht auf | index.html:30, :31 stärker als `.t.an` | `#ta.an, #tb.an { background: #d8a84a; }` | N |
| M8 | C | Verkaufen: zwei schnelle Tipps verkaufen zwei teure Dinge, das erste Ding ist schon gewählt | 08s Laden | anfangs nichts gewählt | N |

### Laden, Speicher, Ton
| Nr | Stufe | Was, wie auslösen | Stelle und Ursache | Vorschlag | Beleg |
|---|---|---|---|---|---|
| T1 | B | Wechsel in eine große Stadt bei 5 Mbit: über 5 s dunkel, dann alte Zeichnung | 08t_land.js:19 LAND_WARTEN 1,5 s | 8000, nach 1 s „Gleich da“. Fehlt das Bild wirklich, sofort die alte Zeichnung wie bisher | N |
| T2 | B | Leinwände wachsen bis 464 MB, wenn man alle Karten besucht | R.gross in 08k_sand_innen.js:864, 08k_heide_innen.js:715, 08k_asche_innen.js:776, BODEN in 08j_kaufhaus.js:668, 08t_land_bildkarte.js:39, freigeben in 08t_land_innen.js:205 | freigeben leert auch R.gross und BODEN, Außenkarten nur die letzten 8 behalten | N |
| T3 | B | Nach Anruf oder Siri bleibt der Ton stumm (Zustand `interrupted`) | 06_spiel.js:511, :523 wecken nur bei `suspended` | `if (AC && AC.state !== 'running') AC.resume()` | N (Zustand nachgestellt, nicht auf echtem Gerät) |
| T4 | B | Ton angehalten: Noten stauen sich und kommen zugleich als Knall | ton() 06_spiel.js:33 | zurückkehren, wenn AC nicht läuft | N |
| T5 | B | Ein Skript lädt nicht: schwarzes Bild oder halbes Spiel ohne Meldung | index.html | error-Lauscher vor dem ersten Skript, Meldung mit „Neu laden“, Spiel nicht starten | N |
| T6 | C | Musik läuft im Hintergrund weiter | 06_spiel.js:571 | bei visibilitychange suspend und resume, mit T4 zusammen | N |
| T7 | C | Aus einem gf_-Raum nach draußen gesetzt: ein Bild fällt aus, `reading 'width'` in baumDing. Auch Z und LI in schnelltest.py schlagen deshalb fehl | 08t_land.js:247, entscheide(k) läuft nur für den Raum, nicht für die Karte davor | nach `alt(id, …)` auch für W.karte laden und entscheiden, falls sie nicht k ist | N |

### Texte
| Nr | Stufe | Was | Stelle | Vorschlag | Beleg |
|---|---|---|---|---|---|
| X1 | B | Ranken im Dickichtweg: Hinweis nennt „Statusseite“, die es nicht mehr gibt | 08_gebiete.js:292 | „Wer das kann, steht im Menü bei den Zeichen unter Wegkünste.“ | N |
| X2 | C | Frostbiss und Brand: unklar, wessen Treffer schwächer werden | 08s_team.js:39, :40 | „Seine speziellen Treffer sind dann nur halb so hart.“ und entsprechend bei Brand | N |
| X3 | C | Banner „Neues Ziel“ schneidet nach drei Zeilen ab | 08b_geschichte.js:306 | fünf Zeilen | N |
| X4 | C | Winterra: Antwort ragt in den Rahmen | 08i_frost.js:701 | `x: 92, w: 144` | N |
| X5 | C | Vera Gessen nennt sich Hüterin von Fundhafen, sie ist Meisterin | 08g_hallen.js:122 | „Meisterin von Fundhafen“ | N |
| X6 | C | „Auf dem Sockel liegt ein paar Schritte“ | 08g_hallen.js:94, :98 | eigener Satz für diesen Fund | N |
| X7 | C | Flussaue 20,3: „Eine Flasche“, man bekommt zwei | 05d_gebiete.js:19 | „Zwei Flaschen haben sich …“ | N |
| X8 | C | Vier Sprachfehler: „im Nest eines Träller“, „flicht“, „Montag Nachmittag“, „Zwei Weckwurz“ | siehe sprachfehler.md | siehe dort | G |
| X9 | C | Beutel: Text zur Ratsglut zu lang, BE in schnelltest.py schlägt fehl | 08s_texte.js:106, 08w_feuerbuch.js:9 | kürzen | N |
| X10 | C | Anrede gemischt: 08l_revanche.js:339 und 08j_kaufhaus.js:581 | dort | duzen | G |

### Bilder und Werkzeuge
| Nr | Stufe | Was | Stelle | Vorschlag | Beleg |
|---|---|---|---|---|---|
| B1 | B | Rückseiten von Teichlord, Prunkrad, Zephyra, Tiefenahn passten nicht. **Schon behoben** auf claude/figuren-wesen-design, 2c25d6e | js/02e_gemalt.js | nur diese Datei übernehmen, sonst war sie gleich mit deiner | N |
| B2 | C | sg_platz, schonung, stillwasser, mooshang ohne gemalten Kampfplatz | 08t_kampfplatz.js, `k.sg` | dschungel, stillwasser moor. Falls das Absicht ist, so lassen | N |
| B3 | C | tools/kartenbild.js bricht mit „Tainted canvases“ ab | chromium.launch ohne --allow-file-access-from-files, wartet nicht auf LANDBILD | beides ergänzen | N |
| B4 | C | tools/kartentest.js meldet 11 Fehler zu gf_ | siehe Abschnitt Geschichte | | |
