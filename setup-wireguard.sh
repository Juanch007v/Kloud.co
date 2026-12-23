#!/usr/bin/env bash
# =====================================================================
# Kloud.co VPN - Nodo WireGuard real (Linux bare-metal / VPS)
# =====================================================================
# Requisitos: root, Ubuntu/Debian, wireguard-tools, iproute2
# Uso: sudo bash setup-wireguard.sh <IP_PUBLICA_O_DOMINIO>
# =====================================================================

set -euo pipefail

PUBLIC_IP="${1:-}"
if [ -z "$PUBLIC_IP" ]; then
  echo "Uso: sudo bash $0 <IP_PUBLICA_O_DOMINIO>"
  exit 1
fi

WG_PORT="51820"
WG_SUBNET="10.8.0.0/24"
WG_INTERFACE="wg0"
WG_CONFIG_DIR="/etc/wireguard"
HEALTH_PORT="8080"

echo "[1/6] Instalando paquetes..."
apt-get update -y && apt-get install -y wireguard-tools iproute2 iptables curl ca-certificates

echo "[2/6] Generando claves WireGuard..."
umask 077
SERVER_PRIVATE_KEY=$(wg genkey)
SERVER_PUBLIC_KEY=$(echo "$SERVER_PRIVATE_KEY" | wg pubkey)

echo "$SERVER_PRIVATE_KEY" > "$WG_CONFIG_DIR/server_private.key"
echo "$SERVER_PUBLIC_KEY" > "$WG_CONFIG_DIR/server_public.key"

CLIENT_PRIVATE_KEY=$(wg genkey)
CLIENT_PUBLIC_KEY=$(echo "$CLIENT_PRIVATE_KEY" | wg pubkey)

echo "[3/6] Configurando interfaz $WG_INTERFACE..."
cat > "$WG_CONFIG_DIR/$WG_INTERFACE.conf" <<EOF
[Interface]
Address = 10.8.0.1/24
SaveConfig = true
PrivateKey = $SERVER_PRIVATE_KEY
ListenPort = $WG_PORT
PostUp = iptables -A FORWARD -i $WG_INTERFACE -j ACCEPT; iptables -t nat -A POSTROUTING -o eth0 -j MASQUERADE; iptables -A FORWARD -o $WG_INTERFACE -j ACCEPT
PostDown = iptables -D FORWARD -i $WG_INTERFACE -j ACCEPT; iptables -t nat -D POSTROUTING -o eth0 -j MASQUERADE; iptables -D FORWARD -o $WG_INTERFACE -j ACCEPT

[Peer]
# kloud-client
PublicKey = $CLIENT_PUBLIC_KEY
AllowedIPs = 10.8.0.2/32
EOF

echo "[4/6] Levantando WireGuard..."
wg-quick up "$WG_INTERFACE"
systemctl enable wg-quick@wg0 2>/dev/null || true

echo "[5/6] Abriendo puertos en el firewall..."
iptables -A INPUT -p udp --dport "$WG_PORT" -j ACCEPT 2>/dev/null || true
iptables -A INPUT -p tcp --dport "$HEALTH_PORT" -j ACCEPT 2>/dev/null || true
iptables -A FORWARD -m state --state RELATED,ESTABLISHED -j ACCEPT 2>/dev/null || true
iptables -t nat -A POSTROUTING -o eth0 -j MASQUERADE 2>/dev/null || true

echo "[6/6] Levantando endpoint de salud (/health) en puerto $HEALTH_PORT..."
# Servidor HTTP mínimo con Python (siempre disponible en Linux)
python3 -m http.server "$HEALTH_PORT" --bind 0.0.0.0 &
HEALTH_PID=$!
echo $HEALTH_PID > /var/run/kloud-wg-health.pid
# Nota: para producción reemplaza esto por nginx o systemd service

echo ""
echo "================================================================="
echo "Nodo WireGuard levantado correctamente."
echo "IP pública / dominio : $PUBLIC_IP"
echo "Puerto WireGuard     : $WG_PORT (UDP)"
echo "Endpoint salud       : http://$PUBLIC_IP:$HEALTH_PORT/health"
echo "Subred VPN           : $WG_SUBNET"
echo ""
echo "PUBLIC KEY del servidor (para .env de Kloud.co):"
echo "$SERVER_PUBLIC_KEY"
echo ""
echo "CLIENT PUBLIC KEY (para registrar en el servidor WireGuard):"
echo "$CLIENT_PUBLIC_KEY"
echo ""
echo "Siguiente paso:"
echo "  1. Define WIREGUARD_ENDPOINT=https://$PUBLIC_IP:$WG_PORT  en .env de Kloud.co"
echo "  2. Define WIREGUARD_SERVER_PUBLIC_KEY=$SERVER_PUBLIC_KEY"
echo "  3. Agrega a data/servidores.json:"
echo "     {"
echo "       \"id\": \"vps-01\","
echo "       \"nombre\": \"VPS 01\","
echo "       \"endpoint\": \"https://$PUBLIC_IP:$WG_PORT\","
echo "       \"healthUrl\": \"http://$PUBLIC_IP:$HEALTH_PORT/health\","
echo "       \"ipPool\": \"10.8.0.0/24\","
echo "       \"dns\": \"1.1.1.1,8.8.8.8\""
echo "     }"
echo "================================================================="
