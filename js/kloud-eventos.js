/* Kloud.co - Captura ligera de eventos de tráfico (público, sin cookies ni IPs).
   Envía eventos al backend con navigator.sendBeacon o fetch(keepalive) sin bloquear la navegación.
   Nunca guarda direcciones IP completas ni datos sensibles en localStorage.
*/
(function (window, document) {
  'use strict';

  var BACKEND = 'https://kloud-backend-lo8s.onrender.com';
  var ENDPOINT = BACKEND + '/api/eventos';
  var MAX_PAYLOAD_BYTES = 2000;

  // Id de sesión solo en memoria de esta pestaña (no se persiste en localStorage).
  var sessionId = 's_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);

  function limpiarValor(v) {
    if (v === null || v === undefined) return '';
    return String(v).slice(0, 200);
  }

  function esInstagram(referrer, utmSource) {
    var s = (utmSource || '').toLowerCase();
    if (s === 'ig' || s === 'instagram' || s === 'instagram.com') return true;
    var r = (referrer || '').toLowerCase();
    return r.indexOf('instagram.com') !== -1 || r.indexOf('instagram') !== -1;
  }

  function construirEvento(tipo, datosExtra) {
    var ev = {
      tipo: limpiarValor(tipo),
      page: limpiarValor((window.location && window.location.pathname ? window.location.pathname : '') + (window.location && window.location.search ? window.location.search : '')),
      referrer: limpiarValor(document.referrer || ''),
      utm_source: '',
      instagram: false,
      session_id: sessionId,
      ts: new Date().toISOString()
    };
    var utm = '';
    try {
      if (window.location && window.location.search) {
        var params = new URLSearchParams(window.location.search);
        utm = params.get('utm_source') || '';
      }
    } catch (e) {}
    ev.utm_source = limpiarValor(utm);
    ev.instagram = esInstagram(ev.referrer, ev.utm_source);
    if (datosExtra) {
      Object.keys(datosExtra).forEach(function (k) {
        ev[k] = limpiarValor(datosExtra[k]);
      });
    }
    return ev;
  }

  function enviarBeacon(url, payload) {
    try {
      var blob = new Blob([JSON.stringify(payload)], { type: 'application/json;charset=utf-8' });
      if (navigator.sendBeacon) {
        return navigator.sendBeacon(url, blob);
      }
    } catch (e) {}
    return false;
  }

  function enviarFetch(url, payload) {
    try {
      return fetch(url, {
        method: 'POST',
        keepalive: true,
        headers: { 'Content-Type': 'application/json;charset=utf-8' },
        body: JSON.stringify(payload)
      });
    } catch (e) {}
    return null;
  }

  function enviar(tipo, datosExtra) {
    try {
      var ev = construirEvento(tipo, datosExtra);
      var enviado = enviarBeacon(ENDPOINT, ev);
      if (!enviado) {
        enviarFetch(ENDPOINT, ev);
      }
      return ev;
    } catch (e) {
      // Fallar en silencio: la captura de tráfico nunca debe interrumpir al usuario.
      return null;
    }
  }

  function track(tipo, datosExtra) {
    return enviar(tipo, datosExtra);
  }

  function esEnlaceExterno(href) {
    if (!href) return false;
    try {
      var a = document.createElement('a');
      a.href = href;
      return (a.protocol === 'http:' || a.protocol === 'https:') && a.hostname !== window.location.hostname;
    } catch (e) {
      return false;
    }
  }

  // Delegación global de clics en enlaces (capture phase, sin bloquear navegación).
  function initLinkTracking() {
    try {
      document.addEventListener('click', function (e) {
        try {
          var link = e.target && e.target.closest ? e.target.closest('a[href]') : null;
          if (!link) return;
          // Evitar duplicar enlaces ya rastreados mediante onclick explícito.
          if (link.getAttribute('data-kloud-tracked') === '1') return;
          var href = link.getAttribute('href') || '';
          var text = (link.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 200);
          var externo = esEnlaceExterno(href);
          var targetBlank = (link.target || '').toLowerCase() === '_blank';

          // Enviar evento de clic en enlace sin bloquear la navegación.
          enviar('link_click', {
            event: 'link_click',
            href: href,
            text: text,
            external: externo ? '1' : '0',
            targetBlank: targetBlank ? '1' : '0'
          });
          // No se llama preventDefault: el enlace navega normalmente; el beacon va en background.
        } catch (err) {
          // Nunca lanzar errores a consola por captura de tráfico.
        }
      }, true);
    } catch (e) {}
  }

  function init() {
    try {
      enviar('pageview');
    } catch (e) {}
    initLinkTracking();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.kloudEventos = {
    track: track,
    enviar: enviar,
    sessionId: sessionId
  };
})(window, document);
