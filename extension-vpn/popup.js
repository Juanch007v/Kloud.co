const toggleVpn = document.getElementById('toggleVpn');
const statusDot = document.getElementById('statusDot');
const statusText = document.getElementById('statusText');
const servidorSelect = document.getElementById('servidorSelect');
const licenciaInput = document.getElementById('licenciaInput');
const btnValidarLicencia = document.getElementById('btnValidarLicencia');
const toggleKillSwitch = document.getElementById('toggleKillSwitch');
const toggleTracker = document.getElementById('toggleTracker');
const ipInfo = document.getElementById('ipInfo');
const apiAviso = document.getElementById('apiAviso');
const infoSuscripcion = document.getElementById('infoSuscripcion');

// Endpoint del backend propio de Kloud.co (configúralo al desplegar la extensión).
const API_BASE_URL = '';

let licenciaValidada = false;
let licenciaVencida = false;
let fechaVencimiento = null;
let servidorConfigurado = false;

function mostrarAvisoApi(texto, mostrar) {
  apiAviso.textContent = texto || '';
  apiAviso.style.display = mostrar ? 'block' : 'none';
}

function mostrarSuscripcion(licencia, plan, estado, vence) {
  infoSuscripcion.style.display = 'block';
  infoSuscripcion.innerHTML =
    '<strong>Licencia:</strong> <code>' + escaparHtml(licencia || '—') + '</code><br>' +
    '<strong>Plan:</strong> ' + escaparHtml(plan || '—') + '<br>' +
    '<strong>Estado:</strong> ' + escaparHtml(estado || '—') + (vence ? ' · vence ' + vence : '');
}

function ocultarSuscripcion() {
  infoSuscripcion.style.display = 'none';
}

function escaparHtml(texto) {
  return String(texto == null ? '' : texto)
    .replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function formatearFecha(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleDateString('es-CO', { year: 'numeric', month: '2-digit', day: '2-digit' });
  } catch { return iso; }
}

// Devuelve true si el toggle de conexión puede permanecer activado.
function puedoActivarConexion() {
  return servidorConfigurado && licenciaValidada && !licenciaVencida;
}

function actualizarUI() {
  const toggleActivo = toggleVpn.checked;
  const habilitado = puedoActivarConexion();

  // Nunca afirmar túnel real ni IP/servidor fijo. El navegador no conecta a nada.
  toggleVpn.disabled = !habilitado;

  if (!servidorConfigurado) {
    statusDot.classList.remove('activo');
    statusText.textContent = 'Servidor VPN no configurado';
    statusText.style.color = '#94a3b8';
    ipInfo.textContent = 'Sin túnel activo';
    mostrarAvisoApi('Servidor VPN pendiente de configuración en el backend: define WIREGUARD_ENDPOINT y reinicia el servidor. La extensión no establece túneles por sí sola.', true);
    ocultarSuscripcion();
    return;
  }

  mostrarAvisoApi('', false);

  if (!licenciaValidada) {
    statusDot.classList.remove('activo');
    statusText.textContent = 'Licencia no validada';
    statusText.style.color = '#94a3b8';
    ipInfo.textContent = 'Sin túnel activo';
    mostrarAvisoApi('Ingresa una clave de licencia válida (formato KLD-VPN-XXXXXX) y pulsa Validar.', true);
    ocultarSuscripcion();
    return;
  }

  if (licenciaVencida) {
    statusDot.classList.remove('activo');
    statusText.textContent = 'Licencia vencida';
    statusText.style.color = '#fca5a5';
    ipInfo.textContent = 'Sin túnel activo';
    mostrarAvisoApi('Tu licencia de VPN ha vencido. Renueva para poder activar la conexión.', true);
    return;
  }

  // Licencia válida y servidor configurado: solo entonces se permite el switch.
  // El switch es una preferencia local; el túnel real lo establece el servidor WireGuard, nunca este navegador.
  statusDot.classList.toggle('activo', toggleActivo);
  statusText.textContent = toggleActivo ? 'Licencia válida · switch activado (local)' : 'Licencia válida · sin conexión';
  statusText.style.color = toggleActivo ? '#22c55e' : '#94a3b8';
  ipInfo.textContent = 'Sin túnel activo';
  ocultarSuscripcion();
}

async function consultarEstadoServidor() {
  if (!API_BASE_URL) {
    servidorConfigurado = false;
    actualizarUI();
    return;
  }
  try {
    const res = await fetch(API_BASE_URL.replace(/\/$/, '') + '/api/vpn/estado-servidor', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      servidorConfigurado = Boolean(data.configurada);
      if (!servidorConfigurado && data.aviso) mostrarAvisoApi(data.aviso, true);
    } else {
      servidorConfigurado = false;
    }
  } catch {
    servidorConfigurado = false;
  }
  actualizarUI();
}

