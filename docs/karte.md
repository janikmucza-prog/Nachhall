# Karte und Aufgaben

Eine gemalte Karte in der vollen Auflösung des Bildschirms, links oder oben die Welt, daneben die Aufgaben. Sie öffnet sich über das Kartenbrett im Lager (`js/08s_grund.js`) oder über den Reiter Aufgaben im Tagebuch, beides ruft `kartenMenue(o)`. `o` darf fehlen: `{ seite: 'aufgaben' }` beginnt bei den Aufgaben, `{ land }`, `{ ort }` und `{ ort, info: true }` springen an eine Stelle. Das Lager gibt `{ lager: true }` mit, das Tagebuch `{ lager: 'Tagebuch' }`: Dann steht dort, wo sonst „Welt“ steht, der Knopf „Lager“ oder „Tagebuch“, und B führt am Ende dorthin zurück. X, M und ein Flug schließen auch das Menü.

| Datei | Inhalt |
|---|---|
| `js/08m_karte.js` | Die Rechnung: Wege, Flug, neue Aufgaben, der rote Pfeil draußen, `kartenMenue` |
| `js/08r_karte_grund.js` | Aufteilung je Bildschirm, Leinwand, Bedienung mit Finger, Maus und Tasten, Kopfleiste und Reiter. Am Kopf der Datei steht die Schnittstelle `KS` |
| `js/08r_karte_welt.js` | Weltbild, Länderbilder, Orte, Nadeln, die Tabelle `LAND` |
| `js/08r_karte_liste.js` | Ortszettel, „Dein Ziel“, die Aufgabenliste, „Was gibt es hier“ |
| `grafik/karte/*.webp` | Bilder der Orte je Land, Bäume und Häuser (`zeug`), Böden (`boden`). Macht `tools/kartenbilder.py` |

Orte, Wege und Länder stehen weiter in `KARTEN_ORTE`, `KARTEN_WEGE`, `KARTEN_HINWEIS`, `BLATT` und `WELT` (`js/08_gebiete.js`, `js/08e_biotope.js`, dazu jedes Land in seiner `js/08i_<land>.js`).

## Was wo liegt

| Bildschirm | Name | Aufteilung |
|---|---|---|
| Handy hoch | `hoch` | Zwei Reiter unten, Karte und Aufgaben. Karte: oben das Bild, darunter der Ortszettel. Aufgaben: Dein Ziel, Offen Neu Erledigt, Liste |
| Handy quer | `quer` | Reiter links. Karte in der Mitte, rechts der Ortszettel. Aufgaben: links Dein Ziel, rechts die Liste, auf kurzen Handys untereinander |
| iPad quer, Rechner | `breit` | Alles auf einmal: links die Karte mit dem Ortszettel, rechts die Aufgaben |
| iPad hoch | `lang` | Alles auf einmal: oben die Karte mit dem Ortszettel, unten die Aufgaben in zwei Spalten |

Sehr breite Fenster zeigen dieselbe Aufteilung wie `breit`. Beim Drehen ordnet sich alles sofort neu, was gewählt war, bleibt gewählt. In den sicheren Rändern (Notch, Balken unten) liegt Holz.

Die Leinwand liegt über dem Spiel. Kreuz, A, B und Menü auf dem Bildschirm verschwinden so lange, wie im Lager auch: Getippt wird auf der Karte selbst. Beim Schließen stehen sie wieder, wo sie waren.

**Doppelt getippt:** Ein zweiter Tipp auf dieselbe Stelle zählt nicht, solange noch das alte Bild steht, und nach einem Wechsel der Seite erst, wenn man die neue 400 ms lang gesehen hat (`KS.gewechselt()`). X und Zurück sind mit `sofort: 1` ausgenommen.

**Karte.** Erst die Welt mit allen Ländern, unbekannte sind blass mit Fragezeichen. Ein Tipp auf ein Land öffnet es groß, die Holzschilder am Rand führen ins Nachbarland. Ein Tipp auf einen Ort füllt den Ortszettel: was dort zu tun ist, Weg zeigen, Hinfliegen, und ein Tipp auf das Bild zeigt „Was gibt es hier“ mit Wesen, Häusern und Aufgaben. Rasthaus und Krämer stehen schon auf dem Zettel (`hatHaus`). Passt ein Satz nicht ganz auf den Zettel, steht am Ende „mehr“ und führt dorthin, wo er ganz steht. Geht etwas nicht, bleibt der Knopf antippbar und sagt den Grund. Wo man gerade steht, gibt es statt der Knöpfe den Streifen „Du bist hier“. Wo man nie war und kein Weg offen ist, steht nur „Noch kein Weg dorthin“, ein Tipp nennt den Grund.

