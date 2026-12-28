# Karte und Aufgaben

Ein Blatt, zu öffnen über „Karte und Aufgaben“ im Menü oder über den Reiter Aufgaben im Tagebuch. Code: `js/08m_karte.js` (`kartenMenue`). Orte, Wege auf dem Papier und Biotope stehen weiter in `KARTEN_ORTE`, `KARTEN_WEGE`, `KARTEN_HINWEIS`, `BLATT` und `WELT` (`js/08_gebiete.js`, dazu jedes Land in seiner `js/08i_<land>.js`).

## Was wo liegt

Links die Karte, oben die Reiter der Länder. Rechts liegt immer genau eine Seite:

| Seite | Inhalt |
|---|---|
| `liste` | Ziel der Geschichte, der gemerkte Weg, die verfolgte Aufgabe, alle offenen Aufgaben, weitere Ziele, Neue Aufgaben, Erledigt. Rotes Kästchen vor dem Ort: liegt auf dem gezeigten Blatt. Sonst steht das Land davor, wenn beides in die Zeile passt. Das Ziel steht bis sechs Zeilen ganz da, längere nach fünf mit Punkten (Antippen zeigt alles). Ein Ort, den das Ziel oder eine angenommene Aufgabe beim Namen nennt, heißt auch ungesehen so (`genannt`), alle anderen bleiben „? ? ?“ |
| `text` | Eine Aufgabe oder ein Ziel ganz. Die Karte springt an den Ort. Knöpfe: Zum Ort, Stern (verfolgen), zurück |
| `ort` | Möglichkeiten am gewählten Ort: Hinfliegen, Weg zeigen, Was gibt es hier, Zurück. Auf der Welt: Blatt öffnen, Zurück |
| `info` | Wesen, Häuser und was dort zu tun ist |
| `neu`, `erledigt` | Orte mit neuen Aufgaben, erledigte Aufgaben |

Ein Tipp auf einen Ort wählt ihn und zeigt die Möglichkeiten. Mit Tasten: links zur Karte, Pfeile von Ort zu Ort, A zu den Möglichkeiten. Die Reiter der Länder liegen über dem obersten Ort und über der ersten Zeile der Liste, runter führt dorthin zurück, wo man herkam. Zwei kleine rote Zeichen am Rand der rechten Seite deuten nach links und nach oben. B führt zurück zur Liste, noch einmal B schließt, M schließt immer.

Solange das Blatt offen ist, trägt `body` die Klasse `blattoffen` (`blattPlatz`). Im Querformat auf dem Handy rückt das Bild damit nach rechts neben die Knöpfe, B steht unter A, und auf kurzen Handys (bis 2:1) wird das Kreuz kleiner. So liegt kein Knopf auf der rechten Seite, auf einem Reiter oder auf einem Ort. Das Bild wird dabei nicht kleiner.

Das Tagebuch behält Ziel, Seiten, Revanche und Briefe. Sein Reiter Aufgaben zeigt nur die verfolgte Aufgabe und schlägt das Blatt auf.

## Hinfliegen

`flugNach(id)` fragt `landeplaetze()` und gibt entweder einen Landeplatz oder einen Grund zurück. Hat ein Ort keinen eigenen, heißt der Knopf „Zum Landeplatz“ und nennt den Ort, von dem es am wenigsten Karten sind. Ist man zu Fuß schon genauso nah, wird kein Flug angeboten.

## Weg zeigen

`wegSuche(von, nach)` sucht über die Ausgänge der Karten, nicht über die gemalten Linien. Offene Wege gehen vor, und unter ihnen die über bekannte Orte. Geht es nur durch etwas Verschlossenes, steht statt des Weges da, was fehlt. Geheime Orte kommen erst vor, wenn man dort war.

Ein Rätsel, das sich zurückstellt, gilt als offen, sobald man auf beiden Seiten schon war. Es kostet so viel wie drei Karten, und zwar gleich viel, ob man davor steht oder erst hinkommt. Sonst wählt jede der beiden Karten einen anderen Weg, und der Pfeil läuft im Kreis. Auf dem Blatt steht dann statt des nächsten Orts, was dort zu tun ist („Noch 7 Karten. Im Gezeitenbecken drehst du wieder an den Rädern.“). Steht man auf der Karte und der Ausgang ist gerade nicht zu erreichen, ist der Pfeil blass, und derselbe Satz erscheint einmal am unteren Rand.

Das gemerkte Ziel ist `SP.wegziel`. Draußen zeigt ein roter Pfeil auf den nächsten Ausgang (`wegSchritt`), am Bildrand oder direkt davor. Vor Leuten und ihren Zeichen wird er blass. Er verschwindet ein Feld vor dem Ausgang, in Menüs, bei Gesprächen, bei der Ankunft und mit „Weg ausblenden“. Fehlt das Feld im Spielstand, gibt es keinen Pfeil.

Drei Listen muss kennen, wer Karten baut:

- `KARTEN_HINWEIS`: Wie man hinkommt, solange der Ort unbekannt ist. Am besten unter 90 Zeichen. Was nicht passt, wird erst kleiner geschrieben (7, 6,5, 6), nicht abgeschnitten.
- `WEG_TOR`: Satz für jedes Tor mit Bedingung, nach dem Ereignis des Tors. Höchstens fünf Zeilen auf der rechten Seite, also etwa 70 Zeichen.
- `WEG_STEGE`: Übergänge ohne Tor, etwa Boote, Luken und Aufwinde: `[von, nach, ereignis, offen?, was fehlt]`.
- `WEG_RIEGEL`: Karten, auf denen ein Rätsel Ausgänge trennt: `[Ausgänge, die jeder für sich auf einer eigenen Seite liegen, was man dort tut, Flagge, Satz solange sie fehlt]`. Alle nicht genannten Ausgänge gehören zusammen. Der Satz muss mit „Noch 88 Karten.“ davor in fünf Zeilen passen.

Ortsnamen stehen in allen gerechneten Sätzen ungebeugt nach einem Doppelpunkt („Zuerst: Schwarzer See.“), nie hinter „nach“ oder „in“.

## Prüfen

`python3 tools/schnelltest.py MA X I`. `MA` rechnet `WEG_RIEGEL` an den Karten nach und sucht 505 Wege. Dann lädt es jede Karte an jeder Ankunftsstelle, fragt den Pfeil nach jedem Ziel und folgt ihm bis dorthin (gut 20000 Ketten an zwei Spielständen): keine Karte darf zweimal vorkommen, der Pfeil darf nicht verschwinden, und wo ein Ausgang nicht zu erreichen ist, muss ein Satz dazu dastehen. Außerdem tippt es jeden Ort an drei Spielständen an, misst jeden Satz, jede Seite „Was gibt es hier“ und jeden Aufgabentext gegen die Breite des Blatts, fliegt einmal und läuft einmal dem Pfeil nach bis zum Ziel. Keine Ortszeile unter einer Aufgabe darf abgeschnitten sein. Dazu kommen die Namen: keine zwei Leute mit gleichem Namen in einer Stadt, Empfänger heißen im Aufgabentext wie über ihrem Kopf.

`python3 tools/fingertest.py --karte` öffnet das Blatt in zehn Fenstergrößen mit und ohne Kreuz, sucht nach verdeckten Stellen und blättert, verfolgt und geht zurück mit echten Tipps. Ohne `--karte` läuft danach der übrige Fingertest.