async function validarLicenciaRemota(clave) {
  if (!API_BASE_URL) {
    mostrarAvisoApi('Configura API_BASE_URL en popup.js para validar la licencia contra el backend.', true);
    ocultarSuscripcion();
    licenciaValidada = false;
    actualizarUI();
    return;
  }
  try {
    const res = await fetch(API_BASE_URL.replace(/\/$/, '') + '/api/licencia/validar?clave=' + encodeURIComponent(clave), { cache: 'no-store' });
    const data = await res.json();
    if (!data.ok || !data.valido) {
      licenciaValidada = false;
      licenciaVencida = Boolean(data.expirado);
      fechaVencimiento = data.fechaVencimiento || null;
      ocultarSuscripcion();
      mostrarAvisoApi(data.error || 'Clave de licencia no válida o expirada.', true);
      actualizarUI();
      return;
    }
    licenciaValidada = true;
    licenciaVencida = Boolean(data.expirado);
    fechaVencimiento = data.fechaVencimiento || null;
    mostrarAvisoApi('', false);
    mostrarSuscripcion(data.licencia, data.plan, data.pedidoEstado === 'pagado' ? 'Activo' : 'Pendiente de pago', data.fechaVencimiento ? formatearFecha(data.fechaVencimiento) : '—');
    actualizarUI();
  } catch (err) {
    mostrarAvisoApi('No se pudo contactar con el servidor de licencias.', true);
    ocultarSuscripcion();
    licenciaValidada = false;
    actualizarUI();
  }
}

function guardarEstado() {
  const estado = {
    activo: toggleVpn.checked,
    servidor: servidorSelect.value,
    licencia: licenciaInput.value.trim(),
    killSwitch: toggleKillSwitch.checked,
    tracker: toggleTracker.checked
  };
  if (typeof chrome !== 'undefined' && chrome.storage) {
    chrome.storage.local.set({ kloudVpn: estado });
  } else {
    localStorage.setItem('kloudVpn', JSON.stringify(estado));
  }
  actualizarUI();
}

function cargarEstado() {
  const aplicar = (estado = {}) => {
    toggleVpn.checked = Boolean(estado.activo);
    if (estado.servidor) servidorSelect.value = estado.servidor;
    if (estado.licencia) licenciaInput.value = estado.licencia;
    if (estado.killSwitch !== undefined) toggleKillSwitch.checked = estado.killSwitch;
    if (estado.tracker !== undefined) toggleTracker.checked = estado.tracker;
  };

  if (typeof chrome !== 'undefined' && chrome.storage) {
    chrome.storage.local.get(['kloudVpn'], (res) => {
      aplicar(res.kloudVpn);
      consultarEstadoServidor();
      const clave = (res.kloudVpn && res.kloudVpn.licencia) || '';
      if (clave) validarLicenciaRemota(clave);
    });
  } else {
    try {
      aplicar(JSON.parse(localStorage.getItem('kloudVpn') || '{}'));
    } catch { aplicar({}); }
    consultarEstadoServidor();
    const clave = licenciaInput.value.trim();
    if (clave) validarLicenciaRemota(clave);
  }
}

// Si el usuario intenta activar el switch sin cumplir requisitos, se revierte y se avisa.
toggleVpn.addEventListener('change', () => {
  if (!puedoActivarConexion()) {
    toggleVpn.checked = false;
    guardarEstado();
    if (!servidorConfigurado) {
      mostrarAvisoApi('Servidor VPN pendiente de configuración en el backend.', true);
    } else if (!licenciaValidada) {
      mostrarAvisoApi('Ingresa una clave de licencia válida antes de activar.', true);
    } else if (licenciaVencida) {
      mostrarAvisoApi('Licencia vencida. Renueva para poder activar.', true);
    }
    return;
  }
  guardarEstado();
});

btnValidarLicencia.addEventListener('click', () => {
  const clave = licenciaInput.value.trim();
  if (!clave) {
    mostrarAvisoApi('Ingresa una clave de licencia (ej. KLD-VPN-XXXXXX).', true);
    return;
  }
  validarLicenciaRemota(clave);
});

licenciaInput.addEventListener('input', () => {
  licenciaValidada = false;
  licenciaVencida = false;
  fechaVencimiento = null;
  ocultarSuscripcion();
  actualizarUI();
  guardarEstado();
});

[servidorSelect, toggleKillSwitch, toggleTracker].forEach(el => {
  el.addEventListener('change', guardarEstado);
});

cargarEstado();
