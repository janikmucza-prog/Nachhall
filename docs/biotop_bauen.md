# Ein neues Biotop bauen

Für alle, die an der Welt weiterbauen, auch für Claude Code und Cursor. Wer sich daran hält, dessen Biotop erscheint auf der Karte und reißt nichts anderes ein.

## Damit man sich nicht in die Quere kommt

- Pro Biotop ein eigener Branch und eigene Dateien, benannt wie bei den vier jüngsten Ländern: `js/05e_<name>.js` für die Karten, `js/08i_<name>.js` für Ereignisse und Bilder, Städte und Dörfer in `js/05g_<name>.js` und `js/08k_<name>.js` (Übersicht in `docs/biotope.md`).
- Vor dem Start und vor dem Zusammenführen `git pull origin main`.
- In vorhandenen Dateien nur ergänzen, was unten steht. `js/06_spiel.js`, `js/07_kampf.js` und `js/09_update.js` nicht anfassen. `version.json` und die Fassungsnummer setzt nur, wer das Spiel einspielt (`node tools/version.js`).
- Alle Dateien teilen sich dieselben Namen. Vor einem neuen `const` oder `function` prüfen, ob es den Namen schon gibt.
- Leute, Orte, Dinge und Aufgaben heißen im Spiel kurz: ein Vorname oder ein Wort, Titel stehen nur im Text. In einer Stadt samt ihren Häusern heißt niemand wie ein anderer, und wer etwas bekommen soll, wird im Aufgabentext so genannt wie über seinem Kopf. Ein Ort passt ungekürzt auf den Ortszettel der Karte. `MA` meldet, was davon nicht stimmt.
- Neue Dateien in `index.html` eintragen: Karten nach `05e_hallen.js`, Ereignisse nach `08g_hallen.js`. Die Prüfungen in `tools/` lesen ihre Dateiliste aus `index.html`.

## Schritte

1. **Karten anlegen.** Aufbau wie in `js/05e_hallen.js`: Zeichenraster mit gleich langen Zeilen, Ziffern in `marken`. Jede Karte bekommt `region: '<name>'`, dieselbe für das ganze Biotop. Geheime Orte zusätzlich `geheim: true`.
2. **Eingang setzen.** Ein Tor oder ein Ding auf einer vorhandenen Karte, das ins Biotop führt, und eines zurück. Beispiele stehen am Ende von `js/05e_hallen.js`.
3. **Farben.** In der eigenen Datei `BIO.<name>` ergänzen, nach dem Vorbild von `stufen` in `js/08d_biotop_bild.js`. Danach auch die Einträge mit `3` am Ende berechnen, so wie die Schleife darunter.
4. **Karte im Menü.** Die ganze Anleitung samt Beispielen steht in `docs/karte.md` unter „Ein Land eintragen“. Kurz:
   - `BLATT.push(['Kurz', '<erste Karte>'])` und `WELT.push({ name, blatt, weg })`. Die Blattnummer ist `BLATT.length - 1`. `weg` ist der Satz, der dort steht, solange das Biotop unentdeckt ist.
   - `KARTEN_ORTE.<karte> = [x, y, art, blatt]` für jede Karte im Freien, x von 12 bis 150, y von 20 bis 148, mindestens 13 Abstand. Dazu die Wege in `KARTEN_WEGE` und Hinweise in `KARTEN_HINWEIS`.
   - Aussehen als Eintrag in `LAND` (`js/08r_karte_welt.js`), danach `python3 tools/kartenbilder.py orte <datei>` für die Bilder der Orte.
   - Hat ein Tor eine Bedingung, bekommt sein Ereignis einen Satz in `WEG_TOR`. Führt etwas anderes als ein Tor hinüber, gehört es in `WEG_STEGE`, trennt ein Rätsel zwei Ausgänge, in `WEG_RIEGEL` (alle in `js/08m_karte.js`, siehe `docs/karte.md`). `MA` meldet, was fehlt.