**Aufgaben.** Oben Dein Ziel, darunter Offen, Neu, Erledigt. Die Liste beginnt mit dem, was fertig ist, danach kommt das Nächste. Ein Tipp klappt eine Aufgabe an Ort und Stelle auf, die Karte springt an ihren Ort. „Weg zeigen“ an einer Aufgabe merkt sie auch als verfolgte. Aufgaben ohne festen Ort haben stattdessen „Merken“. Ein Botengang zu `an`, den man jederzeit abgeben kann (`fertig: () => true`), trägt `bote: 1`: Er steht bis zuletzt unter „Noch offen“. Passt Dein Ziel nicht über die Liste, liegt es als erste Karte darin.

Ein Ort, den das Ziel oder eine angenommene Aufgabe beim Namen nennt, heißt auch ungesehen so (`genannt`). Dasselbe gilt, wenn man den Namen in einem Hinweis auf dem Ortszettel gelesen hat (`SP.gehoert`). Alle anderen bleiben „? ? ?“. Geheime Orte sind erst da, wenn man dort war.

## Bedienen

- **Finger:** tippen, schieben mit Schwung, wo es mehr gibt als hinpasst (Liste, „Was gibt es hier“, große Länder auf kleinen Schirmen). Wer schiebt, tippt nichts an.
- **Maus:** klicken, ziehen, Rad.
- **Tasten:** Der goldene Rahmen erscheint erst, wenn man eine Richtung drückt, der erste Druck zeigt nur, wo man steht. Pfeile gehen zur nächsten Fläche in dieser Richtung, auch von der Karte in die Liste. Keine Zeile wird übersprungen, und in eine Reihe von Reitern kommt man auf den, der gerade offen ist (`reihe`, `offen` an `KS.tippe`). A nimmt. Ein Tipp mit dem Finger blendet den Rahmen wieder aus.
- **Zurück (B, X, Esc):** eine Stufe nach der anderen, erst „Was gibt es hier“ oder die aufgeklappte Aufgabe, dann das Land, dann die Karte selbst. Aus dem Lager geöffnet, landet man wieder dort. M und das Kreuzchen schließen sofort.

Solange die Karte offen ist, trägt `body` die Klasse `karteoffen`, `KS.offen` ist wahr, und das Spiel wird nicht gemalt. Spieluhr und Musik laufen wie in jedem Menü. Beim Schließen werden gehaltene Tasten vergessen, damit nichts von selbst läuft. Räumt ein Fehler im Spiel alle Fenster ab, schließt ein Wächter die Karte mit.

## Ein Land eintragen

1. **Blatt und Land**, in der eigenen Datei des Landes:
   ```js
   const n = BLATT.length; BLATT.push(['Kurz', '<erste Karte>']);      // die Nummer nie fest schreiben
   WELT.push({ name: 'Name', blatt: n, weg: 'Ein Satz, der dort steht, solange man noch nie da war.' });
   ```
   Der Name darf auf dem Handy nicht breiter sein als „Splitterküste“, sonst wird es auf dem Weltbild eng. Ein Land ohne Halle bekommt dazu `ohneHalle: true`, sonst verlangt `X` genau eine.
