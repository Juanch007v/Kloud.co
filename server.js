const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const ROOT_DIR = __dirname;
const DATA_DIR = path.join(ROOT_DIR, 'data');
const PEDIDOS_FILE = path.join(DATA_DIR, 'pedidos.json');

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

function readPedidos() {
  ensureStorage();
  try {
    return JSON.parse(fs.readFileSync(PEDIDOS_FILE, 'utf8'));
  } catch {
    return [];
  }
}

function savePedido(pedido) {
  const pedidos = readPedidos();
  pedidos.push(pedido);
  fs.writeFileSync(PEDIDOS_FILE, JSON.stringify(pedidos, null, 2), 'utf8');
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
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
    return sendJson(res, 200, { ok: true, service: 'Kloud.co Backend' });
  }

  if (urlPath === '/api/pedidos' && req.method === 'GET') {
    return sendJson(res, 200, { ok: true, pedidos: readPedidos() });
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

      savePedido(pedido);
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
