'use strict';
// ===================================================================
// NACHHALL  -  Glut und Flut: die Tempel für zwei. Hier stehen nur die Räume und was ihre Zeichen bedeuten, ohne Bild und ohne Netz
// Einer trägt die Glutlaterne, der andere die Flutlaterne. Spielregeln: js/08y_glutflut.js   Bild: js/08y_glutflut_bild.js   Anleitung: docs/glutflut.md
//
// Zeichen im Plan
//   | Mauer    _ Boden    o Säule    m Matte hinaus    s Platz der Glut am Anfang    t Platz der Flut
//   ^ Feuer, nur für die Glut      ~ Wasser, nur für die Flut      % Schlick, für keinen. Wer falsch tritt, steht wieder am Anfang
//   a bis e  Platte: solange jemand darauf steht, ist das Tor mit dem großen Buchstaben offen (A bis E)
//   y z      Sandplatte: das Tor (Y Z) bleibt noch eine Weile offen, nachdem man sie verlassen hat
//   1 2 3    Hebel. 1: H ist am Anfang offen, I danach.   2: J, dann K.   3: L, dann M
//   > < u v  Lampe mit Strahl nach rechts, links, oben, unten      # Dunkel: trägt nur, wo der Strahl hinfällt, sonst läuft man im Kreis bis zum Anfang
//   / \      Drehspiegel, so steht er am Anfang. Zählt als Hebel      { }  fester Spiegel, { steht wie / und } wie \      = Fenster: für Licht, nicht für Leute
//   p q      Auge: solange Licht darauf fällt, ist das Tor P oder Q offen. Durch ein Augentor fällt nie Licht, durch jedes andere nur, wenn es offen ist
//   g f      Farbplatten: rote nur für die Glut, blaue nur für die Flut. Ein Tritt auf Rot macht alle blauen Tore F auf und alle roten G zu, ein Tritt auf Blau umgekehrt. Das bleibt bis zum nächsten Tritt
//   r w      roter Stein für die Glut, blauer für die Flut      X V  Ziel der Glut, Ziel der Flut
// Ein Tor im Schlick ist ein Steg: Ist er unten, geht man im Schlick unter. Unter jemandem schließt nie ein Tor.
// Ob ein Raum zu zweit lösbar ist und allein nicht, rechnet tools/glutfluttest.js nach.
// ===================================================================
const GLUTFLUT = { TEMPEL: [
  { id: 'wurzel', name: 'Wurzeltempel', tuer: { karte: 'tempelhain', felder: [[17, 4], [18, 4]] }, vor: { karte: 'tempelhain', x: 17, y: 5 }, andenken: 'gf_docht',
    schatz: 'Sie schmelzen zusammen, zischen kurz und sind dann ein Docht, der auch unter Wasser brennt.', ende: 'Hinter der letzten Tür ist wieder der Wald. Ihr hängt die Laternen zurück. Mit der anderen in der Hand sieht hier alles anders aus.', raeume: [
    { id: 'gf_wurzel1', titel: 'Zwei Ufer', satz: 'Zwei Türen, zwei Laternen, kein Streit. Der Tempel wirkt überrascht.', plan: [
      '|||||||||||||||||||',
      '|_X_____|||_____V_|',
      '|____r__|||__w__a_|',
      '||||A|||||||||B||||',
      '|_______|||_______|',
      '|_b___r_|||_w_____|',
      '|^^^^^^^|||~~~~~~~|',
      '|^^^^^^^|||~~~~~~~|',
      '|_______|||_______|',
      '|_o__~_______^__o_|',
      '|____~__s_t__^____|',
      '|||||||||m|||||||||',
      '|||||||||||||||||||'] },
    { id: 'gf_wurzel2', titel: 'Hin und her', satz: 'Irgendwo in der Wand knackt eine Wurzel. Es klingt wie Applaus.', plan: [
      '|||||||||||||||||||',
      '|_V_____|||_____X_|',
      '|___w_e_|||___r___|',
      '||||D|||||||||E||||',
      '|_______|||_______|',
      '|_____w_|||_r___d_|',
      '|~~~~~~~||||^^^^^^|',
      '|~~~~~~~|r||^^^^^^|',
      '|_______|C|_______|',
      '|_c_____________o_|',
      '|________b________|',
      '||||A|||||||||B||||',
      '|_______|||_______|',
      '|_r_____|||_____a_|',
      '|^^^^^^^|||~~~~~~~|',
      '|_______|||_______|',
      '|_o_____s_t_____o_|',
      '|||||||||m|||||||||',
      '|||||||||||||||||||'] },
    { id: 'gf_wurzel3', titel: 'Drei Hebel', satz: 'Nach dir. Nein, nach dir. So geht das hier seit tausend Jahren.', plan: [
      '|||||||||||||||||||',
      '|_X_____|||_____V_|',
      '|_______|||__w____|',
      '|%%%L%%%|||%%%M%%%|',
      '|%%%L%%%|||%%%M%%%|',
      '|_3___r_|||_______|',
      '||||K|||||||||I||||',
      '|_______|||_______|',
      '|^^^^___|||___~~~~|',
      '|_r_^___|||_2_~_w_|',
      '|||||J|||||||H|||||',
      '|_______|||_______|',
      '|_1_____________o_|',
      '|_______s_t_______|',
      '|||||||||m|||||||||',
      '|||||||||||||||||||'] },
    { id: 'gf_wurzel4', titel: 'Der Sand läuft', satz: 'Der Sand ist durchgelaufen. Ihr auch.', plan: [
      '|||||||||||||||||||',
      '|_X_____|||_____V_|',
      '|____r__|||__w____|',
      '||Z|||||||||||||Z||',
      '|^^^___________~~~|',
      '|^^^_____o_____~~~|',
      '|____b___z________|',
      '||||||Y|||||B||||||',
      '|_______|||_______|',
      '|%%%%A%%|||~~~~~~~|',
      '|_______|||_______|',
      '|_y___r_|||_w___a_|',
      '||||___________||||',
      '|o______s_t______o|',
      '|||||||||m|||||||||',
      '|||||||||||||||||||'] },
  ] },
  { id: 'licht', name: 'Lichttempel', tuer: { karte: 'spiegelhof', felder: [[10, 1], [11, 1]] }, vor: { karte: 'spiegelhof', x: 10, y: 2 }, andenken: 'gf_prisma',
    schatz: 'Sie rutschen ineinander, klirren einmal und sind dann ein Glas, in dem das Licht nicht mehr stillsitzt.', ende: 'Draußen ist es so hell, dass ihr beide niest. Die Laternen hängen wieder am Haken. Mit der anderen in der Hand sieht hier alles anders aus.', raeume: [
    { id: 'gf_licht1', titel: 'Halt mal das Licht', satz: 'Die Lampe ist älter als der Berg. Gerade hat sie sich zum ersten Mal nützlich gefühlt.', plan: [
      '|||||||||||||||||||',
      '|_X_____|||_____V_|',
      '|____r__|||__w____|',
      '|#######|||#######|',
      '|#######|||#######|',
      '|#######|||#######|',
      '|_______|||_______|',
      '|_____r_|||_w_____|',
      '|___}___===__/____|',
      '|_\\_____===___{___|',
      '|_u_____|||__u____|',
      '|^^^^^^^|||~~~~~~~|',
      '|_o_____s_t_____o_|',
      '|||||||||m|||||||||',
      '|||||||||||||||||||'] },
    { id: 'gf_licht2', titel: 'Das Auge', satz: 'Das Auge blinzelt. Es hat so lange niemanden mehr gesehen, dass es kurz feucht wird.', plan: [
      '|||||||||||||||||||',
      '|_X_____|||w_a__V_|',
      '|____r__|||#######|',
      '||||A||||||#######|',
      '|_______|||#######|',
      '|_____r_|||_______|',
      '|_\\_____===___{___|',
      '|_u_____|||_______|',
      '||||P||||||||~~~|||',
      '|_______|||||~~~|||',
      '|#######|||||~~~|||',
      '|#######|||_______|',
      '|#######|||_w___o_|',
      '|_______|||_______|',
      '|___}___===__/____p',
      '|_______|||__u____|',
      '|^^^^^^^|||~~~~~~~|',
      '|_o_____s_t_____o_|',
      '|||||||||m|||||||||',
      '|||||||||||||||||||'] },
    { id: 'gf_licht3', titel: 'Ein Strahl für zwei', satz: 'Einer hält das Licht, einer geht darin. Danach weiß keiner mehr, wer wer war.', plan: [
      '|||||||||q|||||||||',
      '|_X___|_____|___V_|',
      '|___b_P_____B_____|',
      '|_r___|_____|__w__|',
      '|||||||#####|||||||',
      '|||||||#####|||||||',
      '|||||||#####|||||||',
      '|||||||_____|||||||',
      '|||||||>_\\__Q_____|',
      '|||||||_a___|_____|',
      '|||||||||A|||_____|',
      '|_____|#####|__w__|',
      '|__r__|#####|_____|',
      '|_____|#####|__a__|',
      '|_____|_____|_____|',
      '|^^^^^|__p__|~~~~~|',
      '|_o_____________o_|',
      '|_______s_t_______|',
      '|||||||||m|||||||||',
      '|||||||||||||||||||'] },
    { id: 'gf_licht4', titel: 'Der lange Strahl', satz: 'Ein Strahl, fünfmal um die Ecke. Unten flackert die Lampe. Sie ist stolz und außer Atem.', plan: [
      '|||||||||||||||||||',
      '|_X_____|||_____V_|',
      '|____{__===__/____p',
      '|_____r_|||____w__|',
      '|#######|||#######|',
      '|#######|||#######|',
      '|#######|||#######|',
      '|_______|||_______|',
      '|__\\____===__\\____|',
      '|_r__p__|||_w_____|',
      '|#######|||#####|_|',
      '|#######|||#####|P|',
      '|#######|||#####|_|',
      '|_______|||_______|',
      '|__}____===__/____|',
      '|_______|||__u____|',
      '|^^^^^^^|||~~~~~~~|',
      '|_o_____s_t_____o_|',
      '|||||||||m|||||||||',
      '|||||||||||||||||||'] },
  ] },
  { id: 'farbe', name: 'Farbentempel', tuer: { karte: 'mohnfelder', felder: [[19, 3], [20, 3]] }, vor: { karte: 'mohnfelder', x: 19, y: 4 }, andenken: 'gf_knopf',
    schatz: 'Sie klacken aneinander, streiten kurz um die Vorderseite und sind dann ein Knopf mit zwei davon.', ende: 'Draußen sind alle Farben wieder durcheinander. Ihr hängt die Laternen zurück. Mit der anderen in der Hand sieht hier alles anders aus.', raeume: [
    { id: 'gf_farbe1', titel: 'Nach dir', satz: 'So viel Höflichkeit hat dieser Gang seit hundert Jahren nicht gesehen.', plan: [
      '|||||||||||||||||||',
      '|_X_____|||_____V_|',
      '|____r__|||__w____|',
      '|||G|||||||||||f|||',
      '|_______|||_______|',
      '|||g|||||||||||F|||',
      '|____r__|||__w____|',
      '|||G|||||||||||f|||',
      '|_______|||_______|',
      '|||g|||||||||||F|||',
      '|_o_____________o_|',
      '|_______s_t_______|',
      '|||||||||m|||||||||',
      '|||||||||||||||||||'] },
    { id: 'gf_farbe2', titel: 'Über Kreuz', satz: 'Irgendwo fällt ein letztes Tor zu. Ihr steht beide auf der richtigen Seite. Es ärgert sich.', plan: [
      '|||||||||||||||||||',
      '|_X__r|__f__|w__V_|',
      '|_____|_____|_____|',
      '|||F|||||F|||||G|||',
      '|__g__|_____|__f__|',
      '|||G|||_____|||F|||',
      '|_________________|',
      '|________g________|',
      '|||G|||_____|||F|||',
      '|_r___|_____|___w_|',
      '|||||||_____|||||||',
      '|_o_____s_t_____o_|',
      '|||||||||m|||||||||',
      '|||||||||||||||||||'] },
    { id: 'gf_farbe3', titel: 'Einer bleibt zurück', satz: 'Keiner bleibt zurück. Der Titel über der Tür schämt sich und blättert ab.', plan: [
      '|||||||||||||||||||',
      '|_X___r|||||w___V_|',
      '|______|||||______|',
      '|||F|||||||||||G|||',
      '|_________________|',
      '|__a____________f_|',
      '|||||||||F|||||||||',
      '|_________________|',
      '|____________w____|',
      '|%%%A%%%|_________|',
      '|___g___|_________|',
      '|_r_____|_________|',
      '|||||||||||||G|||||',
      '|_________________|',
      '|_g_____________f_|',
      '|_o_____s_t_____o_|',
      '|||||||||m|||||||||',
      '|||||||||||||||||||'] },
  ] },
] };
{
  const SAND = 16, LANG = 60, LAMPE = { '>': [1, 0], '<': [-1, 0], u: [0, -1], v: [0, 1] }, FEST = { '{': '/', '}': '\\' }, DREH = { '/': '\\', '\\': '/' }, AUS = { hell: new Set(), augen: new Set(), strecke: [] }, HEBEL = { H: [0, 0], I: [0, 1], J: [1, 0], K: [1, 1], L: [2, 0], M: [2, 1] };      // Tor: [Hebel, Stellung, in der es offen ist]
  GLUTFLUT.SAND = SAND; GLUTFLUT.LANG = LANG;        // In SAND Schritten muss es zu zweit gehen. Das Spiel lässt mehr Zeit (js/08y_glutflut.js), aber nie LANG Schritte: Damit darf es allein nicht gehen
  GLUTFLUT.RAEUME = Object.fromEntries(GLUTFLUT.TEMPEL.flatMap((T, n) => T.raeume.map((r, i) => [r.id, Object.assign(r, { tempel: n, nr: i })])));

  // Aus dem Plan wird eine Liste: was liegt wo
  GLUTFLUT.lies = (r) => {
    if (r.L) return r.L; const L = r.L = { raum: r, b: r.plan[0].length, h: r.plan.length, becken: {}, platten: [], tore: {}, hebel: [], lampen: [], spiegel: {}, augen: {}, licht: {}, steine: [], start: {}, ziel: {}, matte: null };
    r.plan.forEach((z, y) => [...z].forEach((c, x) => {
      const p = x + ',' + y; if ('^~%'.includes(c)) L.becken[p] = c; else if (LAMPE[c]) L.lampen.push({ x, y, art: c }); else if (FEST[c] || DREH[c]) L.spiegel[p] = { x, y, lage: FEST[c] || c, fest: !!FEST[c] }; else if (c === 'p' || c === 'q') L.augen[p] = { x, y, art: c }; else if (/[a-gyz]/.test(c)) L.platten.push({ x, y, art: c }); else if (/[A-GYZH-MPQ]/.test(c)) L.tore[p] = { x, y, art: c, steg: '%' === z[x - 1] || '%' === z[x + 1] }; else if (/[123]/.test(c)) L.hebel[c - 1] = { x, y };
      else if (c === 'r' || c === 'w') L.steine.push({ x, y, glut: c === 'r' }); else if (c === 's') L.start.glut = [x, y]; else if (c === 't') L.start.flut = [x, y]; else if (c === 'X') L.ziel.glut = [x, y]; else if (c === 'V') L.ziel.flut = [x, y]; else if (c === 'm') L.matte = [x, y];
    })); for (const p in L.spiegel) { const s = L.spiegel[p]; if (!s.fest) { s.hebel = L.hebel.length; L.hebel.push(s); } } return L;
  };
  // Wie der Spiegel gerade steht
  GLUTFLUT.lage = (s, hebel) => s.fest || !(hebel >> s.hebel & 1) ? s.lage : DREH[s.lage];
  // Wohin das Licht gerade fällt: hell (Felder 'x,y'), augen (Felder der getroffenen Augen), strecke ([x, y, Richtung herein, Richtung hinaus] für das Bild)
  GLUTFLUT.licht = (r, wo, hebel, sand) => {
    const L = GLUTFLUT.lies(r); if (!L.lampen.length) return AUS; const auf = Object.values(L.tore).filter(t => !AUGENTOR(t) && GLUTFLUT.offen(L, t, wo, hebel, sand)).map(t => t.x + ',' + t.y), key = hebel + ' ' + auf.join(' '); if (L.licht[key]) return L.licht[key];
    const E = L.licht[key] = { hell: new Set(), augen: new Set(), strecke: [] }, war = new Set();
    for (const l of L.lampen) { let { x, y } = l, [a, b] = LAMPE[l.art]; for (;;) {
      x += a; y += b; const p = x + ',' + y, c = (r.plan[y] || '')[x], t = L.tore[p], s = L.spiegel[p], e = [a, b]; if (L.augen[p]) { E.augen.add(p); E.strecke.push([x, y, e, null]); break; } if (c === undefined || '|o123'.includes(c) || LAMPE[c] || (t && !auf.includes(p)) || war.has(p + e)) break; war.add(p + e);
      if (s) [a, b] = GLUTFLUT.lage(s, hebel) === '/' ? [-b, -a] : [b, a]; else E.hell.add(p); E.strecke.push([x, y, e, [a, b]]); } }
    return E;
  };
  const AUGENTOR = (t) => t.art === 'P' || t.art === 'Q';
  // Die Farbe steht in den zwei Bits über den Hebeln: 1 blaue Tore offen, 2 rote offen, 0 noch keine getreten
  GLUTFLUT.farbe = (L, hebel) => hebel >> L.hebel.length & 3;
  // Was ein Tritt auf dieses Feld ändert: 1, 2 oder 0 (nichts)
  GLUTFLUT.tritt = (L, p, glut) => L.platten.some(q => q.art === (glut ? 'g' : 'f') && q.x + ',' + q.y === p) ? glut ? 1 : 2 : 0;
  // Ist dieses Tor offen? wo: die Felder, auf denen Glut und Flut stehen ('x,y'), hebel: Bits, sand(art): läuft der Sand noch?
  GLUTFLUT.offen = (L, tor, wo, hebel, sand) => {
    if (wo.includes(tor.x + ',' + tor.y)) return true; if (tor.art === 'F' || tor.art === 'G') return GLUTFLUT.farbe(L, hebel) === (tor.art === 'F' ? 1 : 2); if (AUGENTOR(tor)) { const a = tor.art.toLowerCase(); return [...GLUTFLUT.licht(L.raum, wo, hebel, sand).augen].some(p => L.augen[p].art === a); } const H = HEBEL[tor.art]; if (H) return (hebel >> H[0] & 1) === H[1];
    const a = tor.art.toLowerCase(); return L.platten.some(p => p.art === a && wo.includes(p.x + ',' + p.y)) || ('yz'.includes(a) && sand(a));
  };
  // hell(p): fällt auf das Feld 'x,y' gerade Licht? Nur für Räume mit Dunkel
  // Trägt dieses Feld diese Laterne? true, false (Wand) oder 'falsch' (zurück an den Anfang)
  GLUTFLUT.traegt = (r, x, y, glut, offen, hell) => {
    const L = GLUTFLUT.lies(r), c = (r.plan[y] || '')[x]; if (c === undefined || '|o123='.includes(c) || LAMPE[c] || L.spiegel[x + ',' + y] || L.augen[x + ',' + y]) return false; const t = L.tore[x + ',' + y]; if (t && !offen(t)) return t.steg ? 'falsch' : false;
    if (c === '#') return hell(x + ',' + y) ? true : 'falsch'; return c === '%' || c === (glut ? '~' : '^') ? 'falsch' : true;
  };
  // Die Karte dazu: für alles andere im Spiel ist es ein Tempelraum mit Boden
  if (typeof KARTEN !== 'undefined') for (const r of Object.values(GLUTFLUT.RAEUME)) {
    const L = GLUTFLUT.lies(r), { karte, x, y } = GLUTFLUT.TEMPEL[r.tempel].vor; KARTEN[r.id] = { id: r.id, titel: r.titel, innen: true, glutflut: r.id, keinFlug: true, musik: 'halle', z: r.plan.map(z => [...z.replace(/=/g, '|').replace(/[^|om]/g, '_').replace(/o/g, 'c')]), w: L.b, h: L.h, tore: [[...L.matte, karte, x, y]], figuren: [], items: [] };
  }
}
if (typeof module !== 'undefined') module.exports = GLUTFLUT;