5. **Dörfer.** Ein Rasthaus heißt `rasthaus_<kürzel>`. Dann kennt der Windritt es von allein.
6. **Ziel.** Ein Eintrag in `ZIELE`, damit Tagebuch und Karte das Biotop führen.
7. **Genau eine Halle.** Jedes Biotop hat eine Arena, nicht mehr und nicht weniger. Siehe unten.
8. **Wesen.** Sie stehen nur im hohen Gras (`,`) und bleiben darin verborgen. In einem Dorf stehen höchstens vier Leute gleichzeitig draußen.
9. **Im Dorf fragt man erst.** In Dörfern, Städten und Kaufhäusern springt niemand einen an. Wer dort kämpfen möchte, hat keine `sicht`, dafür `frage: ['Frage', 'Satz bei Ja', 'Satz bei Nein']` in seinem `kampf` (`js/08l_leute.js`). Auf Wegen, in Höhlen und in Hallen bleibt es bei `sicht`. Der Test `MB` prüft alle Siedlungen.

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
python3 tools/schnelltest.py X H R O MA MC
python3 tools/sichttest.py <karte> <karte>
```

`sichttest.py` meldet alles zum Ansprechen, von dem weniger als die Hälfte zu sehen ist. Am besten rückt man das Ding an eine offene Stelle. Geht das nicht, weil es am Waldrand liegen soll, kommt das Feld in `FREIE_SICHT` (`js/08n_sicht.js`), dann rücken die Bäume davor zur Seite. Hinter Häusern hilft nur Umziehen. Was mit Absicht versteckt ist und wofür ein Text im Spiel den Hinweis gibt, steht mit Begründung in `ABSICHT` im Werkzeug. Alle Karten auf einmal dauern lang, dafür gibt es `--teil 1/4` bis `--teil 4/4`.

Hebt man etwas auf, setzt `kartenTeile` die Karte neu zusammen: Der Boden bleibt, `dinge` und `kaesten` entstehen neu. Wer `kartenTeile` umhüllt, legt eigene Dinge also bei jedem neuen `teile` an, nicht nur beim ersten Mal (`t !== k.teile` von vorher, nicht `!k.teile`). `sichttest.py` baut jede Karte einmal um und meldet, wo danach etwas anders steht. Unter einem Brief malt `bodenBild` das Feld darunter (`unter`), damit nach dem Aufheben kein Loch im Weg bleibt.

`X` meldet jeden Ort, der auf der Karte fehlt, keinen Weg hat oder auf einem anderen liegt. Er meldet auch jedes Biotop, das keine oder mehr als eine Halle hat.

## Begleiter und Ritt

`js/06d_begleiter.js` malt beides. Der Begleiter hat kein eigenes Tempo: `partnerSchritt` teilt seinen Weg nach `W.s.geht` auf, darum bleibt er immer ein Feld dahinter. Neue Körperform? In `GANGARTEN` eintragen (`schweb`, `huepf`, `kriech`), sonst läuft sie. Wer den Begleiter versetzt, setzt `x, y, px, py`. Wer jemanden aufs Wasser setzt, setzt `W.ritt` auf die Kreatur, alles andere ergibt sich. Reiten ist so schnell wie Rennen. Prüfen: `python3 tools/schnelltest.py BG`.

**Wo man schwimmt.** Überall draußen, wo echtes Wasser ist: nicht in Wolken, Lava, Trugbildern oder zwischen Eisschollen. Mit wilden Wesen im Wasser: Zeile in `RITT` (`js/08g_hallen.js`), ohne: Karte in `SCHWIMMT`. Steckt ein Rätsel im Wasser, kommt die Karte in `RITT_ZU`: ab wann es trägt und was das Wesen vorher dazu sagt. Liegt ein Schiff im Weg, `RITT_FEST`. Der Test `BW` rechnet auf jeder Karte ohne `RITT_ZU` nach, ob man schwimmend an etwas kommt, das zu Fuß noch versperrt ist, und wird dann rot. Prüfen: `python3 tools/schnelltest.py BW`.

## Unter Wasser: Unterblau (Fassung 28)

Unterblau ist ein Biotop ohne Land. Die drei Köpfe `js/05m_unterblau.js`, `js/08q_tauchen.js` und `js/08q_unterblau.js` erklären ihre Schnittstelle selbst, hier steht nur, wie es zusammenhängt.

| Datei | Was |
|---|---|
| `js/05m_*.js` | Karten. Jede entsteht mit `meerKarte(kennung, {...})` |
| `js/08q_tauchen.js` | `TAUCHEN`: Abstieg, Blase, Blau, Licht, Klang, Lieder und alle Regeln |
| `js/08q_unterblau.js` | `UBMAL`: Boden, Riff, Korallen, Tang, Fische, Kampfplätze, Meer um die Räume |
| `js/08t_unterblau.js` | `UBLAND`: die gemalten Bilder für sechs Karten, siehe unten |
| `js/08q_meerkarte.js` | Orte und Wege auf der gemalten Karte |

- **Eine neue Karte im Freien** ist `meerKarte` mit `#`, `:`, `=` und `,`. Riff, Kante, Bewuchs und Seegras malt `UBMAL.teile` von selbst. Eigen wird sie mit `UBMAL.karte[id] = { wahl, dinge, boden, leben }`. Muster ist das Buntriff.
- **Dazu je Karte möglich** (alles in `UBMAL.karte[id]`): `wahl.halm` eigene Halmfarben, `wiege(x, y)` eigene Stellung des Seegrases (0 bis 3 wiegt, 4 und 5 ist eine Welle, Beispiel Wogenwiese), `riff(k, x, y, L, V)` eigener Wuchs auf `#`, gibt `true` zurück, wenn das Feld versorgt ist (Beispiel Tangwald). Summmuscheln stehen in `SUMMORT` und kommen von selbst auf die Karte.
- **Verboten** sind `~`, `.` und `*`: Wasserfelder ließen sich angeln und reiten, Wiese und Blumen gibt es dort nicht. `TA` prüft das.
- **Ein neuer Weg nach oben** ist eine Zeile in `TAUCHEN.stellen` und eine in `WEG_STEGE`.
- **Trockene Räume** haben `trocken: true`, dann gibt es keine Blase, kein Blau und keinen dumpfen Klang.
- **Prüfen:** `python3 tools/schnelltest.py TA X MA`.

