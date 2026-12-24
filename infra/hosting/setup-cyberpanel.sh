#!/usr/bin/env bash
# setup-cyberpanel.sh
# Prepara un servidor Ubuntu limpio para Hosting Basico/Pro con CyberPanel + OpenLiteSpeed
# Uso: sudo bash setup-cyberpanel.sh

set -e

echo "==> Actualizando paquetes del sistema"
apt update && apt upgrade -y

echo "==> Instalando utilidades basicas"
apt install -y curl wget ufw fail2ban

echo "==> Configurando firewall (UFW)"
ufw default deny incoming
ufw default allow outgoing
ufw allow 22/tcp      # SSH
ufw allow 80/tcp      # HTTP
ufw allow 443/tcp     # HTTPS
ufw allow 8090/tcp    # CyberPanel
ufw --force enable

echo "==> Activando fail2ban"
systemctl enable --now fail2ban

echo "==> Instalando CyberPanel (OpenLiteSpeed gratis)"
sh <(curl https://cyberpanel.net/install.sh || wget -O - https://cyberpanel.net/install.sh)

echo "==> Instalacion finalizada"
echo "Recordatorios:"
echo " - Crear paquete Basico_5GB: 5 GB disco, 1 dominio, SSL Let's Encrypt automatico"
echo " - Crear paquete Pro_20GB: 20 GB disco, hasta 5 dominios, backups diarios, SSL Let's Encrypt automatico"
echo " - Activar Let's Encrypt en cada sitio desde CyberPanel > SSL"
