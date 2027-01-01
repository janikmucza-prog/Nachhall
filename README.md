# Nachhall

Eigenes Sammel-Rollenspiel für den Browser, spielbar am iPad mit Touch Steuerung. Arbeitstitel.

Name, Kreaturen, Figuren, Karten, Texte, Grafik und Musik sind eigene Schöpfungen. Das Regelwerk folgt den bewährten Regeln des Genres.

## Spielen

`index.html` im Browser öffnen. Es gibt keinen Build Schritt, die Seite lädt die Skripte aus `js/` direkt.

Laufen mit Steuerkreuz, Pfeiltasten oder Ziehen auf dem Bild. Ein kurzer Druck auf Kreuz oder Tasten dreht die Figur nur auf der Stelle, gehalten läuft sie los (`DREHZEIT` in `js/06_spiel.js`). Wer schon in die Richtung schaut oder gerade läuft, läuft ohne Verzögerung. Gegen eine Wand drücken zählt nicht als Laufen.

## Stand

Spielbar ist die ganze Geschichte: Grünwirr, Nebelmoor, Stufenland, Tieflicht und Splitterküste mit Finale und drei Enden, dazu vier vergessene Länder (Goldheide, Frostkamm, Flimmersand und Aschenland) und Unterblau am Meeresgrund. Insgesamt zehn Biotope, 407 Kreaturen (vier davon schlüpfen nur aus Eiern), 306 Karten, davon 198 Innenräume, 84 Aufgaben, zehn Hallen mit je einem Hüter, vier Meister, acht Wegkünste und der Rat der Hüter. Kämpfe, Binden mit Siegeln, Entwicklungen, Zustände, Rasthaus, Krämer, Chronik, Tagebuch, Tageszeit und Speichern laufen.

Die 330 Attacken, die Typentabelle, die Chroniktexte, die Dialoge und Ilvas Briefe liegen als JSON in `inhalte/`. Das Spiel liest sie über `js/00_inhalte.js`. **Nach jeder Änderung in `inhalte/` einmal `node tools/inhalte.js` ausführen**, sonst spielt das Spiel den alten Stand.

## Aufbau

