// The owner's scene list: order, names, delete, add. Kept on this device first; "for everybody" writes one small file into the page's repository with a key the owner makes on GitHub.
import { khoaLai } from './khoa.js?v=5f869c1861'; import { ghiKho, voiMa } from './gh.js?v=5f869c1861'; import { dich } from './ngu.js?v=5f869c1861';
const CHO = k => 'fs-' + k + '-canh-sua', doc = k => { try { return JSON.parse(localStorage.getItem(CHO(k))); } catch (e) { return null; } };
/** put the owner's list in place of the one in du_an.json. xa: the published list (or null) */
export function dat(DA, xa) {
  const cho = doc(DA.khoa), q = cho && cho.v > ((xa && xa.v) || 0) ? cho : xa; if (!q || !Array.isArray(q.canh)) return;
  const G = new Map(DA.canh_goc.map(c => [c.id, c])), ds = q.canh.map(c => c.s ? c : G.has(c.id) ? { ...G.get(c.id), ten: c.ten, dip: c.dip, chinh: undefined } : null).filter(Boolean); ds.push(...DA.canh_goc.filter(c => !q.biet.includes(c.id))); if (ds.some(c => c.goc)) DA.canh = ds;
}
export function taoSua({ DA, loi, chup, veCanh, hien, bao, dipNay, hinhNho, tao, chu, id }) {
  let mo = false; const goi = () => ({ v: Date.now(), biet: DA.canh_goc.map(c => c.id), canh: DA.canh.map(({ id, ten, dip, s, anh }) => s ? { id, ten, dip, s, anh } : { id, ten, dip }) }), luu = () => { const chuoi = JSON.stringify(goi()); try { localStorage.setItem(CHO(DA.khoa), chuoi); return true; } catch (e) { bao('Máy này hết chỗ lưu cảnh. Xóa bớt cảnh rồi thử lại.'); return false; } };
  const cung = c => !DA.dip || !DA.dip.length || c.dip === dipNay(), thay = ds => { DA.canh.splice(0, DA.canh.length, ...ds); luu(); veCanh(); hien(); }, chuyen = (a, b) => { const ds = DA.canh.slice(), [x] = ds.splice(a, 1); ds.splice(b, 0, x); thay(ds); }; let keo = -1;
  /** one tile while editing */
  function o(m, k, anh) {
    const V = DA.canh.map((c, i) => i).filter(i => cung(DA.canh[i])), j = V.indexOf(k), ten = tao('input', { value: m.ten, 'aria-label': 'Tên cảnh', maxlength: 40, spellcheck: 'false' }); ten.addEventListener('change', () => { const t = ten.value.trim(); if (!t) { ten.value = m.ten; return; } DA.canh[k] = { ...m, ten: t }; luu(); veCanh(); hien(); }); ten.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') ten.blur(); });
    const nut = (t, i, f, tat) => { const b = tao('button', { title: t, 'aria-label': t, class: 'nho', onclick: f }, hinhNho(i)); b.disabled = !!tat; return b; }, e = tao('div', { class: 'sua-o', draggable: 'true' }, tao('button', { class: 'xem', title: m.ten, onclick: () => { loi.canh(k); loi.chonVung('all'); } }, tao('img', { src: anh, alt: '', draggable: 'false' })), tao('div', { class: 'sua-nut' }, nut('Sang trái', 'truoc', () => chuyen(k, V[j - 1]), j < 1), nut('Sang phải', 'sau', () => chuyen(k, V[j + 1]), j > V.length - 2), nut(m.goc ? 'Cảnh gốc, không xóa được' : 'Xóa cảnh này', 'bo', () => { const cu = DA.canh.slice(); thay(cu.filter((_, i) => i !== k)); bao('Đã xóa ' + m.ten + '.', [['Lấy lại', () => thay(cu)]]); }, m.goc)), ten); e.dataset.k = e.firstChild.dataset.k = k; e.dataset.d = m.dip || '';
    e.addEventListener('dragstart', v => { if (v.target.tagName === 'INPUT') return; keo = k; e.classList.add('keo'); v.dataTransfer.effectAllowed = 'move'; }); e.addEventListener('dragend', () => { keo = -1; e.classList.remove('keo'); }); e.addEventListener('dragover', v => { if (keo >= 0) { v.preventDefault(); e.classList.toggle('toi', keo !== k); } }); e.addEventListener('dragleave', () => e.classList.remove('toi')); e.addEventListener('drop', v => { v.preventDefault(); e.classList.remove('toi'); if (keo >= 0 && keo !== k) chuyen(keo, k); }); return e;
  }
  async function them() { loi.xong(); loi.dut(); let n = 1; while (DA.canh.some(q => q.ten === dich('Cảnh mới') + ' ' + n)) n++; const ten = dich('Cảnh mới') + ' ' + n, m = { id: 'u' + Date.now().toString(36), ten, dip: DA.dip && DA.dip.length ? dipNay() : undefined, s: loi.maHoa(), anh: await chup() }; let k = DA.canh.length; DA.canh.forEach((c, i) => { if (cung(c)) k = i + 1; }); const ds = DA.canh.slice(); ds.splice(k, 0, m); thay(ds); const e = document.querySelector(`#canhDs [data-k="${k}"] input`); if (e) { e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); e.focus(); e.select(); } }

  // ---- for everybody
  async function dua() {
    bao('Đang đưa lên link', [], 0); try { const q = goi(), ten = 'canh-' + id, co = await voiMa(chu.ds.repo, () => ghiKho(chu.ds.repo, async doc => { const Q = JSON.parse(new TextDecoder().decode(await doc('kho/quyen.json'))); return new Map([['kho/' + ten + '.bin', await khoaLai(Q.tk[id].pub, new TextEncoder().encode(JSON.stringify(q)), ten)]]); }, 'Update scenes')); if (!co) { bao('Đã lưu trên máy này. Khách chưa thấy thay đổi.', [], 5000); return; } try { localStorage.setItem(CHO(DA.khoa), JSON.stringify(q)); } catch (e) { /* already online */ } bao('Đã đưa lên. Khoảng một phút nữa người xem thấy danh sách cảnh mới.', [], 9000); }
    catch (e) { console.warn(e); bao('Chưa đưa lên được. Kiểm tra mạng rồi thử lại.', [['Thử lại', dua]], 0); }
  }
  // ---- the row of buttons above the scenes
  function thanh() {
    const h = document.getElementById('suaCanh'); h.textContent = ''; h.hidden = false; const n = (t, f, c) => tao('button', { text: t, onclick: f, ...(c ? { class: c } : {}) }); if (!mo) { h.append(n('Sửa cảnh', () => bat(true))); return; }
    h.append(n('Thêm cảnh đang xem', them), n('Danh sách gốc', () => { const cu = DA.canh.slice(); thay(DA.canh_goc.slice()); bao('Đã về danh sách gốc.', [['Lấy lại', () => thay(cu)]]); }), n('Xong', () => { bat(false); const q = doc(DA.khoa); if (q) bao('Đã lưu trên máy này. Khách chưa thấy thay đổi.', [['Đưa lên cho người xem', dua], ['Để sau', null, true]], 0); }, 'dam-nut'));
  }
  const bat = on => { mo = on; document.getElementById('canhs').classList.toggle('sua', on); thanh(); veCanh(); hien(); }; thanh(); return { get mo() { return mo; }, o, tat() { mo = false; document.getElementById('canhs').classList.remove('sua'); const h = document.getElementById('suaCanh'); h.textContent = ''; h.hidden = true; veCanh(); hien(); } };
}
