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
    return sendJson(res, 200, { ok: true, service: 'Kloud.co Backend', storage: col ? 'mongodb' : 'json', mongoUriConfigurada: Boolean(MONGODB_URI), ultimoErrorMongo: ultimoErrorMongo || null });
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

      const id = 'KLD-' + Date.now().toString(36).toUpperCase();
      const pedido = {
        id,
        fecha: new Date().toISOString(),
        nombre,
        contacto,
        moneda: data.moneda || 'COP',
        total: data.total || 0,
        servicios,
        notas: (data.notas || '').trim(),
        estado: 'pendiente'
      };

      await savePedido(pedido);
      return sendJson(res, 201, { ok: true, id, pedido });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err.message });
    }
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
