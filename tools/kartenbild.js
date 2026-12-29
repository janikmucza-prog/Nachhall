// Malt ganze Karten mit allen Ebenen als Bild. Aufruf: node tools/kartenbild.js <Ordner> <mass> <karte> [karte ...]
// mass 1 = 32 Bildpunkte je Feld, 0.5 = halbe Groesse.
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
(async () => {
  const [ordner, mass, ...ids] = process.argv.slice(2); fs.mkdirSync(ordner, { recursive: true });
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1024, height: 768 } }); pg.on('pageerror', e => console.log('Seitenfehler: ' + e.message));
  pg.on('console', m => { if (m.type() === 'error') console.log('Konsole: ' + m.text().slice(0, 300)); });
  await pg.addInitScript('window.__ohneSchleife = true;'); await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(500); await pg.evaluate("typeof LANDBILD === 'undefined' ? 0 : LANDBILD.bereit().then(() => 0)");
  await pg.evaluate(() => { UI.length = 0; K = null; SP = neuerStand('Test'); SP.flags.starter = 'Zündel'; SP.flags.intro = SP.flags.boKampf = 1; SP.team = [neueKreatur(wesenNr('Zündel'), 20)]; modus = 'welt'; });
  for (const id of ids) {
    const url = await pg.evaluate(([id, mass]) => {
      const k = KARTEN[id]; if (!k) return null; let p = null; for (const t of k.tore || []) for (const [a, c] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) if (!p && k.z[t[1] + c] && k.z[t[1] + c][t[0] + a] && !FEST.includes(k.z[t[1] + c][t[0] + a])) p = [t[0] + a, t[1] + c]; p = p || [1, 1];
      ladeKarte(id, p[0], p[1], 0); W.wesen = []; const w = k.w * 32, h = k.h * 32, c = document.createElement('canvas'); c.width = w; c.height = h; const X = c.getContext('2d'); X.imageSmoothingEnabled = false;
      const bew = W.fig.map(f => ({ f, y: f.py * 2 })); zeichneKarte(X, k, 0, 0, w, h, 0, [], 0);
      for (const { f } of bew) { try { const g = figurBild(f.look), q = Array.isArray(g) ? g[0] : g.c || g; X.fillStyle = 'rgba(220,30,60,0.55)'; X.fillRect(f.px * 2 + 10, f.py * 2 + 4, 12, 24); } catch (e) { } }
      const d = document.createElement('canvas'); d.width = Math.round(w * mass); d.height = Math.round(h * mass); d.getContext('2d').drawImage(c, 0, 0, d.width, d.height); return d.toDataURL('image/png');
    }, [id, +mass]);
    if (!url) { console.log(id + ': gibt es nicht'); continue; } fs.writeFileSync(path.join(ordner, id + '.png'), Buffer.from(url.split(',')[1], 'base64')); console.log(path.join(ordner, id + '.png'));
  }
  await b.close();
})();
