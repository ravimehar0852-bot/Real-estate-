import { getApp } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js';
import { getAuth, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js';
import * as F from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js';
const app = getApp(), db = F.getFirestore(app);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const rs = n => '₹' + Number(n || 0).toLocaleString('en-IN');
const fields = { customer: 'Customer name', phone: 'Phone', project: 'Project', plot: 'Plot number', total: 'Total amount (₹)', date: 'Booking date', salesPerson: 'Sales person' };
const form = el('form');
for (const [k, label] of Object.entries(fields)) form.append(el('input', { name: k, placeholder: label, ariaLabel: label, type: k === 'total' ? 'number' : k === 'date' ? 'date' : 'text', required: ['customer', 'project', 'total', 'date'].includes(k) }));
form.append(el('button', { className: 'btn dark', textContent: 'Save booking' }), el('button', { className: 'btn', type: 'reset', textContent: 'Clear' }));
const stats = el('p'), list = el('div'), csv = el('button', { className: 'btn', textContent: 'Export bookings (Excel)' });
document.getElementById('app').append(el('div', { className: 'box' }, el('h2', { textContent: 'Bookings & payments' }), form, stats, csv, list));
let edit = null, rows = [], stop;
const fail = e => alert('Error: ' + e.message);
const paid = b => (b.payments || []).reduce((s, p) => s + p.amount, 0);
form.onreset = () => edit = null;
form.onsubmit = async e => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  try { if (edit) await F.updateDoc(F.doc(db, 'bookings', edit), data); else await F.addDoc(F.collection(db, 'bookings'), { ...data, payments: [] }); form.reset(); } catch (err) { fail(err); }
};
function item(b) {
  const amount = el('input', { type: 'number', min: 1, placeholder: 'Payment amount (₹)' });
  const mode = el('select', {}, ...['Cash', 'UPI', 'Cheque', 'Bank transfer'].map(m => new Option(m, m)));
  const add = () => { const n = +amount.value; if (!(n > 0)) return alert('Amount daalein');
    F.updateDoc(F.doc(db, 'bookings', b.id), { payments: F.arrayUnion({ amount: n, mode: mode.value, at: new Date().toISOString() }) }).catch(fail); };
  return el('div', { className: 'item' }, `${b.customer} · ${b.phone}\n${b.project} · Plot ${b.plot || '-'} · ${b.date}\nTotal ${rs(b.total)} · Paid ${rs(paid(b))} · Baaki ${rs(b.total - paid(b))}\n` +
    (b.payments || []).map(p => `${new Date(p.at).toLocaleDateString('en-IN')} · ${rs(p.amount)} · ${p.mode}`).join('\n'), el('br'), amount, mode,
    el('button', { className: 'btn', textContent: 'Add payment', onclick: add }),
    el('button', { className: 'btn', textContent: 'Edit', onclick: () => { form.reset(); for (const k in fields) form.elements[k].value = b[k] || ''; edit = b.id; form.scrollIntoView(); } }),
    el('button', { className: 'btn', textContent: 'Delete', onclick: () => confirm('Delete booking of ' + b.customer + '?') && F.deleteDoc(F.doc(db, 'bookings', b.id)).catch(fail) }));
}
csv.onclick = () => {
  const q = v => { v = String(v ?? ''); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
  const data = [[...Object.values(fields), 'Paid', 'Balance'], ...rows.map(b => [...Object.keys(fields).map(k => b[k]), paid(b), b.total - paid(b)])];
  const url = URL.createObjectURL(new Blob(['\ufeff' + data.map(r => r.map(q).join(',')).join('\n')], { type: 'text/csv' }));
  el('a', { href: url, download: 'fdr-bookings.csv' }).click();
};
onAuthStateChanged(getAuth(app), user => {
  stop?.(); rows = []; list.replaceChildren(); stats.textContent = '';
  if (user) stop = F.onSnapshot(F.query(F.collection(db, 'bookings'), F.orderBy('date', 'desc')), snap => {
    rows = snap.docs.map(d => ({ ...d.data(), id: d.id }));
    const month = new Date().toLocaleDateString('en-CA').slice(0, 7);
    stats.textContent = `Bookings ${rows.length} · Is mahine ${rows.filter(b => b.date.startsWith(month)).length} · Collection ${rs(rows.reduce((s, b) => s + paid(b), 0))} · Baaki ${rs(rows.reduce((s, b) => s + b.total - paid(b), 0))}`;
    list.replaceChildren(...rows.map(item));
  }, fail);
});
