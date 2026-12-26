'use strict';
// ===================================================================
// NACHHALL  -  Die 386 Kreaturen der Chronik
// Zeile: Namen | Typen | Bauplan je Stufe | Seltenheit | Merkmale | Entwicklung
// Seltenheit: s Start, c haeufig, m mittel, r selten, e Einzelgaenger, g Legende, y Mythos
// ===================================================================
const TYPEN = ['wild', 'glut', 'flut', 'wuchs', 'funke', 'frost', 'stein', 'wind', 'gift', 'krabbel', 'kraft', 'spuk', 'licht', 'klang', 'ahn'];
const TYP_NAME = { wild: 'Wild', glut: 'Glut', flut: 'Flut', wuchs: 'Wuchs', funke: 'Funke', frost: 'Frost', stein: 'Stein', wind: 'Wind', gift: 'Gift', krabbel: 'Krabbel', kraft: 'Kraft', spuk: 'Spuk', licht: 'Licht', klang: 'Klang', ahn: 'Ahn' };
const TYP_RGB = { wild: '#a89878', glut: '#e8583a', flut: '#4a8ee0', wuchs: '#58a848', funke: '#e8c020', frost: '#78c8d8', stein: '#98886c', wind: '#88b0d8', gift: '#9858b8', krabbel: '#98b028', kraft: '#c05038', spuk: '#6858a0', licht: '#e8d070', klang: '#d868a8', ahn: '#488878' };

