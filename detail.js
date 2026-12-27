import { firebaseConfig } from './firebase-config.js';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js';
import { getFirestore, doc, getDoc } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js';
const id = new URLSearchParams(location.search).get('id');
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
if (id) try {
  const snap = await getDoc(doc(getFirestore(initializeApp(firebaseConfig)), 'properties', id));
  if (snap.exists()) {
    const p = snap.data();
    const header = document.querySelector('header'), footer = document.querySelector('footer');
    while (header.nextSibling && header.nextSibling !== footer) header.nextSibling.remove();
    const box = el('div', { className: 'wrap' });
    footer.before(box);
    document.title = p.title + ' | FDR Realty';
    if (p.image) box.append(el('img', { src: p.image, alt: p.title, style: 'width:100%;max-height:520px;object-fit:cover;border-radius:20px' }));
    box.append(el('h1', { textContent: p.title }), el('h2', { textContent: p.price ? '₹' + Number(p.price).toLocaleString('en-IN') : 'Price on request' }));
    for (const [label, v] of [['Location', p.location], ['Type', p.category], ['Area (sq. yard)', p.area], ['Rate per sq. yard', p.rate], ['Availability', p.inventory], ['Status', p.stage], ['Approval / RERA', p.approval], ['Description', p.description], ['Amenities', p.amenities], ['Nearby', p.nearby]])
      if (v) box.append(el('p', {}, el('b', { textContent: label + ': ' }), v));
    if (p.location) box.append(el('iframe', { src: 'https://maps.google.com/maps?output=embed&q=' + encodeURIComponent(p.location + ', Rajasthan'), title: 'Location map', loading: 'lazy', style: 'width:100%;height:300px;border:0;border-radius:20px' }));
    const amount = el('input', { type: 'number', value: p.price || '', placeholder: 'Loan amount (₹)' });
    const rate = el('input', { type: 'number', value: 9, step: 0.1, placeholder: 'Interest % per year' });
    const years = el('input', { type: 'number', value: 20, placeholder: 'Years' });
    const out = el('h3');
    const emi = () => { const P = +amount.value, r = rate.value / 1200, n = years.value * 12;
      out.textContent = P > 0 && n > 0 ? 'EMI: ₹' + Math.round(r > 0 ? P * r / (1 - Math.pow(1 + r, -n)) : P / n).toLocaleString('en-IN') + ' / month' : ''; };
    const calc = el('div', { oninput: emi }, el('h2', { textContent: 'EMI Calculator' }), el('label', {}, 'Loan amount (₹)', amount), el('label', {}, 'Interest % per year', rate), el('label', {}, 'Years', years), out);
    emi();
    const form = el('form', {}, el('input', { placeholder: 'Your name', required: true }), el('input', { type: 'tel', placeholder: 'Phone number', required: true }),
      el('input', { value: p.title, readOnly: true, placeholder: 'Property', name: 'property' }), el('textarea', { placeholder: 'Message / site visit date' }), el('button', { className: 'btn', textContent: 'Send enquiry' }));
    form.querySelector('[name=property]').type = 'search';
    box.append(calc, el('div', { className: 'dark-panel' }, el('h2', { textContent: 'Enquiry / Site visit' }), form,
      el('a', { className: 'btn', href: 'tel:+919649609236', textContent: 'Call' }),
      el('a', { className: 'btn', href: 'https://wa.me/919649609236?text=' + encodeURIComponent('I am interested in ' + p.title), textContent: 'WhatsApp' })));
    await import('./enquiry.js');
  }
} catch (e) { console.error(e); }
