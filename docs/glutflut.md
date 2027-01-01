# Glut und Flut

Tempel, die man nur zu zweit schafft. Freiwillig und unabhängig von der Geschichte. Einer trägt die Glutlaterne (geht durch Feuer), der andere die Flutlaterne (geht durch Wasser).

- `js/05n_glutflut.js`: die Räume als Plan, die Bedeutung der Zeichen, wann ein Tor offen ist und welches Feld welche Laterne trägt. Ohne Bild, ohne Netz. Die Prüfung und das Spiel benutzen dieselben Funktionen.
- `js/08y_glutflut.js`: Eingang, Laternen, Ablauf, Nachrichten an das andere Gerät, Andenken.
- `js/08y_glutflut_bild.js`: alles, was man davon sieht.

## Neuer Raum
Plan in `TEMPEL` eintragen, dann `node tools/glutfluttest.js <raum>`. Es rechnet jede Lage durch: zu zweit lösbar, allein nicht, keine Sackgasse, jeder Stein erreichbar.

Prüfen: `tools/schnelltest.py GF` (ohne Netz) und `tools/zuzweittest.py` (zwei Browser, echte Verbindung).

## Bilder
Gemalt im Zeichen-Zweig, `werkstatt/baukasten/glutflut/` (Hinweise dort in `LIESMICH.md`).

- Räume: `python3 tools/innenbogen.py …/glutflut/bilder gf_wurzel1 …`. Sie laufen wie alle gemalten Innenräume, Säulen und Türschwelle sind im Bild, alles andere ist leerer Boden. `js/08j_glutflut_raum.js` ist der Rückfall und gibt den Umriss der Säulen.
- Stücke (Becken mit Rand, Platten, Tore, Hebel, Steine, Ziele, Laternen, Eingang): `python3 tools/glutflutbogen.py …/glutflut/ding` schreibt `grafik/glutflut.webp` und `js/08y_glutflut_bogen.js`. Farbe und Zeichen der Platten und Tore setzt `js/08y_glutflut_bild.js`.

Ein neuer Raum braucht ein Bild von Plan x 32 Punkten. Steine hängen 14 Punkte über der Unterkante des Felds, sonst verdeckt sie ein Tor darunter.
