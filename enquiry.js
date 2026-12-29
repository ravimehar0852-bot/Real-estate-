import { firebaseConfig } from './firebase-config.js';
const V = 'https://www.gstatic.com/firebasejs/10.12.0/';
document.querySelectorAll('form').forEach(form => form.addEventListener('submit', async e => {
  e.preventDefault();
  const fields = [...form.querySelectorAll('input,select,textarea')];
  const get = sel => (form.querySelector(sel)?.value || '').trim();
  const data = {
    name: get('input:not([type]),input[type=text]').slice(0, 100),
    phone: get('input[type=tel]').slice(0, 20),
    email: get('input[type=email]').slice(0, 100),
    message: fields.filter(f => f.value).map(f => (f.placeholder || f.name || 'Detail') + ': ' + f.value).join('\n').slice(0, 2000),
    page: location.pathname.slice(0, 200),
    source: (new URLSearchParams(location.search).get('utm_source') || (() => { try { return sessionStorage.getItem('fdr-source'); } catch { return ''; } })() || 'Website').slice(0, 40),
    status: 'New'
  };
  const wa = () => location.href = 'https://wa.me/919649609236?text=' + encodeURIComponent('Hello FDR Realty\n' + data.message);
  if (data.phone.replace(/\D/g, '').length < 10) return alert('Please enter a valid phone number.');
  if (firebaseConfig.apiKey.startsWith('PASTE')) return wa();
  const button = form.querySelector('button');
  button.disabled = true;
  try {
    const { initializeApp } = await import(V + 'firebase-app.js');
    const db = await import(V + 'firebase-firestore.js');
    await db.addDoc(db.collection(db.getFirestore(initializeApp(firebaseConfig)), 'enquiries'), { ...data, createdAt: db.serverTimestamp() });
    (await import('./notify.js')).notify(data);
    form.reset();
    window.gtag?.('event', 'generate_lead');
    window.fbq?.('track', 'Lead');
    alert('Thank you! Our team will contact you soon.');
  } catch (err) { wa(); }
  button.disabled = false;
}));
