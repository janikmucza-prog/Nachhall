# FASSUNG 27: DER GROSSE PARK

Bauplan für fünf Trupps gleichzeitig. Gelesen am Arbeitsstand von Fassung 26 (Dateien dort ändern sich noch, deshalb überall nach Namen suchen, nie nach Zeilennummern). Gerechnet mit node, nicht gespielt.
**Kern:** Hinter dem Torhaus liegt ein Platz, um ihn neun Zonen, je Biotop eine. Das Ende ist überall gleich: Ein Wesen steht vor dir, du wählst, was du tust. Der Weg dorthin ist neunmal ein anderes Spiel. Gekämpft wird nirgends.
## 0. Regeln für alle
1. Nichts Altes zurückbauen: Locken, Halm, Korb, sieben Siegel, 300 Marken, acht Ziele, Sohlen, Falterglas bleiben. `wesen.zahl` bleibt 0. Binden gibt keine Erfahrung.
2. Region aller Karten `stufen`, das Aussehen kommt aus eigenem `bio` über `landBild`. Kein Eintrag in WELT, keine Halle, kein Zeichen.
3. Texte kurz, trocken, warm, ohne Gedankenstriche. Meldungen höchstens 224 breit (`breite(t, 7)`), Titel und Namen ein Wort, höchstens 12 Zeichen.
4. Jede Karte eigen in Grundriss und Bild, weich und rund, keine Kante über sechs Felder ohne Bruch, gemalte Umgebung statt Schwarz.
5. Alles geht mit Finger, Tasten und Steuerkreuz, ohne Ton und ohne schnelle Reflexe. Jeder Ton hat ein Bild dazu.
6. Wasser (`~`) nur im Riffgarten und im alten Stillsee. Eis, Glanzstein und Höhlensee sind nie `~`. Geangelt wird im Park nirgends (kein Eintrag in `ORTE`).
7. Finger weg von `js/02_wesen_gfx.js`, `02b_formen.js`, `02c_wesen_neu.js`, `05b_figuren.js`, `09_update.js`, `version.json`.
8. Jeder Trupp in eigener Kopie, kein commit, push, checkout, stash. Ein Block `{ }` je Datei. Globale Namen und `W.<feld>` vorher greppen. Höchstens ein Browser je Trupp.
## 1. Überblick
| Kennung | Titel | Biotop | Größe | offen, sobald besucht | Stufen, höchstens | Trupp |
|---|---|---|---|---|---|---|
| `sg_platz` | Wartplatz | Mitte | 44x34 | immer | | A |
| `sg_rast` | Heuhaus | innen | 11x9 | immer | | A |
| `schonung` | Schonung | Stufenland | bleibt 38x34 | immer | 20 bis 26, 36 | A |
| `stillwasser` | Stillsee | Nebelmoor | bleibt 42x33 | immer | 20 bis 27, 36 | A |
| `mooshang` | Mooshang | Grünwirr | bleibt 36x42 | immer | 20 bis 26, 36 | A |
| `pk_lagune` | Riffgarten | Splitterküste | 44x38 | `fundhafen` | 30 bis 35, 44 | B |
| `pk_kristall` | Glimmgang | Tieflicht | 44x34 | `pilzgarten` | 26 bis 34, 42 | B |
| `pk_heide` | Kornmeer | Goldheide | 48x34 | `strohweiler` | 20 bis 28, 36 | C |
| `pk_schnee` | Spurenhang | Frostkamm | 36x44 | `daunendorf` | 24 bis 31, 40 | C |
| `pk_wueste` | Lugsand | Flimmersand | 50x30 | `siebenbrunn` | 32 bis 37, 45 | D |
| `pk_vulkan` | Glutgarten | Aschenland | 40x40 | `russheim` | 38 bis 42, 48 | D |

`bio` heißt wie die Kennung. Offen heißt `warIn(<Dorf>)`, also die erste Siedlung des Landes. Höchststufe als `sgHoechst` in der Karte, ohne Angabe 36.
## 2. Der Platz und der Anschluss
### 2.1 Raster `sg_platz` (nachgerechnet: 891 begehbare Felder, alle Tore und Sockel erreichbar, kein offener Rand)
```
     01234567890123456789012345678901234567890123
  0  ##########=###########=#####################
  1  ##########=###########=#####################
  2  ##########=###########=#########^^^^^#######
  3  ##########=###########=########^^^=^^^######
  4  ##########=######.....=.....###^^^=^^^######
  5  #######...=.##......A.=.S......##.=...######
  6  #####.....===.........=........====.*.A.####
  7  ####....A*..=.....#...=...u....=.........###
  8  ####........=....##...=.....====.....=======
  9  =======.....===..u..u.=.....=........=....##
 10  ####..=.......=.......=..====....=====...###
 11  ####..====....=.**....=..=.......=.......###
 12  #####....=....====....=..=...=====......####
 13  #####....=#u.....=.:q:::q:...=n....u....####
 14  ####..uu.=====...=q:::::::q..=.**..##....###
 15  ####T........=...:::::::::::==...........###
 16  ####.A.......=..q::::::::::::..........A.###
 17  ####......======:::::::::::::....=======.###
 18  ####.======.....:q:::::::::::=====.....=====
 19  ####.=...........::::::::::q.............###
 20  ======..*...**u...:q:::::q:.....uRRRRRR..###
 21  #####..............:::::::.......RRRRRR.####
 22  #####........n..====..=..====....WWWWWW.####
 23  ####..S.........=.....=.....=....WWDWWW..###
 24  ###.............=.....=...**=..=*===..**..##
 25  ###..........====..n..=.....====..........##
 26  ###..........=........=........=........T.##
 27  ####.........=...**...=..n.u...=.........###
 28  #####......===......S.=.A......===...u..####
 29  #######...#=##........=...T....##=#...######
 30  ###########=#####.....=.....#####=##########
 31  ###########=##########=##########=##########
 32  ###########=##########=##########=##########
 33  ###########=##########=##########=##########
```
- `q` sind die neun **Sockel**, keine Lockstellen: `stellen: []` (muss als leere Liste da sein, `betreten` läuft darüber), `taten` zeigt auf `pkSockel`.
- Funde `T` (4,15), (26,29), (40,26). Schilder `S` (24,5), (20,28), (6,23). Laternen `A` (20,5), (8,7), (38,6), (39,16), (5,16), (24,28). Bänke `n` (30,13), (13,22), (19,25), (25,27).
- Schlich (20,17). Der Begleiter `sg_partner` wartet ab jetzt nur noch hier, bei (23,30), nicht mehr im Bambuswald (18,29).
- Die Hohlwege zu den Toren zeigen schon das Land dahinter: Ähren links oben, Schnee auf den Zweigen links, Kristalle am Fels, Muscheln rechts, Sandwehen unten rechts, Asche unten links. So findet man die Zonen ohne Schild. Bei geschlossenem Tor ist der Hohlweg noch kahl.
- Leeres rundes Becken um (9,23) für Fassung 28. Schlich: „Da kommt einmal etwas hinein. Ich weiß noch nicht, was. Das Becken tut so, als wüsste es das.“
### 2.2 Alle Tore (verbindlich, niemand verschiebt sie)
| hin | Ankunft | zurück | Ankunft | Flagge, Ereignis |
|---|---|---|---|---|
| `sg_tor` 7,1 (Ziel neu) | `sg_platz` 22,32 | `sg_platz` 22,33 | `sg_tor` 7,2 | `sg_gast`, `sgEinlass` bleiben |
| `sg_platz` 22,0 | `schonung` 20,32 | `schonung` 20,33 (Ziel neu) | `sg_platz` 22,1 | |
| `sg_platz` 10,0 | `mooshang` 1,26 | `mooshang` **0,26 neu** | `sg_platz` 10,1 | |
| `sg_platz` 43,8 | `stillwasser` 19,31 | `stillwasser` **19,32 neu** | `sg_platz` 42,8 | |
| `sg_platz` 34,3 | `pk_kristall` 22,32 | `pk_kristall` 22,33 | `sg_platz` 34,4 | `pk_auf_kristall`, `pkZuKristall` |
| `sg_platz` 0,9 | `pk_heide` 46,16 | `pk_heide` 47,16 | `sg_platz` 1,9 | `pk_auf_heide`, `pkZuHeide` |
| `sg_platz` 0,20 | `pk_schnee` 34,22 | `pk_schnee` 35,22 | `sg_platz` 1,20 | `pk_auf_schnee`, `pkZuSchnee` |
| `sg_platz` 43,18 | `pk_lagune` 1,18 | `pk_lagune` 0,18 | `sg_platz` 42,18 | `pk_auf_lagune`, `pkZuLagune` |
| `sg_platz` 33,33 | `pk_wueste` 24,1 | `pk_wueste` 24,0 | `sg_platz` 33,32 | `pk_auf_wueste`, `pkZuWueste` |
| `sg_platz` 11,33 | `pk_vulkan` 20,1 | `pk_vulkan` 20,0 | `sg_platz` 11,32 | `pk_auf_vulkan`, `pkZuVulkan` |
| `sg_platz` 35,23 (Tür D) | `sg_rast` 5,7 | `sg_rast` 5,8 (Matte m) | `sg_platz` 35,24 | |

