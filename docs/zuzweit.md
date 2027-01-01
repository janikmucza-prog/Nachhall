# Zu zweit und Vollbild

## Zu zweit
Zwei Geräte, jeder spielt seinen eigenen Stand. Geteilt wird nur, was man sieht: Ort, Schritte, Ritt, erste Kreatur, ob jemand gerade kämpft. Dazu acht feste Zurufe (kein freier Chat) und Geschenke.

- `js/08x_leitung.js` trägt Nachrichten und weiß nichts vom Spiel. Die Geräte sprechen direkt miteinander (WebRTC). Zusammen bringt sie der öffentliche Vermittler von PeerJS (0.peerjs.com) über einen Code aus fünf Buchstaben. Die Bibliothek liegt in `js/fremd/` und lädt erst bei Bedarf.
- `js/08x_zuzweit.js` hält die Regeln. Jede Nachricht geht durch `PRUEFE`, alles Unbekannte fällt weg. Der Gastgeber muss Ja sagen, beide brauchen dieselbe Fassung. Reißt die Verbindung, wird sie von allein wieder gesucht.
- `js/08x_zuzweit_bild.js` malt den Freund (die eigene Figur mit blauer Kappe), Name, Sprechblase und das Schild oben rechts.
- `js/08x_zuzweit_seite.js` enthält die Seiten im Menü. Einstieg: Ausweis und Optionen.

Kleine Spiele für zwischendurch: [spiele.md](spiele.md). Tempel zu zweit: [glutflut.md](glutflut.md).
Was zwischen Boden und Figuren in der Welt zu sehen sein soll, trägt sich in `DAZWISCHEN` ein (`js/05b_bilder.js`), nie um `zeichneKarte` herum: Gemalte Karten überspringen alte Hüllen.

Neue Nachricht: in `PRUEFE` prüfen, in `TU` ausführen, im Kopf der Datei nennen.
Prüfen: `tools/schnelltest.py ZW` (ohne Netz) und `tools/zuzweittest.py` (zwei Browser, echte Verbindung, mit `--echt` über den öffentlichen Vermittler).

## Vollbild
Auf Tablets im Querformat deckt die Welt den ganzen Schirm (`js/06e_vollbild.js`, Schalter in den Optionen). Gespräche, Kampf und Spiele liegen auf einer zweiten Leinwand zwischen Kreuz und A/B.

- Die Kamera kommt immer aus `weltKamera(k, s)`, nie selbst rechnen.
- Schilder am oberen Rand der Welt durch `VOLL.oben(fn)`, Zeilen am unteren Rand durch `VOLL.unten(fn)` malen.
- Ein Fenster, dessen Leiste oben steht, bekommt `anOben: true`.
- Fingerpunkte nie aus `cv` rechnen, sondern aus `VOLL.flaeche()`.

Prüfen: `tools/fingertest.py --geraete`.
