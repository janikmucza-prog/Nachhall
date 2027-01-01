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
//   r w      roter Stein für die Glut, blauer für die Flut      X V  Ziel der Glut, Ziel der Flut
// Ein Tor im Schlick ist ein Steg: Ist er unten, geht man im Schlick unter. Unter jemandem schließt nie ein Tor.
// Ob ein Raum zu zweit lösbar ist und allein nicht, rechnet tools/glutfluttest.js nach.
// ===================================================================
const GLUTFLUT = { TEMPEL: [
  { id: 'wurzel', name: 'Wurzeltempel', tuer: { karte: 'tempelhain', felder: [[17, 4], [18, 4]] }, vor: { karte: 'tempelhain', x: 17, y: 5 }, andenken: 'gf_docht', raeume: [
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
] };
{
  const SAND = 16, LANG = 60, HEBEL = { H: [0, 0], I: [0, 1], J: [1, 0], K: [1, 1], L: [2, 0], M: [2, 1] };      // Tor: [Hebel, Stellung, in der es offen ist]
  GLUTFLUT.SAND = SAND; GLUTFLUT.LANG = LANG;        // In SAND Schritten muss es zu zweit gehen. Das Spiel lässt mehr Zeit (js/08y_glutflut.js), aber nie LANG Schritte: Damit darf es allein nicht gehen
  GLUTFLUT.RAEUME = Object.fromEntries(GLUTFLUT.TEMPEL.flatMap((T, n) => T.raeume.map((r, i) => [r.id, Object.assign(r, { tempel: n, nr: i })])));

  // Aus dem Plan wird eine Liste: was liegt wo
  GLUTFLUT.lies = (r) => {
    if (r.L) return r.L; const L = r.L = { b: r.plan[0].length, h: r.plan.length, becken: {}, platten: [], tore: {}, hebel: [], steine: [], start: {}, ziel: {}, matte: null };
    r.plan.forEach((z, y) => [...z].forEach((c, x) => {
      const p = x + ',' + y; if ('^~%'.includes(c)) L.becken[p] = c; else if (/[a-eyz]/.test(c)) L.platten.push({ x, y, art: c }); else if (/[A-EYZH-M]/.test(c)) L.tore[p] = { x, y, art: c, steg: '%' === z[x - 1] || '%' === z[x + 1] }; else if (/[123]/.test(c)) L.hebel[c - 1] = { x, y };
      else if (c === 'r' || c === 'w') L.steine.push({ x, y, glut: c === 'r' }); else if (c === 's') L.start.glut = [x, y]; else if (c === 't') L.start.flut = [x, y]; else if (c === 'X') L.ziel.glut = [x, y]; else if (c === 'V') L.ziel.flut = [x, y]; else if (c === 'm') L.matte = [x, y];
    })); return L;
  };
  // Ist dieses Tor offen? wo: Felder, auf denen gerade jemand steht ('x,y'), hebel: Bits, sand(art): läuft der Sand noch?
  GLUTFLUT.offen = (L, tor, wo, hebel, sand) => {
    if (wo.includes(tor.x + ',' + tor.y)) return true; const H = HEBEL[tor.art]; if (H) return (hebel >> H[0] & 1) === H[1];
    const a = tor.art.toLowerCase(); return L.platten.some(p => p.art === a && wo.includes(p.x + ',' + p.y)) || ('yz'.includes(a) && sand(a));
  };
  // Trägt dieses Feld diese Laterne? true, false (Wand) oder 'falsch' (zurück an den Anfang)
  GLUTFLUT.traegt = (r, x, y, glut, offen) => {
    const L = GLUTFLUT.lies(r), c = (r.plan[y] || '')[x]; if (c === undefined || '|o123'.includes(c)) return false; const t = L.tore[x + ',' + y]; if (t && !offen(t)) return t.steg ? 'falsch' : false;
    return c === '%' || c === (glut ? '~' : '^') ? 'falsch' : true;
  };
  // Die Karte dazu: für alles andere im Spiel ist es ein Tempelraum mit Boden
  if (typeof KARTEN !== 'undefined') for (const r of Object.values(GLUTFLUT.RAEUME)) {
    const L = GLUTFLUT.lies(r), { karte, x, y } = GLUTFLUT.TEMPEL[r.tempel].vor; KARTEN[r.id] = { id: r.id, titel: r.titel, innen: true, glutflut: r.id, keinFlug: true, musik: 'halle', z: r.plan.map(z => [...z.replace(/[^|om]/g, '_').replace(/o/g, 'c')]), w: L.b, h: L.h, tore: [[...L.matte, karte, x, y]], figuren: [], items: [] };
  }
}
if (typeof module !== 'undefined') module.exports = GLUTFLUT;
