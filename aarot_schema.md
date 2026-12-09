# Aarot — Complete Full-Stack System Architecture & Schema Blueprint

> **Document Scope:** End-to-end Frontend (`apps/web`) + Backend (`apps/api`) + PostgreSQL Database Schema + REST API Contract + Media/Search/Security Architecture  
> **Aligned With:** [aarot_frontend_requirements_v0.2.pdf](file:///d:/laragon/www/aarot/aarot_frontend_requirements_v0.2.pdf) & the implemented Next.js 16 Storefront + Admin UI  
> **Target Performance & Devices:** `LCP < 2.5s` on 4G mid-range Android (`360px+` mobile-first) · WCAG 2.1 AA · English-only `Tk` pricing

---

## Table of Contents
1. [High-Level System Architecture & Monorepo Structure](#1-high-level-system-architecture--monorepo-structure)
2. [Frontend Architecture Schema (`apps/web`)](#2-frontend-architecture-schema-appsweb)
3. [Database Architecture & ER Diagram (PostgreSQL — 17 Tables)](#3-database-architecture--er-diagram-postgresql--17-tables)
4. [Complete Table-by-Table Database Schema](#4-complete-table-by-table-database-schema)
5. [Production-Ready Prisma Schema (`schema.prisma`)](#5-production-ready-prisma-schema-schemaprisma)
6. [Complete Backend REST API Schema (`apps/api`)](#6-complete-backend-rest-api-schema-appsapi)
7. [Core System Flows (Orders, Search, Images, Caching)](#7-core-system-flows-orders-search-images-caching)
8. [Security, Validation & Reliability Standards](#8-security-validation--reliability-standards)
9. [Phase 1 → Phase 2 Integration Map (Zero-Friction Switch)](#9-phase-1--phase-2-integration-map-zero-friction-switch)

---

## 1. High-Level System Architecture & Monorepo Structure

Aarot uses a **decoupled, CDN-accelerated, SEO-first full-stack architecture** hosted in the **Singapore region** (lowest round-trip latency to Bangladesh 4G mobile networks).

```mermaid
flowchart TB
    subgraph Client["Client Layer (360px Android / Desktop)"]
        Browser["Browser (Chrome, Safari, Edge, Samsung Internet)"]
        LS["localStorage (Cart + Checkout Draft)"]
    end

    subgraph Edge["Edge & CDN Layer (Cloudflare)"]
        CDN["HTTPS / HTTP3 CDN + WAF + Rate Limiting"]
        R2["Cloudflare R2 Object Storage (WebP / Progressive JPEG)"]
    end

    subgraph Web["Frontend Layer (apps/web — Next.js 16 App Router)"]
        SSR["Server Components (SSR / ISR + JSON-LD SEO)"]
        UI["Interactive Client Islands (Slider, Search, Cart, Checkout, Admin)"]
        Reval["On-Demand Cache Revalidation (/api/revalidate)"]
    end

    subgraph Api["Backend Layer (apps/api — Node.js + Express + TypeScript)"]
        Gateway["Express Router + Zod Validation + Helmet + CORS"]
        Auth["Isolated Auth (Customer Cookie vs Admin Cookie)"]
        SearchSvc["Typo-Tolerant Search (PostgreSQL pg_trgm)"]
        OrderSvc["Idempotent Order Engine (DB Transaction)"]
        MediaSvc["Sharp Image Pipeline (Resize + Crop 1:1 + WebP + Strip EXIF)"]
        NotifySvc["Owner Notification Service (WhatsApp API / Telegram / Email)"]
    end

    subgraph Data["Data Layer"]
        PG["PostgreSQL 16 (Primary Database + pg_trgm Extension)"]
        Backup["Automated Daily Encrypted Backups"]
    end

    Browser --> CDN
    Browser <--> LS
    CDN --> SSR
    CDN --> R2
    SSR --> Gateway
    UI --> Gateway
    Gateway --> Auth
    Gateway --> SearchSvc
    Gateway --> OrderSvc
    Gateway --> MediaSvc
    OrderSvc --> PG
    SearchSvc --> PG
    Auth --> PG
    MediaSvc --> R2
    MediaSvc --> PG
    OrderSvc --> NotifySvc
    Gateway --> Reval
    PG --> Backup
```

### Monorepo Directory Blueprint

```text
aarot/
├── package.json                        # Workspace root scripts
├── aarot_frontend_requirements_v0.2.pdf
├── aarot_schema.md                     # This master architecture & schema blueprint
├── packages/
│   └── shared/                         # Shared Zod schemas, enums, and TypeScript DTOs
│       └── src/
│           ├── validation.ts           # BD phone regex, checkout, lookup, product schemas
│           ├── types.ts                # API response & domain entity types
│           └── format.ts               # formatTk(), WhatsApp link builders
├── apps/
│   ├── web/                            # Next.js 16 (App Router) + React 19 + Tailwind CSS v4
│   │   ├── public/images/              # Optimized static/fallback images
│   │   └── src/
│   │       ├── app/
│   │       │   ├── (storefront)/       # Public shop routes (Header + Footer + CartDrawer)
│   │       │   ├── (auth)/             # Standalone centered Login & Sign Up (no Header/Footer)
│   │       │   └── (admin)/            # Protected Owner Operations Portal
│   │       ├── components/             # ui/, storefront/, admin/
│   │       ├── stores/                 # Zustand stores (cart, checkoutDraft, auth, toast)
│   │       └── lib/                    # API client, config, analytics, search, formatters
│   └── api/                            # Node.js 22 + Express + TypeScript + Prisma
│       ├── prisma/
│       │   ├── schema.prisma           # Single source of truth for PostgreSQL
│       │   ├── migrations/             # Versioned SQL migrations + pg_trgm enable
│       │   └── seed.ts                 # Launch categories, delivery areas, settings, owner
│       └── src/
│           ├── config/                 # Env validation (Zod), DB client, R2 S3 client
│           ├── middleware/             # authCustomer, authAdmin, rateLimit, validate, errorHandler
│           ├── modules/
│           │   ├── catalog/            # Categories, Products, Variants, Search, Banners
│           │   ├── orders/             # Cart validation, Checkout, Lookup, Daily Export
│           │   ├── auth/               # Customer & Admin auth sessions
│           │   ├── restock/            # Out-of-stock notify alerts (FR-07)
│           │   ├── media/              # Sharp image optimization + R2 upload
│           │   └── settings/           # Store settings & delivery areas
│           └── jobs/                   # Owner order notifications & daily summary helpers
```

---

## 2. Frontend Architecture Schema (`apps/web`)

### 2.1 Complete Route & Rendering Matrix (22 Routes)

| Route Group | URL Path | Rendering Strategy | SEO Indexed | Purpose & Key Behavior |
|---|---|---|---|---|
| `(storefront)` | `/` | **ISR (`60s` + webhook)** | Yes | Full-bleed draggable Hero Slider + Side Banner (desktop), 4 Category Promo Cards (2×2 mobile), 1-by-1 auto-scrolling 5-card Featured Carousel, 15-card static Latest grid, 2 Promo Banners, Storage spotlight, 4 Trust cards |
| `(storefront)` | `/category/[slug]` | **ISR (`60s` + webhook)** | Yes | Sticky vertical Categories sidebar (desktop, full height above footer), left-to-right mobile Filter drawer, Price range + presets, In-stock toggle, Sort, Load-more pagination |
| `(storefront)` | `/product/[slug]` | **ISR (`60s` + webhook)** | Yes (`Product` JSON-LD) | Multi-image swipe & zoom Gallery with bottom thumbnails, Variant picker, MOQ & bulk note, Qty + single Marigold `Add to Cart`, Out-of-Stock Notify form, Copy/Share, Specs, Warranty/Breakage notes, 5 Related cards |
| `(storefront)` | `/search` | **Dynamic SSR + Client** | No (`follow`) | Typo-tolerant & Banglish keyword search results grid + empty state with category links |
| `(storefront)` | `/cart` | **Client (`localStorage`)** | No | Full cart line items, qty steppers, remove, subtotal, delivery estimate, checkout CTA |
| `(storefront)` | `/checkout` | **Client + Live API** | No | Single-page Guest Checkout (auto-fills if signed in), live stock/price revalidation, BD 11-digit phone check, area delivery fee, COD / bKash / Nagad (copy number + TrxID), `localStorage` draft recovery |
| `(storefront)` | `/order-confirmation/[code]` | **Dynamic Client/SSR** | No | Order number, summary, 8 PM dispatch next steps, pre-filled WhatsApp message CTA, one-time `Purchase` pixel event |
| `(storefront)` | `/order-lookup` | **Client + Secure POST** | No | Order Number + Phone lookup → live step-by-step status timeline (`New → Confirmed → Shipped → Delivered / Cancelled`) |
| `(storefront)` | `/help` | **Static SSG** | Yes | Delivery charges table, Returns & Breakage (24h), Payment methods, Appliance Warranty rules, Contact |
| `(storefront)` | `/account` | **Protected Client** | No | Customer Profile, editable saved delivery address, automatic Order History by phone |
| `(auth)` | `/account/login` | **Standalone Client** | No | Centered minimal card (no Header/Footer), clickable `aarot.` logo → `/`, Phone/Email + Password login |
| `(auth)` | `/account/signup` | **Standalone Client** | No | Centered minimal card (no Header/Footer), clickable `aarot.` logo → `/`, BD phone + optional saved address |
| `(admin)` | `/admin/login` | **Standalone Client** | No | Owner sign-in with rate-limited `httpOnly` cookie session |
| `(admin)` | `/admin/orders` | **Protected Client** | No | Status filter tabs, **Daily Date Picker / Today filter**, inline status dropdown, TrxID viewer, CSV export, 8 PM WhatsApp dispatch list copy, Restock alerts list |
| `(admin)` | `/admin/products` | **Protected Client** | No | Product search, 1-tap Stock status dropdown, 1-tap Hide/Show toggle, Edit/Add Product |
| `(admin)` | `/admin/products/[id]` | **Protected Client** | No | Multi-image upload & cover selection, Variant editor (size/color + price/stock), MOQ/Bulk/Warranty/Specs editor |
| `(admin)` | `/admin/categories` | **Protected Client** | No | Add/edit/delete catalog categories (scales to 20+ without a developer) |
| System / SEO | `/sitemap.xml`, `/robots.txt`, `/icon.svg`, `not-found`, `error` | **Dynamic / Static** | System | Auto-generated XML sitemap of active products/categories, crawler rules, custom Aarot icon, friendly recovery screens |

### 2.2 Brand Design System Contract (Strictly Enforced)

| Token | Hex | Role & Strict Rule |
|---|---|---|
| `--porcelain-100` | `#F3F5F4` | Page background, image placeholders, skeleton loaders (~80% canvas share with White) |
| `--white` | `#FFFFFF` | Cards, drawers, inputs, navbar surface |
| `--line-300` | `#D9E0DD` | `1px` borders & dividers (**zero drop shadows, zero gradients**) |
| `--ink-900` | `#17211F` | Headings, body text, text on Marigold buttons |
| `--slate-600` | `#5B6764` | Captions, muted metadata (WCAG AA ≥ 4.5:1) |
| `--green-600` | `#0E5A4F` | Brand wordmark, links, active states, secondary outline buttons, mobile floating cart |
| `--marigold-400` | `#F2B632` | **Primary buy/submit CTAs only** (max 1 per view) + signature `aarot.` logo dot |
| `--brick-600` | `#B3392C` | **Errors, Out of Stock, Sale badge/tag, Cancelled status ONLY** |

- **Typography:** `Bricolage Grotesque 800` (headings & `Tk` prices) + `Figtree 400/600` (body, labels, buttons), `display=swap`, Latin-only (no Bengali fonts).
- **Responsive Breakpoints:** `360px` (base Android) · `640px` (`sm`) · `768px` (`md`) · `1024px` (`lg`) · `1280px` (`xl`).
- **Touch & Motion:** Minimum `44px × 44px` interactive targets; `8px` control radius, `12px` card radius; transitions strictly `150–200ms`.

---

## 3. Database Architecture & ER Diagram (PostgreSQL — 17 Tables)

The relational schema is designed for **strong data integrity, historical order immutability, zero-bloat MVP speed, and seamless Phase 2+ multi-seller expansion**.

```mermaid
erDiagram
    STORE_SETTINGS {
        int id PK
        string brand_name
        string owner_whatsapp
        string bkash_number
        string nagad_number
        string market_close_time
    }
    DELIVERY_AREAS ||--o{ ORDERS : calculates_fee_for
    DELIVERY_AREAS ||--o{ CUSTOMER_ADDRESSES : used_by
    SELLERS ||--o{ PRODUCTS : supplies
    SELLERS ||--o{ ORDER_ITEMS : fulfills
    CATEGORIES ||--o{ PRODUCTS : groups
    PRODUCTS ||--o{ PRODUCT_IMAGES : displays
    PRODUCTS ||--o{ PRODUCT_VARIANTS : offers
    PRODUCTS ||--o{ ORDER_ITEMS : ordered_in
    PRODUCTS ||--o{ RESTOCK_ALERTS : watched_by
    PRODUCT_VARIANTS ||--o{ ORDER_ITEMS : selected_in
    PRODUCT_VARIANTS ||--o{ RESTOCK_ALERTS : watched_by
    CUSTOMERS ||--o{ CUSTOMER_ADDRESSES : saves
    CUSTOMERS ||--o{ ORDERS : places
    CUSTOMERS ||--o{ AUTH_SESSIONS : owns
    ADMIN_USERS ||--o{ AUTH_SESSIONS : owns
    ADMIN_USERS ||--o{ ORDER_STATUS_HISTORY : logs
    ADMIN_USERS ||--o{ MEDIA_ASSETS : uploads
    ORDERS ||--|{ ORDER_ITEMS : contains
    ORDERS ||--o{ ORDER_STATUS_HISTORY : tracks
    BANNERS {
        uuid id PK
        string placement
        string image_url
        string link_url
        int sort_order
        boolean is_active
    }
```

### PostgreSQL Enum Definitions

```sql
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

CREATE TYPE stock_status AS ENUM ('in_stock', 'few_left', 'out_of_stock');
CREATE TYPE variant_type AS ENUM ('size', 'color');
CREATE TYPE payment_method AS ENUM ('cod', 'bkash', 'nagad');
CREATE TYPE payment_status AS ENUM ('unpaid', 'pending_verification', 'verified', 'refunded');
CREATE TYPE order_status AS ENUM ('new', 'confirmed', 'shipped', 'delivered', 'cancelled');
CREATE TYPE admin_role AS ENUM ('owner', 'staff');
CREATE TYPE session_subject_type AS ENUM ('customer', 'admin');
CREATE TYPE banner_placement AS ENUM ('hero_slider', 'hero_side', 'promo_dual');
CREATE TYPE margin_mode AS ENUM ('flat_tk', 'percentage');
```

---

## 4. Complete Table-by-Table Database Schema

### 1. `store_settings` (Singleton Global Configuration)
Solves Section 12 Open Decisions dynamically (brand name, WhatsApp/bKash/Nagad numbers, margin model, market close time, analytics IDs) without code redeployment.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `SMALLINT` | `PK DEFAULT 1 CHECK (id = 1)` | Enforces single settings row |
| `brand_name` | `VARCHAR(60)` | `NOT NULL DEFAULT 'Aarot'` | Replaces working name everywhere |
| `tagline` | `VARCHAR(160)` | `NOT NULL` | Footer & SEO meta tagline |
| `support_phone` | `VARCHAR(20)` | `NOT NULL` | Display support phone (`01711-000000`) |
| `owner_whatsapp` | `VARCHAR(20)` | `NOT NULL` | International format without `+` (`8801711000000`) |
| `market_close_time` | `VARCHAR(20)` | `NOT NULL DEFAULT '8:00 PM'` | Shown on Home, PDP, Help, Confirmation |
| `bkash_number` | `VARCHAR(20)` | `NOT NULL` | Shown on Checkout when bKash selected |
| `bkash_account_type` | `VARCHAR(60)` | `NOT NULL DEFAULT 'Personal (Send Money)'` | Payment instruction label |
| `nagad_number` | `VARCHAR(20)` | `NOT NULL` | Shown on Checkout when Nagad selected |
| `nagad_account_type` | `VARCHAR(60)` | `NOT NULL DEFAULT 'Personal (Send Money)'` | Payment instruction label |
| `margin_mode` | `margin_mode` | `NOT NULL DEFAULT 'flat_tk'` | Section 12: flat Tk vs percentage |
| `margin_value` | `NUMERIC(8,2)` | `NOT NULL DEFAULT 0` | Internal platform margin calculation |
| `fb_pixel_id` | `VARCHAR(40)` | `NULL` | Facebook Pixel ID |
| `ga_measurement_id` | `VARCHAR(40)` | `NULL` | Google Analytics 4 ID |
| `social_facebook` | `TEXT` | `NULL` | Footer Facebook URL |
| `social_instagram` | `TEXT` | `NULL` | Footer Instagram URL |
| `social_youtube` | `TEXT` | `NULL` | Footer YouTube URL |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Last config update |

---

### 2. `delivery_areas` (Area-Based Delivery Charges)
Powers Checkout area dropdown, Cart estimate, and Help delivery table.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PK DEFAULT gen_random_uuid()` | Unique area ID |
| `slug` | `VARCHAR(40)` | `UNIQUE NOT NULL` | e.g., `dhaka-city`, `dhaka-suburb`, `outside-dhaka` |
| `label` | `VARCHAR(100)` | `NOT NULL` | Display label (`Inside Dhaka City`) |
| `fee_tk` | `INTEGER` | `NOT NULL CHECK (fee_tk >= 0)` | Delivery charge in integer Taka (`70`, `100`, `130`) |
| `eta_text` | `VARCHAR(60)` | `NOT NULL` | e.g., `Next day delivery`, `2–4 days` |
| `sort_order` | `SMALLINT` | `NOT NULL DEFAULT 0` | Display order |
| `is_active` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | Soft disable without breaking old orders |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Creation timestamp |

---

### 3. `sellers` (Wholesale Market Sellers — Day-1 Ready for Multi-Seller)
Starts with 1 launch seller (1,500 Tk one-time photography onboarding fee); expands cleanly to multi-seller pages & seller dashboards post-MVP.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PK DEFAULT gen_random_uuid()` | Unique seller ID |
| `slug` | `VARCHAR(80)` | `UNIQUE NOT NULL` | Future `/seller/:slug` URL |
| `shop_name` | `VARCHAR(120)` | `NOT NULL` | e.g., `Chawkbazar Crockery House` |
| `contact_name` | `VARCHAR(100)` | `NOT NULL` | Seller contact person |
| `whatsapp_phone` | `VARCHAR(20)` | `NOT NULL` | Used by Owner to confirm stock & send 8 PM dispatch |
| `market_location` | `VARCHAR(200)` | `NULL` | Shop/stall location in wholesale market |
| `onboarding_fee_tk` | `INTEGER` | `NOT NULL DEFAULT 1500` | One-time photography fee tracking |
| `onboarding_paid_at` | `TIMESTAMPTZ` | `NULL` | Payment timestamp |
| `is_verified` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | Trust badge indicator |
| `is_active` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | Active seller flag |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Last update |

---

### 4. `categories` (20+ Scalable Wholesale Categories)
Powers Navbar Mega-Menu, Mobile Drawer, Home Category Promo cards, Category Listing sidebar, and `/sitemap.xml`.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PK DEFAULT gen_random_uuid()` | Unique category ID |
| `slug` | `VARCHAR(80)` | `UNIQUE NOT NULL` | Clean SEO URL (`/category/mugs`) |
| `name` | `VARCHAR(80)` | `NOT NULL` | Display name (`Mugs & Drinkware`) |
| `description` | `TEXT` | `NOT NULL DEFAULT ''` | Category intro & SEO meta description |
| `image_url` | `TEXT` | `NOT NULL` | CDN URL for category thumbnail/tile |
| `sort_order` | `SMALLINT` | `NOT NULL DEFAULT 0` | Controls navbar & sidebar ordering |
| `is_active` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | Hides empty/inactive categories |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Last update |

- **Indexes:** `CREATE INDEX idx_categories_active_sort ON categories (is_active, sort_order);` and `CREATE INDEX idx_categories_name_trgm ON categories USING GIN (name gin_trgm_ops);`

---

### 5. `banners` (Home Hero Slider, Side Banner & Dual Promo Banners)
Lets the Owner swap visual banners on the Home page from Admin without touching code.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PK DEFAULT gen_random_uuid()` | Unique banner ID |
| `placement` | `banner_placement` | `NOT NULL` | `hero_slider`, `hero_side`, or `promo_dual` |
| `title` | `VARCHAR(120)` | `NOT NULL` | Internal label & image `alt` text |
| `image_url` | `TEXT` | `NOT NULL` | Full-bleed banner CDN URL (WebP/JPEG) |
| `link_url` | `VARCHAR(255)` | `NOT NULL` | Target storefront route (`/category/cookware`) |
| `sort_order` | `SMALLINT` | `NOT NULL DEFAULT 0` | Slide order |
| `is_active` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | Publish/unpublish toggle |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Creation timestamp |

---

### 6. `products` (Core Wholesale Catalog Table)
Maps 1-to-1 to Section 10 required fields plus search keywords, featured flag, MOQ, bulk notes, and appliance warranty.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PK DEFAULT gen_random_uuid()` | Unique product ID |
| `slug` | `VARCHAR(140)` | `UNIQUE NOT NULL` | Clean SEO URL (`/product/ceramic-mug`) |
| `name` | `VARCHAR(160)` | `NOT NULL` | Product title (English only) |
| `category_id` | `UUID` | `NOT NULL FK -> categories(id) ON DELETE RESTRICT` | Parent category |
| `seller_id` | `UUID` | `NOT NULL FK -> sellers(id) ON DELETE RESTRICT` | Supplying wholesale seller |
| `price_tk` | `INTEGER` | `NOT NULL CHECK (price_tk > 0)` | Selling price in integer Taka (`Tk`) |
| `compare_at_price_tk` | `INTEGER` | `NULL CHECK (compare_at_price_tk IS NULL OR compare_at_price_tk > price_tk)` | Optional original price (shows Brick `Sale` badge) |
| `short_description` | `TEXT` | `NOT NULL` | Clear PDP summary & SEO description |
| `specs` | `JSONB` | `NOT NULL DEFAULT '[]'::jsonb` | Array of `{ "label": "Material", "value": "Stoneware" }` |
| `stock_status` | `stock_status` | `NOT NULL DEFAULT 'in_stock'` | `in_stock` \| `few_left` \| `out_of_stock` |
| `min_order_qty` | `SMALLINT` | `NOT NULL DEFAULT 1 CHECK (min_order_qty >= 1)` | FR-12 minimum order quantity |
| `bulk_price_note` | `VARCHAR(200)` | `NULL` | FR-12 optional wholesale tier note |
| `warranty_note` | `VARCHAR(240)` | `NULL` | Appliance / water heater warranty terms |
| `search_keywords` | `TEXT` | `NOT NULL DEFAULT ''` | Space-separated synonyms & Banglish terms (`ketli mog gizer`) |
| `is_featured` | `BOOLEAN` | `NOT NULL DEFAULT FALSE` | Appears in Home Featured carousel |
| `is_active` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | FR-10 Admin Hide/Show product toggle |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Used for `Sort: Newest` |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Triggers ISR cache revalidation |

- **Critical Performance & Search Indexes:**
  - `CREATE INDEX idx_products_cat_active ON products (category_id, is_active, created_at DESC);`
  - `CREATE INDEX idx_products_featured ON products (is_featured, is_active) WHERE is_featured = TRUE;`
  - `CREATE INDEX idx_products_price ON products (price_tk) WHERE is_active = TRUE;`
  - `CREATE INDEX idx_products_name_trgm ON products USING GIN (name gin_trgm_ops);`
  - `CREATE INDEX idx_products_keywords_trgm ON products USING GIN (search_keywords gin_trgm_ops);`

---

### 7. `product_images` (Multi-Image PDP Gallery)
Supports multiple crisp photos per product (main studio view + close-up detail views + angle shots) managed via Admin Multi-Image Uploader.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PK DEFAULT gen_random_uuid()` | Unique image record ID |
| `product_id` | `UUID` | `NOT NULL FK -> products(id) ON DELETE CASCADE` | Parent product |
| `url` | `TEXT` | `NOT NULL` | Optimized CDN image URL (WebP/JPEG) |
| `alt_text` | `VARCHAR(200)` | `NOT NULL` | WCAG / SEO descriptive alt text |
| `sort_order` | `SMALLINT` | `NOT NULL DEFAULT 0` | `0` = Primary/Cover image shown on Product Cards |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Upload timestamp |

- **Index:** `CREATE INDEX idx_product_images_product_sort ON product_images (product_id, sort_order);`

---

### 8. `product_variants` (Size / Color Options with Independent Price & Stock)
Solves variant-level pricing & stock (e.g., 15L vs 30L vs 45L Water Heater, Set of 2 vs Set of 4 Mugs).

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PK DEFAULT gen_random_uuid()` | Unique variant ID |
| `product_id` | `UUID` | `NOT NULL FK -> products(id) ON DELETE CASCADE` | Parent product |
| `label` | `VARCHAR(80)` | `NOT NULL` | e.g., `30 Liter`, `26 cm`, `Forest Green` |
| `type` | `variant_type` | `NOT NULL DEFAULT 'size'` | `size` \| `color` |
| `sku` | `VARCHAR(60)` | `NULL` | Optional seller SKU / future barcode |
| `price_override_tk` | `INTEGER` | `NULL CHECK (price_override_tk IS NULL OR price_override_tk > 0)` | Overrides `products.price_tk` when set |
| `stock_status` | `stock_status` | `NOT NULL DEFAULT 'in_stock'` | Independent stock per variant |
| `sort_order` | `SMALLINT` | `NOT NULL DEFAULT 0` | Chip display order on PDP |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Creation timestamp |

- **Index:** `CREATE INDEX idx_product_variants_product ON product_variants (product_id, sort_order);`

---

### 9. `customers` (Optional Shopper Accounts — FR-14)
Guest checkout works without an account; shoppers who sign up get saved addresses, faster checkout, and full order history.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PK DEFAULT gen_random_uuid()` | Unique customer ID |
| `full_name` | `VARCHAR(80)` | `NOT NULL` | Customer name |
| `phone` | `VARCHAR(11)` | `UNIQUE NOT NULL CHECK (phone ~ '^01[3-9][0-9]{8}$')` | Normalized 11-digit Bangladesh mobile number |
| `email` | `VARCHAR(120)` | `UNIQUE NULL` | Optional email address (lowercased) |
| `password_hash` | `TEXT` | `NOT NULL` | Argon2id / bcrypt hash (cost ≥ 12) |
| `is_active` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | Account status |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Registration timestamp |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Last profile update |

---

### 10. `customer_addresses` (Saved Delivery Addresses)

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PK DEFAULT gen_random_uuid()` | Unique address ID |
| `customer_id` | `UUID` | `NOT NULL FK -> customers(id) ON DELETE CASCADE` | Owning customer |
| `label` | `VARCHAR(40)` | `NOT NULL DEFAULT 'Home'` | e.g., `Home`, `Office`, `Shop` |
| `recipient_name` | `VARCHAR(80)` | `NOT NULL` | Delivery recipient name |
| `phone` | `VARCHAR(11)` | `NOT NULL CHECK (phone ~ '^01[3-9][0-9]{8}$')` | Delivery contact phone |
| `area_id` | `UUID` | `NOT NULL FK -> delivery_areas(id) ON DELETE RESTRICT` | Default delivery zone |
| `address_line` | `VARCHAR(250)` | `NOT NULL` | House, road, flat, landmark |
| `is_default` | `BOOLEAN` | `NOT NULL DEFAULT FALSE` | Auto-filled at Checkout |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Creation timestamp |

- **Index:** `CREATE INDEX idx_customer_addresses_customer ON customer_addresses (customer_id, is_default DESC);`

---

### 11. `admin_users` (Isolated Owner / Staff Accounts)
Strictly separated from `customers` to prevent privilege escalation.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PK DEFAULT gen_random_uuid()` | Unique admin ID |
| `email` | `VARCHAR(120)` | `UNIQUE NOT NULL` | Admin login email |
| `full_name` | `VARCHAR(80)` | `NOT NULL` | Owner or staff name |
| `password_hash` | `TEXT` | `NOT NULL` | Argon2id / bcrypt hash |
| `role` | `admin_role` | `NOT NULL DEFAULT 'owner'` | `owner` \| `staff` |
| `is_active` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | Revokes access immediately if false |
| `last_login_at` | `TIMESTAMPTZ` | `NULL` | Security audit timestamp |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Creation timestamp |

---

### 12. `auth_sessions` (Revocable HTTP-Only Cookie Sessions)
Enables instant sign-out, stolen-token revocation, and clean separation between `customer` and `admin` cookies.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PK DEFAULT gen_random_uuid()` | Session ID |
| `subject_type` | `session_subject_type` | `NOT NULL` | `customer` \| `admin` |
| `customer_id` | `UUID` | `NULL FK -> customers(id) ON DELETE CASCADE` | Set when `subject_type = 'customer'` |
| `admin_id` | `UUID` | `NULL FK -> admin_users(id) ON DELETE CASCADE` | Set when `subject_type = 'admin'` |
| `token_hash` | `CHAR(64)` | `UNIQUE NOT NULL` | SHA-256 hash of opaque session token stored in cookie |
| `user_agent` | `VARCHAR(255)` | `NULL` | Device metadata |
| `ip_address` | `INET` | `NULL` | Client IP for audit |
| `expires_at` | `TIMESTAMPTZ` | `NOT NULL` | Rolling expiration (e.g., 30d customer, 7d admin) |
| `revoked_at` | `TIMESTAMPTZ` | `NULL` | Non-null once logged out |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Creation timestamp |

- **Constraint:** `CHECK ((subject_type = 'customer' AND customer_id IS NOT NULL AND admin_id IS NULL) OR (subject_type = 'admin' AND admin_id IS NOT NULL AND customer_id IS NULL))`

---

### 13. `orders` (Guest & Registered Shopper Orders)
Designed for flaky 4G reliability (`idempotency_key`), COD + bKash/Nagad TrxID verification, daily 8 PM dispatch filtering, and secure phone-verified lookup.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PK DEFAULT gen_random_uuid()` | Internal primary key |
| `order_number` | `VARCHAR(24)` | `UNIQUE NOT NULL` | Human-readable code (`ART-261209-4821`) |
| `idempotency_key` | `VARCHAR(64)` | `UNIQUE NOT NULL` | Client-generated UUID prevents duplicate 4G retries |
| `customer_id` | `UUID` | `NULL FK -> customers(id) ON DELETE SET NULL` | Nullable so Guest Checkout requires zero account |
| `customer_name` | `VARCHAR(80)` | `NOT NULL` | Recipient name |
| `phone` | `VARCHAR(11)` | `NOT NULL CHECK (phone ~ '^01[3-9][0-9]{8}$')` | Verified 11-digit BD mobile (used in Order Lookup) |
| `area_id` | `UUID` | `NOT NULL FK -> delivery_areas(id) ON DELETE RESTRICT` | Selected delivery area |
| `area_label_snapshot` | `VARCHAR(100)` | `NOT NULL` | Snapshot of area label at order time |
| `delivery_address` | `VARCHAR(250)` | `NOT NULL` | Full street/house/landmark address |
| `payment_method` | `payment_method` | `NOT NULL` | `cod` \| `bkash` \| `nagad` |
| `payment_status` | `payment_status` | `NOT NULL DEFAULT 'unpaid'` | `unpaid` (COD) \| `pending_verification` (bKash/Nagad) \| `verified` \| `refunded` |
| `transaction_id` | `VARCHAR(40)` | `NULL` | Required for bKash / Nagad (`CHECK` enforced) |
| `sender_phone` | `VARCHAR(11)` | `NULL` | Optional mobile money sender number |
| `order_note` | `VARCHAR(300)` | `NULL` | Bulk request or delivery instructions |
| `subtotal_tk` | `INTEGER` | `NOT NULL CHECK (subtotal_tk > 0)` | Sum of `order_items.line_total_tk` |
| `delivery_fee_tk` | `INTEGER` | `NOT NULL CHECK (delivery_fee_tk >= 0)` | Snapshot delivery charge |
| `platform_margin_tk` | `INTEGER` | `NOT NULL DEFAULT 0` | Internal Aarot margin snapshot per sale |
| `total_tk` | `INTEGER` | `NOT NULL CHECK (total_tk = subtotal_tk + delivery_fee_tk)` | Final payable Taka |
| `status` | `order_status` | `NOT NULL DEFAULT 'new'` | `new` → `confirmed` → `shipped` → `delivered` \| `cancelled` |
| `owner_notified_at` | `TIMESTAMPTZ` | `NULL` | Server-side WhatsApp/Telegram alert timestamp |
| `confirmed_at` | `TIMESTAMPTZ` | `NULL` | When owner verified stock with seller |
| `shipped_at` | `TIMESTAMPTZ` | `NULL` | When seller dispatched after 8 PM |
| `delivered_at` | `TIMESTAMPTZ` | `NULL` | Delivery completion timestamp |
| `cancelled_at` | `TIMESTAMPTZ` | `NULL` | Cancellation timestamp |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Used for Admin Daily Order List & CSV export |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Last status change (shown on Order Lookup) |

- **Critical Indexes:**
  - `CREATE INDEX idx_orders_lookup ON orders (order_number, phone);` (Instant secure Order Lookup)
  - `CREATE INDEX idx_orders_daily_status ON orders (created_at DESC, status);` (Fast Admin Daily Order List & Export)
  - `CREATE INDEX idx_orders_phone ON orders (phone, created_at DESC);` (Fast Customer Profile Order History)

---

### 14. `order_items` (Immutable Order Line Items)
Snapshots name, variant, image, and price so future catalog edits never alter past invoices.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PK DEFAULT gen_random_uuid()` | Line item ID |
| `order_id` | `UUID` | `NOT NULL FK -> orders(id) ON DELETE CASCADE` | Parent order |
| `product_id` | `UUID` | `NOT NULL FK -> products(id) ON DELETE RESTRICT` | Reference product |
| `variant_id` | `UUID` | `NULL FK -> product_variants(id) ON DELETE SET NULL` | Selected variant (if any) |
| `seller_id` | `UUID` | `NOT NULL FK -> sellers(id) ON DELETE RESTRICT` | Enables per-seller 8 PM dispatch lists |
| `product_name_snapshot` | `VARCHAR(160)` | `NOT NULL` | Product name at time of purchase |
| `variant_label_snapshot` | `VARCHAR(80)` | `NULL` | Variant label at time of purchase |
| `image_url_snapshot` | `TEXT` | `NOT NULL` | Primary image snapshot |
| `unit_price_tk` | `INTEGER` | `NOT NULL CHECK (unit_price_tk > 0)` | Verified server-side unit price |
| `quantity` | `SMALLINT` | `NOT NULL CHECK (quantity > 0 AND quantity <= 99)` | Ordered quantity (respects MOQ) |
| `line_total_tk` | `INTEGER` | `NOT NULL CHECK (line_total_tk = unit_price_tk * quantity)` | Line subtotal |

- **Index:** `CREATE INDEX idx_order_items_order ON order_items (order_id);`

---

### 15. `order_status_history` (Audit Trail)
Logs every order lifecycle change for dispute handling, breakage claims, and accountability.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PK DEFAULT gen_random_uuid()` | History entry ID |
| `order_id` | `UUID` | `NOT NULL FK -> orders(id) ON DELETE CASCADE` | Parent order |
| `from_status` | `order_status` | `NULL` | Previous status (`NULL` on initial creation) |
| `to_status` | `order_status` | `NOT NULL` | New status |
| `changed_by_admin_id` | `UUID` | `NULL FK -> admin_users(id) ON DELETE SET NULL` | Admin who changed status |
| `note` | `VARCHAR(240)` | `NULL` | Optional reason (e.g., `Out of stock at seller`) |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Event timestamp |

- **Index:** `CREATE INDEX idx_order_history_order ON order_status_history (order_id, created_at ASC);`

---

### 16. `restock_alerts` (Out-of-Stock Notify Me — FR-07)
Captures BD mobile numbers when shoppers request restock alerts on `out_of_stock` items.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PK DEFAULT gen_random_uuid()` | Alert ID |
| `product_id` | `UUID` | `NOT NULL FK -> products(id) ON DELETE CASCADE` | Requested product |
| `variant_id` | `UUID` | `NULL FK -> product_variants(id) ON DELETE CASCADE` | Specific variant if chosen |
| `phone` | `VARCHAR(11)` | `NOT NULL CHECK (phone ~ '^01[3-9][0-9]{8}$')` | Shopper's 11-digit BD mobile |
| `notified_at` | `TIMESTAMPTZ` | `NULL` | Marked once owner notifies shopper on restock |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Request timestamp |

- **Unique Guard:** `CREATE UNIQUE INDEX uq_restock_pending ON restock_alerts (product_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid), phone) WHERE notified_at IS NULL;` (Prevents duplicate alerts from the same phone).

---

### 17. `media_assets` (Uploaded CDN Files Registry)
Tracks every image processed by Sharp and uploaded to Cloudflare R2 so unused/deleted photos can be cleaned cleanly.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PK DEFAULT gen_random_uuid()` | Asset ID |
| `storage_key` | `VARCHAR(255)` | `UNIQUE NOT NULL` | R2 object key (`products/2026/12/uuid.webp`) |
| `url` | `TEXT` | `NOT NULL` | Public CDN URL |
| `mime_type` | `VARCHAR(40)` | `NOT NULL` | `image/webp` or `image/jpeg` |
| `size_bytes` | `INTEGER` | `NOT NULL` | Optimized file size |
| `width` | `SMALLINT` | `NOT NULL` | Pixel width (`800` or `1280`) |
| `height` | `SMALLINT` | `NOT NULL` | Pixel height |
| `uploaded_by_admin_id` | `UUID` | `NULL FK -> admin_users(id) ON DELETE SET NULL` | Uploading admin |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Upload timestamp |

---

## 5. Production-Ready Prisma Schema (`schema.prisma`)

Drop this directly into `apps/api/prisma/schema.prisma` to generate migrations and strongly-typed database queries:

```prisma
generator client {
  provider        = "prisma-client-js"
  previewFeatures = ["postgresqlExtensions"]
}

datasource db {
  provider   = "postgresql"
  url        = env("DATABASE_URL")
  extensions = [pgcrypto, pg_trgm]
}

enum StockStatus {
  in_stock
  few_left
  out_of_stock
}

enum VariantType {
  size
  color
}

enum PaymentMethod {
  cod
  bkash
  nagad
}

enum PaymentStatus {
  unpaid
  pending_verification
  verified
  refunded
}

enum OrderStatus {
  new
  confirmed
  shipped
  delivered
  cancelled
}

enum AdminRole {
  owner
  staff
}

enum SessionSubjectType {
  customer
  admin
}

enum BannerPlacement {
  hero_slider
  hero_side
  promo_dual
}

enum MarginMode {
  flat_tk
  percentage
}

model StoreSettings {
  id               Int        @id @default(1)
  brandName        String     @default("Aarot") @map("brand_name") @db.VarChar(60)
  tagline          String     @db.VarChar(160)
  supportPhone     String     @map("support_phone") @db.VarChar(20)
  ownerWhatsapp    String     @map("owner_whatsapp") @db.VarChar(20)
  marketCloseTime  String     @default("8:00 PM") @map("market_close_time") @db.VarChar(20)
  bkashNumber      String     @map("bkash_number") @db.VarChar(20)
  bkashAccountType String     @default("Personal (Send Money)") @map("bkash_account_type") @db.VarChar(60)
  nagadNumber      String     @map("nagad_number") @db.VarChar(20)
  nagadAccountType String     @default("Personal (Send Money)") @map("nagad_account_type") @db.VarChar(60)
  marginMode       MarginMode @default(flat_tk) @map("margin_mode")
  marginValue      Decimal    @default(0) @map("margin_value") @db.Decimal(8, 2)
  fbPixelId        String?    @map("fb_pixel_id") @db.VarChar(40)
  gaMeasurementId  String?    @map("ga_measurement_id") @db.VarChar(40)
  socialFacebook   String?    @map("social_facebook")
  socialInstagram  String?    @map("social_instagram")
  socialYoutube    String?    @map("social_youtube")
  updatedAt        DateTime   @updatedAt @map("updated_at")

  @@map("store_settings")
}

model DeliveryArea {
  id        String            @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  slug      String            @unique @db.VarChar(40)
  label     String            @db.VarChar(100)
  feeTk     Int               @map("fee_tk")
  etaText   String            @map("eta_text") @db.VarChar(60)
  sortOrder Int               @default(0) @map("sort_order") @db.SmallInt
  isActive  Boolean           @default(true) @map("is_active")
  createdAt DateTime          @default(now()) @map("created_at")
  orders    Order[]
  addresses CustomerAddress[]

  @@map("delivery_areas")
}

model Seller {
  id               String      @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  slug             String      @unique @db.VarChar(80)
  shopName         String      @map("shop_name") @db.VarChar(120)
  contactName      String      @map("contact_name") @db.VarChar(100)
  whatsappPhone    String      @map("whatsapp_phone") @db.VarChar(20)
  marketLocation   String?     @map("market_location") @db.VarChar(200)
  onboardingFeeTk  Int         @default(1500) @map("onboarding_fee_tk")
  onboardingPaidAt DateTime?   @map("onboarding_paid_at")
  isVerified       Boolean     @default(true) @map("is_verified")
  isActive         Boolean     @default(true) @map("is_active")
  createdAt        DateTime    @default(now()) @map("created_at")
  updatedAt        DateTime    @updatedAt @map("updated_at")
  products         Product[]
  orderItems       OrderItem[]

  @@map("sellers")
}

model Category {
  id          String    @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  slug        String    @unique @db.VarChar(80)
  name        String    @db.VarChar(80)
  description String    @default("")
  imageUrl    String    @map("image_url")
  sortOrder   Int       @default(0) @map("sort_order") @db.SmallInt
  isActive    Boolean   @default(true) @map("is_active")
  createdAt   DateTime  @default(now()) @map("created_at")
  updatedAt   DateTime  @updatedAt @map("updated_at")
  products    Product[]

  @@index([isActive, sortOrder])
  @@map("categories")
}

model Banner {
  id        String          @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  placement BannerPlacement
  title     String          @db.VarChar(120)
  imageUrl  String          @map("image_url")
  linkUrl   String          @map("link_url") @db.VarChar(255)
  sortOrder Int             @default(0) @map("sort_order") @db.SmallInt
  isActive  Boolean         @default(true) @map("is_active")
  createdAt DateTime        @default(now()) @map("created_at")

  @@index([placement, isActive, sortOrder])
  @@map("banners")
}

model Product {
  id               String           @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  slug             String           @unique @db.VarChar(140)
  name             String           @db.VarChar(160)
  categoryId       String           @map("category_id") @db.Uuid
  sellerId         String           @map("seller_id") @db.Uuid
  priceTk          Int              @map("price_tk")
  compareAtPriceTk Int?             @map("compare_at_price_tk")
  shortDescription String           @map("short_description")
  specs            Json             @default("[]")
  stockStatus      StockStatus      @default(in_stock) @map("stock_status")
  minOrderQty      Int              @default(1) @map("min_order_qty") @db.SmallInt
  bulkPriceNote    String?          @map("bulk_price_note") @db.VarChar(200)
  warrantyNote     String?          @map("warranty_note") @db.VarChar(240)
  searchKeywords   String           @default("") @map("search_keywords")
  isFeatured       Boolean          @default(false) @map("is_featured")
  isActive         Boolean          @default(true) @map("is_active")
  createdAt        DateTime         @default(now()) @map("created_at")
  updatedAt        DateTime         @updatedAt @map("updated_at")

  category      Category         @relation(fields: [categoryId], references: [id], onDelete: Restrict)
  seller        Seller           @relation(fields: [sellerId], references: [id], onDelete: Restrict)
  images        ProductImage[]
  variants      ProductVariant[]
  orderItems    OrderItem[]
  restockAlerts RestockAlert[]

  @@index([categoryId, isActive, createdAt(sort: Desc)])
  @@index([isFeatured, isActive])
  @@index([priceTk])
  @@map("products")
}

model ProductImage {
  id        String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  productId String   @map("product_id") @db.Uuid
  url       String
  altText   String   @map("alt_text") @db.VarChar(200)
  sortOrder Int      @default(0) @map("sort_order") @db.SmallInt
  createdAt DateTime @default(now()) @map("created_at")
  product   Product  @relation(fields: [productId], references: [id], onDelete: Cascade)

  @@index([productId, sortOrder])
  @@map("product_images")
}

model ProductVariant {
  id              String         @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  productId       String         @map("product_id") @db.Uuid
  label           String         @db.VarChar(80)
  type            VariantType    @default(size)
  sku             String?        @db.VarChar(60)
  priceOverrideTk Int?           @map("price_override_tk")
  stockStatus     StockStatus    @default(in_stock) @map("stock_status")
  sortOrder       Int            @default(0) @map("sort_order") @db.SmallInt
  createdAt       DateTime       @default(now()) @map("created_at")
  product         Product        @relation(fields: [productId], references: [id], onDelete: Cascade)
  orderItems      OrderItem[]
  restockAlerts   RestockAlert[]

  @@index([productId, sortOrder])
  @@map("product_variants")
}

model Customer {
  id           String            @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  fullName     String            @map("full_name") @db.VarChar(80)
  phone        String            @unique @db.VarChar(11)
  email        String?           @unique @db.VarChar(120)
  passwordHash String            @map("password_hash")
  isActive     Boolean           @default(true) @map("is_active")
  createdAt    DateTime          @default(now()) @map("created_at")
  updatedAt    DateTime          @updatedAt @map("updated_at")
  addresses    CustomerAddress[]
  orders       Order[]
  sessions     AuthSession[]

  @@map("customers")
}

model CustomerAddress {
  id            String       @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  customerId    String       @map("customer_id") @db.Uuid
  label         String       @default("Home") @db.VarChar(40)
  recipientName String       @map("recipient_name") @db.VarChar(80)
  phone         String       @db.VarChar(11)
  areaId        String       @map("area_id") @db.Uuid
  addressLine   String       @map("address_line") @db.VarChar(250)
  isDefault     Boolean      @default(false) @map("is_default")
  createdAt     DateTime     @default(now()) @map("created_at")
  customer      Customer     @relation(fields: [customerId], references: [id], onDelete: Cascade)
  area          DeliveryArea @relation(fields: [areaId], references: [id], onDelete: Restrict)

  @@index([customerId, isDefault(sort: Desc)])
  @@map("customer_addresses")
}

model AdminUser {
  id            String               @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  email         String               @unique @db.VarChar(120)
  fullName      String               @map("full_name") @db.VarChar(80)
  passwordHash  String               @map("password_hash")
  role          AdminRole            @default(owner)
  isActive      Boolean              @default(true) @map("is_active")
  lastLoginAt   DateTime?            @map("last_login_at")
  createdAt     DateTime             @default(now()) @map("created_at")
  sessions      AuthSession[]
  statusChanges OrderStatusHistory[]
  mediaAssets   MediaAsset[]

  @@map("admin_users")
}

model AuthSession {
  id          String             @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  subjectType SessionSubjectType @map("subject_type")
  customerId  String?            @map("customer_id") @db.Uuid
  adminId     String?            @map("admin_id") @db.Uuid
  tokenHash   String             @unique @map("token_hash") @db.Char(64)
  userAgent   String?            @map("user_agent") @db.VarChar(255)
  ipAddress   String?            @map("ip_address") @db.VarChar(45)
  expiresAt   DateTime           @map("expires_at")
  revokedAt   DateTime?          @map("revoked_at")
  createdAt   DateTime           @default(now()) @map("created_at")
  customer    Customer?          @relation(fields: [customerId], references: [id], onDelete: Cascade)
  admin       AdminUser?         @relation(fields: [adminId], references: [id], onDelete: Cascade)

  @@index([customerId])
  @@index([adminId])
  @@index([expiresAt])
  @@map("auth_sessions")
}

model Order {
  id                String               @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orderNumber       String               @unique @map("order_number") @db.VarChar(24)
  idempotencyKey    String               @unique @map("idempotency_key") @db.VarChar(64)
  customerId        String?              @map("customer_id") @db.Uuid
  customerName      String               @map("customer_name") @db.VarChar(80)
  phone             String               @db.VarChar(11)
  areaId            String               @map("area_id") @db.Uuid
  areaLabelSnapshot String               @map("area_label_snapshot") @db.VarChar(100)
  deliveryAddress   String               @map("delivery_address") @db.VarChar(250)
  paymentMethod     PaymentMethod        @map("payment_method")
  paymentStatus     PaymentStatus        @default(unpaid) @map("payment_status")
  transactionId     String?              @map("transaction_id") @db.VarChar(40)
  senderPhone       String?              @map("sender_phone") @db.VarChar(11)
  orderNote         String?              @map("order_note") @db.VarChar(300)
  subtotalTk        Int                  @map("subtotal_tk")
  deliveryFeeTk     Int                  @map("delivery_fee_tk")
  platformMarginTk  Int                  @default(0) @map("platform_margin_tk")
  totalTk           Int                  @map("total_tk")
  status            OrderStatus          @default(new)
  ownerNotifiedAt   DateTime?            @map("owner_notified_at")
  confirmedAt       DateTime?            @map("confirmed_at")
  shippedAt         DateTime?            @map("shipped_at")
  deliveredAt       DateTime?            @map("delivered_at")
  cancelledAt       DateTime?            @map("cancelled_at")
  createdAt         DateTime             @default(now()) @map("created_at")
  updatedAt         DateTime             @updatedAt @map("updated_at")

  customer      Customer?            @relation(fields: [customerId], references: [id], onDelete: SetNull)
  area          DeliveryArea         @relation(fields: [areaId], references: [id], onDelete: Restrict)
  items         OrderItem[]
  statusHistory OrderStatusHistory[]

  @@index([orderNumber, phone])
  @@index([createdAt(sort: Desc), status])
  @@index([phone, createdAt(sort: Desc)])
  @@map("orders")
}

model OrderItem {
  id                   String          @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orderId              String          @map("order_id") @db.Uuid
  productId            String          @map("product_id") @db.Uuid
  variantId            String?         @map("variant_id") @db.Uuid
  sellerId             String          @map("seller_id") @db.Uuid
  productNameSnapshot  String          @map("product_name_snapshot") @db.VarChar(160)
  variantLabelSnapshot String?         @map("variant_label_snapshot") @db.VarChar(80)
  imageUrlSnapshot     String          @map("image_url_snapshot")
  unitPriceTk          Int             @map("unit_price_tk")
  quantity             Int             @db.SmallInt
  lineTotalTk          Int             @map("line_total_tk")

  order   Order           @relation(fields: [orderId], references: [id], onDelete: Cascade)
  product Product         @relation(fields: [productId], references: [id], onDelete: Restrict)
  variant ProductVariant? @relation(fields: [variantId], references: [id], onDelete: SetNull)
  seller  Seller          @relation(fields: [sellerId], references: [id], onDelete: Restrict)

  @@index([orderId])
  @@map("order_items")
}

model OrderStatusHistory {
  id               String       @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orderId          String       @map("order_id") @db.Uuid
  fromStatus       OrderStatus? @map("from_status")
  toStatus         OrderStatus  @map("to_status")
  changedByAdminId String?      @map("changed_by_admin_id") @db.Uuid
  note             String?      @db.VarChar(240)
  createdAt        DateTime     @default(now()) @map("created_at")

  order Order      @relation(fields: [orderId], references: [id], onDelete: Cascade)
  admin AdminUser? @relation(fields: [changedByAdminId], references: [id], onDelete: SetNull)

  @@index([orderId, createdAt])
  @@map("order_status_history")
}

model RestockAlert {
  id         String          @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  productId  String          @map("product_id") @db.Uuid
  variantId  String?         @map("variant_id") @db.Uuid
  phone      String          @db.VarChar(11)
  notifiedAt DateTime?       @map("notified_at")
  createdAt  DateTime        @default(now()) @map("created_at")

  product Product         @relation(fields: [productId], references: [id], onDelete: Cascade)
  variant ProductVariant? @relation(fields: [variantId], references: [id], onDelete: Cascade)

  @@index([productId, notifiedAt])
  @@map("restock_alerts")
}

model MediaAsset {
  id                String     @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  storageKey        String     @unique @map("storage_key") @db.VarChar(255)
  url               String
  mimeType          String     @map("mime_type") @db.VarChar(40)
  sizeBytes         Int        @map("size_bytes")
  width             Int        @db.SmallInt
  height            Int        @db.SmallInt
  uploadedByAdminId String?    @map("uploaded_by_admin_id") @db.Uuid
  createdAt         DateTime   @default(now()) @map("created_at")
  admin             AdminUser? @relation(fields: [uploadedByAdminId], references: [id], onDelete: SetNull)

  @@map("media_assets")
}
```

---

## 6. Complete Backend REST API Schema (`apps/api`)

### Standard JSON Response Envelope

Every endpoint returns one predictable shape:

```json
// Success
{
  "success": true,
  "data": { ... },
  "meta": { "page": 1, "limit": 12, "total": 36, "hasMore": true }
}

// Validation / Application Error
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Enter a valid 11-digit Bangladesh mobile number starting with 01.",
    "fields": { "phone": "Enter a valid 11-digit Bangladesh mobile number starting with 01." }
  }
}
```

### 6.1 Public Storefront Endpoints (`/api/v1/*`)

| Method | Endpoint | Query / Body | Response |
|---|---|---|---|
| `GET` | `/api/v1/bootstrap` | — | Public `store_settings`, active `delivery_areas`, active `categories` with product counts, active `banners` |
| `GET` | `/api/v1/categories` | — | Active categories ordered by `sort_order` + item counts |
| `GET` | `/api/v1/products` | `?category=&minPrice=&maxPrice=&inStock=true&featured=true&sort=newest\|price_asc\|price_desc&page=1&limit=12` | Paginated active products with primary image & stock status |
| `GET` | `/api/v1/products/:slug` | — | Full PDP payload: all `images[]`, `variants[]`, `specs[]`, seller name, warranty/MOQ/bulk note, and 5 `relatedProducts[]` |
| `GET` | `/api/v1/search` | `?q=ketli&limit=20&suggest=true` | Typo-tolerant `pg_trgm` matched `categories[]` + `products[]` |
| `POST` | `/api/v1/cart/validate` | `{ items: [{ productId, variantId?, quantity }], areaId? }` | Live verified unit prices, stock/MOQ checks, `unavailableItems[]`, `priceChanged`, `subtotalTk`, `deliveryFeeTk`, `totalTk` |
| `POST` | `/api/v1/orders` | Header `Idempotency-Key` + Checkout payload | Creates order in DB transaction, fires owner alert, returns `orderNumber`, full order summary, and pre-built `whatsAppUrl` |
| `POST` | `/api/v1/orders/lookup` | `{ orderNumber, phone }` | Rate-limited verification of **both** order number & phone → returns live status, timeline timestamps, and items |
| `POST` | `/api/v1/restock-alerts` | `{ productId, variantId?, phone }` | Saves BD mobile restock alert (deduplicated) |

#### Example: `POST /api/v1/orders` Request & Response

```json
// Request (Header: Idempotency-Key: 9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d)
{
  "customerName": "Tanvir Ahmed",
  "phone": "01712345678",
  "areaId": "uuid-dhaka-city",
  "deliveryAddress": "House 14, Road 7, Dhanmondi, Dhaka",
  "paymentMethod": "bkash",
  "transactionId": "BKA9X72M4Q",
  "senderPhone": "01712345678",
  "orderNote": "Call before arriving",
  "items": [
    { "productId": "uuid-mug", "variantId": "uuid-mug-set-2", "quantity": 2 }
  ]
}

// 201 Created Response
{
  "success": true,
  "data": {
    "orderNumber": "ART-261209-4821",
    "status": "new",
    "subtotalTk": 900,
    "deliveryFeeTk": 70,
    "totalTk": 970,
    "whatsAppUrl": "https://wa.me/8801711000000?text=..."
  }
}
```

### 6.2 Customer Auth & Profile Endpoints (`/api/v1/auth/*` & `/api/v1/account/*`)

| Method | Endpoint | Auth | Behavior |
|---|---|---|---|
| `POST` | `/api/v1/auth/signup` | Public (Rate-limited) | Validates BD phone + password (`min 6`), hashes password, creates customer + default address, sets `aarot_customer_session` `httpOnly` cookie |
| `POST` | `/api/v1/auth/login` | Public (Rate-limited) | Accepts BD phone or email + password, verifies hash, sets `httpOnly` cookie |
| `POST` | `/api/v1/auth/logout` | Customer Cookie | Revokes session in `auth_sessions` and clears cookie |
| `GET` | `/api/v1/auth/me` | Customer Cookie | Returns current customer profile & default address |
| `PATCH` | `/api/v1/account/profile` | Customer Cookie | Updates `fullName`, `email`, default delivery area & address |
| `GET` | `/api/v1/account/orders` | Customer Cookie | Returns orders matching `customerId` OR customer's verified `phone` (links past guest orders automatically!) |

### 6.3 Protected Owner Admin Endpoints (`/api/v1/admin/*`)

All `/api/v1/admin/*` routes (except `login`) require a valid `aarot_admin_session` `httpOnly` cookie.

| Method | Endpoint | Behavior |
|---|---|---|
| `POST` | `/api/v1/admin/auth/login` | Strict rate limit (5 attempts / 15 min), sets `aarot_admin_session` cookie |
| `POST` | `/api/v1/admin/auth/logout` | Revokes admin session |
| `GET` | `/api/v1/admin/products` | Full product list (including hidden items) with search & category filters |
| `POST` | `/api/v1/admin/products` | Creates product + `images[]` + `variants[]` in one DB transaction + triggers Next.js ISR revalidation |
| `PUT` | `/api/v1/admin/products/:id` | Updates product, gallery order/images, and variants + triggers ISR revalidation |
| `PATCH` | `/api/v1/admin/products/:id/stock` | Instant 1-tap stock toggle (`in_stock` \| `few_left` \| `out_of_stock`) + ISR revalidation |
| `PATCH` | `/api/v1/admin/products/:id/visibility` | Instant 1-tap `isActive` hide/show toggle + ISR revalidation |
| `GET / POST / PUT / DELETE` | `/api/v1/admin/categories` | Manage all ~20 wholesale categories without a developer |
| `GET / POST / PUT / DELETE` | `/api/v1/admin/banners` | Manage Hero Slider & Promo banners |
| `POST` | `/api/v1/admin/uploads` | Multipart upload (`max 8 MB`, MIME validated) → Sharp (`800×800` WebP + EXIF strip) → Cloudflare R2 → logs in `media_assets` → returns CDN URL |
| `GET` | `/api/v1/admin/orders` | Supports `?status=&date=YYYY-MM-DD&search=` for daily order list |
| `PATCH` | `/api/v1/admin/orders/:id/status` | Updates `status` & optional `paymentStatus`, writes `order_status_history`, updates timestamps |
| `GET` | `/api/v1/admin/orders/export` | `?date=YYYY-MM-DD&status=` → streams RFC-4180 CSV file or JSON 8 PM WhatsApp dispatch text |
| `GET / PATCH` | `/api/v1/admin/restock-alerts` | View pending out-of-stock notify requests & mark notified |
| `GET / PUT` | `/api/v1/admin/settings` | Update store settings & delivery areas |

---

## 7. Core System Flows (Orders, Search, Images, Caching)

### 7.1 End-to-End Order & 8 PM Dispatch Flow

```mermaid
sequenceDiagram
    participant Shopper as Shopper (360px Mobile)
    participant Web as Next.js Web
    participant API as Express API
    participant DB as PostgreSQL
    participant Owner as Owner (Admin + WhatsApp)

    Shopper->>Web: Opens /checkout
    Web->>API: POST /api/v1/cart/validate
    API->>DB: Verify live prices, stock & MOQ
    API-->>Web: Live totals & stock status
    Shopper->>Web: Clicks "Place Order" (COD / bKash / Nagad)
    Web->>API: POST /api/v1/orders (Idempotency-Key)
    API->>DB: BEGIN TX: Insert Order + OrderItems + History
    DB-->>API: Committed (ART-261209-4821)
    API-->>Owner: Async Server Alert (WhatsApp/Telegram/Email)
    API-->>Web: 201 Created + pre-filled wa.me link
    Web->>Shopper: Order Confirmation + 1-tap WhatsApp CTA
    Owner->>API: Confirms stock with seller -> PATCH status="confirmed"
    Owner->>API: 8:00 PM Export Dispatch -> PATCH status="shipped"
    Shopper->>API: POST /api/v1/orders/lookup (orderNumber + phone)
    API-->>Shopper: Live status timeline ("Shipped")
```

### 7.2 Typo-Tolerant Search SQL Strategy (FR-02)

Using PostgreSQL `pg_trgm` (zero extra search infrastructure required for MVP, `< 50ms` response time):

```sql
SELECT p.*,
  GREATEST(
    similarity(LOWER(p.name), LOWER($1)),
    similarity(LOWER(p.search_keywords), LOWER($1)),
    similarity(LOWER(c.name), LOWER($1))
  ) AS rank_score
FROM products p
JOIN categories c ON c.id = p.category_id
WHERE p.is_active = TRUE
  AND (
    p.name ILIKE '%' || $1 || '%'
    OR p.search_keywords ILIKE '%' || $1 || '%'
    OR c.name ILIKE '%' || $1 || '%'
    OR similarity(LOWER(p.name), LOWER($1)) > 0.25
    OR similarity(LOWER(p.search_keywords), LOWER($1)) > 0.25
  )
ORDER BY
  (p.stock_status != 'out_of_stock') DESC,
  rank_score DESC,
  p.created_at DESC
LIMIT 20;
```

### 7.3 Image Optimization & On-Demand Cache Revalidation Pipeline
1. Owner uploads raw mobile/studio photo (`JPG/PNG/HEIC`) via `/admin/products/[id]`.
2. Express `multer` validates file type (magic bytes check) and `<= 8 MB` size limit.
3. `Sharp` auto-rotates via EXIF, strips all GPS/camera metadata, center-crops to crisp `1:1` (`800×800`, or `1280×720` for banners), encodes to **WebP (`quality: 82`)**, and uploads to **Cloudflare R2** with `Cache-Control: public, max-age=31536000, immutable`.
4. Whenever Admin creates/edits a product, toggles stock, or updates a category/banner, `apps/api` calls `POST ${WEB_URL}/api/revalidate` (signed with `REVALIDATE_SECRET`) to immediately purge Next.js ISR cache tags (`home`, `category:${slug}`, `product:${slug}`).

---

## 8. Security, Validation & Reliability Standards

| Area | Production Standard |
|---|---|
| **Transport & Headers** | Strict HTTPS via Cloudflare, `helmet()` security headers, strict CORS restricted to `WEB_ORIGIN` |
| **Authentication Isolation** | Two separate cookies (`aarot_customer_session` & `aarot_admin_session`), `HttpOnly`, `Secure`, `SameSite=Lax`; Argon2id password hashing; revocable `auth_sessions` table |
| **Order Lookup Privacy** | `POST /api/v1/orders/lookup` requires **exact match of both `orderNumber` + `phone`**, rate-limited to `10 req / 5 min / IP` to stop PII enumeration |
| **Flaky 4G Reliability** | `localStorage` cart + checkout draft recovery; `Idempotency-Key` unique constraint prevents double orders when 4G drops mid-submit |
| **Input Validation** | Every route validated via shared Zod schemas (`packages/shared`): BD mobile `^01[3-9]\d{8}$`, integer Taka amounts, required `transactionId` (`min 6 chars`) for bKash/Nagad |
| **Zero Card Data** | No debit/credit card fields or PCI data ever collected or stored on Aarot (Section 9) |
| **Backups & Monitoring** | Daily automated PostgreSQL snapshots (7-day + 30-day retention), structured JSON logs (Pino), Sentry error tracking, `/healthz` uptime check |

---

## 9. Phase 1 → Phase 2 Integration Map (Zero-Friction Switch)

Because our Phase 1 frontend (`apps/web`) was architected cleanly around isolated stores and typed models, wiring the real backend requires **zero UI redesign**:

| Current Phase 1 Frontend File | Current Storage | Phase 2 Live Backend Replacement |
|---|---|---|
| `src/lib/catalog.ts` | Static fixture seed | Server-side fetch `GET /api/v1/products`, `GET /api/v1/categories`, `GET /api/v1/bootstrap` (ISR) |
| `src/stores/appDataStore.ts` | Zustand `localStorage` | `src/lib/api.ts` calls to `/api/v1/*` and `/api/v1/admin/*` |
| `src/stores/authStore.ts` | Zustand `localStorage` | `/api/v1/auth/signup`, `/login`, `/logout`, `/me`, `/api/v1/account/*` |
| `src/stores/cartStore.ts` | Zustand `localStorage` | **Stays in `localStorage` (FR-04)** + calls `POST /api/v1/cart/validate` at Checkout |
| `src/stores/checkoutDraftStore.ts` | Zustand `localStorage` | **Stays in `localStorage` (Section 9 Reliability)** |
| `src/lib/config.ts` | Static TS constants | Hydrated from `GET /api/v1/bootstrap` (`store_settings` + `delivery_areas`) with safe fallbacks |
| `src/app/sitemap.ts` | Reads `INITIAL_PRODUCTS` | Fetches active category & product slugs from `GET /api/v1/sitemap-data` |
