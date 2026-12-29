'use strict';
// ===================================================================
// NACHHALL  -  Unterblau auf der gemalten Karte: Blatt, Land, Orte, Wege, der Faden im Tagebuch und das Becken im Park. Wie das geht: docs/karte.md. Farben und Lage: LAND.Unterblau in js/08r_karte_welt.js
// Das Land ist ganz unsichtbar, bis man zum ersten Mal getaucht ist
// ===================================================================
{
  const BL = BLATT.length; BLATT.push(['Blau', 'ub_riff']);
  // ohneHalle fällt weg, sobald die Glockenhalle ihr Zeichen mit biotop: 'Unterblau' anmeldet
  WELT.push({ name: 'Unterblau', blatt: BL, ohneHalle: true, weg: 'Das Meer hat auch einen Boden. Bei der Inselkette ist das Wasser an einer Stelle dunkler.', verborgen: () => !Object.keys(SP.besucht || {}).some(id => KARTEN[id] && KARTEN[id].region === 'unterblau') });
  Object.assign(KARTEN_ORTE, { ub_riff: [34, 34, 'wild', BL], ub_wiese: [78, 30, 'wild', BL], ub_schiff: [122, 42, 'wild', BL], ub_tang: [30, 76, 'wild', BL], ub_stadt: [78, 72, 'stadt', BL], ub_graben: [112, 96, 'wild', BL], ub_grund: [84, 128, 'wild', BL], ub_lausch: [38, 116, 'geheim', BL] });
  KARTEN_WEGE.push(['ub_riff', 'ub_wiese'], ['ub_riff', 'ub_tang'], ['ub_wiese', 'ub_schiff'], ['ub_wiese', 'ub_stadt'], ['ub_tang', 'ub_stadt'], ['ub_tang', 'ub_lausch'], ['ub_stadt', 'ub_graben'], ['ub_graben', 'ub_grund']);
  Object.assign(KARTEN_HINWEIS, {
    ub_riff: 'Korallen, bunt wie ein Jahrmarkt. Nur leiser.', ub_wiese: 'Alle paar Sekunden geht eine Welle durchs Gras. Niemand schiebt.', ub_tang: 'Ein Wald, der sich ausruht, während er steht.', ub_schiff: 'Ein Dampfer, der auf dem Kopf steht. Es stört ihn nicht.',
    ub_stadt: 'Eine Stadt am Meeresgrund. Alle haben in der Mitte angefangen.', ub_graben: 'Es geht hinunter. Dann geht es weiter hinunter.', ub_grund: 'Hier kommt der Atem heraus.', ub_lausch: 'So still, dass man sich selbst zuhört.',
  });

  // ---------- Der Faden im Tagebuch. Zeichen und letzter Ton gehen in beliebiger Reihenfolge, die Altmuschel wartet auf beide ----------
  const muscheln = () => { let n = 0; for (let i = 1; i < 13; i++) if (fl('ub_m' + i)) n++; return n; };
  const MUSCHELORT = { ub_riff: [1, 2], ub_wiese: [3, 4], ub_tang: [5, 6] };      // die ersten sechs reichen für drei
  ZIELE.push({ region: 'unterblau', name: 'Unterblau', da: () => !!fl('zeichen_fund') && warIn('leuchtturm'), fertig: 'Was oben keiner mehr summt, wird unten nicht leiser. Manchmal steigt etwas davon wieder hinauf.', schritte: [
    { t: 'Reite vor der Inselkette zu der dunklen Stelle und tauch hinunter.', ok: () => warIn('ub_riff'), ort: () => 'inselkette' },
    { t: () => 'Unten summt etwas. Finde drei Summmuscheln und hör sie an.' + (muscheln() ? ' Bisher: ' + muscheln() + ' von 3.' : ''), ok: () => muscheln() >= 3, ort: () => Object.keys(MUSCHELORT).find(id => MUSCHELORT[id].some(n => !fl('ub_m' + n))) || 'ub_riff' },
    { t: 'In Mittendrin weiß man, woher das Summen kommt. Frag Senta unter der Großen Glocke.', ok: () => !!fl('ub_senta'), ort: () => 'ub_stadt' },
    { t: 'Hol dir in der Glockenhalle bei Marianne das Perlzeichen.', ok: () => !!fl('zeichen_blau'), ort: () => 'ub_stadt' },
    { t: 'Auf dem Schiff Kopfüber hört seit hundert Jahren ein Lied nicht auf. Finde den letzten Ton.', ok: () => !!fl('ub_zugabe'), ort: () => 'ub_schiff' },
    { t: 'Durch den Schummergraben zum Atemgrund. Dort liegt die Altmuschel.', ok: () => !!fl('ub_fertig'), ort: () => 'ub_grund' } ] });

  // ---------- Das Becken auf dem Wartplatz: Sobald man unten war, steht Wasser darin und atmet mit. Knöcheltief, man darf hindurch ----------
  const B = 200, H = 176, MX = 9 * 32 + 16, MY = 23 * 32 + 16, voll = () => !!SP && !!KARTEN.sg_platz && warIn('ub_riff'), leinen = (b, h) => { const c = document.createElement('canvas'); c.width = b; c.height = h; return c; };
  const drin = (x, y) => Math.hypot((x - MX) / 92, (y - MY) / 80);      // 0 Mitte, 0.8 der innere Rand der Steine
  const wasser = () => stoff('ub_becken', () => {
    const c = leinen(B, H), X = c.getContext('2d'), im = X.createImageData(B, H), D = im.data, P = ['#1f7fae', '#2f9cc2', '#4cbcd2', '#7ad6dc', '#b4eee6'].map(farbe3);
    for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
      const r = drin(x + MX - B / 2, y + MY - H / 2) + (rausch2(x, y, 14, 3) - 0.5) * 0.03; if (r > 0.81) continue; const netz = Math.abs(rausch2(x, y, 11, 27) - 0.5) + Math.abs(rausch2(x, y, 6, 28) - 0.5) * 0.5, f = tonVon(P, 0.2 + r * r * 0.72 + (netz < 0.07 ? 0.22 : 0), x, y, 0.5), p = (y * B + x) * 4;
      D[p] = f[0]; D[p + 1] = f[1]; D[p + 2] = f[2]; D[p + 3] = r > 0.785 ? 235 : 214 - r * 70; if (r < 0.79 && y < H / 2 && r > 0.72) { D[p] *= 0.72; D[p + 1] *= 0.8; D[p + 2] *= 0.88; } }      // oben liegt der Schatten vom Rand
    X.putImageData(im, 0, 0); return c;
  });
  let FL = null; const flaeche = () => {
    const c = FL || (FL = leinen(B, H)), X = c.getContext('2d'), u = bildNr, t = TAUCHEN.takt(); X.globalAlpha = 1; X.clearRect(0, 0, B, H); X.drawImage(wasser(), 0, 0);
    for (let i = 0; i < 26; i++) { const a = hashI(i, 1, 71) * 6.283, d = Math.sqrt(hashI(i, 2, 71)) * 0.7, g = Math.sin(u / 46 + i * 2.3); if (g < 0.2) continue; X.globalAlpha = (g - 0.2) * 0.9; X.fillStyle = '#f0fffa'; X.fillRect(Math.round(100 + Math.cos(a) * d * 92 + Math.sin(u / 90 + i) * 3), Math.round(88 + Math.sin(a) * d * 80), 4 + i % 3 * 2, 1); }
    X.lineWidth = 1; for (let i = 0; i < 3; i++) { const q = (t - i * 0.07) / 0.4; if (q <= 0 || q >= 1) continue; X.globalAlpha = (1 - q) * 0.7; X.strokeStyle = '#eafcff'; X.beginPath(); X.ellipse(100, 88, 8 + q * 62, 6 + q * 54, 0, 0, 7); X.stroke(); }      // beim Einatmen laufen Ringe nach außen
    if (t < 0.34) for (let i = 0; i < 22; i++) { const q = (t * 480 - i * 5) / 50; if (q <= 0 || q >= 1) continue; const x = 100 + (hashI(i, 7, 73) - 0.5) * 70, y = 88 + (hashI(i, 8, 73) - 0.5) * 54, r = 1 + Math.round(hashI(i, 9, 73) * 3); if (q < 0.7) { const g = Math.max(1, Math.round(r * (0.4 + q))); X.globalAlpha = 1; X.drawImage(TAUCHEN.blaeschen(g), Math.round(x - g - 1), Math.round(y - g - 1 - q * 5)); } else { X.globalAlpha = (1 - q) * 3; X.strokeStyle = '#ffffff'; X.beginPath(); X.ellipse(x, y - 4, r + (q - 0.7) * 16, (r + (q - 0.7) * 16) * 0.6, 0, 0, 7); X.stroke(); } }
    X.globalAlpha = 1; return c;
  };
  const fuesse = () => stoff('ub_fuesse' + ((bildNr >> 4) & 1), () => { const n = (bildNr >> 4) & 1, c = leinen(36, 14), X = c.getContext('2d'); X.fillStyle = 'rgba(76,184,208,0.72)'; X.beginPath(); X.ellipse(18, 7, 12, 4.6, 0, 0, 7); X.fill(); X.strokeStyle = 'rgba(240,255,252,0.85)'; X.lineWidth = 1; X.beginPath(); X.ellipse(18, 7, 13 + n * 2, 4.8 + n, 0, 0, 7); X.stroke(); return c; });
  { const alt = betreten; betreten = function (id, k) {
    alt(id, k); if (id !== 'sg_platz' || !k || !voll()) return; if (k.schilder && k.schilder['6,23']) k.schilder['6,23'] = 'Hier ist etwas hingekommen. Schlich hat es die ganze Zeit gewusst. Sagt er jetzt.';
    (W.dinge = W.dinge || []).push({ x: -1, y: -1, ubBecken: 1, flach: true, px: 9 * 16, py: (MY - H / 2 + H - 32) / 2, male: flaeche });
    for (const wer of [() => W.s, () => W.partner]) W.dinge.push({ x: -1, y: -1, get px() { const f = wer(); return f && f.px !== undefined ? f.px : 0; }, get py() { const f = wer(); return f && f.py !== undefined ? f.py : 0; }, tief: 3, hoch: -5, male() { const f = wer(); return f && f.px !== undefined && drin(f.px * 2 + 16, f.py * 2 + 26) < 0.78 ? fuesse() : null; } });
  }; }
}
