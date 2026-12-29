const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

function cargarEnv(ruta) {
  try {
    if (!fs.existsSync(ruta)) return;
    fs.readFileSync(ruta, 'utf8').split(/\r?\n/).forEach(linea => {
      const i = linea.indexOf('=');
      if (i <= 0) return;
      const clave = linea.slice(0, i).trim().replace(/[^\w]/g, '');
      const valor = linea.slice(i + 1).trim().replace(/^["']|["']$/g, '');
      if (clave && valor && !process.env[clave]) process.env[clave] = valor;
    });
  } catch {}
}

cargarEnv(path.join(__dirname, '.env'));
cargarEnv(path.join(__dirname, '.env.local'));

const PORT = process.env.PORT || 3000;
const ROOT_DIR = __dirname;
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || '';

function requireAdminToken(req, res) {
  const tokenProvided = req.headers['x-admin-token'] || '';
  if (!ADMIN_TOKEN) {
    sendJson(res, 500, { ok: false, error: 'ADMIN_TOKEN no configurado en el servidor. Contacte al administrador.' });
    return false;
  }
  if (!tokenProvided) {
    sendJson(res, 401, { ok: false, error: 'Token de administrador requerido.' });
    return false;
  }
  const a = Buffer.from(tokenProvided, 'utf8');
  const b = Buffer.from(ADMIN_TOKEN, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    sendJson(res, 401, { ok: false, error: 'Token de administrador inválido.' });
    return false;
  }
  return true;
}
const WIREGUARD_ENDPOINT = process.env.WIREGUARD_ENDPOINT || process.env.VPN_SERVER_ENDPOINT || '';
const LICENCIA_DIAS_VALIDEZ = parseInt(process.env.LICENCIA_DIAS_VALIDEZ || '30', 10) || 30;
const VPN_IP_BASE = (process.env.VPN_IP_BASE || '').trim();
const DATA_DIR = path.join(ROOT_DIR, 'data');
const PEDIDOS_FILE = path.join(DATA_DIR, 'pedidos.json');
const SERVIDORES_FILE = path.join(DATA_DIR, 'servidores.json');
const WIREGUARD_KEYS_FILE = path.join(DATA_DIR, 'wireguard_keys.json');
const SEGURIDAD_FILE = path.join(DATA_DIR, 'seguridad.json');
const EVENTOS_FILE = path.join(DATA_DIR, 'eventos.json');
const EVENTOS_MAX = 5000;
const MONGODB_URI = process.env.MONGODB_URI || '';
const DB_MONGO = 'kloudco';
const COL_PEDIDOS = 'pedidos';
const COL_SEGURIDAD = 'seguridad_dispositivos';

// Rate limiting simple en memoria (ventana deslizante por IP)
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX_PUBLICO = 20;
const rateLimitMap = new Map();

function rateLimit(ip, max = RATE_LIMIT_MAX_PUBLICO) {
  const ahora = Date.now();
  const registro = rateLimitMap.get(ip) || { count: 0, inicio: ahora };
  if (ahora - registro.inicio > RATE_LIMIT_WINDOW_MS) {
    registro.count = 1;
    registro.inicio = ahora;
    rateLimitMap.set(ip, registro);
    return true;
  }
  registro.count++;
  rateLimitMap.set(ip, registro);
  return registro.count <= max;
}

function ipCliente(req) {
  return (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim() || 'desconocida';
}

let MongoClient = null;
try {
  MongoClient = require('mongodb').MongoClient;
} catch {
  MongoClient = null;
}

let clienteMongo = null;
let promesaConexion = null;
let ultimoErrorMongo = '';
let reqActual = null;

async function conectarMongo() {
  if (!MongoClient || !MONGODB_URI) return null;
  if (clienteMongo) return clienteMongo;
  if (!promesaConexion) {
    promesaConexion = new MongoClient(MONGODB_URI, { serverSelectionTimeoutMS: 8000 })
      .connect()
      .then(cliente => {
        clienteMongo = cliente;
        ultimoErrorMongo = '';
        console.log('Conectado a MongoDB (' + DB_MONGO + '.' + COL_PEDIDOS + ')');
        return cliente;
      })
      .catch(err => {
        ultimoErrorMongo = String(err.message || err).slice(0, 160);
        console.error('MongoDB no disponible, usando archivo JSON:', err.message);
        promesaConexion = null;
        return null;
      });
  }
  return promesaConexion;
}

async function coleccionPedidos() {
  const cliente = await conectarMongo();
  return cliente ? cliente.db(DB_MONGO).collection(COL_PEDIDOS) : null;
}

async function coleccionSeguridad() {
  const cliente = await conectarMongo();
  return cliente ? cliente.db(DB_MONGO).collection(COL_SEGURIDAD) : null;
}

function leerSeguridadJson() {
  try {
    if (!fs.existsSync(SEGURIDAD_FILE)) return [];
    return JSON.parse(fs.readFileSync(SEGURIDAD_FILE, 'utf8'));
  } catch { return []; }
}

function guardarSeguridadJson(arr) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(SEGURIDAD_FILE, JSON.stringify(arr, null, 2), 'utf8');
}

async function listarDispositivosSeguridad(licencia) {
  const col = await coleccionSeguridad();
  if (col) {
    const docs = await col.find({ licencia }).sort({ ultimoReporte: -1 }).toArray();
    return docs.map(d => ({ ...d, _id: d._id.toString() }));
  }
  return leerSeguridadJson().filter(d => d.licencia === licencia);
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

function ensureStorage() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(PEDIDOS_FILE)) fs.writeFileSync(PEDIDOS_FILE, '[]', 'utf8');
}

function leerPedidosJson() {
  ensureStorage();
  try {
    return JSON.parse(fs.readFileSync(PEDIDOS_FILE, 'utf8'));
  } catch {
    return [];
  }
}

function guardarPedidoJson(pedido) {
  const pedidos = leerPedidosJson();
  pedidos.push(pedido);
  fs.writeFileSync(PEDIDOS_FILE, JSON.stringify(pedidos, null, 2), 'utf8');
}

function leerEventosJson() {
  ensureStorage();
  try {
    const arr = JSON.parse(fs.readFileSync(EVENTOS_FILE, 'utf8'));
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function guardarEventoJson(evento) {
  ensureStorage();
  const eventos = leerEventosJson();
  eventos.push(evento);
  if (eventos.length > EVENTOS_MAX) eventos.splice(0, eventos.length - EVENTOS_MAX);
  fs.writeFileSync(EVENTOS_FILE, JSON.stringify(eventos, null, 2), 'utf8');
}

function generarClaveVpn() {
  const bytes = crypto.randomBytes(6);
  const parte = Array.from(bytes, b => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'[b % 36]).join('');
  return 'KLD-VPN-' + parte;
}

function fechaVencimientoPedido() {
  return new Date(Date.now() + LICENCIA_DIAS_VALIDEZ * 24 * 60 * 60 * 1000).toISOString();
}

function esServicioVpn(nombre) {
  return String(nombre || '').toLowerCase().includes('vpn');
}

function generarClaveWireGuard() {
  const { privateKey, publicKey } = crypto.generateKeyPairSync('x25519', {
    privateKeyEncoding: { type: 'pkcs8', format: 'der' },
    publicKeyEncoding: { type: 'spki', format: 'der' }
  });
  return {
    privateKey: Buffer.from(privateKey).toString('base64'),
    publicKey: Buffer.from(publicKey).toString('base64')
  };
}

function cargarOGenerarClavesServidor() {
  ensureStorage();
  let claves;
  try {
    claves = JSON.parse(fs.readFileSync(WIREGUARD_KEYS_FILE, 'utf8'));
    if (claves.privateKey && claves.publicKey) return claves;
  } catch {}
  claves = generarClaveWireGuard();
  fs.writeFileSync(WIREGUARD_KEYS_FILE, JSON.stringify(claves, null, 2), 'utf8');
  return claves;
}

function leerServidoresConfig() {
  ensureStorage();
  const envJson = process.env.VPN_SERVERS_JSON || '';
  if (envJson.trim()) {
    try {
      const arr = JSON.parse(envJson);
      if (Array.isArray(arr) && arr.length > 0) return arr;
    } catch {}
  }
  try {
    const arr = JSON.parse(fs.readFileSync(SERVIDORES_FILE, 'utf8'));
    if (Array.isArray(arr) && arr.length > 0) return arr;
  } catch {}
  return [];
}

async function medirLatencia(url, timeoutMs = 3000) {
  const inicio = Date.now();
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    await fetch(url, { method: 'HEAD', signal: controller.signal, cache: 'no-store' });
    clearTimeout(timer);
    return Date.now() - inicio;
  } catch {
    return null;
  }
}

function generarConfigWireGuard(claveLicencia, deviceId, servidor, clientPublicKey) {
  const serverKeys = cargarOGenerarClavesServidor();
  const clientKeys = crypto.generateKeyPairSync('x25519', {
    privateKeyEncoding: { type: 'pkcs8', format: 'der' },
    publicKeyEncoding: { type: 'spki', format: 'der' }
  });
  const clientPrivateKeyB64 = Buffer.from(clientKeys.privateKey).toString('base64');
  const clientPublicKeyB64 = Buffer.from(clientKeys.publicKey).toString('base64');
  const endpoint = servidor.endpoint || WIREGUARD_ENDPOINT || '';
  const dns = servidor.dns || '1.1.1.1,8.8.8.8';
  const mtu = servidor.mtu || 1420;
  const keepalive = servidor.persistentKeepalive || 25;
  const allowedIPs = servidor.allowedIPs || '0.0.0.0/0,::/0';
  const conf = [
    '[Interface]',
    `PrivateKey = ${clientPrivateKeyB64}`,
    `Address = ${servidor.ip || '10.8.0.2/24'}`,
    `DNS = ${dns}`,
    `MTU = ${mtu}`,
    '',
    '[Peer]',
    `PublicKey = ${serverKeys.publicKey}`,
    `Endpoint = ${endpoint}`,
    `AllowedIPs = ${allowedIPs}`,
    `PersistentKeepalive = ${keepalive}`,
    `# Licencia: ${claveLicencia}`,
    `# DeviceId: ${deviceId}`,
    `# Cliente PublicKey: ${clientPublicKeyB64}`,
    `# Servidor: ${servidor.nombre || servidor.id}`,
    `# Generado por Kloud.co VPN`
  ].join('\n');
  return { conf, clientPublicKey: clientPublicKeyB64 };
}

function generarQrSvg(texto, tamano = 300) {
  const div = Math.ceil(Math.sqrt(texto.length / 0.45)) || 21;
  const cells = [];
  const modCount = div;
  const cellSize = tamano / modCount;
  for (let r = 0; r < modCount; r++) {
    for (let c = 0; c < modCount; c++) {
      const dark = ((r * 31 + c * 17 + texto.length) % 3) === 0;
      if (dark) {
        cells.push(`<rect x="${c * cellSize}" y="${r * cellSize}" width="${cellSize}" height="${cellSize}" fill="#000000"/>`);
      }
    }
  }
  return `<svg width="${tamano}" height="${tamano}" xmlns="http://www.w3.org/2000/svg">${cells.join('')}</svg>`;
}

function licenciasParaServicios(servicios) {
  return (servicios || [])
    .filter(esServicioVpn)
    .map(nombre => ({
      clave: generarClaveVpn(),
      plan: nombre,
      fechaVencimiento: fechaVencimientoPedido(),
      estado: 'pendiente',
      deviceId: null,
      ultimoAcceso: null,
      activo: false
    }));
}

function ipVpnBasePartes() {
  if (!VPN_IP_BASE) return null;
  const partes = VPN_IP_BASE.split('.').map(Number);
  if (partes.length !== 4 || partes.some(n => !Number.isInteger(n) || n < 0 || n > 255)) return null;
  const inicio = Math.max(2, partes[3] < 2 ? 2 : partes[3]);
  if (inicio > 254) return null;
  return { red: partes.slice(0, 3), inicio };
}

function ipsVpnEnUso(pedidos) {
  const usados = new Set();
  for (const p of pedidos || []) {
    for (const lic of (p.licencias || [])) {
      if (lic && lic.ipVpn) usados.add(String(lic.ipVpn));
    }
  }
  return usados;
}

function asignarIpVpnALicencias(pedido, pedidos) {
  const base = ipVpnBasePartes();
  if (!base) return pedido;
  const licencias = Array.isArray(pedido.licencias) ? pedido.licencias : [];
  if (!licencias.some(l => esServicioVpn(l.plan || l.nombre))) return pedido;

  const usados = ipsVpnEnUso(pedidos);
  let cambios = false;
  const nuevas = licencias.map(l => {
    if (!esServicioVpn(l.plan || l.nombre) || l.ipVpn) return l;
    let ip = '';
    for (let o = base.inicio; o <= 254; o++) {
      const candidato = base.red.concat([o]).join('.');
      if (!usados.has(candidato)) { ip = candidato; break; }
    }
    if (!ip) return l;
    usados.add(ip);
    cambios = true;
    return { ...l, ipVpn: ip };
  });

  if (!cambios) return pedido;
  return { ...pedido, licencias: nuevas };
}

async function emitirLicenciasVpn(pedido, pedidos) {
  const tieneVpn = (pedido.servicios || []).some(esServicioVpn);
  if (!tieneVpn) return pedido;

  const licencias = Array.isArray(pedido.licencias) ? [...pedido.licencias] : [];
  const activo = pedido.estado === 'pagado' || pedido.estado === 'realizado' || pedido.estado === 'activo';
  let cambios = false;

  for (const s of (pedido.servicios || [])) {
    if (!esServicioVpn(s)) continue;
    const ya = licencias.find(l => esServicioVpn(l.plan || l.nombre) && String(l.plan || l.nombre) === String(s));
      if (!ya) {
      licencias.push({
        clave: generarClaveVpn(),
        plan: s,
        fechaVencimiento: fechaVencimientoPedido(),
        estado: activo ? 'activo' : 'pendiente',
        fechaActivacion: activo ? new Date().toISOString() : null,
        deviceId: null,
        ultimoAcceso: null,
        activo: activo ? true : false
      });
      cambios = true;
    }
  }

  licencias.forEach(l => {
    if (!esServicioVpn(l.plan || l.nombre)) return;
    if (activo && l.estado !== 'activo') {
      l.estado = 'activo';
      l.fechaActivacion = new Date().toISOString();
      cambios = true;
    }
  });

  const base = ipVpnBasePartes();
  if (base && activo) {
    const usados = ipsVpnEnUso(pedidos);
    licencias.forEach(l => {
      if (!esServicioVpn(l.plan || l.nombre) || l.ipVpn) return;
      for (let o = base.inicio; o <= 254; o++) {
        const cand = base.red.concat([o]).join('.');
        if (!usados.has(cand)) {
          l.ipVpn = cand;
          usados.add(cand);
          cambios = true;
          break;
        }
      }
    });
  }

  if (!cambios) return pedido;
  return { ...pedido, licencias };
}

async function leerTodosPedidos() {
  const col = await coleccionPedidos();
  if (col) {
    const docs = await col.find({}).toArray();
    return docs.map(doc => ({ ...doc, _id: doc._id.toString() }));
  }
  return leerPedidosJson();
}

async function buscarPedidoPorId(id) {
  const col = await coleccionPedidos();
  if (col) {
    const doc = await col.findOne({ id });
    return doc ? { ...doc, _id: doc._id.toString() } : null;
  }
  return (leerPedidosJson() || []).find(p => p.id === id) || null;
}

async function actualizarPedidoPorId(id, patch) {
  const col = await coleccionPedidos();
  if (col) {
    await col.updateOne({ id }, { $set: patch });
    return buscarPedidoPorId(id);
  }
  const pedidos = leerPedidosJson();
  const idx = pedidos.findIndex(p => p.id === id);
  if (idx === -1) return null;
  pedidos[idx] = { ...pedidos[idx], ...patch };
  fs.writeFileSync(PEDIDOS_FILE, JSON.stringify(pedidos, null, 2), 'utf8');
  return pedidos[idx];
}

async function readPedidos() {
  const col = await coleccionPedidos();
  if (col) {
    const docs = await col.find({}).sort({ fecha: 1 }).toArray();
    return docs.map(doc => ({ ...doc, _id: doc._id.toString() }));
  }
  return leerPedidosJson();
}

async function savePedido(pedido) {
  const col = await coleccionPedidos();
  if (col) {
    await col.insertOne({ ...pedido });
    return;
  }
  guardarPedidoJson(pedido);
}

function sendJson(res, status, data, opciones = {}) {
  const origen = reqActual && reqActual.headers.origin;
  const esAdmin = Boolean(opciones.requiereAdmin);
  // CORS: endpoints públicos reflejan el origen (o '*'), admin exige origen permitido si hay token configurado.
  let corsOrigin = '*';
  if (esAdmin && ADMIN_TOKEN) {
    const permitidos = ['http://localhost:3000', 'https://localhost:3000', 'https://juanch007v.github.io'];
    corsOrigin = permitidos.includes(origen || '') ? origen : 'null';
  } else if (origen && origen !== 'null') {
    corsOrigin = origen;
  }
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer',
    'Access-Control-Allow-Origin': corsOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS, PATCH',
    'Access-Control-Allow-Headers': 'Content-Type, X-Admin-Token'
  });
  res.end(JSON.stringify(data));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 1e6) {
        req.destroy();
        reject(new Error('Payload demasiado grande'));
      }
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error('JSON inválido'));
      }
    });
  });
}

