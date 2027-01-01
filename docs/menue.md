# Das Menü als Lager

Die Taste Menü öffnet ein gemaltes Lager. Jedes Ding darin ist ein Eintrag: der Rucksack ist der Beutel, das Kartenbrett die Karte, der Stapel die Bücher, die Truhe die Andenken, der Zaun das Gehege, die Leine die Zeichen, die Figur der Ausweis, die Kreaturen am Feuer das Team. Unten stehen Heilen, Speichern und Optionen. Auf iPad und Rechner bleibt das Lager stehen, die Seite liegt daneben oder darunter.

| Datei | Was darin steht |
|---|---|
| `js/08s_grund.js` | `LG`: Seiten, Öffnen und Zurück, Aufteilung, Kopf, Malhilfen. Am Kopf der Datei steht jede Funktion |
| `js/08s_texte.js` | `BESCHRIFTUNG`: Texte und Fächer aller Gegenstände |
| `js/08s_lager.js` | `LAGER`: nur das Bild und seine Tippflächen |
| `js/08s_blatt.js` | Zeile und Blatt eines Gegenstands, Geben, die Seiten `wem`, `duft` und `heilen` |
| `js/08s_beutel.js` | Seite `beutel` mit sechs Fächern |
| `js/08s_kampf_laden.js` | Seiten `kampfbeutel` und `laden`, dazu `kampfBeutel()`, `handel()` und `EREIGNIS.kraemer` |
| `js/08s_team.js` | `kreatur`, `gehege`, `zeichen`, `ausweis`, `optionen`, `ei`, `teamwahl` und ihre Zettel |
| `js/08s_buecher.js` | Regal, Truhe, Chronik, Tagebuch, Kochbuch, Fangbuch, Grabbuch, Wartbuch. Das Feuerbuch steht in `js/08w_feuerbuch.js` |

Gemalt wird auf der Fläche der Karte (`js/08r_karte_grund.js`, siehe `docs/karte.md`). Finger, Schwung, Tasten und Drehen kommen von dort.

## Regeln

- Das X steht oben rechts und schließt alles, die Taste M auch. B und der Knopf links oben gehen eine Stufe zurück.
- Der erste Tipp wählt, der Knopf benutzt. Mit Tasten geht Enter auf dem schon Gewählten zum Knopf, B von dort zurück zur Liste (`LG.sprung`, `LG.zurListe`).
- Fragt ein Zettel nach, liegt „Nein“ ganz unten: dort lag eben noch der Knopf, der ihn geöffnet hat.
- Was etwas verbraucht oder jemanden bewegt, prüft beim Tippen, ob es ihn noch gibt, oder steht in `LG.einmal(() => ...)`. Zwei Tipps können im selben Bild kommen.
- Ist das letzte Stück weg oder jemand gegangen, wählt erst der nächste Tipp wieder (`o.leer` in Laden und Gehege).
- Gold heißt gewählt, Grün passt, Rot braucht Hilfe, Blass fehlt.
- Schrift ab 13 Bildpunkten, auf dem iPad ab 15. Tippflächen ab 44 mal 44.
- Unbekannte Kreaturen heißen „? ? ?“ und sind ein Schatten.
- Kein Satz wird abgeschnitten. Erst nach der Höhe fragen (`LG.dingHoch`, `LG.zeilen`), dann malen.

## Einen Gegenstand eintragen

1. `ITEMS.kennung = { name, fach, preis, text, ... }` wie bisher, das Bild in `dingBild`.
2. In `js/08s_texte.js` eine Zeile mit drei Texten: `setz('kennung', wirkt, wo, witz)`. `wirkt` hat höchstens 58 Zeichen, `wo` 64, `witz` 72. Jeder Text darf eine Funktion sein, wenn er vom Spielstand abhängt.
3. Das Fach rechnet `BESCHRIFTUNG.fach` aus `ITEMS`. Es gibt `siegel`, `heilung`, `entwicklung`, `kueche`, `garten`, `werkzeug` im Beutel, `buch` im Regal, `andenken` und `schlaefer` in der Truhe.
4. Ein neues Buch bekommt dazu einen Eintrag in `REGAL` (`js/08s_buecher.js`), aus einer späteren Datei mit `LG.regal({ ... })`, ein neuer Stein eine Kennung in `BESCHRIFTUNG.STEINE`.

