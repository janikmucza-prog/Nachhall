# Geschichte, Ziele und Aufgaben

Code: `js/08b_geschichte.js` (Hauptgeschichte, Tagebuch, Randorte), `js/08c_aufgaben.js` (Aufgaben), Karten in `js/05d_gebiete.js`.

## Grundidee

„Das Versprechen“ besteht aus fünf Seiten, eine je Biotop. Die Seiten widersprechen sich, jede erzählt eine andere Sicht.

| Seite | Biotop | Wer erzählt | Aussage | Stand |
| --- | --- | --- | --- | --- |
| 1 | Grünwirr | Menschen | Die Kreaturen haben das Versprechen gebrochen | gebaut |
| 2 | Nebelmoor | Kreaturen (Krallenschrift) | Die Menschen haben vergessen | gebaut |
| 3 | Stufenland | Die Leisen | Das Vergessen war ein Geschenk | geplant |
| 4 | Tieflicht | Ein Schläfer | Er trägt alle Erinnerungen allein | geplant |
| 5 | Splitterküste | Die Spielfigur | Die Seite ist in der eigenen Handschrift | geplant |

Wendung: Die Spielfigur war schon einmal hier und hat alles vergessen. Hinweise bisher: der frisch gehauene Name in der Kammer der Namen, Urwurz („Schon wieder du“), Runhild („Du hast mich das alles schon einmal gefragt“).

Bekannter, gewollter Widerspruch: Im Glockenturm hält Erinnern die Schläfer ruhig, laut Ilva weckt es sie.

## Grünwirr

Beben nach dem ersten Hallenzeichen, drei Horchsteine an den Randorten, Tempeltafel (Seite 1), Tür in der Riesenwurzel (`atem`), Entscheidung bei Runhild (`dorf` 1 Wahrheit, 2 Geheimnis). Danach `gruen_fertig`: Tempelhain leuchtet, Bogen am Ende des Farnpfads führt zur Alten Lichtung (Wabenbrumm), Tarnelo steht als Stein im Verwachsenen Pfad, Leute reden anders.

- Moosgarten: Ton suchen, Töne und Balken zeigen die Nähe.
- Flussaue: linke Fußspuren zum Bau des Nagwitz, zugreifen oder warten.
- Verwachsener Pfad: Weg finden, ohne das hohe Gras zu berühren.

## Nebelmoor

Drei verlorene Namen: Gerold (Irrweg), Edda (Angel am Schilfsee), Linde (Graben im Torfstich). Eintragen an der Namenwand, Entscheidung über Edda (`edda` 1 eingetragen, 2 Wunsch geachtet). Mit Seite 2 zusammen `moor_fertig`: dünner Nebel, Altried bewohnt. Angel und Torfhaufen bleiben nutzbar.

## Aufgaben

Eintrag in `AUFGABEN`: `geber` (Karte, Figur), optional `an` (Empfänger), `ab` (ab wann), `text`, `fertig`, `lohn`, `geld`, `dinge` (Fundstücke, liegen nur während der Aufgabe da), `geheim` (Ort, zu dem sie führt). Gelbes ? heißt verfügbar, grünes ! heißt abgeben. Auftraggeber stehen immer an ihrem Platz (`istGeber`).

Geheime Orte (`KARTEN_ORTE` mit Art `geheim`) erscheinen erst nach dem ersten Besuch auf der Karte: Alte Lichtung, Hinter dem Felsspalt, Insel im Nebel.

Prüfen: `python3 tools/schnelltest.py V Q` spielt Geschichte und alle Aufgaben durch.
