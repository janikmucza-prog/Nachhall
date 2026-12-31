# Baut aus der Werkstatt die gemalten Karten des Stufenlands und das Leisenarchiv: je Karte ein fertiges Bild, einen Bogen mit Schablonen und beweglichen Dingen und das Verzeichnis dazu.
#
#   python3 tools/stufenbogen.py WERKSTATT                      alle Karten
#   python3 tools/stufenbogen.py WERKSTATT tief                 alle Karten einer Landschaft
#   python3 tools/stufenbogen.py WERKSTATT gipfel windgrat      nur diese
#   --probe ORDNER    dazu Bilder zum Ansehen: <karte>.png (Raster, gesperrte Felder rot, Beanstandetes gelb umrandet) und <karte>_vor.png (rosa: liegt vor Figuren)
#   --nur-pruefen     nichts schreiben, nur sagen, welche Teile auf begehbaren Feldern stehen
#
# WERKSTATT ist der Ordner mit baukasten/stufen (karte.py, karten/NAME.json), baukasten/archiv (karte.py, archiv.json) und haeuser/ (terrassen, gipfeldorf). Er liegt nicht im Spiel.
# Gerechnet wird mit karte.py des Zeichners, darum gleicht das Bild dem Entwurf Punkt für Punkt. Was im Spiel anders sein soll, steht als Angabe in
# js/08t_land_stufen_<karte>.js zwischen ANGABEN ANFANG und ANGABEN ENDE (strenges JSON). Alle Felder erklärt docs/bildkarten.md.
#
# WIE EINE KARTE ENTSTEHT
#   1. karte.py läuft bis kurz vor dem Zusammensetzen. Danach gibt es den nackten Boden und die Liste D aller Teile mit Bild, Ort und Fußpunkt.
#   2. Bewegliches und alles mit Bedingung wird herausgenommen. Der Rest kommt in ein einziges Bild, mit Schatten, Dunst und Licht des Entwurfs.
#   3. Zu jedem Bildpunkt ist bekannt, welchem Teil er gehört. Wo eine Figur hinter diesem Teil stehen kann, kommt der Punkt in eine Schablone.
#      Das Spiel schneidet damit Stücke aus dem fertigen Bild und malt sie über die Figur. Es gibt also kein Teil doppelt, und nichts passt schlecht zusammen.
#   4. Fenster und Laternen (Tabelle LICHT) bekommen ein eigenes helles Bild für die Nacht.
import sys, os, re, json, io, hashlib, pathlib, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
ROOT = pathlib.Path(__file__).resolve().parent.parent
# Karten je Landschaft. Der Name der Landschaft ist auch der Ordner in der Werkstatt, in grafik/land/ und in den Dateinamen
LAENDER = {
    'stufen': 'terrassen gipfel nebeltreppe windgrat spiegelhof drehhof zwischenstufe wendelstein zungengrat gipfeldach wolkenbank archiv'.split(),
    'tief': 'tropfstein pilzgarten echogrotte unterfluss tanzhoehle kristallhalle kristallherz schwarzersee schneckenmoor stille zwillingsschacht wispersaal'.split(),
    'frost': 'schneepass lawinenhang eisspiegel tannengrund daunendorf hohenfrost gletschertor gletscher1 gletscher2 gletscher3 gletscher4 nordlicht'.split(),
    'sand': 'duenenweg flimmerebene knochental glaswueste treibsand sternenoase siebenbrunn tausendtor sanduhr1 sanduhr2 sanduhr3 sanduhr4'.split(),
    'heide': 'lerchenweg mohnfelder windallee alterkanal scheuchenfeld ernteglueck nesthof strohweiler grosswinden'.split(),
}
LAND = {k: l for l, L in LAENDER.items() for k in L}
KARTEN = list(LAND)
BREIT, LUFT, GUETE = 1024, 2, 82

# ---------- Was für jede Karte gilt ----------
# Flach: liegt am Boden, verdeckt nie eine Figur und darf auf begehbaren Feldern liegen
FLACH = {'halme1', 'halme2', 'enzian', 'steine', 'hoch', 'd_verwehung', 'd_edelweiss', 'zunge', 'o_scheibe', 'o_treppe_frei', 'o_wolkenboot', 'a_papier', 'p_gras', 'p_gras2', 'p_klein', 'gruenwirr/halme1', 'gruenwirr/halme2', 'gruenwirr/halme3', 'k_gras|halme', 'k_blume|halme', 'p_gras|halme', 'p_gras2|halme', 'p_haufen|halme', 'h_bogen', 'k_boden|halme', 'p_rot2|halme', 'p_knochgras2|halme', 'p_glasgras|halme', 'u_leiter', 'u_loch'}
# Kleine Fassungen dieser Teile gelten auch als flach, bis zu dieser Höhe in Bildpunkten
FLACH_BIS = {'p_fels': 30, 'p_farn': 30}
# Diese Teile sind immer beweglich. Angaben einer Karte gehen vor
REGEL = {
    'wolkenschaf': {'wenn': 'q_horn=2', 'regt': 'schaf', 'schatten': 0},      # die Herde kommt erst nach der Aufgabe „Die Wolkenherde“
    'laternenschnur': {'regt': 'schnur', 'schatten': 0},
    'fahnen': {'regt': 'fahnen', 'schatten': 0},
    'windspiel': {'regt': 'pendel', 'schatten': 1},
}
# Schornsteine: Punkt im Bild, aus dem Rauch steigt
RAUCH = {'t_rasthaus': [122, 2], 't_schief': [108, 1], 'd_glockenguss': [27, 30]}
# Diese rücken nie von selbst
NAGELFEST = {'zaunseite', 'n_zaun', 'h_henna', 'h_muehle', 'h_schleuse', 'h_schober', 't_tor', 'n_bett', 'w_haus', 'z_falter', 'z_tee', 'z_uhr', 'mauer', 'teehecke', 'tempel', 'kletterwand', 'zunge', 'fahnen', 'bambus', 'o_zungenberg', 'o_wendel_schuhe', 'o_wendel_bauch', 'o_wendel_kopf', 'berggesicht'}
# Häuser und Sachen der Orte in der Goldheide heißen haus/NUMMER oder stadt/NUMMER. Sie stehen genau da, wo sie im Spiel schon immer standen, und bringen ihren Rang mit
Ortsding = lambda n: n.split('/')[0] in ('haus', 'stadt')
# Durch diese geht man hindurch
TORBOGEN = {'t_tor', 'bogen'}
# Auf diesen Karten rollt ein starkes Wesen die Felsen weg (felsStoss in js/08g_hallen.js). Sie sind darum einzelne Dinge
ROLLT = {'gipfel', 'nebeltreppe', 'wendelstein'}
# Streusteine, die karte.py auf die Wiese würfelt. Stehen sie auf einem begehbaren Feld, rücken sie von selbst an den nächsten Rand
STREU = {'steinturm', 'fels1', 'fels2', 'fels3'}
# Fenster und Lampen im Bild: [x, y, halbe Breite, halbe Höhe, Art]. Art: 0 Scheibe (nachts warm), 1 bunt (behält die Farbe), 2 Feuer (bunt und flackert)
LICHT = {
    't_rasthaus': [[46, 67, 7, 8, 0], [113, 67, 7, 8, 0], [45, 113, 7, 9, 0], [115, 113, 7, 9, 0]],
    't_kraemer': [[37, 72, 5, 6, 0], [50, 72, 5, 6, 0], [107, 72, 5, 6, 0], [119, 72, 5, 6, 0]],
    't_schief': [[42, 98, 9, 12, 0], [83, 91, 9, 11, 0]],
    't_stapel': [[44, 25, 5, 5, 0], [44, 52, 5, 5, 0], [29, 81, 4, 5, 0], [44, 81, 5, 5, 0], [59, 81, 4, 5, 0], [27, 111, 4, 5, 0], [44, 111, 5, 5, 0], [60, 111, 4, 5, 0], [23, 137, 5, 5, 0], [44, 137, 5, 5, 0], [64, 137, 5, 5, 0], [18, 161, 5, 5, 0], [69, 161, 5, 5, 0]],
    'g_rasthaus': [[49, 119, 6, 9, 0], [136, 119, 6, 9, 0]],
    'g_schneeforscher': [[98, 53, 5, 6, 0], [82, 103, 6, 6, 0], [114, 103, 6, 6, 0], [42, 133, 8, 8, 0], [150, 130, 11, 12, 0]],
    'g_aussicht': [[47, 109, 11, 17, 1], [114, 109, 10, 17, 1]],
    'g_halle2': [[56, 132, 11, 11, 1], [182, 132, 11, 11, 1]] + [[x, y, 2, 3, 1] for x, y in ((42, 105), (51, 99), (61, 94), (69, 89), (76, 85), (86, 80), (95, 75), (103, 71), (112, 65), (123, 65), (132, 70), (140, 75), (150, 80), (164, 89), (173, 94), (182, 99), (187, 103), (195, 106))],
    'steinlaterne': [[14, 20, 5, 6, 0]],
    'p_laterne': [[13, 28, 5, 8, 0]],
    'laternenschnur': [[11, 19, 9, 9, 1], [31, 29, 9, 9, 1], [56, 36, 9, 9, 1], [83, 26, 9, 9, 1], [102, 15, 9, 9, 1]],
    'o_ringlaterne': [[22, 28, 8, 9, 1]],
    'o_sonnenlampe': [[30, 33, 17, 17, 1]],
    'o_ratsfeuer': [[35, 24, 15, 24, 2]],
    'd_glockenguss': [[27, 50, 9, 9, 2]],
    'h_henna': [[51, 119, 13, 15, 0], [153, 119, 13, 15, 0]],
    'h_schleuse': [[37, 85, 12, 11, 0], [89, 85, 12, 11, 0]],
}


