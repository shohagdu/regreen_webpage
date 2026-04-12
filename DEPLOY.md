# ShopBD — Deployment Guide
## Target URL: https://shohozit.com/regreen_webpage/

---

## Stack

| Layer    | Technology                  | Version |
|----------|-----------------------------|---------|
| Backend  | Laravel (PHP)               | 11.x    |
| Frontend | React + Vite + Tailwind CSS | 18.x    |
| Database | MySQL                       | 8.x     |
| PHP      |                             | 8.2+    |
| Node.js  |                             | 20.x    |

---

## Folder Structure on Server

```
/public_html/regreen_webpage/          ← React build output (dist/)
/public_html/regreen_webpage/api/      ← Laravel public/ folder
/public_html/regreen_webpage/storage/  ← symlink to Laravel storage
```

---

## Step 1 — Build Frontend Locally

```bash
cd shopbd-frontend
npm install
npm run build
```

Output folder: `shopbd-frontend/dist/`

Upload everything inside `dist/` to:
```
/public_html/regreen_webpage/
```

---

## Step 2 — Upload Backend

Upload the entire `shopbd-backend/` folder to your server.  
Recommended path: `/home/your_user/shopbd-backend/`  
*(keep it outside `public_html` for security)*

Then symlink (or copy) only `shopbd-backend/public/` into web root:

```bash
ln -s /home/your_user/shopbd-backend/public /public_html/regreen_webpage/api
```

Or if your host doesn't allow symlinks, copy the `public/` folder and edit `index.php`:

```php
// shopbd-backend/public/index.php  — update paths:
require __DIR__.'/../shopbd-backend/vendor/autoload.php';
$app = require_once __DIR__.'/../shopbd-backend/bootstrap/app.php';
```

---

## Step 3 — Backend `.env`

Copy `.env.production` to `.env` inside `shopbd-backend/`:

```env
APP_NAME=ShopBD
APP_ENV=production
APP_DEBUG=false
APP_URL=https://shohozit.com/regreen_webpage

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=shopbd
DB_USERNAME=your_db_user
DB_PASSWORD=your_db_password

SANCTUM_STATEFUL_DOMAINS=shohozit.com
SESSION_DOMAIN=.shohozit.com

FILESYSTEM_DISK=public
```

---

## Step 4 — Database Setup

```bash
cd shopbd-backend
php artisan migrate --force
php artisan db:seed --force
```

Default admin login after seeding:
- **Email:** `admin@shopbd.com`
- **Password:** `password`
- ⚠️ Change this immediately after first login.

---

## Step 5 — Storage Symlink

```bash
cd shopbd-backend
php artisan storage:link
```

This creates `shopbd-backend/public/storage` → `shopbd-backend/storage/app/public`

Then make the storage accessible at `/regreen_webpage/storage/`:

```bash
ln -s /home/your_user/shopbd-backend/storage/app/public \
      /public_html/regreen_webpage/storage
```

---

## Step 6 — Production Optimize

```bash
cd shopbd-backend
php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan optimize
```

---

## Step 7 — `.htaccess` Files

### 7.1 — React SPA (`/public_html/regreen_webpage/.htaccess`)

Create this file so React Router works on page refresh:

```apache
Options -MultiViews
RewriteEngine On
RewriteBase /regreen_webpage/

# Send /regreen_webpage/api/* to Laravel (skip SPA rewrite)
RewriteRule ^api/ - [L]
RewriteRule ^storage/ - [L]

# For everything else, serve index.html (React SPA)
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^ index.html [QSA,L]
```

### 7.2 — Laravel API (`/public_html/regreen_webpage/api/.htaccess`)

Laravel's default `.htaccess` inside `public/` already handles this.  
Verify it exists and contains `RewriteRule ^ index.php [L]`.

---

## Step 8 — CORS (Backend)

Edit `shopbd-backend/config/cors.php`:

```php
'allowed_origins' => ['https://shohozit.com'],
'allowed_methods' => ['*'],
'allowed_headers' => ['*'],
'supports_credentials' => true,
```

---

## Step 9 — File Permissions

```bash
chmod -R 755 /public_html/regreen_webpage/
chmod -R 775 /home/your_user/shopbd-backend/storage
chmod -R 775 /home/your_user/shopbd-backend/bootstrap/cache
chown -R www-data:www-data /home/your_user/shopbd-backend/storage
```

---

## Final URLs

| Page             | URL                                                     |
|------------------|---------------------------------------------------------|
| Homepage         | https://shohozit.com/regreen_webpage/                   |
| Admin Login      | https://shohozit.com/regreen_webpage/admin/login        |
| API Base         | https://shohozit.com/regreen_webpage/api/               |
| Product Images   | https://shohozit.com/regreen_webpage/storage/products/  |

---

## Post-Deploy Checklist

- [ ] `dist/` uploaded to `/public_html/regreen_webpage/`
- [ ] Laravel backend uploaded outside `public_html`
- [ ] `.env` configured with production DB credentials
- [ ] `APP_DEBUG=false`
- [ ] `php artisan migrate --force` run
- [ ] `php artisan db:seed --force` run
- [ ] `php artisan storage:link` run
- [ ] `php artisan optimize` run
- [ ] `/regreen_webpage/.htaccess` created for React SPA
- [ ] Storage accessible at `/regreen_webpage/storage/`
- [ ] CORS `allowed_origins` set to `https://shohozit.com`
- [ ] Admin password changed from default
- [ ] Test image upload works

---

## Shared Hosting (cPanel) — Quick Steps

If your host uses **cPanel**:

1. Go to **File Manager** → `public_html/`
2. Create folder `regreen_webpage`
3. Upload all files from `shopbd-frontend/dist/` into it
4. Upload `shopbd-backend/` via File Manager or FTP to `/home/user/shopbd-backend/`
5. Use cPanel **MySQL Databases** to create `shopbd` database + user
6. Use cPanel **phpMyAdmin** or SSH to run migrations
7. Create `.htaccess` in `public_html/regreen_webpage/` (see Step 7.1)

---

## Local Development

```bash
# Terminal 1 — Laravel
cd shopbd-backend
php artisan serve
# http://localhost:8000

# Terminal 2 — React
cd shopbd-frontend
# .env must have: VITE_API_URL=http://localhost:8000/api
npm run dev
# http://localhost:5173
```