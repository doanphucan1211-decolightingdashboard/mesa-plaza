// Scenes that move by themselves, played the way a DMX controller does it: every lamp is one point of light, and its channels fade in straight lines between two approved scenes.
// kieu 'nha': the whole building in one colour, then slowly the next. 'dang': a colour climbs floor by floor and sinks again. 'song': one soft wave along the facades, then rest.
// Light adds up, so every moment of such a scene is a mix of a few finished pictures (lop). buoc() gives the parts of that mix (number 0 = the picture at the start), den() the lamps that belong to it.
import { kep, hexTuMau } from './mau.js';
const em = x => { x = kep(x, 0, 1); return x * x * (3 - 2 * x); };
export function taoPhim(loi, DA, q) {
  const C = id => (DA.canh_goc || DA.canh).find(c => c.id === id), Z = q.tang || ['cc', 't1', 't2', 't3'], motMau = m => loi.theo(Object.fromEntries(Z.map(z => [z, m[z] || m.chung])));
  const kenh = s => s.r.d.map(v => v * s.l), tron = (a, b, u, i) => { if (a === b || u <= 0) return a; if (u >= 1) return b; const x = kenh(a), y = kenh(b), k = loi.M.tuKenh(x.map((v, j) => v + (y[j] - v) * u), loi.kieu(i)); return k ? { c: k.c, ma: hexTuMau(k.c), l: k.l, r: k.r } : { ...a, l: 0 }; };
  // each part: from tu to toi, u(lamp, x) = how far that lamp is at x (0..1), w(x, W) = the mix of pictures
  const ds = [], lop = []; if (q.kieu === 'nha') { const so = [...new Set(q.canh)], S = q.canh.map(id => ({ k: so.indexOf(id) + 1, ten: C(id).ten })); so.forEach(id => lop.push(loi.theo(C(id).muc))); S.forEach((a, j) => { const b = S[(j + 1) % S.length]; ds.push({ tu: lop[a.k - 1], toi: lop[b.k - 1], tenTu: a.ten, tenToi: b.ten, u: (i, x) => em(x), w: (x, W) => { W[a.k] += 1 - em(x); W[b.k] += em(x); } }); }); }
  else {
    const m = C(q.canh).muc, A = motMau({ chung: C(q.canh_nen).muc.t3 }), B = motMau({ chung: m.t1, cc: m.cc }), ten = { tenTu: q.nen, tenToi: q.mau };
    if (q.kieu === 'dang') {
      const bac = loi.D.map((_, i) => Math.max(0, Z.indexOf(loi.vungCua(i).id))), n = Z.length, f = (b, x) => em((x - b * .2) / (1 - (n - 1) * .2)), tron2 = s => (x, W) => { for (let k = 0; k <= n; k++) W[k + 1] += (k ? s(k - 1, x) : 1) - (k < n ? s(k, x) : 0); }; for (let k = 0; k <= n; k++) lop.push(A.map((a, i) => bac[i] < k ? B[i] : a));
      ds.push({ tu: A, toi: B, ...ten, u: (i, x) => f(bac[i], x), w: tron2(f) }, { tu: B, toi: A, tenTu: q.mau, tenToi: q.nen, u: (i, x) => f(n - 1 - bac[i], x), w: tron2((b, x) => 1 - f(n - 1 - b, x)) });
    } else { // the way round the house in metres, face after face; the wave is carried by posts, flat on top so that every lamp between two posts gets the full colour too
      const vt = i => { const r = loi.D[i]; return r.s === 'east' ? r.c[1] : r.s === 'west' ? -r.c[1] : r.c[0]; }, dai = []; let L = 0; for (const [k, t] of loi.MAT.entries()) { const v = loi.D.map((_, i) => i).filter(i => !loi.trang(i) && loi.dayCua(i).mat === k).map(vt); if (!v.length) continue; const a = Math.min(...v); dai[k] = [L, a]; L += Math.max(...v) - a + 1; }
      const cho = loi.D.map((_, i) => { const d = dai[loi.dayCua(i).mat]; return d ? d[0] + vt(i) - d[1] : 0; }), R = q.rong || 14, n = Math.max(1, Math.ceil(L / (R * .667))), h = L / n, coc = Array.from({ length: n + 1 }, (_, k) => k * h), phan = (k, i) => Math.max(0, 1 - Math.abs(cho[i] / h - k)), cao = (k, x) => em(1.5 * (1 - Math.abs(coc[k] - (x * (L + 2 * R) - R)) / R));
      lop.push(A, ...coc.map((_, k) => A.map((a, i) => tron(a, B[i], phan(k, i), i)))); ds.push({ tu: A, toi: B, song: true, ...ten, u: (i, x) => { const k = Math.min(n - 1, Math.floor(cho[i] / h)); return phan(k, i) * cao(k, x) + phan(k + 1, i) * cao(k + 1, x); }, w: (x, W) => { let s = 0; coc.forEach((_, k) => { const c = cao(k, x); s += c; W[k + 2] += c; }); W[1] += 1 - s; } });
    }
  }
  const D0 = { tu: loi.den.slice(), toi: ds[0].tu, tenTu: ds[0].tenTu, tenToi: ds[0].tenTu, u: (i, x) => em(x), w: (x, W) => { W[0] += 1 - em(x); W[1] += em(x); }, giu: 0, doi: 2 }, W = new Float32Array(lop.length + 1); let p = D0, k = -1, t = 0, dau = true; if (D0.tu.every((s, i) => s.l === D0.toi[i].l && s.ma === D0.toi[i].ma && s.r.lm === D0.toi[i].r.lm)) D0.doi = .01;
  const giu = () => p.giu ?? (dau ? Math.min(3, q.giu) : q.giu), doi = () => p.doi ?? q.doi, x = () => kep((t - giu()) / doi(), 0, 1), den = () => { const y = x(); return p.tu.map((a, i) => tron(a, p.toi[i], p.u(i, y), i)); };
  return {
    q, lop, toc: 1, den,
    /** dt seconds later: the parts of the mix, always the same array. du: all pictures are there; until then the first colour simply stays */
    buoc(dt, du = true) { t += dt * this.toc; if (!du && p !== D0 && dau) t = Math.min(t, giu()); while (t >= giu() + doi()) { t -= giu() + doi(); if (p !== D0) dau = false; k = (k + 1) % ds.length; p = ds[k]; } W.fill(0); p.w(x(), W); return W; },
    som: () => p === D0 || dau && t <= giu(),
    /** the pictures have to be made again: a blend from the start picture begins anew from where it is */
    nghi() { if (p === D0) { D0.tu = den(); t = 0; } },
    /** what is going on: [word, colour, seconds left] */
    get tin() { const g = giu(), nghi = t < g; return [nghi ? 'Giữ' : p.song ? 'Sóng' : 'Sang', nghi ? p.tenTu : p.tenToi, Math.max(1, Math.ceil(nghi ? g - t : g + doi() - t))]; }
  };
}
