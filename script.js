const PHONE = '919649609236';
const openWhatsApp = text => window.open(`https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');

const menu = document.querySelector('.menu');
menu?.addEventListener('click', () => {
  const open = document.getElementById('siteNav').classList.toggle('open');
  menu.setAttribute('aria-expanded', open);
});

let saved = [];
try { saved = JSON.parse(localStorage.getItem('fdrSaved')) || []; } catch (e) {}

function paintSaved() {
  document.querySelectorAll('[data-save]').forEach(btn => {
    const on = saved.includes(btn.dataset.save);
    btn.textContent = on ? '♥ Saved' : '♡ Save';
    btn.setAttribute('aria-pressed', on);
  });
  const list = document.getElementById('savedList');
  if (!list) return;
  list.querySelectorAll('.property').forEach(card => {
    card.hidden = !saved.includes(card.querySelector('[data-save]')?.dataset.save);
  });
  document.getElementById('noSaved').hidden = !!list.querySelector('.property:not([hidden])');
}
document.querySelectorAll('[data-save]').forEach(btn => btn.addEventListener('click', () => {
  const id = btn.dataset.save;
  saved = saved.includes(id) ? saved.filter(x => x !== id) : [...saved, id];
  try { localStorage.setItem('fdrSaved', JSON.stringify(saved)); } catch (e) {}
  paintSaved();
}));
paintSaved();

document.querySelectorAll('.enquiry-form').forEach(form => form.addEventListener('submit', e => {
  e.preventDefault();
  const d = new FormData(form);
  openWhatsApp(`New enquiry (${document.title})\nName: ${d.get('name')}\nPhone: ${d.get('phone')}\nEmail: ${d.get('email') || '-'}\nDetails: ${d.get('details') || '-'}`);
}));

const wizard = document.getElementById('propertyMatchForm');
if (wizard) {
  const steps = [...wizard.querySelectorAll('.wizard-step')];
  const dots = [...document.querySelectorAll('.wizard-steps span')];
  const back = document.getElementById('wizardBack');
  const next = document.getElementById('wizardNext');
  const error = document.getElementById('wizardError');
  const names = { homeType: 'Home type', location: 'Location', budget: 'Budget', size: 'Size', lifestyle: 'Lifestyle', details: 'Details' };
  let current = 0;
  const summary = () => {
    const data = new FormData(wizard);
    return Object.entries(names).map(([key, label]) => `${label}: ${data.getAll(key).join(', ') || '-'}`);
  };
  const show = () => {
    steps.forEach((s, i) => s.classList.toggle('active', i === current));
    dots.forEach((s, i) => s.classList.toggle('current', i === current));
    back.disabled = current === 0;
    next.hidden = current === steps.length - 1;
    document.getElementById('wizardCount').textContent = `0${current + 1} / 0${steps.length}`;
    error.textContent = '';
    if (current === 6) document.getElementById('matchReview').replaceChildren(...summary().map(line => {
      const p = document.createElement('p');
      p.textContent = line;
      return p;
    }));
  };
  next.addEventListener('click', () => {
    if (current < 5 && !steps[current].querySelector('input:checked')) {
      error.textContent = 'Please choose one option to continue.';
      return;
    }
    current++;
    show();
  });
  back.addEventListener('click', () => { current--; show(); });
  wizard.addEventListener('submit', e => e.preventDefault());
  document.getElementById('sendMatch').addEventListener('click', () => openWhatsApp(`My property preferences:\n${summary().join('\n')}`));
  show();
}
