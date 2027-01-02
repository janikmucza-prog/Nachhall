# Sprachfehler: Datei:Zeile, alt, neu

Zeilen in js/00_inhalte.js spiegeln inhalte/*.json. Bitte die JSON ändern und neu spiegeln.
[L] = im laufenden Spiel gesehen, [G] = nur gelesen (Text steht so in der Datei, die das Spiel lädt).

## Klare Fehler
| Datei:Zeile | alt | neu |
|---|---|---|
| inhalte/briefe_mentorin.json:13 (js/00_inhalte.js:800) [G] | im Nest eines Träller | im Nest eines Trällers |
| inhalte/chronik_texte.json:121 (js/00_inhalte.js:458) [G] | Prüft jeden Ast streng, bevor er ihn in seinen Damm flicht. | …, bevor es ihn in seinen Damm flicht. (alle anderen Kreaturen sind „es“) |
| js/08k_sand_innen.js:425 [G] | „Das ist Montag Nachmittag“ | „Das ist Montagnachmittag“ |
| js/05e_sand.js:369 [G] | Zwei Weckwurz. Sie wachsen nach unten. | Zwei Weckwurzen. Sie wachsen nach unten. (so auch 08k_heide.js:284 und 08l_revanche.js:512) |
| js/08g_hallen.js:94 mit FUNDE, Zeile 52 [L] | Auf dem Sockel liegt ein paar Schritte. Mitnehmen? | Auf dem Sockel liegen ein paar Schritte. Mitnehmen? |
| js/08g_hallen.js:98 mit FUNDE, Zeile 52 [L] | Das ist ein paar Schritte. Schön. Aber nicht meins. / Du legst es zurück auf den Sockel. | Das sind ein paar Schritte. Schön. Aber nicht meine. / Du legst sie zurück auf den Sockel. |
| js/08_gebiete.js:292 [L] | In der Statusseite steht, wer das kann. | Wer das kann, steht im Menü bei den Zeichen unter Wegkünste. (Eine „Statusseite“ gibt es nicht mehr.) |
| js/08g_hallen.js:122 [L] | Vera Gessen, Hüterin von Fundhafen. | Vera Gessen, Meisterin von Fundhafen. (Hüterin ist Lotte Lenz) |
| js/05d_gebiete.js:19 [G, Daten geprüft] | Eine Flasche hat sich im Schilf verfangen. (Inhalt: 2 Kräutersud) | Zwei Flaschen haben sich im Schilf verfangen. |

## Missverständliche Attackentexte (js/08s_team.js, Anzeige im Team) [L]
| Zeile | alt | neu |
|---|---|---|
| 40 | Gibt dem Gegner Frostbiss. Spezielles trifft dann nur halb so hart. | … Seine speziellen Treffer sind dann nur halb so hart. |
| 39 | Setzt den Gegner in Brand. Das kostet jede Runde KP und halbiert körperliche Treffer. | … Das kostet ihn jede Runde KP und halbiert seine körperlichen Treffer. |
| 43 | Drei Runden lang helfen Schild und Rüstung nicht dagegen. | Drei Runden lang helfen drüben weder Schild noch Rüstung. |
| 43 mit 52 | Manchmal: Der nächste Treffer tut nur halb so weh. | Manchmal tut der nächste Treffer nur halb so weh. (ebenso „Oft: …“, „Manchmal: Legt drüben …“) |
| 56 | Opfergabe: Geht danach selbst zu Boden. Heilt das ganze Team vollständig. | Heilt das ganze Team vollständig. Geht danach selbst zu Boden. (Reihenfolge) |

## Grammatisches Geschlecht, uneinheitlich (schwach) [G]
| Datei:Zeile | alt | neu |
|---|---|---|
| js/08v_faden_ende.js:70 | Der Grauwelp zählt Stufen. Er kommt … Dann freut er sich | Das Grauwelp … Es … es (so wie „Das Brummgrizz“, „Das Dösel“ daneben). Oder bewusst lassen, der Welpe trägt es |
| js/05m_stadt.js:54 | Zwack trägt … denselben Stein … Er sieht nicht aus, als hätte er | Es sieht nicht aus, als hätte es. „Er“ liest sich auch als der Stein |
| js/08_gebiete.js:287 | Der Nebel weiß nicht so recht, was er ohne ihn machen soll. / Es wird wiederkommen. | … was er ohne es machen soll. Oder: was er jetzt machen soll. |
| inhalte/chronik_texte.json:368 (js/00_inhalte.js:705) | er rufe damit vergessene Schiffe | es rufe damit (Tiefenwal, „der Wal“ ist verteidigbar) |
| inhalte/chronik_texte.json:59 (js/00_inhalte.js:396) | Sie sitzt still im Zentrum | Es sitzt still (Netzwitwe, ebenfalls verteidigbar) |

## Uneinheitliche Schreibweise (sehr klein) [G]
- Mehrzahl von Klartee: „Zwei Klartee“ in js/05e_sand.js:65, 335 und js/08k_sand_innen.js:785, aber „Klartees“ in js/05e_frost.js:159 und js/08l_revanche.js:512. Vorschlag: überall „Klartees“.
- Auslassungspunkte: überwiegend „...“, in einzelnen Dateien „…“ (zum Beispiel js/08w_feuer_leute.js:23).
- js/05f_kaufhaus.js:103: „steckt etwas Rundes“ bei 2 Silbersiegeln. Besser „stecken zwei runde Dinger“.

## Anrede: Figuren, die den Spieler siezen [G]
Das Spiel duzt. Amt, Arzt und Bademeister zu siezen wirkt wie gewollte Rollensprache. **Ändern** würde ich nur, wo dieselbe Figur beides benutzt:
| Datei:Zeile | alt | neu |
|---|---|---|
| js/08l_revanche.js:339 | du bist die erste Haltestelle, die zurückkommt. Kommen Sie, setzen Sie sich! Oder kämpfen Sie! | … Komm, setz dich! Oder kämpf! |
| js/08j_kaufhaus.js:581 | Auskunft: „Was suchst du?“ Antwort des Spielers: „Ihr Stift“ | „Den Stift“ oder „Dein Stift“ |

Nur zur Entscheidung, **durchgehendes Sie** oder eine Figur mit eigenem Ton: js/05e_wege_wald_stufen.js:84, 103, 106; js/05e_sand.js:119; js/05e_asche.js:114; js/05g_asche.js:82; js/05g_frost.js:145, 146; js/08e_biotope.js:194, 195; js/08g_hallen.js:55; js/08k_frost.js:31, 200, 222, 262, 264, 345; js/08k_frost_innen.js:124; js/08k_sand.js:217; js/08k_sand_innen.js:722, 725; js/08k_asche_innen.js:480, 677; js/08l_revanche.js:246, 274; js/08v_faden_bo.js:53.
