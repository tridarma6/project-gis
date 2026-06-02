# Panduan Deployment

## Docker Deployment

### Prerequisites
- Docker & Docker Compose

### 1. Build Images

```bash
# Backend
docker build -t bengkel-gis-backend ./backend

# Frontend
docker build -t bengkel-gis-frontend ./frontend
```

### 2. Docker Compose

Buat `docker-compose.yml` di root project:

```yaml
version: '3.8'

services:
  db:
    image: postgis/postgis:16-3.4
    environment:
      POSTGRES_DB: bengkel_gis
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    volumes:
      - pgdata:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  backend:
    build: ./backend
    ports:
      - "8080:8080"
    environment:
      DB_HOST: db
      DB_PORT: 5432
      DB_USER: postgres
      DB_PASSWORD: postgres
      DB_NAME: bengkel_gis
      JWT_SECRET: ganti-dengan-secret
      PORT: 8080
    depends_on:
      - db

  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend

volumes:
  pgdata:
```

### 3. Run

```bash
docker compose up -d
```

## Manual Deployment (Production)

### Backend (Go)

1. Build binary:
```bash
cd backend
go build -o server ./cmd/server/
```

2. Run with systemd (Linux):

Buat file `/etc/systemd/system/bengkel-gis.service`:

```ini
[Unit]
Description=BengkelGIS Backend
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/opt/bengkel-gis/backend
ExecStart=/opt/bengkel-gis/backend/server
Restart=always
EnvironmentFile=/opt/bengkel-gis/backend/.env

[Install]
WantedBy=multi-user.target
```

```bash
systemctl daemon-reload
systemctl enable bengkel-gis
systemctl start bengkel-gis
```

### Frontend (Nginx)

1. Build:
```bash
cd frontend
npm run build
```

2. Nginx config `/etc/nginx/sites-available/bengkel-gis`:

```nginx
server {
    listen 80;
    server_name bengkel-gis.example.com;

    root /opt/bengkel-gis/frontend/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://localhost:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /uploads {
        proxy_pass http://localhost:8080;
    }
}
```

3. Enable site:
```bash
ln -s /etc/nginx/sites-available/bengkel-gis /etc/nginx/sites-enabled/
nginx -t
systemctl reload nginx
```

## VPS / Cloud Deployment

### Minimum Requirements
- 1 CPU, 1GB RAM
- 20GB SSD
- Ubuntu 22.04 / Debian 12

### Quick Setup Script

```bash
#!/bin/bash
# Setup script for BengkelGIS

# Install dependencies
apt update
apt install -y postgresql postgresql-contrib postgis nginx certbot python3-certbot-nginx

# Setup PostgreSQL
sudo -u postgres psql -c "CREATE DATABASE bengkel_gis;"
sudo -u postgres psql -c "CREATE EXTENSION postgis;" -d bengkel_gis

# Setup Go app
useradd -m -s /bin/bash bengkel
cp -r backend /opt/bengkel-gis/backend
cd /opt/bengkel-gis/backend
go build -o server ./cmd/server/

# Setup Frontend
cp -r frontend /opt/bengkel-gis/frontend
cd /opt/bengkel-gis/frontend
npm install && npm run build

# Setup SSL (optional)
certbot --nginx -d bengkel-gis.example.com
```