# ---------- Das Spiel fragen ----------
def spiel():
    """Raster, Figuren, Funde und Tore, wie sie im Spiel stehen."""
    js = r"""
const fs=require('fs'),path=require('path'),root=process.argv[1];
const karten=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/src="js\/(05[^"]*)\.js"/g)].map(m=>m[1]).filter(f=>!/^05[bc]_/.test(f));
const src=['00_inhalte','01_gfx',...karten].map(f=>fs.readFileSync(path.join(root,'js',f+'.js'),'utf8')).join('\n');
const laut=console.error;console.error=()=>{};const {KARTEN,FEST}=new Function(src+';return {KARTEN,FEST};')();console.error=laut;
const o={};for(const id of process.argv.slice(2)){const k=KARTEN[id];o[id]={w:k.w,h:k.h,z:k.z.map(r=>r.join('')),tore:k.tore||[],figuren:(k.figuren||[]).map(f=>({name:f.name,x:f.x,y:f.y})),items:k.items||[],extras:k.extras||[],briefe:k.briefe||[],schalter:k.schalter||null,taten:Object.keys(k.taten||{})};}
console.log(JSON.stringify({FEST,k:o}));"""
    r = subprocess.run(['node', '-e', js, str(ROOT), *KARTEN], capture_output=True, text=True, check=True)
    return json.loads(r.stdout)


def angaben(js):
    text = js.read_text(encoding='utf8')
    m = re.search(r'// ANGABEN ANFANG[^\n]*\n(.*?)\n// ANGABEN ENDE', text, re.S)
    if not m: raise SystemExit(js.name + ': die Zeilen ANGABEN ANFANG und ANGABEN ENDE fehlen')
    try: return text, json.loads(m.group(1))
    except json.JSONDecodeError as e: raise SystemExit('%s: Angaben sind kein gültiges JSON: %s' % (js.name, e))


