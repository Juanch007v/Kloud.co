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
// Quedar vacío desactiva la validación remota (solo clave guardada localmente).
const API_BASE_URL = '';

let licenciaValidada = false;   // validada contra el servidor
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

function actualizarUI() {
  const toggleActivo = toggleVpn.checked;

  if (!servidorConfigurado) {
    statusDot.classList.remove('activo');
    statusText.textContent = 'Servidor VPN no configurado';
    statusText.style.color = '#94a3b8';
    ipInfo.textContent = 'Sin túnel activo · Pendiente de configuración en el servidor';
    toggleVpn.disabled = true;
    mostrarAvisoApi('Configuración pendiente: no hay un servidor VPN (WireGuard) configurado en este entorno. Define WIREGUARD_ENDPOINT en el backend y reinícialo. La extensión no establece túneles por sí sola.', true);
    return;
  }

  mostrarAvisoApi('', false);

  if (!licenciaValidada) {
    statusDot.classList.remove('activo');
    statusText.textContent = 'Licencia no validada';
    statusText.style.color = '#94a3b8';
    ipInfo.textContent = 'Sin túnel activo';
    toggleVpn.disabled = false;
    return;
  }

  if (licenciaVencida) {
    statusDot.classList.remove('activo');
    statusText.textContent = 'Licencia vencida';
    statusText.style.color = '#fca5a5';
    ipInfo.textContent = 'Sin túnel activo · Renueva la licencia';
    toggleVpn.disabled = false;
    return;
  }

  // Licencia válida y servidor configurado: el toggle es una preferencia local.
  // La app de extensión NO crea túneles; el enrutamiento real lo hace el servidor WireGuard.
  statusDot.classList.toggle('activo', toggleActivo);
  statusText.textContent = toggleActivo ? 'Licencia válida · switch activado' : 'Licencia válida · desconectado';
  statusText.style.color = toggleActivo ? '#22c55e' : '#94a3b8';
  ipInfo.textContent = toggleActivo
    ? 'Servidor seleccionado: ' + servidorSelect.value + ' (no hay túnel real en el navegador)'
    : 'Sin túnel activo';
  toggleVpn.disabled = false;
}

async function consultarEstadoServidor() {
  if (!API_BASE_URL) {
    // Sin backend configurado: no se puede validar licencias ni saber el estado del servidor.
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
    mostrarAvisoApi('Configura API_BASE_URL en popup.js para validar la licencia contra el servidor.', true);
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

btnValidarLicencia.addEventListener('click', () => {
  const clave = licenciaInput.value.trim();
  if (!clave) {
    mostrarAvisoApi('Ingresa una clave de licencia (ej. KLD-VPN-XXXXXX).', true);
    return;
  }
  validarLicenciaRemota(clave);
});

licenciaInput.addEventListener('input', () => {
  // Al cambiar la clave manualmente se invalida hasta confirmar contra el servidor.
  licenciaValidada = false;
  licenciaVencida = false;
  ocultarSuscripcion();
  actualizarUI();
  guardarEstado();
});

[toggleVpn, servidorSelect, toggleKillSwitch, toggleTracker].forEach(el => {
  el.addEventListener('change', guardarEstado);
});

cargarEstado();
