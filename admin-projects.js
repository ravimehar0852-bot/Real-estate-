import { getApp } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js';
import { getAuth, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js';
import * as F from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js';
const app = getApp(), db = F.getFirestore(app);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const fields = { name: 'Project name', location: 'Location', stage: 'Status (Ready / Under Development)', description: 'Description', highlights: 'Highlights', plots: 'Plot sizes aur price list (har line me ek)', amenities: 'Amenities', approval: 'Approval / RERA', available: 'Available plots', booked: 'Booked plots', sold: 'Sold plots', booking: 'Booking process aur payment', nearby: 'Nearby landmarks', video: 'Video link (https://)', brochure: 'Brochure PDF link (https://)' };
const long = ['description', 'highlights', 'plots', 'amenities', 'booking', 'nearby'];
const form = el('form');
for (const [k, label] of Object.entries(fields)) form.append(el(long.includes(k) ? 'textarea' : 'input', { name: k, placeholder: label, required: k === 'name' || k === 'location', ariaLabel: label }));
const files = { image: 'Cover photo', layout: 'Layout / Master plan photo' };
for (const [k, label] of Object.entries(files)) form.append(el('label', {}, label, el('input', { name: k, type: 'file', accept: 'image/*' })));
const save = el('button', { className: 'btn dark', textContent: 'Save project' });
form.append(save, el('button', { className: 'btn', type: 'reset', textContent: 'Clear' }));
const list = el('div');
document.getElementById('app').children[0].after(el('div', { className: 'box' }, el('h2', { textContent: 'Add / edit project' }), form, list));
async function shrink(file) {
  const url = URL.createObjectURL(file), img = new Image(); img.src = url; await img.decode();
  let w = Math.min(1400, img.width), q = 0.75, out;
  do { const c = el('canvas', { width: w, height: Math.round(img.height * w / img.width) }); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    out = c.toDataURL('image/jpeg', q); w = Math.round(w * 0.85); q = Math.max(0.5, q - 0.05); } while (out.length > 300000);
  URL.revokeObjectURL(url); return out;
}
let edit = null, stop;
const fail = e => alert('Error: ' + e.message);
form.onreset = () => edit = null;
form.onsubmit = async e => {
  e.preventDefault(); save.disabled = true;
  const id = edit, data = {};
  try {
    for (const k in fields) data[k] = form.elements[k].value.trim();
    for (const k in files) if (form.elements[k].files[0]) data[k] = await shrink(form.elements[k].files[0]);
    if (id) await F.updateDoc(F.doc(db, 'projects', id), data); else await F.addDoc(F.collection(db, 'projects'), data);
    form.reset(); alert('Project saved');
  } catch (err) { fail(err); }
  save.disabled = false;
};
onAuthStateChanged(getAuth(app), user => {
  stop?.(); list.replaceChildren();
  if (user) stop = F.onSnapshot(F.collection(db, 'projects'), snap => list.replaceChildren(...snap.docs.map(s => {
    const p = s.data();
    return el('div', { className: 'item' }, p.name + ' · ' + p.location, el('br'),
      el('button', { className: 'btn', textContent: 'Edit', onclick: () => { form.reset(); for (const k in fields) form.elements[k].value = p[k] || ''; edit = s.id; form.scrollIntoView(); } }),
      el('button', { className: 'btn', textContent: 'Delete', onclick: () => confirm('Delete ' + p.name + '?') && F.deleteDoc(s.ref).catch(fail) }));
  })), fail);
});
