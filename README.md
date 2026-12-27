# Nachhall

Eigenes Sammel-Rollenspiel für den Browser, spielbar am iPad mit Touch Steuerung. Arbeitstitel.

Name, Kreaturen, Figuren, Karten, Texte, Grafik und Musik sind eigene Schöpfungen. Das Regelwerk folgt den bewährten Regeln des Genres.

## Spielen

`index.html` im Browser öffnen. Es gibt keinen Build Schritt, die Seite lädt die Skripte aus `js/` direkt.

## Stand

Spielbar ist die ganze Geschichte: Grünwirr, Nebelmoor, Stufenland, Tieflicht und Splitterküste mit Finale und drei Enden. Dazu 386 Kreaturen, 114 Karten, 38 Aufgaben, eine Halle je Biotop, acht Wegkünste und der Rat der Hüter. Kämpfe, Binden mit Siegeln, Entwicklungen, Zustände, Rasthaus, Krämer, Chronik, Tagebuch, Tageszeit und Speichern laufen.

Die 330 Attacken, die Typentabelle, die Chroniktexte, die Dialoge und Ilvas Briefe liegen als JSON in `inhalte/`. Das Spiel liest sie über `js/00_inhalte.js`. **Nach jeder Änderung in `inhalte/` einmal `node tools/inhalte.js` ausführen**, sonst spielt das Spiel den alten Stand.

## Aufbau

| Pfad | Inhalt |
|---|---|
| `index.html` | Die Spielseite mit Touch Tasten |
| `js/00_inhalte.js` | Erzeugt aus `inhalte/*.json`, nicht von Hand ändern |
| `js/01_gfx.js` | Pixelraster, Farben, Formen |
| `js/02_wesen_gfx.js` | Zeichnet alle Kreaturen aus Bauplänen (128 Punkte, im Kampf von hinten 192) |
| `js/03_daten_wesen.js` | Die 386 Kreaturen: Namen, Typen, Baupläne, Werte |
| `js/04_daten_kampf.js` | Typen, Zustände, Lernlisten, Gegenstände, Formeln |
| `js/05_welt.js` | Karten, Figuren, Schilder |
| `js/05b_bilder.js` | Bilder der Welt: weich geformter Boden, Wald aus großen Bäumen, Häuser, Zubehör, Figuren, Kampfhintergrund |
| `js/06_spiel.js` | Ablauf: Welt, Menüs, Speichern, Ton |
| `js/07_kampf.js` | Kampf: alle Bausteine der Attacken, Zustände, Felder, Animationen |
| `fonts/` | Schrift DotGothic16 (SIL Open Font License) |
| `inhalte/` | Attacken, Typentabelle, Signaturen, Chronik, Dialoge, Briefe |
| `docs/` | Welt, Kreaturenliste, Format der Attacken, Kampfregeln |
| `tools/` | Vorschau der Kreaturen, Tests |

## Testen

Hallen und Wegkünste sind in `docs/hallen.md` beschrieben. Wer ein neues Biotop baut, beginnt mit `docs/biotop_bauen.md`.

`python3 tools/schnelltest.py` treibt das Spiel Bild für Bild an und prüft Entwicklung, Binden, Halle, Niederlage, Speichern, Trainer, Krämer, jeden Baustein der Attacken, Briefe und Leute sowie Zufallstasten auf allen Karten. `node tools/lerntest.js` prüft die Lernlisten, `node tools/inhalte.js --pruefe` den Stand von `js/00_inhalte.js`. `python3 tools/spieltest.py` spielt den Anfang im echten Tempo und legt Bilder in `shots/` ab. Beide brauchen Python mit Playwright und Chrome.

## Karten ansehen und prüfen

`tools/weltvorschau.html?karte=wurzelheim` zeigt eine Karte ohne Spiel. `node tools/kartentest.js` prüft Tore, Figuren, Schilder und ob alles erreichbar ist.

Karten sind Zeichenraster in `js/05_welt.js`. Die Zeichen stehen dort im Kopf erklärt. Häuser entstehen aus zusammenhängenden Feldern `R`, `W` und einer Tür `D`. Welches Haus gemalt wird (Heim, Rasthaus, Krämer, Zelt, Halle), ergibt sich aus dem Ziel der Tür.

## Kreaturen ansehen

`tools/vorschau.html` im Browser öffnen. Mit `?von=1&bis=100&sc=3` lässt sich der Ausschnitt wählen.
