# Nachhall

Eigenes Sammel-Rollenspiel für den Browser, spielbar am iPad mit Touch Steuerung. Arbeitstitel.

Name, Kreaturen, Figuren, Karten, Texte, Grafik und Musik sind eigene Schöpfungen. Das Regelwerk folgt den bewährten Regeln des Genres.

## Spielen

`index.html` im Browser öffnen. Es gibt keinen Build Schritt, die Seite lädt die Skripte aus `js/` direkt.

## Stand

Spielbar ist der Anfang der ersten Region Grünwirr: Wurzelheim, Farnpfad, Lianenfurt, Dickichtweg, Blätterdach und die erste Halle. Kämpfe, Binden mit Siegeln, Erfahrung für das ganze Team, Entwicklungen, Zustände, Rasthaus, Krämer, Beutel, Chronik, Tageszeit und Speichern laufen.

Die Attacken sind vorläufig. Sobald `inhalte/attacken.json` im Format aus `docs/attacken_format.md` vorliegt, lädt das Spiel sie von selbst.

## Aufbau

| Pfad | Inhalt |
|---|---|
| `index.html` | Die Spielseite mit Touch Tasten |
| `js/01_gfx.js` | Pixelraster, Farben, Formen |
| `js/02_wesen_gfx.js` | Zeichnet alle Kreaturen aus Bauplänen (128 Punkte, im Kampf von hinten 192) |
| `js/03_daten_wesen.js` | Die 386 Kreaturen: Namen, Typen, Baupläne, Werte |
| `js/04_daten_kampf.js` | Typen, Zustände, Attacken, Gegenstände, Formeln |
| `js/05_welt.js` | Karten, Figuren, Schilder |
| `js/05b_bilder.js` | Kacheln 32 x 32, Bäume, Figuren, Kampfhintergrund |
| `js/06_spiel.js` | Ablauf: Welt, Kampf, Menüs, Speichern, Ton |
| `fonts/` | Schrift DotGothic16 (SIL Open Font License) |
| `inhalte/` | Texte: Chronik, Dialoge, Briefe, später die Attacken |
| `docs/` | Welt, Kreaturenliste, Format der Attacken |
| `tools/` | Vorschau der Kreaturen, Tests |

## Testen

`python3 tools/schnelltest.py` treibt das Spiel Bild für Bild an und prüft Entwicklung, Binden, Halle, Niederlage, Speichern, Trainer, Krämer und Zufallstasten auf allen Karten. `python3 tools/spieltest.py` spielt den Anfang im echten Tempo und legt Bilder in `shots/` ab. Beide brauchen Python mit Playwright und Chrome.

## Kreaturen ansehen

`tools/vorschau.html` im Browser öffnen. Mit `?von=1&bis=100&sc=3` lässt sich der Ausschnitt wählen.
