(function(){
  function detectLang(){
    try {
      const p = new URLSearchParams(location.search);
      const q = p.get('lang');
      if (q) return q === 'en' ? 'en' : 'es';
    } catch {}
    try {
      const ls = localStorage.getItem('kloud_lang');
      if (ls) return ls === 'en' ? 'en' : 'es';
    } catch {}
    const nav = (navigator.language || '').toLowerCase();
    return nav.startsWith('en') ? 'en' : 'es';
  }
  const lang = detectLang();
  try { localStorage.setItem('kloud_lang', lang); } catch {}
  document.documentElement.lang = lang === 'en' ? 'en' : 'es';

  const dict = {
    es: {},
    en: {}
  };

  function applyDemoI18n(){
    const d = dict[lang] || {};
    document.querySelectorAll('[data-i18n]').forEach(el=>{
      const k = el.getAttribute('data-i18n');
      if (d[k]) el.textContent = d[k];
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', applyDemoI18n);
  else applyDemoI18n();
  window.applyDemoI18n = applyDemoI18n;
  window.demoLang = lang;
})();
