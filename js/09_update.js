'use strict';
// ===================================================================
// NACHHALL  -  Update-Leiste: meldet eine neue Fassung ueber dem Spiel, speichert und laedt neu
// Die Nummer setzt tools/version.js, hier und in version.json. Auf einer gewoehnlichen Webseite fragt das Spiel version.json,
// als Claude Artefakt den Eintrag spiel/update in der Datenbank (Claude schreibt ihn kurz vor dem Hochladen).
// ===================================================================
const SPIEL_V = 39;
const UPDATE = { neu: 0, rest: 0, laedt: false, versucht: false };
function updateMerker(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) { } return null; }
function updateDa(v) {
  v = Number(v) || 0; if (v <= SPIEL_V || v <= UPDATE.neu) return; UPDATE.neu = v; UPDATE.rest = 30; UPDATE.versucht = updateMerker('nachhall_neu') === String(v);
  document.getElementById('update').hidden = false; if (cv) groesse(); updateText();
}
function updateText() {
  const t = document.getElementById('updatetext'); if (UPDATE.laedt) t.textContent = 'Gespeichert. Das Spiel lädt neu.';
  else if (K) t.textContent = 'Update verfügbar. Nach dem Kampf wird gespeichert und neu geladen.';
  else if (UPDATE.versucht) t.textContent = 'Update liegt bereit. Dein Stand ist gespeichert: Spiel bitte einmal schließen und neu öffnen.';
  else t.textContent = 'Update verfügbar, bitte speichern. Automatisch in ' + Math.max(0, UPDATE.rest) + ' s.';
}
async function updateLaden() {
  if (UPDATE.laedt || K) return; UPDATE.laedt = true; updateText();
  try { if (SP && W && speichern()) { updateMerker('nachhall_weiter', '1'); for (let i = 0; i < 40 && WOLKE.laeuft; i++) await new Promise(r => setTimeout(r, 100)); } } catch (e) { }
  updateMerker('nachhall_neu', String(UPDATE.neu));
  if (location.protocol.startsWith('http')) await Promise.race([Promise.all([...document.querySelectorAll('script[src],link[rel=stylesheet]')].map(s => fetch(s.src || s.href, { cache: 'reload' }).catch(() => { }))), new Promise(r => setTimeout(r, 6000))]);   // sonst liefert der Zwischenspeicher alte Dateien
  location.reload(); setTimeout(() => { UPDATE.laedt = false; UPDATE.versucht = true; updateText(); }, 8000);
}
function updateStart() {
  document.getElementById('updateknopf').addEventListener('click', updateLaden);
  setInterval(() => { if (!UPDATE.neu || UPDATE.laedt) return; if (!K && !UPDATE.versucht && UPDATE.rest > 0) UPDATE.rest--; updateText(); if (UPDATE.rest <= 0 && !K && sperre === 0 && !UPDATE.versucht) updateLaden(); }, 1000);
  if (window.claude && typeof window.claude.use === 'function') window.claude.use('db').then(db => { if (!db) return; UPDATE.doc = db.doc('spiel/update'); try { UPDATE.doc.onSnapshot(s => { if (s && s.exists) updateDa((s.data() || {}).v); }, () => { }); } catch (e) { } updateSuchen(); }).catch(() => { });
  // nicht allein auf die Meldung verlassen: selbst nachsehen, jede halbe Minute und immer, wenn man ins Spiel zurueckkommt
  updateSuchen(); setInterval(() => { if (!document.hidden) updateSuchen(); }, 30000); for (const n of ['visibilitychange', 'pageshow', 'focus', 'online']) (n === 'visibilitychange' ? document : window).addEventListener(n, () => { if (!document.hidden) updateSuchen(); });
}
async function updateSuchen() {
  const warte = (p) => Promise.race([p, new Promise(r => setTimeout(r, 5000))]).catch(() => { });
  await Promise.all([UPDATE.doc ? warte(UPDATE.doc.get().then(s => { if (s && s.exists) updateDa((s.data() || {}).v); })) : 0, location.protocol.startsWith('http') ? warte(fetch('version.json?' + Date.now(), { cache: 'no-store' }).then(r => r.json()).then(d => updateDa(d.v))) : 0]);
}
// Nach dem Neuladen gleich dort weiterspielen, wo gespeichert wurde
function updateWeiter() { if (updateMerker('nachhall_weiter') !== '1') return null; updateMerker('nachhall_weiter', null); return laden(); }