Geprüft: `mooshang` (0,26) bis (3,26) sind heute `#`, werden `=` und treffen bei (4,26) auf freie Wiese. `stillwasser` (19,32) ist heute `#`, wird `=`, darüber ist frei. Keine alte Karte ändert ihre Größe, Tore stehen nicht im Spielstand: Jeder alte Standort bleibt gültig. Die Querwege der alten drei bleiben.
### 2.3 Umbau in `08o_schonung.js` und `05k_schonung.js` (nur Trupp A)
| Stelle | neu |
|---|---|
| `IDS`, `KS` | neue Liste `ZONEN` in Ringfolge: schonung, stillwasser, mooshang, pk_heide, pk_schnee, pk_kristall, pk_lagune, pk_wueste, pk_vulkan. `ARTEN()`, `artVon`, `werKommt`, Wartbuch, `WUCHT_NICHT` nutzen ZONEN, `IDS` nur noch, was wirklich die alten drei meint. `08o` lädt nach den `05l`, die Karten sind also da |
| `drinSg(id)` | dazu `sg_platz`, `sg_rast`, alle ZONEN. **Vergessen heißt: Der erste Schritt auf den Platz beendet den Besuch** |
| Platz | `sg: 2`: kein `takt()`, kein Locken, kein Rascheln. Er bekommt trotzdem `W.sg` und `W.partner = null` |
| `takt()` | `boe` nur für `schonung`, `muender` nur für Karten mit Hall. Danach Aufruf `zone.takt` |
| `sgEinlass` | Ziel `sg_platz` 22,32 |
| `leer()` | „Zurück zu Schlich?“ führt nach `sg_platz` 22,18 |
| Schlich im Torhaus | `nurBis: 'sg_gast'`, während des Besuchs steht er auf dem Platz, nie an zwei Orten. „Besuch beenden“ auf dem Platz: erst `beende()`, dann `starteWechsel('sg_tor', 7, 3, 0)` |
| Tresen bei laufendem Besuch | „Ein Zettel: BIN DRAUSSEN. KLOPFEN IST NETT GEMEINT.“ |
| `stufe` | `KARTEN[id].sgHoechst || 36` |
| `melden()` | `WEG_STEGE` **und** die Umhüllung von `wegStellen`: Paar terrassen und sg_platz statt terrassen und schonung. `OBEN` (Bäume beiseite) je Karte als Liste, für `sg_platz` 10 und 22. `FREIE_SICHT` um alle neuen Tore, Schilder, Sockel. `WEG_TOR` für die sechs Zonentore |
| Texte | „Drei Ecken, neun Arten“ bei Schlich, „von 9“, „von 8“, `KARTEN_HINWEIS` der alten drei, `UR_WORT`, `sgBank` je Karte |
**Alte Datei, eine Zeile:** `angekommen` in `js/08g_hallen.js` greift beim Verlassen des Wassers auf `W.partner.x` zu. Im Park ist `W.partner` leer, das stürzt ab. A setzt den Teil mit `p` unter `if (p)`. Ohne das geht der Riffgarten nicht.
**Ohne laufenden Besuch** (alter Stand, Aufwachen): Alles ist begehbar, es kommt nur niemand. Schlich auf dem Platz bietet dann die Anmeldung an wie im Torhaus. Die Zonentore hängen nur am bereisten Land, nie am Besuch.
**`oeffne()`** setzt oder löscht die sechs `pk_auf_*` aus `warIn(Dorf)`, in der Umhüllung von `betreten` auf **jeder** Karte. Alte Stände stimmen damit sofort, und der rote Pfeil rechnet richtig.
### 2.4 Neun Stücke
Schlich hebt aus jedem Land etwas auf, „damit nichts verloren geht“. Kommt man zum ersten Mal auf den Platz, nachdem ein Land bereist ist, findet er etwas an einem, fragt, ob er es behalten darf, und legt es auf den Sockel. Hinter dem Tor hört und sieht man die Zone aufgehen. Flagge `pk_stueck_<zone>`, nur für die Szene. Das Tor ist da schon offen, wer sie verpasst, verliert nichts. Mehrere Länder auf einmal: **eine** Rede, „Halt. Bleib stehen. Das wird länger.“, dann je Stück ein Satz.

| Zone | Sockel | Stück | Schlich |
|---|---|---|---|
| Schonung | 20,13 | Bambusring | liegt von Anfang an da |
| Stillsee | 24,13 | Glas Moorwasser | liegt da: „Es ist noch dasselbe Wasser. Ich frage jeden Morgen.“ |
| Mooshang | 18,14 | Moospolster | liegt da |
| Kornmeer | 16,16 | Ähre | „Du hast eine Ähre hinter dem Ohr. Schon länger. Alle haben höflich nichts gesagt.“ |
| Spurenhang | 17,18 | Schnee in einer Tasse | „In deiner Kapuze ist noch Schnee. Der weiß nicht, dass er schmelzen darf. Sagen wir es ihm nicht.“ |
| Glimmgang | 26,14 | Kristallstaub | „Dein Ärmel leuchtet. Nur der linke. Darf ich den ausschütteln?“ |
| Riffgarten | 27,19 | Muschel | „Es rauscht aus deiner Tasche. Entweder bist du undicht, oder das ist eine Muschel.“ |
| Lugsand | 25,20 | Häufchen Sand | „Zieh mal den Schuh aus. Ja. Das reicht für eine kleine Wüste.“ |
| Glutgarten | 19,20 | warme Asche | „Du hast Asche auf der Schulter. Und sie ist noch warm. Das nenne ich Gastfreundschaft.“ |

Alle neun, genau einmal: „So. Jetzt ist von allem etwas da. Falls es draußen einmal jemand vergisst.“ Mehr nicht. Leerer Sockel: „Ein leerer Sockel. Er ist abgestaubt.“

