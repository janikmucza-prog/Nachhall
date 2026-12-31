'use strict';
// ===================================================================
// NACHHALL  -  Faden „Erste Seite“: Die Chronik war immer deine, nur radiert. In fünf Ländern kehrt je ein Satz in Kinderschrift zurück.
// Stand: seite0_<land> je Satz, seite0_kokel (das Holz ist angekommen), seite0_fertig. Den letzten Satz kennt Ilva an der Kritzklippe, nach dem Ende.
// ===================================================================
{
  const alle = () => SATZ.every(s => fl('seite0_' + s.id)), zahl = () => SATZ.filter(s => fl('seite0_' + s.id)).length;
  const SATZ = [
    { id: 'heide', karte: 'windallee', x: 13, y: 30, bild: 'vogelscheuche', satz: '„Der Wind hat meine Mütze. Ich habe sie ihm geschenkt.“', suche: 'In der Windallee, in der Goldheide, trägt jemand etwas, das dir gehört.',
      finden: ['Eine Vogelscheuche. Unter dem Strohhut trägt sie noch eine zweite Mütze. Eine kleine rote.', 'Innen steht ein Name, mit Wäschestift. Deiner.', 'Du probierst sie auf. Sie passt dir nicht mehr. Der Scheuche passt sie.'], danach: 'Die Scheuche trägt deine alte Mütze. Der Wind zupft daran. Er nimmt sie nicht mit. Er schaut nur.' },
    { id: 'frost', karte: 'schneepass', x: 9, y: 36, bild: 'frostwort', satz: '„Ich habe den Berg etwas gefragt. Er überlegt noch.“', suche: 'Am Schneepass, im Frostkamm, ist eine Frage eingefroren. Unten, bei der letzten Kehre.',
      finden: ['Ein Wort steckt im Eis. Es hängt sehr tief. So tief, wie ein Kind spricht.', 'Du hauchst es an. „Wer fängt an?“, sagt eine helle Stimme. Es ist deine.', 'Es tropft. Dann taut noch etwas nach, von ganz unten aus dem Berg. Es hat lange gebraucht.', '„Du“, brummt es. „Wer sonst.“'], danach: 'Ein kleiner nasser Fleck im Schnee. Er sieht aus wie ein Fragezeichen. Der Punkt ist schon zugefroren.' },
    { id: 'sand', karte: 'glaswueste', x: 28, y: 13, bild: 'aschespiegel', satz: '„Hier ist es immer fünf vor zwölf. Ilva sagt, dann kommen wir nie zu spät.“', suche: 'In der Glaswüste, im Flimmersand, wartet ein Spiegelbild. Seit Jahren, am rechten Rand.',
      finden: ['Ein Spiegel aus Sand und Blitz. Du schaust hinein.', 'Dein Spiegelbild hat eine Zahnlücke. Du nicht. Nicht mehr.', 'Es hält ein Eis hoch. Dann zeigt es neben sich. Da steht jemand mit einem viel zu großen grünen Hut und hat auch eins.', 'Beide winken. Als du zurückwinkst, bist wieder nur du darin.'], danach: 'Nur du. Etwas größer als neulich. Am Rand klebt ein Abdruck, klein und nach Vanille.' },
    { id: 'blau', karte: 'ub_riff', x: 20, y: 9, bild: 'notenblatt', satz: '„Ilva kann nicht singen. Ich auch nicht. Wir haben es zusammen gemacht, dann merkt es keiner.“', suche: 'Im Buntriff, unter dem Meer, liegen Noten. Mit Wachsmalstift geschrieben.',
      finden: ['Ein Notenblatt, mit Wachsmalstift. Zwei Stimmen. Über der einen steht „ich“, über der anderen „Ilva“.', 'Beide sind falsch. Zusammen geht es.', 'Du summst deine. Oben am Hang summt die Orgel die andere. Sie hat sie sich gemerkt.'], danach: 'Ein Duett für zwei, die nicht singen können. Unten steht: „Zugabe!!!“ Und ganz klein: „(Nein. Der Fisch.)“' },
    { id: 'asche', karte: 'aschenstrand', x: 13, y: 10, bild: 'holz', satz: '„Einem Vogel Holz versprochen. NICHT VERGESSEN!!“', suche: 'Am Aschenstrand liegt ein Bündel, das jemand nur kurz abgelegt hat.',
      finden: ['Ein Bündel Holz, sauber verschnürt. Daran hängt ein Zettel: „Bin gleich zurück!“', 'Die Schrift ist deine. Nur größer.', 'Das Holz ist grau vor Asche. Es liegt schon ziemlich lange hier.'], nimmt: 1 },
  ];
  for (const s of SATZ) FADEN.fund.push({ karte: s.karte, x: s.x, y: s.y, bild: s.bild, da: () => fl('starter') && !(s.nimmt && fl('seite0_' + s.id)), async tu() {
    if (fl('seite0_' + s.id)) return sag(s.danach); for (const t of s.finden) await sag(t); SP.flags['seite0_' + s.id] = 1; if (s.nimmt) await sag('Du nimmst das Bündel mit. Versprochen ist versprochen.');
    await FADEN.klang([72, 76, 79], 0.5); await sag(zahl() === 1 ? 'In deiner Tasche raschelt es. Auf der ersten Seite deiner Chronik, die immer leer war, steht auf einmal ein Satz. In Bleistift, in sehr großen Buchstaben.' : 'Auf der ersten Seite steht jetzt noch ein Satz:'); await rede(s.satz, 'Erste Seite');
    if (zahl() === 1) await sag('Die Schrift kennst du. Du hattest sie nur kleiner in Erinnerung.'); else if (alle()) await sag('Fünf Sätze. Darunter ist noch Platz für einen. Man sieht, dass da einmal etwas stand.');
  } });

  // ---------- Leute, die es merken ----------
  FADEN.gespraech.push(
    { wer: ['windallee', 'g:windalleeη'], zeichen: '!', wenn: () => fl('seite0_heide') && !fl('seite0_opa'), async tu(f, N) { SP.flags.seite0_opa = 1; await rede(['Siehst du. Rote Mütze, gleicher Gang. Ich vergesse nie einen Gang.', 'Du hast damals geheult, als sie weg war. Dann hast du überlegt. Dann hast du gerufen: „Behalt sie! Dir ist ja immer kalt!“', 'Seitdem ist er netter. Er schubst nur noch aus Gewohnheit.', '...Gesichter vergesse ich übrigens ständig. Wer bist du?'], N); } },
    { wer: ['schneepass', 'g:schneepassι'], zeichen: '!', wenn: () => fl('seite0_frost') && !fl('seite0_rieke'), async tu(f, N) { SP.flags.seite0_rieke = 1; await rede(['Eine ANTWORT? Auf eine eingefrorene Frage? Und sie ist angekommen?', 'Moment. Ich muss mich setzen. Ich bin Postbotin. Ich setze mich sonst nie.', 'Weißt du, was das heißt? Es dauert nur. Es dauert alles nur!'], N); await sag('Rieke steht auf, zieht die Mütze gerade und trägt sehr entschlossen eine leere Tasche den Berg hinauf.'); } },
  );
  // Kokel: Er war nie Holz holen. Er ist stehen gelassen worden
  FADEN.vorher('aschePhoenax', () => fl('asche_fertig') && fl('seite0_asche') && !fl('seite0_kokel'), async () => {
    const K = 'Kokel'; await sag('Eine kleine Flamme hüpft aus dem Nest und bleibt vor deinem Bündel stehen.'); await rede(['Ist das... Holz? MEIN Holz?', 'DU warst das! Der kleine Mensch mit der roten Mütze! „Warte hier“, hast du gesagt. „Ich hole dir welches. Bin gleich zurück!“', 'Ich war nie Holz holen. Das habe ich nur erzählt. Es klang besser als: Ich bin stehen gelassen worden.'], K);
    const n = await wahl(['Ich habe es vergessen. Es tut mir leid', 'Ich bin doch gleich zurückgekommen'], { x: 16, y: 70, w: 216, ab: false }); await rede(n === 1 ? ['Gleich! DREIHUNDERT JAHRE nennt es gleich!', '...Na gut. Vielleicht waren es ein paar weniger. Ich bin ein Feuer. Ich habe keinen Kalender.'] : ['Das haben alle. Ich auch. Ich wusste nur noch: Da kommt jemand. Also habe ich gewartet.', 'Und du bist ja gekommen.'], K);
    await sag('Kokel setzt sich auf das Bündel. Es knackt.'); await rede(['Es ist feucht. Es ist krumm. Es ist voller Sand.', 'Es ist das beste Holz, das ich je hatte.'], K); SP.flags.seite0_kokel = 1; await FADEN.lohn([['glutkern', 1], ['goldsiegel', 1]]);
  });

  // ---------- Der letzte Satz ----------
  FADEN.gespraech.push({ wer: ['kritzklippe', 'ilva_klippe'], zeichen: '!', wenn: () => fl('ende') && alle() && !fl('seite0_fertig'), async tu() {
    const I = 'Ilva'; await rede(['Was hast du da? ...Oh. Die erste Seite.', 'Das war gar kein Abenteuer, weißt du? Das waren die Sommerferien. Einmal ganz herum wollten wir. Auch durch die Länder ohne Karte.', 'Du hast alles aufgeschrieben, und ich habe gemalt. Die Karte habe ich am zweiten Tag verloren. Darum haben wir ja alles gefunden.'], I); if (!fl('seite0_kokel')) await rede('Das mit dem Vogel hat dich nachts wach gehalten. Bring ihm das Holz. Er wohnt oben im Krater.', I);
    await sag('Unten auf der Seite fehlt ein Satz. Ilva muss nicht hinsehen.'); await rede(['Den kenne ich auswendig. Du hast ihn am letzten Abend geschrieben. Und ich habe ihn dir diktiert.', '„Ilva sagt, das Schönste wäre, alles noch einmal zum ersten Mal zu sehen.“'], I); await pause(40);
    await sag('Unten rauscht das Meer. Es rauscht eine ganze Weile.'); await rede('Am nächsten Morgen habe ich den Ersten angestupst.', I); if (SP.flags.ilva_antwort === 2) await rede('Du darfst immer noch wütend sein. Ich habe extra mehr Tee gekauft.', I);
    const n = await wahl(['Und? War es schön, noch einmal?', 'Dann schreiben wir jetzt weiter'], { x: 30, y: 70, w: 200, ab: false }); await rede(n === 1 ? ['Ich habe dir zwanzig Briefe geschrieben und dir heimlich zugesehen, wie du Lianenfurt zum ersten Mal siehst. Zum zweiten ersten Mal.', '...Ja. Doch. Aber ich mache es nie wieder.'] : ['Wir? ...Gib her. Nein, du zuerst. Es ist deine.'], I);
    await sag('Ihr sitzt nebeneinander an der Klippe. Du schreibst. Ilva malt einen schiefen Hut daneben. Unten auf der ersten Seite steht jetzt:'); const m = await wahl(['„Wir sind wieder da.“', '„Beim nächsten Mal nehmen wir die Karte mit.“'], { x: 4, y: 70, w: 232, ab: false }); SP.flags.seite0_satz = m === 1 ? 2 : 1; await FADEN.klang([60, 64, 67, 72, 76, 79], 0.8); await sag('Die Buchstaben sind jetzt alle gleich groß. Fast.'); if (m === 1) await rede('Ich verliere sie sowieso wieder.', I);
    SP.flags.seite0_fertig = 1; await FADEN.lohn([['goldsiegel', 5], ['lichtsplitter', 1]]);
  } });

  ZIELE.push({ faden: true, name: 'Erste Seite', da: () => zahl() > 0, fertig: 'Die erste Seite ist wieder voll: sechs Sätze, ein schiefer Hut und sehr viel Bleistift.', schritte: [
    ...SATZ.map(s => ({ t: () => s.suche + ' Zurück auf der ersten Seite: ' + zahl() + ' von 5 Sätzen.', ok: () => fl('seite0_' + s.id), ort: () => s.karte })),
    { t: 'Kokel wartet noch auf sein Holz. Er wohnt oben im Krater, wenn er erst einmal zu Hause ist.', ok: () => fl('seite0_kokel'), ort: () => fl('asche_fertig') ? 'krater4' : 'aschenstrand' },
    { t: 'Unten auf der ersten Seite fehlt ein Satz. Ilva an der Kritzklippe kennt ihn, sobald das Leuchtfeuer wieder brennt.', ok: () => fl('seite0_fertig'), ort: () => 'kritzklippe' } ] });
}
