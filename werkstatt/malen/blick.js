// blick.js : Pruefbild fuer Kreaturen, so wie das Spiel sie zeichnet
//   node blick.js [Name ...] [--raus bild.png]     ohne Namen: alle aus einbau.json, hoechstens 6 Reihen je Bild (bild.png, bild_2.png ...)
// Reihe: vorn, Augen zu, hinten gross, Glanz, daneben klein vorn und hinten, darunter hinten in 128. Alles dreifach auf #dcecd4
// Meldet je Kreatur: Punkte am Bildrand, halb durchsichtige Punkte, Farbzahl, Zeit, dazu Seitenfehler. Endet mit 1, wenn etwas nicht stimmt
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), os = require('os');
(async () => {
  const arg = process.argv.slice(2), r = arg.indexOf('--raus'), raus = path.resolve(r >= 0 ? arg.splice(r, 2)[1] : path.join(os.tmpdir(), 'blick.png'));
  const namen = arg.length ? arg : JSON.parse(fs.readFileSync(path.join(__dirname, 'einbau.json'), 'utf8')).map(e => e.name);
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] }), fehler = []; let schlecht = 0;
  try {
    const seite = await browser.newPage();
    seite.on('pageerror', e => fehler.push(String(e))); seite.on('console', m => { if (m.type() === 'error') fehler.push(m.text()); });
    await seite.goto('file://' + path.resolve(__dirname, '../../index.html')); await seite.waitForFunction(() => typeof wesenBild === 'function' && typeof wesenNr === 'function');
    for (let i = 0; i * 6 < namen.length; i++) {
      const { bild, zeilen } = await seite.evaluate((namen) => {
        const Z = 3, H = 192 * Z + 26, B = (128 * 3 + 192 + 128) * Z + 60, blatt = document.createElement('canvas'), X = blatt.getContext('2d'), zeilen = [];
        blatt.width = B; blatt.height = H * namen.length; X.fillStyle = '#dcecd4'; X.fillRect(0, 0, B, blatt.height); X.imageSmoothingEnabled = false;
        namen.forEach((n, k) => {
          const nr = WESEN_NAME[n]; if (!nr) { zeilen.push({ n, schlecht: true, text: 'unbekannter Name' }); return; }
          const w = WESEN[nr], y0 = k * H + 20, meld = []; let schlecht = false, zeit = 0;
          const male = (was, o, x, y) => {
            const t = performance.now(), c = wesenCanvas(w, o); zeit += performance.now() - t; const N = c.width, d = c.getContext('2d').getImageData(0, 0, N, N).data, farben = new Set(); let rand = 0, halb = 0, voll = 0;
            for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const p = (j * N + i) * 4, a = d[p + 3]; if (!a) continue; voll++; if (a < 255) halb++; farben.add(d[p] << 16 | d[p + 1] << 8 | d[p + 2]); if (!i || !j || i === N - 1 || j === N - 1) rand++; }
            if (rand || halb || !voll) schlecht = true; meld.push(was + ' ' + N + ': ' + farben.size + ' Farben' + (rand ? ', ' + rand + ' PUNKTE AM RAND' : '') + (halb ? ', ' + halb + ' HALB DURCHSICHTIG' : '') + (voll ? '' : ', LEER'));
            X.drawImage(c, x, y + (o.mini ? 0 : 192 * Z - N * Z), N * Z, N * Z); return d;
          };
          const g = 128 * Z + 10, v = male('vorn', {}, 4, y0), z = male('zu', { zu: true }, 4 + g, y0); male('hinten', { view: 'back', gross: true }, 4 + g * 2, y0); const s = male('Glanz', { shiny: true }, 14 + g * 2 + 192 * Z, y0);
          const x = 24 + g * 3 + 192 * Z; male('klein', { mini: true }, x, y0); male('klein hinten', { mini: true, view: 'back' }, x + 150, y0); male('hinten', { view: 'back' }, x, y0);
          if (v.every((q, i) => q === z[i])) meld.push('blinzelt nicht'); if (v.every((q, i) => q === s[i])) { meld.push('GLANZ GLEICH'); schlecht = true; }
          if (typeof GEMALT_OHNE_RUECKEN !== 'undefined' && GEMALT_OHNE_RUECKEN.includes(n)) meld.push('Rueckenbild fehlt noch');
          X.fillStyle = '#241a2c'; X.font = '14px sans-serif'; X.fillText(n + (typeof GEMALT_OHNE_RUECKEN !== 'undefined' && GEMALT_OHNE_RUECKEN.includes(n) ? ' (Rückenbild fehlt noch)' : ''), 6, y0 - 5); zeilen.push({ n, schlecht, text: meld.join(' | ') + ' | ' + (zeit / 7).toFixed(1) + ' ms je Bild' });
        });
        return { bild: blatt.toDataURL('image/png').split(',')[1], zeilen };
      }, namen.slice(i * 6, i * 6 + 6));
      const ziel = i ? raus.replace(/(\.png)?$/, '_' + (i + 1) + '.png') : raus; fs.writeFileSync(ziel, Buffer.from(bild, 'base64')); console.log(ziel);
      for (const z of zeilen) { if (z.schlecht) schlecht++; console.log((z.schlecht ? 'FEHLER ' : 'gut    ') + z.n + ': ' + z.text); }
    }
  } finally { await browser.close(); }
  console.log(fehler.length ? 'Seitenfehler:\n' + fehler.join('\n') : 'keine Seitenfehler'); process.exit(schlecht || fehler.length ? 1 : 0);
})();