2. **Orte und Wege:** `KARTEN_ORTE.<karte> = [x, y, art, n]` für jede Karte im Freien, x von 12 bis 150, y von 20 bis 148, mindestens 13 Abstand. Das ist nur die ungefähre Lage zueinander, die Karte zieht das Land auf die ganze Fläche und rückt Namen und Bilder von selbst auseinander. Von der Art zählen `dorf` und `stadt` (größer, goldener Rand) und `geheim` (erst da, wenn man dort war). Dazu `KARTEN_WEGE.push([a, b])` und ein Satz in `KARTEN_HINWEIS`.
3. **Übergang ins Nachbarland:** Eine Linie in `KARTEN_WEGE` zwischen zwei Orten verschiedener Länder macht auf beiden Seiten ein Schild. Boote, Treppen und Ähnliches ohne Linie gehören in `LANDWEGE` (`js/08r_karte_welt.js`).
4. **Aussehen:** ein Eintrag in `LAND` (`js/08r_karte_welt.js`), Schlüssel ist der Name aus `WELT`:

   | Feld | Bedeutung |
   |---|---|
   | `datei` | Name des Bogens in `grafik/karte/` |
   | `g` | Boden, Kennung aus `BOGEN.boden` |
   | `b` | Bäume und Steine, Kennungen aus `BOGEN.zeug`. Mehrfach heißt häufiger |
   | `w` | bis zu zwei Wahrzeichen auf dem Weltbild, `[Kennung, Höhe]` |
   | `h`, `q` | Mitte auf dem Weltbild, hochkant und quer, je `[x, y]` von 0 bis 1 |
   | `r` | Größe, üblich ist .2 |
   | `insel` | `true`: rundum Meer, sonst wächst es mit den Nachbarn zusammen |
   | `nass`, `see`, `ufer` | Boden der Seen, wie nass es ist (.6 üblich, kleiner ist nasser), Ufer aus `UFER` |
   | `weg` | drei Farben für Rand, Fläche und Mitte der Wege |
   | `dazu` | Stimmung: `nebel`, `glimmen`, `glut`, `stufen`, `blau` |
   | `beete` | Nur wenn ein Land aus vielen kleinen besteht: je Ort eigener Boden, siehe „Der Park“ |

   Fehlt der Eintrag, ist das Land schlicht grün. Ein Fehler ist das im Spiel nie, `X` meldet es.
5. **Bilder:** Für jeden neuen Ort einen Ausschnitt in `ORTE` in `tools/kartenbilder.py` eintragen (Mitte x, Mitte y, Breite in Feldern), neue Bäume und Böden dort ebenso. Dann `python3 tools/kartenbilder.py orte <datei>`, für neue Bäume und Böden `zeug` und `boden`. Es schreibt die Bögen und die Tabelle `BOGEN` selbst. `python3 tools/kartenbilder.py pruefen` sagt, was fehlt. Alle Bögen zusammen höchstens 950 KB.
6. **Verschlossenes:** `WEG_TOR`, `WEG_STEGE`, `WEG_RIEGEL`, siehe unten.
7. **Prüfen:** `python3 tools/schnelltest.py X MA`, danach `python3 tools/fingertest.py --karte`, und das Land in allen vier Aufteilungen ansehen.

### Beispiel: der Park (seit Fassung 27)

Wartplatz und neun Zonen liegen hinter den Terrassengärten, haben aber ein eigenes kleines Land, damit das Stufenland nicht überläuft. Ihre Region bleibt `stufen`, denn auf der Karte zählt nur das Blatt. Alles steht am Ende von `js/08p_park_platz.js`:

```js
const BL = BLATT.length; BLATT.push(['Park', 'sg_platz']);
WELT.push({ name: 'Park', blatt: BL, ohneHalle: true, weg: '...', verborgen: () => ... });
Object.assign(KARTEN_ORTE, { sg_platz: [81, 88, 'dorf', BL], schonung: [80, 44, 'wild', BL], /* die übrigen acht im Kreis darum */ });
```

