'use strict';
// ===================================================================
// NACHHALL  -  Ereignisse: Stadt und Dorf des Frostkamms (Hohenfrost, Daunendorf)
// Aufbau: Boden zurücksetzen, Tageszeit, Anklopfen, Dinge zum Ansehen, Leute mit Tagesplätzen, Aufgaben und Ofenrätsel, Leben auf der Straße, Einhängen.
// Alte Regeln werden nur umhüllt, nie geändert. Alle Namen hier beginnen mit frost, FROST oder hh.
// ===================================================================

// ---------- Boden: der Kartenbau hat die Tore verbreitert, hier kommen die Felder aus dem Entwurf zurück ----------
{
  const zurueck = (id, felder, c) => { for (const [x, y] of felder) KARTEN[id].z[y][x] = c; };
  zurueck('hohenfrost', [[11, 0], [11, 1], [11, 2]], '#'); zurueck('hohenfrost', [[12, 0], [13, 0], [27, 45], [28, 45], [29, 45], [30, 45]], ':'); zurueck('daunendorf', [[19, 0], [19, 1], [12, 29], [12, 30], [12, 31]], '#');
  for (const id of ['hohenfrost', 'daunendorf']) { const k = KARTEN[id]; k.tore = k.tore.filter(t => k.z[t[1]][t[0]] !== '#'); k.taten = k.taten || {}; }
}
const FROST_ORT = { hohenfrost: 1, daunendorf: 1 }, frostHier = (k) => !!k && !!FROST_ORT[k.id] && KARTEN[k.id] === k;

// ---------- Tageszeit: vier Teile, jeder dritte Tag ist Markttag (der Tag beginnt mit dem Morgen), abends spielt nach der Aufgabe die Kapelle ----------
const frostTeil = () => { const f = (SP.zeit % 2400) / 2400; return f < 0.15 || f >= 0.95 ? 'm' : f < 0.5 ? 't' : f < 0.65 ? 'a' : 'n'; };
const frostTag = () => Math.floor((SP.zeit + 120) / 2400) + 1, frostMarkt = () => frostTag() % 3 === 0 && 'mt'.includes(frostTeil());
const frostKonzert = () => SP.flags.q_hh_glocke === 2 && (frostTeil() === 'a' || (frostTeil() === 'n' && (SP.zeit % 2400) / 2400 < 0.76));
const frostStand = () => frostTag() + frostTeil() + (frostKonzert() ? 'k' : '') + (frostMarkt() ? 'm' : '');
LIEDER.hhabend = { t: 215, n: [67, 0, 71, 74, 0, 71, 72, 0, 74, 76, 0, 72, 71, 0, 67, 0, 69, 0, 72, 76, 0, 72, 74, 0, 72, 71, 0, 69, 67, 0, 0, 0], b: [43, 50, 48, 50] };
const frostOffen = () => fl('frost_geantwortet') || fl('frost_fertig');      // danach stehen im ganzen Tal die Türen offen

// ---------- Anklopfen: jedes gemalte Haus hat seinen festen Satz (Reihenfolge wie in der Karte) ----------
const HH_KLOPF = [
  'Drinnen geht ein Schritt, dann keiner mehr. „Wir sind nicht da“, sagt jemand.',
  '„Moment! Ich ziehe nur noch die zwölfte Socke an.“ Es dauert. Du gehst lieber.',
  '„Herein!“, ruft es. Die Klinke ist festgefroren. „Dann eben morgen“, ruft es.',
  'Im Schaufenster steht: „Geschlossen, weil kalt.“ Darunter: „Im Sommer geschlossen, weil dann alles ausläuft.“',
  null,                                              // steht hinter den anderen, da kommt keiner hin
  '„Amt für Vertagtes. Bitte kommen Sie gestern wieder.“',
  'Von drinnen klopft es zurück. Du klopfst zweimal. Es klopft zweimal. Ihr kennt euch jetzt.',
  '„Nicht aufmachen!“, ruft eine Stimme. „Ich habe gerade EINEN Raum warm.“',
  'Von ganz oben ruft jemand: „Ich komme!“ Es sind viele Stufen. Sehr viele.',
  '„Zu verkaufen“, steht an der Tür. Darunter: „Nein, doch nicht. Es ist gerade so schön.“',
  'Es riecht nach Zimt. Jemand drinnen hört auf zu kauen und wartet, bis du weg bist.',
  '„Kein Besuch, kein Licht“, brummt es. „So war das ausgemacht.“',
  'Auf der Matte steht „Willkommen“. Das „Will“ ist abgetreten.',
  '„Bist du der Winter?“ „Nein.“ „Schade. Dem wollte ich mal die Meinung sagen.“',
  'Die Tür geht einen Fingerbreit auf. Eine Nase schaut heraus, wird rot und geht wieder rein.',
  '„Psst, das Eis auf der Bahn schläft“, flüstert es. Dahinter fällt jemand mit Schlittschuhen die Treppe hinunter.',
  '„Wir haben den Ofen im Rücken“, ruft es. „Wir machen nie wieder auf. Nichts für ungut.“',
  'Eine Klappe geht auf. Eine Hand legt dir einen Keks hin, zögert und nimmt die Hälfte zurück.',
  '„Ich verkaufe Eiszapfen“, sagt die Frau im Fenster. „Das Geschäft läuft. Die Ware leider auch.“',
  '„Wenn es die Nachbarin ist: Ich bin krank. Wenn nicht: Ich bin kerngesund.“',
  'Hinter der Tür wird sehr schnell aufgeräumt. Dann nichts mehr. Offenbar war es zu viel.',
  'Drinnen hustet ein Ofen. „Er hat nebenan Termin“, sagt jemand. „Um drei.“',
  'Hier ist gar keine Tür. Du klopfst trotzdem. Man will ja nicht unhöflich sein.',
  'Von drinnen hört man Kinder, die so tun, als wären sie keine.',
  '„Links ziehen!“ Du ziehst links. „Das ANDERE Links!“',
  '„Nebenan wird geheiratet“, sagt jemand durchs Schlüsselloch. „Zwei Socken. Ich bin eingeladen und habe nichts anzuziehen.“',
  '„Losung?“, fragt ein Kind. Du sagst nichts. „Falsch“, sagt das Kind zufrieden.',
  '„Nur Post!“, ruft jemand. Dann, leiser: „Ist Post da?“',
  'Keine Antwort. Durchs Fenster siehst du einen Tisch, zwei Stühle und eine Lampe.',
  '„Ich mache nicht auf, ich bade“, ruft es. Das Badehaus steht nebenan. Von dort hört man es auch plätschern.',
  null,
];
const HH_OFFEN = [
  'Die Tür steht offen. „Komm doch rein“, ruft jemand. „Oder bleib so stehen, dann zieht es schön.“',
  '„Wir üben Besuch“, sagt jemand. „Du bist Nummer vier. Nummer eins sitzt noch in der Küche.“',
  'Auf der Schwelle stehen Hausschuhe in deiner Größe. Und in allen anderen.',
  'Jemand drückt dir eine Tasse in die Hand, wartet, bis du getrunken hast, und nimmt sie wieder mit.',
  '„Tür zu!“, ruft es aus Gewohnheit. Dann: „Nein! Auf! Auf!“',
  'Zwei Nachbarn stehen im Flur und wissen nicht mehr, wer hier wohnt. Sie bleiben beide.',
  '„Suppe?“, fragt eine Stimme. Nebenan fragt eine: „Auch Suppe?“ Die ganze Straße hat Suppe.',
  'Die Klinke ist weg. Ein Kind hat sie mit in die Schule genommen, zum Zeigen.',
  '„Nicht klopfen“, sagt ein Kind. „Einfach rein. Das ist jetzt so. Ich übe auch noch.“',
  'Die Wärme kommt dir entgegen, geht an dir vorbei und schaut sich die Straße an.',
  '„Wer ist da?“ Du. „Endlich“, sagt jemand, der dich nicht kennt.',
  'Drinnen lachen zu viele Leute für so ein kleines Haus.',
  'Du klopfst an den Türrahmen. Die Tür ist gerade nebenan zu Besuch.',
];
// Vier Häuser bleiben nachts dunkel, bis jemand anklopft und fragt (Aufgabe „Vier dunkle Fenster“): Nummer in HH_KLOPF
const HH_DUNKEL = [0, 11, 23, 28], hhHell = (i) => fl('hh_licht' + i) || SP.flags.q_hh_fenster === 2;
const HH_LICHT = {                                    // so klingt es dort, wenn wieder Licht ist
  0: 'Drinnen geht ein Schritt, dann noch einer. „Wir sind da“, sagt jemand. Es klingt geübt.',
  11: '„Besuch bitte erst nach dem Aufräumen“, ruft es fröhlich. „Also im Frühling. Das Licht lasse ich schon mal an.“',
  23: '„Wir spielen jetzt Sommer“, ruft ein Kind. „Wer friert, hat verloren.“ Drinnen klappern drei Paar Zähne.',
  28: 'Keine Antwort. Durchs Fenster siehst du einen Tisch, zwei Stühle und eine Lampe, die brennt.',
};
const HH_HAEUSER = [];
{
  const k = KARTEN.hohenfrost, zu = (x, y) => FEST.includes((k.z[y] || [])[x] || '#') || k.z[y][x] === 'L';
  for (const [art, x0, y, zeile] of k.deko) {
    if (art !== 'frostzeile') continue; let x = x0;
    for (const teil of zeile.split(' ')) { const w = +/\d+/.exec(teil)[0], da = []; for (let i = x; i < x + w; i++) if (zu(i, y) && !zu(i, y + 1)) da.push(i); if (da.length && !'BZ'.includes(teil[0])) { if (HH_KLOPF[HH_HAEUSER.length]) for (const i of da) k.taten[i + ',' + y] = 'hhKlopf'; HH_HAEUSER.push({ x0: x, x1: x + w - 1, y, da }); } x += w; }
  }
}
Object.assign(EREIGNIS, {
  async hhKlopf(x, y) {
    const i = HH_HAEUSER.findIndex(h => h.y === y && x >= h.x0 && x <= h.x1); if (i < 0) return; ton(52, 0.07, 'square', 0.05); await pause(9); ton(50, 0.07, 'square', 0.05); await pause(12);
    if (HH_DUNKEL.includes(i) && SP.flags.q_hh_fenster === 1 && !hhHell(i)) return hhLichtAn(i);
    if (frostOffen()) return sag(HH_OFFEN[i % HH_OFFEN.length]);
    await sag(HH_LICHT[i] && hhHell(i) ? HH_LICHT[i] : HH_KLOPF[i]);
  },
});
async function hhLichtAn(i) {
  if (i === 0) { await sag('„Licht? Dann sieht man doch, dass wir da sind.“'); await sag('„Und dann?“, fragst du. Drinnen wird geflüstert. Ziemlich lange.'); await sag('Eine Lampe geht an. „Nur zur Probe“, sagt jemand.'); }
  if (i === 11) { await sag('„Ich mache Licht, wenn Besuch kommt. So war das ausgemacht.“ Es raschelt.'); if (await frage('„Bist du Besuch?“')) await sag('„Dann muss ich ja aufräumen“, sagt es entsetzt. Das Licht geht an. Dann geht es kurz wieder aus, und etwas fällt um.'); else await sag('„Dann warte ich noch“, sagt es. Das Licht geht an. „Aber nicht mehr im Dunkeln.“'); }
  if (i === 23) { await sag('„Wir spielen Winterschlaf“, flüstert ein Kind. „Wer Licht macht, hat verloren.“'); await sag('Stille. Dann ist überall Licht. „ICH HAB NICHT VERLOREN!“, rufen drei.'); }
  if (i === 28) { await sag('Die Tür ist nicht abgeschlossen. Auf dem Tisch steht eine Lampe, daneben liegen Streichhölzer.'); await sag('Zwei Stühle. Einer ist zurückgeschoben, als wäre gerade jemand aufgestanden. Auf ihm liegt Staub.'); await sag('An der Garderobe hängt ein kurzer roter Schal. Du weißt, wie der kratzt. Woher, weißt du nicht.'); await sag('Du machst Licht und ziehst die Tür leise zu.'); }
  SP.flags['hh_licht' + i] = 1; ton(76, 0.3, 'sine', 0.07); await pause(6); ton(81, 0.5, 'sine', 0.06); const n = HH_DUNKEL.filter(hhHell).length;
  await sag('Fenster mit Licht: ' + n + ' von 4.' + (n === 4 ? ' Das waren alle. Wilma wartet in der goldenen Laterne.' : ''));
}

