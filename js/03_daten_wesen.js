'use strict';
// ===================================================================
// NACHHALL  -  Die 386 Kreaturen der Chronik
// Zeile: Namen | Typen | Bauplan je Stufe | Seltenheit | Merkmale | Entwicklung
// Seltenheit: s Start, c haeufig, m mittel, r selten, e Einzelgaenger, g Legende, y Mythos
// ===================================================================
const TYPEN = ['glut', 'flut', 'ranke', 'fels', 'sturm', 'funke', 'frost', 'moder', 'kraft', 'schall', 'licht', 'schatten', 'traum', 'erz', 'schwarm'];
const TYP_NAME = { glut: 'Glut', flut: 'Flut', ranke: 'Ranke', fels: 'Fels', sturm: 'Sturm', funke: 'Funke', frost: 'Frost', moder: 'Moder', kraft: 'Kraft', schall: 'Schall', licht: 'Licht', schatten: 'Schatten', traum: 'Traum', erz: 'Erz', schwarm: 'Schwarm', schlicht: 'Schlicht' };
const TYP_RGB = { glut: '#e8602c', flut: '#3a8ee0', ranke: '#4faa42', fels: '#a8824a', sturm: '#b8c4d0', funke: '#e8c81c', frost: '#86d0e6', moder: '#8a5aa8', kraft: '#a85038', schall: '#d848a8', licht: '#ecd070', schatten: '#4a3470', traum: '#e088b8', erz: '#9aa4b0', schwarm: '#d8962a', schlicht: '#c8c0b0' };

