# Ein neues Biotop bauen

Für alle, die an der Welt weiterbauen, auch für Claude Code und Cursor. Wer sich daran hält, dessen Biotop erscheint auf der Karte und reißt nichts anderes ein.

## Damit man sich nicht in die Quere kommt

- Pro Biotop ein eigener Branch und eigene Dateien, benannt wie bei den vier jüngsten Ländern: `js/05e_<name>.js` für die Karten, `js/08i_<name>.js` für Ereignisse und Bilder, Städte und Dörfer in `js/05g_<name>.js` und `js/08k_<name>.js` (Übersicht in `docs/biotope.md`).
- Vor dem Start und vor dem Zusammenführen `git pull origin main`.
- In vorhandenen Dateien nur ergänzen, was unten steht. `js/06_spiel.js`, `js/07_kampf.js` und `js/09_update.js` nicht anfassen. `version.json` und die Fassungsnummer setzt nur, wer das Spiel einspielt (`node tools/version.js`).
- Alle Dateien teilen sich dieselben Namen. Vor einem neuen `const` oder `function` prüfen, ob es den Namen schon gibt.
- Neue Dateien in `index.html` eintragen: Karten nach `05e_hallen.js`, Ereignisse nach `08g_hallen.js`. Die Prüfungen in `tools/` lesen ihre Dateiliste aus `index.html`.

## Schritte

1. **Karten anlegen.** Aufbau wie in `js/05e_hallen.js`: Zeichenraster mit gleich langen Zeilen, Ziffern in `marken`. Jede Karte bekommt `region: '<name>'`, dieselbe für das ganze Biotop. Geheime Orte zusätzlich `geheim: true`.
2. **Eingang setzen.** Ein Tor oder ein Ding auf einer vorhandenen Karte, das ins Biotop führt, und eines zurück. Beispiele stehen am Ende von `js/05e_hallen.js`.
3. **Farben.** In der eigenen Datei `BIO.<name>` ergänzen, nach dem Vorbild von `stufen` in `js/08d_biotop_bild.js`. Danach auch die Einträge mit `3` am Ende berechnen, so wie die Schleife darunter.
4. **Karte im Menü.** Drei Listen ergänzen, am besten in der eigenen Datei:
   - `BLATT.push(['Kurz', '<erste Karte>'])`. Der Reiter fasst etwa sechs Buchstaben. Die Blattnummer ist `BLATT.length - 1`.
   - `WELT.push({ name, blatt, art, farbe, schrift, weg })`. `weg` ist der Satz, der dort steht, solange das Biotop unentdeckt ist. `art` ist ein Bild aus `kartenZeichen`.
   - `KARTEN_ORTE.<karte> = [x, y, art, blatt]` für jede Karte im Freien, x von 12 bis 150, y von 20 bis 148, mindestens 13 Abstand. Dazu die Wege in `KARTEN_WEGE` und Hinweise in `KARTEN_HINWEIS`.
5. **Dörfer.** Ein Rasthaus heißt `rasthaus_<kürzel>`. Dann kennt der Windritt es von allein.
6. **Ziel.** Ein Eintrag in `ZIELE`, damit das Tagebuch das Biotop führt.
7. **Genau eine Halle.** Jedes Biotop hat eine Arena, nicht mehr und nicht weniger. Siehe unten.
8. **Wesen.** Sie stehen nur im hohen Gras (`,`) und bleiben darin verborgen. In einem Dorf stehen höchstens vier Leute gleichzeitig draußen.

## Die Halle des Biotops

In einem Dorf des Biotops steht die Halle mit einem Hüter und einem eigenen Rätsel davor. Vorbilder: `halle_kerze` in `js/05e_hallen.js` mit dem Ereignis `grautvornix` in `js/08g_hallen.js`, oder eine der jüngeren mit eigenen Dateien, zum Beispiel `js/05f_halle_heide.js` und `js/08j_halle_heide.js`.

1. Innenraum anlegen, seine Kennung beginnt mit `halle_`. Dann malt das Spiel das Haus von allein als Halle. Die Tür ist ein `D` mit einem Tor dorthin.
2. Der Hüter kämpft mit `hallenTeam(level, [['Name', 0], ...])`. Das Team wächst mit, wenn man spät kommt.
3. Nach dem Sieg: `await zeichenBekommen('<Zeichenname>', '<eigene Flagge>', '3 Goldsiegel', [[['Text des Hüters'], 'Name']])`. Die Siegel vorher mit `gib` geben.
4. In der eigenen Datei anmelden:

```
ZEICHEN.push({ name: '<Zeichenname>', biotop: '<Name wie in WELT>', bild: '<name>', wer: '<Hüter>', look: '<Figur aus LOOK>', ort: '<Dorf>', karte: '<karte>', wo: 'Ein Satz, wo die Halle steht.' });
ABZEICHEN.<name> = () => ... ;   // Bild von 30 mal 32 Punkten, die Formen 1, 2 und 7 aus abzeichenNeu sind noch frei
```

Menü, Tagebuch, Karte und der Rat der Hüter zählen die neue Halle dann von allein mit. Weitere Arenen baut man nicht. Wer daneben noch jemanden mit einem Rätsel möchte, macht einen Meister wie Berta Baumstark: Er lehrt etwas, vergibt aber kein Zeichen.

## Prüfen

```
node tools/kartentest.js
python3 tools/schnelltest.py X H R O
```

`X` meldet jeden Ort, der auf der Karte fehlt, keinen Weg hat oder auf einem anderen liegt. Er meldet auch jedes Biotop, das keine oder mehr als eine Halle hat.
