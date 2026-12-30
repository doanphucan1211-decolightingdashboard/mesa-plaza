// Scenes that move by themselves, played the way a DMX controller does it: every lamp is one point of light, and its channels fade in straight lines between approved colours, round and round.
// kieu 'nha': the whole building changes together. 'dang': the next colour climbs floor by floor. canh: the colours in order, a scene number, or { canh, mau } = the colour of its lowest floors for the whole house.
// Light adds up, so every moment of such a scene is a mix of a few finished pictures (lop). buoc() gives the parts of that mix (number 0 = the picture at the start), den() the lamps that belong to it.
import { kep, hexTuMau } from './mau.js?v=2d3638c52e';
const em = x => { x = kep(x, 0, 1); return x * x * (3 - 2 * x); };
export function taoPhim(loi, DA, q, tenDau = '') {
  const C = id => DA.canh.find(c => c.id === id) || (DA.canh_goc || DA.canh).find(c => c.id === id), Z = q.tang || ['cc', 't1', 't2', 't3'], n = Z.length;
  const kenh = s => s.r.d.map(v => v * s.l), tron = (a, b, u, i) => { if (a === b || u <= 0) return a; if (u >= 1) return b; const x = kenh(a), y = kenh(b), k = loi.M.tuKenh(x.map((v, j) => v + (y[j] - v) * u), loi.kieu(i)); return k ? { c: k.c, ma: hexTuMau(k.c), l: k.l, r: k.r } : { ...a, l: 0 }; };
  const lop = [], so = new Map(), them = (ma, f) => { if (!so.has(ma)) so.set(ma, lop.push(f())); return so.get(ma); }, bac = loi.D.map((_, i) => Math.max(0, Z.indexOf(loi.vungCua(i).id)));
  const mau = q.canh.map(v => { const c = C(v.canh ?? v), m = c.muc, k = them(JSON.stringify(v), () => c.s ? loi.denCanh(c) /* the owner changed this scene */ : loi.theo(v.mau ? Object.fromEntries(Z.map(z => [z, z === 'cc' ? m.cc : m.t1])) : m)); return { k, den: lop[k - 1], ten: v.mau || c.ten }; });
  // a lamp that can only be on or off switches at the first moment of the change, so the change begins from one more picture: the old colours with the new on/off (a2)
  const doiBat = (a, b) => a.den.some((s, i) => loi.batTat(i) && s.l !== b.den[i].l) ? { k: them(a.k + '~' + b.k, () => a.den.map((s, i) => loi.batTat(i) ? b.den[i] : s)), den: a.den.map((s, i) => loi.batTat(i) ? b.den[i] : s) } : a;
  // each part: from tu to toi, u(lamp, x) = how far that lamp is at x (0..1), w(x, W) = the mix of pictures. In 'dang' the pictures in between have the lowest 1, 2, 3 floors in the new colour
  const len = (b, x) => em((x - b * .2) / (1 - (n - 1) * .2)), ds = mau.map((a, j) => {
    const b = mau[(j + 1) % mau.length], c = doiBat(a, b), p = { tu: a.den, qua: c.den, k: a.k, toi: b.den, tenTu: a.ten, tenToi: b.ten }; if (q.kieu !== 'dang') return { ...p, u: (i, x) => em(x), w: (x, W) => { W[c.k] += 1 - em(x); W[b.k] += em(x); } };
    const K = Array.from({ length: n + 1 }, (_, k) => k ? k === n ? b.k : them(a.k + '>' + b.k + ':' + k, () => c.den.map((s, i) => bac[i] < k ? b.den[i] : s)) : c.k); return { ...p, u: (i, x) => len(bac[i], x), w: (x, W) => K.forEach((k, j) => { W[k] += (j ? len(j - 1, x) : 1) - (j < n ? len(j, x) : 0); }) };
  });
  const D0 = { tu: loi.den.slice(), toi: ds[0].tu, tenTu: ds[0].tenTu, tenToi: ds[0].tenTu, u: (i, x) => em(x), w: (x, W) => { W[0] += 1 - em(x); W[1] += em(x); }, giu: 0, doi: 2 }, W = new Float32Array(lop.length + 1); let p = D0, k = -1, t = 0, dau = true; if (D0.tu.every((s, i) => s.l === D0.toi[i].l && s.ma === D0.toi[i].ma && s.r.lm === D0.toi[i].r.lm)) D0.doi = .01;
  const giu = () => p.giu ?? (dau ? Math.min(3, q.giu) : q.giu), doi = () => p.doi ?? q.doi, x = () => kep((t - giu()) / doi(), 0, 1), den = () => { const y = x(); return (y > 0 && p.qua || p.tu).map((a, i) => tron(a, p.toi[i], p.u(i, y), i)); };
  return {
    q, lop, toc: 1, den,
    /** dt seconds later: the parts of the mix, always the same array. du: all pictures are there; until then the first colour simply stays */
    buoc(dt, du = true) { t += dt * this.toc; if (!du && p !== D0 && dau) t = Math.min(t, giu()); while (t >= giu() + doi()) { t -= giu() + doi(); if (p !== D0) dau = false; k = (k + 1) % ds.length; p = ds[k]; } W.fill(0); const y = x(); if (y > 0 || p === D0) p.w(y, W); else W[p.k] = 1; return W; },
    som: () => p === D0 || dau && t <= giu(),
    /** the pictures have to be made again: a blend from the start picture begins anew from where it is */
    nghi() { if (p === D0) { D0.tu = den(); t = 0; } },
    /** what is going on: the colour before, the one now (sang: on its way to it), the one after, seconds left */
    get tin() { const g = giu(), nghi = t < g, T = j => mau[(j + mau.length * 2) % mau.length].ten, m = k + (nghi ? 0 : 1), con = Math.max(1, Math.ceil(nghi ? g - t : g + doi() - t)), dau_ = tenDau === T(0) ? '' : tenDau; return p === D0 ? { truoc: dau_, nay: T(0), sau: T(1), sang: !!dau_, con } : { truoc: dau && nghi ? dau_ : T(m - 1), nay: T(m), sau: T(m + 1), sang: !nghi, con }; }
  };
}
