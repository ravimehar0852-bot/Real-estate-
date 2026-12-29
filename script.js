
(() => {
  const menu = document.querySelector('.menu');
  const nav = document.querySelector('.site-nav');
  if (menu && nav) {
    menu.addEventListener('click', (event) => {
      event.stopPropagation();
      const opened = nav.classList.toggle('open');
      menu.setAttribute('aria-expanded', String(opened));
      menu.innerHTML = opened ? '&times;' : '&#9776;';
      document.body.classList.toggle('menu-open', opened);
    });
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      nav.classList.remove('open');
      menu.setAttribute('aria-expanded', 'false');
      menu.innerHTML = '&#9776;';
      document.body.classList.remove('menu-open');
    }));
    document.addEventListener('click', (event) => {
      if (!nav.contains(event.target) && !menu.contains(event.target)) {
        nav.classList.remove('open');
        menu.setAttribute('aria-expanded', 'false');
        menu.innerHTML = '&#9776;';
        document.body.classList.remove('menu-open');
      }
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 800) {
        nav.classList.remove('open');
        menu.setAttribute('aria-expanded', 'false');
        menu.innerHTML = '&#9776;';
      }
    });
  }

  // Reveal sections/cards as they enter the viewport.
  const revealTargets = document.querySelectorAll('section, .property, .page-hero, .dark-panel, .split img');
  revealTargets.forEach(el => el.classList.add('reveal'));
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealTargets.forEach(el => observer.observe(el));
  } else {
    revealTargets.forEach(el => el.classList.add('visible'));
  }

  // Subtle scroll zoom on large visual sections.
  const zoomTargets = document.querySelectorAll('.hero, .split img');
  if ('IntersectionObserver' in window) {
    const zoomObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) entry.target.classList.add('visible');
      });
    }, { threshold: 0.15 });
    zoomTargets.forEach(el => { el.classList.add('zoom-on-scroll'); zoomObserver.observe(el); });
  }

  document.querySelectorAll('[data-save]').forEach(button => {
    const key = button.dataset.save;
    let saved = [];
    try { saved = JSON.parse(localStorage.getItem('fdrSavedHomes') || '[]'); } catch(e) {}
    button.textContent = saved.includes(key) ? '♥ Saved' : '♡ Save';
    button.addEventListener('click', () => {
      try {
        let items = JSON.parse(localStorage.getItem('fdrSavedHomes') || '[]');
        items = items.includes(key) ? items.filter(x => x !== key) : [...items, key];
        localStorage.setItem('fdrSavedHomes', JSON.stringify(items));
        button.textContent = items.includes(key) ? '♥ Saved' : '♡ Save';
      } catch(e) { button.textContent = 'Saved'; }
    });
  });
})();

;(()=>{const n=document.querySelector('header nav a[href="about.html"]');if(n&&!document.querySelector('header nav a[href="projects.html"]')){const a=document.createElement('a');a.href='projects.html';a.textContent='Projects';n.before(a);}})();
