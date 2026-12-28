'use strict';
// ===================================================================
// NACHHALL  -  Karten der Goldheide
// Lerchenweg, Mohnfelder, Windallee, Alter Kanal, Scheuchenfeld, die Große Mühle und eine Wiese, die auf keiner Karte steht.
// Roter Faden: Jemand hat die Große Mühle aus allen Karten radiert. Seitdem findet der Wind nicht mehr nach Hause.
// Drei Wetterhähne zeigen falsch. Zeigen sie wieder richtig, lassen die Vogelscheuchen dich zur Mühle.
// Aussehen und Regeln der Wege stehen in js/08i_heide.js. Dort sind auch Felder nach Koordinaten eingetragen
// (Lerchen, Mohninseln, Windgassen, Scheuchen). Wer hier etwas verschiebt, schaut dort nach.
// ===================================================================
Object.assign(LOOK, { heide_swidde: { haar: '#e0dcd0', hemd: '#24304e', hose: '#20242e', hut: '#e8e4d8' }, heide_alma: { haar: '#8a5a34', hemd: '#6a8a4a', hose: '#5a4630', lang: true, hut: '#d8b45a' }, heide_martje: { haar: '#d8d0c0', hemd: '#2f5c7a', hose: '#28384a', lang: true, hut: '#24405a' }, heide_bodo: { haar: '#30281c', hemd: '#5a8ac8', hose: '#5a4630', hut: '#d8a232' }, heide_mithut: { haar: '#30281c', hemd: '#5a8ac8', hose: '#5a4630', hut: '#7a5a40' }, heide_enna: { haar: '#e8b04a', hemd: '#f2ead6', hose: '#a8543a', lang: true }, heide_fine: { haar: '#b04a2a', hemd: '#e07a4a', hose: '#4a6a8a' }, heide_mohnika: { haar: '#6a4a5a', hemd: '#b83a3a', hose: '#4a5a34', lang: true, hut: '#f0dca8' } });
Object.assign(GEBIETE_MEHR, {
  // Hohlweg in einer weichen Schlinge zwischen Kornwänden. Lerchen steigen auf und verraten, wo etwas liegt.
  lerchenweg: { titel: 'Lerchenweg', region: 'heide', musik: 'heide', z: [
    '######==β==############=γ=####', '######..=..############.=.####', '######..=....##########.=..###', '######..==.........#####=..###',
    '###..##..==............#=..###', '###ν..#...=======κ......=..###', '####.###.........=====.==..###', '####μ#####.,,........===..,###',
    '###...###########.....==..####', '##...,,....##########..=..####', '##.,,,,....##########..=...ι##', '##.,,,,....##########,.=...###',
    '###.,,,=...#######.,,..=..####', '####...=..####......ζ====.####', '#####..=.#..S..k..====..=.####', '#####..=.......====.....=.####',
    '######.==.======.kkk...==.####', '######..===.........#..=.#####', '#####..==.............k=######', '####...=...####.,,,,...===..##',
    '####..==ε.####.....,,,,,.=θ.##', '####..=..#####..,,,,,,,,,=..##', '####,.=..#####.,,,δ,,,,,,=,.##', '####,.==..###....,,,,,,,.=,,##',
    '####,..=.k.#....=.......==####', '#####..==..#LLL#========######', '######..==......k.====########', '#######..===........##########',
    '########,,,==η...#############', '#########,.,===...############', '##########,,,,==..############', '############,..=.S############',
    '#############..=..############', '#############==α==############'],
    deko: [['heidewagen', 18, 16], ['heidegarbe', 15, 14, 0], ['heidegarbe', 22, 18, 1], ['heidegarbe', 9, 24, 2], ['heidegarbe', 16, 26, 0]],
    taten: { '18,16': 'heideWagen', '19,16': 'heideWagen', '17,16': 'heideWagen' },
    marken: { α: { an: 'lianenfurt', oben: true, x: 14, sperre: ['zeichen1', 'heideZu'] }, β: { an: 'strohweiler', marke: 'γ' }, γ: { an: 'scheuchenfeld', marke: 'β', wenn: 'heide_abkuerzung', sonst: 'heideRiegel' },
      δ: { figur: 'Mäherin Trude', look: 'baeuerin', dir: 3, sicht: 4, kampf: kf([['Grashupf', 10], ['Zirp', 10]], 260, 'Dieses Feld mähe ich seit Montag. Es wächst schneller, als ich mähe. Lenk mich ab!', 'Schon wieder drei Finger hoch. Ich fange einfach vorn an.') },
      ε: { figur: 'Kornzähler Hannes', look: 'sammler', dir: 2, sicht: 3, kampf: kf([['Mümmel', 9], ['Piep', 10]], 240, 'Vierzigtausendsiebenhundert... Hast du geatmet? Jetzt habe ich mich verzählt!', 'Eins. Zwei. Drei. Geh bitte leise weiter.') },
      ζ: { figur: 'Lerchenkundige Alma', id: 'heide_alma', look: 'heide_alma', dir: 0, fn: 'heideAlma' },
      η: { figur: 'Kind mit Halm', look: 'junge', dir: 2, text: ['Hier unten im Hohlweg hört man den Wind nur oben drüber laufen.', 'Er läuft im Kreis. Das macht er, seit ich lebe. Ich bin sieben.'] },
      θ: { figur: 'Till ohne Drachen', look: 'junge', dir: 2, sicht: 3, kampf: kf([['Träller', 10], ['Schnäbel', 11]], 280, 'Mein Drachen ist weg. Den hat der Wind. Ich nehme jetzt eben dich!', 'Vielleicht bringt der Wind ihn zurück. Er kommt ja ständig wieder vorbei.') },
      ι: { item: 'kraeutersud', n: 1, text: 'Zwischen den Halmen steht eine Flasche Kräutersud. „Kühl gestellt“, sagt der Zettel.' }, κ: { item: 'silbersiegel', n: 1, text: 'Eine Garbe, sauber gebunden. Mit einem Silbersiegel als Knopf.' },
      μ: { kletter: 1 }, ν: { item: 'goldsiegel', n: 1, text: 'Auf der Böschung liegt ein Goldsiegel. Man sieht von hier die ganze Schlinge.' } },
    schildtext: ['Dieser Weg war schon da, bevor es das Korn gab. Links oben: Strohweiler. Rechts oben: Scheuchenfeld. Bitte nicht verwechseln.', 'LERCHENWEG. Steigt eine Lerche auf, dann schau, wo sie stehen bleibt. Lerchen können kein Geheimnis für sich behalten.'],
    wesen: { zahl: 8, arten: [['Träller', 9, 11, 24], ['Zirp', 9, 11, 20], ['Grashupf', 9, 10, 18], ['Summ', 9, 11, 14], ['Piep', 10, 11, 12], ['Schuhu', 10, 12, 12, 'nacht'], ['Sprungohr', 11, 13, 4, 'selten']] } },

  // Breit und flach: runde Mohninseln wie Farbkleckse, dazwischen viele Wege. Mohn macht müde.
  mohnfelder: { titel: 'Mohnfelder', region: 'heide', musik: 'heide', z: [
    '##############################=β=#########', '##############################.=.#########', '##############################.=.#########', '##############################.=.#########',
    '###############,.......,,,,,...=...#######', '############,,,,,.k....,,,,,...=S.......##', '#######λ...=,,,,,ε======,,,...==........##', '########,,,,==..===....========....,,,..##',
    '######,,,,,,.=.==..,,,,,,.....=...,,κ,,.##', '####..,,,ι,,.===.,,,,,,,,,,...=....,,,.σ##', '###....,,,,...=.,,,,**,,,,,,..=.....,...##', '##.........====.,,,,***,**,,,.===.......##',
    '##..,,.=====π.=.,,,,,*δ***,,,.=.=====θ=.##', '##.,,,==......=,***,,,*,,,,,ζ.=.......=.##', '##..,,=..,,,,.=.,*,,,**,,,,,..=.....k...##', '##....=..,,,,==.,,,,,**,,,,,.==.,,,,....##',
    '##....=...,,.=...,,,,,,,,,...=.,,,,,,,.###', '###...=.....==....,,,,,,....==.,,,,,,.####', '###...==.====.............=,,,..,,,,######', '####...====..,,,,,.η.kk.==,,,,,..#########',
    '#####...=.S#####,...=====.################', '#######.=.################################', '#######.=.################################', '#######=α=################################'],
    deko: [['heidestaffelei', 18, 5], ['heidekorb', 21, 19], ['heidekorb', 22, 19], ['heideliege', 36, 14]],
    taten: { '18,5': 'heideStaffelei', '21,19': 'heideKoerbe', '22,19': 'heideKoerbe', '36,14': 'heideLiege' },
    marken: { α: { an: 'strohweiler', marke: 'α' }, β: { an: 'grosswinden', marke: 'β' }, δ: { extra: 'heidehahn', event: 'heideHahnMohn' },
      ε: { figur: 'Malerin Klecksa', look: 'dame', dir: 3, sicht: 3, kampf: kf([['Tauknosp', 11], ['Pusteblum', 11]], 300, 'Geh aus dem Bild! Oder nein. Bleib. Das Bild braucht etwas Ärger.', 'Ich nenne es „Niederlage in Rot“.') },
      ζ: { figur: 'Schlafender Knecht', look: 'mann', dir: 0, text: ['Zzz... nur fünf Minuten... zzz... seit Dienstag...', 'Er hat sich einen Zettel angesteckt: „Kornblumen halten wach. Leider liege ich im Mohn.“'] },
      η: { figur: 'Imkerlehrling Jupp', look: 'imme', dir: 2, sicht: 4, kampf: kf([['Summ', 11], ['Emsig', 12]], 320, 'Meine Bienen schlafen alle. Hilf mir, sie zu wecken. Mit Lärm!', 'Eine hat geblinzelt. Das schreibe ich Imme. Sie wartet seit April auf gute Nachrichten von mir.') },
      θ: { figur: 'Kräuterfrau Mohnika', look: 'heide_mohnika', dir: 2, text: ['Roter Mohn macht müde. Gelber macht hungrig. Lila macht... das sage ich nicht jedem.', 'Fünf Schritte im Mohn, dann gähnst du. Danach dauert es nicht mehr lang.'] },
      ι: { item: 'klartee', n: 2, text: 'Jemand ist hier mit einer Teekanne eingeschlafen. Die Kanne ist noch da.' }, κ: { item: 'weckwurz', n: 1, text: 'Mitten im Mohn wächst Weckwurz. Die Natur hat Humor.' }, λ: { item: 'kraeutersud', n: 2, text: 'Zwei Flaschen Kräutersud in einem Sonnenhut.' }, σ: { item: 'silbersiegel', n: 1, text: 'Ein Silbersiegel. Darauf schläft eine Hummel. Du nimmst es ganz langsam.' },
      π: { figur: 'Feldvermesser Malte', look: 'handwerker', dir: 2, sicht: 4, kampf: kf([['Buddel', 11], ['Wuschel', 12]], 330, 'Ich messe das Feld. Bei der Hälfte schlafe ich immer ein. Es ist also zwei Hälften groß.', 'Du bist genau eine Niederlage breit. Ich schreibe das auf.') } },
    schildtext: ['MOHNFELDER. Bitte nicht im Mohn stehen bleiben. Bitte erst recht nicht hinlegen. Gez.: alle, die hier noch liegen.', 'Oben: Großwinden. Unten: Strohweiler. Mitte: gute Nacht.'],
    wesen: { zahl: 11, arten: [['Dösel', 10, 12, 24], ['Wuschel', 10, 12, 20], ['Tauknosp', 10, 12, 16], ['Pusteblum', 10, 12, 16], ['Munkel', 11, 13, 14, 'nacht'], ['Funzel', 10, 12, 12, 'nacht'], ['Florabell', 12, 14, 4, 'selten']] } },

  // Zickzack zwischen Pappelreihen. Böen fallen durch die Lücken herunter. Hinter Hecken und Schuppen ist Ruhe.
  windallee: { titel: 'Windallee', region: 'heide', musik: 'heide', z: [
    '##############=β=#######', '##############.=.#######', '##############.=..######', '##############.=.#######',
    '#############,==.#######', '#########.....=..#######', '######.....====.##.kkk##', '#####..=====...###..κ.##',
    '###ι..==..,,,,#####.=.##', '###,,ζ=.####,,######=.##', '###,==..####.u######=.##', '###,==..####..######u.##',
    '###..==..###,,######=.##', '####..==..,,,,,,...#=.##', '#####..============.=u##', '######...ε..,,,,,.===.##',
    '######..##..,,,,,,,==.##', '######.u####u,#####.=.##', '######..####,,###...=.##', '######..####,,,..S===.##',
    '######.,,,,,...====...##', '#####,,.========....####', '####..===..,,,,,.#######', '###.===.,,,#..##########',
    '##.,=.u.####.u##########', '##.,=...####..##########', '##.,=...####,,##########', '###,===...,,,,,,,#######',
    '####..==========,,.#####', '#####..,,,,,,..===..,###', '#######μ###.,,,..=η=,λ##', '#####...####u.###..==,##',
    '#####ν.#####..###,,.=,##', '######.#####..##...==.##', '##########.......δ==.###', '#########...======..####',
    '########..===......#####', '########,==.S..#########', '########,,=.############', '#########=α=############'],
    deko: [['heideschober', 20, 6]],
    marken: { α: { an: 'strohweiler', marke: 'β' }, β: { an: 'alterkanal', marke: 'α' }, κ: { extra: 'heidehahn', event: 'heideHahnWind' },
      δ: { figur: 'Hutträger Bodo', look: 'heide_bodo', dir: 2, sicht: 4, kampf: kf([['Wusch', 12], ['Federik', 12]], 340, 'Das ist mein neunter Hut heute. Ich halte ihn fest. Kämpfen kann ich trotzdem!', 'Gewonnen hat der Wind. Wie immer. Da fliegt Nummer neun.') },
      ε: { figur: 'Läuferin Pia', look: 'dame', dir: 3, sicht: 4, kampf: kf([['Mümmel', 12], ['Trippel', 13]], 360, 'Bergauf mit Gegenwind! Das nenne ich Training! Du bist die Kür!', 'Morgen laufe ich rückwärts. Dann habe ich Rückenwind.') },
      ζ: { figur: 'Drachenbauerin Fine', look: 'heide_fine', dir: 3, text: ['Früher kam der Wind von der Großen Mühle und ging abends dahin zurück.', 'Seit keiner mehr weiß, wo sie steht, weht er hier herum wie ein Hund ohne Herrchen.'] },
      η: { figur: 'Alter mit Regenschirm', look: 'opa', dir: 0, text: ['Hinter einer Hecke hast du drei Schritte Ruhe. Zähl mit.', 'Der Wind holt erst Luft, dann pfeift er, dann schubst er. Höflich ist er ja.', 'Letztes Mal hattest du wenigstens eine Mütze dabei. ...Nicht? Dann war das jemand mit deinem Gang.'] },
      ι: { item: 'starksud', n: 1, text: 'Eine große Flasche, an einen Baum gebunden. Hier bindet man alles an.' }, λ: { item: 'silbersiegel', n: 2, text: 'Zwei Silbersiegel in einem fremden Hut. Der Hut war Nummer vier.' }, μ: { wucht: 1 }, ν: { item: 'goldsiegel', n: 1, text: 'Hinter dem Felsblock ist es windstill. Und jemand hat ein Goldsiegel vergessen.' } },
    schildtext: ['WINDALLEE. Die Pappeln haben Lücken. Durch die Lücken fällt der Wind. Wer klug ist, wartet darunter nicht.', 'Rechts hinauf: Heuschober mit Wetterhahn. Der Hahn meint es nicht so.'],
    wesen: { zahl: 9, arten: [['Wusch', 11, 13, 20], ['Federik', 11, 13, 20], ['Flausch', 11, 13, 16], ['Trippel', 11, 13, 14], ['Krah', 11, 13, 14], ['Husch', 12, 14, 14, 'nacht'], ['Lüftchen', 13, 14, 5, 'selten'], ['Wirbelon', 14, 15, 3, 'selten']] } },

  // Treidelpfad am Kanal. Ein geschlossenes Schleusentor ist eine Brücke, ein offenes nicht.
  alterkanal: { titel: 'Alter Kanal', region: 'heide', musik: 'heide', z: [
    '##############################################', '##############################################', '#################........###########ρ#####..##', '#########............,,,,..#########μ###.,..##',
    '##.ν.,,,,......kkkk......,,,,....kk...,,,,,.##', '##..,,,,,......kkkkψ...,,,,,,..........,,,,.##', '##..,,,..ε.τ..=.....η..........δ...φ...====.##', '##.=========..=............============~~~~~##',
    '~~~~~~~~~~~================~~~~~~~~~~~~~~~~~~~', '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~', '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~', '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~====.##',
    '##.========~~~~~~~~~~~~~~~~=~~~~~~======.S..##', '##....=....=================~~~~~~~.χ.=...,.##', '##....==..S,,,...σ..u=.S,λ,.~~~~~~....==.,,π##', '##.,,..=..,,,,,......=..,,,.~~~~~~..ζ..=.,,,##',
    '##.,,..=..,,,,.......=..,,..~~~~~~.....=.,,.##', '######.=.,,,,........=#############....=....##', '######.=###########.==################.=######', '#######β############α##################γ######'],
    schalter: { flag: 'heide_schleuse', auf: 'B', zu: '~', zustand: [[], [0], [1], [0, 1], [2], [0, 2], [1, 2], [0, 1, 2], [0, 1, 3], [0, 1, 2, 3]], felder: [[12, 13].flatMap(x => [9, 10, 11, 12].map(y => [x, y])), [21, 22].flatMap(x => [9, 10, 11, 12].map(y => [x, y])), [37, 38].flatMap(x => [8, 9, 10, 11].map(y => [x, y])), [15, 16, 17, 18, 19].flatMap(x => [[x, 10], [x, 11]]).concat([[17, 12]])] },
    deko: [['heideschleusenhaus', 16, 5], ['heidefracht', 33, 4]],
    taten: { '33,4': 'heideFracht', '34,4': 'heideFracht' },
    marken: { α: { an: 'windallee', marke: 'β' }, β: { an: 'grosswinden', marke: 'α' }, γ: { an: 'scheuchenfeld', marke: 'α' },
      δ: { figur: 'Treidler Jonte', look: 'handwerker', dir: 2, sicht: 4, kampf: kf([['Holzzahn', 13], ['Knuff', 13]], 420, 'Ich ziehe Kähne. Es kommt aber seit Jahren keiner. Also ziehe ich eben dich in einen Kampf!', 'Schwerer als ein Kahn. Respekt.') },
      ε: { figur: 'Anglerin Hedda', look: 'fischer', dir: 2, sicht: 4, kampf: kf([['Plansch', 12], ['Gründel', 13]], 380, 'Psst. Er beißt gleich. Er beißt seit dem 1. März gleich. Gut, dann kämpfen wir so lange.', 'Er hat gebissen! Genau eben! Und ich habe NICHT HINGESEHEN!') },
      ζ: { figur: 'Kahnkapitän a. D. Swidde', look: 'heide_swidde', dir: 3, sicht: 3, kampf: kf([['Glubsch', 13], ['Teichkeim', 13], ['Schuppmaul', 14]], 460, 'Mein Schiff liegt im Hafen. Seit elf Jahren. Ich bin trotzdem im Dienst!', 'Das Schiff geht zuletzt unter. Also nach mir.') },
      η: { figur: 'Schleusenwärterin Martje', id: 'heide_martje', look: 'heide_martje', dir: 0, fn: 'heideMartje' },
      λ: { extra: 'heidekurbel', event: 'heideKurbelA' }, τ: { extra: 'heidekurbel', event: 'heideKurbelC' }, φ: { extra: 'heidekurbel', event: 'heideKurbelB' }, χ: { extra: 'heidekurbel', event: 'heideKurbelB' }, σ: { extra: 'heideschuetz', event: 'heideSchuetz' }, ψ: { extra: 'heidestange', event: 'heideStange' },
      ν: { item: 'flutperle', n: 1, text: 'Im Uferkorn liegt etwas Rundes, das nach Regen klingt.' }, ρ: { item: 'goldsiegel', n: 1, text: 'Oben auf der alten Ladekante liegt ein Goldsiegel. Fracht, die niemand abgeholt hat.' }, π: { item: 'kraeutersud', n: 2, text: 'Zwei Flaschen im Kühlfach des Treidlers. Das Kühlfach ist der Schatten.' }, μ: { kletter: 1 } },
    schildtext: ['TREIDELPFAD. Links Großwinden, unten Windallee, rechts drüben Scheuchenfeld. Der Hafen gehört dem Kahn. Bitte außen herum.', 'SCHLEUSEN. Zu heißt: Du kommst hinüber. Auf heißt: Der Kahn kommt durch. Der Kahn beschwert sich nie.', 'Zum Scheuchenfeld. Wenn dich etwas ansieht, sieh zurück.'],
    wesen: { zahl: 9, arten: [['Teichnadel', 12, 14, 18], ['Holzzahn', 12, 14, 18], ['Glubsch', 12, 14, 16], ['Teichkeim', 12, 14, 14], ['Gründel', 12, 14, 14], ['Schuppmaul', 13, 14, 10], ['Glucks', 12, 14, 14, 'nacht'], ['Dammwerk', 15, 16, 3, 'selten']] } },

  // Kornlabyrinth als Spirale. Die Scheuchen springen, sobald man wegsieht.
  scheuchenfeld: { titel: 'Scheuchenfeld', region: 'heide', musik: 'heide', z: [
    '#################=α=################', '#################.=.################', '################.,=,S.##############', '#################,=,===..###########',
    '#################,,,,,===,##########', '#######################,ζ=,#########', '##############..,,,,,####===########', '############.=========,###,=,#######',
    '###########.==,,###..==.###==...ε###', '##########===,#######.==.##.==######', '#########==.##.#######.==,###=######', '########.=.#,θ#########.==###==,####',
    '#######ι==#,,###########.=.##.=.####', '#######==,#,####...######==###==####', '######.=,##,##.kkkkk,####,κ,##,=,###', '######==###.##.kkkkk.,###,=,##,=,###',
    '#####.=.###=##.kkδkk.,.###==##.=,###', '#####.=....=##S..=.....###.=...=,###', '#####,=,##==##...=.π...###,=##,=.###', '#####,=,##=.======....####==##,=.###',
    '#####,=,##==##,.....,.###,=,###=####', '#####,=,##,=.##,,...,####==,##,=.###', '######==####=###...##########,==####', '######,=,###λ==...###..===###=η,####',
    '#######==,###,==========,###.=.#####', '#######.==,####,.......####,==######', '#################.#######,,==,######', '#########,===..##.#####.,===,#######',
    '###########,=====,,,..====,#########', '#############,,,======..,###########', '##################.=.###############', '###################=################',
    '##################.=.###############', '##################.=.###############', '##################.=.###############', '##################=β=###############'],
    deko: [['heidemuehle', 17, 16]],
    marken: { α: { an: 'alterkanal', marke: 'γ' }, β: { an: 'lerchenweg', marke: 'γ', wenn: 'heide_abkuerzung', sonst: 'heideRiegel' }, δ: { innen: 'muehle1' },
      ε: { item: 'starksud', n: 1, text: 'In der Nische steht eine Flasche Starker Sud. Daneben ein Hut aus Stroh. Er schaut weg.' }, θ: { item: 'lichtsplitter', n: 1, text: 'Ganz innen in der Schnecke glitzert ein Lichtsplitter. Keine Scheuche hat ihn gewollt.' },
      ζ: { figur: 'Verlaufene Botin Elke', look: 'bote', dir: 3, sicht: 3, kampf: kf([['Krah', 13], ['Stups', 14]], 440, 'Ein Mensch! Endlich! Moment. Bist du eine Scheuche? Ich prüfe das!', 'Du bist echt. Ich war mir bei der vorigen auch sicher.') },
      η: { figur: 'Scheuchenbauer Veit', look: 'sammler', dir: 1, sicht: 3, kampf: kf([['Fratz', 14], ['Buddel', 14], ['Zirp', 14]], 480, 'Ich habe sie gebaut. Alle. Mit Beinen? Nein! Niemals! Die Beine sind von ihnen selbst!', 'Dreh dich nicht um. Oder doch. Eins von beidem hilft.') },
      ι: { figur: 'Rabenjunge Kolk', look: 'junge', dir: 0, sicht: 4, kampf: kf([['Krah', 14], ['Mucks', 15]], 480, 'Alle Vögel haben Angst vor Scheuchen. Meine auch. Aber nicht vor DIR.', 'Kräh. Das heißt: gut gemacht.') },
      κ: { figur: 'Leiser im Strohsack', look: 'leise', dir: 1, sicht: 4, kampf: Object.assign(kf([['Buh', 14], ['Schnurr', 15]], 560, 'Ich bin eine Vogelscheuche. Du siehst mich nicht. Hier ist auch keine Mühle.', 'Na gut. Da IST eine Mühle. Aber sie steht auf keiner Karte, also gilt sie nicht.'), { name: 'Ein Leiser im Strohsack' }) },
      λ: { figur: 'Frau mit Kompass', look: 'wanderer', dir: 3, text: ['Mein Kompass zeigt auf die nächste Scheuche. Alle paar Schritte auf eine andere.', 'Ich glaube, sie hüpfen, wenn man blinzelt. Eigentlich helfen sie. Man muss nur wegsehen können.'] },
      π: { figur: 'Müllersenkelin Enna', look: 'heide_enna', dir: 2, text: ['Mein Opa war hier Müller. Auf jeder Karte ist an dieser Stelle ein Loch. Ein sauber radiertes.', 'Wie radiert man bitte eine MÜHLE? Sie ist fünfzehn Schritte breit!'] } },
    schildtext: ['SCHEUCHENFELD. Sie tun nichts. Sie stehen nur im Weg. Immer genau da, wo du nicht hinsiehst.', 'GROSSE MÜHLE. Das Schild ist durchgestrichen. Darunter steht: „Gibt es nicht.“ Darunter: „Doch!“'],
    wesen: { zahl: 11, arten: [['Krah', 13, 15, 18], ['Stups', 13, 15, 18], ['Buddel', 13, 15, 14], ['Fratz', 13, 15, 12], ['Schnurr', 13, 15, 12], ['Buh', 14, 16, 14, 'nacht'], ['Fiedelbein', 16, 17, 4, 'selten'], ['Rabenschalk', 16, 17, 3, 'selten']] } },

  // ---------- Die Große Mühle: Radkeller, Kornrutschen, Gebälk, Haube ----------
  muehle1: { titel: 'Große Mühle', innen: true, region: 'heide', musik: 'halle', z: [
    '||||||||||||||||||||||', '||||||||||||||||||||||', '|__β__S_||||||||||||||', '|_ε____η||||||||||||||',
    '|~~~~~~~||||||||||||||', '|~~~~~~~||||||||||||||', '|~~~ο_π~||||||||||||||', '|ξ_~~_~~ζ|||||||||||||',
    '|~~~~~~~|||||||||||α||', '|~~~~~~~~||||||||||_||', '|______~~~~~~~~~~___S|', '|__γ____~~~~~~~~~____|',
    '|_______~~~~_~~~~____|', '|____ν__~~~ρ_~~~~__λ_|', '|_____~~~~~~~~~~____||', '||___~~~~~~~~~~___||||',
    '||||||||||||||||||||||'],
    schalter: { flag: 'gm_wasser', auf: '_', zu: '~', zustand: [[0, 2, 4, 7], [0, 2, 5, 7], [1, 3, 4, 6], [1, 3, 5, 6]], felder: [[[13, 12], [14, 12], [15, 12], [16, 12]], [[8, 12], [9, 12], [10, 12], [11, 12]], [[2, 8], [2, 9]], [[1, 5], [1, 6]], [[6, 7], [7, 7]], [[3, 7], [4, 7]], [[5, 4], [5, 5]], [[7, 4], [7, 5]]] },
    marken: { α: { innen: 'scheuchenfeld' }, β: { innen: 'muehle2' }, λ: { extra: 'gmkette', event: 'gmKetteA' }, ρ: { extra: 'gmkette', event: 'gmKetteA' }, ν: { extra: 'gmkette', event: 'gmKetteA' }, ξ: { extra: 'gmkette2', event: 'gmKetteB' }, ο: { extra: 'gmkette', event: 'gmKetteA' }, π: { extra: 'gmkette2', event: 'gmKetteB' }, η: { extra: 'gmkette', event: 'gmKetteA' },
      ζ: { item: 'flutperle', n: 1, text: 'In einer Mauernische liegt eine Flutperle. Sie hat das Rad noch laufen sehen.' },
      γ: { figur: 'Kellermeister ohne Keller', look: 'opa', dir: 3, sicht: 3, kampf: kf([['Plansch', 14], ['Wabbel', 15]], 520, 'Als das Rad stehen blieb, kam das Wasser. Seitdem bin ich Kapitän. Entern!', 'Alle Mann von Bord. Also ich.') },
      ε: { figur: 'Nasser Bote', look: 'bote', dir: 3, text: ['Ich sollte vor elf Jahren Mehl abholen. Ich warte noch. Mein Bruder trägt Pakete nach Lianenfurt. Der ist der Schnelle bei uns.', 'Rote Kette: die langen Flöße tauschen die Seite. Blaue Kette: nur das kleine in der Mitte.'] } },
    schildtext: ['MÜLLERSREGEL EINS. Wer an der Kette zieht, schaut vorher, wer auf dem Floß steht. Wir hatten da einen Vorfall.', 'RADKELLER. Bei Hochwasser bitte die Flöße benutzen. Bei Niedrigwasser auch, wegen der Aale.'] },
  muehle2: { titel: 'Große Mühle, Kornrutschen', innen: true, region: 'heide', musik: 'halle', z: [
    '||||||||||||||||||||||||', '||||||||||||||||||||||||', '||S_______________||||||', '||________________|||β||',
    '||~~~~~~~~~~~~~~~~|||_||', '||~~~~~~~~~~~~~~~~_____|', '|~~~~~~~~~~~~~~~~~___ζ_|', '|_____~~~~~~~~~~~~_____|',
    '|__δ___~~~~~~~~~~~~LLL~|', '|_ε____~~~~~~~~~~~~___~|', '|~LLL~~~~~~~~~~~~~____||', '|____~~~~~~~~~~~,,____||',
    '|_____,,________,,,,_|||', '|___________γ____,,__|||', '|_S___________________||', '||___η__________,,__||||',
    '||||||||α|||||||||||||||'],
    netz: [[[5, 14], [3, 2]], [[4, 3], [10, 13]], [[9, 3], [5, 7]], [[13, 3], [18, 7]]],      // Sackaufzug und Rutschen, Anfang und Ende
    marken: { α: { innen: 'muehle1' }, β: { innen: 'muehle3' }, δ: { extra: 'gmklappe', event: 'gmKlappe' }, γ: { figur: 'Leiser mit Besen', look: 'leise', dir: 2, sicht: 3, kampf: Object.assign(kf([['Mucks', 15], ['Fädel', 15]], 580, 'Ich fege hier. Spuren, Mehl, Erinnerungen. Heb mal die Füße!', 'Jetzt ist es NOCH staubiger.'), { name: 'Ein Leiser mit Besen' }) },
      ε: { item: 'silbersiegel', n: 2, text: 'Auf dem Zwischenboden liegen zwei Silbersiegel im Staub. Müllers Notgroschen.' }, ζ: { item: 'weckwurz', n: 1, text: 'Eine Weckwurz, trocken gelagert. Für müde Müller.' }, η: { extra: 'gmaufzug', event: 'gmAufzug' } },
    schildtext: ['OBERBODEN. Drei Rutschen: links für Roggen, Mitte für Hafer, rechts für Weizen. Und für Lehrlinge.', 'MÜLLERSREGEL ZWEI. Hinauf mit dem Sackaufzug. Hinunter, wie es dir gefällt.'],
    wesen: { zahl: 5, arten: [['Husch', 14, 16, 22], ['Fädel', 14, 16, 18], ['Funzel', 14, 16, 16], ['Mucks', 14, 16, 14], ['Rostfleck', 15, 16, 5, 'selten']] } },
  muehle3: { titel: 'Große Mühle, Gebälk', innen: true, region: 'heide', musik: 'halle', z: [
    '||||||||||||||||||||', '||||||||||||||||||||', '||||||||___β||||||||', '||||||||_____|||||||',
    '|||||~~~__η__~~|||||', '|||~~~~~_~~~_~~~||||', '||~~~~~~_~~~_~~~~|||', '||~~~~~~_~~~_~~~~|||',
    '|~~~_____~~~____~~~|', '|~~~_~~~~~~~~~~__~~|', '|____~~~~~~~~~~___~|', '|_γ_____________δ_~|',
    '|____~~~~~~~~~~___~|', '|_~_~~~~~~~~~~~~_~~|', '|_~_~~~~~~~~~~~~_~~|', '|ε~___~~~~~~~~___~~|',
    '||~~~_~~~~~~~~_~~|||', '|||~~___~~~~___~||||', '||||~~~______~~|||||', '|||||||_S___||||||||',
    '|||||||||α||||||||||'],
    marken: { α: { innen: 'muehle2' }, β: { innen: 'muehle4', wenn: 'gm_bremse', sonst: 'gmLukeZu' }, γ: { extra: 'gmkeil', event: 'gmKeil' }, δ: { extra: 'gmkeil', event: 'gmKeil' }, ε: { item: 'goldsiegel', n: 1, text: 'Am Ende des Balkens klemmt ein Goldsiegel. Der Balken knarrt vor Respekt.' },
      η: { figur: 'Leiser mit Lineal', id: 'gm_lineal', look: 'leise', dir: 0, fn: 'gmLineal' } },
    schildtext: ['MÜLLERSREGEL DREI. Morsche Balken tragen dich genau einmal. Zwei Keile halten die Bremse. Wer fällt, fällt weich.'] },
  muehle4: { titel: 'Große Mühle, auf den Flügeln', innen: true, region: 'heide', musik: 'stufen', z: [
    '~~~~~~~~~~~~~~~~~~~~~~~~~', '~~~~~~~~~~~~_~~~~~~~~~~~~', '~~~~~~~~~~~_ν_~~~~~~~~~~~', '~~~~~~~~~~~___~~~~~~~~~~~',
    '~~~~~~~~~~~___~~~~~~~~~~~', '~~~~~~~~~~~k__~~~~~~~~~~~', '~~~~~~~~~~~___~~~~~~~~~~~', '~~~~~~~~~~~___~~~~~~~~~~~',
    '~~~~~~~~~~_____~~~~~~~~~~', '~~~~~~~~~_______~~~~~~~~~', '~~_______k_____________~~', '~_ξ___________________μ_~',
    '~~___k_________________~~', '~~~~~~~~~_α_____~~~~~~~~~', '~~~~~~~~~~_____~~~~~~~~~~', '~~~~~~~~~~~___~~~~~~~~~~~',
    '~~~~~~~~~~~___~~~~~~~~~~~', '~~~~~~~~~~~k__~~~~~~~~~~~', '~~~~~~~~~~~___~~~~~~~~~~~', '~~~~~~~~~~~___~~~~~~~~~~~',
    '~~~~~~~~~~~_ρ_~~~~~~~~~~~', '~~~~~~~~~~~~_~~~~~~~~~~~~', '~~~~~~~~~~~~~~~~~~~~~~~~~'],
    marken: { α: { innen: 'muehle3' }, ν: { extra: 'gmwinde', event: 'gmWinde' }, ρ: { extra: 'gmwinde', event: 'gmWinde' }, ξ: { extra: 'gmwinde', event: 'gmWinde' }, μ: { extra: 'gmwinde', event: 'gmWinde' } } },

  // Steht auf keiner Karte. Hier kommt nur hin, wer an der richtigen Stelle einschläft.
  ernteglueck: { titel: 'Ernteglück', region: 'heide', musik: 'heide', geheim: true, z: [
    '#######################', '#######################', '#######################', '######...#####....#####',
    '####.,,,,.###.,,η,.####', '####,,ε,,,.#..,,,,,.###', '####,,,,,,.#..,,,,,.###', '####.,,==..#..==,,.####',
    '####....===..==....####', '######....=δ==....#####', '######....====.kkk#####', '####....====.==....####',
    '####.,,==..=..==,,,.###', '####,,,=,,.=..,=,,,.###', '####.,,,,,S=α.,,ζ,,####', '####..,,,..==.,,,,.####',
    '######.....=......#####', '#######################', '#######################', '#######################'],
    deko: [['heidetafel', 16, 10]],
    taten: { '15,10': 'heideTafel', '16,10': 'heideTafel', '17,10': 'heideTafel' },
    marken: { α: { extra: 'heidebett', event: 'heideErwachen' }, δ: { extra: 'heideklee', event: 'heideKlee' }, ε: { item: 'goldsiegel', n: 2, text: 'Unter den blauen Blüten liegen zwei Goldsiegel. Sie sind warm wie frisches Brot.' }, ζ: { item: 'glutkern', n: 1, text: 'Ein Glutkern, rund und reif. Er wächst hier offenbar an Sträuchern.' }, η: { figur: 'Jemand mit Strohhut', look: 'opa', dir: 0, text: ['Ich habe mich 19 Jahre lang totgearbeitet. Dann habe ich mich hierhin gelegt.', 'Keine Sorge, ich schlafe bloß. Wenn du drüben Mohnika siehst: Die Kräuter darf sie allein sortieren.'] } },
    schildtext: ['ERNTEGLÜCK. Hier ist immer der Abend nach der Ernte. Alle sind satt. Keiner hat Rückenschmerzen.'],
    wesen: { zahl: 9, arten: [['Nektaria', 13, 15, 20], ['Florabell', 13, 15, 20], ['Honigtatz', 14, 16, 16], ['Schirmflug', 14, 16, 16], ['Wabernis', 14, 16, 16, 'nacht'], ['Prunkrad', 15, 17, 8, 'selten']] } },
});
