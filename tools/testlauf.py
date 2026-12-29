# Alle Pruefungen nebeneinander: Karten, Inhalte und die Abschnitte des Schnelltests in mehreren Browsern zugleich.
# Aufruf: python3 tools/testlauf.py [A B C ...]   (ohne Angabe alles)
import os, re, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); t0 = time.time()
alle = re.findall(r"^(?:ABSCHNITTE\[)?'([A-Z][A-Z\d]?)'(?:: |\] = )\(", open(R + '/tools/schnelltest.py', encoding='utf8').read(), re.M); wahl = [a for a in sys.argv[1:] if a in alle] or alle
def lauf(b):
    t = time.time(); p = subprocess.run(b, cwd=R, capture_output=True, text=True); return b, p.returncode, p.stdout + p.stderr, time.time() - t
jobs = [['node', 'tools/kartentest.js']] + ([] if sys.argv[1:] else [['node', 'tools/inhalte.js', '--pruefe'], ['node', 'tools/lerntest.js'], ['node', 'tools/version.js', '--pruefe']]) + [[sys.executable, 'tools/schnelltest.py', a] for a in sorted(wahl, key=lambda a: a not in 'FRQZVWZ2')]
gut = True
with ThreadPoolExecutor(max_workers=max(2, (os.cpu_count() or 2))) as ex:
    for b, rc, aus, dauer in ex.map(lauf, jobs):
        ok = rc == 0 and 'FEHL' not in aus and 'Traceback' not in aus and 'Seitenfehler' not in aus; gut = gut and ok
        zeilen = [z for z in aus.strip().split('\n') if z and not z.startswith('GESAMT')]
        for z in zeilen[-1:] if ok else zeilen[-40:]: print(z[:170 if ok else 900])
        if dauer > 60: print('     (%d s)' % dauer)
print('ALLES IN ORDNUNG' if gut else 'ES GIBT FEHLER', '%d s' % (time.time() - t0))
sys.exit(0 if gut else 1)
