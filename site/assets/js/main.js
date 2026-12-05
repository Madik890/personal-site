// Progressive enhancement: the site works without this file.
document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', () => {
  // Language links: remember the choice and keep the current section.
  document.querySelectorAll('[data-lang-link]').forEach((a) => {
    a.addEventListener('click', () => {
      try { localStorage.setItem('lang', a.dataset.langLink); } catch { /* storage blocked: ignore */ }
      if (location.hash) a.href = a.pathname + location.hash;
    });
  });

  const form = document.querySelector('.contact-form');
  if (form) {
    form.hidden = false; // the form needs JS; without it only the email text is shown
    const email = `${form.dataset.u}@${form.dataset.d}`;
    // Email is assembled here so the full address is not in the HTML source.
    const slot = document.querySelector('[data-email]');
    if (slot) {
      const a = document.createElement('a');
      a.href = `mailto:${email}`;
      a.textContent = email;
      slot.replaceChildren(a);
    }

    const fields = [
      { el: form.elements.name, min: 2, max: 60, msg: form.dataset.errName },
      { el: form.elements.message, min: 10, max: 1000, msg: form.dataset.errMessage },
    ];
    const check = ({ el, min, max, msg }) => {
      const len = el.value.trim().length;
      const ok = len >= min && len <= max;
      el.setAttribute('aria-invalid', String(!ok));
      document.getElementById(el.getAttribute('aria-describedby')).textContent = ok ? '' : msg;
      return ok;
    };
    fields.forEach((f) => f.el.addEventListener('blur', () => f.el.value && check(f)));

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const bad = fields.filter((f) => !check(f));
      if (bad.length) { bad[0].el.focus(); return; }
      const name = form.elements.name.value.trim();
      const subject = encodeURIComponent(`${form.dataset.subject} — ${name}`);
      const body = encodeURIComponent(`${form.elements.message.value.trim()}\n\n— ${name}`);
      form.querySelector('.note').hidden = false;
      location.href = `mailto:${email}?subject=${subject}&body=${body}`;
    });
  }

  // Reveal sections on scroll.
  const items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) { items.forEach((s) => s.classList.add('in')); return; }
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
  }), { threshold: 0.08 });
  items.forEach((s) => io.observe(s));
  // Sections opened by anchor (e.g. after a language switch) must be visible at once.
  if (location.hash) document.getElementById(location.hash.slice(1))?.classList.add('in');

  // Keep #section in the URL while scrolling, so a language switch opens the same section (AC-03).
  const spy = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting && location.hash !== `#${en.target.id}`) history.replaceState(null, '', `#${en.target.id}`);
  }), { rootMargin: '-45% 0px -50% 0px' });
  // Start only after the user scrolls by hand, so an anchor jump near the page end keeps its #section.
  const startSpy = () => {
    ['wheel', 'touchmove', 'keydown'].forEach((t) => removeEventListener(t, startSpy));
    document.querySelectorAll('main section[id]').forEach((s) => spy.observe(s));
  };
  ['wheel', 'touchmove', 'keydown'].forEach((t) => addEventListener(t, startSpy, { passive: true }));
});
