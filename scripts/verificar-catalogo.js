const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PRECIOS_MINIMOS = {
  'Cloud Storage 1 TB': { cop: 56000, usd: 15.99 },
  'Dominio .com': { cop: 52500, usd: 14.99 },
};

const ARCHIVOS = ['index.html', 'kloud-chat.js', 'js/i18n.js'];
let errores = 0;

ARCHIVOS.forEach(archivo => {
  const ruta = path.join(ROOT, archivo);
  if (!fs.existsSync(ruta)) return;
  const contenido = fs.readFileSync(ruta, 'utf8');
  if (/simulaci[oó]n|demostraci[oó]n/i.test(contenido)) {
    console.error('ERROR: ' + archivo + ' contiene texto de simulacion/demostracion');
    errores++;
  }
});

const chatPath = path.join(ROOT, 'kloud-chat.js');
if (fs.existsSync(chatPath)) {
  const chat = fs.readFileSync(chatPath, 'utf8');
  for (const [servicio, min] of Object.entries(PRECIOS_MINIMOS)) {
    const regex = new RegExp(servicio.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ".*?cop:\\s*(\\d+)", 'i');
    const m = chat.match(regex);
    if (m) {
      const cop = parseInt(m[1], 10);
      if (cop < min.cop) {
        console.error('ERROR: ' + servicio + ' precio COP ' + cop + ' < minimo ' + min.cop);
        errores++;
      }
    }
  }
}

const cotPath = path.join(ROOT, 'cotizacion.html');
if (fs.existsSync(cotPath)) {
  const cot = fs.readFileSync(cotPath, 'utf8');
  if (/lading\.css\?v=7\b/.test(cot)) {
    console.error('ERROR: cotizacion.html cache stale (v=7)');
    errores++;
  }
}

if (errores === 0) {
  console.log('OK: Todas las verificaciones pasaron.');
} else {
  console.log('FAIL: ' + errores + ' error(es) encontrado(s).');
  process.exit(1);
}
