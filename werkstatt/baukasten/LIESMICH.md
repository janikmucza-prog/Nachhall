# Baukästen: gemalte Teile für alle Karten

* Je Landschaft ein Ordner: `stuecke.json` (Beschreibungen), `wahl.json` (gewählte Bilder), `kacheln.json` (Bodenflächen), `plan.json` (welches Teil an welche Stelle kommt).
* Malen: `ORDNER=<Ordner> KOPFDATEI=... python ../unterblau/mal.py KONTO STARTZAHL name ...`, verkleinern: `ORDNER=<Ordner> python ../unterblau/klein.py`, Bodenflächen: `python kacheln.py <Ordner>`.
* `probe.js` hängt die Teile zur Probe an `baumDing`, `busch`, `zubehoer`, `hochBild`, `kartenTeile` und `zeichneKarte`. Kartenraster, Wege, Türen und Figuren bleiben unverändert. Im Spiel ist davon noch nichts.

## Grünwirr (Startwelt) ist Dschungel
`gruenwirr/` enthält Bananenstauden, Urwaldriesen mit Lianen, Riesenblätter, Palmen und Blüten. Die Häuser liegen in `werkstatt/haeuser/wurzelheim`, `lianenfurt` und `blaetterdach`, die Zuordnung steht in `plan.json` unter `haus` (Ortsname, dann Hausart und Saat).
`probe.js` verlegt den Boden: zwei Wiesensorten, Weg mit Steinen und ausgefranstem Rand, Halme am Weg. Häuser bekommen Schatten nach rechts, einen dunklen Fuß, Pflanzen vor der Wand und einen Trampelfleck vor der Tür. Blätterdach liegt in den Kronen und bekommt überall Stege.
Neue Ladezeiten und Prüfungen gehören zum Einbau, `probe.js` ist nur ein Entwurf.
Reihenfolge für die Häuser: `klein.py`, dann `haeuser/putzen.py` (nur die Häuser, die im Verlauf dort genannt sind), dann `haeuser/lichter.py`. Lichtpunkte stehen in `liste.json` unter `licht` als [x, y, halbe Breite].
Gemessen auf dem Rechner hier, Karte aufbauen alt gegen neu: Wurzelheim 0,82 / 0,34 s, Moosgarten 0,43 / 0,63 s, Blätterdach 0,75 / 1,22 s, Liegeriese 0,96 / 1,49 s. Ein Einzelbild braucht unverändert rund 3 bis 5 ms.

## Splitterküste und Moor
`plan.json` der Küste hat `"sand": true`: Weg und Boden sind dort beide sandfarben, `probe.js` trennt sie am Farbstich. Fundstücke im Sand (`f_*`) stehen unter `streuen`.
Das Spiel färbt Teile für Moor und Küste nachträglich um (`umfaerben`) und ersetzt an der Küste die Häuser. `probe.js` nimmt gemalte Bilder davon aus und setzt die gemalten Häuser in derselben Reihenfolge ein.

## Unterblau
`plan.json` ordnet je Karte Boden, Wand, Rand und Kampfgras zu. Korallen heißen `kor_FORM_FARBE_GRÖSSE` (k, m, g), `licht` und `licht2` sind die leuchtenden für die Tiefe. Häuser heißen `h_*`, der Fußpunkt in `liste.json` ist die Türmitte.
Farbfassungen entstehen beim Verkleinern: `reihe` in `wahl.json` legt die Helligkeit auf eine eigene Farbreihe, `dreh` dreht den Farbton. `klein.py NAME ...` rechnet nur diese Stücke neu.

## Flimmersand

Ordner `sand/`: 8 Karten draußen und 4 Kammern der großen Sanduhr. Probebilder liegen als `sand/karten/NAME.entwurf.png`.

