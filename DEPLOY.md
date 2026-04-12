# ShopBD — Deployment Guide

## Stack

| Layer    | Technology                    | Version  |
|----------|-------------------------------|----------|
| Backend  | Laravel (PHP)                 | 11.x     |
| Frontend | React + Vite + Tailwind CSS   | 18.x     |
| Database | MySQL                         | 8.x      |
| Runtime  | PHP                           | 8.2+     |
| Runtime  | Node.js                       | 20.x     |

---

## Project Structure

```
regreen_webpage/
├── shopbd-backend/     # Laravel API
└── shopbd-frontend/    # React (Vite) SPA
```

---

## 1. Server Requirements

- PHP 8.2+ with extensions: `mbstring`, `openssl`, `pdo`, `tokenizer`, `xml`, `ctype`, `json`, `bcmath`, `fileinfo`, `gd`
- Composer 2.x
- Node.js 20.x + npm
- MySQL 8.x
- Nginx or Apache
- (Optional) PM2 for Node process management

---

## 2. Clone the Repository

```bash
git clone <your-repo-url> /var/www/shopbd
cd /var/www/shopbd
```

---

## 3. Backend Setup (Laravel)

### 3.1 Install PHP dependencies

```bash
cd shopbd-backend
composer install --optimize-autoloader --no-dev
```

### 3.2 Environment file

```bash
cp .env.example .env
php artisan key:generate
```

Edit `.env`:

```env
APP_NAME=ShopBD
APP_ENV=production
APP_DEBUG=false
APP_URL=https://yourdomain.com

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=shopbd
DB_USERNAME=your_db_user
DB_PASSWORD=your_db_password

SANCTUM_STATEFUL_DOMAINS=yourdomain.com
SESSION_DOMAIN=.yourdomain.com

FILESYSTEM_DISK=public
```

### 3.3 Database

```bash
php artisan migrate --force
php artisan db:seed --force
```

> Default admin credentials after seeding:
> - **Email:** `admin@shopbd.com`
> - **Password:** `password`
> ⚠️ Change the password immediately after first login.

### 3.4 Storage symlink

```bash
php artisan storage:link
```

### 3.5 Optimize for production

```bash
php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan optimize
```

---

## 4. Frontend Setup (React)

### 4.1 Install dependencies

```bash
cd shopbd-frontend
npm install
```

### 4.2 Environment file

```bash
cp .env.example .env    # or create manually
```

Create `.env` (production):

```env
VITE_API_URL=https://yourdomain.com/api
```

### 4.3 Build for production

```bash
npm run build
```

Output is in `shopbd-frontend/dist/`.

---

## 5. Nginx Configuration

### 5.1 Single domain (API at `/api`, frontend at `/`)

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    server_name yourdomain.com www.yourdomain.com;

    ssl_certificate     /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    # ── Frontend (React SPA) ──────────────────────────────
    root /var/www/shopbd/shopbd-frontend/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # ── Backend (Laravel API) ─────────────────────────────
    location /api/ {
        root /var/www/shopbd/shopbd-backend/public;
        fastcgi_pass unix:/var/run/php/php8.2-fpm.sock;
        fastcgi_index index.php;
        fastcgi_param SCRIPT_FILENAME /var/www/shopbd/shopbd-backend/public/index.php;
        include fastcgi_params;
    }

    # ── Laravel Storage (uploaded images) ────────────────
    location /storage/ {
        alias /var/www/shopbd/shopbd-backend/storage/app/public/;
        try_files $uri =404;
    }

    # ── Security headers ──────────────────────────────────
    add_header X-Frame-Options "SAMEORIGIN";
    add_header X-Content-Type-Options "nosniff";
    add_header Referrer-Policy "strict-origin-when-cross-origin";

    client_max_body_size 10M;
}
```

### 5.2 Separate subdomains (recommended for larger projects)

| Subdomain           | Points to                         |
|---------------------|-----------------------------------|
| `yourdomain.com`    | `shopbd-frontend/dist`            |
| `api.yourdomain.com`| `shopbd-backend/public`           |

Update `.env` (frontend):
```env
VITE_API_URL=https://api.yourdomain.com/api
```

Update `.env` (backend):
```env
APP_URL=https://api.yourdomain.com
SANCTUM_STATEFUL_DOMAINS=yourdomain.com
```

---

## 6. Apache Configuration (alternative)

### Backend `.htaccess` — already included in Laravel's `public/` folder.

### Frontend — add `shopbd-frontend/dist/.htaccess`:

```apache
Options -MultiViews
RewriteEngine On
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule ^ index.html [QSA,L]
```

---

## 7. File Permissions

```bash
cd /var/www/shopbd/shopbd-backend
chown -R www-data:www-data storage bootstrap/cache
chmod -R 775 storage bootstrap/cache
```

---

## 8. SSL Certificate (Let's Encrypt)

```bash
apt install certbot python3-certbot-nginx
certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