const FAMILIEN_TEXT = `
Knospel,Rankiro,Dornhaupt|wuchs|pflanze,zwei,langhals|s|o=blatt;x2=keinSpross;x3=stacheln
Zündel,Lohfang,Brandmähne|glut|kugel,vier,vier|s|o=spitz;s=busch;x2=schnauze;x3=maehne
Tropsi,Welluk,Flutrion|flut|tropfen,zwei,drache|s|o=flosse;s=flosse
Flaumi,Federik,Böenfalk|wild/wind|vogel|c
Kriechel,Kokonix,Falterra|krabbel>krabbel>krabbel/wind|raupe,kokon,falter|c||9,17
Piksel,Stachlax,Wespion|krabbel/gift|ameise,ameise,falter|c|x3=wespe|11,24
Nagwitz,Nagbold|wild|kugel,zwei|c|o=rund;s=duenn;x=schnauze|14
Schnuffo,Spürax|wild|vier|c|o=schlapp;s=duenn;x=schnauze|18
Hoppli,Sprungohr|wild|kugel,zwei|c|o=lang;s=puschel;x=flach|V
Äffli,Lianor,Dschungor|wuchs/kraft|zwei|m|o=rund;s=duenn;x=armlang+keinSpross;x3=faust
Grasli,Halmhüpf|krabbel/wuchs|ameise|c|x=sprung|15
Plappi,Schwatzor,Prachtara|wind/klang|vogel|c|x=kamm|14,30
Samli,Sprossan,Baumhüter|wuchs|pflanze,pflanze,baum|m
Pilzli,Sporling,Myzelord|wuchs/gift|pilz|m
Otti,Tauchling,Stromotter|flut|robbe|c|o=rund
Zirpi,Geigling,Konzertan|klang/krabbel|ameise|c|x=sprung;x3=fl:insekt|13,28
Schnurri,Samtpfot|wild|vier|c|o=spitz;s=duenn;x=flach|20
Zischli,Schlingor,Würgatan|gift|schlange|m
Glühli,Lampyr,Lumiphor|krabbel/licht|raupe,ameise,falter|m
Madli,Panzwurm,Brummhorn|krabbel/kraft|raupe,kaefer,kaefer|c|x3=geweihhorn|12,26
Webli,Spinnax,Netzwitwe|krabbel/spuk|kaefer|m|x=spinne
Hüpfli,Tupfquak,Pfeilgift|gift/flut|frosch|c|x=quappe+flecken
Schnabli,Bunthorn|wind/wuchs|vogel|c|x=langschnabel|22
Hängi,Trödelast|wild/wuchs|zwei|c|o=none;s=none;a=sleepy;x=armlang+keinSpross|24
Pranki,Streifor,Fangfürst|wild|vier|m|o=rund;s=duenn;x=streifen+flach
Tapsi,Tatzor,Brummgrizz|wild|zwei|m|o=rund;s=puschel;x=schnauze
Trälli,Liedrik|klang/wind|vogel|c||19
Schwirri,Nektarin|wind/licht|vogel|c|x=langschnabel|21
Blütli,Sensenblum|krabbel/wuchs|mantis|m|x=sense
Stachli,Kaktor|wuchs|kaktus|c
Rübli,Wurzelgnom|wuchs/stein|pflanze,gnom|c|x=rumpfhell
Schnappi,Fangmaul|wuchs/gift|fangmaul|m|x=glatt
Blümli,Florabell,Blütenfee|wuchs/licht|blume,blume,geist|m|x3=fl:fee|16,I:Lichtsplitter
Rüssli,Trompor,Mammutan|wild/klang|vier|m|o=schlapp;s=duenn;x=ruessel+flach;x3=hauer
Kroki,Reißkiefer|flut/kraft|echse|m|o=none;x=stacheln
Ameisli,Brandameis|krabbel/glut|ameise|c||18
Rolli,Gürtelpanz|stein/wild|panzer|c|x=baender;o=spitz
Fünkli,Voltaro,Donnerwolf|funke|vier|m|o=spitz;s=busch;x=schnauze;x3=maehne
Zappel,Flitzor,Donnerpelz|funke|vier|c|o=rund;s=blitz;x=beinkurz+lang
Kiesli,Brockel,Felsgrimm|stein|kugel,golem,golem|c|o=none;s=none
Mulmi,Grabbax,Erdwühler|stein/wild|igel,zwei,zwei|c|o=none;s=duenn;x=schnauze
Flossi,Schuppfin,Haifürst|flut|fisch|c
Scherli,Kneifor,Riffknack|flut/kraft|krebs|c
Blubbi,Quallux,Nesselkron|flut/gift|qualle|c
Schnatti,Erpelor|flut/wind|vogel|c||20
Nagli,Dammwerk|wild/flut|zwei|c|o=rund;s=keule;x=schnauze|22
Lotli,Lotosia|wuchs/flut|blume|m|x=seerose|I:Flutperle
Huschi,Flattrix,Vampyro|wind/spuk|vogel|c|x=fl:fleder|16,V
Krächzi,Rabenix|wind/spuk|vogel|c||N24
Eulchen,Uhubert|wind/licht|eule|c||N22
Fuxi,Glutrute|glut|vier|m|o=spitz;s=busch;x=schnauze|I:Glutkern
Kohli,Schmelzor|glut/krabbel|kaefer|c||24
Hitzli,Wutglut|glut/kraft|flamme,zwei|m|x=faust
Sali,Glutmolch|glut/gift|echse|m|o=none;x=flecken
Fackli,Lodrian,Phönax|glut/wind|vogel|r|x=kamm
Schlacki,Lavamol,Vulkanor|glut/stein|tropfen,golem,golem|m|x=keinFeuer
Knuffi,Boxerik,Faustram|kraft|zwei|m|x=band+faust+flach
Kloppi,Hammerarm,Schmiedor|kraft/stein|zwei,golem,golem|m|x=faust
Wuschel,Wollwidder|wild|vier|c|x=wolle+flach;o=schlapp|22
Ferkli,Keilrich|wild/stein|vier|c|o=spitz;s=duenn;x=beinkurz+schnauze;x2=hauer|24
Kitzli,Geweihar|wild/wuchs|vier|m|o=geweih;s=puschel;x=keinSpross+beinlang+schnauze
Stupsi,Nadelrund|wild|igel|c||20
Müffi,Stinkfell|gift/wild|vier|c|o=rund;s=busch;x=streifen+beinkurz|23
Schneckli,Spiralon|krabbel/flut|schnecke|c||21
Schlicki,Moorwatz,Sumpfgroll|flut/gift|tropfen,zwei,zwei|m
Dunsti,Schwadem,Miasmor|gift|wolke|m
Irrli,Irrwisch,Laternix|spuk/glut|flamme,flamme,geist|m|x3=laterne|20,N38
Unki,Moorunke|gift/klang|frosch|c|x=kehle|22
Sirri,Stechsumm|krabbel/gift|falter|c|x=schmal|20
Schleirli,Nebelfrau|spuk/wind|geist|m
Stelzi,Reihkönig|wind/flut|stelz|m
Libbi,Libellor|krabbel/wind|falter|c|x=schmal|22
Spuki,Gruselin,Nachtmahr|spuk|geist|m||18,N36
Munkel,Düstrix,Finstror|spuk/wild|vier|m|o=spitz;s=duenn;x=flach
Tauli,Nixengeist|spuk/flut|tropfen,geist|m
Fratzi,Grimasso|spuk|maske|m
Leisli,Stillmar|spuk/klang|kugel,geist|m|a=sleepy|V
Quietschi,Kreischor|klang/spuk|geist|m
Klappri,Klapperzahn|klang/gift|schlange|m|x=rassel
Klingli,Schellor,Glockenhall|klang|glocke|m
Tönli,Trommlor,Paukenherr|klang/kraft|zwei|m|x=trommel
Pfeifli,Flötan,Orgelwind|klang/wind|vogel|m|x=langschnabel
Summsi,Brummbass|klang/krabbel|falter|c|x=wespe|20
Heuli,Jaulwolf|klang/wild|vier|m|o=spitz;s=busch;x=schnauze|N28
Gongli,Dröhnor|klang/stein|glocke|m
Wummsi,Donnerpauk|klang/funke|kugel,zwei|r|x=trommel
Stufli,Treppan,Zikkuron|stein/licht|totem|m
Spiegli,Blendor,Prismar|licht/stein|kristall|m
Wächtli,Sphinxor|stein/licht|vier|r|o=spitz;s=duenn;x=flach;x2=maehne
Mönchli,Meistor|kraft/licht|zwei|r|x=band+armlang|V
Kobri,Haubenzahn|gift|schlange|m|x=haube
Fächli,Prunkrad|wind/licht|vogel|r|x=kamm|I:Lichtsplitter
Trippel,Wirbelfuß|kraft/wind|stelz|m|x=kurzschnabel
Glimmi,Leuchtan,Strahlion|licht|kugel,zwei,vier|m|x3=maehne
Schimmi,Aurelia|licht|orb|m||T30
Knappi,Glanzritt|licht/kraft|zwei,ritter|r
Strahli,Solarion|licht/glut|stern|r|x=sechs|I:Glutkern
Sternli,Kometin,Galaxor|licht|stern|r||24,N44
Hauchli,Brisella,Zephyra|wind/licht|geist|r|x=fl:fee
Wirbli,Wirbelon|wind|wirbel|c||24
Wölkli,Nimbor,Gewittrax|wind/funke|wolke|m
Pusteli,Schirmflug|wind/wuchs|blume|c|x=puste|20
Zuckli,Donnerfink|funke/wind|vogel|c||22
Knisti,Voltgrille|funke/krabbel|ameise|c|x=sprung|21
Flimmri,Störgeist|funke/spuk|orb,geist|r
Klirri,Messeraar|wind/stein|vogel|m
Zickli,Bockhorn,Gipfelram|wild/stein|vier|m|o=horn;s=puschel;x=schnauze
Hörnli,Rammhorn|stein/kraft|vier|m|o=rund;s=duenn;x=horn+beinkurz+schnauze
Lehmi,Tonkoloss|stein|golem|c||26
Splitti,Kristallon|stein/licht|kristall|m
Tropfli,Stalaktor|stein/flut|tropfen,kristall|c||27
Grotti,Grottzang|krabbel/stein|krebs|c||25
Schimmerl,Glimmhut|wuchs/licht|pilz|c||24
Echoli,Hallor,Resonar|klang/stein|kugel,golem,golem|m|o=trichter
Olmi,Bleicholm|flut/spuk|echse|m|o=flosse
Blindli,Tiefglimm|flut/licht|fisch|m|x=laterne
Zundi,Magmawurm|glut/stein|raupe,schlange|m
Rassli,Kettgeist,Rüstspuk|spuk/stein|kugel,geist,ritter|r|a=glow
Zwicki,Dünenstich|gift/stein|krebs|m|x=schwanz
Frostel,Eiszapf,Gletschor|frost|kugel,kristall,golem|m|x=kristall
Flöckli,Firnella,Winterra|frost/spuk|geist|r|x3=hut|26,I:Frostkristall
Watschli,Rutschwin,Eisfrack|frost/flut|pinguin|m
Bibberl,Polartatz|frost|zwei|m|o=rund;s=puschel;x=schnauze
Robbli,Walrox|frost/flut|robbe|m|x2=hauer
Frösti,Polarfux|frost/licht|vier|r|o=spitz;s=busch;x=schnauze|I:Frostkristall
Zotti,Firnriese|frost/kraft|zwei|m|o=none;s=none;x=faust+armlang
Kristli,Frostkern|frost/licht|stern|m|x=sechs
Dämmri,Eisschemen|spuk/frost|geist|r
Schleichi,Mondluchs|spuk/wild|vier|m|o=spitz;s=puschel;x=flach|N30
Grauli,Schattwolf|spuk|vier|m|o=spitz;s=busch;x=schnauze+beinlang|N32
Aalzi,Zuckaal|flut/funke|schlange|m
Schali,Perlmuta|flut/licht|schnecke|m|x=muschel|I:Flutperle
Paddli,Tortugar|flut/stein|panzer|m
Kreischli,Sturmmöw|wind/flut|vogel|c||23
Zackli,Fünfarm|flut/licht|stern|c||I:Flutperle
Saugi,Krakonos|flut/kraft|krake|m
Planki,Wrackspuk|spuk/flut|geist|m|x=hut
Ästli,Korallor|flut/stein|kaktus|c|x=koralle|28
Lockli,Tiefenlock|flut/spuk|fisch|m|x=laterne
Wogli,Brandungar|flut/ahn|rochen|r
Urli,Schuppan,Drakonos|ahn|echse,drache,drache|r
Fossli,Knochur,Urtyrann|stein/ahn|trex|r
Ahnli,Runor,Altvordern|ahn/stein|golem|r|x=rune
Memli,Sinnor,Gedenkar|ahn/licht|orb,orb,geist|r|x3=halo|30,V
Farnli,Farnosaur,Urwaldahn|ahn/wuchs|langhals|r|x=keinSpross;x2=stacheln
Bernli,Harzling,Ambrakäf|ahn/krabbel|kaefer|r
Lurchi,Lagunix,Tiefenahn|ahn/flut|echse,schlange,schlange|r
Flugli,Gleitzahn|ahn/wind|vogel|r|x=fl:fleder
Runzli,Greisor|ahn|gnom|r||V
Scherbi,Urnengeist|ahn/spuk|urne|r
Moosli,Altmoos|ahn/wuchs|kugel,golem|m|x=keinSpross
Tafli,Schriftar|ahn/licht|tafel|r
Gähnor|wild|vier|e|a=sleepy;o=rund;s=duenn;x=beinkurz+schnauze+lang
Tarnelo|wild/wuchs|echse|e|o=none;x=keinSpross+ringel+stacheln
Tiefenwal|flut|wal|e
Truhgrimm|spuk/stein|golem|e|x=truhe+kopflos;a=fierce
Gipfelhüne|stein/kraft|golem|e
Polarhorn|frost/licht|langhals|e|o=geweih;s=puschel
Wabenbrumm|krabbel/wuchs|kaefer|e|x=fl:insekt+streifen+keinSpross
Kammerton|klang/licht|orb|e|x=halo
Äonechs|ahn|echse|e|o=horn;s=keule;x=stacheln
Totemur|ahn/kraft|totem|e
Moorgeweih|spuk/wuchs|vier|e|o=geweih;s=puschel;x=beinlang+schnauze+keinSpross
Donnerkeil|funke/stein|kristall|e
Aschaar|glut/spuk|vogel|e|x=kamm
Trugbild|spuk/licht|maske|e
Lohgreif|glut/licht|vogel|g|x=kamm+halo
Mondwyrm|spuk/frost|schlange|g|o=horn
Sturmaar|wind/funke|vogel|g|x=kamm
Tiefenkron|flut/ahn|drache|g|s=flosse
Urwurz|wuchs/ahn|panzer|g|x=wald+keinSpross
Gebirgon|stein/ahn|schlange|g|x=stacheln
Tiefatem|klang/ahn|wal|g
Animara|licht/ahn|geist|y|x=fl:fee+halo
`;