- `karte.py NAME ZIEL [FIGUREN]` setzt eine Karte draußen zusammen, `sanduhr.py` eine Kammer. Was wo steht, sagt `karten/NAME.json`, das Raster steht in `karten/NAME.plan.json`.
- `ausschneiden.py` schneidet die gemalten Teile zu, `haus.py` die Häuser und Sachen der beiden Orte. Bildgröße, Lage und Türen bleiben wie im alten Bild (`stadt/ORT/ID.png`, neu in `haeuser/ORT/ID.png`).
- Tausendtor: Sieben Häuser zum Betreten haben eine neue Form (Kochtopf, Ammonit, Teppichrollen, Sonnenschirm, Teekanne, Öllampe, Dattelpalme, siehe `haeuser/zeilen.json`), die übrigen behalten ihre alte Form in neuer Malweise. Die Häuserzeilen dahinter sind ganz neu. Stadtmauer, Pflaster und Teich sind noch das alte Bild.
- Siebenbrunn: Alle sieben Häuser behalten ihre Form in neuer Malweise.
- Rippen im Knochental (`rippen`) sind Bögen, unter denen man durchgeht. Oasen (`oasen`) sind einzelne Bilder, damit die falschen verschwinden können. Inseln im Treibsand heißen `felsen`.
- In der vierten Kammer fehlt das große Wesen auf dem Probebild, es kommt aus dem laufenden Spiel.
- Prüfen: `pruefen.py NAME FIGUREN` nennt die Felder, die zu sperren sind. `fuss.py` prüft die Häuser. In der Glaswüste wird ein einzelnes Feld (27,17) hinter dem Glasofen unerreichbar.

## Altried: Glockenturm, Dächer, Schornsteine

Ordner `moor/turm/`: `glockenturm.png`, `dach1.png`, `dach2.png`, `schornstein.png` ersetzen `EXTRA_BILD.turm`, `dach`, `schornstein` in Altried. Fuß und Mitte bleiben wie bisher, Probebild `altried.entwurf.png`. Weil der Turm breiter ist, rücken die versunkenen Reste zur Seite: `['dach',2,9]` (Bild 1), `['dach',17,14]` (Bild 2), `['dach',7,20]` (Bild 1), `['schornstein',10,5]`, `[24,8]`, `[9,12]`, `[21,19]`. Die Alte Schule (`alte_schule.png`, 211 mal 174, Tür bei x 105) ersetzt die aus `haeuser/altried/`, Unterkante wie bisher, Fensterlichter in `liste.json`. Neu schneiden mit `schnitt.py`.

## Innenräume

Ordner `innen/bilder/`: alle 189 Räume neu gemalt, je Raum ein Bild in Originalgröße (Name gleich Karte). Vom Besitzer abgenommen und seit Fassung 45 im Spiel. Danach noch einmal genau ausgerichtet: Das Malprogramm hatte die Bilder um bis zu 13 Punkte verschoben, `rueck.py` schiebt sie zurück. Wer die Bilder vorher geholt hat, muss sie neu holen.

- **Was im Bild steckt:** Boden, Wände, Möbel und der gemalte Rand. **Nicht im Bild:** Figuren, Fundsachen (Beutel) und alles, was der Raum laufend selbst zeichnet (`leben`: schlafende Riesentiere, Uhrzeiger, Mühlrad, Glocken, Badegäste, Flammen). Das muss beim Einbau weiter obendrauf gezeichnet werden. Der gemalte Rand dagegen (die Zeichnung mit y = -1e6 aus `08j_umgebung.js`) ist schon drin.
- `bewegt.json`: `eigenes_leben` = Räume, deren `leben` weiterlaufen muss, `dinge` = weitere Räume mit bewegten Feldern (dort steckt der erste Zustand im Bild, also das bewegte Ding nicht ein zweites Mal davor setzen).
- **Was vor der Figur steht**, lässt sich mit den Umrissen der alten Dinge (`teile.dinge`) aus dem neuen Bild schneiden. Die Plätze stimmen nach dem Ausrichten bis auf etwa einen Punkt.
- **Kleine Abweichungen:** Einige Schildchen an der Wand sind leer oder ein Bild geworden (`hg_haus_j`, `hg_esse`, `rh_haus_d`, `hg_haus_c`), in `hh_haus_c` fehlt die rote Tasse im Eis, in `tt_haus_f` steht oben links eine Kanne statt der Torte.
- **Neu malen:** `werkzeug/leer.js` holt die leeren Räume aus dem Spiel (gehört nach `tools/`), `vorbereiten.py` legt die Vorlagen an, `texte.txt` beschreibt jeden Raum, `wahl.json` nennt den gewählten Versuch, `fertig.py` verkleinert und gleicht die Farben an, `vergleich.py` zeigt die auffälligsten Unterschiede zum alten Raum. Rohbilder und Vorlagen liegen nicht im Projekt.

