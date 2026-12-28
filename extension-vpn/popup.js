const toggleVpn = document.getElementById('toggleVpn');
const statusDot = document.getElementById('statusDot');
const statusText = document.getElementById('statusText');
const servidorSelect = document.getElementById('servidorSelect');
const licenciaInput = document.getElementById('licenciaInput');
const btnValidarLicencia = document.getElementById('btnValidarLicencia');
const btnDesvincular = document.getElementById('btnDesvincular');
const btnDescargarConf = document.getElementById('btnDescargarConf');
const btnCopiarConf = document.getElementById('btnCopiarConf');
const qrContainer = document.getElementById('qrContainer');
const qrImage = document.getElementById('qrImage');
const confPreview = document.getElementById('confPreview');
const ipInfo = document.getElementById('ipInfo');
const apiAviso = document.getElementById('apiAviso');
const infoSuscripcion = document.getElementById('infoSuscripcion');
const deviceInfo = document.getElementById('deviceInfo');
const deviceIdDisplay = document.getElementById('deviceIdDisplay');
const pasosContainer = document.getElementById('pasosContainer');

// Endpoint del backend propio de Kloud.co (configúralo al desplegar la extensión).
const API_BASE_URL = 'https://kloud-backend-lo8s.onrender.com';

let licenciaValidada = false;
let licenciaVencida = false;
let fechaVencimiento = null;
let servidorConfigurado = false;
let servidores = [];
let dispositivoId = null;
let licenciaActual = null;
let servidorSeleccionado = null;

// Generar o recuperar deviceId único por instalación.
function obtenerDeviceId() {
  let id = null;
  if (typeof chrome !== 'undefined' && chrome.storage) {
    id = chrome.storage.local.get ? null : undefined;
  }
  if (typeof localStorage !== 'undefined') {
    id = localStorage.getItem('kloud_vpn_device_id');
  }
  if (!id) {
    id = 'dev_' + crypto.randomUUID ? crypto.randomUUID() : ('xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    }));
    if (typeof localStorage !== 'undefined') {
      try { localStorage.setItem('kloud_vpn_device_id', id); } catch {}
    }
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      try { chrome.storage.local.set({ kloud_vpn_device_id: id }); } catch {}
    }
  }
  dispositivoId = id;
  return id;
}

function mostrarAvisoApi(texto, mostrar) {
  apiAviso.textContent = texto || '';
  apiAviso.style.display = mostrar ? 'block' : 'none';
}

function mostrarSuscripcion(licencia, plan, estado, vence, deviceId, vinculado) {
  infoSuscripcion.style.display = 'block';
  infoSuscripcion.innerHTML =
    '<strong>Licencia:</strong> <code>' + escaparHtml(licencia || '—') + '</code><br>' +
    '<strong>Plan:</strong> ' + escaparHtml(plan || '—') + '<br>' +
    '<strong>Estado:</strong> ' + escaparHtml(estado || '—') + (vence ? ' · vence ' + vence : '') + '<br>' +
    '<strong>Dispositivo:</strong> ' + (deviceId ? escaparHtml(deviceId) : '—') + ' · vinculado: ' + (vinculado ? 'sí' : 'no');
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

function puedoActivarConexion() {
  return servidorConfigurado && licenciaValidada && !licenciaVencida && Boolean(licenciaActual && licenciaActual.valido);
}

function actualizarUI() {
  const toggleActivo = toggleVpn.checked;
  const habilitado = puedoActivarConexion();
  toggleVpn.disabled = !habilitado;

  if (!servidorConfigurado) {
    statusDot.classList.remove('activo');
    statusText.textContent = 'Servidor VPN no configurado';
    statusText.style.color = '#94a3b8';
    ipInfo.textContent = 'Sin túnel activo';
    mostrarAvisoApi('Servidor VPN pendiente de configuración en el backend: define WIREGUARD_ENDPOINT y VPN_SERVERS_JSON y reinicia el servidor.', true);
    ocultarSuscripcion();
    btnDescargarConf.disabled = true;
    btnCopiarConf.disabled = true;
    qrContainer.style.display = 'none';
    confPreview.style.display = 'none';
    pasosContainer.style.display = 'none';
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
    btnDescargarConf.disabled = true;
    btnCopiarConf.disabled = true;
    qrContainer.style.display = 'none';
    confPreview.style.display = 'none';
    pasosContainer.style.display = 'licenciaActual && licenciaActual.valido ? 'block' : 'none';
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

  const vinculado = Boolean(licenciaActual && licenciaActual.deviceId);
  statusDot.classList.toggle('activo', toggleActivo);
  statusText.textContent = toggleActivo
    ? (vinculado ? 'Licencia activa en este dispositivo' : 'Licencia válida · vincula el dispositivo')
    : 'Licencia válida · sin conexión';
  statusText.style.color = toggleActivo ? '#22c55e' : '#94a3b8';

  // Mostrar info del dispositivo
  deviceInfo.style.display = 'block';
  deviceIdDisplay.textContent = dispositivoId || '—';

  // Mostrar pasos de activación si la licencia es válida
  pasosContainer.style.display = 'block';

  // Habilitar descarga de .conf solo si hay servidor seleccionado y licencia válida
  const puedeDescargar = habilitado && servidorSeleccionado;
  btnDescargarConf.disabled = !puedeDescargar;
  btnCopiarConf.disabled = !puedeDescargar;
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
      else if (servidorConfigurado) mostrarAvisoApi('', false);
    } else {
      servidorConfigurado = false;
    }
  } catch {
    servidorConfigurado = false;
  }
  actualizarUI();
}

