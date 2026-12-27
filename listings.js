import { firebaseConfig } from './firebase-config.js';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js';
import { getFirestore, collection, getDocs } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js';
const box = document.querySelector('.cards');
const q = new URLSearchParams(location.search);
const el = (tag, text, cls) => { const e = document.createElement(tag); e.textContent = text || ''; if (cls) e.className = cls; return e; };
const same = (a, b) => !b || String(a || '').toLowerCase().includes(b.toLowerCase());
try {
  const snap = await getDocs(collection(getFirestore(initializeApp(firebaseConfig)), 'properties'));
  if (!snap.empty) {
    const list = snap.docs.map(d => ({ ...d.data(), id: d.id })).filter(p => p.inventory !== 'Sold'
      && same(p.location, q.get('location')) && same(p.category, q.get('type'))
      && (!q.get('min') || Number(p.price) >= Number(q.get('min')))
      && (!q.get('max') || (p.price && Number(p.price) <= Number(q.get('max')))));
    box.replaceChildren(...list.map(p => {
      const card = el('article', '', 'property'), body = el('div', '', 'body');
      if (p.image) { const img = el('img'); img.src = p.image; img.alt = p.title; card.append(img); }
      const link = el('a', 'Enquire ↗', 'btn dark');
      link.href = 'https://wa.me/919649609236?text=' + encodeURIComponent('I am interested in ' + p.title);
      const view = el('a', 'View details', 'btn');
      view.href = 'property-details.html?id=' + p.id;
      body.append(el('div', p.price ? '₹' + Number(p.price).toLocaleString('en-IN') : 'Enquire for price', 'price'), el('h3', p.title),
        el('p', [p.location, p.category, p.area && p.area + ' sq. yard', p.inventory, p.stage, p.approval].filter(Boolean).join(' · '), 'muted'), view, link);
      card.append(body);
      return card;
    }));
    if (!list.length) box.append(el('p', 'No matching property found. Please contact us.'));
  }
} catch (e) { console.error(e); }
