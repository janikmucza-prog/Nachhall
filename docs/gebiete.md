# Weitere Gebiete

Karten, Wesen und Leute stehen in `js/05d_gebiete.js`, Bilder, Stimmung und Ereignisse in `js/08_gebiete.js`. Beide hängen sich in die vorhandenen Dateien ein. An `js/05_welt.js` und `js/05b_bilder.js` (Groks Bereich) wurde dafür nichts geändert.

- Grünwirr, freiwillig: Moosgarten (nördlich von Wurzelheim), Flussaue (nördlich von Lianenfurt), Tempelhain mit Tempel in drei Etagen (nördlich vom Dickichtweg).
- Nebelmoor: Irrweg (Laternenrätsel), Stelzenried, Schilfsee. Zugang über das Südtor von Blätterdach, sobald das Wimmelzeichen da ist.
- Nebelmoor, zweiter Teil: Altried, Torfstich, Moorlager und der Glockenturm. Aufbau aller Biotope: `docs/biotope.md`.
- Stufenland, Tieflicht und Splitterküste stehen in `js/05a_biotope.js`, `js/08d_biotop_bild.js` und `js/08e_biotope.js`.
- Die Level im Nebelmoor (11 bis 18) passen zu den ersten drei bis vier Hallen. Alle Hallen und Meister stehen in `docs/hallen.md`.
- Tore in Groks Karten werden beim Laden an einer freien, erreichbaren Stelle in den Rand geschnitten. `node tools/kartentest.js` meldet, wenn das nach einer Kartenänderung nicht mehr geht.

## Update-Leiste

Jeder Spielstand merkt sich seine Fassung (`SP.fassung`). Kommt vom anderen Gerät ein Stand aus einer neueren, sagt `zuNeu` in `js/06_spiel.js` nur Bescheid, der Stand wird weder geladen noch überschrieben. Der Stand auf dem alten Gerät gilt ab da immer als der ältere (`WOLKE.zuNeu`), damit nach dem Neuöffnen der neuere geladen wird. Vor jedem Hochladen `node tools/version.js` aufrufen. Das erhöht die Nummer in `js/09_update.js` und `version.json`. Offene Spiele auf GitHub Pages merken das innerhalb einer Minute, zeigen die Leiste, speichern und laden neu. Im Claude Artefakt schreibt Claude zusätzlich den Eintrag `spiel/update` mit derselben Nummer. Prüfen mit `python3 tools/updatetest.py`.

## Wegkunst Schneise

Immes Zeichen schaltet sie frei. Alle Wegkünste stehen in `docs/hallen.md`.

## Entwicklungsstufen

Jede Familie hat ein Leitmerkmal an einem Ort (`LEIT` in `js/03_daten_wesen.js`, sonst nach Familie gewählt): Kamm, Keim, Horn, Schweif, Schultern, Schwingen oder Kragen. Es steckt schon klein in der ersten Stufe, wächst mit, und die letzte Stufe bekommt ein zweites Merkmal dazu. Geformt wird es nach dem Typ (`zier` in `js/02_wesen_gfx.js`). Dazu ändern sich Proportionen und Farben, und `GESTALT` gibt einzelnen Stufen einen ganz neuen Körper.

## Einzelstücke

96 Wesen (Pflanzen, Pilze, Tropfen, Flammen, Wolken, Frösche, Echsen, Schnecken, Igel, Pinguine, kleine Vögel, Robben, Schildkröten, Quallen, Kraken, Rochen, Eulen, die Wale und Urwurz) sind einzeln nach ihrem Chroniktext gezeichnet: `eigenNeu()` in `js/02_wesen_gfx.js`, ein Eintrag je Name in `W`, dazu der Name in `EIGEN_WESEN`. Koordinaten: x nach rechts, y vom Boden nach oben. Farben kommen weiter aus der Familie, `L` mit `auf(M)` (Bauch) fällt von hinten automatisch weg, Besonderheiten der Rückansicht stehen in `R`.

Noch nach Bauplan gezeichnet: Langhälse, Stelzvögel, Urzeitechsen, Zwerge, Masken, Glocken, Gongs, Totems, Kristalle, Sterne, Ritter, Wirbel und die Stimmgabel.

## Ausdruck der Wesen

In `js/02_wesen_gfx.js`: `HALTUNG` (je Bauplan und Stufe) und `HALTUNG_EIGEN` (von Hand je Name) lehnen, drehen, ducken oder hängen das fertige Bild. `augeFein` zeichnet die Augen je Stufe, `hautVon` wählt die Oberfläche (Fell, Federn, Schuppen, Stein, Blatt, Metall, glatt), `wesenPalette` hält zwei Hauptfarben und einen Akzent. Im Kampf atmen und blinzeln die Wesen (`maleWesen` in `js/07_kampf.js`), die Entwicklung läuft über `entwicklungsSzene`.

### Vierbeiner

`vierbeiner()` in `js/02_wesen_gfx.js` zeichnet alle 49 Vierbeiner. `VIER_ART` ordnet jeder Kreatur Tierart und Haltung zu, `TIERART` enthält die Maße, `GANG` die Stellung der vier Beine mit Gelenken. `BLICK` legt fest, welche Endformen freundlich oder stolz schauen, abgeleitet aus den Texten der Chronik.

### Alle übrigen Gruppen

`zweibeiner()` mit `ZWEI_ART`, `ZWEI_WER`, `STELLUNG` (Tierart, Maße, Haltung, Gegenstand), `vogelNeu()` mit `VOGEL_WER`, `VOGEL_ART`, dazu `golemNeu()`, `geistNeu()`, `drachenNeu()`, `faultier()` und `haiNeu()`. Alle nutzen `kopfWerk`: Kopfkoordinaten in Kopfgrößen, links ist vorn. In `GESTALT` (`js/03_daten_wesen.js`) sind mehrere runde Babys jetzt Jungtiere ihrer Familie.

Schlangen, Aale, Olme und Würmer: `schlangenNeu()` mit `bahn` (weiche Bahn durch Punkte), `rohr`, `rohrMuster` und `schlangenKopf`. Fische: `fischNeu()` und `haiNeu()`. Krebse und Skorpione: `krebsNeu()`. Neue Gruppen in `HANDGEBAUT` eintragen, damit Zufallszeichnung und Reifezeichen dort nicht mehr greifen.

Insekten und Spinnen (39): `insektNeu()` mit `kopf`, `fuehler`, `bein`, `haut` (Flügel mit Adern), `wurm`, `sprung`. Rückansicht: Gruppen in `HANDGEBAUT` zeichnen sie selbst, alle anderen laufen über `rueckenPlan()` aus PR #14.
