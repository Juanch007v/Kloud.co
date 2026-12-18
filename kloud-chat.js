(function () {
  'use strict';

  const API_BASE = (window.KLOUD_API_BASE || '').replace(/\/+$/, '');
  const CHAT_ENDPOINT = API_BASE + '/api/chat';

  const SUGERENCIAS_ES = [
    'Precios hosting',
    'Cómo pago',
    'VPN dispositivos',
    'Dominios .co vs .com',
    'SSL gratis',
    'Horario atención'
  ];
  const SUGERENCIAS_EN = [
    'Hosting prices',
    'How to pay',
    'VPN devices',
    '.co vs .com domains',
    'Free SSL',
    'Business hours'
  ];

  const CSS = `
/* ===== Kloud Chat Widget ===== */
#kc-root{--kc-primary:#38bdf8;--kc-bg:#0b0b0f;--kc-surface:#121218;--kc-text:#eaeef3;--kc-muted:#7a8290;--kc-border:#2a2f3a;--kc-radius:14px;font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;position:fixed;bottom:24px;right:24px;z-index:9999;pointer-events:none}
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
#kc-form{display:flex;gap:8px;padding:12px 16px;border-top:1px solid var(--kc-border);background:var(--kc-surface)}
#kc-input{flex:1;padding:12px 14px;border:1px solid var(--kc-border);background:var(--kc-bg);color:var(--kc-text);border-radius:10px;font-size:13.5px;outline:none;transition:border-color .15s}
#kc-input:focus{border-color:var(--kc-primary)}
#kc-input::placeholder{color:var(--kc-muted)}
#kc-send{width:44px;height:44px;border:0;background:var(--kc-primary);color:#000;border-radius:10px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:transform .1s}
#kc-send:hover{transform:scale(1.05)}
#kc-send:disabled{opacity:.5;cursor:not-allowed}
#kc-send svg{width:20px;height:20px}

/* Móvil: chat cerca del borde inferior derecho, panel más ancho */
@media (max-width: 480px){
  #kc-root{bottom:20px;right:20px}
  #kc-btn{width:52px;height:52px}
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
        bubble.innerHTML = markdown(buffer);
        root.querySelector('#kc-msgs').scrollTop = root.querySelector('#kc-msgs').scrollHeight;
      }
    } catch (err) {
      bubble.innerHTML = lang === 'en'
        ? 'The assistant is unavailable right now. Please try again later.'
        : 'El asistente no está disponible en este momento. Intenta de nuevo más tarde.';
    } finally {
      hideTyping(root);
      input.disabled = false;
      sendBtn.disabled = false;
      input.focus();
      sugerencias.style.display = 'flex';
    }
  }

  function init() {
    injectStyles();
    const root = createRoot();
    const panel = root.querySelector('#kc-panel');
    const btn = root.querySelector('#kc-btn');
    const close = root.querySelector('#kc-close');
    const form = root.querySelector('#kc-form');
    const input = root.querySelector('#kc-input');
    const sugerencias = root.querySelector('#kc-sugerencias');

    let currentLang = (window.KloudI18n?.getLang?.() || 'es');
    renderSugerencias(sugerencias, currentLang, text => sendMessage(root, text, currentLang));

    btn.onclick = () => {
      panel.classList.toggle('open');
      if (panel.classList.contains('open')) {
        input.focus();
      }
    };

    close.onclick = () => panel.classList.remove('open');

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
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