Ohne Eintrag zeigt das Ding seinen Text aus `ITEMS` und liegt im Fach Werkzeug, `GE` meldet es. Beutel, Kampf und Laden brauchen keine weitere Zeile. Kann man es geben, erkennt das `LG.wofuer` an `heil`, `klar`, `weck`, `koch` oder `roh`. Etwas, das man benutzt und behält, bekommt `nutz: { wort, geht(), tu() }` wie die Ratsglut.

## Eine Seite eintragen

```js
LG.seite('wetter', { titel: 'Wetter', male(w, h, o) {
  let y = LG.absatz(0, 0, w, 'Heute regnet es.', { g: 16 }) + 8;
  LG.knopf(0, y, w, 50, 'Nass werden', { gold: true, tu: () => LG.sage('Platsch.', 'gut') });
  LG.inhalt(y + 50);
} });
```

`LG.auf('wetter')` öffnet sie, aus dem Lager wie von draußen. Braucht sie mehrere Felder, kommt `einteilen(F, R, o)` dazu, `R.art` sagt, wie der Platz liegt: `hoch`, `quer`, `lang` oder `breit`. `ueber: true` macht daraus einen Zettel, `allein: true` eine Seite ohne Lager (Kampf, Laden, Kessel). `muss: (o) => true` nimmt das X weg, wo man wählen muss. Soll draußen etwas geschehen, nimmt man `LG.aussen(async () => { ... })`, danach steht man wieder an derselben Stelle.

Ein neuer Eintrag im Lagerbild ist ein Ding in `LAGER.flaechen`, seine Kennung ist der Name der Seite. Danach kommt die Seite in die Liste `SEITEN` von `LG` in `tools/schnelltest.py` und in die von `tools/fingertest.py`.

## Von außen rufen

| Aufruf | Wirkung |
|---|---|
| `hauptMenue()` | das Lager |
| `await LG.auf('kampfbeutel', { wild })` | bringt `{ art, id, k }` mit oder `null` |
| `await teamListe({ titel, start, ab })` | bringt den Platz im Team mit, -1 heißt niemand |
| `BEET.kochbuch(true)` | bringt am Kessel das gewählte Gericht mit |
| `LG.auf('beutel', { fach, id })` | der Beutel, gleich beim richtigen Ding |

## Testen

- **`LG`** öffnet jede Seite in vierzehn Aufteilungen: Schrift, Tippflächen, nichts übereinander, nichts ragt hinaus, B Stufe um Stufe, M und X von überall. Dazu jedes Ding genau einmal und fünfzig Mal auf und zu ohne neue Leinwände.
- **`TM`** Team, Gehege, Zeichen, Optionen. **`GL`** und **`GE`** Gegenstände. **`KL`** Kampfbeutel und Läden, verglichen mit `tools/laeden.json` (Waren, Preise und Sätze jedes Ladens). Ändert sich ein Laden mit Absicht, gehört die Änderung auch dorthin. **`BU`** Bücher.
- **`python3 tools/fingertest.py --lager`** bedient das Menü mit echten Tipps in siebzehn Fenstergrößen, mit und ohne Kreuz.
- **`python3 tools/menuebild.py ordner 390 844`** macht Bilder von allen Seiten.

In den Prüfungen helfen `KT.menue(seite, o, form)`, `KT.tipp(kennung)`, `KT.geh(kennung)` (nur mit Pfeilen), `KT.steht(satz, felder)` und `KT.schluss()`. In der Konsole zeigt `KS.stand()` Seite, Stapel, Meldung und alle Tippflächen.

Zu zweit spielen und Vollbild: siehe [zuzweit.md](zuzweit.md).