Geschlossene Tore, ein Text für Ereignis und `WEG_TOR`: `pkZuHeide` „Hinter dem Zaun ist Acker. Er wartet auf etwas aus der Goldheide.“ · `pkZuSchnee` „Kalt zieht es hier. Aber Schnee liegt keiner. Warst du im Frostkamm?“ · `pkZuKristall` „Eine Höhle ohne Licht. Im Tieflicht gäbe es welches.“ · `pkZuLagune` „Ein leeres Ufer. Der Splitterküste hat noch niemand Bescheid gesagt.“ · `pkZuWueste` „Ein Weg aus Stein. Für Sand müsste jemand im Flimmersand gewesen sein.“ · `pkZuVulkan` „Der Boden ist kalt. Er hätte gern Besuch aus dem Aschenland.“
### 2.5 Heuhaus `sg_rast`
`|||||||||||` · `|||||||||||` · `|b_b___b_b|` · `|_________|` · `|cc______k|` · `|_________|` · `|n_______n|` · `|_________|` · `|||||m|||||` (neun Zeilen, Tür 5,8)
- Kennung **nicht** mit `rasthaus` am Anfang, sonst entsteht ein Windritt-Landeplatz im Park. Eigenes Ereignis `pkRast`: heilt das Team, setzt `SP.rast` nicht (sonst wacht man nach einer Niederlage draußen im Park auf).
- Waltraud (2,3): „Betten sind frei. Alle zu kurz, das ist gerecht.“ Heuboden, neun Matratzen mit neun Füllungen, `UMGEBUNG.sg_rast` malt den Platz draußen.
- **Schlafen bis Abend oder Morgen**, weil ein Spieltag 40 Minuten dauert und viele nur nachts kommen. Drei Riegel: nur bei laufendem Besuch; frühestens 1200 Sekunden nach dem letzten Mal (`BEET.stand().uhr`, gemerkt in `SP.schonung.schlief`); Beete wachsen nicht mit (`BEET.stand().sah = SP.zeit` nach dem Sprung). Zu früh: „Du bist doch gerade erst aufgestanden. Dein Kissen ist noch beleidigt.“
## 3. Das gemeinsame Ende: die Begegnung (`js/08p_begegnung.js`, A)
### 3.1 Ablauf
Kein Kampfbild, die Karte bleibt sichtbar. Oben Name, Stufe und der bekannte Halm mit fünf Körnern, unten vier Zeilen (`merk: 'pk_begegnung'`): **Stillhalten** · **Beere hinhalten** (bestehendes `beerenWahl`) · **Siegel hinhalten** (rechts die Chance aus `CHANCE`) · **Weitergehen** (auch B). Vor jeder Wahl zeigt das Wesen eine Regung, als Haltung, Zeichen über dem Kopf und halber Satz:

| Regung | Satz | gut | mäßig | schlecht |
|---|---|---|---|---|
| lauscht | „spitzt die Ohren.“ | Stillhalten +1,2 | Beere +0,5 | Siegel zählt ein Korn weniger |
| schnuppert | „schnuppert in deine Richtung.“ | Lieblingsbeere +2,5, passende +1,5 | Stillhalten +0,5 | falsche Beere 0 |
| zögert | „hat schon einen Fuß in der Luft.“ | Stillhalten +0,8 | | Beere oder Siegel: zuckt, minus 1 |
| neugierig | „kommt einen halben Schritt näher.“ | Siegel zählt ein Korn mehr | Stillhalten +0,8 | |
| gähnt | „gähnt. Man sieht alle Zähne. Es sind wenige.“ | alles +0,8 | | |

- Höchstens fünf Runden, dann geht es freundlich. Zweimal gezuckt: sofort weg. Nie dreimal dieselbe Regung. Die Eigenart (`SCHLAG`) verschiebt die Häufigkeit: Scheue zögern oft, Neugierige kommen näher.
- Siegel misslungen: Siegel weg, es geht. Gelungen: bestehendes `binde(g)` mit `g.l = null`. **`binde` ruft beim Misslingen `erschrickt` und setzt `g.z = 'frisst'`**, das passt nur zum Lockstein: eigener Zweig für `g.begegnung`.
- Voller Halm: Zeile 3 fragt zuerst „Siegel“ oder „Laufen lassen“ (bestehende Freundschaft). Keine Siegel mehr: Zeile 3 heißt nur „Laufen lassen“.
- Ins Wartbuch über `eintrag(name)`. Die ganz Seltenen (`u`) kommen nie in einer Begegnung, nur an den Lockstein und nur zu ihrer Lieblingsbeere.
- **Startzutrauen 0 bis 3** gibt der Weg dorthin. Hineingestolpert 0, den Kniff der Zone geschafft 2 bis 3. Das ist die Belohnung der Zonen.
### 3.2 Schnittstelle
```js
schonung.zone(id, {
  herein(S, k) {}, takt(S, k) {},            // eigener Zustand nur in S.z (W.sg.z), bei jedem Betreten neu, nie im Spielstand
  schritt(S, x, y, rennt) {},                // true: Schritt verbraucht, die Grundrate würfelt nicht
  laut(l, x, y, rennt) {},                   // Lautstärke für Gäste an Locksteinen
  unter(k, kx, ky) {}, ueber(k, kx, ky, dunkel) {},   // malen unter den Figuren, über Figuren und Dunkelheit
  grundrate: 9, neu: 'Ährwin', urWort: '', bank: ['', ''], kniff: { satz: '', male(X) {} } })
await schonung.begegne({ id, name, x, y, zut, von }) // ohne name wird nach Zeit und Gewicht gewürfelt
schonung.waehle(id, { gut })                         // Name, Zähler für die neue Art schon drin
schonung.zonenZiel(id)                               // hakt das Ziel der Zone ab
schonung.laeuft()                                    // Besuch da, kein Fenster, kein Wechsel, keine Begegnung
```
`ueber` läuft in **einer** Umhüllung von `zeichneStimmung` (A): Bestand, dann Zone, zuletzt Halm und Siegelanzeige, damit sie auch im Dunkeln zu lesen sind. `unter` und `ueber` malen auch ohne Besuch die Landschaft, `takt` und `schritt` laufen nur mit Besuch.
### 3.3 Wiesen in den drei alten Karten (A)
Eigene Menge `k.wiese`, **nicht** jedes `,` (sonst raschelt es an den Locksteinen). Felder werden zu `,`, Blumen `*` bleiben Blumen und zählen mit. Nachgerechnet: alle erreichbar, nichts belegt.
- **Schonung, Lichtung, 62:** Z5: 27 bis 29, 31 · 6: 25 bis 33 · 7: 25 bis 31, 33, 34 · 8: 25 bis 27, 29, 30, 34, 35 · 9: 27 bis 31, 33, 34 · 10: 25, 28 bis 33 · 11: 25, 26, 30 bis 34 · 12: 25 bis 28, 30 bis 33 · 13: 27, 30 bis 32
- **Stillsee, Schilfgürtel, 28 und 30:** Bucht 22: 8 bis 11, 13, 14 · 23: 8 bis 14 · 24: 9 bis 13 · 25: 10 bis 15 · 26: 14 bis 17. Ostufer 21: 28, 29, 33 · 22: 28, 29, 32 bis 36 · 23: 28 bis 36 · 24: 30 bis 36 · 25: 31 bis 34
- **Mooshang, Farnfeld, 41:** 32: 10, 12 bis 18, 27 · 33: 9 bis 21 · 34: 9 bis 27. Zeile 35 bleibt frei, dort misst SG das Moos.

Grundrate: im Schnitt ein Fund je 9 Schritte, frühestens nach 6, spätestens nach 22. Solange ein Gast am Lockstein ist oder kommt, raschelt nichts. Rennen: nur ein Huschen, beim dritten Mal einmalig „Wer rennt, trifft nur Rücken.“
### 3.4 Wartbuch und Ziele (A)
- Zehn Bildreiter zu je 22: neun Zonen und Ziele. Je Zone 4x3 Felder: zehn Arten, die letzten zwei zeigen den Kniff, sobald man ihn einmal geschafft hat. Geschlossene Zone: Reiter blass, „Hier ist noch Papier.“ `zeiger()` rechnet mit `* 20`.
- Ziele auf zwei Seiten. `ZIELE_SG` und der Lohn nach vier und acht bleiben, die neuen stehen in eigener Liste `ZIELE_PK`, `ziel()` schaut in beide:

| Kennung | Ziel | Lohn |
|---|---|---|
| `furche` | Im Kornmeer: Lass ein Wesen von selbst zu dir kommen. | 2 Brumbeeren |
| `spur` | Am Spurenhang: Folge einer Spur, ohne auf sie zu treten. | 2 Fribeeren |
| `licht` | Im Glimmgang: Folge einem Leuchten bis zum Schluss. | 2 Glimbeeren |
| `geleit` | Im Riffgarten: Schwimm mit einem Schatten eine ganze Runde. | 2 Huibeeren |
| `lauer` | Im Lugsand: Sei schon da, wenn jemand herausschaut. | 2 Dunbeeren |
| `glut` | Im Glutgarten: Bring eine Glut warm bis ans Ziel. | 2 Glubeeren |
| `neun` | Triff alle neun, die es nur hier gibt. | 1 Goldsiegel |

Alle fünfzehn: freier Eintritt für immer und ein Schild an der Bank (19,25): „Hier sitzt <Name>. Meistens nicht.“
## 4. Neun verschiedene Spiele
**Probe:** Kann man die Zone in einem Satz erklären, in dem kein Wort einer anderen Zone vorkommt, und tut der Finger dabei etwas anderes?

| Zone | Was man tut | Was einen verrät | Startzutrauen | Zufallsfund |
|---|---|---|---|---|
| Schonung | gehen, solange der Wind geht | Stille | im Wind 2, sonst 0 | je 9, im Wind je 4 |
| Stillsee | stehen, bis das Schilf wieder singt | jeder Schritt | 3 | je 9 |
| Mooshang | zum ersten Rascheln, nicht zum zweiten | das Echo | 2,5 | je 9 |
| Kornmeer | sich hinstellen, wo die Furche hinläuft | Hinterherlaufen | 1 bis 3 | je 9 |
| Spurenhang | die frische Spur erkennen, daneben hergehen | darauftreten | 1 bis 3 | je 12, nur im Reifgras der Mulde |
| Glimmgang | dem Licht nach durchs Dunkel | Rennen, Anstoßen | 1 bis 3 | keiner |
| Riffgarten | neben einem Schatten herschwimmen | Rammen | Halm füllt sich dabei | keiner |
| Lugsand | drei Schritte, Pause, drei Schritte | Gleichmaß | 1 bis 3 | keiner |
| Glutgarten | Glut tragen, bevor sie kalt ist | Trödeln | nach Wärme | je 14 |

