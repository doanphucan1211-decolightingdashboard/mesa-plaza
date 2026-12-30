// The owner's side: sign in, then every building with its parts, its lighting designs and their lamps. Loaded only when the corner button is used.
import { layKhoa, mo, giu, dangGiu, ra, danhSach } from './khoa.js'; import { ghi, thuoc, THUOC, so } from './ngu.js';
const tao = (t, a = {}, ...c) => { const e = document.createElement(t); for (const k in a) if (a[k] !== undefined && a[k] !== false) k === 'text' ? ghi(e, a[k]) : THUOC.includes(k) ? thuoc(e, k, a[k]) : k.startsWith('on') ? e.addEventListener(k.slice(2), a[k]) : e.setAttribute(k, a[k] === true ? '' : a[k]); e.append(...c.filter(Boolean)); return e; };
let ds = null, hop = null, chon = { ct: 0, hm: 0, tk: 0 }; const NHO = 'fs-quan-ly';
const kieu = new Promise(ok => { const l = tao('link', { rel: 'stylesheet', href: 'quan_ly.css' }); l.onload = l.onerror = ok; document.head.append(l); });
const dau = on => { const b = document.getElementById('dangNhap'); b.classList.toggle('da-vao', on); const t = on ? 'Công trình của tôi' : 'Đăng nhập'; thuoc(b, 'title', on ? t : 'Dành cho chủ trang'); ghi(b.querySelector('span'), t); };
function hopMoi(lop, ten) { if (hop) hop.remove(); const h = hop = tao('dialog', { class: 'ql ' + lop, 'aria-label': ten }); h.addEventListener('close', () => { h.remove(); if (hop === h) hop = null; }); h.addEventListener('pointerdown', e => { if (e.target === h) h.close(); }); for (const n of ['keydown', 'keyup']) h.addEventListener(n, e => e.stopPropagation()); document.body.append(h); h.showModal(); return h; }

function dangNhap(xong) {
  const h = hopMoi('ql-vao', 'Đăng nhập'), loi = tao('p', { class: 'ql-loi', role: 'alert' }), mk = tao('input', { type: 'password', id: 'qlMk', name: 'password', autocomplete: 'current-password', required: true }), nho = tao('input', { type: 'checkbox', id: 'qlNho' }), nut = tao('button', { class: 'ql-chinh', type: 'submit', text: 'Đăng nhập' });
  h.append(tao('form', { onsubmit: async e => {
    e.preventDefault(); if (nut.disabled) return; nut.disabled = true; ghi(loi, ''); ghi(nut, 'Đang mở'); try { const k = await layKhoa(), khoa = await mo(k, mk.value); if (!khoa) { ghi(loi, 'Mật khẩu chưa đúng.'); mk.select(); return; } ds = await danhSach(khoa); await giu(khoa, k.pub, nho.checked); mk.value = ''; dau(true); h.close(); xong(); }
    catch (x) { console.warn(x); ghi(loi, 'Chưa mở được. Kiểm tra mạng rồi thử lại.'); } finally { nut.disabled = false; ghi(nut, 'Đăng nhập'); }
  } }, tao('h2', { text: 'Đăng nhập' }), tao('p', { class: 'ql-phu', text: 'Mục này dành cho chủ trang. Khách xem và chỉnh màu không cần đăng nhập.' }), tao('input', { type: 'text', name: 'username', value: 'LK Facade Studio', autocomplete: 'username', hidden: true }), tao('label', { for: 'qlMk', text: 'Mật khẩu' }), mk, loi, tao('label', { class: 'ql-nho' }, nho, tao('span', { text: 'Luôn đăng nhập trên máy này' })), tao('div', { class: 'ql-nut' }, tao('button', { type: 'button', text: 'Đóng', onclick: () => h.close() }), nut))); mk.focus();
}

