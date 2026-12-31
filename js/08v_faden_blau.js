'use strict';
// ===================================================================
// NACHHALL  -  Drei Aufgaben aus Mittendrin, die Unterblau mit den Ländern darüber verbinden
// ub_blase (Bente, Stegangler in Fundhafen), ub_wind (Tida, Schirmopa in der Windallee), ub_oben (Kunigunde)
// ===================================================================
{
  const stand = (id) => SP.flags['q_' + id] || 0;
  // Solange die Aufgabe läuft, bleibt man auch dann draußen, wenn man sonst zu Hause wäre. So wie Onno auf seiner Bank
  for (const [figur, aufgabe] of [['ub_bente', 'ub_blase'], ['ub_tida', 'ub_wind'], ['ub_kunigunde', 'ub_oben']]) {
    const tag = MITTEN.TAG[figur], platz = tag.find(p => p), wartend = tag.map(p => p || platz);
    Object.defineProperty(MITTEN.TAG, figur, { enumerable: true, get: () => SP && stand(aufgabe) === 1 ? wartend : tag });
  }

  const FAESSCHEN = ['einem Regenschirm', 'einem Wecker', 'einem Schlittschuh'];
  AUFGABEN.push(
    { id: 'ub_blase', name: 'Gruß an Rüdiger', geber: ['ub_stadt', 'ub_bente'], ab: () => true, ort: () => 'fundhafen',
      start: ['Ich gebe jeder Blase einen Namen. Dann steigt sie hoch und ist weg. Und ich weiß nie, ob sie angekommen ist.', 'Kannst du oben mal fragen? Da muss doch jemand sitzen, der aufpasst. Frag nach Rüdiger. Dem ersten. Der siebte war frech.'],
      text: () => fl('ub_blase_ok') ? 'Erzähl Bente in Mittendrin, was die Blasen oben sagen.' : 'Frag oben, wo die Blasen ankommen. In Fundhafen sitzt einer am Steg und horcht aufs Wasser.', fertig: () => fl('ub_blase_ok'),
      ende: ['Sie sagen ihren Namen? LAUT? Wenn sie ankommen?', 'Dann gehen sie ja gar nicht kaputt. Dann stellen sie sich vor!', 'Ich muss mir viel bessere Namen ausdenken. Und eine Frage. Die nächste bekommt eine Frage mit!'], geld: 1800, lohn: [['heiltee', 3], ['goldsiegel', 1]],
      danach: () => fl('ub_hinnerk') ? ['HINNERK! Er heißt Hinnerk! So habe ich noch keine genannt!', 'Die da ist jetzt Hinnerk. Und die auch. Und die ganz große da. Der wird Augen machen.'] : ['Die eben hieß „Und wie heißt du?“. Mal sehen, ob etwas zurückkommt.', 'Kannst du horchen, wenn du oben bist? Am Steg?'] },
    { id: 'ub_wind', name: 'Ein Haus voll Wind', geber: ['ub_stadt', 'ub_tida'], ab: () => true, ort: () => 'windallee',
      start: ['Siehst du die Wäsche? Sie hängt. Seit neun Jahren. Nicht ein einziges Mal hat sie geflattert.', 'Meine Großmutter hat erzählt, oben gibt es etwas, das schubst. Man sieht es nicht, und es klaut einem den Hut. Ich glaube ja kein Wort.', 'Bringst du mir ein bisschen davon? Nur ein Schneckenhaus voll.'],
      text: () => fl('ub_wind_ok') ? 'Der Wind rappelt im Schneckenhaus. Bring ihn Tida in Mittendrin.' : 'Fang ein Schneckenhaus voll Wind. In der Windallee, in der Goldheide, gibt es am meisten. Der Alte mit dem Schirm weiß, wann er Luft holt.', fertig: () => fl('ub_wind_ok'),
      ende: ['Da ist er drin? In dem kleinen Ding? Na, dann mach mal auf. ...Oh.', 'OH! Sie flattert! Das Laken WINKT! Oma hatte recht! Alle festhalten!', 'Und er bleibt? Er wohnt jetzt in der Leine? Dann stelle ich ihm abends etwas hin. Was isst denn Wind?'], geld: 2400, lohn: [['klartee', 2], ['goldsiegel', 1]],
      danach: ['Er heißt Helmut. Morgens zupft er am Laken, abends an mir.', 'Trocken wird die Wäsche immer noch nicht. Aber sie hat jetzt Spaß dabei.'] },
    { id: 'ub_oben', name: 'Fachfrau für oben', geber: ['ub_stadt', 'ub_kunigunde'], ab: () => true, bild: 'fass', dinge: [['ub_wiese', 22, 10], ['ub_tang', 10, 25], ['ub_riff', 36, 7]], get wort() { return 'Ein kleines Fass von oben. Innen klappert es. Du schaust hinein: Es ist gefüllt mit ' + FAESSCHEN[Math.min(2, sammelZahl(this))] + '.'; },
      start: ['Du kommst von OBEN. Sehr gut. Dann kannst du bestätigen, was ich sowieso schon weiß.', 'Drei Fässchen sind heruntergekommen: auf die Wogenwiese, in den Tangwald und ins Buntriff. Bring sie mir. Dann erkläre ich dir, was ihr da oben so benutzt.'], text: 'Finde drei Fässchen: auf der Wogenwiese, im Tangwald und im Buntriff.',
      ende: ['Ein Regenschirm. Klar. Man hält ihn verkehrt herum, und dann hat man eine Schüssel Regen.', 'Ein Wecker. Er weckt. Aber wer weckt IHN? Daran habt ihr nicht gedacht.', 'Und ein Schlittschuh. Ein Messer, das man sich an den Fuß bindet. ...Ihr habt es da oben wirklich nicht leicht.'], geld: 2000, lohn: [['starksud', 2], ['goldsiegel', 1]],
      danach: () => SP.flags.ub_oben_frage === 1 ? ['Auf meinem neuen Schild steht: „Kunigunde. Manchmal falsch, immer schön.“', 'Zwack hat es an mich gehängt. Es sitzt schief. Also genau richtig.'] : ['Oben wart ihr mal, ja? Wo das Wasser immer von OBEN kommt? Mit dem Regenschirm habt ihr dann ja eine Schüssel.', 'Alles geklärt. Fragen beantworte ich von Mittag bis zur Dämmerung.'] },
  );
  for (const q of AUFGABEN) if (q.dinge && !q.bereit) aufgabeVorbereiten(q);

  FADEN.gespraech.push(
    { wer: ['fundhafen', 'g:fundhafenλ'], zeichen: '!', wenn: () => stand('ub_blase') === 1 && !fl('ub_blase_ok'), async tu(f, N) {
      await rede(['Pssst. ...Blasen? Ja. Jeden Morgen. Blubb, und dann sagt es etwas. Ganz leise.', 'Ich dachte, das bin ich. Ich sitze viel allein hier. „Rüdiger“, sagt es. „Rüdiger.“ „Rüdiger zwei.“', 'Das sind NAMEN? Die stellen sich mir vor? ...Dann habe ich ungefähr neunhundert Rüdigers nicht zurückgegrüßt.'], N);
      await sag('Er legt die Angel weg und zieht den Hut vor dem Wasser.'); ton(79, 0.12, 'sine', 0.08); await pause(20); await sag('Blubb. „Guten Morgen, Rüdiger“, sagt er. Es ist längst nicht mehr Morgen.'); SP.flags.ub_blase_ok = 1; await sag('Das wird Bente hören wollen.');
    } },
    { wer: ['fundhafen', 'g:fundhafenλ'], zeichen: '!', wenn: () => stand('ub_blase') === 2 && !fl('ub_hinnerk'), async tu(f, N) {
      await rede(['Pssst. Heute früh kam eine ganz große. Die hat etwas anderes gesagt. „Und wie heißt du?“, hat sie gesagt.', '...', 'Das hat mich hier seit dreißig Jahren keiner gefragt. Hinnerk. Ich heiße Hinnerk.'], N); await sag('Er beugt sich ganz nah über das Wasser und sagt es noch einmal. Deutlich. Damit es bis unten reicht.'); SP.flags.ub_hinnerk = 1; await FADEN.lohn([['flutperle', 1]]);
    } },
    { wer: ['windallee', 'g:windalleeη'], zeichen: '!', wenn: () => stand('ub_wind') === 1 && !fl('ub_wind_ok'), async tu(f, N) {
      await rede(['Wind? Zum MITNEHMEN? Das hat mich noch keiner gefragt. Die meisten wollen ihn loswerden.', 'Halt das Schneckenhaus hoch. Warte. Er holt Luft ... er pfeift ... JETZT!'], N); for (let i = 0; i < 8; i++) { ton(60 + i * 3, 0.16, 'sine', 0.06); await pause(4); } ruettle(16, 0.03); ton(50, 0.1, 'square', 0.1); await pause(16);
      await sag('Plopp. Du hältst den Daumen darauf. Es rappelt.'); await rede(['Nicht schütteln. Und sag ihm, wohin es geht. Er verreist nicht gern ohne Bescheid.'], N); await sag('Du flüsterst es ins Schneckenhaus. Das Rappeln hört auf. Dann rappelt es doppelt so schnell. Er freut sich.'); SP.flags.ub_wind_ok = 1;
    } },
    ...['ub_stadt', 'ub_haus_c'].map((ort) => ({ wer: [ort, 'ub_kunigunde'], zeichen: '?', wenn: () => stand('ub_oben') === 2 && !fl('ub_oben_frage'), async tu(f, N) {
      await rede('Du. Sag mal. Unter uns. Liege ich eigentlich manchmal falsch?', N); const n = await wahl(['Manchmal. Aber schöner als richtig', 'Nie. Kein einziges Mal'], { x: 24, y: 70, w: 206, ab: false }); SP.flags.ub_oben_frage = n === 1 ? 2 : 1;
      if (n === 1) await rede(['Dachte ich mir. Du bist auch nur höflich. Das ist ein Merkmal von oben. Steht in meinen Unterlagen.', '...Danke trotzdem.'], N); else await rede(['Schöner als richtig.', 'Das schreibe ich auf ein Schild. Das hänge ich mir um.', 'Und irgendwann nimmst du mich mit hinauf. Nur bis knapp unter die Oberfläche. Den Rest erkläre ich mir dann.'], N); await FADEN.lohn([['lichtsplitter', 1]]);
    } })),
  );
}