Jede neue Zone hat drei Locksteine (`q`), eine Hilfe nach drei Fehlversuchen (der vierte ist leichter) und am Eingang jemanden, der den Kniff in zwei Sätzen sagt. Steine, Leute, Funde dürfen um zwei Felder wandern, Tore nie. Gerät ein Trupp in Not, lässt er Beiwerk weg, nie den Kniff.
### 4.1 Die alten drei (A)
- **Schonung:** In der Lichtung raschelt es im Wind (`BOE`, 300 von 860 Bildern) doppelt so oft, und das Wesen hat einen nicht gehört.
- **Stillsee:** Im Schilf zirpt, quakt und knistert es, beim Gehen verstummt Stimme für Stimme. Nach 200 Bildern Stillstehen kommen sie zurück, bei der dritten teilt sich das Schilf. Zu sehen an drei Halmen, die mitwippen.
- **Mooshang:** Es raschelt an zwei Stellen. Die echte zuerst und dunkel, der Farn schwankt. 40 Bilder später das Echo, hell, nur Ringe in der Luft. Zum Echo gegangen: „Hier ist niemand. Das hat der Hang nur nacherzählt.“
### 4.2 Kornmeer `pk_heide` (48x34, C)
**Karte:** nierenförmiges Kornfeld (`,`), zwei Drittel der Fläche. Der Weg kommt bei (47,16) herein und endet nach acht Feldern im Korn. Gemähte Inseln: Hochsitz (24,8), Mohnfleck (12,14), Rastplatz (33,25). Zwei krumme Trampelpfade. Oben Hecke, unten Feldrain mit Pappeln, links verläuft das Korn in den gemalten Horizont.
**Bild:** Korn verdeckt einen bis zum Hut (Teile vor der Figur, nach Fußlinie wie `W.dinge`). Der Hut wandert, das Korn teilt sich, Wind läuft als helle Welle hindurch.
**Spiel:** Zwei bis drei Furchen laufen in Bögen durchs Korn und drehen ab, sobald man von hinten näher als vier Felder kommt. Wer schon steht, wo sie hinläuft, dem läuft sie in die Beine: 3. Gerade noch gegangen: 1. Eine Windwelle verwischt sie für 60 Bilder. Hochsitz (`pkSitz`): vier Sekunden Blick von oben mit allen Furchen und Richtungen.
**Ährwin** macht keine Furche. Alles wippt im Wind, nur ein Büschel nicht.
**Steine** (12,13), (25,9), (34,24). **Leute** Emmerich (42,15) sucht seit gestern seine Frau, sie steht auf dem Hochsitz und winkt: Silke (24,10). Knud (33,26), in der Pose einer Vogelscheuche: „Ich bin nur kurz eingesprungen.“ **Funde** (5,8), (29,30), (44,28). **Schild** (45,15) „Kornmeer. Tiefe: bis zum Hut.“
### 4.3 Spurenhang `pk_schnee` (36x44, C)
**Karte:** Hang in drei Terrassen, herein bei (35,22) in die mittlere. Oben lichter Tannenhain mit gefrorenem Tümpel (Eis, nie `~`) um (10,9), Mitte offene Schneefläche, unten Mulde mit Reifgras und umgestürztem Baum (22,36). Zwei breite Rampen, zwei Absätze `L` als Abkürzung hinunter. Rand verschneite Tannen, dahinter gemalte Berge.
**Spiel:** Drei Spuren liegen gleichzeitig, jede eine echte Kette vom Rand zu einem Versteck: eine frische (scharf, dunkle Kante), eine halb verwehte, eine kalte (leeres Versteck: „Hier hat jemand gesessen. Warm ist es nicht mehr.“). Die Form gehört zur Art, das Wartbuch zeigt sie, sobald man sie kennt: Man kann gezielt suchen. Man geht daneben. Ein Tritt darauf verwischt drei Felder und kostet ein Korn. Eigene Abdrücke bleiben auch liegen. Alle 1800 Bilder schneit es kurz, dann entstehen neue Spuren, nie während man einer folgt. Am Versteck A: Schnee rutscht, jemand schaut heraus.
**Stapfel** läuft rückwärts, die Zehen zeigen vom Versteck weg. Nur Asta verrät etwas: „Eine davon kommt immer an, wo sie losgegangen ist.“ **Flöckchens** Spur hört mitten auf der Fläche auf. Dort A: Es schwebt darüber.
**Steine** (9,14), (27,24), (18,38). **Leute** Asta (31,21), Fährtenleserin mit sehr sauberen Schuhen. Klaas (14,25) folgt seit einer Stunde seiner eigenen Spur: „Der muss riesig sein. Er hat genau meine Schuhgröße.“ Jorid (24,37) baut einen Schneemann, der ihr nicht gefällt, und entschuldigt sich bei ihm. **Funde** (5,5), (30,41), (6,34). **Schild** (33,21) „Spurenhang. Bitte daneben treten.“
### 4.4 Glimmgang `pk_kristall` (44x34, B)
**Karte:** ein Geflecht wie eine Hand mit gespreizten Fingern: Eingang (22,33), Handteller um (22,22), runde Kammern bei (7,8), (18,5), (31,6), (38,16), (8,24), verbunden durch gewundene Gänge. Flacher Spiegelsee (Glanzstein, nie `~`) neben der rechten Kammer. Rand Fels mit Tiefe und blauen Adern, dunkelster Ton etwa `#14102a`.
**Dunkel:** nicht `k.dunkelheit` setzen (der alte Zweig malt eigene Werte und wird nach `tief_fertig` heller). Eigenes Feld `pkDunkel`, gemalt im eigenen `ueber`, in `herein` `W.leuchtet = false` (jedes Betreten einer anderen Karte setzt es von selbst neu). „Dein Licht geht aus. Es ist nicht kaputt. Es ist höflich.“ Man sieht rund 40 Bildpunkte weit, Boden und Wand bleiben überall in zwei Helligkeiten zu unterscheiden, am Bild gemessen.
**Spiel:** Ein Leuchten schwebt voraus, wartet an jeder Gabel (Puls, Ton links tief, rechts hoch) und geht weiter, wenn man näher als drei Felder ist. Falscher Gang: Es holt einen geduldig ab, kostet ein Korn. Rennen löscht es, an Kristalle stoßen klirrt, minus eins. Kristall antippen (A) macht 180 Bilder hell, ohne Strafe. Jedes Mal ein anderer Weg, 25 bis 40 Schritte. Am Ende bleibt das Licht stehen und bekommt ein Gesicht.
**Dimmel** geht hinter einem. Der eigene Boden schimmert schwach. Wer sich umdreht, sieht es verlöschen. Wer stehen bleibt und sich nicht umdreht, den tippt es an.
**Steine** (8,9), (31,7), (37,17), je zwei feste Leuchtpilze daneben. **Leute** Ruben (22,29): „Folg dem Licht. Nicht mir. Ich suche auch.“ Leni (9,23) sitzt im Dunkeln und mag es. **Funde** (19,4), (40,28), (4,28). **Schild** (24,31) „Glimmgang. Taschenlampen bitte schlafen legen.“
### 4.5 Riffgarten `pk_lagune` (44x38, B)
**Karte:** ovale Lagune, Land nur links: sichelförmiger Strand vom Tor (0,18) mit kurzem Steg (4 bis 7,18). Riff aus drei Ringstücken um den Leuchtstein (24,19), Gassen mindestens drei Felder breit. Zwei Sandbänke (15,8) und (34,29) zum Absteigen. Außen Schaum, dahinter gemaltes offenes Meer. Hell über Sand, türkis, ein dunkles Loch bei (36,9).
**Schwimmen:** `schwimm: true` schon in der Kartendefinition in `05l` und Eintrag in `SCHWIMMT`, **niemals** in `RITT` (sonst beißen Fische und es wird gekämpft). Wer selbst jemanden mit Schwimmritt hat, nimmt den. Sonst leiht Ylva **Plansch**: „Das ist Plansch. Er kann das. Er kann nur das.“ Umhüllung von `EREIGNIS.ritt` nur für diese Karte: `W.ritt = neueKreatur(wesenNr('Plansch'), 20)`, nie im Team, nie gespeichert. Der Leihritt geht **an jedem Ufer sofort**, auch ohne Besuch und ohne Ylva: Wer mitten im Wasser lädt, landet auf einer Sandbank und muss wieder weg.
**Spiel:** Vier Schatten ziehen geschlossene Bahnen aus 40 bis 70 Feldern durch die Gassen, je Art eigene Silhouette und eigenes Tempo. Man schwimmt ein oder zwei Felder daneben mit, der Halm über dem Schatten füllt sich mit jedem gemeinsamen Feld. Gerammt: Er taucht weg, 600 Bilder lang. Ab einem Korn A: Er taucht auf, der Halm ist das Startzutrauen. Ganze Runde: Ziel Geleit.
**Rüschel** sitzt nachts am Leuchtstein, am Tag unter der Sandbank, und kommt nur, wenn schon ein Schatten mit einem schwimmt. Man bringt einen Freund mit.
**Steine alle am Strand** (4,12), (3,24), (6,31), Gäste kommen übers Wasser. Auf Sandbänken nur Funde: Prüfabschnitt BW verlangt, dass Taten und Leute ohne Schwimmen erreichbar sind. **Leute** Ylva (3,17). Bosse (5,26) mit falsch gehaltenem Fernrohr: „Alles sehr weit weg. Sehr beruhigend.“ **Funde** (2,30), (16,7), (35,30), die beiden auf den Bänken mit Flagge, die auf `W` endet (kartentest). **Schild** (2,17) „Riffgarten. Nebeneinander schwimmen erlaubt. Ausdrücklich.“
### 4.6 Lugsand `pk_wueste` (50x30, D)
**Karte:** breit und flach. Von (24,0) zieht eine alte Plattenstraße (`:`) als großes S durch die Karte und verschwindet zweimal im Sand. Drei runde Dünenkessel (10,15), (26,20), (41,12), versunkener Torbogen (37,22), ein Brunnenrand ohne Brunnen (8,24). Rand Dünen in vier Farbschichten, unten Fels.
**Spiel:** Drei Schritte am Stück, dann 40 Bilder stehen: Der Sand merkt nichts. Der vierte Schritt läuft als Ring durch den Kessel, alles taucht ab. Platten sind lautlos. Drei Tupfen am oberen Rand füllen und leeren sich mit. Je Kessel fünf bis sechs Lugstellen, eine Sandwelle läuft zur nächsten, dann schaut jemand zwei Sekunden heraus. Vorher schon daneben: 3. Erst hingelaufen: 1, und die Hälfte taucht ab.
**Lugaus** schaut immer dort heraus, wo man gerade weggegangen ist. Wer sich nach der Pause umdreht und stehen bleibt, zu dem kommt es.
**Steine** (11,14), (27,21), (42,11), an Platten. **Leute** Yusra (25,3): „Drei Schritte, dann Luft holen. Der Sand zählt nur bis drei.“ Zeno (36,21) meditiert, ist eingeschlafen, streitet es ab. **Funde** (3,5), (47,26), (9,25). **Schild** (23,2) „Lugsand. Bitte nicht im Takt.“
### 4.7 Glutgarten `pk_vulkan` (40x40, D)
**Karte:** flacher runder Krater, herein von oben (20,0). Vier Glutstellen am Rand (7,12), (32,10), (34,29), (9,31). In der Mitte warme Aschewiesen (`,`, graues Gras, rote Spitzen) und sechs kalte Schalensteine: klein (17,14), (18,29), (24,31), groß (25,16), (14,22), (27,24). Zwei erstarrte Lavazungen (Glanzstein `^`, nie `~`) mit drei Übergängen. Dampflöcher pusten im Takt.
**Spiel:** An der Glutstelle eine Glut in die Schale nehmen (`pkGlut`). Sie hält 26 Schritte: weiß, gelb, orange, rot, grau. Dampf im richtigen Moment gibt sechs zurück, Rennen kühlt doppelt. In einen kalten Stein gelegt, wird es 1500 Bilder lang warm, ein bis drei Wesen setzen sich dazu, je wärmer, desto mehr und seltener. Man stellt sich dazu, eines schaut einen an. Kleine Steine sind nah (ein Gast), große liegen hinter einer Lavazunge (18 bis 24 Schritte, bis zu drei Gäste).
**Öfchen** kommt, wenn zwei Steine zugleich warm sind, und setzt sich genau dazwischen.
**Steine** (16,20), (30,18), (21,34). **Leute** Brunhild (21,3) mit Handschuhen für alle Fälle, es sind vier. Fanni (26,25) brät Kartoffeln: „Eine ist für dich. Es ist die schwarze. Es sind alle die schwarze.“ Einmal je Besuch heilt sie das Team. **Funde** (4,20), (36,20), (20,37). **Schild** (19,2) „Glutgarten. Bitte zurückbringen, was warm ist.“
## 5. Wer wo lebt
Format wie `ARTEN`: Name, von, bis, Gewicht, wann, Lieblingsbeere, frisst auch, was (`n` übers Wasser, `s` selten, `u` ganz selten), neu als neuntes Feld die Eigenart. Nachgerechnet: jede Stufe passt zur Entwicklung, jede der zwölf Beeren lockt bei Tag und Nacht jemanden, je Zone mindestens zwei, die nirgends sonst wild leben, keine Art in zwei Parkzonen, in der Lagune nur Wasserwesen. Letzte Zeile ist die neue Art.
```js
pk_heide: [['Sprungohr', 20, 23, 4, 'immer', 'salat', 'moehre ohne', '', 'scheu'], ['Federik', 20, 22, 4, 'tag', 'radieschen', 'minze kohl', '', 'ohr'], ['Schirmflug', 22, 24, 3, 'tag', 'minze', 'bohne tomate', '', 'neu'], ['Florabell', 21, 24, 3, 'immer', 'bohne', 'kamille radieschen', '', 'ruhe'],
  ['Brummbass', 22, 25, 3, 'immer', 'kuerbis', 'minze melone', '', 'ruhe'], ['Liedrik', 21, 24, 2, 'tag', 'kohl', 'pilz', '', 'neu'], ['Fiedelbein', 20, 22, 3, 'nacht', 'kamille', 'kohl radieschen', '', 'ohr'], ['Samtpfot', 22, 24, 3, 'nacht', 'pilz', 'tomate salat', '', 'scheu'],
  ['Konzertan', 28, 28, 1, 'immer', 'melone', '', 'u', 'ohr'], ['Ährwin', 22, 25, 1, 'immer', 'tomate', 'pilz kuerbis', '', 'scheu']],
pk_schnee: [['Bibber', 24, 26, 4, 'immer', 'tomate', 'kohl ohne', '', 'neu'], ['Zottel', 24, 26, 4, 'immer', 'kohl', 'radieschen kuerbis', '', 'ruhe'], ['Rutschwin', 24, 27, 3, 'tag', 'minze', 'melone salat', '', 'neu'], ['Nadelrund', 25, 28, 3, 'immer', 'moehre', 'pilz bohne', '', 'ohr'],
  ['Polartatz', 28, 30, 2, 'tag', 'melone', 'kamille moehre', '', 'ruhe'], ['Schneenas', 25, 27, 2, 'immer', 'radieschen', 'minze kamille', 's', 'scheu'], ['Jaulwolf', 28, 30, 3, 'nacht', 'kuerbis', 'tomate salat', '', 'ohr'], ['Flöckchen', 24, 26, 2, 'nacht', 'salat', 'kohl melone', '', 'scheu'],
  ['Polarfux', 31, 31, 1, 'immer', 'pilz', '', 'u', 'scheu'], ['Stapfel', 26, 29, 1, 'immer', 'bohne', 'salat minze', '', 'ruhe']],
pk_kristall: [['Glitz', 26, 28, 4, 'immer', 'minze', 'ohne bohne', '', 'ruhe'], ['Splitter', 26, 28, 4, 'immer', 'salat', 'radieschen kohl', '', 'neu'], ['Flimmer', 27, 29, 3, 'tag', 'tomate', 'melone kamille', '', 'ohr'], ['Treppan', 28, 30, 3, 'immer', 'kohl', 'moehre kuerbis', '', 'ohr'],
  ['Bernbrumm', 30, 31, 2, 'immer', 'kuerbis', 'bohne tomate', 's', 'ruhe'], ['Leuchtan', 28, 30, 2, 'tag', 'bohne', 'pilz minze', '', 'neu'], ['Flattrix', 26, 28, 3, 'nacht', 'pilz', 'kamille salat', '', 'ohr'], ['Mucks', 26, 28, 3, 'nacht', 'radieschen', 'melone moehre', '', 'scheu'],
  ['Störgeist', 34, 34, 1, 'immer', 'kamille', '', 'u', 'scheu'], ['Dimmel', 28, 31, 1, 'immer', 'melone', 'pilz radieschen', '', 'scheu']],
pk_lagune: [['Sandstern', 30, 31, 4, 'immer', 'salat', 'radieschen ohne', 'n', 'ruhe'], ['Schuppfin', 30, 32, 4, 'tag', 'radieschen', 'bohne moehre', 'n', 'scheu'], ['Klappschal', 30, 32, 3, 'immer', 'kohl', 'minze pilz', 'n', 'neu'], ['Gleitwog', 30, 33, 3, 'tag', 'minze', 'melone tomate', 'n', 'scheu'],
  ['Heuler', 30, 33, 3, 'immer', 'melone', 'kuerbis kohl moehre', 'n', 'neu'], ['Korallkron', 32, 34, 2, 'immer', 'bohne', 'kamille salat', 'ns', 'ruhe'], ['Tintling', 30, 32, 3, 'nacht', 'pilz', 'tomate radieschen', 'n', 'ohr'], ['Nesselkron', 33, 35, 2, 'nacht', 'kamille', 'minze bohne', 'n', 'ohr'],
  ['Perlmuta', 35, 35, 1, 'immer', 'moehre', '', 'nu', 'ruhe'], ['Rüschel', 32, 35, 1, 'immer', 'tomate', 'kamille kuerbis', 'n', 'ruhe']],
pk_wueste: [['Dünenstich', 32, 34, 4, 'immer', 'tomate', 'ohne pilz', '', 'neu'], ['Gürtelpanz', 32, 34, 4, 'tag', 'moehre', 'kohl minze', '', 'ruhe'], ['Panzwurm', 32, 34, 3, 'immer', 'kuerbis', 'bohne salat', '', 'neu'], ['Grabbax', 33, 35, 3, 'immer', 'radieschen', 'moehre melone', '', 'scheu'],
  ['Nagbold', 32, 34, 3, 'tag', 'bohne', 'kamille tomate', '', 'scheu'], ['Grottzang', 33, 35, 2, 'immer', 'kohl', 'radieschen kuerbis', '', 'ruhe'], ['Spinnax', 32, 34, 3, 'nacht', 'pilz', 'minze kohl', '', 'ohr'], ['Klapperzahn', 34, 36, 2, 'nacht', 'minze', 'kamille melone', '', 'ohr'],
  ['Sphinxa', 37, 37, 1, 'immer', 'kamille', '', 'u', 'ruhe'], ['Lugaus', 34, 37, 1, 'immer', 'melone', 'salat minze', '', 'neu']],
pk_vulkan: [['Brandemse', 38, 40, 4, 'immer', 'radieschen', 'ohne moehre', '', 'neu'], ['Schmelzpanz', 38, 40, 4, 'immer', 'kuerbis', 'kohl bohne', '', 'neu'], ['Glutrute', 38, 40, 3, 'immer', 'kamille', 'minze salat', '', 'ohr'], ['Lavamol', 39, 41, 3, 'tag', 'kohl', 'pilz melone', '', 'ruhe'],
  ['Wutglut', 40, 42, 2, 'immer', 'tomate', 'radieschen bohne', '', 'ruhe'], ['Lodrian', 38, 41, 2, 'tag', 'minze', 'salat kuerbis', '', 'scheu'], ['Glutmolch', 39, 41, 3, 'nacht', 'pilz', 'tomate minze', '', 'ohr'], ['Irrwisch', 38, 40, 3, 'nacht', 'salat', 'melone kamille', '', 'scheu'],
  ['Kratergroll', 42, 42, 1, 'immer', 'melone', '', 'u', 'ruhe'], ['Öfchen', 40, 42, 1, 'immer', 'bohne', 'pilz kohl', '', 'ruhe']],
```
In die alten drei als zehnte Zeile (Gewichte dort im Bereich 5 bis 20): schonung `['Pfiffel', 22, 25, 6, 'immer', 'minze', 'tomate bohne', 's', 'neu']`, stillwasser `['Döser', 22, 25, 6, 'immer', 'kohl', 'melone salat', 'ns', 'ruhe']`, mooshang `['Hügling', 22, 25, 6, 'immer', 'bohne', 'radieschen pilz', 's', 'ruhe']`.
**In keine Zone:** Haifürst, Pfeilgift, Stromotter, Lotosia, Riffknack, Moorwatz, Moorunke, Tiefenlock, Brandungar (gibt es nur an der Angel, Abschnitt AN verlangt je Land eine).
**`UR_WORT`:** Konzertan „Kommt nur, wo mitten im Feld schon Schatten liegt.“ · Polarfux „Kommt nur zu etwas, das im Schnee leuchtet.“ · Störgeist „Kommt nur, wenn vorher etwas gegähnt hat.“ · Perlmuta „Kommt nur zu etwas, das einen Winter lang gefroren hat.“ · Sphinxa „Fragt nichts. Kommt nur zu etwas, das müder ist als sie.“ · Kratergroll „Kommt nur in den Schatten. Er bringt sonst keinen mit.“
## 6. Neun neue Arten (Trupp E)
Hinten an `WESEN`, in dieser Reihenfolge, Nummern aus `WESEN.length` (heute 391 bis 399). Einstufig, `tier: 'r'`, Summe der Werte etwa 430.

