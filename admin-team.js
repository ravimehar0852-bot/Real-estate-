import { getApp, initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js';
import { getAuth, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail, signOut, inMemoryPersistence, setPersistence } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js';
import * as F from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js';
const app = getApp(), db = F.getFirestore(app);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const fail = e => alert('Error: ' + e.message);
const name = el('input', { placeholder: 'Sales person ka naam', required: true });
const email = el('input', { type: 'email', placeholder: 'Email', required: true });
const pass = el('input', { placeholder: 'Password (kam se kam 6 akshar)', required: true, minLength: 6, autocomplete: 'off' });
const add = el('button', { className: 'btn dark', textContent: 'Sales person banayein' });
const form = el('form', {}, name, email, pass, add);
// alag session, taaki owner logout na ho
const maker = getAuth(initializeApp(app.options, 'maker'));
const list = el('div');
const backup = el('button', { className: 'btn', textContent: 'Data backup download' });
document.getElementById('app').append(el('div', { className: 'box' }, el('h2', { textContent: 'Sales team' }), form, list), el('div', { className: 'box' }, el('h2', { textContent: 'Backup' }), backup));
form.onsubmit = async e => {
  e.preventDefault(); add.disabled = true;
  const mail = email.value.trim();
  try {
    await setPersistence(maker, inMemoryPersistence);
    let cred;
    try { cred = await createUserWithEmailAndPassword(maker, mail, pass.value); }
    catch (err) { if (err.code !== 'auth/email-already-in-use') throw err; cred = await signInWithEmailAndPassword(maker, mail, pass.value); }
    await F.setDoc(F.doc(db, 'team', cred.user.uid), { name: name.value.trim(), email: mail });
    await signOut(maker);
    alert('Ban gaya. Login page: /sales.html'); form.reset();
  } catch (err) { fail(err); }
  add.disabled = false;
};
const due = el('p');
backup.before(due);
const check = () => { let last = 0; try { last = +localStorage.getItem('fdr-backup') || 0; } catch {} due.textContent = Date.now() - last > 7 * 864e5 ? '⚠️ 7 din se backup nahi liya. Abhi download karein.' : 'Backup theek hai.'; };
check();
backup.onclick = async () => {
  try {
    const data = {};
    for (const c of ['properties', 'projects', 'enquiries', 'bookings', 'team']) data[c] = (await F.getDocs(F.collection(db, c))).docs.map(d => ({ id: d.id, ...d.data() }));
    el('a', { href: URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' })), download: 'fdr-backup-' + new Date().toLocaleDateString('en-CA') + '.json' }).click();
    try { localStorage.setItem('fdr-backup', Date.now()); } catch {}
    check();
  } catch (err) { fail(err); }
};
let stop;
onAuthStateChanged(getAuth(app), user => {
  stop?.(); list.replaceChildren();
  if (user) stop = F.onSnapshot(F.collection(db, 'team'), snap => list.replaceChildren(...snap.docs.map(s => el('div', { className: 'item' }, s.data().name + ' · ' + (s.data().email || '') + ' ',
    el('button', { className: 'btn', textContent: 'Password reset email', onclick: () => sendPasswordResetEmail(getAuth(app), s.data().email).then(() => alert('Email bhej diya')).catch(fail) }),
    el('button', { className: 'btn', textContent: 'Remove', onclick: () => confirm('Remove ' + s.data().name + '?') && F.deleteDoc(s.ref).catch(fail) })))), fail);
});
