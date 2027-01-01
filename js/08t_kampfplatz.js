'use strict';
// ===================================================================
// NACHHALL  -  Gemalte Kampfplätze: welche Karte welches Bild bekommt (js/08t_kampfbilder.js, gepackt von tools/kampfbilder.py)
// Hallen, Stadthäuser, Kaufhaus und Unterblau behalten ihre eigenen. Das Bild lädt beim Betreten der Karte, bis dahin gilt der alte Kampfplatz.
//
//   KAMPFPLATZ.von(k)      Name des Bildes für diese Karte oder null
//   KAMPFPLATZ.lade(name)  Versprechen: true, wenn es da ist
// ===================================================================
const KAMPFPLATZ = {};
{
  const REGION = { '': 'dschungel', moor: 'moor', stufen: 'stufen', tief: 'tiefe_hoehle', kueste: 'kueste', heide: 'heide', frost: 'frost', sand: 'sand', asche: 'asche' }, OHNE_NACHT = new Set(['tiefe_hoehle', 'nordlicht']);      // im Freien, nur nicht in der Höhle und unter dem Nordlicht
  const KARTE = { nordlicht: 'nordlicht', gletscher1: 'gletscher', gletscher2: 'gletscher2', gletscher3: 'gletscher3', gletscher4: 'gletscher4', muehle2: 'muehle', muehle3: 'muehle', pk_lagune: 'kueste', pk_kristall: 'tiefe_hoehle', pk_heide: 'heide', pk_schnee: 'frost', pk_wueste: 'sand', pk_vulkan: 'asche' };
  for (const [name, karten] of Object.entries({ tempel: 'tempel1 tempel2 tempel3 grotte geroell stollen', turm: 'turm1 turm2 turm3 versunken', rueckgrat: 'rueckgrat1 rueckgrat2 rueckgrat3', traum: 'schlaf1 schlaf2 schlaf3', wrack: 'wrack1 wrack2 wrack3' })) for (const id of karten.split(' ')) KARTE[id] = name;
  const B = {};                                        // Name -> { bild, da, wann, nacht }
  KAMPFPLATZ.von = (k) => !k ? null : Object.prototype.hasOwnProperty.call(KARTE, k.id) ? KARTE[k.id] : k.innen || k.sg !== undefined ? null : REGION[k.region || ''] || null;
  KAMPFPLATZ.lade = (name) => { const b = B[name] = B[name] || { da: false, wann: 0 }; if (b.da) return Promise.resolve(true); if (b.laedt) return b.laedt; if (performance.now() < b.wann) return Promise.resolve(false); b.wann = performance.now() + 5000; return b.laedt = new Promise(r => { const i = new Image(); i.onload = () => { b.bild = i; b.da = true; b.laedt = null; r(true); }; i.onerror = () => { b.laedt = null; r(false); }; i.src = 'grafik/kampf/' + name + '.webp?' + KAMPFBILDER[name]; }); };
  function platz(name, n) { const b = B[name], k = n ? 'nacht' : 'tag'; if (b[k]) return b[k]; const m = mal(480, 232, 1); m.x.drawImage(b.bild, 0, 0, 480, 232); if (n) m.re(0, 0, 480, 232, 'rgba(18,22,78,0.5)'); return b[k] = m.c; }
  { const alt = ladeKarte; ladeKarte = function (...a) { const r = alt(...a), name = W && KAMPFPLATZ.von(W.karte); if (name) KAMPFPLATZ.lade(name); return r; }; }
  { const alt = kampfHintergrund; kampfHintergrund = function (n) { const k = modus !== 'titel' && W ? W.karte : null, name = KAMPFPLATZ.von(k); if (!name) return alt(n); if (!(B[name] && B[name].da)) { KAMPFPLATZ.lade(name); return alt(n); } return platz(name, n && !k.innen && !OHNE_NACHT.has(name)); }; }
}
