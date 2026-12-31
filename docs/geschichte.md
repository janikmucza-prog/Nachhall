# Geschichte, Ziele und Aufgaben

Code: `js/08b_geschichte.js` (Hauptgeschichte, Tagebuch, Randorte), `js/08c_aufgaben.js` (Aufgaben), `js/08m_karte.js` und `js/08r_karte_*.js` (Karte und Aufgaben, siehe `docs/karte.md`), `js/08e_biotope.js` (Stufenland, Tieflicht, Splitterküste, Finale), `js/08i_<land>.js` und `js/08k_<land>.js` (die vier vergessenen Länder), Karten in `js/05d_gebiete.js` und den übrigen `js/05…`-Dateien.

## Grundidee

„Das Versprechen“ besteht aus fünf Seiten, eine je Biotop. Die Seiten widersprechen sich, jede erzählt eine andere Sicht.

| Seite | Biotop | Wer erzählt | Aussage | Stand |
| --- | --- | --- | --- | --- |
| 1 | Grünwirr | Menschen | Die Kreaturen haben das Versprechen gebrochen | gebaut |
| 2 | Nebelmoor | Kreaturen (Krallenschrift) | Die Menschen haben vergessen | gebaut |
| 3 | Stufenland | Die Leisen | Das Vergessen war ein Geschenk | gebaut |
| 4 | Tieflicht | Ein Schläfer | Er trägt alle Erinnerungen allein | gebaut |
| 5 | Splitterküste | Die Spielfigur | Die Seite ist in der eigenen Handschrift | gebaut |

Wendung: Die Spielfigur war schon einmal hier und hat alles vergessen. Hinweise bisher: der frisch gehauene Name in der Kammer der Namen, Urwurz („Schon wieder du“), Runhild („Du hast mich das alles schon einmal gefragt“).

Bekannter, gewollter Widerspruch: Im Glockenturm hält Erinnern die Schläfer ruhig, laut Ilva weckt es sie.

## Grünwirr

Beben nach dem ersten Hallenzeichen, drei Horchsteine an den Randorten, Tempeltafel (Seite 1), Tür in der Riesenwurzel (`atem`), Entscheidung bei Runhild (`dorf` 1 Wahrheit, 2 Geheimnis). Danach `gruen_fertig`: Tempelhain leuchtet, Bogen am Ende des Farnpfads führt zur Alten Lichtung (Wabenbrumm), Tarnelo steht als Stein im Verwachsenen Pfad, Leute reden anders.

- Moosgarten: Ton suchen, Töne und Balken zeigen die Nähe.
- Flussaue: linke Fußspuren zum Bau des Nagwitz, zugreifen oder warten.
- Rankenpfad: Weg finden, ohne das hohe Gras zu berühren.

## Nebelmoor

Drei verlorene Namen: Gerold (Irrweg), Edda (Angel am Schilfsee), Linde (Graben im Torfstich). Eintragen an der Namenwand, Entscheidung über Edda (`edda` 1 eingetragen, 2 Wunsch geachtet). Mit Seite 2 zusammen `moor_fertig`: dünner Nebel, Altried bewohnt. Angel und Torfhaufen bleiben nutzbar.

## Stufenland

Drei lachende Gesichter kennen je einen Teil eines Witzes (`lach1` Spiegelhof, `lach2` Windgrat, `lach3` Drehscheibenhof). Das dritte führt ins Leisenarchiv: Bo hat sich ihnen angeschlossen (`rivale` 1 kommt mit, 2 geht seinen Weg), Seite 3 (`seite3`), Pointe im Zettelkasten (`pointe`). Im Tempel auf dem Rückgrat bekommt Gebirgon das Ende erzählt (`stufen_fertig`). Danach wackeln keine Treppen mehr und der Weg nach unten ist offen. Halle: Granita, Standzeichen.

## Tieflicht

Tiefatem hält die Luft an. Drei Atemzüge (`atem1` Melodie, `atem2` Echogrotte, `atem3` Unterfluss), dann Säusel in der Stille (`saeusel_tief`), Traumtüren (`traum`, wahr ist die dritte), Seite 4 und eine Erinnerung (`erinnerung` 1 angenommen, 2 aufgeschoben). Danach `tief_fertig`: Licht in allen Höhlen, Wind auf dem See. Halle: Resa Nanz, Echozeichen.

## Splitterküste und Finale

Die letzte Seite ist zerrissen: `schnipsel1` Gezeitenbecken, `schnipsel2` Inselkette, `schnipsel3` Ilva. Sie erzählt, was sie angerichtet hat (`ilva_antwort` 1 verziehen, 2 verärgert). Zusammengesetzt am Schreibtisch im Wrack (`seite5`). Auf dem Leuchtturm wartet Bo als Freund oder Gegner, oben die Entscheidung (`ende`):

1. Alle wecken. Gegen Säusel.
2. Schlafen lassen. Gegen Ilva.
3. Neu anfangen, mit allen. Gegen Säusel, braucht `CHRONIK_ZIEL` (120) gebundene Wesen.

Die Wahl lässt sich wiederholen. Nach jedem Ende lassen sich binden: Urwurz, Gebirgon, Tiefatem, Lohgreif (Leuchtfeuer), Tiefenkron (Kahn), Animara (Insel im Nebel, ab Seite 5).

## Unterblau

Ein eigener Faden, für die drei Enden nicht nötig. Er steht als „Unterblau“ im Tagebuch (`ZIELE` in `js/08q_meerkarte.js`), sobald man Veras Fundzeichen hat und am Leuchtturm war: hinuntertauchen (`ub_riff`), drei der zwölf Summmuscheln hören (`ub_m1` bis `ub_m12`), Senta fragen (`ub_senta`), das Perlzeichen holen (`zeichen_blau`), auf Kopfüber den letzten Ton finden (`ub_zugabe`), am Atemgrund die Altmuschel hören (`ub_fertig`). Zeichen und Ton gehen in beliebiger Reihenfolge, die Altmuschel wartet auf beide. In ihr liegt keine Seite, sondern der Klang des ersten Tages.