// ---------- Dinge zum Ansehen ----------
const FROST_DING = {}, frostLege = (id, felder, text) => { for (const p of felder) { FROST_DING[id + ':' + p] = text; KARTEN[id].taten[p] = 'frostDing'; } };
const frostFund = (flag, texte, item, n, leer) => async () => { if (fl(flag)) return sag(leer); for (const t of texte) await sag(t); SP.flags[flag] = 1; ton(79, 0.2, 'square', 0.05); gib(item, n); await sag((n > 1 ? n + ' mal ' : '') + ITEMS[item].name + ' eingesteckt.'); };
Object.assign(EREIGNIS, { async frostDing(x, y) { const d = FROST_DING[W.karte.id + ':' + x + ',' + y]; if (typeof d === 'function') return d(x, y); for (const t of [].concat(d)) await sag(t); } });
{
  const HL = (f, t) => frostLege('hohenfrost', f, t), DL = (f, t) => frostLege('daunendorf', f, t);
  const pling = (...L) => { L.forEach((t, i) => setTimeout(() => ton(t, 0.5, 'sine', 0.06), i * 380)); };
  HL(['11,10'], async () => { if (fl('hh_gesicht')) return sag('Dein Gesicht ist noch im Laternenglas. Jemand hat ihm eine Mütze dazugemalt.'); await sag('Eine Laterne mit Schal. Das Glas ist trotzdem beschlagen.'); if (!await frage('Ein Gesicht hineinmalen?')) return; SP.flags.hh_gesicht = 1; pling(76, 79, 84); await sag('Zwei Punkte, ein Strich. Es sieht dich an, als hättest du dir mehr Mühe geben können.'); });
  HL(['15,13'], async () => { await sag('Du klopfst an den Laternenpfahl. Der Schnee oben überlegt kurz.'); ton(45, 0.16, 'triangle', 0.09); staub(W.s.x, W.s.y, 12, ['#ffffff', '#e4ecfa', '#c8d8f0'], 1); await pause(26); await sag('Jetzt liegt er auf dir.'); });
  HL(['19,13'], () => sag(nacht() ? 'Die Laterne brennt. Ein Falter dreht seine Runden und tut so, als wäre Juli.' : 'Die Laterne ist aus. Auf ihr sitzt genau ein Schneeball. Den hat jemand mit Absicht getroffen.'));
  HL(['27,13'], 'Jemand hat mit dem Finger „WARM“ in den Schnee am Laternenfuß geschrieben. Es ist nicht ganz gelogen.');
  HL(['39,13'], 'Am Pfahl sind Striche. Daneben steht: „So hoch lag er. Und so. Und so. Und da haben wir das Messen gelassen.“');
  HL(['41,7'], 'Die Laterne lehnt sich an das Haus. Das Haus lehnt zurück. Keiner von beiden hat es eilig.');
  HL(['52,10'], () => sag(nacht() ? 'Du stellst dich ins Licht. Dein Schatten ist kleiner als du und tritt von einem Fuß auf den anderen.' : 'Die Laterne ist aus. Man kann sich trotzdem darunterstellen. Es hilft ein bisschen.'));
  HL(['46,25'], 'An diesem Pfahl endet jede zweite Schlittenfahrt. Er ist dick gepolstert und wirkt trotzdem angespannt.');
  HL(['11,31'], async () => { await sag('Du tippst an das Laternenglas.'); pling(88, 0, 83); await pause(56); await sag('Pling. Weiter hinten antwortet eine andere. Etwas tiefer. Sie ist wohl älter.'); });
  HL(['36,31'], async () => { ton(90, 0.12, 'triangle', 0.07); await sag('Du brichst einen Eiszapfen von der Laterne und probierst. Er schmeckt nach Laterne.'); });
  HL(['32,31'], 'Auf dem warmen Deckel der Laterne sitzt ein Spatz und taut sich den Bauch auf. Zusehen darf man.');
  HL(['32,37'], 'Das Glas ist vom Bad beschlagen. Jemand hat ein Herz hineingewischt. Es läuft langsam nach unten davon.');
  HL(['36,41'], 'Am Pfahl hängt ein einzelner Handschuh. Du schüttelst ihn. Er schüttelt nach.');
  HL(['52,42'], () => sag(nacht() ? 'Die letzte Laterne vor dem Wald. Sie brennt etwas heller als die anderen. Nur für den Fall.' : 'Die letzte Laterne vor dem Wald. Sie ist aus, aber sie steht sehr aufrecht.'));
  HL(['43,6'], async () => { await sag('Die Katze liegt auf dem wärmsten Stein der Gasse. Sie hat ihn nicht gesucht. Er kam zu ihr.'); ton(40, 0.6, 'triangle', 0.05); await sag('Schnurr.'); });
  HL(['39,6'], async () => { await sag('Du lässt den Eimer hinunter.'); ton(38, 0.4, 'sine', 0.09); await pause(20); await sag('Er kommt voll und warm wieder hoch. Er macht den Eindruck, als wollte er noch mal.'); }); HL(['6,30'], 'Im Brunnen schwimmt ein Eimer. Drin sitzt noch ein Eimer. Man sorgt hier vor.');
  HL(['42,5'], 'Ein Holzstapel mit einem Zettel: „Vorsicht, heiß“. Zwischen den Scheiten liegt Schnee.'); HL(['20,21'], async () => { ton(47, 0.2, 'sawtooth', 0.03); await sag('Du hebst den Deckel. In der Kiste liegt ein Paar Schlittschuhe unter einer Decke. Du machst ihn leise wieder zu.'); }); HL(['3,38'], 'Kufen in allen Größen. Die größten passen unter ein Haus. Sie sind schon eingefettet.'); HL(['52,20'], 'Brennholz, nach Vornamen sortiert.');
  HL(['30,10'], 'Ein Kübel mit Tannengrün. Die Kugeln daran sind Pfeffernüsse. Zwei sind angebissen und wieder aufgehängt.');
  HL(['36,10'], 'Du zupfst am Tannengrün. Es riecht nach Wald. Ein Zweig zupft zurück.'); HL(['27,23'], 'Der Holzstapel liegt dicht am Ofen. Die oberste Reihe schwitzt schon ein bisschen und hält es für Juli.');
  HL(['34,23'], async () => { await sag('Im Tannengrün hängt eine Nuss an einem Faden. Du ziehst daran.'); pling(86, 86, 86); await pause(50); await sag('In einem Haus klingelt es. „Keiner da!“, ruft jemand.'); });
  HL(['21,13'], ['OBEN: Lawinenhang. Bitte nicht rufen.', 'UNTEN: Eisspiegel. Bitte nicht rennen. RECHTS: Bad. Bitte nicht wieder gehen.']); HL(['27,40'], ['NACH UNTEN: Eisspiegel und die übrige Welt.', 'NACH OBEN: Ofen, Markt, Orgel. Darunter hat jemand geschnitzt: „ZURÜCK: gern.“']);
  HL(['33,13'], () => sag(frostOffen() ? 'Der Eisbär aus Eis. Auf dem Sockel steht: „Er hat gewartet.“ Jemand hat ergänzt: „Und gewonnen.“' : 'Ein Eisbär aus Eis, der eine Tür aufhält. Die Tür fehlt. Auf dem Sockel steht: „Er hat gewartet.“'));
  HL(['24,26'], async () => { for (const t of [96, 98, 95]) { ton(t, 0.06, 'square', 0.03); await pause(5); } await sag('Drei Spatzen. Du bückst dich zu ihnen. Sie bücken sich auch. So bleibt ihr eine Weile.'); });
  HL(['36,13'], 'Drei Spatzen. Sie teilen sich einen Krümel. Also, einer hat ihn, und zwei besprechen das.');
  HL(['45,23'], async () => { await sag('Der Hund gibt dir die Pfote. Sie ist eiskalt.'); await sag('Er lässt sie dir, bis sie warm ist. Dann gibt er dir die andere.'); });
  HL(['5,24'], 'Eine Bank. In das Holz ist geritzt: „Hier saß ich und fror. Es war trotzdem schön.“');
  HL(['25,27'], async () => { await sag('Du setzt dich. Unter der Bank läuft ein Rohr vom Ofen.'); await pause(50); await sag('Nach einer Weile sitzen vier Leute neben dir. Keiner sagt etwas. Es ist sehr nett.'); });
  HL(['24,28'], 'Zwei Kuhlen im Schnee auf der Bank, eine breite und eine schmale. In der Mitte ist es ganz weggetaut.'); HL(['52,21'], 'Die Bank steht mit dem Rücken zur Aussicht. Davor ist nur eine Hauswand. Die Wand ist warm.'); HL(['40,34'], () => sag(fl('zeichen_frost') ? 'Eine Bank am warmen Wasser. Zwei Plätze, beide vorgewärmt.' : 'Eine Bank am warmen Wasser. Der linke Platz ist warm. Der rechte auch, aber vorwurfsvoll.'));
  HL(['31,26', '32,26'], 'Im Wagen poppen Maronen. An jeder steckt ein kleines Schild. „Ulrike“, „Herbert“, „noch unentschlossen“.');
  HL(['28,28', '29,28', '30,28'], () => sag(SP.flags.q_hh_glocke === 2 ? 'Der Springbrunnen ist mitten im Spritzen gefroren. Ganz unten tropft es jetzt. Er überlegt es sich.' : 'Der Springbrunnen ist mitten im Spritzen gefroren. Er sieht aus, als hätte er einen Satz angefangen.'));
  HL(['36,28', '37,28', '38,28'], () => { const h = Math.floor((SP.zeit % 2400) / 100); return sag('Der Turm hat keine Uhr. Er hat ein Thermometer. Es steht auf „' + ['aufstehen', 'Mütze', 'Schal dazu', 'noch ein Schal', 'geht so', 'geht so', 'fast Sommer', 'schon wieder nicht'][h % 8] + '“.'); });
  HL(['33,27', '43,28', '44,28', '45,28', '46,28', '47,28', '48,28', '49,28', '43,29', '44,30', '45,30', '46,30', '47,30', '48,30', '49,30'], ['Die Rodelbahn von Hohenfrost. Oben sitzt jemand und traut sich gleich.', '„Gleich!“, ruft er. Unten wartet schon eine Schlange. Sie ist es gewohnt.']); FROST_DING['hohenfrost:33,27'] = 'Ein Pfosten, um den sich Wimpel wickeln. Bei Wind klingt es wie Applaus.';
  HL(['40,30', '41,30', '42,30', '43,30'], 'Schlittenverleih. „Ein Schlitten: 1 Lächeln. Mit Bremse: 2.“ Es sind nur noch welche ohne Bremse da.'); HL(['39,30'], 'Der Briefkasten ist voll. Obenauf liegt eine Karte: „Lieber Briefkasten, danke, dass du immer da bist.“');
  HL(['25,30', '26,30', '27,30', '28,30', '29,30', '30,30', '31,30'], frostFund('fund_hohenfrost2', ['Eine Hecke mit roten Beeren. Ganz unten leuchtet etwas, das keine Beere ist.', 'Du steckst den Arm hinein. Etwas schiebt dir das Leuchten in die Hand und zieht sich höflich zurück.'], 'lichtsplitter', 1, 'Eine Hecke mit roten Beeren. Unten wohnt jemand. Du gehst leiser.'));
  HL(['7,13', '8,13', '9,13'], frostFund('fund_hohenfrost1', ['Ein Holzstapel, sauber wie ein Bücherregal. Ein Scheit steht einen Finger weit vor.', 'Dahinter liegt ein Beutelchen. „Für harte Zeiten“, steht darauf. „Oder für Neugierige.“'], 'goldsiegel', 1, 'Ein Holzstapel. Das Scheit steht wieder vor. Diesmal ist wirklich nur Holz dahinter.'));
  HL(['52,26'], frostFund('fund_hohenfrost3', ['Ein hohler Baumstumpf. Drinnen ist es wärmer als draußen, und es riecht nach Kraut.', 'In ein Tuch gewickelt steht da ein Krug. „Falls ich doch noch mal wiederkomme.“ Die Schrift ist verwischt.'], 'starksud', 2, 'Ein hohler Baumstumpf. Du hast das Tuch wieder hineingelegt. Ordentlich gefaltet.'));
  HL(['22,30', '15,41'], () => sag(nacht() ? 'Das Feuer ist klein und macht sich große Mühe.' : 'Ein Feuer in einer Schale. Wer friert, darf ran. Wer nicht friert, auch, muss aber lügen.'));
  HL(['17,41', '18,41', '19,41'], 'Zwölf Socken an einer Leine, immer zwei und zwei. Ein Paar hängt mit etwas Abstand. Die beiden reden gerade nicht.');
  { const markt = ['Rot gestreift: „Eingemachtes aus dem letzten Sommer“. Der Sommer war kurz, die Gläser sind klein.', 'Blau gestreift: „Mützen für Zwei“. Es ist eine Mütze.', 'Grün gestreift: „Eiszapfen, einzeln oder als Orgel“.'];
    [['14,29', '15,29'], ['17,29', '18,29'], ['20,29', '21,29']].forEach((f, i) => HL(f, () => { const n = (3 - frostTag() % 3) % 3; return sag(frostMarkt() ? markt[i] : 'Die Bude ist zu. Auf einem Zettel steht: „Nächster Markt: ' + (n === 0 ? 'in drei Tagen' : n === 1 ? 'morgen' : 'übermorgen') + '.“'); })); }
  HL(['26,26', '27,26'], 'Kissen, Decken und ein Schild: „Zum Anfassen. Kaufen ist auch möglich, hat aber noch keiner gefragt.“');
  { const G = ['„Ich bin nur kurz drin“, sagt der Badegast. „Welchen Monat haben wir?“', '„Ich bade hier gegen meinen Willen“, sagt der Badegast. „Mein Wille steht da drüben und friert.“', '„Reingehen kann jeder“, sagt die Dame im Wasser. „Rausgehen ist der Sport.“', 'Die Ente schaut dich an. Am Flügel hängt eine Dauerkarte.'], P = [[37, 37], [40, 38], [38, 39], [42, 40]], k = KARTEN.hohenfrost;
    for (let y = 33; y < 43; y++) for (let x = 33; x < 46; x++) if (k.z[y][x] === '~') { const n = P.map(([a, b], i) => [Math.abs(a - x) + Math.abs(b - y), i]).sort((a, b) => a[0] - b[0])[0][1]; HL([x + ',' + y], G[n]); } }
  // Daunendorf
  DL(['23,6'], 'Die Laterne trägt eine Mütze. Oben leuchtet es durch die Maschen.'); DL(['12,8'], 'Unter der Laterne liegt ein Kissen. Wer hier umfällt, fällt weich.'); DL(['12,23'], 'Am Laternenpfahl hängt ein Schild: „Nachtruhe von jetzt bis nachher.“');
  DL(['20,24'], async () => { ton(36, 0.2, 'triangle', 0.09); await sag('Du klopfst an die Laterne. Sie macht „mpf“. Sie ist bis oben hin gepolstert.'); }); DL(['12,28'], () => sag(nacht() ? 'Die Laterne hat ein Augenlid aus Filz. Jetzt ist es halb offen. Mehr Licht braucht hier keiner.' : 'Die Laterne hat ein Augenlid aus Filz. Tagsüber macht sie es zu.'));
  DL(['12,5'], 'Der Brunnen trägt einen Schal, der Eimer Socken. Hier war Oma Wickel.'); DL(['14,9', '29,19'], 'Ein Kübel mit Winterbeeren, sorgfältig zugedeckt. Nur die Beeren schauen heraus und wirken ausgeschlafen.');
  DL(['24,11'], 'Eine Parkbank mit Bettdecke. In der Decke ist noch jemandes Kuhle.'); DL(['18,23'], async () => { await sag('Du setzt dich und liegst. So sind die Bänke hier.'); await pause(50); await sag('Als du aufstehst, bist du zugedeckt. Gesehen hast du niemanden.'); }); DL(['12,25', '13,25', '14,25'], 'Pullover auf der Leine. Einer hat drei Ärmel. „Für alle Fälle“, steht auf dem Etikett.'); DL(['17,25'], 'Ein kleines Feuer. Rundherum liegen Kissen. Eins davon schnarcht, wenn man genau hinhört.');
  DL(['16,30'], ['HINUNTER: Schneepass, sechs Kehren. HINAUF: Eisspiegel.', 'HIER: bleiben. Ist auch ein Weg.']); DL(['30,9'], 'Ein Briefkasten. Auf dem Deckel steht: „Bitte nicht zuklappen, die Briefe schlafen.“'); DL(['3,28'], 'Brennholz mit Kissenbezug.');
  DL(['12,17'], () => frostDenkmal());
  DL(['15,23'], frostFund('fund_daunendorf1', ['Ein Baumstumpf mit einem Kissen darauf. Das Kissen ist erstaunlich hart.', 'Im Bezug stecken Siegel. „Für den Traum mit den vielen Türen“, steht auf einem Zettel.'], 'silbersiegel', 3, 'Ein Baumstumpf mit einem Kissen. Jetzt ist es weich.'));
  DL(['31,25'], frostFund('fund_daunendorf2', ['Am Ende des Stegs hängt eine Schnur ins Wasser. Kein Haken. Nur ein Knoten.', 'Du ziehst. Es kommt ein Stiefel, darin eine Perle, darum ein Schal. Man will hier nicht, dass etwas friert.'], 'flutperle', 1, 'Die Schnur hängt wieder im Wasser. Du hast den Stiefel zurückgehängt. Er wirkte zufrieden.'));
  DL(['23,25', '24,25'], async () => { const N = 'Angler am Eisloch'; await rede(nacht() ? ['Nachts beißen sie besser. Sagen sie.'] : fl('frost_angler') ? ['Das Loch habe ich gebohrt, damit der See Luft bekommt. Die Angel halte ich nur, damit keiner fragt.'] : ['Psst. Hier hat heute schon einer gebissen. Ich, in mein Brot.', 'Der Fisch hat zugeschaut. Seitdem kennen wir uns.'], N); SP.flags.frost_angler = fl('frost_angler') ? 0 : 1; });
}

