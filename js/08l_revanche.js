'use strict';
// ===================================================================
// NACHHALL  -  Revanchen gegen Hüter, Meister und Trainer
// Wer einmal verloren hat, übt. Alle neun Hüter und die vier Meister wollen noch dreimal, jedes Mal klüger. Auf den Wegen
// wollen jeden Spieltag ein paar Leute noch einmal. Niemand springt einen an: Man geht hin, sie fragen, man darf Nein sagen.
// Alles hängt um das Vorhandene herum (ansprechen, weltSchritt, zeichneStimmung). Kein altes Gespräch geht verloren.
// Gespeichert wird nur SP.revanche: { s: Stufe je Hüter, t: Zeitpunkt, lv: letztes Level, tr: Siege je Trainer,
//   tag, heute: [ids], fertig: {id: 1}, lehre: {hüter: 1}, bild, hinweis, hinweisH, takt }. Alles davon darf fehlen.
// Zeiten (t, tag, lehrTag) gehen nach der Uhr der Beete: Die läuft auch im Flimmersand weiter, wo SP.zeit auf Mittag steht.
// ===================================================================
const revanche = {};
{
  const TAG = 2400;                                  // ein Spieltag in Sekunden
  const jetzt = () => { const b = BEET.stand(); return b.uhr + Math.max(0, SP.zeit - b.sah); };      // die Uhr der Beete, bis zu diesem Augenblick gerechnet

  // ===================================================================
  // DIE DREIZEHN. rang: an welcher Stelle der Geschichte man ihnen üblicherweise begegnet
  // team: [Name, Abstand zum Level der Runde, Kniffe (feste Attacken)]. Den Rest der vier Attacken wählt attacken() aus
  // ===================================================================
  const HUETER = {
    imme: {
      wer: 'Imme', name: 'Hüterin Imme', look: 'imme', flag: 'zeichen1', fn: 'imme', ort: 'Blätterdach', typ: 'schwarm', rang: 1, basis: 11, geld: 600, lehre: 'schwarm_19', lohn: [['silbersiegel', 3], ['heiltee', 5]],
      ding: ['Gestickter Reim', 'Drei Zeilen in Grün, Gelb und Rot. Die vierte ist frei.'],
      stufen: [
        { will: ['Da bist du ja wieder. Du bist gewachsen. Oder meine Halle ist geschrumpft, das kommt bei Holz vor.'], frage: 'Meine Kleinen reden von nichts anderem als von dir. Magst du noch einmal?', vor: ['Sie haben geübt. In Reihen. Ich habe nur den Takt geklatscht.'],
          nach: ['Wieder verloren. Meine Großmutter hätte jetzt Kekse geholt.', 'Ich hole auch Kekse. Aber nächstes Mal stehen wir in ZWEI Reihen.'], team: [['Raupert', -1], ['Grashupf', -1, 'ranke_12'], ['Nagwitz', 0], ['Piekel', 1, 'schwarm_15']] },
        { will: ['Ich habe meine Großmutter gefragt, wie man gegen dich gewinnt. Also ihr Bild. Es hat sehr klug geschaut.'], frage: 'Wollen wir ausprobieren, was sie meint?', vor: ['Links gähnt, rechts lacht. Und die Mitte hat diesmal Fühler.'],
          nach: ['Ach, Großmutter. Du hättest auch etwas sagen können.', 'Weißt du was? Eine von deinen Kreaturen soll etwas mitnehmen, das sonst nur meine Wiese kann.'], team: [['Lauerblatt', -1, 'schwarm_12'], ['Funzel', -1, 'licht_14'], ['Wühlmade', 0], ['Raupert', 0, 'schwarm_18'], ['Piekel', 0, 'schwarm_15']] },
        { will: ['Weißt du noch, wie du das erste Mal hier standest? Mit Farn im Haar und ganz großen Augen?', 'Seitdem habe ich niemanden mehr geschont. Heute sind alle wach.'], frage: 'Einmal noch, so richtig. Ja?', vor: ['Klein und viele. Das war immer der ganze Trick.'],
          nach: ['So. Jetzt bist du mir endgültig über den Kopf gewachsen. Etwas Schöneres kann einer Hüterin nicht passieren.', 'Nimm das hier. Ich habe den Reim daraufgestickt. Die letzte Zeile ist frei, falls dir noch eine einfällt.'], team: [['Wühlmade', -1, 'schwarm_16'], ['Funzel', -1, 'licht_14'], ['Lauerblatt', 0, 'ranke_14'], ['Piesack', 0], ['Raupert', 0, 'sturm_14'], ['Piekel', 1, 'schwarm_19 schwarm_15']] }],
      verloren: ['Setz dich. Trink etwas Warmes. Die Kleinen sind selbst ganz erschrocken.'], rueck: 'Die Mitte wacht. Das bist jetzt du.',
    },
    berta: {
      wer: 'Berta Baumstark', name: 'Meisterin Berta', look: 'baeuerin', flag: 'zeichen_kraft', fn: 'baumstark', ort: 'Wurzelheim', typ: 'kraft', rang: 2, basis: 12, geld: 700, lehre: 'kraft_20', lohn: [['silbersiegel', 3], ['kraeutersud', 2]],
      ding: ['Omas Ringergürtel', 'Riecht nach Holz und Sieg. Passt dreimal um dich herum.'],
      stufen: [
        { will: ['Da ist ja mein Stein! Also du. Ich habe meine Schüler auf dich vorbereitet, aber die wollten lieber nach Hause.'], frage: 'Eine Runde? Nur bis einer liegt?', vor: ['Füße breit! Kinn runter! Und nicht auf den Teppich schwitzen, der ist neu!'],
          nach: ['PATSCH. Das war mein Rücken. Der kennt den Boden schon, die zwei duzen sich.', 'Nächste Woche stemme ich den Ofen. Dann reden wir noch mal.'], team: [['Taps', -1], ['Trippel', -1, 'sturm_15'], ['Fauch', 0], ['Knuff', 1, 'kraft_15']] },
        { will: ['Ich habe den Ofen gestemmt. Er steht jetzt im ersten Stock. Wir haben gar keinen ersten Stock.'], frage: 'Und jetzt bist du dran. Traust du dich?', vor: ['Meine Oma hat mal eine Eiche geworfen. Ich werfe dich. Das bleibt in der Familie.'],
          nach: ['Schon wieder ich! Der Boden sagt, er freut sich immer, wenn ich komme.', 'Halt mal jemanden aus deinem Team fest. Den Griff hier habe ich noch keinem gezeigt.'], team: [['Klopf', -1, 'erz_14'], ['Trippel', -1, 'sturm_15'], ['Taps', 0], ['Fauch', 0, 'kraft_14'], ['Knuff', 1, 'kraft_15']] },
        { will: ['Ich habe trainiert. Erst mit einem Stein, dann mit zwei. Dann hat Rohrbert gesagt, ich soll mal schlafen.', 'Also habe ich geschlafen. Acht Stunden! Jetzt bin ich UNSCHLAGBAR!'], frage: 'Eine letzte, ganz große Runde?', vor: ['Für Oma. Und für den Ofen!'],
          nach: ['Das war... komm her. Nein, drücken. Richtig drücken. SO.', 'Das ist Omas Ringergürtel. Sie hat ihn nie verloren. Ich auch nicht. Ich GEBE ihn. Das ist etwas anderes.'], team: [['Klopf', -1, 'erz_14'], ['Schuppmaul', -1], ['Taps', 0], ['Trippel', 0, 'sturm_15'], ['Fauch', 0, 'kraft_14'], ['Knuff', 1, 'kraft_20 kraft_15']] }],
      verloren: ['Liegst du bequem? Gut. So liegt man richtig. Und jetzt hoch mit dir, die Suppe ist warm.'], rueck: 'Stillhalten war schwerer als ringen.',
    },
    rohrbert: {
      wer: 'Rohrbert', name: 'Rohrmeister Rohrbert', look: 'koch', flag: 'zeichen_flut', fn: 'rohrbert', ort: 'Lianenfurt', typ: 'flut', rang: 3, basis: 14, geld: 820, lehre: 'flut_19', lohn: [['flutperle', 1], ['kraeutersud', 2]],
      ding: ['Rohrberts erster Hahn', 'Er ist verbogen, und es kommt nichts heraus. Reine Kunst.'],
      stufen: [
        { will: ['Psst. Es tropft wieder. Aber diesmal im Takt. Ich glaube, es tropft wegen dir.'], frage: 'Spielen wir eine Runde, bis der Eimer voll ist?', vor: ['Ich nenne es „Rohrbruch in drei Sätzen“. Du bist der dritte Satz.'],
          nach: ['Der Eimer ist voll. Und mein Kopf ist leer. Ein sehr reines Gefühl.', 'Ich muss umbauen. Mehr Bögen. Weniger Löcher.'], team: [['Plansch', -1, 'flut_14'], ['Wabbel', -1], ['Glubsch', 0], ['Glitsch', 1, 'flut_15']] },
        { will: ['Ich habe umgebaut! Das Wasser läuft jetzt erst nach oben, dann um die Ecke und dann in meinen Stiefel.'], frage: 'Willst du sehen, was noch daraus läuft?', vor: ['Achtung, ich drehe auf. Das ist kein Bild. Das ist ein Hahn.'],
          nach: ['Überschwemmung. Auf MEINER Seite. Ich müsste beleidigt sein, aber es glitzert so schön.', 'Pass auf, ich zeige jemandem aus deinem Team, wie man Wasser einen Kreis malen lässt.'], team: [['Holzzahn', -1, 'ranke_14'], ['Wabbel', -1, 'moder_14'], ['Matsch', 0], ['Glubsch', 0], ['Glitsch', 1, 'flut_15']] },
        { will: ['Mein Bruder war da. Er hat gesagt, mein Werk ist fertig. Ich habe eine Stunde geweint.', 'Dann habe ich die Rohre gefragt, und sie haben Nein gesagt.'], frage: 'Hilfst du mir beim letzten Strich?', vor: ['Alle Hähne. Gleichzeitig. Das hat noch keiner gehört, der dabei trocken geblieben ist.'],
          nach: ['Still. Hörst du? Jetzt ist es fertig. Ein einziger Tropfen, und der kam von mir.', 'Nimm den ersten Hahn, den ich je gebogen habe. Stell ihn nicht ans Wasser. Er hat Angst davor.'], team: [['Zwack', -1], ['Holzzahn', -1, 'ranke_14'], ['Matsch', 0], ['Plansch', 0, 'flut_16'], ['Glubsch', 0, 'moder_14'], ['Glitsch', 1, 'flut_19 flut_15']] }],
      verloren: ['Du tropfst. Stell dich auf das Gitter. So entstehen meine besten Arbeiten.'], rueck: 'Der Fleck links unten ist von mir. Absicht.',
    },
    wieke: {
      wer: 'Wieke Flaute', name: 'Hüterin Wieke', look: 'wieke', flag: 'zeichen_heide', fn: 'wieke', ort: 'Großwinden', typ: 'sturm', rang: 4, basis: 17, geld: 1300, lehre: 'sturm_19', lohn: [['goldsiegel', 1], ['kraeutersud', 3]],
      ding: ['Wiekes Hutfeder', 'Zeigt dorthin, wo jemand auf dich wartet. Oder nach Osten.'],
      stufen: [
        { will: ['Der Wind hat dich schon vor einer Stunde angekündigt. Er übertreibt gern. Er sagte, du wärst drei Meter groß.'], frage: 'Zeigst du mir, wie viel davon stimmt?', vor: ['Halt deinen Hut fest. Meinen habe ich angenäht.'],
          nach: ['Drei Meter. Mindestens.', 'Der Hut ist noch da. Nur das Futter fehlt.'], team: [['Plappel', -1], ['Pusteblum', -1, 'sturm_14'], ['Wusch', 0], ['Tschilp', 1, 'sturm_15']] },
        { will: ['Die Harfe spielt seit gestern eine neue Strophe. Keiner hat sie ihr beigebracht. Ich glaube, sie meint dich.'], frage: 'Kämpfen wir dazu?', vor: ['Rückenwind für mich, Gegenwind für dich. Morgen darf er tauschen.'],
          nach: ['Er hat schon heute getauscht. Auf den Wind ist Verlass. Nur nicht für mich.', 'Halt jemanden aus deinem Team in die Luft. Also bildlich. Ich zeige ihm, wie man eine Wolke aufmacht.'], team: [['Pusteblum', -1, 'sturm_14 ranke_14'], ['Schnäbel', -1], ['Plappel', 0, 'schall_14'], ['Flausch', 0, 'funke_14'], ['Tschilp', 1, 'sturm_15']] },
        { will: ['Ich wollte heute den vierten Flügel reparieren. Dann kam Wind auf, und ich dachte: Schade um den schönen Wind.'], frage: 'Nehmen wir ihn lieber für uns?', vor: ['Heute hält mich nichts. Dich hoffentlich schon.'],
          nach: ['Windstille. Ganz kurz. Hast du es gemerkt? Das macht er nur, wenn er Respekt hat.', 'Die Feder steckte dreißig Jahre an meinem Hut. Jetzt soll sie einmal dahin, wo sie hinzeigt.'], team: [['Pusteblum', -1, 'sturm_14 ranke_14'], ['Scharte', -1, 'erz_14'], ['Plappel', 0, 'schall_14'], ['Wusch', 0], ['Flausch', 0, 'funke_14'], ['Tschilp', 1, 'sturm_19 sturm_15']] }],
      verloren: ['Umgepustet. Das passiert hier auch Kühen. Bleib liegen, bis der Himmel aufhört, sich zu drehen.'], rueck: 'Der Hut ist echt. Die Frisur ist Wind.',
    },
    grautvornix: {
      wer: 'Grautvornix', name: 'Hüter Grautvornix', look: 'opa', flag: 'zeichen_kerze', fn: 'grautvornix', ort: 'Stelzenried', typ: 'schatten', rang: 5, basis: 19, geld: 1100, lehre: 'licht_20', lohn: [['goldsiegel', 1], ['klartee', 4]],
      ding: ['Der letzte Stummel', 'Von der Nacht, in der die Kerze ausging und gar nichts war.'],
      stufen: [
        { will: ['WER DA? Ach, du. Du sollst doch husten, bevor du hereinkommst. Hatten wir das nicht besprochen? Dann jetzt.'], frage: 'Ich übe gerade Mut. Darf ich das an dir machen?', vor: ['Ich mache die Augen auf. Beide. Gleichzeitig.'],
          nach: ['Zwischendurch hatte ich sie zu. Einmal. Zweimal. Aber am Ende waren sie offen!'], team: [['Husch', -1], ['Fädel', -1, 'schwarm_12'], ['Munkel', 0], ['Buh', 1, 'schatten_14']] },
        { will: ['Gestern bin ich im Dunkeln bis zur Speisekammer gegangen. Ohne Kerze! Nur mit zwei Laternen.'], frage: 'Noch eine Mutprobe?', vor: ['Buh. ...Das habe ich auch geübt.'],
          nach: ['Ich bin nicht weggelaufen. Merkst du das? Verloren und NICHT weggelaufen!', 'Ich gebe jemandem aus deinem Team etwas von meinem Licht ab. Es wird davon nicht weniger. Ich habe nachgezählt.'], team: [['Fädel', -1, 'schwarm_12'], ['Husch', -1, 'sturm_14'], ['Flämmlein', 0], ['Munkel', 0, 'traum_14'], ['Buh', 1, 'schatten_14']] },
        { will: ['Heute Nacht ist die Kerze ausgegangen. Einfach so. Es war stockfinster, und ich saß da, und dann kam...', 'Nichts. Es kam gar nichts. Da ist überhaupt nichts, wovor ich all die Jahre Angst hatte!'], frage: 'Kämpfst du mit mir? Bei wenig Licht?', vor: ['Mir graut vor nichts. Heute stimmt es fast.'],
          nach: ['Jetzt, wo es hell ist, sehe ich erst, wie groß deine sind. Zum Glück wusste ich das vorher nicht.', 'Der Stummel ist von dieser Nacht. Nimm du ihn. Ich komme eine Weile ohne aus. Bis um acht.'], team: [['Fädel', -1, 'schwarm_12'], ['Husch', -1, 'sturm_14'], ['Schnurr', 0], ['Munkel', 0, 'traum_14'], ['Flämmlein', 0, 'glut_14'], ['Buh', 1, 'schatten_19 schatten_14']] }],
      verloren: ['Habe ich etwa GEWONNEN? Das ist mir unheimlich. Setz dich zu mir, ich zünde noch eine an.'], rueck: 'Ich hatte die Augen auf! Fast immer.',
    },
    granita: {
      wer: 'Granita', name: 'Hüterin Granita', look: 'dame', flag: 'zeichen2', fn: 'granita', ort: 'Gipfeldorf', typ: 'fels', rang: 6, basis: 25, geld: 2000, lehre: 'fels_19', lohn: [['goldsiegel', 2], ['starksud', 1]],
      ding: ['Granitas Stolperstein', 'Der Kiesel, mit dem alles anfing. Bitte nicht hinlegen.'],
      stufen: [
        { will: ['Gestern bin ich vom Stuhl gefallen. Ich stand daneben.'], frage: 'Ich brauche Übung im Stehen. Hilfst du mir?', vor: ['Knie locker. Blick geradeaus. Und wer fällt, winkt.'],
          nach: ['(Sie winkt.)', 'Siehst du? Man kann auch mit Haltung liegen.'], team: [['Kuller', -1, 'erz_14'], ['Meck', -1], ['Grunzel', 0], ['Stößel', 1, 'fels_14']] },
        { will: ['Ich habe meinen Kreaturen beigebracht, wie man fällt. Jetzt fallen sie mit Absicht. Auf andere.'], frage: 'Stellst du dich einmal drunter?', vor: ['Steinschlag ist auch nur ein Berg, der zu dir will.'],
          nach: ['Alle umgefallen. In der richtigen Reihenfolge, immerhin.', 'Den schwersten Wurf, den ich kenne, gebe ich weiter. Vorsicht, er drückt in der Tasche.'], team: [['Buddel', -1, 'fels_14'], ['Sockel', -1, 'licht_14'], ['Meck', 0], ['Kullerkies', 0], ['Stößel', 1, 'kraft_15']] },
        { will: ['Heute bin ich den ganzen Tag noch nicht gefallen. Kein einziges Mal. Ich bin sehr nervös.'], frage: 'Bringen wir es hinter uns?', vor: ['Ich stehe. Merk dir das Bild. So siehst du mich nicht oft.'],
          nach: ['Da lag ich. Und weißt du, wer mir aufgeholfen hat? Du. Beim ersten Mal war es der Berg, und der hat einen ganzen Winter gebraucht.', 'Das ist der Kiesel, über den ich damals gestolpert bin. Ohne ihn stünde ich heute nicht hier.'], team: [['Buddel', -1, 'fels_14'], ['Knack', -1], ['Sockel', 0, 'licht_14'], ['Meck', 0], ['Kullerkies', 0], ['Stößel', 1, 'fels_19 kraft_15']] }],
      verloren: ['Unten? Gut. Da fängt jeder Berg an. Bleib sitzen, ich setze mich dazu.'], rueck: 'Kurz danach bin ich umgefallen.',
    },
    zapf: {
      wer: 'Kantor Zapf', name: 'Hüter Zapf', look: 'hf_zapf', flag: 'zeichen_frost', fn: 'hfZapf', ort: 'Hohenfrost', typ: 'frost', rang: 7, basis: 30, geld: 2700, lehre: 'frost_19', lohn: [['frostkristall', 1], ['starksud', 2]],
      ding: ['Zapfs Registerknopf', 'Darauf steht „Stimme der Freunde“. Er klemmt ein wenig.'],
      stufen: [
        { will: ['Es ist Post gekommen. Vom Publikum. Drei Karten mit „Bravo“ und eine mit „Meine Füße sind noch kalt“.'], frage: 'Man bittet um eine Zugabe. Spielst du mit?', vor: ['Wir beginnen im Stehen. Sitzen hat sich hier nicht bewährt.'],
          nach: ['Von vorn bis zum Schluss. Und der Schluss war ich.', 'Meine Finger sind warm. Das hatte ich lange nicht.'], team: [['Watschel', -1], ['Piep', -1, 'schall_14'], ['Zottel', 0], ['Heuler', 0], ['Eisblum', 1, 'frost_14']] },
        { will: ['Ich habe weitergeschrieben. Ein ganzes Stück, nur für dich. Es hat vier Sätze, und im dritten schneit es.'], frage: 'Wollen wir es uraufführen?', vor: ['Bitte erst am Ende klatschen. Oder frieren. Eins von beidem.'],
          nach: ['Du hast den Schluss verändert. Er ist besser so. Das gebe ich nur einmal zu.', 'Hat da gerade jemand aus deinem Team mitgesummt? Dem zeige ich etwas, das man sonst nur im Januar hört.'], team: [['Heuler', -1, 'frost_16'], ['Piep', -1, 'schall_14'], ['Zottel', 0], ['Bibber', 0], ['Watschel', 0], ['Eisblum', 1, 'frost_14']] },
        { will: ['Ich spiele heute zum ersten Mal mit allen Pfeifen. Auch mit der großen. An der hat sich immer der Winter festgehalten.'], frage: 'Ziehst du mit mir das letzte Register?', vor: ['Volles Werk. Halt dich an der Bank fest.'],
          nach: ['Hörst du das? Nichts. Aber diesmal ist es eine Pause und keine Stille. Das ist ein großer Unterschied.', 'Nimm den Registerknopf. „Stimme der Freunde“ steht darauf. Er klemmt ein wenig. Freunde tun das.'], team: [['Heuler', -1, 'frost_16'], ['Polarfux', -1, 'licht_14'], ['Piep', 0, 'schall_14'], ['Zottel', 0], ['Bibber', 0], ['Eisblum', 1, 'frost_19 frost_14']] }],
      verloren: ['Schön verloren. Sehr sauber im Ausklang. Setz dich ans Rohr, da kommt warme Luft.'], rueck: 'Bitte im Stehen betrachten.',
    },
    resa: {
      wer: 'Resa Nanz', name: 'Hüterin Resa Nanz', look: 'frau', flag: 'zeichen3', fn: 'resonanz', ort: 'Pilzgarten', typ: 'schall', rang: 8, basis: 31, geld: 2900, lehre: 'schall_20', lohn: [['goldsiegel', 3], ['starksud', 1]],
      ding: ['Resas Stimmgabel', 'Schlag sie an, wenn du dich verläufst. Resa hört dich.'],
      stufen: [
        { will: ['Sag nichts. Ich habe dich am Schritt erkannt. Links bist du ein bisschen lauter geworden.'], frage: 'Darf ich hören, was aus dir geworden ist?', vor: ['Ich mache die Augen zu. Das ist keine Höflichkeit. Ich höre so besser.'],
          nach: ['Dein Sieg klingt heller als beim letzten Mal. Damals war noch Angst dabei, ein tiefes F.'], team: [['Rufel', -1], ['Zirp', -1, 'schwarm_12'], ['Bimmel', 0], ['Winsel', 0, 'schall_14'], ['Wumms', 1]] },
        { will: ['Der Saal wiederholt noch immer unseren letzten Kampf. Ganz leise, hinten links. Ich verliere jedes Mal.'], frage: 'Geben wir ihm etwas Neues zum Wiederholen?', vor: ['Diesmal singt der Raum mit. Ich habe ihn darum gebeten.'],
          nach: ['Jetzt verliere ich dort hinten zweistimmig. Es ist eigentlich ganz schön.', 'Bring jemanden her, der gut zuhört. Ich schlage einen Ton an, und er behält ihn.'], team: [['Rufel', -1, 'schall_16'], ['Rassel', -1, 'moder_14'], ['Bumm', 0], ['Dong', 0, 'erz_14'], ['Winsel', 0], ['Wumms', 1, 'funke_15']] },
        { will: ['Ich höre seit Tagen etwas, das ich nicht kenne. Ganz fern, und es kommt näher. Es klingt nach dir, nur größer.'], frage: 'Finden wir heraus, was es ist?', vor: ['Alle Stimmen. Keine wartet auf die andere.'],
          nach: ['Das war es. Das war der Ton. Den hört man nur, wenn zwei sich wirklich kennen.', 'Die Stimmgabel gehört dir. Schlag sie an, wenn du einmal nicht weißt, wo du bist. Dann weiß wenigstens ich es.'], team: [['Rufel', -1, 'schall_16'], ['Rassel', -1, 'moder_14'], ['Wimmer', 0, 'schatten_14'], ['Bumm', 0], ['Dong', 0, 'erz_14'], ['Wumms', 1, 'schall_20 funke_15']] }],
      verloren: ['Du bist verklungen. Das ist nicht weg, das ist nur leise. Setz dich in den Nachhall, der ist warm.'], rueck: 'Schau lange hin. Dann hörst du uns lachen.',
    },
    vera: {
      wer: 'Vera Gessen', name: 'Meisterin Vera Gessen', look: 'oma', flag: 'zeichen_fund', fn: 'veraGessen', ort: 'Fundhafen', typ: 'traum', rang: 9, basis: 37, geld: 3400, lehre: 'traum_20', lohn: [['lichtsplitter', 1], ['weckwurz', 2]],
      ding: ['Taschentuch mit Knoten', 'Damit du Vera nicht vergisst. Umgekehrt hat es schon geholfen.'],
      stufen: [
        { will: ['Ja bitte? Kennen wir uns? Hier steht: „Nett. Hat gewonnen. Will bestimmt noch mal.“ Das ist meine Schrift.'], frage: 'Und? Willst du noch mal?', vor: ['Ich nehme die hier. Oder die. Ach, ich nehme alle, dann habe ich keine vergessen.'],
          nach: ['Das schreibe ich gleich dazu. „Hat WIEDER gewonnen.“ Zweimal unterstrichen. Womit eigentlich? Da war doch ein Stift.'], team: [['Riffast', -1, 'fels_14'], ['Rostfleck', -1, 'erz_14'], ['Krüglein', 0], ['Klabaut', 0], ['Merk', 1, 'traum_15']] },
        { will: ['Gut, dass du kommst! Ich habe den ganzen Tag auf jemanden gewartet und wusste nicht, auf wen.'], frage: 'Könntest du es gewesen sein?', vor: ['Meine Kreaturen merken sich alles für mich. Dafür merke ich mir ihre Namen. Meistens.'],
          nach: ['Ich wusste, dass ich verliere. Es stand auf dem Zettel. Unter „Milch“.', 'Jemand aus deinem Team darf in mein ältestes Regal greifen. Was er findet, war dann schon immer seins.'], team: [['Riffast', -1, 'fels_14'], ['Rostfleck', -1, 'erz_14'], ['Perlmuta', 0, 'licht_14'], ['Runzel', 0, 'traum_14'], ['Klabaut', 0], ['Merk', 1, 'traum_15']] },
        { will: ['Nicht setzen, das ist der Stuhl vom Montag. Ich wollte dir etwas sagen. Ich habe mir extra einen Knoten gemacht.', 'Ah. Jetzt. Ich habe heute früh deinen Namen gewusst. Ohne Zettel!'], frage: 'Kämpfen wir, solange ich ihn noch weiß?', vor: () => [SP.name + '! Siehst du? Noch da.'],
          nach: () => [SP.name + '. Immer noch da. Das ist mir seit Jahren nicht passiert.', 'Hier, das Taschentuch mit dem Knoten. Mir hat er geholfen. Jetzt brauchst du ihn, damit du mich nicht vergisst.'], team: [['Riffast', -1, 'fels_14'], ['Truhgrimm', -1, 'schatten_20'], ['Perlmuta', 0, 'licht_14'], ['Uraltus', 0, 'traum_14'], ['Rostfleck', 0, 'erz_14'], ['Angedenk', 1, 'traum_20 traum_15']] }],
      verloren: ['Habe ich gewonnen? Wie schön. Gegen wen? Ach, du Armes. Komm, hier liegt irgendwo Tee.'], rueck: 'Wer sind die alle? Nett.',
    },
    lotte: {
      wer: 'Lotte Lenz', name: 'Hüterin Lotte Lenz', look: 'lottelenz', flag: 'zeichen_kueste', fn: 'moeweLotte', ort: 'Fundhafen', typ: 'flut', rang: 10, basis: 38, geld: 3900, lehre: 'flut_20', lohn: [['flutperle', 1], ['goldsiegel', 3]],
      ding: ['Kleine Möwe Sieben', 'Das Schiff steht gerade. Nur die Flasche ist schief.'],
      stufen: [
        { will: ['Moin! Die Möwe hat sich heute Nacht bewegt. Einen Fingerbreit. Nach oben! Oder ich bin gerutscht.'], frage: 'Machen wir so viel Welle, dass sie es noch mal tut?', vor: ['Alle Mann nach links! Also dahin, wo die Decke ist!'],
          nach: ['Ein Fingerbreit zurück. Das warst du.', 'Egal. Der Kaffee steht jetzt zum ersten Mal gerade.'], team: [['Krakeel', -1, 'sturm_14'], ['Paddel', -1], ['Gründel', 0], ['Tintling', 0], ['Gleitwog', 1, 'flut_14']] },
        { will: ['Ich habe eine neue Mannschaft angeheuert. Die alte war nach dem letzten Mal seekrank. Fische. Seekrank!'], frage: 'Soll ich dir die Neuen vorstellen?', vor: ['Festhalten! An irgendwas! Nur nicht an mir, ich halte mich auch gerade fest!'],
          nach: ['Mann über Bord. Frau auch. Und der Eimer.', 'Dafür zeige ich jemandem aus deinem Team, wie man ein Riff überredet. Man muss nur schneller sein als das Riff.'], team: [['Paddel', -1, 'fels_14'], ['Krakeel', -1, 'sturm_14'], ['Schlüpf', 0, 'funke_14'], ['Wabbel', 0], ['Tintling', 0], ['Gleitwog', 1, 'flut_14']] },
        { will: ['Heute ist Springflut. Einmal im Jahr hebt sie uns fast an. Fast! Ich habe schon mal die Flagge gebügelt.'], frage: 'Gibst du uns den Rest Schwung?', vor: ['Möwe Sieben, klar zum Ablegen! Im Liegen!'],
          nach: ['Sie ist geschwommen! Drei Sekunden lang! Hast du es gesehen? Drei Sekunden war ich richtig Kapitänin!', 'Ich habe sie dir nachgebaut, in einer Flasche. Das Schiff ist gerade geworden. Dafür ist jetzt die Flasche schief.'], team: [['Paddel', -1, 'fels_14'], ['Krakeel', -1, 'sturm_14'], ['Schlüpf', 0, 'funke_14'], ['Wabbel', 0, 'moder_14'], ['Tintling', 0], ['Gleitwog', 1, 'flut_20 flut_14']] }],
      verloren: ['Gestrandet. Willkommen im Verein. Hier ist Suppe. Pass auf, sie läuft nach rechts.'], rueck: 'Das Bild hängt schief? Nein. Genau richtig.',
    },
    spieglinde: {
      wer: 'Spieglinde', name: 'Hüterin Spieglinde', look: 'spieglinde', flag: 'zeichen_sand', fn: 'spieglinde', ort: 'Tausendtor', typ: 'licht', rang: 11, basis: 40, geld: 4100, lehre: 'traum_19', lohn: [['lichtsplitter', 1], ['goldsiegel', 3]],
      ding: ['Der ehrliche Spiegel', 'Der einzige aus dem ganzen Haus, der nichts umdreht.'],
      stufen: [
        { will: ['Du bist wieder da. Und du bist auch wieder da. Einer von euch darf sich setzen.'], frage: 'Kämpfst du noch einmal? Es antwortet bitte nur das Original.', vor: ['Rechts ist links. Vorn bin ich. Der Rest ergibt sich.'],
          nach: ['Im Spiegel habe ich gewonnen. Ich wollte es nur erwähnen.'], team: [['Krüglein', -1, 'schatten_14'], ['Glitz', -1, 'erz_14'], ['Flimmer', 0], ['Merk', 0], ['Munkel', 1, 'traum_14']] },
        { will: ['Die Falsche ist vom Meer zurück. Sie ist braun geworden. Jetzt kann uns wirklich jeder unterscheiden. Furchtbar.'], frage: 'Lenkst du mich ab?', vor: ['Ich habe meine Kreaturen neu aufgestellt. Von rechts nach links. Oder so herum.'],
          nach: ['Verloren, nerolrev. Von beiden Seiten gleich hässlich.', 'Stell jemanden aus deinem Team vor den großen Spiegel. Was ihm drüben gelingt, kann er danach auch hier.'], team: [['Splitter', -1, 'fels_14'], ['Krüglein', -1, 'schatten_14'], ['Flimmer', 0, 'funke_15'], ['Funkelkorn', 0, 'licht_14'], ['Munkel', 0, 'traum_14'], ['Glitz', 1, 'licht_15']] },
        { will: ['Die Falsche und ich haben gelost, wer heute gegen dich antritt. Sie hat verloren. Oder gewonnen. Wir sind uns nicht einig.'], frage: 'Willst du wissen, welche von uns gerade vor dir steht?', vor: ['Dann schau genau hin. Ein Spiegelbild hört nie als Erstes auf.'],
          nach: ['Gewonnen hast du übrigens gegen das Original. Die andere hätte jetzt noch weitergelächelt.', 'Nimm den Handspiegel. Er zeigt genau das, was da ist. Mir war er immer zu unheimlich.'], team: [['Splitter', -1, 'fels_14'], ['Trugbild', -1, 'traum_19'], ['Krüglein', 0, 'schatten_14'], ['Flimmer', 0, 'funke_15'], ['Munkel', 0, 'traum_14'], ['Glitz', 1, 'licht_08 licht_15']] }],
      verloren: ['Keine Sorge. Im Spiegel stehst du noch.'], rueck: 'Eine von mir musste draußen bleiben.',
    },
    fay: {
      wer: 'Fay Erabend', name: 'Hüterin Fay Erabend', look: 'schicht_fay', flag: 'zeichen_asche', fn: 'fayErabend', ort: 'Hammerglut', typ: 'glut', rang: 12, basis: 49, geld: 4600, lehre: 'kraft_19', lohn: [['glutkern', 1], ['starksud', 3]],
      ding: ['Fays Stechkarte', 'Dreißig Jahre Anfang. Und eine einzige Zeile Ende.'],
      stufen: [
        { will: ['Da ist ja meine Ablösung! Ich weiß, ich weiß. Du bist nicht die Ablösung. Ich sage es nur so gern.'], frage: 'Machen wir eine Überstunde?', vor: ['Handschuhe an. Helm auf. Und wenn es zischt, war ich das.'],
          nach: ['Das Werkstück ist missraten. Also ich. Zurück in den Ofen mit mir.'], team: [['Rußkäfer', -1, 'glut_14'], ['Klopf', -1], ['Zunder', 0], ['Flämmlein', 0], ['Glutklecks', 1, 'fels_14']] },
        { will: ['Im Schichtplan steht seit heute eine neue Zeile: „Revanche“. Ich habe sie selbst hineingeschrieben. Mit Tinte! Da kann man nichts machen.'], frage: 'Dienst ist Dienst. Bist du bereit?', vor: ['Der Kessel hat Druck. Ich habe Druck. Jetzt kriegst du auch welchen.'],
          nach: ['Geplatzt. Nicht schlimm, dafür gibt es Flicken.', 'Ich zeige jemandem aus deinem Team, wie man zuschlägt, ohne dass der Amboss beleidigt ist.'], team: [['Rostfleck', -1, 'erz_14'], ['Asching', -1, 'moder_14'], ['Rußkäfer', 0, 'glut_14'], ['Klopf', 0], ['Trotzflamm', 0], ['Glutklecks', 1, 'fels_14']] },
        { will: ['Ich habe heute frei. Den ganzen Tag. Ich bin um sechs aufgestanden, habe mich angezogen und bin hergekommen. Zum Spaß!'], frage: 'Kämpfst du mit mir? In meiner Freizeit?', vor: ['Kein Dienst, keine Stechuhr. Nur wir und sehr viel Feuer.'],
          nach: ['So fühlt sich das an? Verlieren, und danach muss keiner einen Bericht schreiben?', 'Hier, meine Stechkarte. In der letzten Zeile steht „Feierabend“. Die soll jemand haben, der weiß, was das wert ist.'], team: [['Rostfleck', -1, 'erz_14'], ['Asching', -1, 'moder_14'], ['Zunder', 0, 'glut_16'], ['Trotzflamm', 0], ['Klopf', 0], ['Glutklecks', 0, 'fels_14']] }],
      verloren: ['Überhitzt. Setz dich in den Sessel. Ja, in MEINEN. Irgendwer muss ihn ja einsitzen.'], rueck: 'Gemalt nach Feierabend.',
    },
    saeusel: {
      wer: 'Säusel', name: 'Säusel', look: 'saeusel', flag: 'zeichen_still', fn: 'saeuselHalle', ort: 'Die Stille', typ: 'schatten', rang: 13, basis: 42, geld: 4400, lehre: 'schatten_19', lohn: [['frostkristall', 1], ['goldsiegel', 4]],
      ding: ['Säusels Radiergummi', 'Für die letzte Seite gedacht. Unbenutzt. Dabei bleibt es.'],
      stufen: [
        { will: ['Ich habe geübt. Das Lautsein. Gestern habe ich „Guten Morgen“ gesagt. Zu einem Baum. Er ist erschrocken.'], frage: 'Üben wir noch ein bisschen?', vor: ['Los. ...War das laut genug?'],
          nach: ['Ich glaube, ich habe gelacht. Kurz. Falls du etwas gehört hast.'], team: [['Frosthauch', -1, 'frost_14'], ['Grauwelp', -1], ['Pirsch', 0], ['Buh', 0, 'schatten_14'], ['Stillmar', 1, 'traum_14']] },
        { will: ['Resa war hier. Sie sagt, man ruft nicht mit dem Hals. Man ruft mit dem Bauch. Ich wusste nicht, dass meiner das kann.'], frage: 'Hörst du zu, wenn ich rufe?', vor: ['LOS! ...Entschuldigung.'],
          nach: ['Es hat gehallt. Bis ganz nach hinten. Und niemand hat sich beschwert.', 'Ich kenne einen Schnitt, den man nicht hört. Jemand aus deinem Team darf ihn haben. Ich brauche ihn nicht mehr so oft.'], team: [['Frosthauch', -1, 'frost_14'], ['Grimasso', -1], ['Grauwelp', 0], ['Pirsch', 0, 'schatten_15'], ['Buh', 0, 'schatten_14'], ['Stillmar', 1, 'traum_14']] },
        { will: ['Ich war vierzig Jahre leise, damit nichts aufwacht. Jetzt ist alles wach. Und es ist schön.', 'Heute habe ich jemanden dabei, der trommelt.'], frage: 'Machen wir Krach?', vor: ['EINS! ZWEI! DREI! VIER!'],
          nach: ['Meine Ohren pfeifen. Ist das normal? Es ist wunderbar.', 'Das ist mein Radiergummi. Er war für die letzte Seite gedacht. Ich habe ihn nie benutzt. Pass auf, dass es so bleibt.'], team: [['Frosthauch', -1, 'frost_14'], ['Bumm', 0, 'schall_14'], ['Grauwelp', 0], ['Pirsch', 0, 'schatten_15'], ['Buh', 0, 'schatten_14'], ['Stillmar', 1, 'schatten_19 traum_14']] }],
      verloren: ['Du bist ganz still. Das kenne ich. Das geht vorbei. Ich bleibe so lange sitzen.'], rueck: 'ICH WAR HIER.',
    },
  };
  const H_IDS = Object.keys(HUETER), VON_FN = {}; for (const h of H_IDS) VON_FN[HUETER[h].fn] = h;

  // ===================================================================
  // DIE LEUTE AUF DEN WEGEN: id: [Satz vor der Revanche, Satz danach]. Jeder erzählt da weiter, wo er aufgehört hat
  // ===================================================================
  const TRAINER = {
    // Grünwirr
    sammler1: ['Neuer Eintrag in meiner Chronik: DU. Mit Bild! Es ist ein Strichmännchen, aber es kämpft gut.', 'Ich zeichne dir noch einen Umhang dazu. Den hast du dir verdient.'],
    leise1: ['Pssst. Ich habe geübt. Ich schleiche jetzt so leise, dass ich mich selbst nicht mehr finde.', 'Gefunden hast du mich trotzdem. Und jetzt weiß ich endlich wieder, wo ich bin.'],
    sammler2: ['Inzwischen habe ich vier gebunden! Gut, eine davon ist mir nur nachgelaufen.', 'Vier reichen also auch nicht. Ich schreibe mir das auf. Bei vier.'],
    schueler1: ['Ich kann den Reim jetzt rückwärts! Wacht Mitte die, lacht rechts, gähnt links!', 'Rückwärts hilft er auch nicht. Dafür gähnt jetzt die ganze Halle.'],
    schueler1b: ['Die Linke schläft jetzt durch! Ich habe ihr ein Kissen aus Moos gemacht. Seitdem bin ich SO ausgeruht.', 'Jetzt ist sie wieder wach. Das war ich. Ich habe gejubelt. Aus Versehen, ich hatte ja gar nicht gewonnen.'],
    schueler1c: ['Meine Raupen sind jetzt Falter. Das Hüten ist seitdem schwieriger. Vor allem nach oben.', 'Einer sitzt auf deinem Hut. Er sagt, er bleibt. Schreib ihm bitte ab und zu, wie es ihm geht.'],
    'g:flussaue2': ['Neuer Köder, neuer Plan. Der Köder ist Käse. Der Plan ist auch Käse.', 'Wenigstens riecht es hier jetzt nach Picknick.'],
    'g:tempelhain3': ['Hier ist immer noch nichts. Nur mehr davon. Ich habe extra ein Schild aufgestellt. Da steht auch nichts drauf.', 'Gut. Vielleicht ist da ein kleines bisschen was.'],
    'g:tempel14': ['Neun Jahre Radieren gibt Arme wie Brückenseile. Willst du mal sehen?', 'Links bin ich stärker. Rechts habe ich immer nur gepustet.'],
    'g:liegeriese6': ['Ich balanciere jetzt mit zwei Kreaturen auf den Schultern. Und einer Suppe. Die Suppe ist das Schwierige.', 'Die Suppe ist unten. Ich bin oben. Ich zähle das als Erfolg.'],
    'g:liegeriese4': ['Der Preis für den Baum ist umgefallen. Es hat wieder keiner mitgekriegt. Ich bin sehr stolz.', 'Und diese Niederlage? Bitte auch niemandem erzählen. Es geht um den Ruf.'],
    'g:liegeriese5': ['Die Käfer haben mich zum Zählwart gewählt. Einstimmig. Es waren tausend Stimmen, ich habe sie gezählt.', 'Rücktritt! Sagt Käfer dreizehn. Der bin aber ich.'],
    schueler_k: ['Gestern habe ich gegen mich gewonnen! Na ja, unentschieden. Heute bist du dran.', 'Plumps. Berta sagt, ich falle inzwischen sehr rund.'],
    schueler_k2: ['Der Baum hat jetzt Äste. Das ist ungerecht, ich habe nur zwei Arme. Du bist mein Ausgleich!', 'Gut. Dann stemme ich ab morgen etwas, das kleiner wird. Ein Brot zum Beispiel.'],
    schueler_f: ['Rohrbert sagt, ich bin jetzt fast dicht! Nur bei Aufregung nicht. Und ich bin SO aufgeregt!', 'Tropf. Tropf. Das sind Freudentränen. Glaube ich.'],
    schueler_f2: ['Mein neues Gedicht heißt „Der Eimer“. Es ist noch nicht voll. Willst du den Anfang hören? Zu spät!', '„Hier steht ein Eimer. Er gehört keiner.“ Am Schluss arbeite ich noch.'],
    // Nebelmoor
    'g:schilfsee4': ['Ich habe den Ausgang gefunden! Dann bin ich noch mal umgedreht, um es allen zu erzählen.', 'Wo war er jetzt noch gleich? Irgendwo bei einem Schilf.'],
    'g:altried3': ['Das Loch ist geflickt! Jetzt kommt kein Wasser mehr rein. Aber auch keins mehr raus.', 'Man könnte es als Badewanne verkaufen. An sehr mutige Leute.'],
    'g:turm14': ['Blubb blubb. Verzeihung. Das sollte heißen: Ich habe Unterricht genommen. Bei einem Fisch.', 'Blubb. Der Fisch hatte auch noch nie gewonnen, hat er gesagt.'],
    'g:torfstich5': ['Laut Vertrag steht mir einmal im Jahr eine Revanche zu. Ich nehme sie jetzt. Mit Kaffee.', 'Dann lese ich das Kleingedruckte. Vielleicht gibt es zwei.'],
    'g:moorlager3': ['Einundzwanzig Minuten Schweigen! Neuer Rekord! Und wem erzähle ich davon? DIR. Schon ist er weg.', 'Ich sage jetzt nichts mehr. Außer: Das war knapp.'],
    'g:moorlager4': ['Ich habe einen neuen Radiergummi. Erdbeere. Die Seiten sind jetzt leer, riechen aber herrlich.', 'Dich kriegt man nicht weg. Nicht einmal mit Erdbeere.'],
    'g:treibwiese2': ['Die Wiese und ich haben uns geeinigt. Sie fährt, ich rufe „Alle einsteigen!“. Bisher ist nur ein Frosch gekommen.', 'Der Frosch will auch kein Geld bezahlen. Ich sehe da ein Muster.'],
    'g:treibwiese4': ['Karte Nummer zwölf ist fertig! Der See hat sie gelesen und ist sofort ein Stück nach links gerückt.', 'Ich zeichne ab jetzt mit Bleistift. Und mit sehr viel Geduld.'],
    'g:treibwiese5': ['Ich habe Gesa gesagt, hier sei nichts. Sie hat gefragt, wie groß das Nichts ist. Ich habe die Arme ausgebreitet.', 'Jetzt will sie das Nichts sehen. Ich brauche bis morgen eins.'],
    schueler_m: ['W-w-wieder du? Gut. Diesmal lasse ich ein Auge offen. Das mutigere.', 'Es hat alles gesehen. Es möchte jetzt auch wieder zu.'],
    schueler_m2: ['Ich habe eine Kerze gezogen, die aussieht wie du. Sie tropft links. Mal sehen, ob du das auch machst!', 'Kein Tropfen. Dann muss ich noch einmal an den Hut.'],
    schueler_m3: ['Ich habe jetzt einen Wecker. Er schläft auch. Los, weck uns beide!', 'Er hat geklingelt! Vor Schreck. Jetzt sitzt er da und traut sich nicht mehr einzunicken.'],
    // Stufenland
    'g:nebeltreppeζ': ['Ich habe jetzt alles festgebunden. Meine Tasche, meine Mütze, meine Siegesgewissheit.', 'Der Knoten hat gehalten. Die Siegesgewissheit nicht.'],
    'g:nebeltreppeε': ['Der Schrank steht oben! Jetzt soll er wieder runter. Er war für unten gedacht.', 'Weißt du, was das Schlimmste ist? Es ist noch ein zweiter bestellt.'],
    'g:nebeltreppeδ': ['Heute ging die Treppe geradeaus. Den ganzen Vormittag! Ich traue ihr nicht. Und dir auch nicht.', 'Siehst du? Kaum verliere ich, biegt sie wieder ab.'],
    'g:spiegelhofκ': ['Alles blitzblank. Man kann sich dreihundertmal beim Verlieren zusehen. Dich, meine ich! DICH!', 'Dreihundertmal ich. Und jedes Mal gucke ich gleich dumm.'],
    'g:windgratδ': ['Eeeiiiiiin... Ich atme seit heute Morgen ein. Jetzt kann es losgehen!', 'Aaaaauuuus. Das tat gut. Der Drachen ist jetzt in einem anderen Tal.'],
    'g:drehhofλ': ['Auf die Minute genau. Ich habe diese Revanche für heute aufgezogen wie einen Wecker.', 'Dann eben Schlummertaste. Neun Minuten, dann sehen wir weiter.'],
    'g:drehhofκ': ['Ich habe vorher nichts gegessen. Diesmal bin ich bereit! Dreh dich!', 'Jetzt ist mir schlecht UND ich habe Hunger. Das ist neu.'],
    'g:archivζ': ['(Er hält einen Zettel hoch. „NOCH MAL?“ steht darauf. Auf der Rückseite: „BITTE“.)', '(Er sucht lange nach dem passenden Zettel. Auf ihm steht: „OH.“)'],
    'g:archivε': ['Ich habe dich umsortiert. Du stehst jetzt unter „Kommt wieder“. Das Regal war bisher leer.', 'Fach voll. Ich muss ein größeres bestellen. LEISE bestellen.'],
    'g:gipfelθ': ['Es hat aufgehört zu schneien! Vorhin! Kurz! Ich habe vor Schreck weitergeschippt.', 'Da kommt schon wieder was runter. Ach nein. Das war mein letztes Fünkchen Hoffnung.'],
    'g:gipfelη': ['Neue Glocke! Hör mal! BOM! Statt BIM. Es liegt am Rührlöffel, der noch drinsteckt.', 'Bem. Ich nehme den Löffel wieder raus.'],
    'g:rueckgrat24': ['Ich habe nachgezählt. Es sind zwei Stufen mehr, wenn man wütend geht. Und ich bin WÜTEND gegangen.', 'Du gehst einfach und kommst an. Das ist fast unhöflich.'],
    'g:rueckgrat25': ['Ich stehe jetzt auf dem ANDEREN Bein. Ganz neues Gefühl. Fast wie Urlaub.', 'Au. Kribbeln. Von links. Das kenne ich noch gar nicht.'],
    'g:zungengrat2': ['Mein Anlauf ist jetzt so lang, dass ich unterwegs Mittag machen muss. Aber DANN!', 'Zu viel Mittag. Ich bin quasi gerollt.'],
    'g:zungengrat3': ['Neuer Befund! Die Zunge ist gesund. Sie langweilt sich nur. Bieten wir ihr etwas!', 'Sie hat gezuckt! Ganz hinten! Ich notiere: Schadenfreude.'],
    'g:zungengrat4': ['Heute hatte ich eine Regenwolke dran. Zwei Stunden! Jetzt bin ich nass, aber glücklich.', 'Man soll sie wieder freilassen. Dich lasse ich auch frei.'],
    'g:wendelstein4': ['Ich laufe jetzt rückwärts! Dann ist rauf runter, und runter ist auch runter. Moment.', 'Mir ist schwindlig. Zum Glück bin ich in einem Turm und kann nur gegen Wände laufen.'],
    'g:wendelstein5': ['Der Turm hat sich heute bedankt. Mit einem Nieser. Ich habe seitdem Mörtel im Ohr.', 'Was sagst du? Ach so, verloren. Ich dachte, du sagst Gesundheit.'],
    'g:wendelstein3': ['Der Schrank ist immer noch unterwegs. Ich habe inzwischen das Kleid vergessen, das hineinsollte. Kämpfen wir.', 'Falls Sie den Träger sehen: Ich möchte umtauschen. In eine Kommode.'],
    schueler2: ['Seit gestern falle ich mit Rolle! Das ist die nächste Stufe. Schau!', 'Rolle vorwärts. Rolle seitwärts. Und die Halle hat leider auch Ecken.'],
    schueler2b: ['Ich übe jetzt mit Kürbissen. Die Halle riecht ein bisschen nach Suppe. Dich würde ich fangen! Vielleicht!', 'Gefangen! Nein. Das war mein eigener Fuß.'],
    schueler2c: ['Heute früh war ich als Erster oben! Es war dann aber der falsche Berg.', 'Eine hat mir zugenickt. Oder sie hat geschluckt. Ich nehme das Nicken.'],
    // Tieflicht
    'g:tropfsteinδ': ['Ich habe heute einen Edelstein gefunden! Er war aus Zucker und hat meinem Enkel gehört.', 'Glück ist, wenn einem trotzdem jemand den Helm aufhebt. Danke.'],
    'g:tropfsteinζ': ['Diesmal sage ich zu meinem Echo etwas anderes. ICH VERLIERE! Liere! Iere! So. Jetzt ist es verwirrt.', 'Es hatte recht. Recht. Echt. Ich gehe da nicht mehr hin.'],
    'g:kristallhalleκ': ['Ich habe den Kristallen Namen gegeben. Damit sie wissen, dass man sie vermissen würde. Der da heißt Uwe.', 'Uwe hat geleuchtet. Für DICH. Ich muss mit Uwe reden.'],
    'g:echogrotteη': ['Die Fledermäuse haben mir ihren Schlachtruf beigebracht! Hör zu! ... Du hörst nichts? Er ist sehr hoch.', 'Sie lachen. Das höre sogar ich.'],
    'g:echogrotteθ': ['Ich war schon draußen, weißt du? Es war hell und voller Leute. Da habe ich mich auch verlaufen.', 'Hier unten verliert man wenigstens immer an derselben Stelle.'],
    'g:unterflussε': ['Ich habe das Floß gewendet. Jetzt fließt der Fluss in die andere Richtung. Fühlt sich jedenfalls so an.', 'Und wieder treibe ich ab. Winkst du mal? Danke.'],
    'g:unterflussη': ['Sechsmal im Kreis! Aber diesmal andersherum. Man lernt ja dazu.', 'Vielleicht liegt es am Paddel. Es ist ein Löffel. Ein großer.'],
    'g:schwarzerseeζ': ['(Er zeigt auf dich. Er zeigt auf sich. Er macht eine Faust. Er lächelt.)', '(Er verbeugt sich so tief, dass sein Hut ins Wasser fällt. Er schweigt sehr laut.)'],
    'g:schwarzerseeε': ['Fünf Minuten! Ich schaffe jetzt fünf Minuten! Ich habe schon angefangen, also beeil dmmmmpf!', 'PUUUH. Vier Minuten fünfzig. Das war knapp. Der Kampf ja eher nicht.'],
    'g:stilleε': ['... ... ... ?', '... ...!! ... Tschuldigung.'],
    'g:stilleζ': ['Pst. (Er zeigt stolz auf seine Füße. Er trägt jetzt Socken. Gestrickte.)', 'Psssst. (Eine Socke hat ein Loch. Er zieht es dezent zu.)'],
    'g:schlaf14': ['Schon wieder du? Ich träume wohl in Folgen. Was ist denn beim letzten Mal passiert? Sag nichts.', 'Vorhersehbares Ende. Aber schöne Farben. Schnarch.'],
    'g:zwillingsschachtη': ['Anna. Renner. Mein Bruder heißt Otto. Gut, dass du das jetzt weißt. Regal, lager! Los!', 'Sieger bist du, vorwärts gelesen. Rückwärts bist du „regeis“. Das tröstet mich.'],
    'g:zwillingsschachtγ': ['Mein Spiegelbild hat um Aufschub gebeten. Sein Arm tut weh. Meiner komischerweise auch.', 'Es verbeugt sich. Vor dir. Nicht vor mir. Verräter.'],
    'g:zwillingsschachtε': ['Wir haben uns ausgesprochen, mein Spiegelbild und ich. Es klettert, ich kämpfe. Arbeitsteilung!', 'Oben jubelt jemand. Das ist gemein.'],
    'g:schneckenmoorζ': ['Durchbruch! Rückwärts trägt der Schleim VIERZEHN Schneckenlängen! Ich habe leider keine Hände frei, sie kleben.', 'Bitte zieh kurz an meinem Ärmel. Fester. Danke. Der Ärmel gehört jetzt dir.'],
    'g:schneckenmoorδ': ['Ich habe trainiert! Die Schnecke habe ich heute überholt! Bergab. Sie schlief.', 'Sie ist aufgewacht. Sie ist VOR mir. Wie macht sie das?'],
    'g:schneckenmoorε': ['Neues Buch! In dem steht zu jedem Pilz nur „Mmh“. Ein sehr gutes Buch. Woher hast du eigentlich diesen Fleck?', 'Auf Seite neunzig steht „Mmh, oh“. Ich höre auf zu kochen.'],
    schueler3: ['Eins, zwei, drei, vier, FÜNF! Siehst du? Die Fünf ist jetzt dabei!', 'Gibt es etwa noch eine Sechs? Das sagt einem ja keiner!'],
    schueler3b: ['Inzwischen treffe ich den hohen Ton. Manchmal trifft er auch mich. Ohren zu!', 'DAS war er! Hast du ihn gehört? Ach so. Ohren zu. Stimmt.'],
    schueler3c: ['Gestern hat das Echo ZUERST gerufen! Ich war so erschrocken, dass ich nicht geantwortet habe. Jetzt schmollt es.', 'Es hat wieder etwas gesagt! „Verloren.“ Aber es klang sehr herzlich.'],
    // Splitterküste
    'g:klippenwegδ': ['Das Wasser war kalt. Ich habe es angewärmt. Mit Springen. Jetzt springst aber mal DU!', 'Platsch. Rückwärtssalto. Unfreiwillig, aber mit Applaus von einer Robbe.'],
    'g:klippenwegε': ['Die Möwen bringen mir jetzt Brötchen. Wo die herkommen, frage ich nicht. Haben Sie eins verloren?', 'Sie buhen. Hören Sie das? So reden die sonst nur mit dem Bäcker.'],
    'g:gezeitenη': ['Nummer dreihundertdreizehn! Ich habe dich als Krabbe eingetragen. Ging leider nicht anders. Zeig deine Scheren!', 'Du läufst gar nicht seitwärts. Die ganze Liste stimmt nicht mehr!'],
    'g:gezeitenθ': ['Neue Regel, frisch gemalt: Wer den Bademeister besiegt, muss noch einmal. Steht da. Unter den Algen.', 'Ich male eine neue. Diesmal lese ich sie vorher selbst.'],
    'g:inselketteδ': ['Die Robben haben abgestimmt. Du gehörst dazu! Jetzt musst du nur noch die Prüfung machen. Mich besiegen.', 'Bestanden. Der Fisch kommt mit der Post.'],
    'g:leuchtturmε': ['Nummer fünf habe ich gestern gebaut. Aus Papier. Sie schwimmt noch! Das macht mich übermütig!', 'Fünf.'],
    'g:leuchtturmδ': ['Ich habe eine neue Wolke. Die ist dicht. Und sie ist SAUER. Ich habe ihr von dir erzählt.', 'Sie regnet. Auf mich. Nur auf mich. Seit einer Minute.'],
    'g:wrackbuchtδ': ['Ich habe den Schatz gefunden! Es war eine Kiste voller Sand. Diesmal gebe ich nichts davon her!', 'Na gut. Eine Handvoll. Mit Muschel. Weil du es bist.'],
    'g:wrackbuchtζ': ['Guten Tag. Wir sind jetzt Abteilungsleiter. Von oben bis unten. Unten bin ich.', 'Kündigung! Schnell, Timo! Diesmal nimmst DU den Mantel!'],
    'g:wrack24': ['Alle Mann haben abgestimmt: Revanche! Es gab eine Enthaltung. Auch ich.', 'Alle Mann gehen jetzt schmollen. In verschiedene Ecken.'],
    'g:wrack25': ['Neues Rezept! Zweieintopf! Doppelt so viel Topf! Den musst du dir aber verdienen.', 'Gewonnen und keinen Teller genommen? Du bist klüger, als du aussiehst.'],
    'g:quallenbuchtδ': ['Sechzehn Sprünge, sechzehn Landungen! Eine davon im Rührei meiner Mutter. Zählt!', 'Siebzehn. Au. Ich nehme beim nächsten Mal die Treppe.'],
    'g:quallenbuchtζ': ['Ich habe jetzt einen Haken mit Trampolin. Damit sie freiwillig kommen. Es kommen aber nur Kinder.', 'Sogar mein Hut hüpft jetzt weg. Den fange ich nie wieder ein.'],
    'g:quallenbuchtε': ['Ach, das neue Gesicht! Inzwischen bin ich hier Ehrenbürger. Es gab eine Urkunde aus Seetang. Kampf!', 'Die Urkunde habe ich aufgegessen. Es war ein langer Nachmittag.'],
    'g:horchbuchtε': ['Ich habe mit meinem Nachhall gesprochen. Wir laufen jetzt als Staffel. Du bist der Stab.', 'Übergabe misslungen. Er läuft weiter. Er hat es noch gar nicht gemerkt.'],
    'g:horchbuchtγ': ['Heute höre ich in der Muschel, wie jemand GEWINNT. Und sie klingt eindeutig nach mir!', 'Falsch gehalten. So herum klingt es wieder wie immer.'],
    'g:horchbuchtδ': ['Der Klaffer hat den Hut zurückgegeben! Gebügelt! Jetzt habe ich ein schlechtes Gewissen und trotzdem Kampflust.', 'Ich habe ihm den Hut wieder hingelegt. Ihm steht er einfach.'],
    moewe_pitt: ['Heute war mir noch gar nicht schlecht! Komm, wir schaukeln, bis es wieder normal ist!', 'Da ist es ja wieder. Alles in Ordnung an Bord.'],
    moewe_bea: ['Ich habe meine Flosse gefunden! Und noch eine. Und noch eine. Ich glaube, die gehören jemandem.', 'Blubb. Das heißt diesmal: Ich gebe sie zurück. Alle elf.'],
    moewe_knut: ['Neuer Knoten. NEUN Stunden. Er sieht aus wie eine Brezel, hält aber wie eine Schwiegermutter.', 'Er ist aufgegangen. Aus Mitgefühl, glaube ich.'],
    moewe_oele: ['Erna hat heute gehustet! Das macht sie nur, wenn sie jemanden herausfordert. Ich übersetze nur!', 'Erna sagt: tuck tuck tuck. Das ist Respekt. Oder Rost.'],
    // Goldheide
    'g:lerchenwegε': ['Ich bin bei neunzigtausend! Sag nichts! Nicht atmen! Kämpf einfach leise!', 'Neunzigtausendund... Vorn anfangen hält jung, sagt meine Frau.'],
    'g:lerchenwegθ': ['Ich habe mir einen neuen Drachen gebaut. Aus Bettlaken. Jetzt schläft Mama auf der Schnur.', 'Er ist wieder weg. Mit dem Kissen. Heute Nacht wird es ungemütlich.'],
    'g:lerchenwegδ': ['Ich mähe jetzt nachts. Da denkt das Feld, ich schlafe. Komm, eine Runde, solange es nicht hinsieht!', 'Es hat hingesehen. Vier Finger hoch! So schnell wächst sonst nur mein Ärger.'],
    'g:mohnfelderε': ['Mein letztes Bild hängt in Großwinden! Falsch herum, aber es hängt. Heute brauche ich Bewegung!', 'Ich nenne es „Noch eine Niederlage, diesmal mit Himmel“.'],
    'g:mohnfelderπ': ['Ich bin heute über die Hälfte gekommen! Jetzt weiß ich, wie die zweite Hälfte aussieht. Auch rot.', 'Zwei Niederlagen breit. Ich brauche ein längeres Maßband.'],
    'g:mohnfelderη': ['Drei Bienen sind wach! Sie sind schlecht gelaunt und suchen den Schuldigen. Ich habe dich beschrieben.', 'Sie mögen dich! Mich haben sie zweimal gestochen. Ich bin so froh.'],
    'g:windalleeε': ['Rückwärts laufen klappt! Ich sehe nur nie, wo ich ankomme. Heute zum Beispiel bei dir!', 'Zweite. Von zweien. Das Treppchen ist trotzdem ein Treppchen.'],
    'g:windalleeδ': ['Nummer zwölf! Mit Kinnriemen! Der Wind müsste mich schon mitnehmen. Moment. Das ist ja noch schlimmer.', 'Der Riemen hat gehalten. Der Hut ist weg. Frag mich bitte nicht, wie.'],
    'g:alterkanalε': ['Pssst. Heute lasse ich ihn nicht aus den Augen. Ich kämpfe einfach, ohne hinzusehen.', 'Hingesehen, nichts gefangen. Weggesehen, nichts gewonnen. Ich brauche mehr Augen.'],
    'g:alterkanalδ': ['Es kam ein Kahn! Ein echter! Ich habe ihn gezogen, und er wollte in die andere Richtung.', 'Du ziehst auch ganz ordentlich. Am Seil ist noch Platz.'],
    'g:alterkanalζ': ['Mein Schiff und ich haben Hochzeitstag. Elf Jahre im Hafen. Zur Feier entere ich dich!', 'Bitte sag dem Schiff nichts. Es hält so große Stücke auf mich.'],
    'g:scheuchenfeldζ': ['Ich habe inzwischen drei Briefe zugestellt! An Scheuchen. Sie haben sich nicht beschwert.', 'Dieser hier ist für dich. Darin steht: „Vorsicht, gewinnt immer.“ Zu spät.'],
    'g:scheuchenfeldι': ['Krah! Das heißt: Ich bin jetzt Chef der Raben! Gestern war es noch ein Rabe.', 'Kräh kräh. Das kann man nicht übersetzen. Dafür bin ich zu jung.'],
    'g:scheuchenfeldκ': ['Ich stehe hier jetzt mit Hut. Man hat mir einen aufgesetzt. Ein Bauer. Er hat „gute Arbeit“ gesagt.', 'Das war das Netteste, was mir je passiert ist. Bitte nicht weitersagen.'],
    'g:scheuchenfeldη': ['Heute früh standen sie in einer Reihe. ALLE. Vor meinem Bett. Lenk mich ab, bitte lange!', 'Haben sie zugesehen? Sag Nein. Danke. Du lügst sehr freundlich.'],
    'g:muehle1γ': ['Kapitän an Bord! Das Wasser ist gesunken, aber ein Kapitän geht nicht mit!', 'Dann gehe ich eben. Ein bisschen. Bis zur Treppe.'],
    'g:muehle2γ': ['Ich habe jetzt einen zweiten Besen. Falls der erste sich erinnert, wo der Dreck war.', 'Hatschi! Ich räume auf, was du aufwirbelst. Das wird dauern.'],
    'g:halle_heideβ': ['Siebentausendvierhundertzwölf, und diesmal habe ich es AUFGESCHRIEBEN! Komm nur her!', 'Ich habe es auf ein Korn geschrieben. Auf welches?'],
    'g:halle_heideγ': ['Ich weiß jetzt, wofür jeder Hebel ist! Bis auf einen. Der macht nur KLONG.', 'Klong. Da war er schon wieder. Vielleicht bin das ja ich.'],
    'g:halle_heideε': ['Ich habe das Sieb gewechselt. Durch dieses kommt nicht einmal eine gute Ausrede!', 'Durchgekommen! Mit Schuhen! Ich verlange mein Geld zurück.'],
    'g:halle_heideδ': ['Ich hebe jetzt zwei Säcke! In jeder Hand einen halben. Das zählt zusammen!', 'Puh. Darf ich mich kurz auf dich drauflegen? Nein? Dann auf den Roggen.'],
    kh_moda: ['Diese Schuhe! Schon wieder! Ich konnte zwei Nächte nicht schlafen. Heute klären wir das ENDGÜLTIG.', 'Ich ergebe mich. Nächste Saison tragen alle deine Schuhe. In meiner Größe.'],
    kh_puppen: ['Zweite Vorstellung! Das Krokodil hat gekündigt. Zu wenig Text. Springst du noch mal ein?', 'Das Krokodil gewinnt IMMER! Das steht nirgends im Stück! Die Kinder toben!'],
    kh_beet: ['Die Tomate von neulich ist ein Kürbis geworden. Hier oben macht jeder, was er will. Ich auch!', 'Du darfst dir wieder etwas nehmen. Aber frag vorher. Der Kürbis ist empfindlich.'],
    // Frostkamm
    'g:schneepassη': ['Ich war oben! Oder ganz unten. Da stand ein Schild, aber der Schnee war schneller.', 'Dann frage ich eben die Flocken nach dem Weg. Die wissen auch nie, wohin.'],
    'g:schneepassζ': ['Ich zähle jetzt nur noch die, die mich treffen. Das geht schneller und tut mehr weh.', 'Ein Kampf, ein Treffer, ein Seufzer. Aua. Zwei Seufzer.'],
    'g:schneepassε': ['Ich habe mir Steine in die Taschen getan. Jetzt weht mich nichts mehr um! Nicht einmal du!', 'Umgefallen bin ich trotzdem. Und mit Steinen kommt man schlecht wieder hoch.'],
    'g:schneepassδ': ['Zweite Stunde: Bremsen! Das haben wir beim letzten Mal vergessen. Ich merke es an der Tanne.', 'Sauber gestoppt. Mit dem Gesicht. Das üben wir noch.'],
    'g:eisspiegelζ': ['Ich habe meine eigenen Kufen geschliffen. Dreimal. Jetzt bin ich so schnell, dass ich gestern schon hier war.', 'Stumpf. Alles stumpf. Vor allem meine Ausreden.'],
    'g:eisspiegelδ': ['Eins, zwei, drei, vier... Halt, ich drehe mich noch. Sprich einfach, wenn du vorbeikommst!', 'Neun Komma null! Und die Null ist für die Landung.'],
    'g:eisspiegelε': ['Der Fisch und ich spielen jetzt Schach. Er denkt sehr lange. Kämpfen wir so lange?', 'Er hat gezogen! Matt. Ich verliere heute auf zwei Brettern.'],
    'g:tannengrundη': ['Neu in der Sammlung: Kerzenzapfen, Türzapfen, ein verirrter Bierzapfen. Und immer noch nicht du.', 'Kein Zapfen. Zweimal notiert. Bei drei gebe ich auf.'],
    'g:tannengrundζ': ['Ich habe Brotkrumen gestreut, damit ich heimfinde! Es war sehr freundlich von mir, sagen die Vögel.', 'Und schon wieder folge ich dir. Wo gehst du eigentlich hin? Ach, du weißt es auch nicht.'],
    'g:tannengrundε': ['Der Baum hat mir heute einen Zapfen auf den Kopf geworfen. Ich glaube, wir sind jetzt befreundet.', 'Er hat noch einen geworfen. Auf deiner Seite war er wohl auch.'],
    'g:lawinenhangζ': ['Das Bild mit dir hat einen Preis gewonnen! In der Kategorie „Was ist das“. Noch eins!', 'Diesmal bist du scharf. Dafür fehlt mein Kopf. Das passt.'],
    'g:lawinenhangε': ['Aufwind! Ich hatte Aufwind! Er hat mich hochgehoben, angeschaut und wieder abgesetzt.', 'Schon wieder am Boden. Hier unten kennt man mich wenigstens.'],
    'g:lawinenhangδ': ['Ich habe noch schönere gemacht. Ich habe ihnen Schals gestrickt. Einen werfe ich. Vielleicht.', 'Ich habe ihn zurückgeholt und mich entschuldigt. Er war sehr gefasst.'],
    'g:gletschertorη': ['Man hat das Stück wieder angesetzt. Mit dir in der Hauptrolle. Ich erwarte nichts und werde es genießen!', 'Drei Sterne. Zwei für dich. Einer für meinen Abgang.'],
    'g:gletschertorθ': ['Heute ist ausverkauft! Alle Plätze belegt! Von Schnee, aber BELEGT. Ohne Karte kommst du hier nicht rein!', 'Freikarte. Ganz vorn. Neben mir. Ich brauche auch mal eine Pause.'],
    'g:gletscher1ε': ['Mir fehlt noch ein Echo mit Echo im Echo. Ruf mal was! Nein, warte. Kämpf mal was!', 'Au. Au. Au. Danke. Das ist jetzt mein schönstes.'],
    'g:gletscher1δ': ['Ich habe „Heureka“ durch „Hm“ ersetzt. Viel handlicher! Es reicht gerade für einen Fuß. Und für einen Kampf!', 'Hm. Siehst du? Und schon stehe ich eine Fußlänge weiter unten.'],
    'g:gletscher2ε': ['Ich habe mir das Hinunterschauen abgewöhnt. Jetzt schaue ich immer nur hinauf. Da ist es AUCH hoch!', 'Ich schaue ab sofort nur noch dich an. Du bist wenigstens ungefähr auf meiner Höhe.'],
    'g:gletscher2δ': ['Ich habe „Donnerwetter“ gesagt. Zwölf Meter! Und dann bin ich vor Freude hinuntergefallen.', 'Donnerwetter! Oh. Jetzt steht hier schon wieder eine Brücke. Man gewöhnt sich daran.'],
    'g:gletscher3ε': ['Runde einundvierzig, und du bist die erste Haltestelle, die zurückkommt. Kommen Sie, setzen Sie sich! Oder kämpfen Sie!', 'Diese Fahrt war aufregender als vierzig andere. Ich löse gleich noch eine.'],
    'g:gletscher3δ': ['Deine Karte ist abgelaufen. Im Wasser. Die Tinte. Das macht eine kleine Nachlösung im Kampf!', 'Entwertet. Also ich. Bitte hinten einsteigen.'],
    'g:halle_frost4': ['Man hat mir einen zweiten Schlag in die Noten geschrieben! Ich bin seit Tagen heiser vor Aufregung. JETZT!', 'Doing. Wieder daneben. Aber mit so viel Gefühl!'],
    'g:halle_frost3': ['Ich habe weitergeblättert. Seite drei! Da steht dein Name. Mit Ausrufezeichen!', 'Auf Seite vier steht: Wiederholung. Ich blättere mal ganz langsam.'],
    'g:halle_frost2': ['Ich singe jetzt das tiefe C. Da darf man sitzen. Coooooo. Entschuldige, es klingt wie eine Taube.', 'Coo. Der Kantor sagt, die Tauben haben sich schon beworben.'],
    'g:halle_frost1': ['Die Orgel spielt wieder! Weißt du, was das heißt? Ich muss jetzt WIRKLICH treten. Ich brauche Pause. Kampf!', 'Pffff. Diesmal war es der Balg. Ich schwöre.'],
    // Flimmersand
    'g:duenenweg4': ['Ich habe eine Burg gebaut! Mit Graben und Kerker! Im Kerker ist noch Platz für DICH!', 'Du darfst die Burg haben. Aber der Kerker ist jetzt ein Café.'],
    'g:duenenweg3': ['Heute Rückenschwimmen. Man sieht die Dünen nicht kommen, aber man wird sehr braun. Vorn.', 'Sand im Ohr. Ich höre jetzt das Meer. Immerhin.'],
    'g:duenenweg2': ['Ich zähle jetzt immer nur die besonders hübschen. Neunzehn bisher. Du stehst auf der Zwanzig!', 'Zweiundzwanzig! Du hast beim Kämpfen zwei freigelegt. Komm gern öfter.'],
    'g:flimmerebene9': ['Sonderangebot! Zwei Schatten zum Preis von einem Kampf! Einer ist gebraucht, aber gut in Schuss.', 'Du gehst mit drei Schatten? Lass mir bitte einen da. Ich habe Kundschaft.'],
    'g:flimmerebene8': ['Ich habe die Luft fertig! Sie hängt da vorn. Du bist gerade hindurchgegangen. Zweimal!', 'Macht nichts. Durch dich hat sie jetzt endlich Tiefe.'],
    'g:flimmerebeneφ': ['Ich habe die Oase erreicht! Sie ist weitergelaufen. Sie ist besser in Form als ich. Eine Runde?', 'Pause. Endlich. Sag der Oase, sie soll auch mal verschnaufen.'],
    'g:knochental3': ['Psst. Der Große hat sich heute umgedreht. Im Schlaf. Es hat vier Stunden gedauert. Noch ein leiser Kampf?', 'Er hat geschmatzt. Ich glaube, er träumt von uns.'],
    'g:knochental2': ['Ich habe neu gezählt. Es ist einer zu viel. Er kommt jede Nacht dazu. Bleib mal stehen, ich will vergleichen!', 'Du bist es nicht. Dann bleibt nur der Hund.'],
    'g:knochental1': ['Mein Hund hat heute eine Treppe ausgegraben! Nur die Treppe. Ohne Haus. Er ist GENIAL! Los, Revanche!', 'Er gräbt schon wieder. Diesmal nach meinem Selbstvertrauen.'],
    'g:glaswueste3': ['Ich habe jetzt Schuhe! Sie sind mir zu klein. Es tut genauso weh, aber anders. Tanzt du mit?', 'Mama hatte recht. Sag ihr das bloß nicht. Zu spät, sie hat es gehört.'],
    'g:glaswueste2': ['Heute habe ich eine Vase geblasen, so groß wie ein Pferd. Das Pferd war dagegen. Ich brauche ein Erfolgserlebnis!', 'Klirr. Das war nicht die Vase. Das war ich, innen.'],
    'g:glaswueste1': ['Die Südseite ist fertig! Sie war hundert Schritte lang. Und jetzt schau, wer wieder Fußspuren macht!', 'Weißt du was? Die lasse ich da. Dann glaubt man mir, dass jemand hier war.'],
    'g:treibsand3': ['Links herum, eindeutig! Ich habe mich vierhundertmal mitgedreht. Meine Haare sind jetzt ein Zopf.', 'Und jetzt dreht es sich rechts herum. Hast du etwas verstellt?'],
    'g:treibsand2': ['Ich habe mir einen Berg gebaut. Kniehoch. Der Gipfel ist sehr einsam. Komm, kämpf mit mir!', 'Abstieg geglückt. Drei Sekunden. Persönliche Bestzeit.'],
    'g:treibsand1': ['Deine halbe Stunde ist um! Hast du wieder etwas gegessen? Man sieht Krümel. Das wird geklärt!', 'In Ordnung, rein mit dir. Aber wer untergeht, meldet sich vorher ab!'],
    'g:sanduhr1σ': ['Ich zähle jetzt Minuten. Da ist zwischendurch viel mehr Zeit. Zum Beispiel für dich!', 'Das waren drei. Oder vier. Minuten sind so ungenau.'],
    'g:sanduhr2σ': ['Ich habe eine Diät gemacht. Jetzt passe ich ZWEIMAL durch! Einmal davon mit Leiter. Vorbei kommst du trotzdem nicht!', 'Dünner geht es nicht. Man sieht mich von der Seite kaum noch.'],
    'g:sanduhr3σ': ['Ich habe gelernt, falsch herum zu essen! Suppe war ein Fehler. Kämpfst du mit? Von mir aus auch aufrecht.', 'Von hier sieht es aus, als hätte ich gewonnen. Ich bleibe einfach so stehen.'],
    sand_s1: ['Ich lüge jetzt nicht mehr. Seit heute. Ehrlich. Du wirst verlieren, und der Boden ist aus Kuchen.', 'Eins davon war gelogen. Aber probier den Boden lieber nicht.'],
    sand_s2: ['Drei! Es sind drei Lampen! Und die vierte bist du, du strahlst ja richtig. Aus damit!', 'Jetzt sehe ich nur noch Punkte. Bunte. Ich zähle sie mal.'],
    sand_s3: ['Heute kämpfe ich mit links. Mein Spiegelbild ist Rechtshänder, das hilft. Glaube ich.', 'Wir haben beide verloren. Er tut aber so, als wäre nichts.'],
    sand_s4: ['Neunundzwanzig, dreißig, einunddreißig. Jetzt weiß ich, wie viele Kerzen es sind. Und du bist gleich ausgepustet!', 'Pffff. Dreißig. Na toll. Jetzt darf ich wieder von vorn anzünden.'],
    // Aschenland
    'g:aschenstrandb': ['Der Strand ist jetzt fertig eingesammelt! Fast. Unter deinen Füßen liegt noch das letzte Stück.', 'Ich habe ihn zurückgelegt. Er lag schöner, als er noch lag.'],
    'g:aschenstrandc': ['Die Boje ist da! Mit der Post! Jetzt gibt es endlich etwas zu verbieten. Fangen wir mit dir an!', 'Zweiter Eintrag. Wieder du. Ich lege dir ein eigenes Kapitel an.'],
    'g:schwefelwegc': ['Ich habe dir eine Kappe gestrickt. Aus Badeschwamm. Trag sie im Kampf, dann ist alles vorschriftsmäßig!', 'Sie ist dir über die Augen gerutscht, und du gewinnst TROTZDEM? Das melde ich. Irgendwem.'],
    'g:schwefelwegf': ['Heute früh habe ich etwas gerochen! Eine Blume! Oder einen Fuß. Ich war so gerührt. Kampf!', 'Das eben roch nach Niederlage. Es kommt also alles wieder.'],
    'g:schwefelwegb': ['Verlängert! Drei weitere Wochen Ruhe! Ich habe geweint. Schnell, bevor die Schwester kommt!', 'Köstlich. Mein Puls ist wieder da. Ich lege mich hin und tue erholt.'],
    'g:lavafurte': ['Ich habe jetzt einen Eimer aus Stein. Er schmilzt nicht. Ich kann ihn nur nicht hochheben. Lenk mich ab!', 'Der Stein hat gewonnen, du hast gewonnen. Ich setze mich in den Eimer.'],
    'g:lavafurtf': ['Messwert des Tages: Meine Hose qualmt bei vierhundert Grad. Interessant! Und jetzt messen wir dich!', 'Du liegst außerhalb der Skala. Ich male oben noch ein paar Striche dran.'],
    'g:lavafurtd': ['Ich kann jetzt auf einem Bein hüpfen! Das andere ist noch heiß. Los, wer zuerst umfällt!', 'Ich bin NICHT umgefallen. Ich habe mich sehr plötzlich hingesetzt.'],
    'g:obsidianfeldh': ['Ich laufe jetzt auf Socken. Man hört mich nicht mehr. Man hört nur noch „au“.', 'Klirr, klirr. Zwei auf einmal. Fast schon eine Melodie.'],
    'g:obsidianfeldg': ['Neue Frisur. Sie heißt „Sieger“. Ich hoffe, du weißt, was du zu tun hast.', 'Ich benenne sie um. „Tragisch, aber glänzend“. Steht mir auch.'],
    'g:obsidianfeldi': ['Mein Weg ist fertig! Er führt im Bogen genau neben dem anderen her. Mit Bank! Probekampf?', 'Setz dich ruhig auf die Bank. Dreißig Jahre, und du bist der erste Gast.'],
    'g:glutpasse': ['Ich bin dir gefolgt, dann bin ich abgebogen, und jetzt stehst du wieder vor mir. Wer folgt hier eigentlich wem?', 'Schon gut. Ich gehe wieder hinter dir. Da ist die Aussicht berechenbar.'],
    'g:glutpassd': ['Ich habe eine neue Taktik. Ich fege jetzt nach OBEN. Komm, stell dich in den Windschatten und kämpf!', 'Es kommt alles wieder runter. Hätte ich mir denken können. Nach neun Jahren.'],
    'g:glutpassc': ['Ich übe jetzt mit verbundenen Augen. Bei der Asche merkt man fast keinen Unterschied. Höflich, bitte!', 'Bin ich noch auf dem Grat? Ja? Dann war es ein guter Tag.'],
    'g:krater1c': ['Es wächst etwas! Da! Ein Halm! Vielleicht ist es auch ein Streichholz. Ich gieße es trotzdem. Halt mal still.', 'Du hast nicht draufgetreten. Das habe ich gesehen. Danke.'],
    'g:krater1d': ['Ich habe eine neue Farbe gefunden! Aschrosa. Man muss sehr daran glauben. Steh mir Modell, mit Schwung!', 'Das Bild ist fertig. Links du, rechts ich, liegend. In Aschrosa.'],
    'g:krater2d': ['Ich habe gemessen: Der Boden hält auch acht Personen, wenn sieben davon lügen. Wie viel wiegst du? Kampf!', 'Hat es geknackt? Das war mein Knie. Zum Glück. Das hält nur mich.'],
    'g:krater3e': ['Fast stimmt er wieder! Ein halber Ton fehlt noch. Ich suche ihn überall. Vielleicht bei dir!', 'Das war er nicht. Aber ein sehr schönes Fis. Darf ich es behalten?'],
    schicht_gunda: ['Der Eimer ist inzwischen eine Glocke geworden! Ganz von allein! Na ja, er hat ein Loch und macht DONG.', 'Dong. Das war ich. Ich gieße mir jetzt einen Kaffee. Der wird bestimmt ein Eimer.'],
    schicht_kalle: ['Fünf Tonnen heute! Und dazu habe ich die ganze Zeit an dich gedacht. Nicht böse gemeint. Schaufel weg, Ärmel hoch!', 'Wenn ich so gut kämpfen würde wie schippen, lägst du jetzt im Keller.'],
    schicht_fritz: ['Ich habe die Naht verstärkt. Dreifach. Mit Schleifchen. Diesmal hält sie!', 'Gerissen. Am Schleifchen. Willst du Kuchen? Der ist innen auch Kohle.'],
    schicht_nele: ['Du bist wieder da! Mit HUT! Ich habe extra eine Seite für dich freigehalten. Los, die füllen wir!', 'Seite voll. Ich schreibe jetzt am Rand weiter. Du bist mein bestes Kapitel.'],
  };

  // ===================================================================
  // STAND UND REGELN
  // ===================================================================
  const NOTFALL = ['Da bist du ja! Ich habe geübt. Nicht viel. Aber geübt.', 'Dann übe ich eben weiter.'];   // falls einmal ein Trainer ohne eigenen Satz dazukommt
  const LEER = () => ({ s: {}, t: {}, lv: {}, tr: {}, tag: -1, heute: [], fertig: {}, lehre: {}, takt: 1 });
  function umstellen(r) { const d = jetzt() - SP.zeit; for (const h in r.t || {}) r.t[h] += d; if (r.tag >= 0) r.tag += tag() - Math.floor(SP.zeit / TAG); delete r.lehrTag; r.takt = 1; }      // Stände aus der Zeit, als die Revanchen noch nach SP.zeit gingen
  function stand() { const r = SP.revanche = SP.revanche || LEER(), v = LEER(); if (r.takt !== 1) umstellen(r); for (const k in v) if (r[k] === undefined || r[k] === null) r[k] = v[k]; return r; }
  const tag = () => Math.floor(jetzt() / TAG), stufe = (h) => stand().s[h] || 0, besiegt = (h) => !!SP.flags[HUETER[h].flag];
  const weit = () => Math.max(0, ...H_IDS.filter(besiegt).map(h => HUETER[h].rang));           // wie weit die Geschichte ist
  // Was fehlt noch bis zur nächsten Runde: 'nie' (noch nicht besiegt), 'fertig', 'weg' (Geschichte), 'feuer' (erst nach dem Rat), 'zeit' oder '' (jetzt!)
  function fehlt(h) {
    const r = stand(), n = stufe(h), H = HUETER[h]; if (!besiegt(h)) return 'nie'; if (n >= 3) return 'fertig'; if (n === 2 && !SP.flags.rat) return 'feuer';
    if (n < 2 && weit() < Math.min(12, H.rang + [2, 5][n])) return 'weg'; return r.t[h] === undefined || jetzt() - r.t[h] < TAG ? 'zeit' : '';
  }
  const schnitt = () => { const L = SP.team.map(k => k.lv).sort((a, b) => b - a).slice(0, 3); return Math.floor(L.reduce((s, v) => s + v, 0) / Math.max(1, L.length)); };
  const PLUS = { wege: 0, imme: [1, 1, -1], berta: [1, -1, -6], rohrbert: [3, 0, 2], wieke: [2, 0, -3], grautvornix: [4, 1, 1], granita: [2, 6, -1], zapf: [-1, -3, -3], resa: [0, -3, -4], vera: [3, -1, -6], lotte: [-1, -4, -4], spieglinde: [-1, -2, -5], fay: [4, -5, -3], saeusel: [5, 3, 1] }; // Abstand zum Team des Spielers, ausgemessen auf 60 bis 80 Prozent;
  const klein = () => Math.round(schnitt() * ([0, 0.1, 0.08, 0.06][SP.team.length] || 0));                   // wer nur mit drei oder weniger kommt, wird etwas geschont
  function rundenLevel(h, n) { const H = HUETER[h], alt = stand().lv[h] || H.basis; return Math.max(2, Math.min(97, Math.max(alt + 1, Math.max(H.basis + [1, 2, 3][n], schnitt() + ((PLUS[h] || [])[n] || 0)) - klein()))); }

  // Vier Attacken mit Verstand: die festen Kniffe zuerst, dann der beste Schlag je Typ, dazu ab Stufe 2 etwas gegen die eigene Schwäche
  function attacken(k, stufeN, kniffe) {
    const w = WESEN[k.nr], koerp = w.basis[1] >= w.basis[3], grenze = k.lv < 14 ? 45 : k.lv < 26 ? 66 : k.lv < 46 || stufeN < 2 ? 91 : 121, aus = [];
    const nimm = (id) => { if (id && ATTACKEN[id] && aus.length < 4 && !aus.includes(id)) aus.push(id); };
    const wert = (id) => { const A = ATTACKEN[id], h = (q) => A.effekte.some(e => e.was === q); if (A.art === 'zustand' || A.staerke > grenze || h('opfer') || h('aufladen')) return 0; return A.staerke * (A.genauigkeit || 100) / 100 * (A.typ !== 'schlicht' && (A.typ === w.t1 || A.typ === w.t2) ? 1.5 : 1) * wertVon(k, A.art === 'koerperlich' ? 1 : 3) * (h('mehrfach') ? 2.6 : 1) * (h('rueckstoss') ? 0.85 : 1); };
    for (const id of (kniffe || '').split(' ')) if (id && ATTACKEN[id] && ATTACKEN[id].staerke <= Math.max(grenze, stufeN > 1 ? 105 : 0)) nimm(id);
    const kann = new Set(bekannteAttacken(k)); if (stufeN > 0) { const art = koerp ? 'koerper_' : 'spezial_'; for (const t of [w.t1, w.t2, nebentyp(w)]) if (t) for (const s of ['stark', 'mittel']) for (const id of PLATZ[t + ':' + art + s] || []) kann.add(id); }
    const L = [...kann].filter(id => wert(id) > 0).sort((a, b) => wert(b) - wert(a)); for (const id of L) if (!aus.some(q => ATTACKEN[q].staerke && ATTACKEN[q].typ === ATTACKEN[id].typ)) nimm(id); for (const id of L) nimm(id); for (const a of k.att) nimm(a.id);
    k.att = aus.map(id => ({ id, e: ATTACKEN[id].einsaetze })); return k;
  }
  function hueterTeam(h, n) { const lv = rundenLevel(h, n); return HUETER[h].stufen[n].team.map(([name, d, kniffe]) => attacken(reif(name, Math.max(2, lv + d)), n, kniffe)); }
  const ganz = (t) => typeof t === 'function' ? t() : t;

  // ===================================================================
  // DIE LEUTE AUF DEN WEGEN
  // ===================================================================
  let LEUTE_ALLE = null;                             // id: { karte, f }, die Vorlage aus der Karte, nie die Figur in der Welt
  function leute() { if (!LEUTE_ALLE) { LEUTE_ALLE = {}; for (const id in KARTEN) for (const f of KARTEN[id].figuren || []) if (f.kampf && !LEUTE_ALLE[f.id]) LEUTE_ALLE[f.id] = { karte: id, f }; } return LEUTE_ALLE; }
  const steht = (f) => !(f.nurBis && SP.flags[f.nurBis]) && !(f.nurAb && !SP.flags[f.nurAb]);
  const land = (id) => { const k = KARTEN[ortAussen(id) || id] || {}; return k.region || 'wald'; };
  // Wo steht jemand? Drinnen kommt der Ort vor der Tür dazu, sonst findet man „Obere Kammer“ nie wieder
  function wo(id) {
    const k = KARTEN[id]; if (!k.innen) return k.titel; const g = new Set([id]), o = [id]; let a = null; while (o.length && !a) { const q = o.shift(); if (!KARTEN[q].innen) a = KARTEN[q].titel; for (const t of KARTEN[q].tore || []) if (!g.has(t[2]) && KARTEN[t[2]]) { g.add(t[2]); o.push(t[2]); } }
    if (!a || k.titel.includes(a)) return k.titel; const t = a + ', ' + k.titel.split(', ').pop(); return breite(t, 6) > 113 && id.startsWith('halle') ? a + ', in der Halle' : t;
  }
  function wuerfleTag() {                            // einmal je Spieltag: höchstens fünf, zwei davon aus dem Land, in dem man gerade ist
    const r = stand(), L = leute(), alle = Object.keys(L).filter(id => SP.flags['k_' + id] && steht(L[id].f) && !istGeber(L[id].karte, id)), neu = alle.filter(id => !r.heute.includes(id)), topf = neu.length >= 6 ? neu : alle;
    const los = topf.map(id => [hashStr(SP.name + '|' + tag() + '|' + id), id]).sort((a, b) => a[0] - b[0]).map(q => q[1]), zahl = Math.min(5, Math.ceil(alle.length / 3)), hier = land(W.karte.id), nah = los.filter(id => land(L[id].karte) === hier).slice(0, 2);
    r.heute = nah.concat(los.filter(id => !nah.includes(id))).slice(0, zahl); r.fertig = {}; r.tag = tag();
  }
  const willHeute = (id) => { const r = stand(); return r.heute.includes(id) && !r.fertig[id] && !!leute()[id] && !istGeber(leute()[id].karte, id); };
  function trainerNamen(id, lv) {                    // die alten Bekannten und ein oder zwei Neue aus derselben Gegend
    const { karte, f } = leute()[id], T = f.kampf.team, n = stand().tr[id] || 0, hoch = Math.max(...T.map(q => q[1])), namen = T.map(q => [q[0], Math.max(-2, q[1] - hoch)]);
    const wild = ((KARTEN[karte].wesen || {}).arten || ((KARTEN[ortAussen(karte)] || {}).wesen || {}).arten || []).map(a => a[0]), ziel = Math.max(T.length, Math.min(5, T.length + 1 + (n > 1 ? 1 : 0), lv < 16 ? 3 : 5));
    for (let i = 0; namen.length < ziel && i < 12 && wild.length; i++) { const w = wild[hashStr(id + '|' + i) % wild.length]; if (!namen.some(q => WESEN[wesenNr(q[0])].fam === WESEN[wesenNr(w)].fam)) namen.push([w, -1]); }
    return namen;
  }
  // Wie weit ein Trainer über dem Team des Spielers liegt, hängt daran, wen er mitbringt: kleine Teams und schmale Kreaturen dürfen höher sein (ausgemessen)
  // Ausgemessener Ausgleich in Leveln, weil die Rechnung unten nicht jedes Team richtig einschätzt. Zwei Zahlen: kurz nach dem ersten Sieg, und wenn man längst weiter ist
  const ANGLEICH = {
    'g:halle_heideε': [0, -1], sammler1: 1, schueler1: [-1, 0], 'g:flussaue2': [1, 0], 'g:schilfsee4': [0, -1], 'g:torfstich5': [0, -1], 'g:nebeltreppeζ': [0, 2], 'g:spiegelhofκ': [1, 3], 'g:gipfelθ': [-1, 0],
    'g:rueckgrat25': [-1, -2], 'g:unterflussε': [-2, -1], 'g:schlaf14': 1, 'g:wrackbuchtζ': [-2, 0], 'g:liegeriese6': [1, 0], 'g:treibwiese2': [2, 0], 'g:zungengrat2': [0, -1],
    'g:wendelstein4': [-1, 1], 'g:schneckenmoorζ': [-1, -2], 'g:quallenbuchtδ': [0, -4], 'g:lerchenwegε': [0, 1], 'g:mohnfelderε': [-1, 0], 'g:windalleeε': [-1, -2], 'g:alterkanalδ': [1, -1],
    'g:scheuchenfeldι': [2, 0], 'g:muehle1γ': [2, 0], 'g:eisspiegelζ': [0, 1], 'g:lawinenhangζ': [-2, 0], 'g:gletschertorη': [-1, -3], 'g:gletscher1δ': [-2, 0], 'g:gletscher3ε': [-2, 0],
    'g:duenenweg3': [0, -1], 'g:glaswueste2': [-1, -2], 'g:schwefelwegb': 1, 'g:lavafurtd': [0, -1], 'g:obsidianfeldi': -2, 'g:glutpassc': -1, 'g:krater2d': 2, schueler2b: [1, 0],
    schueler3b: [-3, -1], 'g:halle_heideγ': 1, 'g:halle_frost4': [-2, 1], 'g:halle_frost1': [-1, 0], moewe_knut: [0, 3], sand_s2: [0, 1], schicht_nele: 3, kh_beet: [-1, 0], schueler_f: [2, 3],
    schueler_m2: [-1, 0], 'g:tempel14': [2, 0], 'g:turm14': [0, -1], 'g:nebeltreppeδ': [2, 3], 'g:drehhofλ': [-3, -4], 'g:archivε': [0, -2], 'g:rueckgrat24': [3, -2], 'g:tropfsteinζ': [-1, 0],
    'g:echogrotteθ': [-1, -3], 'g:schwarzerseeζ': [1, 0], 'g:stilleζ': [0, -1], 'g:wrack25': [0, -3], 'g:liegeriese5': [1, 0], 'g:zungengrat4': 1, 'g:schneckenmoorε': [1, -2],
    'g:lerchenwegδ': [-1, 0], 'g:mohnfelderη': [0, 2], 'g:alterkanalε': [1, 0], 'g:scheuchenfeldη': [1, -1], 'g:eisspiegelε': [0, 1], 'g:tannengrundε': [-1, -2], 'g:lawinenhangδ': [-2, 0],
    'g:gletscher1ε': [-2, 0], 'g:duenenweg4': [1, 0], 'g:glaswueste3': -2, 'g:sanduhr1σ': [2, 3], 'g:lavafurtf': -3, 'g:obsidianfeldg': 1, 'g:glutpassd': -4,
    'g:krater1d': 2, schueler3: [-2, -3], 'g:halle_heideβ': [-2, 0], 'g:halle_heideδ': [0, -1], 'g:halle_frost2': [-2, 2], sand_s1: 5, sand_s4: [1, 3], schicht_fritz: -4, kh_puppen: [0, 3],
    leise1: [0, 3], 'g:tempelhain3': [1, -1], 'g:altried3': [2, 0], 'g:moorlager3': 2, 'g:nebeltreppeε': [-1, 0], 'g:windgratδ': [0, -6], 'g:archivζ': 1, 'g:echogrotteη': [-1, 0],
    'g:unterflussη': [0, 1], 'g:klippenwegδ': [0, -2], 'g:gezeitenθ': [0, 1], 'g:leuchtturmδ': [-2, -1], 'g:wrack24': [-1, 0], 'g:liegeriese4': [2, 0], 'g:treibwiese4': [1, -1],
    'g:zungengrat3': [2, 0], 'g:zwillingsschachtγ': [-3, -1], 'g:schneckenmoorδ': 2, 'g:quallenbuchtζ': [1, -3], 'g:lerchenwegθ': [-1, 0], 'g:mohnfelderπ': [1, 0], 'g:windalleeδ': [0, -2],
    'g:alterkanalζ': [0, -3], 'g:muehle2γ': [-1, -2], 'g:lawinenhangε': [-2, 0], 'g:gletschertorθ': [-2, -1], 'g:gletscher2ε': [-1, 1], 'g:gletscher3δ': [-1, 0], 'g:flimmerebeneφ': [1, 0],
    'g:knochental1': [3, 0], 'g:glaswueste1': [-2, -3], 'g:treibsand1': [-3, -4], 'g:schwefelwegc': [0, 2], 'g:lavafurte': 2, 'g:glutpasse': -2, 'g:krater1c': 1, schueler3c: [-2, -4],
    'g:halle_frost3': [-2, 0], moewe_pitt: [1, 3], moewe_oele: [2, 0], kh_moda: [-2, 0], schueler_k: [0, -1], schueler_f2: [1, 0], schueler_m3: [0, -3],
  };
  function trainerLevel(id) {
    const A = [].concat(ANGLEICH[id] || 0, ANGLEICH[id] || 0), lv0 = Math.max(...leute()[id].f.kampf.team.map(q => q[1])), n = stand().tr[id] || 0, s = schnitt(), N = trainerNamen(id, s).map(([w]) => WESEN[reif(w, s).nr].basis.reduce((a, b) => a + b, 0)), mittel = N.reduce((a, b) => a + b, 0) / N.length;
    const plus = (s < 17 ? 2 : s < 26 ? 3 : s < 39 ? 4 : 5.4) + PLUS.wege + (3 - N.length) * 1.3 + (s < 26 ? 0 : (440 - mittel) / 50); return Math.max(3, Math.min(96, Math.max(lv0 + 1, Math.max(lv0 + 2 + Math.min(n, 3), s + Math.max(0, Math.min(7, Math.round(plus)))) + (s > lv0 + 10 ? A[1] : A[0]))));
  }
  function trainerTeam(id) { const lv = trainerLevel(id); return trainerNamen(id, lv).map(([name, d]) => attacken(reif(name, Math.max(2, lv + d)), 0)); }
  function trainerGeld(id) { const { f } = leute()[id], lv0 = Math.max(...f.kampf.team.map(q => q[1])); return Math.min(3200, Math.round(f.kampf.geld * trainerLevel(id) / lv0 / 10) * 10); }

  // ===================================================================
  // ABLAUF: hingehen, gefragt werden, Ja oder Nein. Bei Nein gibt es das alte Gespräch wie immer
  // ===================================================================
  // Verloren kostet nichts, bringt aber auch nichts: Danach ist das Team wie vor dem Kampf. Sonst wäre jeder Kringel mit „Aufgeben“ ein Rasthaus
  const merken = () => ({ L: SP.team.map(k => ({ k, kp: k.kp, z: k.zustand, e: Object.fromEntries(k.att.map(a => [a.id, a.e])) })), b: Object.assign({}, SP.beutel) });
  function zurueck({ L, b }) { for (const it in b) if ((SP.beutel[it] || 0) < b[it]) SP.beutel[it] = b[it]; for (const q of L) { q.k.kp = Math.min(maxKP(q.k), q.kp); q.k.zustand = q.z; for (const a of q.k.att) if (q.e[a.id] !== undefined) a.e = q.e[a.id]; } }
  // Halbe Erfahrung auf den Wegen: Fünf am Tag wären sonst mehr als alle neuen Trainer zusammen. Der Kampf rechnet mit WESEN.ep, darum gilt für seine Dauer der halbe Wert
  async function halbeErfahrung(team, tu) { const W2 = [...new Set(team.map(k => WESEN[k.nr]))], alt = W2.map(w => w.ep); W2.forEach(w => { w.ep /= 2; }); try { return await tu(); } finally { W2.forEach((w, i) => { w.ep = alt[i]; }); } }
  async function hueterRunde(h, f) {
    const H = HUETER[h], n = stufe(h), S = H.stufen[n]; await rede(ganz(S.will), H.wer); if (!(await frage(S.frage, H.wer))) return EREIGNIS[f.fn](f);
    await rede(ganz(S.vor), H.wer); const vorher = merken(), lv = rundenLevel(h, n), sieg = await kampf(hueterTeam(h, n), { name: H.name, geld: Math.min(6000, Math.round(H.geld * lv / H.basis / 50) * 50), lied: 'halle', ohneStrafe: true });
    if (!sieg) { zurueck(vorher); await rede(H.verloren, H.wer); ton(76, 0.4, 'triangle', 0.08); return sag('Dein Team schüttelt sich und ist wieder wie vor dem Kampf. Auch dein Beutel ist so voll wie vorher, und ' + H.wer + ' ist jederzeit zu einem neuen Versuch bereit.'); }
    const r = stand(); r.s[h] = n + 1; r.t[h] = jetzt(); r.lv[h] = lv; if (n === 0) for (const [it, z] of H.lohn) gib(it, z); if (n === 2) gib('goldsiegel', 3);      // Runde und Lohn in einem Schritt, falls mitten in den Sätzen gespeichert wird
    await rede(ganz(S.nach), H.wer);
    if (n === 0) { await klaenge([72, 76, 79], 0.2, 'triangle', 6); await sag('Du bekommst ' + H.lohn.map(([it, z]) => mengeText(it, z)).join(' und ') + '.'); }
    else if (n === 1) await lehren(h);
    else {
      await dingZeigen(h); const alle = H_IDS.filter(q => stufe(q) >= 3).length; await sag(H.ding[0] + ' liegt jetzt in deinem Tagebuch, dazu 3 Goldsiegel im Beutel. ' + (alle < 13 ? alle + ' von 13 Andenken.' : 'Das waren alle dreizehn.'));
      if (alle >= 13 && !r.bild) await rede('Geh bei Gelegenheit einmal nach Hause. Da war heute etwas los. Mehr verrate ich nicht.', H.wer);
    }
  }
  const MEHR = { silbersiegel: 'Silbersiegel', goldsiegel: 'Goldsiegel', heiltee: 'Heiltees', kraeutersud: 'Kräutersude', starksud: 'Starke Sude', klartee: 'Klartees', weckwurz: 'Weckwurzen' };
  const mengeText = (it, z) => z === 1 ? { flutperle: 'eine ', glutkern: 'einen ', frostkristall: 'einen ', lichtsplitter: 'einen ', starksud: 'einen ', goldsiegel: 'ein ' }[it] + (it === 'starksud' ? 'Starken Sud' : ITEMS[it].name) : z + ' ' + MEHR[it];
  // Nach der zweiten Runde bringt jeder Hüter einer Kreatur seine liebste Attacke bei. Die lernt sie sonst nirgends
  const passt = (k, A) => WESEN[k.nr].t1 === A.typ || WESEN[k.nr].t2 === A.typ;
  async function lehren(h) {
    const H = HUETER[h], id = H.lehre, A = ATTACKEN[id], r = stand(), offen = () => SP.team.some(k => passt(k, A) && !bekannteAttacken(k).includes(id)); r.lehrTag = Object.assign({}, r.lehrTag, { [h]: tag() });
    await sag(H.wer + ' zeigt dir ' + A.name + '. ' + TYP_NAME[A.typ] + ', Stärke ' + A.staerke + '. Lernen kann das eine Kreatur vom Typ ' + TYP_NAME[A.typ] + '.');
    if (!offen()) return sag('Gerade passt niemand aus deinem Team dazu. Das Angebot bleibt stehen. Komm einfach mit jemandem vom Typ ' + TYP_NAME[A.typ] + ' wieder.');
    for (; ;) {
      const i = await teamListe({ titel: 'Wer lernt ' + A.name + '?', start: SP.team.findIndex(k => passt(k, A) && !bekannteAttacken(k).includes(id)) }); if (i < 0) { if (await frage('Lieber ein andermal?')) return sag('Gut. Das Angebot bleibt stehen.'); continue; } const k = SP.team[i];
      if (!passt(k, A)) { await sag(wesenName(k) + ' schaut höflich zu und versteht kein Wort. Es muss jemand vom Typ ' + TYP_NAME[A.typ] + ' sein.'); continue; } if (bekannteAttacken(k).includes(id)) { await sag(wesenName(k) + ' kann das schon.'); continue; }
      r.lehre[h] = 1; await lerneAttacke(k, id); return;
    }
  }
  const lehrtNoch = (h) => { const r = stand(), A = ATTACKEN[HUETER[h].lehre]; return stufe(h) >= 2 && !r.lehre[h] && (r.lehrTag || {})[h] !== tag() && SP.team.some(k => passt(k, A) && !bekannteAttacken(k).includes(HUETER[h].lehre)); };
  async function hueterReden(h, f) {
    if (!fehlt(h)) return hueterRunde(h, f);
    const H = HUETER[h], A = ATTACKEN[H.lehre]; if (await frage('Ich schulde dir noch ' + A.name + '. Wollen wir das jetzt machen?', H.wer)) return lehren(h); stand().lehrTag = Object.assign({}, stand().lehrTag, { [h]: tag() }); return EREIGNIS[f.fn](f);
  }
  async function trainerRunde(f) {
    const D = leute()[f.id].f, name = (f.kampf || D.kampf).name, T = TRAINER[f.id] || NOTFALL; await rede(T[0], name);
    if (!(await frage('Nimmst du die Revanche an?', name))) return rede(f.kampf ? f.kampf.nach : f.text || D.kampf.nach, name);
    const vorher = merken(), team = trainerTeam(f.id); if (!(await halbeErfahrung(team, () => kampf(team, { name, geld: trainerGeld(f.id), ohneStrafe: true })))) { zurueck(vorher); ton(76, 0.4, 'triangle', 0.08); return sag('Dein Team schüttelt sich und ist wieder wie vor dem Kampf. Auch dein Beutel ist so voll wie vorher. ' + name + ' hat heute noch Zeit.'); }
    const r = stand(); r.tr[f.id] = (r.tr[f.id] || 0) + 1; r.fertig[f.id] = 1; await rede(T[1], name);
  }
  const vorne = () => { const s = W.s; let x = s.x + DX[s.dir], y = s.y + DY[s.dir]; if (kachel(x, y) === 'c') { x += DX[s.dir]; y += DY[s.dir]; } return [x, y]; };
  const partnerDa = (x, y) => W.partner && SP.team.length && Math.round(W.partner.x) === x && Math.round(W.partner.y) === y;
  // Will diese Figur gerade etwas? 'h' Hüter, 't' Trainer, 'l' Hüter will nur noch etwas beibringen
  function will(f) {
    const h = VON_FN[f.fn]; if (h && besiegt(h)) return !fehlt(h) ? 'h' : lehrtNoch(h) ? 'l' : '';
    return f.fn !== 'aufgabe' && willHeute(f.id) && leute()[f.id].karte === W.karte.id && !zeichenVon(f) ? 't' : '';
  }
  { const alt = ansprechen; ansprechen = function () {
    const [x, y] = vorne(), f = figurBei(x, y); if (!partnerDa(x, y)) {
      const w = f && SP.team.length && will(f); if (w) { f.dir = [1, 0, 3, 2][W.s.dir]; return void ereignis(() => w === 't' ? trainerRunde(f) : hueterReden(VON_FN[f.fn], f)); }
      if (f && f.fn === 'mama' && W.karte.id === 'haus_spieler' && bildReif()) { f.dir = [1, 0, 3, 2][W.s.dir]; return void ereignis(besuchWarDa); }
      if (!f && bildHaengt() && BILD_FELD.includes(x + ',' + y)) return void ereignis(gruppenBild);
    }
    return alt();
  }; }

  // Ein Blick je Sekunde: Wer ist neu besiegt, hat ein neuer Tag begonnen?
  function schauNach() {
    if (!SP || !W || !W.karte) return; const r = stand(), erstes = r.tag < 0;
    // Ein alter Spielstand kennt die Zeiten nicht. Dann melden sich die Hüter nach und nach, einer etwa alle zwei Minuten
    for (const h of H_IDS) if (besiegt(h) && r.t[h] === undefined) r.t[h] = erstes ? jetzt() - TAG + HUETER[h].rang * 110 : jetzt();
    if (r.tag !== tag()) wuerfleTag(); if ([W.meldung, W.zeile].some(q => q && q.t > 0)) return;      // die Hinweise warten, bis unten nichts anderes steht
    const h = !r.hinweisH && H_IDS.find(q => !fehlt(q)); if (h && typeof kurzmeldung === 'function') { r.hinweisH = 1; return kurzmeldung(HUETER[h].wer + ' will noch einmal. Steht im Tagebuch.'); }
    if (!r.hinweis && W.fig.some(f => Math.abs(f.x - W.s.x) < 8 && Math.abs(f.y - W.s.y) < 5 && will(f) === 't')) {      // erst, wenn man den Kringel auch sieht
      r.hinweis = 1; if (typeof kurzmeldung === 'function') kurzmeldung('Roter Kringel über dem Kopf: Da will jemand Revanche.'); }
  }
  { const alt = weltSchritt; weltSchritt = function () { const e = alt(); if (bildNr % 60 === 7 && !sperre && !K && !UI.length && !W.wechsel) schauNach(); return e; }; }
  { const alt = betreten; betreten = function (id, k) { alt(id, k); if (id === 'haus_spieler' && KARTEN[id] === k) bildAufhaengen(k); }; }

  // Das Zeichen über dem Kopf: ein roter Kringel mit Pfeil. Noch mal!
  const marke = () => stoff('rev_marke', () => {
    const m = mal(26, 32, 3); m.el(13, 13, 11.4, 11.4, '#8a2a24'); m.el(13, 12.4, 10.6, 10.6, '#e0604a'); m.el(12.4, 11, 8.6, 7.6, '#ee7c5e'); m.el(10, 7.6, 3.6, 2, '#f8a888'); vieleck(m, [[10, 22], [16, 22], [13, 28]], '#c84a3a');
    const P = '#fff6dc'; for (let a = -0.5; a < 4.5; a += 0.08) for (const r of [5.2, 5.9, 6.5]) m.px(12.6 + Math.cos(a) * r, 12.2 + Math.sin(a) * r, P); vieleck(m, [[13.4, 5], [21.4, 5.4], [18.6, 12.6]], P); return umriss(m.c, '#3a1418');
  });
  { const alt = zeichneStimmung; const neu = (alt) => function (k, kx, ky, dunkel) {
    alt(k, kx, ky, dunkel); if (!W || !SP.revanche || !W.fig || K) return;
    for (const f of W.fig) { const w = will(f); if (!w || w === 'l') continue; let x = f.px + 8 - kx / 2, y = f.py - 27 - ky / 2; if (y < 9 && y > -14) { x += 15; y = 10; } y += Math.round(Math.sin(bildNr / 16 + f.x) * 3) / 2; /* ganz oben im Bild: neben den Kopf */ if (x < -10 || x > 250 || y < -16 || y > 170) continue; mb(marke(), x - 6.5, y - 8); }
  }; zeichneStimmung = neu(alt); }

  // ===================================================================
  // DREIZEHN ANDENKEN, jedes ein kleines Bild (44 mal 44 feine Punkte)
  // ===================================================================
  const DING = {
    imme(m) { m.re(7, 8, 30, 28, '#c89a5a'); m.re(8, 9, 28, 26, '#f4e6c4'); for (let i = 0; i < 28; i += 3) { m.re(8 + i, 6, 1, 3, '#e8d4a4'); m.re(8 + i, 35, 1, 3, '#e8d4a4'); } const Z = (y, c, n) => { for (let x = 11; x < 11 + n; x += 3) { m.px(x, y, c); m.px(x + 1, y + 1, c); m.px(x + 2, y, c); m.px(x, y + 1, c); } }; Z(13, '#4a8a4a', 21); Z(18, '#c89020', 18); Z(23, '#b83a34', 21); m.re(11, 30, 21, 1, '#e0cda0'); m.el(30, 30, 3, 2.4, '#e8b030'); m.re(29, 28, 1, 5, '#4a3018'); m.re(31, 28, 1, 5, '#4a3018'); m.el(29, 27, 2, 1.4, '#d8ecf4'); },
    berta(m) { m.el(22, 24, 18, 11, '#5a3018'); m.el(22, 23, 17, 10, '#9a5a30'); m.el(22, 21, 13, 6, '#4a2614'); m.el(22, 20.4, 12, 5, '#2e1810'); m.el(22, 29, 9, 7, '#a87018'); m.el(22, 28.4, 8, 6.2, '#f0c040'); m.el(21, 27, 5.4, 3.8, '#ffe48a'); for (const [x, y] of [[8, 27], [36, 27], [11, 30], [33, 30]]) m.re(x, y, 2, 2, '#f4d488'); vieleck(m, [[22, 23], [24, 27], [28, 27.6], [25, 30], [26, 34], [22, 32], [18, 34], [19, 30], [16, 27.6], [20, 27]], '#b87818'); },
    rohrbert(m) { m.re(6, 20, 20, 9, '#8a5a18'); m.re(6, 21, 20, 6, '#d8a038'); m.re(6, 22, 20, 2, '#fce08c'); m.re(4, 18, 4, 13, '#a87020'); m.re(5, 19, 2, 11, '#e8b848'); m.el(28, 25, 9, 8, '#a87020'); m.el(27.6, 24, 7.6, 6.4, '#e0ac40'); m.el(26, 21.6, 4, 2.4, '#fce08c'); m.re(29, 28, 8, 9, '#a87020'); m.re(30, 28, 5, 8, '#e0ac40'); m.re(31, 28, 1, 8, '#fce08c'); m.re(17, 12, 4, 9, '#a87020'); m.re(18, 12, 2, 9, '#e8b848'); m.el(19, 10, 10, 3.4, '#8a2e24'); m.el(19, 9.4, 9, 2.6, '#d85a44'); m.el(16, 8.6, 4, 1, '#f49a80'); },
    wieke(m) { for (let i = 0; i <= 60; i++) { const t = i / 60, x = 9 + t * 25, y = 37 - t * 30 - Math.sin(t * 3) * 2, b = Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.92) * 9; m.li(x, y, x - b * 0.8, y - b * 0.55, i % 7 ? '#5a94b8' : '#3e7496'); m.li(x, y, x + b * 0.55, y + b * 0.8, i % 9 ? '#a4d4e4' : '#74aac4'); } for (let i = 0; i <= 60; i++) { const t = i / 60; m.px(9 + t * 25, 37 - t * 30 - Math.sin(t * 3) * 2, '#fff8e4'); } m.re(7, 37, 3, 3, '#e8d8b0'); },
    grautvornix(m) { m.el(22, 35, 17, 5, '#7a4a20'); m.el(22, 34, 16, 4.4, '#c88a40'); m.el(22, 33, 12, 3, '#8a5426'); m.re(15, 20, 14, 14, '#d8c498'); m.re(16, 20, 10, 14, '#f4e8c8'); m.re(17, 20, 3, 13, '#fffaea'); m.el(22, 20, 7, 2.6, '#fff6dc'); m.el(22, 20.4, 4, 1.4, '#e4d2a4'); m.el(15, 27, 2, 4, '#f4e8c8'); m.el(28.6, 30, 2.4, 4, '#e8d8b0'); m.re(22, 14, 1, 6, '#3a2a22'); m.px(23, 13, '#3a2a22'); for (let i = 0; i < 9; i++) m.px(22 + Math.sin(i / 1.6) * 2.4, 11 - i, i < 5 ? '#a8a4b8' : '#c8c4d4'); m.el(35, 31, 3, 2.6, '#c88a40'); m.el(35, 31, 1.4, 1.2, '#5a3418'); },
    granita(m) { m.el(22, 31, 17, 8, '#4a4656'); m.el(22, 28, 16.4, 9.6, '#74707e'); m.el(20, 25, 13, 7, '#9a96a2'); m.el(17, 22, 7, 3.4, '#c4c0c8'); m.li(26, 20, 30, 27, '#5a5666'); m.li(30, 27, 28, 33, '#5a5666'); m.el(31, 24, 2, 1.4, '#b4b0bc'); m.el(10, 33, 4, 2.6, '#5c9048'); m.el(9, 32, 2.6, 1.6, '#8cc05e'); m.re(20, 9, 1, 5, '#e8b030'); m.re(14, 11, 1, 3, '#e8b030'); m.re(26, 11, 1, 3, '#e8b030'); },
    zapf(m) { m.re(19, 24, 7, 16, '#6a4020'); m.re(20, 24, 4, 16, '#a8703a'); m.re(21, 24, 1, 16, '#d8a468'); m.re(16, 22, 13, 4, '#c89838'); m.re(17, 22, 11, 2, '#fce49a'); m.el(22, 14, 12.4, 10.6, '#8a7a5a'); m.el(22, 13.4, 11.4, 9.6, '#f4ecd8'); m.el(21, 12, 8.6, 6.6, '#fffaf0'); m.el(26, 18, 3, 2, '#f8f0e0'); m.re(22, 8, 1, 9, '#2e4a7a'); m.re(23, 8, 4, 1, '#2e4a7a'); m.re(26, 8, 1, 8, '#2e4a7a'); m.el(20.6, 17, 2.2, 1.6, '#2e4a7a'); m.el(25, 16, 2.2, 1.6, '#2e4a7a'); m.el(36, 34, 3, 3, '#cfeaf4'); m.re(35, 30, 1, 9, '#ffffff'); m.re(32, 34, 8, 1, '#ffffff'); },
    resa(m) { for (const [d, c] of [[0, '#6a7a90'], [1, '#c4d2e0'], [2, '#ffffff']]) { const w = 5 - d * 2; if (w < 1) continue; m.re(13 + d, 5, w, 19, c); m.re(26 + d, 5, w, 19, c); m.re(20 + d - 1, 29, w, 12, c); } m.el(22, 24.4, 9, 6.4, '#6a7a90'); m.el(22, 23.8, 8, 5.4, '#c4d2e0'); m.el(22, 21.4, 4.4, 5, '#6a7a90'); m.re(18, 8, 8, 14, 'rgba(0,0,0,0)'); m.x.clearRect(18, 4, 8, 20); m.el(22, 41, 3, 2, '#c4d2e0'); for (const r of [6, 9]) for (let a = -0.6; a < 0.7; a += 0.1) { m.px(32 + Math.cos(a) * r, 13 + Math.sin(a) * r, '#e8b030'); m.px(12 - Math.cos(a) * r, 13 + Math.sin(a) * r, '#e8b030'); } },
    vera(m) { vieleck(m, [[4, 30], [16, 18], [24, 22], [20, 38], [9, 40]], '#c8d4e8'); vieleck(m, [[40, 32], [28, 18], [20, 22], [25, 38], [36, 40]], '#e4ecf6'); vieleck(m, [[12, 6], [21, 14], [18, 20], [8, 15]], '#dfe8f4'); vieleck(m, [[34, 5], [24, 14], [27, 20], [38, 14]], '#c8d4e8'); m.el(22, 19, 7.4, 6.4, '#9cb0cc'); m.el(21.6, 18.4, 6.4, 5.4, '#f8fbff'); m.li(18, 16, 25, 22, '#9cb0cc'); m.li(19, 21, 24, 15, '#c8d4e8'); for (const [x, y] of [[8, 33], [13, 28], [13, 36], [33, 28], [36, 34], [30, 35], [13, 11], [33, 10]]) { m.re(x, y, 2, 2, '#d8606a'); } m.li(6, 31, 10, 38, '#8aa4c8'); m.li(38, 33, 35, 38, '#8aa4c8'); },
    lotte(m) { m.el(20, 25, 16.4, 11.6, '#5a90a4'); m.el(20, 25, 15.2, 10.4, '#d4f0f4'); m.el(20, 30, 13.6, 5, '#3a8cb4'); for (let i = 0; i < 5; i++) m.re(9 + i * 5, 27 + (i % 2), 3, 1, '#ffffff'); m.re(34, 20, 7, 9, '#5a90a4'); m.re(34, 21, 6, 7, '#d4f0f4'); m.re(39, 20, 4, 9, '#8a5a30'); m.re(39, 21, 3, 7, '#c89058'); vieleck(m, [[11, 25], [28, 25], [25, 30], [14, 30]], '#a8402e'); m.re(12, 25, 15, 1, '#f0c8a0'); m.re(19, 15, 1, 10, '#6a4020'); vieleck(m, [[20, 16], [28, 23], [20, 23]], '#fffaf0'); vieleck(m, [[18, 17], [18, 23], [12, 23]], '#f0dcc0'); m.re(19, 14, 4, 2, '#e04a3a'); m.el(12, 19, 3.4, 1.6, '#ffffff'); },
    spieglinde(m) { m.re(20, 28, 5, 13, '#8a4a58'); m.re(21, 28, 2, 13, '#e08a88'); m.el(22, 41, 4, 2.4, '#d8a038'); m.el(22, 17, 14.4, 14.4, '#8a5a18'); m.el(22, 16.6, 13.4, 13.4, '#ecb850'); m.el(21, 15, 11.4, 11, '#fce49a'); m.el(22, 17, 10.6, 10.6, '#7ab4cc'); m.el(21.6, 16.4, 9.8, 9.6, '#c0e4ec'); vieleck(m, [[15, 20], [24, 8], [28, 10], [18, 24]], '#f0fcff'); for (const [x, y] of [[21, 1], [6, 15], [36, 15]]) m.el(x + 0.5, y + 2, 2.4, 2.4, '#d85a6a'); },
    fay(m) { vieleck(m, [[9, 5], [35, 8], [33, 40], [7, 37]], '#c89858'); vieleck(m, [[10, 6], [34, 9], [32, 39], [8, 36]], '#f6e4bc'); vieleck(m, [[10, 6], [34, 9], [33, 15], [10, 12]], '#c8503a'); for (let i = 0; i < 5; i++) { m.li(12, 17 + i * 4, 31, 19 + i * 4, '#c8ac7c'); if (i < 4) for (const x of [13, 18, 23]) m.re(x + 1, 15 + i * 4, 3, 1, '#5a4638'); } m.el(25, 32, 6, 4, '#3a8a52'); m.el(25, 32, 4.8, 2.9, '#f6e4bc'); m.re(22, 31, 6, 2, '#3a8a52'); m.el(21, 9, 1.8, 1.8, '#5a2418'); },
    saeusel(m) { vieleck(m, [[5, 24], [26, 9], [40, 19], [40, 26], [19, 41], [5, 31]], '#a85068'); vieleck(m, [[5, 24], [26, 9], [40, 19], [19, 34]], '#f4b8c0'); vieleck(m, [[5, 24], [19, 34], [19, 40], [5, 30]], '#d87e90'); vieleck(m, [[40, 19], [40, 25], [19, 40], [19, 34]], '#e498a4'); vieleck(m, [[14, 17.6], [26, 9], [40, 19], [28, 27.6]], '#5a78a8'); vieleck(m, [[28, 27.6], [40, 19], [40, 25], [28, 33.6]], '#40588a'); vieleck(m, [[22, 15], [30, 20], [27, 22], [19, 17]], '#dfe8f4'); m.li(10, 24, 18, 18.6, '#fcd8dc'); },
  };
  const dingBildR = (h) => stoff('rev_ding_' + h, () => { const m = mal(44, 44, 5); DING[h](m); return umriss(m.c, '#2a1810'); });
  function dingZeigen(h) { const H = HUETER[h]; let t = 0; for (const [i, n] of [72, 76, 79, 84].entries()) setTimeout(() => ton(n, 0.3, 'triangle', 0.07), i * 110); return fenster({ merk: 'andenken', zeichne() { t++; const q = Math.min(1, t / 14), a = 1 - Math.pow(1 - q, 3); ctx.fillStyle = 'rgba(40,24,18,' + (0.45 * a).toFixed(2) + ')'; ctx.fillRect(0, 0, 240, 160); ctx.save(); ctx.translate(0, (1 - a) * 30); ctx.globalAlpha = a; mb(pergament(292, 190, 61), 47, 29); for (let i = 0; i < 10; i++) { const w = i * 0.628 + bildNr / 160; ctx.fillStyle = 'rgba(255,214,110,0.22)'; ctx.beginPath(); ctx.moveTo(120, 62); ctx.lineTo(120 + Math.cos(w) * 34, 62 + Math.sin(w) * 26); ctx.lineTo(120 + Math.cos(w + 0.26) * 34, 62 + Math.sin(w + 0.26) * 26); ctx.fill(); } ctx.drawImage(dingBildR(h), 98, 39 + Math.sin(bildNr / 24) * 1.2, 44, 44); tx(H.ding[0], 120, 89, { a: 'center', g: 8, fett: true, c: TINTE }); umbruch(H.ding[1], 126, 7).slice(0, 2).forEach((z, i) => tx(z, 120, 99 + i * 8, { a: 'center', g: 7, c: TINTE2 })); ctx.restore(); }, tipp() { if (t > 20) { klick(); this.fertig(); } }, taste(k) { if (t > 20 && (k === 'a' || k === 'b')) { klick(); this.fertig(); } } }); }

  // ===================================================================
  // IM TAGEBUCH: die Seite „Revanche“
  // ===================================================================
  const STAND_SATZ = { '': 'Will eine Revanche!', zeit: 'Übt noch. Ungefähr einen Tag lang.', weg: 'Möchte erst sehen, wohin dein Weg noch führt.', feuer: 'Hebt sich die letzte Runde auf, bis du am Feuer der Hüter einen Platz hast.', fertig: 'Dreimal gefordert, dreimal gewonnen.' };
  function seiten() { const L = [['w', 'Auf den Wegen'], ['a', 'Andenken']]; if (stand().bild) L.push(['b', 'Das Bild']); const o = H_IDS.filter(besiegt); return L.concat(o.filter(h => !fehlt(h)).concat(o.filter(h => fehlt(h))).map(h => ['h', HUETER[h].wer, h])); }
  const REIHEN = 6, abR = (i, n) => Math.max(0, Math.min(n - REIHEN, i - 2));
  function punkte(n, x, y, g) { for (let i = 0; i < 3; i++) { const c = i < n; ctx.fillStyle = '#5a3a20'; ctx.beginPath(); ctx.arc(x + i * g * 2.7, y, g, 0, 7); ctx.fill(); ctx.fillStyle = c ? '#f0b838' : '#c8ac80'; ctx.beginPath(); ctx.arc(x + i * g * 2.7, y, g - 0.6, 0, 7); ctx.fill(); if (c) { ctx.fillStyle = '#fff0b0'; ctx.fillRect(x + i * g * 2.7 - g * 0.4, y - g * 0.5, g * 0.6, g * 0.4); } } }
  function maleRevanchen(i, L) {
    const r = stand(), P = (t, x, y, w, c, g) => { for (const z of umbruch(t, w, g || 7)) { tx(z, x, y, { g: g || 7, c }); y += (g || 7) + 2; } return y; }, ab = abR(i, L.length);
    L.slice(ab, ab + REIHEN).forEach(([a, n, h], k) => { const y = 20.5 + k * 22.7, an = ab + k === i, da = a === 'h' ? !fehlt(h) : a === 'w' && r.heute.some(willHeute); mb(holzTafel(166, 42, an, k), 5, y); mt(a === 'h' && breite(n, 7) > (da ? 58 : 70) ? n.split(' ')[0] : passend(n, da ? 58 : 70, 7), 12, y + (a === 'h' ? 3 : 6), { g: 7, c: an ? '#fff6d8' : '#e4caa2' }); if (a === 'h') punkte(stufe(h), 14.6, y + 15.4, 2.2); if (da) ctx.drawImage(marke(), 73.5, y + 3, 11, 13.5); });
    if (ab > 0) mt('▲', 86, 17, { a: 'right', g: 6, c: '#ffd890' }); if (ab + REIHEN < L.length) mt('▼', 86, 152, { a: 'right', g: 6, c: '#ffd890' });
    mb(pergament(286, 272, 77), 92, 20); const [art, , h] = L[i];
    if (art === 'w') {
      tx('Auf den Wegen', 101, 27, { fett: true, c: TINTE }); strich(101, 38, 124); if (!r.heute.some(id => r.fertig[id] || willHeute(id))) return void P('Noch schuldet dir niemand eine Revanche. Wer auf den Wegen einmal gegen dich verloren hat, meldet sich vielleicht am nächsten Tag.', 101, 43, 124, TINTE);
      r.heute.filter(id => r.fertig[id] || willHeute(id)).forEach((id, n) => { const T = leute()[id], y = 42 + n * 18.6, ok = r.fertig[id]; if (!ok) ctx.drawImage(marke(), 100, y + 0.5, 9, 11); else { ctx.strokeStyle = '#4a9a4a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(101.4, y + 6); ctx.lineTo(104, y + 9); ctx.lineTo(108, y + 2.6); ctx.stroke(); } tx(passend(T.f.kampf.name, 113, 7), 112, y, { g: 7, c: ok ? TINTE2 : TINTE }); tx(passend(wo(T.karte), 113, 6), 112, y + 8.4, { g: 6, c: TINTE2 }); });
      return void tx('Morgen wollen andere.', 225, 144, { g: 6, a: 'right', c: '#b0402e' });
    }
    if (art === 'a') {
      const n = H_IDS.filter(q => stufe(q) >= 3).length; tx('Andenken', 101, 27, { fett: true, c: TINTE }); tx(n + ' von 13', 225, 28, { g: 7, a: 'right', c: TINTE2 }); strich(101, 38, 124);
      H_IDS.forEach((q, k) => { const x = 101 + (k % 5) * 25.4, y = 42 + Math.floor(k / 5) * 27; ctx.fillStyle = 'rgba(120,76,36,0.16)'; ctx.beginPath(); ctx.roundRect(x, y, 23.4, 24, 5); ctx.fill(); if (stufe(q) >= 3) mb(dingBildR(q), x + 0.7, y + 1); else { ctx.fillStyle = 'rgba(120,76,36,0.3)'; ctx.beginPath(); ctx.arc(x + 11.7, y + 12, 1.6, 0, 7); ctx.fill(); } });
      return void P(n ? 'Drei Runden, ein Andenken. Verkaufen kann man sie nicht. Das wäre ja noch schöner.' : 'Hüter und Meister wollen nach einer Weile noch dreimal. Nach der dritten Runde gibt es etwas geschenkt.', 101, n ? 126 : 124, 124, TINTE2, 6);
    }
    if (art === 'b') { tx('Das Bild', 101, 27, { fett: true, c: TINTE }); strich(101, 38, 124); ctx.drawImage(bildMalen(), 104, 44, 118, 76); goldRahmen(102.5, 42.5, 121, 79); return void tx('A: ansehen', 225, 130, { g: 7, a: 'right', c: '#b0402e' }); }
    const H = HUETER[h], n = stufe(h), q = fehlt(h); mb(typBuehne(H.typ, 60, 68), 101, 26); goldRahmen(100.5, 25.5, 31, 35); ctx.drawImage(figurBild(LOOK[H.look]), 0, 0, FIG_W, FIG_H, 104, 31, FIG_W / 2, FIG_H / 2);
    tx(passend(H.wer, 88, 8), 136, 26, { fett: true, c: TINTE }); tx(H.ort, 136, 37, { g: 6, c: TINTE2 }); punkte(n, 139.4, 51.5, 3.4); tx(n + ' von 3', 225, 48, { g: 7, a: 'right', c: TINTE2 }); strich(101, 64, 124);
    let y = P(STAND_SATZ[q], 101, 68, 124, q ? TINTE : '#b0402e'); if (n >= 2 && !r.lehre[h]) y = P('Schuldet dir noch ' + ATTACKEN[H.lehre].name + '.', 101, y + 2, 124, '#3a7a3a');
    if (n >= 3) { mb(dingBildR(h), 101, 116); tx(passend(H.ding[0], 98, 7), 127, 113, { g: 7, fett: true, c: TINTE }); P(H.ding[1], 127, 122, 98, TINTE2, 6); } else P(['Nach der ersten Runde: etwas für den Beutel.', 'Nach der zweiten: eine Attacke, die sonst niemand zeigt.', 'Nach der dritten: ein Andenken.'][n], 101, 132, 124, TINTE2, 6);
  }
  // Die Schilder oben im Tagebuch, jedes so breit wie sein Wort. Am Schild „Revanche“ hängt der Kringel, solange ein Hüter wartet
  function schilder(T) { const B = T.map(t => breite(t, 7)), luft = Math.min(16, (178 - 2 * (T.length - 1) - B.reduce((a, b) => a + b, 0)) / T.length); let x = 56; return B.map(b => { const w = Math.floor(b + luft), q = [x, w]; x += w + 2; return q; }); }
  revanche.reiter = function (T, an) {
    schilder(T).forEach(([x, w], n) => { mb(holzTafel(w * 2, 28, n === an, n), x, 3); mt(T[n], x + w / 2, 6, { a: 'center', g: 7, c: n === an ? '#fff6d8' : '#d8bc94' }); if (T[n] === 'Revanche' && H_IDS.some(h => !fehlt(h))) ctx.drawImage(marke(), x + w - 5, 0, 8, 9.8); });
  };
  revanche.reiterBei = (px, py, T) => py >= 0 && py < 19 ? schilder(T).findIndex(([x, w]) => px >= x - 1 && px < x + w + 1) : -1;
  revanche.menue = async function () {               // vom Tagebuch aus. Gibt zurück, welcher Reiter als nächstes dran ist (oder null: zu)
    schauNach(); let i = 0; const T = TAGEBUCH; if (H_IDS.some(h => !fehlt(h))) stand().hinweisH = 1;
    for (; ;) {
      const L = seiten(), was = await fenster({
        merk: 'revanchen', zeiger() { return i; }, zeichne() { mb(holzGrund(3), 0, 0); mt('Tagebuch', 8, 4, { fett: true }); revanche.reiter(T, 3); maleRevanchen(i, L); },
        tipp(px, py) { const n = revanche.reiterBei(px, py, T); if (n >= 0) { klick(); return n === 3 ? 0 : this.fertig(n); } const ab = abR(i, L.length), q = ab + Math.floor((py - 20.5) / 22.7); if (px < 90 && py >= 20 && q < L.length && q < ab + REIHEN) { i = q; klick(); } else if (px >= 92 && L[i][0] === 'b') this.taste('a'); },
        taste(k) { if (k === 'b' || k === 'm') return this.fertig(null); if (k === 'left') { klick(); return this.fertig(2); } if (k === 'right') { klick(); return this.fertig(4); } if (k === 'up' || k === 'down') { i = (i + (k === 'up' ? L.length - 1 : 1)) % L.length; klick(); } else if (k === 'a' && L[i][0] === 'b') { klick(); this.fertig('bild'); } },
      });
      if (was !== 'bild') return was; await gruppenBild();
    }
  };

  // ===================================================================
  // DER ABSCHLUSS: Besuch zu Hause und ein Bild an der Wand
  // ===================================================================
  const BILD_FELD = ['5,0'], alleDrei = () => H_IDS.every(h => stufe(h) >= 3), bildReif = () => !!SP.revanche && !SP.revanche.bild && alleDrei(), bildHaengt = () => W.karte.id === 'haus_spieler' && !!(SP.revanche && SP.revanche.bild);
  EXTRA_BILD.rev_wandbild = () => stoff('rev_wandbild', () => { const c = document.createElement('canvas'); c.width = 38; c.height = 30; const x = c.getContext('2d'); x.fillStyle = 'rgba(60,34,20,0.3)'; x.fillRect(2, 3, 36, 27); x.fillStyle = '#6a3e1c'; x.fillRect(0, 0, 36, 28); x.fillStyle = '#d8a048'; x.fillRect(1, 1, 34, 26); x.fillStyle = '#f8dc90'; x.fillRect(1, 1, 34, 1); x.fillRect(1, 1, 1, 26); x.fillStyle = '#7a4a20'; x.fillRect(3, 3, 30, 22); x.imageSmoothingEnabled = true; x.drawImage(bildMalen(), 4, 4, 28, 20); return c; });
  function bildAufhaengen(k) { const da = !!(SP.revanche && SP.revanche.bild), L = k.extras || [], war = L.some(e => e.bild === 'rev_wandbild'); if (da === war) return; if (da) (k.extras = L).push({ bild: 'rev_wandbild', x: 5.55, y: 0, mitte: 0, vor: 0 }); else k.extras = L.filter(e => e.bild !== 'rev_wandbild'); k.neu = true; k.teile = null; }
  async function besuchWarDa() {
    const M = 'Mama'; await rede(['Da bist du ja! Heute war hier ein Betrieb. Dreizehn Leute! Eine kam mit dem Wind durchs Fenster, einer hat vor der Tür erst gefragt, ob es drinnen dunkel ist.', 'Sie haben gesungen, sie haben alles aufgegessen, und dann haben sie ABGEWASCHEN. Alle auf einmal. Seitdem tropft der Hahn, aber sehr kunstvoll.', 'Und das da haben sie dagelassen. Vorsicht, es ist noch feucht.'], M);
    stand().bild = 1; gib('goldsiegel', 5); bildAufhaengen(W.karte); await klaenge([60, 64, 67, 72, 71, 67, 64, 72], 0.7, 'sine', 11); await gruppenBild();
    await rede(['Klecksa aus den Mohnfeldern hat es gemalt. Dich hat sie aus dem Gedächtnis gemalt. Die anderen haben ihr dabei geholfen, jeder mit einem Stück.', 'Weißt du noch, wie das war, als sich hier niemand etwas merken konnte?', 'Ich hänge es an die Wand. Dann geht es allen gut. Und dir auch. Komm, setz dich, eine Waffel ist noch da.'], M); heileTeam(); ton(72, 0.3, 'triangle', 0.08); await sag('Unter der Waffel liegen 5 Goldsiegel. Irgendjemand hat sie dort vergessen. Vermutlich Vera.');
  }
  function bildMalen() {                             // 472 mal 304 feine Punkte: Abend über den Hügeln, alle dreizehn und du
    return stoff('rev_bild_' + SP.name, () => {
      const B = 472, H = 304, F = (...a) => a.map(farbe3), HIM = F('#7a5a92', '#a86a94', '#d8808a', '#f0a07c', '#f8c684', '#fce4a4'), WI = F('#2e5a44', '#3e7448', '#5a904e', '#7cac58', '#a4c868', '#cce084'), FERN = F('#6a5a90', '#7c6a9a', '#9480a4');
      const berg = (x) => 128 - Math.sin(x / 74 + 0.6) * 24 - Math.sin(x / 31) * 7, huegel = (x) => 158 - Math.sin(x / 120 + 2) * 16, c = formBild(B, H, (x, y) => {
        const d = Math.hypot(x - 344, y - 96); if (y < berg(x)) { if (d < 25) return tonVon(F('#fce4a4', '#fff2c8', '#fffbe8'), 1 - d / 40, x, y, 0.5); const wo = rausch2(x / 6, y * 1.5, 24, 11); return tonVon(HIM, y / 150 + 0.12 + Math.max(0, 1 - d / 150) * 0.24 + (wo > 0.62 ? (wo - 0.62) * 1.4 : 0), x, y, 0.55); }
        if (y < huegel(x)) return tonVon(FERN, 0.3 + (y - berg(x)) / 90 + rausch2(x, y, 14, 8) * 0.3, x, y, 0.6);
        return tonVon(WI, 0.62 - (y - 150) / 420 + (rausch2(x, y * 1.6, 34, 5) - 0.5) * 0.5 + (hashI(x >> 1, y >> 1, 6) > 0.94 ? 0.16 : 0) + Math.max(0, 1 - Math.hypot((x - 236) / 190, (y - 222) / 90)) * 0.16, x, y, 0.75);
      }), x = c.getContext('2d'); x.imageSmoothingEnabled = false;
      const blume = (a, b, f) => { x.fillStyle = f; for (const [p, q] of [[0, -2], [2, 0], [0, 2], [-2, 0]]) x.fillRect(a + p, b + q, 2, 2); x.fillStyle = '#fff0a0'; x.fillRect(a, b, 2, 2); };
      for (let i = 0; i < 46; i++) blume(8 + hashI(i, 1, 3) * 450, 184 + hashI(i, 2, 3) * 112, ['#e8604a', '#f0a0b0', '#fff6e0', '#e8604a'][i % 4]);
      const G = 1.5, fig = (look, mx, fuss, dir) => { const b = figurBild(look), w = FIG_W * G, h = FIG_H * G; x.fillStyle = 'rgba(24,40,40,0.28)'; x.beginPath(); x.ellipse(mx, fuss - 2, w * 0.32, 6, 0, 0, 7); x.fill(); x.drawImage(b, (dir || 0) * FIG_W * 3, 0, FIG_W, FIG_H, Math.round(mx - w / 2), Math.round(fuss - h), w, h); };
      // hinten sieben, vorn drei links und drei rechts, in der Mitte du. Vera hat vergessen, in welche Richtung man schaut
      const hinten = ['zapf', 'wieke', 'granita', 'berta', 'fay', 'lotte', 'rohrbert'], vorn = [['saeusel', 38], ['resa', 102], ['imme', 168], ['grautvornix', 304], ['vera', 370], ['spieglinde', 434]];
      hinten.forEach((h, i) => fig(LOOK[HUETER[h].look], 47 + i * 63, 218 - (i % 2) * 7, 0)); for (const [h, a] of vorn) fig(LOOK[HUETER[h].look], a, 280 - (a % 4), h === 'vera' ? 1 : 0); fig(LOOK.spieler, 236, 290, 0);
      const L = x.createRadialGradient(330, 90, 20, 330, 90, 420); L.addColorStop(0, 'rgba(255,220,140,0.26)'); L.addColorStop(0.5, 'rgba(255,190,130,0.10)'); L.addColorStop(1, 'rgba(90,60,130,0.16)'); x.fillStyle = L; x.fillRect(0, 0, B, H);
      const fleck = (a, b, r) => { x.fillStyle = 'rgba(196,232,236,0.42)'; x.beginPath(); x.ellipse(a, b, r, r * 0.72, 0.3, 0, 7); x.fill(); x.strokeStyle = 'rgba(36,74,96,0.5)'; x.lineWidth = Math.max(1, r / 7); x.stroke(); x.fillStyle = 'rgba(255,255,255,0.4)'; x.beginPath(); x.ellipse(a - r * 0.3, b - r * 0.26, r * 0.4, r * 0.2, 0.3, 0, 7); x.fill(); };
      fleck(19, 279, 13); fleck(37, 292, 4); fleck(8, 294, 2.6);                 // Rohrbert hat getropft. Absicht
      for (let i = 0; i < 1500; i++) { x.fillStyle = i % 2 ? 'rgba(255,250,230,0.07)' : 'rgba(70,40,60,0.06)'; x.fillRect(hashI(i, 4, 9) * B, hashI(i, 5, 9) * H, 5, 1.4); }     // Pinselstriche
      return c;
    });
  }
  function gruppenBild() {                           // vorn das Bild, hinten hat jeder etwas daraufgeschrieben
    let hinten = false, t = 0; return fenster({ merk: 'gruppenbild', zeiger() { return hinten ? 1 : 0; }, zeichne() {
      t++; if (!hinten) { mb(holzGrund(3), 0, 0); mb(bildMalen(), 2, 4); goldRahmen(1, 3, 238, 154); const s = 'A: umdrehen'; ctx.fillStyle = 'rgba(60,34,30,0.62)'; ctx.beginPath(); ctx.roundRect(178, 142, 56, 11, 5); ctx.fill(); return void tx(s, 206, 143.6, { a: 'center', g: 7, c: '#fff2d0' }); }
      mb(holzGrund(3), 0, 0); mb(pergament(472, 304, 79), 2, 4); tx('Für ' + SP.name, 120, 9, { a: 'center', fett: true, g: 9, c: TINTE }); strich(14, 21, 212);
      H_IDS.forEach((h, i) => { const sp = i < 7 ? 0 : 1, y = 24.5 + (i % 7) * 18, a = sp ? 124 : 12; umbruch(HUETER[h].rueck, 104, 7).slice(0, 1).forEach((z) => tx(z, a, y, { g: breite(z, 7) > 104 ? 6 : 7, c: TINTE })); const rest = umbruch(HUETER[h].rueck, 104, 7).slice(1).join(' '); if (rest) tx(rest, a, y + 7.4, { g: 7, c: TINTE }); const wer = HUETER[h].wer.replace('Kantor ', '').split(' ')[0]; tx(wer, a + 104, y + (rest || breite(HUETER[h].rueck, 7) + breite(wer, 6) > 98 ? 8 : 0.6), { a: 'right', g: 6, c: '#b0402e' }); });
    }, tipp() { this.taste(hinten ? 'b' : 'a'); }, taste(k) { if (t < 12) return; if (k === 'a' || k === 'left' || k === 'right') { if (hinten && k === 'a') { klick(); return this.fertig(); } hinten = !hinten; klick(); } else if (k === 'b' || k === 'm') { klick(); this.fertig(); } } });
  }

  Object.assign(revanche, { ANGLEICH, HUETER, TRAINER, H_IDS, PLUS, stand, fehlt, stufe, will, willHeute, schauNach, wuerfleTag, wo, hueterTeam, rundenLevel, trainerTeam, trainerLevel, trainerGeld, leute, hueterRunde, trainerRunde, gruppenBild, bildMalen, dingBildR, attacken, lehren, seiten, jetzt });
}
