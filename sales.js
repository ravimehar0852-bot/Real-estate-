import { firebaseConfig } from './firebase-config.js';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js';
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js';
import * as F from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js';
const app = initializeApp(firebaseConfig), auth = getAuth(app), db = F.getFirestore(app), $ = id => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const fail = e => alert('Error: ' + e.message);
let stop;
function show(snap) {
  const today = new Date().toLocaleDateString('en-CA');
  const leads = snap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
  const due = l => !['Booked', 'Lost'].includes(l.status) && l.followUp && l.followUp <= today;
  $('stats').textContent = `Total ${leads.length} · ⏰ Follow-up pending ${leads.filter(due).length}`;
  $('list').replaceChildren(...leads.map(l => {
    const save = (k, v) => F.updateDoc(F.doc(db, 'enquiries', l.id), { [k]: v }).catch(fail);
    const status = el('select', { ariaLabel: 'Status', onchange: () => save('status', status.value) }, ...['New', 'Contacted', 'Site Visit', 'Negotiation', 'Booked', 'Lost'].map(s => new Option(s, s)));
    status.value = l.status;
    const field = (k, type, label) => { const i = el('input', { type, placeholder: label, value: l[k] || '', onchange: () => save(k, i.value) }); return el('label', {}, label, i); };
    return el('div', { className: 'item' + (due(l) ? ' late' : '') }, `${l.name} · ${l.phone}\n${l.message}`, el('br'),
      el('a', { className: 'btn', href: 'tel:' + l.phone, textContent: 'Call' }), status,
      field('followUp', 'date', 'Follow-up date'), field('siteVisit', 'date', 'Site visit date'), field('note', 'text', 'Note'));
  }));
}
$('login').onsubmit = e => { e.preventDefault(); signInWithEmailAndPassword(auth, $('email').value, $('pass').value).catch(() => $('msg').textContent = 'Login failed. Email/password check karein.'); };
$('out').onclick = () => signOut(auth);
onAuthStateChanged(auth, u => {
  stop?.(); $('login').hidden = !!u; $('app').hidden = !u; $('list').replaceChildren(); $('stats').textContent = '';
  if (u) stop = F.onSnapshot(F.query(F.collection(db, 'enquiries'), F.where('assignedUid', '==', u.uid)), show, fail);
});
