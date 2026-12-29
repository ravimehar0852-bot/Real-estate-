import { firebaseConfig } from './firebase-config.js';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js';
import { getFirestore, collection, getDocs } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js';
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const page = document.getElementById('projects-page'), home = document.querySelector('.projects');
const slug = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const link = p => '/project/' + (slug(p.name + ' ' + p.location) || 'project') + '--' + p.id;
const wanted = location.pathname.startsWith('/project/') ? location.pathname.split('--').pop().replace(/\/$/, '') : new URLSearchParams(location.search).get('id');
const card = p => el('a', { href: link(p), style: `display:flex;flex-direction:column;justify-content:flex-end;min-height:280px;border-radius:20px;padding:22px;color:#fff;background:linear-gradient(transparent 30%,#092c25ee),url("${p.image || ''}") center/cover #123c30` },
  el('small', { textContent: p.stage || '' }), el('h3', { textContent: p.name }), el('span', { textContent: p.location + ' · View details ↗' }));
try {
  const snap = await getDocs(collection(getFirestore(initializeApp(firebaseConfig)), 'projects'));
  const all = snap.docs.map(d => ({ ...d.data(), id: d.id }));
  const p = all.find(x => x.id === wanted);
  if (home && all.length) { home.previousElementSibling.previousElementSibling.textContent = 'Our projects'; home.replaceChildren(...all.slice(0, 4).map(card)); }
  if (page && p) await detail(p);
  else if (page) {
    const grid = el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px;margin-bottom:40px' });
    const select = el('select', { ariaLabel: 'Location', style: 'width:100%;padding:12px;margin-bottom:18px' }, new Option('All locations', ''), ...[...new Set(all.map(x => x.location))].sort().map(l => new Option(l, l)));
    select.onchange = () => grid.replaceChildren(...all.filter(x => !select.value || x.location === select.value).map(card));
    select.onchange();
    page.replaceChildren(el('h1', { textContent: 'Our Projects' }), ...(all.length ? [select, grid] : [el('p', { textContent: 'Projects coming soon.' })]));
  }
} catch (e) { console.error(e); if (page) page.lastElementChild.textContent = 'Projects load nahi ho paye. Please refresh.'; }
async function detail(p) {
  const img = (src, alt) => el('img', { src, alt, style: 'width:100%;border-radius:20px' });
  page.replaceChildren(el('h1', { textContent: p.name }), el('p', { textContent: [p.location, p.stage].filter(Boolean).join(' · ') }));
  document.title = p.name + ', ' + p.location + ' | FDR Realty';
  if (p.image) page.append(img(p.image, p.name));
  const photos = (await getDocs(collection(getFirestore(), 'projects', p.id, 'photos'))).docs;
  if (photos.length) page.append(el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin-top:10px' }, ...photos.map(d => img(d.data().image, p.name))));
  for (const [k, title] of [['description', 'About project'], ['highlights', 'Highlights'], ['plots', 'Plot sizes & price list'], ['amenities', 'Amenities'], ['approval', 'Approval / RERA'], ['available', 'Available plots'], ['booked', 'Booked plots'], ['sold', 'Sold plots'], ['booking', 'Booking & payment'], ['nearby', 'Nearby locations']])
    if (p[k]) page.append(el('h2', { textContent: title }), el('p', { textContent: p[k], style: 'white-space:pre-line' }));
  if (p.layout) page.append(el('h2', { textContent: 'Master plan' }), img(p.layout, 'Master plan'));
  page.append(el('iframe', { src: 'https://maps.google.com/maps?output=embed&q=' + encodeURIComponent(p.name + ', ' + p.location + ', Rajasthan'), title: 'Map', style: 'width:100%;height:300px;border:0;border-radius:20px' }));
  for (const [k, title] of [['video', 'Watch video'], ['brochure', 'Download brochure']])
    if (p[k]?.startsWith('https://')) page.append(el('a', { className: 'btn', href: p[k], target: '_blank', rel: 'noopener', textContent: title }));
  const form = el('form', {}, el('input', { placeholder: 'Your name', required: true }), el('input', { type: 'tel', placeholder: 'Phone number', required: true }),
    el('input', { type: 'search', readOnly: true, value: p.name, placeholder: 'Project' }), el('textarea', { placeholder: 'Message / site visit date' }), el('button', { className: 'btn', textContent: 'Send enquiry' }));
  page.append(el('div', { className: 'dark-panel' }, el('h2', { textContent: 'Enquiry / Site visit' }), form,
    el('a', { className: 'btn', href: 'tel:+919649609236', textContent: 'Call' }), el('a', { className: 'btn', href: 'https://wa.me/919649609236?text=' + encodeURIComponent('I am interested in ' + p.name), textContent: 'WhatsApp' })));
  await import('./enquiry.js');
}
