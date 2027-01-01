// ===================================================================
// NACHHALL  -  Beschriftung aller Gegenstände: was es tut, wo oder für wen, dazu ein lieber Satz.
// Die einzige Stelle dafür. Beutel, Kampf und Läden fragen hier (js/08s_blatt.js malt es). Liest nur, schreibt nichts.
//
// BESCHRIFTUNG.holen(id)       { wirkt, wo, witz, passt }. wirkt: höchstens 58 Zeichen, wo: 64, witz: 72.
//                              passt: Liste der Kreaturen (Steine und Vertrauen), sonst null. Je Eintrag { nr, name, kennt, zu, team, gehege, ruf, spaeter }.
//                              Nie gesehen: name und zu sind „? ? ?“, kennt ist falsch. Dann nur einen Schatten malen.
// BESCHRIFTUNG.passtSatz(L)    eine Zeile aus dieser Liste, für Läden
// BESCHRIFTUNG.passtJetzt(id)  wie viele im Team den Stein gerade brauchen können
// BESCHRIFTUNG.fach(id)        siegel, heilung, entwicklung, kueche, garten, werkzeug (die sechs Fächer im Beutel), buch, andenken, schlaefer, oder '' (wird nirgends gezeigt)
// BESCHRIFTUNG.gruppe(id)      Beeren, Saat oder Fische, sonst ''
// BESCHRIFTUNG.verkauf(id)     was der Krämer dafür zahlt, 0 heißt unverkäuflich
// BESCHRIFTUNG.STEINE          Kennungen der Entwicklungssteine. evo.item in js/03_daten_wesen.js nennt dieselben Kennungen
//
// Ein neuer Gegenstand ohne Eintrag zeigt seinen Text aus ITEMS und liegt im Fach Werkzeug. Der Abschnitt GE in tools/schnelltest.py meldet ihn.
// ===================================================================
const BESCHRIFTUNG = (() => {
  const IMLAND = { gruen: 'Im Grünwirr', moor: 'Im Nebelmoor', stufen: 'Im Stufenland', tief: 'Im Tieflicht', kueste: 'An der Splitterküste', heide: 'In der Goldheide', frost: 'Im Frostkamm', sand: 'Im Flimmersand', asche: 'Im Aschenland' };
  const ZAHL = ['keine', 'eine', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun'], halb = (id) => { const it = ITEMS[id]; return Math.floor((it.beet === 'saat' ? Math.round((BEET.SORTEN[it.sorte].saatPreis || 0) / 5) : it.preis) / 2); };      // Saat bringt nur ein Zehntel, siehe js/08l_beete.js
  const kauft = (id) => 'Krämer zahlt ' + halb(id) + ' M.', kenntGericht = (g) => !!(SP && SP.beete && SP.beete.buch && SP.beete.buch[g]);
  // Wem hilft es? Name nur, wenn man die Art gesehen hat, sonst drei Fragezeichen. Eigene Kreaturen zuerst
  function kreaturen(geht) {
    const L = WESEN.filter(w => w && w.evo && geht(w)).map(w => {
      const team = SP.team.filter(k => k.nr === w.nr), hege = (SP.gehege || []).filter(k => k.nr === w.nr), da = !!SP.gesehen[w.nr], vor = w.k > 0 ? WESEN[w.nr - 1] : null;
      return { nr: w.nr, name: da ? w.name : '? ? ?', kennt: da, zu: SP.gesehen[w.evo.zu] ? WESEN[w.evo.zu].name : '? ? ?', team: team.length, gehege: hege.length,
        ruf: team[0] ? wesenName(team[0]) : '', spaeter: !team.length && vor && SP.team.some(k => k.nr === vor.nr) ? vor.name : '' };       // spaeter: die Stufe davor ist im Team, sie muss erst noch wachsen
    });
    return L.sort((a, b) => (b.team > 0) - (a.team > 0) || (b.gehege > 0) - (a.gehege > 0) || b.kennt - a.kennt);
  }
  const fuerStein = (id) => kreaturen(w => w.evo.art === 'item' && w.evo.item === id), fuerVertrauen = () => kreaturen(w => w.evo.art === 'vertraut').filter(e => e.kennt);      // hier schmeckt es jedem, gezeigt wird nur, bei wem Vertrauen auch zur Entwicklung führt
  function passtSatz(L) {                              // eine Zeile fuer Laeden und Meldungen, der Beutel zeigt dieselbe Liste als kleine Bilder
    const mein = L.filter(e => e.team), fremd = L.filter(e => !e.team && e.kennt), offen = L.length - mein.length - fremd.length;
    if (!L.length) return ''; return (WESEN[L[0].nr].evo.art === 'vertraut' ? (L.length > 1 ? 'Entwickeln' : 'Entwickelt') + ' sich durch Vertrauen: ' : 'Passt zu: ') + [].concat(mein.map(e => e.name + ' (in deinem Team)'), fremd.map(e => e.name + (e.gehege ? ' (im Gehege)' : '')), Array(offen).fill('? ? ?')).join(', ');
  }
  const T = {}, setz = (id, wirkt, wo, witz, passt) => { T[id] = { wirkt, wo, witz, passt }; };
  const EINE = 'Im Beutel oder im Kampf, für eine Kreatur.', ALLE = 'Im Beutel oder im Kampf. Besiegte essen nicht mit.', WILD = 'Im Kampf gegen wilde Kreaturen: schwächen, dann werfen.';

  setz('siegel', 'Damit bindest du eine wilde Kreatur an dich.', WILD, 'Ein kleines Versprechen. Es wackelt höchstens dreimal.');
  setz('silbersiegel', 'Hält besser als ein Siegel, anderthalbmal so gut.', WILD, 'Dasselbe Versprechen, nur deutlicher ausgesprochen.');
  setz('goldsiegel', 'Hält doppelt so gut wie ein Siegel.', WILD, 'Ein Versprechen mit Schleife. Zurücknehmen gilt nicht.');
  setz('heiltee', 'Heilt 20 KP.', EINE, 'Pusten hilft auch. Aber nur dem Tee.');
  setz('kraeutersud', 'Heilt 50 KP.', EINE, 'Sieben Kräuter. Sechs davon freiwillig.');
  setz('starksud', 'Heilt 130 KP.', EINE, 'Schmeckt nach Mut und Socken.');
  setz('klartee', 'Heilt jeden Zustand, zum Beispiel Schlaf oder Brand.', EINE, 'Danach ist man wach. Auch, wenn man gar nicht wollte.');
  setz('weckwurz', 'Weckt eine besiegte Kreatur mit halben KP.', EINE, 'Riecht wie Montagmorgen. Da steht man lieber auf.');

  const STEINWITZ = { glutkern: 'Nachts leuchtet der ganze Beutel. Der Tee freut sich.', flutperle: 'Halt sie ans Ohr. Das Meer fragt, wo sie bleibt.', lichtsplitter: 'Er war nie aus. Es hat nur keiner hingesehen.', frostkristall: 'Taut nicht. Er sagt, er hat gerade keine Zeit.' };
  for (const id in STEINWITZ) setz(id, () => 'Damit ' + (fuerStein(id).length === 1 ? 'entwickelt sich eine Art' : 'entwickeln sich ' + ZAHL[fuerStein(id).length] + ' Arten') + '. Sofort, in jedem Level.', 'Im Beutel wählen, dann die Kreatur. Der Stein ist danach weg.', STEINWITZ[id], () => fuerStein(id));
  setz('brief', 'Alle Briefe von Ilva, die du gefunden hast.', 'Zum Lesen, wann du magst.', 'Zerknittert und voller Kritzeleien. Typisch Ilva.');

  // Beeren und Saat
  const ROH = { radieschen: 'Heilt 15 KP.', minze: 'Heilt Schlaf und Fäule. Danach ist man wach und frisch.', bohne: 'Heilt Dröhnen. Danach ist der Kopf wieder frei.', kohl: 'Heilt 50 KP.', pilz: 'Heilt Geblendet. Danach trifft man wieder besser.', salat: 'Heilt Umrankt und Starre. Danach hält nichts mehr fest.', kuerbis: 'Gibt jeder Attacke 3 Einsätze zurück.', moehre: 'Heilt Brand. Danach brennt nichts mehr.', kamille: 'Heilt Furcht und Gewimmel. Danach zuckt keiner mehr.', melone: 'Macht, dass dir eine Kreatur mehr vertraut.', tomate: 'Heilt Frostbiss und Nass. Danach ist man warm und trocken.', ohne: 'Heilt jeden Zustand.' };
  const SAATWITZ = { radieschen: 'Bitte einzeln säen. Sie streiten sonst, wer röter wird.', minze: 'Auf der Tüte steht, wie es geht. Man vergisst es sofort.', bohne: 'Beim Säen leise sein. Sie hören schon.', kohl: 'Ein Teil fliegt weg, bevor du ihn säst. Das ist normal.', pilz: 'Man kann sie auch nachts säen. Man sieht ja, wo sie sind.', salat: 'Mit dem Wind säen. Dagegen hat man sie im Gesicht.', kuerbis: 'Schüttle die Tüte. Sie brummt zurück.', moehre: 'Mag es kalt. Du kannst die Tüte im Schnee liegen lassen.', kamille: 'Nicht zu lange ansehen. Sonst wird das heute nichts mehr.', melone: 'Macht sich Schatten, sobald sie kann. Vorher schmollt sie.', tomate: 'Nicht neben die Frisaat legen. Eine von beiden gewinnt.', ohne: 0 };
  const roh = (wann) => () => 'Roh geben, ' + wann + '. Gut zum Kochen' + (SP.beutel.sg_buch ? ' und Locken.' : '.');
  for (const s in BEET.SORTEN) {
    const q = BEET.SORTEN[s], e = 'ernte_' + s, a = 'saat_' + s;
    setz(e, ROH[s], roh(s === 'melone' ? 'nicht im Kampf' : 'auch im Kampf'), s === 'ohne' ? () => SP.beete && SP.beete.name ? 'Der Name ist von dir. Er steht ihr gut.' : q.text : q.text, s === 'melone' ? fuerVertrauen : null);
    setz(a, s === 'ohne' ? () => SP.beete && SP.beete.name ? 'Daraus wächst: ' + ITEMS[e].name + '. Dauert 25 Minuten.' : 'Daraus wächst etwas ohne Namen. Dauert 25 Minuten.' : 'Daraus wächst: ' + q.name + '. Dauert ' + Math.round(q.dauer / 60) + ' Minuten.',
      q.heim ? 'Ins Beet im Dorf säen. ' + IMLAND[q.heim] + ' wächst es schneller.' : () => 'Ins Beet im Dorf säen. ' + (SP.beete && SP.beete.name ? 'Gegossen geht es doppelt so schnell.' : 'Die Knospe braucht einen Namen.'), s === 'ohne' ? () => SP.beete && SP.beete.name ? 'Vorn steht jetzt ein Name drauf. Von Hand, ein bisschen schief.' : 'Ein Tütchen ohne Aufschrift. Es raschelt, wenn man laut nachdenkt.' : SAATWITZ[s]);
  }

  // Gerichte
  const G = {
    brot: ['Heilt 40 KP.', EINE, 'Knackt so laut, dass sogar der Gegner kurz hinsieht.'], minztee: ['Heilt 20 KP und jeden Zustand.', EINE, 'Was war noch mal? Eben.'],
    suppe: ['Heilt das ganze Team um 35 KP.', ALLE, 'Beim Essen redet man von selbst leiser.'], mus: ['Gibt jeder Attacke 5 Einsätze zurück.', EINE, 'Beim zweiten Löffel fällt einem alles ein.'],
    kloss: ['Heilt 140 KP.', EINE, 'Vor dem Essen am Teller festbinden.'], pfanne: ['Füllt alle Attacken einer Kreatur wieder auf.', EINE, 'Und das Licht im Zelt spart man sich.'],
    wickel: ['Heilt 80 KP und jeden Zustand.', EINE, 'Rollt sich bei Westwind selbst.'], brumm: ['Heilt das ganze Team um 70 KP.', ALLE, 'Der Topf summt dazu. Meistens Bass.'],
    weck: ['Weckt eine besiegte Kreatur mit halben KP.', EINE, 'Trinken muss man nicht, Riechen reicht.'], gaehn: ['Heilt beim ganzen Team jeden Zustand.', ALLE, 'Bitte einmal kräftig strecken.'],
    duft: ['Lockt 10 Minuten lang seltene Kreaturen an.', 'Im Beutel auspacken, am besten draußen. Nicht im Kampf.', 'Vom Kuchen kriegt keiner was.'], happen: ['Macht, dass dir eine Kreatur viel mehr vertraut.', 'Im Beutel, nicht im Kampf.', 'Man bekommt ein Stück zurück. Das kleinere.'],
    eintopf: ['Heilt das ganze Team um 120 KP.', ALLE, 'Bleibt warm, bis jemand „Danke“ sagt.'], fest: ['Für alle: 60 KP, 3 Einsätze und mehr Vertrauen.', ALLE, 'Ein Stück bleibt übrig.'],
    fisch: ['Heilt 160 KP.', EINE, 'Der Fisch wurde gefragt. Er hat nicht widersprochen.'], kuchen: ['Heilt beim ganzen Team alles: KP, Zustand, Einsätze.', ALLE, 'Jeder denkt dabei an jemanden.'], rest: ['Heilt 25 KP.', EINE, 'Niemand weiß, was es ist. Es selbst auch nicht.'],
  };
  for (const g in G) setz('koch_' + g, G[g][0], G[g][1], G[g][2], g === 'happen' ? fuerVertrauen : null);
  setz('kochbuch', 'Zeigt deine Gerichte und gibt Tipps für neue.', 'Hier aufschlagen oder am Kessel im Rasthaus.', 'Vorn steht „Rezepte“. Dann kommt lange nichts. Das liegt an dir.');

  // Angeln
  const WASSER = 'Wo etwas aus dem Wasser springt: hinstellen und A drücken.';
  setz('angel_rute1', 'Zum Angeln. Lockt kleine und häufige Kreaturen.', WASSER, 'Biegt sich schon, wenn ein Fisch nur an sie denkt.');
  setz('angel_rute2', 'Zum Angeln. Lockt größere Kreaturen.', WASSER, 'Summt, wenn unten jemand ist. Bei Großen summt sie tiefer.');
  setz('angel_rute3', 'Zum Angeln. Lockt die größten Kreaturen.', WASSER, 'Ihre Schnur reicht bis vorgestern. Da war noch Platz.');
  setz('angel_buch', 'Zeigt, was du geangelt hast und was noch fehlt.', 'Hier aufschlagen. Jede volle Seite bringt einen Lohn.', () => stand0().name ? 'Acht Seiten, acht Länder. Vorn steht wieder: Engelbert.' : 'Acht Seiten, acht Länder. Vom Namen vorn ist nur ein T übrig.');
  setz('angel_schwimmer', 'Macht das Angeln leichter. Die Serie wächst doppelt.', 'Hängt an jeder Rute. Du musst nichts tun.', 'Zwei Namen stehen darauf: Engelbert und deiner.');
  const stand0 = () => SP.angel || {};
  for (const id in ITEMS) if (id.startsWith('angel_') && !T[id]) {
    const fisch = ITEMS[id].fach === 'zutaten', alt = ITEMS[id].text;
    if (fisch) setz(id, 'Zum Kochen. Daraus wird Fischsuppe.', () => 'Am Kessel im Rasthaus' + (kenntGericht('fisch') ? ', mit einer Glubeere. ' : '. Es fehlt etwas Warmes. ') + kauft(id), alt);
    else if (id === 'angel_dienstag') setz(id, () => stand0().dienstag === 1 ? 'Den will der Stegangler in Fundhafen haben.' : 'Ein Andenken. Tut nichts, glänzt aber.', () => stand0().dienstag === 1 ? 'Bring ihn hin. Er gibt dir seine Rute dafür.' : SP.beutel.angel_rute3 ? 'Zum Behalten. ' + kauft(id) : 'Heb einen auf. In Fundhafen sucht ihn jemand.', alt);
    else setz(id, 'Ein Andenken. Tut nichts, glänzt aber.', () => 'Zum Behalten. ' + kauft(id) + ' Im Fangbuch bleibt es.', alt);
  }

  // Grabung
  setz('graben_hammer', 'Zum Ausgraben. Schafft viel, macht große Risse.', 'An Wänden, die im Tieflicht glimmen.', 'Alles sieht für ihn aus wie ein Nagel. Auch die Wand.');
  setz('graben_pinsel', 'Zum Ausgraben. Schafft wenig, macht kaum Risse.', 'An Wänden, die im Tieflicht glimmen.', 'Kitzelt den Staub fort. Die Wand merkt fast nichts davon.');
  setz('graben_buch', 'Zeigt deine Funde und wo es heute glimmt.', 'Hier aufschlagen. Jeden Tag glimmen andere Wände.', 'Was unten ankam, steht hier drin. Es hatte Zeit.');
  setz('graben_rohr', 'Zeigt beim Anklopfen, was in der Wand steckt.', 'Wirkt beim Graben von allein. Klopfen macht keine Risse mehr.', 'Von Stollen. Er hat damit vierzig Jahre lang Nein gehört.');
  for (const id in ITEMS) if (id.startsWith('fund_')) setz(id, 'Ein Fund. Tut nichts, liegt aber gut in der Hand.', () => 'Zum Behalten. ' + kauft(id) + ' Im Grabbuch bleibt er.', ITEMS[id].text);
  for (const id in ITEMS) if (id.startsWith('stein_')) setz(id, () => 'Darin schläft: ' + (SP.gesehen[+id.slice(6)] ? WESEN[+id.slice(6)].name : '? ? ?') + '. Ein Lied weckt es.', 'Bring ihn zu Frau Quinte im Pilzgarten oder zum Klangstein.', ITEMS[id].text);

  // Schonung
  setz('sg_buch', 'Zeigt, wer in der Schonung lebt und was er gern frisst.', 'Hier aufschlagen oder am Pult im Torhaus.', 'Schlich hat vorn hineingeschrieben: „Pst.“');
  setz('sg_sohlen', 'Damit rennst du in der Schonung so leise wie im Gehen.', 'Du trägst sie schon. Sie wirken nur in der Schonung.', 'Man merkt sie daran, dass man sie nicht hört.');
  setz('sg_glas', 'Lässt bunte Falter fliegen. Nur zum Freuen.', 'Draußen öffnen, so oft du willst.', 'Heute ist es voller als gestern. Niemand war dran.');

  // Feuerrunde
  setz('feuerbuch', 'Zeigt, mit wem du die Feuerrunde gewonnen hast.', 'Hier aufschlagen oder am Ratsfeuer.', 'Riecht nach Rauch. Dabei macht das Feuer gar keinen.');
  setz('ratsglut', 'Heilt einmal am Tag das ganze Team.', 'Im Beutel benutzen, überall. Nur nicht in der Feuerrunde.', 'Ein Stück vom Ratsfeuer. Es knackt manchmal, wenn man lacht.');

  // Glut und Flut
  setz('gf_knopf', 'Ein Andenken. Tut nichts, sieht aber beide Seiten.', 'Aus allen Steinen im Farbentempel. Den gibt es nur zu zweit.', 'Vorn rot, hinten blau. Er hält sich für zwei Knöpfe.');
  setz('gf_prisma', 'Ein Andenken. Tut nichts, macht aber bunte Flecken.', 'Aus allen Steinen im Lichttempel. Den gibt es nur zu zweit.', 'Hält man es an die Nase, hat man sieben. Nasen.');
  setz('gf_docht', 'Ein Andenken. Tut nichts, brennt aber, auch nass.', 'Aus allen Steinen im Wurzeltempel. Den gibt es nur zu zweit.', 'Er zischt leise. Das ist kein Streit, das ist Gewohnheit.');

  // Unterblau
  setz('ub_kamm', 'Ein Andenken. Tut nichts, summt aber.', 'Aus der letzten der zwölf Summmuscheln in Unterblau.', 'Zwölf Zinken, zwölf Töne. Kämmen kann man sich damit auch.');

  const wert = (v) => typeof v === 'function' ? v() : v;
  const holen = (id) => { const t = T[id]; return t ? { wirkt: wert(t.wirkt), wo: wert(t.wo), witz: wert(t.witz), passt: t.passt ? t.passt() : null } : { wirkt: ITEMS[id].text, wo: '', witz: '', passt: null }; };
  // Wohin es gehört. Jedes Ding genau an eine Stelle, nur Ilvas Briefe (liegen im Tagebuch) nirgends
  const STEINE = Object.keys(ITEMS).filter(id => WESEN.some(w => w && w.evo && w.evo.item === id)), BUECHER = ['kochbuch', 'angel_buch', 'graben_buch', 'sg_buch', 'feuerbuch'];
  const fach = (id) => id === 'brief' ? '' : STEINE.includes(id) ? 'entwicklung' : BUECHER.includes(id) ? 'buch' : id.startsWith('stein_') ? 'schlaefer' : ['siegel', 'heilung', 'kueche'].includes(ITEMS[id].fach) ? ITEMS[id].fach : ITEMS[id].fach === 'zutaten' ? 'garten'
    : id.startsWith('fund_') || id.startsWith('gf_') || id === 'ub_kamm' || (id.startsWith('angel_') && !/^angel_(rute|schwimmer)/.test(id)) ? 'andenken' : 'werkzeug';
  const gruppe = (id) => { const it = ITEMS[id]; return it.fach !== 'zutaten' ? '' : it.beet === 'ernte' ? 'Beeren' : it.beet === 'saat' ? 'Saat' : 'Fische'; };
  const passtJetzt = (id) => STEINE.includes(id) ? SP.team.filter(k => fundPasst(id, k)).length : 0;
  return { holen, passtSatz, passtJetzt, fach, gruppe, verkauf: halb, STEINE, ids: Object.keys(T) };
})();

// ---------- Die Spalte im Beutel: Bild, Name, Preis, dann was es tut und wo. Bei Steinen die Kreaturen als Bild ----------
// ---------- Der Kasten unten im Laden, beim Kaufen und beim Verkaufen ----------
// ---------- Der erste Stein: einmal sagen, wozu er gut ist, sobald das Ereignis vorbei ist, das ihn gebracht hat ----------
{ const alt = gib; gib = function (id, n) { alt(id, n); if (!(n < 0) && !SP.flags.stein_satz && BESCHRIFTUNG.STEINE.includes(id)) SP.flags.stein_satz = 1; }; }      // 1: noch zu sagen, 2: gesagt
{ const alt = ereignis; ereignis = function (fn) { return alt(async () => { await fn(); if (SP && SP.flags.stein_satz === 1 && !K && !UI.length && modus === 'welt' && !(W && W.wechsel)) { SP.flags.stein_satz = 2; await sag('Ein Stein zum Entwickeln. Manche Kreaturen werden damit größer. Welche, steht im Beutel.'); } }); }; }
