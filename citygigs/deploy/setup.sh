#!/usr/bin/env bash
# Sets up (or updates) CityGigs on a fresh Ubuntu 22.04/24.04 EC2 instance.
# Run from the project folder on the server:  bash deploy/setup.sh
# Safe to run again after uploading new code: it rebuilds and restarts.
set -euo pipefail

APP_DIR="$(cd "$(dirname "$0")/.." && pwd)"
WEB_ROOT=/var/www/citygigs
# public address for CLIENT_URL. pass PUBLIC_HOST=yourdomain.com to override
ec2_public_ip() {
    local token
    token="$(curl -sf -m 3 -X PUT http://169.254.169.254/latest/api/token -H 'X-aws-ec2-metadata-token-ttl-seconds: 60' || true)"
    curl -sf -m 3 -H "X-aws-ec2-metadata-token: $token" http://169.254.169.254/latest/meta-data/public-ipv4 || curl -sf -m 5 https://checkip.amazonaws.com || echo localhost
}
PUBLIC_HOST="${PUBLIC_HOST:-$(ec2_public_ip)}"

echo "==> Deploying from $APP_DIR for http://$PUBLIC_HOST"

# 1. system packages (first run only)
if ! command -v node >/dev/null || ! command -v nginx >/dev/null || ! command -v docker >/dev/null; then
    sudo apt-get update -y
    sudo apt-get install -y ca-certificates curl nginx docker.io
    curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
    sudo apt-get install -y nodejs
    sudo systemctl enable --now docker
fi

# small instances (1 GB RAM) run out of memory during npm install / vite build without swap
if ! swapon --show | grep -q swapfile; then
    sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile
    echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab >/dev/null
fi

# 2. MongoDB in docker, only reachable from this machine (docker ports skip the firewall, so bind to 127.0.0.1)
if ! sudo docker ps -a --format '{{.Names}}' | grep -q '^citygigs-mongo$'; then
    sudo docker run -d --name citygigs-mongo -p 127.0.0.1:27017:27017 \
        -v citygigs-data:/data/db --restart unless-stopped mongo:7
fi
sudo docker start citygigs-mongo >/dev/null

# 3. backend
cd "$APP_DIR/backend"
if [ ! -f .env ]; then
    ADMIN_PASSWORD="$(openssl rand -base64 12)"
    cat > .env <<EOF
PORT=8000
DB_URL=mongodb://127.0.0.1:27017/citygigs
CLIENT_URL=http://$PUBLIC_HOST
JWT_SECRET=$(openssl rand -hex 32)
ADMIN_EMAIL=admin@citygigs.test
ADMIN_PASSWORD=$ADMIN_PASSWORD
EOF
    chmod 600 .env
    echo "==> Created backend/.env (admin password is in that file)"
fi
npm ci --omit=dev
for i in $(seq 1 20); do sudo docker exec citygigs-mongo mongosh --quiet --eval 'db.runCommand({ping:1})' >/dev/null 2>&1 && break; sleep 2; done
npm run seed

# run the api as a systemd service so it restarts on crash and on reboot
sudo tee /etc/systemd/system/citygigs-api.service >/dev/null <<EOF
[Unit]
Description=CityGigs API
After=network.target docker.service

[Service]
WorkingDirectory=$APP_DIR/backend
ExecStart=$(command -v node) index.js
Restart=always
User=$USER
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
EOF
sudo systemctl daemon-reload
sudo systemctl enable citygigs-api >/dev/null
sudo systemctl restart citygigs-api

# 4. frontend: the browser calls /api on the same host, nginx forwards it to the backend
cd "$APP_DIR/frontend"
npm ci
VITE_API_URL=/api npm run build
sudo mkdir -p "$WEB_ROOT"
sudo rm -rf "$WEB_ROOT"/*
sudo cp -r dist/* "$WEB_ROOT"/

# 5. nginx
sudo cp "$APP_DIR/deploy/nginx.conf" /etc/nginx/sites-available/citygigs
sudo ln -sf /etc/nginx/sites-available/citygigs /etc/nginx/sites-enabled/citygigs
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl reload nginx

sleep 2
if curl -sf http://127.0.0.1/api/ >/dev/null; then
    echo "==> Done. Open http://$PUBLIC_HOST"
    echo "    Admin login: see ADMIN_EMAIL / ADMIN_PASSWORD in $APP_DIR/backend/.env"
else
    echo "==> API did not answer. Check: sudo journalctl -u citygigs-api -n 50"
    exit 1
fi
