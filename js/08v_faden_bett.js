'use strict';
// ===================================================================
// NACHHALL  -  Faden „Bettzeug“: Fünf vergessene Länder haben die drei Schläfer ausgestattet. Fünfmal war auch etwas Kleines dabei.
// Stand: bett_<land> je Land, bett_frage (Säusel kennt die Unterschrift), bett_fertig. Aufgelöst wird es in der Stille, bei Säusel.
// Ausläufer: Mohn für Urwurz, eine Socke für Gebirgon, eine Prise für Tiefatem, danach Post an alle fünf.
// ===================================================================
{
  const schein = (L) => rede(L, 'Lieferschein'), alle = () => BETT.every(b => fl('bett_' + b.id)), zahl = () => BETT.filter(b => fl('bett_' + b.id)).length;
  const BETT = [
    { id: 'heide', wer: ['mohnfelder', 'g:mohnfelderθ'], suche: 'In der Goldheide hat jemand sehr große Kissen gestopft. Frag Mohnika in den Mohnfeldern.', async tu(f, N) {
      await rede(['Müde siehst du aus. Willst du ein Kissen? Eins habe ich noch. Es liegt seit vierzig Jahren im Weg.', 'Meine Mutter hat früher Kissen gestopft. Mit Mohn. Eines Tages kam eine Bestellung: drei Stück. Jedes so groß wie ein Dorfplatz.', '„Wer legt denn da seinen Kopf drauf?“, hat sie gefragt. „Jemand, der müde ist“, haben sie geflüstert. Die flüsterten alle.', 'Das vierte haben sie liegen lassen. Es ist ganz klein. Hier.'], N);
      await FADEN.steck('Ein Kinderkissen. Innen raschelt Mohn. Außen hängt ein Zettel daran.'); await schein(['„3 Kissen, sehr groß. 1 Kissen, klein. Dankend erhalten.“', '„Bitte vergessen Sie diese Lieferung. Und danach bitte sich selbst.“']);
      await sag('Unterschrieben mit einem S. Es ist so wackelig, als hätte es vorher noch nie jemand versucht.'); await rede(['Am nächsten Morgen standen wir auf keiner Karte mehr. Die ganze Heide.', 'Meine Mutter sagt bis heute: Wir haben einfach zu gut geliefert.'], N);
    }, post: ['Post! Von einem S! „Das Kissen ist sehr gut. Entschuldigung für die Verspätung.“', 'Vierzig Jahre! Meine Mutter hat den Brief gerahmt. Dann hat sie sich daruntergelegt und ist eingeschlafen. Zufrieden, glaube ich.'] },
    { id: 'frost', wer: ['dd_haus_c', 'dd_wickel'], suche: 'Im Frostkamm soll es Decken in Größe Berg geben. Frag Oma Wickel in Daunendorf.', async tu(f, N) {
      await rede(['Eine Decke suchst du? Welche Größe? Kind, Riese oder Berg?', 'Berg hatten wir wirklich einmal. Drei Stück. Das ganze Dorf hat gestopft, zwei Winter lang. Zum Falten mussten wir ins Tal.', 'Eine vierte war auch bestellt. Für jemanden mit sehr kurzen Beinen. Die haben sie nicht mitgenommen. Dabei war das die beste.'], N);
      await FADEN.steck('Eine kleine Daunendecke. In eine Ecke ist gestickt: „Für die Kleinste. Damit du auch schlafen kannst.“'); await schein(['„3 Decken, Größe Berg. 1 Decke, klein. Dankend erhalten. S.“', '„PS: Bei einem gucken die Füße raus. Er sagt, das macht nichts. Er lügt.“']);
      await rede('Die Füße gucken RAUS? Zeig her! Wo steht das? Ich brauche meine Brille! Und Wolle!', N);
    }, post: ['Ein S hat mir geschrieben. „Die Decke reicht jetzt nur noch bis zum Knie. Sie ist trotzdem die beste.“', 'Bis zum KNIE! Ich stricke an. Unten herum. Ich kann doch kein S frieren lassen.'] },
    { id: 'sand', wer: ['tausendtor', 'tt_koernchen'], suche: 'Im Flimmersand liegt der beste Schlafsand der Welt. Frag Körnchen an der Sanduhr in Tausendtor.', async tu(f, N) {
      await rede(['Weißt du, was das Schwerste an meiner Arbeit ist? Wach bleiben. Das da drin ist nämlich Schlafsand. Die ganze Uhr.', 'Den hat man früher weit weg geliefert. Drei Fuhren auf einmal, mit vierzig Kamelen. Die Kamele kamen gähnend zurück.', 'Ein Säckchen ist übrig. Das kleine Mädchen, das unterschrieben hat, hat es wieder auf den Tisch gelegt. Sie musste dafür auf einen Hocker steigen.'], N);
      await FADEN.steck('Ein Säckchen, kaum größer als deine Faust. Wenn man es drückt, gähnt es.'); await schein(['„3 Fuhren Schlafsand. 1 Säckchen. Dankend erhalten. S.“', '„Das Säckchen brauche ich nicht. Einer muss ja aufpassen.“']); await rede('Auf wen, stand da nicht. Ich passe auf ein Korn auf. Ich habe das gleich verstanden.', N);
    }, post: ['Ich habe einen Brief bekommen. Aus dem Tieflicht. „Heute hat jemand anders aufgepasst“, steht da. „Es ist nichts passiert.“', 'Weißt du was? Ich setze mich kurz hin. Das Korn fällt auch ohne mich. ...Nur kurz.'] },
    { id: 'blau', wer: ['ub_riff', 'ub_rosamunde'], suche: 'Unter dem Meer hat jemand ein Schlaflied gespielt, das acht Stunden dauert. Frag Rosamunde im Buntriff.', async tu(f, N) {
      await rede(['Ein Lied zum Einschlafen? Das längste, das die Orgel je gespielt hat, war eins. Acht Stunden. Für drei Zuhörer, stand auf der Bestellung.', 'Sie kam in einer Flasche herunter. Wir haben gespielt, bis oben alles still war. Danach kam nie wieder eine Flasche. Wir dachten, es hätte nicht gefallen.', 'Eine Strophe war extra. Eine kurze, für ein Kind. Die hat keiner abgerufen. Seitdem wacht die Orgel nachts auf und will wissen, wie sie ausgeht.'], N);
      await sag('Rosamunde summt sie dir vor. Sie ist so kurz, dass du sie gleich behältst.'); await FADEN.klang([72, 71, 67, 64, 67, 60], 0.7); await schein(['„1 Schlaflied, sehr lang. 1 Strophe, kurz. Gehört und für schön befunden. S.“', '„Die kurze bitte nicht spielen. Sonst wirkt sie.“']); await sag('Du steckst die Flaschenpost ein. Die Strophe hast du schon im Kopf.');
    }, post: ['Hach. Es kam wieder eine Flasche. Nach vierzig Jahren!', '„Die kurze Strophe hat gewirkt“, steht darin. Die Orgel hat vor Freude die ganze Nacht durchgespielt. Mittendrin hasst uns. Es ist herrlich.'] },
    { id: 'asche', wer: ['hg_haus_b', 'hg_tonja'], suche: 'Im Aschenland wurden einmal Wärmflaschen gebrannt, so groß wie Türme. Frag Tonja Krug in Hammerglut.', async tu(f, N) {
      await rede(['Wärmflaschen. Frag nicht. Oder doch, frag. Drei Stück aus Ton. Jede so groß wie ein Turm, und als Stöpsel ein ganzer Baumstamm.', 'Mein Meister hat sie gebrannt. Die Stadt hat dafür eine Woche lang Tag und Nacht geheizt. Danach blieb die Kundschaft weg. Alle. Für immer.', 'Die kleine wollte keine Wärmflasche werden. Sie wollte ein Bär sein. Man muss sie lassen.'], N);
      await FADEN.steck('Eine Wärmflasche in Form eines Bären. Nach vierzig Jahren ist sie noch lauwarm.'); await schein(['„3 Wärmflaschen, sehr groß. 1 Bär. Dankend erhalten. S.“', '„Der Bär soll bitte hierbleiben. Er macht mich müde.“']); await rede('Er hat jeden Tag zur Tür geschaut. Jetzt weiß ich auch, warum.', N);
    }, post: ['Das S hat geschrieben! „Der Bär ist angekommen. Er schnarcht.“', 'Tut er nicht. Er ist aus Ton. ...Aber gewollt hat er das schon immer.'] },
  ];
  for (const b of BETT) {
    const N = 'bett_' + b.id;
    FADEN.gespraech.push({ wer: b.wer, zeichen: '?', wenn: () => !fl(N), async tu(f, name) { await b.tu(f, name); SP.flags[N] = 1; if (zahl() === 1) await sag('Drei sehr große Betten und ein kleines. Im Tagebuch steht jetzt etwas unter „Bettzeug“.'); else await sag(alle() ? 'Kissen, Decke, Säckchen, Strophe, Bär. Fünfmal S. In der Stille kennt jemand diese Unterschrift.' : 'Wieder etwas Kleines, wieder ein S. Das sind jetzt ' + zahl() + ' von 5.'); } });
    FADEN.gespraech.push({ wer: b.wer, zeichen: '!', wenn: () => fl('bett_fertig') && !fl('bett_post_' + b.id), async tu(f, name) { SP.flags['bett_post_' + b.id] = 1; await rede(b.post, name); } });
  }

  // ---------- Säusel ----------
  const S = 'Säusel', STILLE = ['stille', 'saeusel_halle'], erinnert = async () => { SP.flags.bett_frage = 1; await rede(['Zeig mal. ...Das S. Das ist meins. So habe ich es gemacht, als ich noch auf einen Hocker steigen musste.', 'Ich saß damals unter dem Tisch. Oben haben sie geflüstert, was die drei zum Schlafen brauchen. Und weil keiner eine Hand frei hatte, durfte ich unterschreiben.', 'Fünf Länder haben geliefert. Dann haben wir sie aus allen Karten radiert. Damit nie jemand fragt, wofür man so große Kissen braucht.'], S); };
  FADEN.gespraech.push({ wer: STILLE, zeichen: '!', wenn: () => fl('ende') && zahl() > 0 && !alle() && !fl('bett_frage'), async tu() { await erinnert(); await rede('Etwas Kleines war auch dabei? Jedes Mal? ...Komisch. Ich weiß gar nicht mehr, für wen das war.', S); } });
  FADEN.gespraech.push({ wer: STILLE, zeichen: '!', wenn: () => fl('ende') && alle() && !fl('bett_fertig'), async tu() {
    if (!fl('bett_frage')) await erinnert(); await sag('Du legst alles auf das Filzkissen. Das kleine Kissen. Die kleine Decke. Das Säckchen. Den Bären. Dann summst du die Strophe.'); await FADEN.klang([72, 71, 67, 64, 67, 60], 0.8); await pause(30);
    await rede(['...', 'Das war für mich.', 'Sie haben mir auch ein Bett bestellt. Ich sollte mitschlafen, damit ich den Streit nicht mehr hören muss.', 'Und ich habe jedes Mal „Nein, danke“ dazugeschrieben. Einer muss doch aufpassen, habe ich gedacht. Ich war fünf.'], S);
    const n = await wahl(['Heute passe ich auf', 'Nur ganz kurz. Zum Ausprobieren'], { x: 40, y: 70, w: 190, ab: false }); await rede(n === 1 ? 'Ganz kurz. Gut. Ganz kurz kann ich.' : '...Das hat noch nie jemand gesagt. Man sagt es immer nur selbst.', S);
    await sag('Säusel legt sich hin. Sie zieht die Decke hoch, bis nur noch die Nase herausschaut. Und der Bär.'); await pause(60); await sag('Es ist so still, dass du deine Wimpern hörst.'); await pause(50);
    for (let i = 0; i < 3; i++) { ton(40, 0.9, 'sawtooth', 0.09); ruettle(12, 0.03); await pause(44); ton(52, 0.5, 'triangle', 0.05); await pause(26); } await sag('Dann schnarcht sie. LAUT. Es hallt bis zum Schwarzen See und wieder zurück.'); await sag('Die beiden Leisen in der Ecke schauen sich an. Keiner sagt „Pst“.'); await pause(40);
    await rede('Hm? Wie? Habe ich geschlafen? ...Habe ich GESCHNARCHT?', S); const m = await wahl(['Ja. Sehr laut', 'Kein bisschen'], { x: 62, y: 70, w: 150, ab: false });
    await rede(m === 1 ? ['Du lügst. Das ist lieb. Mir kratzt der ganze Hals.'] : ['Sehr laut. ...Wie schön.'], S); await rede(['Ich habe geträumt. Zum ersten Mal seit vierzig Jahren. Da war ein Mohnfeld. Und Schnee, und eine Sanduhr, und jemand hat gesungen.', 'Fünf Länder. Und keinem habe ich je Danke gesagt. Nur „dankend erhalten“. Das ist nicht dasselbe.', 'Ich schreibe ihnen. Fünf Briefe. In großen Buchstaben.'], S);
    SP.flags.bett_fertig = 1; await FADEN.lohn([['goldsiegel', 5], ['weckwurz', 2]]);
  } });
  FADEN.fund.push({ karte: 'stille', x: 21, y: 11, bild: 'heidebett', da: () => fl('bett_fertig'), tu: () => sag(['Säusels Bett. Der Bär liegt darin und passt auf.', 'Das Bett ist gemacht. Auf dem Kissen liegt ein Zettel: „Bin um acht zurück. Nicht leise sein.“', 'Die Decke ist unten angestrickt. Die Wolle ist neu, und sie ist sehr, sehr rot.'][zufall(3)]) });

  // ---------- Ausläufer: Den drei Großen fehlt nach vierzig Jahren auch etwas ----------
  AUFGABEN.push(
    { id: 'bett_mohn', name: 'Frisch gestopft', geber: ['mohnfelder', 'g:mohnfelderθ'], ab: () => fl('bett_heide') && fl('atem'), ort: () => 'wurzelheim', start: ['Drei Kissen, vierzig Jahre alt, und keiner hat sie je aufgeschüttelt? Da liegt der Mohn doch nur noch in den Ecken!', 'Hier, ein Sack frischer. Du kennst jemanden, der groß genug dafür ist. Du riechst nach Moos und Riese.'],
      text: () => fl('bett_mohn_da') ? 'Urwurz liegt wieder weich. Sag es Mohnika in den Mohnfeldern.' : 'Bring den frischen Mohn zu Urwurz, durch die Tür in der Riesenwurzel von Wurzelheim.', fertig: () => fl('bett_mohn_da'),
      ende: ['Er hat Danke gesagt? So tief, dass im ganzen Dorf die Tassen geklirrt haben?', 'Das erzähle ich meiner Mutter. Sie liegt gleich da drüben im Roten. Seit Mittwoch.'], geld: 900, lohn: [['heiltee', 3], ['goldsiegel', 1]] },
    { id: 'bett_socke', name: 'Kalte Füße', geber: ['dd_haus_c', 'dd_wickel'], ab: () => fl('bett_frost') && fl('stufen_fertig'), ort: () => 'gipfel', start: ['„Bei einem gucken die Füße raus.“ Vierzig Jahre! Und ich erfahre das aus einem PS!', 'Ich habe sofort angefangen. Eine Socke ist es geworden, dann war die Wolle alle. Das Schaf auch, nervlich.', 'Bring sie dem Berg. Bitte. Und sag ihm, die zweite kommt.'],
      text: () => fl('bett_socke_da') ? 'Die Socke sitzt. Sag es Oma Wickel in Daunendorf.' : 'Bring die Socke zu Gebirgon, ganz oben im Tempel des Gipfeldorfs.', fertig: () => fl('bett_socke_da'),
      ende: ['Über EINEN Zeh? Nur über den kleinen? Na ja. Von da aus wird der Rest warm.', 'Dann fehlen noch neun. Ich bin erst zweiundneunzig, das schaffe ich.'], geld: 1600, lohn: [['starksud', 2], ['goldsiegel', 1]] },
    { id: 'bett_prise', name: 'Eine Prise', geber: ['tausendtor', 'tt_koernchen'], ab: () => fl('bett_sand') && fl('tief_fertig'), ort: () => 'stille', start: ['Dein Tiefatem schnarcht. Man hört es bis hierher. Das Korn wackelt davon!', 'Das liegt am Sand. Nach vierzig Jahren wird er klumpig. Streu ihm eine frische Prise in die Augen, dann schläft er wie ein Stein. Steine sind leise.'],
      text: () => fl('bett_prise_da') ? 'Tiefatem schnarcht jetzt anders. Sag es Körnchen in Tausendtor.' : 'Bring Tiefatem eine frische Prise Schlafsand. Er liegt hinter der Stille im Tieflicht, im großen Bett.', fertig: () => fl('bett_prise_da'),
      ende: ['Leiser ist es nicht geworden? Aber jetzt ist es ein WALZER?', '...Stimmt. Das Korn tanzt. Na gut. So ist es auch schön.'], geld: 2200, lohn: [['klartee', 2], ['goldsiegel', 2]] },
  );
  const traegt = (id) => () => SP.flags['q_' + id] === 1 && !fl(id + '_da');
  FADEN.vorher('urwurz', () => fl('atem') && traegt('bett_mohn')(), async () => {
    await sag('Du kletterst an der Rinde hoch und schüttelst den Sack aus. Es raschelt. Du gähnst. Du gähnst noch einmal.'); await sag('Dann rutscht der große Kopf ein Stück nach links. Oben im Dorf rutscht alles ein Stück nach links.'); ruettle(30, 0.04); ton(30, 1.6, 'triangle', 0.1); await pause(40); W.auge = 1; await pause(20);
    await rede(['„Danke“, brummt er. „Das Kissen drückt seit vierzig Jahren.“', '„Ich wollte nur nichts sagen. Ihr hattet euch solche Mühe gegeben.“'], 'Urwurz'); W.auge = 0; SP.flags.bett_mohn_da = 1; await sag('Er schmatzt. Oben klirren die Tassen. Dann ist es sehr, sehr ruhig.');
  });
  FADEN.vorher('gebirgonOhr', () => fl('stufen_fertig') && traegt('bett_socke')(), async () => {
    await sag('Du läufst am Ohr vorbei, am Hals entlang und dann noch einen halben Tag. Da: ein Zeh. Er ist blau.'); await sag('Du ziehst. Du ziehst noch einmal. Als die Sonne untergeht, sitzt die Socke. Über dem kleinen Zeh.'); ruettle(24, 0.05); ton(33, 0.8, 'sawtooth', 0.08); await pause(30);
    await rede('„Hihi“, sagt der Berg im Schlaf. „Das kitzelt.“', 'Gebirgon'); SP.flags.bett_socke_da = 1; await sag('Irgendwo über dir schmilzt eine Stufe. Darunter kommt eine andere Stufe zum Vorschein. Sie sieht ausgeruht aus.');
  });
  FADEN.vorher('tiefatemBett', () => fl('tief_fertig') && traegt('bett_prise')(), async () => {
    await sag('Du streust ihm eine Prise über jedes Auge. Er schnuppert. Er holt Luft. Er holt sehr viel Luft.'); await pause(40); await rede('„Ha... ha... HATSCHI!“', 'Tiefatem'); ruettle(60, 0.09); ton(28, 1.2, 'sawtooth', 0.12); await pause(30); await sag('Du liegst auf dem Rücken. Der Bettvorleger liegt auf dir. Eine Weile ist gar nichts zu hören.');
    for (let i = 0; i < 3; i++) for (const [t, d] of [[31, 0.6], [43, 0.25], [43, 0.25]]) { ton(t, d, 'triangle', 0.11); await pause(13); } SP.flags.bett_prise_da = 1; await sag('Dann schnarcht er weiter. Eins, zwei, drei. Eins, zwei, drei. Du ertappst dich beim Schunkeln.');
  });
  FADEN.gespraech.push({ wer: ['pilzgarten', 'g:pilzgartenε'], zeichen: '!', wenn: () => fl('bett_prise_da') && !fl('bett_walzer'), async tu(f, N) { SP.flags.bett_walzer = 1; await rede(['DREIVIERTELTAKT! Er schnarcht im DREIVIERTELTAKT! Wer war das?!', 'Jetzt muss ich alles umschreiben. Alles! Den ganzen Bass!', '...Meine Füße machen schon mit. Verräter. Darf ich bitten?'], N); } });

  ZIELE.push({ faden: true, name: 'Bettzeug', da: () => zahl() > 0, fertig: 'Säusel hat geschlafen. Laut. Und fünf Länder haben nach vierzig Jahren ein Danke bekommen.', schritte: [
    ...BETT.map(b => ({ t: () => b.suche + ' Bisher: ' + zahl() + ' von 5.', ok: () => fl('bett_' + b.id), ort: () => b.wer[0] === 'dd_haus_c' ? 'daunendorf' : b.wer[0] === 'hg_haus_b' ? 'hammerglut' : b.wer[0] })),
    { t: 'Fünf Zettel, fünfmal ein S. Zeig sie Säusel in der Stille.', ok: () => fl('bett_fertig'), ort: () => 'stille' } ] });
}
