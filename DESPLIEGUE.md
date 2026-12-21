# Despliegue de Kloud.co con MongoDB (Atlas + Render)

El código ya está listo: `server.js` guarda los pedidos en MongoDB si existe
`MONGODB_URI`, y si no, usa el archivo local `data/pedidos.json`. Solo faltan
tus cuentas y pegar tus claves. Son dos servicios gratuitos.

## 1. MongoDB Atlas (base de datos gratis)

1. Entra a https://cloud.mongodb.com y crea una cuenta gratis.
2. **Create deployment** → plan gratuito M0 (Free) → Create.
3. En **Database Access** crea un usuario de base de datos (usuario y
   contraseña; guárdalos).
4. En **Network Access** → **Add IP Address** → **Allow Access from
   Anywhere** (`0.0.0.0/0`). Es necesario porque Render no tiene IP fija.
5. En tu clúster → **Connect** → **Drivers** → copia la cadena de conexión.
   Queda así (cambia usuario y contraseña por los tuyos):

   ```
   mongodb+srv://TU_USUARIO:TU_CONTRASENA@tu-cluster.mongodb.net/kloudco?retryWrites=true&w=majority
   ```

## 2. Render (servidor del backend gratis)

1. Entra a https://render.com y crea tu cuenta (puedes registrarte con
   GitHub).
2. **New + → Blueprint** y selecciona este repositorio
   (`Juanch007v/Kloud.co`). Render lee el `render.yaml` y crea el servicio
   `kloud-backend` automáticamente.
3. Cuando te pida las variables secretas, pega:
   - `MONGODB_URI`: la cadena del paso 1.
   - `ADMIN_TOKEN`: una clave larga inventada por ti (guárdala en un gestor
     de contraseñas). Es la misma que usarás en `admin.html`.
4. Espera el primer despliegue. Tu backend quedará en una URL como
   `https://kloud-backend.onrender.com`.

Nota: el plan gratis se "duerme" tras ~15 min sin uso y tarda ~30-50 s en
despertar en la primera visita. Es normal.

## 3. Verificar que quedó bien

Abre en el navegador: `https://kloud-backend.onrender.com/api/health`

Debe responder algo como:

```json
{ "ok": true, "service": "Kloud.co Backend", "storage": "mongodb" }
```

- Si dice `"storage": "json"`, la URI no llegó o Mongo no respondió:
  revisa la variable en Render y el paso de Network Access de Atlas.
- `POST /api/pedidos` es público (lo usa el formulario).
- `GET /api/pedidos` exige la cabecera `X-Admin-Token` con tu
  `ADMIN_TOKEN`; sin token responde 401.

## 4. Ver tus pedidos

Abre `https://kloud-backend.onrender.com/admin.html`, escribe tu
`ADMIN_TOKEN` y pulsa **Ver pedidos**. (Si abres `admin.html` desde GitHub
Pages no cargará nada: necesita correr contra el backend desplegado.)

## 5. Conectar la web pública con el backend

Pásame la URL de tu Render (ej. `https://kloud-backend.onrender.com`) y
actualizo `API_BASE_URL` en `cotizacion.html` con ese valor. Desde ahí:

- La cotización pública guardará el pedido en MongoDB primero.
- Si el servidor está dormido o falla, el formulario cae automáticamente a
  WhatsApp/correo, así que nunca perderás un pedido por estar en GitHub
  Pages.

## 6. Activación de planes VPN (pago Nequi → licencia KLD-VPN)

El pedido de un plan VPN (VPN Personal / VPN Familiar) sigue este flujo real:

1. El cliente paga por Nequi/Bancolombia y envía el comprobante.
2. El dueño abre `https://kloud-backend.onrender.com/admin.html`, busca el pedido (`KLD-...`) y pulsa **Confirmar pago (Nequi) y generar licencia** (o tu webhook propio llama a `POST /api/pedidos/:id/pagar` con `X-Admin-Token`).
3. El servidor marca el pedido como `pagado`, registra `fechaPago` y genera la licencia `KLD-VPN-XXXXXX` con fecha de vencimiento (por defecto 30 días; controla con `LICENCIA_DIAS_VALIDEZ`). También asigna una IP del pool `VPN_IP_BASE` (por ejemplo `10.8.0.2`) y la guarda en la licencia (`ipVpn`) y en el pedido; el panel admin la muestra en el detalle como evidencia (útil para reclamos). Si `VPN_IP_BASE` está vacía, no se asigna IP automática.
   Todo queda en MongoDB o `data/pedidos.json` — **nunca solo en localStorage del cliente**.
