# ShopBD — Full-Stack E-Commerce Platform
### React.js + Tailwind CSS + Laravel 11 + MySQL

---

## 📁 Project Structure

```
shopbd/
├── shopbd-frontend/     ← React.js + Tailwind CSS (Customer + Admin)
└── shopbd-backend/      ← Laravel 11 REST API
```

---

## 🚀 Quick Start

### Backend (Laravel)

```bash
cd shopbd-backend

# 1. Install dependencies
composer install

# 2. Copy and configure .env
cp .env.example .env
php artisan key:generate

# 3. Configure database in .env
DB_DATABASE=shopbd
DB_USERNAME=root
DB_PASSWORD=your_password

# 4. Create database and run migrations
mysql -u root -p -e "CREATE DATABASE shopbd CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
php artisan migrate

# 5. Seed demo data (admin + products + categories)
php artisan db:seed

# 6. Set storage link
php artisan storage:link

# 7. Register admin middleware in bootstrap/app.php:
#    ->withMiddleware(function (Middleware $middleware) {
#        $middleware->alias(['admin' => \App\Http\Middleware\AdminMiddleware::class]);
#    })

# 8. Start server
php artisan serve
# API running at: http://localhost:8000/api
```

### Frontend (React)

```bash
cd shopbd-frontend

# 1. Install dependencies
npm install

# 2. Create .env
echo "VITE_API_URL=http://localhost:8000/api" > .env

# 3. Start dev server
npm run dev
# Running at: http://localhost:5173

# 4. Build for production
npm run build
```

---

## 🔐 Demo Credentials

| Role     | Email                  | Password   |
|----------|------------------------|------------|
| Admin    | admin@shopbd.com       | password   |
| Customer | customer@shopbd.com    | password   |

**Admin Panel URL:** http://localhost:5173/admin/login

---

## 🏗️ Architecture

```
React SPA (Vite)          Laravel REST API
http://localhost:5173 →→→ http://localhost:8000/api
                               ↕
                           MySQL Database
```

### Frontend Routes
| Route                  | Page                    |
|------------------------|-------------------------|
| /                      | Homepage                |
| /category/:slug        | Product Listing         |
| /search?q=keyword      | Search Results          |
| /product/:slug         | Product Detail          |
| /cart                  | Shopping Cart           |
| /checkout              | Checkout                |
| /order-success/:id     | Order Confirmation      |
| /track/:id             | Order Tracking          |
| /login                 | Login                   |
| /register              | Register                |
| /account/orders        | My Orders               |
| /account/profile       | Profile                 |
| /account/wishlist      | Wishlist                |
| /admin                 | Admin Dashboard         |
| /admin/products        | Product Management      |
| /admin/orders          | Order Management        |
| /admin/customers       | Customer Management     |
| /admin/categories      | Category Management     |
| /admin/coupons         | Coupon Management       |
| /admin/banners         | Banner/CMS              |
| /admin/settings        | Settings                |

### API Endpoints Summary
```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/logout            [Auth]
GET    /api/auth/me                [Auth]

GET    /api/products
GET    /api/products/featured
GET    /api/products/flash-sale
GET    /api/products/search?q=
GET    /api/products/:slug

GET    /api/categories
GET    /api/categories/:slug

GET    /api/cart                   [Auth]
POST   /api/cart/add               [Auth]
PUT    /api/cart/:id               [Auth]
DELETE /api/cart/:id               [Auth]
POST   /api/cart/coupon            [Auth]

POST   /api/orders                 [Auth]
GET    /api/orders                 [Auth]
GET    /api/orders/:id             [Auth]
GET    /api/orders/track/:id

POST   /api/payment/bkash/init     [Auth]
POST   /api/payment/nagad/init     [Auth]
POST   /api/payment/ssl/init       [Auth]

GET    /api/admin/dashboard        [Admin]
GET    /api/admin/products         [Admin]
POST   /api/admin/products         [Admin]
...
```

---

## 💳 Payment Gateway Setup

### bKash
1. Register at https://developer.bka.sh
2. Get sandbox credentials → add to `.env`
3. Set callback URL in bKash dashboard: `http://yourdomain.com/api/payment/bkash/callback`

### Nagad
1. Register at https://nagad.com.bd/merchant
2. Get Merchant ID + RSA Keys → add to `.env`

### SSL Commerz
1. Register at https://sslcommerz.com
2. Get Store ID + Password → add to `.env`
3. Set IPN URL: `http://yourdomain.com/api/payment/ssl/success`

---

## 🛠️ Tech Stack

| Layer       | Technology                    |
|-------------|-------------------------------|
| Frontend    | React 18 + Vite + Tailwind CSS v3 |
| State       | Zustand + React Query         |
| Backend     | Laravel 11                    |
| Auth        | Laravel Sanctum (Token-based) |
| Database    | MySQL 8                       |
| Payments    | bKash + Nagad + SSL Commerz   |
| Charts      | Recharts                      |
| Hosting     | Any VPS / Shared (PHP 8.2+)   |

---

## 📦 Production Deployment

### Frontend (Nginx)
```nginx
server {
    listen 80;
    server_name yourdomain.com;
    root /var/www/shopbd-frontend/dist;
    index index.html;
    location / { try_files $uri $uri/ /index.html; }
}
```

### Backend (Nginx + PHP-FPM)
```nginx
server {
    listen 80;
    server_name api.yourdomain.com;
    root /var/www/shopbd-backend/public;
    index index.php;
    location / { try_files $uri $uri/ /index.php?$query_string; }
    location ~ \.php$ {
        fastcgi_pass unix:/var/run/php/php8.2-fpm.sock;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        include fastcgi_params;
    }
}
```

---

## 🆘 Support
For questions or issues, contact: support@shopbd.com