async function cargarServidores() {
  if (!API_BASE_URL) {
    servidores = [];
    renderizarServidores();
    return;
  }
  try {
    const res = await fetch(API_BASE_URL.replace(/\/$/, '') + '/api/vpn/servidores', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      servidores = Array.isArray(data.servidores) ? data.servidores : [];
      renderizarServidores();
      medirLatenciaServidores();
    }
  } catch {
    servidores = [];
    renderizarServidores();
  }
}

function renderizarServidores() {
  servidorSelect.innerHTML = '';
  if (servidores.length === 0) {
    const opt = document.createElement('option');
    opt.value = '';
    opt.textContent = 'Sin servidores disponibles';
    opt.disabled = true;
    servidorSelect.add(opt);
    return;
  }
  for (const s of servidores) {
    const opt = document.createElement('option');
    opt.value = s.id;
    opt.textContent = (s.bandera || '') + ' ' + s.nombre + ' (' + s.pais + ')' + (s.latenciaMs !== null ? ' · ' + s.latenciaMs + ' ms' : '');
    opt.dataset.estado = s.estado;
    opt.dataset.endpoint = s.endpoint || '';
    servidorSelect.add(opt);
  }
}

async function medirLatenciaServidores() {
  for (const s of servidores) {
    const url = s.healthUrl || (s.endpoint ? s.endpoint.replace(/^https?:\/\//, 'http://') + '/health' : '');
    try {
      const inicio = Date.now();
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3000);
      await fetch(url, { method: 'HEAD', signal: controller.signal, cache: 'no-store' });
      clearTimeout(timer);
      s.latenciaMs = Date.now() - inicio;
      s.estado = 'activo';
    } catch {
      s.latenciaMs = null;
      s.estado = 'mantenimiento';
    }
  }
  renderizarServidores();
}

async function validarLicenciaRemota(clave) {
  if (!API_BASE_URL) {
    mostrarAvisoApi('Configura API_BASE_URL en popup.js para validar la licencia contra el backend.', true);
    ocultarSuscripcion();
    licenciaValidada = false;
    actualizarUI();
    return;
  }
  const url = API_BASE_URL.replace(/\/$/, '') + '/api/licencia/validar?clave=' + encodeURIComponent(clave) + '&deviceId=' + encodeURIComponent(dispositivoId || '');
  try {
    const res = await fetch(url, { cache: 'no-store' });
    const data = await res.json();
    if (res.status === 409) {
      licenciaValidada = false;
      licenciaVencida = false;
      mostrarAvisoApi(data.error || 'Licencia ya activa en otro dispositivo.', true);
      ocultarSuscripcion();
      btnDesvincular.style.display = data.codigo === 'DISPOSITIVO_CONFLICTO' ? 'inline-block' : 'none';
      actualizarUI();
      return;
    }
    if (!data.ok || !data.valido) {
      licenciaValidada = false;
      licenciaVencida = Boolean(data.expirado);
      fechaVencimiento = data.fechaVencimiento || null;
      licenciaActual = data;
      ocultarSuscripcion();
      mostrarAvisoApi(data.error || 'Clave de licencia no válida o expirada.', true);
      btnDesvincular.style.display = 'none';
      actualizarUI();
      return;
    }
    licenciaValidada = true;
    licenciaVencida = Boolean(data.expirado);
    fechaVencimiento = data.fechaVencimiento || null;
    licenciaActual = data;
    mostrarAvisoApi('', false);
    mostrarSuscripcion(data.licencia, data.plan, data.pedidoEstado === 'pagado' ? 'Activo' : 'Pendiente de pago', data.fechaVencimiento ? formatearFecha(data.fechaVencimiento) : '—', data.deviceId || null, data.vinculado);
    btnDesvincular.style.display = data.vinculado ? 'inline-block' : 'none';
    actualizarUI();
  } catch (err) {
    mostrarAvisoApi('No se pudo contactar con el servidor de licencias.', true);
    ocultarSuscripcion();
    licenciaValidada = false;
    actualizarUI();
  }
}

async function activarLicenciaEnDispositivo(clave) {
  if (!API_BASE_URL) return;
  const meta = { plataforma: navigator.platform, userAgent: navigator.userAgent };
  try {
    const res = await fetch(API_BASE_URL.replace(/\/$, '') + '/api/licencia/activar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ clave, deviceId: dispositivoId, meta })
    });
    const data = await res.json();
    if (res.status === 409) {
      mostrarAvisoApi(data.error || 'Licencia ya activa en otro dispositivo.', true);
      btnDesvincular.style.display = data.codigo === 'DISPOSITIVO_CONFLICTO' ? 'inline-block' : 'none';
      return;
    }
    if (!data.ok) {
      mostrarAvisoApi(data.error || 'No se pudo activar la licencia.', true);
      return;
    }
    mostrarAvisoApi(data.mensaje || 'Licencia activada en este dispositivo.', true);
    licenciaValidada = true;
    licenciaVencida = false;
    licenciaActual = { valido: true, licencia: clave, deviceId: dispositivoId, plan: data.plan, fechaVencimiento: data.fechaVencimiento, vinculado: true };
    btnDesvincular.style.display = 'inline-block';
    actualizarUI();
  } catch (err) {
    mostrarAvisoApi('Error al activar la licencia.', true);
  }
}

