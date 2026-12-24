# VPN Kloud.co (wg-easy)

## Levantar en el VPS (Ubuntu)

```bash
cd /opt/kloud-vpn
cp .env.example .env
# edita .env con tu IP/dominio y contraseña
docker compose up -d
```

## Crear perfiles

1. Abre `http://IP_VPS:51821` e inicia sesión con la contraseña definida en `WG_PASSWORD`.
2. **Personal (1 perfil):** crea 1 cliente, descarga el `.conf` y envíalo al cliente.
3. **Familiar (5 perfiles):** crea 5 clientes (uno por dispositivo/persona) y envía cada `.conf`.

## Puertos requeridos en el firewall del VPS

- UDP 51820 (WireGuard)
- TCP 51821 (interfaz web wg-easy)