// ---------- Leute: wer sie sind, wo sie wann stehen, was sie sagen ----------
// plan: m Morgen, t Tag, a Abend, n Nacht. [x, y, Blick] fester Platz, { weg: [[x, y, Blick, Wartezeit], ...] } eine Runde, nichts = zu Hause. heim: hier kommt man heraus und geht man hinein
const FROST_LEUTE = [
  { ort: 'hohenfrost', id: 'hh_theda', heim: [27, 11], plan: () => ({ m: [35, 12, 0], t: [31, 13, 0], a: frostKonzert() ? null : [37, 24, 2] }), rede: () => fl('frost_fertig') ? ['Antrag auf offene Türen. Einstimmig angenommen. Es waren alle zu Besuch, keiner konnte dagegen stimmen.'] : SP.flags.q_hh_glocke === 2 ? ['Mein Beschluss ist immer noch warm. Ich trage ihn in der Manteltasche. Ich will ihn gar nicht mehr abheften.'] : fl('zeichen_frost') ? ['Die Leute kommen aus dem Konzert und wollen Steuern nachzahlen. Ich habe gesagt, das liegt auf Eis.'] : ['Ihr Anliegen ist mir wichtig. Ich friere es gleich ein.'] },
  { ort: 'hohenfrost', id: 'hh_egon', heim: [12, 12], plan: () => { const r = { weg: [[30, 12, 1, 700], [25, 24, 1, 700], [35, 26, 3, 600], [34, 38, 3, 700], [23, 25, 2, 600]] }; return { m: r, t: r, a: frostKonzert() ? null : r }; }, rede: (f) => hhEgon(f) },
  { ort: 'hohenfrost', id: 'hh_pirka', heim: [12, 19], plan: () => ({ m: [16, 19, 0], t: frostMarkt() ? null : [16, 19, 0], a: frostKonzert() ? null : [13, 21, 0] }), rede: () => hhPirka() },
  { ort: 'hohenfrost', id: 'hh_rasmus', heim: [34, 24], plan: () => ({ m: [33, 26, 2], t: [33, 26, 2], a: frostKonzert() ? null : [33, 26, 2] }), rede: () => hhRasmus() },
  { ort: 'hohenfrost', id: 'hh_hertha', heim: [27, 41], plan: () => ({ m: null, t: [39, 34, 3], a: [39, 34, 3] }), rede: () => fl('zeichen_frost') ? ['Otto ist wieder da. Das Konzert hatte Längen, sagt er.', 'Jetzt holt er Maronen. Ich halte ihm so lange den Platz warm.'] : ['Der Platz ist besetzt. Von Otto. Er ist nur kurz in die Orgel.', 'Ich setze mich alle Viertelstunde um, dann bleiben beide Plätze warm. Es ist Arbeit, aber man sitzt.'] },
  { ort: 'hohenfrost', id: 'hh_ture', heim: [21, 24], karren: true, plan: () => { const r = { weg: [[28, 24, 2, 360], [44, 24, 1, 260], [46, 12, 1, 300], [36, 12, 0, 200]] }; return { m: r, t: r, a: hhRaetsel() ? r : null, n: [21, 24, 1] }; }, rede: () => hhTure() },
  { ort: 'hohenfrost', id: 'hh_pst', heim: [10, 12], plan: () => ({ m: [5, 12, 0], t: [5, 12, 0], n: { weg: [[14, 20, 0, 160], [18, 20, 0, 160], [18, 19, 1, 90], [14, 19, 1, 90]] } }), rede: () => hhPst() },
  { ort: 'hohenfrost', id: 'hh_smilla', heim: [22, 42], plan: () => ({ m: [28, 41, 2], t: [28, 41, 2], a: [28, 41, 2] }), rede: () => SP.flags.q_hh_streit !== 2 ? (fl('hh_block') ? ['Da sind sie beide drin? Der ist ja ganz klein. Zu Hause brauchte der alle Zimmer.'] : ['Tante Ida sagt, du sollst dich beeilen. Tante Oda sagt, lass dir Zeit. Ich laufe so lange hin und her.']) : ['Sie reden wieder. Die ganze Zeit. Ich komme überhaupt nicht mehr zu Wort.', 'Tante Ida fragt, ob du Kuchen willst. Tante Oda auch. Ich stehe nur noch daneben und esse ihn.'] },
  { ort: 'hohenfrost', id: 'hh_fiene', heim: [13, 37], plan: () => { const r = { weg: [[16, 38, 0, 0], [16, 40, 0, 0], [13, 40, 0, 0], [13, 38, 0, 0]] }; return { t: r, a: frostKonzert() ? { weg: [[19, 31, 0, 0], [23, 31, 0, 0]] } : null }; }, rede: () => frostOffen() ? ['Jetzt spielen wir Verstecken in allen Häusern! Man darf überall rein! Ich war sechs Stunden in einem Schrank. Es gab Kekse.'] : ['Ich bin die Schnellste in ganz Hohenfrost! Sören ist auch der Schnellste. Nur hinter mir.'] },
  { ort: 'hohenfrost', id: 'hh_mats', heim: [12, 37], plan: () => { const r = { weg: [[13, 40, 0, 0], [13, 38, 0, 0], [16, 38, 0, 0], [16, 40, 0, 0]] }; return { t: r, a: frostKonzert() ? { weg: [[23, 31, 0, 0], [19, 31, 0, 0]] } : null }; }, rede: () => frostOffen() ? ['Ich suche Fiene. Ich war schon in neun Häusern. Jetzt bin ich satt und muss mich hinlegen.'] : ['Nicht aufhalten! Heute kriege ich sie! Letzten Dienstag war ich ganz nah dran, da war sie krank.'] },
  { ort: 'hohenfrost', id: 'hh_imke', heim: [12, 30], plan: () => frostMarkt() ? { m: [16, 29, 0], t: [16, 29, 0] } : {}, rede: async (f) => handel(['heiltee', 'kraeutersud', 'starksud', 'klartee'], f.name, 'Honig aus der Goldheide! Unterwegs ist er gefroren. Man muss ihn jetzt lutschen. Hält bis zum nächsten Markttag.', 'Grüß mir den Wind, wenn du ihn triffst. Der war früher höflicher.') },
  { ort: 'hohenfrost', id: 'hh_thilo', heim: [24, 29], plan: () => frostMarkt() ? { m: [19, 29, 0], t: [19, 29, 0] } : {}, rede: async (f) => handel(['glutkern', 'flutperle', 'lichtsplitter', 'frostkristall', 'goldsiegel'], f.name, 'Alles aus dritter Hand. Die ersten zwei waren froh, als es weg war.', 'Kein Umtausch. Ich habe schon versucht, es selbst loszuwerden.') },
  { ort: 'hohenfrost', id: 'hh_gustl', heim: [24, 24], plan: () => frostKonzert() ? { a: [23, 30, 0], n: [23, 30, 0] } : {}, rede: () => ['Wir sind die Kapelle Klamme Finger. Wir können drei Stücke. Zwei davon sind gleich.', 'Das hier ist das dritte.'] },
  { ort: 'hohenfrost', id: 'hh_frieda', heim: [23, 24], plan: () => frostKonzert() ? { a: [21, 30, 0], n: [21, 30, 0] } : {}, rede: () => ['Ich spiele die Säge. Vorher war sie im Holzlager. Da gab es weniger Applaus, aber mehr Bretter.'] },
  { ort: 'daunendorf', id: 'dd_siegmund', heim: [18, 19], plan: () => { const r = { weg: [[14, 10, 0, 500], [8, 10, 1, 400], [9, 19, 0, 500], [20, 20, 1, 400]] }; return { m: r, t: r, a: r, n: [19, 20, 0] }; }, rede: () => frostTeil() === 'n' ? ['(flüstert) Dienstschluss. Nachts wache ich nicht. Nachts schlafen ja alle.'] : SP.flags.q_dd_post === 2 ? ['ICH DARF JETZT LAUT!', '(flüstert) Nein. Das ist mir zu nah.'] : ['(flüstert) Psst. Ich bin der Tagwächter. Ich passe auf, dass am Tag niemand aufwacht.', '(flüstert) Die Leute behaupten, sie seien längst wach. Das sagen Schlafende immer.'] },
  { ort: 'daunendorf', id: 'dd_pelle', heim: [26, 8], plan: () => { const r = { weg: [[22, 9, 0, 120], [24, 9, 0, 90], [24, 10, 0, 90], [22, 10, 0, 160]] }; return { t: r, a: [22, 10, 0] }; }, rede: () => frostOffen() ? ['Jetzt spielen alle mit. Sogar welche aus Hohenfrost! Es steht vierhundert zu Federn.'] : ['Ich mache eine Kissenschlacht gegen mich selbst. Es steht unentschieden.', 'Aber ich schummle. Ich hab es genau gesehen.'] },
  { ort: 'daunendorf', id: 'dd_jasper', heim: [26, 9], plan: () => fl('dd_jasper') ? { m: [29, 9, 3], t: [29, 9, 3], a: [29, 9, 3] } : {}, rede: () => ['Ich stelle wieder zu. Den Schal behalte ich. Der ist vernäht, da komme ich nicht mehr raus.', fl('seite5') ? 'Einmal gab mir eine Frau einen Brief voller Kritzeleien. Ich sollte ihn verlieren. Mit Absicht! Ich habe abgelehnt. Man hat ja einen Beruf.' : 'Schneemann war ich vorher noch nie. Man steht viel herum. Aber alle grüßen.'] },
];
const FROST_WER = {}; for (const P of FROST_LEUTE) FROST_WER[P.id] = P;
EREIGNIS.frostRede = async function (f) { const P = FROST_WER[f.id]; if (!P) return rede(f.text, f.name); const t = await P.rede(f); if (Array.isArray(t)) await rede(t, f.name); };
const hhRaetsel = () => SP.flags.q_hh_glocke === 1 && !fl('hh_ofen');
async function hhTipp(flag, text, name) { if (!hhRaetsel()) return false; await rede(text, name); if (!fl(flag)) { SP.flags[flag] = 1; ton(84, 0.12, 'triangle', 0.06); } return true; }
async function hhEgon(f) {
  if (await hhTipp('hh_tipp_glocke', ['Der Große Ofen hat vier Klappen, meine Herrschaften. Die Glocke kommt immer zuletzt dran. Sie wacht so schwer auf.', 'Fragen dazu? Nein? Eine sehr aufmerksame Gruppe.'], f.name)) return;
  if (frostOffen()) return rede(['Heute waren es neun! Neun Leute! Sie wollten nur nach dem Weg fragen, aber alle gleichzeitig.', 'Ich habe geweint. Und dann habe ich sie im Kreis geführt.'], f.name);
  const nah = (x, y) => Math.abs(f.x - x) + Math.abs(f.y - y) < 7;
  if (nah(34, 38)) return rede(['Das Bad! Vier Badegäste, einer davon ist eine Ente. Wir wissen nicht, welcher.'], f.name);
  if (nah(35, 26)) return rede(['Unser Thermometerturm! Er zeigt, wie kalt es wäre, wenn es keine Öfen gäbe. Wir lesen ihn nur zum Angeben.'], f.name);
  if (nah(24, 25)) return rede(['Der Große Ofen! Er war zuerst da. Die Stadt hat sich dann nach und nach dazugesetzt.'], f.name);
  await rede(['Meine Führung hat fünf Stationen und fünf Öfen. Losgegangen sind wir zu sechst.', 'An jedem Ofen bleibt einer sitzen. „Nur kurz die Hände“, sagen sie. Ich hole sie auf dem Rückweg wieder ab. Theoretisch.'], f.name); await sag('Er zählt durch. Er kommt bis eins. Das bist du.'); await rede('Haben Sie kalte Hände? Nein? Sagen Sie bitte nein.', f.name);
}
async function hhPirka() {
  const N = 'Eismeisterin Pirka Glatt', n = SP.flags.hh_gleit || 0; if (!n) return rede(['Ich gebe Noten fürs Hinfallen. Laufen kann jeder.', 'Geh ruhig drauf. Ich schaue nicht hin. Ich schaue nur sehr genau.'], N);
  if (n < 6) return rede(['Dich habe ich gesehen. Vier Komma fünf. Der Anfang war gut. Das Ende war eine Bande.', 'Neulich war ein Bo hier. Drei Komma neun. Er sagt, das war Absicht.'], N);
  await rede(['Fünf Komma acht! Für so etwas haben wir früher Fahnen geschwenkt.', 'Und du bist wieder aufgestanden. Dafür gibt es bei mir keine Note. Das ist einfach so.'], N);
  if (!fl('hh_note')) { SP.flags.hh_note = 1; gib('silbersiegel', 2); ton(79, 0.2, 'square', 0.05); await sag('Pirka hängt dir eine Medaille aus Eis um. Sie ist weg, bevor du Danke sagen kannst. Darunter waren 2 Silbersiegel.'); }
}
async function hhRasmus() {
  const N = 'Maronimann Rasmus Röst'; if (await hhTipp('hh_tipp_brot', ['Die Klappen? Das Brot macht man nie als Erstes auf. Dann riecht die ganze Stadt danach, und keiner macht mehr irgendwas.'], N)) return;
  await rede(['Heiße Maronen! Die hier heißt Ulrike. Das da ist der Herbert. Der Herbert ist gleich durch.', 'Verkauft habe ich noch keine. Man gewöhnt sich so aneinander.'], N);
  if (!fl('hh_marone')) { SP.flags.hh_marone = 1; await rede('Aber der Dieter wollte immer schon weg. Pass auf ihn auf.', N); gib('heiltee', 2); ton(79, 0.2, 'square', 0.05); await sag('Du steckst Dieter ein. Er ist so warm, dass dabei 2 Heiltee fertig werden.'); }
}
async function hhTure() {
  const N = 'Karrenmann Ture Lauwarm'; if (frostTeil() === 'n' && await hhTipp('hh_tipp_bad', ['(im Halbschlaf) Bad auf. Sofort danach die Straße. Nichts dazwischen. Sonst friert mir der Karren … zzz.'], N)) return;
  if (frostTeil() === 'n') return rede(['Feierabend. Ich schlafe hier am Ofen. Einer muss die Steine ja morgen wieder kennen.'], N);
  if (await hhTipp('hh_tipp_bad', ['Beim Ofen gilt: Bad auf, und SOFORT danach die Straße. Da passt nichts dazwischen.', 'Sonst friert mir das Badewasser unter dem Karren fest. Ich war einmal bis März geparkt.'], N)) return;
  await rede(SP.flags.q_hh_glocke === 2 ? ['Die Straße ist jetzt warm! Ich fahre trotzdem Steine aus. Kalte. Zum Abkühlen.'] : ['Heiße Steine, frisch vom Ofen! Ich bringe sie den Leuten ins Bett.', 'Also, vor die Tür. Es gab da ein Missverständnis.'], N);
}
async function hhPst() {
  const N = 'Eine Laterne'; if (fl('frost_fertig')) return rede(['Ich habe Fach einunddreißig aufgemacht. Da lag ein Schneeball drin.', 'Ich habe ihn geworfen. Getroffen habe ich auch. (Er lächelt. Leise.)'], 'Herr Pst');
  if (frostTeil() === 'n') return rede(['Nachts bin ich auf dem Eis. Man hört dort nur sich selbst. Das ist mir manchmal schon zu laut.'], 'Herr Pst');
  if (!fl('hh_pst')) { SP.flags.hh_pst = 1; await rede('Ich bin eine Laterne.', N); await sag('Er trägt einen grauen Mantel. Auf dem Hut steht ein Teelicht. Es ist aus, weil Tag ist.'); return rede(['Ich bin privat hier. Sagen Sie es keinem. Und wenn, dann leise.'], N); }
  await rede(['Ich habe hier etwas im Eis. Fach einunddreißig, unten im Keller. Was drin ist, weiß ich nicht mehr.', 'Ich besuche es jedes Jahr. Man steht davor und hat kein bisschen Angst. Das ist mein ganzer Urlaub.'], 'Herr Pst');
}

