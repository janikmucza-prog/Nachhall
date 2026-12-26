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
Zündel,Lohfang,Brandmähne|glut|kugel,vier,vier|s|o=spitz;s=busch;p=steh;x2=schnauze;x3=maehne
Plitsch,Welluk,Flutrion|flut|tropfen,zwei,drache|s|o=flosse;s=flosse
Tschilp,Federik,Böenfalk|wild/wind|vogelseite,vogelseite,vogelflug|c|fw=gefingert;st=faecher
Raupert,Wickelruh,Falterra|krabbel>krabbel>krabbel/wind|raupe,kokon,falter|c||9,17
Piekel,Dornwacht,Hornissa|krabbel/gift|ameise,ameise,falter|c|x3=wespe|11,24
Nagwitz,Nagbold|wild|kugel,zwei|c|o=gross;s=duenn;k=birne;c=1;x=schnauze|14
Kläff,Spürtreu|wild|vier|c|o=schlapp;s=duenn;x=schnauze|18
Mümmel,Sprungohr|wild|kugel,zwei|c|o=lang;s=puschel;x=flach|V
Hangel,Schwingo,Astkaiser|wuchs/kraft|zwei|m|o=rund;s=duenn;x=armlang+keinSpross;x3=faust
Grashupf,Weitsatz|krabbel/wuchs|ameise|c|x=sprung|15
Plappel,Echovogel,Prachtara|wind/klang|vogel|c|x=kamm|14,30
Kerno,Jungstamm,Baumhüter|wuchs|pflanze,pflanze,baum|m
Knollhut,Sporling,Myzelord|wuchs/gift|pilz|m
Plansch,Gleitpelz,Stromotter|flut|robbe|c|o=rund
Zirp,Fiedelbein,Konzertan|klang/krabbel|ameise|c|x=sprung;x3=fl:insekt|13,28
Schnurr,Samtpfot|wild|vier|c|o=spitz;s=duenn;x=flach|20
Zissel,Windung,Würgatan|gift|schlange|m
Funzel,Lampyr,Lumiphor|krabbel/licht|raupe,ameise,falter|m|x3=motte
Wühlmade,Panzwurm,Brummhorn|krabbel/kraft|raupe,kaefer,kaefer|c|x3=geweihhorn|12,26
Fädel,Spinnax,Netzwitwe|krabbel/spuk|kaefer|m|x=spinne
Glubsch,Tupfquak,Pfeilgift|gift/flut|frosch|c|x=quappe+flecken
Schnäbel,Bunthorn|wind/wuchs|vogelseite|c|sn=gross;x=keinSpross|22
Dösel,Trödelast|wild/wuchs|zwei|c|o=none;s=none;a=sleepy;k=eckig;z=maske;c=5;x=armlang+keinSpross|24
Fauch,Streifpelz,Fangfürst|wild|vier|m|o=rund;s=duenn;x=streifen+flach
Taps,Honigtatz,Brummgrizz|wild|zwei|m|o=rund;s=stummel;k=breit;c=4;x=schnauze
Träller,Liedrik|klang/wind|vogelseite|c|st=hoch|19
Sirrflug,Nektaria|wind/licht|vogelseite|c|sn=nadel;st=kurz|21
Lauerblatt,Sensenblum|krabbel/wuchs|mantis|m|x=sense
Piekknirps,Stachelturm|wuchs|kaktus|c
Knollrich,Wurzelgnom|wuchs/stein|pflanze,gnom|c|x=rumpfhell
Happs,Fangmaul|wuchs/gift|fangmaul|m|x=glatt
Tauknosp,Florabell,Blütenfee|wuchs/licht|blume,blume,geist|m|x3=fl:fee|16,I:Lichtsplitter
Tröt,Rüsselhorn,Mammutan|wild/klang|vier|m|o=gross;s=quaste;k=breit;c=1;x=ruessel+flach+dick;x3=hauer
Schuppmaul,Reißkiefer|flut/kraft|echse|m|o=none;x=stacheln
Emsig,Brandemse|krabbel/glut|ameise|c||18
Kuller,Gürtelpanz|stein/wild|panzer|c|x=baender;o=spitz
Flacker,Voltaro,Donnerwolf|funke|vier|m|o=spitz;s=busch;x=schnauze;x3=maehne
Zappel,Wuselblitz,Donnerpelz|funke|vier|c|o=rund;s=blitz;x=beinkurz+lang
Kullerkies,Brockel,Felsgrimm|stein|kugel,golem,golem|c|o=none;s=none
Buddel,Grabbax,Stollenherr|stein/wild|igel,zwei,zwei|c|o=none;s=duenn;x=schnauze
Glitsch,Schuppfin,Haifürst|flut|fisch|c|ft=normal;x3=hai
Zwack,Kneifzang,Riffknack|flut/kraft|krebs|c
Wabbel,Quallux,Nesselkron|flut/gift|qualle|c
Gründel,Teichlord|flut/wind|vogelseite|c|sn=breit;st=kurz|20
Holzzahn,Dammwerk|wild/flut|zwei|c|o=rund;s=keule;x=schnauze|22
Teichkeim,Lotosia|wuchs/flut|blume|m|x=seerose|I:Flutperle
Husch,Flattrix,Nachtsegler|wind/spuk|vogel|c|x=fl:fleder|16,V
Krah,Rabenschalk|wind/spuk|vogelseite|c|sn=kegel;st=faecher|N24
Schuhu,Uhubert|wind/licht|eule|c||N22
Fuchsfunk,Glutrute|glut|vier|m|o=gross;s=quaste;p=sitz;c=2;x=schnauze+keinFeuer|I:Glutkern
Rußkäfer,Schmelzpanz|glut/krabbel|kaefer|c||24
Trotzflamm,Wutglut|glut/kraft|flamme,zwei|m|x=faust
Asching,Glutmolch|glut/gift|echse|m|o=none;x=flecken
Glimmspatz,Lodrian,Phönax|glut/wind|vogelseite,vogel,vogelflug|r|x=kamm+keinFeuer;st=schleppe;fw=lohe
Glutklecks,Lavamol,Kratergroll|glut/stein|tropfen,golem,golem|m|x=keinFeuer
Knuff,Boxerik,Faustram|kraft|zwei|m|x=band+faust+flach
Klopf,Hammerarm,Ambossar|kraft/stein|zwei,golem,golem|m|x=faust
Wuschel,Wollwidder|wild|vier|c|x=wolle+flach;o=schlapp|22
Grunzel,Keilrich|wild/stein|vier|c|o=knick;s=ringel;x=beinkurz+schnauze;x2=hauer+stacheln|24
Tupfkitz,Zwölfender|wild/wuchs|vier|m|o=geweih;s=puschel;x=keinSpross+beinlang+schnauze
Stups,Nadelrund|wild|igel|c||20
Müffel,Stinkfell|gift/wild|vier|c|o=rund;s=busch;x=streifen+beinkurz|23
Kriechhaus,Spiralon|krabbel/flut|schnecke|c||21
Matsch,Moorwatz,Sumpfgroll|flut/gift|tropfen,zwei,zwei|m
Schwel,Schwadem,Miasmor|gift|wolke|m
Flämmlein,Irrwisch,Laternix|spuk/glut|flamme,flamme,geist|m|x3=laterne|20,N38
Glucks,Moorunke|gift/klang|frosch|c|x=kehle|22
Piesack,Stechsumm|krabbel/gift|falter|c|x=muecke|20
Wabernis,Nebelfrau|spuk/wind|geist|m|sm=mantel;hb=rund
Stakser,Reihkönig|wind/flut|stelz|m
Teichnadel,Glasflügel|krabbel/wind|falter|c|x=libelle|22
Buh,Gruselin,Nachtmahr|spuk|geist|m||18,N36
Munkel,Zwielicht,Finsterfell|spuk/wild|vier|m|o=spitz;s=duenn;x=flach
Tränchen,Nixengeist|spuk/flut|tropfen,geist|m|sm=spitze;hb=zipfel2
Fratz,Grimasso|spuk|maske|m
Mucks,Stillmar|spuk/klang|kugel,geist|m|a=sleepy;sm=tropf;hb=kapuze|V
Wimmer,Klageweib|klang/spuk|geist|m
Rassel,Klapperzahn|klang/gift|schlange|m|x=rassel
Bimmel,Läutwerk,Glockenhall|klang|glocke|m
Bumm,Schlagfell,Paukenherr|klang/kraft|zwei|m|x=trommel
Piep,Flötan,Orgelwind|klang/wind|vogel|m|x=langschnabel
Summ,Brummbass|klang/krabbel|falter|c|x=biene|20
Winsel,Jaulwolf|klang/wild|vier|m|o=spitz;s=busch;x=schnauze|N28
Dong,Tempelgong|klang/stein|gong|m
Wumms,Donnerpauk|klang/funke|kugel,zwei|r|x=trommel
Sockel,Treppan,Zikkuron|stein/licht|totem|m
Glitz,Blendwerk,Prismar|licht/stein|kristall|m|kt=schweb
Wachkatz,Sphinxa|stein/licht|vier|r|o=spitz;s=duenn;x=flach;x2=maehne
Noviz,Altmeister|kraft/licht|zwei|r|o=gross;s=ringel;k=birne;zb=kette;x=band|V
Züngel,Haubenzahn|gift|schlange|m|x=haube
Eitel,Prunkrad|wind/licht|vogel|r|x=kamm;st=rad|I:Lichtsplitter
Trippel,Wirbelfuß|kraft/wind|stelz|m|x=kurzschnabel
Glimm,Leuchtan,Sonnenmähn|licht|kugel,zwei,vier|m|x3=maehne
Funkelkorn,Aurelia|licht|orb|m||T30
Schildbub,Glanzritt|licht/kraft|zwei,ritter|r
Frühglanz,Solarion|licht/glut|stern|r|x=sonne+keinFeuer|I:Glutkern
Schnuppe,Kometin,Sternenmeer|licht|stern|r|x=komet|24,N44
Lüftchen,Brisella,Zephyra|wind/licht|geist|r|x=fl:fee
Wusch,Wirbelon|wind|wirbel|c||24
Flausch,Grauschwad,Gewittrax|wind/funke|wolke|m
Pusteblum,Schirmflug|wind/wuchs|blume|c|x=puste|20
Funkspatz,Donnerfink|funke/wind|vogelseite|c|st=gabel|22
Knister,Voltgrille|funke/krabbel|ameise|c|x=sprung|21
Flimmer,Störgeist|funke/spuk|orb,geist|r
Scharte,Messeraar|wind/stein|vogelseite,vogelflug|m|sn=haken;fw=sichel
Meck,Bockhorn,Gipfelram|wild/stein|vier|m|o=horn;s=stummel;c=2;k=hoch;x=schnauze+bart
Stößel,Rammhorn|stein/kraft|vier|m|o=rund;s=stummel;k=eckig;x=horn+beinkurz+schnauze+dick
Batz,Tonkoloss|stein|golem|c||26
Splitter,Kristallon|stein/licht|kristall|m|kt=buendel
Plopp,Zapfenzahn|stein/flut|tropfen,kristall|c|kt=geode|27
Dunkelkrab,Grottzang|krabbel/stein|krebs|c||25
Dämmerpilz,Glimmhut|wuchs/licht|pilz|c||24
Rufel,Widerhall,Grottenchor|klang/stein|kugel,golem,golem|m|o=trichter
Fahl,Bleicholm|flut/spuk|echse|m|o=flosse
Tastfisch,Tiefglimm|flut/licht|fisch|m|x=barteln;ft=lang
Zunder,Magmawurm|glut/stein|raupe,schlange|m
Rostfleck,Kettgeist,Rüstspuk|spuk/stein|kugel,geist,ritter|r|a=glow;x3=geisterhaft
Sandzwick,Dünenstich|gift/stein|krebs|m|x=schwanz
Frostel,Eiszapf,Gletschor|frost|kugel,kristall,golem|m|x=kristall;kt=saeule
Flöckchen,Firnella,Winterra|frost/spuk|geist|r|x3=hut|26,I:Frostkristall
Watschel,Rutschwin,Eisfrack|frost/flut|pinguin|m
Bibber,Polartatz|frost|zwei|m|o=rund;s=puschel;x=schnauze
Heuler,Walrox|frost/flut|robbe|m|x2=hauer
Schneenas,Polarfux|frost/licht|vier|r|o=spitz;s=busch;x=schnauze|I:Frostkristall
Zottel,Firnriese|frost/kraft|zwei|m|o=none;s=none;k=eckig;z=maske;x=faust+armlang
Eisblum,Frostkern|frost/licht|stern|m|x=flocke
Frosthauch,Eisschemen|spuk/frost|geist|r
Pirsch,Mondluchs|spuk/wild|vier|m|o=spitz;s=puschel;x=flach|N30
Grauwelp,Schattwolf|spuk|vier|m|o=spitz;s=busch;x=schnauze+beinlang|N32
Schlüpf,Zuckaal|flut/funke|schlange|m
Klappschal,Perlmuta|flut/licht|schnecke|m|x=muschel|I:Flutperle
Paddel,Tortugar|flut/stein|panzer|m
Krakeel,Sturmmöw|wind/flut|vogelseite,vogelflug|c|sn=lang;fw=breit|23
Sandstern,Fünfarm|flut/licht|stern|c|x=seestern|I:Flutperle
Tintling,Krakonos|flut/kraft|krake|m
Klabaut,Wrackspuk|spuk/flut|geist|m|x=hut
Riffast,Korallkron|flut/stein|kaktus|c|x=koralle|28
Ködrich,Tiefenlock|flut/spuk|fisch|m|x=laterne+maul;ft=kugel
Gleitwog,Brandungar|flut/ahn|rochen|r
Eizahn,Schuppan,Drakonos|ahn|echse,drache,drache|r
Knack,Knochur,Urtyrann|stein/ahn|trex|r
Kerb,Runwächter,Altvordern|ahn/stein|golem|r|x=rune
Merk,Sinnbild,Angedenk|ahn/licht|orb,orb,geist|r|x3=halo|30,V
Farnwedel,Farnosaur,Urwaldahn|ahn/wuchs|langhals|r|x=keinSpross;x2=stacheln
Harzperl,Bernbrumm,Ambrakäf|ahn/krabbel|kaefer|r
Kiemling,Lagunix,Tiefenahn|ahn/flut|echse,schlange,schlange|r
Urschwing,Gleitzahn|ahn/wind|vogelflug|r|x=fl:fleder
Runzel,Uraltus|ahn|gnom|r||V
Krüglein,Urnengeist|ahn/spuk|urne|r
Flechtling,Altmoos|ahn/wuchs|kugel,golem|m|x=keinSpross
Ritzstein,Schriftwart|ahn/licht|tafel|r
Gähnor|wild|vier|e|a=sleepy;o=rund;s=duenn;x=beinkurz+schnauze+lang
Tarnelo|wild/wuchs|echse|e|o=none;x=keinSpross+ringel+stacheln
Tiefenwal|flut|wal|e
Truhgrimm|spuk/stein|golem|e|x=truhe+kopflos;a=fierce
Gipfelhüne|stein/kraft|golem|e
Polarhorn|frost/licht|langhals|e|o=geweih;s=puschel
Wabenbrumm|krabbel/wuchs|kaefer|e|x=fl:insekt+streifen+keinSpross
Kammerton|klang/licht|gabel|e|x=halo
Äonechs|ahn|echse|e|o=horn;s=keule;x=stacheln
Totemur|ahn/kraft|totem|e
Moorgeweih|spuk/wuchs|vier|e|o=geweih;s=puschel;x=beinlang+schnauze+keinSpross
Donnerkeil|funke/stein|kristall|e|kt=wuerfel
Aschaar|glut/spuk|vogelflug|e|x=kamm+keinFeuer;fw=sichel;st=keil
Trugbild|spuk/licht|maske|e
Lohgreif|glut/licht|vogel|g|x=kamm+halo
Mondwyrm|spuk/frost|schlange|g|o=horn
Sturmaar|wind/funke|vogelflug|g|x=kamm;fw=doppel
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
  let fam = 0; const planZaehler = {}, typZaehler = {};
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
    const t1fam = tyS[0].split('/')[0]; typZaehler[t1fam] = (typZaehler[t1fam] || 0); const ti = typZaehler[t1fam]++;
    const famVi = {}; for (const ar of new Set(arS)) { planZaehler[ar] = (planZaehler[ar] || 0); famVi[ar] = planZaehler[ar]++; }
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
        nr, name: names[k], t1: ty[0], t2: ty[1] || null, arche, fseed, k, n, tier, fam, erste: first, vi: famVi[arche], ti,
        feats: { o: fe.o, s: fe.s, a: fe.a, m: fe.m, k: fe.k, z: fe.z, zb: fe.zb, p: fe.p, st: fe.st, sm: fe.sm, hb: fe.hb, r: fe.r, sn: fe.sn, kt: fe.kt, ft: fe.ft, fw: fe.fw, arm: fe.arm, c: fe.c, x: xs },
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
