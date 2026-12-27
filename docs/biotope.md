# Biotope: Zonen und besondere Orte

Regel: Jedes Biotop bekommt sechs bis sieben Zonen und einen besonderen Ort mit mehreren Etagen. Der besondere Ort gehört zum Biotop, nutzt dessen Rätselart und verrät ein Stück der Hintergrundgeschichte (das gebrochene Versprechen zwischen Menschen und Kreaturen, die drei Schläfer, die Zunft der Leisen).

| Biotop | Zonen | Besonderer Ort | Rätsel | Was man dort erfährt | Stand |
| --- | --- | --- | --- | --- | --- |
| Grünwirr | Farnpfad, Moosgarten, Flussaue, Dickichtweg, Verwachsener Pfad, Tempelhain | Tempel der Gesichter, drei Etagen | Kinderreim, Pflanzen | Jemand hat den Tempel aus allen Karten radiert | gebaut |
| Nebelmoor | Irrweg, Stelzenried, Schilfsee, Altried, Torfstich, Moorlager | Versunkener Glockenturm, drei Etagen abwärts | Laternen, Klang der vier Glocken | Hier stehen die Namen, die bewahrt werden sollten, auch der eigene | gebaut |
| Stufenland | Nebeltreppe, Terrassengärten, Spiegelhof, Windgrat, Drehscheibenhalle, Archiv der Leisen, Gipfeldorf | Tempel auf dem Rückgrat, Etagen aufwärts | Spiegel, Drehscheiben, Bodenplatten | Die Stufen sind Schuppen: Der Berg ist der zweite Schläfer | Vorschlag |
| Tieflicht | Tropfsteintor, Pilzgarten, Kristallhalle, Echogrotte, Unterfluss, Schwarzer See | Das Schlafzimmer, eine Kammer unter allen Biotopen | Echo, Licht und Dunkel | Der dritte Schläfer hält den Atem an, solange noch jemand zuhört | Vorschlag |
| Splitterküste | Klippenweg, Gezeitenbecken, Wrackbucht, Inselkette, Leuchtturm, Hütte der Mentorin | Das Wrack der Zusage, Decks unter Wasser | Ebbe und Flut | Das Schiff brachte das Versprechen her, die letzte Seite fehlt | Vorschlag |

Die Zahl der Orte steht im Konzept, Namen und besondere Orte der letzten drei Biotope sind Vorschläge.

## Nebelmoor im Einzelnen

- Altried: überflutetes Dorf. Glocke ohne Klöppel, der Klöppel liegt bei einem Leisen im Torfstich. Nach dem Läuten (`ebbe_altried`) sinkt das Wasser: Schulweg und Turmtür (`oeffnen`) sind frei. Ebbefelder stehen in der Karte als `°`.
- Glockenturm: `turm1` Läutstube mit Spruch, `turm2` Chor mit vier Glocken (Reihenfolge klein, dick, gesprungen, grün; Flag `turm_chor`), `turm3` Kammer der Namen mit Merk.
- Moorlager: Losungswort von der Schultafel, Säusel, Seite 2 von „Das Versprechen“ (siehe `docs/geschichte.md`). Danach Moorgeweih am Schrein im Schilfsee.
- Verfallene Räume: `verfall: 'nass'` oder `'staub'` bei einem Innenraum in `GEBIETE_INNEN`.
