// The owner's lock. The site has no server, so nothing here "asks" whether somebody may look: private files are stored encrypted and only the password opens them.
// kho/khoa.json: the owner's public key + private key locked with the password (PBKDF2, AES-GCM). kho/*.bin: point (65) | iv (12) | AES-GCM text, key by ECDH P-256 + HKDF, the file name is part of the key.
// Every design has its own pair of keys. kho/quyen.json: public keys of all designs; the private key stands there only while the design is public. kho/k-ID.bin: that private key for the owner. kho/ID/*.bin, kho/canh-ID.bin: the design itself.
// kho/nguoi/H.json: one visitor account (H = hash of its name): the private keys of the designs it may see, locked with its password. kho/qt.bin: the list of accounts, for the owner.
const C = crypto.subtle, ma = t => new TextEncoder().encode(t), doc = b => JSON.parse(new TextDecoder().decode(b)), tu64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), EC = { name: 'ECDH', namedCurve: 'P-256' };
export const LAP = 1000000, NGAN = 12, b64 = b => { const u = new Uint8Array(b); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
const khoaMk = async (mk, muoi, lap, dung) => C.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: muoi, iterations: lap }, await C.importKey('raw', ma(mk.normalize('NFC')), 'PBKDF2', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, [dung]);
const goi = async (p8, pub, mk) => { const muoi = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)); return { v: 1, lap: LAP, muoi: b64(muoi), iv: b64(iv), goi: b64(await C.encrypt({ name: 'AES-GCM', iv }, await khoaMk(mk, muoi, LAP, 'encrypt'), p8)), pub }; };
const moGoi = async (k, mk) => C.decrypt({ name: 'AES-GCM', iv: tu64(k.iv) }, await khoaMk(mk, tu64(k.muoi), k.lap, 'decrypt'), tu64(k.goi));
/** a password always comes with a new pair of keys, so an old password (its file stays in the site's history) opens nothing that is written later */
export async function tao(mk) { const q = await C.generateKey(EC, true, ['deriveBits']); return goi(await C.exportKey('pkcs8', q.privateKey), b64(await C.exportKey('raw', q.publicKey)), mk); }
export const nhapP8 = p8 => C.importKey('pkcs8', p8, EC, false, ['deriveBits']);
/** a new pair for one design */ export async function capMoi() { const q = await C.generateKey(EC, true, ['deriveBits']); return { p8: await C.exportKey('pkcs8', q.privateKey), pub: b64(await C.exportKey('raw', q.publicKey)) }; }
/** null = wrong password */
export async function mo(k, mk) { let p8; try { p8 = await moGoi(k, mk); } catch (e) { return null; } return nhapP8(p8); }
export async function giai(khoa, buf, ten) {
  const u = new Uint8Array(buf), diem = u.slice(0, 65), bi = await C.deriveBits({ name: 'ECDH', public: await C.importKey('raw', diem, EC, false, []) }, khoa, 256);
  const k = await C.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: diem, info: ma('fs-kho:' + ten) }, await C.importKey('raw', bi, 'HKDF', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['decrypt']); return C.decrypt({ name: 'AES-GCM', iv: u.slice(65, 77) }, k, u.slice(77));
}

/** the same lock from the page's side: needs the public key only */
export async function khoaLai(pub, buf, ten) {
  const q = await C.generateKey(EC, true, ['deriveBits']), diem = new Uint8Array(await C.exportKey('raw', q.publicKey)), iv = crypto.getRandomValues(new Uint8Array(12)), bi = await C.deriveBits({ name: 'ECDH', public: await C.importKey('raw', tu64(pub), EC, false, []) }, q.privateKey, 256), k = await C.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: diem, info: ma('fs-kho:' + ten) }, await C.importKey('raw', bi, 'HKDF', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
  return new Blob([diem, iv, await C.encrypt({ name: 'AES-GCM', iv }, k, buf)]).arrayBuffer();
}

