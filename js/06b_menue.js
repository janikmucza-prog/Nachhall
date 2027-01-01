'use strict';
// ===================================================================
// NACHHALL  -  Was das Menue braucht: Regeln fuer Attacken und Heilmittel, Wegkuenste, Zeichen, Fundorte, dazu kleine Malhilfen
// Die Seiten selbst stehen in js/08s_*.js, Anleitung in docs/menue.md. Masse der Malhilfen: 240 x 160.
// ===================================================================
const CHRONIK_TEXT = INHALT.chronik;
const TINTE = '#3a2618', TINTE2 = '#7a5a3a', HELL = '#fdf0d0', DUNKEL = '#1c0f0a';
function mb(c, x, y) { ctx.drawImage(c, x, y, c.width / 2, c.height / 2); }                  // Bild in feinen Punkten
function mt(s, x, y, o) { tx(s, x, y, Object.assign({ c: HELL, schatten: DUNKEL }, o)); }    // heller Text auf Holz und Leder
function passend(s, w, g) { if (breite(s, g) <= w) return s; while (s.length > 1 && breite(s + '.', g) > w) s = s.slice(0, -1); return s + '.'; }
function goldRahmen(x, y, w, h) { const p = (a, b, c, d, f) => { ctx.fillStyle = f; ctx.fillRect(a, b, c, d); }; for (const [e, f] of [[0, '#3a1e10'], [0.5, '#ffe49a'], [1, '#e0a83e'], [1.5, '#7a4a18']]) { p(x + e, y + e, w - 2 * e, 0.5, f); p(x + e, y + h - e - 0.5, w - 2 * e, 0.5, f); p(x + e, y + e, 0.5, h - 2 * e, f); p(x + w - e - 0.5, y + e, 0.5, h - 2 * e, f); } }
function strich(x, y, w) { ctx.fillStyle = 'rgba(112,70,40,0.45)'; ctx.fillRect(x, y, w, 0.5); }
function miniMitte(nr, cx, unten, glanz, art) {      // kleine Kreatur, unten buendig aufgestellt
  let c = wesenBild(nr, 'f', glanz, true); const a = ausschnitt(c); if (art === 'skizze') c = skizze(c, 'm' + nr); else if (art === 'riss') c = schattenriss(c, 'm' + nr, '#c4a47a');
  ctx.drawImage(c, a.x, a.y, a.w, a.h, Math.round((cx - a.w / 4) * 2) / 2, unten - a.h / 2, a.w / 2, a.h / 2);
}
function grossMitte(nr, cx, unten, hoch, glanz, art) {
  let c = wesenBild(nr, 'f', glanz); const a = ausschnitt(c); if (art === 'skizze') c = skizze(c, 'g' + nr);
  const oben = Math.max(0, a.h - hoch * 2);          // ragt eine Kreatur heraus, faellt unten nichts weg, nur die Buehne wird voll genutzt
  ctx.drawImage(c, a.x, a.y, a.w, a.h, Math.round((cx - a.w / 4) * 2) / 2, unten - a.h / 2 + oben / 4, a.w / 2, a.h / 2);
}
async function mitKulisse(zeichne, fn) { const w = { zeichne, taste() { } }; UI.push(w); try { return await fn(); } finally { const i = UI.indexOf(w); if (i >= 0) UI.splice(i, 1); } }
function tageszeit() { const f = (SP.zeit % 2400) / 2400; return f < 0.15 || f >= 0.95 ? 'Morgen' : f < 0.5 ? 'Tag' : f < 0.65 ? 'Abend' : 'Nacht'; }

function hauptMenue() { LG.menue(); }                 // Taste Menü: das Lager (js/08s_grund.js)
// Getragene Eier (js/08o_eier.js) stehen in den freien Plätzen hinter den Kreaturen. SP.team selbst enthält nie ein Ei
const eierZahl = () => typeof eier !== 'undefined' && eier ? eier.zahl() : 0;

