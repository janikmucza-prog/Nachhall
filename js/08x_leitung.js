'use strict';
// ===================================================================
// NACHHALL  -  Zu zweit: die Leitung zwischen zwei Geräten. Weiß nichts vom Spiel, trägt nur kleine Nachrichten hin und her
// Die Geräte sprechen direkt miteinander (WebRTC). Ein öffentlicher Vermittler bringt sie über den Code zusammen und sieht danach nichts mehr.
// Die fremde Bibliothek dafür (js/fremd/peerjs.min.js, MIT) lädt erst, wenn jemand zu zweit spielen will.
//
//   LEITUNG.neuerCode()            fünf Buchstaben, ohne Vokale, damit keine Wörter entstehen
//   LEITUNG.lade_ein(code, h)      auf Besuch warten              h: { bereit(), draht(d), fehler(art) }
//   LEITUNG.rufe(code, h)          bei einem Code anklopfen       h: dieselben
//   LEITUNG.zu()                   alles auflegen
// Ein Draht d: { sende(nachricht), zu(), offen, daten: null, weg: null }. Wer ihn bekommt, setzt daten(nachricht) und weg()
// fehler(art): 'belegt' Code vergeben, 'niemand' keiner wartet unter dem Code, 'netz' kein Internet oder kein Vermittler, 'geht_nicht' der Browser kann es nicht
// ===================================================================
const LEITUNG = { server: null, LAENGE: 5, ZEICHEN: 'BCDFGHKLMNPRSTVWXZ' };
{
  const VOR = 'nachhall-zu-zweit-', ART = { 'unavailable-id': 'belegt', 'peer-unavailable': 'niemand', 'browser-incompatible': 'geht_nicht' };
  let amt = null, laedt = null;

  LEITUNG.neuerCode = () => { const z = crypto.getRandomValues(new Uint32Array(LEITUNG.LAENGE)); return [...z].map(n => LEITUNG.ZEICHEN[n % LEITUNG.ZEICHEN.length]).join(''); };
  LEITUNG.sauber = (t) => [...String(t || '').toUpperCase()].filter(c => LEITUNG.ZEICHEN.includes(c)).join('').slice(0, LEITUNG.LAENGE);

  function bibliothek() {
    if (window.Peer) return Promise.resolve();
    return laedt = laedt || new Promise((ja, nein) => { const s = document.createElement('script'); s.src = 'js/fremd/peerjs.min.js'; s.onload = ja; s.onerror = () => { laedt = null; s.remove(); nein(new Error('nicht geladen')); }; document.head.append(s); });
  }
  function draht(c) {
    const d = { offen: true, daten: null, weg: null, sende(o) { if (d.offen && c.open) try { c.send(o); return true; } catch (e) { } return false; }, zu() { d.offen = false; try { c.close(); } catch (e) { } } };
    const ab = () => { if (!d.offen) return; d.offen = false; if (d.weg) d.weg(); };
    c.on('data', o => { if (d.offen && d.daten && o && typeof o === 'object') d.daten(o); }); c.on('close', ab); c.on('error', ab); c.on('iceStateChanged', s => { if (s === 'failed' || s === 'closed') ab(); });
    return d;
  }
  // Ein Anschluss beim Vermittler. Alles, was nach dem Auflegen noch kommt, gehört zu einem alten Anschluss und zählt nicht
  async function anschluss(kennung, h, offen) {
    LEITUNG.zu(); const mein = amt = { peer: null }, gilt = () => amt === mein;
    try { await bibliothek(); } catch (e) { if (gilt()) h.fehler('netz'); return; } if (!gilt()) return;
    if (!window.RTCPeerConnection) return h.fehler('geht_nicht');
    const p = mein.peer = new Peer(kennung, Object.assign({ debug: 0 }, LEITUNG.server));
    p.on('open', () => { if (gilt()) offen(p, gilt); }); p.on('error', e => { if (gilt()) h.fehler(ART[e.type] || 'netz'); });
    p.on('disconnected', () => setTimeout(() => { if (gilt() && !p.destroyed && p.disconnected) try { p.reconnect(); } catch (e) { } }, 3000));      // der Draht hält auch ohne Vermittler, aber ohne ihn findet niemand zurück
    p.on('connection', c => c.on('open', () => { if (gilt()) h.draht(draht(c)); else c.close(); }));
  }
  LEITUNG.lade_ein = (code, h) => anschluss(VOR + code, h, () => h.bereit());
  LEITUNG.rufe = (code, h) => anschluss(undefined, h, (p, gilt) => { h.bereit(); const c = p.connect(VOR + code, { reliable: true, serialization: 'json' }); c.on('open', () => { if (gilt()) h.draht(draht(c)); }); });
  LEITUNG.zu = () => { const a = amt; amt = null; if (a && a.peer) try { a.peer.destroy(); } catch (e) { } };
}
