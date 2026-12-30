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
  let lang = detectLang();
  try { localStorage.setItem('kloud_lang', lang); localStorage.setItem('I18N_STORAGE_KEY', lang); localStorage.setItem('kloud_idioma_v1', lang); } catch {}
  document.documentElement.lang = lang === 'en' ? 'en' : 'es';

  const map = {
    'Buscar en tu unidad...': 'Search in your drive...',
    'Respaldo automático activo': 'Automatic backup active',
    'Volver al inicio': 'Back to home',
    'Mis archivos': 'My files',
    'Credenciales S3': 'S3 credentials',
    'Subir archivo': 'Upload file',
    'Tu plan': 'Your plan',
    'No disponible': 'Not available',
    'Almacenamiento': 'Storage',
    'usados de': 'used of',
    'Carpeta': 'Folder',
    'Subir': 'Upload',
    'Resumen': 'Summary',
    '¡Tu hosting está activo!': 'Your hosting is active!',
    'Datos de tu cuenta de hosting': 'Your hosting account details',
    'Recursos de tu plan': 'Your plan resources',
    'usado': 'used',
    'Subir archivos': 'Upload files',
    'Ver mi sitio web': 'View my website',
    'Activo': 'Active',
    'DEMO · SIMULACIÓN': 'DEMO · SIMULATION',
    'Plan contratado': 'Contracted plan',
    'Hosting Básico': 'Hosting Basic',\n    'Hosting Pro': 'Pro Hosting',
    'VPN Personal': 'Personal VPN',
    'VPN Familiar': 'Family VPN',
    'Dominio .com': '.com Domain',
    'Dominio .co': '.co Domain',
    'Certificado SSL': 'SSL Certificate',    'Precio mensual': 'Monthly price',
    'Orden de compra': 'Purchase order',
    'Panel de control': 'Control panel',
    'Usuario cPanel': 'cPanel user',
    'Contraseña': 'Password',
    '(enviada a tu correo)': '(sent to your email)',
    'puerto 21': 'port 21',
    'Dominio principal': 'Main domain',
    'IP del servidor': 'Server IP',
    'Certificado SSL': 'SSL certificate',
    'Renovación': 'Renewal',
    '(por mes)': '(per month)',
    'Administrador de archivos': 'File manager',
    'Bases de datos MySQL': 'MySQL databases',
    'Cuentas de correo': 'Email accounts',
    'Instalador de apps': 'App installer',
    'Copias de seguridad': 'Backups',
    'Cuentas FTP': 'FTP accounts',
    'Tareas programadas': 'Scheduled tasks',
    'Seguridad y Respaldo Gestionado': 'Managed Security & Backup',
    'Garantía y respaldo: activación original verificada, soporte técnico durante el año y reposición de licencia sin costo en caso de fallas.': 'Warranty & support: verified original activation, year-round technical support, and free license replacement in case of issues.',
    '/ mes': '/ mo',
    '/ año': '/ yr'
  };

  const partial = [
    [/Se renueva el/g, 'Renews on'],
    [/Orden/g, 'Order'],
    [/Precio/g, 'Price'],
    [/usado/g, 'used'],
    [/puerto/g, 'port'],
    [/enero/gi, 'January'],
    [/febrero/gi, 'February'],
    [/marzo/gi, 'March'],
    [/abril/gi, 'April'],
    [/mayo/gi, 'May'],
    [/junio/gi, 'June'],
    [/julio/gi, 'July'],
    [/agosto/gi, 'August'],
    [/septiembre/gi, 'September'],
    [/octubre/gi, 'October'],
    [/noviembre/gi, 'November'],
    [/diciembre/gi, 'December']
  ];

  function translateText(t){
    if (lang !== 'en') return t;
    let out = t;
    if (map[t.trim()]) out = map[t.trim()];
    partial.forEach(([re, rep]) => { out = out.replace(re, rep); });
    return out;
  }

  let count = 0;
  function translateNode(node){\n    if (lang !== 'en') return;\n    if (!node) return;
    if (node.nodeType === 3) {
      const orig = node.nodeValue;
      const trimmed = orig.trim();
      if (trimmed && map[trimmed]) {
        node.nodeValue = orig.replace(trimmed, map[trimmed]);
        count++;
      } else {
        let replaced = orig;
        partial.forEach(([re, rep]) => { replaced = replaced.replace(re, rep); });
        if (replaced !== orig) { node.nodeValue = replaced; count++; }
      }
    } else if (node.nodeType === 1) {
      ['placeholder','title','aria-label'].forEach(attr => {
        const v = node.getAttribute && node.getAttribute(attr);
        if (v) {
          const nv = translateText(v);
          if (nv !== v) { node.setAttribute(attr, nv); count++; }
        }
      });
      if (node.tagName === 'TITLE') {
        const v = node.textContent;
        const nv = translateText(v);
        if (nv !== v) { node.textContent = nv; count++; }
      }
    }
  }

  function applyDemoI18n(newLang){ if (newLang) { lang = newLang; window.demoLang = lang; try { document.documentElement.lang = lang === "en" ? "en" : "es"; } catch {} } 
    count = 0;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, null, false);
    let n;
    while (n = walker.nextNode()) translateNode(n);
    console.log("[demo-i18n] commit=3df2b9b lang=", lang, "replaced=", count);
  }

  function run(){ applyDemoI18n(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
  window.addEventListener('load', run);
  let scheduled = false;
  try {
    /* const obs = new MutationObserver(() => {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(() => { scheduled = false; applyDemoI18n(); });
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true }); */
  } catch {}
  window.applyDemoI18n = applyDemoI18n;
  window.demoLang = lang;
})();