// ---------- Werte und Attacken ----------
function attackenText(A) {
  const wer = (e) => e.wen === 'gegner' ? 'Gegner: ' : e.wen === 'team' ? 'Team: ' : 'Selbst: ', ch = (e) => e.chance && e.chance < 100 ? ' (' + e.chance + ' %)' : '';
  const t = A.effekte.map(e => ({ zustand: () => 'Löst ' + ZUSTAND_NAME_LANG(e.wert) + ' aus' + ch(e), wert: () => wer(e) + WERT_NAME[e.wert] + (e.stufen > 0 ? ' +' : ' ') + e.stufen + ch(e), rueckstoss: () => e.prozent + ' % des Schadens als Rückstoß', mehrfach: () => 'Trifft ' + e.min + ' bis ' + e.max + ' Mal', saugen: () => 'Heilt um ' + e.prozent + ' % des Schadens', feld: () => 'Verändert das Feld für ' + e.runden + ' Runden', schild: () => 'Wehrt in dieser Runde alles ab', heilen: () => 'Heilt ' + (e.wen === 'team' ? 'das Team' : 'sich selbst') + ' um ' + e.prozent + ' %', aufladen: () => 'Lädt eine Runde auf', wechsel_erzwingen: () => 'Zwingt den Gegner zum Wechsel', stufen_weitergeben: () => 'Gibt Wertstufen weiter', fest: () => 'Macht immer ' + e.schaden + ' Schaden', kp_rest: () => 'Stärker, je weniger KP übrig sind', nachahmen: () => 'Ahmt die letzte Attacke des Gegners nach', opfer: () => 'Kostet die eigenen Kraftpunkte' }[e.was] || (() => ''))()).filter(Boolean);
  if (A.prio > 0) t.push('Kommt zuerst dran'); else if (A.prio < 0) t.push('Kommt zuletzt dran'); return t.length ? t.join('. ') + '.' : 'Schaden ohne Zusatz.';
}
function ZUSTAND_NAME_LANG(z) { return ZUSTAND_NAME[z] || ({ rueckenwind: 'Rückenwind', wind: 'Rückenwind', ruestung: 'Rüstung', durchbruch: 'Durchbruch', geroell: 'Geröll' })[z] || z; }
// Alle Attacken, die eine Kreatur kennt: eigene Liste bis zum heutigen Level, die ihrer frueheren Gestalten und was sie sonst gelernt hat
function merkeAttacke(k, id) { k.kennt = k.kennt || []; if (!k.kennt.includes(id)) k.kennt.push(id); }
function bekannteAttacken(k) {
  const w = WESEN[k.nr], L = k.att.map(a => a.id), dazu = (id) => { if (id && ATTACKEN[id] && !L.includes(id)) L.push(id); }; (k.kennt || []).forEach(dazu);
  for (let q = 0; q <= w.k; q++) { const v = WESEN[w.erste + q], bis = q < w.k && v.evo && v.evo.lv ? Math.min(v.evo.lv, k.lv) : k.lv; for (const e of lernliste(v)) if (e[0] <= bis) dazu(e[1]); if (q) dazu(entwicklungsAttacke(v)); } return L;
}
function setzeAttacke(k, platz, id) {              // schon belegt: Plaetze tauschen. Sonst austauschen, verbrauchte Einsaetze bleiben gemerkt
  const da = k.att.findIndex(a => a.id === id); if (da >= 0) { [k.att[platz], k.att[da]] = [k.att[da], k.att[platz]]; return; }
  k.rest = k.rest || {}; const alt = k.att[platz]; if (alt) { merkeAttacke(k, alt.id); k.rest[alt.id] = alt.e; } k.att[platz] = { id, e: k.rest[id] === undefined ? ATTACKEN[id].einsaetze : k.rest[id] };
}

