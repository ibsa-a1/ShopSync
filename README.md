<div align="center">

# 🛍️ ShopSync

### Telegram-Powered Ecommerce Platform

**Turn your Telegram channel into a fully automated online store.**
Post a product to Telegram → it appears live on your website. Instantly.

[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![MongoDB](https://img.shields.io/badge/MongoDB-7.0-47A248?style=flat-square&logo=mongodb&logoColor=white)](https://mongodb.com)
[![Telegraf](https://img.shields.io/badge/Telegraf-4.x-26A5E4?style=flat-square&logo=telegram&logoColor=white)](https://telegraf.js.org)
[![Vite](https://img.shields.io/badge/Vite-5.x-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.x-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](LICENSE)

---

[Features](#-features) · [Architecture](#-architecture) · [Caption Format](#-caption-format) · [Project Structure](#-project-structure) · [Getting Started](#-getting-started) · [API Reference](#-api-reference) · [Deployment](#-deployment) · [New Client Setup](#-new-client-deployment)

</div>

---

## 📖 Overview

ShopSync is a full-stack **MERN** ecommerce platform that uses a **Telegram channel as its CMS**. Instead of managing a separate admin panel, shop owners post products directly to their Telegram channel — the bot handles everything else automatically.

The Telegram bot (added as channel admin) listens to every post in real time. When a product is posted with the correct format, the bot parses it, classifies it into a category, checks for duplicates, uploads the image to Cloudinary, saves it to MongoDB, and publishes it live to the website — all within seconds. The admin receives a Telegram DM confirming what happened.

ShopSync is also built as a **multi-client platform**. The entire codebase deploys to a new client by changing two files and a set of environment variables. No forking. No rewriting.

### The flow in one sentence

> Owner posts `Blue Sneakers | $49.99 | Great quality | #product #footwear` with a photo → bot saves it → website shows it → admin gets notified.

---

## ✨ Features

### Telegram Bot
- Listens to channel posts via **webhook** (real-time, no polling)
- Only processes posts that contain a **photo + trigger tag** (`#product`) — all other posts are silently ignored
- **Parses captions** using a structured format to extract name, price, description, and tags
- **Auto-classifies** products into categories using a keyword-matching engine
- **Duplicate detection** — fuzzy name matching (fuse.js) + perceptual image hashing (sharp)
- **Admin DMs** — notifies owner of every sync event with colour-coded status
- **Inline keyboard buttons** — resolve duplicates (Merge / Keep Both / Delete) directly from Telegram
- **Edit detection** — when an existing post is edited, the product updates automatically
- **Delete detection** — when a post is deleted, the product is marked inactive
- **Image failure handling** — if upload fails, product is saved with a placeholder and admin is alerted

### Customer Storefront
- Product grid with **responsive card layout**
- **Full-text search** with debounced input
- **Category browsing** — horizontal category bar and dedicated category pages
- **Filter sidebar** — by category, price range, and tags
- **Sort controls** — newest, price low–high, price high–low
- **Product detail page** — image gallery, full description, tags, category badge
- **Cart** — slide-over drawer with quantity controls and subtotal
- Fully **mobile-first** and responsive

### Admin Dashboard
- **Stats overview** — Total Products, Live, Pending Review, Duplicates, New Today, Unmatched Categories
- **Products table** — paginated, with search, filter, status badge, source link, edit and delete
- **Duplicate resolver** — side-by-side card view with one-click resolution
- **Sync log feed** — real-time feed of all bot events with timestamps and status icons, auto-refreshes every 30s
- **Category manager** — full CRUD with a keyword editor for each category
- **Product edit modal** — edit name, price, description, category (dropdown), images, and tags
- JWT-protected — secure login required

### Multi-Client Ready
- **One codebase, multiple clients** — brand name, logo, colours, currency, and contact link are all config-driven
- New client deployment takes approximately **40 minutes**
- Each client gets their own Telegram bot, MongoDB database, and Cloudinary account

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     TELEGRAM CHANNEL                            │
│         Owner posts: photo + structured caption                 │
└───────────────────────────┬─────────────────────────────────────┘
                            │ webhook
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                  NODE.JS / EXPRESS BACKEND                      │
│                                                                 │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────────────┐  │
│  │   Caption   │  │   Category   │  │    Image Handler     │  │
│  │   Parser    │  │  Classifier  │  │ Telegram → Cloudinary│  │
│  └─────────────┘  └──────────────┘  └──────────────────────┘  │
│                                                                 │
│  ┌─────────────────────────┐  ┌────────────────────────────┐  │
│  │   Duplicate Detector    │  │   Admin Notifier (Telegram │  │
│  │  fuse.js + image hash   │  │   DM with inline buttons)  │  │
│  └─────────────────────────┘  └────────────────────────────┘  │
│                                                                 │
│                    REST API (Express)                           │
│         /products  /categories  /admin  /auth  /webhook        │
└───────────┬───────────────────────────────────┬────────────────┘
            │                                   │
            ▼                                   ▼
┌───────────────────┐                ┌──────────────────────────┐
│     MONGODB       │                │    REACT FRONTEND        │
│                   │                │                          │
│  products         │                │  Customer Storefront     │
│  categories       │                │  ├── Product grid        │
│  telegram_posts   │                │  ├── Search & filter     │
│  admin_logs       │                │  ├── Categories          │
│  users            │                │  └── Cart                │
│  duplicate_flags  │                │                          │
└───────────────────┘                │  Admin Dashboard         │
                                     │  ├── Stats cards         │
                                     │  ├── Products table      │
                                     │  ├── Duplicate resolver  │
                                     │  ├── Sync log feed       │
                                     │  └── Category manager    │
                                     └──────────────────────────┘
```

### Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React 18 + Vite | Customer storefront & admin dashboard |
| Styling | Tailwind CSS 3 | Utility-first styling, accent colour from brand config |
| Backend | Node.js + Express.js | REST API + webhook handler |
| Bot | Telegraf.js 4.x | Telegram bot, webhooks, inline keyboards |
| Database | MongoDB + Mongoose | All collections and data relationships |
| Image Storage | Cloudinary | Permanent image hosting |
| Auth | JWT + bcryptjs | Admin login and protected routes |
| Duplicate Detection | fuse.js + sharp | Fuzzy name match + perceptual image hashing |
| Hosting — API | Railway / Render | Node server + bot webhook |
| Hosting — Frontend | Vercel | React SPA |

---

## 📝 Caption Format

This is the **single most important thing** the shop owner must know. Every product post must follow this exact format:

```
Product Name | Price | Description | #product #tag1 #tag2
```

### Real example

```
Blue Leather Sneakers | $49.99 | Premium quality, available in all sizes. Comfortable for daily wear. | #product #footwear #new
```

### Rules

| Segment | Rule | Example |
|---|---|---|
| **Product Name** | Plain text, before the first `\|` | `Blue Leather Sneakers` |
| **Price** | Currency symbol + number | `$49.99` or `ETB 850` |
| **Description** | Free text, any length | `Premium quality, available in all sizes` |
| **Hashtags** | Must include `#product` (trigger tag). Extra tags become product tags. | `#product #footwear #new` |
| **Photo** | Post must have a photo attached. Caption-only posts are ignored. | — |

### What the bot does with it

```
Raw caption:
"Blue Leather Sneakers | $49.99 | Premium quality, all sizes | #product #footwear #new"

Parsed output:
{
  name:        "Blue Leather Sneakers",
  price:       49.99,
  description: "Premium quality, all sizes",
  tags:        ["footwear", "new"],
  trigger:     true   ← #product found + photo present → process this post
}
```

### If the format is wrong

If the caption is missing a segment, the price has no currency symbol, or the `#product` tag is absent, the bot:
1. Does **not** save the product
2. DMs the admin: `✗ Parse error — Blue Leather Sneakers post could not be processed. Check caption format.`
3. Logs the failure to `admin_logs`

### Posting normal (non-product) content

Any post **without** a photo, or any post **without** `#product` in the caption, is completely ignored by the bot. The owner can post announcements, stories, or anything else freely without triggering the system.

---

## 📁 Project Structure

The project is a **monorepo** — one root folder containing two independent Node.js projects: `server/` and `client/`.

```
shopsync/
├── server/                          # Node.js + Express + Telegraf backend
├── client/                          # React + Vite + Tailwind frontend
├── .gitignore                       # Covers both server and client
└── README.md
```

---

### Server Structure

```
server/
├── src/
│   ├── config/
│   │   ├── db.js                    # mongoose.connect() — called once in server.js
│   │   ├── cloudinary.js            # Cloudinary SDK init — exports configured instance
│   │   └── telegram.js              # Telegraf instance — exported and shared across services
│   │
│   ├── models/
│   │   ├── Product.js               # name, price, description, tags[], category (ref),
│   │   │                            # images[], status, telegram_message_id, image_hash,
│   │   │                            # duplicate_of (ref), category_auto
│   │   ├── Category.js              # name, slug (unique), keywords[], icon, order, active
│   │   ├── TelegramPost.js          # message_id, channel_id, raw_caption, photo_file_id,
│   │   │                            # event_type, product_id (ref), parse_status
│   │   ├── AdminLog.js              # action, product_id (ref), message, status
│   │   ├── User.js                  # email (unique), password (bcrypt hashed), role
│   │   └── DuplicateFlag.js         # product_a (ref), product_b (ref), similarity,
│   │                                # match_type, status, resolved_at
│   │
│   ├── routes/
│   │   ├── webhook.routes.js        # POST /api/webhook — Telegram secret header check
│   │   ├── products.routes.js       # GET/POST/PUT/DELETE /api/products
│   │   ├── categories.routes.js     # CRUD /api/categories + keyword management
│   │   ├── admin.routes.js          # /api/admin/* — JWT required on all routes
│   │   └── auth.routes.js           # POST /api/auth/login, /refresh, /logout
│   │
│   ├── controllers/
│   │   ├── webhook.controller.js    # Orchestrates: parser → classifier → imageHandler
│   │   │                            # → duplicateDetector → save → notifier → logger
│   │   ├── products.controller.js   # CRUD logic, search/filter/sort/paginate query params
│   │   ├── categories.controller.js # CRUD + keyword add/remove, orphan product handling
│   │   ├── admin.controller.js      # Stats, logs, duplicate flags, resolution actions
│   │   └── auth.controller.js       # Login (verify + sign JWT), token refresh
│   │
│   ├── services/
│   │   ├── parser.service.js        # Regex-based caption parser using captionSchema.js
│   │   │                            # Returns { name, price, description, tags } or throws
│   │   ├── categoryClassifier.service.js  # Loads categories + keywords from DB,
│   │   │                                  # scores product name+desc, returns best match ObjectId
│   │   │                                  # Falls back to 'Uncategorized' if score = 0
│   │   ├── duplicateDetector.service.js   # fuse.js fuzzy name search + image Hamming distance
│   │   │                                  # Returns { isDuplicate, matchedProduct, matchType, similarity }
│   │   ├── imageHandler.service.js  # Downloads image from Telegram CDN via BOT_TOKEN,
│   │   │                            # generates perceptual hash (sharp), uploads to Cloudinary
│   │   │                            # On failure → returns placeholder URL + imageFailed: true
│   │   ├── notifier.service.js      # bot.telegram.sendMessage() to ADMIN_CHAT_ID
│   │   │                            # Duplicate alerts include inline keyboard buttons
│   │   └── logger.service.js        # Creates AdminLog documents — never throws (safe wrapper)
│   │
│   ├── middleware/
│   │   ├── auth.middleware.js       # Verifies Bearer JWT, attaches req.user, returns 401 if invalid
│   │   ├── validate.middleware.js   # Runs validationResult(), returns 422 with field errors
│   │   ├── rateLimiter.middleware.js  # apiLimiter (100 req/15min) + webhookLimiter (stricter)
│   │   └── errorHandler.middleware.js # 4-arg global error handler, safe 500 responses
│   │
│   ├── utils/
│   │   ├── captionSchema.js         # Caption regex patterns + trigger tag check function
│   │   │                            # Single source of truth — change format here only
│   │   ├── imageHash.js             # sharp → 8x8 greyscale → perceptual hash string
│   │   ├── generateToken.js         # jwt.sign() helper using JWT_SECRET + JWT_EXPIRES_IN
│   │   └── apiResponse.js           # success(res, data, status) and error(res, message, status)
│   │                                # Ensures consistent { success, data/message } response shape
│   │
│   ├── scripts/
│   │   ├── seedCategories.js        # Connects to DB, upserts starter categories with keywords
│   │   │                            # Edit the data array before running for each new client
│   │   └── createAdminUser.js       # Prompts for email + password, hashes, inserts User doc
│   │                                # Run once per deployment to create the admin login
│   │
│   └── app.js                       # Creates Express app: helmet → cors → json → rateLimiter
│                                    # → routes → errorHandler. Exports app.
│
├── server.js                        # Entry point: imports app.js, connects DB, registers
│                                    # Telegraf webhook, calls app.listen(PORT)
├── .env                             # All secrets — never committed to git
├── .env.example                     # Full variable list with comments — committed to git
├── package.json
└── .gitignore
```

---

### Client Structure

```
client/
├── public/
│   ├── favicon.ico                  # Replace per client deployment
│   └── logo.png                     # Shop logo — referenced by brand.config.js
│
├── src/
│   ├── brand.config.js              # ★ THE RE-SKIN FILE — only file that changes per client
│   │                                # shopName, tagline, logoUrl, accentColour,
│   │                                # currencySymbol, contactLink
│   ├── main.jsx                     # React entry: renders <App /> inside AuthContext + CartContext
│   ├── App.jsx                      # React Router v6: all public + /admin/* protected routes
│   └── index.css                    # @tailwind base/components/utilities + global overrides
│   │
│   ├── pages/
│   │   ├── storefront/
│   │   │   ├── HomePage.jsx         # Hero banner (brand.config) + CategoryBar + featured ProductGrid
│   │   │   ├── ProductsPage.jsx     # Full listing: URL query state, SearchBar + FilterSidebar
│   │   │   │                        # + SortControls + ProductGrid
│   │   │   ├── ProductDetailPage.jsx  # ImageGallery, full description, price, category badge,
│   │   │   │                          # tags, contact CTA
│   │   │   ├── CategoryPage.jsx     # ProductsPage pre-filtered by :slug param
│   │   │   └── CartPage.jsx         # Reads CartContext, quantity controls, subtotal, checkout CTA
│   │   │
│   │   ├── admin/
│   │   │   ├── LoginPage.jsx        # Email + password form → auth.api.js → AuthContext → /admin
│   │   │   ├── DashboardPage.jsx    # GET /api/admin/stats → StatsCard grid
│   │   │   ├── ProductsAdminPage.jsx  # Paginated ProductsTable + ProductEditModal + delete confirm
│   │   │   ├── DuplicatesPage.jsx   # GET /api/admin/duplicates → DuplicateCard pairs
│   │   │   ├── SyncLogPage.jsx      # GET /api/admin/logs → SyncLogItem feed, auto-refresh 30s
│   │   │   └── CategoriesPage.jsx   # Category list + add form + CategoryKeywordEditor per row
│   │   │
│   │   └── NotFoundPage.jsx         # 404 — not inside storefront/ or admin/
│   │
│   ├── components/
│   │   ├── common/
│   │   │   ├── Navbar.jsx           # Logo + shopName from brand.config, cart icon + item count
│   │   │   ├── Footer.jsx           # shopName + tagline + contactLink from brand.config
│   │   │   ├── Loader.jsx           # <PageLoader /> full-screen + <SkeletonCard /> placeholder
│   │   │   ├── Toast.jsx            # Fixed-position toast stack, success/warning/error, 3s auto-dismiss
│   │   │   └── Modal.jsx            # Overlay modal wrapper: isOpen, onClose, title, children
│   │   │
│   │   ├── storefront/
│   │   │   ├── ProductCard.jsx      # Image, name, price (formatPrice), category badge, tag pills
│   │   │   ├── ProductGrid.jsx      # CSS grid of ProductCards, SkeletonCard loading, empty state
│   │   │   ├── CategoryBar.jsx      # Horizontal scrollable category pills → /category/:slug
│   │   │   ├── FilterSidebar.jsx    # Category checkboxes, price range, tag checkboxes
│   │   │   ├── SearchBar.jsx        # Controlled input, 400ms debounce, clear button
│   │   │   ├── SortControls.jsx     # Dropdown: Newest / Price Low–High / Price High–Low
│   │   │   ├── ImageGallery.jsx     # Large main image + thumbnail strip, click to swap
│   │   │   └── CartDrawer.jsx       # Slide-in from right, item list, +/- qty, subtotal, CTA
│   │   │
│   │   ├── admin/
│   │   │   ├── AdminSidebar.jsx     # Fixed left nav: Dashboard, Products, Duplicates (badge),
│   │   │   │                        # Sync Log, Categories, Logout
│   │   │   ├── StatsCard.jsx        # title + value + icon + colour variant
│   │   │   ├── ProductsTable.jsx    # Paginated table: thumbnail, name, category, price,
│   │   │   │                        # status badge, source link, edit/delete
│   │   │   ├── ProductEditModal.jsx # Form in Modal: name, price, description, category
│   │   │   │                        # dropdown (useCategories), tags — calls products.api update()
│   │   │   ├── DuplicateCard.jsx    # Side-by-side two products: image, name, price, category
│   │   │   │                        # + Merge / Keep Both / Delete New action buttons
│   │   │   ├── SyncLogItem.jsx      # Status icon + action label + product name + timestamp
│   │   │   ├── CategoryKeywordEditor.jsx  # Tag-input: keyword chips + add input (Enter/comma)
│   │   │   │                              # Calls categories.api add/remove on each change
│   │   │   └── StatusBadge.jsx      # live → green / pending_review → yellow / inactive → grey
│   │   │
│   │   └── guards/
│   │       └── PrivateRoute.jsx     # Reads AuthContext isAuthenticated — renders <Outlet />
│   │                                # or redirects to /admin/login with location state
│   │
│   ├── hooks/
│   │   ├── useProducts.js           # { products, total, loading, error, fetchProducts(params) }
│   │   ├── useCategories.js         # { categories, loading, error } — module-scoped cache
│   │   ├── useAuth.js               # { user, isAuthenticated, login(), logout() }
│   │   ├── useCart.js               # { items, addItem(), removeItem(), updateQty(), total }
│   │   ├── useDuplicates.js         # { flags, loading, error, resolveFlag(id, action) }
│   │   ├── useSyncLog.js            # { logs, loading, error, refresh() }
│   │   └── useToast.js              # { toasts, showToast(msg, type), dismissToast(id) }
│   │
│   ├── context/
│   │   ├── AuthContext.jsx          # token (sessionStorage), user, isAuthenticated
│   │   │                            # AuthProvider wraps app in main.jsx
│   │   └── CartContext.jsx          # items[], addItem, removeItem, updateQty, clearCart, total
│   │                                # CartProvider wraps app in main.jsx
│   │
│   ├── services/                    # All HTTP calls — no component calls axios directly
│   │   ├── api.js                   # Axios instance: baseURL from VITE_API_URL, JWT interceptor,
│   │   │                            # 401 → logout + redirect to /admin/login
│   │   ├── products.api.js          # getProducts(params), getProduct(id), getFeatured(),
│   │   │                            # createProduct(data), updateProduct(id,data), deleteProduct(id)
│   │   ├── categories.api.js        # getCategories(), getCategory(id), createCategory(data),
│   │   │                            # updateCategory(id,data), deleteCategory(id),
│   │   │                            # addKeyword(id,keyword), removeKeyword(id,keyword)
│   │   ├── admin.api.js             # getStats(), getLogs(page), getDuplicates(),
│   │   │                            # resolveFlag(id,action), getSyncStatus()
│   │   └── auth.api.js              # login(email, password), logout(), refreshToken()
│   │
│   └── utils/
│       ├── formatPrice.js           # formatPrice(amount) → reads currencySymbol from brand.config
│       ├── truncateText.js          # truncate(text, maxLength) → clips + appends '...'
│       └── constants.js             # PRODUCT_STATUS, SORT_OPTIONS, LOG_ACTIONS, DUPLICATE_ACTIONS
│
├── index.html                       # Vite entry HTML — at client/ root, NOT inside src/
├── vite.config.js                   # @/ alias → src/, dev proxy /api → localhost:5000
├── tailwind.config.js               # content glob + theme.extend.colors.accent from brand.config
├── postcss.config.js                # tailwindcss + autoprefixer
├── .env                             # VITE_API_URL (production only)
├── .env.example
└── package.json
```

---

## 🚀 Getting Started

### Prerequisites

| Tool | Version | Install |
|---|---|---|
| Node.js | 18 or higher | [nodejs.org](https://nodejs.org) |
| npm | 9 or higher | Included with Node.js |
| MongoDB | Atlas (cloud) or local 7.0 | [mongodb.com/atlas](https://mongodb.com/atlas) |
| Cloudinary account | Free tier | [cloudinary.com](https://cloudinary.com) |
| Telegram Bot | Created via @BotFather | [t.me/BotFather](https://t.me/BotFather) |

---

### Step 1 — Clone the repository

```bash
git clone https://github.com/your-username/shopsync.git
cd shopsync
```

---

### Step 2 — Set up the server

```bash
cd server
npm install
```

Copy the environment file and fill in your values:

```bash
cp .env.example .env
```

Open `.env` and configure:

```env
# ── Server ───────────────────────────────────────────
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

# ── MongoDB ──────────────────────────────────────────
MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/shopsync

# ── JWT ──────────────────────────────────────────────
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRES_IN=7d

# ── Telegram ─────────────────────────────────────────
BOT_TOKEN=123456:ABCDefgh...
WEBHOOK_SECRET=any_random_strong_string
ADMIN_CHAT_ID=123456789
SERVER_URL=https://your-server.up.railway.app

# ── Cloudinary ───────────────────────────────────────
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# ── Per-client branding ───────────────────────────────
SHOP_NAME=ShopSync Demo
CURRENCY_SYMBOL=$
PRODUCT_TRIGGER_TAG=#product
CONTACT_LINK=https://t.me/yourhandle
```

---

### Step 3 — Seed the database

Run both scripts once after configuring your `.env`:

```bash
# Seed initial categories with keywords
node src/scripts/seedCategories.js

# Create the admin user account
node src/scripts/createAdminUser.js
```

> **Note:** Edit the categories data array inside `seedCategories.js` before running to match your shop's product types.

---

### Step 4 — Set up the client

```bash
cd ../client
npm install
```

Copy the environment file:

```bash
cp .env.example .env
```

Open `client/src/brand.config.js` and set your branding:

```js
const brand = {
  shopName:       'ShopSync Demo',
  tagline:        'Your products, live in seconds.',
  logoUrl:        '/logo.png',
  accentColour:   '#2E86AB',
  currencySymbol: '$',
  contactLink:    'https://t.me/yourhandle',
};

export default brand;
```

Drop your logo file at `client/public/logo.png`.

---

### Step 5 — Register the Telegram webhook

In development, use a tunnelling tool like [ngrok](https://ngrok.com) to expose your local server:

```bash
ngrok http 5000
```

Then set the webhook on Telegram:

```bash
curl -X POST "https://api.telegram.org/bot<BOT_TOKEN>/setWebhook" \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://your-ngrok-url.ngrok.io/api/webhook",
    "secret_token": "your_WEBHOOK_SECRET_value"
  }'
```

Verify it was registered:

```bash
curl "https://api.telegram.org/bot<BOT_TOKEN>/getWebhookInfo"
```

---

### Step 6 — Add the bot to your Telegram channel

1. Open your Telegram channel settings
2. Go to **Administrators → Add Administrator**
3. Search for your bot by username
4. Grant it **Post Messages** and **Edit Messages** permissions
5. Confirm

---

### Step 7 — Run both servers

In two separate terminal windows:

```bash
# Terminal 1 — backend
cd server
npm run dev

# Terminal 2 — frontend
cd client
npm run dev
```

| Service | URL |
|---|---|
| React storefront | http://localhost:5173 |
| Express API | http://localhost:5000 |
| Admin login | http://localhost:5173/admin/login |
| Admin dashboard | http://localhost:5173/admin (requires login) |

> Create the admin account once with `node src/scripts/createAdminUser.js` in the `server/` folder.

### Verify before deploy

```bash
cd server && npm test
cd ../client && npm run lint && npm run build
```

---

### Step 8 — Test the full flow

Post this to your Telegram channel (with any photo attached):

```
Blue Leather Sneakers | $49.99 | Premium quality, available in all sizes | #product #footwear #new
```

Within seconds you should:
- See the product appear at http://localhost:5173
- Receive a Telegram DM from the bot: `✓ Added: Blue Leather Sneakers — $49.99 — Category: Footwear`

---

## 📡 API Reference

All endpoints are prefixed with `/api`. Responses follow the shape:

```json
{ "success": true, "data": { } }
{ "success": false, "message": "Error description" }
```

### Authentication

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/auth/login` | Public | Email + password → returns JWT |
| `POST` | `/auth/refresh` | Public | Refresh access token |
| `POST` | `/auth/logout` | Admin | Invalidate session |

### Webhook

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/webhook` | Telegram Secret Header | Receives all Telegram channel updates |

### Products

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/products` | Public | List products. Params: `search`, `category`, `minPrice`, `maxPrice`, `sort`, `page`, `limit` |
| `GET` | `/products/featured` | Public | Newest 8 products for homepage |
| `GET` | `/products/:id` | Public | Single product detail |
| `POST` | `/products` | Admin | Create product manually |
| `PUT` | `/products/:id` | Admin | Update product fields |
| `DELETE` | `/products/:id` | Admin | Soft-delete (sets `status: inactive`) |

### Categories

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/categories` | Public | All active categories |
| `GET` | `/categories/:id` | Public | Single category with keywords |
| `POST` | `/categories` | Admin | Create category |
| `PUT` | `/categories/:id` | Admin | Update category fields |
| `DELETE` | `/categories/:id` | Admin | Delete (orphaned products → Uncategorized) |
| `POST` | `/categories/:id/keywords` | Admin | Add keyword to category |
| `DELETE` | `/categories/:id/keywords` | Admin | Remove keyword from category |

### Admin

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/admin/stats` | Admin | Dashboard counts |
| `GET` | `/admin/logs` | Admin | Paginated sync log |
| `GET` | `/admin/sync-status` | Admin | Bot status + last sync time |
| `GET` | `/admin/duplicates` | Admin | Pending duplicate flags |
| `POST` | `/admin/duplicates/:id/resolve` | Admin | Body: `{ action: "merge" \| "keep_both" \| "delete" }` |

---

## ☁️ Deployment

### Backend — Railway

1. Create a new project on [Railway](https://railway.app)
2. Connect your GitHub repository, select the `server/` folder as the root
3. Add all environment variables from your `.env` file in Railway's Variables tab
4. Update `SERVER_URL` in your env to the Railway-generated domain
5. Deploy — Railway detects Node.js automatically
6. Re-run the webhook registration `curl` command with the new `SERVER_URL`

### Frontend — Vercel

1. Create a new project on [Vercel](https://vercel.com)
2. Connect your GitHub repository, set the **Root Directory** to `client/`
3. Vercel detects Vite automatically
4. Add one environment variable: `VITE_API_URL` = your Railway server URL
5. Deploy

> **After deploying both:** update `CLIENT_URL` in your server `.env` on Railway to your Vercel domain, so the CORS whitelist is correct.

---

## 🔁 New Client Deployment

ShopSync is built to serve multiple clients from the same codebase. Here is the complete checklist for onboarding a new client, estimated at approximately 40 minutes total.

| Step | Action | Time |
|---|---|---|
| 1 | Create a new Telegram bot via @BotFather → copy the token | 2 min |
| 2 | Get the client's Telegram user ID (their ADMIN_CHAT_ID) | 1 min |
| 3 | Create a new MongoDB database for the client | 2 min |
| 4 | Create a new Cloudinary account or folder for the client | 2 min |
| 5 | Clone the repo into a new folder or create a new git branch | 2 min |
| 6 | Update `server/.env` with new BOT_TOKEN, MONGO_URI, CLOUDINARY_*, ADMIN_CHAT_ID, SHOP_NAME, CURRENCY_SYMBOL, SERVER_URL, CLIENT_URL | 5 min |
| 7 | Edit `server/src/scripts/seedCategories.js` data array for the client's product types | 10 min |
| 8 | Run `node src/scripts/seedCategories.js` and `node src/scripts/createAdminUser.js` | 2 min |
| 9 | Update `client/src/brand.config.js` — shopName, tagline, logoUrl, accentColour, currencySymbol, contactLink | 5 min |
| 10 | Drop client logo into `client/public/logo.png` and favicon into `client/public/favicon.ico` | 1 min |
| 11 | Deploy server to Railway with new env variables | 5 min |
| 12 | Deploy client to Vercel with new `VITE_API_URL` | 3 min |
| 13 | Register Telegram webhook with new SERVER_URL | 1 min |
| 14 | Add bot as admin to client's Telegram channel | 1 min |
| **Total** | | **~43 min** |

---

## 🔒 Security

| Concern | Solution |
|---|---|
| Admin authentication | JWT (HS256, 7-day expiry) + bcrypt password hashing |
| Webhook security | Telegram `X-Telegram-Bot-Api-Secret-Token` header validation |
| Input validation | express-validator on all POST and PUT routes |
| Rate limiting | express-rate-limit: 100 req/15min global + stricter limit on `/webhook` |
| HTTP security headers | helmet() applied globally |
| CORS | Whitelisted to `CLIENT_URL` only |
| Secret management | All secrets in `.env`, never committed to git |
| Image source trust | Images only downloaded from Telegram CDN (trusted domain) |
| MongoDB injection | Mongoose schema types + express-validator sanitisation |
| XSS | React auto-escapes all JSX output — no `dangerouslySetInnerHTML` used |

---

## 🗂️ Database Collections

| Collection | Purpose |
|---|---|
| `products` | All synced products from the Telegram channel |
| `categories` | Product categories with keyword arrays for auto-classification |
| `telegram_posts` | Raw log of every Telegram update received |
| `admin_logs` | Full audit trail of every bot action and outcome |
| `users` | Admin user accounts |
| `duplicate_flags` | Flagged duplicate pairs pending admin resolution |

---

## 📦 Dependencies

### Server

| Package | Purpose |
|---|---|
| `express` | HTTP server and REST API routing |
| `telegraf` | Telegram bot framework |
| `mongoose` | MongoDB ODM |
| `cloudinary` | Image upload and hosting |
| `jsonwebtoken` | JWT signing and verification |
| `bcryptjs` | Password hashing |
| `fuse.js` | Fuzzy string matching for duplicate detection |
| `sharp` | Image processing for perceptual hashing |
| `cors` | Cross-Origin Resource Sharing configuration |
| `helmet` | HTTP security headers |
| `express-rate-limit` | Rate limiting middleware |
| `express-validator` | Request validation and sanitisation |
| `dotenv` | Environment variable loading |
| `nodemon` *(dev)* | Auto-restart on file changes |

### Client

| Package | Purpose |
|---|---|
| `react` | UI library |
| `react-dom` | React DOM rendering |
| `react-router-dom` | Client-side routing (v6) |
| `axios` | HTTP client |
| `tailwindcss` | Utility-first CSS framework |
| `vite` *(dev)* | Build tool and dev server |
| `@vitejs/plugin-react` *(dev)* | React support for Vite |
| `autoprefixer` *(dev)* | PostCSS vendor prefixing |
| `postcss` *(dev)* | CSS transformation pipeline |

---

## 🛠️ Development Scripts

### Server

```bash
npm run dev      # Start with nodemon (auto-restart)
npm start        # Start without nodemon (production)
```

### Client

```bash
npm run dev      # Vite dev server with HMR
npm run build    # Production build to dist/
npm run preview  # Preview the production build locally
```

---

## 🗺️ Development Phases

| Phase | Focus | Key deliverable |
|---|---|---|
| **1** | Bot core + category seeding + classifier + brand config | Bot receives posts, parses, classifies, saves to MongoDB |
| **2** | Duplicate detection + admin DM notifications | Full duplicate flow with Telegram inline buttons |
| **3** | Full REST API + auth + security | All endpoints tested, JWT working, rate limiting active |
| **4** | React customer storefront | Live shopping UI deployed to Vercel |
| **5** | Admin dashboard | Full admin control panel with all management features |
| **6** | Polish + testing + deployment | Production-ready, documented, stable |

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).

---

<div align="center">

Built with ☕ by Ibsa.A

**ShopSync** — Post it. Sync it. Sell it.

</div>