// ---------- Der Große Ofen: vier Klappen in der richtigen Reihenfolge. Die Hinweise geben Ture, Rasmus und Egon ----------
const HH_KLAPPEN = { '21,23': 'BROT', '22,23': 'BROT', '23,23': 'GLOCKE', '25,23': 'BAD', '26,23': 'STRASSE' }, HH_FOLGE = ['BAD', 'STRASSE', 'BROT', 'GLOCKE'];
for (const p in HH_KLAPPEN) KARTEN.hohenfrost.taten[p] = 'hhKlappe'; KARTEN.hohenfrost.taten['24,23'] = 'hhFeuer';
let hhAuf = [];                                      // welche Klappen gerade offen stehen, gilt nur bis man die Stadt verlässt
Object.assign(EREIGNIS, {
  async hhKlappe(x, y) {
    const n = HH_KLAPPEN[x + ',' + y]; if (fl('hh_ofen')) return sag('Die Klappe „' + n + '“ steht offen. ' + { BAD: 'Dahinter gluckert es zufrieden.', STRASSE: 'Warme Luft läuft an deinen Füßen vorbei auf die Straße.', BROT: 'Es riecht so gut, dass du kurz vergisst, was du wolltest.', GLOCKE: 'Ganz weit oben summt etwas aus Metall.' }[n]);
    if (SP.flags.q_hh_glocke !== 1) return sag('Eine Klappe aus Messing. „' + n + '“ steht darauf. Darunter: „Öffnen nur mit Beschluss.“ Darunter: „Der Beschluss liegt auf Eis.“');
    if (hhAuf.includes(n)) return sag('Die Klappe „' + n + '“ ist schon offen.'); if (!(await frage('Eine Klappe aus Messing. „' + n + '“. Öffnen?'))) return;
    hhAuf.push(n); ton(45, 0.2, 'sawtooth', 0.06); await pause(8); ton(57 + hhAuf.length * 3, 0.4, 'triangle', 0.08); ruettle(8, 0.02);
    const gut = hhAuf.every((q, i) => q === HH_FOLGE[i]);
    if (hhAuf.length === 4 && !gut) { await sag('Alle vier sind offen. Quietsch. Drinnen räuspert sich etwas Großes.'); for (let i = 0; i < 4; i++) { ton(50 - i * 2, 0.12, 'square', 0.06); await pause(6); } hhAuf = []; return sag('Klapp, klapp, klapp. Der Ofen macht alles wieder zu. Er wirkt nicht böse. Eher so, als wäre das die falsche Reihenfolge.'); }
    if (n !== 'GLOCKE' || hhAuf.length < 4) return sag({ BAD: 'Es gluckert in den Rohren. Unten im warmen Becken sagt jemand sehr lange „Aaah“.', STRASSE: 'Ein warmer Zug läuft über das Pflaster. Eine Katze steht auf, legt sich zwei Steine weiter und bleibt dort.', BROT: 'Es riecht nach Brot. Die ganze Stadt hört kurz auf zu reden.', GLOCKE: 'Es passiert nichts. Weit oben murmelt etwas Metallenes im Schlaf und dreht sich um.' }[n]);
    SP.flags.hh_ofen = 1; hhAuf = []; await sag('Die letzte Klappe geht auf. Der Ofen holt Luft.'); ruettle(50, 0.04); W.blitz = 12; for (const t of [43, 50, 55, 59, 62]) { ton(t, 1.6, 'triangle', 0.07); await pause(8); } await pause(40);
    for (let i = 0; i < 3; i++) { ton(74, 2.4, 'sine', 0.13); ton(86, 1.6, 'sine', 0.05); await pause(46); }
    await sag('Oben im gelben Turm löst sich ein Eiszapfen. Dann noch einer. Dann schlägt eine Glocke, erst heiser, dann sehr gern.'); await sag('Aus dem Turm ruft jemand: „VIERTEL NACH!“ Die Glocke schlägt noch einmal. Sie ist anderer Meinung.');
  },
  async hhFeuer() {
    if (fl('hh_block') && !fl('hh_streit')) {
      await sag('Im Feuerloch knistert es. Der Eisblock in deinem Beutel schwitzt schon ein bisschen.'); const w = await wahl(['Auftauen', 'Schmelzen, nicht hinhören', 'Noch warten'], { x: 104, y: 62, w: 134 }); if (w !== 0 && w !== 1) return;
      ton(60, 0.6, 'sawtooth', 0.03); await pause(14);
      if (w === 1) { SP.flags.hh_streit = 2; await sag('Du schiebst den Block ins Feuer und hältst dir die Ohren zu. Es dauert länger, als man denkt.'); return sag('Als du die Hände wegnimmst, ist da nur eine Pfütze. Sie sagt nichts.'); }
      SP.flags.hh_streit = 1; await sag('Das Eis knackt. Zwei Stimmen tropfen heraus.'); await sag('„Nach dir.“ „Nein, nach DIR.“ „Ich habe zuerst Nach-dir gesagt!“ „Dann geh doch!“ „Geh DU doch!“'); return sag('Eine Tür fällt zu. Das war alles. Der Rest ist Wasser.');
    }
    await sag(fl('hh_ofen') ? 'Das Feuer im Großen Ofen. Es hat jetzt vier offene Klappen und benimmt sich wie ein Gastgeber.' : 'Das Feuer im Großen Ofen. Wer davorsteht, wird vorne braun und bleibt hinten weiß. Darum drehen sich hier alle beim Reden.');
  },
});