## Aschenland

Ordner `asche/bilder/`: alle 12 Karten neu gemalt, je Karte ein Bild in Originalgröße (Name gleich Karte), dazu `krater1_kalt`, `krater2_kalt`, `krater4_kalt` für die Zeit vor `asche_fertig`. Vom Besitzer abgenommen, vom Hauptbau eingebaut.

- **Nicht im Bild (weiter obendrauf zeichnen):** alles aus `asche.dinge` (Wellen, Rauch, Säulen und Trittsteine, Dampf, Flammen auf den Schalen, Lichtstrahlen, Kokel, Herz im Lavasee, Dinge im Nest), Figuren, Funde und die Einzelstücke, die ihren Zustand wechseln.
- **Einzelstücke** in `asche/ding/`, gleiche Bildgröße wie die alten in `EXTRA_BILD`, ohne Schatten: `schale0` bis `schale3` (Mond, Tropfen, Stern, Flamme), `spiegel` und `spiegel_sonne` (für alle vier Plätze, die alte Drehung fehlt), `prisma` und `prisma_hell`, `windspiel`, `winde`, `decke` und `decke2` (gefaltet), `schiff`, `burg` und `burg_warm`, `haufen`, `staffelei` und `staffelei_warm`, `mann` und `mann_warm`, `nest` (mit Ei) und `nest2`, `perle` (leere Schale, die runde Perle zeichnet das Spiel), `glutnest`. Phönax bleibt sein Wesenbild.
- **Fest im Bild:** Schlund, Wrack, Fernrohr, Handtuch.
- **Beim Einbau beachten:** Rußheims Häuser stehen abends auf Beinen (`08k_asche.js`), dafür müssen sie aus dem Bild geschnitten werden. Krater, Glutpass und Nest haben eine Ebene vor der Figur (`k.tiefe`). Lava bewegt sich. Rauchplätze in Hammerglut sind fest.
- **Neu malen:** `rand/` hat die Felsen und Bäume für den Rand, `vorbereiten.py` legt Vorlagen an, `zwei.py` den feineren zweiten Durchgang, `fertig.py` richtet aus und gleicht die Farben an, `flicken.py` bessert danach Hammerglut nach, `kalt.py` macht die erloschenen Krater, `ding.py` schneidet die Einzelstücke zu.

## Park

Ordner `park/bilder/`: alle 10 Karten neu gemalt, Name gleich Karte, Originalgröße, dazu `sg_platz_offen`. Vom Besitzer abgenommen, dem Hauptbau übergeben.

- **Wartplatz:** `sg_platz` = die sechs Ländertore zu (mit Seil und Zettel), `sg_platz_offen` = alle offen (Wimpel, Farben und Bäume des Landes). Wo sich im Spiel nichts ändert, sind beide Bilder Punkt für Punkt fast gleich. Je offenem Tor einen weichen Kreis um `TOR[id]` aus dem offenen Bild einblenden, zwischen zwei nahen Toren gilt das nähere (wie in `platzBoden`).
- **Einzelstücke** in `park/ding/`, Bildgröße wie im Spiel: neun Fundstücke für die Sockel (Name gleich Zone, ersetzt `stueckBild`), `hoehle` und `hoehle2` (`sgHoehle` v 0 und 1), `ohr` (`sgOhr`), `ansitz` (`sgAnsitz`), `kahn` (`sgKahn`). Diese Extras sind **nicht** in den Kartenbildern.
- **Weiter live zeichnen:** Korn im Kornmeer (die vorhandenen Büschel passen gut auf den neuen Acker), Fährten im Schnee, Wasser, Schatten und Leuchten im Riff, Ringe im Sand, Gluten, Köder auf den Stellen, Figuren und Wesen.
- **Neu malen:** Werkzeug aus `asche/` mit `ORT=<Pfad>/park` (`vorbereiten.py`, `fertig.py`), dann `park/platz.py LEER` für den Wartplatz und `park/ding.py` für die Einzelstücke. Der zweite Durchgang (`zwei.py`) war hier schlechter und wird nicht benutzt.

## Glut und Flut (Wurzeltempel)

Ordner `glutflut/`, Auftrag und Maße: `docs/glutflut.md` im Hauptbau. Vom Besitzer abgenommen, dem Hauptbau übergeben.

