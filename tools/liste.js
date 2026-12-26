// Erzeugt docs/kreaturen_liste.md aus den Spieldaten. Aufruf: node tools/liste.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const src = ['01_gfx', '03_daten_wesen'].map(f => fs.readFileSync(path.join(root, 'js', f + '.js'), 'utf8')).join('\n');
const { WESEN, WESEN_ANZAHL, TYP_NAME } = new Function(src + ';return {WESEN,WESEN_ANZAHL,TYP_NAME};')();
const GESTALT = { kugel: 'rundes Kerlchen', zwei: 'Zweibeiner', vier: 'Vierbeiner', vogel: 'Vogel', schlange: 'Schlange', fisch: 'Fisch', raupe: 'Raupe', kokon: 'Kokon', falter: 'Falter oder Fluginsekt', kaefer: 'Käfer oder Spinne', pflanze: 'Knolle mit Blättern', baum: 'Baum', geist: 'Geist', glocke: 'Glocke', wolke: 'Wolke', golem: 'Golem', drache: 'Drache', pilz: 'Pilz', qualle: 'Qualle', stern: 'Stern', krebs: 'Krebs oder Skorpion', schnecke: 'Schnecke oder Muschel', echse: 'Echse', frosch: 'Frosch', krake: 'Krake', rochen: 'Rochen', langhals: 'Langhals', robbe: 'Robbe oder Otter', panzer: 'Schildkröte oder Gürteltier', mantis: 'Gottesanbeterin', ameise: 'Ameise oder Grille', flamme: 'Flammenwesen', tropfen: 'Tropfenwesen', kristall: 'Kristall', wirbel: 'Wirbelwind', totem: 'Totem', tafel: 'Steintafel', maske: 'Maske', eule: 'Eule', pinguin: 'Pinguin', stelz: 'Stelzvogel', igel: 'Igel', kaktus: 'Kaktus oder Koralle', blume: 'Blume', fangmaul: 'Fangpflanze', wal: 'Wal', trex: 'Raubsaurier', gnom: 'Gnom', ritter: 'Ritter', orb: 'Kugelgestirn', urne: 'Urne' };
const SELTEN = { s: 'Startkreatur', c: 'häufig', m: 'mittel', r: 'selten', e: 'Einzelgänger', g: 'Legende', y: 'Mythos' };
let out = '# Nachhall: Liste der ' + WESEN_ANZAHL + ' Kreaturen\n\nErzeugt aus `js/03_daten_wesen.js` mit `node tools/liste.js`. Nicht von Hand ändern.\n\n| Nr | Name | Typen | Gestalt | Stufe | Vorstufe | Seltenheit |\n|---|---|---|---|---|---|---|\n';
for (let i = 1; i <= WESEN_ANZAHL; i++) {
  const w = WESEN[i];
  out += `| ${i} | ${w.name} | ${TYP_NAME[w.t1]}${w.t2 ? ' / ' + TYP_NAME[w.t2] : ''} | ${GESTALT[w.arche] || w.arche} | ${w.k + 1} von ${w.n} | ${w.k > 0 ? WESEN[i - 1].name : ''} | ${SELTEN[w.tier]} |\n`;
}
fs.writeFileSync(path.join(root, 'docs', 'kreaturen_liste.md'), out);
console.log('geschrieben:', WESEN_ANZAHL);