// ---- visitor accounts: a name and a generated password (about 79 bits, so guessing against the public file is hopeless)
const CHU = 'abcdefghjkmnpqrstuvwxyz23456789', gonTen = t => t.normalize('NFC').trim().toLowerCase().replace(/\s+/g, ' ');
export const soTk = async ten => [...new Uint8Array(await C.digest('SHA-256', ma('fs-tk:' + gonTen(ten))))].slice(0, 10).map(x => x.toString(16).padStart(2, '0')).join('');
const matMa = () => { let s = ''; while (s.length < 16) for (const x of crypto.getRandomValues(new Uint8Array(32))) if (x < 248 && s.length < 16) s += CHU[x % 31]; return s.match(/.{4}/g).join('-'); };
const thoTk = async (mk, muoi, lap) => C.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: muoi, iterations: lap }, await C.importKey('raw', ma(mk.trim().toLowerCase()), 'PBKDF2', false, ['deriveBits']), 256), nhapAes = (tho, dung) => C.importKey('raw', tho, 'AES-GCM', false, dung);
/** new password for an account: mk is shown once and kept nowhere; khoa lets the owner change later what the account may see */
export async function capMk() { const mk = matMa(), muoi = crypto.getRandomValues(new Uint8Array(16)); return { mk, muoi: b64(muoi), khoa: b64(await thoTk(mk, muoi, LAP)) }; }
export async function goiTk(n, xem) { const iv = crypto.getRandomValues(new Uint8Array(12)); return JSON.stringify({ v: 1, lap: LAP, muoi: n.muoi, iv: b64(iv), goi: b64(await C.encrypt({ name: 'AES-GCM', iv, additionalData: ma(n.h) }, await nhapAes(tu64(n.khoa), ['encrypt']), ma(JSON.stringify({ ten: n.ten, xem })))) }); }
const tepTk = async h => { const r = await fetch('kho/nguoi/' + h + '.json', { cache: 'no-cache' }); if (r.status === 404) return null; if (!r.ok) throw new Error('nguoi ' + r.status); return r.json(); }, moTk = async (f, khoa, h) => doc(await C.decrypt({ name: 'AES-GCM', iv: tu64(f.iv), additionalData: ma(h) }, khoa, tu64(f.goi)));
/** null = unknown name or wrong password */
export async function vaoTk(ten, mk, nho) { const h = await soTk(ten), f = await tepTk(h); if (!f) return null; const khoa = await nhapAes(await thoTk(mk, tu64(f.muoi), f.lap), ['decrypt']); let q; try { q = await moTk(f, khoa, h); } catch (e) { return null; } await kho('readwrite', s => s.clear()); await cat('khach', { h, khoa, ten: q.ten, nho }); phien(true); return q; }

// A link made for one account carries its opened key behind the #, which browsers never send to the server. Whoever has the link has the rights of that account, until the owner gives a new password or deletes it.
const THE = /^#v=([0-9a-f]{20})\.([\w-]{43})$/;
export const theTk = n => '#v=' + n.h + '.' + n.khoa.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
/** signs in with such a link, for this visit, and takes the key out of the address. false = the link is no longer valid, null = no such link */
async function vaoLink(chu) {
  if (!location.hash.startsWith('#v=')) return null; const m = THE.exec(location.hash), bo = () => history.replaceState(history.state, '', location.pathname + location.search); if (chu) { bo(); return null; } if (!m) { bo(); return false; }
  const h = m[1], f = await tepTk(h); let q = null; if (f) try { const khoa = await nhapAes(tu64(m[2].replace(/-/g, '+').replace(/_/g, '/') + '='), ['decrypt']); q = await moTk(f, khoa, h); await cat('khach', { h, khoa, ten: q.ten, nho: false }); phien(true); } catch (e) { if (e.name !== 'OperationError') throw e; } bo(); return !!q;
}

