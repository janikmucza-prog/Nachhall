# Glut und Flut

Tempel, die man nur zu zweit schafft. Freiwillig und unabhängig von der Geschichte. Einer trägt die Glutlaterne (geht durch Feuer), der andere die Flutlaterne (geht durch Wasser).

- `js/05n_glutflut.js`: die Räume als Plan, die Bedeutung der Zeichen, wann ein Tor offen ist und welches Feld welche Laterne trägt. Ohne Bild, ohne Netz. Die Prüfung und das Spiel benutzen dieselben Funktionen.
- `js/08y_glutflut.js`: Eingang, Laternen, Ablauf, Nachrichten an das andere Gerät, Andenken.
- `js/08y_glutflut_bild.js`: alles, was man davon sieht.

## Neuer Raum
Plan in `TEMPEL` eintragen, dann `node tools/glutfluttest.js <raum>`. Es rechnet jede Lage durch: zu zweit lösbar, allein nicht, keine Sackgasse, jeder Stein erreichbar.

Prüfen: `tools/schnelltest.py GF` (ohne Netz) und `tools/zuzweittest.py` (zwei Browser, echte Verbindung).

## Bilder
Ein Feld hat 32 Punkte. Alles im Stil der gemalten Tempelräume (`tempel1`), Blick schräg von oben, Dinge mit durchsichtigem Grund. Ablage im Zeichen-Zweig: `werkstatt/baukasten/glutflut/`.

Räume, je ein ganzes Bild mit Boden, Mauern, Säulen und gemaltem Rand (kein Schwarz), Größe Plan x 32. Becken, Platten, Tore, Hebel, Steine und Türen gehören NICHT ins Raumbild, dort ist leerer Boden:
`gf_wurzel1` bis `gf_wurzel4`. Der Plan steht in `js/05n_glutflut.js`: nur `|` ist Mauer und `o` Säule, `m` ist die Türschwelle unten. Wurzeltempel: alter Stein, von dicken Baumwurzeln durchwachsen, jeder Raum etwas anders.

Dinge:

| Datei | Größe | Was |
|---|---|---|
| `feuer_1` bis `feuer_4` | 32 x 40 | Flammen auf Glutboden, vier Bilder, nahtlos nebeneinander |
| `wasser_1` bis `wasser_3` | 32 x 32 | tiefes klares Wasser, nahtlos in alle Richtungen |
| `schlick` | 32 x 32 | zäher grüner Schlamm mit Blasen, nahtlos |
| `platte`, `platte_tief` | 28 x 24 | Trittplatte oben und gedrückt, hell, wird im Spiel je Tor eingefärbt |
| `sandplatte`, `sandplatte_tief` | 28 x 24 | dasselbe mit Sanduhr darauf |
| `tor` | 32 x 48 | Steintor mit Wurzelgitter, zu, mit hellem Zeichen in der Mitte zum Einfärben |
| `tor_offen` | 32 x 48 | dasselbe im Boden versunken, nur die Oberkante schaut heraus |
| `steg` | 32 x 32 | schmaler Steinsteg über dem Schlick |
| `hebel_l`, `hebel_r` | 28 x 36 | Steinhebel nach links und nach rechts gelegt |
| `stein_rot`, `stein_blau` | 18 x 20 | kleine geschliffene Steine |
| `ziel_glut`, `ziel_flut` | 32 x 32 | Bodenkreis mit Flamme und mit Welle |
| `laterne_glut`, `laterne_flut` | 14 x 20 | Laternen in der Hand |
| `eingang` | 64 x 72 | kleines Wurzelportal mit zwei leeren Laternenhaken, steht im Tempelhain |