Drei Aufgaben aus Mittendrin führen nach oben (`js/08v_faden_blau.js`): `ub_blase` (Bente, Stegangler in Fundhafen), `ub_wind` (Tida, Schirmopa in der Windallee), `ub_oben` (Kunigunde, drei Fässchen). Solange eine davon läuft, bleibt die Person draußen, auch abends.

## Fäden

Was die Länder verbindet. `js/08v_faden.js` enthält nur Technik, je Faden gibt es eine Datei mit Inhalt. Aufgaben, offene Kämpfe und alle älteren Zeichen gehen immer vor. Jeder Faden steht als Ziel im Tagebuch, sobald man das erste Stück gefunden hat.

- **Bettzeug** (`08v_faden_bett.js`): Vor vierzig Jahren haben fünf Länder die drei Schläfer ausgestattet und wurden danach aus den Karten radiert. Lieferscheine bei Mohnika, Oma Wickel, Körnchen, Rosamunde und Tonja Krug (`bett_heide`, `bett_frost`, `bett_sand`, `bett_blau`, `bett_asche`). Überall lag etwas Kleines dabei. Es war für Säusel, die damals ein Kind war und wach bleiben wollte. Nach dem Ende schläft sie in der Stille zum ersten Mal (`bett_fertig`) und schreibt allen fünf (`bett_post_…`). Ausläufer: `bett_mohn` (Urwurz), `bett_socke` (Gebirgon), `bett_prise` (Tiefatem).
- **Erste Seite** (`08v_faden_seite.js`): Die leere erste Seite der Chronik war immer die eigene. Fünf Sätze in Kinderschrift: Windallee, Schneepass, Glaswüste, Buntriff, Aschenstrand (`seite0_…`). Ausläufer: Kokel bekommt sein Holz (`seite0_kokel`). Den letzten Satz kennt Ilva an der Kritzklippe, nach dem Ende (`seite0_fertig`).
- **Bos Fundstücke** (`08v_faden_bo.js`): Bo ist in Windallee, Eisspiegel, Tropfsteintor und Flimmerebene unterwegs und schickt seinem Vater je ein Fundstück (`bo_heide`, `bo_frost`, `bo_tief`, `bo_sand`: 1 dabei, 2 abgegeben). Danach steht ein Regal (`bo_regal`), und nach dem Ende führt Bo daheim durch sein Museum (`bo_heim`).
- **Nach dem Ende** (`08v_faden_ende.js`): 45 Leute sagen beim ersten Ansprechen nach jedem Betreten einen Satz zum gewählten Ende, je Ende einen anderen. Nach Ende 3 sitzt in 16 Orten ein Wesen zu Besuch, nach Ende 1 in dreien.
- **Feuerrunde** (`08w_feuer*.js`): Bo ist zum ersten Mal vor dir da und Meister am Ratsfeuer. Fünf Kämpfe, siehe `docs/hallen.md`.

Neues Gespräch, Fund, neue Figur oder neuer Gast: ein Eintrag in `FADEN`, siehe Kopf von `08v_faden.js`. Geprüft wird alles mit `FA` in `tools/schnelltest.py`.

## Aufgaben

Eintrag in `AUFGABEN`: `geber` (Karte, Figur), optional `an` (Empfänger), `ab` (ab wann), `text`, `fertig`, `bote: 1` (Botengang zu `an`, den man jederzeit abgeben kann: Dann ist `fertig` immer wahr, und Karte wie Tagebuch zeigen die Aufgabe trotzdem als offen), `lohn`, `geld`, `dinge` (Fundstücke, liegen nur während der Aufgabe da), `geheim` (Ort, zu dem sie führt), `danach` und `danachAn` (was Auftraggeber und Empfänger sagen, wenn alles erledigt ist, sonst gilt wieder ihr alter Text). Gelbes ? heißt verfügbar, grünes ! heißt abgeben. Auftraggeber stehen immer an ihrem Platz (`istGeber`).

Geheime Orte (`KARTEN_ORTE` mit Art `geheim`) erscheinen erst nach dem ersten Besuch auf der Karte, zum Beispiel Alte Lichtung und Insel im Nebel (siehe `docs/biotope.md`). 90 Aufgaben insgesamt.

Liegen Dinge an mehreren Orten, zählt der Text sie nach einem Doppelpunkt auf, in derselben Reihenfolge wie in `dinge`: „Finde drei Funken: im Irrweg, in Altried und im Leisenlager.“ Sobald ein Teil gefunden ist, macht `sammelText` daraus von allein „Noch offen: …“. Was für alle Orte gilt, steht vor dem Doppelpunkt („in der Großen Mühle: im Radkeller, …“), sonst fällt es weg, sobald der letzte Ort gefunden ist. Wer selbst zählt, nimmt `nochOffen([[gefunden, 'im Irrweg'], …])` aus `js/08b_geschichte.js`. Ob jedes Ding zu sehen ist, sagt `tools/sichttest.py`, die Ortslisten prüft Abschnitt `MC`.

Prüfen: `python3 tools/schnelltest.py V Q W` spielt Geschichte, alle Aufgaben, Stufenland, Tieflicht, Splitterküste und alle drei Enden durch. Braucht eine Aufgabe Zwischenschritte vor Ort, bekommt Abschnitt Q dafür eine Zeile `if (q.id === '…')`: hingehen, ansprechen oder drücken, nicht bloß die Flagge setzen.
