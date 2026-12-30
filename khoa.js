// The owner's lock. The site has no server, so nothing here "asks" whether somebody may look: private files are stored encrypted and only the password opens them.
// kho/khoa.json: public key + private key locked with the password (PBKDF2, AES-GCM). kho/*.bin: point (65) | iv (12) | AES-GCM text, key by ECDH P-256 + HKDF, the file name is part of the key.
const C = crypto.subtle, ma = t => new TextEncoder().encode(t), b64 = b => { let s = ''; for (const x of new Uint8Array(b)) s += String.fromCharCode(x); return btoa(s); }, tu64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), EC = { name: 'ECDH', namedCurve: 'P-256' };
export const LAP = 1000000, NGAN = 12;
const khoaMk = async (mk, muoi, lap, dung) => C.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: muoi, iterations: lap }, await C.importKey('raw', ma(mk.normalize('NFC')), 'PBKDF2', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, [dung]);
const goi = async (p8, pub, mk) => { const muoi = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)); return { v: 1, lap: LAP, muoi: b64(muoi), iv: b64(iv), goi: b64(await C.encrypt({ name: 'AES-GCM', iv }, await khoaMk(mk, muoi, LAP, 'encrypt'), p8)), pub }; };
const moGoi = async (k, mk) => C.decrypt({ name: 'AES-GCM', iv: tu64(k.iv) }, await khoaMk(mk, tu64(k.muoi), k.lap, 'decrypt'), tu64(k.goi));
/** a password always comes with a new pair of keys, so an old password (its file stays in the site's history) opens nothing that is written later */
export async function tao(mk) { const q = await C.generateKey(EC, true, ['deriveBits']); return goi(await C.exportKey('pkcs8', q.privateKey), b64(await C.exportKey('raw', q.publicKey)), mk); }
/** null = wrong password */
export async function mo(k, mk) { let p8; try { p8 = await moGoi(k, mk); } catch (e) { return null; } return C.importKey('pkcs8', p8, EC, false, ['deriveBits']); }
export async function giai(khoa, buf, ten) {
  const u = new Uint8Array(buf), diem = u.slice(0, 65), bi = await C.deriveBits({ name: 'ECDH', public: await C.importKey('raw', diem, EC, false, []) }, khoa, 256);
  const k = await C.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: diem, info: ma('fs-kho:' + ten) }, await C.importKey('raw', bi, 'HKDF', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['decrypt']); return C.decrypt({ name: 'AES-GCM', iv: u.slice(65, 77) }, k, u.slice(77));
}

// ---- being signed in: the opened key stays in this browser (it cannot be read out), never the password
const PHIEN = 'fs-phien', kho = (che, f) => new Promise((ok, sai) => { const r = indexedDB.open('fs-khoa', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); r.onerror = () => sai(r.error); r.onsuccess = () => { const d = r.result, t = d.transaction('k', che), q = f(t.objectStore('k')); t.oncomplete = () => { d.close(); ok(q.result); }; t.onerror = () => { d.close(); sai(t.error); }; }; });
const phien = v => { try { if (v === undefined) return sessionStorage.getItem(PHIEN) === '1'; v ? sessionStorage.setItem(PHIEN, '1') : sessionStorage.removeItem(PHIEN); } catch (e) { /* private window */ } return false; };
export async function giu(khoa, pub, nho) { phien(true); try { await kho('readwrite', s => s.put({ khoa, pub, nho }, 'chu')); if (nho && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) { /* only this visit */ } }
export async function dangGiu() { try { const q = await kho('readonly', s => s.get('chu')); if (!q) return null; if (!q.nho && !phien()) { await ra(); return null; } return q; } catch (e) { return null; } }
export async function ra() { phien(false); try { await kho('readwrite', s => s.delete('chu')); } catch (e) { /* nothing kept */ } }

export async function layKhoa() { const r = await fetch('kho/khoa.json', { cache: 'no-cache' }); if (!r.ok) throw new Error('khoa ' + r.status); return r.json(); }
export async function lay(khoa, ten) { const r = await fetch('kho/' + ten + '.bin', { cache: 'no-cache' }); if (!r.ok) throw new Error(ten + ' ' + r.status); return giai(khoa, await r.arrayBuffer(), ten); }
export const danhSach = async khoa => JSON.parse(new TextDecoder().decode(await lay(khoa, 'ds')));
/** a building that is not public: gives its files by the names the page uses. null = not signed in */
export async function napRieng(id) {
  const q = await dangGiu(); if (!q) return null; const m = (await danhSach(q.khoa)).goi[id]; if (!m) return null;
  return async t => { const n = m[t]; if (!n) throw new Error('khong co ' + t); return new Response(await lay(q.khoa, n), { status: 200 }); };
}