// ---- being signed in: the opened key stays in this browser (it cannot be read out), never the password
const PHIEN = 'fs-phien', kho = (che, f) => new Promise((ok, sai) => { const r = indexedDB.open('fs-khoa', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); r.onerror = () => sai(r.error); r.onsuccess = () => { const d = r.result, t = d.transaction('k', che), q = f(t.objectStore('k')); t.oncomplete = () => { d.close(); ok(q.result); }; t.onerror = () => { d.close(); sai(t.error); }; }; });
const phien = v => { try { if (v === undefined) return sessionStorage.getItem(PHIEN) === '1'; v ? sessionStorage.setItem(PHIEN, '1') : sessionStorage.removeItem(PHIEN); } catch (e) { /* private window */ } return false; };
export async function giu(khoa, pub, nho) { phien(true); try { await kho('readwrite', s => { s.delete('khach'); return s.put({ khoa, pub, nho }, 'chu'); }); if (nho && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) { /* only this visit */ } }
export async function dangGiu(ai = 'chu') { try { const q = await kho('readonly', s => s.get(ai)); if (!q) return null; if (!q.nho && !phien()) { await ra(); return null; } return q; } catch (e) { return null; } }
/** a value kept beside the key: cat(name) reads, cat(name, value) keeps, cat(name, null) forgets */
export const cat = (k, v) => kho(v === undefined ? 'readonly' : 'readwrite', s => v === undefined ? s.get(k) : v === null ? s.delete(k) : s.put(v, k));
export async function ra() { phien(false); try { await kho('readwrite', s => s.clear()); } catch (e) { /* nothing kept */ } }

export async function layKhoa() { const r = await fetch('kho/khoa.json', { cache: 'no-cache' }); if (!r.ok) throw new Error('khoa ' + r.status); return r.json(); }
/** goc: folder of another building's page, for the front page */
export async function lay(khoa, ten, goc = '') { const r = await fetch(goc + 'kho/' + ten + '.bin', { cache: 'no-cache' }); if (!r.ok) throw new Error(ten + ' ' + r.status); return giai(khoa, await r.arrayBuffer(), ten); }
export const danhSach = async (khoa, goc) => doc(await lay(khoa, 'ds', goc)), docJson = doc;
export async function layQuyen(goc = '') { const r = await fetch(goc + 'kho/quyen.json', { cache: 'no-cache' }); if (!r.ok) throw new Error('quyen ' + r.status); return r.json(); }
/** which design to show, and the way to its files. xin: the id asked for in the address. id missing in the answer = the visitor has to sign in */
export async function vaoCua(xin) {
  const Q = (await layQuyen()).tk, xem = Object.entries(Q).filter(([, t]) => t.khoa).map(([id, t]) => ({ id, ten: t.ten, nhom: t.nhom, con: t.con, khoa: t.khoa, chi: !!t.chi })), ra_ = {}; let id = xin, p8 = null; const chu = await dangGiu(), link = await vaoLink(chu), k = chu ? null : await dangGiu('khach');
  if (chu) { id = id || (xem[0] || {}).id || Object.keys(Q)[0]; if (Q[id]) try { p8 = await lay(chu.khoa, 'k-' + id); ra_.chu = true; } catch (e) { if (e.name !== 'OperationError') throw e; await ra(); } }
  if (k) { const f = await tepTk(k.h); let q = null; if (f) try { q = await moTk(f, k.khoa, k.h); } catch (e) { /* the password was changed */ } if (!q) await ra(); else { ra_.khach = q.ten; for (const t of q.xem) { const c = xem.find(x => x.id === t.id); if (c) c.chi = c.chi && !!t.chi; else if (Q[t.id]) xem.push(t); } } }
  const thu = Object.keys(Q), dau = (xem[0] || {}).id; xem.sort((a, b) => thu.indexOf(a.id) - thu.indexOf(b.id)); id = id || dau; const t = xem.find(x => x.id === id); if (!p8 && t) p8 = tu64(t.khoa); ra_.xem = xem.map(({ id, ten, nhom, con }) => ({ id, ten, nhom, con })); if (link === false) ra_.hetLink = true; if (!p8) return ra_;
  const khoa = await nhapP8(p8), m = doc(await lay(khoa, id + '/ds')); return { ...ra_, id, cong: !!Q[id].khoa, chiXem: !ra_.chu && !!(t && t.chi), nap: async t => { if (t === 'canh.json') return new Response(await lay(khoa, 'canh-' + id)); if (!m[t]) throw new Error('khong co ' + t); return new Response(await lay(khoa, id + '/' + m[t]), { status: 200 }); } };
}
