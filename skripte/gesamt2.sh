#!/bin/bash
# $1 = Name, $2 = Quelle, $3 = Zahl gleichzeitiger Läufe; alle Abschnitte des Schnelltests und alle übrigen Prüfungen auf einer eingefrorenen Kopie
S=/tmp/claude-0/s/377240241359/scratchpad; D=$S/gesamt_$1; rm -rf $D; mkdir -p $D/log; git clone -q ${2:-/home/user/Nachhall} $D/k; rm -rf $D/k/.git; cd $D/k; P=$S/venv/bin/python3; export D P
A=$($P $S/abschnitte.py)
echo "Abschnitte: $A" | tee $D/abschnitte.txt
{ for i in 1 2 3 4; do echo "sicht$i|tools/sichttest.py --teil $i/4"; done; echo "update|tools/updatetest.py"; echo "finger|tools/fingertest.py"; echo "lager|tools/lagertest.py"; for a in R X MA LG Y Y2 $A; do echo "$a|tools/schnelltest.py $a"; done; } | awk '!s[$0]++' > $D/liste.txt
node tools/kartentest.js > $D/log/karten.txt 2>&1; node tools/eistest.js > $D/log/eis.txt 2>&1; node tools/lerntest.js > $D/log/lern.txt 2>&1
xargs -P ${3:-3} -d '\n' -I{} bash -c 'z="{}"; n=${z%%|*}; timeout 2400 $P ${z#*|} > $D/log/$n.txt 2>&1; echo $? > $D/log/$n.rc' < $D/liste.txt
cd $D/log; for f in *.txt; do printf '%s [%s]: ' ${f%.txt} "$(cat ${f%.txt}.rc 2>/dev/null)"; grep -E '^(OK|FEHL)|GESAMT|Traceback|Beanst|Ordnung' $f | cut -c1-150 | tail -2 | tr '\n' '|'; echo; done
