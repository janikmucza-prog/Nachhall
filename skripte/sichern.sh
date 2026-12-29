#!/bin/bash
# Sichert alle Arbeitskopien samt noch nicht committeter Dateien auf unseren Zweig, ohne die Arbeitskopien anzufassen.
# Der Dateistand des Zweigs bleibt gleich, die Sicherungen haengen als zusaetzliche Eltern am Sicherungs-Commit.
S=/tmp/claude-0/s/377240241359/scratchpad; H=/home/user/Nachhall; Z=claude/brave-mccarthy-fyv3k2
exec 9>$S/sichern.lock; flock -n 9 || { echo "laeuft schon"; exit 0; }
P=(); T=""
nimm() { # name ordner
  [ -d "$2/.git" ] || return; cd "$2" || return; local I=$(mktemp -u $S/idx.XXXX) B=$(git rev-parse HEAD)
  cp "$(git rev-parse --git-path index)" $I 2>/dev/null; GIT_INDEX_FILE=$I git add -A 2>/dev/null; local W=$(GIT_INDEX_FILE=$I git write-tree); rm -f $I
  local C=$B; [ "$W" = "$(git rev-parse HEAD^{tree})" ] || C=$(git commit-tree $W -p $B -m "Zwischenstand $1, mitten in der Arbeit gesichert")
  git update-ref refs/sicherung/stand $C; git -C $H fetch -q "$2" refs/sicherung/stand || { echo "FEHLT $1"; return; }
  if git -C $H merge-base --is-ancestor $C HEAD; then return; fi
  P+=(-p $C); T+="$1: $C"$'\n'
}
nimm "Park, Fassung 27" $S/w27/park
nimm "Hochladefassung" $S/w27/frei
nimm "Unterwasserwelt, Fassung 28" $S/w28/meer
nimm "Unterwasserwelt mit gemalten Bildern" $S/w28/gemalt_spiel
nimm "Gemalte Meereswesen" $S/w28/gemalt_wesen
nimm "Gemalte Unterwasserstadt" $S/w28/gemalt_stadt
nimm "Fassung 27 mit neuen Startern" $S/w31/mitstarter
nimm "Fassung 28 Unterwasserwelt" $S/w32/meer
nimm "Fassung 27 zum Hochladen" $S/w31/frei
nimm "Gemalte Wesen" $S/w31/wesen
nimm "Stufenland gemalt" $S/w29/stufen_spiel
nimm "Vollbild auf dem iPad" $S/w30/voll
nimm "Startwelt als Dschungel, Fassung 29" $S/w29/spiel
# Plaene, Skripte und das Gestaltungsbuch
U=$S/unterlagen; [ -d $U/.git ] || { mkdir -p $U; git -C $U init -q; git -C $U config user.name "$(git -C $H config user.name)"; git -C $U config user.email "$(git -C $H config user.email)"; git -C $U commit -q --allow-empty -m "Unterlagen"; }
mkdir -p $U/plaene $U/skripte $U/ablaeufe $U/gestaltungsbuch
cp $S/WEITER.md $S/*PLAN*.md $S/w29/*.md $U/plaene/ 2>/dev/null; cp $S/gesamt2.sh $S/abschnitte.py $S/sichern.sh $S/w27/mg/w2.py $S/w27/mg/k.js $S/w28/bogen.js $U/skripte/ 2>/dev/null
cp /root/.claude/projects/-home-user-Nachhall/*/workflows/scripts/*.js $U/ablaeufe/ 2>/dev/null; cp -r $S/w29/gb/buch $S/w29/gb/*.md $U/gestaltungsbuch/ 2>/dev/null
nimm "Pläne, Skripte und Gestaltungsbuch" $U
cd $H; [ ${#P[@]} -eq 0 ] && { echo "nichts Neues"; exit 0; }
A=$(git rev-parse HEAD); [ "$(git symbolic-ref --short HEAD)" = $Z ] || { echo "falscher Zweig"; exit 1; }
N=$(printf 'Zwischenstände gesichert\n\nDer Dateistand hier bleibt gleich. Die Arbeitsstände hängen als Eltern an diesem Commit:\n%s\nZurückholen: git checkout -b name NUMMER\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_018bfJ3Av7c9s2cepeFJ1bkP\n' "$T" | git commit-tree HEAD^{tree} -p $A "${P[@]}")
git update-ref refs/heads/$Z $N $A && git push -q -u origin $Z && echo "gesichert $(date -u +%H:%M) $N"; printf '%s' "$T"
