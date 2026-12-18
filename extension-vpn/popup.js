const toggleVpn = document.getElementById('toggleVpn');
const statusDot = document.getElementById('statusDot');
const statusText = document.getElementById('statusText');
const servidorSelect = document.getElementById('servidorSelect');
const licenciaInput = document.getElementById('licenciaInput');
const toggleKillSwitch = document.getElementById('toggleKillSwitch');
const toggleTracker = document.getElementById('toggleTracker');
const ipInfo = document.getElementById('ipInfo');

function actualizarUI(activo, servidor) {
  statusDot.classList.toggle('activo', activo);
  statusText.textContent = activo ? `Conectado · ${servidor}` : 'Desconectado';
  statusText.style.color = activo ? '#22c55e' : '#94a3b8';
  ipInfo.textContent = activo
    ? `IP protegida: 10.8.0.2 · ${servidor}`
    : 'Conexión sin cifrar · Activa la VPN';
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
  actualizarUI(estado.activo, estado.servidor);
}

function cargarEstado() {
  const aplicar = (estado = {}) => {
    toggleVpn.checked = Boolean(estado.activo);
    if (estado.servidor) servidorSelect.value = estado.servidor;
    if (estado.licencia) licenciaInput.value = estado.licencia;
    if (estado.killSwitch !== undefined) toggleKillSwitch.checked = estado.killSwitch;
    if (estado.tracker !== undefined) toggleTracker.checked = estado.tracker;
    actualizarUI(toggleVpn.checked, servidorSelect.value);
  };

  if (typeof chrome !== 'undefined' && chrome.storage) {
    chrome.storage.local.get(['kloudVpn'], (res) => aplicar(res.kloudVpn));
  } else {
    try {
      aplicar(JSON.parse(localStorage.getItem('kloudVpn') || '{}'));
    } catch {
      aplicar({});
    }
  }
}

[toggleVpn, servidorSelect, toggleKillSwitch, toggleTracker].forEach(el => {
  el.addEventListener('change', guardarEstado);
});
licenciaInput.addEventListener('input', guardarEstado);

cargarEstado();