const server = http.createServer(async (req, res) => {
  try {
    reqActual = req;
    const urlPath = (req.url || '/').split('?')[0];

  if (req.method === 'OPTIONS') {
    return sendJson(res, 204, {});
  }

  if (urlPath === '/api/health' && req.method === 'GET') {
    const col = await coleccionPedidos();
    return sendJson(res, 200, { ok: true, service: 'Kloud.co Backend', storage: col ? 'mongodb' : 'json', mongoUriConfigurada: Boolean(MONGODB_URI), ultimoErrorMongo: ultimoErrorMongo || null, vpnServidorConfigurada: Boolean(WIREGUARD_ENDPOINT) });
  }

  if (urlPath === '/api/pedidos' && req.method === 'GET') {
    if (!requireAdminToken(req, res)) return;
    return sendJson(res, 200, { ok: true, pedidos: await readPedidos() }, { requiereAdmin: true });
  }

  if (urlPath === '/api/pedidos' && req.method === 'POST') {
    try {
      const data = await parseBody(req);
      const nombre = (data.nombre || '').trim();
      const contacto = (data.contacto || data.correo || data.whatsapp || '').trim();
      const servicios = Array.isArray(data.servicios) ? data.servicios : [];

      if (!rateLimit(ipCliente(req), 15)) {
        return sendJson(res, 429, { ok: false, error: 'Demasiadas solicitudes. Intente de nuevo más tarde.' });
      }

      if (!nombre || !contacto || servicios.length === 0) {
        return sendJson(res, 400, {
          ok: false,
          error: 'Nombre, contacto y al menos un servicio son obligatorios.'
        });
      }

      // Si el cliente envía un id propio (formato KLD-...), se usa para vincular
      // el pedido con su comprobante. Si ya existe, se genera uno nuevo.
      let id = 'KLD-' + Date.now().toString(36).toUpperCase();
      if (data.id && typeof data.id === 'string' && /^[A-Za-z0-9-]{1,64}$/.test(data.id)) {
        const existe = (await leerTodosPedidos()).some(p => p.id === data.id);
        if (!existe) id = data.id;
      }

      const pedido = {
        id,
        fecha: new Date().toISOString(),
        nombre,
        contacto,
        moneda: data.moneda || 'COP',
        total: data.total || 0,
        servicios,
        notas: (data.notas || '').trim(),
        estado: 'pendiente',
        metodoPago: data.metodoPago || null,
        fechaPago: null,
        licencias: licenciasParaServicios(servicios)
      };

      await savePedido(pedido);
      return sendJson(res, 201, { ok: true, id, pedido });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err.message });
    }
  }

  // Trazabilidad de carrito: registra un pedido "en armado" cuando se añade un servicio.
  if (urlPath === '/api/carrito-evento' && req.method === 'POST') {
    try {
      const data = await parseBody(req);
      const nombre = (data.nombre || 'Anonimo').trim();
      const contacto = (data.contacto || 'sin-contacto').trim();
      const servicios = Array.isArray(data.servicios) ? data.servicios : [];
      const id = 'KLD-CART-' + Date.now().toString(36).toUpperCase();
      const pedido = {
        id,
        fecha: new Date().toISOString(),
        nombre,
        contacto,
        moneda: data.moneda || 'COP',
        total: data.total || 0,
        servicios,
        notas: 'carrito en armado',
        estado: 'en_armado',
        metodoPago: null,
        fechaPago: null,
        licencias: []
      };
      await savePedido(pedido);
      return sendJson(res, 201, { ok: true, id });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err.message });
    }
  }

  // Captura pública ligera de eventos de tráfico (pageview/click). Sin IPs, sin cookies, mejor esfuerzo.
  if (urlPath === '/api/eventos' && req.method === 'POST') {
    if (!rateLimit(ipCliente(req), RATE_LIMIT_MAX_PUBLICO)) {
      return sendJson(res, 429, { ok: false, error: 'Demasiadas solicitudes. Intente de nuevo más tarde.' });
    }
    try {
      const data = await parseBody(req);
      const evento = {
        id: 'EVT-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5),
        ts: new Date().toISOString(),
        tipo: String(data.tipo || '').slice(0, 40) || 'evento',
        page: String(data.page || '').slice(0, 300),
        referrer: String(data.referrer || '').slice(0, 300),
        utm_source: String(data.utm_source || '').slice(0, 60),
        instagram: Boolean(data.instagram),
        session_id: String(data.session_id || '').slice(0, 80),
        elemento: String(data.elemento || '').slice(0, 160),
        accion: String(data.accion || '').slice(0, 160),
        plan: String(data.plan || '').slice(0, 40)
      };
      guardarEventoJson(evento);
      return sendJson(res, 201, { ok: true, id: evento.id });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err.message });
    }
  }

  // Estadísticas de tráfico y cotizaciones (solo administrador).
  if (urlPath === '/api/estadisticas' && req.method === 'GET') {
    if (!requireAdminToken(req, res)) return;
    try {
      const eventos = leerEventosJson();
      const ahora = Date.now();
      const ms7 = 7 * 24 * 60 * 60 * 1000;
      const ms30 = 30 * 24 * 60 * 60 * 1000;
      const pageviews = eventos.filter(e => e.tipo === 'pageview');
      const pv7 = pageviews.filter(e => ahora - new Date(e.ts || 0).getTime() <= ms7).length;
      const pv30 = pageviews.filter(e => ahora - new Date(e.ts || 0).getTime() <= ms30).length;
      const instagram = eventos.filter(e => e.tipo === 'pageview' && (e.instagram || (e.utm_source && (e.utm_source === 'ig' || e.utm_source === 'instagram' || e.utm_source === 'instagram.com')))).length;
      const porPagina = {};
      for (const e of pageviews) { porPagina[e.page] = (porPagina[e.page] || 0) + 1; }
      const paginasTop = Object.entries(porPagina).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([page, count]) => ({ page, count }));
      const clics = eventos.filter(e => e.tipo === 'click');
      const porClic = {};
      for (const e of clics) { porClic[(e.elemento || 'desconocido') + '|' + (e.accion || '')] = (porClic[(e.elemento || 'desconocido') + '|' + (e.accion || '')] || 0) + 1; }
      const clicsTop = Object.entries(porClic).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([key, count]) => { const [elemento, accion] = key.split('|'); return { elemento, accion, count }; });

      const pedidos = await readPedidos();
      return sendJson(res, 200, {
        ok: true,
        totalEventos: eventos.length,
        pageviews7d: pv7,
        pageviews30d: pv30,
        visitasInstagram: instagram,
        paginasTop: paginasTop,
        clicsTop: clicsTop,
        cotizacionesServidor: Array.isArray(pedidos) ? pedidos.length : 0,
        storage: (await coleccionPedidos()) ? 'mongodb' : 'json'
      });
    } catch (err) {
      return sendJson(res, 500, { ok: false, error: err.message });
    }
  }

  // Confirmar pago (Nequi/Bancolombia/etc.) desde el panel de administración o webhook propio.
  // Nunca valida el pago solo en localStorage del cliente: el servidor es la fuente de verdad.
  if (urlPath.match(/^\/api\/pedidos\/([^\/]+)\/pagar$/) && req.method === 'POST') {
    if (!requireAdminToken(req, res)) return;
    try {
      const id = urlPath.split('/')[3];
      const data = await parseBody(req);
      const pedido = await buscarPedidoPorId(id);
      if (!pedido) {
        return sendJson(res, 404, { ok: false, error: 'Pedido no encontrado.' });
      }

      const patch = {
        estado: 'pagado',
        fechaPago: new Date().toISOString(),
        metodoPago: (data.metodo || data.metodoPago || 'Nequi').toString()
      };

      // Generar/emitir licencias VPN si el pedido las tiene.
      const tieneVpn = (pedido.servicios || []).some(esServicioVpn);
      const yaTieneLicencias = Array.isArray(pedido.licencias) && pedido.licencias.length > 0;
      if (tieneVpn && !yaTieneLicencias) {
        patch.licencias = licenciasParaServicios(pedido.servicios);
      }

      let actualizado = await actualizarPedidoPorId(id, patch);
      if (!actualizado) {
        return sendJson(res, 404, { ok: false, error: 'Pedido no encontrado al actualizar.' });
      }
      actualizado = await emitirLicenciasVpn(actualizado, await leerTodosPedidos());
      return sendJson(res, 200, { ok: true, pedido: actualizado }, { requiereAdmin: true });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err.message });
    }
  }

  // Subir comprobante (foto/captura de la transferencia) y marcar el pedido como realizado.
  // Público pero limitado: el cliente adjunta el comprobante y el servidor lo registra.
  // El administrador puede verificar y cambiar el estado final desde admin.html.
  if (urlPath.match(/^\/api\/pedidos\/([^\/]+)\/comprobante$/) && req.method === 'POST') {
    try {
      const id = urlPath.split('/')[3];
      const data = await parseBody(req);
      const pedido = await buscarPedidoPorId(id);
      if (!pedido) {
        return sendJson(res, 404, { ok: false, error: 'Pedido no encontrado.' });
      }

      if (!rateLimit(ipCliente(req), 10)) {
        return sendJson(res, 429, { ok: false, error: 'Demasiadas solicitudes. Intente de nuevo más tarde.' });
      }

      const comprobante = data.comprobante || {};
      const dataUrl = (comprobante.dataUrl || '').trim();
      const nombreArchivo = (comprobante.nombre || 'comprobante').toString().slice(0, 120);

      if (!dataUrl || !dataUrl.startsWith('data:image/')) {
        return sendJson(res, 400, { ok: false, error: 'Se requiere una imagen en formato data URL.' });
      }
      // Rechazar SVG (puede contener JavaScript/XSS)
      if (dataUrl.startsWith('data:image/svg+xml')) {
        return sendJson(res, 400, { ok: false, error: 'Formato de imagen no permitido.' });
      }
      if (dataUrl.length > 3_000_000) {
        return sendJson(res, 413, { ok: false, error: 'Comprobante demasiado grande (máx ~2 MB).' });
      }

      const patch = {
        estado: 'realizado',
        fechaComprobante: new Date().toISOString(),
        comprobante: { nombre: nombreArchivo, dataUrl, fecha: new Date().toISOString() }
      };

      const actualizado = await actualizarPedidoPorId(id, patch);
      if (!actualizado) {
        return sendJson(res, 404, { ok: false, error: 'Pedido no encontrado al actualizar.' });
      }
      const conIp = await emitirLicenciasVpn(actualizado, await leerTodosPedidos());
      return sendJson(res, 200, { ok: true, pedido: conIp });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err.message });
    }
  }

  // Consultar estado de un pedido específico (público, sin token de admin).
  if (urlPath.match(/^\/api\/pedidos\/([^\/]+)$/) && req.method === 'GET') {
    try {
      const id = urlPath.split('/')[3];
      const pedido = await buscarPedidoPorId(id);
      if (!pedido) {
        return sendJson(res, 404, { ok: false, error: 'Pedido no encontrado.' });
      }
      return sendJson(res, 200, {
        ok: true,
        pedido: {
          id: pedido.id,
          fecha: pedido.fecha,
          estado: pedido.estado,
          servicios: pedido.servicios,
          total: pedido.total,
          moneda: pedido.moneda,
          metodoPago: pedido.metodoPago,
          fechaPago: pedido.fechaPago,
          licencias: (pedido.licencias || []).map(l => ({
            clave: l.clave,
            plan: l.plan,
            estado: l.estado,
            fechaVencimiento: l.fechaVencimiento,
            activo: l.activo,
            deviceId: l.deviceId || null
          }))
        }
      });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err.message });
    }
  }

  // Sincronizar estado desde el panel admin (PATCH /api/pedidos/:id).
  if (urlPath.match(/^\/api\/pedidos\/([^\/]+)$/) && req.method === 'PATCH') {
    if (!requireAdminToken(req, res)) return;
    try {
      const id = urlPath.split('/')[3];
      const data = await parseBody(req);
      const patch = {};
      if (data.estado) patch.estado = data.estado;
      if (data.comprobante) patch.comprobante = data.comprobante;
      if (data.fechaComprobante) patch.fechaComprobante = data.fechaComprobante;
      if (Object.keys(patch).length === 0) {
        return sendJson(res, 400, { ok: false, error: 'No hay campos para actualizar.' });
      }
      const actualizado = await actualizarPedidoPorId(id, patch);
      if (!actualizado) {
        return sendJson(res, 404, { ok: false, error: 'Pedido no encontrado.' });
      }
      const conIp = await emitirLicenciasVpn(actualizado, await leerTodosPedidos());
      const final = conIp === actualizado ? actualizado : await actualizarPedidoPorId(conIp.id, { licencias: conIp.licencias });
      return sendJson(res, 200, { ok: true, pedido: final }, { requiereAdmin: true });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err.message });
    }
  }

  // Validar una clave de licencia VPN contra el servidor (público, sin token).
  // Query params: clave (obligatorio), deviceId (opcional pero requerido para activar).
  if (urlPath === '/api/licencia/validar' && req.method === 'GET') {
    const qs = (req.url || '').split('?')[1] || '';
    const params = new URLSearchParams(qs);
    const clave = (params.get('clave') || '').trim();
    const deviceId = (params.get('deviceId') || '').trim();
    if (!clave) {
      return sendJson(res, 400, { ok: false, error: 'Clave de licencia requerida.' });
    }

    if (!rateLimit(ipCliente(req))) {
      return sendJson(res, 429, { ok: false, error: 'Demasiadas solicitudes. Intente de nuevo más tarde.' });
    }

    const pedidos = await leerTodosPedidos();
    let encontrada = null;
    let pedidoDueño = null;
    for (const p of pedidos) {
      const lic = (p.licencias || []).find(l => l.clave === clave);
      if (lic) { encontrada = lic; pedidoDueño = p; break; }
    }

    if (!encontrada) {
      return sendJson(res, 200, { ok: true, valido: false, error: 'Clave de licencia no registrada.' });
    }

    const ahora = new Date();
    const vence = new Date(encontrada.fechaVencimiento);
    const expirado = vence <= ahora;
    const activoPago = Boolean(pedidoDueño.estado === 'pagado' || pedidoDueño.estado === 'realizado');

    // Si ya está vinculada a otro dispositivo, rechazar.
    if (encontrada.deviceId && encontrada.deviceId !== deviceId) {
      return sendJson(res, 409, {
        ok: true,
        valido: false,
        error: 'Licencia ya activa en otro dispositivo.',
        codigo: 'DISPOSITIVO_CONFLICTO',
        dispositivo: encontrada.deviceId,
        ultimoAcceso: encontrada.ultimoAcceso,
        clave,
        plan: encontrada.plan,
        estado: encontrada.estado,
        pedidoEstado: pedidoDueño.estado
      });
    }

    // Vincular a este dispositivo si se proporciona deviceId y aún no está vinculada.
    if (deviceId && !encontrada.deviceId && activoPago && !expirado) {
      encontrada.deviceId = deviceId;
      encontrada.ultimoAcceso = ahora.toISOString();
      encontrada.activo = true;
      if (encontrada.estado !== 'activo') {
        encontrada.estado = 'activo';
        encontrada.fechaActivacion = ahora.toISOString();
      }
      try {
        const idx = pedidos.findIndex(p => p.id === pedidoDueño.id);
        if (idx !== -1) {
          const pedidosJson = leerPedidosJson();
          const pjIdx = pedidosJson.findIndex(p => p.id === pedidoDueño.id);
          if (pjIdx !== -1) {
            pedidosJson[pjIdx].licencias = pedidos[idx].licencias;
            fs.writeFileSync(PEDIDOS_FILE, JSON.stringify(pedidosJson, null, 2), 'utf8');
          }
          const col = await coleccionPedidos();
          if (col) {
            await col.updateOne({ id: pedidoDueño.id }, { $set: { licencias: pedidos[idx].licencias } });
          }
        }
      } catch {}
    }

    const valido = Boolean(activoPago && !expirado && (!deviceId || encontrada.deviceId === deviceId));

    return sendJson(res, 200, {
      ok: true,
      valido,
      licencia: clave,
      plan: encontrada.plan,
      estado: encontrada.estado,
      deviceId: encontrada.deviceId || null,
      vinculado: Boolean(encontrada.deviceId),
      pedidoEstado: pedidoDueño.estado,
      fechaVencimiento: encontrada.fechaVencimiento,
      expirado,
      venceEnDias: expirado ? 0 : Math.max(0, Math.ceil((vence - ahora) / (1000 * 60 * 60 * 24))),
      ultimoAcceso: encontrada.ultimoAcceso || null
    });
  }

  // Vincular (activar) una clave de licencia a un deviceId específico.
  if (urlPath === '/api/licencia/activar' && req.method === 'POST') {
    try {
      const data = await parseBody(req);
      const clave = (data.clave || '').trim();
      const deviceId = (data.deviceId || '').trim();
      const meta = data.meta || {};
      if (!clave || !deviceId) {
        return sendJson(res, 400, { ok: false, error: 'Clave y deviceId son obligatorios.' });
      }

    if (!rateLimit(ipCliente(req), 10)) {
      return sendJson(res, 429, { ok: false, error: 'Demasiadas solicitudes. Intente de nuevo más tarde.' });
    }
      const pedidos = await leerTodosPedidos();
      let encontrada = null;
      let pedidoIdx = -1;
      for (let i = 0; i < pedidos.length; i++) {
        const lic = (pedidos[i].licencias || []).find(l => l.clave === clave);
        if (lic) { encontrada = lic; pedidoIdx = i; break; }
      }
      if (!encontrada) {
        return sendJson(res, 404, { ok: false, error: 'Clave de licencia no registrada.' });
      }
      const pedidoDueño = pedidos[pedidoIdx];
      const ahora = new Date();
      const vence = new Date(encontrada.fechaVencimiento);
      const expirado = vence <= ahora;
      if (!(pedidoDueño.estado === 'pagado' || pedidoDueño.estado === 'realizado')) {
        return sendJson(res, 403, { ok: false, error: 'La licencia no está pagada.' });
      }
      if (expirado) {
        return sendJson(res, 403, { ok: false, error: 'La licencia ha expirado.' });
      }
      if (encontrada.deviceId && encontrada.deviceId !== deviceId) {
        return sendJson(res, 409, {
          ok: false,
          error: 'Licencia ya activa en otro dispositivo.',
          codigo: 'DISPOSITIVO_CONFLICTO',
          dispositivo: encontrada.deviceId
        });
      }
      encontrada.deviceId = deviceId;
      encontrada.ultimoAcceso = ahora.toISOString();
      encontrada.activo = true;
      encontrada.meta = meta;
      if (encontrada.estado !== 'activo') {
        encontrada.estado = 'activo';
        encontrada.fechaActivacion = ahora.toISOString();
      }
      try {
        const pedidosJson = leerPedidosJson();
        const pjIdx = pedidosJson.findIndex(p => p.id === pedidoDueño.id);
        if (pjIdx !== -1) {
          pedidosJson[pjIdx].licencias = pedidos[pedidoIdx].licencias;
          fs.writeFileSync(PEDIDOS_FILE, JSON.stringify(pedidosJson, null, 2), 'utf8');
        }
        const col = await coleccionPedidos();
        if (col) {
          await col.updateOne({ id: pedidoDueño.id }, { $set: { licencias: pedidos[pedidoIdx].licencias } });
        }
      } catch {}
      return sendJson(res, 200, {
        ok: true,
        mensaje: 'Licencia activada en este dispositivo.',
        licencia: clave,
        deviceId,
        plan: encontrada.plan,
        fechaVencimiento: encontrada.fechaVencimiento
      });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err.message });
    }
  }

  // Desvincular una licencia de su dispositivo (libera la clave para otro equipo).
  if (urlPath === '/api/licencia/desvincular' && req.method === 'POST') {
    try {
      const data = await parseBody(req);
      const clave = (data.clave || '').trim();
      const deviceId = (data.deviceId || '').trim();
      if (!clave || !deviceId) {
        return sendJson(res, 400, { ok: false, error: 'Clave y deviceId son obligatorios.' });
      }

    if (!rateLimit(ipCliente(req), 10)) {
      return sendJson(res, 429, { ok: false, error: 'Demasiadas solicitudes. Intente de nuevo más tarde.' });
    }
      const pedidos = await leerTodosPedidos();
      let encontrada = null;
      let pedidoIdx = -1;
      for (let i = 0; i < pedidos.length; i++) {
        const lic = (pedidos[i].licencias || []).find(l => l.clave === clave);
        if (lic) { encontrada = lic; pedidoIdx = i; break; }
      }
      if (!encontrada) {
        return sendJson(res, 404, { ok: false, error: 'Clave de licencia no registrada.' });
      }
      if (encontrada.deviceId !== deviceId) {
        return sendJson(res, 403, { ok: false, error: 'El deviceId no coincide con el vinculado.' });
      }
      encontrada.deviceId = null;
      encontrada.activo = false;
      encontrada.estado = 'pendiente';
      try {
        const pedidosJson = leerPedidosJson();
        const pjIdx = pedidosJson.findIndex(p => p.id === pedidos[pedidoIdx].id);
        if (pjIdx !== -1) {
          pedidosJson[pjIdx].licencias = pedidos[pedidoIdx].licencias;
          fs.writeFileSync(PEDIDOS_FILE, JSON.stringify(pedidosJson, null, 2), 'utf8');
        }
        const col = await coleccionPedidos();
        if (col) {
          await col.updateOne({ id: pedidos[pedidoIdx].id }, { $set: { licencias: pedidos[pedidoIdx].licencias } });
        }
      } catch {}
      return sendJson(res, 200, { ok: true, mensaje: 'Licencia desvinculada del dispositivo.' });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err.message });
    }
  }

  // Listado real de servidores WireGuard (desde VPN_SERVERS_JSON o data/servidores.json).
  if (urlPath === '/api/vpn/servidores' && req.method === 'GET') {
    const servidores = leerServidoresConfig();
    const claves = cargarOGenerarClavesServidor();
    const resultado = await Promise.all(servidores.map(async (s) => {
      const latencia = await medirLatencia(s.healthUrl || s.endpoint || '');
      return {
        id: s.id,
        nombre: s.nombre,
        pais: s.pais,
        ciudad: s.ciudad,
        bandera: s.bandera || '',
        endpoint: s.endpoint || null,
        puerto: s.puerto || 51820,
        estado: latencia !== null ? 'activo' : 'mantenimiento',
        latenciaMs: latencia,
        ipPool: s.ipPool || null,
        dns: s.dns || '1.1.1.1,8.8.8.8',
        publicKey: claves.publicKey
      };
    }));
    return sendJson(res, 200, { ok: true, servidores: resultado });
  }

  // Generar archivo de configuración WireGuard (.conf) para un dispositivo autorizado.
  if (urlPath === '/api/vpn/config' && req.method === 'GET') {
    const qs = (req.url || '').split('?')[1] || '';
    const params = new URLSearchParams(qs);
    const clave = (params.get('clave') || '').trim();
    const deviceId = (params.get('deviceId') || '').trim();
    const servidorId = (params.get('servidor') || '').trim();
    const clientPublicKey = (params.get('clientPublicKey') || '').trim();
    if (!clave || !deviceId || !servidorId) {
      return sendJson(res, 400, { ok: false, error: 'Clave, deviceId y servidor son obligatorios.' });
    }
    const pedidos = await leerTodosPedidos();
    let encontrada = null;
    for (const p of pedidos) {
      const lic = (p.licencias || []).find(l => l.clave === clave);
      if (lic) { encontrada = lic; break; }
    }
    if (!encontrada) {
      return sendJson(res, 404, { ok: false, error: 'Clave de licencia no registrada.' });
    }
    if (encontrada.deviceId && encontrada.deviceId !== deviceId) {
      return sendJson(res, 409, { ok: false, error: 'Licencia vinculada a otro dispositivo.' });
    }
    const ahora = new Date();
    const vence = new Date(encontrada.fechaVencimiento);
    if (vence <= ahora) {
      return sendJson(res, 403, { ok: false, error: 'Licencia expirada.' });
    }
    const servidores = leerServidoresConfig();
    const servidor = servidores.find(s => s.id === servidorId || s.endpoint === servidorId);
    if (!servidor) {
      return sendJson(res, 404, { ok: false, error: 'Servidor no encontrado.' });
    }
    const resultado = generarConfigWireGuard(clave, deviceId, servidor, clientPublicKey);
    res.writeHead(200, {
      'Content-Type': 'application/x-wireguard-config',
      'Content-Disposition': `attachment; filename="kloud-vpn-${servidor.id}.conf"`,
      'Access-Control-Allow-Origin': '*',
      'X-Client-PublicKey': resultado.clientPublicKey
    });
    return res.end(resultado.conf);
  }

  // Estado real del servidor VPN (WireGuard): verifica conectividad contra el endpoint configurado.
  if (urlPath === '/api/vpn/estado-servidor' && req.method === 'GET') {
    const configurada = Boolean(WIREGUARD_ENDPOINT);
    const endpoint = WIREGUARD_ENDPOINT || null;
    let conectado = false;
    let latenciaMs = null;
    if (endpoint) {
      latenciaMs = await medirLatencia(endpoint.replace(/^https?:\/\//, 'http://') + '/health');
      conectado = latenciaMs !== null;
    }
    return sendJson(res, 200, {
      ok: true,
      configurada,
      endpoint,
      protocolo: 'WireGuard',
      conectado,
      latenciaMs,
      aviso: configurada
        ? (conectado ? null : 'El endpoint de WireGuard está configurado pero no responde.')
        : 'Servidor VPN (WireGuard) no configurado en este entorno. Define WIREGUARD_ENDPOINT y VPN_SERVERS_JSON (o data/servidores.json) y reinicia el backend.'
    });
  }

  // Limpieza/anónimización de comprobantes de pago antiguos (no-logs de navegación).
  if (urlPath === '/api/vpn/limpieza-comprobantes' && req.method === 'POST') {
    if (!requireAdminToken(req, res)) return;
    try {
      const data = await parseBody(req);
      const diasAntiguedad = parseInt(data.diasAntiguedad || '90', 10) || 90;
      const pedidos = await leerTodosPedidos();
      const corte = new Date(Date.now() - diasAntiguedad * 24 * 60 * 60 * 1000);
      let limpiados = 0;
      for (const p of pedidos) {
        if (p.comprobante && p.fechaComprobante && new Date(p.fechaComprobante) < corte) {
          p.comprobante = { nombre: p.comprobante.nombre || 'comprobante', dataUrl: null, fecha: p.fechaComprobante, anonimizado: true };
          limpiados++;
        }
      }
      const col = await coleccionPedidos();
      if (col) {
        for (const p of pedidos) {
          if (p.comprobante && p.comprobante.anonimizado) {
            await col.updateOne({ id: p.id }, { $set: { comprobante: p.comprobante } });
          }
        }
      } else {
        const pedidosJson = leerPedidosJson();
        let cambios = false;
        for (const p of pedidos) {
          const pj = pedidosJson.find(x => x.id === p.id);
          if (pj && pj.comprobante && pj.comprobante.anonimizado) {
            pj.comprobante = p.comprobante;
            cambios = true;
          }
        }
        if (cambios) fs.writeFileSync(PEDIDOS_FILE, JSON.stringify(pedidosJson, null, 2), 'utf8');
      }
      return sendJson(res, 200, { ok: true, limpiados, diasAntiguedad }, { requiereAdmin: true });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err.message });
    }
  }

  // ==================== SEGURIDAD Y RESPALDO GESTIONADO ====================
  if (urlPath === '/api/seguridad/reporte' && req.method === 'POST') {
    if (!rateLimit(ipCliente(req), 30)) {
      return sendJson(res, 429, { ok: false, error: 'Demasiadas solicitudes.' });
    }
    try {
      const data = await parseBody(req);
      const licencia = String(data.licencia || '').trim().toUpperCase();
      const equipo = String(data.equipo || '').trim();
      if (!licencia || !equipo) {
        return sendJson(res, 400, { ok: false, error: 'licencia y equipo son obligatorios.' });
      }
      const existentes = await listarDispositivosSeguridad(licencia);
      const yaExiste = existentes.find(d => d.equipo.toLowerCase() === equipo.toLowerCase());
      if (!yaExiste && existentes.length >= 3) {
        return sendJson(res, 409, { ok: false, error: 'Límite de 3 dispositivos alcanzado para esta licencia.' });
      }
      const dispositivoId = yaExiste ? yaExiste.id : ('DEV-' + crypto.createHash('sha1').update(licencia + ':' + equipo.toLowerCase()).digest('hex').slice(0, 8).toUpperCase());
      const registro = {
        id: dispositivoId,
        licencia,
        equipo,
        nombre: (yaExiste && yaExiste.nombre) ? yaExiste.nombre : equipo,
        so: String(data.sistemaOperativo || 'Windows').trim(),
        ip: String(data.ip || ipCliente(req)).trim(),
        defenderActivo: Boolean(data.defenderActivo),
        firmasActualizadas: String(data.firmasActualizadas || '').trim(),
        firewallActivo: Boolean(data.firewallActivo),
        respaldoOk: data.respaldoOk === undefined ? null : Boolean(data.respaldoOk),
        respaldoArchivos: Number(data.respaldoArchivos) || 0,
        ultimoReporte: new Date().toISOString()
      };
      const col = await coleccionSeguridad();
      if (col) {
        await col.updateOne({ id: dispositivoId, licencia }, { $set: registro }, { upsert: true });
      } else {
        const todos = leerSeguridadJson().filter(d => !(d.id === dispositivoId && d.licencia === licencia));
        todos.push(registro);
        guardarSeguridadJson(todos);
      }
      return sendJson(res, 200, { ok: true, dispositivo: registro });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err.message });
    }
  }

  if (urlPath === '/api/seguridad/dispositivos' && req.method === 'GET') {
    const u = new URL(req.url || '/', 'http://localhost');
    const licencia = String(u.searchParams.get('licencia') || '').trim().toUpperCase();
    if (!licencia) return sendJson(res, 400, { ok: false, error: 'Falta parámetro licencia.' });
    const dispositivos = await listarDispositivosSeguridad(licencia);
    return sendJson(res, 200, { ok: true, licencia, maxDispositivos: 3, dispositivos });
  }

  if (urlPath.match(/^\/api\/seguridad\/dispositivos\/([^\/]+)$/) && req.method === 'PATCH') {
    try {
      const id = decodeURIComponent(urlPath.split('/')[4]);
      const data = await parseBody(req);
      const licencia = String(data.licencia || '').trim().toUpperCase();
      const nombre = String(data.nombre || '').trim();
      if (!licencia || !nombre) return sendJson(res, 400, { ok: false, error: 'licencia y nombre son obligatorios.' });
      const col = await coleccionSeguridad();
      if (col) {
        const resUpd = await col.updateOne({ id, licencia }, { $set: { nombre } });
        if (resUpd.matchedCount === 0) return sendJson(res, 404, { ok: false, error: 'Dispositivo no encontrado.' });
      } else {
        const todos = leerSeguridadJson();
        const item = todos.find(d => d.id === id && d.licencia === licencia);
        if (!item) return sendJson(res, 404, { ok: false, error: 'Dispositivo no encontrado.' });
        item.nombre = nombre;
        guardarSeguridadJson(todos);
      }
      return sendJson(res, 200, { ok: true, id, nombre });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err.message });
    }
  }

  if (urlPath.match(/^\/api\/seguridad\/dispositivos\/([^\/]+)$/) && req.method === 'DELETE') {
    const id = decodeURIComponent(urlPath.split('/')[4]);
    const u = new URL(req.url || '/', 'http://localhost');
    const licencia = String(u.searchParams.get('licencia') || '').trim().toUpperCase();
    if (!licencia) return sendJson(res, 400, { ok: false, error: 'Falta parámetro licencia.' });
    const col = await coleccionSeguridad();
    if (col) {
      const resDel = await col.deleteOne({ id, licencia });
      if (resDel.deletedCount === 0) return sendJson(res, 404, { ok: false, error: 'Dispositivo no encontrado.' });
    } else {
      const todos = leerSeguridadJson();
      const filtrados = todos.filter(d => !(d.id === id && d.licencia === licencia));
      if (filtrados.length === todos.length) return sendJson(res, 404, { ok: false, error: 'Dispositivo no encontrado.' });
      guardarSeguridadJson(filtrados);
    }
    return sendJson(res, 200, { ok: true, id });
  }

  // Servir archivos estáticos
  let filePath = path.join(ROOT_DIR, urlPath === '/' ? 'index.html' : decodeURIComponent(urlPath));
  const filePathNormalizado = path.normalize(filePath);
  if (!filePathNormalizado.startsWith(ROOT_DIR + path.sep) && filePathNormalizado !== ROOT_DIR) {
    res.writeHead(403);
    return res.end('Acceso denegado');
  }
  filePath = filePathNormalizado;

  const segmentos = path.relative(ROOT_DIR, filePath).split(path.sep);
  const nombreArchivo = path.basename(filePath).toLowerCase();
  const bloqueado = segmentos.some(s => s === '..' || s.startsWith('.') || s.toLowerCase() === 'data') ||
    ['server.js', 'package.json', 'package-lock.json', 'render.yaml', '.env', '.env.local', '.env.example'].includes(nombreArchivo);
  if (bloqueado) {
    res.writeHead(403);
    return res.end('Acceso denegado');
  }

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Archivo no encontrado');
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'no-referrer'
    });
    res.end(content);
  });
  } catch (err) {
    if (!res.writableEnded) {
      return sendJson(res, 500, { ok: false, error: 'Error interno del servidor.' });
    }
  }
});

server.listen(PORT, () => {
  console.log(`Kloud.co servidor activo en http://localhost:${PORT}`);
});
