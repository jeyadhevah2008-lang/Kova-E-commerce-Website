# Kova — E-commerce Website (Admin Panel + User Storefront)

A full-stack online shop built for **Task 4: E-commerce Website** using **React (Vite) + Tailwind CSS** for the frontend and a plain **PHP + MySQL (PDO)** REST API running on **XAMPP**.

## Features

### User Storefront
- **Home** — Hero banner, dynamic category cards, and latest 8 featured products fetched from MySQL.
- **Products** — Full catalog grid with category filtering, debounced keyword search, and price/name sorting synced to URL query parameters.
- **Product Detail** — High-res product image, live stock status, description, quantity selector bounded by stock, Add to Cart, and related products.
- **Authentication** — Register and Login with client/server validation, `password_hash()` / `password_verify()`, random Bearer tokens stored in `localStorage`, and logout that invalidates the server token.
- **Cart** — Managed in React `CartContext` and persisted to `localStorage` so it survives refreshes. Update quantities, remove items, and see live subtotals.
- **Checkout & Order Confirmation** — Login required. Validates delivery info, executes a MySQL transaction to verify authoritative prices & stock, inserts `orders` + `order_items`, decrements `products.stock`, clears cart, and displays the order number.
- **My Orders** — View personal order history with status badges and expandable item details.

### Admin Panel (Role-Protected on UI and API)
- **Strict API Protection** — Every admin endpoint validates both the Bearer token and `role === 'admin'` (`401` if unauthenticated, `403` if regular user).
- **Dashboard** — Cards for Total Products, Total Orders, Total Users, and Total Revenue (excluding cancelled orders), a 7-day daily revenue bar chart, and the Latest 5 Orders table.
- **Products CRUD** — Table view with image thumbnails, Add/Edit form with live image preview and upload validation (`jpg`/`png`/`webp`, max 2 MB, renamed safely on disk), and a confirmation modal for deletion.
- **Orders & Order Detail** — View all orders, filter by status (`Pending`, `Shipped`, `Delivered`, `Cancelled`), inspect customer details & items, and update fulfillment status.
- **Users** — Read-only directory of registered customers with order count and total spend (passwords and tokens are never exposed).

---

## Tech Stack

- **Frontend:** React 18, Vite 6, Tailwind CSS 4 (`@tailwindcss/vite`), React Router v6, Lucide Icons
- **Backend:** Plain PHP 8+ (PDO prepared statements), JSON REST API with CORS support
- **Database:** MySQL / MariaDB on XAMPP (`shop_db`)

---

## Project Structure

```text
.
├── database.sql               # Canonical schema + seeded accounts, 10 products, 3 sample orders
├── shop-api/                  # Copy or symlink this folder to C:\xampp\htdocs\shop-api
│   ├── .htaccess              # Forwards Authorization header on Apache/XAMPP
│   ├── config/
│   │   ├── cors.php           # CORS headers for http://localhost:5173
│   │   └── db.php             # PDO connection to shop_db
│   ├── helpers/
│   │   └── auth.php           # JSON helpers, Bearer auth, requireAdmin(), image upload validation
│   ├── auth/                  # register.php, login.php, logout.php, me.php
│   ├── categories/            # list.php
│   ├── products/              # list.php, get.php, create.php, update.php, delete.php
│   ├── orders/                # create.php, mine.php, list.php, get.php, status.php
│   ├── admin/                 # stats.php, users.php
│   ├── uploads/               # Product images + .htaccess blocking script execution
│   └── database.sql           # Same SQL file included with the API folder
└── shop-client/               # React (Vite) + Tailwind CSS frontend
    ├── public/
    │   └── hero-banner.jpg
    └── src/
        ├── api.js             # Base URL + fetch helper with Bearer token injection
        ├── context/           # AuthContext.jsx, CartContext.jsx
        ├── components/        # Navbar, Footer, ProductCard, CartItem, AdminLayout, Route guards, etc.
        └── pages/
            ├── Home, Products, ProductDetail, Cart, Checkout, OrderConfirmation, MyOrders, Login, Register
            └── admin/         # Dashboard, Products, ProductForm, Orders, OrderDetail, Users
```

---

## Setup Instructions