// ---------- Beutel ----------
// Heilmittel, gleich ob unterwegs oder im Kampf: erst pruefen, dann anwenden
function hilftNicht(it, k) {
  if (it.weck) return k.kp > 0 ? 'Das hilft nur besiegten Kreaturen.' : ''; if (k.kp <= 0) return wesenName(k) + ' ist besiegt. Das hilft jetzt nicht.';
  if (it.heil) return k.kp >= maxKP(k) ? wesenName(k) + ' ist schon gesund.' : ''; if (it.klar) return k.zustand ? '' : wesenName(k) + ' fehlt nichts.'; return 'Das lässt sich hier nicht benutzen.';
}
function wendeAn(it, k) { if (it.weck) { k.kp = Math.max(1, Math.floor(maxKP(k) / 2)); k.zustand = null; } else if (it.heil) k.kp = Math.min(maxKP(k), k.kp + it.heil); else if (it.klar) k.zustand = null; }

// ---------- Briefe ----------
function briefZeilen(nr, w) {                         // Text und, in roter Tinte, die Kritzeleien am Rand
  const b = INHALT.briefe.find(e => e.nr === nr), out = []; if (!b) return out;
  b.text.replace(/Liebe\(r\)/g, 'Hallo').replace(/\{SPIELER\}/g, SP.name).split(/\[Kritzelei: ([^\]]*)\]/).forEach((t, i) => { t = t.trim(); if (t) for (const z of umbruch(i % 2 ? '~ ' + t + ' ~' : t, w, 7)) out.push([z, i % 2]); }); return out;
}
function maleBrief(nr, x, y, w, h) {
  const b = INHALT.briefe.find(e => e.nr === nr) || {}; mb(pergament(w * 2, h * 2, 50 + nr % 3), x, y); tx('Brief ' + nr, x + 9, y + 7, { fett: true, c: TINTE }); tx(b.fundort || '', x + w - 9, y + 8, { a: 'right', g: 6, c: TINTE2 }); strich(x + 9, y + 19, w - 18);
  briefZeilen(nr, w - 20).forEach((z, q) => tx(z[0], x + (z[1] ? w / 2 : 10), y + 23 + q * 9.5, { g: 7, c: z[1] ? '#b0402e' : TINTE, a: z[1] ? 'center' : 'left' }));
}
function zeigeBrief(nr) {
  return fenster({ merk: 'text:Brief ' + nr, zeichne() { ctx.fillStyle = 'rgba(16,10,16,0.55)'; ctx.fillRect(0, 0, 240, 160); maleBrief(nr, 32, 6, 176, 148); mb(dingBild('brief'), 187, 132); }, taste(k) { if (k === 'a' || k === 'b') { klick(); this.fertig(); } } });
}

