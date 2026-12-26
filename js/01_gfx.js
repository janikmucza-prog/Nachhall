'use strict';
// ===================================================================
// WILDLINGE  -  Grafik Grundlagen: Zufall, Farben, Pixelraster, Formen
// ===================================================================
function mulberry(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function hsl2rgb(h, s, l) {
  h = ((h % 360) + 360) % 360; s = clamp(s, 0, 1); l = clamp(l, 0, 1);
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2;
  let r, g, b;
  if (h < 60) { r = c; g = x; b = 0; } else if (h < 120) { r = x; g = c; b = 0; } else if (h < 180) { r = 0; g = c; b = x; }
  else if (h < 240) { r = 0; g = x; b = c; } else if (h < 300) { r = x; g = 0; b = c; } else { r = c; g = 0; b = x; }
  return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
}
function hueToward(h, target, amt) {
  h = ((h % 360) + 360) % 360;
  let d = ((target - h + 540) % 360) - 180;
  if (Math.abs(d) < amt) return target;
  return h + Math.sign(d) * amt;
}
// Farbrampe: [hell, basis, schatten, kontur, glanzlicht, tiefer schatten]
function ramp(h, s, l) {
  return [
    hsl2rgb(hueToward(h, 55, 9), s * 0.85, Math.min(0.97, l + 0.13 + (1 - l) * 0.1)),
    hsl2rgb(h, s, l),
    hsl2rgb(hueToward(h, 255, 12), Math.min(1, s * 1.05 + 0.03), l * 0.76),
    hsl2rgb(hueToward(h, 255, 20), s * 0.6, Math.max(0.07, l * 0.26)),
    hsl2rgb(hueToward(h, 55, 16), s * 0.7, Math.min(0.985, l + 0.25 + (1 - l) * 0.2)),
    hsl2rgb(hueToward(h, 255, 22), Math.min(1, s * 1.1 + 0.05), l * 0.55),
  ];
}
const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

class Pix {
  constructor(w, h) {
    this.w = w; this.h = h;
    this.mat = new Uint8Array(w * h);
    this.sh = new Uint8Array(w * h);
    this._tmp = new Uint8Array(w * h);
  }
  set(x, y, mat, sh) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const k = y * this.w + x; this.mat[k] = mat; this.sh[k] = sh || 0;
  }
  get(x, y) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h) return 0; return this.mat[y * this.w + x]; }
  // c: flache Liste [x,y,x,y,...]; o: {over:[mats], under:true, sep:false, flat:true|n, keepSh:true, cx,cy,rx,ry}
  stamp(c, mat, o) {
    o = o || {};
    const w = this.w, h = this.h, tmp = this._tmp; tmp.fill(0);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, n = 0;
    for (let i = 0; i < c.length; i += 2) {
      const x = Math.round(c[i]), y = Math.round(c[i + 1]);
      if (x < 0 || y < 0 || x >= w || y >= h) continue;
      const k = y * w + x;
      if (o.over && !o.over.includes(this.mat[k])) continue;
      if (o.under && this.mat[k]) continue;
      if (!tmp[k]) { tmp[k] = 1; n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    if (!n) return this;
    const cx = o.cx !== undefined ? o.cx : (x0 + x1) / 2, cy = o.cy !== undefined ? o.cy : (y0 + y1) / 2;
    const rx = o.rx || Math.max(1, (x1 - x0) / 2 + 0.5), ry = o.ry || Math.max(1, (y1 - y0) / 2 + 0.5);
    const sep = o.sep !== false && !o.keepSh;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const k = y * w + x; if (!tmp[k]) continue;
      let seamSelf = false;
      if (sep) {
        for (let q = 0; q < 4; q++) {
          const xx = x + N4[q][0], yy = y + N4[q][1];
          if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
          const kk = yy * w + xx;
          if (!tmp[kk] && this.mat[kk]) { if (o.under) seamSelf = true; else if (this.mat[kk] !== 6) this.sh[kk] = 3; }
        }
      }
      this.mat[k] = mat;
      if (o.keepSh) continue;
      let s = 0;
      if (o.flat !== undefined) s = o.flat === true ? 0 : o.flat;
      else {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (this.fein) {         // rundes Licht von oben links, die Schattenkante folgt der Oberflaeche (Fell, Federn, Stein)
          const li = -nx * 0.42 - ny * 0.62 + Math.sqrt(Math.max(0, 1 - (nx * nx + ny * ny) * 0.92)) * 0.66, k2 = li + this.kante(x, y), klein = rx < 5 || ry < 4;
          if (li > 0.985 && !klein && this.haut === 'glatt') s = 4; else if (li > 0.88) s = 1; else if (k2 > 0.24) s = 0; else if (k2 > -0.22 || klein) s = 2; else s = 5;
        } else { const d = -(nx * 0.55 + ny * 0.8); if (d > 0.5) s = 1; else if (d < -0.4) s = 2; }
      }
      if (seamSelf) s = 3;
      this.sh[k] = s;
    }
    return this;
  }
  // Unruhe der Schattenkante je Oberflaeche
  kante(x, y) {
    const u = this.w / 128; x /= u; y /= u;
    switch (this.haut) {
      case 'fell': { const t = (((x + Math.floor(y / 5) * 3) % 6) + 6) % 6; return (t < 3 ? t : 6 - t) * 0.05 - 0.07; }
      case 'feder': { const t = Math.abs((((x + (Math.floor(y / 6) & 1) * 4) % 8) + 8) % 8 - 4); return 0.05 - t * 0.035; }
      case 'schuppe': { const t = Math.abs((((x + (Math.floor(y / 4) & 1) * 3) % 6) + 6) % 6 - 3); return 0.04 - t * 0.035; }
      case 'stein': { const a = Math.floor((x + y * 0.45) / 7), b = Math.floor((y - x * 0.3) / 6); let h = Math.imul(a * 73856093 ^ b * 19349663, 1274126177); h = ((h ^ (h >>> 13)) >>> 0) % 100; return h / 100 * 0.34 - 0.17; }
      default: return 0;
    }
  }
  // Oberflaeche nach Art: Fellbueschel, Federreihen, Schuppen, Risse, Blattadern, Nieten
  veredeln(seed) {
    const w = this.w, h = this.h, u = w / 128, rr = mulberry(seed ^ 0x3c1), haut = this.haut || 'glatt';
    const tiefer = [2, 0, 5, 3, 1, 5], ist = (k) => this.mat[k] === 1 || this.mat[k] === 3;
    const dunkel = (x, y) => { x = Math.round(x); y = Math.round(y); if (x < 1 || y < 1 || x >= w - 1 || y >= h - 1) return; const k = y * w + x; if (ist(k) && this.sh[k] !== 3) neu[k] = tiefer[this.sh[k]] + 1; };
    const neu = new Uint8Array(w * h);
    if (haut === 'fell') {
      for (let y = 3; y < h; y += 8 * u) for (let x = 3; x < w; x += 9 * u) { if (rr() < 0.42) continue; const a = x + rr() * 6 * u, b = y + rr() * 5 * u, d = rr() < 0.5 ? 1 : -1; for (const [p, q] of [[0, 0], [1, 1], [2, 2], [3, 1], [4, 0]]) dunkel(a + d * p * u, b + q * u); }
    } else if (haut === 'feder' || haut === 'schuppe') {
      const bx = (haut === 'feder' ? 8 : 6) * u, by = (haut === 'feder' ? 7 : 5) * u;
      for (let z = 0, y = 2; y < h; y += by, z++) for (let q = 0, x = (z & 1) * bx / 2; x < w; x += bx, q++) { if (rr() < (haut === 'feder' ? 0.5 : 0.42)) continue; for (let i = -bx / 2 + 1; i < bx / 2; i++) dunkel(x + i, y + by * 0.45 * (1 - Math.pow(i / (bx / 2), 2))); }
    } else if (haut === 'stein') {
      for (let n = 0; n < 9; n++) { let x = rr() * w, y = rr() * h; const l = (5 + rr() * 8) * u; let d = rr() < 0.5 ? 1 : -1; for (let i = 0; i < l; i++) { dunkel(x, y); y += 1; if (rr() < 0.55) x += d; if (rr() < 0.18) d = -d; } }
      for (let n = 0; n < 60; n++) { const x = Math.floor(rr() * w), y = Math.floor(rr() * h); dunkel(x, y); dunkel(x + 1, y); }
    } else if (haut === 'blatt') {
      for (let y = 4; y < h; y += 11 * u) for (let x = 4; x < w; x += 12 * u) { if (rr() < 0.5) continue; const a = x + rr() * 6, b = y + rr() * 6; for (let i = 0; i < 7 * u; i++) dunkel(a + i * 0.5, b + i); for (let i = 1; i < 4 * u; i++) { dunkel(a + 1.5 * u - i, b + 3 * u - i * 0.4); dunkel(a + 1.5 * u + i, b + 3 * u - i * 0.6); } }
    } else if (haut === 'metall') {
      for (let y = 6; y < h; y += 13 * u) for (let x = 6; x < w; x += 13 * u) { const k = Math.round(y) * w + Math.round(x); if (ist(k) && this.sh[k] !== 3) { dunkel(x, y); dunkel(x + 1, y); dunkel(x, y + 1); dunkel(x + 1, y + 1); const o = k - w - 1; if (ist(o)) neu[o] = 5; } }
    }
    for (let k = 0; k < neu.length; k++) if (neu[k]) this.sh[k] = neu[k] - 1;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const k = y * w + x, m = this.mat[k]; if (m && m !== 6 && m !== 9 && !this.mat[k - w] && !this.mat[k - 1] && this.sh[k] === 0) this.sh[k] = 1; }
  }
  render(pal) {
    const w = this.w, h = this.h, out = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const k = y * w + x, m = this.mat[k]; let col = null;
      if (m) col = pal[m][this.sh[k]];
      else {
        for (let q = 0; q < 4; q++) {
          const xx = x + N4[q][0], yy = y + N4[q][1];
          if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
          const mm = this.mat[yy * w + xx]; if (mm) { col = pal[mm][3]; if (mm !== 5 && mm !== 7) break; }
        }
      }
      if (col) { const p = k * 4; out[p] = col[0]; out[p + 1] = col[1]; out[p + 2] = col[2]; out[p + 3] = 255; }
    }
    return out;
  }
  bounds() {
    let x0 = this.w, y0 = this.h, x1 = -1, y1 = -1;
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (this.mat[y * this.w + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return { x0, y0, x1, y1 };
  }
}

// ---------- Formen (liefern Zellenlisten) ----------
function ell(cx, cy, rx, ry) {
  const c = []; if (ry === undefined) ry = rx; rx = Math.max(0.5, rx); ry = Math.max(0.5, ry);
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    const dx = (x - cx) / (rx + 0.35), dy = (y - cy) / (ry + 0.35); if (dx * dx + dy * dy <= 1) c.push(x, y);
  }
  return c;
}
function poly(pts) {
  const c = []; let y0 = 1e9, y1 = -1e9; const n = pts.length / 2;
  for (let i = 0; i < n; i++) { y0 = Math.min(y0, pts[i * 2 + 1]); y1 = Math.max(y1, pts[i * 2 + 1]); }
  for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
    const xs = []; const yy = y + 0.01;
    for (let i = 0; i < n; i++) {
      const ax = pts[i * 2], ay = pts[i * 2 + 1], j = (i + 1) % n, bx = pts[j * 2], by = pts[j * 2 + 1];
      if ((ay <= yy && by > yy) || (by <= yy && ay > yy)) xs.push(ax + (yy - ay) / (by - ay) * (bx - ax));
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) c.push(x, y);
  }
  return c;
}
function rect(x, y, w, h) { const c = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) c.push(Math.round(x) + i, Math.round(y) + j); return c; }
function bez(x0, y0, x1, y1, x2, y2, r0, r1) {
  const c = []; const len = Math.hypot(x1 - x0, y1 - y0) + Math.hypot(x2 - x1, y2 - y1); const n = Math.max(4, Math.ceil(len * 1.6));
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t; const x = u * u * x0 + 2 * u * t * x1 + t * t * x2, y = u * u * y0 + 2 * u * t * y1 + t * t * y2;
    const r = r0 + (r1 - r0) * t; if (r < 0.6) c.push(Math.round(x), Math.round(y)); else { const e = ell(x, y, r, r); for (let k = 0; k < e.length; k++) c.push(e[k]); }
  }
  return c;
}
function lineC(x0, y0, x1, y1, r) { return bez(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2, x1, y1, r || 0, r || 0); }
function leaf(x, y, ang, len, wid) {
  const pts = [], n = 7, ca = Math.cos(ang), sa = Math.sin(ang);
  for (let i = 0; i <= n; i++) { const t = i / n, w = Math.sin(Math.pow(t, 0.8) * Math.PI) * wid, lx = t * len; pts.push(x + lx * ca - w * sa, y + lx * sa + w * ca); }
  for (let i = n - 1; i >= 1; i--) { const t = i / n, w = -Math.sin(Math.pow(t, 0.8) * Math.PI) * wid, lx = t * len; pts.push(x + lx * ca - w * sa, y + lx * sa + w * ca); }
  return poly(pts);
}
function star(cx, cy, ro, ri, n, rot) {
  const pts = []; for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, r = i % 2 ? ri : ro; pts.push(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } return poly(pts);
}
function cat() { const o = []; for (const a of arguments) for (let i = 0; i < a.length; i++) o.push(a[i]); return o; }
