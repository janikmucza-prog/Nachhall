'use strict';
// ===================================================================
// NACHHALL  -  Innenräume des Aschenlands: Hammerglut (hg_...) und Rußheim (rh_...)
// Hier stehen nur Grundrisse, Leute und Türen. Bilder, Umgebung, Worte zu den Dingen und alles Bewegte: js/08k_asche_innen.js
// Zeichen: _ frei, x fester Gegenstand, c Ladentisch (man spricht darüber hinweg), a Treppe, m Matte
// ===================================================================
Object.assign(LOOK, {
  ai_ede: { haar: '#8a6a4a', hemd: '#33507a', hose: '#26304a', hut: '#33507a' }, ai_dietrich: { haar: '#3a3438', hemd: '#d8d4cc', hose: '#4a4650', hut: '#5a5660' }, ai_tonja: { haar: '#b8643a', hemd: '#e8d4b4', hose: '#9a5a3a', lang: true },
  ai_hartmut: { haar: '#2e2828', hemd: '#8a5a3a', hose: '#3a3a44', hut: '#c89a3a' }, ai_elfriede: { haar: '#e8e0d4', hemd: '#8a6aa0', hose: '#54406a', lang: true }, ai_ambros: { haar: '#7a4a2c', hemd: '#a04a3a', hose: '#40343c' },
  ai_balthasar: { haar: '#d8ccb8', hemd: '#6a8a9a', hose: '#4a4a54' }, ai_hedwig: { haar: '#c8b49c', hemd: '#f0e8dc', hose: '#b0483a', lang: true, hut: '#ffffff' }, ai_juna: { haar: '#2a2430', hemd: '#d0763a', hose: '#40506a', lang: true },
  ai_fips: { haar: '#e09a40', hemd: '#4aa08a', hose: '#5a4a3a' }, ai_bolle: { haar: '#6a5240', hemd: '#7a6ab0', hose: '#4a4070', hut: '#9a8ad0' }, ai_justus: { haar: '#5a6a74', hemd: '#e0b830', hose: '#3a5a70', hut: '#e0b830' },
  ai_wilhelmine: { haar: '#54506a', hemd: '#5a7a6a', hose: '#38403e', lang: true }, ai_kuno: { haar: '#a87848', hemd: '#c8b080', hose: '#5a6a4a' }, ai_fortunat: { haar: '#e0b050', hemd: '#3a7a4a', hose: '#4a3a34', hut: '#3a7a4a' },
  ai_walburga: { haar: '#9a4a3a', hemd: '#7a8a9a', hose: '#4a4a5a', lang: true }, ai_wartmann: { haar: '#b0aca8', hemd: '#8a7a5a', hose: '#5a5044', hut: '#6a5a44' }, ai_thorhild: { haar: '#d07830', hemd: '#4a3a40', hose: '#5a4a4a', lang: true },
  ai_malwine: { haar: '#4a2e2a', hemd: '#d8963a', hose: '#4a4450', lang: true, hut: '#a83e2a' }, ai_norbert: { haar: '#8a8684', hemd: '#3a4260', hose: '#2a2e40', hut: '#e8c040' }, ai_mechthild: { haar: '#c8c4d0', hemd: '#b0483a', hose: '#584a5a', lang: true },
  ai_siedlinde: { haar: '#a84a2a', hemd: '#e8a860', hose: '#8a4a34', lang: true, hut: '#fff4e0' }, ai_ottokar: { haar: '#6a4a34', hemd: '#a8b084', hose: '#5a4a44' }, ai_patina: { haar: '#58a08a', hemd: '#b8683a', hose: '#5a3a30', lang: true },
  ai_auguste: { haar: '#f0ece8', hemd: '#9a5a7a', hose: '#5a4060', lang: true }, ai_rudi: { haar: '#4a3a2e', hemd: '#c8a040', hose: '#4a4438', hut: '#5a4630' }, ai_adelgunde: { haar: '#d8b070', hemd: '#e8f0ec', hose: '#5a9a94', lang: true, hut: '#ffffff' },
  ai_luzie: { haar: '#d86a9a', hemd: '#3a2e5a', hose: '#2a2440', lang: true }, ai_gesche: { haar: '#8a6438', hemd: '#6a8a48', hose: '#6a5034', lang: true, hut: '#a08a58' }, ai_cordula: { haar: '#3a2a24', hemd: '#c83a2a', hose: '#3a5a34', lang: true, hut: '#e0c878' },
  ai_ladislaus: { haar: '#6a5a50', hemd: '#4a8a5a', hose: '#5a4a3a', hut: '#d88a3a' },
});
Object.assign(INNEN_MEHR, {
  // ---------- Hammerglut ----------
  hg_haus_a: { titel: 'Ortsgefängnis', innen: true, musik: 'dorf', z: [
    '|||||||||||||||', '|||||||||||||||', '||||||_______x|', '|||||_________|', '|||||___|||||||', '||xx_____||||||', '|_________|||||', '|xxxx_xxxx|||||', '|xx_______|||||', '|xxx_____x|||||', '||x______||||||', '||||___||||||||', '|||||m|||||||||'],
    figuren: [{ id: 'hg_ede', x: 3, y: 8, look: 'ai_ede', dir: 0, name: 'Ede', fn: 'aiRede', text: ['Halt! Im Namen des Gesetzes! So. Das wollte ich nur mal wieder sagen.', 'Eine Zelle, null Gefangene. Seit man uns vergessen hat, gibt sich keiner mehr die Mühe, hier etwas anzustellen.', 'Falls du zufällig etwas verbrochen hast: Ich habe den ganzen Nachmittag Zeit.'] },
      { id: 'hg_dietrich', x: 7, y: 6, look: 'ai_dietrich', dir: 2, name: 'Dietrich', fn: 'aiRede', text: ['Ich bin längst entlassen. Aber draußen ist der Kaffee nicht so gut.', 'Die Zelle schließt nicht mehr. Den Schlüssel habe ich damals mitgenommen. Als Andenken. Es war eine schöne Zeit.', 'Ede fragt jeden Tag, ob ich ihn gesehen habe. Ich sage dann: „Gestern noch.“'] }] },
  hg_haus_b: { titel: 'Töpferei', innen: true, musik: 'dorf', z: [
    '|||||||||||', '|||||x|||||', '||||___||||', '||||__x||||', '||||___||||', '||||___||||', '|||_____|||', '||_______||', '|x___x___x|', '|_________|', '|_________|', '|_______x_|', '|x_______x|', '|||_____|||', '|||||m|||||'],
    figuren: [{ id: 'hg_tonja', x: 4, y: 8, look: 'ai_tonja', dir: 3, name: 'Tonja Krug', fn: 'aiRede', text: ['Ich wollte eine Vase machen. Er wollte ein Krug sein. Man muss sie lassen.', 'Im Ofen entscheiden sie sich dann noch einmal. Ich mache die Klappe auf und sage: „Ach, so einer bist du.“', 'Bei Menschen ist das auch so. Nur dauert das Brennen länger.'] }] },
  hg_haus_c: { titel: 'Hammerwerk', innen: true, musik: 'dorf', z: [
    '|||||||||||||||', '||||||x_x||||||', '|||x_|___|_x|||', '||___________||', '|||_________|||', '|||_________|||', '|_____xxx_____|', '|x_____x_____x|', '||___________||', '|||_________|||', '||x_________x||', '|||_________|||', '||||||___||||||', '|||||||_|||||||', '|||||||m|||||||'],
    figuren: [{ id: 'hg_hartmut', x: 9, y: 7, look: 'ai_hartmut', dir: 2, name: 'Hartmut', fn: 'aiRede', text: ['Vorsicht, der Hammer wiegt neun Tonnen. Hast du die Stecknadel gesehen? Gerade war sie noch da.', 'Alle wollen immer etwas Großes schmieden. Und dann hält die Hose nicht.', 'Für Stecknadeln reicht Kirschrot. Was etwas halten soll, hole ich erst heraus, wenn es aussieht wie ein Eidotter.'] }] },
  hg_haus_d: { titel: 'In der Glocke', innen: true, musik: 'dorf', z: [
    '|||||||||||||||||||', '|||||||||||||||||||', '|||||||_____|||||||', '||||||x______||||||', '||||||______x||||||', '||||||__xxx__||||||', '||||||__xxx__||||||', '|||||_________|||||', '|||||_________|||||', '|||_____________|||', '|x_______________x|', '||_______________||', '|||||||||m|||||||||'],
    figuren: [{ id: 'hg_elfriede', x: 11, y: 8, look: 'ai_elfriede', dir: 2, name: 'Elfriede', fn: 'aiRede', text: ['Gesundheit. Nein, nicht du. Das war vorgestern. Hier drin kommt alles etwas später an.', 'In einer Glocke geht nichts verloren. Jedes Wort läuft noch eine Weile im Kreis und sucht den Ausgang.', 'Sag etwas Nettes, bevor du gehst. Dann habe ich am Donnerstag etwas davon.'] }] },
  hg_haus_e: { titel: 'Im Fingerhut', innen: true, musik: 'dorf', z: [
    '|||||', '|||||', '|x_x|', '|___|', '||_||', '||m||'],
    figuren: [{ id: 'hg_ambros', x: 2, y: 2, look: 'ai_ambros', dir: 0, name: 'Ambros Breit', fn: 'aiRede', text: ['Komm rein. Nein, wart. Ich atme erst aus. So, jetzt passen wir beide.', 'Das Haus war ihres. Sie hat drinnen genäht, und ich stand draußen und habe durchs Fenster erzählt.', 'Alle sagen: „Ambros, zieh doch um.“ Aber so fest gedrückt werde ich sonst nirgends mehr.'] }] },
  hg_haus_f: { titel: 'Im Blasebalg', innen: true, musik: 'dorf', z: [
    '|||||||||||||||||||', '|||||||||||||||||||', '|||_|x|_|_|_|_|_|||', '||__________x___x||', '||x______________||', '||_______________||', '||_x___________x_||', '|||||||||_|||||||||', '|||||||||m|||||||||'],
    figuren: [{ id: 'hg_balthasar', x: 9, y: 4, look: 'ai_balthasar', dir: 0, name: 'Schnauf', fn: 'aiRede', text: ['Ich rede nur … beim Ausatmen. Einatmen … brauche ich zum Zuhören.', 'Der Berg hatte … keine Luft mehr. Da habe ich … für ihn mitgeblasen. Jede Nacht.', 'Ob er es gemerkt hat … weiß ich nicht. Man macht so etwas ja … nicht dafür.'] }] },
  hg_haus_g: { titel: 'Suppenküche', innen: true, musik: 'dorf', z: [
    '|||||||||||||||||', '|||||||||||||||||', '||||||||_||||||||', '||_x_________x_||', '||_____________||', '|x_____________x|', '||_____xxx_____||', '||_____xxx_____||', '||_____________||', '|||___________|||', '||||x_______x||||', '||||||_____||||||', '||||||||m||||||||'],
    figuren: [{ id: 'hg_hedwig', x: 10, y: 5, look: 'ai_hedwig', dir: 0, name: 'Hedwig', fn: 'aiRede', text: ['Diese Suppe war noch nie leer. Abends wirft jeder etwas hinein, und morgens ist es eine andere.', 'Ein Rezept gibt es nicht. Nur eine Reihenfolge: erst die Steckrüben, dann die Sorgen, dann umrühren.', 'Als keiner mehr kam, habe ich Wasser nachgegossen. Dünn war sie. Aber sie war an.'] }] },
  hg_haus_h: { titel: 'Vier Kuppeln', innen: true, musik: 'dorf', z: [
    '|||||||||||||||||', '|||||||||||||||||', '||||x__|||__x||||', '|||___________|||', '|||x_________x|||', '||||___|||___||||', '|||___|||||___|||', '|xx___|||||_x__x|', '|____x|||||_____|', '||_____________||', '||||||x____||||||', '||||||_____||||||', '||||||x___x||||||', '||||||||_||||||||', '||||||||m||||||||'],
    figuren: [{ id: 'hg_juna', x: 11, y: 4, look: 'ai_juna', dir: 0, name: 'Juna', fn: 'aiRede', text: ['Zimmer eins räumt sofort auf, wenn Zimmer zwei anfängt. Das haben wir schriftlich.', 'Diese Woche ist sowieso Zimmer vier dran. Den Vierten hat noch keiner gesehen. Aber bei ihm ist es immer ordentlich.'] },
      { id: 'hg_fips', x: 5, y: 4, look: 'ai_fips', dir: 3, name: 'Fips', fn: 'aiRede', text: ['Zimmer zwei. Das ist keine Unordnung. Das ist eine Sprungfedersammlung, die gerade Pause macht.', 'Boing. Siehst du? Pause vorbei.'] },
      { id: 'hg_bolle', x: 3, y: 7, look: 'ai_bolle', dir: 0, name: 'Bolle', fn: 'aiRede', text: ['Zimmer drei. Ich habe Nachtdienst. Ja, auch tagsüber. Ich bin sehr gründlich.', 'Weck mich, wenn der Vierte kommt. Ich schulde ihm noch ungefähr hundertmal Abwaschen.'] }] },
  hg_haus_i: { titel: 'Regenbrennerei', innen: true, musik: 'dorf', z: [
    '|||||||||||||||||||', '|||||||||||||||||||', '|||||x_______||||||', '||||___||||____||||', '||||__||||||||__|||', '|||___||||||||__|||', '||_____||||||||__||', '|_______||||||___||', '|_x_____|||||x____|', '|_____x_|||||__x_x|', '||_____||||||____||', '||||_||||||||||||||', '||||m||||||||||||||'],
    figuren: [{ id: 'hg_justus', x: 14, y: 8, look: 'ai_justus', dir: 3, name: 'Justus', fn: 'aiRede', text: ['Ich brenne Regen. Doppelt destilliert. Bei uns fällt ja nur Asche, und die macht nicht sauber.', 'Nach all den Jahren ist sie endlich da: eine Pfütze. Sie heißt Karin.', 'Der Hals hat drei Räder. Erst muss Dampf da sein, dann muss er frieren, und ganz zuletzt schubst man ihn mit Wind.', 'Heißes Eisen mag meinen Regen nicht. Es erschrickt und springt.', 'Leg es in Asche, da wird es langsam kalt, wie ein Sonntagabend.'] }] },
  hg_haus_j: { titel: 'Eisenbücherei', innen: true, musik: 'dorf', z: [
    '|||||||||||||||||||||', '|||||||||||||||||||||', '||_______________a_||', '|___________________|', '|__xx__xx___xx______|', '|_________________x_|', '|____xx__ccc__xx____|', '|_x_________________|', '||||_____________||||', '||||||||||m||||||||||'],
    treppen: [[17, 2, 'hg_haus_j_oben', 2, 6]],
    figuren: [{ id: 'hg_wilhelmine', x: 10, y: 5, look: 'ai_wilhelmine', dir: 0, name: 'Wilhelmine', fn: 'aiRede', text: ['Bitte leise blättern. Und aus den Knien heben.', 'Papier brennt bei uns. Also ist alles in Eisen geprägt. „Leichte Lektüre“ steht da drüben. Vierzig Kilo.', 'Ausgeliehen wird selten. Gelesen wird im Stehen, zurückgebracht wird mit der Lore.'] }] },
  hg_haus_j_oben: { titel: 'Lesekuppel', innen: true, musik: 'dorf', z: [
    '|||||||||||', '|||||||||||', '|||__x__|||', '||_______||', '|____|____|', '|x__|||___|', '|___|||_xx|', '||a|||||x||', '|||||||||||'],
    treppen: [[2, 7, 'hg_haus_j', 17, 3]],
    figuren: [{ id: 'hg_kuno', x: 8, y: 5, look: 'ai_kuno', dir: 0, name: 'Leser Kuno', fn: 'aiRede', text: ['Schön, dass jemand kommt. Das Buch ist aus. Ich komme nur nicht darunter hervor.', 'Seit Kapitel drei spüre ich meine Beine nicht mehr. Es ist aber auch sehr spannend.'] }] },
  hg_haus_k: { titel: 'Glücksschmiede', innen: true, musik: 'dorf', z: [
    '|||||||||||||||||||', '|||||||||||||||||||', '||___xx_______xx__|', '|x________________|', '|||_______x______x|', '|||||_____________|', '||||||||_____||||||', '||||||||_____||||||', '|||||||_______|||||', '||||x_________xxx||', '||||||_________||||', '||||||||||m||||||||'],
    figuren: [{ id: 'hg_fortunat', x: 11, y: 4, look: 'ai_fortunat', dir: 2, name: 'Fortunat', fn: 'aiRede', text: ['Jeder ist seines Glückes Schmied. Darum ist es überall so krumm. Hier macht es der Fachmann.', 'Fünf Schläge, und das Glück sitzt. Der sechste ist für den Stolz, und der geht daneben.', 'Umtausch ist ausgeschlossen. Sonst will jeder das vom Nachbarn.'] }] },
  hg_haus_l: { titel: 'Ablösungsamt', innen: true, musik: 'dorf', z: [
    '|||||||||||||||', '|||||_____|||||', '|||_________|||', '|||_________|||', '||__xxxxxxx__||', '|__x____xxxx__|', '|x_x_ccccc_x__|', '|__x_______x_x|', '|__xxxxxxx_x__|', '||_x_______x_||', '||___xxxxxx__||', '|||___x_____|||', '||||__x_x__||||', '||||||___||||||', '|||||||m|||||||'],
    figuren: [{ id: 'hg_walburga', x: 7, y: 5, look: 'ai_walburga', dir: 0, name: 'Walburga', fn: 'aiRede', text: ['Amt für Ablösung. Wer auf Ablösung wartet, stellt sich an. Wer schon abgelöst ist, auch. Zum Abmelden.', 'Aufgerufen ist Nummer 3. Nummer 3 war schon nicht da, als wir noch auf der Karte standen.', 'Überspringen geht nicht. Dann hätte ich ja umsonst gewartet.'] },
      { id: 'hg_wartmann', x: 10, y: 6, look: 'ai_wartmann', dir: 2, name: 'Wartmann', fn: 'aiRede', text: ['Ich habe die 4. Es geht gleich weiter. Das spüre ich.', 'Die 3 lässt sich Zeit. Das ist ihr gutes Recht. Ich stehe ja gut hier.'] }] },
  hg_esse: { titel: 'Die Große Esse', innen: true, musik: 'stadt', z: [
    '|||||||||||||||||||||||', '|||||||||||||||||||||||', '|||||||||_x_x_|||||||||', '||||||||_______||||||||', '||||||||_______||||||||', '|||__||_________||__|||', '||xx_______________xx||', '|_________xxx__xx_____|', '|_________xxx________x|', '|a____________________|', '|||___x_____________|||', '|||||||_________|||||||', '||||||||_______||||||||', '|||||||||x___x|||||||||', '|||||||||_____|||||||||', '|||||||||_____|||||||||', '|||||||||||m|||||||||||'],
    treppen: [[1, 9, 'hg_esse_unten', 2, 3]],
    figuren: [{ id: 'hg_thorhild', x: 13, y: 9, look: 'ai_thorhild', dir: 0, name: 'Thorhild', fn: 'aiRede', text: ['Ich heiße Thorhild Esser, ich stehe an der Esse, und nein, ich habe keinen Hunger. Damit haben wir das hinter uns.', 'Der Große Hammer steht still. Ihm fehlt etwas Kleines. Uns auch: eine Pause.'] },
      { id: 'hg_malwine', x: 8, y: 8, look: 'ai_malwine', dir: 3, name: 'Malwine', fn: 'aiRede', text: ['Ich halte das Feuer wach. Ich erzähle ihm, was ich morgen vorhabe. Dann ist es zu neugierig, um auszugehen.'] }] },
  hg_esse_unten: { titel: 'Unter der Esse', innen: true, musik: 'dorf', z: [
    '|||||||||||||||||||||', '|||||||||||||||||||||', '||_____||||||||||||||', '|a_____x|||||||||||||', '||___________||||||||', '|||||_____x___|||||||', '||||||____________|||', '|||||||_____________|', '|||||||||||_______x_|', '||||||||||||______x||', '||||||||||||||_x_||||', '|||||||||||||||||||||'],
    treppen: [[1, 3, 'hg_esse', 2, 9]],
    figuren: [{ id: 'hg_norbert', x: 17, y: 8, look: 'ai_norbert', dir: 2, name: 'Norbert Spät', fn: 'aiRede', text: ['Norbert Spät, Nachtschicht. Man hat gesagt: „Setz dich unten hin, wir rufen dich.“ Also sitze ich.', 'Ich will nicht drängeln. Die da oben wissen schon, was sie tun.', 'Das Butterbrot habe ich noch. Es ist inzwischen mehr Brot als Butter und mehr Stein als Brot.'] }] },
  hg_glutmesser: { titel: 'Glutmesser', innen: true, musik: 'dorf', z: [
    '|||||||', '|||||||', '||_x_||', '||_x_||', '||_x_||', '||_x_||', '||_x_||', '||_x_||', '||_x_||', '||_x_||', '|x_x__|', '|__x__|', '|____x|', '|||_|||', '|||m|||'],
    figuren: [{ id: 'hg_mechthild', x: 1, y: 12, look: 'ai_mechthild', dir: 3, name: 'Mechthild', fn: 'aiRede', text: ['Achtzehn Uhr: weniger. Neunzehn Uhr: weniger. Irgendwann habe ich mir dafür einen Stempel machen lassen.', 'Man gewöhnt sich an alles, was langsam kommt. Sogar an kalte Füße.'] }] },
  rasthaus_hg: { titel: 'Rasthaus Kessel', innen: true, musik: 'dorf', z: [
    '|||||||||||||||||', '|||||||||||||||||', '|||x_____x|||||||', '||_________|||x_|', '|____ccc____||__|', '|x_________x||__|', '|______________||', '|__x_____x____|||', '|||_______|||||||', '||||||m||||||||||'],
    figuren: [{ id: 'hg_siedlinde', x: 6, y: 3, look: 'ai_siedlinde', dir: 0, name: 'Siedlinde', fn: 'aiSiedlinde' },
      { id: 'hg_ottokar', x: 8, y: 6, look: 'ai_ottokar', dir: 2, name: 'Gast Ottokar', fn: 'aiRede', text: ['Ich wollte nur drei Minuten ziehen. Das war gestern.', 'Jetzt bin ich wohl etwas kräftig.'] }] },
  kraemer_hg: { titel: 'Krämerei Kuppel', innen: true, musik: 'dorf', z: [
    '|||||||||||||', '|||||||||||||', '||||x___x||||', '||x_______x||', '||___ccc___||', '|x_________x|', '|__x________|', '|||_______|||', '||||||m||||||'],
    figuren: [{ id: 'hg_patina', x: 6, y: 3, look: 'ai_patina', dir: 0, name: 'Patina', fn: 'laden', laden: ['silbersiegel', 'goldsiegel', 'kraeutersud', 'starksud', 'klartee', 'weckwurz', 'glutkern'], text: 'Das ist kein Rost, das ist Erfahrung. Willst du etwas Neues oder etwas Gutes?' }] },
  // ---------- Rußheim ----------
  rh_haus_a: { titel: 'Haus Standfest', innen: true, musik: 'dorf', z: [
    '|||||||||||||||||||||', '|||||||||||||||||||||', '|||||||_______|||||||', '||||__x______x___||||', '|||_______________|||', '||x______xx______xx||', '|___________________|', '|___x___________x___|', '||||||||||m||||||||||'],
    figuren: [{ id: 'rh_auguste', x: 11, y: 5, look: 'ai_auguste', dir: 2, name: 'Auguste', fn: 'aiRede', text: ['Mein Haus läuft nicht. Die Gegend läuft. Ich sehe es doch durchs Fenster.', 'Festgebunden ist hier alles nur aus Ordnung.', 'Gestern hatte ich Meerblick. Da muss wohl das Meer vorbeigekommen sein.'] }] },
  rh_haus_b: { titel: 'Führerhaus', innen: true, musik: 'dorf', z: [
    '|||||||||||||', '|||||||||||||', '|||||_x_|||||', '|||||___|||||', '||||_____||||', '||||x____||||', '|||_______|||', '|||x_____x|||', '||_________||', '||_________||', '|x_________x|', '||_________||', '||||||m||||||'],
    figuren: [{ id: 'rh_rudi', x: 8, y: 5, look: 'ai_rudi', dir: 0, name: 'Rudi', fn: 'aiRede', text: ['Festhalten! Ach so, wir stehen. Auch gut.', 'Wenden dauert zwanzig Minuten. Rückwärts geht es nur, wenn das Haus etwas vergessen hat.', 'Zieh vorn an den Zügeln, dann laufen wir ein Stück. Die Tür bringe ich dir pünktlich zurück. Ehrenwort.'] }] },
  rasthaus_rh: { titel: 'Kurhaus Rußheim', innen: true, musik: 'dorf', z: [
    '|||||||||||||||||', '|||||||||||||||||', '|||||||___|||||||', '|||||_x___x_|||||', '|||___________|||', '||x____ccc____x||', '|_______________|', '|_xxx_______xxx_|', '|______xxx______|', '||_____________||', '|||||||___|||||||', '||||||||m||||||||'],
    figuren: [{ id: 'rh_adelgunde', x: 8, y: 4, look: 'ai_adelgunde', dir: 0, name: 'Adelgunde', fn: 'aiAdelgunde' }] },
  rh_haus_c: { titel: 'Lampenwerkstatt', innen: true, musik: 'dorf', z: [
    '|||||||||', '|||||||||', '|||__x|||', '||x____||', '|||___|||', '|||___|||', '||_____||', '||x___x||', '||_____||', '|||___|||', '||_____||', '|x_____x|', '|_______|', '||x___x||', '|||___|||', '||||m||||'],
    figuren: [{ id: 'rh_luzie', x: 5, y: 7, look: 'ai_luzie', dir: 0, name: 'Luzie', fn: 'aiRede', text: ['Psst. Die Rote teilt sich gleich. Da. Ist das nicht schön?', 'Können tun sie nichts. Man kann dabei nicht lesen und nicht nähen. Man kann nur hinsehen.', 'Früher fragte jeder, wozu das gut ist. Dann kam keiner mehr, und die Frage war auch weg. Die Lampen nicht.'] }] },
  rh_haus_d: { titel: 'Häuserstall', innen: true, musik: 'dorf', z: [
    '|||||||||||||||||||', '|||||||||||||||||||', '|||||||||||||||||||', '|||______|||||__|||', '||xxx__x_______xx||', '||________________|', '|_________x__xxx__|', '|_________________|', '||x_________x____||', '||___x___________||', '|||_______|||__||||', '||||||___||||||||||', '||||||||m||||||||||'],
    figuren: [{ id: 'rh_gesche', x: 8, y: 7, look: 'ai_gesche', dir: 0, name: 'Gesche', fn: 'aiRede', text: ['Nicht so laut. Der Schuppen da hinten fremdelt noch.', 'Sie kommen ohne Schornstein zur Welt. Der wächst erst, wenn sich zum ersten Mal jemand darin wohlfühlt.', 'Ein Haus geht mit jedem, der es richtig grüßt. Nicht mit „Guten Tag“. Mit dem, was man sagt, wenn man heimkommt.'] }] },
  rh_haus_e: { titel: 'Schotenscheune', innen: true, musik: 'dorf', z: [
    '|||||||||||||||||||', '|||||||||||||||||||', '|||||||||||||___|||', '||__________x____||', '||_x__x__x________|', '|_____________x___|', '|_______________x_|', '|_x______________||', '|________x_||___|||', '|||_______|||||||||', '|||||m|||||||||||||'],
    figuren: [{ id: 'rh_cordula', x: 6, y: 7, look: 'ai_cordula', dir: 0, name: 'Cordula', fn: 'aiRede', text: ['Schoten sortiert man nach Lautstärke. Links flüstern sie. Rechts brauchst du jemanden, der dich hält.', 'In Asche wächst nur, was selber Feuer hat. Die Radieschen haben gleich aufgegeben.', 'Mein Großvater hat die ganz rechte gegessen. Er hat nie wieder gefroren. Geredet auch nicht.'] }] },
  kraemer_rh: { titel: 'Laufladen', innen: true, musik: 'dorf', z: [
    '|||||||||||||', '|||||||||||||', '|||xx____x__|', '||_________x|', '||___ccc___||', '|_x________||', '|________x|||', '|________||||', '|||||m|||||||'],
    figuren: [{ id: 'rh_ladislaus', x: 6, y: 3, look: 'ai_ladislaus', dir: 0, name: 'Ladislaus', fn: 'laden', laden: ['silbersiegel', 'goldsiegel', 'kraeutersud', 'starksud', 'klartee', 'weckwurz'], text: 'Bei uns läuft nicht die Kundschaft. Bei uns läuft der Laden. Was darf es sein? Schnell, gleich geht es links herum.' }] },
});
