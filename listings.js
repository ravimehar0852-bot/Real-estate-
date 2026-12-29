import { firebaseConfig } from './firebase-config.js';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js';
import { getFirestore, collection, getDocs } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js';
const box = document.querySelector('.cards');
import { pull, push } from './customer.js';
const q = new URLSearchParams(location.search);
const savedPage = location.pathname.includes('saved-properties');
const read = () => { try { return JSON.parse(localStorage.getItem('fdr-saved')) || []; } catch { return []; } };
const write = v => { try { localStorage.setItem('fdr-saved', JSON.stringify(v)); } catch {} push(v).catch(console.error); };
const picked = new Map();
const table = document.createElement('div');
table.style.cssText = 'overflow-x:auto;margin:20px 0';
box.after(table);
function compare() {
  table.replaceChildren();
  if (!picked.size) return;
  const t = el('table'); t.style.cssText = 'border-collapse:collapse;width:100%;background:#fff;font-size:13px';
  for (const [label, key] of [['Property', 'title'], ['Price (₹)', 'price'], ['Location', 'location'], ['Type', 'category'], ['Area (sq. yard)', 'area'], ['Rate / sq. yard', 'rate'], ['Availability', 'inventory'], ['Status', 'stage'], ['Approval', 'approval'], ['Amenities', 'amenities']]) {
    const row = el('tr');
    for (const v of [label, ...[...picked.values()].map(p => p[key] || '-')]) { const cell = el('td', v); cell.style.cssText = 'border:1px solid #e3e6dc;padding:10px;min-width:110px'; row.append(cell); }
    t.append(row);
  }
  table.append(el('h2', 'Compare properties'), t);
}
const el = (tag, text, cls) => { const e = document.createElement(tag); e.textContent = text || ''; if (cls) e.className = cls; return e; };
const same = (a, b) => !b || String(a || '').toLowerCase().includes(b.toLowerCase());
if (!savedPage) {
  const form = el('form');
  form.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:20px';
  const control = (node, name, label) => { node.name = name; node.setAttribute('aria-label', label); node.style.cssText = 'width:100%;padding:11px;border:1px solid #dfe5d9;border-radius:10px;margin:0'; node.value = q.get(name) || ''; form.append(node); };
  for (const [name, label, list] of [['type', 'All types', ['Residential', 'Commercial', 'Agriculture', 'Farm House']], ['stage', 'Any status', ['Ready to Move', 'Under Development']]]) {
    const s = el('select'); s.append(new Option(label, ''), ...list.map(o => new Option(o, o))); control(s, name, label);
  }
  for (const [name, label] of [['location', 'Location'], ['min', 'Min budget (₹)'], ['max', 'Max budget (₹)'], ['amin', 'Min area (sq. yard)'], ['amax', 'Max area (sq. yard)'], ['rmax', 'Max rate / sq. yard'], ['approval', 'Approval (JDA, RERA)'], ['amenity', 'Amenities (park, road)']]) {
    const i = el('input'); i.placeholder = label; if (/min|max/.test(name)) i.type = 'number'; control(i, name, label);
  }
  const go = el('button', 'Search', 'btn dark'); go.style.margin = '0';
  form.append(go);
  box.before(form);
}
const atLeast = (v, k) => !q.get(k) || Number(v) >= Number(q.get(k));
const atMost = (v, k) => !q.get(k) || (Number(v) > 0 && Number(v) <= Number(q.get(k)));
try {
  await pull().catch(console.error);
  const snap = await getDocs(collection(getFirestore(initializeApp(firebaseConfig)), 'properties'));
  if (!snap.empty || savedPage) {
    const list = snap.docs.map(d => ({ ...d.data(), id: d.id })).filter(p => (savedPage ? read().includes(p.id) : p.inventory !== 'Sold')
      && same(p.location, q.get('location')) && same(p.category, q.get('type'))
      && (!q.get('min') || Number(p.price) >= Number(q.get('min')))
      && (!q.get('max') || (p.price && Number(p.price) <= Number(q.get('max'))))
      && same(p.stage, q.get('stage')) && same(p.approval, q.get('approval'))
      && atLeast(p.area, 'amin') && atMost(p.area, 'amax') && atMost(p.rate, 'rmax')
      && String(q.get('amenity') || '').split(',').every(a => same(p.amenities, a.trim())));
    box.replaceChildren(...list.map(p => {
      const card = el('article', '', 'property'), body = el('div', '', 'body');
      if (p.image) { const img = el('img'); img.src = p.image; img.alt = p.title; card.append(img); }
      const link = el('a', 'Enquire ↗', 'btn dark');
      link.href = 'https://wa.me/919649609236?text=' + encodeURIComponent('I am interested in ' + p.title);
      const view = el('a', 'View details', 'btn');
      view.href = 'property-details.html?id=' + p.id;
      body.append(el('div', p.price ? '₹' + Number(p.price).toLocaleString('en-IN') : 'Enquire for price', 'price'), el('h3', p.title),
        el('p', [p.location, p.category, p.area && p.area + ' sq. yard', p.inventory, p.stage, p.approval].filter(Boolean).join(' · '), 'muted'), view, link);
      const save = el('button', read().includes(p.id) ? '♥ Saved' : '♡ Save', 'btn');
      save.onclick = () => {
        const has = read().includes(p.id);
        write(has ? read().filter(x => x !== p.id) : [...read(), p.id]);
        save.textContent = has ? '♡ Save' : '♥ Saved';
        if (has && savedPage) { card.remove(); picked.delete(p.id); compare(); }
      };
      const tick = el('input'); tick.type = 'checkbox';
      tick.onchange = () => {
        if (tick.checked && picked.size >= 3) { tick.checked = false; return alert('Ek baar me 3 properties compare kar sakte hain.'); }
        tick.checked ? picked.set(p.id, p) : picked.delete(p.id);
        compare();
      };
      const label = el('label', ' Compare'); label.prepend(tick);
      body.append(save, label);
      card.append(body);
      return card;
    }));
    if (!list.length) box.append(el('p', savedPage ? 'Abhi koi property save nahi hai.' : 'No matching property found. Please contact us.'));
  }
} catch (e) { console.error(e); }
