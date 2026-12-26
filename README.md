# Nachhall

Eigenes Sammel-Rollenspiel für den Browser, spielbar am iPad mit Touch Steuerung. Arbeitstitel.

Name, Kreaturen, Figuren, Karten, Texte, Grafik und Musik sind eigene Schöpfungen. Das Regelwerk folgt den bewährten Regeln des Genres.

## Spielen

`index.html` im Browser öffnen. Es gibt keinen Build Schritt, die Seite lädt die Skripte aus `js/` direkt.

## Aufbau

| Pfad | Inhalt |
|---|---|
| `index.html` | Die Spielseite |
| `js/01_gfx.js` | Pixelraster, Farben, Formen |
| `js/02_wesen_gfx.js` | Zeichnet alle Kreaturen aus Bauplänen |
| `js/03_daten_wesen.js` | Die 386 Kreaturen: Namen, Typen, Baupläne, Werte |
| `inhalte/` | Texte: Chronik, Dialoge, Briefe |
| `docs/` | Welt, Kreaturenliste, Auftrag für Grok |
| `tools/` | Vorschau der Kreaturen, Hilfsskripte |

## Kreaturen ansehen

`tools/vorschau.html` im Browser öffnen. Mit `?von=1&bis=100&sc=3` lässt sich der Ausschnitt wählen.