// ---------- Aufgaben ----------
const FROST_BRUDER = () => KARTEN.halle_flut && (KARTEN.halle_flut.figuren || []).some(f => f.id === 'rohrbert');      // Rohrbert hat noch nicht in jeder Fassung seine Werkstatt
AUFGABEN.push(
  { id: 'hh_streit', name: 'Der eingefrorene Streit', geber: ['hohenfrost', 'hh_smilla'], ab: () => true, ort: () => 'hohenfrost', fertig: () => !!SP && fl('hh_streit'),
    start: ['Tante Ida sagt, du stehst im Weg. Tante Oda sagt, du stehst da sehr schön. Sie sagen es mir, und ich sage es dir.', 'Die zwei reden nicht miteinander. Nur durch mich. Ich bin sieben und habe schon Halsweh.', 'Ihr Streit liegt beim Kühl im Eis, in Fach neun. Den haben sie abgegeben, damit er frisch bleibt. Holst du ihn da mal raus?'],
    text: () => fl('hh_streit') ? 'Der Streit ist geschmolzen. Sag es Jule, vor der doppelten Schneekuppel.' : fl('hh_block') ? 'Der Streit ist fest gefroren. Im Feuerloch des Großen Ofens könnte er schmelzen.' : 'Frag Kaltverwahrer Kühl nach Fach neun. Er wohnt oben links in Hohenfrost, in der Schneekuppel.',
    get ende() { return SP && SP.flags.hh_streit === 2 ? ['Weg? Einfach weg? Und worum ging es?', 'Du weißt es nicht. Die Tanten wissen es auch nicht mehr. Dann weiß es ja keiner.', 'Darf man das? Etwas einfach nicht mehr wissen?', 'Ich glaube, ich sage ihnen, es gibt Kuchen.'] : ['Sie haben gestritten, wer zuerst durch die Tür DARF? Weil jede der anderen die Tür aufgehalten hat?', '...', 'Ich gehe jetzt einfach immer zuerst.']; }, geld: 1800, lohn: [['frostkristall', 1], ['kraeutersud', 2]] },
  { id: 'hh_glocke', name: 'Ein Beschluss auf Eis', geber: ['hohenfrost', 'hh_theda'], ab: () => true, ort: () => 'hohenfrost', fertig: () => !!SP && fl('hh_ofen'),
    start: ['Eisele, Bürgermeisterin. Bei uns wird nichts abgelehnt. Wir legen es auf Eis. Das Archiv ist sehr groß und sehr glatt.', 'Die Stadtglocke ist eingefroren. Der Große Ofen könnte sie auftauen. Dafür brauchen Einheimische aber einen Beschluss. Sie nicht!', 'Er hat vier Klappen: Bad, Straße, Brot, Glocke. Die Reihenfolge kennt nur das Volk. Fragen Sie das Volk! Es steht draußen herum.'],
    text: () => fl('hh_ofen') ? 'Die Glocke läutet. Das will die Bürgermeisterin bestimmt hören.' : 'Öffne die vier Klappen am Großen Ofen. ' + ([fl('hh_tipp_bad') && 'Gleich nach dem Bad die Straße.', fl('hh_tipp_brot') && 'Nie mit dem Brot anfangen.', fl('hh_tipp_glocke') && 'Die Glocke zuletzt.'].filter(Boolean).join(' ') || 'Der Karrenmann, der Maronimann und der Stadtführer kennen sich aus.') + (frostTeil() === 'n' && !(fl('hh_tipp_brot') && fl('hh_tipp_glocke')) ? ' Nachts schläft das Volk, bis auf den Karrenmann. Tagsüber weiß es mehr.' : ''),
    ende: ['Haben Sie das gehört? Die Glocke! Viertel nach! Nein, genau! Oh, das wird Frau Viertelnach nicht gefallen.', 'Ich genehmige einen Abend am Feuer. Jeden Abend! Mit Musik! Das ist mein erster Beschluss, der nicht auf Eis liegt.', 'Fühlen Sie mal. Er ist ganz warm.'], geld: 2000, lohn: [['goldsiegel', 2]] },
  { id: 'hh_fenster', name: 'Vier dunkle Fenster', geber: ['hh_haus_d', 'hh_wilma'], ab: () => true, ort: () => 'hohenfrost', fertig: () => !!SP && HH_DUNKEL.every(i => fl('hh_licht' + i)),
    start: ['Ich lege mich hin, wenn in jedem Fenster Licht war. Das ist eine gute Regel. Sie macht nur sehr müde.', 'Vier Häuser bleiben immer dunkel. Eins ganz oben links am Torbogen. Eins in der Gasse gleich über mir.', 'Eins an der Rodelbahn. Und eins unten, links vom warmen Becken.', 'Klopfst du mal an? Ich würde selbst gehen. Aber dann lehne ich mich an eine Tür, und dann bin ich weg.'],
    text: () => { const n = HH_DUNKEL.filter(i => fl('hh_licht' + i)).length; return n === 4 ? 'In jedem Fenster war Licht. Sag es Wilma in der goldenen Laterne, falls sie noch wach ist.' : 'Klopf an: ganz oben links am Torbogen, in der Gasse über der goldenen Laterne, an der Rodelbahn, links vom warmen Becken. ' + nochOffen([[0, 'am Torbogen'], [11, 'in der Gasse'], [23, 'an der Rodelbahn'], [28, 'am Becken']].map(([i, t]) => [fl('hh_licht' + i), t])).replace('.', '. ') + 'Licht: ' + n + ' von 4.'; },
    ende: ['Alle vier? Auch das am Becken? Da wohnt doch schon lange keiner mehr.', 'Dann war jetzt in jedem Fenster Licht. Dann darf ich mich ja hinlegen. Ich muss nur noch schnell die Lam', 'Zzz.'], geld: 1500, lohn: [['lichtsplitter', 1], ['weckwurz', 1]] },
  { id: 'hh_bruder', name: 'Warmes für den Bruder', geber: ['hh_bad', 'hh_rohrmund'], get an() { return FROST_BRUDER() ? ['halle_flut', 'rohrbert'] : ['lianenfurt', 'd:Alter Brückenbauer']; }, ab: () => true, ort: () => 'lianenfurt', fertig: () => true,
    start: ['Mein Bruder Rohrbert dreht unten in Lianenfurt das kalte Wasser auf. Ich drehe hier oben das warme auf. Zusammen wären wir ein Wasserhahn.', 'Er hat kalte Füße. Das sagt er nicht. Er schreibt immer nur: „Das Wasser ist frisch.“', 'Bringst du ihm eine Flasche Quelle? Die bleibt warm. Ich habe eine vom vorletzten Winter unterm Kopfkissen.'],
    text: () => FROST_BRUDER() ? 'Bring die Flasche mit warmer Quelle zu Rohrbert in Lianenfurt.' : 'Bring die Flasche mit warmer Quelle nach Lianenfurt. Der alte Brückenbauer weiß, wo Rohrbert steckt.',
    get ende() { return FROST_BRUDER() ? ['Von Rohrmund? Der hat mir als Kind immer das warme Wasser weggebadet.', 'Stell sie da hin. Nein, gib her. Nein, ich stelle nur schnell die Füße rein.', 'Schreib ihm, das Wasser ist wieder frisch. Er weiß dann schon.'] : ['Für Rohrbert? Der steckt bis zu den Ohren in einem Rohr und hört nichts. Ich stelle sie ihm hin.', 'Die ist ja warm. Den ganzen Weg lang? Ich halte sie nur kurz. Dann bekommt er sie. Bestimmt. Morgen.', 'Sonst ruft er immer: „Das Wasser ist frisch.“ Eben hat er „wieder frisch“ gerufen. Frag mich nicht. Es sind Brüder.']; }, geld: 1500, lohn: [['flutperle', 1], ['starksud', 1]] },
  { id: 'dd_post', name: 'Die Post ist eingewickelt', geber: ['daunendorf', 'dd_siegmund'], ab: () => true, ort: () => 'daunendorf', fertig: () => !!SP && fl('dd_jasper'),
    start: ['(flüstert) Etwas stimmt nicht. Seit Sonntag kommt keine Post. Davor kam auch keine. Aber da wusste man, warum.', '(flüstert) Der Postbote wollte nur kurz bei Oma Wickel klingeln. Danach hat ihn keiner mehr gesehen. Dabei ist er ziemlich rot.', '(flüstert) Suchst du ihn? Aber leise. Wenn hier alle auf einmal aufwachen, das schaffe ich nicht allein.'],
    text: () => fl('dd_jasper') ? 'Jasper ist ausgewickelt. Er hat etwas für den Tagwächter mitgegeben.' : fl('dd_wickel') ? 'Oma Wickel hat etwas Rotes eingewickelt und zum Lüften nach draußen gestellt. In die Nähe der großen Betten.' : 'Der Postbote ist in Daunendorf verschwunden. Zuletzt war er bei Oma Wickel in der Kuppel mit dem Schal.',
    ende: ['(flüstert) Ein Brief? Für mich? Vom Rasthaus gegenüber.', '(liest) „Lieber Siegmund, du darfst jetzt lauter reden. Hier ist keiner mehr müde. Komm doch mal rein. Federike.“', '(flüstert) Das Datum ist vom letzten Winter.', '(sehr leise) Sie hat die ganze Zeit gedacht, ich will nicht.'], geld: 1200, lohn: [['silbersiegel', 3], ['weckwurz', 1]] },
);
async function frostDenkmal() {
  if (SP.flags.q_dd_post === 1 && !fl('dd_jasper')) {
    await sag('Ein Schneemann auf einem Sockel. „Für alle, die draußen geblieben sind.“ Er trägt einen sehr gut vernähten Schal.'); await sag('Der Schneemann niest.');
    await rede(['Verzeihung. Ich wollte nicht unhöflich sein.', 'Die alte Dame sagte, ich soll stillhalten, bis der Faden vernäht ist. Dann hat sie mich zum Lüften rausgestellt. Das war am Sonntag.', 'Einer hat mir einen Eimer aufgesetzt. Ein Hund war auch da. Sonst waren alle sehr nett zu mir.'], 'Schneemann');
    ton(48, 0.2, 'sawtooth', 0.05); staub(12, 17, 14, ['#ffffff', '#e4ecfa', '#c0504c'], 1); await pause(20); SP.flags.dd_jasper = 1; await sag('Unter dem Schnee kommt eine rote Jacke zum Vorschein. Es ist Jasper, der Postbote.'); await rede('Ich habe hier noch einen Brief für den Tagwächter. Gibst du ihm den? Ich muss mich erst mal bewegen. Links. Rechts. Oh, das ist herrlich.', 'Postbote Jasper');
    await sag('Der Sockel bleibt nicht leer. Kaum ist Jasper weg, steht schon ein neuer Schneemann da. Du fragst lieber nicht.'); return frostLeute(W.karte, true);
  }
  if (fl('dd_jasper')) return sag('Ein Schneemann. Diesmal ist es wirklich einer. Du klopfst trotzdem zur Sicherheit.'); await sag('Ein Schneemann auf einem Sockel. „Für alle, die draußen geblieben sind.“ Er sieht aus, als müsste er gleich niesen.');
}
// Bewohner in den Räumen, die während einer Aufgabe etwas anderes zu sagen haben. Sonst reden sie, wie es ihr Raum will
const FROST_REDE = {
  hh_magnus: { wenn: () => SP.flags.q_hh_streit === 1 && !fl('hh_block'), zeichen: '!', async tu(f) {
    await rede(['Fach neun? Ein Streit, mittelgroß, sehr gut erhalten. Die Miete wird doppelt gezahlt. Keine der Damen weiß von der anderen.', 'Worum es geht, steht nicht drauf. Ich lese so etwas nicht. Ich friere es nur ein. Mir ist übrigens gar nicht kalt.'], f.name);
    await sag('Er zieht ein Fach auf und reicht dir einen Eisblock. Darin hängen zwei Stimmen, dicht beieinander, mitten im Wort.'); SP.flags.hh_block = 1; W.karte.neu = true; ton(88, 0.4, 'sine', 0.07); await rede('Schmelzen kann das nur der Große Ofen. Nicht hier, bitte. Ich werde sonst noch in etwas hineingezogen.', f.name); } },
  hh_ida: { wenn: () => SP.flags.q_hh_streit === 2 && !fl('hh_ida_da'), async tu(f) { SP.flags.hh_ida_da = 1; await rede(['Oda sagt, ich soll zuerst. Also: Guten Tag.', 'Es hat gar nicht wehgetan.'], f.name); } },
  hh_oda: { wenn: () => SP.flags.q_hh_streit === 2 && !fl('hh_oda_da'), async tu(f) { SP.flags.hh_oda_da = 1; await rede(['Ida hat mir heute die Tür aufgehalten. Ich bin durchgegangen.', 'Ich habe mich hinterher kurz hinsetzen müssen.'], f.name); } },
  hh_rohrmund: { wenn: () => SP.flags.q_hh_bruder === 2 && !fl('hh_bruder_da'), async tu(f) { SP.flags.hh_bruder_da = 1; await rede(['„Wieder frisch“, hat er gesagt? WIEDER? Dann war es zwischendurch warm.', 'So viel hat er mir seit Jahren nicht geschrieben.'], f.name); } },
  dd_wickel: { wenn: () => SP.flags.q_dd_post === 1 && !fl('dd_wickel') && !fl('dd_jasper'), zeichen: '!', async tu(f) { SP.flags.dd_wickel = 1; await rede(['Ein Postbote? Nein. Ich hatte hier etwas Rotes. Das hat so gezittert, da habe ich es eingewickelt.', 'Dann hat es „Verzeihung“ gesagt. Das machen die guten Stoffe manchmal.', 'Ich habe es zum Lüften rausgestellt. Zu dem Sockel neben dem Bett. Bei der Größe gehört das an die frische Luft.'], f.name); } },
  dd_federike: { wenn: () => SP.flags.q_dd_post === 2 && !fl('dd_federike_da'), async tu(f) { SP.flags.dd_federike_da = 1; await rede(['Siegmund war hier. Er hat die Türklinke angeschaut und „Gute Nacht“ gesagt. Es war elf Uhr vormittags.', 'Morgen will er wiederkommen. Ich habe schon mal ein Bett für seine Mütze gemacht.'], f.name); } },
};
{ const alt = ansprechen; ansprechen = function () {
  const s = W.s; let x = s.x + DX[s.dir], y = s.y + DY[s.dir]; if (kachel(x, y) === 'c') { x += DX[s.dir]; y += DY[s.dir]; } const f = figurBei(x, y), R = f && FROST_REDE[f.id]; if (R && R.wenn()) { f.dir = [1, 0, 3, 2][s.dir]; return void ereignis(() => R.tu(f)); }
  if (!f && W.frostEnten && W.frostEnten.some(e => e.da && e.x === x && e.y === y)) return void ereignis(async () => { ton(70, 0.08, 'sawtooth', 0.05); await pause(5); ton(68, 0.12, 'sawtooth', 0.05); await sag('Vier Enten auf dem Weg vom Bad zur Eisbahn. Sie haben Vorfahrt, und sie wissen das.'); });
  alt();
}; }
{ const alt = zeichenVon; zeichenVon = function (f) { const R = FROST_REDE[f.id]; return R && R.zeichen && R.wenn() ? R.zeichen : alt(f); }; }

