# Kloud.co VPN - Configuración de infraestructura real

## Qué se implementó

| Punto | Estado | Detalle |
|-------|--------|---------|
| 1 dispositivo | Backend + Extensión | `deviceId` vinculado a clave `KLD-VPN-XXXXXX`. Segundo dispositivo recibe 409 `DISPOSITIVO_CONFLICTO`. |
| Servidores WireGuard | Backend + Extensión | `GET /api/vpn/servidores` lee `VPN_SERVERS_JSON` o `data/servidores.json`. Latencia medida por HEAD a `/health`. |
| Config `.conf` | Backend | `GET /api/vpn/config` genera par de claves X25519 cliente/servidor y archivo `.conf` listo para importar en WireGuard app. |
| Estado real | Backend | `GET /api/vpn/estado-servidor` verifica conectividad contra el endpoint, no solo si la variable de entorno existe. |
| Cero registros | Backend + UI | `/api/vpn/*` no registra IPs de origen, historial ni tráfico. Facturación (pedidos/comprobantes) se guarda por separado y puede anonimizarse con `/api/vpn/limpieza-comprobantes`. |
| Guía de activación | UI | Pasos 1-5 en extensión y en modal post-pago del cotizador. |

## Qué falta (depende de ti)

Un nodo WireGuard real corriendo en un servidor con IP pública. Sin esto:

- `GET /api/vpn/servidores` devuelve la lista pero todos marcan `mantenimiento` (latencia null).
- `GET /api/vpn/estado-servidor` devuelve `conectado: false`.
- No se puede descargar un `.conf` que funcione contra un nodo real.

## Pasos para conectar el nodo real

### Opción A: Docker Compose (recomendado)

```bash
# 1. En tu VPS con IP pública, copia wireguard-docker-compose.yml y health.conf
# 2. Edita wireguard-docker-compose.yml: reemplaza __PUBLIC_IP_OR_DOMAIN__ por tu IP pública
# 3. Ejecuta:
docker compose up -d

# 4. Obtén la public key del servidor:
docker exec kloud-wg cat /config/peer_kloud-client/publickey

# 5. En el backend de Kloud.co (.env):
WIREGUARD_ENDPOINT=https://<TU_IP_PUBLICA>:51820
WIREGUARD_SERVER_PUBLIC_KEY=<PUBLIC_KEY_DEL_PASO_4>
VPN_SERVERS_JSON=[{"id":"vps-01","nombre":"VPS 01","endpoint":"https://<TU_IP>:51820","healthUrl":"http://<TU_IP>:8080/health","ipPool":"10.8.0.0/24"}]

# 6. Reinicia el backend de Kloud.co
```

### Opción B: Linux bare-metal

```bash
# 1. En tu VPS con IP pública:
sudo bash setup-wireguard.sh <TU_IP_PUBLICA>

# 2. Anota la PUBLIC KEY que imprime el script
# 3. Configura .env de Kloud.co igual que en la opción A
```

## Variables de entorno (.env)

```
PORT=3000
ADMIN_TOKEN=cambia-esto-por-una-clave-secreta
WIREGUARD_ENDPOINT=https://<TU_IP_PUBLICA>:51820
WIREGUARD_PORT=51820
WIREGUARD_SERVER_PUBLIC_KEY=<PUBLIC_KEY_DEL_NODO>
VPN_SUBNET=10.8.0.0/24
VPN_IP_BASE=10.8.0.2
VPN_SERVERS_JSON=[{"id":"vps-01","nombre":"VPS 01","endpoint":"https://<TU_IP>:51820","healthUrl":"http://<TU_IP>:8080/health","ipPool":"10.8.0.0/24","dns":"1.1.1.1,8.8.8.8","mtu":1420,"persistentKeepalive":25,"allowedIPs":"0.0.0.0/0,::/0"}]
LICENCIA_DIAS_VALIDEZ=30
COMPROBANTES_DIAS_ANTIGUEDAD=90
```

## Flujo de activación real (usuario)

1. Paga la VPN Personal ($17.500 COP) vía Nequi/Bancolombia.
2. Admin confirma pago (`POST /api/pedidos/:id/pagar`) o cliente sube comprobante (`POST /api/pedidos/:id/comprobante`).
3. Backend genera clave `KLD-VPN-XXXXXX` y la guarda en `pedido.licencias[]`.
4. Cliente instala la extensión Kloud.co VPN y configura `API_BASE_URL` hacia tu backend.
5. Cliente ingresa la clave, pulsa "Validar" → se vincula a su `deviceId` (1 dispositivo).
6. Cliente elige servidor, descarga `.conf` (o escanea QR).
7. Cliente importa el `.conf` en la app oficial de WireGuard (PC/Mac/Android/iOS) y activa.

## Endpoints del backend

| Endpoint | Método | Descripción |
|----------|--------|-------------|
| `/api/licencia/validar?clave=&deviceId=` | GET | Valida clave y vincula deviceId (409 si ya está en otro dispositivo) |
| `/api/licencia/activar` | POST | Vincula explícitamente clave + deviceId |
| `/api/licencia/desvincular` | POST | Libera la clave del deviceId |
| `/api/vpn/servidores` | GET | Lista servidores con latencia real y estado activo/mantenimiento |
| `/api/vpn/config?clave=&deviceId=&servidor=` | GET | Descarga `.conf` de WireGuard listo para importar |
| `/api/vpn/estado-servidor` | GET | Conectividad real contra el endpoint WireGuard |
| `/api/vpn/limpieza-comprobantes` | POST | Admin: anonimiza comprobantes de pago antiguos (no-logs) |

## Archivos modificados

- `server.js` — deviceId, endpoints activar/desvincular/servidores/config/estado/limpieza, claves X25519
- `extension-vpn/popup.js` — deviceId persistente, servidores reales, latencia, .conf, QR, sin switch falso, guía
- `extension-vpn/popup.html` — lista dinámica, QR, preview .conf, device ID, pasos de activación
- `cotizacion.html` — guía de activación post-pago en modal de éxito
- `index.html`, `kloud-chat.js`, `js/i18n.js`, `asistente/planes.txt`, `kloud-chat/planes.txt` — copy honesto (sin +50 servidores, cero registros aclarado)
- `.env.example` — variables nuevas
- `data/servidores.json` — catálogo base (3 servidores ejemplo)
- `wireguard-docker-compose.yml`, `health.conf`, `setup-wireguard.sh` — infraestructura WireGuard real
