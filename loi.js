// What every lamp is set to, which lamps are chosen, and the watts that go with it. No page code and no project numbers in here: DA = du_an.json, M = colour model (mau.js).
import { kep, mauTuHex, hexTuMau, docHex, hsv, tuHsv, chuan1, lin, srgb } from './mau.js?v=1af8517da8';
const thuong = t => t[0].toLowerCase() + t.slice(1), hai = (v, n) => Math.round(v).toString(16).padStart(n, '0');

/** DEN: lamps from the data file (g, t, s, c, a, d, L, dv); mau(i, rgb): light of lamp i for the picture, linear RGB per thousand lumens */
export function taoLoi(DA, DEN, M, { mau }) {
  // ---- lines, zones
  const SO = DEN.length, D = []; for (const r of DEN) D[r.g] = r; const MAT = DA.mat, DAY = DA.day.map(d => ({ ...d, ten: MAT[d.mat].ten, ds: Array.from({ length: d.den - d.tu + 1 }, (_, i) => d.tu + i) })), dayCua = []; DAY.forEach(d => d.ds.forEach(i => { dayCua[i] = d; }));
  const kieu = i => D[i].t, trang = i => M.loai[kieu(i)].mot, bt = i => !!M.loai[kieu(i)].bat_tat, chot = (l, i) => bt(i) ? l > .02 ? 1 : 0 : l, /* bt: a lamp that can only be on or off */ moiDen = Array.from({ length: SO }, (_, i) => i), MOI = moiDen.filter(i => DA.don_sac || !trang(i)), THU = Object.keys(DA.loai_den);
  /** scenes and links saved before lamps were added (DA.doi_den: so = old number of lamps, chen = [[new lamp, old lamp it copies]]): the same text with today's numbers */
  const doiCu = chu => { const Q = DA.doi_den; if (!Q || !chu) return chu; const o = []; for (const p of String(chu).split('.')) { const m = /^(~(?:[0-9a-f]{2}){1,8}[0-9a-f]{3}|[0-9a-f]{9})([0-9a-z]{1,2})$/i.exec(p); if (!m || o.length > Q.so) return chu; o.push(...Array(parseInt(m[2], 36)).fill(m[1])); } if (o.length !== Q.so) return chu;
    const C = new Map(Q.chen), ra = []; let k = 0, n = 0; for (let i = 0; i <= SO; i++) { const t = i < SO ? C.has(i) ? o[C.get(i)] : o[k++] : null; if (n && t !== ra[ra.length - 1]) { ra[ra.length - 1] += n.toString(36); n = 0; } if (t === null) break; if (!n) ra.push(t); n++; } return ra.join('.'); };
  DA.canh.forEach(c => { if (c.s) c.s = doiCu(c.s); });
  const VUNG = [{ id: 'all', ten: 'Cả tòa nhà', mo: 'mọi đèn', con: [], ds: moiDen }, ...DA.vung.map(v => { const con = DAY.filter(d => d.vung === v.id), ds = con.flatMap(d => d.ds); return { ...v, con, ds, trang: trang(ds[0]) }; })], vungCua = i => VUNG.find(v => v.id === dayCua[i].vung);
  // ---- lamp settings: c colour (linear, largest part 1), ma its code, l level 0..1, r how the lamp makes it. one code is always one colour
  const nho = new Map(DA.mau.filter(m => m.c).map(m => [m.ma, m.c])), cuaMa = ma => { if (!nho.has(ma)) nho.set(ma, mauTuHex(ma) || [1, 1, 1]); return nho.get(ma); }, TEN = new Map(DA.mau.map(m => [m.ma, m.ten])), TENX = new Map([...(DA.mau_dip || []), ...DA.mau].map(m => [m.ma, m.ten])), MA0 = DA.mau[0].ma;
  const lamp = (c, ma, l, i, r) => ({ c, ma, l, r: r || M.cachPha(c, kieu(i)) }), den = [], nhanh = []; let chon = new Set(moiDen), cu = [], moi = [], moc = null, tw = 0, toiDau = null, cho = false, tiLe = null;
  const sangCua = s => { const k = s.r.lm * s.l / 1000 * DA.bao_tri; return s.r.anh.map(v => v * k); }, kenhCua = s => [0, 1, 2, 3].map(j => (s.r.d[j] || 0) * s.l), /* how hard each chip works, 0..1: its DMX level */ gui = (i, s = den[i]) => mau(i, sangCua(s), kenhCua(s)), dat = (i, s) => { den[i] = s; if (!xem) gui(i); }; let xem = null;
  const bao = () => { if (cho) return; cho = true; requestAnimationFrame(() => { cho = false; for (const f of nhanh) f(api); }); };
  // GOC: what 'back' goes to, DAU: what the page opens with
  const theoCanh = q => q.s ? (giaiMa(q.s) || den).map((s, i) => [i, s]) : moiDen.map(i => { const m = q.muc[dayCua[i].vung]; if (!m) return null; const s = lamp(cuaMa(m[0]), m[0], 0, i); s.l = chot(m[1] <= 1 ? m[1] : Math.min(1, m[1] / s.r.lm), i); return [i, s]; }).filter(Boolean);
  moiDen.forEach(i => { den[i] = lamp(cuaMa(MA0), MA0, 1, i); }); theoCanh(DA.canh.find(q => q.goc) || DA.canh[0]).forEach(([i, s]) => { den[i] = s; }); const GOC = den.slice(); if (!DA.canh[0].goc) theoCanh(DA.canh[0]).forEach(([i, s]) => { den[i] = s; }); const DAU = den.slice(); moiDen.forEach(i => gui(i));

  // ---- undo
  const cung = (a, b) => a === b || Math.abs(a.l - b.l) < 1e-6 && a.ma === b.ma && a.r.d.every((v, j) => Math.abs(v - b.r.d[j]) < 1e-4), chup = () => den.slice(), giong = (a, b) => a.every((s, i) => cung(s, b[i]));
  let phim = null; const dut = () => { if (phim) { const p = phim; phim = null; clearInterval(p.id); p.lay().forEach((s, i) => dat(i, s)); p.khiDut(); luu(); bao(); } if (!tw) return; cancelAnimationFrame(tw); tw = 0; const q = toiDau; toiDau = null; for (let i = 0; i < SO; i++) if (den[i] !== q[i]) dat(i, q[i]); }; // a running blend jumps to its end, never stops half way
  const batDau = () => { if (moc) xong(); dut(); moc = chup(); }, ghi = t => { cu.push(t); if (cu.length > 100) cu.shift(); moi = []; };
  const xong = () => { if (moc && !giong(moc, den)) ghi(moc); moc = null; luu(); bao(); };
  const huy = () => { if (!moc) return false; const a = moc; moc = null; for (let i = 0; i < SO; i++) if (den[i] !== a[i]) dat(i, a[i]); bao(); return true; };
  const KHOA = 'fs-' + DA.khoa, cat = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(KHOA + k)); localStorage.setItem(KHOA + k, JSON.stringify(v)); return true; } catch (e) { return null; } }; let hen = 0; const luu = () => { clearTimeout(hen); hen = setTimeout(() => cat('-den', maHoa()), 400); };
  const em = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion:reduce)').matches;
  function chuyen(sau, ms = 360) { // blend every lamp to a stored state
    dut(); toiDau = sau; const a = chup(), t0 = performance.now(); const ve = () => { const u = em || ms <= 0 ? 1 : kep((performance.now() - t0) / ms, 0, 1), k = 1 - (1 - u) ** 3; for (let i = 0; i < SO; i++) { const p = a[i], q = sau[i]; if (p === q) continue; dat(i, u >= 1 ? q : lamp(p.c.map((v, j) => v + (q.c[j] - v) * k), q.ma, p.l + (q.l - p.l) * k, i)); } bao(); if (u < 1) tw = requestAnimationFrame(ve); else { tw = 0; toiDau = null; luu(); } }; ve();
  }
  /** something else moves the picture until somebody changes a lamp: lay() = all lamps right now, khiDut() = it has to stop. Only the figures follow here, twice a second */
  function phat(lay, khiDut) { batDau(); ghi(moc); moc = null; const p = phim = { lay, khiDut }; p.id = setInterval(() => { if (phim === p) { p.lay().forEach((s, i) => { den[i] = s; }); bao(); } }, 500); bao(); }
  const doiSang = (sau, ms) => { dut(); const a = moc || chup(); moc = null; if (giong(a, sau)) return; ghi(a); chuyen(sau, ms); };

  // ---- the whole setting as a short text: for links, own scenes and the next visit. runs of equal lamps: code or ~channels, level (3 hex digits), number of lamps
  function maHoa(ds = den) { const ra = []; let t0 = '', n = 0; for (const s of [...ds, null]) { const t = s && (s.r.rieng ? '~' + s.r.d.map(v => hai(v * 255, 2)).join('') : s.ma.slice(1)) + hai(s.l * 4095, 3); if (t !== t0) { if (n) ra.push(t0 + n.toString(36)); t0 = t; n = 0; } n++; } return ra.join('.'); }
  function giaiMa(chu) { chu = doiCu(chu); const ra = []; for (const p of String(chu || '').split('.')) { const m = /^(~(?:[0-9a-f]{2}){1,8}|[0-9a-f]{6})([0-9a-f]{3})([0-9a-z]{1,2})$/i.exec(p); if (!m) return null; const n = parseInt(m[3], 36), l = Math.min(1, parseInt(m[2], 16) / 4095); if (ra.length + n > SO) return null; for (let j = 0; j < n; j++) { const i = ra.length; if (m[1][0] === '~') { const d = m[1].slice(1).match(/../g).map(x => parseInt(x, 16) / 255), q = d.length === M.loai[kieu(i)].n && M.tuKenh(d, kieu(i)); if (!q) return null; ra.push(lamp(q.c, hexTuMau(q.c), l, i, q.r)); } else { const ma = '#' + m[1].toUpperCase(); ra.push(lamp(cuaMa(ma), ma, chot(l, i), i)); } } } return ra.length === SO ? ra : null; }

  // ---- chosen lamps
  const ds = () => [...chon].sort((a, b) => a - b), mauDs = () => ds().filter(i => !trang(i));
  /** lamps that set the figures: the first colour type among the chosen ones, else all */
  const chinh = () => { const a = mauDs(); if (!a.length) { const b = ds(), c = b.filter(i => !bt(i)); return c.length ? c : b; } const t = THU.find(k => a.some(i => kieu(i) === k)); return a.filter(i => kieu(i) === t); };
  const chonDs = (a, them) => { if (them) { const co = a.every(i => chon.has(i)); if (co && chon.size > a.length) a.forEach(i => chon.delete(i)); else a.forEach(i => chon.add(i)); } else chon = new Set(a); if (moc) xong(); else bao(); };
  const vungChon = () => { const n = chon.size; for (const v of VUNG) { if (v.ds.length === n && v.ds.every(i => chon.has(i))) return v; for (const d of v.con) if (d.ds.length === n && d.ds.every(i => chon.has(i))) return d; } return null; };
  function tenChon() { // [name, detail]
    const a = ds(), n = a.length, v = vungChon(), soDen = n + ' đèn', tv = d => VUNG.find(x => x.id === d.vung), tn = d => tv(d).ngan || tv(d).ten; if (v) return VUNG.includes(v) ? [v.ten, soDen] : [tn(v) + ', ' + thuong(v.ten), soDen]; const L = [...new Set(a.map(i => dayCua[i]))], du = d => d.ds.every(i => chon.has(i));
    if (L.length === 1) { const d = L[0], s = a[0] - d.ds[0] + 1, e = a[n - 1] - d.ds[0] + 1; return [tn(d) + (d.vung && tv(d).con.length > 1 ? ', ' + thuong(d.ten) : '') + (n === 1 ? ', đèn ' + s : e - s === n - 1 ? ', đèn ' + s + ' đến ' + e : ''), n === 1 ? (M.loai[kieu(a[0])].don_vi === 'm' ? 'dài ' + String(D[a[0]].dv).replace('.', ',') + ' m' : '1 đèn') : soDen]; }
    const m0 = L[0].mat; if (L.every(d => d.mat === m0 && du(d)) && DAY.every(d => d.mat !== m0 || L.includes(d))) return [MAT[m0].ten, soDen]; const T = [...new Set(L.map(tv))]; if (L.every(du) && T.every(t => t.con.every(d => L.includes(d)))) return [T.map((t, i) => { const x = t.ngan || t.ten; return i ? thuong(x) : x; }).join(', ').replace(/, ([^,]*)$/, ' và $1'), soDen]; return ['Nhiều vùng', soDen];
  }

  // ---- changes to the chosen lamps
  const chuan = () => { const a = chinh()[0]; return trang(a) ? null : kieu(a); }, doi = (c, i, K) => M.cachPha(c, K).lm / M.cachPha(c, kieu(i)).lm; // how one type follows another when the colour changes
  function doiMau(c, ma) { if (!moc) batDau(); const K = chuan(); for (const i of mauDs()) { const s = moc[i]; dat(i, lamp(c, ma, kieu(i) === K ? s.l : Math.min(1, s.l * doi(c, i, K) / doi(s.c, i, K)), i)); } bao(); }
  function datHs(h, s) { const ma = hexTuMau(tuHsv((h % 360 + 360) % 360, kep(s, 0, 1))); doiMau(cuaMa(ma), ma); }
  /** depth of the colour: 1 = full colour, 0 = white. Several colours keep their proportions, and every lamp remembers its hue after it was turned to white */
  const nhoSac = new Map(), doDam = (a = mauDs(), s = den) => a.reduce((m, i) => Math.max(m, hsv(s[i].c)[1]), 0);
  function datDam(v) { if (!moc) batDau(); v = kep(v, 0, 1); const K = chuan(), a = mauDs(), q = new Map(a.map(i => { const h = hsv(moc[i].c); if (h[1] > .012) nhoSac.set(i, h); return [i, h[1] > .012 ? h : nhoSac.get(i) || hsv(cuaMa(MA0))]; })), m = Math.max(.012, ...a.map(i => q.get(i)[1])); for (const i of a) { const s = moc[i], [h, d] = q.get(i), ma = hexTuMau(tuHsv(h, kep(d / m * v, 0, 1))), c = cuaMa(ma); dat(i, lamp(c, ma, kieu(i) === K ? s.l : Math.min(1, s.l * doi(c, i, K) / doi(s.c, i, K)), i)); } bao(); }
  const mucChu = (q, c, K) => { const r = M.cachPha(c, K); return kep(lin(Math.max(...q)) ** .75 * .385 / (Math.max(...r.anh.map((x, j) => x * M.WB[j])) * r.lm * (M.loai[K].don_vi === 'm' ? .9 : 1) / 1000), 0, 1); };
  function datMa(chu) { // a code keeps its hue; a dark code is also set darker; black switches the colour lamps off
    const q = docHex(chu); if (!q) return false; batDau(); if (!Math.max(...q)) { nhoTi(den); for (const i of mauDs()) dat(i, { ...den[i], l: 0 }); xong(); return true; } const ma = '#' + q.map(v => hai(v * 255, 2)).join('').toUpperCase(); if (TEN.has(ma)) { mauSan(ma); return true; } const c = cuaMa(ma), K = chuan(); doiMau(c, ma);
    if (K && Math.max(...q) < .985) { const l = mucChu(q, c, K); for (const i of mauDs()) dat(i, lamp(c, ma, M.bang(c, l, K, kieu(i)), i)); } xong(); return true;
  }
  const muc = (a = chinh(), s = den) => a.reduce((m, i) => Math.max(m, s[i].l), 0), nhoTi = s => { if (muc(chinh(), s) > .004) tiLe = new Map(ds().map(i => [i, s[i].l])); }; // proportions before the lamps were turned down to 0
  /** several lamps keep their proportions, also after 0; white lamps alone all get the same power */
  function datSang(v) { if (!moc) batDau(); let goc = moc, q = chinh(), m = muc(q, goc); const K = chuan(); v = kep(v, 0, 1); if (v <= .004) nhoTi(goc); else if (m <= .004 && tiLe && ds().every(i => tiLe.has(i))) { goc = goc.map((s, i) => tiLe.has(i) ? { ...s, l: tiLe.get(i) } : s); m = muc(q, goc); } const chi = q.every(bt); for (const i of chon) { const s = goc[i]; if (bt(i)) { dat(i, { ...s, l: v > .004 && (chi || m <= .004 || s.l > .02) ? 1 : 0 }); continue; } dat(i, { ...s, l: !K && !DA.don_sac ? v : kep(m > .004 ? s.l / m * v : trang(i) ? v : M.bang(s.c, v, K, kieu(i)), 0, 1) }); } bao(); }
  /** a sample colour at the brightness it has in its own scene */
  function mauSan(ma) { const q = [...(DA.canh_goc || DA.canh), ...(DA.canh_an || [])].find(x => x.muc && Object.values(x.muc).every(m => m[0] === ma)); if (!q) return; const sau = chup(); theoCanh(q).forEach(([i, s]) => { if (chon.has(i)) sau[i] = s; }); doiSang(sau); }
  /** channel j of the chosen colour lamps to v (0..1), the other channels stay */
  function datKenh(j, v) { if (!moc) batDau(); for (const i of mauDs()) { const s = moc[i], k = s.r.d.map(x => x * s.l); if (j >= k.length) continue; k[j] = kep(v, 0, 1); const q = M.tuKenh(k, kieu(i)); dat(i, q ? lamp(q.c, hexTuMau(q.c), q.l, i, q.r) : { ...s, l: 0 }); } bao(); }
  // from colour A to colour B across the chosen lamps. A, B: { ma, sang }; the mix goes through light (cube root of each part), so the middle is neither grey nor dark
  const vt = i => { const r = D[i]; return r.s === 'east' ? r.c[1] : r.s === 'west' ? -r.c[1] : r.c[0]; };
  function haiDau(huong) { const a = mauDs(); if (huong === 'doc') { const z = VUNG.filter(v => v.id !== 'all' && a.some(i => v.ds.includes(i))); return i => z.length < 2 ? 0 : z.findIndex(v => v.ds.includes(i)) / (z.length - 1); } const Q = new Map(); for (const i of a) { const d = dayCua[i].id, q = Q.get(d) || [1e9, -1e9]; Q.set(d, [Math.min(q[0], vt(i)), Math.max(q[1], vt(i))]); } return i => { const [x, y] = Q.get(dayCua[i].id); return y - x < 1e-6 ? 0 : (vt(i) - x) / (y - x); }; }
  function chuyenMau(A, B, huong) { if (!moc) batDau(); const K = chuan(); if (!K) return; const f = haiDau(huong), dau = [A, B].map(q => { const c = cuaMa(q.ma), r = M.cachPha(c, K); return r.anh.map((v, j) => Math.cbrt(v * r.lm * q.sang)); }); for (const i of mauDs()) { const t = f(i), x = dau[0].map((v, j) => (v + (dau[1][j] - v) * t) ** 3), lm = .2126 * x[0] + .7152 * x[1] + .0722 * x[2], ma = t < .001 ? A.ma : t > .999 ? B.ma : hexTuMau(chuan1(x.map((v, j) => v * M.WB[j]))), c = cuaMa(ma), l = lm < 1e-6 ? 0 : Math.min(1, lm / M.cachPha(c, K).lm); dat(i, lamp(c, ma, M.bang(c, l, K, kieu(i)), i)); } bao(); }
  /** colours at the two ends of the chosen lamps */
  const haiMau = huong => { const f = haiDau(huong), a = mauDs(), K = chuan(), k = a.filter(i => kieu(i) === K); if (!a.length) return null; const x = k.reduce((p, i) => f(i) < f(p) ? i : p), y = a.reduce((p, i) => f(i) > f(p) ? i : p), g = i => ({ ma: den[i].ma, sang: M.bang(den[i].c, den[i].l, kieu(i), K) }); return [g(x), g(y)]; };

  // ---- scenes: the whole facade at once; what is chosen stays chosen, white lamps stay as they are
  const /* a scene is the whole house: lamps it does not name are as at the start */ canhDu = q => { const s = q.s ? chup() : GOC.slice(); theoCanh(q).forEach(([i, x]) => { s[i] = x; }); return s; }, canhSau = k => DA.canh[k].goc ? GOC.slice() : canhDu(DA.canh[k]), canh = k => { batDau(); doiSang(canhSau(k)); }, canhLa = k => DA.canh[k].goc ? giong(den, GOC) : DA.canh[k].s ? maHoa() === DA.canh[k].s : theoCanh(DA.canh[k]).every(([i, s]) => !den[i].r.rieng && den[i].ma === s.ma && Math.abs(den[i].l - s.l) < .003);
  const mo = chu => { const s = giaiMa(chu); if (!s) return false; batDau(); doiSang(s); return true; };

  // ---- figures. W at the lamp; tuong duong at the mains with the efficiency of the drivers
  const kenh = i => den[i].r.d.map(v => v * den[i].l), dv = i => M.loai[kieu(i)].don_vi === 'm' ? D[i].dv : 1, watt = i => kenh(i).reduce((s, v, j) => s + v * M.loai[kieu(i)].w[j], 0) * dv(i), wattMax = i => M.loai[kieu(i)].wMax * dv(i), luoi = i => watt(i) / ((M.loai[kieu(i)].nguon_dien || {}).hieu_suat || 1);
  /** lowest power for the same light if the second lumen set of the maker is the right one */
  const wattThap = i => { const L = M.loai[kieu(i)], b = L.bien && L.bien.lm; return b ? kenh(i).reduce((s, v, j) => s + v * L.w[j] / b[j], 0) * dv(i) : watt(i); };
  function tom(a = ds()) {
    let w = 0, m = 0, n = 0, t = 0; const S = new Map(); for (const i of a) { w += watt(i); m += wattMax(i); n += luoi(i); t += wattThap(i); } const mD = a.some(i => !trang(i)) ? a.filter(i => !trang(i)) : a; for (const i of mD) { const s = den[i], k = s.ma + (s.r.rieng ? s.r.d.map(v => v.toFixed(3)).join() : ''); if (!S.has(k)) S.set(k, { c: s.c, ma: s.ma, ten: s.r.rieng ? s.ma : TENX.get(s.ma) || s.ma, hs: hsv(s.c), l: s.l }); }
    const T = THU.find(k => mD.some(i => kieu(i) === k)), g = mD.filter(i => kieu(i) === T), k0 = kenh(g[0]), cungK = g.every(i => kenh(i).every((v, j) => Math.abs(v - k0[j]) < .003)), q = [...S.values()], tr = trang(mD[0]); return { haiLoai: g.length < mD.length, so: a.length, w, wMax: m, wLuoi: n, wThap: t, pt: w / m, mau: q, cung: q.length === 1, ma: q.length === 1 ? q[0].ma : '', ten: q.length === 1 ? q[0].ten : 'Nhiều màu', hs: q[0].hs, batTat: a.every(bt), sang: DA.don_sac ? muc(mD.some(i => !bt(i)) ? mD.filter(i => !bt(i)) : mD) : tr ? w / m : muc(g), kenh: cungK ? k0 : null, trang: tr, loai: T };
  }
  const css = (c, k = 1) => 'rgb(' + c.map(x => Math.round(srgb(kep(x * k, 0, 1)) * 255)).join() + ')', K0 = THU.find(k => !M.loai[k].mot);
  const sac = i => css(den[i].c), nhin = i => { const s = den[i], l = trang(i) ? s.l : M.bang(s.c, s.l, kieu(i), K0); return css(s.c, .08 + .92 * Math.min(1, l) ** .8); };

  const api = {
    DA, M, D, den, VUNG, DAY, MAT, SO, kenh, watt, wattMax, tom, sac, nhin, css, tenChon, vungChon, vungCua, trang, batTat: bt, kieu, dayCua: i => dayCua[i], get chon() { return chon; }, dsChon: ds,
    chonDs, chonVung: (id, them) => { const v = VUNG.find(x => x.id === id) || DAY.find(x => x.id === id); if (v) chonDs(v.ds, them); }, chonDen: (i, them) => chonDs([i], them), chonBen: m => chonDs(DAY.filter(d => d.mat === m).flatMap(d => d.ds)), buoc: k => { const a = ds(), i = k > 0 ? a[a.length - 1] : a[0], d = dayCua[i].ds; chonDs([d[(d.indexOf(i) + k + d.length) % d.length]]); },
    phat, /** light of all lamps for the picture, three numbers each */ anhSang: a => Object.assign(Float32Array.from(a.flatMap(sangCua)), { kenh: Float32Array.from(a.flatMap(kenhCua)) }), get dangPhat() { return !!phim; }, get dangChuyen() { return !!tw; }, theo: muc => canhDu({ muc }), denCanh: canhDu, batTat: bt, batDau, xong, huy, dut, get dangKeo() { return !!moc; }, datHs, datDam, doDam, nhoSac, datMa, datSang, datKenh, mauSan: ma => { batDau(); mauSan(ma); }, chuyenMau, haiMau, canh, canhLa, lui: () => { if (huy()) return; dut(); if (cu.length) { moi.push(chup()); chuyen(cu.pop(), 200); } }, lai: () => { if (moc) return; dut(); if (moi.length) { cu.push(chup()); chuyen(moi.pop(), 200); } }, get coLui() { return cu.length > 0; }, get coLai() { return moi.length > 0; },
    veGoc: () => { batDau(); doiSang(GOC.slice()); }, get laGoc() { return giong(den, GOC); }, nghe: f => { nhanh.push(f); bao(); }, bao, maHoa, giaiMa, mo, cuaMa,
    /** read figures as if this were the setting; nothing on the page changes */ voi: (a, f) => { const cu = chup(); a.forEach((s, i) => { den[i] = s; }); try { return f(); } finally { cu.forEach((s, i) => { den[i] = s; }); } }, hienTai: chup,
    /** show another setting in the picture only (null: back to the real one) */ xem: s => { xem = s; moiDen.forEach(i => gui(i, s ? s[i] : den[i])); }, GOC, canhSau,
    /** own scenes of this visitor, kept in this browser */ cuaToi: { get ds() { return (cat('-canh') || []).map(q => ({ ...q, s: doiCu(q.s) })); }, them(ten, anh) { const a = this.ds; a.push({ ten, anh, s: maHoa() }); return cat('-canh', a.slice(-12)); }, bo(k) { const a = this.ds; a.splice(k, 1); return cat('-canh', a); }, dat: a => cat('-canh', a) },
    lanTruoc: () => { const s = giaiMa(cat('-den')); return !s || giong(s.map((q, i) => ({ ...q, l: Math.abs(q.l - DAU[i].l) < .001 ? DAU[i].l : q.l })), DAU) ? null : () => { batDau(); doiSang(s); }; }
  };
  return api;
}