// ---------- Alte Bekannte haben davon gehört: [Karte, Figur, ab wann, Satz]. Der Satz kommt zu ihren eigenen dazu ----------
const FROST_GRUSS = [
  ['schneepass', 'Posthalterin Rieke', () => fl('dd_jasper'), 'Jasper ist wieder da! Er riecht nach Mottenkugeln und trägt einen Schal, der nicht aufhört. Sag Daunendorf danke. Leise.'],
  ['wurzelheim', 'd:Schuster vor der Werkstatt', () => warIn('daunendorf'), 'Mein Vetter Leopold macht in Daunendorf Pantoffeln, die man nicht hört. Er war neulich zu Besuch. Behauptet er.'],
  ['blaetterdach', 'd:Mann ohne Hut', () => warIn('daunendorf') && SP.flags.q_hut !== 1, 'In Daunendorf strickt eine Frau Mützen, aber nur für Leute, die noch nicht da sind. Ich stehe zu früh auf, das ist mein Problem.'],
  ['lianenfurt', 'd:Alter Brückenbauer', () => SP.flags.q_hh_bruder === 2 && !FROST_BRUDER(), 'Die warme Flasche? Ja. Morgen gebe ich sie ihm. Meine Hände haben sich gerade so gefreut.'],
];
function frostGruss(id) { for (const [o, wer, ab, t] of FROST_GRUSS) { if (o !== id || !ab()) continue; const f = W.fig.find(q => q.id === wer || q.name === wer); if (f && !f.kampf && Array.isArray(f.text) && !f.text.includes(t)) f.text = f.text.concat(t); } }

