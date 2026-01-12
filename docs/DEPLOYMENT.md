# Deployment Guide

This guide covers various deployment options for Homelab Chronicle.

## Table of Contents

1. [Docker Deployment](#docker-deployment)
2. [Docker Compose](#docker-compose)
3. [Proxmox LXC Container](#proxmox-lxc-container)
4. [Kubernetes](#kubernetes)
5. [Reverse Proxy Setup](#reverse-proxy-setup)
6. [SSL/TLS Configuration](#ssltls-configuration)
7. [Backup and Restore](#backup-and-restore)

## Docker Deployment

### Building the Image

```bash
# Clone the repository
git clone https://github.com/yourusername/homelab-chronicle.git
cd homelab-chronicle

# Build the Docker image
docker build -t homelab-chronicle:latest .
```

### Running the Container

```bash
# Create directories for persistent data
mkdir -p /opt/homelab-chronicle/data
mkdir -p /opt/homelab-chronicle/uploads

# Run the container
docker run -d \
  --name homelab-chronicle \
  --restart unless-stopped \
  -p 3000:3000 \
  -v /opt/homelab-chronicle/data:/data \
  -v /opt/homelab-chronicle/uploads:/app/public/uploads \
  -e DATABASE_URL=file:/data/chronicle.db \
  -e NEXTAUTH_URL=https://chronicle.yourdomain.com \
  homelab-chronicle:latest
```

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | SQLite database path (e.g., `file:/data/chronicle.db`) |
| `NEXTAUTH_URL` | Yes | Public URL of your Chronicle instance |
| `NEXTAUTH_SECRET` | No | Session encryption key (auto-generated if not set) |

## Docker Compose

The recommended way to deploy Chronicle:

```yaml
# docker-compose.yml
version: '3.8'

services:
  homelab-chronicle:
    image: homelab-chronicle:latest
    build: .
    container_name: homelab-chronicle
    restart: unless-stopped
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=file:/data/chronicle.db
      - NEXTAUTH_URL=https://chronicle.yourdomain.com
    volumes:
      - ./data:/data
      - ./uploads:/app/public/uploads
    healthcheck:
      test: ["CMD", "wget", "-q", "--spider", "http://localhost:3000/api/events"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s
```

Deploy:

```bash
docker-compose up -d
```

## Proxmox LXC Container

### Create LXC Container

```bash
# On Proxmox host
pct create 200 local:vztmpl/ubuntu-22.04-standard_22.04-1_amd64.tar.zst \
  --hostname chronicle \
  --memory 1024 \
  --cores 2 \
  --rootfs local-lvm:8 \
  --net0 name=eth0,bridge=vmbr0,ip=dhcp \
  --features nesting=1

# Start the container
pct start 200
```

### Install Docker in LXC

```bash
# Enter the container
pct enter 200

# Install Docker
apt update && apt install -y docker.io docker-compose
systemctl enable docker
systemctl start docker
```

### Deploy Chronicle

```bash
# Create directory
mkdir -p /opt/homelab-chronicle
cd /opt/homelab-chronicle

# Clone and build
git clone https://github.com/yourusername/homelab-chronicle.git .
docker build -t homelab-chronicle:latest .
docker-compose up -d
```

## Kubernetes

### Deployment Manifest

```yaml
# chronicle-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: homelab-chronicle
  labels:
    app: chronicle
spec:
  replicas: 1
  selector:
    matchLabels:
      app: chronicle
  template:
    metadata:
      labels:
        app: chronicle
    spec:
      containers:
      - name: chronicle
        image: homelab-chronicle:latest
        ports:
        - containerPort: 3000
        env:
        - name: DATABASE_URL
          value: "file:/data/chronicle.db"
        - name: NEXTAUTH_URL
          value: "https://chronicle.yourdomain.com"
        volumeMounts:
        - name: data
          mountPath: /data
        - name: uploads
          mountPath: /app/public/uploads
      volumes:
      - name: data
        persistentVolumeClaim:
          claimName: chronicle-data
      - name: uploads
        persistentVolumeClaim:
          claimName: chronicle-uploads
---
apiVersion: v1
kind: Service
metadata:
  name: chronicle-service
spec:
  selector:
    app: chronicle
  ports:
  - port: 80
    targetPort: 3000
  type: ClusterIP
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: chronicle-data
spec:
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 1Gi
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: chronicle-uploads
spec:
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 5Gi
```

Deploy:

```bash
kubectl apply -f chronicle-deployment.yaml
```

## Reverse Proxy Setup

### Traefik

```yaml
# traefik/dynamic/chronicle.yml
http:
  routers:
    chronicle:
      rule: "Host(`chronicle.yourdomain.com`)"
      entryPoints:
        - websecure
      service: chronicle
      tls:
        certResolver: letsencrypt

  services:
    chronicle:
      loadBalancer:
        servers:
          - url: "http://chronicle-host:3000"
        healthCheck:
          path: /api/events
          interval: 30s
          timeout: 5s
```

### Nginx

```nginx
# /etc/nginx/sites-available/chronicle
server {
    listen 80;
    server_name chronicle.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name chronicle.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/chronicle.yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/chronicle.yourdomain.com/privkey.pem;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Increase upload size limit for images
    client_max_body_size 10M;
}
```

### Caddy

```caddyfile
chronicle.yourdomain.com {
    reverse_proxy localhost:3000
}
```

## SSL/TLS Configuration

### Let's Encrypt with Certbot

```bash
# Install certbot
apt install certbot python3-certbot-nginx

# Get certificate
certbot --nginx -d chronicle.yourdomain.com

# Auto-renewal is configured automatically
```

### Self-Signed Certificate (for internal use)

```bash
# Generate self-signed certificate
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout /etc/ssl/private/chronicle.key \
  -out /etc/ssl/certs/chronicle.crt \
  -subj "/CN=chronicle.yourdomain.com"
```

## Backup and Restore

### Manual Backup

```bash
# Stop the container
docker stop homelab-chronicle

# Backup database and uploads
tar -czvf chronicle-backup-$(date +%Y%m%d).tar.gz \
  /opt/homelab-chronicle/data \
  /opt/homelab-chronicle/uploads

# Start the container
docker start homelab-chronicle
```

### Automated Backup Script

```bash
#!/bin/bash
# /opt/scripts/backup-chronicle.sh

BACKUP_DIR="/backups/chronicle"
DATE=$(date +%Y%m%d_%H%M%S)

# Create backup directory
mkdir -p $BACKUP_DIR

# Backup database (no downtime needed for SQLite)
cp /opt/homelab-chronicle/data/chronicle.db $BACKUP_DIR/chronicle-$DATE.db

# Backup uploads
tar -czf $BACKUP_DIR/uploads-$DATE.tar.gz /opt/homelab-chronicle/uploads

# Keep only last 7 backups
find $BACKUP_DIR -name "*.db" -mtime +7 -delete
find $BACKUP_DIR -name "*.tar.gz" -mtime +7 -delete

echo "Backup completed: $DATE"
```

Add to crontab:

```bash
# Run daily at 2 AM
0 2 * * * /opt/scripts/backup-chronicle.sh
```

### Restore from Backup

```bash
# Stop the container
docker stop homelab-chronicle

# Restore database
cp /backups/chronicle/chronicle-20240112.db /opt/homelab-chronicle/data/chronicle.db

# Restore uploads
tar -xzf /backups/chronicle/uploads-20240112.tar.gz -C /

# Start the container
docker start homelab-chronicle
```

## Health Checks

The application exposes a health check endpoint:

```bash
# Check if the application is healthy
curl http://localhost:3000/api/events
```

For Docker health checks, the container is configured to check this endpoint every 30 seconds.

## Troubleshooting

### Container won't start

```bash
# Check logs
docker logs homelab-chronicle

# Common issues:
# - Database permission errors: ensure volumes are writable
# - Port conflicts: check if port 3000 is in use
```

### Database locked errors

```bash
# SQLite can have locking issues with concurrent writes
# Solution: Ensure only one instance is running
docker ps | grep chronicle
```

### Uploads not working

```bash
# Check upload directory permissions
ls -la /opt/homelab-chronicle/uploads

# Fix permissions
chmod 777 /opt/homelab-chronicle/uploads
```
