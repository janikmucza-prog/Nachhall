// Erzeugt docs/kreaturen_liste.md aus den Spieldaten. Aufruf: node tools/liste.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const src = ['00_inhalte', '01_gfx', '03_daten_wesen', '04_daten_kampf', '04b_kueken', '04c_parkarten', '04d_meerwesen', '04e_typen'].map(f => fs.readFileSync(path.join(root, 'js', f + '.js'), 'utf8')).join('\n');
const { WESEN, WESEN_ANZAHL, TYP_NAME, familie } = new Function(src + ';return {WESEN,WESEN_ANZAHL,TYP_NAME,familie};')();
const GESTALT = { kugel: 'rundes Kerlchen', zwei: 'Zweibeiner', vier: 'Vierbeiner', vogel: 'Vogel', schlange: 'Schlange', fisch: 'Fisch', raupe: 'Raupe', kokon: 'Kokon', falter: 'Falter oder Fluginsekt', kaefer: 'Käfer oder Spinne', pflanze: 'Knolle mit Blättern', baum: 'Baum', geist: 'Geist', glocke: 'Glocke', wolke: 'Wolke', golem: 'Golem', drache: 'Drache', pilz: 'Pilz', qualle: 'Qualle', stern: 'Stern', krebs: 'Krebs oder Skorpion', schnecke: 'Schnecke oder Muschel', echse: 'Echse', frosch: 'Frosch', krake: 'Krake', rochen: 'Rochen', langhals: 'Langhals', robbe: 'Robbe oder Otter', panzer: 'Schildkröte oder Gürteltier', mantis: 'Gottesanbeterin', ameise: 'Ameise oder Grille', flamme: 'Flammenwesen', tropfen: 'Tropfenwesen', kristall: 'Kristall', wirbel: 'Wirbelwind', totem: 'Totem', tafel: 'Steintafel', maske: 'Maske', eule: 'Eule', pinguin: 'Pinguin', stelz: 'Stelzvogel', igel: 'Igel', kaktus: 'Kaktus oder Koralle', blume: 'Blume', fangmaul: 'Fangpflanze', wal: 'Wal', trex: 'Raubsaurier', gnom: 'Gnom', ritter: 'Ritter', orb: 'Kugelgestirn', urne: 'Urne' };
const SELTEN = { s: 'Startkreatur', c: 'häufig', m: 'mittel', r: 'selten', e: 'Einzelgänger', g: 'Legende', y: 'Mythos' };
let out = '# Nachhall: Liste der ' + WESEN_ANZAHL + ' Kreaturen\n\nErzeugt aus `js/03_daten_wesen.js` mit `node tools/liste.js`. Nicht von Hand ändern. Nr. 387 bis 390 stehen in `js/04b_kueken.js` und schlüpfen nur aus Eiern, Nr. 391 bis 399 stehen in `js/04c_parkarten.js` und leben nur im Park, Nr. 400 bis 407 stehen in `js/04d_meerwesen.js` und leben nur in Unterblau.\n\n| Nr | Name | Typen | Gestalt | Stufe | Vorstufe | Seltenheit |\n|---|---|---|---|---|---|---|\n';
for (let i = 1; i <= WESEN_ANZAHL; i++) {
  const w = WESEN[i], F = familie(w), s = F.indexOf(i);
  out += `| ${i} | ${w.name} | ${TYP_NAME[w.t1]}${w.t2 ? ' / ' + TYP_NAME[w.t2] : ''} | ${GESTALT[w.arche] || w.arche} | ${s + 1} von ${F.length} | ${s > 0 ? WESEN[F[s - 1]].name : ''} | ${w.kueken ? 'nur aus dem Ei' : w.park ? 'nur im Park' : w.meer ? 'nur in Unterblau' : SELTEN[w.tier]} |\n`;
}
fs.writeFileSync(path.join(root, 'docs', 'kreaturen_liste.md'), out);
console.log('geschrieben:', WESEN_ANZAHL);