// ---------- Leben auf der Straße: wer da ist, wohin er geht ----------
const frostGeht = (f, x, y) => '.=:*B'.includes(kachel(x, y)) && frei(x, y) && !(x === W.s.x && y === W.s.y) && !(W.karte.tore || []).some(t => t[0] === x && t[1] === y);
function frostPlatz(P) {                             // Platz zur Tageszeit; wer eine Aufgabe hat, ist immer irgendwo zu finden
  const q = P.plan(), jetzt = q[frostTeil()]; if (jetzt) return jetzt; return istGeber(P.ort, P.id) ? q.t || q.m || q.a || q.n || null : null;
}
function frostLeute(k, sanft) {                      // beim Betreten stehen alle schon da, beim Wechsel der Tageszeit gehen sie los (sanft)
  W.frostStand = frostStand(); if (k.id === 'hohenfrost') { k.musik = frostKonzert() ? 'hhabend' : 'stadt'; if (sanft) lied(k.musik); }
  if (!sanft) W.fig = W.fig.filter(f => !FROST_WER[f.id]); const fern = (x, y) => Math.abs(x - W.s.x) > 9 || Math.abs(y - W.s.y) > 7;
  for (const P of FROST_LEUTE) {
    if (P.ort !== k.id) continue; const p = frostPlatz(P), stand = k.figuren.find(f => f.id === P.id); let f = W.fig.find(q => q.id === P.id); if (!stand) continue;
    if (!p) { if (!f) continue; if (fern(f.x, f.y)) { W.fig.splice(W.fig.indexOf(f), 1); continue; } f.gang = [[P.heim[0], P.heim[1], 1, 0]]; f.gi = 0; f.fort = true; f.warte = 0; continue; }
    const weg = p.weg || [p], i0 = p.weg ? Math.floor(SP.zeit / 25) % weg.length : 0, frisch = !f; let [x, y, d] = frisch && sanft && !fern(...P.heim) ? P.heim : weg[i0];
    if (frisch || (sanft && fern(f.x, f.y) && fern(x, y))) { if (figurBei(x, y) && figurBei(x, y) !== f || (x === W.s.x && y === W.s.y)) { const n = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [x + a, y + b]).find(([a, b]) => frostGeht(null, a, b)); if (n) [x, y] = n; } if (frisch) W.fig.push(f = Object.assign({}, stand, { t: 200, schritt: 0 })); Object.assign(f, { x, y, px: x * TS, py: y * TS, vx: x, vy: y, geht: 0, dir: d || 0 }); if (P.karren) { const n = FROST_N4.map(([a, b]) => [x + a, y + b]).find(([a, b]) => frostGeht(null, a, b)) || [x, y]; f.karren = { x: n[0], y: n[1], px: n[0] * TS, py: n[1] * TS, dir: 3, steht: 1 }; } }
    f.gang = weg; f.gi = i0; f.fort = false; f.warte = 0; f.hx = f.x; f.hy = f.y; f.feststeckt = 0;
  }
  ruesteFiguren();
}
const FROST_N4 = [[0, 1], [0, -1], [-1, 0], [1, 0]];
function frostPfad(f, zx, zy) {                      // erste Richtung des kürzesten Weges, -1: gerade kein Weg
  const k = W.karte, B = k.w, von = new Int32Array(B * k.h).fill(-1), start = f.y * B + f.x, ziel = zy * B + zx, offen = [ziel]; von[ziel] = ziel; const tor = new Set((k.tore || []).map(t => t[1] * B + t[0])), voll = new Set(W.fig.filter(q => q !== f).map(q => q.y * B + q.x)); voll.add(W.s.y * B + W.s.x);
  for (let i = 0; i < offen.length; i++) { const p = offen[i], x = p % B, y = (p - x) / B; for (let d = 0; d < 4; d++) { const a = x - FROST_N4[d][0], b = y - FROST_N4[d][1], q = b * B + a; if (a < 0 || b < 0 || a >= B || b >= k.h || von[q] >= 0) continue; if (q === start) return voll.has(p) ? -1 : d; if (!'.=:*B'.includes(k.z[b][a]) || tor.has(q) || voll.has(q)) continue; von[q] = p; offen.push(q); } } return -1;
}
function frostGang() {
  const k = W.karte; if (!frostHier(k) || W.wechsel) return; const ruhe = sperre || UI.length || LEUTE.still || K; if (ruhe) return;
  if (W.frostStand !== frostStand()) frostLeute(k, true); const s = W.s, ax = s.x + DX[s.dir], ay = s.y + DY[s.dir];
  for (const f of W.fig.slice()) {
    if (!f.gang || f.geht > 0) continue; if (f.karren) f.karren.steht = 1; const einer = f.gang.length === 1, [zx, zy, zd, zw] = f.gang[f.gi];
    if (f.warte > 0) { f.warte--; continue; } if (ax === f.x && ay === f.y && !s.geht) { f.warte = 40; continue; }                    // wer angeschaut wird, bleibt stehen
    if (f.fn === 'aufgabe' && f.gang.length > 1 && !einer) { f.warte = 30; if (f.dir === 1) f.dir = 0; continue; }                  // wer etwas will, wartet
    if (f.x === zx && f.y === zy) {
      if (f.fort) { W.fig.splice(W.fig.indexOf(f), 1); continue; } if (einer) { if (!f.da) { f.dir = zd; f.da = 1; } f.warte = 60; continue; }
      if (zw) f.dir = zd; f.warte = zw || 0; f.gi = (f.gi + 1) % f.gang.length; if (f.id === 'hh_egon' && zw && Math.abs(f.x - s.x) < 7 && Math.abs(f.y - s.y) < 5) kurzmeldung('Stadtführer: ' + ['„Und rechts sehen Sie: links!“', '„Bitte nicht füttern. Mich schon.“', '„Hier war ich auch noch nie.“', '„Wir warten auf die Nachzügler.“'][f.gi % 4]); continue;
    }
    f.da = 0; const d = frostPfad(f, zx, zy); if (d < 0) { f.warte = 24; if (++f.feststeckt > 8 && !einer) { f.gi = (f.gi + 1) % f.gang.length; f.feststeckt = 0; } continue; }
    f.feststeckt = 0; const px = f.x, py = f.y; schickeLos(f, d); if (FROST_WER[f.id].karren) f.karren = Object.assign(f.karren || { px: px * TS, py: py * TS }, { x: px, y: py, dir: d, steht: 0 });
  }
  for (const f of W.fig) if (f.karren) { const c = f.karren; for (const [a, b] of [['px', c.x], ['py', c.y]]) { const z = b * TS; if (c[a] !== z) c[a] += Math.sign(z - c[a]) * Math.min(0.5, Math.abs(z - c[a])); } }
}
{ const alt = ausweichen; ausweichen = function (f, d) {
  if (!f.gang || !frostHier(W.karte)) return alt(f, d); if (f.geht) return; for (const q of d < 2 ? [2, 3, d] : [0, 1, d]) if (frostGeht(f, f.x + DX[q], f.y + DY[q])) { schickeLos(f, q); f.warte = 70; f.da = 0; return; }
}; }
// Vier Enten gehen tagsüber im Gänsemarsch vom warmen Becken zur Eisbahn und zurück. Sie versperren nie den Weg
const FROST_ENTENZIEL = [[35, 37], [23, 25]];
function frostEnten() {
  const k = W.karte; if (k.id !== 'hohenfrost' || !frostHier(k)) return; const da = 'mt'.includes(frostTeil()); if (!da) { W.frostEnten = null; return; }
  if (!W.frostEnten) { const n = Math.floor(SP.zeit / 40) % 2, [x, y] = FROST_ENTENZIEL[n]; W.frostEnten = [0, 1, 2, 3].map(i => ({ x, y, px: x * TS, py: y * TS, dir: 2, da: i === 0, t: 60 + i })); W.frostEnten.ziel = 1 - n; W.frostEnten.warte = 100; }
  const E = W.frostEnten, L = E[0]; for (const e of E) for (const [a, z] of [['px', e.x * TS], ['py', e.y * TS]]) if (e[a] !== z) e[a] += Math.sign(z - e[a]) * Math.min(0.42, Math.abs(z - e[a]));
  if (sperre || UI.length || LEUTE.still || L.px !== L.x * TS || L.py !== L.y * TS || --E.warte > 0) return; const [zx, zy] = FROST_ENTENZIEL[E.ziel]; if (L.x === zx && L.y === zy) { E.ziel = 1 - E.ziel; E.warte = 500; return; }
  const d = frostPfad(L, zx, zy); if (d < 0) { E.warte = 30; if (Math.abs(L.x - W.s.x) + Math.abs(L.y - W.s.y) < 3) ton(70, 0.08, 'sawtooth', 0.03); return; }
  for (let i = 3; i > 0; i--) { const v = E[i - 1], e = E[i]; if (v.x !== e.x) e.dir = v.x > e.x ? 3 : 2; if (v.da && (v.x !== e.x || v.y !== e.y)) e.da = true; e.x = v.x; e.y = v.y; } L.x += DX[d]; L.y += DY[d]; if (d > 1) L.dir = d;
}
// Adele sieht unten auf die Uhr, steigt vierzig Stufen und ruft: um halb vier also „Viertel nach drei“. Läutet die Glocke wieder, schlägt sie zur vollen Stunde, und Adele ruft eine Viertelstunde später
const FROST_STUNDE = ['zwölf', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf'];
function frostUhr() {
  if (W.karte.id !== 'hohenfrost' || sperre || UI.length || K || W.wechsel) return; const v = Math.floor(SP.zeit / 25); if (W.frostV === undefined) W.frostV = v; if (v === W.frostV) return; W.frostV = v; const u = FROST_STUNDE[(7 + Math.floor(v / 4) % 24) % 12], q = v % 4;
  if (!fl('hh_ofen')) { if (q === 2) kurzmeldung('Vom gelben Turm: „Es ist Viertel nach ' + u + '!“'); return; }
  if (q === 0) { for (let i = 0; i < 3; i++) setTimeout(() => ton(74, 1.8, 'sine', 0.07), i * 700); kurzmeldung('Die Glocke schlägt ' + u + '.'); }
  if (q === 1) kurzmeldung('Vom gelben Turm: „' + u[0].toUpperCase() + u.slice(1) + '! Für alle, die im Keller waren!“');
}

// ---------- Bilder: Karren und Enten ----------
Object.assign(EXTRA_BILD, {
  hhkarren: (e) => stoff('x_hhkarren' + (e && e.v || 0), () => { const v = e && e.v || 0, m = mal(40, 34, 5); m.li(2, 12, 12, 17, '#8a5a3a'); m.li(2, 13, 12, 18, '#6a4028'); vieleck(m, [[8, 14], [37, 14], [33, 26], [12, 26]], '#a8683c'); m.re(8, 14, 29, 2, '#d89a60'); m.re(11, 20, 23, 1, '#7a4628'); for (const [x, y, r] of [[14, 11, 4], [22, 9, 5], [30, 11, 4], [18, 13, 3], [26, 13, 3]]) { m.el(x, y, r, r - 0.6, '#6a5a64'); m.el(x - 1, y - 1, r - 1.6, r - 2, '#9a8890'); m.re(x - 1, y + 1, 2, 1, '#f0884a'); } m.el(22, 27, 5.5, 5.5, '#4a3428'); m.el(22, 27, 3.6, 3.6, '#c89a68'); if (v) { m.re(21, 23, 2, 8, '#6a4028'); m.re(18, 26, 8, 2, '#6a4028'); } else { m.li(19, 24, 25, 30, '#6a4028'); m.li(25, 24, 19, 30, '#6a4028'); } return umriss(m.c, '#2a1c20'); }),
  hhente: (e) => stoff('x_hhente' + (e && e.v || 0), () => { const v = e && e.v || 0, m = mal(24, 24, 3); m.re(v ? 8 : 10, 19, 2, 3, '#e08838'); m.re(v ? 14 : 12, 19, 2, 3, '#e08838'); m.el(10, 15, 8, 5, '#f4e8c8'); m.el(9, 14, 5, 3, '#fffaf0'); m.re(1, 11, 3, 3, '#f4e8c8'); m.el(17, 8, 4.4, 4.2, '#f8efd8'); m.re(20, 8, 4, 2, '#f0a040'); m.re(18, 6, 1, 2, '#2a2430'); m.re(13, 11, 7, 2, '#d8605c'); return umriss(m.c, '#4a4058'); }),
});
{ const alt = zeichneKarte; zeichneKarte = function (X, k, kx, ky, vw, vh, nr, bew, ...r) {
  if (!frostHier(k) || !W || W.karte !== k) return alt(X, k, kx, ky, vw, vh, nr, bew, ...r);
  if (bew.length) {
    const schatten = (x, y, w) => { X.fillStyle = 'rgba(16,24,40,0.24)'; X.beginPath(); X.ellipse(x, y, w, w * 0.34, 0, 0, 7); X.fill(); };
    for (const f of W.fig) if (f.karren) { const c = f.karren; bew.unshift({ y: c.py * 2 + 1, z() { const x = Math.round(c.px * 2) - kx, y = Math.round(c.py * 2) - ky; schatten(x + 16, y + 29, 14); const b = EXTRA_BILD.hhkarren({ v: c.steht ? 0 : (bildNr >> 3) & 1 }); X.save(); X.translate(x + 16, y + 31 - b.height); X.scale(c.dir === 2 ? 1 : -1, 1); X.drawImage(b, -b.width / 2, 0); X.restore(); } }); }
    for (const e of W.frostEnten || []) if (e.da) bew.unshift({ y: e.py * 2 - 1, z() { const x = Math.round(e.px * 2) - kx, y = Math.round(e.py * 2) - ky, geht = e.px !== e.x * TS || e.py !== e.y * TS, w = geht ? (bildNr >> 3) & 1 : 0; schatten(x + 16, y + 26, 8); const b = EXTRA_BILD.hhente({ v: w }); X.save(); X.translate(x + 16, y + 28 - b.height - w); X.scale(e.dir === 2 ? -1 : 1, 1); X.drawImage(b, -b.width / 2, 0); X.restore(); } });
  }
  return alt(X, k, kx, ky, vw, vh, nr, bew, ...r);
}; }
// Die vier Häuser ohne Licht: ihre Fenster bleiben nachts schwarz, bis jemand angeklopft hat. js/08h_stil_frost.js fragt das für jedes Fenster, bevor es leuchtet
FROSTLICHT.dunkel = (k, o, x) => k.id === 'hohenfrost' && HH_DUNKEL.some(i => { const h = HH_HAEUSER[i]; return o.y === h.y * 32 + 30 && x > h.x0 * 32 && x < (h.x1 + 1) * 32 && !hhHell(i); });
// Wo Leute stehen, darf beim Malen des Bodens keine Rolle spielen: der Schnee bleibt genau wie im Entwurf
{ const alt = kartenTeile; kartenTeile = function (k) { if ((k.teile && !k.neu) || !FROST_ORT[k.id]) return alt(k); const F = k.figuren; k.figuren = []; try { return alt(k); } finally { k.figuren = F; } }; }

// ---------- Einhängen ----------
// Die Räume zeigen den Spielstand (leeres Fach, geflickte Wolle): ihre Dinge werden bei jedem Eintreten neu gelegt, die Bilder dazu liegen im Lager
{ const alt = betreten; betreten = function (id, k) { alt(id, k); frostGruss(id); if (/^(hh|dd)_haus_/.test(id)) k.neu = true; if (!frostHier(k)) return; hhAuf = []; frostLeute(k, false); }; }
{ const alt = weltSchritt; weltSchritt = function () { alt(); if (!W || !frostHier(W.karte)) return; frostGang(); frostEnten(); frostUhr(); }; }
{ const alt = angekommen; angekommen = function () { if (W.karte.id === 'hohenfrost' && kachel(W.s.x, W.s.y) === '%' && kachel(W.s.x - DX[W.s.dir], W.s.y - DY[W.s.dir]) !== '%') SP.flags.hh_gleit = (SP.flags.hh_gleit || 0) + 1; alt(); }; }
{ const alt = zeichneStimmung; zeichneStimmung = function (k, kx, ky, dunkel) {
  alt(k, kx, ky, dunkel); if (!W || W.karte !== k || !frostHier(k) || k.id !== 'hohenfrost' || !frostKonzert()) return;
  for (const f of W.fig) if ((f.id === 'hh_gustl' || f.id === 'hh_frieda') && !f.geht) for (let i = 0; i < 2; i++) { const p = ((bildNr / 110 + i / 2 + (f.id === 'hh_gustl' ? 0.25 : 0)) % 1), x = f.px + 8 - kx / 2 + Math.sin(p * 6 + i) * 5, y = f.py - 14 - ky / 2 - p * 22; ctx.globalAlpha = Math.min(1, (1 - p) * 2); ctx.fillStyle = i ? '#ffe08a' : '#ffffff'; ctx.fillRect(x, y, 2.5, 2); ctx.fillRect(x + 2, y - 5, 0.8, 6); ctx.fillRect(x + 2, y - 5, 2.4, 1); ctx.globalAlpha = 1; }
}; }
