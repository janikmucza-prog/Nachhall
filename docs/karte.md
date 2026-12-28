# Karte und Aufgaben

Ein Blatt, zu öffnen über „Karte und Aufgaben“ im Menü oder über den Reiter Aufgaben im Tagebuch. Code: `js/08m_karte.js` (`kartenMenue`). Orte, Wege auf dem Papier und Biotope stehen weiter in `KARTEN_ORTE`, `KARTEN_WEGE`, `KARTEN_HINWEIS`, `BLATT` und `WELT` (`js/08_gebiete.js`, dazu jedes Land in seiner `js/08i_<land>.js`).

## Was wo liegt

Links die Karte, oben die Reiter der Länder. Rechts liegt immer genau eine Seite:

| Seite | Inhalt |
|---|---|
| `liste` | Ziel der Geschichte, der gemerkte Weg, die verfolgte Aufgabe, alle offenen Aufgaben, weitere Ziele, Neue Aufgaben, Erledigt. Rotes Kästchen vor dem Ort: liegt auf dem gezeigten Blatt. Sonst steht das Land davor |
| `text` | Eine Aufgabe oder ein Ziel ganz. Die Karte springt an den Ort. Knöpfe: Zum Ort, Stern (verfolgen), zurück |
| `ort` | Möglichkeiten am gewählten Ort: Hinfliegen, Weg zeigen, Was gibt es hier, Zurück. Auf der Welt: Blatt öffnen, Zurück |
| `info` | Wesen, Häuser und was dort zu tun ist |
| `neu`, `erledigt` | Orte mit neuen Aufgaben, erledigte Aufgaben |

Ein Tipp auf einen Ort wählt ihn und zeigt die Möglichkeiten. Mit Tasten: links zur Karte, Pfeile von Ort zu Ort, A zu den Möglichkeiten, über dem obersten Ort liegen die Reiter. B führt zurück zur Liste, noch einmal B schließt, M schließt immer.

Das Tagebuch behält Ziel, Seiten, Revanche und Briefe. Sein Reiter Aufgaben zeigt nur die verfolgte Aufgabe und schlägt das Blatt auf.

## Hinfliegen

`flugNach(id)` fragt `landeplaetze()` und gibt entweder einen Landeplatz oder einen Grund zurück. Hat ein Ort keinen eigenen, heißt der Knopf „Zum Landeplatz“ und nennt den Ort, von dem es am wenigsten Karten sind. Ist man zu Fuß schon genauso nah, wird kein Flug angeboten.

## Weg zeigen

`wegSuche(von, nach)` sucht über die Ausgänge der Karten, nicht über die gemalten Linien. Offene Wege gehen vor, und unter ihnen die über bekannte Orte. Geht es nur durch etwas Verschlossenes, steht statt des Weges da, was fehlt. Geheime Orte kommen erst vor, wenn man dort war.

Das gemerkte Ziel ist `SP.wegziel`. Draußen zeigt ein roter Pfeil auf den nächsten Ausgang (`wegSchritt`), am Bildrand oder direkt davor. Er verschwindet in Menüs, bei Gesprächen, bei der Ankunft und mit „Weg ausblenden“. Fehlt das Feld im Spielstand, gibt es keinen Pfeil.

Drei Listen muss kennen, wer Karten baut:

- `WEG_TOR`: Satz für jedes Tor mit Bedingung, nach dem Ereignis des Tors. Höchstens fünf Zeilen auf der rechten Seite, also etwa 70 Zeichen.
- `WEG_STEGE`: Übergänge ohne Tor, etwa Boote, Luken und Aufwinde: `[von, nach, ereignis, offen?, was fehlt]`.
- `WEG_RIEGEL`: Karten, auf denen ein Rätsel zwei Ausgänge trennt.

## Prüfen

`python3 tools/schnelltest.py MA X I`. `MA` rechnet `WEG_RIEGEL` an den Karten nach, sucht 485 Wege, tippt jeden Ort an drei Spielständen an, misst jeden Satz und jeden Aufgabentext gegen die Breite des Blatts, fliegt einmal und läuft einmal dem Pfeil nach bis zum Ziel.