# ---------- karte.py in Abschnitten ausführen ----------
class Entwurf:
    def __init__(self, werk, name, vorlage, raster):
        self.pfad = werk / 'baukasten/stufen/karte.py'
        q = self.pfad.read_text(encoding='utf8')
        def ersetze(a, b):
            nonlocal q
            if q.count(a) != 1: raise SystemExit('karte.py hat sich geändert, diese Stelle fehlt: ' + a[:70])
            q = q.replace(a, b)
        ersetze("K_=json.load(open(U+f'karten/{NAME}.json'))", 'K_=VORLAGE')
        ersetze("P=json.load(open(U+f'karten/{NAME}.plan.json'))", "P={'raster':RASTER}")
        marken = ['fg=json.load(open(sys.argv[3]))', 'sd=ImageDraw.Draw(sch)', 'for i,j,look,dr in fg:', 'for Y,b,X,T,n in D:', 'for Y,b,X,T,n in sorted(D', '# ---------- Licht:', "if K_.get('wind'):\n    wi=", 'for X,Y,q in L:', "if K_.get('wendel'):", 'Image.fromarray(a.clip']
        ort = [q.find(m) for m in marken]
        if -1 in ort or ort != sorted(ort): raise SystemExit('karte.py hat sich geändert, die Abschnitte passen nicht mehr: ' + str(dict(zip(marken, ort))))
        self.t = {'vor': q[:ort[0]], 'schatten': q[ort[1]:ort[2]] + q[ort[3]:ort[4]], 'licht': q[ort[5]:ort[6]], 'lampen': q[ort[7]:ort[8]], 'wendel': q[ort[8]:ort[9]]}
        self.g = {'__file__': str(self.pfad), '__name__': 'karte', 'VORLAGE': vorlage, 'RASTER': raster}
        alt = sys.argv; sys.argv = ['karte.py', name, '/dev/null']
        try: self.lauf('vor')
        finally: sys.argv = alt

    def vorlage(werk, name): return json.loads((werk / 'baukasten/stufen/karten' / (name + '.json')).read_text(encoding='utf8'))
    vorlage = staticmethod(vorlage)

    def lauf(self, teil): exec(compile(self.t[teil], 'karte.py:' + teil, 'exec'), self.g)
    def bild(self, n): return self.g['bild'](n)

    def boden(self, teile):
        """Nackter Boden mit den Schatten dieser Teile."""
        self.g['D'] = teile; self.lauf('schatten'); return self.g['bild_'].copy()

    def licht(self):
        """Das Licht des Entwurfs ist linear: Bild mal Faktor plus Zugabe. Beides kommt heraus, wenn man Schwarz und Weiß hineingibt."""
        aus = []
        for w in (0, 255):
            self.g['bild_'] = Image.new('RGBA', (self.g['W'], self.g['HH']), (w, w, w, 255)); self.lauf('licht'); self.lauf('lampen'); aus.append(self.g['a'].copy())
        return (aus[1] - aus[0]) / 255, aus[0]

    def wendel(self, feld, hart=False):
        """Am Wendelstein sehen die Stockwerke oben gleich aus (karte.py, wendel). Dieselbe Rechnung auch für das Feld der Teile."""
        if not self.g['K_'].get('wendel'): return feld
        if not hart: self.g['a'] = feld.copy(); self.lauf('wendel'); return self.g['a']
        probe = np.zeros(feld.shape + (3,)); b = self.g['K_']['wendel'][0] * 32; v = self.g['K_']['wendel'][2]; probe[:, v * b:(v + 1) * b] = 1
        self.g['a'] = probe; self.lauf('wendel'); m = self.g['a'][..., 0] > .5; aus = feld.copy()
        for n in range(feld.shape[1] // b):
            if n != v: s = slice(n * b, (n + 1) * b); aus[:, s] = np.where(m[:, s], feld[:, v * b:(v + 1) * b], feld[:, s])
        return aus


class Archiv(Entwurf):
    """Das Leisenarchiv hat ein eigenes, kürzeres karte.py. Auch sein Licht ist linear, die Lampen stecken darin."""
    def vorlage(werk, name): return json.loads((werk / 'baukasten/archiv/archiv.json').read_text(encoding='utf8'))
    vorlage = staticmethod(vorlage)

    def __init__(self, werk, name, vorlage, raster):
        self.pfad = werk / 'baukasten/archiv/karte.py'; q = self.pfad.read_text(encoding='utf8')
        for a, b in (("K_=json.load(open(U+'archiv.json'))", 'K_=VORLAGE'), ("json.load(open(U+'archiv.plan.json'))['raster']", 'RASTER')):
            if q.count(a) != 1: raise SystemExit('karte.py hat sich geändert, diese Stelle fehlt: ' + a)
            q = q.replace(a, b)
        ort = [q.find(m) for m in ("sch=Image.new('L',(W,HH))", 'for i,j,look,dr in', 'for Y,b,X,T_,n in D:', 'for Y,b,X,T_,n in sorted(D', '# ---------- Licht:', 'Image.fromarray(a.clip')]
        if -1 in ort or ort != sorted(ort): raise SystemExit('karte.py des Archivs hat sich geändert: ' + str(ort))
        self.t = {'vor': q[:ort[0]], 'schatten': 'bi=BODEN.copy()\n' + q[ort[0]:ort[1]] + q[ort[2]:ort[3]] + 'bild_=bi\n', 'licht': 'bi=bild_\n' + q[ort[4]:ort[5]], 'lampen': ''}
        self.g = {'__file__': str(self.pfad), '__name__': 'karte', 'VORLAGE': vorlage, 'RASTER': raster}; self.lauf('vor'); self.g['BODEN'] = self.g['bi'].copy()


class Tief(Entwurf):
    """Tieflicht: Licht und Leuchten stehen fest im Bild. karte.py braucht die Figuren schon beim Würfeln, damit kein Riesenpilz vor ihnen steht."""
    def vorlage(werk, name): return json.loads((werk / 'baukasten/tief/karten' / (name + '.json')).read_text(encoding='utf8'))
    vorlage = staticmethod(vorlage)

    def __init__(self, werk, name, vorlage, raster):
        self.pfad = werk / 'baukasten/tief/karte.py'; q = self.pfad.read_text(encoding='utf8')
        for a, b in (("K_=json.load(open(U+f'karten/{NAME}.json'))", 'K_=VORLAGE'), ("json.load(open(U+f'karten/{NAME}.plan.json'))['raster']", 'RASTER'), ('LEUTE=[q[:2] for q in json.load(open(sys.argv[3]))] if len(sys.argv)>3 else []', "LEUTE=VORLAGE['leute']")):
            if q.count(a) != 1: raise SystemExit('karte.py hat sich geändert, diese Stelle fehlt: ' + a)
            q = q.replace(a, b)
        ort = [q.find(m) for m in ("sch=Image.new('L',(W,HH))", 'for i,j,look,dr in', 'for Y,b,X,T,n in D:', 'for Y,b,X,T,n in sorted(D', '# ---------- Licht:', 'Image.fromarray(a.clip(0,255).astype(np.uint8)).save(')]
        if -1 in ort or q.count('NAME=sys.argv[1]') != 1 or ort != sorted(ort): raise SystemExit('karte.py des Tieflichts hat sich geändert: ' + str(ort))
        self.t = {'vor': q[:ort[0]].replace('NAME=sys.argv[1]', 'NAME=%r' % name), 'schatten': 'bi=BODEN.copy()\n' + q[ort[0]:ort[1]] + q[ort[2]:ort[3]] + 'bild_=bi\n', 'licht': 'bi=bild_;L=list(LAMPEN)\n' + q[ort[4]:ort[5]], 'lampen': ''}
        self.g = {'__file__': str(self.pfad), '__name__': 'karte', 'VORLAGE': vorlage, 'RASTER': raster}; self.lauf('vor'); self.g['BODEN'] = self.g['bi'].copy(); self.g['LAMPEN'] = list(self.g['L'])


class Heide(Entwurf):
    """Goldheide: Sommerlicht mit Wolkenschatten steht fest im Bild. Häuser und Sachen der beiden Orte holt karte.py aus den Ordnern haeuser und stadt."""
    def vorlage(werk, name):
        K = json.loads((werk / 'baukasten/heide/karten' / (name + '.json')).read_text(encoding='utf8'))
        if K.get('stadt'): K['pflanzen'] = [[n, X / 32, Y / 32] for n, X, Y in (q for q in Heide.stadt(werk, name) if isinstance(q[0], str))]      # stehen an den Plätzen der alten, `ruecken` und `weg` gelten auch für sie
        return K
    vorlage = staticmethod(vorlage)
    stadt = staticmethod(lambda werk, name: json.loads((werk / 'baukasten/heide/stadt' / (name + '.json')).read_text(encoding='utf8')))

    def __init__(self, werk, name, vorlage, raster):
        self.pfad = werk / 'baukasten/heide/karte.py'; q = self.pfad.read_text(encoding='utf8')
        # Schleusentore würfeln mit eigenem Würfel, sonst sähe in jedem Stand die ganze Karte anders aus
        for a, b in (("K_=json.load(open(U+f'karten/{NAME}.json'))", 'K_=VORLAGE'), ("json.load(open(U+f'karten/{NAME}.plan.json'))['raster']", 'RASTER'), ('LEUTE=[q[:2] for q in json.load(open(sys.argv[3]))] if len(sys.argv)>3 else []', "LEUTE=VORLAGE['leute']"),
                     ("for q in range(a+1,e-2,7): c=r.choice(", "for q in range(a+1,e-2,7): c=random.Random(q*31+b_).choice("), ("n if schatten else 'halme'))", "n if schatten else n+'|halme'))"), ('NAME=sys.argv[1]', 'NAME=%r' % name),
                     ("STADT=[tuple(q) for q in json.load(open(U+f'stadt/{NAME}.json'))]", "STADT=[tuple(q) for q in json.load(open(U+f'stadt/{NAME}.json')) if not isinstance(q[0],str)]+[(q[0],round(q[1]*32),round(q[2]*32)) for q in K_['pflanzen']];KLEIN={(q[0],round(q[1]*32),round(q[2]*32)):q[3] for q in K_['pflanzen'] if len(q)>3}"),
                     (".get(n,.9),spiegel=(X//32)%2)", ".get(n,.9)*KLEIN.get((n,X,Y),1),spiegel=(X//32)%2)"),
                     ("'haus' if K_['stadt']=='pflaster' or q[3]<0 else 'stadt'))", "('haus/' if K_['stadt']=='pflaster' or q[3]<0 else 'stadt/')+str(q[0])))"), ("if n in('figur',", "if n.split('/')[0] in('figur',")):
            if q.count(a) != 1: raise SystemExit('karte.py hat sich geändert, diese Stelle fehlt: ' + a)
            q = q.replace(a, b)
        ort = [q.find(m) for m in ("sch=Image.new('L',(W,HH))", 'for i,j,look,dr in', 'for Y,b,X,T,n in D:', 'for Y,b,X,T,n in sorted(D', '# ---------- Licht:', 'Image.fromarray(a.clip(0,255).astype(np.uint8)).save(')]
        if -1 in ort or ort != sorted(ort): raise SystemExit('karte.py der Goldheide hat sich geändert: ' + str(ort))
        self.t = {'vor': q[:ort[0]], 'schatten': 'bi=BODEN.copy()\n' + q[ort[0]:ort[1]] + q[ort[2]:ort[3]] + 'bild_=bi\n', 'licht': 'bi=bild_;r=random.Random(5)\n' + q[ort[4]:ort[5]], 'lampen': ''}
        nass = [z.replace('B', '~') for z in raster] if name == 'alterkanal' else raster      # die Tore malt karte.py über das Wasser
        self.g = {'__file__': str(self.pfad), '__name__': 'karte', 'VORLAGE': vorlage, 'RASTER': nass}; self.lauf('vor'); self.g['BODEN'] = self.g['bi'].convert('RGBA')


class Frost(Entwurf):
    """Frostkamm. Draußen und die beiden Orte setzt karte.py zusammen, den Gletscher und das Nordlicht hoehle.py. Das Licht steht fest im Bild."""
    HOEHLE = {'gletscher1', 'gletscher2', 'gletscher3', 'gletscher4', 'nordlicht'}
    stadt = staticmethod(lambda werk, name: json.loads((werk / 'baukasten/frost/stadt' / (name + '.json')).read_text(encoding='utf8')))

    def vorlage(werk, name):
        K = json.loads((werk / 'baukasten/frost/karten' / (name + '.json')).read_text(encoding='utf8')); K.pop('spielbild', 0); K['wetter'] = []; K.setdefault('spuren', [])      # Wesen und Wetter kommen aus dem Spiel
        if K.get('stadt'): K['pflanzen'] = [[n, X / 32, Y / 32] for n, X, Y in (q for q in Frost.stadt(werk, name) if isinstance(q[0], str))]
        return K
    vorlage = staticmethod(vorlage)

    def bogen_teilen(self, ordner):
        """Der Eisbogen am Gletschertor hat eine Tür aus Eis. Im Spiel geht sie auf, darum ist sie ein eigenes Bild. Dahinter geht das Dunkel des Bogens weiter."""
        a = np.array(Image.open(ordner / 'h_bogen.png').convert('RGBA')); ei = np.zeros_like(a); x0, x1, y0, y1 = 111, 189, 105, 247; s = a[y0:y1, x0:x1]; hell = (s[..., 0] > 105) & (s[..., 3] > 0)
        L, n = nd.label(hell); g = nd.sum(hell, L, range(n + 1)); m = nd.binary_fill_holes(nd.binary_dilation(L == int(np.argmax(g)), iterations=2)); ei[y0:y1, x0:x1][m] = s[m]
        for j in range(y0, y1): r = m[j - y0]; a[j, x0:x1][r] = a[min(j, 241), x0 - 3]
        return {'h_bogen': Image.fromarray(a), 'h_ei': Image.fromarray(ei).crop((x0, y0, x1, y1))}

    def __init__(self, werk, name, vorlage, raster):
        hoehle = name in self.HOEHLE; self.pfad = werk / 'baukasten/frost' / ('hoehle.py' if hoehle else 'karte.py'); q = self.pfad.read_text(encoding='utf8')
        tausch = [("K_=json.load(open(U+f'karten/{NAME}.json'))", 'K_=VORLAGE'), ("json.load(open(U+f'karten/{NAME}.plan.json'))['raster']", 'RASTER'), ('LEUTE=[q[:2] for q in json.load(open(sys.argv[3]))] if len(sys.argv)>3 else []', "LEUTE=VORLAGE['leute']"), ('NAME=sys.argv[1]', 'NAME=%r' % name), ("n if schatten else 'halme'))", "n if schatten else n+'|halme'))"), ('_b={}', '_b=VORRAT')]
        if not hoehle: tausch += [
            ("STADT=[tuple(q) for q in json.load(open(U+f'stadt/{NAME}.json'))]", "ENGER={(q[0],round(q[1]*32),round(q[2]*32)):q[3] for q in K_.get('pflanzen',[]) if len(q)>3};STADT=[tuple(q) for q in json.load(open(U+f'stadt/{NAME}.json')) if not isinstance(q[0],str)]+[(q[0],round(q[1]*32),round(q[2]*32)) for q in K_['pflanzen']]"),
            ('.get(n,.8),spiegel=(X//32)%2)', '.get(n,.8)*ENGER.get((n,X,Y),1),spiegel=(X//32)%2)'), ("int(q[1]),int(q[2]),'haus'))", "int(q[1]),int(q[2]),'haus/'+str(q[0])))"), ("if n in('figur','haus')", "if n.split('/')[0] in('figur','haus')")]
        for a, b in tausch:
            if q.count(a) != 1: raise SystemExit(self.pfad.name + ' des Frostkamms hat sich geändert, diese Stelle fehlt: ' + a)
            q = q.replace(a, b)
        ort = [q.find(m) for m in ("sch=Image.new('L',(W,HH))", 'for i,j,look,dr in', 'for Y,b,X,T,n in D:', 'for Y,b,X,T,n in sorted(D', '# ---------- Licht', 'Image.fromarray(a.clip(0,255).astype(np.uint8)).save(')]
        if hoehle: ort[4] = q.find('# ---------- Licht ----------')
        if -1 in ort or ort != sorted(ort): raise SystemExit(self.pfad.name + ' des Frostkamms hat sich geändert: ' + str(ort))
        self.t = {'vor': q[:ort[0]], 'schatten': 'bi=BODEN.copy()\n' + q[ort[0]:ort[1]] + q[ort[2]:ort[3]] + 'bild_=bi\n', 'licht': 'bi=bild_\n' + q[ort[4]:ort[5]], 'lampen': ''}
        self.g = {'__file__': str(self.pfad), '__name__': 'karte', 'VORLAGE': vorlage, 'RASTER': raster, 'VORRAT': self.bogen_teilen(self.pfad.parent) if name == 'gletschertor' else {}}; self.lauf('vor'); self.g['BODEN'] = self.g['bi'].convert('RGBA')


class Sand(Entwurf):
    """Flimmersand. Draußen und die beiden Orte setzt karte.py zusammen, die vier Kammern sanduhr.py. Das Licht steht fest im Bild, in der Sternenoase ist es immer Nacht."""
    stadt = staticmethod(lambda werk, name: json.loads((werk / 'baukasten/sand/stadt' / (name + '.json')).read_text(encoding='utf8')))

    def vorlage(werk, name):
        K = json.loads((werk / 'baukasten/sand/karten' / (name + '.json')).read_text(encoding='utf8')); K.setdefault('spuren', [])
        if K.get('stadt'): K['pflanzen'] = [[n, X / 32, Y / 32] for n, X, Y in (q for q in Sand.stadt(werk, name) if isinstance(q[0], str))]
        return K
    vorlage = staticmethod(vorlage)

    def __init__(self, werk, name, vorlage, raster):
        # Was das Spiel selbst hinstellt, kommt nicht ins Bild: Oasen, Spiegelbilder, Schädel, Sandhaufen, Sanduhren und Funde
        for q, weg in (('oasen', ''), ('spiegel', ''), ('gross', 'k_schaedel'), ('dinge', ('u_haufen', 'u_uhr', 'u_topf'))):
            if q in vorlage: vorlage[q] = [e for e in vorlage[q] if isinstance(e[0], str) and not e[0].startswith(weg)] if weg else []
        kammer = name.startswith('sanduhr'); self.pfad = werk / 'baukasten/sand' / ('sanduhr.py' if kammer else 'karte.py'); q = self.pfad.read_text(encoding='utf8')
        tausch = [("K_=json.load(open(U+f'karten/{NAME}.json'))", 'K_=VORLAGE'), ('NAME=sys.argv[1]', 'NAME=%r' % name)]
        if kammer: tausch += [("Z=P_['raster']", 'Z=RASTER'), ('for Y,b,X,T in D: yy', 'for Y,b,X,T,*_ in D: yy'), ('int(T+h_-q.height)))', 'int(T+h_-q.height),n))'),
            ("j*32+31-b.height))\n        else:", "j*32+31-b.height,'u_pfosten'))\n        else:"), ('j*32+31-28+(k%2)))', "j*32+31-28+(k%2),'u_'+bk))"), ('j*32+18-b.height+14))', "j*32+18-b.height+14,'u_leiter'))"), ('j*32+34-b.height))', "j*32+34-b.height,'u_loch'))")]
        else: tausch += [
            ("json.load(open(U+f'karten/{NAME}.plan.json'))['raster']", 'RASTER'), ('LEUTE=[q[:2] for q in json.load(open(sys.argv[3]))] if len(sys.argv)>3 else []', "LEUTE=VORLAGE['leute']"), ("n if schatten and 'duene' not in n else 'halme'))", "n if schatten and 'duene' not in n else n+'|halme'))"),
            ("STADT=[tuple(q) for q in json.load(open(U+f'stadt/{NAME}.json'))]", "ENGER={(q[0],round(q[1]*32),round(q[2]*32)):q[3] for q in K_.get('pflanzen',[]) if len(q)>3};STADT=[tuple(q) for q in json.load(open(U+f'stadt/{NAME}.json')) if not isinstance(q[0],str)]+[(q[0],round(q[1]*32),round(q[2]*32)) for q in K_['pflanzen']]"),
            ("int(j*32+h_*32-q.height+6),'halme'))", "int(j*32+h_*32-q.height+6),'insel|halme'))"), ('.get(n,.8),spiegel=(X//32)%2)', '.get(n,.8)*ENGER.get((n,X,Y),1),spiegel=(X//32)%2)'), ("int(q[1]),int(q[2]),'haus'))", "int(q[1]),int(q[2]),'haus/'+str(q[0])))"), ("if n in('figur','haus')", "if n.split('/')[0] in('figur','haus')")]
        for a, b in tausch:
            if q.count(a) != 1: raise SystemExit(self.pfad.name + ' des Flimmersands hat sich geändert, diese Stelle fehlt: ' + a)
            q = q.replace(a, b)
        ort = [q.find(m) for m in ("sch=Image.new('L',(W,HH))", 'for i,j,look,dr in', *(('sa=np.array(sch.filter', 'for Y,b,X,T in sorted(D', 'a=np.array(bi)[...,:3].astype(float);rp=') if kammer else ('for Y,b,X,T,n in D:', 'for Y,b,X,T,n in sorted(D', '# ---------- Licht')), 'Image.fromarray(a.clip(0,255).astype(np.uint8)).save(')]
        if -1 in ort or ort != sorted(ort): raise SystemExit(self.pfad.name + ' des Flimmersands hat sich geändert: ' + str(ort))
        self.t = {'vor': q[:ort[0]], 'schatten': 'bi=BODEN.copy()\n' + q[ort[0]:ort[1]] + q[ort[2]:ort[3]] + 'bild_=bi\n', 'licht': 'bi=bild_\n' + q[ort[4]:ort[5]], 'lampen': ''}
        self.g = {'__file__': str(self.pfad), '__name__': 'karte', 'VORLAGE': vorlage, 'RASTER': raster}; self.lauf('vor'); self.g['BODEN'] = self.g['bi'].convert('RGBA'); self.nacht = vorlage.get('nacht')

    def licht(self):
        f, self.zugabe = super().licht(); return f, self.zugabe

    def wendel(self, feld, hart=False):
        """Nachts mischt karte.py die Farben untereinander. Das geht nicht mit Faktor und Zugabe, darum kommt es hier nachträglich dazu."""
        if not self.nacht or hart or feld.ndim < 3: return feld
        n = np.array(self.nacht); a = (feld - self.zugabe) / n; return (a * .72 + a.mean(-1, keepdims=True) * .28) * n + self.zugabe


ART = {'stufen': Entwurf, 'tief': Tief, 'heide': Heide, 'frost': Frost, 'sand': Sand}


# ---------- Reihenfolge ----------
def rang(Y):
    """Fußpunkt in Bildpunkten -> Rang im Spiel. Eine Figur in Zeile j hat dort den Rang 32 j. Endet ein Teil im oberen Teil eines Feldes, steht es dahinter, sonst davor."""
    j, f = divmod(Y, 32)
    return round(32 * j - 2 + f * .09, 2) if f <= 20 else round(32 * j + 20 + (f - 20) * .9, 2)


def packe(bilder):
    x = y = hoch = 0; platz = {}
    for n, im in sorted(bilder.items(), key=lambda t: (-t[1].height, str(t[0]))):
        if x + im.width > BREIT: x = 0; y += hoch + LUFT; hoch = 0
        platz[n] = [x, y, im.width, im.height]; x += im.width + LUFT; hoch = max(hoch, im.height)
    bogen = Image.new('RGBA', (BREIT, max(1, y + hoch)), (0, 0, 0, 0))
    for n, (a, b, _, _) in platz.items(): bogen.paste(bilder[n], (a, b))
    return platz, bogen


def sauber(a):
    a = np.array(a); a[a[..., 3] == 0] = 0; return Image.fromarray(a)


def glas(farbe, maske, art):
    """Helles Bild einer Scheibe. farbe: H x B x 3, maske: Punkte, die dazugehören."""
    f = farbe.astype(float); hell = f @ np.array([.3, .55, .15]); aus = np.zeros(f.shape[:2] + (4,), np.uint8)
    if art == 3: m = nd.binary_fill_holes(maske & (hell < 112)); licht = np.where(hell < 112, .86 + .14 * hell / 112, .5 + .3 * hell / 255) * np.linspace(.88, 1.04, len(f))[:, None]; aus[m, :3] = np.clip(np.array([255, 208, 112]) * licht[m][:, None], 0, 255)      # Öffnung ohne Glas: Drinnen brennt Licht, was davor steht, bleibt dunkler
    elif art: m = maske & (f.max(-1) > (110 if art == 2 else 150)); aus[m, :3] = np.clip(f[m] * 1.12 + 8, 0, 255)
    else: m = maske & (hell > 112); aus[m, :3] = np.clip(np.array([255, 214, 122]) * (.5 + .55 * hell[m][:, None] / 255) + np.array([10, 14, 6]), 0, 255)
    aus[m, 3] = 255; return aus


def baue(name, werk, daten, probe, pruefen):
    js = ROOT / ('js/08t_land_%s_%s.js' % (LAND[name], name)); text, A = angaben(js); k = daten['k'][name]; w, h = k['w'], k['h']; W, H = w * 32, h * 32; meldung = []
    # ---- Raster: Funde und Briefe malt das Spiel, darunter geht der Boden weiter ----
    z = [list(r) for r in k['z']]
    for e in k['items'] + k['briefe']:
        if z[e['y']][e['x']] in 'TE': z[e['y']][e['x']] = '?' if e.get('unter', '.') == '.' else e['unter']
    fest = np.array([[c in daten['FEST'] for c in r] for r in z])
    for felder in A.get('wechsel', {}).values():                            # Brücken, die erst ein Merker baut: Das Bild zeigt den Spalt, die Brücke ist ein eigenes Stück
        for x, y in felder: z[y][x] = '~'
    for e in k['items'] + k['briefe']: fest[e['y'], e['x']] = True
    figuren = {(f['x'], f['y']) for f in k['figuren']}
    for x, y in A.get('sperren', []):
        if fest[y, x]: meldung.append('sperren %d,%d ist überflüssig, das Feld ist schon gesperrt' % (x, y))
        if (x, y) in figuren or any(t[0] == x and t[1] == y for t in k['tore']) or '%d,%d' % (x, y) in k['taten'] or any((t[0], t[1] + 1) == (x, y) for t in k['tore']): raise SystemExit('%s: Feld %d,%d darf nicht gesperrt werden, dort steht oder führt etwas' % (name, x, y))
    frei0 = ~fest; frei = frei0.copy()
    for x, y in A.get('sperren', []): frei[y, x] = False
    def erreicht(F):
        L, _ = nd.label(F); return L
    vorher, nachher = erreicht(frei0), erreicht(frei)
    for n in set(vorher[frei].tolist()):
        L = sorted(set(nachher[(vorher == n) & frei].tolist()), key=lambda q: -(nachher == q).sum())
        if len(L) > 1: raise SystemExit('%s: sperren schneidet einen Weg ab, unerreichbar wären %s' % (name, [(int(x), int(y)) for q in L[1:] for y, x in zip(*np.where(nachher == q))][:12]))
    geht = frei.copy()
    for x0, y0, x1, y1 in A.get('betretbar', []): geht[y0:y1 + 1, x0:x1 + 1] = True      # Felder, die erst durch ein Rätsel oder einen Sprung betreten werden

    # ---- Vorlage des Zeichners, dazu unsere Änderungen ----
    Art = Archiv if name == 'archiv' else ART[LAND[name]]; K = Art.vorlage(werk, name); K.setdefault('gross', []); K.update(A.get('vorlage', {})); K['leute'] = sorted(figuren)
    listen = [K['spuren'], K['gross']] if isinstance(K['spuren'], list) else [*K['spuren']['haus'].values(), K['spuren']['frei'], K['spuren'].setdefault('wolken', []), K['gross']]
    if 'pflanzen' in K: listen.append(K['pflanzen'])
    def finde(n, x, y):
        for L in listen:
            for e in L:
                if e[0] == n and abs(e[1] - x) < .06 and abs(e[2] - y) < .06: return L, e
        raise SystemExit('%s: %s bei %s,%s steht nicht in der Vorlage' % (name, n, x, y))
    for n, x, y, a, b, *f in A.get('ruecken', []): e = finde(n, x, y)[1]; e[1:3] = a, b; e += f
    for n, x, y in A.get('weg', []): L, e = finde(n, x, y); L.remove(e)
    K['gross'] += [list(e) for e in A.get('dazu', [])]
    zahl = np.random.RandomState(5)
    for x0, x1, y in A.get('saum', []):                                     # Halme und Steine vor einer geraden Unterkante
        x = x0
        while x < x1: K['gross'].append([['halme1', 'halme1', 'halme2', 'halme1', 'steine'][zahl.randint(5)], x, y + zahl.randint(5) / 32, {'unter': 3, 'f': [.55, .7, .8, .9][zahl.randint(4)]}]); x += .24 + zahl.rand() * .16
    # ---- Teile auf begehbaren Feldern ----
    def fuss(Y, b, X, T):
        """Felder, auf denen das Teil steht: die Spalten, die knapp über dem Fuß noch Bild haben."""
        a = np.array(b)[..., 3] > 127; u = int(np.where(a.any(1))[0].max()) if a.any() else 0; sp = np.where(a[max(0, u - 9):max(1, u - 1)].any(0))[0]
        if not len(sp): return []
        l, r, zeile = X + int(sp.min()), X + int(sp.max()), (T + u - 12) // 32      # bis zu zwölf Punkte darf etwas in das Feld davor ragen, dort steht die Figur dann davor
        return [(i, zeile) for i in range(max(0, l // 32), min(w - 1, r // 32) + 1) if 0 <= zeile < h and min(r, i * 32 + 31) - max(l, i * 32) + 1 > min(24, .4 * (r - l + 1))]
    platz_frei = lambda i, j: 0 <= i < w and 0 <= j < h and z[j][i] in '#^' and not any(0 <= i + a < w and 0 <= j + b < h and z[j + b][i + a] == '~' for a, b in ((0, 1),))
    regel = {n: {**REGEL.get(n, {}), **A.get('regeln', {}).get(n, {})} for n in {*REGEL, *A.get('regeln', {})}}
    haeuser = {e[0] for e in K.get('haeuser', [])}; schritte = sorted(((dx, dy) for dx in range(-26, 27, 2) for dy in range(-16, 13, 4)), key=lambda q: (abs(q[0]) + 1.4 * abs(q[1]), q))
    def male(K, z, geht):
        """Eine Fassung der Karte rechnen lassen und die Teile in feste und bewegliche trennen. karte.py würfelt immer gleich oft, darum bleibt alles andere, wo es ist."""
        E = Art(werk, name, K, [''.join(r) for r in z]); feste, beweglich, streit, geschoben = [], [], [], 0
        def verdeckt(Y, b, X, T, n):
            """Steht das Teil vor einem Feld aus LICHTEN und nimmt dort mehr als ein Zwölftel der Sicht?"""
            for x, y in A.get('lichten', []):
                if rang(Y) <= y * 32 + 1 or n in NAGELFEST or Ortsding(n) or n in haeuser: continue
                l, o = x * 32 - 4 - X, y * 32 - 22 - T; q = np.array(b)[max(0, o):max(0, o + 54), max(0, l):max(0, l + 40), 3]
                if (q > 127).sum() > 40 * 54 / 12: print('  gelichtet vor %d,%d: %s bei %.2f,%.2f' % (x, y, n, (X + b.width / 2) / 32, (T + b.height) / 32)); return True
        for Y, b, X, T, n in E.g['D']:
            if verdeckt(Y, b, X, T, n): continue
            i, j = int(X + b.width / 2) // 32, int(Y) // 32
            if name in ROLLT and n == 'fels3' and Y % 32 == 30 and 0 <= i < w and 0 <= j < h and z[j][i] == '^' and abs(X + b.width / 2 - i * 32 - 16) < 2: beweglich.append([Y, b, X, T, n, False, {'wenn': '@fels', 'fx': i, 'fy': j}]); continue
            flach = Y < 0 or ('|halme' in n and 0 <= i < w and 0 <= j < h and geht[j, i]) or (n in FLACH and Y < H * 1.5) or b.height < FLACH_BIS.get(n, 18)
            if not flach and n not in regel and n not in TORBOGEN and not Ortsding(n):
                wo = lambda X, T: [f for f in fuss(Y, b, X, T) if geht[f[1], f[0]] and z[f[1]][f[0]] not in 'LD']
                F = wo(X, T)
                if F and n not in NAGELFEST and n not in haeuser:
                    q = next(((dx, dy) for dx, dy in schritte if not wo(X + dx, T + dy) and (dy >= 0 or n not in STREU)), None)      # ein paar Punkte zur Seite reichen meist
                    if q: X += q[0]; T += q[1]; Y += q[1]; F = []; geschoben += 1
                    elif n in STREU and T + b.height == Y:             # nur die gewürfelten, sie stehen ohne eigene Tiefe genau auf ihrem Fuß
                        i, j = F[0]; wahl = sorted((abs(a) + abs(c) * 1.4, i + a, j + c) for a in range(-3, 4) for c in range(-3, 4) if platz_frei(i + a, j + c)); F = []; geschoben += 1
                        if not wahl: continue
                        dx, dy = (wahl[0][1] - i) * 32, (wahl[0][2] - j) * 32; X += dx; T += dy; Y += dy
                if F: streit.append((n, round((X + b.width / 2) / 32, 2), round((T + b.height) / 32, 2), F))
            (beweglich if n in regel else feste).append([Y, b, X, T, n, flach])
        for a, b, j in K.get('fahnen', []):
            for q in (a, b):
                f = (int(q), int(np.ceil(j)) - 1)
                if geht[f[1], f[0]]: streit.append(('Fahnenstange', q, j, [f]))
        boden = E.boden([tuple(d[:5]) for d in feste]); feste.sort(key=lambda d: d[0]); wem = np.full((H, W), -1, np.int32)
        for n_, (Y, b, X, T, n, flach) in enumerate(feste):
            c = (max(0, -X), max(0, -T)); X0, T0 = max(0, X), max(0, T)
            if c[0] >= b.width or c[1] >= b.height or X0 >= W or T0 >= H: continue
            boden.alpha_composite(b, (X0, T0), c); a = np.array(b)[c[1]:, c[0]:, 3][:H - T0, :W - X0] > 127; s = wem[T0:T0 + a.shape[0], X0:X0 + a.shape[1]]; s[a] = -1 if flach else n_
        faktor, zugabe = E.licht(); fertig = E.wendel(np.array(boden)[..., :3].astype(float) * faktor + zugabe).clip(0, 255).astype(np.uint8)
        return E, feste, beweglich, streit, geschoben, wem, faktor, zugabe, fertig
    schalter = k['schalter']; staende = A.get('staende', {}).get('vorlagen', [{}])
    def raster(n):
        """Das Raster, wenn der Schalter der Karte auf n steht (wie schalte() im Spiel)."""
        r = [list(q) for q in z]
        if schalter and 'staende' in A:
            an = schalter['zustand'][n % len(schalter['zustand'])]; soll = {}
            for g, felder in enumerate(schalter['felder']):
                for x, y in felder: soll[x, y] = schalter['auf'] if soll.get((x, y)) == schalter['auf'] or g in an else schalter['zu']
            for (x, y), c in soll.items(): r[y][x] = c
        return r
    fassungen = []
    for n, v in enumerate(staende):
        r = raster(n); g = geht.copy()
        if n or 'staende' in A:
            for j in range(h):
                for i in range(w):
                    if r[j][i] != z[j][i]: g[j, i] = r[j][i] not in daten['FEST']
        fassungen.append(male({**K, **v}, r, g))
    E, feste, beweglich, streit, geschoben, wem, faktor, zugabe, fertig = fassungen[0]
    for n, x, y, F in streit: meldung.append('steht auf begehbarem Feld: ["%s", %s, %s] auf %s' % (n, x, y, F))
    if geschoben: meldung.append('%d Teile sind um höchstens ein Feld von selbst gerückt' % geschoben)

    # ---- Eigene Dinge dieser Karte: Zustände von Aufgaben, Drehbares ----
    for o in A.get('dinge', []):
        b = E.bild(o['bild'])
        if o.get('spiegel'): b = b.transpose(0)
        if o.get('f', 1) != 1: b = b.resize((round(b.width * o['f']), round(b.height * o['f'])), Image.LANCZOS)
        beweglich.append([round(o['y'] * 32) + o.get('unter', 0), b, int(o['x'] * 32 - b.width / 2), int(o['y'] * 32 - b.height), o['bild'], False, o])

    # ---- Vor wem steht was ----
    hoehe = lambda d: d[0] - 2 if Ortsding(d[4]) else rang(d[0])
    raenge = np.array([hoehe(d) for d in feste] + [-1e6]); tiefe = E.wendel(raenge[wem], True); wem_w = E.wendel(wem, True)

    # ---- Bewegliches: eigenes Bild, mit dem Licht seiner Stelle ----
    bilder, B = {}, {'dinge': [], 'stanzen': [], 'licht': []}
    def gefaerbt(b, X, T):
        a = np.array(b).astype(float); hh, ww = a.shape[:2]; yy, xx = np.clip(np.arange(hh) + T, 0, H - 1), np.clip(np.arange(ww) + X, 0, W - 1); a[..., :3] = (a[..., :3] * faktor[np.ix_(yy, xx)] + zugabe[np.ix_(yy, xx)]).clip(0, 255); return a.astype(np.uint8)
    leucht = lambda n, b=None: LICHT.get(n) or A.get('licht', {}).get(n.split('/')[-1] if Ortsding(n) else '', [])
    def einzeln(b, X, T, n, o):
        """Ein bewegliches Bild in den Bogen: Tagbild, dazu das leuchtende und die Lichter."""
        rund = leucht(n, b); roh = np.array(b)
        if o.get('spiegel'): b = b.transpose(0); roh = np.array(b); rund = [[b.width - 1 - x, y, r, hh, art] for x, y, r, hh, art in rund]
        a = gefaerbt(b, X, T)
        if o.get('schatten', 1):                                           # weicher Schatten am Fuß, wie karte.py ihn unter feste Dinge legt
            s = Image.new('L', b.size); ImageDraw.Draw(s).ellipse((b.width * .14, b.height - 9, b.width * .98, b.height + 5), fill=85); s = np.array(s.filter(ImageFilter.GaussianBlur(2))); m = a[..., 3] == 0; a[m] = np.dstack([np.full_like(s, 46), np.full_like(s, 38), np.full_like(s, 58), s])[m]
        key = hashlib.sha1(a.tobytes()).hexdigest()[:10]; bilder[key] = sauber(a); e = {'b': key, 'n': n}
        for q in ('wenn', 'regt', 'art', 'dx', 'dy', 'tief', 'takt', 'weit', 'fx', 'fy'):
            if q in o: e[q] = o[q]
        if rund:
            g = np.zeros_like(roh); yy, xx = np.mgrid[:b.height, :b.width]
            for x, y, r, hh, art in rund: m = ((xx - x) / (r + .5)) ** 2 + ((yy - y) / (hh + .5)) ** 2 <= (1.25 if not art else 1) if min(r, hh) > 3 else (abs(xx - x) <= r) & (abs(yy - y) <= hh); q = glas(roh[..., :3], m & (roh[..., 3] > 127), art); g[q[..., 3] > 0] = q[q[..., 3] > 0]
            kg = 'g' + key; bilder[kg] = Image.fromarray(g); e['g'] = kg; e['l'] = [[x, y, r, art] for x, y, r, hh, art in rund]
        return e
    for Y, b, X, T, n, _, *o in beweglich:
        o = {**regel.get(n, {}), **(o[0] if o else {})}; o.pop('spiegel', 0); davor = o.pop('davor', 0); B['dinge'].append({**einzeln(b, X, T, n, o), 'x': X, 't': T, 'y': hoehe((Y, b, X, T, n)) + davor})
    # Aufgabendinge aus k.extras: Der Ort steht im Spiel, hier kommen nur die Bilder dazu. Mehrere Fassungen: Es gilt die erste, deren Bedingung stimmt
    extras = {}
    for n, liste in A.get('extras', {}).items():
        ort = next(((e['x'], e['y']) for e in k['extras'] if e['bild'] == n), (w // 2, h // 2)); extras[n] = []
        for o in liste if isinstance(liste, list) else [liste]:
            if not isinstance(o, dict): extras[n].append(o); continue
            b = E.bild(o['bild']); f = o.get('f', 1); b = b if f == 1 else b.resize((round(b.width * f), round(b.height * f)), Image.LANCZOS)
            extras[n].append(einzeln(b, int(ort[0] * 32 + 16 - b.width / 2), int(ort[1] * 32 + 32 - b.height), o['bild'], o))

    # ---- Vorrat: Bilder, die das Spiel selbst an ihren Platz stellt (BILDKARTE.vorrat), und Masken aus dem Entwurf ----
    for n, o in A.get('vorrat', {}).items():
        b = E.bild(o.get('bild', n)); f = o.get('f', 1)
        if o.get('passt'): f = min(o['passt'][0] / b.width, o['passt'][1] / b.height) * 1.04      # so groß, wie sanduhr.py es in seinen Rahmen setzt
        bilder['v' + n] = sauber(b if f == 1 else b.resize((round(b.width * f), round(b.height * f)), Image.LANCZOS))
    for n in A.get('masken', []): m = np.uint8(E.g[n][2::4, 2::4]) * 255; bilder['v' + n] = Image.fromarray(np.dstack([m, m, m, m]))

    # ---- Brücken nach Merker: die ganze Karte noch einmal rechnen und nur nehmen, was anders aussieht ----
    for merker, felder in A.get('wechsel', {}).items():
        r = [list(q) for q in z]
        for x, y in felder: r[y][x] = 'B'
        neu = male(K, r, geht)[-1]; m = nd.binary_dilation(np.abs(neu.astype(int) - fertig.astype(int)).max(-1) > 6, iterations=1); xs, ys = [f[0] for f in felder], [f[1] for f in felder]
        kasten = np.zeros_like(m); kasten[max(0, min(ys) * 32 - 48):max(ys) * 32 + 80, max(0, min(xs) * 32 - 48):max(xs) * 32 + 80] = True; fern = int((m & ~kasten).sum()); m &= kasten
        if fern: meldung.append('%s: %d Punkte außerhalb der Brücke sehen auch anders aus, sie bleiben weg' % (merker, fern))
        yy, xx = np.where(m); T, X, u, r_ = yy.min(), xx.min(), yy.max() + 1, xx.max() + 1; key = 'w' + merker; bilder[key] = sauber(np.dstack([neu[T:u, X:r_], m[T:u, X:r_] * np.uint8(255)])); B['dinge'].append({'b': key, 'n': merker, 'wenn': merker, 'x': int(X), 't': int(T), 'y': -900})

    # ---- Schablonen: Wo kann jemand hinter einem Teil stehen? ----
    hinten = np.full((H, W), 1e7)
    def steht(l, o, r, u, rg):
        s = hinten[max(0, o):max(0, u), max(0, l):max(0, r)]; np.minimum(s, rg, out=s)
    for j in range(h):
        for i in range(w):
            if geht[j, i] or (i, j) in figuren: steht(i * 32 - 18, j * 32 - 40, i * 32 + 50, j * 32 + 34, j * 32 + 1)
    for e in k['items'] + k['briefe']: steht(e['x'] * 32 - 6, e['y'] * 32 - 10, e['x'] * 32 + 38, e['y'] * 32 + 34, e['y'] * 32 + 1)
    for e in k['extras']:
        if extras.get(e['bild'], 1): steht(e['x'] * 32 - 40, e['y'] * 32 - 70, e['x'] * 32 + 72, e['y'] * 32 + 34, e['y'] * 32 + (e.get('vor') or 30))
    for Y, b, X, T, n, *_ in beweglich: steht(X - 10, T - 6, X + b.width + 10, T + b.height + 4, hoehe((Y, b, X, T, n)))
    noetig = tiefe > hinten; vor = np.zeros((H, W), bool)
    for rg in np.unique(tiefe[noetig]):
        m = noetig & (tiefe == rg); lab, zahl = nd.label(nd.binary_dilation(m, iterations=5))
        for n_, s in enumerate(nd.find_objects(lab)):
            q = m[s] & (lab[s] == n_ + 1)
            if q.sum() < 14: continue
            yy, xx = np.where(q); q = q[yy.min():yy.max() + 1, xx.min():xx.max() + 1]; T, X = s[0].start + yy.min(), s[1].start + xx.min(); vor[T:T + q.shape[0], X:X + q.shape[1]] |= q
            a = np.zeros(q.shape + (4,), np.uint8); a[q, 3] = 255; key = 's%d' % len(B['stanzen']); bilder[key] = Image.fromarray(a); B['stanzen'].append([key, int(X), int(T), float(rg)])

    # ---- Nacht: Scheiben der festen Dinge, nur was wirklich zu sehen ist ----
    for n_, (Y, b, X, T, n, _) in enumerate(feste):
        for x, y, r, hh, art in leucht(n):
            cx, cy = X + x, T + y; l, o, re_, u = max(0, cx - r - 1), max(0, cy - hh - 1), min(W, cx + r + 2), min(H, cy + hh + 2)
            if l >= re_ or o >= u: continue
            yy, xx = np.mgrid[o:u, l:re_]; m = (((xx - cx) / (r + .5)) ** 2 + ((yy - cy) / (hh + .5)) ** 2 <= (1.3 if not art else 1.05)) if min(r, hh) > 3 else np.ones(xx.shape, bool)
            g = glas(fertig[o:u, l:re_], m & (wem_w[o:u, l:re_] == n_), art)
            if (g[..., 3] > 0).sum() < 5: continue
            key = 'l%d' % len(B['licht']); bilder[key] = Image.fromarray(g); B['licht'].append([key, l, o, rang(Y), [cx, cy, r, art]])

    rauch = [[X + RAUCH[n][0], T + RAUCH[n][1]] for Y, b, X, T, n, _ in feste if n in RAUCH] + A.get('rauch', [])

    # ---- Hohes Gras, in dem die Figur steht ----
    hoch, hx, ht = next(((b, X, T) for _, b, X, T, n, _ in feste if n in ('hoch', 'a_papier', 'p_gras', 'p_gras|halme', 'k_gras|halme', 'k_blume|halme', 'p_rot2|halme', 'p_knochgras2|halme', 'p_glasgras|halme', A.get('hoch'))), (None, 0, 0))
    if hoch is not None:
        t = Image.new('RGBA', (38, 38))
        for a, b in ((-9, -12), (8, -6), (-4, 2)): t.alpha_composite(hoch, (max(0, int(19 + a - hoch.width / 2)), max(0, 33 + b - hoch.height))) if 33 + b - hoch.height >= 0 and int(19 + a - hoch.width / 2) >= 0 else t.alpha_composite(hoch, (max(0, int(19 + a - hoch.width / 2)), 0), (max(0, -int(19 + a - hoch.width / 2)), max(0, hoch.height - 33 - b)))
        bilder['hoch'] = Image.fromarray(gefaerbt(t, hx, ht))

    if probe:
        probe.mkdir(parents=True, exist_ok=True); im = Image.fromarray(fertig).convert('RGBA')
        for d in B['dinge']: im.alpha_composite(bilder[d['b']], (max(0, d['x']), max(0, d['t'])), (max(0, -d['x']), max(0, -d['t'])))
        for n, f in enumerate(fassungen[1:], 1): Image.fromarray(f[-1]).save(probe / ('%s_stand%d.png' % (name, n)))
        im.save(probe / (name + '_bild.png')); g = im.copy(); u = Image.new('RGBA', g.size); d = ImageDraw.Draw(u)
        for j in range(h):
            for i in range(w):
                d.rectangle((i * 32, j * 32, i * 32 + 31, j * 32 + 31), outline=(0, 0, 0, 70), fill=None if geht[j, i] else (255, 0, 0, 46))
                if not i or not j: d.text((i * 32 + 3, j * 32 + 3), str(i or j), fill=(255, 255, 255, 255))
        for n, x, y, F in streit:
            for i, j in F: d.rectangle((i * 32 + 1, j * 32 + 1, i * 32 + 30, j * 32 + 30), outline=(255, 240, 0, 255), width=3)
        for i, j in figuren: d.ellipse((i * 32 + 6, j * 32 - 20, i * 32 + 26, j * 32 + 28), outline=(0, 80, 255, 255), width=3)
        g.alpha_composite(u); g.save(probe / (name + '.png')); v = np.array(im); v[vor, :3] = v[vor, :3] * .4 + np.array([255, 40, 200]) * .6; Image.fromarray(v).save(probe / (name + '_vor.png'))
    print('%s: %d Teile, davon %d beweglich, %d Schablonen, %d Lichter' % (name, len(feste) + len(beweglich), len(beweglich), len(B['stanzen']), len(B['licht'])))
    for m in meldung: print('  ' + m)
    if pruefen: return 0

    # ---- Schreiben ----
    ziel = ROOT / 'grafik/land' / LAND[name]; ziel.mkdir(parents=True, exist_ok=True); flicken, extra = [], []
    for f in fassungen[1:]:                                                # andere Stände: nur die Felder, die anders aussehen, unten an das Bild gehängt
        L = []
        for j in range(h):
            for i in range(w):
                s = (slice(j * 32, j * 32 + 32), slice(i * 32, i * 32 + 32)); d = np.abs(f[-1][s].astype(int) - fertig[s].astype(int)).max(-1)
                if (d > 8).sum() > 10: L.append([len(extra) % w, h + len(extra) // w, i, j]); extra.append(f[-1][s])
        flicken.append(L)
    ganz = np.zeros((H + (len(extra) + w - 1) // w * 32, W, 3), np.uint8); ganz[:H] = fertig; ganz[H:] = 128
    for q, s in enumerate(extra): y, x = H + q // w * 32, q % w * 32; ganz[y:y + 32, x:x + 32] = s
    p = io.BytesIO(); Image.fromarray(ganz).save(p, 'WEBP', quality=A.get('guete', GUETE), method=6); grund = p.getvalue()
    platz, bogen = packe(bilder); p = io.BytesIO(); bogen.save(p, 'WEBP', lossless=True, quality=100, method=6, exact=False); teile = p.getvalue()
    (ziel / (name + '.webp')).write_bytes(grund); (ziel / (name + '_teile.webp')).write_bytes(teile); f = fertig[::8, ::8].reshape(-1, 3).mean(0).astype(int)
    V = {'stand': hashlib.sha1(grund + teile).hexdigest()[:8], 'farbe': '#%02x%02x%02x' % tuple(f), 'hoch': platz.get('hoch'), 'rauch': rauch, 'flicken': flicken, **({'vorrat': {n[1:]: platz[n] for n in ['v' + q for q in [*A.get('vorrat', {}), *A.get('masken', [])]]}} if 'vorrat' in A or 'masken' in A else {}),
         'extras': {n: [{**{q: v for q, v in d.items() if q not in 'bg'}, 'b': platz[d['b']], **({'g': platz[d['g']]} if 'g' in d else {})} if isinstance(d, dict) else d for d in L] for n, L in extras.items()},
         'stanzen': [platz[a] + [x, y, r] for a, x, y, r in B['stanzen']], 'licht': [platz[a] + [x, y, r, l] for a, x, y, r, l in B['licht']],
         'dinge': [{**{q: v for q, v in d.items() if q not in 'bg'}, 'b': platz[d['b']], **({'g': platz[d['g']]} if 'g' in d else {})} for d in B['dinge']]}
    kurz = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':')); block = 'BILDKARTE.bogen(%s, {\n' % json.dumps(name) + ',\n'.join('  %s: %s' % (q, '[\n    ' + ',\n    '.join(kurz(e) for e in v) + ']' if q == 'dinge' and v else kurz(v)) for q, v in V.items()) + '\n});'
    kopf, rest = text.split('// BOGEN ANFANG', 1); schwanz = rest.split('// BOGEN ENDE', 1)[1]
    js.write_text(kopf + '// BOGEN ANFANG (schreibt tools/stufenbogen.py, nicht von Hand ändern)\n' + block + '\n// BOGEN ENDE' + schwanz, encoding='utf8')
    print('  Bild %d x %d %d KB, Bogen %d x %d %d KB' % (W, H, len(grund) // 1024, *bogen.size, len(teile) // 1024)); return len(grund) + len(teile)


def main():
    a = sys.argv[1:]; probe = None
    if '--probe' in a: i = a.index('--probe'); probe = pathlib.Path(a[i + 1]); del a[i:i + 2]
    pruefen = '--nur-pruefen' in a; a = [q for q in a if q != '--nur-pruefen']
    if not a: raise SystemExit('Aufruf: python3 tools/stufenbogen.py WERKSTATT [karte ...]')
    werk, wahl = pathlib.Path(a[0]).resolve(), [n for q in a[1:] for n in LAENDER.get(q, [q])] or KARTEN; falsch = [n for n in wahl if n not in KARTEN]
    if falsch: raise SystemExit('Diese Karten kennt das Werkzeug nicht: ' + ', '.join(falsch))
    daten = spiel(); s = sum(baue(n, werk, daten, probe, pruefen) for n in wahl)
    if not pruefen: print('Zusammen %d KB' % (s // 1024))


if __name__ == '__main__': main()