- `schonung`, `stillwasser` und `mooshang` sind vom Stufenland in den Park gewechselt: ihre Zeilen in `KARTEN_ORTE` und ihre Linien in `KARTEN_WEGE` sind ersetzt, nicht doppelt.
- `LAND.Park` liegt zwischen Frostkamm und Stufenland. In der Mitte ist es die helle Wiese vom Wartplatz (`g: 'wiese'`) mit Linden und Blumen, das Wahrzeichen ist das Heuhaus.
- `beete` gibt jeder Zone den Boden, die Pflanzen und das Wasser ihres Landes: `pk_schnee: { g: 'frost', b: [...], ufer: 'eis', see: .6 }`. Es gelten dieselben Felder wie beim Land, was fehlt, kommt vom Land. `drin` sind Pflanzen, die im Wasser stehen (Schilf, Korallen), `dazu` kennt hier `glimmen` und `glut`. Jeder Fleck gehört dem nächsten Ort, an den Grenzen mischen sich Böden und Pflanzen (`beetFeld`), und Seen halten Abstand, damit keiner die Farbe wechselt. Auf dem Weltbild ist das kleine Land ebenso bunt.
- Kleine Pflanzen stehen mit ihrer Höhe in `KLEIN`, was nur ein, zwei Mal auf ein Bild gehört (Schneemann, Kahn, Strohballen), in `EINMAL`.
- `verborgen: () => true` in der Zeile von `WELT` lässt ein Land ganz weg, auch in der Liste und an den Schildern. Der Park ist verborgen, solange man weder Torhaus noch Platz kennt. Gezählt und gemalt werden nur `KS.laender()`.
- Auch jedes Ortsbild trägt die Farbe seines Landes: Hochsitz im Korn, Eis und Schnee, Kristalle, Korallen, der Bogen im Sand, der Flammenbaum am Rand der Asche. Die Ausschnitte stehen in `ORTE` in `tools/kartenbilder.py`. Wer eine Zone umbaut, ruft danach `python3 tools/kartenbilder.py orte park` auf, wer ihre Bäume ändert, `zeug`. Die Nummern in `b` zählen die verschiedenen Dinge auf der Karte, das Werkzeug meldet, wenn eines plötzlich anders aussieht.
- Alle Bögen zusammen wiegen mit dem Park 808 KB, erlaubt sind 950. Für Unterblau bleiben 60 KB frei und etwas Luft.

### Beispiel: Unterblau (seit Fassung 28)

- Orte, Wege und Hinweise stehen in `js/08q_meerkarte.js`. Das Land ist `verborgen`, bis man zum ersten Mal unten war.
- Übergang: `['inselkette', 'ub_riff']` in `LANDWEGE`, alle Tauchstellen, die Kellertreppe und das Tor zum Lauschsaal in `WEG_STEGE`. Vor dem ersten Tauchgang zeigt der Faden „Unterblau“ auf die Inselkette, danach auf das Blatt selbst.
- Fliegen geht weder hin noch weg, `flugNach` hat dafür zwei eigene Sätze.
- `LAND.Unterblau`: Boden `riff` ist der Sand der Wogenwiese, in `BODEN` mit `'blau'` gefärbt. Die Bäume `korallen0` bis `korallen6` stehen auf keiner Karte, sie kommen aus `UBMAL.landBaeume()` (Tabelle `QUELLE` in `tools/kartenbilder.py`). `dazu: 'blau'` legt Wasser und Blasen darüber.
- Wer eine Unterwasserkarte umbaut, ruft danach `python3 tools/kartenbilder.py orte unterblau` auf und prüft den Ausschnitt in `ORTE`.

## Hinfliegen

`flugNach(id)` fragt `landeplaetze()` und gibt entweder einen Landeplatz oder einen Grund zurück. Hat ein Ort keinen eigenen, heißt der Knopf „Zum Landeplatz“ und nennt den Ort, von dem es am wenigsten Karten sind. Ist man zu Fuß schon genauso nah, wird kein Flug angeboten.

## Weg zeigen

`wegSuche(von, nach)` sucht über die Ausgänge der Karten, nicht über die gemalten Linien. Offene Wege gehen vor, und unter ihnen die über bekannte Orte. Geht es nur durch etwas Verschlossenes, steht statt des Weges da, was fehlt. Geheime Orte kommen erst vor, wenn man dort war.

Ein Rätsel, das sich zurückstellt, gilt als offen, sobald man auf beiden Seiten schon war. Es kostet so viel wie drei Karten, und zwar gleich viel, ob man davor steht oder erst hinkommt. Sonst wählt jede der beiden Karten einen anderen Weg, und der Pfeil läuft im Kreis. Auf der Karte steht dann statt des nächsten Orts, was dort zu tun ist („Noch 7 Karten. Im Gezeitenbecken drehst du wieder an den Rädern.“). Steht man auf der Karte und der Ausgang ist gerade nicht zu erreichen, ist der Pfeil blass, und derselbe Satz erscheint einmal am unteren Rand.