// ---------- Zeichen ----------
const KLINGEN = ['vier', 'zwei', 'echse', 'drache', 'krebs', 'kaefer', 'vogel', 'vogelflug', 'vogelseite', 'eule', 'langhals', 'ameise', 'fangmaul', 'robbe'];
// Es fliegt nur, wem man es ansieht: Vögel, Drachen mit Flügeln und Wolken, egal welchen Typs. Hasen, Insekten und Pinguine nicht
const FLIEGER = ['vogel', 'vogelflug', 'vogelseite', 'eule', 'stelz', 'drache'], FLIEGT_NICHT = ['Flutrion', 'Haubenzahn'], WOLKEN = ['Flausch', 'Gewittrax', 'Grauschwad'];
const kannFliegen = (w) => WOLKEN.includes(w.name) || (FLIEGER.includes(w.arche) && !FLIEGT_NICHT.includes(w.name));
const WEGKUENSTE = [
  { name: 'Schneise', zeichen: 'Wimmelzeichen', text: 'Ranken durchtrennen', wer: 'Klauen oder Klingen', lang: 'Kreaturen mit Klauen oder Klingen durchtrennen Ranken. Stell dich davor und drück A.', kann: (w) => KLINGEN.includes(w.arche) },
  { name: 'Wuchtstoß', lehrt: 'Berta Baumstark', text: 'Felsen wegrollen', wer: 'Kraft, Fels, Erz', lang: 'Kreaturen vom Typ Kraft, Fels oder Erz rollen Felsen weg, und noch ein paar, denen man es ansieht. Stell dich vor einen Felsen und drück A. Manchmal liegt etwas darunter.', kann: (w) => typIst(w, 'kraft', 'fels', 'erz') },
  { name: 'Schwimmritt', lehrt: 'Rohrbert', text: 'Über Wasser reiten', wer: 'Flut', lang: 'Kreaturen vom Typ Flut tragen dich über Flüsse und Seen. Wer sonst noch gern badet, auch. Stell dich ans Ufer und drück A.', kann: (w) => typIst(w, 'flut') },
  { name: 'Leuchten', zeichen: 'Kerzenzeichen', text: 'Dunkles erhellen', wo: 'Wirkt an dunklen Orten von allein.', wer: 'Licht, Glut, Funke', lang: 'Kreaturen vom Typ Licht, Glut oder Funke machen dunkle Orte von allein heller. Alles andere, was leuchtet, auch. Und sie trauen sich in Schächte.', kann: (w) => typIst(w, 'licht', 'glut', 'funke') },
  { name: 'Windritt', zeichen: 'Standzeichen', text: 'Zu Dörfern fliegen', wer: 'Vögel, Drachen, Wolken', nutzen: true, lang: 'Vögel, Wolken und Drachen mit Flügeln fliegen dich zu jedem Rasthaus, das du kennst. Wähl den Windritt im Menü unter Zeichen oder gleich den Ort auf der Karte.', kann: (w) => kannFliegen(w) },
  { name: 'Ruf', zeichen: 'Echozeichen', text: 'Verborgenes finden', wer: 'Schall, Traum', nutzen: true, lang: 'Kreaturen vom Typ Schall oder Traum und andere gute Ohren zeigen dir, wo auf der Karte noch etwas liegt. Auch Vergrabenes. Wähl den Ruf im Menü unter Zeichen.', kann: (w) => typIst(w, 'schall', 'traum') },
  { name: 'Tauchgang', lehrt: 'Vera Gessen', text: 'Hinunter ins Tiefe', wo: 'An der Boje am Steg von Fundhafen.', wer: 'Flut, ausgewachsen', lang: 'Ausgewachsene Kreaturen vom Typ Flut tauchen mit dir, und wer sonst lange die Luft anhält. Am Steg von Fundhafen liegt eine Boje.', kann: (w) => typIst(w, 'flut') && (w.k > 0 || w.n === 1) },
  { name: 'Kletterzug', lehrt: 'Säusel', text: 'Steilwände hinauf', wer: 'Krallen und Greifhände', lang: 'Kreaturen mit Krallen oder Greifhänden ziehen dich steile Wände hinauf. Im Gipfeldorf gibt es eine.', kann: (w) => ['vier', 'zwei', 'echse', 'drache', 'kaefer', 'mantis', 'ameise', 'gnom', 'frosch', 'krake', 'golem'].includes(w.arche) },
];
const typIst = (w, ...T) => [w.t1, w.t2, ...(w.anlage || [])].some(t => T.includes(t));      // auch die Anlage zählt: Ein Pinguin vom Typ Frost schwimmt trotzdem
// Die acht Stimmen des alten Liedes. Mit biotop: Hueter einer Halle, davon gibt es genau einen je Biotop. Ohne: Meister, die nur eine Wegkunst lehren
const STIMMEN = [
  { name: 'Wimmelzeichen', biotop: 'Grünwirr', bild: 0, wer: 'Imme', look: 'imme', ort: 'Blätterdach', karte: 'blaetterdach', vers: 'Links gähnt, rechts lacht, die Mitte wacht,', wo: 'Imme wartet in ihrer Halle in Blätterdach.' },
  { flag: 'zeichen_kraft', wer: 'Berta Baumstark', look: 'baeuerin', ort: 'Wurzelheim', karte: 'wurzelheim', vers: 'drei haben zusammen das Feuer bewacht.', wo: 'Berta Baumstark hat in Wurzelheim ihre Ringstube aufgeschlossen, im Süden des Dorfs. Sie lehrt den Wuchtstoß.' },
  { flag: 'zeichen_flut', wer: 'Rohrbert', look: 'koch', ort: 'Lianenfurt', karte: 'lianenfurt', vers: 'Der Erste trug Wurzeln, der Zweite trug Stein,', wo: 'In Lianenfurt, unten rechts, tropft es aus hundert Rohren. Dort lehrt Rohrbert den Schwimmritt.' },
  { name: 'Kerzenzeichen', biotop: 'Nebelmoor', bild: 3, wer: 'Grautvornix', look: 'opa', ort: 'Stelzenried', karte: 'stelzenried', vers: 'der Dritte, der trug allen Atem allein.', wo: 'In Stelzenried sitzt Grautvornix in seiner Halle im Dunkeln. Jemand müsste Licht machen.' },
  { name: 'Standzeichen', biotop: 'Stufenland', bild: 4, wer: 'Granita', look: 'dame', ort: 'Gipfeldorf', karte: 'gipfel', vers: 'Sie trugen es lange, sie trugen es weit', wo: 'Granita wartet in ihrer Halle im Gipfeldorf, hoch oben im Stufenland.' },
  { name: 'Echozeichen', biotop: 'Tieflicht', bild: 5, wer: 'Resa Nanz', look: 'frau', ort: 'Pilzgarten', karte: 'pilzgarten', vers: 'und wurden sehr müde nach sehr langer Zeit.', wo: 'Resa Nanz lauscht in ihrer Halle, im Pilzgarten unter der Erde.' },
  { flag: 'zeichen_fund', wer: 'Vera Gessen', look: 'oma', ort: 'Fundhafen', karte: 'fundhafen', vers: 'Wer findet, der frage. Wer fragt, der hör zu:', wo: 'In Fundhafen, am Hang über dem Steg, hütet Vera Gessen Dinge, die zurückwollen. Sie lehrt den Tauchgang.' },
  { flag: 'zeichen_still', wer: 'Säusel', look: 'saeusel', ort: 'Die Stille', karte: 'stille', vers: 'Der Vierte im Kreis, der sie weckt, das bist du.', wo: 'Säusel lehrt den Kletterzug, aber erst, wenn du alle Zeichen hast und die Geschichte zu Ende erzählt ist. Such sie in der Stille.' },
];
// Eine Halle je Biotop. Neue Biotope haengen ihre mit ZEICHEN.push an, Anleitung in docs/biotop_bauen.md
const ZEICHEN = STIMMEN.filter(z => z.biotop), hatStimme = (z) => z.biotop ? SP.zeichen.includes(z.name) : !!SP.flags[z.flag];
function wegkuensteVon(w) { return WEGKUENSTE.filter(g => g.kann && g.kann(w)).map(g => g.name); }
const kunstDa = (g) => g.lehrt ? hatStimme(STIMMEN.find(z => z.wer === g.lehrt)) : SP.zeichen.includes(g.zeichen);

// ---------- Chronik ----------
let chronikStelle = 1;
function fundorte(name) { const o = []; for (const id in KARTEN) { const w = KARTEN[id].wesen; if (w) for (const a of w.arten) if (a[0] === name) o.push(KARTEN[id].titel + (a[4] === 'nacht' ? ', nachts' : a[4] === 'selten' ? ', selten' : '')); } return o; }
function entwicklungsText(w) { const e = w.evo; return !e ? '' : e.art === 'level' ? 'ab Lv ' + e.lv : e.art === 'nacht' ? 'ab Lv ' + e.lv + ', nachts' : e.art === 'tag' ? 'ab Lv ' + e.lv + ', tags' : e.art === 'vertraut' ? 'durch Vertrauen' : 'mit ' + ITEMS[e.item].name; }