### Gemalt oder gezeichnet

Buntriff, Wogenwiese, Tangwald, Kopfüber (außen), Schummergraben und Atemgrund sind gemalt. Alles andere unter Wasser ist gezeichnet.

- **Bilder:** drei Bögen unter `grafik/land/unterblau/` (`teile`, `boden`, `kampf`). `python3 tools/unterblaubogen.py WERKSTATT` packt sie aus der Werkstatt neu und schreibt das Verzeichnis zwischen `BOGEN ANFANG` und `BOGEN ENDE` in `js/08t_unterblau.js`.
- **Laden:** `UBLAND` holt die Bögen, sobald man eine Karte mit Tauchstelle betritt (`UBLAND.nah`). Eine neue Tauchstelle gehört dort hinein. Fehlt etwas, gilt die Zeichnung, und nichts springt um, solange man die Karte ansieht.
- **Austauschen:** Jede Malfunktion in `js/08q_unterblau.js` fragt `UBMAL.maler()`. Der Kopf dieser Datei sagt, welche Namen es gibt. Wer eine weitere Karte malen will, trägt sie in `UBLAND.karten` ein und gibt ihr einen Eintrag in `M.wahl`.
- **Farben:** Korallen, Tang und Gras liegen grau im Bogen und bekommen ihre Farbe im Spiel aus `FARB`. So passen sie zum Wasser jeder Karte.
- **Prüfen:** `python3 tools/schnelltest.py UG`.