const FAMILIEN_TEXT = `
Knospel,Rankiro,Dornhaupt|ranke|pflanze,zwei,langhals|s|o=blatt;x2=keinSpross;x3=stacheln
Zündel,Lohfang,Brandmähne|glut|kugel,vier,vier|s|o=spitz;s=busch;p=steh;x2=schnauze;x3=maehne
Plitsch,Welluk,Flutrion|flut|tropfen,zwei,drache|s|o=flosse;s=flosse
Tschilp,Federik,Böenfalk|sturm|vogelseite,vogelseite,vogelflug|c|fw=gefingert;st=faecher
Raupert,Wickelruh,Falterra|schwarm>schwarm>schwarm/sturm|raupe,kokon,falter|c||9,17
Piekel,Dornwacht,Hornissa|schwarm/moder|ameise,ameise,falter|c|x3=wespe|11,24
Nagwitz,Nagbold|schwarm|kugel,zwei|c|o=gross;s=duenn;k=birne;c=1;x=schnauze|14
Kläff,Spürtreu|kraft|vier|c|o=schlapp;s=duenn;x=schnauze|18
Mümmel,Sprungohr|sturm|kugel,zwei|c|o=lang;s=puschel;x=flach|V
Hangel,Schwingo,Astkaiser|ranke/kraft|zwei|m|o=rund;s=duenn;x=armlang+keinSpross;x3=faust
Grashupf,Weitsatz|schwarm/ranke|ameise|c|x=sprung|15
Plappel,Echovogel,Prachtara|sturm/schall|vogel|c|x=kamm|14,30
Kerno,Jungstamm,Baumhüter|ranke|pflanze,pflanze,baum|m
Knollhut,Sporling,Myzelord|ranke/moder|pilz|m
Plansch,Gleitpelz,Stromotter|flut|robbe|c|o=rund
Zirp,Fiedelbein,Konzertan|schall/schwarm|ameise|c|x=sprung;x3=fl:insekt|13,28
Schnurr,Samtpfot|schatten|vier|c|o=buschel;s=ringel;p=sitz;c=4;z=socken;x=flach|20
Zissel,Windung,Würgatan|moder|schlange|m
Funzel,Lampyr,Lumiphor|schwarm/licht|raupe,ameise,falter|m|x3=motte
Wühlmade,Panzwurm,Brummhorn|schwarm/kraft|kugel,kaefer,kaefer|c|o=none;s=none;k=birne;z=streifen;x3=geweihhorn|12,26
Fädel,Spinnax,Netzwitwe|schwarm/schatten|kaefer|m|x=spinne
Glubsch,Tupfquak,Pfeilgift|moder/flut|frosch|c|x=quappe+flecken
Schnäbel,Bunthorn|sturm/ranke|vogelseite|c|sn=gross;x=keinSpross|22
Dösel,Trödelast|traum/ranke|zwei|c|o=none;s=none;a=sleepy;k=birne;z=maske;c=5;x=armlang+keinSpross|24
Fauch,Streifpelz,Fangfürst|kraft|vier|m|o=rund;s=duenn;x=streifen+flach
Taps,Honigtatz,Brummgrizz|kraft/schwarm|zwei|m|o=rund;s=stummel;k=breit;c=4;x=schnauze
Träller,Liedrik|schall/sturm|vogelseite|c|st=hoch|19
Sirrflug,Nektaria|sturm/licht|vogelseite|c|sn=nadel;st=kurz|21
Lauerblatt,Sensenblum|schwarm/ranke|mantis|m|x=sense
Piekknirps,Stachelturm|ranke|kaktus|c
Knollrich,Wurzelgnom|ranke/fels|pflanze,gnom|c|x=rumpfhell
Happs,Fangmaul|ranke/moder|fangmaul|m|x=glatt
Tauknosp,Florabell,Blütenfee|ranke/licht|blume,blume,geist|m|x3=fl:fee|16,I:lichtsplitter
Tröt,Rüsselhorn,Mammutan|schall/kraft|vier|m|o=gross;s=quaste;k=breit;c=1;x=ruessel+flach+dick;x3=hauer
Schuppmaul,Reißkiefer|flut/kraft|echse|m|o=none;x=stacheln
Emsig,Brandemse|schwarm/glut|ameise|c||18
Kuller,Gürtelpanz|erz/fels|panzer|c|x=baender;o=spitz
Flacker,Voltaro,Donnerwolf|funke|vier|m|o=spitz;s=busch;x=schnauze;x3=maehne
Zappel,Wuselblitz,Donnerpelz|funke|vier|c|o=rund;s=blitz;x=beinkurz+lang
Kullerkies,Brockel,Felsgrimm|fels|kugel,golem,golem|c|o=none;s=none;r=stapel
Buddel,Grabbax,Stollenherr|fels|igel,zwei,zwei|c|o=none;s=duenn;x=schnauze
Glitsch,Schuppfin,Haifürst|flut|fisch|c|ft=normal;x3=hai
Zwack,Kneifzang,Riffknack|flut/kraft|krebs|c
Wabbel,Quallux,Nesselkron|flut/moder|qualle|c
Gründel,Teichlord|flut/sturm|vogelseite|c|sn=breit;st=kurz|20
Holzzahn,Dammwerk|flut/ranke|zwei|c|o=rund;s=keule;x=schnauze|22
Teichkeim,Lotosia|ranke/flut|blume|m|x=seerose|I:flutperle
Husch,Flattrix,Nachtsegler|sturm/schatten|vogel|c|x=fl:fleder|16,V
Krah,Rabenschalk|sturm/schatten|vogelseite|c|sn=kegel;st=faecher|N24
Schuhu,Uhubert|sturm/licht|eule|c||N22
Fuchsfunk,Glutrute|glut|vier|m|o=gross;s=quaste;p=sitz;c=2;x=schnauze+keinFeuer|I:glutkern
Rußkäfer,Schmelzpanz|glut/schwarm|kaefer|c||24
Trotzflamm,Wutglut|glut/kraft|flamme,zwei|m|x=faust
Asching,Glutmolch|glut/moder|echse|m|o=none;x=flecken
Glimmspatz,Lodrian,Phönax|glut/sturm|vogelseite,vogel,vogelflug|r|x=kamm+keinFeuer;st=schleppe;fw=lohe
Glutklecks,Lavamol,Kratergroll|glut/fels|tropfen,golem,golem|m|x=keinFeuer
Knuff,Boxerik,Faustram|kraft|zwei|m|x=band+faust+flach
Klopf,Hammerarm,Ambossar|kraft/erz|zwei,golem,golem|m|o=none;k=eckig;zb=kappe;arm=hoch;r=trapez;x=faust
Wuschel,Wollwidder|traum|vier|c|x=wolle+flach;o=schlapp|22
Grunzel,Keilrich|kraft/fels|vier|c|o=knick;s=ringel;x=beinkurz+schnauze;x2=hauer+stacheln|24
Tupfkitz,Zwölfender|ranke|vier|m|o=geweih;s=puschel;x=keinSpross+beinlang+schnauze
Stups,Nadelrund|erz|igel|c||20
Müffel,Stinkfell|moder|vier|c|o=rund;s=busch;x=streifen+beinkurz|23
Kriechhaus,Spiralon|schwarm/flut|schnecke|c||21
Matsch,Moorwatz,Sumpfgroll|flut/moder|tropfen,zwei,zwei|m
Schwel,Schwadem,Miasmor|moder|wolke|m
Flämmlein,Irrwisch,Laternix|schatten/glut|flamme,flamme,geist|m|x3=laterne|20,N38
Glucks,Moorunke|moder/schall|frosch|c|x=kehle|22
Piesack,Stechsumm|schwarm/moder|falter|c|x=muecke|20
Wabernis,Nebelfrau|traum/sturm|geist|m|sm=mantel;hb=rund
Stakser,Reihkönig|sturm/flut|stelz|m
Teichnadel,Glasflügel|schwarm/sturm|falter|c|x=libelle|22
Buh,Gruselin,Nachtmahr|schatten|geist|m||18,N36
Munkel,Zwielicht,Finsterfell|schatten/traum|vier|m|o=horn;s=duenn;p=schweb;k=dreieck;x=flach
Tränchen,Nixengeist|traum/flut|tropfen,geist|m|sm=spitze;hb=zipfel2
Fratz,Grimasso|schatten|maske|m
Mucks,Stillmar|schatten/traum|kugel,geist|m|a=sleepy;sm=tropf;hb=kapuze|V
Wimmer,Klageweib|schall/schatten|geist|m
Rassel,Klapperzahn|schall/moder|schlange|m|x=rassel
Bimmel,Läutwerk,Glockenhall|schall/erz|glocke|m
Bumm,Schlagfell,Paukenherr|schall/kraft|zwei|m|x=trommel
Piep,Flötan,Orgelwind|schall/sturm|vogel|m|x=langschnabel
Summ,Brummbass|schall/schwarm|falter|c|x=biene|20
Winsel,Jaulwolf|schall|vier|m|o=spitz;s=busch;x=schnauze|N28
Dong,Tempelgong|schall/erz|gong|m
Wumms,Donnerpauk|schall/funke|kugel,zwei|r|x=trommel
Sockel,Treppan,Zikkuron|fels/licht|totem|m
Glitz,Blendwerk,Prismar|licht/erz|kristall|m|kt=schweb
Wachkatz,Sphinxa|fels/traum|vier|r|o=spitz;s=duenn;x=flach;x2=maehne
Noviz,Altmeister|kraft/licht|zwei|r|o=gross;s=ringel;k=birne;zb=kette;x=band|V
Züngel,Haubenzahn|moder|schlange|m|x=haube
Eitel,Prunkrad|sturm/licht|vogel|r|x=kamm;st=rad|I:lichtsplitter
Trippel,Wirbelfuß|kraft/sturm|stelz|m|x=kurzschnabel
Glimm,Leuchtan,Sonnenmähn|licht|kugel,zwei,vier|m|x3=maehne
Funkelkorn,Aurelia|licht|stern|m|x=acht|T30
Schildbub,Glanzritt|licht/erz|zwei,ritter|r
Frühglanz,Solarion|licht/glut|stern|r|x=sonne+keinFeuer|I:glutkern
Schnuppe,Kometin,Sternenmeer|licht|stern|r|x=komet|24,N44
Lüftchen,Brisella,Zephyra|sturm/licht|geist|r|x=fl:fee
Wusch,Wirbelon|sturm|wirbel|c||24
Flausch,Grauschwad,Gewittrax|sturm/funke|wolke|m
Pusteblum,Schirmflug|sturm/ranke|blume|c|x=puste|20
Funkspatz,Donnerfink|funke/sturm|vogelseite|c|st=gabel|22
Knister,Voltgrille|funke/schwarm|ameise|c|x=sprung|21
Flimmer,Störgeist|funke/schatten|orb,geist|r
Scharte,Messeraar|sturm/erz|vogelseite,vogelflug|m|sn=haken;fw=breit;st=keil
Meck,Bockhorn,Gipfelram|fels|vier|m|o=horn;s=stummel;c=2;k=hoch;x=schnauze+bart
Stößel,Rammhorn|fels/kraft|vier|m|o=rund;s=stummel;k=eckig;x=horn+beinkurz+schnauze+dick
Batz,Tonkoloss|fels|golem|c|r=kugel;c=2|26
Splitter,Kristallon|fels/licht|kristall|m|kt=buendel
Plopp,Zapfenzahn|fels/flut|tropfen,kristall|c|kt=geode|27
Dunkelkrab,Grottzang|schwarm/fels|krebs|c||25
Dämmerpilz,Glimmhut|ranke/licht|pilz|c||24
Rufel,Widerhall,Grottenchor|schall/fels|kugel,golem,golem|m|o=trichter
Fahl,Bleicholm|flut/traum|echse|m|o=flosse
Tastfisch,Tiefglimm|flut/licht|fisch|m|x=barteln;ft=lang
Zunder,Magmawurm|glut/fels|raupe,schlange|m
Rostfleck,Kettgeist,Rüstspuk|erz/schatten|kugel,geist,ritter|r|a=glow;x3=geisterhaft
Sandzwick,Dünenstich|moder/fels|krebs|m|x=schwanz
Frostel,Eiszapf,Gletschor|frost|kugel,kristall,golem|m|x=kristall;kt=saeule
Flöckchen,Firnella,Winterra|frost/traum|geist|r|x3=hut|26,I:frostkristall
Watschel,Rutschwin,Eisfrack|frost/flut|pinguin|m
Bibber,Polartatz|frost|zwei|m|o=rund;s=puschel;x=schnauze
Heuler,Walrox|frost/flut|robbe|m|x2=hauer
Schneenas,Polarfux|frost/licht|vier|r|o=spitz;s=busch;x=schnauze|I:frostkristall
Zottel,Firnriese|frost/kraft|zwei|m|o=none;s=none;k=hoch;z=none;zb=schal;x=faust+armlang
Eisblum,Frostkern|frost/licht|stern|m|x=flocke
Frosthauch,Eisschemen|schatten/frost|geist|r
Pirsch,Mondluchs|schatten|vier|m|o=spitz;s=puschel;x=flach|N30
Grauwelp,Schattwolf|schatten|vier|m|o=spitz;s=busch;x=schnauze+beinlang|N32
Schlüpf,Zuckaal|flut/funke|schlange|m
Klappschal,Perlmuta|flut/licht|schnecke|m|x=muschel|I:flutperle
Paddel,Tortugar|flut/fels|panzer|m
Krakeel,Sturmmöw|sturm/flut|vogelseite,vogelflug|c|sn=lang;fw=sichel;st=gabel|23
Sandstern,Fünfarm|flut/licht|stern|c|x=seestern|I:flutperle
Tintling,Krakonos|flut/kraft|krake|m
Klabaut,Wrackspuk|schatten/flut|geist|m|x=hut
Riffast,Korallkron|flut/fels|kaktus|c|x=koralle|28
Ködrich,Tiefenlock|flut/schatten|fisch|m|x=laterne+maul;ft=kugel
Gleitwog,Brandungar|flut/sturm|rochen|r
Eizahn,Schuppan,Drakonos|erz/sturm|echse,drache,drache|r
Knack,Knochur,Urtyrann|fels/kraft|trex|r
Kerb,Runwächter,Altvordern|traum/fels|golem|r|x=rune
Merk,Sinnbild,Angedenk|traum/licht|orb,orb,geist|r|x3=halo|30,V
Farnwedel,Farnosaur,Urwaldahn|ranke/fels|langhals|r|x=keinSpross;x2=stacheln
Harzperl,Bernbrumm,Ambrakäf|schwarm/fels|kaefer|r
Kiemling,Lagunix,Tiefenahn|flut/schatten|echse,schlange,schlange|r
Urschwing,Gleitzahn|sturm/fels|vogelflug|r|x=fl:fleder
Runzel,Uraltus|traum|gnom|r||V
Krüglein,Urnengeist|fels/schatten|urne|r
Flechtling,Altmoos|ranke/fels|kugel,golem|m|x=keinSpross
Ritzstein,Schriftwart|fels/licht|tafel|r
Gähnor|traum|vier|e|a=sleepy;o=rund;s=duenn;x=beinkurz+schnauze+lang
Tarnelo|ranke/schatten|echse|e|o=none;x=keinSpross+ringel+stacheln
Tiefenwal|flut|wal|e
Truhgrimm|schatten/erz|golem|e|x=truhe+kopflos;a=fierce
Gipfelhüne|fels/kraft|golem|e
Polarhorn|frost/licht|langhals|e|o=geweih;s=puschel
Wabenbrumm|schwarm/ranke|kaefer|e|x=fl:insekt+streifen+keinSpross
Kammerton|schall/licht|gabel|e|x=halo
Äonechs|traum/fels|echse|e|o=horn;s=keule;x=stacheln
Totemur|traum/kraft|totem|e
Moorgeweih|traum/ranke|vier|e|o=geweih;s=puschel;x=beinlang+schnauze+keinSpross
Donnerkeil|funke/erz|kristall|e|kt=wuerfel
Aschaar|glut/schatten|vogelflug|e|x=kamm+keinFeuer;fw=sichel;st=schleppe
Trugbild|traum/schatten|maske|e
Lohgreif|glut/licht|vogel|g|x=kamm+halo
Mondwyrm|traum/frost|schlange|g|o=horn
Sturmaar|sturm/funke|vogelflug|g|x=kamm;fw=doppel
Tiefenkron|flut/erz|drache|g|s=flosse
Urwurz|ranke/fels|panzer|g|x=wald+keinSpross
Gebirgon|licht/fels|schlange|g|x=stacheln
Tiefatem|schall/traum|wal|g
Animara|licht/traum|geist|y|x=fl:fee+halo
`;

