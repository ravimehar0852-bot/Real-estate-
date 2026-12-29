import { getApp } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js';
import { getAuth, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js';
import * as F from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js';
const app = getApp(), db = F.getFirestore(app);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const fail = e => alert('Error: ' + e.message);
const name = el('input', { placeholder: 'Sales person ka naam', required: true }), uid = el('input', { placeholder: 'User UID (Authentication se)', required: true });
const form = el('form', {}, name, uid, el('button', { className: 'btn dark', textContent: 'Add member' }));
const list = el('div');
const backup = el('button', { className: 'btn', textContent: 'Data backup download' });
document.getElementById('app').append(el('div', { className: 'box' }, el('h2', { textContent: 'Sales team' }), form, list), el('div', { className: 'box' }, el('h2', { textContent: 'Backup' }), backup));
form.onsubmit = async e => { e.preventDefault(); try { await F.setDoc(F.doc(db, 'team', uid.value.trim()), { name: name.value.trim() }); form.reset(); } catch (err) { fail(err); } };
backup.onclick = async () => {
  try {
    const data = {};
    for (const c of ['properties', 'projects', 'enquiries', 'bookings', 'team']) data[c] = (await F.getDocs(F.collection(db, c))).docs.map(d => ({ id: d.id, ...d.data() }));
    el('a', { href: URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' })), download: 'fdr-backup-' + new Date().toLocaleDateString('en-CA') + '.json' }).click();
  } catch (err) { fail(err); }
};
let stop;
onAuthStateChanged(getAuth(app), user => {
  stop?.(); list.replaceChildren();
  if (user) stop = F.onSnapshot(F.collection(db, 'team'), snap => list.replaceChildren(...snap.docs.map(s => el('div', { className: 'item' }, s.data().name + ' ',
    el('button', { className: 'btn', textContent: 'Remove', onclick: () => confirm('Remove ' + s.data().name + '?') && F.deleteDoc(s.ref).catch(fail) })))), fail);
});