| Pfad | Inhalt |
|---|---|
| `index.html` | Die Spielseite mit Touch Tasten |
| `js/00_inhalte.js` | Erzeugt aus `inhalte/*.json`, nicht von Hand ändern |
| `js/01_gfx.js` | Pixelraster, Farben, Formen |
| `js/02_wesen_gfx.js` | Zeichnet alle Kreaturen aus Bauplänen (128 Punkte, im Kampf von hinten 192) |
| `js/02b_formen.js`, `js/02c_wesen_neu.js` | Zeichenstift und die neun Starter in neuer Machart (vorn, hinten, Blinzeln, Glanzfarben), ersetzt für sie die Baupläne |
| `js/03_daten_wesen.js` | Die Kreaturen 1 bis 386: Namen, Typen, Baupläne, Werte |
| `js/04_daten_kampf.js` | Typen, Zustände, Lernlisten, Gegenstände, Formeln |
| `js/04b_kueken.js`, `js/06e_kueken_bild.js` | Vier Vorstufen, die nur aus Eiern schlüpfen: Daten, Zeichnung und Gang, geprüft von `KU` |
| `js/05_welt.js` | Karten, Figuren, Schilder des Anfangs |
| `js/05a_…` bis `js/05j_…` | Alle weiteren Karten: Biotope, Seitenwege, Hallen, Städte und Dörfer, Innenräume. `js/05d_gebiete.js` baut sie zusammen |
| `js/05b_bilder.js` | Bilder der Welt: weich geformter Boden, Wald aus großen Bäumen, Häuser, Zubehör, Figuren, Kampfhintergrund |
| `js/05b_figuren.js` | Menschen im Spiel in voller Feinheit: Frisuren, Kleider, Hüte, Bärte. Die Tabelle oben in der Datei sagt, wer was trägt |
| `js/06_spiel.js` | Ablauf: Welt, Menüs, Speichern, Ton |
| `js/06d_begleiter.js` | Begleiter (Gangarten, Schritt halten) und Schwimmritt (Sprung, Reiten, Kielwasser), geprüft von `BG` |
| `js/07_kampf.js` | Kampf: alle Bausteine der Attacken, Zustände, Felder, Animationen |
| `js/08_…` bis `js/08m_…` | Geschichte, Aufgaben, Rätsel und Bilder der Biotope, Hallen und Orte. Welche Datei wozu gehört, steht in `docs/biotope.md` und `docs/hallen.md` |
| `js/08s_texte.js` | Beschriftung aller Gegenstände: was es tut, wo oder für wen, ein lieber Satz. Beutel, Kampf und Läden fragen dort. Ein neuer Gegenstand bekommt hier seine drei Texte, geprüft von `GE` |
| `js/08s_…` (die übrigen) | Das Menü als Lager: Bild, Seiten, Beutel, Laden, Team, Bücher. Anleitung in `docs/menue.md`, geprüft von `LG`, `TM`, `GL`, `KL`, `BU` |
| `js/08t_…` | Gemalte Landschaften: Laden, Boden, je Landschaft eine Datei mit Daten. Bilder in `grafik/land/`, Anleitung in `docs/landschaften.md`, geprüft von `LD`. Kampfplätze in `grafik/kampf/`, Anleitung in `docs/kampfplaetze.md`, geprüft von `KP`. Karten, die ein einziges fertiges Bild sind (Stufenland, Leisenarchiv, Tieflicht, Goldheide), beschreibt `docs/bildkarten.md`, geprüft von `LB` |
| `js/09_update.js` | Fassungsnummer und Update-Leiste |
| `fonts/` | Schrift DotGothic16 (SIL Open Font License) |
| `inhalte/` | Attacken, Typentabelle, Signaturen, Chronik, Dialoge, Briefe |
| `docs/` | Welt, Biotope, Geschichte, Hallen, Kreaturenliste, Format der Attacken, Kampfregeln |
| `tools/` | Vorschau der Kreaturen, Tests |

## Testen

Hallen und Wegkünste sind in `docs/hallen.md` beschrieben. Die Karte mit Aufgaben und Wegen steht in `docs/karte.md`, das Menü in `docs/menue.md`. Wer ein neues Biotop baut, beginnt mit `docs/biotop_bauen.md`.

`python3 tools/schnelltest.py` treibt das Spiel Bild für Bild an und prüft Entwicklung, Binden, Halle, Niederlage, Speichern, Trainer, Krämer, jeden Baustein der Attacken, Briefe und Leute sowie Zufallstasten auf allen Karten. `node tools/lerntest.js` prüft die Lernlisten, `node tools/inhalte.js --pruefe` den Stand von `js/00_inhalte.js`. `python3 tools/spieltest.py` spielt den Anfang im echten Tempo und legt Bilder in `shots/` ab. Beide brauchen Python mit Playwright und Chrome.

## Karten ansehen und prüfen

`tools/weltvorschau.html?karte=wurzelheim` zeigt eine Karte ohne Spiel. `node tools/kartentest.js` prüft Tore, Figuren, Schilder und ob alles erreichbar ist, `node tools/eistest.js` die Rutschwege auf Eis, `node tools/vielfalt.js`, ob sich zwei Karten zu ähnlich sehen. `python3 tools/sichttest.py [Karte …]` misst im echten Bild, bei Tag, Nacht und Nebel, wie viel von jedem Fundstück, Brief, Schild, jeder Figur und jeder Tür zu sehen ist. Unter der Hälfte ist ein Fehler.

Karten sind Zeichenraster in `js/05_welt.js`. Die Zeichen stehen dort im Kopf erklärt. Häuser entstehen aus zusammenhängenden Feldern `R`, `W` und einer Tür `D`. Welches Haus gemalt wird (Heim, Rasthaus, Krämer, Zelt, Halle), ergibt sich aus dem Ziel der Tür.

## Kreaturen ansehen

`tools/vorschau.html` im Browser öffnen. Mit `?von=1&bis=100&sc=3` lässt sich der Ausschnitt wählen.
