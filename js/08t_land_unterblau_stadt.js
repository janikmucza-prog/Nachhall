'use strict';
// ===================================================================
// NACHHALL  -  Gemaltes Unterblau: Mittendrin. Entwurf der Stadt: werkstatt/haeuser/mittendrin im Zweig des Zeichen-Chats
//
// Die Stadt stellt js/08q_stadt.js wie immer auf (Häuser, Laternen, Stände, Gärten, Lichtpunkte, alles Bewegte). Hier bekommt jedes Ding der Reihe nach sein gemaltes Bild (HAEUSER, DINGE).
// Dazu kommen die Spuren der Bewohner (SPUREN): vor jedem Haus steht, was zu dem passt, der darin wohnt. Was im Weg steht, sperrt sein Feld (SPERREN).
// ===================================================================
{
const G = UBGEMALT, { neu } = LANDBILD, klemm = (v, a, b) => v < a ? a : v > b ? b : v, MITTE = [26.5 * 32, 18.4 * 32];

// Häuser in der Reihenfolge von KARTEN.ub_stadt.haeuser, ohne die Große Glocke
const HAEUSER = ['m_muschel_rosa', 'm_glocke', 'm_amphore_ton', 'm_helm_kupfer', 'm_boje', 'm_buddel_gruen', 'm_seeigel', 'm_schnecke_blau', 'm_schnecke_tuerkis', 'm_kajuete_tuerkis', 'm_rasthaus', 'm_helm_patina', 'm_glockenhalle', 'm_boot', 'm_muschel_senf', 'm_schnecke_gross', 'm_buddel_blau', 'm_amphore_tuerkis', 'm_kajuete_rot', 'm_kramladen', 'm_truhe'];
// Dinge in der Reihenfolge, in der UBMAL.karte.ub_stadt.dinge sie hinstellt. null: bleibt, wie es ist. 'weg': fällt aus
const DINGE = [...Array(22).fill('u_laterne'), 'm_stand_a', 'm_stand_b', 'm_stand_c', 'brunnen', 'u_bank', 'u_wegweiser', 'm_s_post', 'm_s_post', 'm_s_denkmal', 'm_s_ware', 'm_s_faesser', 'weg', 'weg', 'weg', ...Array(9).fill('lichterkette')];
const LICHT = { u_laterne: [[13, 29, 13]], m_helm_patina: [[86, 90, 14]] };         // wo etwas abends leuchtet, sonst steht es im Verzeichnis
const SPUREN = [      // [Teil, Mitte x, Unterkante y] in Feldern
  ['kisten', 6.7, 8.32], ['haken', 10.7, 8.32], ['stuehle', 17.09, 8.37], ['putzzeug', 21.6, 8.32], ['briefkasten', 27.3, 8.32], ['giesskanne', 30.39, 8.32],
  ['schuhe', 38.0, 8.27], ['kuchen', 34.8, 8.32], ['kuebel', 41.5, 8.32], ['fernrohr', 2.6, 15.6], ['muetzen', 12.5, 16.35], ['topf', 17.77, 16.5],
  ['tafel', 14.9, 16.5], ['tisch', 20.2, 18.0], ['glocken', 23.9, 20.5], ['stiefel', 37.41, 17.37], ['spielzeug', 33.7, 17.52], ['kuebel', 39.6, 17.37],
  ['kuebel', 43.4, 17.37], ['seife', 9.8, 26.37], ['leiter', 11.6, 26.22], ['oel', 6.6, 26.32], ['ware', 18.3, 25.42], ['faesser', 33.5, 26.42],
  ['ware', 37.4, 26.42], ['stuhl', 18.9, 31.37], ['noten', 28.7, 32.37], ['topf', 31.9, 32.42], ['seil', 37.14, 32.37], ['fahrrad', 42.4, 29.7],
  ['wecker', 46.1, 29.6], ['waesche', 15.2, 11.4], ['waesche', 21.6, 3.5], ['waesche', 39.2, 25.0], ['beet', 7, 31.4], ['beet', 11.8, 34.3],
  ['giesskanne', 13.9, 33.6], ['beet2', 7.0, 34.6], ['faesser', 14.8, 34.6], ['beet2', 37.4, 11.5], ['giesskanne', 39.2, 11.7],
  ['netz', 36.0, 11.0], ['netz', 3.6, 23.4], ['spielzeug', 12.2, 27.6], ['beet2', 46.6, 21.6], ['beet', 44.6, 20.6],
  ['beet', 45.0, 32.4], ['boot', 43.6, 33.6], ['beet', 20.0, 34.4], ['kisten', 22.4, 34.6], ['netz', 31.4, 35.0],
];
const FLACH = new Set(['schuhe', 'stiefel', 'glocken', 'giesskanne', 'spielzeug', 'leiter']);      // darüber darf man laufen

const kette = () => stoff('ubg_kette', () => { const b = G.bild('m_kette'), [c, X] = neu(b.width, 322); for (let y = 322 - b.height; y > -b.height; y -= b.height - 10) X.drawImage(b, 0, y); return c; });
const glocke = () => stoff('ubg_glocke', () => { const b = G.bild('m_grosse_glocke'), w = 287, h = Math.round(b.height * w / b.width), [c, X] = neu(300, h); X.imageSmoothingEnabled = true; X.imageSmoothingQuality = 'high'; X.drawImage(b, 6, 0, w, h); c.licht = (b.licht || []).map(q => [6 + q[0] * w / b.width, q[1] * w / b.width, q[2]]); return c; });      // 300 breit: daran erkennt js/08q_stadt.js die Glocke, die sich hebt
const breit = (n, w, h) => stoff('ubg_breit' + n + w, () => { const [c, X] = neu(w, h); X.drawImage(G.bild(n), 0, 0, w, h); return c; });
// Ein neues Bild an die Stelle des alten: Mitte und Fuß bleiben. t kann wandern (die Glocke hebt sich im Atem)
function tausche(D, b) { const alt = D.b, dt = alt.height - b.height, t = Object.getOwnPropertyDescriptor(D, 't'); D.x += Math.round((alt.width - b.width) / 2); if (t.get) Object.defineProperty(D, 't', { enumerable: true, configurable: true, get: () => t.get() + dt, set() {} }); else D.t += dt; D.b = b; D.glut = (b.licht || []).map(q => [D.x + q[0], D.t + q[1], q[2]]); return D; }

function dinge(k, stell, L) {
  for (const n in LICHT) G.bild(n).licht = LICHT[n];
  const fest = []; let nr = 0;
  UBMAL.karte.ub_stadt.dinge(k, (b, x, y, o) => { const D = stell(b, x, y, o), n = DINGE[nr++]; if (!n) return D; if (n === 'weg') D.weg = true; const breite = D.b.width; tausche(D, n === 'lichterkette' ? breit(n, breite, 40) : n === 'weg' ? D.b : G.bild(n)); return D; }, fest);
  for (const D of L) if (D.b.width >= 124 && D.b.height === 40 && D.glut) D.glut = D.glut.filter((_, i) => i % 3 === 1).map(q => [q[0], q[1], 6]);      // Lichterketten: jedes dritte Licht scheint, sonst wird es ein einziger heller Balken
  fest.forEach((D, i) => { if (i < HAEUSER.length) tausche(D, G.bild(HAEUSER[i])); else tausche(D, i === HAEUSER.length ? kette() : glocke()); if (i < HAEUSER.length) { D.t += 3; D.glut.forEach(q => { q[1] += 3; }); } });
  L.push(...fest);
  for (const [n, x, y] of SPUREN) { const b = G.bild('m_s_' + n); L.push({ x: Math.round(x * 32 - b.width / 2), t: Math.round(y * 32 - b.height), y: Math.round(y * 32) - 2, b, extra: true, s: FLACH.has(n) ? undefined : [x * 32, y * 32 - 3, b.width * 0.44, 5] }); }
}

// ---------- Boden: warm um die Glocke, nach außen kühl. Seepflaster mit angewehtem Sand, in der Mitte ein runder Markt aus Steinringen ----------
function boden(m, k) {
  const w = k.w * 32, h = k.h * 32, X = m.x, im = X.getImageData(0, 0, w, h), d = im.data, PF = G.K.seepflaster, SA = G.K.sand, F = k.ubF, W0 = UBMAL.abstand(k, c => c === '=' || c === 'D', 2), A = UBMAL.korn(64, 1), B = UBMAL.korn(32, 2), C = UBMAL.korn(8, 3), D = UBMAL.korn(4, 4), PA = [128, 146, 196], PB = [206, 184, 150], QA = [118, 132, 180], QB = [204, 168, 120], [cx, cy] = MITTE;
  const wegAn = (x, y, p) => UBMAL.lies(W0, x, y) + B[p] * 14 + C[p] * 7;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
    const p = (y & 255) << 8 | x & 255, fern = Math.min(1, Math.max(0, (Math.hypot((x - cx) / 1.18, y - cy) - 300) / 620)) ** 1.1 * 0.42, fels = UBMAL.lies(F, x, y) + B[p] * 13 + C[p] * 4 > 0; let r = d[i], g = d[i + 1], b = d[i + 2];
    if (!fels) {
      const ab = Math.hypot((x - cx) / 1.18, y - cy), innen = klemm(1 - (ab - 250) / 330, 0, 1), px = (x - cx) / 1.16, py = y - cy, rad = Math.hypot(px, py), hell = (r / SA.mittel[0] + g / SA.mittel[1] + b / SA.mittel[2]) / 3, gras = ab > 330 && k.ubGras && k.ubGras(x, y) > -3; let e = ab < 330 ? 9 : wegAn(x, y, p);
      if (ab > 330 && A[((y * 2) & 255) << 8 | (x * 2 + 90) & 255] + B[p] * 0.5 > 0.3) e = -9;      // Sand ist über das Pflaster geweht
      if (gras) { /* bleibt */ } else if (e > 0 || ab < 330) { const q = (((y % PF.h) + PF.h) % PF.h * PF.w + x % PF.w) * 4, v = (e < 2 && ab >= 330 ? 0.86 : 1) * (0.55 + hell * 0.45); r = PF.d[q] / PF.mittel[0] * (QA[0] + (QB[0] - QA[0]) * innen) * v; g = PF.d[q + 1] / PF.mittel[1] * (QA[1] + (QB[1] - QA[1]) * innen) * v; b = PF.d[q + 2] / PF.mittel[2] * (QA[2] + (QB[2] - QA[2]) * innen) * v; }
      else { const v = e > -5 ? 0.9 : 1; r = r / SA.mittel[0] * (PA[0] + (PB[0] - PA[0]) * innen) * v; g = g / SA.mittel[1] * (PA[1] + (PB[1] - PA[1]) * innen) * v; b = b / SA.mittel[2] * (PA[2] + (PB[2] - PA[2]) * innen) * v; }
      if (rad < 330) { const ring = Math.floor(rad / 15), za = Math.max(6, Math.round(2 * Math.PI * (ring + 0.5) * 15 / 21)), u = (Math.atan2(py, px) / (2 * Math.PI) + 0.5) * za + (ring % 2) * 0.5, st = Math.floor(u) % za, ho = hashI(ring, st, 8), grenze = 262 + A[p] * 50;
      if (rad < grenze && (rad < grenze - 34 || ho > 0.35 || ring === 15)) {      // der Markt
        const a = Math.abs(u % 1 - 0.5) * 21, c = Math.abs(rad / 15 % 1 - 0.5) * 15, fuge = a > 9.2 || c > 6.2, licht = (0.55 + hell * 0.45) * (1 + D[p] * 0.1 + (py < 0 ? 1 : -1) * (rad / 15 % 1 - 0.5) * 0.12); if (fuge) { r = 150; g = 112; b = 84; } else if (ring === 15) { r = 196; g = 206; b = 226; } else { const v = 0.86 + 0.24 * ho; r = 222 * v; g = 176 * v * 0.985; b = 112 * v * 0.96; } r *= licht; g *= licht; b *= licht;
      } }
    }
    d[i] = r + (40 - r) * fern; d[i + 1] = g + (66 - g) * fern; d[i + 2] = b + (150 - b) * fern;
  }
  X.putImageData(im, 0, 0);
  const L = X.createRadialGradient(MITTE[0], 638, 30, MITTE[0], 638, 200); L.addColorStop(0, 'rgba(255,206,110,0.3)'); L.addColorStop(1, 'rgba(255,190,90,0)'); X.save(); X.globalCompositeOperation = 'lighter'; X.translate(0, 638 * 0.6); X.scale(1, 0.4); X.fillStyle = L; X.fillRect(MITTE[0] - 210, 430, 420, 420); X.restore();      // unter der Glocke ist es immer hell
}

