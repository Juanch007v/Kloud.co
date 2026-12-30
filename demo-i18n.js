(function(){
  function detectLang(){
    try {
      const p = new URLSearchParams(location.search);
      const q = p.get('lang');
      if (q) return q === 'en' ? 'en' : 'es';
    } catch {}
    try {
      const ls = localStorage.getItem('kloud_idioma_v1') || localStorage.getItem('kloud_lang') || localStorage.getItem('I18N_STORAGE_KEY');
      if (ls) return ls === 'en' ? 'en' : 'es';
    } catch {}
    const nav = (navigator.language || '').toLowerCase();
    return nav.startsWith('en') ? 'en' : 'es';
  }
  const lang = detectLang();
  try { localStorage.setItem('kloud_lang', lang); localStorage.setItem('I18N_STORAGE_KEY', lang); } catch {}
  document.documentElement.lang = lang === 'en' ? 'en' : 'es';

  const map = {
    'Buscar en tu unidad...': { en: 'Search in your drive...' },
    'Respaldo automático activo': { en: 'Automatic backup active' },
    'Volver al inicio': { en: 'Back to home' },
    'Mis archivos': { en: 'My files' },
    'Credenciales S3': { en: 'S3 credentials' },
    'Subir archivo': { en: 'Upload file' },
    'Tu plan': { en: 'Your plan' },
    'No disponible': { en: 'Not available' },
    'Almacenamiento': { en: 'Storage' },
    'usados de': { en: 'used of' },
    'Carpeta': { en: 'Folder' },
    'Subir': { en: 'Upload' },
    'Resumen': { en: 'Summary' },
    '¡Tu hosting está activo!': { en: 'Your hosting is active!' },
    'Datos de tu cuenta de hosting': { en: 'Your hosting account details' },
    'Recursos de tu plan': { en: 'Your plan resources' },
    'usado': { en: 'used' },
    'Subir archivos': { en: 'Upload files' },
    'Ver mi sitio web': { en: 'View my website' }
  };

  function translateNode(node){
    if (!node || !node.textContent) return;
    const txt = node.textContent.trim();
    if (map[txt] && map[txt][lang]) {
      node.textContent = map[txt][lang];
    }
    if (node.placeholder && map[node.placeholder] && map[node.placeholder][lang]) {
      node.placeholder = map[node.placeholder][lang];
    }
    if (node.title && map[node.title] && map[node.title][lang]) {
      node.title = map[node.title][lang];
    }
    if (node.getAttribute && node.getAttribute('aria-label')) {
      const a = node.getAttribute('aria-label');
      if (map[a] && map[a][lang]) node.setAttribute('aria-label', map[a][lang]);
    }
  }

  let count = 0;
  function applyDemoI18n(){
    const nodes = document.querySelectorAll('body *');
    count = 0;
    nodes.forEach(n => {
      if (n.childNodes.length === 1 && n.childNodes[0].nodeType === 3) {
        const before = n.textContent.trim();
        translateNode(n);
        if (n.textContent.trim() !== before) count++;
      } else {
        translateNode(n);
      }
    });
    console.debug('[demo-i18n] lang=', lang, 'translatedNodes=', count);
  }

  function run(){ applyDemoI18n(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
  window.addEventListener('load', run);
  try {
    const obs = new MutationObserver(() => applyDemoI18n());
    obs.observe(document.body, { childList: true, subtree: true });
  } catch {}
  window.applyDemoI18n = applyDemoI18n;
  window.demoLang = lang;
})();

