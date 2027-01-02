'use strict';
// ===================================================================
// NACHHALL  -  Gemalte Kampfplätze: welche Karte welches Bild bekommt (js/08t_kampfbilder.js, gepackt von tools/kampfbilder.py)
// Das Bild lädt beim Betreten der Karte, bis dahin gilt der alte Kampfplatz.
//
//   KAMPFPLATZ.von(k)      Name des Bildes für diese Karte oder null
//   KAMPFPLATZ.lade(name)  Versprechen: true, wenn es da ist
// ===================================================================
const KAMPFPLATZ = {};
{
  // Reihenfolge: ein Bild mit dem Namen der Karte, dann st_ und der Name (Platz im Ort), dann KARTE, dann drinnen die Stube und draußen die Gegend
  const KARTE = {}, REGION = { '': 'dschungel', moor: 'moor', stufen: 'stufen', tief: 'tiefe_hoehle', kueste: 'kueste', heide: 'heide', frost: 'frost', sand: 'sand', asche: 'asche' };
  for (const [name, karten] of Object.entries({
    tempel: 'tempel1 tempel2 tempel3 atem grotte geroell stollen', turm: 'turm1 turm2 turm3 versunken turmtreppe leuchtfeuer', rueckgrat: 'rueckgrat1 rueckgrat2 rueckgrat3', traum: 'schlaf1 schlaf2 schlaf3', wrack: 'wrack1 wrack2 wrack3', muehle: 'muehle1 muehle2 muehle3',
    gletscher: 'gletscher1', sanduhr: 'sanduhr1 sanduhr2 sanduhr3 sanduhr4', halle_asche: 'hg_esse hg_esse_unten', st_unterblau: 'ub_stadt', ub_riff: 'ub_wiese ub_schiff', ub_graben: 'ub_grund ub_lausch ub_glocke', ub_deck: 'ub_deck1 ub_deck2 ub_deck3',
    kueste: 'pk_lagune', tiefe_hoehle: 'pk_kristall wispersaal', heide: 'pk_heide muehle4', frost: 'pk_schnee', sand: 'pk_wueste', asche: 'pk_vulkan',
  })) for (const id of karten.split(' ')) KARTE[id] = name;
  const OHNE_NACHT = new Set(['tiefe_hoehle', 'nordlicht', 'stille', 'st_pilzgarten', 'st_unterblau', 'ub_riff', 'ub_tang', 'ub_graben']), hat = (L, id) => Object.prototype.hasOwnProperty.call(L, id);      // Nacht wird es nur im Freien, nicht in der Höhle, unter Wasser und unter dem Nordlicht
  const B = {};                                        // Name -> { bild, da, wann, nacht }
  KAMPFPLATZ.von = (k) => { if (!k) return null; for (const n of [k.id, 'st_' + k.id]) if (hat(KAMPFBILDER, n)) return n; if (hat(KARTE, k.id)) return KARTE[k.id]; if (k.innen) return k.glutflut ? 'tempel' : 'stube'; return k.sg !== undefined ? null : REGION[k.region || ''] || null; };
  KAMPFPLATZ.lade = (name) => { const b = B[name] = B[name] || { da: false, wann: 0 }; if (b.da) return Promise.resolve(true); if (b.laedt) return b.laedt; if (performance.now() < b.wann) return Promise.resolve(false); b.wann = performance.now() + 5000; return b.laedt = new Promise(r => { const i = new Image(); i.onload = () => { b.bild = i; b.da = true; b.laedt = null; r(true); }; i.onerror = () => { b.laedt = null; r(false); }; i.src = 'grafik/kampf/' + name + '.webp?' + KAMPFBILDER[name]; }); };
  function platz(name, n) { const b = B[name], k = n ? 'nacht' : 'tag'; if (b[k]) return b[k]; const m = mal(480, 232, 1); m.x.drawImage(b.bild, 0, 0, 480, 232); if (n) m.re(0, 0, 480, 232, 'rgba(18,22,78,0.5)'); return b[k] = m.c; }
  { const alt = ladeKarte; ladeKarte = function (...a) { const r = alt(...a), name = W && KAMPFPLATZ.von(W.karte); if (name) KAMPFPLATZ.lade(name); return r; }; }
  { const alt = kampfHintergrund; kampfHintergrund = function (n) { const k = modus !== 'titel' && W ? W.karte : null, name = KAMPFPLATZ.von(k); if (!name) return alt(n); if (!(B[name] && B[name].da)) { KAMPFPLATZ.lade(name); return alt(n); } return platz(name, n && !k.innen && !OHNE_NACHT.has(name)); }; }
}
