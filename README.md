# Kloud.co

Plataforma web para cotización, contratación y gestión de servicios en la nube: **Hosting**, **VPN WireGuard**, **Cloud Storage**, **Dominios (.com / .co)**, **Certificados SSL** y **Seguridad Gestionada**, con asistente de IA integrado y panel de administración.

---

## Arquitectura

El proyecto combina frontend estático, backend Node.js, microservicio de IA en Python y scripts de infraestructura:

| Componente | Tecnología | URL / Ubicación | Estado |
| :--- | :--- | :--- | :--- |
| **Sitio público y paneles** | HTML, CSS, JavaScript | `index.html`, `cotizacion.html`, `cliente.html`, `admin.html` | Activo |
| **Backend de pedidos y licencias** | Node.js + MongoDB Atlas | `https://kloud-backend-lo8s.onrender.com` (`server.js`) | Activo (MongoDB) |
| **Asistente IA** | FastAPI + Groq (`llama-3.3-70b-versatile`) | `https://kloud-asistente.onrender.com` (`asistente/main.py`) | Activo |
| **Extensión VPN** | Chrome Extension (Manifest V3) | `extension-vpn/` | Lista para validar licencias |
| **Infraestructura VPS** | Docker, WireGuard, CyberPanel, PowerShell | `infra/` | Scripts listos para VPS |

---

## Estructura del proyecto

```text
Kloud.co/
├── index.html                  # Landing principal y catálogo de servicios
├── cotizacion.html             # Armador de paquetes y envío de cotizaciones
├── cliente.html                # Portal de cliente (consulta de pedidos y facturas PDF)
├── admin.html                  # Panel administrativo de pedidos y licencias
├── kloud-chat.js               # Widget flotante del asistente Kloud
├── server.js                   # Backend Node.js (pedidos, licencias, VPN y estáticos)
├── render.yaml                 # Blueprint de despliegue en Render (backend + asistente)
├── package.json                # Dependencias Node.js (mongodb)
├── .env.example                # Plantilla de variables de entorno
│
├── panel-hosting.html          # Panel demo de gestión de Hosting / cPanel
├── panel-dominio.html          # Panel demo de Dominios, DNS y constructor web
├── panel-seguridad.html        # Panel demo de Seguridad y SSL
├── panel-antivirus.html        # Panel demo de dispositivos y antivirus
├── drive.html                  # Panel demo de Cloud Storage / S3
│
├── asistente/
│   ├── main.py                 # API FastAPI conectada a Groq
│   ├── requirements.txt        # Dependencias Python
│   └── .env.example            # Plantilla de variables del asistente
│
├── extension-vpn/
│   ├── manifest.json           # Configuración de extensión Chrome/Edge
│   ├── popup.html              # Interfaz de la extensión VPN
│   └── popup.js                # Lógica de validación de licencia y servidores
│
├── infra/
│   ├── hosting/setup-cyberpanel.sh       # Instalación de CyberPanel en VPS
│   ├── seguridad/hardening-windows.ps1   # Hardening de Windows Defender/Firewall
│   └── vpn/docker-compose.yml            # Despliegue de WireGuard (wg-easy)
│
├── DESPLIEGUE.md               # Guía de despliegue MongoDB Atlas + Render
├── VPN-SETUP.md                # Guía de configuración VPN
└── infra/vpn/README.md         # Guía de despliegue Docker para WireGuard
```

---

## Endpoints principales

### Backend (`server.js`)
- `GET /api/health` — Estado del servidor y conexión a MongoDB Atlas.
- `POST /api/pedidos` — Registra un nuevo pedido/cotización desde la web pública.
- `GET /api/pedidos` — Lista todos los pedidos (requiere cabecera `X-Admin-Token`).
- `GET /api/pedidos/:id` — Consulta un pedido específico.
- `POST /api/licencia/activar` / `GET /api/licencia/validar` / `POST /api/licencia/desvincular` — Gestión y validación de licencias VPN.
- `GET /api/vpn/estado-servidor` / `GET /api/vpn/servidores` — Estado y catálogo de nodos VPN.

### Asistente IA (`asistente/main.py`)
- `GET /api/health` — Estado del servicio y verificación de `GROQ_API_KEY`.
- `POST /api/chat` — Respuesta en streaming del asistente Kloud.
- `GET /api/catalog` — Catálogo cargado para contexto del asistente.

---

## Variables de entorno

No subas claves reales al repositorio. Configúralas en `.env.local` (para pruebas locales) o en **Render → Environment**:

- **Backend (`kloud-backend`)**:
  - `MONGODB_URI`: Cadena de conexión de MongoDB Atlas (asegúrate de habilitar `0.0.0.0/0` en Network Access).
  - `ADMIN_TOKEN`: Token secreto para autenticar `admin.html` y las rutas protegidas.
  - `PORT`: Puerto HTTP (por defecto `3000`).
- **Asistente (`kloud-asistente`)**:
  - `GROQ_API_KEY`: API key de GroqCloud.
  - `GROQ_MODEL`: Modelo a utilizar (por defecto `llama-3.3-70b-versatile`).

---

## Ejecución local

```bash
# 1. Instalar dependencias del backend
npm install

# 2. Crear archivo de entorno local a partir de la plantilla
cp .env.example .env.local

# 3. Iniciar servidor Node.js
npm start
```

Para el asistente en Python:

```bash
pip install -r asistente/requirements.txt
uvicorn asistente.main:app --host 0.0.0.0 --port 8000
```

---

## Guías adicionales
- [DESPLIEGUE.md](DESPLIEGUE.md) — Configuración paso a paso de MongoDB Atlas y Render.
- [VPN-SETUP.md](VPN-SETUP.md) — Flujo de activación y configuración de la extensión VPN.
- [infra/vpn/README.md](infra/vpn/README.md) — Despliegue de WireGuard en VPS con Docker.
