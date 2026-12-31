'use strict';
// ===================================================================
// NACHHALL  -  Faden „Bos Fundstücke“: Bo ist auch unterwegs. Er findet vier Dinge und schickt sie durch dich nach Hause.
// Stand: bo_<ort> 1 dabei, 2 bei Bos Vater; bo_regal (alle vier stehen im Regal), bo_heim (Bo weiß es). Führt hin zu dem, was er am Leuchtturm sagt.
// ===================================================================
{
  const B = 'Bo', weg = () => !fl('bo_archiv') ? 'frueh' : SP.flags.rivale === 2 && !fl('bo_turm') ? 'allein' : 'mit';      // wie er gerade zu dir steht
  const FUND = [
    { id: 'heide', karte: 'windallee', x: 12, y: 21, dir: 0, name: 'der Stein mit dem Loch', suche: 'Bo jagt in der Windallee dem Wind hinterher.',
      vor: { frueh: ['Du auch hier? Ich war zuerst da! Den Wind hatte ich schon. Also, ich hatte ihn. Kurz.', 'Weißt du, was ich suche? Etwas, das noch keiner hat. Das ist gar nicht so leicht. Alles liegt immer schon da, wo es jemand hingelegt hat.'],
        mit: ['Den Wind kann man nicht sammeln. Ich habe es versucht. Drei Gläser! In jedem ist nichts. Aber beschriftet!'], allein: ['Ich gehe meinen eigenen Weg, weißt du noch? Er geht zufällig hier entlang. Und gegen den Wind.'] },
      ding: ['Außer dem hier! Ein Stein mit Loch. Wenn der Wind durchbläst, sagt er „Bo“. Hör mal!', '...Jetzt gerade nicht.'], bitte: ['Kannst du den meinem Papa bringen? Ich komme so bald nicht heim.', 'Sag ihm nicht, dass er von mir ist. ...Doch. Sag es.'], ab: 'Bo rennt los, mitten in den Wind hinein, und kommt nicht vom Fleck. Er winkt trotzdem.',
      team: () => mon(['Federik', 14], ['Hangel', 14], [gegenBo(), 15]), geld: 600, papa: ['Von Bo? Ein Stein. Natürlich. Davon haben wir elf.', '...Er sagt was, wenn man durchpustet?'], stellt: 'Er pustet. „Bo“, sagt der Stein. Bos Vater schaut zur Tür.' },
    { id: 'frost', karte: 'eisspiegel', x: 17, y: 23, dir: 0, name: 'der Zapfen in der Socke', suche: 'Bo übt am Eisspiegel im Frostkamm das Hinfallen.',
      vor: { frueh: ['Drei Komma neun! In Hohenfrost geben sie NOTEN fürs Hinfallen. Ich bin elfmal hingefallen. Elfmal! Das muss man erst mal schaffen.'], mit: ['Drei Komma neun! In Hohenfrost geben sie NOTEN fürs Hinfallen. Du hast bestimmt mehr. Sag es nicht. ...Doch, sag. Nein!'], allein: ['Ich wollte ein bisschen allein sein. Auf dem Eis geht das gut. Man rutscht nur immer irgendwo dagegen. Heute gegen dich.'] },
      ding: ['Beim letzten Mal lag ich mit der Nase genau vor dem hier. Ein Eiszapfen, der nach OBEN wächst!', 'Den hätte ich im Stehen nie gesehen.'], bitte: ['Bringst du ihn Papa? Ich habe ihn in eine Socke gesteckt, damit er nicht schmilzt.', 'Die Socke will ich wiederhaben. Den Zapfen darf er behalten.'], ab: 'Bo nimmt Anlauf, rutscht aus und liegt. Er dreht den Kopf zu dir. „Vier Komma zwei“, sagt er. „Mindestens.“',
      team: () => mon(['Böenfalk', 26], ['Glitsch', 26], ['Stillmar', 26], [gegenBo(), 28]), geld: 1500, papa: ['Eine nasse Socke. Ja. Die ist eindeutig von Bo.', 'Da steckt noch etwas drin. Ein Zapfen, der nach oben zeigt.'], stellt: 'Er hält ihn gegen das Fenster. „Wächst einfach in die andere Richtung“, murmelt er. „Woher er das hat.“' },
    { id: 'tief', karte: 'tropfstein', x: 15, y: 9, dir: 0, name: 'der graue Stein', suche: 'Bo sitzt am Tropfsteintor im Dunkeln und horcht an einem Stein.',
      vor: { frueh: ['Pst! Ich höre gerade zu. Ja, ICH.'], mit: ['Ich habe den Zelten die Meinung gesagt. LEISE. Sie haben genickt. Dann haben sie mir einen Radiergummi zum Abschied geschenkt.'], allein: ['Ich habe mit dem Sammeln aufgehört. Ganz und gar. Es hat fast einen Tag gehalten.'] },
      ding: ['Hier unten sieht man nichts. Also habe ich angefangen zu hören. Der hier summt! Ein ganz normaler grauer Stein!', 'Den hätte ich früher liegen lassen. Komisch. Ich will ihn gar nicht behalten. Ich will ihn nur jemandem ZEIGEN.'], bitte: ['Papa zum Beispiel. Nimmst du ihn mit? Er wiegt nichts. Doch. Er wiegt ziemlich viel.'], ab: 'Bo tastet sich davon. „Nach links!“, ruft er. Es rumpelt. „Nach rechts!“',
      team: () => mon(['Böenfalk', 28], ['Sturmmöw', 28], ['Voltaro', 29], [gegenBo(), 30]), geld: 2000, papa: ['Ein grauer Stein. Jetzt sind es zwölf. Moment.', 'Der summt ja. Das ist... das hat er immer gesummt, als er klein war. Beim Zähneputzen.'], stellt: 'Er wischt mit dem Ärmel ein Stück Regal frei. Dann noch ein Stück.' },
    { id: 'sand', karte: 'flimmerebene', x: 12, y: 22, dir: 0, name: 'die leere Flasche', suche: 'Bo hat auf der Flimmerebene im Flimmersand einen See gefunden. Beinahe.',
      vor: { frueh: ['Du kommst genau richtig! Oder zu spät. Gestern jedenfalls wärst du genau richtig gewesen.'], mit: ['Schau mal, da! Nein, da! ...Jetzt ist er wieder weg.'], allein: ['Du schon wieder. Gut. Ich meine: aha.'] },
      ding: ['Ich habe einen SEE gefunden! Mit Palmen! Ich habe ihn „Bosee“ getauft. Als ich hinkam, war er nicht mehr da.', 'Und weißt du was? Es ist mir egal. Ich habe ihn gesehen. Muss man etwas HABEN, damit man es gefunden hat? Ich glaube, es reicht, wenn es jemand weiß.'], bitte: ['Bring Papa die Flasche. Es ist nichts drin. Das ist vom See.', 'Das Etikett habe ich selbst gemalt.'], ab: 'Bo stapft davon, genau auf ein paar Palmen zu, die es nicht gibt. Er sieht sehr zufrieden aus.',
      team: () => mon(['Böenfalk', 35], ['Sturmmöw', 35], ['Voltaro', 35], [gegenBo3(), 37]), geld: 3000, papa: ['Eine leere Flasche. „Bosee. Originalabfüllung.“', 'Ich war noch nie an einem See, der nach uns heißt.'], stellt: 'Er stellt die Flasche ganz nach vorn. Dann schraubt er sie auf und riecht daran. „Frisch“, sagt er.' },
  ];
  const vonBo = (n) => FUND.filter(q => SP.flags['bo_' + q.id] === n || (n === 1 && SP.flags['bo_' + q.id] === 2)), offen = () => FUND.filter(q => SP.flags['bo_' + q.id] === 1);
  for (const q of FUND) {
    const N = 'bo_' + q.id, F = 'bo_unterwegs_' + q.id; FADEN.figur.push({ karte: q.karte, id: F, x: q.x, y: q.y, look: 'bo', dir: q.dir, name: B, fn: 'boUnterwegs', da: () => fl('boKampf') && !fl(N) });
    FADEN.gespraech.push({ wer: [q.karte, F], zeichen: '?', wenn: () => !fl(N), async tu() {
      await rede([...q.vor[weg()], ...q.ding], B);
      if (await frage('Erst ein kleiner Kampf?', B)) { const sieg = await kampf(q.team(), { name: B, geld: q.geld, ohneStrafe: true }); heileTeam(); await rede(sieg ? 'Verloren. Ich war abgelenkt. Von meinem Fund. Der ist nämlich sehr gut.' : 'Gewonnen! Und gefunden! Heute ist MEIN Tag!', B); }
      await rede(q.bitte, B); SP.flags[N] = 1; await FADEN.steck('Du steckst Bos Fund ein: ' + q.name + '. Er soll nach Wurzelheim, zu Bos Vater.'); await sag(q.ab);
    } });
  }
  EREIGNIS.boUnterwegs = async function () { await rede('Psst! Nicht trampeln. Ich finde gerade etwas.', B); };

  // ---------- Bos Vater und das Regal ----------
  const PAPA = ['haus_bo', 'bopapa'], P = 'Bos Papa';
  FADEN.gespraech.push({ wer: PAPA, zeichen: '!', wenn: () => offen().length > 0, async tu() {
    for (const q of offen()) { await rede(q.papa, P); SP.flags['bo_' + q.id] = 2; await sag(q.stellt); }
    const n = vonBo(2).length; if (n < 4) return rede(['Von mir aus kann er sammeln. Solange ich weiß, wo er ist.', 'Isst er genug? Hat er eine Mütze? ...Sag ihm nicht, dass ich gefragt habe.', 'Zwischen den dreien ist noch Platz. Ich sage es nur. Da würde noch etwas hinpassen.'][n - 1], P);
    await sag('Vier Dinge stehen im Regal. Er rückt sie gerade und geht einen Schritt zurück.'); await rede(['Gestern war der Nachbar da. Ich habe auf den Stein gezeigt und gesagt: „Schau mal. Den hat Bo gefunden.“', 'Ist mir einfach so herausgerutscht. Sag ihm das bitte nicht.', '...Doch. Sag es.'], P); SP.flags.bo_regal = 1; await FADEN.lohn([['goldsiegel', 2], ['starksud', 2]], 1500);
  } });
  FADEN.ende.bopapa = { 1: 'Mir ist wieder eingefallen, was ich in Bos Alter gesammelt habe. Schnecken. Dreihundert Stück. In Mutters Bett.', 2: 'Bo ist unterwegs. Bo ist immer unterwegs. Aber er pfeift jetzt, wenn er heimkommt.', 3: 'Er hat Freunde mitgebracht. Der eine hat Flügel, und der andere IST ein Stein. Ich habe Suppe gemacht. Der Stein mag sie.' };

  FADEN.figur.push({ karte: 'haus_bo', id: 'bo_daheim', x: 8, y: 4, look: 'bo', dir: 0, name: B, fn: 'boDaheim', da: () => fl('bo_regal') && fl('ende') });
  FADEN.gespraech.push({ wer: ['haus_bo', 'bo_daheim'], zeichen: '!', wenn: () => !fl('bo_heim'), async tu() {
    await rede(['Du warst bei Papa. Er hat ein REGAL gemacht. Warum hat er ein Regal gemacht? Was hat er gesagt?'], B); await wahl(['„Schau mal. Den hat Bo gefunden.“'], { x: 10, y: 70, w: 220, ab: false });
    await rede(['...', 'Genau so? Mit „Schau mal“? Sag es noch mal. Langsamer.'], B); await sag('Du sagst es noch einmal. Langsamer.'); await pause(40); await rede(['Okay. Okay, okay, okay. Ich muss kurz ans Fenster. Ich habe etwas im Auge.', 'Bestimmt einen Stein. Einen guten!'], B);
    SP.flags.bo_heim = 1; await rede(['Ab heute wird hier nicht mehr nur gesammelt. Ab heute wird GEZEIGT! Museum Bo! Du bist der erste Gast.', 'Eintritt frei. Austritt auch. Nicht anfassen. ...Na gut, anfassen.'], B); await FADEN.lohn([['goldsiegel', 3], ['klartee', 2]]);
  } });
  const FUEHRUNG = ['Hier sehen Sie den Stein mit Loch. Das Loch ist älter als der Stein. Das weiß kaum jemand.', 'Bitte leise am Zapfen! Er wächst nach oben und lässt sich ungern stören. Er ist wie ich.', 'Dieser graue Stein summt. Papa summt inzwischen mit. Beim Zähneputzen. Zweistimmig.', 'Und hier: ein ganzer See. Man sieht ihn nicht. Aber du weißt, dass es ihn gibt, und ich weiß es. Das sind schon zwei.'];
  EREIGNIS.boDaheim = async function () { W.boFuehrung = (W.boFuehrung || 0) + 1; await rede(FUEHRUNG[(W.boFuehrung - 1) % FUEHRUNG.length], B); if (await frage('Ein richtiger Kampf, zwischen Museum und Mittagessen?', B)) { const sieg = await kampf(mon(['Böenfalk', 46], ['Sturmmöw', 46], ['Voltaro', 47], [gegenBo3(), 49]), { name: B, geld: 2400, lied: 'halle', ohneStrafe: true }); heileTeam(); await rede(sieg ? 'Schon wieder du. Weißt du was? Das stelle ich auch aus. „Hier hat Bo verloren.“ Mit Pfeil!' : 'HA! Schau mal! Das hat Bo gewonnen!', B); } };

  ZIELE.push({ faden: true, name: 'Bos Fundstücke', da: () => vonBo(1).length > 0, fertig: 'In Bos Haus steht ein Regal. Eintritt frei, Austritt auch.', schritte: [
    ...FUND.map(q => ({ t: () => (offen().length ? 'Du hast etwas von Bo dabei. Sein Vater wohnt in Wurzelheim. Außerdem: ' : '') + q.suche, ok: () => fl('bo_' + q.id), ort: () => offen().length ? 'wurzelheim' : q.karte })),
    { t: 'Bring Bos Fundstücke zu seinem Vater nach Wurzelheim.', ok: () => fl('bo_regal'), ort: () => 'wurzelheim' },
    { t: 'Erzähl Bo, was sein Vater gesagt hat. Wenn das Leuchtfeuer brennt, ist er daheim in Wurzelheim.', ok: () => fl('bo_heim'), ort: () => 'wurzelheim' } ] });
}