Auto-renewal is set up automatically. Verify:

```bash
certbot renew --dry-run
```

---

## 9. Local Development

### Backend

```bash
cd shopbd-backend
php artisan serve
# Runs at http://localhost:8000
```

### Frontend

```bash
cd shopbd-frontend
# .env must contain:
# VITE_API_URL=http://localhost:8000/api
npm run dev
# Runs at http://localhost:5173
```

### Admin Panel
```
URL:      http://localhost:5173/admin/login
Email:    admin@shopbd.com
Password: password
```

---

## 10. Image Upload Storage

Product images are stored at:

```
shopbd-backend/storage/app/public/products/{product-slug}/{type}.{ext}
```

Example:
```
storage/app/public/products/xiaomi-redmi-note-13-pro/front.webp
storage/app/public/products/xiaomi-redmi-note-13-pro/back.jpg
storage/app/public/products/xiaomi-redmi-note-13-pro/side.jpg
storage/app/public/products/xiaomi-redmi-note-13-pro/camera.jpg
```

Public URL: `https://yourdomain.com/storage/products/{slug}/{type}.{ext}`

---

## 11. Environment Variables Reference

### Backend (`.env`)

| Key                      | Description                          | Example                        |
|--------------------------|--------------------------------------|--------------------------------|
| `APP_ENV`                | Environment                          | `production`                   |
| `APP_KEY`                | Laravel app key (auto-generated)     | `base64:...`                   |
| `APP_URL`                | Backend base URL                     | `https://yourdomain.com`       |
| `DB_DATABASE`            | MySQL database name                  | `shopbd`                       |
| `DB_USERNAME`            | MySQL username                       | `shopbd_user`                  |
| `DB_PASSWORD`            | MySQL password                       | `strong_password`              |
| `SANCTUM_STATEFUL_DOMAINS`| Frontend domain for auth            | `yourdomain.com`               |
| `FILESYSTEM_DISK`        | Storage driver                       | `public`                       |

### Frontend (`.env`)

| Key             | Description              | Example                             |
|-----------------|--------------------------|-------------------------------------|
| `VITE_API_URL`  | Laravel API base URL     | `https://yourdomain.com/api`        |

---

## 12. Post-Deploy Checklist

- [ ] `APP_DEBUG=false` in backend `.env`
- [ ] Admin password changed from default
- [ ] `php artisan storage:link` executed
- [ ] File permissions set (`www-data` owns `storage/`)
- [ ] SSL certificate installed and auto-renewal verified
- [ ] `php artisan optimize` run
- [ ] Frontend built with `npm run build`
- [ ] `VITE_API_URL` points to production API URL
- [ ] Database seeded (`php artisan db:seed --force`)
- [ ] Test image upload from Admin → Products

---

## 13. Useful Commands

```bash
# Clear all caches
php artisan optimize:clear

# Re-run migrations (fresh start — DELETES all data)
php artisan migrate:fresh --seed

# View logs
tail -f shopbd-backend/storage/logs/laravel.log

# Rebuild frontend
cd shopbd-frontend && npm run build

# Restart PHP-FPM after config changes
systemctl restart php8.2-fpm

# Reload Nginx
nginx -t && systemctl reload nginx
```