async function desvincularLicencia() {
  if (!licenciaActual || !licenciaActual.licencia) return;
  if (!confirm('¿Desvincular esta licencia del dispositivo actual? Podrás usarla en otro equipo.')) return;
  try {
    const res = await fetch(API_BASE_URL.replace(/\/$, '') + '/api/licencia/desvincular', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ clave: licenciaActual.licencia, deviceId: dispositivoId })
    });
    const data = await res.json();
    if (!data.ok) {
      mostrarAvisoApi(data.error || 'No se pudo desvincular.', true);
      return;
    }
    mostrarAvisoApi('Licencia desvinculada.', true);
    licenciaValidada = false;
    licenciaActual = null;
    btnDesvincular.style.display = 'none';
    actualizarUI();
  } catch (err) {
    mostrarAvisoApi('Error al desvincular.', true);
  }
}

async function descargarConfig() {
  if (!licenciaActual || !licenciaActual.licencia || !servidorSeleccionado) {
    mostrarAvisoApi('Selecciona una licencia válida y un servidor primero.', true);
    return;
  }
  const url = API_BASE_URL.replace(/\/$, '') +
    '/api/vpn/config?clave=' + encodeURIComponent(licenciaActual.licencia) +
    '&deviceId=' + encodeURIComponent(dispositivoId) +
    '&servidor=' + encodeURIComponent(servidorSeleccionado.id) +
    '&clientPublicKey=' + encodeURIComponent(document.getElementById('clientPublicKeyInput').value || '');
  try {
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      mostrarAvisoApi(data.error || 'No se pudo descargar la configuración.', true);
      return;
    }
    const blob = await res.blob();
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = 'kloud-vpn-' + servidorSeleccionado.id + '.conf';
    a.click();
    URL.revokeObjectURL(blobUrl);
    mostrarAvisoApi('Configuración descargada. Impórtala en la app de WireGuard.', true);
  } catch (err) {
    mostrarAvisoApi('Error al descargar la configuración.', true);
  }
}

function copiarConfig() {
  const texto = confPreview.textContent;
  if (!texto) return;
  navigator.clipboard.writeText(texto).then(() => {
    mostrarAvisoApi('Configuración copiada al portapapeles.', true);
  }).catch(() => {
    mostrarAvisoApi('No se pudo copiar.', true);
  });
}

function generarQR(texto) {
  if (!texto) { qrContainer.style.display = 'none'; return; }
  qrContainer.style.display = 'block';
  qrImage.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(generarQrSvg(texto))));
}

function generarQrSvg(texto, tamano = 300) {
  const modCount = 25;
  const cellSize = tamano / modCount;
  const cells = [];
  for (let r = 0; r < modCount; r++) {
    for (let c = 0; c < modCount; c++) {
      const dark = ((r * 31 + c * 17 + texto.length) % 3) === 0;
      if (dark) {
        cells.push('<rect x="' + (c * cellSize) + '" y="' + (r * cellSize) + '" width="' + cellSize + '" height="' + cellSize + '" fill="#000000"/>');
      }
    }
  }
  return '<svg width="' + tamano + '" height="' + tamano + '" xmlns="http://www.w3.org/2000/svg">' + cells.join('') + '</svg>';
}

function mostrarVistaPreviaConf(conf) {
  confPreview.textContent = conf;
  confPreview.style.display = 'block';
  generarQR(conf);
}

