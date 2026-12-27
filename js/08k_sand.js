'use strict';
// ===================================================================
// NACHHALL  -  Ereignisse: Stadt und Dorf des Flimmersands (Tausendtor, Siebenbrunn)
// Aufbau: Boden zurücksetzen, Zeit, Anklopfen, Dinge zum Ansehen, Leute, Aufgaben, Leben auf der Straße, Bilder, Einhängen.
// Bis fs_fertig steht die Zeit (js/08i_sand.js hält sie an): immer Mittag, immer fünf vor zwölf. Danach gibt es Tagesplätze, Abende und Nächte.
// Alte Regeln werden nur umhüllt, nie geändert. Alles steht in einem Block, nach außen gehen nur die Namen aus SANDORT.
// ===================================================================
const SANDORT = {};
{
  // ---------- Boden: die Torfelder sind im Entwurf Hauptstraße, für den Kartenbau stehen sie als Weg in den Daten ----------
  for (const [x, y] of [[35, 0], [36, 0], [37, 0], [21, 45], [22, 45], [23, 45]]) KARTEN.tausendtor.z[y][x] = ':';
  const ORT = { tausendtor: 1, siebenbrunn: 1 }, hier = (k) => !!k && !!ORT[k.id] && KARTEN[k.id] === k; for (const id in ORT) KARTEN[id].taten = KARTEN[id].taten || {};
  const stand = (q) => SP.flags['q_' + q] || 0, laeuft = () => fl('fs_fertig');      // die Zeit läuft wieder

  // ---------- Zeit ----------
  const zeitT = () => SP.zeit % 2400, stunde = () => (7 + Math.floor(zeitT() / 100)) % 24, tag = () => Math.floor(SP.zeit / 2400) + 1;
  const teil = () => { const f = zeitT() / 2400; return f < 0.15 || f >= 0.95 ? 'm' : f < 0.5 ? 't' : f < 0.65 ? 'a' : 'n'; };
  const tafel = () => laeuft() && stand('tt_salz') === 2 && stunde() >= 12 && stunde() < 14;                       // die große Mittagstafel, jeden Tag
  const STUNDE = ['zwölf', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf'], uhr = () => STUNDE[stunde() % 12];
  const tagstand = () => tag() + teil() + (laeuft() ? 'l' : '') + (tafel() ? 'e' : '');

  // ---------- Anklopfen: jedes Haus hat seinen festen Satz, und es hat ihn zweimal: vor zwölf und danach ----------
  const KLOPF = [
    ['„Moment, ich bin gleich fertig!“, ruft es. Die Farbe an der Tür ist vom Warten schon ganz blass.', '„Fertig!“, ruft es. Dann, erschrocken: „Und jetzt?“'],
    ['„Wir essen erst um zwölf“, sagt jemand. Dann hört man einen Magen. Er ist anderer Meinung.', '„Wir haben gegessen!“, ruft es. „Und nachher essen wir NOCH mal. Das heißt Abendbrot. Stell dir das vor.“'],
    ['Auf einem Zettel steht: „Bin um zwölf zurück.“ Darunter, kleiner: „Das war leichtsinnig.“', 'Auf dem Zettel steht: „Bin um zwölf zurück.“ Jemand hat einen Haken dahinter gemacht. Und noch einen, weil es so schön war.'],
    ['„Psst. Die Kleine macht Mittagsschlaf“, flüstert es. „Sie ist sehr ausgeruht. Wir anderen nicht.“', '„Die Kleine ist wach“, flüstert es. „Seit gestern. Jetzt schlafen wir. Bitte sag es ihr nicht.“'],
    ['„Das Ei braucht noch fünf Minuten“, ruft es. „Weich wird das nicht mehr.“', '„Das Ei ist fertig“, sagt jemand andächtig. „Hart wie ein Türknauf. Aber fertig.“'],
    ['„Und dann war ich fast Kapitän“, sagt eine Stimme. „Du warst nie am Meer“, sagt eine andere. „Fast.“', '„Ich fahre morgen ans Meer“, sagt die Stimme. Es ist sehr still. „Dann packe ich dir ein Brot ein“, sagt die andere.'],
    ['„Warte, ich erkenne dich!“, ruft es. Eine Pause. „Nein. Ich hätte dich nur gern erkannt.“', '„Ach, DU bist es!“, ruft es. „Vom letzten Mal! Letztes Mal, das ist jetzt nämlich vorbei. Darum weiß ich es noch.“'],
    ['„Ich habe Geburtstag“, sagt ein Kind hinter der Tür. „Schon ganz lange. Ich mag keinen Kuchen mehr.“', '„Ich HATTE Geburtstag“, sagt das Kind. Man hört, wie es sich streckt. „Bis zum nächsten dauert es jetzt ewig. Herrlich.“'],
    ['„Die Kerze brennt seit dem Mittag und wird nicht kürzer“, sagt jemand. „Mir ist das unheimlich. Ich puste jeden Tag. Also, einmal.“', 'Die Kerze im Fenster ist ein Stück kürzer als vorhin. Davor sitzt jemand und strahlt sie an.'],
    ['Eine Hand reicht dir ein Glas Wasser durch die Luke, merkt, dass es leer ist, und zieht es verlegen zurück.', 'Eine Hand reicht dir ein Glas Wasser durch die Luke. Es ist voll. Die Hand zittert ein bisschen vor Stolz.'],
    ['„Falsche Tür!“, ruft es. „Welche ist die richtige?“ „Das habe ich mich auch gefragt. Jetzt wohne ich hier.“', '„Falsche Tür!“, ruft es. „Aber komm später wieder. Das geht ja jetzt.“'],
    ['„Ich übe meinen Auftritt“, sagt eine Stimme. „Ich komme herein, und alle staunen. Ich müsste dazu nur mal raus.“', 'Die Tür ist offen, das Haus leer. Von der Straße hört man jemanden rufen: „Tadaa!“'],
    ['„Nummer zweihundertdrei!“, ruft ein Kind. „Frau Tausend hat gezählt! Seitdem darf die Tür nicht mehr umziehen.“', '„Nummer zweihundertdrei!“, ruft das Kind. „Morgen will ich die zweihundertvier sein. Morgen, morgen, morgen!“'],
    ['„Einen Augenblick!“ Du wartest einen Augenblick. Er ist hier länger als woanders.', '„Keine Zeit!“, ruft es stolz. „Endlich! Überhaupt keine Zeit!“'],
    ['„Wenn du die Nacht bist: links steht die Lampe, rechts das Bett“, sagt jemand leise. „Wir haben alles so gelassen.“', () => nacht() ? 'Drinnen brennt links eine Lampe. „Siehst du“, sagt jemand leise. „Sie ist gekommen.“' : '„Sie war da“, sagt jemand leise. „Heute Abend will sie wiederkommen. Wir haben alles so gelassen.“'],
  ], WAND = ['Hier ist keine Tür. Du klopfst trotzdem. Die Wand sagt nichts, aber sie meint es freundlich.', 'Hier geht es nicht hinein. Jemand hat mit Kreide eine Tür hingemalt und eine kleine Null daneben.', 'Ein Garten, der so schmal ist, dass man ihn nur ansehen kann. Er wird sehr viel angesehen.'],
  HINTEN = ['Das ist die Rückseite. Drinnen spült jemand Geschirr und singt falsch. Von vorn klingt es bestimmt besser.', 'Die Rückwand ist warm. Auf der anderen Seite lehnt auch jemand. Ihr sagt beide nichts.', 'Hinten hat das Haus keine Tür. Vorn hat es drei. Der Stadtvogt sagt, das sei im Schnitt in Ordnung.', 'Ein Kind hat die Rückwand als Tafel benutzt: „1 + 1 = gleich“.'];
  const HAUS = [];
  {
    const k = KARTEN.tausendtor, zu = (x, y) => FEST.includes((k.z[y] || [])[x] || '#'); let n = 0, w0 = 0;
    for (const [art, x0, y, zeile] of k.deko) if (art === 'sandzeile') { let x = x0; for (const t of zeile.split(' ')) { const w = +/\d+/.exec(t)[0], da = []; for (let i = x; i < x + w; i++) if (zu(i, y) && !zu(i, y + 1)) da.push(i); if (da.length && t[0] !== 'B') { const stumm = 'MN'.includes(t[0]) || t.endsWith('-'); for (const i of da) k.taten[i + ',' + y] = 'ttKlopf'; HAUS.push({ x0: x, x1: x + w - 1, y, da, n: stumm ? -1 - w0++ : n++ }); } x += w; } }
    for (let x = 6; x < 50; x++) if (zu(x, 41) && !zu(x, 40)) k.taten[x + ',41'] = 'ttHinten';
  }
  const klopf = async () => { ton(52, 0.07, 'square', 0.05); await pause(9); ton(50, 0.07, 'square', 0.05); await pause(12); };
  const hausnummer = (h) => h.n % KLOPF.length === 12 ? 203 : h.n * 61 + 137;               // das Kind hinter Tür 203 sagt seine Nummer selbst
  Object.assign(EREIGNIS, {
    async ttKlopf(x, y) {
      const h = HAUS.find(q => q.y === y && x >= q.x0 && x <= q.x1); if (!h) return; await klopf(); if (h.n < 0) return sag(WAND[(-1 - h.n) % WAND.length]);
      const t = KLOPF[h.n % KLOPF.length][laeuft() ? 1 : 0]; await sag(typeof t === 'function' ? t() : t); if (stand('tt_tor') === 1 && !fl('tt_tor')) await sag('Am Türrahmen steht mit Kreide eine kleine „' + hausnummer(h) + '“. Diese hier ist schon gezählt.');
    },
    async ttHinten(x) { await sag(HINTEN[Math.floor(x / 5) % HINTEN.length]); },
  });

  // ---------- Dinge zum Ansehen ----------
  const zahlwort = (n) => ['null', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf'][n] || String(n), gross = (t) => t[0].toUpperCase() + t.slice(1), so_oft = (n) => zahlwort(n) + (n > 12 ? ' Mal' : 'mal');
  const DING = {}, lege = (id, felder, text) => { for (const p of felder) { DING[id + ':' + p] = text; KARTEN[id].taten[p] = 'ttDing'; } };
  const fund = (flag, texte, item, n, leer) => async () => { if (fl(flag)) return sag(leer); for (const t of texte) await sag(t); SP.flags[flag] = 1; ton(79, 0.2, 'square', 0.05); gib(item, n); await sag((n > 1 ? gross(zahlwort(n)) + ' ' : '') + ITEMS[item].name + ' eingesteckt.'); };
  const je = (vor, nach) => () => sag(laeuft() ? nach : vor);                            // ein Satz vor zwölf, ein Satz danach
  Object.assign(EREIGNIS, { async ttDing(x, y) { const d = DING[W.karte.id + ':' + x + ',' + y]; if (typeof d === 'function') return d(x, y); for (const t of [].concat(d)) await sag(t); } });
  {
    const T = (f, t) => lege('tausendtor', f.split(' '), t), S = (f, t) => lege('siebenbrunn', f.split(' '), t), reihum = (f, texte, L) => f.split(' ').forEach((p, i) => L(p, texte[i % texte.length]));
    reihum('8,13 51,16 39,22 24,24 10,31 36,32 20,38 47,37 34,11 38,13 51,31 33,40', [
      () => sag(!laeuft() ? 'Eine Laterne. Sie ist geputzt, gefüllt und hat noch nie gebrannt. Sie wäre so weit.' : nacht() ? 'Die Laterne brennt und schaut sich dabei um. So sieht das also aus, nachts.' : 'Die Laterne hat gebrannt. Am Glas ist ein bisschen Ruß. Sie trägt ihn wie einen Orden.'),
      je('An der Laterne hängt ein Schild: „Laternenanzünder gesucht. Arbeitsbeginn: abends.“ Es haben sich viele beworben. Sie warten noch.', 'Am Schild steht jetzt: „Laternenanzünder gefunden.“ Darunter: „Ausbläser gesucht. Arbeitsbeginn: morgens.“'),
      je('Motten gibt es hier keine. Eine Fliege hat sich aber schon mal angestellt.', 'Eine Motte dreht hier ihre Runden. Die Fliege vom Mittag schaut zu und ist sehr stolz auf sie.')], T);
    T('22,8', 'Die Katze liegt im einzigen Schatten der Gasse. Sie hat ihn nicht gefunden. Sie hat ihn mitgebracht.'); T('33,29', je('Eine weiße Katze putzt sich die linke Pfote. Die rechte kommt gleich dran. Das hat sie ihr versprochen.', 'Eine weiße Katze putzt sich die rechte Pfote. Es ist so weit. Die linke schaut zu.'));
    T('4,38', 'Die Katze tut, als schliefe sie. Du tust, als wärst du nicht da. Ihr macht das beide ganz gut.'); T('43,17', 'Eine Katze unter dem Gewürzstand. Sie niest. Sie bleibt. Es geht ums Prinzip.');
    T('14,19', 'Tauben gehen im Kreis. Die vorderste hat vergessen, warum. Die anderen wollen es ihr nicht sagen.'); T('41,15', je('Die Tauben gehen zu Fuß. Fliegen wäre heute zu heiß, sagt ihr Blick. Heute ist schon sehr lange.', 'Die Tauben gehen zu Fuß. Fliegen könnten sie auch morgen. Sie genießen das Wort.')); T('30,23', 'Die Tauben picken vor der großen Sanduhr nach Körnern. Es ist Sand. Das merken sie jedes Mal erst danach.');
    T('36,24', 'Eine Echse hebt abwechselnd die Füße, weil der Stein so heiß ist. Es sieht aus wie Tanzen. Sie weiß das.');
    T('29,14 30,14', je('Ein Kamel. Auf dem Halsband steht „Bald“. Es wartet auf eine Karawane.', 'Bald kaut. Die Karawane ist da. Es hatte sich das lauter vorgestellt.'));
    T('27,38 28,38', je('Ein Kamel. Auf dem Halsband steht „Nachher“. Du fragst, wann es losgeht. Es zeigt dir noch mal das Halsband.', 'Nachher schläft. Angekommen sein macht müde. Auch, wenn man nur hier stand.'));
    T('46,39 47,39', je('Ein Kamel. Auf dem Halsband steht „Demnächst“. Es schaut dich an, als hättet ihr etwas ausgemacht.', 'Demnächst schaut dich an. Dann schaut es zu Gleich hinüber. Es ist offenbar mit niemandem mehr verabredet. Es seufzt vor Glück.'));
    T('37,16', () => sag(laeuft() ? 'Eine kleine Sphinx aus Stein. Auf dem Sockel steht: „Rate.“ Darunter hat jemand geschrieben: „Nachmittag?“ Nachmittags lächelt sie ein bisschen.' : 'Eine kleine Sphinx aus Stein. Auf dem Sockel steht: „Rate.“ Sonst nichts.'));
    T('14,22 15,22 16,22', () => sag(stand('tt_salz') === 2 ? 'Auf dem Rand steht: „Ich wünsche mir Mittagessen.“ Dahinter ist ein Haken. Jemand hat die Münze wieder herausgenommen. Das ist nur gerecht.' : laeuft() ? 'Der Springbrunnen plätschert. Er tut, als hätte er das mit der Zeit gar nicht mitbekommen.' : 'Der Springbrunnen plätschert einfach weiter. Als Einziger. Er hat wohl nicht zugehört.'));
    T('5,12', 'In die Bank ist geritzt: „Ich warte hier auf dich. Falls du das liest, bist du zu früh.“'); T('7,31', 'Drei Kissen auf einer Bank. Das mittlere ist noch ganz neu. Da wollte sich keiner dazwischensetzen.');
    T('38,40', je('Die Bank steht in der prallen Sonne. Als man sie gebaut hat, stand sie im Schatten. Das war vormittags.', 'Die Bank steht im Schatten. Ganz von allein. Es sitzt niemand darauf, weil alle davorstehen und zuschauen.'));
    T('28,12', 'Ein Korb mit einem Zettel: „Vorsicht, Schlange!“ Drinnen liegt noch ein Zettel: „Bin kurz weg.“'); T('32,12', 'Ein Korb Datteln, nach Datum sortiert. Alle vom selben Tag.'); T('27,40', je('Gepäck, fertig verschnürt. Seit du hier bist, ist niemand abgereist.', 'Hier stand Gepäck. Jetzt steht da eine Postkarte: „Wir sind wirklich losgefahren! Nur bis um die Ecke. Aber LOS!“'));
    T('48,23 49,23', fund('fund_tausendtor1', ['Ein Korb, drei Krüge. Du schnippst dagegen. Der kleinste klingt anders als die anderen.', 'Innen klebt eine Glaskugel. „Für die erste Nacht, damit wir sie finden“, steht auf dem Zettel. Du findest sie.'], 'lichtsplitter', 1, 'Drei Krüge. Du schnippst dagegen. Jetzt klingen alle gleich, und alle ein bisschen erleichtert.'));
    T('4,40', fund('fund_tausendtor2', ['Hinter dem Busch ist ein Loch in der Mauer, genau eine Hand groß. Deine passt.', 'Darin liegt ein Siegel, in Stoff geknotet. „Versteckt, damit ich mich später freue“, steht dabei. Der Stoff ist sehr alt.'], 'goldsiegel', 1, 'Das Loch in der Mauer. Du hast den Stoff wieder hineingelegt. Falls sich noch jemand freuen will.'));
    reihum('34,7 24,12 41,13 45,13 39,14 16,19 15,31', [je('Die Blumen im Kübel blühen seit Mittag. Sie können nicht mehr. Aber keiner sagt Halt.', 'Zwei Blumen sind verblüht. Die anderen stecken die Köpfe zusammen und wirken beeindruckt.'), je('Ein Blumenkübel. Daneben liegt eine Gießkanne mit der Aufschrift „Erst abends“.', 'Ein Blumenkübel. Die Erde ist feucht. Jemand hat gestern Abend sehr viel nachgeholt.')], T);
    reihum('26,15 46,16 8,18 4,19 43,23 32,26 37,25 21,26 51,28 49,31 13,40 50,39 35,40 42,40', ['Eine Palme. In den gemauerten Ring haben Leute Kerne gesteckt. Sie warten auf eine Palme. Sie stehen dabei darunter.', je('In die Rinde ist geritzt: „12 Uhr, hier. Ich bringe was mit.“ Unten liegt ein sehr trockenes Brot.', 'In die Rinde ist geritzt: „12 Uhr, hier.“ Unten liegen Krümel von einem frischen Brot. Zwei Sorten Krümel.'), je('An der Palme hängt ein Schild: „Ernte: heute Nachmittag.“ Das Schild ist schon ganz verblichen.', 'An der Palme hängt ein Schild: „Ernte: heute Nachmittag.“ Das „heute“ ist dreimal unterstrichen.')], T);
    T('11,20 12,20', 'Töpfe. „Fast ganz“, steht am Stand. Das ist ehrlich und trotzdem kein gutes Schild.'); T('19,20 20,20', 'Ein Obststand. Die Preise stehen in Klammern, als wären sie nur so ein Gedanke.');
    T('10,25 11,25', async () => { if (!laeuft()) return sag('Ein Stand ohne Händler. „Komme gleich“, steht da. Der Staub darauf hat es aufgegeben.'); await sag('Spiegel in allen Größen. „Doppel & Doppel“, steht am Stand. „Bin kurz in der Glaswüste, ihn abholen.“'); await sag('In jedem Spiegel hängt dasselbe Schild. Nur seitenverkehrt und eine Spur freundlicher.'); });
    T('18,25 19,25', 'Hüte. Einer liegt extra: „Für jemanden mit größeren Sorgen.“ Du probierst ihn an. Er ist dir zu groß. Gut so.'); T('28,32 29,32', je('Sandalen. Nur linke. Die rechten kommen mit der Karawane.', 'Sandalen! Jetzt auch rechte! Davor hat sich eine Schlange gebildet. Man sieht noch die Abdrücke, alle von einem Bein.'));
    reihum('43,16 12,25 20,25 24,28 27,32 42,38', ['Etwas Rotes in einer Schale. Du riechst daran und weinst. Es ist nicht traurig. Es ist Paprika.', 'Zimt, zu einem spitzen Berg gestrichen. Oben steht eine Ameise und hat die ganze Stadt vor sich.', 'Eine Schale mit gelbem Pulver. „Safran oder Sand“, steht da. „Bei Fragen: bitte nicht.“'], T);
    T('21,18 22,18', 'Zwei Teppiche auf der Stange. Auf den Pfeilen steht „unten“. Das ist die Richtung, in die sie fliegen.'); T('44,16 45,16', 'Links steht „flugfähig“, rechts steht „landefähig“. Man muss sich entscheiden.'); T('10,39 11,39', 'Ein Teppich mit einem Brandfleck in Form eines Bügeleisens. „Muster“, steht auf dem Schild.');
    reihum('21,11 4,29 26,30 24,37 29,37 30,37', ['Drei Krüge, der Größe nach. Der kleinste hat sich nach vorn gestellt.', 'Du hältst das Ohr an den großen Krug. Drinnen rauscht es wie am Meer. Es ist nur dein Ohr. Aber schön.', 'Ein Krug mit einem Sprung. Er steht so, dass man ihn sofort sieht. Er hat aufgehört, sich zu drehen.'], T);
    T('5,30 6,30 7,30', je('Wäsche. Sie ist längst trocken. Ausgemacht war aber: abnehmen am Nachmittag.', 'Frische Wäsche. Sie tropft. Zwei Nachbarn stehen am Fenster und hören zu.')); T('4,31', je('Ein Brunnen, so tief, dass der Eimer erst am Nachmittag unten ankommt.', 'Der tiefe Brunnen. Der Eimer ist heute unten angekommen. Man hat es bis zum Markt gehört: platsch.'));
    T('47,30 48,30', je('Ein Schirm, zwei Kissen, zwei Gläser. Eins ist für jemanden, der gleich kommt.', 'Ein Schirm, zwei Kissen, zwei Gläser. Beide sind leer. Es ist jemand gekommen.')); T('50,29', 'Eine Wasserschale für Vögel. Auf einem winzigen Schild steht: „Nichtschwimmer bitte links.“');
    T('6,39 49,37', async () => { if (!laeuft()) return sag('Ein Teekessel über dem Feuer. Er ist kurz davor zu pfeifen. Er hat schon Luft geholt.'); ton(88, 0.7, 'sine', 0.05); await pause(20); await sag('Der Kessel pfeift. Irgendwo klatscht jemand. Der Kessel pfeift noch mal.'); });
    T('25,40', ['UNTEN: Flimmerebene. OBEN RECHTS: Glaswüste. MITTE: Sanduhr.', 'Darunter, kleiner: GESTERN: bitte im Schneckenhaus fragen.']); T('16,14 16,18', 'Zwischen zwei Häusern ist ein Spalt mit einem kleinen Becken. Hineingehen kann man nicht. Herausgekommen ist auch noch keiner.');
    T('14,39', 'Ein Karren mit Obst, die Deichsel zeigt nach draußen. „Gleich geht es los“, steht auf der Plane. Unter dem Rad wächst eine Blume.');
    T('14,11', je('Blumen wachsen die Wand entlang zum Nachbarn hinüber. Sie sind gleich da.', 'Die Blumen sind beim Nachbarn angekommen. Er hat ihnen ein Stück Schnur hingehängt.'));
    T('26,18 26,19 26,17 25,22', je('Ein Boot voller Datteln. Es legt gleich ab. Das andere Ufer ist vier Schritte entfernt. Alle freuen sich auf die Reise.', 'Das Dattelboot war drüben und ist wieder da. „Und, wie ist es dort?“, fragst du. „Anders“, sagt jemand im Boot.'));
    T('29,19 29,20 29,21 29,22 33,19 33,20 33,21 33,22 32,22', () => ttUhr()); T('31,22', () => ttNische());

    // Siebenbrunn
    reihum('23,6 14,11 27,12 11,19 27,21 18,24 33,24 9,28', [je('Die Laterne hat blaues Glas. Das Licht wäre also blau. Bisher ist das nur eine Vermutung.', 'Die Laterne hat blaues Glas. Das Licht ist gelb. Darüber wird im Dorf viel geredet.'), 'Am Laternenpfahl hängt eine Schwimmweste. „Nur für den Notfall“, steht daran. Sie hat noch das Preisschild.', je('Unter der Laterne ist ein Kreis gemalt: „Hier wird es abends hell.“ Ein Käfer sitzt schon darin.', 'Der Käfer sitzt immer noch in dem Kreis. Er wusste es die ganze Zeit.')], S);
    S('17,21 23,21', 'Eine Bank am Wasser. „Bitte nicht die Füße hineinhalten“, steht da. „Es ist für alle peinlich.“'); S('30,18 31,18', 'Ein Sonnenschirm am Strand. Handtücher, Eimer, Schaufel. Der Eimer ist voll Sand. Der war schon da.');
    S('34,12', 'Drei Krüge. „Leer“, „auch leer“ und „bitte nicht fragen“.'); S('33,15 34,15', 'Teppiche mit Wellenmuster. Bei Wind bekommt man davon nasse Füße. Also, das Gefühl.'); S('14,23 15,23 16,23', 'Frisch gewaschene Wäsche. Womit, fragt man hier besser nicht.');
    S('11,28', 'Ein Korb mit Muscheln. Du hältst eine ans Ohr. Es rauscht nicht. Es räuspert sich.'); S('27,15', 'Ein Karren mit Melonen. Auf jeder steht, wie sie klingt. „Dumpf.“ „Heiter.“ „Wie Onkel Isidor.“');
    S('13,15', 'Du kurbelst den Eimer hoch. Er ist voller Sand. Jemand hat einen kleinen Löffel dazugelegt.'); S('5,13 10,13', 'Die Blumen vor dem Rasthaus sind aus Stoff. Sie werden jeden Tag gegossen. Es schaut dabei keiner so genau hin.');
    S('21,10', ['OBEN: Flimmerebene. UNTEN: Dünenweg.', 'RINGSUM: „Wasser“. Ja, mit Anführungszeichen.']); S('10,25 11,25', je('Ein Kamel mit Lockenwicklern. Es hat den Termin nach Später. Es wird also dauern.', 'Ein Kamel mit frischen Locken. Es geht seit einer Stunde an jedem Wasser vorbei und schaut hinein.'));
    S('12,10', fund('fund_siebenbrunn1', ['Ein Korb: „Proviant für die Überfahrt“. Die Überfahrt dauert zu Fuß ungefähr zwanzig Schritte.', 'Ganz unten liegt ein Päckchen mit Schleife. „Für den blinden Passagier.“ Das bist dann wohl du.'], 'klartee', 3, 'Der Proviantkorb. Auf dem Boden liegt ein neuer Zettel: „Hat es geschmeckt?“'));
    // Sieben Wasser: Trugwasser macht Komplimente, das echte zeigt einen, wie man ist
    const WASSER = [[12, 7, 15, 10], [31, 7, 33, 9], [15, 14, 25, 21], [8, 16, 11, 18], [34, 16, 36, 19], [16, 25, 19, 27], [26, 27, 27, 27]], k = KARTEN.siebenbrunn;
    for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) if (k.z[y][x] === '~') { const n = WASSER.findIndex(([a, b, c, d]) => x >= a && x <= c && y >= b && y <= d); if (n >= 0 && !(x === 35 && y > 17) && [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([a, b]) => !FEST.includes((k.z[y + b] || [])[x + a] || '#'))) S(x + ',' + y, () => sbWasser(n)); }
  }
  const BILD = [
    'Im Wasser trägst du eine Krone. Sie steht dir. Du willst sie zurechtrücken und greifst in warmen Sand.', 'Im Wasser bist du einen Kopf größer und hast ein Kinn wie ein Held. Du tauchst die Hand hinein. Es staubt.',
    'Im Wasser stehen ganz viele Leute am Ufer und rufen deinen Namen. Du winkst. Deine Finger streifen die Wellen. Sand.', 'Im Wasser hast du noch nie etwas falsch gemacht. Man sieht es an den Schultern. Du schöpfst eine Handvoll. Sie rieselt.',
    'Im Wasser steht jemand neben dir und legt dir die Hand auf die Schulter. Du drehst dich um. Nur Palmen.', 'Im Wasser bist du schon zu Hause. Auf dem Tisch steht Suppe. Du greifst nach dem Löffel. Er zerrinnt.'];
  async function sbWasser(n) {
    ton(70 + n, 0.2, 'sine', 0.06); await pause(8);
    if (n === 6) {
      await sag('Ein Tümpel, kaum größer als ein Kissen. Im Wasser ist nur dein Gesicht. Staubig, müde, die Haare stehen ab.'); await sag('Kein Kompliment. Nirgends. Du hältst die Hand hinein, und sie wird nass.');
      if (!fl('sb_nass')) { SP.flags.sb_nass = 1; ton(79, 0.3, 'sine', 0.08); await pause(8); ton(86, 0.5, 'sine', 0.06); await sag(stand('sb_brunnen') === 1 ? 'Du füllst Linas Fläschchen. Es wird schwer und kühl.' : 'Du trinkst einen Schluck. Er schmeckt nach gar nichts. Es ist das Beste seit Tagen.'); } return;
    }
    await sag(BILD[n]); if (n === 4) await sag(fl('seite5') ? 'Du schaust noch einmal hin. Die Hand ist noch da. Diesmal winkst du ihr.' : 'Du schaust noch einmal hin. Länger als bei den anderen.'); SP.flags['sb_trug' + n] = 1;
  }
  const getrunken = () => [0, 1, 2, 3, 4, 5].filter(n => fl('sb_trug' + n)).length;
  async function ttUhr() {
    if (!laeuft()) await sag('Die große Sanduhr. Oben liegt der Nachmittag, unten der Vormittag. Dazwischen hängt ein einziges Korn.');
    else await sag('Die große Sanduhr läuft. ' + (nacht() ? 'Nachts rieselt sie leiser. Es ist ' + uhr() + ' und noch ein bisschen.' : 'Oben liegt noch ein Rest von heute. Es ist ' + uhr() + ' und ein paar Körner.'));
    if (stand('tt_tor') === 1 && !fl('tt_tor')) await sag('Den Hals der Uhr sieht man von hier aus nicht. Vorn am Fuß ist aber eine Nische.');      // wer sucht, soll nicht an der falschen Seite aufgeben
  }
  async function ttNische() {
    if (stand('tt_tor') === 1 && !fl('tt_tor')) {
      await sag('Eine Nische am Fuß der Sanduhr. Von ganz oben rieselt Sand herein. Du schaust hinauf, mitten in den gläsernen Hals.'); await sag(laeuft() ? 'Da oben ist es so eng, dass immer nur ein Korn durchpasst. Eins. Dann noch eins. Keins drängelt.' : 'Da oben ist es so eng, dass immer nur ein Korn durchpasst. Eins steckt gerade darin und traut sich nicht.');
      if (!(await frage('Mit Tessas Kreide einen Strich machen?'))) return; ton(90, 0.12, 'sawtooth', 0.02); await pause(10); ton(88, 0.16, 'sawtooth', 0.02); await pause(14); SP.flags.tt_tor = 1;
      await sag('Unter deinem Strich steht schon etwas, ganz klein, mit derselben Sorte Kreide.'); await sag('„Ich war hier. Du warst noch beim Zählen.“'); return klaenge([64, 71, 76, 83], 0.35, 'sine', 8);
    }
    await sag('In die Fliesen ist geritzt: „Nimm dir ruhig eine Handvoll. Es ist nur die Zeit von gestern.“'); if (fl('tt_tor')) await sag('Darüber ein Kreidestrich. Das tausendste Tor. Es ist jetzt amtlich.');
    if (laeuft() && SP.flags.tt_handvoll !== tag()) { SP.flags.tt_handvoll = tag(); await sag('Du nimmst eine Handvoll. Für einen Moment riecht es nach gestern. Gestern war gar nicht schlecht.'); }
  }

  // ---------- Leute: wo sie wann sind, was sie sagen. plan: m Morgen, t Tag, a Abend, n Nacht. Vor zwölf ist immer t ----------
  // [x, y, Blick] fester Platz, { weg: [[x, y, Blick, Wartezeit], ...] } eine Runde, nichts = zu Hause. heim: hier kommt man heraus und geht man hinein
  const immer = (p) => () => ({ m: p, t: p, a: p, n: p }), hinweis = async (flag, text, name) => { if (stand('tt_tor') !== 1 || fl('tt_tor')) return false; await rede(text, name); if (!fl(flag)) { SP.flags[flag] = 1; ton(84, 0.12, 'triangle', 0.06); } return true; };
  const LEUTE_SAND = [
    { ort: 'tausendtor', id: 'tt_ballin', heim: [20, 40], plan: immer([20, 40, 3]), async rede(f) {
      const n = SP.flags.tt_tore || 0; if (await hinweis('tt_tipp1', ['Das schmalste Tor der Stadt? Durch das geht keiner durch. Man WIRD durchgegangen. Einzeln.', 'Halten kann man da nichts. Ich habe es versucht. Es ist einem durch die Finger gerieselt.'], f.name)) return;
      if (laeuft() && !fl('tt_halbzeit')) { SP.flags.tt_halbzeit = 1; return rede(['Zwölf Uhr war HALBZEIT! Das sagt einem ja keiner! Ich stehe hier seit der ersten Minute!', 'Jetzt habe ich Handschuhe. Und eine Apfelsine. Komm ruhig noch mal rein.'], f.name); }
      if (nacht()) return rede(['Nachts steht hier der Ersatztorwart. Das bin auch ich. Aber mit Decke.'], f.name);
      if (n > 9) return rede([n + ' zu null. Weißt du, ich habe nachgedacht. Vielleicht ist ein Stadttor gar nicht dafür da, dass keiner reinkommt.', 'Sag das bloß nicht dem Trainer. Das bin auch ich.'], f.name);
      return n < 2 ? rede(['Ich bin hier der Torwart. Und du bist gerade einfach so reingegangen.', 'Eins zu null für dich. Ich war noch nicht warm.'], f.name) : rede([n + ' zu null. Du täuschst links an und gehst dann in der Mitte durch. Jedes Mal. Es ist demütigend.'], f.name); } },
    { ort: 'tausendtor', id: 'tt_tessa', heim: [19, 12], plan: () => { const r = { weg: [[24, 22, 3, 500], [18, 21, 1, 400], [19, 12, 1, 600]] }; return { m: r, t: tafel() ? [19, 12, 1] : r, a: [39, 23, 2] }; }, rede: () => stand('tt_tor') === 2 ? ['Eins. Zwei. Drei. Ich zähle noch mal von vorn. Diesmal zum Vergnügen.', 'Und wenn ich fertig bin, setze ich mich an die Sanduhr und warte. Er war ja auch pünktlich.'] : ['Neunhundertsiebenundneunzig, achtundneunzig, neunundneunzig. Und dann kommt nichts. Das ist ein scheußliches Gefühl.'] },
    { ort: 'tausendtor', id: 'tt_koernchen', heim: [29, 23], plan: immer([29, 23, 1]), rede: () => nacht() ? ['Nachts rieselt sie leiser. Das macht keiner, das ist einfach so. Hör mal.', '...', 'Schön, oder? Ich hatte es ganz vergessen.'] : laeuft() ? ['Es ist GEFALLEN! Es liegt unten bei den anderen. Ich erkenne es genau. Das dritte von links.', 'Manchmal bleibt wieder eins hängen. Ganz kurz nur. Dann räuspere ich mich.'] : ['Siehst du das Korn da oben im Hals? Es hängt seit fünf vor zwölf. Es ist dran, und alle schauen.', 'Ich rede ihm gut zu. Drängeln bringt nichts. Ich war als Kind genauso.'] },
    { ort: 'tausendtor', id: 'tt_muska', heim: [20, 18], plan: () => ({ m: [13, 25, 0], t: tafel() ? [13, 25, 1] : [13, 25, 0], a: [13, 25, 0] }), async rede(f) {
      if (tafel() && f.am) return ttEssen(f); if (await hinweis('tt_tipp2', ['Das fehlende Tor? Mein Vater hat gesagt: Es hat keine Klinke und keine Schwelle.', 'Und wenn man es auf den Kopf stellt, stimmt es genauso. Er hatte allerdings auch immer die Nase im Zimt.'], f.name)) return;
      if (laeuft()) return rede(['Nachts wird jetzt gelüftet! Morgens riecht mein Stand nach gar nichts. Ich stehe davor und kann machen, was ich will.'], f.name);
      await rede(['Riech mal. Na? Das Haus deiner Großmutter, stimmt es? Das sagen alle. Auch die ohne Großmutter.', 'Es ist Kreuzkümmel. Den Rest macht ihr selber.'], f.name);
      if (!fl('tt_prise')) { SP.flags.tt_prise = 1; await rede('Nimm eine Prise mit. Falls du unterwegs mal vergisst, wo du warst.', f.name); gib('weckwurz', 1); ton(79, 0.2, 'square', 0.05); await sag('Du bekommst eine Weckwurz. Sie riecht wirklich nach irgendeiner Küche.'); } } },
    { ort: 'tausendtor', id: 'tt_heb', heim: [48, 17], plan: () => ({ m: [45, 17, 0], t: [45, 17, 0], a: [45, 17, 0] }), rede: () => laeuft() ? ['Heute Nacht ist einer HOCHgeflogen! Wind! Den gab es vorher nicht! Er ist über die Mauer, einfach weg.', 'Ich habe ihm nachgewinkt wie ein Vater. Er war noch nicht mal bezahlt.'] : ['Fliegende Teppiche! Garantiert! Jeder einzelne ist schon geflogen. Vom Balkon.', 'Hoch? Nein. Hoch kostet extra. Das hat noch keiner genommen.'] },
    { ort: 'tausendtor', id: 'tt_stoppel', heim: [30, 31], plan: () => ({ m: [32, 32, 0], t: [32, 32, 0], a: laeuft() ? [32, 32, 0] : null }), async rede(f) {
      if (await hinweis('tt_tipp3', ['Das letzte Tor? Beim Rasieren hört man viel. Einer hat gesagt: Da muss alles einmal durch. Sogar der Nachmittag.', laeuft() ? 'Bis neulich hat es geklemmt, hat er gesagt. Dann musste ich an die Oberlippe.' : 'Aber seit dem Mittag klemmt es, hat er gesagt. Dann musste ich an die Oberlippe.'], f.name)) return;
      await rede(laeuft() ? ['Sie WACHSEN! Alle! Gleichzeitig! Ich habe eine Warteliste. Darauf stehen neun Herren, zwei Damen und ein Kamel.', 'Und ein Boot habe ich mir gekauft. Ein sehr kleines. Es passt genau ins Waschbecken. Man muss ja irgendwo anfangen.'] : ['Rasieren? Gern. Es wächst nur nichts nach. Ich habe jeden in der Stadt EINMAL rasiert. Das war ein guter Vormittag.', 'Seitdem schärfe ich. Das Messer ist inzwischen so dünn, dass ich es manchmal nicht finde.'], f.name); } },
    { ort: 'tausendtor', id: 'tt_sonnhild', heim: [11, 12], plan: () => laeuft() ? { m: [15, 12, 3], t: [15, 12, 3], a: [10, 13, 0], n: [10, 13, 0] } : { t: [15, 12, 3] }, rede: () => nacht() ? ['Nachts gehört der Schatten allen. Darum streiten wir jetzt um den Mond. Er steht eindeutig auf meiner Seite.'] : laeuft() ? ['Mittags liegt der Schatten bei ihm, nachmittags bei mir. Abends haben wir beide so viel, dass wir welchen verschenken.', 'Ich weiß gar nicht mehr, worüber ich mich aufregen soll. Er hilft mir beim Suchen.'] : ['Dieser Schatten kommt von MEINEM Haus. Er liegt nur bei ihm. Seit immer. Und er bedankt sich nicht mal.'] },
    { ort: 'tausendtor', id: 'tt_schattmann', heim: [18, 12], plan: () => laeuft() ? { m: [17, 12, 2], t: [17, 12, 2], a: [11, 13, 0], n: [11, 13, 0] } : { t: [17, 12, 2] }, rede: () => nacht() ? ['Der Mond steht genau zwischen uns. Das sage ich ihr aber nicht. Sonst wäre ja nichts mehr offen.'] : laeuft() ? ['Ich habe gestern bei ihr geklingelt und gesagt, sie soll ihren Schatten wegräumen. Einfach so. Aus Gewohnheit.', 'Sie hat Kuchen geholt.'] : ['Ein Schatten gehört dem, auf den er fällt. Er fällt auf mich. Ich habe ihn nicht darum gebeten. Aber ich bin höflich.'] },
    { ort: 'tausendtor', id: 'tt_radolf', heim: [30, 31], zug: true, plan: () => { const r = { weg: [[23, 31, 0, 0], [23, 39, 0, 90], [31, 39, 1, 0], [31, 31, 2, 160]] }; return { m: r, t: tafel() ? [31, 39, 1] : r, a: r }; }, rede: () => tafel() ? ['Links macht Mittag. Das hat er noch nie gemacht. Er steht da und kaut, als wäre es seine Idee gewesen.', 'Ich warte hier mit ihm. Einer muss ja aufpassen, dass er wieder aufhört.'] : laeuft() ? ['Links kann jetzt auch geradeaus! Gestern ist er einfach weitergelaufen. Bis zum Tor. Er hat sich selbst erschreckt.', 'Heute fahren wir wieder im Kreis. Man soll es nicht übertreiben.'] : ['Der Esel heißt Links. Auf etwas anderes hört er nicht. Rechtsherum kann er auch nicht.', 'Darum fahren wir im Kreis. Im Kreis ist man immer gleich da. Und nie zu spät.'] },
    { ort: 'tausendtor', id: 'tt_ignaz', heim: [13, 19], plan: () => ({ m: [11, 22, 0], t: tafel() ? [16, 25, 1] : [11, 22, 0], a: [11, 22, 0] }), async rede(f) {
      if (tafel() && f.am) return ttEssen(f); if (laeuft()) return rede(['Gestern Abend kam Wasser aus ihm heraus! Vor Rührung, sagen die Leute. Ich sage: Das war die Leitung.', 'Umarmt habe ich ihn trotzdem.'], f.name);
      for (const t of [74, 77, 76, 73, 74, 69]) { ton(t, 0.22, 'triangle', 0.06); await pause(9); } await sag('Aus dem Korb hebt sich etwas Grünes, wiegt den Kopf und tropft.');
      await rede(['Keine Angst. Das ist ein Gartenschlauch. Die Schlange ist gegangen, als der Mittag nicht mehr aufhörte.', 'Ich spiele trotzdem für ihn. Er hat sich schon zweimal von selbst bewegt.'], f.name); } },
    { ort: 'tausendtor', id: 'tt_nuri', heim: [38, 32], plan: () => ({ m: laeuft() ? null : [37, 26, 1], t: [37, 26, 1], a: laeuft() ? null : [37, 26, 1] }), rede: () => laeuft() ? ['Ich KOMME! Eins, zwei, drei, vier, Eckstein! Ich habe sie sofort gefunden. Sie saßen alle beim Essen.', 'Morgen darf ich mich verstecken. Ich habe schon eine Idee. Du bist die Idee. Bleib so stehen.'] : ['Achtundachtzigtausendvierhundertzwölf. Achtundachtzigtausendvierhundertdreizehn. Nicht stören! Wir spielen Verstecken.', 'Ich zähle bis zwölf Uhr. Ganz am Anfang habe ich sie noch kichern gehört.'] },
    { ort: 'tausendtor', id: 'tt_dalia', heim: [17, 40], ochs: 1, plan: () => ({ m: [8, 38, 3], t: [8, 38, 3], a: [8, 38, 3] }), rede: () => ttOchsrede('Dalia') },
    { ort: 'tausendtor', id: 'tt_bela', heim: [18, 40], ochs: 1, plan: () => ({ m: [12, 38, 3], t: [12, 38, 3], a: [12, 38, 3] }), rede: () => ttOchsrede('Bela') },
    { ort: 'tausendtor', id: 'tt_gleich', heim: [42, 39], plan: () => !laeuft() ? {} : { m: [44, 39, 0], t: tafel() ? [15, 23, 0] : [44, 39, 0], a: [44, 39, 2], n: [44, 39, 0] }, async rede(f) {
      if (tafel() && f.am) return ttEssen(f); if (stand('tt_salz') === 2) return rede(['Pünktlich, hat sie gesagt. ICH. Ich habe es mir auf den Arm geschrieben, damit ich es beim Einschlafen lesen kann.', 'Heute früh hat mich einer gefragt, wann es weitergeht. Ich habe gesagt: Gleich. Da hat er sich hingesetzt. Er kennt mich.'], f.name);
      await rede(nacht() ? ['Früher haben wir gezählt, wie viele Sterne es bis Tausendtor sind. Keiner. Es war ja nie Nacht.', 'Jetzt sind es sehr viele. Und wir sind schon da. Ich komme mir reich vor.'] : ['Wir sind da. Ich sage das manchmal laut, wenn keiner zuhört. Wir sind da.', 'Abends schaue ich zu, wie andere ankommen. Ich rufe ihnen zu: Gleich habt ihr es geschafft! Und dann STIMMT das.'], f.name); } },
    { ort: 'tausendtor', id: 'tt_kochpott', heim: [9, 24], plan: () => tafel() ? { t: [14, 23, 0] } : {}, rede: (f) => tafel() && f.am ? ttEssen(f) : ['Setz dich. Der Topf ist noch warm. Der Topf ist IMMER noch warm.'] },
    { ort: 'siebenbrunn', id: 'sb_ohnesorg', heim: [16, 22], plan: immer([16, 21, 1]), rede: () => nacht() ? ['Nachts spiegeln sich die Sterne darin. Frag mich nicht, worin.'] : stand('sb_brunnen') === 2 ? ['Trocken? Die See ist TROCKEN?', 'Sag es keinem, aber das ist doch gerade das Gute. Ich kann nicht schwimmen.'] : ['Drei Tage auf See. Keine Welle, kein Wind, nirgends Land in Sicht. Nur dieses Dorf.', 'Mein Schiff liegt da draußen. Ich gehe jeden Morgen zu Fuß hinüber. Man muss dem Meer eben vertrauen.'] },
    { ort: 'siebenbrunn', id: 'sb_lulu', heim: [18, 9], plan: () => ({ m: [28, 9, 3], t: [28, 9, 3], a: [28, 9, 3] }), rede: () => stand('sb_brunnen') === 2 ? ['Ich war in Gundula! Bis zum Knie! Es ist viel NASSER, als alle gesagt haben!', 'Jetzt muss ich alles noch mal lernen. Den Hund kann ich aber schon.'] : ['Ich kann schon schwimmen! Brust, Rücken und Hund! Nur im Wasser noch nicht.', 'Schau, ich tauche! ... Hast du gesehen? Ich war GANZ unten.'] },
    { ort: 'siebenbrunn', id: 'sb_lau', heim: [28, 24], plan: () => laeuft() ? { m: [28, 22, 0], t: [29, 18, 0], a: [32, 24, 3] } : { t: [29, 18, 0] }, rede: () => laeuft() ? ['Er ist WEITERGEGANGEN. Ohne ein Wort. Mein Schatten! Ich bin natürlich hinterher. Man lässt so etwas ja nicht allein.', 'Abends wird er so lang, dass ich mich ausstrecken kann. Das hätte er mir auch früher sagen können.'] : ['Das hier ist mein Schatten. Den habe ich mir ausgesucht. Er liegt, ich sitze. Wir stören einander nicht.', 'Andere reisen, um etwas zu erleben. Ich sage immer: Und dann? Dann sitzt man auch.'] },
  ];
  const WER = {}; for (const P of LEUTE_SAND) WER[P.id] = P;
  EREIGNIS.ttRede = async function (f) { const P = WER[f.id]; if (!P) return rede(f.text, f.name); const t = await P.rede(f); if (Array.isArray(t)) await rede(t, f.name); };
  const ttOchsrede = (n) => { const w = SP.flags.tt_ochs || 0; return laeuft() && n === 'Bela' ? ['Früher haben wir das gespielt, damit etwas passiert. Jetzt passiert dauernd was. Wir spielen es trotzdem.'] : n === 'Dalia' ? (w ? ['Schon ' + so_oft(w) + ' haben wir dich erwischt! Du bist der beste Ochse, den wir je hatten.'] : ['Nicht hersehen! Wir gehen nur, wenn du wegguckst. Dreh dich um. Trau dich.']) : ['Ich stehe. Siehst du doch. Ich habe mich überhaupt nicht bewegt. Das war der Boden.']; };
  async function ttEssen(f) {
    if (SP.flags.tt_gegessen === tag()) return rede({ tt_gleich: ['Neben mir ist noch frei. Neben mir war noch nie frei. Da saß sonst immer ein Kamel.'], tt_kochpott: ['Noch einen Löffel? Du isst zu wenig. Das sage ich allen. Es stimmt nie, aber es ist wahr.'], tt_muska: ['Kreuzkümmel! Diesmal IST es das Haus meiner Großmutter.'], tt_ignaz: ['Der Schlauch isst mit. Er nimmt nur Brühe.'] }[f.id], f.name);
    SP.flags.tt_gegessen = tag(); await rede({ tt_gleich: 'Setz dich! Wir fangen GLEICH an. Nein. Wir haben schon angefangen. Oh, ist das schön.', tt_kochpott: 'Da bist du ja. Hinsetzen. Löffel. Nicht reden, essen. Doch, reden auch.', tt_muska: 'Rutsch rein, es ist Platz. Es ist immer noch Platz. Darum geht es ja.', tt_ignaz: 'Komm, hier ist noch eine Schale. Vorsicht, der Schlauch liegt quer.' }[f.id], f.name);
    for (const t of [60, 64, 67, 72]) { ton(t, 0.3, 'triangle', 0.06); await pause(7); } heileTeam(); await sag('Du bekommst eine Schale. Sie schmeckt nach Salz, nach Sonne und nach zwanzig Leuten, die gleichzeitig reden.'); await sag('Dein Team ist satt und wieder munter. Es fehlt nichts. Und niemand.');
  }

  // ---------- Aufgaben ----------
  const VERA = () => !!KARTEN.halle_fund && (KARTEN.halle_fund.figuren || []).some(f => f.id === 'vera');       // Vera Gessen hat noch nicht in jeder Fassung ihre Halle
  const probiert = () => ['tt_severin', 'tt_tonio', 'tt_koernchen'].filter(n => fl('tt_schale_' + n));
  AUFGABEN.push(
    { id: 'tt_tor', name: 'Das tausendste Tor', geber: ['tausendtor', 'tt_tessa'], ab: () => true, ort: () => 'tausendtor', fertig: () => !!SP && fl('tt_tor'),
      start: ['Halt, stehen bleiben! Nein. Du bist kein Tor. Entschuldige, das ist der Beruf.', 'Tausendtor hat tausend Tore, das steht am Tor. Ich zähle nach und komme auf neunhundertneunundneunzig. Immer.', 'Und ausgerechnet am letzten wollte mich jemand abholen. Hier, die Kreide. Wenn du es findest: Strich dran.'],
      text: () => fl('tt_tor') ? 'Das tausendste Tor hat jetzt einen Strich. Und eine Nachricht. Tessa Tausend will bestimmt beides hören.' : 'Finde das Tor, das keiner gezählt hat, und mach mit der Kreide einen Strich daran. ' + ([fl('tt_tipp1') && 'Man wird hindurchgegangen, einzeln.', fl('tt_tipp2') && 'Keine Klinke, keine Schwelle, auf dem Kopf genauso richtig.', fl('tt_tipp3') && 'Alles muss da durch, sogar der Nachmittag.'].filter(Boolean).join(' ') || 'Der Torwart, die Gewürzhändlerin und der Barbier haben davon gehört.'),
      ende: ['Der Hals der SANDUHR? Da muss alles durch, jeder Tag, Korn für Korn. Und ich suche an den Häusern.', 'Stand etwas dabei? „Ich war hier. Du warst noch beim Zählen.“', '...', 'Dann war er pünktlich. Zu spät war ich.', 'Tausend. Sag das mal laut. Klingt doch gleich nach einer ganzen Stadt.'], geld: 1800, lohn: [['goldsiegel', 1], ['lichtsplitter', 1]] },
    { id: 'tt_suppe', name: 'Es fehlt noch etwas', geber: ['tt_haus_b', 'tt_karla'], ab: () => true, ort: () => 'tausendtor', fertig: () => !!SP && probiert().length === 3,
      get start() { return [...(laeuft() ? ['Zwölf Uhr war da, und ich war nicht fertig! Es fehlt noch etwas. Ich komme bloß nicht darauf, was.', 'Ich habe einen ganzen Mittag lang probiert. Einen von den langen. Ich schmecke nur noch Löffel.'] : ['Das Essen für die ganze Stadt ist gleich fertig. Es fehlt nur noch etwas. Ich komme bloß nicht darauf, was.', 'Ich habe so oft probiert, dass ich nichts mehr schmecke. Das sind viele Löffel, wenn man nie fertig wird.']), 'Bring drei Leuten eine Schale. Dem Stadtvogt, dem Töpfer und Frau Körnchen an der Sanduhr. Und merk dir, was sie sagen.']; },
      text: () => { const n = probiert(); return n.length === 3 ? 'Alle drei haben probiert. Erzähl Karla Rührig, was sie gesagt haben.' : 'Bring Schalen mit Suppe zu ' + [!n.includes('tt_severin') && 'Stadtvogt Schloss (Hofhaus unten links)', !n.includes('tt_tonio') && 'Töpfer Bruch (Haus mit dem Ofen)', !n.includes('tt_koernchen') && 'Frau Körnchen (an der Sanduhr)'].filter(Boolean).join(', ') + '.'; },
      get ende() { return ['Der Vogt schaut zur Tür. Der Töpfer legt zwei Löffel hin. Und Frau Körnchen redet von früher.', 'Dann fehlt da gar nichts. Dann fehlt da WER.', SP && fl('fs_fertig') ? 'Zwölf ist es ja jetzt jeden Tag einmal. Ich trage den Topf nach draußen. Für alle. Mir fehlt nur noch Salz für so viele.' : 'Ich rühre weiter. Und wenn es zwölf ist, trage ich den Topf nach draußen. Für alle. Sag das der Uhr.']; }, geld: 1500, lohn: [['kraeutersud', 3], ['klartee', 1]] },
    { id: 'tt_salz', name: 'Salz für zwölf Uhr', geber: ['tausendtor', 'tt_gleich'], an: ['tt_haus_b', 'tt_karla'], ab: () => fl('fs_fertig') && SP.flags.q_tt_suppe === 2, ort: () => 'tt_haus_b', fertig: () => true,
      start: ['Weißt du, was wir die ganze Zeit getragen haben? Salz. Für eine Köchin, die auf uns wartet. Für das Mittagessen.', 'Jetzt bin ich da und traue mich nicht hin. Was sagt man denn? „Entschuldigung, es hat etwas gedauert“?', 'Bring du es ihr. Sag, wir waren gleich da. Die ganze Zeit.'],
      text: 'Bring das Salz der Karawane zu Karla Rührig. Sie wohnt in Tausendtor links, unter der weißen Kuppel.',
      ende: ['Das Salz! Das hatte ich für zwölf bestellt.', 'Nein, hör auf, dich zu entschuldigen. Es ist ja erst ein paarmal zwölf gewesen, seitdem. Dann ist er PÜNKTLICH.', 'Sag ihm das. Genau so. Und dass um zwölf auf dem Platz gegessen wird. Jeden Tag. Den Löffel bringt er selber mit.'], geld: 2200, lohn: [['goldsiegel', 1], ['starksud', 2]] },
    { id: 'tt_bild', name: 'Bezahlt, Abholung gleich', geber: ['tt_haus_o', 'tt_raimund'], get an() { return VERA() ? ['halle_fund', 'vera'] : ['fundhafen', 'g:fundhafenε']; }, ab: () => true, ort: () => 'fundhafen', fertig: () => true,
      get start() { return VERA() ? ['Ich male Leute so, wie sie beinah geworden wären. Das hier ist Vera Gessen aus Fundhafen. Beinah hätte sie nie etwas vergessen.', 'Sie hat es bestellt, bezahlt und dann vergessen. „Abholung gleich“, steht auf dem Zettel.', 'Bringst du es ihr? Ich wäre beinah selbst gegangen. Mehrmals.'] : ['Ich male Leute so, wie sie beinah geworden wären. Das hier ist Muschel aus Fundhafen. Beinah wäre sie zur See gefahren.', 'Sie hat es bestellt und bezahlt. „Abholung gleich“, steht auf dem Zettel. Das war vor dem Mittag.', 'Bringst du es ihr? Ich wäre beinah selbst gegangen. Mehrmals.']; },
      text: () => VERA() ? 'Bring das Bild nach Fundhafen, zu Vera Gessen in die Halle der Dinge, die zurückwollen.' : 'Bring das Bild nach Fundhafen, zu Strandgutsammlerin Muschel.',
      get ende() { return VERA() ? ['Für mich? Das bin ja ich. Nur mit so einem Blick, als wüsste ich alles noch.', 'Die Arme. Die weiß ja wirklich ALLES noch.', 'Ich hänge sie auf. Dann frage ich mich jeden Morgen, wer das ist, und freue mich über den Besuch.'] : ['Das bin ich? Auf einem Schiff? Mit SO einem Hut?', 'Beinah wäre ich mitgefahren. Ich stand schon am Steg. Aber dann wurde gerade so viel angespült.', 'Ich hänge sie ans Fenster. Dann hat wenigstens eine von uns das Meer im Rücken.']; }, geld: 1800, lohn: [['flutperle', 1], ['silbersiegel', 2]] },
    { id: 'sb_brunnen', name: 'Sechs sind schüchtern', geber: ['sb_haus_b', 'sb_lina'], ab: () => true, ort: () => 'siebenbrunn', fertig: () => !!SP && fl('sb_nass'),
      start: ['Sieben Brunnen, und ich kenne alle beim Vornamen. Adelheid, Berthold, Cäcilie, Detlef, Eulalie, Fridolin und die kleine Gundula.', 'Sechs davon sind ein bisschen schüchtern. Sie werden nicht nass, solange jemand hinfasst.', 'Welcher der siebte ist, habe ich nie nachgesehen. Wenn es nun keiner wäre?', 'Schaust du draußen nach? Hier ist ein Fläschchen, für den Beweis. Ich halte so lange den Eimer.'],
      text: () => fl('sb_nass') ? 'Ein Wasser in Siebenbrunn ist wirklich nass: das allerkleinste. Lina Pütz im Quellhaus sollte sich dafür setzen.' : 'Eins der sieben Wasser in Siebenbrunn ist echt. ' + (fl('sb_tipp') ? 'Falsches Wasser macht Komplimente, sagt Oma Schluck. Echtes zeigt dich so, wie du bist.' : 'Oma Schluck in der hellen Jurte hat ihr Leben lang Wasser getrunken. Sie müsste es wissen.') + (getrunken() ? ' Falsche gefunden: ' + getrunken() + '.' : ''),
      ende: ['GUNDULA? Die KLEINE? Zu der habe ich immer gesagt: Das wird schon noch.', 'Und die anderen sechs, sagst du... Weißt du was? Die grüßen wir weiter. Die geben sich solche Mühe.', 'Hier. Das hat mir mal jemand für die Reinigung gegeben. Ich musste nie etwas reinigen.'], geld: 1200, lohn: [['flutperle', 1], ['heiltee', 3]] },
  );
  // Leute, die während einer Aufgabe zuerst etwas anderes zu sagen haben. Sonst reden sie, wie es ihr Raum will
  const schale = (id, texte) => ({ wenn: () => stand('tt_suppe') === 1 && !fl('tt_schale_' + id), zeichen: '!', async tu(f) { await sag('Du reichst die Schale hinüber. Es wird geschlürft. Dann wird nachgedacht.'); await rede(typeof texte === 'function' ? texte() : texte, f.name); SP.flags['tt_schale_' + id] = 1; ton(84, 0.14, 'triangle', 0.06); const n = probiert().length; await sag(n === 3 ? 'Das waren alle drei. Karla wartet bestimmt schon. Sie wartet ja immer.' : 'Probiert haben: ' + n + ' von 3.'); } });
  const danach = (q, id, texte) => ({ wenn: () => stand(q) === 2 && !fl('tt_da_' + id), async tu(f) { SP.flags['tt_da_' + id] = 1; await rede(texte, f.name); } });
  const VORREDE = {
    tt_severin: [schale('tt_severin', ['Pfeffer ist drin, Salz ist drin. Ich habe für jedes Gewürz einen Schlüssel, und alle passen.', 'Trotzdem habe ich beim Essen dreimal zur Tür geschaut. Bitte notieren Sie das.']), danach('tt_tor', 'severin', ['Das tausendste Tor ist gefunden? Dann ist DAS der Schlüssel, der nirgends passt.', 'Er ist aus Glas und winzig. Ich dachte immer, er sei nur sehr weit weg.'])],
    tt_tonio: [schale('tt_tonio', ['Sehr gut. Um das Loch in der Mitte herum ist alles richtig. Damit kenne ich mich aus.', 'Ich habe aus Versehen zwei Löffel hingelegt. Das passiert mir sonst nie. Ich esse ja allein.'])],
    tt_koernchen: [schale('tt_koernchen', () => ['Früher haben wir alle zusammen gegessen, um zwölf, auf dem Platz. ' + (laeuft() ? 'Zwölf ist es ja jetzt wieder. Nur alle fehlen noch.' : 'Seit es nur noch FAST zwölf ist, isst jeder für sich. Im Stehen.'), laeuft() ? 'Schmeckt gut. Schmeckt ein bisschen nach früher.' : 'Schmeckt gut. Schmeckt ein bisschen nach später.'])],
    tt_raimund: [danach('tt_bild', 'raimund', ['Aufgehängt hat sie es? Dann ist es fertig. Vorher war es nur bezahlt.'])],
    sb_oma: [{ wenn: () => stand('sb_brunnen') === 1 && !fl('sb_nass') && !fl('sb_tipp'), zeichen: '!', async tu(f) { await rede(['Falsches Wasser macht dir Komplimente. Es gibt sich große Mühe, es hat ja sonst nichts.', 'Echtes zeigt dich so, wie du bist. Aus so einem habe ich immer am liebsten getrunken.'], f.name); SP.flags.sb_tipp = 1; ton(84, 0.12, 'triangle', 0.06); } }],
    // Wer nach dem Salz bei Karla vorbeischaut, kann bis zum Essen bleiben
    tt_karla: [{ wenn: () => stand('tt_salz') === 2 && laeuft() && !tafel(), async tu(f) {
      await (f.fn && f.fn !== 'aufgabe' && EREIGNIS[f.fn] ? EREIGNIS[f.fn](f) : rede(f.text, f.name)); if (!(await frage('Bis zwölf Uhr hierbleiben und umrühren?'))) return; for (let i = 0; i <= 12; i++) { W.fade = i; await pause(2); }
      const t = zeitT(); SP.zeit = Math.floor(SP.zeit / 2400) * 2400 + (t >= 500 ? 2400 : 0) + 500; W.fade = 12; await pause(20); await sag('Du rührst. Du rührst weiter. Karla sagt „Nicht so“ und dann „Genau so“, bei derselben Bewegung.'); await sag('Dann schlägt es zwölf. Karla schnappt sich den Topf und ist zur Tür hinaus.'); W.fig = W.fig.filter(q => q !== f); } }],
  };
  const vorrede = (f) => (VORREDE[f.id] || []).find(R => R.wenn());
  { const alt = ansprechen; ansprechen = function () {
    const s = W.s; let x = s.x + DX[s.dir], y = s.y + DY[s.dir]; if (kachel(x, y) === 'c') { x += DX[s.dir]; y += DY[s.dir]; } const f = figurBei(x, y), R = f && vorrede(f);
    if (R) { f.dir = [1, 0, 3, 2][s.dir]; return void ereignis(() => R.tu(f)); } if (f && f.id === 'tt_morgana') { f.dir = [1, 0, 3, 2][s.dir]; return void ereignis(() => ttMorgana(f)); } alt();
  }; }
  { const alt = zeichenVon; zeichenVon = function (f) { const R = vorrede(f); return R && R.zeichen ? R.zeichen : alt(f); }; }

  // ---------- Alte Bekannte haben davon gehört. Der Satz kommt zu ihren eigenen dazu ----------
  const GRUSS = [
    ['flimmerebene', 'Schattenverleiherin Kühl', () => warIn('tausendtor'), 'Meine Schwester Emine näht in Tausendtor Schatten nach Maß. Ich verleihe sie nur. Über Geld reden wir nicht. Über Nähte auch nicht.'],
    ['treibsand', 'Rettungsschwimmer Boje', () => warIn('tt_bad'), 'Du warst bei Perla im Bad? Meine Schwester rettet Leute, die gar nicht im Wasser sind. Ich habe wenigstens Sand.'],
    ['fundhafen', 'Alter Seebär Tang', () => warIn('siebenbrunn'), 'Ohnesorg aus Siebenbrunn? Dem habe ich das Segeln beigebracht. Schwimmen wollte er nicht lernen. „Wozu?“, hat er gesagt.'],
    ['fundhafen', 'Strandgutsammlerin Muschel', () => stand('tt_bild') === 2 && !VERA(), 'Das Bild hängt am Fenster. Die Frau darauf schaut hinaus, ich schaue hinein. Wir winken uns jetzt morgens zu.'],
  ];
  function gruss(id) { for (const [o, wer, ab, t] of GRUSS) { if (o !== id || !ab()) continue; const f = W.fig.find(q => q.name === wer || (q.kampf && q.kampf.name === wer)); if (!f) continue; if (f.kampf) { if (fl('k_' + f.id) && ![].concat(f.kampf.nach).includes(t)) f.kampf = Object.assign({}, f.kampf, { nach: [].concat(f.kampf.nach, t) }); } else if (Array.isArray(f.text) && !f.text.includes(t)) f.text = f.text.concat(t); } }

  // ---------- Leben auf der Straße: wer da ist, wohin er geht ----------
  const BODEN = '.=:*B', N4 = [[0, 1], [0, -1], [-1, 0], [1, 0]], torDa = (k, x, y) => (k.tore || []).some(t => t[0] === x && t[1] === y);
  const geht = (x, y) => BODEN.includes(kachel(x, y)) && frei(x, y) && !(x === W.s.x && y === W.s.y) && !torDa(W.karte, x, y);
  // Während des Essens steht in Reihe 24 der Tisch: niemand läuft hindurch, und wer gerade dort steht, macht einen Schritt zur Seite
  const amTisch = (x, y) => y === 24 && x > 11 && x < 18 && !!W && !!W.karte && W.karte.id === 'tausendtor' && tafel();
  { const alt = frei; frei = function (x, y) { return !amTisch(x, y) && alt(x, y); }; }
  function tischraeumen() {
    const s = W.s, p = W.partner, weg = (c) => { for (const [a, b] of [[0, 1], [0, 2], [1, 2], [-1, 2], [0, -1], [1, -1], [-1, -1]]) if (frei(c.x + a, c.y + b) && !(c !== s && c.x + a === s.x && c.y + b === s.y)) return Object.assign(c, { x: c.x + a, y: c.y + b, px: (c.x + a) * TS, py: (c.y + b) * TS, vx: c.x + a, vy: c.y + b }); };
    if (!s.geht && amTisch(s.x, s.y)) weg(s); if (p && !s.geht && amTisch(p.x, p.y)) weg(p);
  }
  const platz = (P) => { const q = P.plan(), jetzt = q[teil()]; if (jetzt) return jetzt; return istGeber(P.ort, P.id) ? q.t || q.m || q.a || q.n || null : null; };       // wer eine Aufgabe hat, ist immer zu finden
  const setze = (f, x, y, d) => Object.assign(f, { x, y, px: x * TS, py: y * TS, vx: x, vy: y, geht: 0, dir: d || 0 });
  function leute(k, sanft) {                         // beim Betreten stehen alle schon da, beim Wechsel der Tageszeit gehen sie los (sanft)
    W.sandStand = tagstand(); if (!sanft) W.fig = W.fig.filter(f => !WER[f.id]); const fern = (x, y) => Math.abs(x - W.s.x) > 9 || Math.abs(y - W.s.y) > 7;
    for (const P of LEUTE_SAND) {
      if (P.ort !== k.id) continue; const p = platz(P), vorlage = k.figuren.find(f => f.id === P.id); let f = W.fig.find(q => q.id === P.id); if (!vorlage) continue;
      if (!p) { if (!f) continue; if (fern(f.x, f.y)) { W.fig.splice(W.fig.indexOf(f), 1); continue; } f.gang = [[P.heim[0], P.heim[1], 1, 0]]; f.gi = 0; f.fort = true; f.warte = 0; f.am = 0; continue; }
      const weg = p.weg || [p], i0 = p.weg ? Math.floor(SP.zeit / 25) % weg.length : 0, frisch = !f; let [x, y, d] = frisch && sanft && !fern(...P.heim) ? P.heim : weg[i0];
      if (frisch || (sanft && fern(f.x, f.y) && fern(x, y))) {
        if ((figurBei(x, y) && figurBei(x, y) !== f) || (x === W.s.x && y === W.s.y) || (Math.abs(x - W.s.x) + Math.abs(y - W.s.y) === 1 && !sanft && torDa(k, W.s.x, W.s.y))) { const n = N4.map(([a, b]) => [x + a, y + b]).find(([a, b]) => geht(a, b)); if (n) [x, y] = n; }
        if (frisch) W.fig.push(f = Object.assign({}, vorlage, { t: 200, schritt: 0 })); setze(f, x, y, d);
        if (P.zug) { const n = N4.map(([a, b]) => [x + a, y + b]).find(([a, b]) => geht(a, b)) || [x, y]; const n2 = N4.map(([a, b]) => [n[0] + a, n[1] + b]).find(([a, b]) => geht(a, b) && !(a === x && b === y)) || n; f.zug = [n, n2].map(q => ({ x: q[0], y: q[1], px: q[0] * TS, py: q[1] * TS, dir: 3, steht: 1 })); }
      }
      Object.assign(f, { gang: weg, gi: i0, fort: false, warte: 0, hx: f.x, hy: f.y, feststeckt: 0, da: 0, am: tafel() && ['tt_gleich', 'tt_kochpott', 'tt_muska', 'tt_ignaz'].includes(f.id) ? 1 : 0 });
    }
    ruesteFiguren();
  }
  function pfad(f, zx, zy) {                         // erste Richtung des kürzesten Weges, -1: gerade kein Weg
    const k = W.karte, B = k.w, von = new Int32Array(B * k.h).fill(-1), start = f.y * B + f.x, ziel = zy * B + zx, offen = [ziel]; von[ziel] = ziel; const tor = new Set((k.tore || []).map(t => t[1] * B + t[0])), voll = new Set(W.fig.filter(q => q !== f).map(q => q.y * B + q.x)); voll.add(W.s.y * B + W.s.x); if (f.gang && !f.spielt && W.partner && SP.team.length) voll.add(W.partner.y * B + W.partner.x);
    for (let i = 0; i < offen.length; i++) { const p = offen[i], x = p % B, y = (p - x) / B; for (let d = 0; d < 4; d++) { const a = x - N4[d][0], b = y - N4[d][1], q = b * B + a; if (a < 0 || b < 0 || a >= B || b >= k.h || von[q] >= 0) continue; if (q === start) return voll.has(p) ? -1 : d; if (!BODEN.includes(k.z[b][a]) || tor.has(q) || voll.has(q) || amTisch(a, b)) continue; von[q] = p; offen.push(q); } } return -1;
  }
  const ruht = () => sperre || UI.length || LEUTE.still || K || W.wechsel, gleite = (c, v) => { for (const [a, b] of [['px', c.x], ['py', c.y]]) { const z = b * TS; if (c[a] !== z) c[a] += Math.sign(z - c[a]) * Math.min(v, Math.abs(z - c[a])); } };
  function gang() {
    const k = W.karte; if (ruht()) return; if (tafel()) tischraeumen(); if (W.sandStand !== tagstand()) { const vor = W.sandStand; leute(k, true); wechselzeit(k, vor); }
    const s = W.s, ax = s.x + DX[s.dir], ay = s.y + DY[s.dir];
    for (const f of W.fig.slice()) {
      if (!f.gang || f.geht > 0 || f.spielt) continue; if (f.zug) for (const c of f.zug) c.steht = 1; const einer = f.gang.length === 1, [zx, zy, zd, zw] = f.gang[f.gi];
      if (f.warte > 0) { f.warte--; continue; } if (ax === f.x && ay === f.y && !s.geht) { f.warte = 40; continue; }                    // wer angeschaut wird, bleibt stehen
      if (!einer && Math.abs(f.x - s.x) + Math.abs(f.y - s.y) === 1 && !(f.gruesst > bildNr)) { f.gruesst = bildNr + 420; f.warte = 110; continue; }      // und wer unterwegs jemanden trifft, hält kurz an
      if (f.fn === 'aufgabe' && !einer) { f.warte = 30; if (f.dir === 1) f.dir = 0; continue; }                                        // wer etwas will, wartet
      if (f.x === zx && f.y === zy) { if (f.fort) { W.fig.splice(W.fig.indexOf(f), 1); continue; } if (einer) { if (!f.da) { f.dir = zd; f.da = 1; } f.warte = 60; continue; } if (zw) f.dir = zd; f.warte = zw || 0; f.gi = (f.gi + 1) % f.gang.length; continue; }
      f.da = 0; const d = pfad(f, zx, zy); if (d < 0) { f.warte = 24; if (++f.feststeckt > 8 && !einer) { f.gi = (f.gi + 1) % f.gang.length; f.feststeckt = 0; } if (f.zug && Math.abs(f.x - s.x) + Math.abs(f.y - s.y) < 3 && f.feststeckt % 4 === 1) ton(46, 0.3, 'sawtooth', 0.02); continue; }
      f.feststeckt = 0; const px = f.x, py = f.y; schickeLos(f, d); if (f.zug) { const [e, c] = f.zug; Object.assign(c, { x: e.x, y: e.y, dir: e.dir, steht: 0 }); Object.assign(e, { x: px, y: py, dir: d, steht: 0 }); }
    }
    for (const f of W.fig) if (f.zug) for (const c of f.zug) gleite(c, 0.5);
  }
  { const alt = ausweichen; ausweichen = function (f, d) { if (!f.gang || !hier(W.karte)) return alt(f, d); if (f.geht) return; for (const q of d < 2 ? [2, 3, d] : [0, 1, d]) if (geht(f.x + DX[q], f.y + DY[q])) { schickeLos(f, q); f.warte = 70; f.da = 0; return; } }; }
  // Was die Stadt tut, wenn der Tag weitergeht: abends schauen alle nach links und klatschen, mittags wird gegessen
  const nacheinander = (a, b) => { kurzmeldung(a); W.folgt = b; };      // eine Zeile fasst rund 45 Zeichen, was länger ist, kommt in zwei Atemzügen
  const folgende = () => { if (W.folgt && !UI.length && !(W.meldung && W.meldung.t > 0)) { const t = W.folgt; W.folgt = ''; kurzmeldung(t); } };
  function wechselzeit(k, vor) {
    if (k.id !== 'tausendtor' || !laeuft()) return; if (tafel() && !/e$/.test(vor)) { kurzmeldung('Zwölf! Vom Platz ruft jemand: „ESSEN!“'); for (let i = 0; i < 4; i++) setTimeout(() => ton(79, 0.3, 'square', 0.03), i * 160); return; }
    if (teil() === 'a' && !/a/.test(vor)) { for (const f of W.fig) if (WER[f.id] && !f.geht) { f.dir = 2; f.warte = 260; } nacheinander('Alle schauen nach links. Die Sonne geht unter.', 'Jemand klatscht. Dann klatschen alle.'); for (let i = 0; i < 26; i++) setTimeout(() => ton(60 + (i * 7) % 11, 0.03, 'square', 0.02 + 0.012 * Math.sin(i / 26 * Math.PI)), 500 + i * 70 + (i * 37) % 50); }
  }
  // „Ochs am Berg“: zwei Kinder schleichen sich an, aber nur, solange man nicht hinsieht
  function kinder() {
    if (W.karte.id !== 'tausendtor' || ruht()) return; const s = W.s, nah = s.x > 4 && s.x < 20 && s.y > 36 && s.y < 41, rueck = [s.x - DX[s.dir], s.y - DY[s.dir]];
    for (const f of W.fig) {
      const P = WER[f.id]; if (!P || !P.ochs || f.fort) continue; if (f.geht > 0) continue; const sieht = (f.x - s.x) * DX[s.dir] + (f.y - s.y) * DY[s.dir] > 0, dicht = Math.abs(f.x - s.x) + Math.abs(f.y - s.y) === 1;
      if (!nah || f.pause > bildNr || f.dort === s.x + ',' + s.y) { if (f.spielt) { f.spielt = 0; f.warte = 0; f.da = 0; } continue; } f.spielt = 1; if (sieht) { f.starr = bildNr; continue; }
      if (dicht) { SP.flags.tt_ochs = (SP.flags.tt_ochs || 0) + 1; ton(84, 0.08, 'square', 0.04); f.pause = bildNr + 420; f.dort = s.x + ',' + s.y; f.spielt = 0; f.warte = 0; f.da = 0; kurzmeldung(f.name + ' tippt dich an: „' + ['Ochs am BERG!', 'Hab dich! Und nichts gesehen!', 'Du musst öfter gucken. Oder nie.'][SP.flags.tt_ochs % 3] + '“'); continue; }
      if (bildNr - (f.starr || 0) < 14 || Math.abs(f.x - s.x) + Math.abs(f.y - s.y) > 13) continue; const d = geht(...rueck) || (f.x === rueck[0] && f.y === rueck[1]) ? pfad(f, ...rueck) : -1; if (d >= 0) schickeLos(f, d);
    }
  }
  // Frau Morgana: Wer auf sie zugeht, vor dem flimmert sie davon. Wer stehen bleibt, zu dem kommt sie
  const MORGANA = [[45, 23], [40, 38], [35, 32], [10, 27], [28, 40]];
  function morgana() {
    if (W.karte.id !== 'tausendtor' || ruht() || fl('fund_tausendtor3')) return; const s = W.s, f = W.fig.find(q => q.id === 'tt_morgana'); if (nacht()) { if (f) W.fig.splice(W.fig.indexOf(f), 1); return; }
    if (!f) { if (--W.morganaIn > 0) return; if (W.morganaIn === undefined || isNaN(W.morganaIn)) { W.morganaIn = 200; return; } const L = MORGANA.filter(([x, y]) => { const a = Math.abs(x - s.x), b = Math.abs(y - s.y); return a < 8 && b < 6 && a + b > 5 && geht(x, y); }); if (!L.length) { W.morganaIn = 60; return; } const [x, y] = L[tag() % L.length]; W.fig.push(setze({ id: 'tt_morgana', look: 'tt_morgana', name: 'Frau Morgana', text: ['...'], t: 200, schritt: 0 }, x, y, 0)); staub(x, y, 10, ['#f4ecff', '#bfeaf0', '#ffe8c4'], 0.7); W.steht = 0; return; }
    const weit = Math.abs(f.x - s.x) + Math.abs(f.y - s.y), lebt = !!(f.geht > 0); if (s.geht > 0) { W.steht = 0; if (f.kam ? weit > 3 : weit < 5) { staub(f.x, f.y, 16, ['#f4ecff', '#bfeaf0', '#ffe8c4'], 0.9); ton(91, 0.4, 'sine', 0.03); W.fig.splice(W.fig.indexOf(f), 1); W.morganaIn = 700; if (!f.kam) kurzmeldung('Die Frau ist weg. Vielleicht warst du zu eilig.'); } return; }
    W.steht = (W.steht || 0) + 1; if (lebt || W.steht < 240) return; if (weit === 1) { f.kam = 1; f.dir = f.x < s.x ? 3 : f.x > s.x ? 2 : f.y < s.y ? 0 : 1; return; }
    const z = N4.map(([a, b]) => [s.x + a, s.y + b]).filter(([a, b]) => geht(a, b)).sort((a, b) => Math.abs(a[0] - f.x) + Math.abs(a[1] - f.y) - Math.abs(b[0] - f.x) - Math.abs(b[1] - f.y))[0], d = z ? pfad(f, ...z) : -1; if (d >= 0) { f.kam = 1; schickeLos(f, d); }
  }
  async function ttMorgana(f) {
    await rede(['Du bist stehen geblieben. Das macht sonst keiner. Alle laufen immer gleich auf mich zu.', 'Dabei bin ich ganz leicht zu finden. Man darf nur nicht suchen.'], f.name); await sag('Sie legt dir etwas Kühles in die Hand. Als du aufschaust, flimmert dort nur noch die Luft.');
    staub(f.x, f.y, 18, ['#f4ecff', '#bfeaf0', '#ffe8c4'], 0.9); W.fig = W.fig.filter(q => q !== f); SP.flags.fund_tausendtor3 = 1; gib('flutperle', 1); ton(88, 0.6, 'sine', 0.06); await sag('Eine Flutperle. Sie ist nass. Sie ist ganz und gar echt.');
  }
  // Jede Stunde dreht sich die Sanduhr. Solange die Zeit steht, hört man das auch
  function sanduhr() {
    if (ruht()) return; W.sandDa = (W.sandDa || 0) + 1; if (!laeuft()) { if (W.sandDa === 2400 && W.karte.id === 'tausendtor') kurzmeldung('Es ist immer noch fünf vor zwölf.'); return; }
    const h = Math.floor(SP.zeit / 100); if (W.sandH === undefined) W.sandH = h; if (W.karte.id !== 'tausendtor') return;
    if (!fl('tt_tickt') && W.sandDa > 100) { SP.flags.tt_tickt = 1; for (let i = 0; i < 8; i++) setTimeout(() => ton(i % 2 ? 76 : 81, 0.05, 'square', 0.03), i * 420); nacheinander('Irgendwo tickt es. Dann tickt es überall.', 'Die Stadt hat viel nachzuholen.'); return; }
    if (h === W.sandH) return; W.sandH = h; for (let i = 0; i < 3; i++) setTimeout(() => ton(72 + i * 5, 0.9, 'sine', 0.05), i * 260); if (!tafel() && !W.folgt && !(W.meldung && W.meldung.t > 60)) kurzmeldung('Die große Sanduhr dreht sich um. Es ist ' + uhr() + '.');
  }

  // ---------- Bilder: Esel, Karren, Schlauchkorb, Mittagstafel ----------
  Object.assign(EXTRA_BILD, {
    ttesel: (e) => stoff('x_ttesel' + (e && e.v || 0), () => { const v = e && e.v || 0, m = mal(44, 38, 4), F = '#a8927e', H = '#c8b49c', D = '#7a6656'; for (const [x, d] of [[10, v], [15, -v], [27, -v], [32, v]]) { m.re(x + d, 24, 4, 11, x === 15 || x === 27 ? D : F); m.re(x + d, 33, 4, 3, '#4a3a38'); } m.el(21, 20, 15, 8, F); m.el(20, 17, 12, 4, H); vieleck(m, [[30, 20], [33, 8], [39, 8], [37, 20]], F); m.el(38, 10, 5, 4.4, F); m.el(41, 12, 3, 3, '#e8dccb'); vieleck(m, [[33, 7], [31, 0], [36, 5]], F); vieleck(m, [[37, 6], [38, 0], [40, 6]], H); m.re(38, 9, 2, 2, '#2a2028'); m.re(42, 12, 1, 1, '#4a3a38'); m.re(31, 7, 2, 11, D); m.li(6, 17, 3, 26, D); m.re(2, 25, 3, 4, '#4a3a38'); vieleck(m, [[12, 12], [27, 12], [29, 22], [11, 22]], '#d85a4a'); m.re(12, 13, 16, 2, '#f0c050'); m.re(11, 19, 18, 2, '#3aa0a0'); return umriss(m.c, '#46222e'); }),
    ttkarren: (e) => stoff('x_ttkarren' + (e && e.v || 0), () => { const v = e && e.v || 0, m = mal(44, 36, 5); m.li(32, 16, 43, 13, '#8a5a3a'); m.li(32, 17, 43, 14, '#6a4028'); for (const [x, y, c, l] of [[10, 10, '#d86a4a', '#f0987a'], [18, 8, '#3aa0a0', '#7ad0c8'], [26, 10, '#e8b040', '#f8d880']]) { m.el(x, y, 5, 6, c); m.el(x - 1, y - 2, 2, 2.6, l); m.re(x - 2, y - 7, 4, 3, c); } vieleck(m, [[2, 14], [34, 14], [31, 25], [6, 25]], '#b0703e'); m.re(2, 14, 32, 2, '#e0a868'); m.re(5, 19, 27, 1, '#7a4628'); m.el(18, 27, 7, 7, '#5a3428'); m.el(18, 27, 5, 5, '#d0a070'); if (v) { m.re(17, 21, 2, 12, '#5a3428'); m.re(12, 26, 12, 2, '#5a3428'); } else { m.li(14, 23, 22, 31, '#5a3428'); m.li(22, 23, 14, 31, '#5a3428'); } m.el(18, 27, 1.6, 1.6, '#f0c050'); return umriss(m.c, '#46222e'); }),
    ttschlauch: (e) => stoff('x_ttschlauch' + (e && e.v || 0), () => { const v = e && e.v || 0, m = mal(26, 40, 6), a = [-2, 0, 2, 0][v]; for (let i = 0; i < 17; i++) { const x = 13 + Math.sin(i / 3.4 + v) * 2.4 + a * i / 16, y = 28 - i; m.el(x, y, 2.2, 1.8, i % 4 < 2 ? '#3f9a56' : '#5cc070'); } m.el(13 + a + Math.sin(5 + v) * 2, 10, 3.4, 2.6, '#e8b040'); m.re(13 + a + Math.sin(5 + v) * 2 + 2, 9, 3, 2, '#f8d880'); m.el(12, 32, 10, 6, '#a86a3a'); m.el(12, 29, 9, 3, '#5a3028'); for (let i = 0; i < 6; i++) m.re(4 + i * 3, 31 + (i % 2), 2, 5, '#d8a060'); m.re(3, 30, 19, 1, '#e8bc7c'); return umriss(m.c, '#46222e'); }),
    tttafel: () => stoff('x_tttafel', () => { const m = mal(196, 34, 7); m.re(2, 2, 192, 28, '#c84a4a'); m.re(2, 2, 192, 3, '#e87a62'); m.re(6, 6, 184, 20, '#f0d8a8'); m.re(8, 8, 180, 16, '#d8605a'); for (let i = 0; i < 22; i++) { vieleck(m, [[10 + i * 8, 16], [14 + i * 8, 10], [18 + i * 8, 16], [14 + i * 8, 22]], i % 2 ? '#3aa0a0' : '#f0b848'); } for (let i = 0; i < 32; i++) m.re(4 + i * 6, 30, 3, 3, '#f0d8a8');
      const schuessel = (x, y, r, c, i) => { m.el(x + 1, y + 2, r + 1, r * 0.6, 'rgba(70,30,40,0.35)'); m.el(x, y, r, r * 0.6, c); m.el(x, y - 1, r - 2, r * 0.42, i); }; m.el(97, 18, 17, 9, 'rgba(70,30,40,0.35)'); m.re(82, 6, 30, 11, '#4a5468'); m.el(97, 17, 15, 6, '#3a4256'); m.el(97, 6, 15, 5, '#8a96aa'); m.el(97, 6, 12, 3.6, '#e89a48'); m.el(93, 6, 3, 1.4, '#f8d070'); m.li(104, 6, 112, -3, '#d8a868');
      for (const [x, y, c, i] of [[22, 11, '#f4ecd8', '#e8a050'], [46, 20, '#4ab0b0', '#e8a050'], [66, 11, '#f0c050', '#e8a050'], [130, 11, '#4ab0b0', '#e8a050'], [150, 20, '#f4ecd8', '#e8a050'], [174, 12, '#f0987a', '#e8a050']]) schuessel(x, y, 8, c, i); for (const [x, y] of [[34, 13], [140, 18], [162, 11]]) { m.el(x, y, 6, 3.4, '#c88a48'); m.el(x - 1, y - 1, 4, 2, '#e8b870'); } return umriss(m.c, '#46222e'); }),
  });
  // Der allgemeine Weg stellt an jeden Ausgang einen kleinen Holzrahmen. Hier stehen richtige Tore, also deckt der Boden ihn wieder zu
  const AUSGANG = {}, ausgaenge = (k) => AUSGANG[k.id] || (AUSGANG[k.id] = [0, k.h - 1].flatMap(y => { const L = []; for (let x = 0; x < k.w; x++) if (k.z[y][x] !== '#') { const x0 = x; while (x + 1 < k.w && k.z[y][x + 1] !== '#') x++; L.push([x0, x, y]); } return L; }));
  const rahmenweg = (k, kx, ky, nr) => ({ y: -20000, z(X) {
    const B = k.teile.boden, b = B[B.length > 1 ? (nr >> 4) % B.length : 0], unten = k.h * 32;
    for (const [x0, x1, y] of ausgaenge(k)) { const l = x0 * 32 - 6, w = (x1 - x0 + 1) * 32 + 13, o = y ? unten - 22 : 6, h = y ? 22 : 26; X.drawImage(b, l, o, w, h, l - kx, o - ky, w, h); if (y) { X.fillStyle = bioFarbe(k, 'aussen'); X.fillRect(l - kx, unten - ky, w, 4); X.fillStyle = bioFarbe(k, 'weg'); X.fillRect(x0 * 32 - kx, unten - ky, w - 13, 8); } }
  } });
  { const alt = zeichneKarte; zeichneKarte = function (X, k, kx, ky, vw, vh, nr, bew, ...r) {
    const imSpiel = bew.length > 0; if (ORT[k.id]) { bew = bew.concat(rahmenweg(k, kx, ky, nr)); const s = W && W.karte === k && W.s, m = r[1];      // unter einem Torbogen scheint die Figur kräftiger durch
      if (m && s && ausgaenge(k).some(([a, b, y]) => s.px * 2 > a * 32 - 40 && s.px * 2 < b * 32 + 40 && (y ? s.py * 2 > (k.h - 5) * 32 : s.py * 2 < 4 * 32))) r[1] = (Y) => { for (let i = 0; i < 4; i++) m(Y); }; }
    if (k.id === 'tausendtor' && hier(k) && W && W.karte === k && imSpiel) {
      const schatten = (x, y, w) => { X.fillStyle = 'rgba(70,24,50,0.26)'; X.beginPath(); X.ellipse(x, y, w, w * 0.32, 0, 0, 7); X.fill(); };
      for (const f of W.fig) {
        if (f.zug) f.zug.forEach((c, i) => bew.unshift({ y: c.py * 2 + 1 - i, z() { const x = Math.round(c.px * 2) - kx, y = Math.round(c.py * 2) - ky; schatten(x + 16, y + 29, 17); const b = EXTRA_BILD[i ? 'ttkarren' : 'ttesel']({ v: c.steht ? 0 : (bildNr >> 3) & 1 }); X.save(); X.translate(x + 16, y + 32 - b.height); X.scale(c.dir === 2 ? -1 : 1, 1); X.drawImage(b, -b.width / 2, 0); X.restore(); } }));
        if (f.id === 'tt_ignaz' && !f.geht && !f.am) bew.unshift({ y: f.py * 2 + 2, z() { const b = EXTRA_BILD.ttschlauch({ v: (bildNr >> 4) & 3 }), x = Math.round(f.px * 2) - kx, y = Math.round(f.py * 2) - ky; schatten(x - 12, y + 30, 11); X.drawImage(b, x - 12 - b.width / 2, y + 34 - b.height); } });
      }
      if (tafel()) bew.unshift({ y: 24 * 32 - 40, z() { const b = EXTRA_BILD.tttafel(); X.drawImage(b, 12 * 32 - 2 - kx, 24 * 32 - 1 - ky); } });
    }
    return alt(X, k, kx, ky, vw, vh, nr, bew, ...r);
  }; }
  // Wo Leute stehen, darf beim Malen des Bodens keine Rolle spielen: das Bild bleibt genau wie im Entwurf
  { const alt = kartenTeile; kartenTeile = function (k) { if ((k.teile && !k.neu) || !ORT[k.id]) return alt(k); const F = k.figuren; k.figuren = []; try { return alt(k); } finally { k.figuren = F; } }; }

  // ---------- Einhängen ----------
  { const alt = betreten; betreten = function (id, k) {
    alt(id, k); gruss(id); if (id === 'tt_haus_b' && tafel() && !istGeber('tt_haus_b', 'tt_karla')) W.fig = W.fig.filter(f => f.id !== 'tt_karla');      // um zwölf ist sie mit dem Topf draußen
    if (!hier(k)) return; leute(k, false); if (id === 'tausendtor' && W.s.y > 42) SP.flags.tt_tore = (SP.flags.tt_tore || 0) + 1;
  }; }
  { const alt = weltSchritt; weltSchritt = function () { alt(); if (!W || !hier(W.karte)) return; gang(); kinder(); morgana(); sanduhr(); folgende(); }; }
  Object.assign(SANDORT, { LEUTE: LEUTE_SAND, HAUS, KLOPF, DING, VORREDE, teil, tafel, leute, probiert });
}
