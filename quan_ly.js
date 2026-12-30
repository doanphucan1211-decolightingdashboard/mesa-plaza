// Sign in: the owner, or a visitor account. Loaded only when the corner button is used.
import { layKhoa, mo, giu, dangGiu, ra, danhSach, vaoTk } from './khoa.js?v=15484decec'; import { ghi, thuoc } from './ngu.js?v=15484decec'; import { tao } from './gh.js?v=15484decec';
let ds = null, chia = {}, hop = null;
const kieu = new Promise(ok => { const l = tao('link', { rel: 'stylesheet', href: 'quan_ly.css?v=15484decec' }); l.onload = l.onerror = ok; document.head.append(l); });
const dau = (on, ten) => { const b = document.getElementById('dangNhap'); if (!b) return; b.classList.toggle('da-vao', on); const t = !on ? 'Đăng nhập' : ten ? 'Tài khoản ' + ten : 'Quản trị'; thuoc(b, 'title', t); ghi(b.querySelector('span'), t); document.dispatchEvent(new CustomEvent('fs-chu', { detail: on && !ten ? { ds, ...chia } : null })); };
function hopMoi(lop, ten) { if (hop) hop.remove(); const h = hop = tao('dialog', { class: 'ql ' + lop, 'aria-label': ten }); h.addEventListener('close', () => { h.remove(); if (hop === h) hop = null; }); h.addEventListener('pointerdown', e => { if (e.target === h) h.close(); }); for (const n of ['keydown', 'keyup']) h.addEventListener(n, e => e.stopPropagation()); document.body.append(h); h.showModal(); return h; }

function dangNhap(xong) {
  const h = hopMoi('ql-vao', 'Đăng nhập'), loi = tao('p', { class: 'ql-loi', role: 'alert' }), tk = tao('input', { type: 'text', id: 'qlTk', name: 'username', autocomplete: 'username', autocapitalize: 'none', spellcheck: 'false' }), mk = tao('input', { type: 'password', id: 'qlMk', name: 'password', autocomplete: 'current-password', required: true }), nho = tao('input', { type: 'checkbox', id: 'qlNho' }), nut = tao('button', { class: 'ql-chinh', type: 'submit', text: 'Đăng nhập' });
  h.append(tao('form', { onsubmit: async e => {
    e.preventDefault(); if (nut.disabled) return; nut.disabled = true; ghi(loi, ''); ghi(nut, 'Đang mở'); try { const t = tk.value.trim(); if (t && t !== 'LK Facade Studio') { const q = await vaoTk(t, mk.value, nho.checked); if (!q) { ghi(loi, 'Tài khoản hoặc mật khẩu chưa đúng.'); mk.select(); return; } const x = new URLSearchParams(location.search).get('xem'); location.href = q.xem.length && !q.xem.some(d => d.id === x) ? './?xem=' + q.xem[0].id : location.href.split('#')[0]; if (location.hash) location.reload(); return; } const k = await layKhoa(), khoa = await mo(k, mk.value); if (!khoa) { ghi(loi, 'Mật khẩu chưa đúng.'); mk.select(); return; } ds = await danhSach(khoa); chia = { pub: k.pub, khoa }; await giu(khoa, k.pub, nho.checked); mk.value = ''; dau(true); h.close(); xong(); }
    catch (x) { console.warn(x); ghi(loi, 'Chưa mở được. Kiểm tra mạng rồi thử lại.'); } finally { nut.disabled = false; ghi(nut, 'Đăng nhập'); }
  } }, tao('h2', { text: 'Đăng nhập' }), tao('p', { class: 'ql-phu', text: 'Thiết kế công khai thì không cần đăng nhập.' }), tao('label', { for: 'qlTk', text: 'Tài khoản (chủ trang để trống)' }), tk, tao('label', { for: 'qlMk', text: 'Mật khẩu' }), mk, loi, tao('label', { class: 'ql-nho' }, nho, tao('span', { text: 'Luôn đăng nhập trên máy này' })), tao('div', { class: 'ql-nut' }, tao('button', { type: 'button', text: 'Đóng', onclick: () => h.close() }), nut))); tk.focus();
}

/** the management lives on LK's own page; it opens at this building and option */
function trang() { const id = document.documentElement.dataset.tk; location.href = ds.chung + '#/' + location.pathname.split('/').filter(Boolean).pop() + (id ? '/' + id : ''); }
/** a visitor account: which one, and sign out */
function khach(k) { const h = hopMoi('ql-vao', 'Tài khoản'); h.append(tao('form', { onsubmit: e => e.preventDefault() }, tao('h2', { text: k.ten }), tao('p', { class: 'ql-phu', text: 'Các thiết kế bạn được xem nằm ở góc trái trên.' }), tao('div', { class: 'ql-nut' }, tao('button', { type: 'button', text: 'Đăng xuất', onclick: async () => { await ra(); location.href = './'; } }), tao('button', { class: 'ql-chinh', type: 'button', text: 'Đóng', onclick: () => h.close() })))); }
/** the corner button. chiKhoi: only show whether somebody is signed in */
export async function quanLy(chiKhoi) {
  await kieu; const q = await dangGiu(); const kh = q ? null : await dangGiu('khach'); if (kh) { dau(true, kh.ten); if (!chiKhoi) khach(kh); return; } if (!q) { dau(false); if (!chiKhoi) dangNhap(() => {}); return; }
  try { const k = await layKhoa(); if (k.pub !== q.pub) throw new Error('doi khoa'); ds = ds || await danhSach(q.khoa); chia = { pub: k.pub, khoa: q.khoa }; dau(true); if (!chiKhoi) trang(); } catch (e) { if (e.message === 'doi khoa' || e.name === 'OperationError') { await ra(); ds = null; dau(false); if (!chiKhoi) dangNhap(() => {}); } else { console.warn(e); if (!chiKhoi) dangNhap(() => {}); } }
}
/** a private address was opened without being signed in */
export async function doiVao() { await kieu; dangNhap(() => location.reload()); }