// ---------- Was im Weg steht, sperrt. Nur auf Sand und Gras, nie auf der Straße, nie neben Türen, Leuten und Dingen zum Anfassen ----------
const SPERREN = [[6, 8], [41, 8], [36, 10], [37, 11], [12, 16], [14, 16], [17, 16], [44, 20], [45, 20], [46, 21], [38, 24], [6, 26], [9, 26], [6, 31], [7, 31], [18, 31], [42, 33], [43, 33], [10, 34], [11, 34], [12, 34], [19, 34], [20, 34], [22, 34]];
G.sperren = () => SPERREN;
G.nimm('ub_stadt', { boden: 'sand', wand: 'riffwand', wandton: [0.7, 0.62, 1.0], tief: [44, 62, 150], ruhe: 0.8, wegton: [1, 1, 1], gras: 'gruen', grasgrund: [62, 108, 104], familien: [['kor_faecher_lila', 'kor_orgel_lila', 'kor_kissen_lila', 'kor_geweih_lila'], ['kor_becher_tuerkis', 'kor_hirn_tuerkis', 'kor_tisch_tuerkis', 'kor_becher_blau', 'kor_finger_blau'], ['kor_tisch_rosa', 'kor_hirn_rosa', 'kor_geweih_rosa', 'kor_faecher_rosa']], tupfer: ['kor_geweih_orange'], dicht: 0.95, tang: 0.05, sicht: [[13, 32], [30, 9]], tangarten: ['tang2_g', 'tang3_g', 'tang2_m'] }, { dinge, boden });
}
