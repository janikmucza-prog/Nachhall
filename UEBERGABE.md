# Übergabe Nachhall, Stand 29.12.2026, 15:20 UTC

Diese Datei liegt nur auf dem Arbeitszweig `claude/brave-mccarthy-fyv3k2`, nicht auf `main`.

## Wo wir stehen
- Fassung 28 ist online (main 6cbe529): Unterwasserwelt Unterblau, gezeichnet, mit acht gemalten Meereswesen. Davor Fassung 27: großer Park, 377 gemalte Kreaturen, neun neue Starter.
- Als Nächstes: Fassung 29. Sie besteht aus drei Teilen, die zusammen hochgehen: Dschungel-Startwelt, elf gemalte Karten vom Stufenland, Leisenarchiv. Der Besitzer hat Einbau und Hochladen schon erlaubt, sobald alles grün ist.
- Danach: gemalte Unterwasserlandschaft und gemalte Stadt Mittendrin. Dann bildschirmfüllend auf dem iPad (erst Bilder zeigen, vor dem Hochladen fragen). Später mehr Kreaturen im Park (erst klären) und das Gestaltungsbuch.
- Gemaltes Tieflicht (zwölf Karten, bd31301) ist noch NICHT erlaubt.

## So arbeiten wir
- Der Besitzer schont sein Guthaben: keine Workflows, keine Helfer, eine Fassung nach der anderen. Tests im Hintergrund starten und nicht zwischendurch nachsehen.
- Vorhandener Code bleibt, wie er ist. Neues sauber: die Technik einmal an einer Stelle, eigene Dateien, vorhandene Anmeldestellen nutzen (LANDBILD.melde, ZEICHEN.push, GEMALTE_BILDER), keine neuen Hüllen um zeichneKarte und Ähnliches.
- Beim Bauen nur betroffene Prüfungen, einmal vor dem Hochladen alle. Tests auf GitHub sind nicht gewünscht.
- Aussehen kommt vom anderen Chat (Zweig claude/figuren-wesen-design). Seine Dateien nicht ändern: js/02_wesen_gfx.js, 02b_formen.js, 02c_wesen_neu.js, 05b_figuren.js. Jede weitere Landschaft braucht ein eigenes Ja des Besitzers.
- Auf Deutsch, kurz, ohne Fachwörter, mit Bildern antworten.

## Zu Beginn von Fassung 29 (dem Besitzer zugesagt)
1. Das wilde Tastendrücken (Y, Y2, Z, Z2, Z3 in tools/schnelltest.py) mit festem Startwert auch für Math.random, damit sich ein Fund genau wiederholen lässt.
2. Neue feste Prüfung: im Kampf jeden Menüpunkt öffnen und wieder schließen, gegen wilde Wesen und gegen Trainer.

## Zwischenstände (alle auf diesem Zweig gesichert, holen mit: git checkout -b name NUMMER)
| Was | Nummer |
|---|---|
| Startwelt als Dschungel | 19c2835c49cc |
| Stufenland gemalt, angefangen | 0adc2c0cc368 |
| Unterwasserwelt mit gemalten Bildern | c6429d20ec45 |
| Gemalte Unterwasserstadt | 3abdee1b715b |
| Vollbild auf dem iPad | ada55a97c39c |
| Pläne, Skripte und Gestaltungsbuch | 556a205187ba |

In den Plänen steht mehr: plaene/WEITER.md (Fahrplan), plaene/HINWEISE_NAECHSTE_LANDSCHAFT.md (gemalte Karten einbauen), plaene/WICHTIG_SPRUENGE.md (iPad, falls vorhanden). Die gemalten Karten selbst liegen auf dem Zweig des anderen Chats: Stufenland 2c20e2b, Leisenarchiv 2229a0d.

## Prüfen und hochladen
- Alle Prüfungen: skripte/gesamt2.sh aus den Plänen, vier gleichzeitig, gut eine Stunde. Die Ordner darin an den neuen Rechner anpassen.
- tools/schnelltest.py meldet immer Rückgabewert 0, auch bei Fehlern. Im Text nach GESAMT FEHLER und FEHL suchen.
- Geduldet sind drei Meldungen in tools/sichttest.py, je 49 %: Funkelstein (kaufhaus2), Dorle (grosswinden), Liese Lang (sw_haus_c).
- Fassung mit node tools/version.js erhöhen. Hochladen als ein Commit direkt auf main, danach jede Datei im Netz vergleichen.