// Grundwerte Summe je Seltenheit und Stufe
const BST_TAB = {
  s: { 3: [312, 405, 528] }, c: { 3: [205, 305, 425], 2: [265, 425], 1: [400] }, m: { 3: [275, 385, 495], 2: [305, 475], 1: [460] },
  r: { 3: [300, 420, 600], 2: [330, 515], 1: [520] }, e: { 1: [490] }, g: { 1: [600] }, y: { 1: [600] },
};
const FANG_TAB = { s: [45, 45, 45], c: [255, 120, 45], m: [190, 90, 45], r: [120, 60, 30], e: [60], g: [3], y: [3] };
const EVO_TAB = { s: { 3: [16, 34] }, c: { 3: [12, 27], 2: [20] }, m: { 3: [18, 36], 2: [26] }, r: { 3: [28, 48], 2: [36] } };
const WERT_MOD = { // [KP, Ang, Vert, SpA, SpV, Tempo]
  glut: [0, .2, 0, .3, 0, .1], flut: [.2, 0, .1, .1, .2, 0], ranke: [.1, 0, .1, .2, .1, -.1], funke: [0, 0, -.1, .25, 0, .45],
  frost: [0, 0, 0, .3, .1, 0], fels: [.1, .2, .6, -.2, 0, -.35], sturm: [0, .1, -.1, 0, 0, .5], moder: [.1, .1, 0, .1, .2, 0], schwarm: [-.1, .25, 0, 0, 0, .25],
  kraft: [.1, .55, .1, -.25, 0, .1], schatten: [-.1, .1, -.15, .4, 0, .25], licht: [0, -.1, 0, .35, .3, 0], schall: [0, 0, -.05, .35, .1, .1],
  traum: [.1, -.1, 0, .3, .3, 0], erz: [0, .2, .55, -.1, .15, -.3],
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
        else if (spec && spec.startsWith('I:')) evo = { art: 'item', item: spec.slice(2) };      // Kennung aus ITEMS, nicht der Name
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
        geschl: (tier === 'g' || tier === 'y' || arche === 'stern' || arche === 'glocke' || (arche === 'golem' && ty[0] === 'fels')) ? -1 : (tier === 's' ? 0.875 : 0.5),
      });
      WESEN_NAME[names[k]] = nr;
    }
  }
})();
// Entwicklungen, die bisher denselben Koerper behielten, bekommen hier eine neue Gestalt. Alles andere der Familie bleibt.
const GESTALT = {
  Federik: 'vogel', Dornwacht: 'kaefer', Weitsatz: 'mantis', Prachtara: 'vogelflug', Stromotter: 'zwei', Konzertan: 'mantis', Bunthorn: 'vogel', Liedrik: 'vogel', Nektaria: 'vogelflug', Brandemse: 'kaefer', Teichlord: 'stelz', Nachtsegler: 'vogelflug', Rabenschalk: 'vogel',
  Reißkiefer: 'trex', Glutmolch: 'drache', Sumpfgroll: 'golem', Donnerfink: 'vogelflug', Voltgrille: 'mantis', Orgelwind: 'vogelflug', Haubenzahn: 'drache', Tiefenahn: 'drache', Bleicholm: 'schlange', Kreischer: 'vogelflug', Schwadem: 'geist', Grauschwad: 'geist',
  // Babys sind Jungtiere ihrer eigenen Familie
  Zündel: 'vier', Nagwitz: 'zwei', Mümmel: 'zwei', Glimm: 'zwei', Wumms: 'zwei', Wühlmade: 'raupe', Kullerkies: 'golem', Rufel: 'golem', Flechtling: 'golem', Mucks: 'geist',
};
for (const n in GESTALT) if (WESEN_NAME[n]) WESEN[WESEN_NAME[n]].arche = GESTALT[n];
// Leitmerkmal von Hand gewaehlt, wo der Name oder die Rolle es nahelegt. Der Rest folgt der Familie.
const LEIT = { Knospel: 'keim', Zündel: 'kamm', Plitsch: 'schwingen', Tschilp: 'horn', Nagwitz: 'horn', Kläff: 'schultern', Mümmel: 'schweif', Hangel: 'schultern', Kerno: 'horn', Plansch: 'kamm', Zirp: 'keim', Schnurr: 'schweif', Fauch: 'kragen', Taps: 'schultern', Glubsch: 'keim', Schuhu: 'schwingen', Plappel: 'horn', Husch: 'horn', Dösel: 'keim', Tupfkitz: 'schweif', Flacker: 'kragen', Zappel: 'kamm', Wuschel: 'keim', Grunzel: 'kamm', Pirsch: 'schweif', Grauwelp: 'kragen', Knuff: 'schultern', Bibber: 'schultern', Watschel: 'horn', Schneenas: 'schweif', Winsel: 'horn', Müffel: 'schweif', Tröt: 'schultern', Fuchsfunk: 'schweif', Holzzahn: 'kamm' };
for (const n in LEIT) if (WESEN_NAME[n]) { const w0 = WESEN[WESEN_NAME[n]]; for (let q = 0; q < w0.n; q++) WESEN[w0.nr + q].leit = LEIT[n]; }
for (const w of WESEN) if (w) w.gleich = w.k > 0 && WESEN[w.nr - 1].arche === w.arche;
let WESEN_ANZAHL = WESEN.length - 1;                 // 04b_kueken.js hängt noch vier Vorstufen an, 04c_parkarten.js die neun Arten aus dem Park, 04d_meerwesen.js die acht aus Unterblau
function wesenNr(name) { const nr = WESEN_NAME[name]; if (!nr) throw new Error('Unbekannte Kreatur: ' + name); return nr; }
