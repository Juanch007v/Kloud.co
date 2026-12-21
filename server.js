const http = require('http');
const fs = require('fs');
const path = require('path');

function cargarEnvLocal() {
  try {
    const ruta = path.join(__dirname, '.env.local');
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

cargarEnvLocal();

const PORT = process.env.PORT || 3000;
const ROOT_DIR = __dirname;
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || '';
const WIREGUARD_ENDPOINT = process.env.WIREGUARD_ENDPOINT || process.env.VPN_SERVER_ENDPOINT || '';
const LICENCIA_DIAS_VALIDEZ = parseInt(process.env.LICENCIA_DIAS_VALIDEZ || '30', 10) || 30;
const DATA_DIR = path.join(ROOT_DIR, 'data');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const PEDIDOS_FILE = path.join(DATA_DIR, 'pedidos.json');
const MONGODB_URI = process.env.MONGODB_URI || '';
const DB_MONGO = 'kloudco';
const COL_PEDIDOS = 'pedidos';

let MongoClient = null;
try {
  MongoClient = require('mongodb').MongoClient;
} catch {
  MongoClient = null;
}

let clienteMongo = null;
let promesaConexion = null;
let ultimoErrorMongo = '';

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

function generarClaveVpn() {
  const parte = Array.from({ length: 6 }, () => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'[Math.floor(Math.random() * 36)]).join('');
  return 'KLD-VPN-' + parte;
}

function fechaVencimientoPedido() {
  return new Date(Date.now() + LICENCIA_DIAS_VALIDEZ * 24 * 60 * 60 * 1000).toISOString();
}

function esServicioVpn(nombre) {
  return String(nombre || '').toLowerCase().includes('vpn');
}

function licenciasParaServicios(servicios) {
  return (servicios || [])
    .filter(esServicioVpn)
    .map(nombre => ({
      clave: generarClaveVpn(),
      plan: nombre,
      fechaVencimiento: fechaVencimientoPedido(),
      estado: 'pendiente'
    }));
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

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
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
  const urlPath = (req.url || '/').split('?')[0];

  if (req.method === 'OPTIONS') {
    return sendJson(res, 204, {});
  }

  if (urlPath === '/api/health' && req.method === 'GET') {
    const col = await coleccionPedidos();
    return sendJson(res, 200, { ok: true, service: 'Kloud.co Backend', storage: col ? 'mongodb' : 'json', mongoUriConfigurada: Boolean(MONGODB_URI), ultimoErrorMongo: ultimoErrorMongo || null, vpnServidorConfigurada: Boolean(WIREGUARD_ENDPOINT) });
  }

  if (urlPath === '/api/pedidos' && req.method === 'GET') {
    const tokenAdmin = process.env.ADMIN_TOKEN || '';
    if (!tokenAdmin || req.headers['x-admin-token'] !== tokenAdmin) {
      return sendJson(res, 401, { ok: false, error: 'Token de administrador inválido o no configurado.' });
    }
    return sendJson(res, 200, { ok: true, pedidos: await readPedidos() });
  }

  if (urlPath === '/api/pedidos' && req.method === 'POST') {
    try {
      const data = await parseBody(req);
      const nombre = (data.nombre || '').trim();
      const contacto = (data.contacto || data.correo || data.whatsapp || '').trim();
      const servicios = Array.isArray(data.servicios) ? data.servicios : [];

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

  // Confirmar pago (Nequi/Bancolombia/etc.) desde el panel de administración o webhook propio.
  // Nunca valida el pago solo en localStorage del cliente: el servidor es la fuente de verdad.
  if (urlPath.match(/^\/api\/pedidos\/([^\/]+)\/pagar$/) && req.method === 'POST') {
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

      // Generar licencias VPN si el pedido las tiene y aún no existen.
      const tieneVpn = (pedido.servicios || []).some(esServicioVpn);
      const yaTieneLicencias = Array.isArray(pedido.licencias) && pedido.licencias.length > 0;
      if (tieneVpn && !yaTieneLicencias) {
        patch.licencias = licenciasParaServicios(pedido.servicios);
      }

      const actualizado = await actualizarPedidoPorId(id, patch);
      if (!actualizado) {
        return sendJson(res, 404, { ok: false, error: 'Pedido no encontrado al actualizar.' });
      }
      return sendJson(res, 200, { ok: true, pedido: actualizado });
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

      const comprobante = data.comprobante || {};
      const dataUrl = (comprobante.dataUrl || '').trim();
      const nombreArchivo = (comprobante.nombre || 'comprobante').toString().slice(0, 120);

      if (!dataUrl || !dataUrl.startsWith('data:image/')) {
        return sendJson(res, 400, { ok: false, error: 'Se requiere una imagen en formato data URL.' });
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
      return sendJson(res, 200, { ok: true, pedido: actualizado });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err.message });
    }
  }

  // Sincronizar estado desde el panel admin (PATCH /api/pedidos/:id).
  if (urlPath.match(/^\/api\/pedidos\/([^\/]+)$/) && req.method === 'PATCH') {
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
      return sendJson(res, 200, { ok: true, pedido: actualizado });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err.message });
    }
  }

  // Validar una clave de licencia VPN contra el servidor (público, sin token).
  if (urlPath === '/api/licencia/validar' && req.method === 'GET') {
    const qs = (req.url || '').split('?')[1] || '';
    const params = new URLSearchParams(qs);
    const clave = (params.get('clave') || '').trim();
    if (!clave) {
      return sendJson(res, 400, { ok: false, error: 'Clave de licencia requerida.' });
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
    const valido = Boolean((pedidoDueño.estado === 'pagado' || pedidoDueño.estado === 'realizado') && !expirado);

    return sendJson(res, 200, {
      ok: true,
      valido,
      licencia: clave,
      plan: encontrada.plan,
      estado: encontrada.estado,
      pedidoEstado: pedidoDueño.estado,
      fechaVencimiento: encontrada.fechaVencimiento,
      expirado,
      venceEnDias: expirado ? 0 : Math.max(0, Math.ceil((vence - ahora) / (1000 * 60 * 60 * 24))),
      cliente: pedidoDueño.nombre,
      contacto: pedidoDueño.contacto
    });
  }

  // Estado del servidor VPN (WireGuard) en este entorno.
  if (urlPath === '/api/vpn/estado-servidor' && req.method === 'GET') {
    const configurada = Boolean(WIREGUARD_ENDPOINT);
    return sendJson(res, 200, {
      ok: true,
      configurada,
      endpoint: WIREGUARD_ENDPOINT || null,
      protocolo: 'WireGuard',
      aviso: configurada
        ? null
        : 'Servidor VPN (WireGuard) no configurado en este entorno. Define WIREGUARD_ENDPOINT (ej. https://vpn.kloud.co:51820) y reinicia el backend.'
    });
  }

  // Servir archivos estáticos
  let filePath = path.join(ROOT_DIR, urlPath === '/' ? 'index.html' : decodeURIComponent(urlPath));
  if (!filePath.startsWith(ROOT_DIR)) {
    res.writeHead(403);
    return res.end('Acceso denegado');
  }

  const segmentos = path.relative(ROOT_DIR, filePath).split(path.sep);
  const nombreArchivo = path.basename(filePath).toLowerCase();
  const bloqueado = segmentos.some(s => s.startsWith('.') || s.toLowerCase() === 'data') ||
    ['server.js', 'package.json', 'package-lock.json', 'render.yaml'].includes(nombreArchivo);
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
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    res.end(content);
  });
});

server.listen(PORT, () => {
  console.log(`Kloud.co servidor activo en http://localhost:${PORT}`);
});
