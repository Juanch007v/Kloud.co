(function () {
  'use strict';
  console.log('[Kloud Chat] script cargado, iniciando...');

  const API_BASE = (window.KLOUD_API_BASE || '').replace(/\/+$/, '');
  const CHAT_ENDPOINT = API_BASE + '/api/chat';

  function sanitizarHtml(html) {
    return String(html || '')
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
      .replace(/<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi, '')
      .replace(/<embed\b[^>]*>/gi, '')
      .replace(/\bon\w+\s*=\s*("[^"]*"|'[^']*'|[^>\s]+)/gi, '')
      .replace(/javascript\s*:/gi, '');
  }

  const SUGERENCIAS_ES = [
    'Precios hosting',
    'Cómo pago',
    'VPN dispositivos',
    'Pruebas demo',
    'Qué es certificado SSL',
    'Ver página Kloud.co',
    'Horario atención'
  ];
  const SUGERENCIAS_EN = [
    'Hosting prices',
    'How to pay',
    'VPN devices',
    'Demo tests',
    'What is SSL certificate',
    'View Kloud.co page',
    'Business hours'
  ];

  const CATALOGO_LOCAL = {
    es: {
      'Hosting Básico': { cop: 31500, usd: 8.99, periodo: 'mes', desc: 'Pensado para portafolios, landing pages y proyectos personales que necesitan estabilidad, velocidad SSD y configuración sencilla.', specs: ['5 GB de almacenamiento SSD NVMe de alta velocidad', '1 dominio incluido o conectado sin costo adicional', 'Certificado SSL HTTPS gratuito con renovación automática', 'Hasta 5 cuentas de correo corporativo personalizadas', 'Soporte en español para subir tu primera web'] },
      'Hosting Pro': { cop: 70000, usd: 19.99, periodo: 'mes', desc: 'Para tiendas, emprendimientos o múltiples proyectos web con alto tráfico y necesidad de respaldo constante.', specs: ['20 GB de almacenamiento SSD NVMe', 'Hasta 5 dominios alojados en la misma cuenta', 'Certificados SSL ilimitados y copias de seguridad diarias', 'Cuentas de correo corporativo ilimitadas', 'Soporte prioritario por WhatsApp y correo'] },
      'VPN Personal': { cop: 17500, usd: 4.99, periodo: 'mes', desc: 'Gestión de licencia y generación de configuración WireGuard lista para importar en la app oficial (requiere nodo WireGuard activo).', specs: ['Licencia vinculada a 1 dispositivo (PC, Mac, Android o iOS)', 'Catálogo de nodos WireGuard (Miami, Bogotá, Madrid) en modo prueba/mantenimiento hasta desplegar VPS propio', 'Sin límite de velocidad impuesto por la app', 'Política sin registros en el túnel (no aplica a comprobantes de pago/facturación)', 'Guía paso a paso de activación'] },
      'VPN Familiar': { cop: 35000, usd: 9.99, periodo: 'mes', desc: 'Ideal para trabajo remoto, grupos de estudio o proteger todos tus dispositivos del hogar al mismo tiempo.', specs: ['Hasta 5 dispositivos conectados en simultáneo', 'Kill Switch automático para evitar fugas de conexión', 'Servidores de alta velocidad en América, Europa y Asia', 'Bloqueador integrado de rastreadores y sitios maliciosos', 'Soporte prioritario para configuración en routers o PC'] },
      'Cloud Storage 100 GB': { cop: 14000, usd: 3.99, periodo: 'mes', desc: 'Mantén tus trabajos universitarios, fotos y documentos respaldados en la nube con acceso desde cualquier lugar.', specs: ['100 GB de espacio privado en la nube', 'Respaldo automático desde celular y computador', 'Compartición de archivos mediante enlaces seguros', 'Acceso web y app multiplataforma', 'Recuperación de archivos borrados hasta por 30 días'] },
      'Cloud Storage 1 TB': { cop: 45500, usd: 12.99, periodo: 'mes', desc: 'Capacidad amplia para editores, desarrolladores y equipos remotos que manejan archivos pesados.', specs: ['1 TB (1.000 GB) de almacenamiento en la nube', 'Sincronización en tiempo real entre múltiples equipos', 'Cifrado AES-256 en reposo y tránsito', 'Historial de versiones para recuperar cambios anteriores', 'Soporte dedicado para migración inicial de carpetas'] },
      'Dominio .com': { cop: 45500, usd: 12.99, periodo: 'año', desc: 'La extensión comercial más reconocida del mundo para darle identidad profesional a tu proyecto o negocio.', specs: ['Registro por 1 año a tu nombre', 'Gestión de registros DNS incluida sin costo', 'Protección de privacidad WHOIS para ocultar tus datos', 'Configuración asistida hacia tu hosting o Cloudflare Pages', 'Recordatorio previo antes de la fecha de renovación'] },
      'Dominio .co': { cop: 66500, usd: 18.99, periodo: 'año', desc: 'Posiciona tu marca en Colombia o a nivel startup con una extensión corta, moderna y confiable.', specs: ['Registro inmediato por 1 año', 'Ideal para empresas colombianas y proyectos tech', 'Panel DNS completo y redirección web gratuita', 'Soporte local en español para conexión de dominio', 'Opción de renovación automática anual'] },
      'Certificado SSL': { cop: 24500, usd: 6.99, periodo: 'año', desc: 'Activa el candado HTTPS en tu sitio web, protege formularios y evita alertas de «sitio no seguro» en Chrome.', specs: ['Cifrado SSL/TLS de 256 bits', 'Instalación asistida en tu servidor o hosting', 'Compatible con navegadores de escritorio y móviles', 'Mejora la confianza de tus clientes y el SEO en Google', 'Renovación y validación guiada cada año'] },
      'Antivirus Premium': { cop: 105000, usd: 29.99, periodo: 'año', desc: 'Gestión de licencias y panel de control para tus equipos. Motor antivirus propio y protección en tiempo real en desarrollo (actualmente en modo demostración).', specs: ['Licencia para 3 dispositivos por 1 año (gestión de dispositivos en el panel)', 'Panel de administración: agregar, renombrar, desvincular y dar seguimiento hasta 3 dispositivos', 'Escaneo y protección simulados de referencia en demostración (se ejecutan sobre datos de ejemplo, no archivos reales)', 'Motor antivirus propio, escudo activo y anti-phishing en desarrollo; mientras se lanza, se recomienda mantener protección local activa', 'Renovación de licencia y soporte para la configuración y el primer uso del panel'] }
    },
    en: {}
  };

  function formatoPrecio(cop, usd, periodo, lang) {
    if (lang === 'en') return `≈ $${usd} USD/${periodo}`;
    return `$${cop.toLocaleString('es-CO')} COP/${periodo} (≈ $${usd} USD)`;
  }

  function buscarServicio(mensaje) {
    const m = mensaje.toLowerCase();
    const claves = [
      ['hosting básico', 'Hosting Básico'],
      ['hosting pro', 'Hosting Pro'],
      ['vpn personal', 'VPN Personal'],
      ['vpn familiar', 'VPN Familiar'],
      ['cloud 100', 'Cloud Storage 100 GB'],
      ['cloud 1 tb', 'Cloud Storage 1 TB'],
      ['cloud storage', 'Cloud Storage 1 TB'],
      ['dominio .com', 'Dominio .com'],
      ['dominio .co', 'Dominio .co'],
      ['ssl', 'Certificado SSL'],
      ['certificado ssl', 'Certificado SSL'],
      ['antivirus', 'Antivirus Premium'],
      ['antivírus', 'Antivirus Premium']
    ];
    for (const [clave, nombre] of claves) {
      if (m.includes(clave)) return nombre;
    }
    return null;
  }

  // Contexto conversacional simple: recuerda el último tema consultado
  let ultimoTema = null;

  function detectarIdioma(texto) {
    const es = texto.toLowerCase();
    const palabrasEs = ['cómo', 'qué', 'cuál', 'cuáles', 'dónde', 'cuando', 'por qué', 'para qué', 'precio', 'pagar', 'servicio', 'demo', 'certificado', 'ssl', 'vpn', 'hosting', 'dominio', 'cloud', 'antivirus', 'horario', 'nequi', 'bancolombia', 'ayuda', 'hola', 'gracias', 'buenos', 'buenas'];
    const palabrasEn = ['how', 'what', 'which', 'where', 'when', 'why', 'price', 'pay', 'service', 'demo', 'certificate', 'ssl', 'vpn', 'hosting', 'domain', 'cloud', 'antivirus', 'hours', 'help', 'hello', 'hi', 'thanks', 'good'];
    let scoreEs = 0, scoreEn = 0;
    for (const p of palabrasEs) if (es.includes(p)) scoreEs++;
    for (const p of palabrasEn) if (es.includes(p)) scoreEn++;
    return scoreEs >= scoreEn ? 'es' : 'en';
  }

  function normalizar(texto) {
    return texto.toLowerCase()
      .replace(/á/g, 'a').replace(/é/g, 'e').replace(/í/g, 'i').replace(/ó/g, 'o').replace(/ú/g, 'u')
      .replace(/ñ/g, 'n').replace(/ü/g, 'u')
      .replace(/[¿?¡!.,;:]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function contieneAlgunas(texto, palabras) {
    const n = normalizar(texto);
    return palabras.some(p => n.includes(normalizar(p)));
  }

  function respuestaLocal(mensaje, lang) {
    const m = normalizar(mensaje);
    const raw = mensaje.toLowerCase();
    const idiomaDetectado = lang === 'es' || lang === 'en' ? lang : detectarIdioma(raw);
    const t = idiomaDetectado === 'es' ? (l, e) => l : (l, e) => e;
    const cat = CATALOGO_LOCAL;

    // --- Temas de demo ---
    if (contieneAlgunas(m, ['demo', 'prueba', 'pruebas', 'demostracion', 'demostración', 'simulacion', 'simulación', 'probar demo', 'modo demo'])) {
      ultimoTema = 'demo';
      return t(
        `Las pruebas demo son simulaciones gratuitas de nuestros servicios para que veas cómo funcionan antes de comprar.\n\n• Demo VPN: descarga el archivo .conf, ve el código QR WireGuard y prueba la conexión.\n• Demo Antivirus: gestiona hasta 3 dispositivos, escanea, pausa/retoma protección y renombra equipos.\n• Demo Dominio/Hosting: crea y previsualiza tu página en el "Creador de páginas".\n\nSon solo simulaciones de referencia. Para usar el servicio real, adquiere el plan en el catálogo y completa el pago.`,
        `Demo tests are free simulations of our services so you can see how they work before buying.\n\n• Demo VPN: download the .conf file, view the WireGuard QR code and test the connection.\n• Demo Antivirus: manage up to 3 devices, scan, pause/resume protection and rename devices.\n• Demo Domain/Hosting: create and preview your page in the "Page Creator".\n\nThey are reference simulations only. To use the real service, purchase the plan in the catalog and complete the payment.`
      );
    }

    // --- Certificado SSL ---
    if (contieneAlgunas(m, ['certificado', 'ssl', 'https', 'candado', 'que es ssl', 'qué es ssl', 'certificado ssl', 'certificado digital', 'seguridad web', 'cifrado ssl'])) {
      ultimoTema = 'ssl';
      return t(
        `Un certificado SSL (Secure Sockets Layer) es un archivo de seguridad que activa el candado HTTPS en tu sitio web.\n\n¿Para qué sirve?\n• Cifra la información entre tu web y los visitantes (256 bits).\n• Evita alertas de «sitio no seguro» en Chrome y otros navegadores.\n• Protege formularios de contacto, datos de login y pagos.\n• Mejora el SEO en Google y genera confianza en tus clientes.\n\nKloud.co incluye la instalación asistida y renovación anual guiada.`,
        `An SSL certificate (Secure Sockets Layer) is a security file that activates the HTTPS padlock on your website.\n\nWhat is it for?\n• Encrypts information between your web and visitors (256-bit).\n• Avoids "not secure site" alerts in Chrome and other browsers.\n• Protects contact forms, login data and payments.\n• Improves SEO on Google and generates trust with your customers.\n\nKloud.co includes assisted installation and annual guided renewal.`
      );
    }

    // --- Cómo ver la página ---
    if (contieneAlgunas(m, ['ver pagina', 'ver página', 'ver la página', 'ver la pagina', 'sitio web', 'web', 'página principal', 'pagina principal', 'kloud.co', 'home', 'inicio', 'dónde ver', 'donde ver', 'cómo ver', 'como ver'])) {
      ultimoTema = 'pagina';
      return t(
        `Puedes ver la página de Kloud.co en: https://juanch007v.github.io/Kloud.co/\n\nDesde allí puedes:\n• Explorar el catálogo de servicios (hosting, VPN, cloud, dominios, SSL, antivirus).\n• Armar tu paquete y solicitar cotización.\n• Probar las demos de cada servicio.\n• Contactarnos por WhatsApp o Instagram.\n\nEl panel de administración está en admin.html (solo para el administrador).`,
        `You can view the Kloud.co page at: https://juanch007v.github.io/Kloud.co/\n\nFrom there you can:\n• Browse the service catalog (hosting, VPN, cloud, domains, SSL, antivirus).\n• Build your package and request a quote.\n• Try demos for each service.\n• Contact us via WhatsApp or Instagram.\n\nThe administration panel is at admin.html (administrator only).`
      );
    }

    // --- Qué es Kloud.co / servicios generales ---
    if (contieneAlgunas(m, ['qué son', 'que son', 'es una', 'es un', 'qué es', 'que es', 'significa', 'explícame', 'explicame', 'guía', 'guia', 'kloud', 'empresa', 'servicios', 'qué ofrecen', 'que ofrecen', 'qué hacen', 'que hacen', 'nosotros', 'quienes', 'quiénes'])) {
      ultimoTema = 'general';
      return t(
        `Kloud.co es una plataforma de servicios digitales en Colombia que ofrece:\n\n• Hosting (web con SSD NVMe y SSL gratis)\n• VPN Personal y Familiar (WireGuard, sin registros)\n• Cloud Storage 100 GB y 1 TB (respaldo en la nube)\n• Dominios .co y .com (registro y DNS)\n• Certificado SSL (candado HTTPS)\n• Antivirus Premium (licencia para 3 dispositivos y panel de gestión; escaneo/protección en demo)\n\nCada servicio tiene una prueba demo gratuita para que lo conozcas antes de comprar.`,
        `Kloud.co is a digital services platform in Colombia that offers:\n\n• Hosting (web with SSD NVMe and free SSL)\n• Personal and Family VPN (WireGuard, no logs)\n• Cloud Storage 100 GB and 1 TB (cloud backup)\n• .co and .com domains (registration and DNS)\n• SSL Certificate (HTTPS padlock)\n• Antivirus Premium (license for 3 devices and management panel; scan/protection in demo)\n\nEach service has a free demo test so you can get to know it before buying.`
      );
    }

    // --- Saludos ---
    if (contieneAlgunas(m, ['hola', 'buenas', 'buen día', 'buen dia', 'hey', 'hello', 'hi', 'buenas tardes', 'buenos días', 'buenos dias'])) {
      ultimoTema = 'saludo';
      return t(
        `¡Hola! Soy el asistente de Kloud.co. Puedo ayudarte con:\n\n• Precios y planes de hosting, VPN, cloud, dominios, SSL y antivirus.\n• Cómo pagar (Nequi, Bancolombia, tarjeta).\n• Pruebas demo gratuitas de nuestros servicios.\n• Qué es un certificado SSL y para qué sirve.\n• Cómo ver y navegar la página web.\n• Horario de soporte (lun–vie 7am-12pm y 2pm-5pm, hora Colombia).\n\nEscríbeme lo que necesites saber.`,
        `Hello! I'm the Kloud.co assistant. I can help you with:\n\n• Prices and plans for hosting, VPN, cloud, domains, SSL and antivirus.\n• How to pay (Nequi, Bancolombia, card).\n• Free demo tests of our services.\n• What an SSL certificate is and what it's for.\n• How to view and navigate the website.\n• Support hours (Mon–Fri 7am-12pm and 2pm-5pm, Colombia time).\n\nTell me what you need to know.`
      );
    }

    // --- Gracias / despedida ---
    if (contieneAlgunas(m, ['gracias', 'thank you', 'thanks', 'adios', 'adiós', 'chao', 'bye', 'hasta luego', 'nos vemos'])) {
      ultimoTema = 'despedida';
      return t(
        `¡De nada! Si tienes más dudas sobre Kloud.co, aquí estaré. También puedes escribirnos por WhatsApp o Instagram. ¡Que tengas un excelente día!`,
        `You're welcome! If you have more questions about Kloud.co, I'm here. You can also write to us on WhatsApp or Instagram. Have a great day!`
      );
    }

    // --- Pago ---
    if (contieneAlgunas(m, ['pago', 'pagar', 'cómo pago', 'como pago', 'metodo de pago', 'método de pago', 'nequi', 'bancolombia', 'tarjeta', 'transferencia'])) {
      ultimoTema = 'pago';
      return t(
        `Aceptamos pagos por Nequi, Bancolombia y tarjeta. Tu servicio se activa una vez confirmamos el pago, normalmente el mismo día en menos de 2 horas en horario de atención.`,
        `We accept payments via Nequi, Bancolombia and card. Your service is activated once we confirm the payment, usually the same day in less than 2 hours during support hours.`
      );
    }

    // --- Horario / soporte ---
    if (contieneAlgunas(m, ['horario', 'atención', 'atencion', 'soporte', 'ayuda', 'contacto', 'whatsapp', 'correo', 'cuando atienden', 'cuándo atienden'])) {
      ultimoTema = 'horario';
      return t(
        `Atendemos lunes a viernes de 7am a 12pm y de 2pm a 5pm (hora Colombia). Escríbenos por WhatsApp o correo y te ayudamos.`,
        `Support hours: Monday to Friday, 7am-12pm and 2pm-5pm (Colombia time). Write us on WhatsApp or email.`
      );
    }

    // --- Precios generales ---
    if (contieneAlgunas(m, ['precio', 'precios', 'plan', 'planes', 'cuesta', 'vale', 'costo', 'cotiza', 'cotización', 'cotizacion', 'cuanto cuesta', 'cuánto cuesta'])) {
      ultimoTema = 'precios';
      const items = Object.entries(cat.es).map(([nombre, s]) => `• ${nombre}: ${formatoPrecio(s.cop, s.usd, s.periodo, idiomaDetectado)}`).join('\n');
      return t(
        `Precios de referencia de Kloud.co:\n${items}\n\nPagos: Nequi, Bancolombia y tarjeta. Soporte: lun–vie 7am-12pm y 2pm-5pm (hora Colombia).`,
        `Kloud.co service prices (reference):\n${items}\n\nPayments: Nequi, Bancolombia and card. Support: Mon–Fri 7am-12pm & 2pm-5pm (Colombia time).`
      );
    }

    // --- Servicio específico ---
    const svc = buscarServicio(mensaje);
    if (svc && cat.es[svc]) {
      ultimoTema = svc;
      const s = cat.es[svc];
      const precio = formatoPrecio(s.cop, s.usd, s.periodo, idiomaDetectado);
      const lista = s.specs.map(x => `• ${x}`).join('\n');
      return t(
        `${svc} — ${s.desc}\nPrecio: ${precio}.\nIncluye:\n${lista}`,
        `${svc} — ${s.desc}\nPrice: ${precio}.\nIncludes:\n${lista}`
      );
    }

    // --- Fallback mejorado con sugerencias según contexto ---
    const sugerencias = t(
      'Temas que puedo responder: pruebas demo, certificado SSL, precios, pagos, horario de soporte, cómo ver la página, y detalles de cada servicio (hosting, VPN, cloud, dominios, antivirus). ¿Sobre qué te gustaría saber?',
      'Topics I can answer: demo tests, SSL certificate, prices, payments, support hours, how to view the page, and details of each service (hosting, VPN, cloud, domains, antivirus). What would you like to know?'
    );
    return t(
      `No tengo esa información específica. ${sugerencias}\n\nTambién puedes escribirnos por WhatsApp para confirmarlo directamente.`,
      `I don't have that specific information. ${sugerencias}\n\nYou can also write to us on WhatsApp to confirm directly.`
    );
  }

  const CSS = `
/* ===== Kloud Chat Widget ===== */
#kc-root{--kc-primary:#38bdf8;--kc-bg:#0b0b0f;--kc-surface:#121218;--kc-text:#eaeef3;--kc-muted:#7a8290;--kc-border:#2a2f3a;--kc-radius:14px;font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;position:fixed!important;bottom:24px!important;right:24px!important;z-index:2147483647!important;pointer-events:none}
#kc-root *{box-sizing:border-box}
#kc-btn{pointer-events:auto;display:flex;align-items:center;justify-content:center;width:56px;height:56px;padding:0;background:linear-gradient(135deg,var(--kc-primary),#2563eb);color:#000;border:0;border-radius:50%;font-size:14px;font-weight:700;cursor:pointer;box-shadow:0 8px 24px rgba(56,189,248,0.35);transition:transform .15s,box-shadow .15s}
#kc-btn:hover{transform:translateY(-2px);box-shadow:0 12px 32px rgba(56,189,248,0.45)}
#kc-btn:active{transform:scale(0.95)}
#kc-btn svg{width:22px;height:22px}
#kc-btn span{display:none}
#kc-panel{pointer-events:auto;position:absolute;bottom:0;right:0;width:360px;max-width:calc(100vw - 48px);height:520px;max-height:calc(100vh - 48px);background:var(--kc-bg);border:1px solid var(--kc-border);border-radius:var(--kc-radius);display:none;flex-direction:column;overflow:hidden;box-shadow:0 24px 48px rgba(0,0,0,0.6);transform:translateX(calc(100% + 16px));transition:transform 0.28s ease}
#kc-panel.open{display:flex;transform:translateX(0)}
#kc-header{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;border-bottom:1px solid var(--kc-border);background:var(--kc-surface)}
#kc-title{font-weight:700;font-size:15px;color:var(--kc-text);display:flex;align-items:center;gap:8px}
#kc-title::before{content:'';width:8px;height:8px;background:var(--kc-primary);border-radius:50%}
#kc-close{width:32px;height:32px;border:1px solid var(--kc-border);background:transparent;color:var(--kc-muted);border-radius:50%;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all .15s}
#kc-close:hover{border-color:var(--kc-primary);color:var(--kc-primary)}
#kc-msgs{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:12px}
.kc-msg{display:flex;gap:10px;max-width:85%;animation:kc-msg-in .15s ease-out}
@keyframes kc-msg-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
.kc-msg.bot{align-self:flex-start}
.kc-msg.user{align-self:flex-end;flex-direction:row-reverse}
.kc-avatar{width:28px;height:28px;border-radius:50%;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:12px}
.kc-msg.bot .kc-avatar{background:linear-gradient(135deg,var(--kc-primary),#2563eb);color:#000}
.kc-msg.user .kc-avatar{background:var(--kc-border);color:var(--kc-text)}
.kc-bubble{padding:10px 14px;border-radius:12px;line-height:1.5;font-size:13.5px;white-space:pre-wrap;word-wrap:break-word}
.kc-msg.bot .kc-bubble{background:var(--kc-surface);border:1px solid var(--kc-border);border-bottom-left-radius:4px}
.kc-streaming-fallback{opacity:.95;font-size:13px}
.kc-msg.user .kc-bubble{background:var(--kc-primary);color:#000;border-bottom-right-radius:4px}
.kc-bubble code{background:rgba(0,0,0,0.2);padding:2px 6px;border-radius:4px;font-family:ui-monospace,monospace;font-size:0.9em}
.kc-bubble pre{background:rgba(0,0,0,0.3);padding:10px;border-radius:8px;overflow-x:auto;margin:8px 0;font-size:12px}
.kc-bubble pre code{background:transparent;padding:0}
.kc-bubble a{color:var(--kc-primary);text-decoration:none;border-bottom:1px dotted var(--kc-primary)}
.kc-typing{display:flex;gap:4px;padding:8px 12px;color:var(--kc-muted);font-size:12px}
.kc-typing span{width:6px;height:6px;background:var(--kc-primary);border-radius:50%;animation:kc-bounce 1.2s infinite ease-in-out}
.kc-typing span:nth-child(2){animation-delay:.15s}
.kc-typing span:nth-child(3){animation-delay:.3s}
@keyframes kc-bounce{0%,80%,100%{transform:scale(.8);opacity:.5}40%{transform:scale(1);opacity:1}}
#kc-sugerencias{display:flex;flex-wrap:wrap;gap:6px;padding:10px 16px 0;border-top:1px solid var(--kc-border);background:var(--kc-surface)}
.kc-chip{padding:6px 12px;background:var(--kc-bg);border:1px solid var(--kc-border);border-radius:999px;font-size:12px;color:var(--kc-text);cursor:pointer;transition:all .15s;white-space:nowrap}
.kc-chip:hover{border-color:var(--kc-primary);color:var(--kc-primary)}
#kc-form{display:flex;gap:10px;padding:12px 16px;border-top:1px solid var(--kc-border);background:var(--kc-surface)}
#kc-input{flex:1;flex-shrink:1;min-width:0;padding:12px 14px;border:1px solid var(--kc-border);background:var(--kc-bg);color:var(--kc-text);border-radius:10px;font-size:13.5px;outline:none;transition:border-color .15s}
#kc-input:focus{border-color:var(--kc-primary)}
#kc-input::placeholder{color:var(--kc-muted)}
#kc-send{width:44px;height:44px;flex-shrink:0;border:0;background:var(--kc-primary);color:#000;border-radius:10px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:transform .1s}
#kc-send:hover{transform:scale(1.05)}
#kc-send:disabled{opacity:.5;cursor:not-allowed}
#kc-send svg{width:20px;height:20px}

/* Móvil: chat cerca del borde inferior derecho, panel más ancho */
@media (max-width: 480px){
  #kc-root{bottom:16px;right:16px}
  #kc-btn{width:44px!important;height:44px!important}
  #kc-panel{width:calc(100vw - 40px);max-width:100vw;height:60vh;max-height:60vh;bottom:0;right:0;border-radius:var(--kc-radius) var(--kc-radius) 0 0;transform:translateY(calc(100% + 16px))}
  #kc-panel.open{transform:translateY(0)}
}

/* Markdown básico en burbujas */
.kc-bubble h1,.kc-bubble h2,.kc-bubble h3{margin:8px 0 4px;font-weight:700;line-height:1.3}
.kc-bubble h1{font-size:1.15em}
.kc-bubble h2{font-size:1.05em}
.kc-bubble h3{font-size:1em}
.kc-bubble ul,.kc-bubble ol{margin:6px 0 6px 18px;padding:0}
.kc-bubble li{margin:3px 0}
.kc-bubble strong{font-weight:700}
.kc-bubble em{font-style:italic}
.kc-bubble blockquote{border-left:3px solid var(--kc-primary);padding-left:10px;margin:8px 0;color:var(--kc-muted);font-style:italic}
`;

  function injectStyles() {
    const style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  function markdown(text) {
    if (!text) return '';
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      .replace(/^### (.+)$/gm, '<h3>$1</h3>')
      .replace(/^## (.+)$/gm, '<h2>$1</h2>')
      .replace(/^# (.+)$/gm, '<h1>$1</h1>')
      .replace(/^\- (.+)$/gm, '<li>$1</li>')
      .replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>')
      .replace(/\n/g, '<br>');
  }

  function createRoot() {
    const root = document.createElement('div');
    root.id = 'kc-root';
    root.innerHTML = `
      <button id="kc-btn" aria-label="Abrir chat Kloud" title="Asistente Kloud">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
        </svg>
      </button>
      <div id="kc-panel" role="dialog" aria-modal="true" aria-label="Chat Kloud.co">
        <header id="kc-header">
          <div id="kc-title">Asistente Kloud</div>
          <button id="kc-close" aria-label="Cerrar chat">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </header>
        <div id="kc-msgs" role="log" aria-live="polite"></div>
        <div id="kc-sugerencias" role="list" aria-label="Preguntas sugeridas"></div>
        <form id="kc-form" aria-label="Enviar mensaje">
          <input id="kc-input" type="text" placeholder="Escribe tu pregunta..." maxlength="500" autocomplete="off" aria-label="Tu mensaje">
          <button id="kc-send" type="submit" aria-label="Enviar">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
          </button>
        </form>
      </div>
    `;
    document.body.appendChild(root);
    return root;
  }

  function getSugerencias(lang) {
    return lang === 'en' ? SUGERENCIAS_EN : SUGERENCIAS_ES;
  }

  function renderSugerencias(container, lang, onPick) {
    container.innerHTML = '';
    getSugerencias(lang).forEach(text => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'kc-chip';
      btn.textContent = text;
      btn.setAttribute('role', 'listitem');
      btn.onclick = () => onPick(text);
      container.appendChild(btn);
    });
  }

  function addMessage(root, text, isUser, isStreaming = false) {
    const msgs = root.querySelector('#kc-msgs');
    const div = document.createElement('div');
    div.className = 'kc-msg ' + (isUser ? 'user' : 'bot');
    div.innerHTML = `
      <div class="kc-avatar">${isUser ? '👤' : '🤖'}</div>
      <div class="kc-bubble${isStreaming ? ' kc-streaming' : ''}">${isStreaming ? '' : markdown(text)}</div>
    `;
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
    return div.querySelector('.kc-bubble');
  }

  function showTyping(root) {
    const msgs = root.querySelector('#kc-msgs');
    const div = document.createElement('div');
    div.className = 'kc-msg bot kc-typing-msg';
    div.innerHTML = `
      <div class="kc-avatar">🤖</div>
      <div class="kc-typing"><span></span><span></span><span></span></div>
    `;
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
    return div;
  }

  function hideTyping(root) {
    const typing = root.querySelector('.kc-typing-msg');
    if (typing) typing.remove();
  }

  function getContext() {
    const vista = window.location.hash.replace('#', '') || 'inicio';
    let carrito = [];
    try {
      carrito = JSON.parse(localStorage.getItem('kloudPaquete') || '[]').map(i => i.nombre);
    } catch {}
    return {
      idioma: (window.KloudI18n?.getLang?.() || 'es'),
      vista,
      carrito,
      url: window.location.href
    };
  }

  async function sendMessage(root, text, lang) {
    const input = root.querySelector('#kc-input');
    const sendBtn = root.querySelector('#kc-send');
    const sugerencias = root.querySelector('#kc-sugerencias');

    input.disabled = true;
    sendBtn.disabled = true;
    sugerencias.style.display = 'none';

    addMessage(root, text, true);
    const bubble = addMessage(root, '', false, true);
    const typingEl = showTyping(root);

    const ctx = getContext();
    const payload = {
      mensaje: text,
      idioma: lang,
      vista: ctx.vista,
      carrito: ctx.carrito,
      url: ctx.url
    };

    try {
      const response = await fetch(CHAT_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) throw new Error('HTTP ' + response.status);

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        bubble.innerHTML = sanitizarHtml(markdown(buffer));
        root.querySelector('#kc-msgs').scrollTop = root.querySelector('#kc-msgs').scrollHeight;
      }
    } catch (err) {
      const fallback = respuestaLocal(text, lang);
      bubble.innerHTML = sanitizarHtml(markdown(fallback));
      bubble.classList.add('kc-streaming-fallback');
    } finally {
      hideTyping(root);
      input.disabled = false;
      sendBtn.disabled = false;
      input.focus();
      sugerencias.style.display = 'flex';
    }
  }

  function init() {
    try {
      injectStyles();
      console.log('[Kloud Chat] styles inyectados');
      const root = createRoot();
      console.log('[Kloud Chat] root montado en body');
      const panel = root.querySelector('#kc-panel');
      const btn = root.querySelector('#kc-btn');
      const close = root.querySelector('#kc-close');
      const form = root.querySelector('#kc-form');
      const input = root.querySelector('#kc-input');
      const sugerencias = root.querySelector('#kc-sugerencias');

      if (!btn) {
        console.error('[Kloud Chat] #kc-btn no encontrado en el root');
        return;
      }
      console.log('[Kloud Chat] #kc-btn encontrado');

      // Asegurar que el botón sea visible: forzar estilo inline como respaldo
      btn.style.cssText = 'display:flex!important;align-items:center!important;justify-content:center!important;width:56px!important;height:56px!important;padding:0!important;background:linear-gradient(135deg,#38bdf8,#2563eb)!important;color:#000!important;border:0!important;border-radius:50%!important;font-size:14px!important;font-weight:700!important;cursor:pointer!important;box-shadow:0 8px 24px rgba(56,189,248,0.35)!important;position:fixed!important;bottom:24px!important;right:24px!important;z-index:2147483647!important;pointer-events:auto!important;';

      let currentLang = (window.KloudI18n?.getLang?.() || 'es');
      renderSugerencias(sugerencias, currentLang, text => sendMessage(root, text, currentLang));

    btn.onclick = () => {
      const abierto = panel.classList.toggle('open');
      btn.style.display = abierto ? 'none' : 'flex';
      if (abierto) {
        input.focus();
      }
    };

    close.onclick = () => {
      panel.classList.remove('open');
      btn.style.display = 'flex';
    };

      form.onsubmit = (e) => {
        e.preventDefault();
        const text = input.value.trim();
        if (!text) return;
        input.value = '';
        sendMessage(root, text, currentLang);
      };

      const observer = new MutationObserver(() => {
        const newLang = window.KloudI18n?.getLang?.();
        if (newLang && newLang !== currentLang) {
          currentLang = newLang;
          renderSugerencias(sugerencias, currentLang, text => sendMessage(root, text, currentLang));
          const title = root.querySelector('#kc-title');
          if (title) title.textContent = currentLang === 'en' ? 'Kloud Assistant' : 'Asistente Kloud';
          input.placeholder = currentLang === 'en' ? 'Type your question...' : 'Escribe tu pregunta...';
        }
      });
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    } catch (err) {
      console.error('[Kloud Chat] Error al inicializar:', err);
      // Botón de emergencia si todo falla
      const fb = document.getElementById('kc-btn-emergency');
      if (fb) fb.style.display = 'flex';
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
