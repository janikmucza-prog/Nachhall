// Baut js/00_inhalte.js aus den Dateien in inhalte/. So laeuft das Spiel auch ohne Server und ohne Nachladen.
// Aufruf: node tools/inhalte.js          schreibt die Datei
//         node tools/inhalte.js --pruefe  meldet nur, ob sie noch zu den Quellen passt
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), lies = (n) => JSON.parse(fs.readFileSync(path.join(root, 'inhalte', n), 'utf8'));
const attacken = lies('attacken.json'), chronik = lies('chronik_texte.json'), dialoge = lies('dialoge_gruenwirr.json'), briefe = lies('briefe_mentorin.json'), typen = lies('typen.json'), signaturen = lies('signaturen.json');
const zeilen = (liste) => '[\n' + liste.map(e => '    ' + JSON.stringify(e)).join(',\n') + '\n  ]';
let aus = "'use strict';\n// Erzeugt aus inhalte/*.json mit node tools/inhalte.js. Nicht von Hand ändern: Quelle sind die JSON-Dateien.\nconst INHALT = {\n";
aus += '  typen: ' + JSON.stringify(typen.typen) + ',\n';
aus += '  signaturen: ' + JSON.stringify(signaturen.zuordnung) + ',\n';
aus += '  attacken: ' + zeilen(attacken) + ',\n';
aus += '  chronik: {\n' + Object.keys(chronik).map(k => '    ' + JSON.stringify(k) + ': ' + JSON.stringify(chronik[k])).join(',\n') + '\n  },\n';
aus += '  dialoge: ' + zeilen(dialoge) + ',\n';
aus += '  briefe: ' + zeilen(briefe) + '\n};\n';
const ziel = path.join(root, 'js', '00_inhalte.js');
if (process.argv.includes('--pruefe')) { const ist = fs.existsSync(ziel) ? fs.readFileSync(ziel, 'utf8') : ''; if (ist !== aus) { console.log('js/00_inhalte.js passt nicht mehr zu inhalte/. Bitte node tools/inhalte.js ausführen.'); process.exit(1); } console.log('js/00_inhalte.js ist aktuell.'); }
else { fs.writeFileSync(ziel, aus); console.log('geschrieben: js/00_inhalte.js mit ' + attacken.length + ' Attacken, ' + Object.keys(chronik).length + ' Chroniktexten, ' + dialoge.length + ' Dialogen, ' + briefe.length + ' Briefen'); }