### 1. Backend & Database (`shop-api` on XAMPP)

1. Open **XAMPP Control Panel** and start **Apache** and **MySQL**.
2. Copy the `shop-api/` folder into `C:\xampp\htdocs\shop-api` so the API is served at:
   `http://localhost/shop-api`
3. Open **phpMyAdmin** (`http://localhost/phpmyadmin`).
4. Import `database.sql` (from the repo root or `shop-api/database.sql`).
   - This automatically creates the `shop_db` database, all 5 tables (`users`, `categories`, `products`, `orders`, `order_items`), 4 categories, **10 seeded products** matching images in `shop-api/uploads/`, 3 sample orders, and the demo accounts below.
   - Or run via CLI:
     ```powershell
     Get-Content .\database.sql -Raw | C:\xampp\mysql\bin\mysql.exe -u root
     ```
5. Default DB credentials in `shop-api/config/db.php` are XAMPP defaults (`127.0.0.1:3306`, user `root`, empty password). Adjust via environment variables or inside `db.php` if your local MySQL differs.
6. Verify the API responds: open `http://localhost/shop-api/products/list.php` in your browser.

### 2. Frontend (`shop-client`)

1. Navigate to the frontend folder and install dependencies:
   ```powershell
   cd shop-client
   npm install
   ```
2. *(Optional)* Copy `.env.example` to `.env` if your API URL differs from `http://localhost/shop-api`:
   ```env
   VITE_API_BASE_URL=http://localhost/shop-api
   ```
3. Start the Vite development server:
   ```powershell
   npm run dev
   ```
4. Open `http://localhost:5173` in your browser.

To create a production build:
```powershell
npm run build
```

---

## Demo Login Credentials

Passwords in `database.sql` are hashed with PHP `password_hash(..., PASSWORD_DEFAULT)`.

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@shop.local` | `Admin@123` |
| **Customer** | `alex@shop.local` | `Customer@123` |

---

## API Endpoints

| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register.php` | Public | Create a customer account |
| `POST` | `/auth/login.php` | Public | Authenticate user and return Bearer token |
| `POST` | `/auth/logout.php` | Auth | Clear active Bearer token |
| `GET` | `/auth/me.php` | Auth | Validate token and return current user |
| `GET` | `/categories/list.php` | Public | List categories with product counts |
| `GET` | `/products/list.php` | Public | List products (`category`, `search`, `sort`, `limit`) |
| `GET` | `/products/get.php?id=` | Public | Single product + related products |
| `POST` | `/products/create.php` | Admin | Add product with validated image upload |
| `POST` | `/products/update.php` | Admin | Update product (optional replacement image) |
| `POST` | `/products/delete.php` | Admin | Delete product (blocks deletion if referenced in orders) |
| `POST` | `/orders/create.php` | User | Place order transactionally & decrement stock |
| `GET` | `/orders/mine.php` | User | Fetch logged-in user's orders & items |
| `GET` | `/orders/list.php` | Admin | List all orders (optional `?status=` filter) |
| `GET` | `/orders/get.php?id=` | Owner/Admin | Fetch full order details & items |
| `POST` | `/orders/status.php` | Admin | Update order status |
| `GET` | `/admin/stats.php` | Admin | Dashboard totals, latest 5 orders, 7-day sales |
| `GET` | `/admin/users.php` | Admin | Read-only customer directory |

---

## Screenshots

> Add your own screenshots here after opening the running app (suggested: `docs/screenshot-storefront.png` and `docs/screenshot-admin.png`).

- Storefront Home: `docs/screenshot-storefront.png`
- Admin Dashboard: `docs/screenshot-admin.png`

---

## Security Practices

- All SQL queries use **PDO prepared statements** (and strict allowlists for sorting & order statuses).
- Passwords hashed with **`password_hash()`** and verified with **`password_verify()`**.
- Admin API endpoints enforce token + role checks server-side via `requireAdmin()`.
- Uploaded product images are validated by extension, `finfo` MIME type, `getimagesize()`, and 2 MB limit, renamed randomly, and saved in `uploads/` with script execution disabled by `.htaccess`.
- Order totals are always calculated on the server from authoritative database prices inside a DB transaction using `SELECT ... FOR UPDATE`.
