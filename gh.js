// Writing into the page's own repository, only from the owner's browser and with a key the owner makes on GitHub. All files of one change go up as one commit, so visitors never see half of it.
import { cat, b64 } from './khoa.js'; import { ghi, thuoc, THUOC } from './ngu.js';
export const tao = (t, a = {}, ...c) => { const e = document.createElement(t); for (const k in a) if (a[k] !== undefined && a[k] !== false) k === 'text' ? ghi(e, a[k]) : THUOC.includes(k) ? thuoc(e, k, a[k]) : k.startsWith('on') ? e.addEventListener(k.slice(2), a[k]) : e.setAttribute(k, a[k] === true ? '' : a[k]); e.append(...c.filter(Boolean)); return e; };
// one key per repository; 'gh' is where the first version kept it
const maCua = async repo => await cat('gh:' + repo) || await cat('gh'), boMa = async repo => { await cat('gh:' + repo, null); await cat('gh', null); };
const goi = (repo, khoa) => async (p, m = 'GET', b, tho) => { const r = await fetch('https://api.github.com/repos/' + repo + p, { method: m, cache: 'no-store', headers: { ...(khoa ? { Authorization: 'Bearer ' + khoa } : {}), Accept: 'application/vnd.github.' + (tho ? 'raw+json' : 'v3+json') }, body: b && JSON.stringify(b) }); if (!r.ok) throw Object.assign(new Error('github ' + r.status), { ma: r.status }); return tho ? r.arrayBuffer() : r.json(); };
const docTai = (g, dau) => async t => { try { return await g('/contents/' + t + '?ref=' + dau, 'GET', undefined, true); } catch (e) { if (e.ma === 404) return null; throw e; } };
/** the newest files, also when the page itself still shows the state of a minute ago */
export async function docMoi(repo) { const g = goi(repo, await maCua(repo).catch(() => null)); return docTai(g, (await g('/git/ref/heads/main')).object.sha); }
/** sua(doc) gives Map(path -> bytes, text, or null to delete); it runs again when somebody else wrote in between */
export async function ghiKho(repo, sua, loi_nhan, tien = () => {}) {
  const g = goi(repo, await maCua(repo)); for (let lan = 0; ; lan++) {
    const dau = (await g('/git/ref/heads/main')).object.sha, cay = (await g('/git/commits/' + dau)).tree.sha, tep = [...await sua(docTai(g, dau))], ra = []; let k = 0, n = 0; if (!tep.length) return;
    await Promise.all([0, 1, 2, 3].map(async () => { while (k < tep.length) { const [path, d] = tep[k++]; ra.push({ path, mode: '100644', type: 'blob', sha: d === null ? null : (await g('/git/blobs', 'POST', { content: b64(typeof d === 'string' ? new TextEncoder().encode(d) : d), encoding: 'base64' })).sha }); tien(++n / tep.length); } }));
    const c = await g('/git/commits', 'POST', { message: loi_nhan, parents: [dau], tree: (await g('/git/trees', 'POST', { base_tree: cay, tree: ra })).sha }); try { await g('/git/refs/heads/main', 'PATCH', { sha: c.sha }); return; } catch (e) { if (![409, 422].includes(e.ma) || lan > 2) throw e; }
  }
}
function hoiMa(repo, nhac) {
  return new Promise(ok => {
    const [chu, ten] = repo.split('/'), i = tao('input', { type: 'password', id: 'qlGh', autocomplete: 'off', required: true }), l = tao('p', { class: 'ql-loi', role: 'alert', text: nhac || '' }), url = 'https://github.com/settings/personal-access-tokens/new?name=' + encodeURIComponent('Facade Studio ' + ten) + '&expires_in=365&contents=write&target_name=' + chu, h = tao('dialog', { class: 'ql ql-vao ql-ma', 'aria-label': 'Mã GitHub' }); let xong = false; h.addEventListener('close', () => { h.remove(); ok(xong); }); for (const n of ['keydown', 'keyup']) h.addEventListener(n, e => e.stopPropagation());
    h.append(tao('form', { onsubmit: async e => { e.preventDefault(); const v = i.value.trim(); if (!/^(github_pat_|ghp_)\w{20,}$/.test(v)) { ghi(l, 'Mã bắt đầu bằng github_pat_. Chép lại cả dòng.'); return; } await cat('gh:' + repo, v); i.value = ''; xong = true; h.close(); } }, tao('h2', { text: 'Cho phép trang này ghi thay đổi' }), tao('p', { class: 'ql-phu', text: 'Chỉ làm một lần trên mỗi máy. Mã này cho phép trang ghi thay đổi của bạn vào kho của trang.' }),
      tao('ol', {}, tao('li', {}, tao('a', { href: url, target: '_blank', rel: 'noopener', text: 'Mở trang tạo mã trên GitHub' })), tao('li', { text: 'Mục Repository access: chọn Only select repositories, rồi chọn ' + ten }), tao('li', { text: 'Mục Permissions: Contents để Read and write' }), tao('li', { text: 'Bấm Generate token, chép mã và dán vào đây' })), tao('label', { for: 'qlGh', text: 'Mã GitHub' }), i, l, tao('div', { class: 'ql-nut' }, tao('button', { type: 'button', text: 'Để sau', onclick: () => h.close() }), tao('button', { class: 'ql-chinh', type: 'submit', text: 'Lưu và đưa lên' })))); document.body.append(h); h.showModal(); i.focus();
  });
}
/** runs viec() with a key that works; false = the owner closed the question */
export async function voiMa(repo, viec) { let nhac = ''; for (;;) { if (!await maCua(repo) && !await hoiMa(repo, nhac)) return false; try { await viec(); return true; } catch (e) { if (![401, 403, 404].includes(e.ma)) throw e; await boMa(repo); nhac = 'Mã này không dùng được hoặc đã hết hạn. Tạo mã mới rồi dán lại.'; } } }
