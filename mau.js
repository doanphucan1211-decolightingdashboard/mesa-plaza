// Colour and power: what the lamps of a project can really make. No project constant in here, all numbers come from du_an.json.
// screen colour -> chromaticity of the light -> brightest mix of the lamp's channels -> share per channel, lumens, watts
export const kep = (v, a, b) => Math.min(b, Math.max(a, v));
const nhan3 = (M, v) => M.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
const nghich3 = m => {
  const [[a, b, c], [d, e, f], [g, h, i]] = m, D = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
  return [[(e * i - f * h) / D, (c * h - b * i) / D, (b * f - c * e) / D], [(f * g - d * i) / D, (a * i - c * g) / D, (c * d - a * f) / D], [(d * h - e * g) / D, (b * g - a * h) / D, (a * e - b * d) / D]];
};
export const RGB2XYZ = [[.4124, .3576, .1805], [.2126, .7152, .0722], [.0193, .1192, .9505]], XYZ2RGB = nghich3(RGB2XYZ);

// ---- codes
export const lin = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, srgb = v => v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055;
export const docHex = s => { s = String(s).trim().replace(/^#/, ''); if (/^[0-9a-f]{3}$/i.test(s)) s = [...s].map(x => x + x).join(''); return /^[0-9a-f]{6}$/i.test(s) ? [0, 2, 4].map(i => parseInt(s.substr(i, 2), 16) / 255) : null; };
export const raHex = v => '#' + v.map(x => Math.round(kep(x, 0, 1) * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
export const chuan1 = c => { const m = Math.max(...c, 1e-6); return c.map(v => Math.max(0, v) / m); };
export const mauTuHex = h => { const v = docHex(h); if (!v) return null; const c = v.map(lin); return Math.max(...c) < 1e-5 ? [1, 1, 1] : chuan1(c); };
export const hexTuMau = c => raHex(c.map(srgb));
export function hsv(c) { const [r, g, b] = c.map(srgb), M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m; let h = 0; if (d > 1e-6) h = M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, M > 0 ? d / M : 0]; }
export function tuHsv(h, s) { const f = n => { const k = (n + h / 60) % 6; return 1 - s * Math.max(0, Math.min(k, 4 - k, 1)); }; return [f(5), f(3), f(1)].map(lin); }

/** CCT in kelvin -> CIE xy (Planck locus to 4000 K, daylight above) */
export function cct(K) {
  if (K >= 4000) { const x = K <= 7000 ? -4.6070e9 / K ** 3 + 2.9678e6 / K ** 2 + 99.11 / K + .244063 : -2.0064e9 / K ** 3 + 1.9018e6 / K ** 2 + 247.48 / K + .237040; return [x, -3 * x * x + 2.87 * x - .275]; }
  const x = -.2661239e9 / K ** 3 - .2343589e6 / K ** 2 + .8776956e3 / K + .179910; return [x, K <= 2222 ? -1.1063814 * x ** 3 - 1.34811020 * x * x + 2.18555832 * x - .20219683 : -.9549476 * x ** 3 - 1.37418593 * x * x + 2.09137015 * x - .16748867];
}

/**
 * lamp types of the project: { id: { kenh:['R','G','B','W'], lm:[..], w:[..], xy:[[x,y]..], don_vi:'m'|'cai', ty: lumens that look as bright as 1 lumen of the first type, hieu_chinh:{lm:[..],w:[..]} } }
 * lm and w are per metre (don_vi 'm') or per lamp, one number per channel at full. hieu_chinh = factors from a measured sample lamp.
 */
export function taoMau(loaiDen, WB) {
  const loai = {}, nho = new Map();
  for (const [id, q] of Object.entries(loaiDen)) {
    const h = q.hieu_chinh || {}, lm = q.lm.map((v, j) => v * (h.lm ? h.lm[j] : 1)), w = q.w.map((v, j) => v * (h.w ? h.w[j] : 1)), X = q.xy.map(([x, y]) => [x / y, 1, (1 - x - y) / y]);
    const P = X.map((c, i) => c.map(v => v * lm[i])), t = P.reduce((s, p) => s.map((v, j) => v + p[j]), [0, 0, 0]); loai[id] = { ...q, id, lm, w, P, n: lm.length, mot: lm.length < 3, wMax: w.reduce((a, b) => a + b, 0), lmMax: t[1], ty: q.ty || 1, trang: lm.length > 3 ? X[3] : t.map(v => v / t[1]) };
  }
  // brightest mix with exactly this chromaticity T (Y = 1): all channels but two stand at a stop, two are free
  function sangNhat(P, T) {
    const n = P.length; let tot = null;
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {
      const K = []; for (let k = 0; k < n; k++) if (k !== a && k !== b) K.push(k);
      for (let m = 0; m < 1 << K.length; m++) {
        const M = [0, 1, 2].map(r => [P[a][r], P[b][r], -T[r]]), R = [0, 1, 2].map(r => -K.reduce((s, k, j) => s + (m >> j & 1) * P[k][r], 0)), D = M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]); if (Math.abs(D) < 1e-9) continue;
        const [x, y, s] = nhan3(nghich3(M), R); if (x < -1e-7 || y < -1e-7 || x > 1 + 1e-7 || y > 1 + 1e-7 || !(s > 1e-6)) continue;
        if (!tot || s > tot.lm) { const d = new Array(n).fill(0); K.forEach((k, j) => { d[k] = m >> j & 1; }); d[a] = kep(x, 0, 1); d[b] = kep(y, 0, 1); tot = { lm: s, d }; }
      }
    } return tot;
  }
  const xyz = c => { const y = nhan3(RGB2XYZ, c.map((v, i) => v / WB[i])); return y.map(v => v / y[1]); }, anh = T => nhan3(XYZ2RGB, T).map(v => Math.max(0, v));
  /** c: linear screen colour, largest part = 1. -> { d: share per channel at full, lm: lumens per unit, anh: the light per lumen as linear RGB, lech: how far the colour had to move to white (0 = exact) } */
  function cachPha(c, id) {
    const k = id + c.map(v => Math.round(v * 4096)).join(); let r = nho.get(k); if (r) return r; const L = loai[id];
    if (L.mot) r = { d: L.lm.map(() => 1), lm: L.lmMax, anh: anh(L.trang), lech: 0 };
    else { const y = xyz(c); let T, g = null, b = 0; for (; b < 40 && !g; b++) { const w = b / 40; T = y.map((v, i) => v * (1 - w) + L.trang[i] * w); g = sangNhat(L.P, T); } if (!g) { T = L.trang; g = { d: L.lm.map(() => 1), lm: L.lmMax }; } r = { d: g.d, lm: g.lm, anh: anh(T), lech: (b - 1) / 40 }; }
    if (nho.size > 6000) nho.clear(); nho.set(k, r); return r;
  }
  /** any mix of the channels (0..1 each) -> { c: its screen colour, r: like cachPha with the highest channel at full, l: level } */
  function tuKenh(k, id) {
    const L = loai[id], l = Math.max(...k, 0); if (l < 1e-6) return null; const d = k.map(v => v / l), t = L.P.reduce((s, p, j) => s.map((v, i) => v + p[i] * d[j]), [0, 0, 0]), T = t.map(v => v / t[1]), a = anh(T); return { c: chuan1(a.map((v, i) => v * WB[i])), r: { d, lm: t[1], anh: a, lech: 0, rieng: true }, l };
  }
  /** level of type b that looks as bright as level l of type a, same colour */
  const bang = (c, l, a, b) => a === b ? l : kep(l * cachPha(c, a).lm * loai[b].ty / loai[a].ty / cachPha(c, b).lm, 0, 1);
  const mauXY = ([x, y]) => chuan1(anh([x / y, 1, (1 - x - y) / y]).map((v, i) => v * WB[i]));
  return { loai, WB, cachPha, tuKenh, bang, mauXY, mauK: K => mauXY(cct(K)) };
}