const TT = { web: 'Có mô hình 3D', chua: 'Chưa có mô hình 3D' }, tong = q => (q.den || []).reduce((s, d) => ({ so: s.so + (d.m ? 0 : d.sl), m: s.m + (d.m || 0), w: s.w + d.w * (d.m || d.sl) }), { so: 0, m: 0, w: 0 });
function trang() {
  const h = hopMoi('ql-ban', 'Công trình của tôi'), nav = tao('nav', { 'aria-label': 'Công trình' }), noi = tao('div', { class: 'ql-noi' }); h.append(tao('header', {}, tao('h2', { text: 'Công trình của tôi' }), tao('button', { text: 'Đăng xuất', onclick: async () => { await ra(); ds = null; dau(false); h.close(); if (new URLSearchParams(location.search).get('xem')) location.href = './'; } }), tao('button', { class: 'ql-dong', text: 'Đóng', onclick: () => h.close() })), nav, noi);
  const ve = () => {
    try { sessionStorage.setItem(NHO, JSON.stringify(chon)); } catch (e) { /* private window */ } nav.textContent = ''; noi.textContent = ''; const P = ds.cong_trinh, p = P[chon.ct] || P[0], hm = p.hang_muc[chon.hm] || p.hang_muc[0], tk = hm.thiet_ke[chon.tk] || hm.thiet_ke[0];
    P.forEach((q, i) => nav.append(tao('div', { class: 'ql-ct' }, tao('b', { text: q.ten }), q.noi && tao('small', { text: q.noi }), ...q.hang_muc.map((m, j) => tao('button', { 'aria-current': q === p && m === hm ? 'true' : undefined, onclick: () => { chon = { ct: i, hm: j, tk: 0 }; ve(); } }, tao('span', { text: m.ten }), tao('small', { text: m.thiet_ke.length > 1 ? m.thiet_ke.length + ' thiết kế' : '' }))))));
    noi.append(tao('h3', { text: hm.ten })); if (hm.thiet_ke.length > 1) noi.append(tao('div', { class: 'ql-loai', role: 'group', 'aria-label': 'Loại thiết kế' }, ...hm.thiet_ke.map((q, k) => tao('button', { 'aria-pressed': String(q === tk), text: q.ten, onclick: () => { chon.tk = k; ve(); } }))));
    const t = tong(tk), co = !!tk.mo, f = [[tk.loai, 'Loại thiết kế'], [so(t.so) + ' đèn' + (t.m ? ', ' + so(t.m, t.m % 1 ? 1 : 0) + ' m đèn dây' : ''), 'Số lượng'], [so(t.w) + ' W', 'Công suất tối đa'], [co ? TT.web : TT.chua, tk.cong_khai ? 'Ai có link cũng xem được' : 'Chỉ bạn thấy']];
    noi.append(tao('dl', {}, ...f.map(([v, n]) => tao('div', {}, tao('dt', { text: n }), tao('dd', { text: v })))));
    if (co) noi.append(tao('button', { class: 'ql-chinh', text: 'Mở mô hình 3D', onclick: () => { const x = new URLSearchParams(location.search).get('xem') || ''; if (tk.mo === (x || 'trang')) h.close(); else location.href = tk.mo === 'trang' ? './' : './?xem=' + tk.mo; } }));
    (tk.ghi || []).forEach(g => noi.append(tao('p', { class: 'ql-phu', text: g })));
    const nhom = [...new Set((tk.den || []).map(d => d.khu || ''))]; for (const k of nhom) noi.append(tao('table', {}, k && tao('caption', { text: k }), tao('thead', {}, tao('tr', {}, ...['Mã', 'Đèn', 'Vị trí', 'Số lượng', 'Mỗi đèn'].map(x => tao('th', { text: x, scope: 'col' })))), tao('tbody', {}, ...tk.den.filter(d => (d.khu || '') === k).map(d => tao('tr', {}, tao('td', { text: d.ma }), tao('td', {}, tao('span', { text: d.ten }), tao('small', { text: d.dat })), tao('td', { text: d.vi || '' }), tao('td', { text: d.m ? so(d.m, d.m % 1 ? 1 : 0) + ' m' : String(d.sl) }), tao('td', { text: so(d.w, d.w % 1 ? 1 : 0) + (d.m ? ' W/m' : ' W') }))))));
    if (tk.nguon) noi.append(tao('p', { class: 'ql-nguon', text: tk.nguon })); noi.scrollTop = 0;
  }; try { chon = JSON.parse(sessionStorage.getItem(NHO)) || chon; } catch (e) { /* first time */ } ve();
}
/** the corner button. chiKhoi: only show whether somebody is signed in */
export async function quanLy(chiKhoi) {
  await kieu; const q = await dangGiu(); if (!q) { dau(false); if (!chiKhoi) dangNhap(trang); return; }
  try { const k = await layKhoa(); if (k.pub !== q.pub) throw new Error('doi khoa'); ds = ds || await danhSach(q.khoa); dau(true); if (!chiKhoi) trang(); } catch (e) { if (e.message === 'doi khoa' || e.name === 'OperationError') { await ra(); ds = null; dau(false); if (!chiKhoi) dangNhap(trang); } else { console.warn(e); if (!chiKhoi) dangNhap(trang); } }
}
/** a private address was opened without being signed in */
export async function doiVao() { await kieu; dangNhap(() => location.reload()); }