// Grundwerte Summe je Seltenheit und Stufe
const BST_TAB = {
  s: { 3: [312, 405, 528] }, c: { 3: [205, 305, 425], 2: [265, 425], 1: [400] }, m: { 3: [275, 385, 495], 2: [305, 475], 1: [460] },
  r: { 3: [300, 420, 600], 2: [330, 515], 1: [520] }, e: { 1: [490] }, g: { 1: [600] }, y: { 1: [600] },
};
const FANG_TAB = { s: [45, 45, 45], c: [255, 120, 45], m: [190, 90, 45], r: [120, 60, 30], e: [60], g: [3], y: [3] };
const EVO_TAB = { s: { 3: [16, 34] }, c: { 3: [12, 27], 2: [20] }, m: { 3: [18, 36], 2: [26] }, r: { 3: [28, 48], 2: [36] } };
const WERT_MOD = { // [KP, Ang, Vert, SpA, SpV, Tempo]
  wild: [.2, .1, 0, 0, 0, 0], glut: [0, .2, 0, .3, 0, .1], flut: [.2, 0, .1, .1, .2, 0], wuchs: [.1, 0, .1, .2, .1, -.1], funke: [0, 0, -.1, .25, 0, .45],
  frost: [0, 0, 0, .3, .1, 0], stein: [.1, .2, .6, -.2, 0, -.35], wind: [0, .1, -.1, 0, 0, .5], gift: [.1, .1, 0, .1, .2, 0], krabbel: [-.1, .25, 0, 0, 0, .25],
  kraft: [.1, .55, .1, -.25, 0, .1], spuk: [-.1, 0, -.15, .45, .1, .1], licht: [0, -.1, 0, .35, .3, 0], klang: [0, 0, -.05, .35, .1, .1], ahn: [.25, .15, .25, .1, 0, -.2],
};

