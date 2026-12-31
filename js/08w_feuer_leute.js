'use strict';
// ===================================================================
// NACHHALL  -  Die Feuerrunde: wer kommt, was gesagt wird und was es gibt. Der Ablauf steht in js/08w_feuer.js
// vor, nach, sieg (wenn man verliert): ein Satz, mehrere oder eine Funktion. team: [Name, Abstand, Kniffe], entwickelt wird passend zum Level
// ===================================================================
{
  const B = 'Bo', zuerst = () => !FEUER.meister(), je = (L) => () => L[FEUER.stand().n % L.length];

  // ---------- Die Hüter: Säusel fehlt hier, die Vierte ist sie oder Ilva ----------
  FEUER.LEUTE.hueter = {
    imme: ['Ich bin zuerst dran! Ich bin IMMER zuerst dran! Mehr Plan habe ich nicht!', 'Zuerst dran, zuerst fertig. Der Plan hat eine Lücke.'],
    berta: ['Rohrbert, halt mal den Tee. Das hier dauert nicht lang!', 'Stimmt. Der Tee ist noch heiß.'],
    rohrbert: ['Verzeih, wenn es spritzt. Es spritzt immer, wenn ich mich freue.', 'Abgedreht. Ganz sauber, ohne Nachtropfen. (er tropft)'],
    wieke: ['Hier oben weht der beste Wind der Welt. Er ist auf meiner Seite. Glaube ich. Er legt sich ja nie fest.', 'Gedreht. Mitten im Kampf! Darüber reden wir noch, der Wind und ich.'],
    grautvornix: ['Vor dir habe ich keine Angst. Nur vor der Kante. Können wir ein Stück weiter in die Mitte?', 'Ich habe kein einziges Mal geschrien. Nur am Anfang. Und am Ende.'],
    granita: ['Ich bin heute schon viermal gefallen. Das Pech ist also aufgebraucht.', 'Fünfmal.'],
    zapf: ['Ein Stück in vier Sätzen. Der letzte ist laut. Bitte erst danach klatschen.', 'Da hat mir jemand den Schluss umgeschrieben. Er ist besser so.'],
    resa: ['Pst. Ich höre eure Herzen. Alle. Eins klopft viel zu schnell. ...Ach. Das ist meins.', 'So klingt also Verlieren. Ein sehr sauberer Ton.'],
    vera: ['Ich habe mir aufgeschrieben, was ich gleich mache. Hier steht: „Gewinnen.“ Das klingt nach viel Arbeit.', 'Hinten auf dem Zettel steht: „Oder verlieren, auch gut.“ Ich war ja richtig klug.'],
    lotte: ['So weit über dem Meer war ich noch nie. Mir ist ganz landkrank. Schnell, fangen wir an!', 'Gekentert. Auf einem Berg! Das glaubt mir in Fundhafen keiner.'],
    spieglinde: ['Ich bin die Echte. Die Falsche wartet unten. Oder umgekehrt, dann sag ihr bitte nichts davon.', 'Das war ganz eindeutig die Falsche, die da verloren hat.'],
    fay: ['Ich habe mir freigenommen. Zum Kämpfen. Das ist etwas völlig anderes als Arbeit!', 'Feierabend. Das Wort wird jedes Mal schöner.'],
    marianne: ['Dünne Luft habt ihr hier oben. … Unten bei mir ist sie nasser. … Fang ruhig schon an.', 'Untergegangen. … Auf einem Dach. … Das ist mir neu.'],
  };

  // ---------- Vierter Kampf: Beim ersten Mal kommt, wer am Leuchtfeuer nur zugesehen hat. Danach wechseln sie sich ab ----------
  FEUER.LEUTE.vierte = [
    { id: 'ilva', wer: 'Ilva', name: 'Ilva', look: 'ilva', steht: true, team: [['Uhubert', 0], ['Farnosaur', 0], ['Prismar', 0], ['Altvordern', 0], ['Zwölfender', 1]],
      vor: () => zuerst() ? ['Am Leuchtfeuer hat Säusel gekämpft. Ich habe danebengestanden und mitgeschrieben. MITGESCHRIEBEN!', 'Heute schreibt jemand anderes. Ich habe zu tun.'] : SP.flags.ende === 2 ? ['Am Leuchtfeuer war ich wütend. Heute bin ich nur gut vorbereitet. Das ist schlimmer.'] : ['Ich habe nachgelesen, wie du kämpfst. Es steht alles in meinen Heften. Ich kann bloß meine Schrift nicht lesen.'],
      nach: () => zuerst() ? ['Notiert: „Ilva hat verloren.“ Das lasse ich so stehen. Wer Geschichten aufschreibt, muss das aushalten.'] : ['Schon wieder. Ich nehme inzwischen einen Stempel dafür.'],
      sieg: ['Gewonnen? Ich? Moment. Bleib so stehen, das muss ich aufschreiben.'] },
    { id: 'saeusel', wer: 'Säusel', name: 'Säusel', team: [['Eisschemen', -3, 'frost_14'], ['Finsterfell', -3], ['Grimasso', -3], ['Nachtmahr', -3, 'schatten_14'], ['Stillmar', -2, 'traum_14']],
      vor: () => zuerst() ? ['Am Leuchtfeuer hat Ilva gekämpft, für alle, die wach bleiben wollten. Ich stand daneben und habe nichts gesagt. Wie immer.', 'Das passiert mir nicht noch einmal. LOS!'] : ['Ein ALLERletztes Mal, habe ich damals gesagt. Das war gelogen. Ich mache das gern.'],
      nach: () => ['Verloren. Und keiner hat sich die Ohren zugehalten. Nicht einmal ich.'], sieg: ['Oh. Ich habe gewonnen. Darf ich das laut sagen? ...Ich habe gewonnen.'] },
  ];

  // ---------- Bo ----------
  FEUER.LEUTE.bo = { id: 'bo', wer: B, name: B, team: () => [['Böenfalk', 0], ['Felsgrimm', 0], ['Stillmar', 0], ['Donnerwolf', 0], [gegenBo3(), 1]],
    vor: () => zuerst() ? ['Vier geschafft. Ich habe mitgezählt. Und mitgezittert! Für dich. Also, gegen dich. Das ist kompliziert.', 'Weißt du noch, Ilvas Zelt? „Ich war zuerst da“, habe ich gesagt. Und du durftest trotzdem zuerst wählen.', 'Heute war ich WIRKLICH zuerst da. Also los. Bevor ich im Stehen einschlafe!']
      : je(['Zehn Stunden geschlafen! ZEHN! Jetzt hast DU den lauten Titel, und ich bin wach.', 'Papa hat uns Brote mitgegeben. Erst kämpfen, dann Brote. Oder erst ein kleines Brot?', 'Ich habe einen neuen Plan. Er ist streng geheim. Er heißt: „Anders als letztes Mal.“', 'Der Rat fragt, ob ich das jetzt jeden Tag mache. Ich habe gefragt, ob sie das Atmen auch nur einmal machen.'])(),
    nach: () => zuerst() ? ['...', 'Weg. Der Titel ist weg. Ich merke es genau. Es ist auf einmal so schön leise.', 'Gut, dass du es bist. Ich schaue nur kurz ins Feuer. Ganz... kurz...']
      : je(['Knapp! Das war so knapp! ...War es nicht. Aber es hat sich so angefühlt.', 'Behalt ihn noch ein bisschen. Er steht dir. Morgen hole ich ihn.', 'Der Plan war gut. Nur der Schluss hat nicht gestimmt. Und die Mitte.', 'Schon gut, schon gut. Brot?'])(),
    sieg: () => zuerst() ? ['Immer noch ich! IMMER NOCH ICH! Das heißt ja... noch eine Nacht wach.', 'Kommst du bitte gleich wieder?'] : ['GEWONNEN! Der zählt nicht für den Titel, sagt Imme. Aber für MICH zählt er!'] };

  // ---------- Wer sich vordrängelt: nur Leute, bei denen man schon war ----------
  FEUER.LEUTE.gaeste = [
    { id: 'wickel', wenn: () => warIn('dd_haus_c'), wer: 'Oma Wickel', name: 'Oma Wickel', look: 'dd_wickel', team: [['Meck', 0], ['Bibber', 0], ['Flausch', 0], ['Zottel', 1]],
      vor: ['Hier oben zieht es wie in einer Trompete. Und du hast SCHON WIEDER keinen Schal um.', 'Das klären wir jetzt. Danach wird gewickelt, egal, wer gewinnt.'], nach: ['Verloren. Macht nichts. Halt still.'], sieg: ['Siehst du. Mit warmem Hals wäre das nicht passiert.'] },
    { id: 'emil', wenn: () => warIn('nebeltreppe'), wer: 'Stufen-Emil', name: 'Stufen-Emil', look: 'opa', team: [['Sockel', 0], ['Buddel', 0], ['Kullerkies', 0], ['Knack', 0]],
      vor: ['Elftausendneunhundertzwölf. Dreizehn. ...Moment. Es geht nicht mehr weiter. Ich bin OBEN!', 'Was macht man hier, wenn man oben ist? Kämpfen? Meinetwegen. Aber sprich mich nicht auf die Zahl an.'], nach: ['Welche Zahl? ...O nein.'], sieg: ['Gewonnen! Nach elftausendneunhundert... und... ach, Mist.'] },
    { id: 'post', wenn: () => warIn('kritzklippe'), wer: 'Postbotin', name: 'Die Postbotin', look: 'bote', team: [['Schuhu', 0], ['Krakeel', 0], ['Tschilp', 0], ['Flausch', 0]],
      vor: ['Einschreiben! „An den Meister, persönlich, am Feuer.“ Hier steht: „Der Überbringer hat Anspruch auf einen Kampf.“', 'Ich bin im Ruhestand. Aber DEN Brief wollte ich selbst bringen. Ich habe ihn auch selbst geschrieben.'], nach: ['Bitte hier unterschreiben, dass ich verloren habe. Und hier. Und hier noch einmal für die Zentrale.'], sieg: ['Zugestellt! Und zwar mit Nachdruck!'] },
    { id: 'angler', wenn: () => warIn('fundhafen'), get wer() { return (SP.angel || {}).name ? 'Engelbert' : 'Stegangler'; }, get name() { return this.wer; }, look: 'fischer', team: [['Schlüpf', 0], ['Tiefglimm', 0], ['Klabaut', 0], ['Wabbel', 0]],
      vor: ['Pssst. Ich habe meine Angel vom Dach hängen lassen. Zwei Stunden lang. Da hat nichts gebissen außer dir.', 'Dann nehme ich eben dich.'], nach: ['Vom Haken gesprungen. Die Guten springen immer. Ich setz mich wieder an die Kante.'], sieg: ['Na bitte. SO einen Brocken habe ich lange nicht mehr gehabt.'] },
    { id: 'papa', wenn: () => fl('feuer_papa'), wer: 'Bos Papa', name: 'Bos Papa', look: 'mann', team: [['Glitsch', 0], ['Plappel', 0], ['Buddel', 0], ['Knuff', 1]],
      vor: ['Ich wollte nur Bos Mütze bringen. Da liegt sie, er hat sie nicht aufgesetzt, und jetzt stehe ich hier vor einem Feuer.', 'Früher habe ich auch gekämpft. Sag es ihm nicht. ...Doch. Sag es.'], nach: ['Puh. Also DAS macht er jeden Tag? Freiwillig?'], sieg: ['Hat er das gesehen? BO! HAST DU DAS GESEHEN?'] },
  ];
  // Wer nicht ohnehin am Feuer sitzt, steht während seines Kampfs daneben
  FADEN.figur.push({ karte: 'gipfeldach', id: 'feuer_gast', x: 10, y: 8, dir: 1, da: () => !!FEUER.gast, get look() { return FEUER.gast ? FEUER.gast.look : 'opa'; }, get name() { return FEUER.gast ? FEUER.gast.wer : ''; }, text: '...' });

  // ---------- Bo am Feuer. Solange er daheim auf jemanden wartet (Faden „Bos Fundstücke“), ist er nicht hier ----------
  const vermisst = () => !!fl('bo_regal') && !fl('bo_heim'), amFeuer = () => FEUER.offen() && !vermisst();
  FADEN.figur.push({ karte: 'gipfeldach', id: 'feuer_bo', x: 12, y: 8, look: 'bo', dir: 1, name: B, fn: 'feuerBo', da: amFeuer });
  { const daheim = FADEN.figur.find(f => f.id === 'bo_daheim'), alt = daheim.da; daheim.da = () => alt() && !amFeuer(); }
  FADEN.gespraech.push({ wer: ['gipfeldach', 'feuer_bo'], zeichen: '!', wenn: () => FEUER.offen() && !fl('feuer_bo'), tu: () => kennenlernen() });
  async function kennenlernen() {
    await rede(['DA bist du! Ich war vor dir da! Zum ersten Mal! Hast du das gesehen? ...Natürlich nicht. Du warst ja noch nicht da.', 'Das mit dem Rat und dem Tee, das war bloß die Aufnahmeprüfung. Das Richtige heißt FEUERRUNDE.', 'Fünf Kämpfe hintereinander. Kein Rasthaus, kein Tee, nur was du im Beutel hast. Wer alle fünf schafft, ist Meister.', 'Und jetzt rate, wer Meister ist. Rate! ...Du rätst ja gar nicht. ICH!'], B);
    await sag('Bo strahlt. Unter seinen Augen sind sehr dunkle Ringe.'); await rede(['Seit drei Nächten schlafe ich nicht. So ein Titel ist LAUT. Man liegt da und ist die ganze Zeit Meister.', 'Also setz dich ans Feuer und hol ihn dir. Ich meine: Versuch es nur! Ich meine: Beeil dich bitte.'], B); SP.flags.feuer_bo = 1;
  }
  EREIGNIS.feuerBo = () => rede(zuerst() ? 'Setz dich ans Feuer, dann geht es los. Ich bin der Fünfte. Der Letzte. Der MEISTER! (er gähnt)' : je(['Der Titel sitzt schief. Soll ich ihn mal kurz halten?', 'Ich war schon um sechs hier. Um sechs! Da war das Feuer noch gar nicht richtig wach.', 'Ich wärme mich nur auf. Ich wärme mich seit gestern auf.'])(), B);

  // ---------- Am Feuer ----------
  FADEN.vorher('ratsfeuer', () => FEUER.da() && !FEUER.freundlich, async () => {
    const st = FEUER.stand(), A = [['Feuerrunde', antreten], ['Freundschaftlich mit dem Rat', freundlich], ...(st.n ? [['Ins Feuerbuch schauen', () => LG.buch('feuerbuch')]] : []), ['Nur die Hände wärmen', () => sag('Das Feuer macht keinen Rauch. Es riecht trotzdem ein bisschen nach früher.')]];
    const n = await wahl(A.map(a => a[0]), { x: 52, y: 62, w: 182, ab: true }); if (A[n]) await A[n][1]();
  });
  async function freundlich() { FEUER.freundlich = true; try { await EREIGNIS.ratsfeuer(); } finally { FEUER.freundlich = false; } }
  async function antreten() {
    if (vermisst()) return rede(['Unser Meister ist gerade nicht da. Er musste nach Hause, irgendetwas mit einem Regal.', 'Er kommt sofort wieder, sagt er. Er muss nur vorher mit dir reden.'], 'Imme');
    if (!FEUER.offen()) return rede(['Für heute ist der Titel verteidigt! Bo ist schon heimgerannt und übt.', 'Morgen brennt es wieder. Es brennt ja immer.'], 'Imme');
    if (!fl('feuer_bo')) await kennenlernen(); if (!(await frage(zuerst() ? 'Fünf Kämpfe ohne Rasthaus. Es zählt nur, was im Beutel ist. Antreten?' : 'Fünf Kämpfe ohne Rasthaus. Den Titel verteidigen?', 'Imme'))) return rede('Lauf nicht weg! Oder doch, hol noch Tee. Das Feuer wartet.', 'Imme');
    await FEUER.runde();
  }

  // ---------- Danach: Eintrag, Lohn und beim ersten Mal die Ratsglut ----------
  const STEINE = ['lichtsplitter', 'glutkern', 'flutperle', 'frostkristall'];
  FEUER.feier = async (n) => {
    if (n > 1) {
      await FADEN.klang([67, 72, 76, 79], 0.3); await sag('Titel verteidigt. Imme schlägt das Feuerbuch auf und schreibt: „Schon wieder.“'); if (n === 10) await sag('Das war die zehnte Runde. Imme näht hinten Seiten an.');
      return FADEN.lohn([[STEINE[n % 4], 1], ['goldsiegel', 3], ['starksud', 2]], Math.min(9000, 5000 + n * 400));
    }
    await sag('Bo schläft. Im Sitzen, mit offenem Mund. Er lächelt dabei.'); await rede(['Pst! ALLE LEISE! Er schläft!', 'Komm her. Wir haben ein Buch dafür. Name? Kenne ich. Team? Kenne ich. Beruf?'], 'Imme'); await sag('„Meister“, schreibt sie. Mit einem Schnörkel, der bis auf den Tisch geht. Einen Tisch gibt es hier nicht.');
    lied('titel'); await klaenge([60, 64, 67, 72, 76, 79, 84], 0.7, 'triangle', 9); await sag('Du bist Meister der Feuerrunde. Du und ' + (SP.team.length > 1 ? SP.team.slice(0, -1).map(wesenName).join(', ') + ' und ' : '') + wesenName(SP.team[SP.team.length - 1]) + '.');
    await rede(['Das Buch nimmst du mit. Und das hier auch. Vorsicht, warm!', 'Das ist ein Stück vom Feuer. Einmal am Tag wird davon dein ganzes Team wieder frisch, egal, wo du bist. Nur nicht in der Runde. Das wäre ja GEMOGELT.'], 'Imme'); gib('feuerbuch', 1); await FADEN.lohn([['ratsglut', 1], ['goldsiegel', 5]], 10000);
    await sag('Der Titel gehört dir. Man kann ihn jeden Tag verteidigen. Bo wird da sein. Sobald er wach ist.'); lied(W.karte.musik);
  };

  // ---------- Bos Vater hört davon ----------
  FADEN.gespraech.push({ wer: ['haus_bo', 'bopapa'], zeichen: '!', wenn: () => FEUER.meister() && !fl('feuer_papa'), async tu() {
    await rede(['Bo war hier. Er hat zwei Tage durchgeschlafen. Die Schuhe hatte er noch an.', 'Dann ist er aufgewacht und hat gesagt: „Papa, ich war Meister.“ Und ich habe gesagt: „Ich weiß.“', 'Ich wusste es natürlich nicht. Aber ich habe es sofort geglaubt.'], 'Bos Papa');
    await sag('Er packt Brote ein. Erst zwei, dann noch zwei, dann den ganzen Laib.'); await rede(['Du hast ihn jetzt, den Titel. Pass gut auf ihn auf.', '...Auf Bo, meine ich. Auf den Titel von mir aus auch.'], 'Bos Papa'); SP.flags.feuer_papa = 1; await FADEN.lohn([['koch_brot', 6]]);
  } });

  ZIELE.push({ faden: true, name: 'Feuerrunde', da: () => FEUER.da(), fertig: 'Du bist Meister der Feuerrunde. Jeden Tag darf jemand versuchen, das zu ändern. Meistens Bo.', schritte: [
    { t: 'Am Ratsfeuer auf dem Dach der Welt sitzt jemand, der sonst nie zuerst da ist.', ok: () => fl('feuer_bo'), ort: () => vermisst() ? 'wurzelheim' : 'gipfeldach' },
    { t: 'Gewinne die Feuerrunde: fünf Kämpfe am Ratsfeuer, ohne Rasthaus dazwischen.', ok: () => FEUER.meister(), ort: () => 'gipfeldach' },
    { t: 'Erzähl Bos Vater in Wurzelheim von der Feuerrunde.', ok: () => fl('feuer_papa'), ort: () => 'wurzelheim' } ] });
}