| Name | Zone | Typ, arche | Gestalt | Bewegung |
|---|---|---|---|---|
| Pfiffel | Schonung | Ranke, Schall, `vier` | schlanker Marder, der Schwanz ein hohles Bambusrohr mit drei Löchern | es pfeift hinten, er schaut sich jedes Mal erschrocken um |
| Döser | Stillsee | Flut, Traum, `robbe` | rundes Wassertier auf dem Rücken, Seerosenblatt als Decke | das Blatt rutscht, er zieht es hoch |
| Hügling | Mooshang | Fels, Ranke, `vier` | dickes Murmeltier unter einer Moosdecke, ein Farn auf dem Rücken | macht sich flach und ist ein Hügel |
| Ährwin | Kornmeer | Ranke, Sturm, `kugel` | winzige Maus, Schwanz und Backenbart wie Ähren | wippt gegen den Wind |
| Stapfel | Spurenhang | Frost, Kraft, `zwei` | kleiner Körper, riesige Schneeschuhfüße, Blick über die Schulter | läuft rückwärts |
| Dimmel | Glimmgang | Licht, Schatten, `gnom` | scheu mit hochgezogener Kapuze, Licht im Bauch scheint durch die Finger | hält die Hände davor |
| Rüschel | Riffgarten | Flut, Licht, `schnecke` | Meeresschnecke ohne Haus, fünf Lagen Rüschen, zwei weiche Fühler | Rüschen laufen als Welle |
| Lugaus | Lugsand | Fels, Sturm, `echse` | lange Eidechse mit Fernrohrhals und Ohrpinseln, ganzer Körper zu sehen | Hals fährt aus, dreht sich, fährt ein |
| Öfchen | Glutgarten | Glut, Erz, `golem` | Bauch wie ein Kachelofen, Klappe als Mund, schiefer Schornstein | gähnt, innen Glut |

