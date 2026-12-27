'use strict';
// ===================================================================
// NACHHALL  -  Innenräume der Goldheide: Großwinden (gw_...) und Strohweiler (sw_...)
// Hier stehen nur Grundrisse, Leute und Türen. Bilder, Umgebung, Worte zu den Dingen und alles Bewegte: js/08k_heide_innen.js
// Zeichen: _ frei, x fester Gegenstand, c Ladentisch (man spricht darüber hinweg), B Steg, ~ Wasser, a Treppe, m Matte
// ===================================================================
Object.assign(LOOK, {
  hi_filza: { haar: '#8a5a34', hemd: '#7a3a5a', hose: '#4a3038', lang: true, hut: '#c05a7a' }, hi_quirin: { haar: '#d8d0c0', hemd: '#f0e8d4', hose: '#6a7a9a', hut: '#e8e0cc' },
  hi_odila: { haar: '#c8b8a4', hemd: '#3a6a72', hose: '#3a3244', lang: true, hut: '#d8b45a' }, hi_lothar: { haar: '#6a5a4a', hemd: '#c8a030', hose: '#3a4a5a' },
  hi_thekla: { haar: '#6a3a2a', hemd: '#4a6a52', hose: '#3a4038', lang: true }, hi_bertram: { haar: '#c89048', hemd: '#fbf2e0', hose: '#a8643a', hut: '#ffffff' },
  hi_gurdrun: { haar: '#9a9aa4', hemd: '#3a5a94', hose: '#2e3650', lang: true, hut: '#3a5a94' }, hi_melisse: { haar: '#5a3c22', hemd: '#e8b43a', hose: '#5a3c22', lang: true, hut: '#f4ead0' },
  hi_jelle: { haar: '#b8c0c0', hemd: '#4a8a8a', hose: '#2e4a5a', hut: '#6a7a72' }, hi_valentin: { haar: '#e4e0d8', hemd: '#6a4a3a', hose: '#4a3a34' },
  hi_fidelius: { haar: '#2e2a30', hemd: '#8a2e44', hose: '#2e2a38' }, hi_renke: { haar: '#d08848', hemd: '#d8d8e0', hose: '#6a7aa8', lang: true }, hi_eichbert: { haar: '#8a4a24', hemd: '#8a6a3a', hose: '#4a3a28' },
  hi_theodora: { haar: '#dcd4c4', hemd: '#8a3a3a', hose: '#4a2a34', lang: true, hut: '#c8a030' }, hi_korbinian: { haar: '#e8e4dc', hemd: '#5a7aa8', hose: '#4a4a52', hut: '#d8c08a' },
  hi_halma: { haar: '#e0c070', hemd: '#c86a4a', hose: '#6a4a34', lang: true, hut: '#e8d080' }, hi_wollmar: { haar: '#f0ece0', hemd: '#8a8a6a', hose: '#5a4a3a', hut: '#7a6a4a' }, hi_liese: { haar: '#f0ece4', hemd: '#6a7ab0', hose: '#4a4a6a', lang: true },
  hi_erdmann: { haar: '#5a4030', hemd: '#8a6a44', hose: '#4a3a2c', hut: '#7a5a3a' }, hi_rieke: { haar: '#d8a040', hemd: '#5a8a6a', hose: '#7a5a3a', lang: true }, hi_flora: { haar: '#7a4a2a', hemd: '#7ab04a', hose: '#4a6a8a', lang: true, hut: '#e07a8a' },
});
Object.assign(INNEN_MEHR, {
  // ---------- Großwinden ----------
  gw_haus_a: { titel: 'Hutmacherei Krempe', innen: true, musik: 'dorf', z: [
    '|||||||||||||||', '|||||||||||||||', '|||g_n___i_n|||', '||||_______||||', '|||||||_|||||||', '|n___________n|', '|_____________|', '||________t__||', '||________t__||', '||O_________O||', '|||_________|||', '|||||||m|||||||'],
    figuren: [{ id: 'gw_filza', x: 9, y: 7, look: 'hi_filza', dir: 3, name: 'Filza Krempe', text: ['Guten Tag, Hut. Ein gutes Rot. Und wen hast du da heute unter dir?', 'In jeden Hut nähe ich einen Kieselstein. Der Wind nimmt gern, was schön ist. Was schwer ist, lässt er liegen.', 'Meine Schwester Filippa macht Hüte, die gefallen. Meine bleiben.'] }] },
  gw_haus_b: { titel: 'Drehstube', innen: true, musik: 'dorf', z: [
    '|||||||||||||', '|||||||||||||', '|||_g___n_|||', '||_________||', '|___________|', '|___________|', '|i____O____i|', '|___________|', '||_________||', '||_________||', '||||_____||||', '||||||m||||||'],
    figuren: [{ id: 'gw_quirin', x: 8, y: 4, look: 'hi_quirin', dir: 3, name: 'Quirin Rund', text: ['Komm herein! Wo bist du? Ach, dort. Gestern war dort noch die Wand.', 'Mein Haus dreht sich nach dem Wind. Ich frühstücke mal mit Blick nach Norden und mal mit Blick auf den Schrank.', 'Früher haben die Mühlen miteinander geredet. Mit den Flügeln, über das ganze Land.', 'Wer etwas sagen will, stellt die Flügel zuerst gerade, wie ein Pluszeichen. Das heißt: Achtung, jetzt kommt was.'] }] },
  kartenhaus: { titel: 'Kartenhaus', innen: true, musik: 'dorf', z: [
    '|||||||||||||||||||', '|||||||||||||||||||', '||||||i_ttt_i||||||', '||||___________||||', '||||___________||||', '|||_____________|||', '|||_________g___|||', '||_______________||', '||e__O__________e||', '|_________________|', '|_________________|', '|p_______________p|', '||_______________||', '||||||||mmm||||||||'],
    taten: { '8,2': 'gwKarte', '9,2': 'gwKarte', '10,2': 'gwKarte' },
    figuren: [{ id: 'gw_odila', x: 8, y: 4, look: 'hi_odila', dir: 0, name: 'Odila Strich', fn: 'gwOdila' }] },
  gw_haus_c: { titel: 'Haus im Lot', innen: true, musik: 'dorf', z: [
    '|||||||||||||||', '||i__n|||||||||', '||_______||||||', '||_________||||', '||__tt_______||', '||____________|', '||||e________O|', '|||||m|||||||||'],
    figuren: [{ id: 'gw_lothar', x: 4, y: 3, look: 'hi_lothar', dir: 0, name: 'Lothar Lot', text: ['Die Leute sagen, mein Haus sei schief. Die Leute stehen auf einer schiefen Straße.', 'Ich habe alles nachgemessen. Mit mir als Nullpunkt stimmt es ganz genau.', 'Steh bitte kurz gerade. Hm. Na ja. An Besuch muss man sich erst wieder gewöhnen.'] }] },
  gw_haus_d: { titel: 'Mühlenschule', innen: true, musik: 'dorf', z: [
    '|||||||||||||', '|||||||||||||', '|||||___|||||', '||||___u_||||', '||||_____||||', '||||||a||||||', '||pp__a__g_||', '||_________||', '||_tt_O_tt_||', '||_________||', '|__nn___nn__|', '||i_______e||', '||||||m||||||'],
    figuren: [{ id: 'gw_thekla', x: 5, y: 7, look: 'hi_thekla', dir: 0, name: 'Thekla Zirkel', text: ['Setz dich. Wir haben gerade Rechnen. Danach haben wir Rechnen.', 'Erdkunde fällt aus. Wir stehen auf keiner Karte mehr, und ich unterrichte nichts, was es nicht gibt.', 'Die Kinder fragen manchmal, wo wir hier eigentlich sind. Ich sage dann: in der zweiten Reihe.'] },
      { id: 'gw_piet', x: 3, y: 9, look: 'junge', dir: 1, name: 'Piet', text: ['Ich werde Briefträger. Ich habe Frieda schon vier Briefe gebracht.', 'Sie sitzt neben mir. Aber ich gehe jedes Mal außen herum.'] },
      { id: 'gw_frieda', x: 9, y: 9, look: 'maedchen', dir: 1, name: 'Frieda', text: ['Ich habe unsere Stadt heimlich an den Rand vom Rechenheft gemalt.', 'Nicht verraten. Es ist ein sehr kleines Großwinden.'] }] },
  gw_haus_e: { titel: 'Backhaus Krume', innen: true, musik: 'dorf', z: [
    '||||||||||||||||', '|||__gggg__i_|||', '|______________|', '|e____________O|', '|___ttt__ttt___|', '|______________|', '||n__________u||', '|||||||m||||||||'],
    figuren: [{ id: 'gw_bertram', x: 7, y: 3, look: 'hi_bertram', dir: 0, name: 'Bertram Krume', text: ['Ich backe jeden Tag ein Brot zu viel. Für den Besuch.', 'Wenn keiner kommt, esse ich es selbst. Man sieht mir an, wie lange das schon so geht.', 'Heute wollte ich es fast weglassen. Dann hatte ich so ein Gefühl. Mehl irrt sich nicht.'] }] },
  gw_haus_f: { titel: 'Taubenpost', innen: true, musik: 'dorf', z: [
    '|||||||||||||||||', '|||||||||||||||||', '|||||ii_ii_ii||||', '|||___________|||', '||_g___________||', '||_____ccc_____||', '||_____________||', '||__t_______t__||', '||_____________||', '||_e_________n_||', '||||_________||||', '||||||_____||||||', '||||||||m||||||||'],
    treppen: [[13, 4, 'gw_haus_f_oben', 5, 7]],
    figuren: [{ id: 'gw_gurdrun', x: 8, y: 4, look: 'hi_gurdrun', dir: 0, name: 'Gurdrun Schlag', text: ['Name? Ach, egal. Du kommst sowieso zurück. Hier kommt alles zurück.', 'Jeden Morgen schicke ich die Tauben los. Jeden Abend sitzen sie wieder da, mit allen Briefen. „Ort unbekannt.“', 'Halt mal still. So. Jetzt bist du gestempelt. Falls dich jemand vermisst, geht das schneller.'] }] },
  gw_haus_f_oben: { titel: 'Taubenschlag', innen: true, musik: 'dorf', z: [
    '|||||||||||||', '|||||||||||||', '|||_i_i_i_|||', '||_________||', '||__OOOOO__||', '||n_OOOOO_e||', '||__OOOOO__||', '||_________||', '||||_a___||||', '|||||||||||||'],
    treppen: [[5, 8, 'gw_haus_f', 12, 4]],
    figuren: [{ id: 'gw_enno', x: 2, y: 4, look: 'junge', dir: 3, name: 'Taubenjunge Enno', text: ['Das da ist Nummer sieben. Sie fliegt jeden Tag bis an den Rand vom Land, setzt sich hin und wartet kurz.', 'Dann kommt sie heim. Ich glaube, sie übt.'] }] },
  gw_haus_g: { titel: 'Wabenhaus', innen: true, musik: 'dorf', z: [
    '||||||||||||||||||||', '||||||||||||||||||||', '||||||||||||||||||||', '|__u_____u_______u_|', '|__________________|', '|__________________|', '||________________||', '|||_e___||||___u_|||', '|||____n||||_____|||', '|||_____||||_____|||', '||||___||||||___||||', '|||||m||||||||||||||'],
    figuren: [{ id: 'gw_melisse', x: 7, y: 5, look: 'hi_melisse', dir: 0, name: 'Melisse', text: ['Psst. Zweitausendvierhundertzehn, zweitausendvierhundertelf… Danke. Jetzt fange ich wieder vorn an.', 'Ich zähle sie jeden Abend durch, mit Namen. Eine fehlt immer. Es ist immer Irmgard.', 'Hüterin Imme ist meine Nichte. Sie zählt auch. Das liegt bei uns: Wir merken, wenn jemand fehlt.'] }] },
  gw_haus_h: { titel: 'Wassermühle Trüb', innen: true, musik: 'dorf', z: [
    '|||||||||||||||', '|||||||||||||||', '||e_nn_||||||||', '||______|||||||', '||______|||||||', '|~~~B~~~~~~~~~|', '||_______g_OO_|', '||____________|', '||i____tt_____|', '||__________e||', '||||||m||||||||'],
    figuren: [{ id: 'gw_jelle', x: 6, y: 7, look: 'hi_jelle', dir: 2, name: 'Jelle Trüb', text: ['Wind! Das ist bloß Luft, die es eilig hat. Eine Mode ist das. In zweihundert Jahren redet da keiner mehr drüber.', 'Koste mal. Linkes Ufer, spätes Frühjahr, leicht kieselig im Abgang.', 'Wasser kommt auch nicht wieder. Aber es hat es wenigstens nie versprochen.'] }] },
  gw_haus_j: { titel: 'Museum für alles, was noch da ist', innen: true, musik: 'dorf', z: [
    '||||||||||||||||||||', '||||||||||||||||||||', '||||||||||||||____||', '|i_g_e_p_u|||______|', '|_________|||______|', '|_____________O____|', '|_p__O__i________t_|', '|_________|||______|', '|n___e___g||||____||', '|||m||||||||||||||||'],
    figuren: [{ id: 'gw_valentin', x: 7, y: 4, look: 'hi_valentin', dir: 0, name: 'Valentin Staub', text: ['Willkommen im Museum für alles, was noch da ist. Der Eintritt ist frei, der Austritt leider auch.', 'Früher haben wir Altes gesammelt. Seit wir nicht mehr drin sind in den Karten, bin ich mit „noch da“ sehr zufrieden.', 'Bleib bitte nicht zu lange an einer Stelle stehen. Sonst muss ich ein Schild machen.'] }] },
  gw_haus_k: { titel: 'Probenhaus der Windkapelle', innen: true, musik: 'dorf', z: [
    '|||||||||||||||||', '|||||||||||||||||', '|_O__g_____i__n_|', '|_______________|', '||_p_________e_||', '|||____t_t____|||', '||||_________||||', '|||||_______|||||', '||||||_____||||||', '|||n______|||||||', '|||_______|||||||', '||||||||m||||||||'],
    figuren: [{ id: 'gw_fidelius', x: 8, y: 4, look: 'hi_fidelius', dir: 0, name: 'Fidelius Bass', text: ['Und eins, und zwei, und… Moment. Du bist ja Publikum. Das haben wir gar nicht geübt.', 'Wir spielen immer dasselbe Stück. Am Anfang saß es. Inzwischen liegt es schon.', 'Den Schluss lassen wir weg, bis jemand zuhört. Sonst wäre es ja vorbei.'] },
      { id: 'gw_grete', x: 3, y: 2, look: 'baeuerin', dir: 3, name: 'Tubistin Grete', text: ['Ich habe in diesem Stück genau einen Ton. Er kommt am Schluss.'] },
      { id: 'gw_henner', x: 12, y: 2, look: 'alt', dir: 2, name: 'Flötist Henner', text: ['Ich spiele den Wind. Wenn ich krank bin, springt er selbst für mich ein.'] }] },
  gw_haus_l: { titel: 'Segelnäherei Tuch', innen: true, musik: 'dorf', z: [
    '|||||||||||||||||||', '|||i_e|||||||||||||', '|_______p__g___n__|', '|________________O|', '|_________________|', '|_u____ttt______i_|', '|_______________|||', '|||___|||||||||||||', '||||m||||||||||||||'],
    figuren: [{ id: 'gw_renke', x: 8, y: 4, look: 'hi_renke', dir: 0, name: 'Renke Tuch', text: ['Arme hoch. Zwei Schals und eine Franse. Du wächst noch, oder du hast dicke Socken.', 'Ich nähe die Flügel für die ganze Stadt. Mit müdem Tuch redet eine Mühle nur Unsinn.', 'Freude ist, wenn der Flügel kurz VOR ganz oben hält. Er kommt ja noch. Trauer ist kurz danach.'] }] },
  gw_haus_m: { titel: 'Im Fass', innen: true, musik: 'dorf', z: [
    '|||||||||||||||', '|||_O_O_O_O_|||', '|_____________|', '|n__________e_|', '|______t______|', '|||_________|||', '|||||||m|||||||'],
    figuren: [{ id: 'gw_eichbert', x: 5, y: 3, look: 'hi_eichbert', dir: 0, name: 'Eichbert Reif', text: ['Vorsicht, Stufe. Nein, das ist der Boden. In einem Fass ist alles Stufe.', 'Das ist das größte, das ich je gebaut habe. Es war schon verkauft. Dann habe ich von innen zugemacht.', 'Eine Fuge pfeift nachts. Ich suche sie nicht mehr. Es klingt, als wäre noch jemand da.'] }] },
  rathaus: { titel: 'Rathaus von Großwinden', innen: true, musik: 'dorf', z: [
    '|||||||||||||||||||', '|||||||||||||||||||', '|||||||i_g_i|||||||', '||||||_______||||||', '||||||_ccccc_||||||', '|i_i___________p_u|', '|_________________|', '|e___nn__t__nn___n|', '|_________________|', '|i_u___nn_nn___i_O|', '||||||_______||||||', '||||||u_____u||||||', '|||||||||m|||||||||'],
    figuren: [{ id: 'gw_theodora', x: 9, y: 3, look: 'hi_theodora', dir: 0, name: 'Theodora Amt', text: ['Willkommen in Großwinden. Amtlich bist du gerade nirgends. Geh bitte leise hinaus, sonst fällt es auf.', 'Unser Antrag auf Vorhandensein läuft. Ich habe ihn selbst geprüft und abgelehnt. Im Feld „Ort“ stand nichts.', 'Ich hätte gern ein Auge zugedrückt. Aber wenn man schon nicht da ist, dann wenigstens ordentlich.'] },
      { id: 'gw_klecks', x: 2, y: 5, look: 'schueler', dir: 3, name: 'Schreiber Klecks', text: ['Ich führe das Protokoll. „Nichts Neues.“ Das schreibe ich jeden Tag neu.', 'Heute muss ich nachdenken. Wie schreibt man „Besuch“?'] }] },
  gw_muehle: { titel: 'Riesenmühle', innen: true, musik: 'dorf', z: [
    '|||||||||||||||||', '|||||||||||||||||', '|||||||___|||||||', '||||||_____||||||', '||||||_____||||||', '||||||ggg__||||||', '|||||_______|||||', '|||||_______|||||', '|||||__ggggg|||||', '||||_________||||', '||||___O_____||||', '||||_________||||', '||||ggggggg__||||', '|||___________|||', '|||____e___u__|||', '|||___________|||', '|||__ggggggggg|||', '||_____________||', '||___OOO_____t_||', '||_____________||', '||i___________n||', '||||||||m||||||||'],
    treppen: [[8, 2, 'gw_muehle_oben', 7, 4]],
    figuren: [{ id: 'gw_korbinian', x: 9, y: 19, look: 'hi_korbinian', dir: 0, name: 'Korbinian Grütze', text: ['Hör mal. Das war die Treppe. Und das eben war die Stadt. Sie schläft schlecht.', 'Gemahlen wird nichts mehr. Wohin denn damit? Aber geölt wird jeden Tag. Sie soll nicht denken, wir hätten sie vergessen.', 'Wer „Kommt wieder“ sagen will, braucht drei Zeichen: aufpassen, freuen, Arme auf.', 'Am Ende stehen die Flügel nämlich schräg, wie offene Arme. Oder wie eine Schere, je nachdem, wen man fragt.', 'Trau dich. Der Hebel ist draußen neben der Tür.'] }] },
  gw_muehle_oben: { titel: 'Rundgang der Riesenmühle', innen: true, musik: 'dorf', z: [
    '|||||||||||||||', '|||||||||||||||', '|||||||||||||||', '|___iii_iii___|', '|_____________|', '|p___________e|', '||__g_____O__||', '||||_______||||', '|||||||||||||||'],
    treppen: [[7, 3, 'gw_muehle', 8, 3]],
    figuren: [{ id: 'gw_wiebke', x: 5, y: 5, look: 'bote', dir: 0, name: 'Ausguck Wiebke', text: ['Ich halte Ausschau nach Besuch. Bis jetzt: Wolken.', 'Dich habe ich übrigens nicht kommen sehen. Sag das bitte nicht weiter, ich mache das hauptberuflich.'] }] },
  rasthaus_gw: { titel: 'Rasthaus Zum warmen Laib', innen: true, musik: 'dorf', z: [
    '|||||||||||||', '|||||||||||||', '||i_______u||', '|n__cccc___i|', '|___________|', '|_q__tt__q__|', '|___________|', '||e_______n||', '||||||m||||||'],
    figuren: [{ id: 'gw_wirtin', x: 5, y: 2, look: 'heilerin', dir: 0, name: 'Wirtin', fn: 'rasthaus' }, { id: 'gw_hubert', x: 7, y: 5, look: 'opa', dir: 2, name: 'Gast Hubert', text: ['Ich warte auf die Karte.', 'Nein, nicht auf die Speisekarte. Auf die, auf der wir wieder drauf sind. Aber eine Suppe nehme ich so lange.'] }] },
  kraemer_gw: { titel: 'Krämer unterm Hut', innen: true, musik: 'dorf', z: [
    '|||||||||||||', '|||ii____i|||', '|e__cccc__u_|', '|___________|', '|p___tt____O|', '||_________||', '||||||m||||||'],
    figuren: [{ id: 'gw_kraemer', x: 5, y: 1, look: 'kraemer', dir: 0, name: 'Krämer', fn: 'laden', laden: ['kraeutersud', 'starksud', 'klartee', 'weckwurz', 'silbersiegel', 'goldsiegel'], text: 'Tritt ein, unterm Hut ist es trocken. Wechselgeld gibt es in Körnern oder in Münzen.' }] },
  // ---------- Strohweiler ----------
  sw_haus_a: { titel: 'Heuhaufen', innen: true, musik: 'dorf', z: [
    '|||||||||||', '||||g_i||||', '|||_____|||', '||n_____e||', '||___tt__||', '|u_______n|', '|_________|', '||_______||', '|||||m|||||'],
    figuren: [{ id: 'sw_halma', x: 4, y: 4, look: 'hi_halma', dir: 3, name: 'Halma', text: ['Nicht auf den Stuhl, bitte. Der ist besetzt. Er ist nur gerade nicht da.', 'Mein Mann wollte sich fünf Minuten hinlegen. Im Mohn. Am Dienstag.', 'Das Essen halte ich warm. Welcher Dienstag, fragst du? Siehst du, das hat sonst noch keiner gefragt.'] }] },
  sw_haus_b: { titel: 'Schäferwagen', innen: true, musik: 'dorf', z: [
    '|||||||||||', '|nn__g__i_|', '|_________|', '|u_u___u__|', '|||||m|||||'],
    figuren: [{ id: 'sw_wollmar', x: 6, y: 1, look: 'hi_wollmar', dir: 0, name: 'Wollmar', text: ['Ich habe drei Schafe. Glaube ich. Eins, zwei… zzz.', 'Wie? Was? Wo war ich? Bei zwei. Ich bin immer bei zwei.', 'Am dritten Schaf ist noch nie jemand vorbeigekommen. Nicht einmal der Wolf. Der liegt im Bett und schnarcht.'] }] },
  sw_haus_c: { titel: 'Die lange Kate', innen: true, musik: 'dorf', z: [
    '|||||||||||||||||||||||||', '|||||||||||||||||||||||||', '|i___n_____g_____n___i__|', '|_______________________|', '|__tttttttttttttttttt___|', '|_______________________|', '|e_____________________u|', '||||||||||||m||||||||||||'],
    figuren: [{ id: 'sw_liese', x: 14, y: 3, look: 'hi_liese', dir: 0, name: 'Liese Lang', text: ['Zwölf Teller, zwölf Löffel. Man weiß ja nie, wer kommt.', 'Abends räume ich wieder ab. Das geht schnell. Es ist ja alles noch sauber.', 'Setz dich ruhig. Dann habe ich heute nur elf Teller umsonst hingestellt.'] }] },
  sw_haus_d: { titel: 'Unter dem Acker', innen: true, musik: 'dorf', z: [
    '|||||||||||||||', '|||||||||||||||', '||_n___||||||||', '|______||___i||', '|_______|_____|', '||_t_________O|', '|||__________||', '|||_g________n|', '||||__________|', '||||__e___u||||', '|||||||m|||||||'],
    figuren: [{ id: 'sw_erdmann', x: 7, y: 6, look: 'hi_erdmann', dir: 0, name: 'Erdmann', text: ['Psst. Reihe vier wächst gerade.', 'Kartoffeln reden nicht gern, wenn jemand zuhört. Darum tue ich nachts so, als ob ich schlafe.', 'Hier unten hört man auch, wer oben geht. Du trittst mit links fester auf. Reihe zwei hat sich schon gemeldet, aber nett.'] }] },
  sw_haus_e: { titel: 'Offene Scheune', innen: true, musik: 'dorf', z: [
    '|uuu_________ii_|', '|_______________|', '|___q___q___q___|', '|_______________|', '|_tt_________g__|', '|___q___q___q___|', '|_______________|', '||||||||m||||||||'],
    figuren: [{ id: 'sw_rieke', x: 10, y: 3, look: 'hi_rieke', dir: 2, name: 'Rieke', text: ['Nicht wackeln! Ach so, du stehst auf dem Boden. Ich ja auch. Trotzdem.', 'Ich decke jedes Dach in Strohweiler. Keins ist höher als mein Kinn. Die Leute halten das für Stil.', 'Einmal war ich auf der dritten Sprosse. Die Aussicht soll sehr schön gewesen sein. Ich hatte die Augen zu.'] }] },
  sw_haus_f: { titel: 'Haus unter dem Garten', innen: true, musik: 'dorf', z: [
    '|||||||||||||||||||', '|||||||||||||||||||', '|||||||||||__e___||', '||||||||_________||', '||||||_u_________||', '||||____e___e____||', '|||_____________|||', '||____e________||||', '||____________|||||', '||e____u____|||||||', '|||______||||||||||', '|||||m|||||||||||||'],
    figuren: [{ id: 'sw_flora', x: 9, y: 6, look: 'hi_flora', dir: 2, name: 'Flora Halm', text: ['Ich gieße jeden Morgen mein Dach. Jeden Mittag regnet es in der Küche. Einen Zusammenhang hat noch keiner gefunden.', 'Einen Schirm brauchst du nicht. Stell dich einfach zwischen die Eimer.', 'Die klingen alle anders. Der blaue ist verstimmt. Er war aber auch schon so, als er noch heil war.'] }] },
  rasthaus_sw: { titel: 'Rasthaus Zum Storch', innen: true, musik: 'dorf', z: [
    '|||||||||||', '|i_______u|', '|__ccc__nn|', '|_________|', '|q__t____e|', '||_______||', '|||||m|||||'],
    figuren: [{ id: 'sw_wirtin', x: 4, y: 1, look: 'heilerin', dir: 0, name: 'Wirtin', fn: 'rasthaus' }, { id: 'sw_gast', x: 6, y: 4, look: 'dame', dir: 0, name: 'Durchreisende', text: ['Der Storch auf dem Dach klappert die ganze Nacht. Gestern habe ich zurückgeklappert.', 'Jetzt sind wir verlobt, glaube ich.'] }] },
  kraemer_sw: { titel: 'Krämer in der runden Kate', innen: true, musik: 'dorf', z: [
    '|||||||||', '||i____||', '|e_ccc_u|', '|_______|', '|O_____p|', '||_____||', '||||m||||'],
    figuren: [{ id: 'sw_kraemer', x: 3, y: 1, look: 'haendlerin', dir: 0, name: 'Krämerin', fn: 'laden', laden: ['kraeutersud', 'klartee', 'weckwurz', 'silbersiegel'], text: 'Vier Sachen habe ich. Fünf wären Auswahl, und das macht die Leute hier nervös.' }] },
});