Das gemerkte Ziel ist `SP.wegziel`. Draußen zeigt ein roter Pfeil auf den nächsten Ausgang (`wegSchritt`), am Bildrand oder direkt davor. Vor Leuten und ihren Zeichen wird er blass. Er verschwindet ein Feld vor dem Ausgang, in Menüs, bei Gesprächen, bei der Ankunft und mit „Weg aus“. Fehlt das Feld im Spielstand, gibt es keinen Pfeil.

Drei Listen muss kennen, wer Karten baut:

- `WEG_TOR`: Satz für jedes Tor mit Bedingung, nach dem Ereignis des Tors. Etwa 70 Zeichen. Er steht auf dem Ortszettel, und was dort nicht hinpasst, führt über „mehr“ zu „Was gibt es hier“.
- `WEG_STEGE`: Übergänge ohne Tor, etwa Boote, Luken und Aufwinde: `[von, nach, ereignis, offen?, was fehlt]`.
- `WEG_RIEGEL`: Karten, auf denen ein Rätsel Ausgänge trennt: `[Ausgänge, die jeder für sich auf einer eigenen Seite liegen, was man dort tut, Flagge, Satz solange sie fehlt]`. Alle nicht genannten Ausgänge gehören zusammen. Der Satz, was man dort tut, erscheint draußen auch als Meldung und muss in deren Breite passen (`breite(satz, 7) < 222`).

Ortsnamen stehen in allen gerechneten Sätzen ungebeugt nach einem Doppelpunkt („Zuerst: Schwarzer See.“), nie hinter „nach“ oder „in“.

## Prüfen

`python3 tools/schnelltest.py MA X I`, einzeln aufrufen geht auch. `MA` braucht einige Minuten.

- **`MA`** rechnet `WEG_RIEGEL` an den Karten nach und sucht 505 Wege. Dann lädt es jede Karte an jeder Ankunftsstelle, fragt den Pfeil nach jedem Ziel und folgt ihm bis dorthin: Keine Karte darf zweimal vorkommen, der Pfeil darf nicht verschwinden, und wo ein Ausgang nicht zu erreichen ist, muss ein Satz dazu dastehen. Es tippt jeden Ort an drei Spielständen an, öffnet jedes „Was gibt es hier“, klappt jede Aufgabe auf und stellt jedes Ziel der Geschichte ein. Dabei liest es mit, was wirklich gemalt wird: Kein Text ragt aus seinem Feld, liegt auf einem Knopf des Zettels, endet auf „...“ oder ist kleiner als 13, und jeder Grund, Hinweis und Aufgabentext ist ganz zu lesen. Es bedient die Karte nur mit Tasten und prüft, dass man von jeder Fläche zu jeder kommt. Dazu kommen Spieluhr, Musik, Stillstand nach dem Schließen und die Namen: keine zwei Leute mit gleichem Namen in einer Stadt, Empfänger heißen im Aufgabentext wie über ihrem Kopf.
- **`X`** öffnet jedes Land und tippt jeden Ort in acht Aufteilungen an, dazu zwei Länder, die es noch nicht gibt. Jeder Ort braucht ein Bild, jedes Land einen Eintrag in `LAND`.
- **`I`** geht vom Tagebuch zu den Aufgaben und stufenweise zurück.
- **`python3 tools/fingertest.py --karte`** öffnet die Karte in fünfzehn Fenstergrößen mit und ohne Kreuz: echte Tipps, Doppeltipps, Schieben mit Schwung, Pfeiltasten, Drehen, nichts verdeckt, die Tasten auf dem Bildschirm weg und danach wieder da. `--nur=390x844,844x390` und `--kreuz` oder `--ohne` lassen nur einen Teil laufen. `--lager` macht dasselbe mit dem Menü. Ohne beides läuft alles samt der Steuerung draußen.

Zum Nachsehen in der Konsole: `KS.stand()` gibt Zustand, Felder und Tippflächen, `KS.wo(id)` die Stelle auf dem Bildschirm, `KS.trifft(id)`, was ein Tipp dort trifft. `KS.probe = { w: 390, h: 844, kreuz: true }` rechnet mit einer gedachten Fenstergröße, bis man es wieder auf `null` setzt.
