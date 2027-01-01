'use strict';
// ===================================================================
// NACHHALL  -  Ausgraben im Tieflicht
// Was oben vergessen wird, sinkt. Im Tieflicht kommt es unten an und wird Stein.
// Stollen im Pilzgarten gibt Hammer, Pinsel und Grabbuch. 28 weiche Wände, jeden Spieltag glimmen acht. Davor stellen, A.
// Alles hängt sich von außen an: ansprechen, betreten, Beutel, Chronik, Leute. Stand: SP.graben
// ===================================================================
{
  // ---------- Wo gegraben wird: Wandfelder, vor denen man von unten steht. Vier je Höhle ----------
  const STELLEN = {
    tropfstein: [[14, 2], [17, 7], [21, 10], [10, 12]], pilzgarten: [[5, 3], [28, 3], [30, 11], [8, 2]], kristallhalle: [[10, 2], [22, 6], [22, 17], [5, 18]], echogrotte: [[11, 2], [24, 6], [9, 14], [24, 22]],
    unterfluss: [[20, 2], [24, 3], [5, 23], [22, 23]], schwarzersee: [[4, 2], [13, 3], [18, 2], [9, 3]], stille: [[13, 3], [5, 6], [22, 5], [4, 14]],
  };
  const HOEHLEN = Object.keys(STELLEN), ECKE = 'pilzgarten:1';      // hinter dem Laden: dort stellt Stollen seit vierzig Jahren sein Butterbrot ab

  // ---------- Was in der Wand liegt. form: belegte Felder, preis: beim Krämer gibt es die Hälfte ----------
  const DINGE = {
    schnoerkel: { name: 'Schnörkel', form: ['##', '##'], preis: 20, text: 'Eine Schnecke, die beim Nachdenken eingeschlafen ist.' },
    farnblatt: { name: 'Farnblatt', form: ['#', '#', '#'], preis: 20, text: 'Gepresst seit immer. Das Buch drumherum ist weg.' },
    zweitsocke: { name: 'Zweitsocke', form: ['#.', '##'], preis: 20, text: 'Die zweite. Sie war die ganze Zeit hier unten.' },
    schluessel: { name: 'Schlüssel', form: ['###'], preis: 30, text: 'Er passt bestimmt. Das Schloss dazu hat auch jemand vergessen.' },
    ohrwurm: { name: 'Ohrwurm', form: ['##.', '.##'], preis: 30, text: 'Versteinert mitten im Refrain. Bitte nicht anstupsen.' },
    ausrede: { name: 'Ausrede', form: ['##', '##'], preis: 30, text: 'Gut abgelagert. Inzwischen klingt sie beinahe wahr.' },
    milchzahn: { name: 'Milchzahn', form: ['#'], preis: 10, text: 'Der Zahnfee heruntergefallen. Sie hat bis heute nichts gesagt.' },
    merkzettel: { name: 'Merkzettel', form: ['##'], preis: 10, text: '„Nicht vergessen:“ steht darauf. Dann kommt nur noch Stein.' },
    fussspur: { name: 'Fußspur', form: ['#', '#'], preis: 20, text: 'Barfuß und winzig. Sie führt in die Wand, aber nicht heraus.' },
    schneekugel: { name: 'Schneekugel', form: ['##', '##'], preis: 40, text: 'Drinnen schneit es noch. Keiner hat Bescheid gesagt.' },
    spieluhr: { name: 'Spieluhr', form: ['###', '##.'], preis: 70, selten: 1, text: 'Vier Töne gehen noch. Den fünften musst du selber summen.' },
    druse: { name: 'Druse', form: ['##', '##'], preis: 80, selten: 1, text: 'Außen Kartoffel, innen Sternenhimmel.' },
  };
  const DING_IDS = Object.keys(DINGE), ERINNERN = ['glutkern', 'flutperle', 'lichtsplitter', 'frostkristall'];
  // Fünf, die im Stein schlafen. lied: ihre Folge, 0 bis 3 von tief nach hoch
  const SCHLAEFER = {
    Farnwedel: { stein: 'Farnstein', kurz: 'Langer Hals, Ringelschwanz. Riecht nach Farn und schläft.', lv: [27, 29], lied: [0, 2, 1, 3, 2], ton: ['#4c4a34', '#6e6c48', '#96925e', '#c0b87c', '#e2daa2', '#fbf6d4'], text: 'Langer Hals, hinten geringelt. Der Stein riecht nach Farn.', wach: 'Es hebt den Hals, sieht sich um und sucht die Bäume. Dann sieht es dich. Auch gut.' },
    Urschwing: { stein: 'Flugstein', kurz: 'Zwei Flügel, fein gefaltet. Schläft reisefertig.', lv: [30, 32], lied: [3, 1, 3, 0, 2], ton: ['#43465e', '#626682', '#888ca4', '#b0b2c0', '#d6d6da', '#f8f6f0'], text: 'Zwei Flügel, ordentlich gefaltet. Reisefertig seit einer Ewigkeit.', wach: 'Es klappt die Flügel auf. Aus dem linken fällt ein Kiesel. Den hatte es noch aufgehoben.' },
    Eizahn: { stein: 'Zahnstein', kurz: 'Hart, alt, schlecht wegzuputzen. Schläft fest.', lv: [26, 28], lied: [2, 2, 3, 1, 0], ton: ['#4c3c5c', '#705a7c', '#9a809c', '#c4a8ba', '#e6ccd2', '#fff2ec'], text: 'Hart, alt und schlecht wegzuputzen. Auf dem Kopf sitzt noch ein Stück vom Ei.', wach: 'Es niest. Danach hat der Boden ein kleines Loch, und es tut, als wäre das vorher schon da gewesen.' },
    Knack: { stein: 'Beißstein', kurz: 'Kurze Arme, großes Gähnen. Schläft. Zum Glück.', lv: [26, 28], lied: [1, 0, 0, 3, 1], ton: ['#5a3a30', '#845644', '#ae7c5c', '#d2a67c', '#eecea0', '#fff2d0'], text: 'Ganz kurze Arme, ganz großes Gähnen. Zum Glück erst mal aus Stein.', wach: 'Es macht zuerst den Mund zu. Man hört, wie lange der offen war.' },
    Krüglein: { stein: 'Krugstein', kurz: 'Eine alte Vase, dachte man. Sie schnarcht.', lv: [30, 32], lied: [0, 1, 2, 1, 3], ton: ['#4a3a40', '#70565a', '#98787a', '#c09c94', '#e0c4b2', '#fdeed8'], text: 'Eine alte Vase, dachte man. Dann hat sie geschnarcht.', wach: 'Es schüttelt sich. Drinnen klappert es. Es wirkt erleichtert.' },
  };
  const ARTEN = Object.keys(SCHLAEFER), steinId = (a) => 'stein_' + wesenNr(a);
  // Die Tafel: sechs mal drei Felder, in sechs Stücke zerbrochen
  const TAFEL = [['##', '#.'], ['.#', '##'], ['###'], ['.#', '##'], ['##', '#.'], ['###']], TAFEL_ORT = [[0, 0], [0, 1], [2, 0], [4, 0], [2, 1], [3, 2]];

  Object.assign(ITEMS, {
    graben_hammer: { name: 'Hammer', fach: 'besonderes', preis: 0, text: 'Schafft viel auf einmal. Das findet die Wand auch.' },
    graben_pinsel: { name: 'Pinsel', fach: 'besonderes', preis: 0, text: 'Kitzelt den Staub fort. Die Wand merkt fast nichts davon.' },
    graben_buch: { name: 'Grabbuch', fach: 'besonderes', preis: 0, text: 'Was unten ankam, steht hier drin. Hinten auch, wo es heute glimmt.' },
    graben_rohr: { name: 'Lauschrohr', fach: 'besonderes', preis: 0, text: 'Von Stollen. Klopfen zeigt jetzt Umrisse und kostet nichts.' },
  });
  for (const id of DING_IDS) ITEMS['fund_' + id] = { name: DINGE[id].name, fach: 'besonderes', preis: DINGE[id].preis, text: DINGE[id].text };
  for (const a of ARTEN) ITEMS[steinId(a)] = { name: SCHLAEFER[a].stein, fach: 'besonderes', preis: 0, text: SCHLAEFER[a].kurz };

  // ---------- Stand. Fehlt etwas, gilt die Vorgabe: alte Spielstände brauchen keine Umwandlung ----------
  function stand() { const g = SP.graben || (SP.graben = {}); for (const n of ['t', 'f', 's', 'w', 'auf']) if (!g[n]) g[n] = {}; g.n = g.n || 0; g.tafel = g.tafel || 0; g.seit = g.seit || 0; g.seitArt = g.seitArt || 0; g.seitTafel = g.seitTafel || 0; g.freund = g.freund || 0; return g; }
  const hatZeug = () => !!(SP && SP.beutel && SP.beutel.graben_hammer), tagNr = () => Math.floor((SP.zeit || 0) / 2400), stuecke = (b) => [0, 1, 2, 3, 4, 5].filter(i => b >> i & 1).length;
  const tafelGanz = () => stand().tafel === 63, buchVoll = () => { const g = stand(); return DING_IDS.every(i => g.f[i]) && ARTEN.every(a => g.w[a]) && g.freund > 3; };
  // Jeden Spieltag eine Wand je Höhle, im Pilzgarten zwei. Von Tag zu Tag immer eine andere
  function heute(tag) { const t = tag === undefined ? tagNr() : tag, L = []; HOEHLEN.forEach((o, i) => { const n = (Math.floor(hashI(i, 7, 91) * 4) + t * (i % 2 ? 3 : 1)) % 4; L.push(o + ':' + n); if (o === 'pilzgarten') L.push(o + ':' + (n + 2) % 4); }); return L; }
  const freund = (key) => key === ECKE && SP.graben && SP.graben.freund === 1;      // die eine Wand, die auf Stollen wartet
  function zustand(key) { if (!SP) return 'ruht'; const g = SP.graben; if (freund(key)) return 'gold'; if (g && g.t && g.t[key] === tagNr()) return 'offen'; return heute().includes(key) ? 'glimmt' : 'ruht'; }

  // ---------- Weiches Relief: Höhen formen, Licht von links oben darauf legen ----------
  const P6 = (...h) => h.map(farbe3), FARBE = {
    knochen: P6('#5a4034', '#84604a', '#ac8460', '#d0ac80', '#ecd4a8', '#fff4d4'), stein: P6('#3e3c58', '#5a5876', '#7c7a96', '#a2a0b6', '#c8c6d4', '#eceaf0'), blau: P6('#28406c', '#3a609a', '#5488c0', '#7cb0dc', '#b0d8f0', '#ecfaff'), gold: P6('#6e451c', '#9c6a26', '#c89438', '#e8bc52', '#fae08a', '#fffbd4'),
    moos: P6('#2c4432', '#42643e', '#60864c', '#88aa62', '#b6cc84', '#e6f0b8'), rosa: P6('#6c3450', '#985070', '#c07890', '#e0a4b0', '#f4ccce', '#fff0ea'), lila: P6('#3a1c5c', '#5e3490', '#8a58c0', '#b888e4', '#e0bcfa', '#fcf0ff'), rot: P6('#5c2028', '#8c3434', '#b85246', '#dc7c5e', '#f4ac86', '#ffe0c0'),
    holz: P6('#4a2c22', '#6c422e', '#905e3e', '#b48252', '#d4a870', '#f0d09c'), creme: P6('#7a6a58', '#9e8c74', '#c0ae92', '#dccdb0', '#f0e6cc', '#fffcec'), eisen: P6('#2e3048', '#484c68', '#6a708c', '#949cb0', '#c0c8d4', '#eef2f6'), nacht: P6('#1a1a34', '#24264a', '#323660', '#434a78', '#58608e', '#757eaa'),
  };
  const zuStrecke = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], q = dx * dx + dy * dy, t = q ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / q)) : 0; return [Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t), t]; };
  function relief(w, h) {
    const H = new Float32Array(w * h), M = new Array(w * h).fill(null), set = (x, y, z, m) => { const i = y * w + x; if (z > H[i]) { H[i] = z; M[i] = m; } };
    const feld = (x0, y0, x1, y1, fn) => { for (let y = Math.max(0, Math.floor(y0)); y < Math.min(h, Math.ceil(y1)); y++) for (let x = Math.max(0, Math.floor(x0)); x < Math.min(w, Math.ceil(x1)); x++) fn(x, y, x + 0.5, y + 0.5); };
    const nah = (P, r) => { const X = P.map(p => p[0]), Y = P.map(p => p[1]); return [Math.min(...X) - r, Math.min(...Y) - r, Math.max(...X) + r, Math.max(...Y) + r]; };
    const R = {
      w, h, H, M, feld,
      kug(cx, cy, rx, ry, z, m, fuss) { feld(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, a, b) => { const d = ((a - cx) / rx) ** 2 + ((b - cy) / ry) ** 2; if (d < 1) set(x, y, (fuss || 0) + z * Math.sqrt(1 - d), m); }); return R; },
      strang(P, r, z, m, r2, fuss) { const n = P.length - 1, q = r2 === undefined ? r : r2; feld(...nah(P, Math.max(r, q)), (x, y, a, b) => { let best = 0; for (let i = 0; i < n; i++) { const [d, t] = zuStrecke(a, b, P[i], P[i + 1]), ra = r + (q - r) * (i + t) / n; if (d < ra) best = Math.max(best, Math.sqrt(1 - (d / ra) ** 2) * z * (0.6 + 0.4 * ra / Math.max(r, q))); } if (best > 0) set(x, y, (fuss || 0) + best, m); }); return R; },
      platte(P, z, rand, m, fuss) { feld(...nah(P, 0), (x, y, a, b) => { let drin = false, d = 1e9; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const p = P[i], q = P[j]; if ((p[1] > b) !== (q[1] > b) && a < (q[0] - p[0]) * (b - p[1]) / (q[1] - p[1]) + p[0]) drin = !drin; d = Math.min(d, zuStrecke(a, b, p, q)[0]); } if (drin) { const t = Math.min(1, d / rand); set(x, y, (fuss || 0) + z * Math.sqrt(1 - (1 - t) ** 2), m); } }); return R; },
      ritz(P, r, z) { feld(...nah(P, r), (x, y, a, b) => { let d = 1e9; for (let i = 0; i < P.length - 1; i++) d = Math.min(d, zuStrecke(a, b, P[i], P[i + 1])[0]); if (d < r) { const i = y * w + x; if (M[i]) H[i] = Math.max(0.2, H[i] - z * (1 - (d / r) ** 2)); } }); return R; },
      mulde(cx, cy, rx, ry, z, m) { feld(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, a, b) => { const d = ((a - cx) / rx) ** 2 + ((b - cy) / ry) ** 2, i = y * w + x; if (d < 1 && M[i]) { H[i] = Math.max(0.2, H[i] - z * Math.sqrt(1 - d)); if (m) M[i] = m; } }); return R; },
      farbe(fn) { feld(0, 0, w, h, (x, y) => { const i = y * w + x; if (M[i]) M[i] = fn(x, y, M[i]) || M[i]; }); return R; },
      bild(seed, o) {
        o = o || {}; const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), im = x.createImageData(w, h), D = im.data, z = (a, b) => a < 0 || b < 0 || a >= w || b >= h ? 0 : H[b * w + a];
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const n = j * w + i; if (!M[n]) continue; const dx = (z(i + 1, j) - z(i - 1, j)) / 2, dy = (z(i, j + 1) - z(i, j - 1)) / 2, l = Math.sqrt(dx * dx + dy * dy + 1), v = 0.14 + 0.74 * Math.max(0, (dx * 0.5 + dy * 0.62 + 0.72) / l / 1.07) + (rausch2(i, j, 4, seed) - 0.5) * (o.rau === undefined ? 0.16 : o.rau) + (o.hell ? o.hell[n] : 0), q = tonVon(FARBE[M[n]] || M[n], v, i, j, 0.55); D[n * 4] = q[0]; D[n * 4 + 1] = q[1]; D[n * 4 + 2] = q[2]; D[n * 4 + 3] = 255; }
        x.putImageData(im, 0, 0); return o.ohne ? c : umriss(c, o.rand || '#2a1a24');
      },
    }; return R;
  }
  function klein(c, w, h) {                          // weich verkleinern, damit kleine Bilder sauber bleiben
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, fx = c.width / w, fy = c.height / h, o = document.createElement('canvas'); o.width = w; o.height = h; const x = o.getContext('2d'), im = x.createImageData(w, h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let r = 0, g = 0, b = 0, a = 0, n = 0; for (let v = Math.floor(j * fy); v < Math.max(Math.floor(j * fy) + 1, Math.min(c.height, (j + 1) * fy)); v++) for (let u = Math.floor(i * fx); u < Math.max(Math.floor(i * fx) + 1, Math.min(c.width, (i + 1) * fx)); u++) { const p = (v * c.width + u) * 4, q = d[p + 3]; r += d[p] * q; g += d[p + 1] * q; b += d[p + 2] * q; a += q; n++; } const p = (j * w + i) * 4; if (a / n > 100) { im.data[p] = r / a; im.data[p + 1] = g / a; im.data[p + 2] = b / a; im.data[p + 3] = 255; } } x.putImageData(im, 0, 0); return o;
  }

  // ---------- Die Funde, gemalt. Ein Feld ist 36 feine Punkte groß ----------
  const kreis = (cx, cy, rx, ry, n, a0) => Array.from({ length: n + 1 }, (_, i) => { const w = (a0 || 0) + i / n * 6.2832; return [cx + Math.cos(w) * rx, cy + Math.sin(w) * ry]; });
  const rund = (x, y, w, h, r) => { const L = []; for (const [cx, cy, a] of [[x + w - r, y + r, -1.571], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1.571], [x + r, y + r, 3.1416]]) for (let i = 0; i < 5; i++) L.push([cx + Math.cos(a + i / 4 * 1.571) * r, cy + Math.sin(a + i / 4 * 1.571) * r]); return L; };
  const MALER = {
    schnoerkel() {
      const R = relief(72, 72), L = []; for (let i = 0; i <= 64; i++) { const t = i / 64, w = t * 15.2 + 0.4, r = 2 + Math.pow(t, 1.35) * 24.5; L.push([35 + Math.cos(w) * r, 37 + Math.sin(w) * r * 0.96]); } R.strang(L, 2.4, 10, 'knochen', 9.4);
      for (let i = 20; i < 64; i += 1.5) { const t = i / 64, w = t * 15.2 + 0.4, r = 2 + Math.pow(t, 1.35) * 24.5, b = 2.4 + 7 * t; R.ritz([[35 + Math.cos(w) * (r - b), 37 + Math.sin(w) * (r - b)], [35 + Math.cos(w + 0.1) * (r + b), 37 + Math.sin(w + 0.1) * (r + b)]], 1.1, 1.7); } R.kug(35, 37, 3.4, 3.2, 9, 'gold'); return R.bild(3);
    },
    farnblatt() {
      const R = relief(36, 108); R.platte([[7, 3], [27, 2], [34, 12], [33, 60], [34, 96], [26, 106], [9, 105], [2, 94], [3, 50], [2, 14]], 4, 4, 'creme'); const st = (t) => [18 + Math.sin(t * 2.6) * 3.4, 100 - t * 90]; R.strang([0, 0.2, 0.4, 0.6, 0.8, 1].map(st), 1.8, 3, 'moos', 0.9, 4);
      for (let i = 1; i < 12; i++) { const [x, y] = st(i / 12), l = 13.5 * Math.sin(Math.PI * Math.min(1, 0.25 + i / 12 * 0.75)); for (const s of [-1, 1]) R.strang([[x, y], [x + s * l * 0.6, y - l * 0.2], [x + s * l, y - l * 0.62]], 3, 3.4, 'moos', 1, 4); } return R.bild(5);
    },
    zweitsocke() {
      const R = relief(72, 72); R.strang([[18, 14], [18, 44], [23, 53], [40, 57], [55, 57]], 14, 9, 'rosa', 11.5); R.platte([[3, 4], [33, 4], [33, 16], [3, 16]], 9, 4, 'creme', 1.5); for (let i = 0; i < 8; i++) R.ritz([[5.5 + i * 3.6, 5], [5.5 + i * 3.6, 15]], 1, 2.2); R.farbe((x, y, m) => m !== 'rosa' ? m : x < 34 && y < 42 ? ((y - 17) % 12 < 5 ? 'blau' : m) : x > 56 || (y > 58 && x < 24) ? 'blau' : m);
      R.platte([[36, 50], [46, 49], [47, 59], [37, 60]], 2, 2, 'gold', 9); for (const [a, b] of [[36, 52], [41, 48], [46, 52], [47, 57], [41, 61], [36, 57]]) R.ritz([[a - 1.4, b - 1.4], [a + 1.4, b + 1.4]], 0.9, 3); return R.bild(7);
    },
    schluessel() {
      const R = relief(108, 36); R.strang([[34, 18], [101, 18]], 4.6, 7, 'gold'); R.strang(kreis(19, 18, 11.5, 11, 20), 4.6, 7.5, 'gold'); for (const [x, l] of [[78, 11], [87, 8], [96, 12]]) R.strang([[x, 18], [x, 18 + l]], 3.4, 6, 'gold'); R.kug(37, 18, 4.4, 7, 8, 'gold'); R.kug(45, 18, 3, 6, 7.6, 'gold'); R.kug(19, 4.6, 3.6, 3.4, 8, 'moos'); for (const x of [54, 62, 70]) R.ritz([[x, 12], [x, 24]], 1, 1.6); return R.bild(9);
    },
    ohrwurm() {
      const R = relief(108, 72), L = [[12, 20], [28, 14], [46, 17], [55, 32], [58, 48], [73, 56], [92, 52]]; R.strang(L, 11, 9, 'rosa', 8); for (let i = 1; i < L.length - 1; i++) for (const f of [0.25, 0.75]) { const a = L[i], b = L[i + 1], x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f, q = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / q * 11, ny = (b[0] - a[0]) / q * 11; R.ritz([[x - nx, y - ny], [x + nx, y + ny]], 1.2, 2.2); }
      R.kug(17, 19, 13, 12.5, 11, 'rosa'); R.ritz([[8, 17], [11, 19.5], [14, 17]], 1.3, 4); R.ritz([[19, 17], [22, 19.5], [25, 17]], 1.3, 4); R.kug(16, 26, 3, 2.6, 2, 'rot', 8); R.kug(7, 23, 2.6, 1.8, 1, 'rot', 6.5); R.kug(26, 23, 2.6, 1.8, 1, 'rot', 8); R.kug(64, 14, 5, 4, 5, 'gold'); return R.bild(11);
    },
    ausrede() {
      const R = relief(72, 72); R.platte([[14, 48], [36, 48], [15, 69], [17, 56]], 6, 3, 'creme'); R.platte(rund(3, 5, 66, 47, 17), 8, 8, 'creme'); for (const [y, l, n] of [[19, 44, 0], [29, 48, 2], [39, 24, 5]]) R.ritz(Array.from({ length: 13 }, (_, i) => [13 + i / 12 * l, y + Math.sin(i * 1.5 + n) * 2.3]), 1.7, 4); R.kug(56, 40, 3.2, 3, 3, 'rot', 5); R.kug(8, 46, 6, 4, 4, 'moos', 3); R.kug(64, 12, 5, 4, 4, 'moos', 3); return R.bild(13);
    },
    milchzahn() { const R = relief(36, 36); R.kug(18, 13, 12.5, 10, 9, 'creme'); R.strang([[10, 14], [11, 31]], 6.4, 8, 'creme', 2.6); R.strang([[26, 14], [25, 31]], 6.4, 8, 'creme', 2.6); R.ritz([[13, 5], [18, 9], [23, 5]], 2.4, 3); return R.bild(15); },
    merkzettel() { const R = relief(72, 36); R.platte([[4, 5], [54, 3], [62, 9], [58, 17], [67, 23], [61, 33], [6, 33], [3, 20]], 5, 4, 'creme'); R.ritz([[11, 14], [15, 11], [19, 15], [23, 11], [28, 14], [34, 12], [41, 14]], 1.4, 3); R.ritz([[11, 23], [16, 21], [22, 24], [30, 22]], 1.4, 3); R.kug(47, 9.5, 5, 4.6, 6, 'rot', 5); R.ritz([[40, 24], [44, 24]], 1.6, 2.6); return R.bild(17); },
    fussspur() { const R = relief(36, 72); R.platte([[5, 5], [28, 2], [34, 14], [33, 58], [27, 70], [8, 69], [2, 56], [3, 18]], 8, 5, 'knochen'); const m = P6('#4a3034', '#5e4040', '#76524a', '#94705c', '#b48e70', '#d8b48c'); R.mulde(18, 55, 8, 9.5, 6, m); R.mulde(16, 39, 6, 13, 4.6, m); R.mulde(18, 28, 10, 9, 6, m); for (const [x, y, r] of [[9.5, 15, 4], [16, 12, 3.3], [21.5, 12.4, 2.9], [26, 14.8, 2.6], [29, 18.6, 2.3]]) R.mulde(x, y, r, r * 1.2, 5, m); return R.bild(19); },
    schneekugel() {
      const R = relief(72, 72); R.kug(36, 30, 28, 27, 15, 'blau'); R.platte([[13, 50], [59, 50], [65, 66], [59, 70], [13, 70], [7, 66]], 11, 6, 'holz'); R.platte([[28, 44], [28, 32], [37, 25], [46, 32], [46, 44]], 3, 2, 'creme', 14.5); R.platte([[25, 34], [37, 21.5], [49, 34], [46, 35], [37, 27], [28, 35]], 3, 2, 'rot', 16); R.kug(36, 48, 21, 5.6, 4, 'creme', 11); for (const [x, y] of [[18, 22], [25, 13], [38, 10], [50, 17], [56, 27], [16, 33], [30, 20], [45, 12]]) R.kug(x, y, 2, 2, 3, 'creme', 14); R.ritz([[18, 60], [26, 58], [36, 60], [46, 58], [54, 60]], 1.4, 3);
      const c = R.bild(21), x = c.getContext('2d'); x.fillStyle = '#ffffff'; for (const [a, b, w, h] of [[17, 12, 5, 2], [14, 15, 3, 3], [13, 19, 2, 5]]) x.fillRect(a, b, w, h); return c;
    },
    spieluhr() {
      const R = relief(108, 72); R.platte(rund(4, 34, 66, 35, 6), 8, 5, 'holz'); R.platte(rund(8, 6, 58, 29, 8), 6, 4, 'holz'); R.platte(rund(13, 10, 48, 22, 6), 1.4, 2, 'blau', 5.4); R.strang([[16, 45], [58, 45]], 7.4, 9, 'gold'); for (let i = 0; i < 16; i++) R.kug(17 + (i * 17) % 42, 40 + (i * 7) % 11, 1.4, 1.4, 2.4, 'creme', 9); for (let i = 0; i < 9; i++) R.strang([[18 + i * 5, 55], [18 + i * 5, 62]], 1.7, 3, 'eisen', 1.7, 7); R.strang([[68, 50], [82, 50], [84, 40], [84, 26], [94, 24]], 3, 7, 'eisen'); R.kug(97, 23.5, 7, 6.6, 9, 'rot');
      R.kug(37, 24, 5, 6, 4, 'rosa', 6); R.kug(37, 16.4, 3.4, 3.4, 4, 'creme', 6); return R.bild(23);
    },
    druse() {
      const R = relief(72, 72); R.kug(36, 37, 33, 32, 14, 'knochen'); for (let i = 0; i < 15; i++) { const w = i * 2.4; R.mulde(36 + Math.cos(w) * 27, 37 + Math.sin(w) * 26, 5, 4, 2.4); } R.mulde(37, 38, 22, 20.5, 9, 'lila'); R.farbe((x, y, m) => m === 'lila' ? 'nacht' : m); for (let i = 0; i < 20; i++) { const w = i / 20 * 6.283 + (i % 2) * 0.1, a = i % 2 ? 19 : 21, l = i % 2 ? 9 : 5; R.platte([[37 + Math.cos(w - 0.13) * a, 38 + Math.sin(w - 0.13) * a * 0.93], [37 + Math.cos(w + 0.13) * a, 38 + Math.sin(w + 0.13) * a * 0.93], [37 + Math.cos(w) * l, 38 + Math.sin(w) * l * 0.93]], 7, 3.4, i % 3 ? 'lila' : 'blau', 6); } R.kug(37, 38, 4, 4, 4, 'gold', 8);
      const c = R.bild(25), x = c.getContext('2d'); x.fillStyle = '#ffffff'; for (const [a, b] of [[27, 30], [47, 45], [44, 27], [30, 49], [37, 37]]) { x.fillRect(a - 1, b, 3, 1); x.fillRect(a, b - 1, 1, 3); } return c;
    },
  };
  function ganz(d, w, h) {                           // nur das größte zusammenhängende Stück bleibt: lose Striche um eine Kreatur werden nicht zu Stein
    const n = new Int32Array(w * h), g = [0]; for (let i = 0; i < w * h; i++) if (!n[i] && d[i * 4 + 3] > 100) { const q = [i], a = g.length; n[i] = a; for (let j = 0; j < q.length; j++) { const x = q[j] % w, y = (q[j] / w) | 0; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const m = (y + v) * w + x + u; if (x + u >= 0 && x + u < w && y + v >= 0 && y + v < h && !n[m] && d[m * 4 + 3] > 100) { n[m] = a; q.push(m); } } } g.push(q.length); }
    const b = g.indexOf(Math.max(...g)); for (let i = 0; i < w * h; i++) if (n[i] !== b) d[i * 4 + 3] = 0; return d;
  }
  // Eine Kreatur als Versteinerung: ihr eigenes Bild, in Stein übersetzt
  function steinBild(name, gr) {
    return stoff('graben_stein' + name + gr, () => {
      const q = wesenBild(wesenNr(name), 'f'), a = ausschnitt(q), f = Math.min((gr - 6) / a.w, (gr - 6) / a.h), w = Math.round(a.w * f), h = Math.round(a.h * f), t = document.createElement('canvas'); t.width = a.w; t.height = a.h; t.getContext('2d').drawImage(q, a.x, a.y, a.w, a.h, 0, 0, a.w, a.h);
      const k = klein(t, w, h), d = ganz(k.getContext('2d').getImageData(0, 0, w, h).data, w, h), R = relief(gr, gr), A = new Float32Array(gr * gr), ox = (gr - w) >> 1, oy = (gr - h) >> 1, da = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 100, P = P6(...SCHLAEFER[name].ton), hell = (x, y) => da(x, y) ? (d[(y * w + x) * 4] * 0.3 + d[(y * w + x) * 4 + 1] * 0.59 + d[(y * w + x) * 4 + 2] * 0.11) / 255 : 0;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (da(x, y)) { let rand = 9; for (let r = 1; r < 9 && rand === 9; r++) for (let n = 0; n < 8; n++) if (!da(Math.round(x + Math.cos(n * 0.785) * r), Math.round(y + Math.sin(n * 0.785) * r))) { rand = r; break; } let s = 0, n = 0; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) if (da(x + u, y + v)) { s += hell(x + u, y + v); n++; } const i = (y + oy) * gr + x + ox; R.H[i] = 6.5 * Math.sqrt(1 - (1 - rand / 9) ** 2) + s / n * 2.6; R.M[i] = P; A[i] = hell(x, y) * 0.6 + s / n * 0.4; }
      { let m = 0, v = 0, n = 0; for (let i = 0; i < A.length; i++) if (R.M[i]) { m += A[i]; n++; } m /= n; for (let i = 0; i < A.length; i++) if (R.M[i]) v += (A[i] - m) ** 2; v = Math.sqrt(v / n) || 1; for (let i = 0; i < A.length; i++) A[i] = R.M[i] ? Math.max(-0.26, Math.min(0.17, (A[i] - m) / v * 0.13)) - 0.03 : 0; }
      return R.bild(name.length * 7 + 1, { rau: 0.14, hell: A });
    });
  }
  // Die Tafel: drei Bilder nebeneinander, in den Stein getrieben. 216 x 108
  function tafelBild() {
    return stoff('graben_tafel', () => {
      const R = relief(216, 108), Z = 5; R.platte(rund(1, 1, 214, 106, 9), Z, 5, 'stein'); for (const x of [72, 144]) R.ritz([[x, 8], [x + 1, 40], [x - 1, 70], [x, 100]], 2, 3); const S = (P, r, z, m, r2) => R.strang(P, r, z, m, r2, Z - 0.6), K = (x, y, a, b, z, m) => R.kug(x, y, a, b, z, m, Z - 0.6); for (let i = 0; i < 3; i++) S([[8 + i * 72, 95], [30 + i * 72, 93], [64 + i * 72, 95]], 3, 3, 'knochen');
      const kind = (x, y, s, arm, gang) => { S([[x - 3, y - 14], [x - 3 - gang, y - 1]], 3, 4, 'holz'); S([[x + 3, y - 14], [x + 3 + gang, y - 1]], 3, 4, 'holz'); S([[x, y - 27], [x, y - 15]], 7.5, 6, 'rot'); S([[x + s * 5, y - 26], [x + s * 13, y - arm]], 2.6, 5, 'rot'); K(x, y - 38, 8.6, 8, 7, 'knochen'); K(x, y - 45, 12.5, 8.6, 9, 'gold'); S([[x - 13, y - 42], [x + 13, y - 42]], 2, 9, 'gold'); K(x + s * 7, y - 47, 2.8, 2.8, 10, 'creme'); };
      const tier = (x, y, s, z, m) => { for (const q of [-7, -2, 5, 9]) S([[x + q, y - 8], [x + q, y - 1]], 2.5, 4 * z, m); K(x, y - 13, 12.5, 8.6, 7 * z, m); S([[x - s * 10, y - 13], [x - s * 19, y - 7], [x - s * 23, y - 9]], 4, 5 * z, m, 1.4); S([[x + s * 8, y - 16], [x + s * 14, y - 26], [x + s * 13, y - 37]], 4.4, 6 * z, m, 3.4); K(x + s * 15, y - 40, 6.4, 4.8, 7 * z, m); K(x + s * 11, y - 45, 2.4, 3, 5 * z, 'moos'); };
      const note = (x, y) => { K(x, y, 3.4, 2.8, 5, 'gold'); S([[x + 2.6, y], [x + 2.6, y - 11], [x + 7, y - 9]], 1.3, 4, 'gold'); };
      kind(19, 93, 1, 34, 0); tier(50, 93, -1, 1, 'moos'); note(31, 34); note(44, 24); note(58, 34); note(24, 22);
      K(88, 20, 9, 9, 6, 'gold'); tier(92, 93, 1, 1, 'moos'); kind(130, 93, 1, 44, 3); R.farbe((x, y, m) => m); for (const [x, y] of [[118, 98], [112, 99], [106, 98]]) K(x, y, 2, 1.4, 3, 'holz'); for (const [x, y] of [[104, 14], [118, 24], [132, 12], [78, 36]]) K(x, y, 1.6, 1.6, 3, 'creme');
      for (let i = 0; i < 6; i++) S([[148, 40 + i * 9], [168, 37 + i * 9 + (i % 2) * 2], [188, 41 + i * 9], [211, 38 + i * 9]], 3.6, 2.6, i % 2 ? 'knochen' : 'stein'); R.kug(176, 70, 29, 27, 3, 'nacht', Z); tier(171, 91, 1, 1.25, 'creme'); K(160, 14, 2.4, 3.6, 5, 'blau'); K(163, 26, 2, 3, 5, 'blau');
      S([[199, 18], [199, 27]], 5, 5, 'eisen'); K(199, 13, 5, 4.6, 6, 'knochen'); K(199, 9.6, 7, 4.6, 7, 'gold'); S([[204, 20], [212, 10]], 1.6, 5, 'holz'); S([[207, 8], [213, 11]], 1.8, 6, 'eisen'); R.strang([[190, 31], [211, 31]], 1.8, 3, 'knochen', 1.8, 4); return R.bild(31);
    });
  }
  const zellen = (form) => { const L = []; form.forEach((z, y) => [...z].forEach((c, x) => { if (c === '#') L.push([x, y]); })); return L; };
  function tafelStueck(n) {                          // ein Bruchstück: genau der Teil des Bildes, der zu ihm gehört
    return stoff('graben_stueck' + n, () => { const f = TAFEL[n], [ox, oy] = TAFEL_ORT[n], c = document.createElement('canvas'); c.width = f[0].length * 36; c.height = f.length * 36; const x = c.getContext('2d'); for (const [a, b] of zellen(f)) x.drawImage(tafelBild(), (ox + a) * 36, (oy + b) * 36, 36, 36, a * 36, b * 36, 36, 36);
      const im = x.getImageData(0, 0, c.width, c.height), D = im.data, voll = (a, b) => a >= 0 && b >= 0 && a < c.width && b < c.height && f[Math.floor(b / 36)][Math.floor(a / 36)] === '#'; for (let b = 0; b < c.height; b++) for (let a = 0; a < c.width; a++) { let r = 9; for (let q = 1; q < 5 && r === 9; q++) if (!voll(a - q, b) || !voll(a + q, b) || !voll(a, b - q) || !voll(a, b + q)) r = q; const p = (b * c.width + a) * 4; if (r < 1.2 + rausch2(a, b, 4, n + 5) * 2.4) D[p + 3] = 0; } x.putImageData(im, 0, 0); return umriss(c, '#2a1a24'); });
  }
  const passt = (c, form) => { const t = document.createElement('canvas'); t.width = form[0].length * 36; t.height = form.length * 36; const x = t.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(c, Math.round((t.width - c.width * (form.length > 1 ? 2 : 1)) / 2), Math.round((t.height - c.height * (form.length > 1 ? 2 : 1)) / 2), c.width * (form.length > 1 ? 2 : 1), c.height * (form.length > 1 ? 2 : 1)); return t; };
  // Ein Eintrag der Wand: { art: 'ding'|'item'|'tafel'|'stein'|'freund', id }. Liefert Bild und Form
  function bildVon(d) { return d.art === 'ding' ? stoff('graben_ding' + d.id, MALER[d.id]) : d.art === 'tafel' ? tafelStueck(d.id) : d.art === 'item' ? stoff('graben_item' + d.id, () => passt(dingBild(d.id), formVon(d))) : steinBild(d.art === 'freund' ? 'Farnwedel' : d.id, 108); }
  const SFORM = {};
  function formVon(d) {
    if (d.art === 'ding') return DINGE[d.id].form; if (d.art === 'tafel') return TAFEL[d.id]; if (d.art === 'item') return d.id === 'siegel' ? ['#'] : ['##', '##']; const n = d.art === 'freund' ? 'Farnwedel' : d.id; if (SFORM[n]) return SFORM[n];
    const D = steinBild(n, 108).getContext('2d').getImageData(0, 0, 108, 108).data, L = []; for (let y = 0; y < 3; y++) { let z = ''; for (let x = 0; x < 3; x++) { let m = 0; for (let b = 0; b < 36; b++) for (let a = 0; a < 36; a++) if (D[((y * 36 + b) * 108 + x * 36 + a) * 4 + 3]) m++; z += m > 190 ? '#' : '.'; } L.push(z); } return SFORM[n] = L;
  }
  const nameVon = (d) => d.art === 'ding' ? DINGE[d.id].name : d.art === 'item' ? ITEMS[d.id].name : d.art === 'tafel' ? 'Tafelstück' : d.art === 'freund' ? 'Der Kleine' : SCHLAEFER[d.id].stein;
  for (const id of DING_IDS) DING_MALER['fund_' + id] = (m) => { const b = bildVon({ art: 'ding', id }), f = Math.min(1, 29 / Math.max(b.width, b.height)), w = Math.round(b.width * f), h = Math.round(b.height * f); m.x.drawImage(klein(b, w, h), (32 - w) >> 1, (32 - h) >> 1); };
  for (const a of ARTEN) DING_MALER[steinId(a)] = (m) => { m.x.drawImage(klein(steinBild(a, 108), 30, 30), 1, 1); };

  // ---------- Würfeln: Was liegt in der Wand? rnd lässt sich für Messungen austauschen ----------
  const nimm = (L, rnd) => L[Math.floor(rnd() * L.length)];
  function wuerfle(g, rnd) {
    rnd = rnd || Math.random; if (!g.n) return [{ art: 'ding', id: 'schnoerkel' }, { art: 'tafel', id: 0 }];      // die erste Wand meint es gut
    const L = [], zahl = [2, 3, 3, 3, 4][Math.floor(rnd() * 5)], neuS = ARTEN.filter(a => !g.f['stein_' + a]), offen = [0, 1, 2, 3, 4, 5].filter(i => !(g.tafel >> i & 1));
    if (rnd() < 0.1 + 0.06 * g.seit || (neuS.length && g.seitArt >= 9)) L.push({ art: 'stein', id: neuS.length && (g.seitArt >= 9 || rnd() < 0.7) ? nimm(neuS, rnd) : nimm(ARTEN, rnd) });
    if (offen.length && L.length < zahl && rnd() < 0.2 + 0.12 * g.seitTafel) L.push({ art: 'tafel', id: nimm(offen, rnd) });
    if (L.length < zahl && rnd() < 1 / 50) L.push({ art: 'item', id: nimm(ERINNERN, rnd) });
    for (let v = 0; L.length < zahl && v < 40; v++) { if (rnd() < 0.03) { if (!L.some(d => d.id === 'siegel')) L.push({ art: 'item', id: 'siegel' }); continue; } const neu = DING_IDS.filter(i => !g.f[i]), id = neu.length && rnd() < 0.15 ? nimm(neu, rnd) : nimm(DING_IDS, rnd); if (L.some(d => d.id === id) || (DINGE[id].selten && rnd() < 0.55)) continue; L.push({ art: 'ding', id }); }
    return L;
  }

  // ---------- Die Wand: 10 mal 7 Felder, bis zu sechs Schichten. Reine Rechnung, damit sich das Spiel messen lässt ----------
  const B = 10, H = 7, RISS = 100, KOST = { hammer: 6, pinsel: 1.6, hart: 5, haart: 0.5, aua: 3, klopfen: 5 };
  function wandNeu(inhalt, seed, o) {
    o = o || {}; const r = mulberry(seed), G = { seed, tiefe: new Uint8Array(B * H), hart: new Uint8Array(B * H), wer: new Int8Array(B * H).fill(-1), ding: [], riss: 0, treu: !!o.treu, schlaege: 0, hammer: 0 };
    const legt = (z, x, y, luft) => z.every(([a, b]) => { const u = x + a, v = y + b; if (u < 0 || v < 0 || u >= B || v >= H) return false; for (let q = luft ? -1 : 0; q <= (luft ? 1 : 0); q++) for (let p = luft ? -1 : 0; p <= (luft ? 1 : 0); p++) if (p * q === 0 && u + p >= 0 && u + p < B && v + q >= 0 && v + q < H && G.wer[(v + q) * B + u + p] >= 0) return false; return G.wer[v * B + u] < 0 && !G.hart[v * B + u]; });
    for (const d of inhalt.slice().sort((a, b) => zellen(formVon(b)).length - zellen(formVon(a)).length)) { const z = zellen(formVon(d)); for (let v = 0; v < 300; v++) { const x = Math.floor(r() * B), y = Math.floor(r() * H); if (!legt(z, x, y, v < 200)) continue; G.ding.push(Object.assign({}, d, { x, y, z, frei: 0 })); for (const [a, b] of z) G.wer[(y + b) * B + x + a] = G.ding.length - 1; break; } }
    if (!o.treu) for (let n = 2 + Math.floor(r() * 4), v = 0; n > 0 && v < 200; v++) { const z = [[[0, 0]], [[0, 0], [1, 0]], [[0, 0], [0, 1]], [[0, 0], [1, 0], [0, 1], [1, 1]]][Math.floor(r() * 4)], x = Math.floor(r() * B), y = Math.floor(r() * H); if (!legt(z, x, y, false)) continue; n--; for (const [a, b] of z) G.hart[(y + b) * B + x + a] = 10 + n; }
    const s = Math.floor(r() * 900); for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) { const v = rausch2(x * 5, y * 5, 12, s) * 0.6 + rausch2(x * 5 + 40, y * 5, 6, s + 3) * 0.4; G.tiefe[y * B + x] = Math.max(2, Math.min(6, Math.round(v * 6.6 + 0.9))); }
    return G;
  }
  // Ein Schlag. Gibt zurück, was geschehen ist: weg (abgetragene Felder), hohl (0 nichts, 1 daneben, 2 darunter), hart, aua, frei (Dinge, die jetzt frei sind), zu
  function schlag(G, x, y, mit) {
    const i = y * B + x, e = { x, y, mit, weg: [], hohl: 0, hart: false, aua: null, frei: [], zu: false, luft: false }, d = (a, b) => a < 0 || b < 0 || a >= B || b >= H ? -1 : b * B + a; G.schlaege++; if (mit === 'hammer') G.hammer++;
    const unter = (n) => n >= 0 && G.wer[n] >= 0 && !G.ding[G.wer[n]].frei; if (unter(i)) e.hohl = 2; else if ([d(x - 1, y), d(x + 1, y), d(x, y - 1), d(x, y + 1)].some(unter)) e.hohl = 1; e.wer = e.hohl === 2 ? G.wer[i] : [d(x - 1, y), d(x + 1, y), d(x, y - 1), d(x, y + 1)].filter(unter).map(n => G.wer[n])[0];
    const ab = (n, wie) => { if (n < 0 || !G.tiefe[n]) return; const v = Math.min(wie, G.tiefe[n]); G.tiefe[n] -= v; e.weg.push([n % B, Math.floor(n / B), v]); }; let kost = mit === 'hammer' ? KOST.hammer : KOST.pinsel;
    if (!G.tiefe[i] && G.hart[i]) { e.hart = true; kost = mit === 'hammer' ? KOST.hart : KOST.haart; } else if (!G.tiefe[i] && mit === 'hammer' && G.wer[i] >= 0) { e.aua = G.wer[i]; kost += KOST.aua; } else if (!G.tiefe[i] && mit === 'pinsel') { e.luft = true; kost = 0; }
    if (mit === 'hammer') { if (!e.hart) { ab(i, 2); for (const n of [d(x - 1, y), d(x + 1, y), d(x, y - 1), d(x, y + 1)]) ab(n, 1); } } else ab(i, 1);
    G.ding.forEach((q, n) => { if (!q.frei && q.z.every(([a, b]) => !G.tiefe[(q.y + b) * B + q.x + a])) { q.frei = 1; e.frei.push(n); } });
    if (!G.treu) G.riss = Math.min(RISS, G.riss + kost); else G.riss = Math.min(60, G.riss + kost * 0.5); e.zu = G.riss >= RISS && G.ding.some(q => !q.frei); e.alle = G.ding.every(q => q.frei); return e;
  }

  // ---------- Die Wand als Bild: unten Sand mit den Dingen, darüber Schicht um Schicht weiches Gestein ----------
  const F = 36, LAGE = [P6('#241c34', '#30263e', '#3c304a', '#4a3c56', '#5a4a64'), P6('#6e4a40', '#906654', '#b08668', '#cca47e', '#e4c49c'), P6('#5c4254', '#785866', '#967474', '#b29088', '#ceb0a2'), P6('#4c3e60', '#665478', '#806c90', '#9c88a8', '#baa6be'), P6('#3c3a62', '#52507e', '#6a699a', '#8684b2', '#a6a4ca'), P6('#2e3058', '#404674', '#545c8c', '#6e76a6', '#9096be'), P6('#24284c', '#343a64', '#464e7c', '#5e6694', '#7e86ae')];
  function wandMaler(G) {
    const w = B * F, h = H * F, c = document.createElement('canvas'), g = document.createElement('canvas'); c.width = g.width = w; c.height = g.height = h; const x = c.getContext('2d'), y0 = g.getContext('2d'), s = G.seed % 997, im = x.createImageData(w, h), D = im.data, T = new Uint8Array(w * h);
    const RA = stoff('graben_rausch', () => { const L = [new Float32Array(w * h), new Float32Array(w * h), new Int8Array(w * h), new Int8Array(w * h)]; for (let j = 0, i = 0; j < h; j++) for (let q = 0; q < w; q++, i++) { const a = rausch2(q, j, 22, 5); L[0][i] = (rausch2(q, j, 5, 9) - 0.5) * 0.34 + (a - 0.5) * 0.3; L[1][i] = Math.sin((j + a * 26 + q * 0.12) / 4.2) * 0.1; L[2][i] = Math.round((rausch2(q, j, 13, 21) - 0.5) * 24); L[3][i] = Math.round((rausch2(q, j, 13, 47) - 0.5) * 24); } return L; });
    // Boden: Sand, darin die Dinge und die harten Steine
    { const b = y0.createImageData(w, h), E = b.data; for (let i = 0; i < w * h; i++) { const q = tonVon(LAGE[0], 0.42 + RA[0][i] * 0.8, i % w, (i / w) | 0, 0.7); E[i * 4] = q[0]; E[i * 4 + 1] = q[1]; E[i * 4 + 2] = q[2]; E[i * 4 + 3] = 255; } y0.putImageData(b, 0, 0); }
    { const da = new Set(); for (let i = 0; i < B * H; i++) if (G.hart[i] && !da.has(G.hart[i])) { da.add(G.hart[i]); const L = []; for (let n = 0; n < B * H; n++) if (G.hart[n] === G.hart[i]) L.push([n % B, Math.floor(n / B)]); const bx = Math.max(...L.map(p => p[0])) - L[0][0] + 1, by = Math.max(...L.map(p => p[1])) - L[0][1] + 1, R = relief(bx * F, by * F); R.kug(bx * F / 2, by * F / 2, bx * F / 2 - 1.5, by * F / 2 - 1.5, 14, 'eisen'); R.kug(bx * F * 0.36, by * F * 0.42, bx * F * 0.3, by * F * 0.32, 15, 'eisen'); y0.fillStyle = 'rgba(10,6,20,0.45)'; y0.beginPath(); y0.ellipse(L[0][0] * F + bx * F / 2 + 2, L[0][1] * F + by * F / 2 + 4, bx * F / 2, by * F / 2, 0, 0, 7); y0.fill(); y0.drawImage(R.bild(i + 3, { rand: '#16142a', rau: 0.3 }), L[0][0] * F, L[0][1] * F); } }
    for (const d of G.ding) { const b = bildVon(d); y0.globalAlpha = 0.5; y0.drawImage(schattenriss(b, 'graben' + (d.art === 'freund' ? 'steinFarnwedel' : d.art + d.id), '#0c0818'), d.x * F + 3, d.y * F + 4); y0.globalAlpha = 1; y0.drawImage(b, d.x * F, d.y * F); }
    // freie Felder haben runde Ecken und einen krümeligen Rand, solange der Nachbar noch zu ist
    const lippe = (a, b, m, z) => { const mx = m % B, my = (m / B) | 0, zu = (p, q) => p < 0 || q < 0 || p >= B || q >= H ? 0 : G.tiefe[q * B + p], l = a - mx * F, o = b - my * F, u = Math.min(l, F - 1 - l), v = Math.min(o, F - 1 - o), nx = zu(mx + (l < F / 2 ? -1 : 1), my), ny = zu(mx, my + (o < F / 2 ? -1 : 1)), R = 12, d = 1.6 + z; if (nx && ny && u < R && v < R && Math.hypot(R - u, R - v) > R - d) return Math.min(nx, ny); if (nx && u < d) return nx; if (ny && v < d) return ny; return 0; };
    const E = y0.getImageData(0, 0, w, h).data, tief = (a, b) => { const i = b * w + a, u = Math.max(0, Math.min(w - 1, a + RA[2][i])), v = Math.max(0, Math.min(h - 1, b + RA[3][i])), n = ((v / F) | 0) * B + ((u / F) | 0), m = ((b / F) | 0) * B + ((a / F) | 0); return !G.tiefe[m] ? lippe(a, b, m, RA[2][i] * 0.22) : Math.max(1, G.tiefe[n]); };
    const male = (x1, y1, x2, y2) => {
      x1 = Math.max(0, x1); y1 = Math.max(0, y1); x2 = Math.min(w, x2); y2 = Math.min(h, y2); for (let j = y1; j < y2; j++) for (let i = x1; i < x2; i++) T[j * w + i] = tief(i, j);
      for (let j = y1; j < y2; j++) for (let i = x1; i < x2; i++) {
        const n = j * w + i, t = T[n], a = i > 1 && j > 1 ? T[n - 2 * w - 2] : t, b = i < w - 2 && j < h - 2 ? T[n + 2 * w + 2] : t, l = i > 4 && j > 4 ? T[n - 5 * w - 5] : t; let R, Q, S;
        if (!t) { const dun = a > 0 ? 0.5 : l > 0 ? 0.74 : 1; R = E[n * 4] * dun; Q = E[n * 4 + 1] * dun; S = E[n * 4 + 2] * dun; }
        else { let v = 0.52 + RA[0][n] + RA[1][n]; if (a < t) v += 0.3; else if (a > t) v -= 0.32; else if (l > t) v -= 0.14; if (b < t) v -= 0.2; const q = tonVon(LAGE[t], v, i, j, 0.6); R = q[0]; Q = q[1]; S = q[2]; }
        D[n * 4] = R; D[n * 4 + 1] = Q; D[n * 4 + 2] = S; D[n * 4 + 3] = 255;
      } x.putImageData(im, 0, 0, x1, y1, x2 - x1, y2 - y1);
    };
    male(0, 0, w, h); return { c, neu(L) { if (!L.length) return; const X = L.map(q => q[0]), Y = L.map(q => q[1]); male(Math.min(...X) * F - 18, Math.min(...Y) * F - 18, (Math.max(...X) + 1) * F + 20, (Math.max(...Y) + 1) * F + 20); }, alles: () => male(0, 0, w, h) };
  }

  // ---------- Werkzeug, Rahmen, Knöpfe ----------
  function hammerBild(w) { return stoff('graben_hammer' + w, () => { const R = relief(56, 56), c = Math.cos(w * 0.32), s = Math.sin(w * 0.32), p = (x, y) => [12 + (x * c - y * s), 44 + (x * s + y * c)]; R.strang([p(0, 0), p(12, -16), p(22, -29)], 3.4, 6, 'holz', 3); R.strang([p(12, -38), p(33, -24)], 6.4, 8, 'eisen'); R.kug(...p(11, -39), 5.6, 5.6, 9, 'eisen'); R.strang([p(1, -2), p(4, -5)], 4, 7, 'rot'); return R.bild(3); }); }
  function pinselBild(w) { return stoff('graben_pinsel' + w, () => { const R = relief(56, 56), q = w * 0.2, c = Math.cos(q), s = Math.sin(q), p = (x, y) => [40 + (x * c - y * s), 16 + (x * s + y * c)]; R.strang([p(4, -6), p(-12, 12)], 3.6, 6, 'rot', 3); R.strang([p(-11, 11), p(-15, 16)], 6.2, 7, 'gold'); R.strang([p(-16, 17), p(-25, 28)], 7.4, 7, 'creme', 4); for (const o of [-3, 0, 3]) R.ritz([p(-17 + o, 19 + o), p(-25 + o, 28 + o)], 0.9, 2.4); return R.bild(5); }); }
  function rohrBild() { return stoff('graben_rohr', () => { const R = relief(56, 56); R.strang([[12, 44], [28, 28], [38, 18]], 4, 7, 'gold', 8); R.strang([[38, 18], [43, 13]], 9, 9, 'gold', 14); R.mulde(43, 13, 9, 9, 7, 'nacht'); R.kug(11, 45, 6, 6, 8, 'holz'); for (const t of [0.3, 0.6]) R.ritz([[12 + 26 * t - 6, 44 - 26 * t - 6], [12 + 26 * t + 6, 44 - 26 * t + 6]], 1.3, 2); return R.bild(7); }); }
  function buchKlein() { return stoff('graben_buchk', () => { const R = relief(56, 56); R.platte([[12, 8], [44, 6], [47, 46], [14, 50]], 9, 4, 'moos'); R.platte([[15, 46], [47, 42], [48, 47], [15, 51]], 6, 2, 'creme'); const L = []; for (let i = 0; i < 26; i++) L.push([30 + Math.cos(i * 0.5) * i * 0.42, 26 + Math.sin(i * 0.5) * i * 0.42]); R.strang(L, 1.4, 3, 'gold', 2.4, 8); R.ritz([[18, 9], [20, 49]], 1.2, 3); return R.bild(9); }); }
  DING_MALER.graben_hammer = (m) => m.x.drawImage(klein(hammerBild(0), 30, 30), 1, 1); DING_MALER.graben_pinsel = (m) => m.x.drawImage(klein(pinselBild(0), 30, 30), 1, 1); DING_MALER.graben_rohr = (m) => m.x.drawImage(klein(rohrBild(), 30, 30), 1, 1); DING_MALER.graben_buch = (m) => m.x.drawImage(klein(buchKlein(), 30, 30), 1, 1);
  const WX = 5, WY = 27, FL = F / 2, PX = 191, KNOPF = [['hammer', 25, 36], ['pinsel', 62, 36], ['klopfen', 99, 26], ['schluss', 126, 27]];
  function grundBild() {                             // der Fels um die Grube, mit einer Mulde für die Wand
    return stoff('graben_grund', () => {
      const R = relief(480, 320), P = P6('#1c1c38', '#2a2a4c', '#3a3a62', '#50507c', '#6c6c98', '#9090b8'), a = WX * 2, b = WY * 2, c = a + B * F, d = b + H * F; for (let y = 0; y < 320; y++) for (let x = 0; x < 480; x++) { const i = y * 480 + x, aus = Math.max(a - x, x - c, b - y, y - d); R.M[i] = P; R.H[i] = 12 + rausch2(x, y, 34, 3) * 10 + rausch2(x, y, 11, 5) * 4 - (aus < 7 ? (7 - aus) * 1.7 : 0) + (y < 48 ? 3 : 0); }
      const bild = R.bild(41, { ohne: 1, rau: 0.14 }), x = bild.getContext('2d'); for (const [px, py, r, q] of [[474, 312, 9, 0], [458, 318, 7, 1], [5, 316, 7, 3], [372, 5, 7, 1], [388, 3, 9, 0], [404, 6, 6, 3]]) { const m = { x }; m.x.fillStyle = 'rgba(8,6,20,0.4)'; m.x.beginPath(); m.x.ellipse(px + 2, py + 4, r, r * 0.6, 0, 0, 7); m.x.fill(); knolle(m, px, py, r, r * 0.72, BIO_PILZ[q], px, {}); } return bild;
    });
  }
  const FINGER = { fn: null, zieh: null, an: null, los: -9 }, wischt = () => FINGER.an !== null || bildNr - FINGER.los < 3;      // graben braucht den Finger schon beim Aufsetzen und beim Wischen, nicht erst beim Loslassen
  const imBild = (e) => { const r = VOLL.flaeche().getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 240, (e.clientY - r.top) / r.height * 160]; };
  document.addEventListener('pointerdown', (e) => { if (!FINGER.fn || (e.target && e.target.closest && e.target.closest('[data-t],#update')) || (e.pointerType === 'mouse' && e.button !== 0)) return; FINGER.an = e.pointerId; FINGER.fn(...imBild(e)); });
  document.addEventListener('pointermove', (e) => { if (FINGER.zieh && FINGER.an === e.pointerId) FINGER.zieh(...imBild(e)); });
  for (const n of ['pointerup', 'pointercancel']) document.addEventListener(n, (e) => { if (FINGER.an === e.pointerId) { FINGER.an = null; FINGER.los = bildNr; } }); if (typeof addEventListener === 'function') addEventListener('blur', () => { FINGER.an = null; });

  // ---------- Das Spiel ----------
  let WERKZEUG = 'hammer'; const AUA = ['Aua.', 'Unerhört.', 'Hmpf.', 'Das merkt es sich.', 'Muss das sein?'];
  const tonFuer = (d) => d.art === 'stein' ? MELODIE_TON[SCHLAEFER[d.id].lied[0]] : d.art === 'freund' ? MELODIE_TON[FREUND_LIED[0]] : d.art === 'tafel' ? 64 : d.art === 'item' ? 76 : 69;
  function spiel(G, merke) {                        // merke: schreibt nach jedem Schlag in den Stand, wie weit die Wand ist
    const M = wandMaler(G), rohr = SP.beutel.graben_rohr > 0, hilfe = !stand().geuebt; let t = 0, cx = 4, cy = 3, taste = false, hieb = null, welle = 1, wackel = 0, ende = null, zu = 0, letzt = '', fertig = false, warn = Math.floor(G.riss / 25); const krumen = [], ringe = [], worte = [], klang = [];
    const zack = Array.from({ length: 41 }, (_, i) => [4 + i * 5.8, 12.5 + (hashI(i, G.seed, 5) - 0.5) * 11]), aeste = [3, 8, 12, 17, 21, 26, 30, 35].map((i, n) => { const L = [zack[i]]; for (let q = 0; q < 5; q++) L.push([L[q][0] + (hashI(q, i, 7) - 0.5) * 11, L[q][1] + 4 + hashI(i, q, 9) * 5]); return [i / 40, L]; });
    const linie = (L, bis) => { ctx.beginPath(); L.slice(0, bis).forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); }, kru = (x, y, n, q, kraft) => { for (let i = 0; i < n; i++) { const w = Math.random() * 6.283, v = (0.3 + Math.random()) * kraft; krumen.push({ x: WX + (x + 0.5) * FL + (Math.random() - 0.5) * 9, y: WY + (y + 0.5) * FL + (Math.random() - 0.5) * 9, vx: Math.cos(w) * v, vy: Math.sin(w) * v - 0.6 * kraft, t: 18 + Math.random() * 16, g: Math.random() < 0.3 ? 2 : 1, c: hexVon(LAGE[Math.max(0, q)][1 + Math.floor(Math.random() * 4)]) }); } };
    const antwort = (n, voll) => { const d = G.ding[n]; if (!d || d.frei) return; const s = tonFuer(d); ringe.push({ d, t: 0, voll }); ton(s, 0.7, 'sine', 0.1); ton(s - 12, 0.5, 'triangle', 0.06); }, anklopfen = () => { welle = 0; ton(40, 0.12, 'triangle', 0.14); ton(28, 0.2, 'sine', 0.12); for (const d of G.ding) d.da = 0; };
    const f = {
      merk: 'grabspiel', G, zeiger: () => cy * B + cx, werkzeug: () => WERKZEUG, bereit: () => welle < 0 && !ende, tipp() { },
      setz(n) { if (n === 'schluss') return f.aufhoeren(); if (n === 'klopfen') { if (ende || welle >= 0) return; if (!rohr && !G.treu) G.riss = Math.min(RISS, G.riss + KOST.klopfen); anklopfen(); if (G.riss >= RISS) f.vorbei('zu'); else if (merke) merke(); return; } if (WERKZEUG !== n) { WERKZEUG = n; ton(n === 'hammer' ? 52 : 71, 0.06, 'triangle', 0.08); } },
      hau(x, y) {
        if (ende || welle >= 0 || x < 0 || y < 0 || x >= B || y >= H) return null; cx = x; cy = y; const mit = WERKZEUG, vor = G.tiefe[y * B + x], e = schlag(G, x, y, mit); hieb = { x, y, mit, t: 0 }; if (e.luft) return e; M.neu(e.weg.map(q => [q[0], q[1]]));
        for (const [a, b, v] of e.weg) kru(a, b, mit === 'hammer' ? 3 + v * 2 : 3, Math.min(6, G.tiefe[b * B + a] + v), mit === 'hammer' ? 1.5 : 0.7);
        if (mit === 'hammer') { wackel = 7; if (e.hart) { ton(88, 0.16, 'square', 0.05); ton(95, 0.1, 'triangle', 0.06); worte.push({ x, y, t: 0, s: 'Klonk.' }); for (let i = 0; i < 6; i++) krumen.push({ x: WX + (x + 0.5) * FL, y: WY + (y + 0.5) * FL, vx: (Math.random() - 0.5) * 3, vy: -Math.random() * 2.4, t: 12, g: 1, c: '#ffe49a' }); } else { ton(34 + vor * 2, 0.1, 'triangle', 0.16); ton(24, 0.12, 'sawtooth', 0.04); } } else if (!e.hart) ton(90 - vor, 0.05, 'triangle', 0.035); else ton(93, 0.04, 'square', 0.02);
        if (e.hohl === 2 && !e.frei.length) { const d = G.ding[e.wer], s = tonFuer(d); ton(s, mit === 'hammer' ? 0.5 : 0.24, 'sine', mit === 'hammer' ? 0.11 : 0.05); klang.push({ x, y, t: 0, k: 1 }); } else if (e.hohl === 1 && mit === 'hammer') { ton(tonFuer(G.ding[e.wer]) - 12, 0.3, 'sine', 0.06); klang.push({ x, y, t: 0, k: 0.5 }); }
        if (e.aua !== null) { ton(47, 0.18, 'square', 0.05); ton(43, 0.26, 'square', 0.05); worte.push({ x, y, t: 0, s: AUA[zufall(AUA.length)] }); G.ding[e.aua].laune = 30; }
        for (const n of e.frei) { const d = G.ding[n], s = tonFuer(d); d.t = 0; [0, 4, 7, 12].forEach((q, i) => ton(s + q, 0.5 + i * 0.1, 'triangle', 0.06)); worte.push({ x: d.x + (formVon(d)[0].length - 1) / 2, y: d.y, t: 0, s: nameVon(d) + '!', gut: 1 }); for (const [a, b] of d.z) for (let i = 0; i < 3; i++) krumen.push({ x: WX + (d.x + a + Math.random()) * FL, y: WY + (d.y + b + Math.random()) * FL, vx: (Math.random() - 0.5) * 0.8, vy: -0.3 - Math.random() * 0.8, t: 30 + Math.random() * 20, g: 1, c: '#fff2b0', leicht: 1 }); }
        const q = Math.floor(G.riss / 25); if (q > warn) { warn = q; ruettleWand(q); } if (e.alle) f.vorbei('alle'); else if (e.zu) f.vorbei('zu'); else if (merke) merke(); return e;
      },
      vorbei(w) { ende = w; zu = 0; taste = false; FINGER.fn = FINGER.zieh = null; if (w === 'zu') { for (let i = 0; i < 4; i++) ton(26 + i * 3, 1.1, 'sawtooth', 0.07); } else if (w === 'alle') [60, 64, 67, 72, 76].forEach((q, i) => { wartende.push({ n: 8 + i * 6, r: () => ton(q, 0.5, 'triangle', 0.09) }); }); },
      async aufhoeren() { if (ende || welle >= 0 || fertig) return; if (!G.schlaege) { klick(); return f.schluss('ab'); } FINGER.fn = FINGER.zieh = null; const L = G.ding.filter(d => d.frei).length, ja = await frage(L ? 'Aufhören? Was frei liegt, kommt mit. Die Wand ruht dann bis morgen.' : G.treu ? 'Aufhören? Es liegt noch gar nichts frei.' : 'Aufhören? Es liegt noch gar nichts frei, und die Wand ruht dann bis morgen.'); if (ja) f.schluss('auf'); else haken(); },
      schluss(w) { if (fertig) return; fertig = true; FINGER.fn = FINGER.zieh = null; ZIEH.tipp = null; f.fertig(w); },
      taste(k) {
        if (ende) { if (zu > 40 && (k === 'a' || k === 'b')) f.schluss(ende); return; } if (welle >= 0 || (k in TASTE4 && wischt())) return; taste = true; if (k === 'b') return f.aufhoeren(); if (k === 'm') return f.setz(WERKZEUG === 'hammer' ? 'pinsel' : 'hammer');
        if (k === 'a') { if (cx === B) return f.setz(KNOPF[Math.min(3, Math.round(cy / 2))][0]); return void f.hau(cx, cy); }
        if (k === 'left') cx = Math.max(0, cx - 1); else if (k === 'right') cx = Math.min(B, cx + 1); else if (k === 'up') cy = cx === B ? Math.max(0, (Math.round(cy / 2) - 1) * 2) : Math.max(0, cy - 1); else if (k === 'down') cy = cx === B ? Math.min(6, (Math.round(cy / 2) + 1) * 2) : Math.min(H - 1, cy + 1);
        if (cx < B && WERKZEUG === 'pinsel' && gehalten.a) f.hau(cx, cy); else ton(80, 0.02, 'square', 0.02);
      },
      zeichne() {
        t++; if (welle >= 0) { welle++; const r = welle * 4.4; for (const d of G.ding) if (!d.da && !d.frei) { const x = (d.x + 1) * FL - B * FL / 2, y = (d.y + 1) * FL - H * FL / 2; if (Math.hypot(x, y) < r - 14) { d.da = 1; antwort(G.ding.indexOf(d), 1); } } if (welle > 46) { welle = -1; } }
        const wx = wackel > 0 ? (wackel % 2 ? 1 : -1) * wackel * 0.18 : 0; if (wackel > 0) wackel--; if (wx) mb(grundBild(), 0, 0); ctx.save(); ctx.translate(wx, 0); mb(grundBild(), 0, 0); mb(M.c, WX, WY);
        for (const d of G.ding) if (d.frei) { d.t = (d.t || 0) + 1; const b = bildVon(d), a = Math.min(1, d.t / 14), hub = Math.sin(a * Math.PI) * 5, w = d.laune > 0 ? (d.laune-- % 4 < 2 ? 0.7 : -0.7) : 0, g = ctx.createRadialGradient(WX + d.x * FL + b.width / 4, WY + d.y * FL + b.height / 4, 2, WX + d.x * FL + b.width / 4, WY + d.y * FL + b.height / 4, 12 + b.width / 4); g.addColorStop(0, 'rgba(255,226,140,' + (0.34 + 0.1 * Math.sin(t / 14)).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,220,140,0)'); ctx.fillStyle = g; ctx.fillRect(WX + d.x * FL - 14, WY + d.y * FL - 14, b.width / 2 + 28, b.height / 2 + 28); mb(b, WX + d.x * FL + w, WY + d.y * FL - hub); }
        for (let i = ringe.length - 1; i >= 0; i--) { const q = ringe[i], d = q.d, w = formVon(d)[0].length, h = formVon(d).length, x = WX + (d.x + w / 2) * FL, y = WY + (d.y + h / 2) * FL, a = Math.sin(Math.min(1, q.t / 46) * Math.PI), r = 10 + Math.max(w, h) * 5; if (++q.t > 46) { ringe.splice(i, 1); continue; } const warm = d.art === 'stein' || d.art === 'freund', g = ctx.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, (warm ? 'rgba(255,206,110,' : 'rgba(150,232,255,') + (0.75 * a).toFixed(3) + ')'); g.addColorStop(1, 'rgba(180,220,255,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); if (rohr) { ctx.globalAlpha = 0.7 * a; mb(schattenriss(bildVon(d), 'grabenhell' + d.art + d.id, '#eafaff'), WX + d.x * FL, WY + d.y * FL); ctx.globalAlpha = 1; } }
        if (welle >= 0) { ctx.save(); ctx.beginPath(); ctx.rect(WX, WY, B * FL, H * FL); ctx.clip(); ctx.strokeStyle = 'rgba(255,248,220,' + Math.max(0, 0.6 - welle / 80).toFixed(3) + ')'; ctx.lineWidth = 2; for (const q of [0, 9]) if (welle * 4.4 > q) { ctx.beginPath(); ctx.arc(WX + B * FL / 2, WY + H * FL / 2, welle * 4.4 - q, 0, 7); ctx.stroke(); } ctx.restore(); }
        for (let i = klang.length - 1; i >= 0; i--) { const q = klang[i]; if (++q.t > 22) { klang.splice(i, 1); continue; } ctx.strokeStyle = 'rgba(255,240,180,' + (q.k * (1 - q.t / 22) * 0.9).toFixed(3) + ')'; ctx.lineWidth = 1.2; for (const o of [0, 5]) if (q.t * 0.7 > o) { ctx.beginPath(); ctx.arc(WX + (q.x + 0.5) * FL, WY + (q.y + 0.5) * FL, 3 + q.t * 0.7 - o, 0, 7); ctx.stroke(); } }
        // der Riss: läuft von links nach rechts durch den Sturz und schickt Äste in die Wand
        const ra = G.riss / RISS, bis = 1 + Math.round(ra * 40); if (bis > 1) { ctx.lineJoin = 'round'; ctx.lineCap = 'round'; const Z = [[zack, bis]].concat(aeste.filter(([v]) => ra > v).map(([v, L]) => [L, 1 + Math.min(5, Math.round((ra - v) * 14))])); for (const [c, w, o] of [['rgba(150,148,196,0.7)', 2.6, 0.7], ['#0a0818', 2.2, 0], [ra > 0.75 && t % 30 < 15 ? '#7a2c2c' : '#1c1430', 0.8, 0]]) { ctx.strokeStyle = c; ctx.translate(0, o); Z.forEach(([L, n], i) => { ctx.lineWidth = w * (i ? 0.6 : 1); linie(L, n); ctx.stroke(); }); ctx.translate(0, -o); } if (ra > 0.5 && t % Math.max(3, Math.round(16 - ra * 14)) === 0) { const p = zack[zufall(bis)]; krumen.push({ x: p[0], y: p[1], vx: 0, vy: 0.6, t: 26, g: 1, c: '#8c8cb0' }); } }
        if (hieb && ++hieb.t < 14) { const q = hieb, x = WX + (q.x + 0.5) * FL, y = WY + (q.y + 0.5) * FL; if (q.mit === 'hammer') { const n = q.t < 3 ? -2 : q.t < 6 ? 1 : 0; mb(hammerBild(n), x - 17 + (n < 0 ? 3 : 0), y - 1 - 18 + (n < 0 ? -4 : 0)); } else mb(pinselBild(q.t % 6 < 3 ? -1 : 1), x - 6 + Math.sin(q.t) * 2, y - 24); }
        for (let i = krumen.length - 1; i >= 0; i--) { const p = krumen[i]; p.x += p.vx; p.y += p.vy; p.vy += p.leicht ? -0.01 : 0.16; if (--p.t < 0) { krumen.splice(i, 1); continue; } ctx.fillStyle = p.c; ctx.globalAlpha = Math.min(1, p.t / 8); ctx.fillRect(Math.round(p.x * 2) / 2, Math.round(p.y * 2) / 2, p.g, p.g); } ctx.globalAlpha = 1;
        if (taste && !ende && welle < 0 && cx < B) goldRahmen(WX + cx * FL - 0.5, WY + cy * FL - 0.5, FL + 1, FL + 1);
        KNOPF.forEach(([n, y, h], i) => { const an = n === WERKZEUG, z = taste && cx === B && Math.min(3, Math.round(cy / 2)) === i; mb(holzTafel(90, h * 2, an, i), PX, y); if (n === 'hammer') mb(hammerBild(0), PX + 9, y + 2); else if (n === 'pinsel') mb(pinselBild(0), PX + 9, y + 3); else mt(n === 'klopfen' ? 'Klopfen' : 'Fertig', PX + 22.5, y + h / 2 - 5.5, { a: 'center', g: 8, c: '#ffe9c0' }); if (an) goldRahmen(PX - 0.5, y - 0.5, 46, h + 1); if (z) { ctx.strokeStyle = '#fff6d8'; ctx.lineWidth = 1; ctx.strokeRect(PX - 1, y - 1, 47, h + 2); } });
        for (let i = worte.length - 1; i >= 0; i--) { const q = worte[i]; if (++q.t > (q.gut ? 60 : 36)) { worte.splice(i, 1); continue; } const w = breite(q.s, q.gut ? 8 : 7) / 2, x = Math.max(WX + w + 2, Math.min(WX + B * FL - w - 2, WX + (q.x + 0.5) * FL)), y = Math.max(WY + (hilfe && G.schlaege < 9 ? 1 : -4), WY + q.y * FL - 6 - Math.min(9, q.t * 0.4)); ctx.globalAlpha = Math.min(1, (q.gut ? 60 - q.t : 36 - q.t) / 10); tx(q.s, x, y, { a: 'center', g: q.gut ? 8 : 7, fett: true, c: q.gut ? '#fff2b8' : '#ffffff', schatten: '#1a1024' }); ctx.globalAlpha = 1; }
        if (hilfe && !ende && welle < 0 && G.schlaege < 9) { const q = Math.floor(G.schlaege / 3), x = q ? 92 : WX + 6, b = q ? 145 : B * FL - 12; kasten(x, 0, b, 26); [['Antippen oder A: zuschlagen.', 'Wo es hohl klingt, liegt etwas.'], ['Links oben wächst ein Riss.', 'Ist er durch, macht die Wand zu.'], ['Der Pinsel schont die Wand.', 'Mit dem Finger kann er wischen.']][q].forEach((z, i) => tx(z, x + b / 2, 3 + i * 10, { a: 'center', g: 7, c: i ? TINTE2 : TINTE })); }      // ab dem dritten Schlag rückt der Kasten nach rechts und gibt den Riss frei
        ctx.restore();
        if (ende) { zu++; if (ende === 'zu') { if (zu < 46) { wackel = 4; for (let i = 0; i < 4; i++) krumen.push({ x: WX + Math.random() * B * FL, y: 8 + Math.random() * 14, vx: (Math.random() - 0.5) * 0.6, vy: 1 + Math.random() * 2, t: 40, g: 1 + zufall(3), c: hexVon(LAGE[2 + zufall(4)][1 + zufall(3)]) }); if (zu % 4 === 0) { for (let i = 0; i < B * H; i++) if ((G.wer[i] < 0 || !G.ding[G.wer[i]].frei) && !G.hart[i] && Math.random() < 0.3 && G.tiefe[i] < 5) G.tiefe[i]++; M.alles(); } } if (zu === 12) worte.splice(0, 99, { x: 4.5, y: 3, t: -24, s: 'Die Wand macht zu.', gut: 1 }); } else if (zu === 10) worte.splice(0, 99, { x: 4.5, y: 0.4, t: -10, s: 'Alles frei!', gut: 1 }); if (zu > (ende === 'zu' ? 100 : 84)) f.schluss(ende); }
      },
    };
    const ruettleWand = (n) => { wackel = 12; ton(30, 0.4, 'sawtooth', 0.04 + n * 0.012); ton(33, 0.5, 'triangle', 0.08); };
    const amFeld = (px, py) => [Math.floor((px - WX) / FL), Math.floor((py - WY) / FL)], oben = () => UI[UI.length - 1] === f;
    function haken() { FINGER.fn = (px, py) => { if (!oben()) return; taste = false; letzt = ''; if (px >= PX - 3) { for (const [n, y, h] of KNOPF) if (py >= y - 1 && py < y + h + 1) return f.setz(n); return; } const [x, y] = amFeld(px, py); if (x < 0 || x >= B || y < 0 || y >= H) return; letzt = x + ',' + y; f.hau(x, y); }; FINGER.zieh = (px, py) => { if (!oben() || WERKZEUG !== 'pinsel' || !letzt) return; const [x, y] = amFeld(px, py), k = x + ',' + y; if (k === letzt || x < 0 || x >= B || y < 0 || y >= H) return; letzt = k; f.hau(x, y); }; }
    haken(); anklopfen(); return fenster(f);
  }

  // ---------- Nach dem Graben: alles, was frei war, auf einem Tuch ----------
  function verbuche(L) {                             // alles auf einmal in Beutel und Buch, erst danach wird gezeigt. Gibt zurück, was neu ist
    const g = stand(), neu = L.map(d => { if (d.art === 'ding') { const n = !g.f[d.id]; g.f[d.id] = (g.f[d.id] || 0) + 1; gib('fund_' + d.id, 1); return n; } if (d.art === 'item') { gib(d.id, 1); return false; } if (d.art === 'tafel') { g.tafel |= 1 << d.id; return true; } if (d.art === 'freund') { g.freund = 2; return true; } const k = 'stein_' + d.id, n = !g.f[k]; g.f[k] = (g.f[k] || 0) + 1; gib(steinId(d.id), 1); return n; });
    g.n++; g.frei = (g.frei || 0) + L.length; const steine = L.filter(d => d.art === 'stein'); g.seit = steine.length ? 0 : g.seit + 1; g.seitArt = L.some((d, i) => d.art === 'stein' && neu[i]) ? 0 : g.seitArt + 1; g.seitTafel = L.some(d => d.art === 'tafel') ? 0 : g.seitTafel + 1; return neu;
  }
  const satzVon = (d) => d.art === 'ding' ? DINGE[d.id].text : d.art === 'item' ? ITEMS[d.id].text : d.art === 'tafel' ? 'Ein Stück von einem Bild. ' + (tafelGanz() ? 'Es war das letzte. Stollen sollte das sehen.' : stuecke(stand().tafel) + ' von 6 hast du.') : d.art === 'freund' ? 'Er ist ganz leicht. Stollen wartet.' : SCHLAEFER[d.id].text + (stand().wach ? '' : ' Frau Quinte im Pilzgarten versteht etwas von Tönen. Vielleicht auch von Schläfern.');
  function ausbeute(L, neu) {
    let i = Math.max(0, neu.indexOf(true)), t = 0; const n = L.length, X = (q) => 120 + (q - (n - 1) / 2) * 46;
    return fenster({
      merk: 'grabfund', L, neu, zeiger: () => i,
      zeichne() {
        t++; ctx.fillStyle = 'rgba(20,14,34,0.55)'; ctx.fillRect(0, 0, 240, 160); kasten(22, 14, 196, 132); mb(typBuehne('fels', 372, 104), 27, 19);
        L.forEach((d, q) => { const b = bildVon(d), auf = Math.min(1, Math.max(0, t - q * 7) / 10), s = Math.min(1, 42 / (b.width / 2), 40 / (b.height / 2)) * (1.3 - 0.3 * auf), w = b.width / 2 * s, h = b.height / 2 * s, y = 66 - h - (q === i ? Math.abs(Math.sin(t / 16)) * 1.6 : 0); if (auf <= 0) return; ctx.globalAlpha = auf; if (q === i) { const g = ctx.createRadialGradient(X(q), 48, 2, X(q), 48, 28); g.addColorStop(0, 'rgba(255,226,140,0.6)'); g.addColorStop(1, 'rgba(255,226,140,0)'); ctx.fillStyle = g; ctx.fillRect(X(q) - 23, 20, 46, 50); } schattenOval(X(q), 66, Math.max(5, w * 0.42), 2); ctx.drawImage(b, X(q) - w / 2, y, w, h); if (neu[q]) { mb(stoff('graben_neu', () => { const m = mal(44, 20, 2); m.re(2, 2, 40, 16, '#c84438'); m.re(2, 2, 40, 2, '#ee7c5e'); m.re(2, 16, 40, 2, '#8a2a24'); return umriss(m.c, '#4a1a20'); }), X(q) - 11, 19); tx('Neu!', X(q), 19.5, { a: 'center', g: 6.5, c: '#fff6d8' }); } ctx.globalAlpha = 1; });
        const d = L[i]; tx(nameVon(d), 120, 75, { a: 'center', g: 9, fett: true, c: TINTE }); umbruch(satzVon(d), 176, 7.5).slice(0, 4).forEach((z, q) => tx(z, 120, 89 + q * 9.4, { a: 'center', g: 7.5, c: TINTE2 })); mb(holzTafel(128, 28, true, 2), 88, 128); mt('Einpacken', 120, 129.5, { a: 'center', g: 7.5, c: '#fff6d8' });
      },
      tipp(px, py) { if (t < 12) return; if (py < 72) for (let q = 0; q < n; q++) if (Math.abs(px - X(q)) < 23) { if (i !== q) ton(76, 0.03, 'square', 0.03); i = q; return; } if (py > 122) { klick(); this.fertig(); } },
      taste(k) { if (t < 12) return; if (k === 'left' || k === 'right') { i = (i + (k === 'left' ? n - 1 : 1)) % n; ton(76, 0.03, 'square', 0.03); } else if (k === 'a' || k === 'b') { klick(); this.fertig(); } },
    });
  }
  // Was in einer Wand liegt, steht fest, sobald man sie einmal offen hatte: Weggehen und Wiederkommen würfelt nicht neu, und angeklopft bleibt angeklopft.
  // Auch mitten im Graben: T hält die Tiefe aller Felder, n die Schläge, r den Riss. Wer neu lädt, findet die Wand so vor, wie er sie verlassen hat
  function wandHeute(key, seed) {
    const g = stand(), t = tagNr(); for (const k in g.auf) if (g.auf[k].t !== t) delete g.auf[k]; if (g.auf[key] && !seed) { const m = g.auf[key]; if (m.L.some(d => d.art === 'tafel' && g.tafel >> d.id & 1)) delete m.T; m.L = m.L.map(d => d.art !== 'tafel' || !(g.tafel >> d.id & 1) ? d : { art: 'ding', id: DING_IDS.find(i => !DINGE[i].selten && !m.L.some(q => q.id === i)) }); return m; }
    g.auf[key] = { t, s: seed || 1 + zufall(1e6), L: wuerfle(g), r: 0 }; speichern(true); return g.auf[key];
  }
  async function graben_(key, seed) {
    const g = stand(), gold = freund(key), [o, n] = key.split(':'), M = gold ? { L: [{ art: 'freund', id: 'freund' }], s: seed || 1 + zufall(1e6), r: 0 } : wandHeute(key, seed), G = wandNeu(M.L, M.s, { treu: gold }); G.riss = M.r; if (M.T) { for (let i = 0; i < B * H; i++) G.tiefe[i] = +M.T[i]; G.schlaege = M.n; for (const d of G.ding) d.frei = d.z.every(([a, b]) => !G.tiefe[(d.y + b) * B + d.x + a]) ? 1 : 0; } if (gold) await sag('Diese Wand ist wärmer als die anderen. Sie rieselt nicht. Sie hält still.');
    const w = await spiel(G, gold ? null : () => { M.r = G.riss; M.n = G.schlaege; M.T = G.tiefe.join(''); speichern(true); }); if (w === 'ab') { M.r = G.riss; return; } delete g.auf[key]; const L = G.ding.filter(d => d.frei).map(d => ({ art: d.art, id: d.id })); g.geuebt = 1; if (gold && !L.length) return sag('Du lässt die Wand, wie sie ist. Sie wartet. Das kann sie.');
    if (!gold) g.t[key] = tagNr(); for (const k in g.t) if (g.t[k] < tagNr()) delete g.t[k]; const [x, y] = STELLEN[o][n], neu = verbuche(L); if (w === 'zu') g.zu = (g.zu || 0) + 1; staub(x, y, 14, ['#8c8cb0', '#cca47e', '#5e6694'], 0.8);
    if (!L.length) return sag(['Nur Staub. Aber sehr alter.', 'Diesmal behält die Wand alles für sich.', 'Außer Staub nichts. Der Staub sieht zufrieden aus.'][zufall(3)]);
    ton(79, 0.2, 'square', 0.05); await ausbeute(L, neu); { const T = L.filter(d => d.art === 'ding' || d.art === 'stein'); if (T.length) kurzmeldung(T.length > 1 ? T.length + ' Funde liegen in der Truhe.' : nameVon(T[0]) + ' liegt in der Truhe.'); } if (tafelGanz() && !g.freund && !g.gesagt) { g.gesagt = 1; await sag('Die sechs Stücke passen aneinander. Es ist ein Bild mit einem Helm darauf. Stollen hat so einen.'); }
    if (hatLohn()) await sag('Das Grabbuch ist voll. Stollen wird sich setzen müssen.');
  }

  // ---------- Wecken: Der Stein summt vor, man spielt nach. Drei, vier, fünf Töne ----------
  const PFEIL = ['left', 'up', 'down', 'right'], TASTE4 = { left: 0, up: 1, down: 2, right: 3 }, KFARBE = [['#1c3a6c', '#2c6ab0', '#54a8e8', '#a0dcff', '#f4ffff'], ['#4a1c6c', '#8234a8', '#c060e0', '#eca8ff', '#fff0ff'], ['#7a4a14', '#b87c1c', '#eeb636', '#ffe07a', '#fffbdc'], ['#14502c', '#1e8444', '#40c068', '#98f0a0', '#f0fff0']].map(L => L.map(farbe3)), FREUND_LIED = [1, 2, 3, 2, 0];
  function kristallBild(n, an) { return stoff('graben_kr' + n + an, () => { const m = mal(72, 84, n + 3), Q = KFARBE[n], c = (i) => 'rgb(' + Q[Math.min(4, i + (an ? 1 : 0))].join() + ')'; m.el(36, 76, 30, 6, 'rgba(8,6,24,0.5)'); for (const [x, w, h, s] of [[8, 15, 34, -5], [49, 15, 38, 6], [18, 15, 52, -2], [40, 15, 48, 2], [26, 20, 66, 0]]) { const a = x + s, u = 78; vieleck(m, [[x, u], [x + w, u], [a + w, u - h], [a + w / 2, u - h - 9], [a, u - h]], c(2)); vieleck(m, [[x, u], [x + w * 0.38, u], [a + w * 0.4, u - h + 4], [a + w / 2, u - h - 9], [a, u - h]], c(3)); vieleck(m, [[x + w * 0.72, u], [x + w, u], [a + w, u - h], [a + w * 0.72, u - h + 3]], c(1)); m.li(x + w * 0.4, u - 3, a + w * 0.4, u - h + 4, c(4)); } return umriss(m.c, '#120c26'); }); }
  function weckGrund() { return stoff('graben_weck', () => { const m = mal(480, 320, 7), P = P6('#141430', '#1e1e42', '#2a2a56', '#3a3a6c', '#505086', '#7070a4'), im = m.x.createImageData(480, 320), D = im.data; for (let y = 0; y < 320; y++) for (let x = 0; x < 480; x++) { const d = Math.hypot((x - 240) / 270, (y - 128) / 170), boden = y > 206 + Math.sin(x / 40) * 3, v = boden ? 0.62 - Math.abs(x - 240) / 700 + (rausch2(x, y * 2, 9, 5) - 0.5) * 0.4 - (y - 206) / 420 : 0.74 - d * 0.62 + (rausch2(x, y, 26, 3) - 0.5) * 0.4 + (rausch2(x, y, 7, 9) - 0.5) * 0.14, q = tonVon(P, v, x, y, 0.8), i = (y * 480 + x) * 4; D[i] = q[0]; D[i + 1] = q[1]; D[i + 2] = q[2]; D[i + 3] = 255; } m.x.putImageData(im, 0, 0); for (let i = 0; i < 13; i++) { const s = i % 2 ? 1 : 0, x = s ? 480 - hashI(i, 3, 5) * 74 : hashI(i, 3, 5) * 74, y = 212 - hashI(i, 5, 7) * 70 + (i % 3) * 14, r = 12 + hashI(i, 9, 3) * 20; for (let j = 0; j < 40; j++) m.re(x - 4 + j / 14, y + j, 8, 1, j % 5 ? '#847a98' : '#5a5070'); knolle(m, x, y, r, r * 0.62, BIO_PILZ[i % 4], i, {}); } return m.c; }); }
  function wecken(name, o) {                         // o.freund: Stollens Lied. Der letzte Ton fehlt ihm, den muss man suchen
    o = o || {}; const lied = o.freund ? FREUND_LIED : SCHLAEFER[name].lied, nr = wesenNr(name), stein = steinBild(name, 108), K4 = [0, 0, 0, 0], notes = [], split = [], X = (n) => 9 + n * 56; let t = 0, runde = 0, phase = 'warte', i = 0, uhr = -26, fehler = 0, ruck = 0, wach = 0, fertig = false, wort = 'Pst. Hör zu.', versuch = 0, z = 0;
    const laenge = () => 3 + runde, klingt = (n, laut) => { K4[n] = 26; ton(MELODIE_TON[n], 0.8, 'sine', laut || 0.13); ton(MELODIE_TON[n] + 12, 0.4, 'triangle', 0.03); notes.push({ x: X(n) + 27, y: 104, t: 0, n }); };
    const f = {
      merk: 'wecken', name, phase: () => phase, lied: () => lied.slice(0, laenge()), stelle: () => i, runde: () => runde, zeiger: () => runde * 10 + i,
      spiele(n) {
        if (phase !== 'du') return; klingt(n); uhr = 0; if (lied[i] === n) { i++; ruck = 6; if (i < laenge()) return; phase = 'gut'; uhr = 0; fehler = Math.max(0, fehler - 1); for (let q = 0; q < 14; q++) split.push({ x: 120 + (Math.random() - 0.5) * 40, y: 50 + Math.random() * 30, vx: (Math.random() - 0.5) * 2, vy: -Math.random() * 2, t: 30, c: hexVon(farbe3(SCHLAEFER[name].ton[1 + zufall(4)])) }); wort = runde < 2 ? ['Da hat sich etwas bewegt.', 'Der Stein summt mit.'][runde] : ''; return; }
        if (o.freund && i === 4) { versuch++; wort = ['Nein, der war es nicht. Er schläft weiter.', 'Fast. Vielleicht. Weiter suchen.', 'Dann muss es der sein, der noch übrig ist.'][Math.min(2, versuch - 1)]; ton(38, 0.3, 'triangle', 0.06); return; }
        phase = 'falsch'; uhr = 0; fehler++; ton(38, 0.5, 'sawtooth', 0.05); wort = fehler > 3 ? 'Er dreht sich noch einmal um.' : ['Schief. Er zieht die Stirn kraus.', 'Knapp daneben. Noch einmal hören.', 'Nicht ganz. Er gibt dir den Ton noch mal.'][fehler - 1];
      },
      schluss(w) { if (fertig) return; fertig = true; FINGER.fn = null; ZIEH.tipp = null; f.fertig(w); }, tipp() { },
      taste(k) { if (phase === 'wach') { if (uhr > 90 && (k === 'a' || k === 'b')) f.schluss(true); return; } if (k === 'b') return f.schluss(false); if (k in TASTE4 && !wischt()) f.spiele(TASTE4[k]); },
      zeichne() {
        t++; uhr++; if (phase === 'warte' && uhr > 0) { phase = 'vor'; i = 0; uhr = 0; wort = 'Hör zu.'; } else if (phase === 'vor') { const n = o.freund && runde === 2 ? 4 : laenge(); if (uhr % 26 === 1) { const q = Math.floor(uhr / 26); if (q < n) klingt(lied[q], 0.11); else { phase = 'du'; i = 0; uhr = 0; wort = o.freund && runde === 2 ? 'Und der letzte? Den weiß er nicht mehr.' : 'Jetzt du.'; } } } else if (phase === 'gut' && uhr > 48) { if (runde === 2) { phase = 'wach'; uhr = 0; [60, 64, 67, 72, 76, 79].forEach((q, n) => wartende.push({ n: 4 + n * 5, r: () => ton(q, 0.7, 'triangle', 0.09) })); } else { runde++; phase = 'vor'; uhr = 0; i = 0; wort = 'Und jetzt ein Stück mehr.'; } } else if (phase === 'falsch' && uhr > 56) { if (fehler > 3) return f.schluss(false); phase = 'vor'; uhr = 0; i = 0; }
        mb(weckGrund(), 0, 0); const lv = phase === 'wach' ? 3 : runde + (phase === 'gut' ? 1 : 0), g = ctx.createRadialGradient(120, 62, 4, 120, 62, 62); g.addColorStop(0, 'rgba(255,226,150,' + (0.1 + lv * 0.13 + 0.05 * Math.sin(t / 20)).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,220,150,0)'); ctx.fillStyle = g; ctx.fillRect(50, 0, 140, 126); schattenOval(120, 104, 26, 4);
        if (ruck > 0) ruck--; const w = ruck ? Math.sin(t * 2.2) * ruck * 0.3 : 0, atem = Math.sin(t / 26) * lv * 0.35, Y = 36;
        if (phase !== 'wach' || uhr < 26) { ctx.save(); ctx.translate(120 + w, Y + 68); ctx.scale(1.24 + atem / 60, 1.24 - atem / 60); ctx.drawImage(stein, -27, -54, 54, 54); ctx.restore(); if (lv) { const b = ctx.globalAlpha; ctx.globalAlpha = lv * 0.22 + 0.1 * Math.sin(t / 9); ctx.globalCompositeOperation = 'lighter'; ctx.save(); ctx.translate(120 + w, Y + 68); ctx.scale(1.24, 1.24); ctx.drawImage(stoff('graben_glut' + name, () => { const c = document.createElement('canvas'); c.width = c.height = 108; const x = c.getContext('2d'); x.drawImage(schattenriss(stein, 'grabenglut' + name, '#ffcf6a'), 0, 0); const q = x.getImageData(0, 0, 108, 108), D = q.data; for (let y = 0; y < 108; y++) for (let u = 0; u < 108; u++) { const s = Math.abs(rausch2(u, y, 17, nr) - 0.5) + Math.abs(rausch2(u, y, 7, nr + 2) - 0.5) * 0.35; if (s > 0.085) D[(y * 108 + u) * 4 + 3] = 0; } x.putImageData(q, 0, 0); return c; }), -27, -54, 54, 54); ctx.restore(); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = b; } }
        if (phase === 'wach') { if (uhr === 20) { for (let q = 0; q < 70; q++) split.push({ x: 120 + (Math.random() - 0.5) * 46, y: 44 + Math.random() * 54, vx: (Math.random() - 0.5) * 5, vy: -Math.random() * 4, t: 50, g: 1 + zufall(3), c: SCHLAEFER[name].ton[1 + zufall(4)] }); ton(48, 0.4, 'triangle', 0.14); } if (uhr > 14 && uhr < 44) { ctx.fillStyle = 'rgba(255,246,214,' + (0.9 * (1 - Math.abs(uhr - 24) / 20)).toFixed(3) + ')'; if (Math.abs(uhr - 24) < 20) ctx.fillRect(0, 0, 240, 160); } if (uhr >= 26) { const b = wesenBild(nr, 'f', o.glanz), a = ausschnitt(b), h = uhr < 60 ? Math.abs(Math.sin((uhr - 26) / 34 * Math.PI * 2)) * 8 : 0; ctx.drawImage(b, a.x, a.y, a.w, a.h, 120 - a.w / 2, 105 - a.h - h, a.w, a.h); } if (uhr > 150) f.schluss(true); }
        for (let q = split.length - 1; q >= 0; q--) { const p = split[q]; p.x += p.vx; p.y += p.vy; p.vy += 0.16; if (--p.t < 0) { split.splice(q, 1); continue; } ctx.fillStyle = p.c; ctx.fillRect(Math.round(p.x * 2) / 2, Math.round(p.y * 2) / 2, p.g || 1.5, p.g || 1.5); }
        for (let n = 0; n < 4; n++) { const an = K4[n] > 0 ? K4[n]-- : 0, b = kristallBild(n, an ? 1 : 0); if (an) { const s = ctx.createRadialGradient(X(n) + 27, 134, 2, X(n) + 27, 134, 34), c = KFARBE[n][3].join(); s.addColorStop(0, 'rgba(' + c + ',' + (an / 30).toFixed(3) + ')'); s.addColorStop(1, 'rgba(' + c + ',0)'); ctx.fillStyle = s; ctx.fillRect(X(n) - 7, 100, 68, 60); } ctx.globalAlpha = phase === 'du' || an ? 1 : 0.72; mb(b, X(n) + 9, 113 - (an > 18 ? 2 : 0)); ctx.globalAlpha = 1; const u = X(n) + 27, v = 152; ctx.fillStyle = phase === 'du' ? '#fff6d8' : 'rgba(255,246,216,0.4)'; for (let q = 0; q < 4; q++) { if (n === 0) ctx.fillRect(u - 3 + q, v - q, 1, 2 * q + 1); else if (n === 3) ctx.fillRect(u + 3 - q, v - q, 1, 2 * q + 1); else if (n === 1) ctx.fillRect(u - q, v - 2 + q, 2 * q + 1, 1); else ctx.fillRect(u - q, v + 2 - q, 2 * q + 1, 1); } }
        for (let q = notes.length - 1; q >= 0; q--) { const p = notes[q]; if (++p.t > 40) { notes.splice(q, 1); continue; } const x = p.x + (120 - p.x) * p.t / 52 + Math.sin(p.t / 5) * 2, y = p.y - p.t * 0.9; ctx.globalAlpha = 1 - p.t / 40; ctx.fillStyle = hexVon(KFARBE[p.n][3]); ctx.beginPath(); ctx.ellipse(x, y, 2.4, 1.9, -0.4, 0, 7); ctx.fill(); ctx.fillRect(x + 1.6, y - 8, 0.9, 8); ctx.fillRect(x + 1.6, y - 8, 3.4, 1.4); ctx.globalAlpha = 1; }
        const s = phase === 'wach' ? (uhr > 40 ? (o.freund ? 'Der Kleine' : name) + ' ist wach!' : '') : wort; if (s) { const b = breite(s, 8) + 18, m = Math.min(120, 210 - b / 2); kasten(m - b / 2, 5, b, 16); tx(s, m, 8.5, { a: 'center', c: TINTE }); } if (phase !== 'wach') { for (let n = 0; n < laenge(); n++) { const x = 120 + (n - (laenge() - 1) / 2) * 9; ctx.fillStyle = '#120c26'; ctx.beginPath(); ctx.arc(x, 27, 3, 0, 7); ctx.fill(); ctx.fillStyle = phase === 'gut' || (phase === 'du' && n < i) ? '#ffe07a' : 'rgba(255,255,255,0.28)'; ctx.beginPath(); ctx.arc(x, 27, 2, 0, 7); ctx.fill(); } mb(holzTafel(44, 26, false, 1), 214, 4); mt('B', 225, 5.5, { a: 'center', g: 7.5 }); }
      },
    };
    FINGER.zieh = null; FINGER.fn = (px, py) => { if (UI[UI.length - 1] !== f) return; if (phase === 'wach') { if (uhr > 90) f.schluss(true); return; } if (px > 210 && py < 20) return f.schluss(false); if (py > 98) { const n = Math.floor((px - 8) / 56); if (n >= 0 && n < 4) f.spiele(n); } }; return fenster(f);
  }
  const steineDa = () => ARTEN.filter(a => SP.beutel[steinId(a)] > 0);
  async function weckeStein(wer) {                   // wer: Quinte oder der Klangstein. Wahr, wenn jemand wach ist
    const L = steineDa(); if (!L.length) return false; const r = await wahl(L.map(a => ({ text: SCHLAEFER[a].stein, rechts: SP.beutel[steinId(a)] > 1 ? SP.beutel[steinId(a)] + ' mal' : '' })).concat('Lieber nicht'), { x: 132, w: 106, merk: 'steinwahl' }); if (r < 0 || r >= L.length) return false;
    const a = L[r], g = stand(), S = SCHLAEFER[a], k = neueKreatur(wesenNr(a), S.lv[0] + zufall(S.lv[1] - S.lv[0] + 1)), ja = await wecken(a, { glanz: k.glanz }); if (!ja) { await sag(wer === 'quinte' ? 'Der Stein schläft weiter. Frau Quinte nickt trotzdem. Das war erst die Ouvertüre.' : 'Der Stein schläft weiter. Du kannst es gleich noch einmal versuchen.'); return false; }
    gib(steinId(a), -1); g.w[a] = (g.w[a] || 0) + 1; g.wach = 1; const erst = !SP.gebunden[k.nr], ort = nimmAuf(k); await sag(S.wach); if (erst) await sag('Die Chronik erhält einen neuen Eintrag: ' + a + '.'); await sag(a + (ort === 'team' ? ' geht mit dir.' : ' wartet im Gehege auf dich. Im Team ist gerade kein Platz.')); if (hatLohn()) await sag('Im Grabbuch ist kein Schatten mehr übrig. Das muss Stollen sehen.'); return true;
  }

  // ---------- Das Grabbuch: Funde, Schläfer, und wo es heute glimmt. Es steht bei den Büchern und steckt im Schaukasten ----------
  const grabbuch = () => LG.buch('grabbuch');      // die Seite steht in js/08s_buecher.js
  function lage(o, key) { const [x, y] = STELLEN[o][+key.split(':')[1]], k = KARTEN[o], v = y / k.h, h = x / k.w; return (v < 0.34 ? 'Oben' : v > 0.66 ? 'Unten' : h < 0.34 || h > 0.66 ? 'Auf halber Höhe' : 'Mitten') + (h < 0.34 ? ' links.' : h > 0.66 ? ' rechts.' : v < 0.34 || v > 0.66 ? ' in der Mitte.' : ' drin.'); }
  { const alt = fundorte; fundorte = function (name) { const o = alt(name); if (SP && SP.graben && SP.graben.f && SP.graben.f['stein_' + name]) o.push('im Stein, Tieflicht'); return o; }; }

  // ---------- Leute: Stollen gibt, was er nicht mehr braucht. Frau Quinte weiß, wie man Schläfer weckt ----------
  const STOLLEN = 'g:pilzgartenη', QUINTE = 'g:pilzgartenλ', KASTEN = [18, 21], PLATZ = [21, 21];
  const HINWEIS = ['fundhafen', 'g:fundhafenλ', 'Stegangler', 'Nur Schweres beißt hier nie. Das sinkt durch bis in den Pilzgarten, sagt Stollen. Und dann wird es Stein.'];
  const hatLohn = () => !!(SP.graben && !SP.graben.lohn && hatZeug() && buchVoll());
  function gibZeug() { gib('graben_hammer', 1); gib('graben_pinsel', 1); if (!SP.beutel.graben_buch) gib('graben_buch', 1); stand(); }
  function zeigeDing(bilder, titel, text) { let t = 0; const X = (i) => 120 + (i - (bilder.length - 1) / 2) * 46; return fenster({ merk: 'grabgabe', zeichne() { t++; ctx.fillStyle = 'rgba(20,14,34,0.45)'; ctx.fillRect(0, 0, 240, 160); kasten(40, 28, 160, 92); bilder.forEach((b, i) => { const g = ctx.createRadialGradient(X(i), 58, 2, X(i), 58, 26); g.addColorStop(0, 'rgba(255,220,130,0.6)'); g.addColorStop(1, 'rgba(255,220,130,0)'); ctx.fillStyle = g; ctx.fillRect(X(i) - 24, 34, 48, 50); ctx.drawImage(b, X(i) - 20, 38 + Math.sin(t / 18 + i) * 1, 40, 40); }); tx(titel, 120, 83, { a: 'center', g: 9, fett: true, c: TINTE }); umbruch(text, 146, 7).slice(0, 2).forEach((z, i) => tx(z, 120, 96 + i * 9, { a: 'center', g: 7, c: TINTE2 })); }, tipp() { if (t > 15) { klick(); this.fertig(); } }, taste(k) { if (t > 15 && (k === 'a' || k === 'b')) { klick(); this.fertig(); } } }); }
  function zeigeTafel(texte) {                       // die ganze Tafel, Bild für Bild erzählt. Danach alles auf einmal
    let i = 0, t = 0, auf = 0, z = 0; return fenster({ merk: 'grabtafel', zeichne() { t++; if (auf < 1) auf += 0.025; mb(weckGrund(), 0, 0); ctx.fillStyle = 'rgba(12,8,28,0.35)'; ctx.fillRect(0, 0, 240, 160); const b = tafelBild(), f = 208 / 216, w = 208, h = 108 * f; ctx.globalAlpha = auf; ctx.drawImage(b, 16, 8, w, h); ctx.globalAlpha = 1; if (i < 3) { ctx.fillStyle = 'rgba(14,10,30,' + (0.62 * auf).toFixed(3) + ')'; for (let q = 0; q < 3; q++) if (q !== i) ctx.fillRect(16 + q * w / 3, 8, w / 3, h); } kasten(0, 118, 240, 42); z += TEXTTEMPO[OPT.text][1]; let n = Math.floor(z); umbruch(texte[i], 222, 8).slice(0, 3).forEach((s, q) => { tx(s.slice(0, Math.max(0, n)), 9, 122 + q * 11.5); n -= s.length; }); }, taste(k) { if (t < 12 || (k !== 'a' && k !== 'b')) return; if (z < texte[i].length) { z = 999; return; } klick(); t = 0; z = 0; if (++i >= texte.length) { i = texte.length - 1; z = 999; this.fertig(); } }, tipp() { this.taste('a'); } });
  }
  async function stollenRede(f) {                    // kommt nach allem, was Stollen ohnehin zu sagen hat
    const N = 'Stollen', g = SP.graben;
    if (!hatZeug()) {
      await rede(['Sag mal, hast du Hände? Meine sind fertig mit Arbeiten.', 'Was oben einer vergisst, das sinkt. Hier unten kommt es an und wird Stein. Meistens Socken.', 'Wo die Wand glimmt, ist sie weich. Nimm die hier. Der Hammer ist schnell, der Pinsel ist höflich.'], N); gibZeug(); await klaenge([60, 64, 67], 0.35, 'triangle', 7); await zeigeDing([hammerBild(0), pinselBild(0), buchKlein()], 'Hammer, Pinsel, Grabbuch', 'Das Buch hat noch ganz weiße Seiten. Fast.');
      await rede(['Klopf vorher an. Was dahinter liegt, antwortet meistens.', 'Und wenn der Riss oben durch ist, macht die Wand zu. Sie meint das nicht böse. Sie ist nur schon sehr lange auf.', 'Im Buch steht, wo es heute glimmt. Was du findest, kommt in den Kasten neben mir. Bis dahin stellt er Luft aus.'], N); if (W) W.karte.neu = true; return;
    }
    if (!g) return; if (tafelGanz() && !g.freund) {
      await sag('Du legst die sechs Stücke vor Stollen auf den Boden. Er schiebt eins zurecht. Dann noch eins.');
      await zeigeTafel(['Ein Kind mit einem viel zu großen Helm. Neben ihm etwas Kleines mit einem langen Hals. Sie singen.', 'Das Kind winkt und geht. Der Kleine bleibt sitzen. Darunter ist krumm geritzt: „Bis morgen.“', 'Hier ist der Kleine schon Stein. Weiter oben gräbt einer mit dem Rücken zu ihm. Den Helm hat er noch.', 'Ganz unten am Rand läuft eine feine Linie. Sie führt in den Pilzgarten, hinter den Laden.']); g.freund = 1; if (W) stellenDinge(W.karte.id);
      await sag('Stollen nimmt den Hut ab. Darunter trägt er einen Helm. Links hat der Helm eine Beule.'); await rede(['So lange grabe ich hier schon. Ich dachte immer, wegen der Steine.', 'Hinter dem Laden stelle ich jeden Mittag mein Butterbrot ab. Ich wusste nie, warum gerade da.', 'Gräbst du? Meine Hände wackeln gerade.'], N); return;
    }
    if (g.freund === 2) return freundWecken(N);
    if (hatLohn()) {
      await rede(['Voll? Zeig her. Schnörkel, Socke, Spieluhr. Und fünf, die wieder herumlaufen.', 'Ich habe mein Leben lang Löcher gemacht. Du hast etwas herausgeholt.', 'Hier. Mein Lauschrohr. Ich brauche es nicht mehr. Was ich hören wollte, sitzt neben mir und brummt.'], N); g.lohn = 1; gib('graben_rohr', 1); if (W) W.karte.neu = true; await klaenge([60, 64, 67, 72, 76, 79], 0.5, 'triangle', 8); await zeigeDing([rohrBild()], 'Lauschrohr', 'Beim Anklopfen hörst du jetzt, wie die Dinge aussehen.'); await sag('Der Kasten neben Stollen ist voll. Innen ist ein Licht angegangen. Niemand hat eins hineingestellt.'); return;
    }
    if (g.freund === 1) return rede('Hinter dem Laden. Ich komme nicht mit. Ich schaue von hier und halte die Luft an.', N);
    const n = heute().filter(k => g.t && g.t[k] === tagNr()).length; if (g.freund > 3 && Math.random() < 0.5) return rede(['Er war gestern noch da, als ich aufgewacht bin. Heute auch. Ich zähle mit.', 'Ich sage abends nicht mehr „bis morgen“. Ich sage „ich bin hier“. Das ist kürzer.', 'Butterbrot teilen wir. Er nimmt die Seite mit der Butter. Er weiß, was gut ist.'][zufall(3)], N); if (n === 8) return rede('Acht Wände an einem Tag. Morgen glimmt es wieder. Setz dich hin, das ist auch eine Arbeit.', N);
  }
  async function freundWecken(N) {
    const g = stand(); await sag('Du stellst den Stein vor Stollen ab. Er geht in die Hocke. Das dauert.'); await rede(['Er war mal größer. Nein. Ich war mal kleiner.', 'Wir hatten ein Lied. Fünf Töne. Vier weiß ich noch.'], N); const ja = await wecken('Farnwedel', { freund: 1 }); if (!ja) return rede('Lass ihm Zeit. Und mir auch. Wir versuchen es gleich noch mal.', N);
    g.freund = 4; gib('koch_brot', 1); if (W && W.karte.id === 'pilzgarten') { freundStelle(); staub(PLATZ[0], PLATZ[1], 16, ['#96925e', '#c0b87c', '#e2daa2'], 0.8); } await sag('Es sieht Stollen lange an. Dann legt es den Kopf auf seinen Helm. Links. Genau in die Beule.'); await rede(['Entschuldige. Es hat etwas gedauert.'], N); await sag('Es brummt. Es klingt sehr nach: Du bist ja schon da.'); await rede('Hier. Die Hälfte vom Butterbrot. Die andere Hälfte ist ab heute vergeben.', N); await sag('Du bekommst ein Rubibrot.'); if (hatLohn()) await rede('Und das Buch? Sprich mich gleich noch mal an. Ich muss erst sehen, ob er noch da ist.', N);
  }
  const freundFig = () => ({ id: 'graben_freund', wesen: 'Farnwedel', x: PLATZ[0], y: PLATZ[1], dir: 2, text: ['Der Kleine lehnt an Stollens Bein. Er riecht nach Farn und ein bisschen nach Butterbrot.', 'Er summt fünf Töne. Den letzten am längsten.'], px: PLATZ[0] * TS, py: PLATZ[1] * TS, hx: PLATZ[0], hy: PLATZ[1], t: 9e9, geht: 0, schritt: 0 });
  function freundStelle() {                          // er bleibt neben Stollen. Steht gerade jemand dort, macht der Platz
    if (W.fig.some(f => f.id === 'graben_freund')) return; if (W.s.x === PLATZ[0] && W.s.y === PLATZ[1]) { W.freundSpaeter = 1; return; } W.freundSpaeter = 0; W.fig.push(freundFig());
  }
  async function quinteRede() {
    if (!steineDa().length) return; const g = stand(); if (!g.quinte) { g.quinte = 1; await rede(['Was trägst du denn da? Das ist kein Stein. Das ist jemand, der auf seinen Einsatz wartet.', 'So einer schläft, weil keiner mehr seinen Ton kennt. Der Stein kennt ihn noch. Leg das Ohr daran, und dann spiel es ihm vor.'], 'Frau Quinte'); } else await sag(steineDa().length > 1 ? 'In deiner Truhe summt es mehrstimmig. Frau Quinte räumt ihr Pult frei.' : 'In deiner Truhe summt es. Frau Quinte räumt ihr Pult frei.'); if (await weckeStein('quinte')) await rede(['Und da ist der Einsatz. Bravo. Setz dich, du auch, Kleiner.', 'Hörst du? Er atmet im Takt. Das kann man nicht unterrichten.', 'Meine Schüler dürfen das nie sehen. Sonst wollen alle Steine statt Flöten.'][zufall(3)], 'Frau Quinte');
  }
  // Der Klangstein in der Kristallhalle weckt auch. Sein eigenes Rätsel bleibt, wie es ist, und hat Vorrang, solange es läuft
  { const alt = EREIGNIS.klangstein; EREIGNIS.klangstein = async function (...r) { if (!steineDa().length || (W.mel && !fl('atem1'))) return alt.apply(this, r); const g = stand(); if (!g.klang) { g.klang = 1; await sag('Der Klangstein summt. Etwas in deiner Truhe summt zurück, leiser und sehr verschlafen.'); } const n = await wahl(['Schläfer wecken', 'Dem Klangstein zuhören'], { x: 104, w: 134, merk: 'klangwahl' }); if (n < 0) return; return n ? alt.apply(this, r) : weckeStein('klangstein'); }; }

  // ---------- Der Schaukasten neben Stollen. Er füllt sich ----------
  const kastenStufe = () => { const g = SP && SP.graben; if (!g || !g.f) return '0'; return DING_IDS.map(i => g.f[i] ? 1 : 0).join('') + ARTEN.map(a => g.w && g.w[a] ? 2 : g.f['stein_' + a] ? 1 : 0).join('') + (g.lohn ? 'L' : ''); };
  EXTRA_BILD.grabkasten = () => { const s = kastenStufe(); return stoff('grabkasten' + s, () => {
    const R = relief(58, 60); R.platte([[4, 8], [29, 1], [54, 8], [54, 13], [4, 13]], 8, 4, 'holz'); R.platte(rund(5, 11, 48, 40, 3), 6, 3, 'holz'); for (const x of [8, 45]) R.strang([[x + 2, 50], [x + 2, 58]], 3, 6, 'holz'); R.platte(rund(9, 15, 40, 32, 2), 0.4, 1, 'nacht', 5.6); const c = R.bild(51, { rand: '#170f1c' }), x = c.getContext('2d'), hell = s.endsWith('L'); x.fillStyle = hell ? '#8a5a2a' : '#2c2444'; x.fillRect(9, 15, 40, 32); if (hell) { const g = x.createRadialGradient(29, 26, 2, 29, 26, 26); g.addColorStop(0, '#ffe9a0'); g.addColorStop(1, '#a86a30'); x.fillStyle = g; x.fillRect(9, 15, 40, 32); }
    for (const y of [25, 36, 46]) { x.fillStyle = '#6c422e'; x.fillRect(9, y, 40, 2); x.fillStyle = '#b48252'; x.fillRect(9, y, 40, 1); } const stell = (b, i, z, w, h) => x.drawImage(klein(b, w, h), 10 + Math.round(i), [25, 36, 46][z] - h); DING_IDS.forEach((id, i) => { if (s[i] === '1') { const b = bildVon({ art: 'ding', id }), f = Math.min(8 / b.width, 9 / b.height), w = Math.max(3, Math.round(b.width * f)), h = Math.max(3, Math.round(b.height * f)); stell(b, (i % 6) * 6.5 + (6 - w) / 2, i < 6 ? 0 : 1, w, h); } }); ARTEN.forEach((a, i) => { if (+s[12 + i]) stell(steinBild(a, 108), i * 7.8, 2, 8, 8); });
    x.fillStyle = 'rgba(210,235,255,0.16)'; for (let y = 0; y < 32; y++) { x.fillRect(9 + Math.max(0, 14 - (y >> 1)), 15 + y, 6, 1); x.fillRect(9 + Math.max(0, 25 - (y >> 1)), 15 + y, 2, 1); } return c; }); };
  EREIGNIS.grabkasten = async () => { if (!hatZeug()) return sag('Ein Schaukasten mit Glastür. Er ist leer. Auf dem Schild steht: „Bald.“'); await grabbuch(); };

  // ---------- Was man in den Höhlen sieht: weiche Wände aus Schichten, und acht davon glimmen ----------
  function nase(v, art) {                            // art: ruht, glimmt, offen, gold
    const offen = art === 'offen', gold = art === 'gold'; return stoff('graben_nase' + v + (offen ? 'o' : gold ? 'g' : art === 'ruht' ? 'r' : 'z'), () => {
      const R = relief(60, 66), K1 = [[4, 63], [2, 48], [7, 34], [10, 20], [19, 8], [31, 3], [41, 9], [49, 19], [52, 33], [58, 47], [56, 63]], K2_ = [[3, 63], [4, 44], [9, 31], [8, 21], [16, 13], [26, 12], [35, 4], [46, 8], [51, 22], [54, 36], [57, 50], [57, 63]], K3 = [[4, 63], [3, 52], [6, 38], [13, 27], [15, 12], [25, 5], [38, 6], [44, 15], [53, 24], [54, 41], [58, 54], [56, 63]], U = [K1, K2_, K3][v];
      R.platte(U, 13, 13, 'stein'); for (let y = 0; y < 66; y++) for (let x = 0; x < 60; x++) { const n = y * 60 + x; if (!R.M[n]) continue; const s = y + (x - 30) * [0.14, -0.18, 0.1][v] + rausch2(x, y, 15, v) * 7, l = Math.floor(s / 8.2), q = s / 8.2 - l; R.M[n] = LAGE[[6, 5, 5, 4, 3, 4, 2, 2][Math.max(0, Math.min(7, l))]]; R.H[n] += (q < 0.12 ? -1.6 : 0) + (hashI(l, v, 5) - 0.5) * 2.4 + rausch2(x, y, 9, 3) * 3.4 + rausch2(x, y, 4, 7) * 1.1; }
      for (const [x, y, a, c] of [[14, 14, 6, 2.6], [41, 10, 6, 2.4], [8, 61, 7, 3], [51, 61, 7, 3]]) R.kug(x, y, a, c, 5, 'moos', 7);
      if (offen) { R.mulde(30, 35, 15, 13, 9, P6('#141226', '#1c1830', '#282040', '#382c4c', '#4c3c58', '#64505e')); for (const [x, y, r] of [[15, 59, 5], [25, 61, 4], [36, 60, 5.5], [46, 60, 4]]) R.kug(x, y, r, r * 0.7, 6, LAGE[2]); }
      else { const L = []; for (let i = 0; i <= 30; i++) { const w = i * 0.42 + v, r = 1 + i * 0.29; L.push([30 + Math.cos(w) * r + (v - 1) * 3, 36 + Math.sin(w) * r]); } R.strang(L, 1.2, 4, gold ? 'gold' : art === 'ruht' ? LAGE[4] : 'knochen', art === 'ruht' ? 1.6 : 2.8, 16); R.ritz([[26 + v * 2, 9], [24 + v * 3, 16], [28 + v * 2, 23]], 1.3, 5); R.ritz([[44 - v * 2, 40], [40, 46], [43, 53]], 1.3, 5); } return R.bild(60 + v, { rand: '#141024', rau: 0.2 });
    });
  }
  // Wer vor einer weichen Wand steht, soll zu sehen sein: hohe Kronen davor werden zu niedrigem Bewuchs, am selben Fuß
  { const alt = kartenTeile; kartenTeile = function (k) {
    const t = alt(k), L = STELLEN[k.id]; if (!L || !t || t.grabfrei || k.echo) return t; t.grabfrei = 1; for (const o of t.dinge) if (o.baum && o.b && L.some(([x, y]) => o.ty > y && o.x < x * 32 + 42 && o.x + o.b.width > x * 32 - 10 && o.t < y * 32 + 58)) { const m = o.x + o.b.width / 2, u = o.t + o.b.height; o.b = randBild('tief', Math.floor(hashI(o.tx, o.ty, 77) * 16), 0); o.x = Math.round(m - o.b.width / 2); o.t = u - o.b.height; } return t;
  }; }
  function stellenDinge(id) {
    W.grabTag = tagNr(); W.dinge = (W.dinge || []).filter(d => !d.grabstelle).concat((STELLEN[id] || []).map(([x, y], i) => ({ grabstelle: id + ':' + i, x: -1, y: -1, px: x * 16, py: y * 16, tief: 31, hoch: -2, male: () => W.karte.id === id ? nase((x + y) % 3, zustand(id + ':' + i)) : null })));
  }
  const vorne = () => { const L = W && STELLEN[W.karte.id], s = W && W.s; if (!L || !s || W.ritt) return null; const x = s.x + DX[s.dir], y = s.y + DY[s.dir], i = L.findIndex(p => p[0] === x && p[1] === y); return i < 0 ? null : W.karte.id + ':' + i; };
  async function anDerWand(key) {
    const z = zustand(key); if (!hatZeug()) { if (z !== 'glimmt' && z !== 'gold') return sag('Weicher Stein in vielen Schichten. Irgendwo tief drin steckt etwas Rundes.'); return sag('Der Stein glimmt und ist warm. Mit bloßen Fingern kommst du nicht hinein. ' + (warIn('pilzgarten') ? 'Stollen im Pilzgarten hat bestimmt Werkzeug.' : 'Man bräuchte jemanden mit Werkzeug.')); }
    if (z === 'offen') return sag('Hier hast du heute schon gegraben. Die Wand wächst leise wieder zu.'); if (z === 'ruht') return sag(['Diese Wand ruht heute. Das Grabbuch weiß, wo es glimmt.', 'Harter Stein. Morgen vielleicht. Steine haben Zeit.'][stand().n % 2]); await graben_(key); if (W && W.karte) stellenDinge(W.karte.id);
  }

  // ---------- Einhängen ----------
  { const alt = ansprechen; ansprechen = function () {
    const s = W.s, f = figurBei(s.x + DX[s.dir], s.y + DY[s.dir]), k = W.karte.id; if (!f) { const w = vorne(), p = W.partner; if (w && !(p && SP.team.length && Math.round(p.x) === s.x + DX[s.dir] && Math.round(p.y) === s.y + DY[s.dir])) return void ereignis(() => anDerWand(w)); return alt(); }
    const mehr = !SP.team.length ? null : k === 'pilzgarten' && f.id === STOLLEN ? stollenRede : k === 'pilzgarten' && f.id === QUINTE ? quinteRede : hinweisVon(k, f); if (!mehr) return alt(); if (f.id === STOLLEN && SP.graben && SP.graben.freund === 2) { f.dir = [1, 0, 3, 2][s.dir]; return void ereignis(() => stollenRede(f)); }
    const E = ereignis; let gab = false; ereignis = function (fn) { gab = true; return E(async () => { await fn(); if (W && W.karte.id === k) await mehr(f); }); }; try { alt(); } finally { ereignis = E; } if (!gab) E(() => mehr(f));      // erst alles, was es schon gab, dann das Neue
  }; }
  { const alt = zeichenVon; zeichenVon = function (f) { return alt(f) || (f.id !== STOLLEN || !SP || !SP.team.length || !W || W.karte.id !== 'pilzgarten' ? '' : !hatZeug() ? '?' : SP.graben && ((tafelGanz() && !SP.graben.freund) || SP.graben.freund === 2 || hatLohn()) ? '!' : ''); }; }
  { const alt = istGeber; istGeber = function (ort, id) { return (ort === 'pilzgarten' && id === STOLLEN) || alt(ort, id); }; }     // Stollen steht immer neben seinem Kasten
  { const alt = betreten; betreten = function (id, k) { alt(id, k); if (KARTEN[id] !== k || !STELLEN[id]) return; stellenDinge(id); if (id !== 'pilzgarten') return; neuesExtra(k, 'grabkasten', KASTEN[0], KASTEN[1], 'grabkasten', 30, true); k.neu = true; if (SP.graben && SP.graben.freund > 3) freundStelle(); }; }
  { const alt = weltSchritt; weltSchritt = function () { alt(); if (!W || K || W.grabTag === undefined || !STELLEN[W.karte.id]) return; if (W.grabTag !== tagNr() && bildNr % 60 === 23 && !sperre) stellenDinge(W.karte.id); if (W.freundSpaeter && !sperre) freundStelle(); }; }
  // Das Glimmen liegt über dem Dunkel, damit man es auch sieht, bevor Tiefatem wieder ausatmet
  { const alt = zeichneStimmung; zeichneStimmung = function (k, kx, ky, dunkel) {
    alt(k, kx, ky, dunkel); const L = STELLEN[k.id]; if (!L || !W || W.karte !== k) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; L.forEach(([a, b], i) => {
      const z = zustand(k.id + ':' + i); if (z !== 'glimmt' && z !== 'gold') return; const x = a * 16 + 8 - kx / 2, y = b * 16 + 5 - ky / 2; if (x < -30 || y < -30 || x > 270 || y > 190) return; const atem = 0.5 + 0.5 * Math.sin(bildNr / 26 + a), r = (z === 'gold' ? 25 : 19) + atem * 3, st = (hatZeug() ? 0.46 : 0.28) + (z === 'gold' ? 0.2 : 0) + atem * 0.12, g = ctx.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, 'rgba(255,196,96,' + st.toFixed(3) + ')'); g.addColorStop(0.45, 'rgba(255,150,70,' + (st * 0.42).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,140,60,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
      for (let q = 0; q < (z === 'gold' ? 7 : 5); q++) { const p = ((bildNr + q * 23 + a * 7) % 92) / 92, u = Math.round((x + (hashI(q, a, 3) - 0.5) * 24 + Math.sin(p * 5 + q) * 2) * 2) / 2, v = Math.round((y + 9 - p * 21) * 2) / 2, h = Math.sin(p * Math.PI); ctx.fillStyle = 'rgba(255,232,170,' + (h * 0.95).toFixed(3) + ')'; ctx.fillRect(u, v, 1, 1); if (q % 2 && h > 0.72) { ctx.fillStyle = 'rgba(255,232,170,0.5)'; ctx.fillRect(u - 1, v + 0.25, 3, 0.5); ctx.fillRect(u + 0.25, v - 1, 0.5, 3); } }
    }); ctx.restore();
  }; }
  // Ein einziger Hinweis anderswo, einmal gesagt
  function hinweisVon(ort, f) { if (ort !== HINWEIS[0] || f.id !== HINWEIS[1] || (SP.graben && SP.graben.wink) || hatZeug() || (f.kampf && !fl('k_' + f.id)) || f.fn === 'aufgabe') return null; return async () => { stand().wink = 1; await rede(HINWEIS[3], HINWEIS[2]); }; }

  // Für die Prüfung in tools/schnelltest.py und für Messungen
  window.graben = { STELLEN, DINGE, DING_IDS, SCHLAEFER, ARTEN, TAFEL, KOST, B, H, KASTEN, PLATZ, HINWEIS, FINGER, heute, zustand, wuerfle, wandNeu, schlag, verbuche, bildVon, formVon, tafelBild, steinBild, nase, stand, spiel, ausbeute, wecken, weckeStein, grabbuch, zeigeTafel, zeigeDing, gibZeug, graben: graben_, vorne, buchVoll, steinId, hammerBild, pinselBild, rohrBild, buchKlein, stellenDinge,
    buch: { HOEHLEN, TAFEL_ORT, tafelStueck, stuecke, lage, tagNr } };      // für das neue Grabbuch in js/08s_buecher.js
}
