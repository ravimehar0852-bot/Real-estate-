import { getApp } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js';
import { getAuth, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js';
import * as F from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js';
const app = getApp(), db = F.getFirestore(app);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const day = d => d.toLocaleDateString('en-CA');
const period = el('select', { ariaLabel: 'Report period' }, new Option('Aaj (Daily)', '1'), new Option('Pichhle 7 din (Weekly)', '7'), new Option('Pichhle 30 din (Monthly)', '30'));
const show = el('button', { className: 'btn dark', textContent: 'Report dekhein' });
const csv = el('button', { className: 'btn', textContent: 'Report download (Excel)', hidden: true });
const out = el('div', { style: 'white-space:pre-line' });
document.getElementById('app').children[0].after(el('div', { className: 'box' }, el('h2', { textContent: 'Reports' }), period, show, csv, out));
let rows = [];
period.onchange = () => { csv.hidden = true; out.textContent = ''; };
show.onclick = async () => {
  show.disabled = true;
  try {
    const [e, b] = await Promise.all(['enquiries', 'bookings'].map(async n => (await F.getDocs(F.collection(db, n))).docs.map(d => d.data())));
    const start = new Date(); start.setDate(start.getDate() - (period.value - 1));
    const from = day(start), to = day(new Date());
    const inside = d => d && d >= from && d <= to;
    const leads = e.filter(l => l.createdAt && inside(day(l.createdAt.toDate())));
    const booked = b.filter(x => inside(x.date));
    const money = b.flatMap(x => x.payments || []).filter(p => inside(day(new Date(p.at)))).reduce((s, p) => s + p.amount, 0);
    const count = key => Object.entries(leads.reduce((m, l) => ({ ...m, [l[key] || '-']: (m[l[key] || '-'] || 0) + 1 }), {}));
    const converted = leads.filter(l => l.status === 'Booked').length;
    rows = [['From', from], ['To', to], ['New leads', leads.length], ['Site visits', e.filter(l => inside(l.siteVisit)).length],
      ['Bookings', booked.length], ['Booking value (₹)', booked.reduce((s, x) => s + Number(x.total || 0), 0)], ['Payment collection (₹)', money],
      ['Lead conversion (%)', leads.length ? Math.round(converted * 100 / leads.length) : 0],
      ...count('source').map(([k, v]) => ['Source: ' + k, v]), ...count('status').map(([k, v]) => ['Status: ' + k, v]), ...count('assignedTo').map(([k, v]) => ['Sales: ' + k, v])];
    out.textContent = rows.map(([k, v]) => k + ': ' + (typeof v === 'number' ? v.toLocaleString('en-IN') : v)).join('\n');
    csv.hidden = false;
  } catch (err) { alert('Error: ' + err.message); }
  show.disabled = false;
};
csv.onclick = () => {
  const q = v => { v = String(v ?? ''); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
  const url = URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.map(q).join(',')).join('\n')], { type: 'text/csv' }));
  el('a', { href: url, download: 'fdr-report.csv' }).click();
};
onAuthStateChanged(getAuth(app), () => { rows = []; out.textContent = ''; csv.hidden = true; });
