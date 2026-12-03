#!/usr/bin/env bash
set -euo pipefail

DOMAIN="149.41.207.162.sslip.io"
APP_DIR="$HOME/gudang-farmasi"

echo "=== 1. Install Nginx & Certbot ==="
sudo apt update
sudo apt install -y nginx certbot python3-certbot-nginx

echo "=== 2. Pasang konfigurasi Reverse Proxy Nginx (Port 80 -> 3075) ==="
sudo cp "$APP_DIR/deploy/nginx-gudang-farmasi.conf" /etc/nginx/sites-available/gudang-farmasi
sudo ln -sf /etc/nginx/sites-available/gudang-farmasi /etc/nginx/sites-enabled/gudang-farmasi
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl reload nginx

echo "=== 3. Buka Firewall HTTP & HTTPS ==="
if command -v ufw >/dev/null 2>&1; then
  sudo ufw allow 'Nginx Full' || true
fi

echo "=== 4. Pasang Sertifikat HTTPS Gratis (Let's Encrypt) ==="
sudo certbot --nginx -d "$DOMAIN" --non-interactive --agree-tos --register-unsafely-without-email --redirect

echo "=== Selesai! Aplikasi aktif di https://$DOMAIN ==="