4. El cliente instala la extensión `extension-vpn`, ingresa su clave `KLD-VPN-XXXXXX` y pulsa **Validar**. La extensión consulta `GET /api/licencia/validar?clave=...` y muestra el estado real de la suscripción (activo / vencido / pendiente de pago) y la fecha de vencimiento.
5. La extensión consulta `GET /api/vpn/estado-servidor`. Si el backend no tiene `WIREGUARD_ENDPOINT` definido, muestra un aviso de **configuración pendiente** y no marca "Conectado" (el navegador no establece ningún túnel).

### Componentes necesarios para el enrutamiento real (VPN)

- **Backend API (`server.js`)**: expone creación de pedidos, confirmación de pago, validación de licencias y estado del servidor VPN. Desplígalo en Render (ver `render.yaml`) con `MONGODB_URI`, `ADMIN_TOKEN` y opcionalmente `WIREGUARD_ENDPOINT`.
- **Servidor VPN / VPS (WireGuard)**: máquina con IP pública donde corre WireGuard (`wg-quick` o `wg-easy`). Define `WIREGUARD_ENDPOINT` (ej. `https://vpn.kloud.co:51820`) en el backend. El servidor WireGuard es quien hace el enrutamiento real, el cifrado del túnel y asigna la IP virtual al cliente.
- **Configuración del cliente**: el archivo `.conf` (WireGuard) se genera en el servidor VPS con la clave pública del cliente, endpoint del servidor y `AllowedIPs`; la extensión solo lo descarga/importa en la app WireGuard del dispositivo. El navegador/extensión de Kloud.co no cifra tráfico ni crea túneles por sí sola.

Variables de entorno recomendadas en Render para el backend:

```
MONGODB_URI=mongodb+srv://...
ADMIN_TOKEN=clave-larga-secreta
WIREGUARD_ENDPOINT=https://vpn.kloud.co:51820
LICENCIA_DIAS_VALIDEZ=30
```

Nota: `ADMIN_TOKEN` del backend debe coincidir con `CLAVE_ADMIN` (`kloud-admin-2026` por defecto) en `admin.html` para que el panel pueda confirmar pagos.

## Seguridad (no saltar)

- Nunca subas tu `MONGODB_URI` ni tu `ADMIN_TOKEN` al repositorio: van solo
  como variables en Render. El archivo `.env` local está en `.gitignore`.
- `data/pedidos.json` ya no está en el repo por eso mismo: contenía pedidos
  visibles en `.../data/pedidos.json`. Ojo: sigue en commits antiguos del
  historial; si tuvo datos reales de clientes, considera cambiarlos.
- El plan gratis de Atlas tiene ~512 MB: suficiente para miles de pedidos.

---

# Cotizaciones y panel de administración (estático / GitHub Pages)

## Cómo funciona actualmente el botón "Solicitar cotización de este paquete"

En `cotizacion.html` el botón genera el código `KLD-` + marca de tiempo,
calcula subtotal / descuento / total y ahora **guarda la cotización completa**
(`localStorage`, clave `kloud_cotizaciones_v1`) antes de mostrar el alert:

- `id` (ej. `KLD-abc12`), `fecha` (ISO) y `fechaDisplay`
- `nombre` y `contacto` (WhatsApp o correo)
- `servicios` (array con nombre, precio COP/USD y periodo)
- `subtotal`, `descuento`, `total` (COP), `moneda`
- `estado`: `pendiente` (se puede cambiar a `contactado` desde el admin)

Si defines `API_BASE_URL` en `cotizacion.html` (línea `const API_BASE_URL = '';`),
el formulario también intenta hacer `POST /api/pedidos` al servidor configurado
(por ejemplo tu `server.js` en Render). Si el servidor falla, se queda guardado
en `localStorage` y se avisa en el alert.