Chronik (`INHALT.chronik[nr]`):
- **Pfiffel:** „Trägt sein Lied hinten. Bei Gegenwind kommt es immer eine Strophe zu spät und tut so, als gehöre das so.“
- **Döser:** „Treibt, wohin der See möchte. Ist noch nie irgendwo zu spät gekommen, weil er nie irgendwohin wollte.“
- **Hügling:** „Wer auf einem Hügel sitzt und der Hügel seufzt, sollte aufstehen. Hügling sagt nichts. Es merkt sich nur die Hose.“
- **Ährwin:** „Hält Wache im Korn. Wogegen, weiß es nicht mehr. Aber es ist noch nie etwas passiert, also macht es weiter.“
- **Stapfel:** „Geht rückwärts, damit es sieht, wo es herkommt. Wohin es geht, erfährt es früh genug.“
- **Dimmel:** „Findet sein eigenes Licht zu aufdringlich. Wer im Dunkeln stehen bleibt, bekommt trotzdem ein bisschen ab.“
- **Rüschel:** „Ist immer etwas zu fein angezogen. Auf dem Riff fragt niemand, wozu. Alle machen nur ein wenig Platz.“
- **Lugaus:** „Schaut nach, ob du schon weg bist. Wenn nicht, schaut es später noch einmal. Das kann Tage dauern.“
- **Öfchen:** „Setzt sich zu jedem, der friert, und tut, als wäre ihm auch kalt. Im Winter haben die Leute oft einen Ofen mehr, als sie dachten.“
**Bild** wie `js/06e_kueken_bild.js`: je Wesen eigene Zeichnung `v`, `r`, `lauf`, dazu Augen zu, kleines Bild (48 Punkte, Augen zuletzt), Glanzfarben, `gangBild` und `maleGang` nur für diese neun umhüllt. Runde Formen, ein Merkmal, das auch klein zu lesen ist. Stapfel darf nicht wie Zottel aussehen, Rüschel nicht wie Klappschal oder Perlmuta (gleiche Typen und Bauart). Lugaus nie als Kopf im Boden, Dimmel nie als Kerze oder Laterne.
**Daten** wie `js/04b_kueken.js`, ohne `kueken`: `k: 0, n: 1, erste: nr, evo: null, fam` neu, am Ende `WESEN_ANZAHL = WESEN.length - 1`. Attacken aus dem Bestand. Döser und Öfchen zäh, Pfiffel und Ährwin flink. Am Nesthof dürfen sie Eier haben wie jede Art mit `tier: 'r'`.
**Wie selten:** nur nach gelungenem Kniff, 1 zu 10, jedes gelungene Mal ohne sie plus 6 Prozentpunkte, beim zwölften sicher. In den sechs neuen Zonen entscheidet der Zähler, wann ihr Rätsel ausliegt, lösen muss man es noch. Am Lockstein kommt sie zu ihrer Lieblingsbeere.
## 7. Trupps
### 7.0 Fundament (A allein, zuerst)
1. `index.html`: `04c_parkarten` nach `04b_kueken`; `05l_park_meer`, `05l_park_land`, `05l_park_glut` nach `05k_schonung`; `06e_park_bild` nach `06e_kueken_bild`; `08p_begegnung`, `08p_park_platz`, `08p_park_meer`, `08p_park_land`, `08p_park_glut` nach `08o_schonung` und vor `08m_karte`. Alle Dateien leer mit Kopf anlegen.
2. Die Schleife am Ende von `05k_schonung.js` wird `parkKarten(karten, arten)`, einziger neuer globaler Name.
3. `drinSg`, Tore, `sg_platz`, `sg_rast`, die Zeile in `08g_hallen.js`, `oeffne()`, `melden()`.
4. Sechs Platzhalterkarten in den `05l`: richtige Größe, Rand `#`, innen `.`, Tore, volle Artenliste **ohne** die neue Art (`wesenNr` wirft bei unbekannten Namen einen Fehler, sie wird beim Zusammenführen eingesetzt).
5. Schnittstelle 3.2 mit schlichter, spielbarer Begegnung. Weltkarte (7.2).
6. In `tools/schnelltest.py` fünf leere Abschnitte PK, PL, PC, PD, PN mit je einer Marke. Danach fasst jeder Trupp dort nur seinen Abschnitt an.

