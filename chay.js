// Scenes that move by themselves, played the way a DMX controller does it: every lamp is one point of light, and its channels fade in straight lines between two approved scenes.
// kieu 'nha': the whole building in one colour, then slowly the next. 'dang': a colour climbs floor by floor and sinks again. 'song': one soft wave along the facades, then rest.
import { kep, hexTuMau } from './mau.js';
const em = x => { x = kep(x, 0, 1); return x * x * (3 - 2 * x); };
export function taoPhim(loi, DA, q) {
  const C = id => (DA.canh_goc || DA.canh).find(c => c.id === id), Z = q.tang || ['cc', 't1', 't2', 't3'], motMau = m => loi.theo(Object.fromEntries(Z.map(z => [z, m[z] || m.chung])));
  const kenh = s => s.r.d.map(v => v * s.l), tron = (a, b, u, i) => { if (a === b || u <= 0) return a; if (u >= 1) return b; const x = kenh(a), y = kenh(b), k = loi.M.tuKenh(x.map((v, j) => v + (y[j] - v) * u), loi.kieu(i)); return k ? { c: k.c, ma: hexTuMau(k.c), l: k.l, r: k.r } : { ...a, l: 0 }; };
  const ds = []; if (q.kieu === 'nha') { const S = q.canh.map(id => ({ s: loi.theo(C(id).muc), ten: C(id).ten })); S.forEach((a, j) => { const b = S[(j + 1) % S.length]; ds.push({ tu: a.s, toi: b.s, tenTu: a.ten, tenToi: b.ten, u: (i, x) => em(x) }); }); }
  else {
    const m = C(q.canh).muc, A = motMau({ chung: C(q.canh_nen).muc.t3 }), B = motMau({ chung: m.t1, cc: m.cc }), ten = { tenTu: q.nen, tenToi: q.mau }; if (q.kieu === 'dang') { const bac = i => Math.max(0, Z.indexOf(loi.vungCua(i).id)), n = Z.length, f = b => (i, x) => em((x - b(i) * .2) / (1 - (n - 1) * .2)); ds.push({ tu: A, toi: B, ...ten, u: f(bac) }, { tu: B, toi: A, tenTu: q.mau, tenToi: q.nen, u: f(i => n - 1 - bac(i)) }); }
    else { // the way round the house in metres, face after face
      const vt = i => { const r = loi.D[i]; return r.s === 'east' ? r.c[1] : r.s === 'west' ? -r.c[1] : r.c[0]; }, dai = []; let L = 0; for (const [k, t] of loi.MAT.entries()) { const v = loi.D.map((_, i) => i).filter(i => !loi.trang(i) && loi.dayCua(i).mat === k).map(vt); if (!v.length) continue; const a = Math.min(...v); dai[k] = [L, a]; L += Math.max(...v) - a + 1; }
      const cho = loi.D.map((_, i) => { const d = dai[loi.dayCua(i).mat]; return d ? d[0] + vt(i) - d[1] : 0; }), R = q.rong || 12; ds.push({ tu: A, toi: B, ve: A, song: true, ...ten, u: (i, x) => em(1 - Math.abs(cho[i] - (x * (L + 2 * R) - R)) / R) });
    }
  }
  const D0 = { tu: loi.den.slice(), toi: ds[0].tu, tenTu: ds[0].tenTu, tenToi: ds[0].tenTu, u: (i, x) => em(x), giu: 0, doi: 2 }; let p = D0, k = -1, t = 0, dung = false, dau = true;
  const giu = () => p.giu ?? (dau ? Math.min(3, q.giu) : q.giu), doi = () => p.doi ?? q.doi;
  return {
    q, toc: 1,
    /** dt seconds later: the lamps, or null while nothing changes */
    buoc(dt) {
      t += dt * this.toc; while (t >= giu() + doi()) { t -= giu() + doi(); if (p !== D0) dau = false; k = (k + 1) % ds.length; p = ds[k]; dung = false; }
      const x = (t - giu()) / doi(); if (x <= 0) { if (dung) return null; dung = true; return p.tu; } return p.tu.map((a, i) => tron(a, p.toi[i], p.u(i, x), i));
    },
    /** what is going on: [word, colour, seconds left] */
    get tin() { const g = giu(), nghi = t < g; return [nghi ? 'Giữ' : p.song ? 'Sóng' : 'Sang', nghi ? p.tenTu : p.tenToi, Math.max(1, Math.ceil(nghi ? g - t : g + doi() - t))]; }
  };
}
