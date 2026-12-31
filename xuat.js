// The window before a PDF is made: which scenes go in, one page each.
import { ghi } from './ngu.js?v=4c55e64ec2';
/** nhom: [{ ten, canh: [{ ten, anh (address, or a promise of one), nay (on the screen now) }] }]; lam(chosen scenes, tien(done, all), dung()) makes the file. tao: element maker of the page */
export function moXuat({ nhom, tao, lam }) {
  const chon = new Set(), tatCa = nhom.flatMap(n => n.canh); let dang = false, bo = false; tatCa.filter(c => c.nay).slice(0, 1).forEach(c => chon.add(c));
  const nut = tao('button', { class: 'xuat-lam', type: 'button', onclick: xuat }, tao('span'), tao('i')), dong = tao('button', { type: 'button', class: 'xuat-dong', text: 'Đóng', onclick: () => { if (dang) { bo = true; ghi(dong, 'Đang dừng'); } else h.close(); } }), loi = tao('p', { class: 'xuat-loi', role: 'alert' }), hang = [];
  const than = tao('div', { class: 'xuat-than' }, ...nhom.map(n => {
    const o = n.canh.map(c => { const i = tao('img', { alt: '', draggable: 'false' }), b = tao('button', { type: 'button', 'aria-pressed': 'false', onclick: () => { chon.has(c) ? chon.delete(c) : chon.add(c); ve(); } }, i, tao('i'), tao('span', { text: c.ten })); Promise.resolve(c.anh).then(u => { i.src = u; }, () => {}); hang.push([b, c]); return b; });
    const het = tao('button', { type: 'button', class: 'xuat-het', onclick: () => { const du = n.canh.every(c => chon.has(c)); n.canh.forEach(c => du ? chon.delete(c) : chon.add(c)); ve(); } }); hang.push([het, n]);
    return tao('section', {}, tao('header', {}, tao('h3', { text: n.ten }), ...(n.canh.length > 1 ? [het] : [])), tao('div', {}, ...o));
  }));
  const h = tao('dialog', { class: 'xuat', 'aria-label': 'Xuất PDF' }); h.append(tao('header', {}, tao('h2', { text: 'Xuất PDF' }), tao('p', { text: 'Chọn cảnh muốn xuất, mỗi cảnh một trang.' })), than, tao('footer', {}, loi, dong, nut));
  function ve() { for (const [b, c] of hang) if (c.canh) ghi(b, c.canh.every(x => chon.has(x)) ? 'Bỏ chọn' : 'Chọn hết'); else b.setAttribute('aria-pressed', String(chon.has(c))); if (!dang) { nut.disabled = !chon.size; ghi(nut.firstChild, chon.size ? 'Xuất ' + chon.size + ' trang' : 'Chưa chọn cảnh'); } }
  async function xuat() {
    if (dang || !chon.size) return; dang = true; bo = false; than.toggleAttribute('inert', true); h.classList.add('dang'); ghi(loi, ''); ghi(dong, 'Dừng'); const n = chon.size, tien = k => { ghi(nut.firstChild, 'Đang tạo trang ' + Math.min(n, Math.floor(k) + 1) + '/' + n); nut.lastChild.style.transform = `scaleX(${k / n})`; }; tien(0);
    try { await lam(tatCa.filter(c => chon.has(c)), tien, () => bo); dang = false; if (h.open) h.close(); } catch (e) { if (e.name !== 'AbortError') { console.error(e); ghi(loi, 'Chưa tạo được PDF. Bấm lại để thử lần nữa.'); } }
    finally { dang = false; than.toggleAttribute('inert', false); h.classList.remove('dang'); nut.lastChild.style.transform = 'scaleX(0)'; ghi(dong, 'Đóng'); ve(); }
  }
  h.addEventListener('cancel', e => { if (dang) { e.preventDefault(); bo = true; } }); h.addEventListener('close', () => h.remove()); h.addEventListener('pointerdown', e => { if (e.target === h && !dang) h.close(); }); for (const n of ['keydown', 'keyup']) h.addEventListener(n, e => e.stopPropagation());
  document.body.append(h); ve(); h.showModal(); const c = h.querySelector('.xuat-than [aria-pressed=true]') || nut; c.focus({ preventScroll: true }); c.scrollIntoView({ block: 'nearest' }); return h;
}