Fertig, wenn `node tools/kartentest.js`, SG, X, MA und BW grün sind. Dann kopiert jeder diesen Stand.
### 7.1 Wer was schreibt (nichts überschneidet sich)
| Trupp | Dateien | Inhalt |
|---|---|---|
| **A Kern** | `05k_schonung.js`, `08o_schonung.js`, `08p_begegnung.js`, `08p_park_platz.js`, die eine Zeile in `08g_hallen.js`, `index.html`, SG und KU und PK in `schnelltest.py`, `docs/nebenbei.md`, `docs/biotope.md`, `docs/karte.md` | Platz, Heuhaus, Begegnung, Wartbuch, Ziele, alte drei Karten, Weltkarte |
| **B Meer und Tiefe** | `05l_park_meer.js`, `08p_park_meer.js`, Abschnitt PL | Riffgarten, Glimmgang |
| **C Korn und Schnee** | `05l_park_land.js`, `08p_park_land.js`, Abschnitt PC | Kornmeer, Spurenhang |
| **D Sand und Glut** | `05l_park_glut.js`, `08p_park_glut.js`, Abschnitt PD | Lugsand, Glutgarten |
| **E Neun Arten** | `04c_parkarten.js`, `06e_park_bild.js`, `tools/liste.js` (auch der Satz über „die letzten vier“), `tools/lerntest.js`, `tools/vorschau.html`, `docs/kreaturen_liste.md`, Abschnitt PN | Daten, Bilder, Chronik |

Im `05l` stehen Raster, Leute, Funde, Schilder, Arten, im `08p` Aussehen (`landBild`) und Spiel. B umhüllt nur `EREIGNIS.ritt`, C und D nichts, alles andere geht über `schonung.zone`. Wer etwas an fremder Stelle braucht, schreibt es A auf.
Kartentest verlangt: jedes Tor auf `D m = a`, jedes `S` mit Text, jedes `T` mit Fund, jede Zone über 1100 Felder.
### 7.2 Weltkarte (A)
Blatt 1, kein eigenes Blatt (das bräuchte einen WELT-Eintrag mit Halle). Die alten drei wurden in Fassung 26 verschoben (Schonung 98,146, Stillsee 122,146, Mooshang 112,128), deshalb neu gerechnet, kleinster Abstand 14:
```js
sg_platz: [131, 132, 'dorf', 1], pk_heide: [126, 118, 'heide', 1], pk_kristall: [140, 118, 'hoehle', 1], pk_schnee: [133, 104, 'frost', 1],
pk_lagune: [145, 132, 'strand', 1], pk_wueste: [150, 146, 'sand', 1], pk_vulkan: [136, 146, 'asche', 1]
```
Vor dem Eintragen noch einmal gegen `KARTEN_ORTE` rechnen (mindestens 13,5) und ansehen. Die Karte wird vielleicht bald ganz umgebaut, also nichts Aufwendiges. `KARTEN_WEGE`: `sg_platz` mit allen neun, `terrassen` mit `sg_platz` statt mit `schonung`. `KARTEN_HINWEIS` für alle neuen: „Vom Wartplatz aus“ und die Richtung.
### 7.3 Spielstand
Alles in `SP.schonung`, mit Vorgabe gelesen: `pech: {}` (Zähler je Zone), `zielePk: {}`, `kniff: {}`, `schlief: 0`. Dazu Flaggen `pk_auf_*`, `pk_stueck_*`. Kein Zustand einer Zone, keine laufende Begegnung.
## 8. Prüfen (je Abschnitt unter 90 Sekunden, echte Tasten)
- **PK (A):** Terrassengärten, Torhaus, zahlen, Platz. Alle elf Tore hin und zurück. Geschlossene Tore sagen ihren Satz. Dorf besucht: Tor auf, Szene genau einmal, sechs auf einmal in einer Rede. Besuch überlebt Platz, Heuhaus, Laden. Alte Stände auf allen drei Karten, auch ohne `SP.schonung`. Jede Regung mit jeder Wahl, fünf Runden Ende, voller Halm gelingt immer, Rennen löst nichts aus, neben fressendem Gast raschelt nichts. Dreimal schlafen geht nicht, Beete wachsen nicht mit, `SP.rast` bleibt.
- **PL (B):** Riffgarten ohne und mit eigenem Schwimmer, mit und ohne Besuch. **Von der Lagune an Land gehen ohne Fehler**, auf Strand und beiden Bänken, wieder hinein. `W.fische` bleibt `null`, 3000 Bilder kein Kampf, Plansch nie im Team, Laden im Wasser. Ein Geleit bis zum vollen Halm. Ein Leuchten bis zum Ende, Halm im Dunkeln lesbar, Licht draußen wieder an.
- **PC (C):** Furche läuft in die Figur, Hinterherlaufen bringt nichts. Frische Spur führt immer zu einem besetzten, erreichbaren Versteck, kalte nie, Stapfel rückwärts.
- **PD (D):** Drei Schritte und Pause, Platten lautlos, jede Lugstelle erreichbar. Jeder kalte Stein in höchstens 26 Schritten von einer Glutstelle, die großen mindestens 18.
- **PN (E):** neun Arten, alle Ansichten und Glanz verschieden, Kampf, Chronik, Gang, dazu `lerntest.js`, `aehnlich.js`, `vielfalt.js`.
- **Jede Zone** (B, C, D): jede Beere Tag und Nacht, jeder Lockstein wird erreicht, genau eine `u`-Art, Stufen im Rahmen.
**Bestehende Prüfungen ändern (nur A, nur das):** SG 1: ZONEN statt drei Karten bei „nirgends wild“, zehn Arten, Stufenrahmen je Karte. SG 2 und 8: Einlass landet auf `sg_platz`, Begleiter dort, dann zu Fuß durchs Nordtor. SG 8b: Stufe mit schwachem Team im Rahmen der Art, Höchststufe je Karte. SG 10: Lohn bei Schlich auf dem Platz oder ohne Besuch im Torhaus. SG 11: Reiter und Zeiger mal 20. KU: Zahl der Wesen aus `WESEN.length` rechnen statt 390.
**Zusammenführen:** kartentest, dann SG, X, MA, BW, AN, KU, GR, EI, RE und die fünf neuen, danach alles. Bilder (deviceScaleFactor 2) nach `bilder/f27/`: Platz Tag und Nacht, jede Zone mit ihrem Kniff, alle neun Arten auf einem Blatt, Wartbuch.
## 9. Gefahren
1. `drinSg` vergessen: Der Platz beendet den Besuch, Siegel und Korb sind weg.
2. `W.partner` ist im Park leer. Alles, was an Land steigen, springen oder rutschen lässt, muss das aushalten (bekannt: `angekommen` in 08g).
3. Lagune in `RITT`: Fische beißen, es wird gekämpft.
4. Neunmal dieselbe Regel: die größte Gefahr für den Spaß. Eine Zone ohne ihren Kniff geht nicht auf den Platz.
5. Glimmgang auf dem Handy bei Sonne unlesbar. Helligkeit am Bild messen.
6. Dauerlärm: leise, nie mehr als zwei Töne zugleich.
7. Tempo: Korn und Spuren sind viele Teile. Mit `stoff` zwischenspeichern, nur Sichtbares malen, je Karte unter 1,2 Sekunden laden. Wasser zählt in `FELDER_MAX` dreifach, der Riffgarten kostet bis 5016 von 11000.
8. Starke Seltene ohne Kampf: nur am Lockstein, nur eine Beere, sieben Siegel, Höchststufe je Zone.
9. Neue Tore auf alten Karten ändern die Wegsuche: MA laufen lassen, bevor die anderen anfangen.
10. Fassung 28 hängt nach uns acht Wesen an, muss `WESEN.length` benutzen und hat eine Stadt Dümpel und eine Momme, darum heißen unsere Döser und Jorid. Dateinamen und Prüfkürzel überschneiden sich nicht.
11. Alle Zeiten, Schritte und Prozente sind erste Werte. Namen gegen den Bestand gesucht, gegen fremde Spiele nur aus dem Gedächtnis.
