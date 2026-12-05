// Root page: go to the saved language; otherwise highlight the browser's language.
(() => {
  const LANGS = ['kk', 'ru', 'en', 'ja'];
  let saved = null;
  try { saved = localStorage.getItem('lang'); } catch { /* storage blocked */ }
  if (LANGS.includes(saved)) { location.replace(`/${saved}/`); return; }
  const guess = (navigator.languages || [navigator.language || ''])
    .map((l) => l.slice(0, 2).toLowerCase())
    .find((l) => LANGS.includes(l));
  if (guess) document.querySelector(`.lang-cards li[lang="${guess}"]`)?.classList.add('suggested');
})();