const WESEN = [null];           // WESEN[nr] ab 1
const WESEN_NAME = {};          // Name -> nr
(function ladeWesen() {
  const lines = FAMILIEN_TEXT.split('\n').map(s => s.trim()).filter(Boolean);
  let fam = 0;
  for (const line of lines) {
    const p = line.split('|'); fam++;
    const names = p[0].split(','), n = names.length, tier = p[3];
    const tyS = p[1].split('>'), arS = p[2].split(',');
    const fe = {}; (p[4] || '').split(';').filter(Boolean).forEach(kv => { const [k, v] = kv.split('='); fe[k] = v; });
    const evoS = (p[5] || '').split(',').filter(Boolean);
    const fseed = hashStr(names[0] + '#nachhall');
    const rr = mulberry(fseed ^ 0xabcdef);
    const jit = [0, 1, 2, 3, 4, 5].map(() => (rr() - 0.5) * 0.5);
    const evoJ = Math.floor(rr() * 5) - 2;
    const first = WESEN.length;
    for (let k = 0; k < n; k++) {
      const ty = (tyS[Math.min(k, tyS.length - 1)]).split('/');
      const arche = arS[Math.min(k, arS.length - 1)];
      const xs = [].concat(fe.x ? fe.x.split('+') : [], k >= 1 && fe.x2 ? fe.x2.split('+') : [], (n > 1 && k === n - 1 && fe.x3) ? fe.x3.split('+') : []);
      const bst = BST_TAB[tier][n][k] + (tier === 'g' && ['Urwurz', 'Gebirgon', 'Tiefatem'].includes(names[k]) ? 80 : 0) + Math.round((rr() - 0.5) * 20);
      const w = [1, 1, 1, 1, 1, 1].map((v, i) => Math.max(0.35, v + jit[i] + (WERT_MOD[ty[0]][i]) + (ty[1] ? WERT_MOD[ty[1]][i] * 0.6 : WERT_MOD[ty[0]][i] * 0.3)));
      const ws = w.reduce((a, b) => a + b, 0);
      const basis = w.map(v => Math.max(15, Math.round(v / ws * bst)));
      // Entwicklung zur naechsten Stufe
      let evo = null;
      if (k < n - 1) {
        const spec = evoS[k];
        if (spec && /^\d+$/.test(spec)) evo = { art: 'level', lv: +spec };
        else if (spec && spec.startsWith('I:')) evo = { art: 'item', item: spec.slice(2) };
        else if (spec === 'V') evo = { art: 'vertraut' };
        else if (spec && spec[0] === 'N') evo = { art: 'nacht', lv: +spec.slice(1) };
        else if (spec && spec[0] === 'T') evo = { art: 'tag', lv: +spec.slice(1) };
        else evo = { art: 'level', lv: EVO_TAB[tier][n][k] + evoJ };
        evo.zu = first + k + 1;
      }
      const nr = WESEN.length;
      WESEN.push({
        nr, name: names[k], t1: ty[0], t2: ty[1] || null, arche, fseed, k, n, tier, fam, erste: first,
        feats: { o: fe.o, s: fe.s, a: fe.a, m: fe.m, x: xs },
        basis, bst: basis.reduce((a, b) => a + b, 0), evo,
        fang: FANG_TAB[tier][Math.min(k, FANG_TAB[tier].length - 1)],
        ep: Math.max(36, Math.round(bst * 0.34 - 22)),
        wachs: tier === 'c' ? (fam % 2 ? 0 : 1) : tier === 's' ? 2 : tier === 'm' ? 1 : tier === 'e' ? 1 : 3,
        geschl: (tier === 'g' || tier === 'y' || arche === 'stern' || arche === 'glocke' || (arche === 'golem' && ty[0] === 'stein')) ? -1 : (tier === 's' ? 0.875 : 0.5),
      });
      WESEN_NAME[names[k]] = nr;
    }
  }
})();
const WESEN_ANZAHL = WESEN.length - 1;
function W(name) { const nr = WESEN_NAME[name]; if (!nr) throw new Error('Unbekannte Kreatur: ' + name); return nr; }
