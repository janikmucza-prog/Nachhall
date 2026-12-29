# FASSUNG 27 = PARK + GEMALTE WESEN ZUSAMMEN (Wort des Besitzers 12:47: "Mit der nächsten Fassung die online geht einfügen", Ja zum Hochladen liegt vor)
Neue Starter sind drin (Ja des Besitzers hier, 12:57). Hochladefassung ist jetzt w31/mitstarter. Prüfkopie gesamt_f27w/k wurde um 12:57 auf diesen Stand gebracht; Prüfungen, die vorher begannen, stehen in w31/vor_starter.txt und müssen, soweit Starter vorkommen, wiederholt werden (finger, lager, MA, Y).
Hochladefassung: w31/frei (ein Commit auf origin/main, d2672b4). Gesamttest gesamt_f27w. Grün heißt: sicht1/3/4 rc 1 nur mit Funkelstein, Dorle, Liese Lang. Danach hochladen, Dateien vergleichen, live ansehen. Neue Starter nur mit hinein, wenn sie vorher kommen, sonst kleine Fassung danach.
Fassung 28 = Unterwasser gezeichnet, 29 = Startwelt, Stufenland, Leisenarchiv. (Ältere Nummern weiter unten sind überholt.)

# STRUKTUR (Entscheidung des Besitzers, 29.12. 13:18)
Vorhandener Code bleibt, wie er ist, kein Umbau, auch nicht Land für Land. Alles Neue sauber: Technik einmal an einer Stelle, je Land oder Neuerung eigene Dateien mit Angaben, keine neuen Hüllen um zeichneKarte und Co., vorhandene Anmeldestellen nutzen (LANDBILD.melde, ZEICHEN.push). Dazu passend nur betroffene Prüfungen beim Bauen, großer Lauf einmal vor dem Hochladen. Tests auf GitHub: nicht freigegeben, nicht einrichten.

# SPARMODUS seit 29.12. 12:25 UTC (Wunsch des Besitzers: Guthaben schonen)
Alle Arbeitsläufe sind angehalten, ihre Dateien liegen in den Klonen und auf unserem Zweig. NICHT alle zugleich fortsetzen.
Keine Workflows und keine parallelen Helfer mehr ohne neues Wort des Besitzers. Eine Fassung nach der anderen, im Hauptchat.
Nicht mit sleep auf Prüfungen warten: im Hintergrund starten, Zug beenden, erst beim Ende wieder ansehen.
Gemalte Wesen (Wunsch des Besitzers "jetzt einbauen", 12:35): fertig in w31/wesen (Zweig gemalte_wesen, version 28, baut auf 27 auf, enthält auch die Begegnungs-Verbesserung e7f465d und die Lücke im Kampfhintergrund). Gesamttest gesamt_wesen startet von selbst nach gesamt_f27. Hochladen erst nach seinem Ja.
27 wird genau so hochgeladen, wie sie geprüft ist (w27/frei 749cf4a), ohne e7f465d.
Reihenfolge: 27 (Test läuft als Programm) -> 28 gemalte Wesen -> Unterwasser gezeichnet (wird Fassung 29) -> Startwelt und Stufenland (Fassung 30) -> iPad-Vollbild -> Gestaltungsbuch.
Angehaltene Läufe: wf_d8911633-dab Park (nur noch Kontrollbilder), wf_80d1f3fc-68f Meer (Zusammenführung fertig, Prüfungen in w28/fin/log*), wf_5a9e0598-902 Startwelt, wf_203be968-48f Meer gemalt, wf_a34a8b1c-089 Stadt gemalt, wf_5719a740-a66 iPad, wf_ff26f91a-955 Stufenland (Grundlage angefangen).

# Wenn hier etwas abreißt: so geht es weiter (Stand 29.12., 11:35 UTC)
Wunsch des Besitzers: „Bevor das ganze abreist möchte ich aber das die Sachen die schon da sind ins Spiel einlaufen“. Also in kleinen Schritten hochladen, sobald ein Teil geprüft ist.
1. Fassung 27 (Park): scratchpad/w27/frei, Zweig f27, ein Commit direkt auf main. Gesamttest in gesamt_f27. Alles grün: nach main schieben, Live-Dateien vergleichen. Erlaubnis liegt vor.
2. Fassung 28 (Unterwasserwelt): w28/meer. Wenn die gemalten Bilder (w28/gemalt_spiel, w28/gemalt_stadt) noch nicht geprüft sind, zuerst die gezeichnete Fassung hochladen, die gemalten Bilder danach. Erlaubnis liegt vor.
3. Fassung 29 (Dschungel-Startwelt): w29/spiel. Erlaubnis liegt vor, sobald alles grün ist.
4. Gestaltungsbuch: Workflow gestaltungsbuch wieder aufnehmen (Lauf wf_25445808-c8b, Skript in ablaeufe/), Nachträge in gestaltungsbuch/NACHTRAG.md.
Alle Stände hängen als Eltern an den Commits „Zwischenstände gesichert“ auf unserem Zweig.
5. Vollbild auf dem iPad (Wunsch vom 29.12.): scratchpad/w30/voll, Lauf wf_5719a740-a66. Erst Bilder zeigen, vor dem Hochladen fragen. Unbedingt w30/WICHTIG_SPRUENGE.md prüfen (Wendelstein).
6. Stufenland (ELF gemalte Karten, zu den fünf neuen kam das Ja am 29.12. um 11:55) kommt ZUSAMMEN mit der Dschungel-Startwelt in Fassung 29, ein gemeinsamer Gesamttest. Ja des Besitzers am 29.12. für Einbau und gemeinsames Hochladen, sobald alles grün ist. Quelle w29/stufen_neu2, Hinweise w29/HINWEISE_NAECHSTE_LANDSCHAFT.md. Start, sobald der erste Agent im Lauf wf_5a9e0598-902 fertig ist.
7. Leisenarchiv (gemalt, Innenraum, Quelle w29/archiv): Ja am 29.12., kommt mit in Fassung 29. Einbauen, sobald die Grundlage im Lauf wf_ff26f91a-955 fertig ist (eigener Klon von w29/stufen_spiel).
