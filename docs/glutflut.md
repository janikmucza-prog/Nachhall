# Glut und Flut

Tempel, die man nur zu zweit schafft. Freiwillig und unabhängig von der Geschichte. Einer trägt die Glutlaterne (geht durch Feuer), der andere die Flutlaterne (geht durch Wasser).

- `js/05n_glutflut.js`: die Räume als Plan, die Bedeutung der Zeichen, wann ein Tor offen ist und welches Feld welche Laterne trägt. Ohne Bild, ohne Netz. Die Prüfung und das Spiel benutzen dieselben Funktionen.
- `js/08y_glutflut.js`: Eingang, Laternen, Ablauf, Nachrichten an das andere Gerät, Andenken.
- `js/08y_glutflut_bild.js`: alles, was man davon sieht.

- `js/08y_glutflut_licht.js`: Lampen, Spiegel, Augen, Dunkel und der Strahl.

## Tempel
| Tempel | Eingang | Worum es geht |
|---|---|---|
| Wurzeltempel | Tempelhain | Becken, Platten, Hebel, Sand |
| Lichttempel | Spiegelhof | Ein Lichtstrahl, den der andere mit Drehspiegeln lenkt. Dunkel trägt nur, wo Licht hinfällt. Ein Auge, auf das Licht fällt, öffnet sein Tor |
| Farbentempel | Mohnfelder | Rote Platten (nur Glut) öffnen alle blauen Tore und schließen die roten, blaue umgekehrt. Es gilt der letzte Tritt |

Die Zeichen stehen im Kopf von `js/05n_glutflut.js`. Ein neuer Tempel ist ein Eintrag in `TEMPEL` mit Tür, Andenken und eigenem Schluss.

## Neuer Raum
Plan in `TEMPEL` eintragen, dann `node tools/glutfluttest.js <raum>`. Es rechnet jede Lage durch: zu zweit lösbar, allein nicht, keine Sackgasse, jeder Stein erreichbar.

Prüfen: `tools/schnelltest.py GF` (ohne Netz) und `tools/zuzweittest.py` (zwei Browser, echte Verbindung).

## Bilder
Gemalt im Zeichen-Zweig, `werkstatt/baukasten/glutflut/` (Hinweise dort in `LIESMICH.md`).

- Räume: `python3 tools/innenbogen.py …/glutflut/bilder gf_wurzel1 …`. Sie laufen wie alle gemalten Innenräume, Säulen und Türschwelle sind im Bild, alles andere ist leerer Boden, auch das Dunkel im Lichttempel. `js/08j_glutflut_raum.js` ist der Rückfall und gibt den Umriss der Säulen: im Wurzeltempel hohe, in den anderen Tempeln Stümpfe, die genau in ihr Feld passen.
- Stücke (Becken mit Rand, Platten, Tore, Hebel, Steine, Ziele, Laternen, Eingang): `python3 tools/glutflutbogen.py …/glutflut/ding` schreibt `grafik/glutflut.webp` und `js/08y_glutflut_bogen.js`. Fehlen im Bogen Stücke für das Licht (lampe_rechts, lampe_links, lampe_oben, lampe_unten, spiegel_a, spiegel_b, spiegelfest_a, spiegelfest_b, auge_zu, auge_auf, fenster), malt `js/08y_glutflut_licht.js` einen Ersatz. Farbe und Zeichen der Platten und Tore setzt `js/08y_glutflut_bild.js`.

Der Wurzeltempel hat `tor`, die anderen `tor_stein`. Auch die Andenken `gf_prisma` und `gf_knopf` liegen in diesem Bogen.

Ein neuer Raum braucht ein Bild von Plan x 32 Punkten. Steine hängen 14 Punkte über der Unterkante des Felds, sonst verdeckt sie ein Tor darunter.