- **Räume** `bilder/gf_wurzel1` bis `gf_wurzel4`, 608 breit, genau nach `plan.json` (Abschrift aus `js/05n_glutflut.js`). Säulen und Türschwelle sind im Bild, alles andere ist leerer Boden.
- **Einzelstücke** `ding/`: alle Namen und Maße wie bestellt, dazu `rand_oben`, `rand_links`, `rand_unten`, `rand_rechts` (je 32 x 32, durchsichtig). Das ist der Steinrand der Becken: auf das Beckenfeld legen, wo kein gleiches Becken anschließt. Ausgenommen sind Stege, Mauern links und rechts sowie die Oberkante von Feuer. Ohne Rand liegen die Becken wie Teppiche auf dem Boden.
- **Höhen:** Steine etwa 15 Punkte über die Unterkante des Felds setzen, sonst verdeckt ein Tor im Feld darunter sie. Feuer von oben nach unten zeichnen, die Spitzen ragen 8 Punkte ins Feld darüber. Nebeneinander liegende Feuer mit verschobenem Bild (`(x+y)%4`) laufen lassen.
- **Einfärben:** nur die hellen Punkte (Helligkeit über 165) malnehmen, dann bleiben Rahmen und Wurzeln, wie sie sind. So macht es `probe.py`, das einen Raum zum Anschauen zusammensetzt.
- **Neu malen:** `leer.py` (Vorlagen aus dem Plan), `vorbereiten.py` und `fertig.py` aus `asche/` mit `ORT=<Pfad>/glutflut`, danach `raum.py`. Einzelstücke: `skizze.py`, malen, `ding.py`.

## Glut und Flut (Lichttempel, Farbentempel) und kleine Spiele

Gleicher Ordner `glutflut/`, nach der Wunschliste des Hauptbaus. **Vom Besitzer noch nicht für das Spiel freigegeben.**

- **Räume** `bilder/gf_licht1` bis `gf_licht4` und `gf_farbe1` bis `gf_farbe3`, Plan mal 32 Punkte. Im Bild sind nur Boden, Mauern, Säulen und Türschwelle. Das Dunkel (`#`) ist normaler heller Boden, das Spiel legt es darüber. Augen in der Außenmauer und Fenster liegen auf Mauer.
- **Säulen sind hier kurze Stümpfe**, die genau in ihr eigenes Feld passen. Sonst lägen Feuer, Wasser und Platten vom Feld darüber auf der Säule.
- **Lichttempel** in `ding/`: `lampe_rechts/links/oben/unten`, `spiegel_a/b` (goldener Rahmen, drehbar), `spiegelfest_a/b` (grauer Stein, fest), `auge_zu/auf` je 32 x 40, `fenster` 32 x 48.
- **Zusätzlich, nicht bestellt:** `tor_stein` und `tor_stein_offen`, 32 x 48, das Tor ohne Wurzeln für Licht- und Farbentempel. Gleiche Lage und gleiches Einfärben wie `tor` und `tor_offen`. Ohne Umbau geht das alte Tor weiter.
- **Andenken** in `ding/`: `gf_prisma` (Streuglas), `gf_knopf` (Wendeknopf), je 32 x 32 wie die anderen Gegenstände.
- **Kleine Spiele** in `spiele/`: `spurboden` 464 x 272 (ganze Fläche für die Leuchtspur, jede Platte liegt genau auf ihrem 16er Feld), `steinblock` 16 x 16 (dazu `steinblock_gross` 32 x 32). Labyrinth je 32 x 32: `labboden` und `labdach` (Wand von oben, beide kacheln in alle Richtungen), `labwand` (Wandfront, kachelt waagerecht), `labtor_zu`, `labtor_auf`, `schluessel`, `falltuer`.
- **Anschauen:** `probe.py gf_licht1 ziel.png`. **Nachmessen:** `lage.py licht gf_licht1 fertig` sagt, um wie viele Punkte das Bild gegen den Plan verschoben ist (alle sieben im Mittel höchstens 2).
- **Neu malen:** `leer2.py`, dann `asche/vorbereiten.py` und `asche/fertig.py` mit `ORT=<Pfad>/glutflut/licht` oder `farbe`, danach einmal `stumpf.py`. Einzelstücke: `skizze2.py`, malen, `ding2.py`.