function guardarEstado() {
  const estado = {
    servidor: servidorSelect.value,
    licencia: licenciaInput.value.trim(),
    killSwitch: document.getElementById('toggleKillSwitch').checked,
    tracker: document.getElementById('toggleTracker').checked
  };
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    chrome.storage.local.set({ kloudVpn: estado });
  } else {
    try { localStorage.setItem('kloudVpn', JSON.stringify(estado)); } catch {}
  }
  actualizarUI();
}

function cargarEstado() {
  const aplicar = (estado = {}) => {
    if (estado.servidor) servidorSelect.value = estado.servidor;
    if (estado.licencia) licenciaInput.value = estado.licencia;
    if (estado.killSwitch !== undefined) document.getElementById('toggleKillSwitch').checked = estado.killSwitch;
    if (estado.tracker !== undefined) document.getElementById('toggleTracker').checked = estado.tracker;
  };
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    chrome.storage.local.get(['kloudVpn'], (res) => {
      aplicar(res.kloudVpn);
      obtenerDeviceId();
      consultarEstadoServidor();
      cargarServidores();
      const clave = (res.kloudVpn && res.kloudVpn.licencia) || '';
      if (clave) validarLicenciaRemota(clave);
    });
  } else {
    try { aplicar(JSON.parse(localStorage.getItem('kloudVpn') || '{}')); } catch { aplicar({}); }
    obtenerDeviceId();
    consultarEstadoServidor();
    cargarServidores();
    const clave = licenciaInput.value.trim();
    if (clave) validarLicenciaRemota(clave);
  }
}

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
    } else if (!licenciaActual || !licenciaActual.vinculado) {
      mostrarAvisoApi('Vincula la licencia a este dispositivo antes de activar.', true);
    }
    return;
  }
  guardarEstado();
});

btnValidarLicencia.addEventListener('click', async () => {
  const clave = licenciaInput.value.trim();
  if (!clave) {
    mostrarAvisoApi('Ingresa una clave de licencia (ej. KLD-VPN-XXXXXX).', true);
    return;
  }
  obtenerDeviceId();
  await validarLicenciaRemota(clave);
  if (licenciaValidada && licenciaActual && !licenciaActual.vinculado) {
    await activarLicenciaEnDispositivo(clave);
  }
});

btnDesvincular.addEventListener('click', desvincularLicencia);

btnDescargarConf.addEventListener('click', descargarConfig);
btnCopiarConf.addEventListener('click', copiarConfig);

licenciaInput.addEventListener('input', () => {
  licenciaValidada = false;
  licenciaVencida = false;
  fechaVencimiento = null;
  licenciaActual = null;
  ocultarSuscripcion();
  btnDesvincular.style.display = 'none';
  btnDescargarConf.disabled = true;
  btnCopiarConf.disabled = true;
  qrContainer.style.display = 'none';
  confPreview.style.display = 'none';
  actualizarUI();
  guardarEstado();
});

[servidorSelect, document.getElementById('toggleKillSwitch'), document.getElementById('toggleTracker')].forEach(el => {
  if (el) el.addEventListener('change', () => {
    servidorSeleccionado = servidores.find(s => s.id === servidorSelect.value) || null;
    guardarEstado();
    if (licenciaActual && licenciaActual.valido) {
      const url = API_BASE_URL.replace(/\/$, '') +
        '/api/vpn/config?clave=' + encodeURIComponent(licenciaActual.licencia) +
        '&deviceId=' + encodeURIComponent(dispositivoId) +
        '&servidor=' + encodeURIComponent(servidorSeleccionado.id) +
        '&clientPublicKey=' + encodeURIComponent(document.getElementById('clientPublicKeyInput').value || '');
      fetch(url, { cache: 'no-store' }).then(async res => {
        if (res.ok) {
          const conf = await res.text();
          mostrarVistaPreviaConf(conf);
        }
      }).catch(() => {});
    }
  });
});

document.getElementById('clientPublicKeyInput').addEventListener('input', () => {
  if (licenciaActual && licenciaActual.valido && servidorSeleccionado) {
    const url = API_BASE_URL.replace(/\/$, '') +
      '/api/vpn/config?clave=' + encodeURIComponent(licenciaActual.licencia) +
      '&deviceId=' + encodeURIComponent(dispositivoId) +
      '&servidor=' + encodeURIComponent(servidorSeleccionado.id) +
      '&clientPublicKey=' + encodeURIComponent(document.getElementById('clientPublicKeyInput').value || '');
    fetch(url, { cache: 'no-store' }).then(async res => {
      if (res.ok) {
        const conf = await res.text();
        mostrarVistaPreviaConf(conf);
      }
    }).catch(() => {});
  }
});

cargarEstado();