## Limitación de localStorage (importante)

Como GitHub Pages es puramente estático, **no hay servidor ni base de datos**
almacenando las cotizaciones. `localStorage` guarda los datos **solo en el
navegador y equipo donde se hizo la solicitud**:

- Otro dispositivo o navegador no ve las cotizaciones guardadas.
- Si el cliente limpia el caché / datos del sitio, se borran.
- No se comparten entre dispositivos ni entre el cliente y el dueño automáticamente.

Por eso el panel de administración (`admin.html`) lee `localStorage` de **ese**
navegador. Es útil para pruebas y para uso interno de un solo equipo, pero **no
sirve para recibir solicitudes reales de clientes desde cualquier dispositivo**.

## Cómo recibir solicitudes reales de cualquier dispositivo

Conecta el frontend a un endpoint. Opciones gratuitas:

### 1. Backend propio (ya incluido en el repo: `server.js`)
`server.js` expone:
- `POST /api/pedidos` (público): guarda la cotización (MongoDB o `data/pedidos.json`).
- `GET /api/pedidos` (protegido con `X-Admin-Token`: `ADMIN_TOKEN`): listado para el admin.

Despliega `server.js` en Render (ver `render.yaml`), configura `MONGODB_URI` y
`ADMIN_TOKEN`, y pon la URL en `API_BASE_URL` de `cotizacion.html` y de
`admin.html`. El admin usa el token `CLAVE_ADMIN` para autenticarse.

### 2. Formspree (sin servidor propio)
Crea un formulario en https://formspree.io y obtén un endpoint (ej.
`https://formspree.io/f/TU_ID`). Desde `cotizacion.html` haz `fetch` con
`method: 'POST'` y `body: JSON.stringify(cotizacion)`. Envía también un correo
de notificación. En `admin.html` no hay listado automático (Formspree es solo
receptor); revisa los envíos en el panel de Formspree o conéctalo a Google
Sheets desde allí.

### 3. Google Sheets / Apps Script
Despliega una Apps Script como web app (`doPost`) que reciba JSON y escriba en
una hoja de cálculo. Desde `cotizacion.html` haces `fetch` a la URL de la web
app. Para leer los datos en el admin, publica otra web app con `doGet` que
devuelva las filas como JSON y consúmela desde `admin.html` (`API_BASE_URL`).

### 4. Supabase o Firebase
- Supabase: tabla `cotizaciones` con RLS, insert desde el frontend con la clave
  `anon` (aceptable para proyecto pequeño) y lectura protegida en el admin.
- Firebase: Firestore, `addDoc` desde el cotizador y `getDocs` filtrado en el
  admin (requiere inicializar el SDK de Firebase en ambas páginas).

En todos los casos, solo cambia `API_BASE_URL` y, opcionalmente, las funciones
`enviarCotizacionApi` (en `cotizacion.html`) y `leerRemota`/`sincronizarRemoto`
(en `admin.html`). El resto de la interfaz sigue igual.

## Cómo probar el apartado de administración

1. Abre `cotizacion.html`, selecciona servicios, completa nombre y contacto, y
   pulsa **Solicitar cotización de este paquete**. Se guarda en `localStorage`.
2. Abre `admin.html` (misma página/origen, mismo navegador). Escribe la clave
   `kloud-admin-2026` (cámbiala en la constante `CLAVE_ADMIN` del archivo) y
   pulsa **Desbloquear panel**.
3. Verás el listado con código, fecha, cliente, contacto, servicios, subtotal,
   descuento y total. Puedes:
   - **Buscar / filtrar** por código, cliente, contacto, servicios o estado.
   - **Ver detalle** (abre el modal con todos los servicios y el desglose
     económico).
   - **Cambiar estado** (pendiente ↔ contactado).
   - **Borrar** una cotización o vaciar todo el historial.
   - **Exportar CSV o JSON** de los registros filtrados.
4. Para probar la conexión a servidor, define `API_BASE_URL` en ambos archivos
   con la URL de tu backend y asegúrate de que el token coincida.

