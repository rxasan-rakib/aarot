# Aarot — Beginning-to-Production Architecture & Implementation Plan

> **Source Document:** [aarot_frontend_requirements_v0.2.pdf](file:///d:/laragon/www/aarot/aarot_frontend_requirements_v0.2.pdf)  
> **Primary Objective:** Build a fast (`LCP < 2.5s` on 4G Android), minimal, mobile-first (`360px+`), SEO-first wholesale catalog and guest-ordering web app plus a lightweight operational admin portal — structured **Frontend (Web Part Design) first**, scaling cleanly to production.

---

## 1. High-Level System Architecture & Tech Stack

To satisfy server-side rendering (SEO), strict mobile performance on low-memory Android devices, and the REST API separation proposed in Section 10, the system uses a **decoupled, CDN-accelerated architecture** organized in a clean monorepo.

```mermaid
flowchart LR
    U["Shopper / Owner (360px Android / Desktop)"] --> CF["Cloudflare CDN & HTTPS Edge"]
    CF --> WEB["Frontend: Next.js App Router (SSR / ISR + Tailwind)"]
    CF --> MEDIA["Object Storage / CDN (Cloudflare R2 - WebP / AVIF)"]
    WEB --> API["Backend: Node.js + Express + TypeScript REST API"]
    API --> DB["PostgreSQL (Prisma ORM + pg_trgm Search)"]
    API --> MEDIA
    API --> NOTIFY["Owner Alerts (WhatsApp Link + Webhook / Email)"]
    WEB --> PIXEL["Facebook Pixel & Web Analytics (Deferred)"]
```

### Production Tech Stack Selection

| Layer | Technology | Why It Fits Aarot Requirements |
|---|---|---|
| **Frontend (Web)** | **Next.js (App Router) + TypeScript + Tailwind CSS** | Native SSR/ISR for SEO, zero-JS Server Components by default, `next/image` WebP/AVIF delivery, `next/font` zero-CLS font loading. |
| **Client State** | **Zustand (`persist` middleware)** | Tiny (~1 KB) `localStorage` cart & checkout draft persistence that survives reloads and 4G drops (FR-04, Reliability). |
| **Backend API** | **Node.js + Express + TypeScript + Zod** | Directly matches Section 10; strict runtime request validation for BD phone numbers, TrxIDs, and admin inputs. |
| **Database & Search** | **PostgreSQL + Prisma ORM + `pg_trgm`** | Relational integrity for orders/variants + built-in typo-tolerant trigram search (FR-02) with zero extra search-server cost in MVP. |
| **Image Pipeline** | **Sharp (server-side) + Cloudflare R2** | Converts admin phone/studio uploads into cropped, EXIF-stripped responsive WebP/AVIF assets with zero egress fees. |
| **Deployment (BD Latency)** | **Singapore Region** (Vercel/VPS + Managed Postgres + Cloudflare CDN) | Lowest round-trip latency to Bangladesh mobile networks (Grameenphone/Robi/Banglalink 4G). |

---

## 2. PART 1 (Priority): Frontend & Web Part Design

Frontend design and engineering come **first** so the visual identity, 360px mobile ergonomics, and product-first credibility (Section 7.1) are locked and validated before wiring backend complexity.

### 2.1 Strict Design System & Token Specification

Every pixel strictly obeys the **80 / 15 / 5 surface-share rule** and Section 7.1's flat, calm, uncluttered direction.

#### Color Tokens (`tokens.css` & Tailwind Theme)

| Token | Hex | Surface Share | Permitted Usage |
|---|---|---|---|
| `--color-porcelain-100` | `#F3F5F4` | ~80% | Page canvas background, image placeholders, skeleton base |
| `--color-white` | `#FFFFFF` | ~80% | Product cards, checkout panels, drawer surfaces, inputs |
| `--color-line-300` | `#D9E0DD` | ~80% | `1px` borders, horizontal dividers (replaces drop shadows) |
| `--color-ink-900` | `#17211F` | ~15% | Primary headings, body text, text on Marigold buttons |
| `--color-slate-600` | `#5B6764` | ~15% | Secondary text, captions, helper hints, muted labels |
| `--color-green-600` | `#0E5A4F` | ~15% | Header bar/brand accents, links, active states, secondary outline buttons |
| `--color-marigold-400` | `#F2B632` | ~5% | **Primary buy/action buttons ONLY** (`ink-900` text). **Max 1 per viewport.** |
| `--color-brick-600` | `#B3392C` | ~5% | **Errors, Out of Stock, Sale price/tag ONLY.** Never decorative. |

> [!IMPORTANT]
> **Hard Visual Guardrails (Enforced in Code Review & Linting)**
> - **Zero** drop shadows (`box-shadow: none`), gradients, glassmorphism, background patterns, illustrations, or stock banners.
> - **Maximum 1 promotional element** (e.g., sale strip) per page.
> - **Maximum 1 Marigold CTA** visible per screen/view; all secondary actions use `green-600` outline.
> - **Motion budget:** Strictly `150–200ms` ease-out opacity/transform transitions only for Cart Drawer, Toasts, and Skeleton Loaders.
> - **English only:** No Bengali fonts or characters; prices formatted strictly as `Tk 450` or `Tk 1,250`.

#### Typography System (Resolved for `360px` Mobile Safety)

Loaded via `next/font/google` (`subsets: ['latin']`, `display: 'swap'`, system sans fallback):
- **Headings & Prices:** `Bricolage Grotesque` (`800` ExtraBold)
- **Body, Buttons & Labels:** `Figtree` (`400` Regular, `600` SemiBold for buttons)

| Role | Font | Mobile (`360px–639px`) | Desktop (`>=1024px`) | Weight |
|---|---|---|---|---|
| **H1 (Page Title)** | Bricolage Grotesque | `28px` / `1.2` | `40px` / `1.15` | `800` |
| **H2 (Section Title)** | Bricolage Grotesque | `22px` / `1.25` | `28px` / `1.2` | `800` |
| **PDP Price** | Bricolage Grotesque | `22px` / `1.2` | `22px` / `1.2` | `800` |
| **Card Price (2-col grid)** | Bricolage Grotesque | `17px` / `1.2` | `20px` / `1.2` | `800` |
| **Body** | Figtree | `16px` / `1.5` | `16px` / `1.5` | `400` |
| **Button / Label** | Figtree | `16px` / `1.0` | `16px` / `1.0` | `600` |
| **Caption / Meta** | Figtree | `13px` / `1.4` | `13px` / `1.4` | `400` |

> [!NOTE]
> Scaling H1 (`28px`) and Product Card Price (`17px`) on `360px` screens prevents line-wrapping overflows inside ~156px wide 2-column cards while preserving the exact desktop specs (`40px` H1, `22px` PDP price) and bold visual hierarchy.

#### Resolved Badge & Control States (No Extra Colors Added)

| Component / State | Background | Border | Text |
|---|---|---|---|
| **Primary Button** | `#F2B632` (`marigold-400`) | None | `#17211F` (`ink-900`) |
| **Secondary Button** | `#FFFFFF` / transparent | `1px solid #0E5A4F` | `#0E5A4F` (`green-600`) |
| **Disabled Button** | `#F3F5F4` (`porcelain-100`) | `1px solid #D9E0DD` | `#5B6764` (`slate-600`) |
| **Badge: In stock** | `#FFFFFF` | `1px solid #0E5A4F` | `#0E5A4F` (`green-600`) |
| **Badge: Few left** | `#F3F5F4` | `1px solid #17211F` | `#17211F` (`ink-900`) |
| **Badge: Out of stock / Sale** | `#FFFFFF` | `1px solid #B3392C` | `#B3392C` (`brick-600`) |

#### Geometry & Spacing Scale
- **Base Grid:** `4px` increments (`4, 8, 12, 16, 20, 24, 32, 48px`).
- **Block Separation:** `16px–24px` whitespace + `1px solid #D9E0DD` dividers.
- **Border Radius:** `8px` for controls (buttons, inputs, chips, badges), `12px` for cards & drawers.
- **Touch Targets:** Minimum `44px × 44px` on every interactive button, icon, chip, and stepper control. No hover-only actions.

---

### 2.2 Responsive Breakpoint & Layout Matrix

| Breakpoint | Width | Container Padding | Product Grid | Navigation & Cart Pattern |
|---|---|---|---|---|
| **Mobile (Base)** | `360px` | `16px` | **2 columns** (`12px` gap) | Compact `56px` sticky Green header (Logo, Search trigger/bar, Cart icon with count) + Slide-over Filter/Cart Drawers + **Sticky Bottom Buy Bar** on PDP |
| **Tablet Small (`sm`)** | `640px` | `20px` | **3 columns** (`16px` gap) | Inline search bar in header + Filter drawer |
| **Desktop (`lg`)** | `1024px` | `24px` | **4 columns** (`20px` gap) | Full header (Logo, Search with instant dropdown, Order Lookup link, Cart) + Persistent left filter sidebar on Category pages |
| **Wide (`xl`)** | `1280px` | Centered `max-w-[1280px]` | **4 columns** (`24px` gap) | Generous porcelain canvas breathing room around crisp white content cards |

---

### 2.3 Reusable UI Component Library (`src/components/ui` & `storefront`)

All components built strictly with semantic HTML, keyboard navigation, and `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E5A4F]`:

1. **Core Primitives (`src/components/ui/`):**
   - `Button.tsx` — Variants: `primary` (Marigold), `secondary` (Green outline), `ghost`, `danger-outline` (Brick); enforced `min-h-[44px]`, `rounded-[8px]`, loading spinner state.
   - `Input.tsx`, `Textarea.tsx`, `Select.tsx` — Always paired with visible `<label>`, `min-h-[44px]`, `1px solid #D9E0DD`, `#B3392C` inline validation error with `aria-describedby`.
   - `QuantityStepper.tsx` — `44px × 44px` minus/plus buttons, numeric display, supports optional `minQty` (MOQ for FR-12).
   - `Badge.tsx` — `in_stock`, `few_left`, `out_of_stock`, `sale`.
   - `Chip.tsx` — Category/filter pills (`min-h-[44px]` touch zone, active state in `green-600`).
   - `Drawer.tsx` & `Modal.tsx` — `180ms` slide/fade, ESC to close, focus trap, backdrop dim.
   - `Toast.tsx` — `180ms` fade, `aria-live="polite"` (e.g., `"Added to cart"`).
   - `Skeleton.tsx` — Flat `porcelain-100` / `line-300` pulse blocks matching exact card/PDP dimensions (`CLS = 0`).
   - `EmptyState.tsx` & `ErrorState.tsx` — Calm text guidance + Green outline recovery action.
2. **Storefront Domain Components (`src/components/storefront/`):**
   - `Header.tsx` & `SearchAutocomplete.tsx` — Instant typeahead (`200ms` debounce) with product thumbnails, category matches, and keyboard arrow navigation.
   - `ProductCard.tsx` — Consistent `1:1` aspect ratio image on `#F3F5F4` placeholder, `rounded-[12px]` white surface, `1px` border, truncated 2-line title, bold `Tk` price (with struck-through compare-at price if on sale), stock label. No cluttering CTA buttons inside grid cards (keeps viewport single-Marigold rule clean!).
   - `ProductGallery.tsx` — Touch-swipe carousel, dot/thumbnail strip, tap-to-zoom lightbox on mobile/desktop.
   - `MobileStickyBuyBar.tsx` — Fixed bottom bar (`border-t border-line-300 bg-white`) on PDP mobile displaying bold price + single Marigold `Add to Cart` button (or Green outline `Notify when back` if out of stock).
   - `CartDrawer.tsx` — Slide-over cart preview showing line items, steppers, subtotal, delivery estimate note, and single Marigold `Proceed to Checkout` CTA.
   - `Footer.tsx` — Clean links to Help, Delivery, Returns & Breakage, Appliance Warranty, Order Lookup, Contact/WhatsApp.

---

### 2.4 Screen-by-Screen Web Design Blueprint (All 10 Screens)

| # | Route | Layout & Key Content | Single Marigold CTA Rule |
|---|---|---|---|
| 1 | **`/` (Home)** | Green header + prominent search bar → Horizontal scrollable **Category Tiles** (~20 categories) → **Featured Products** (2-col mobile / 4-col desktop grid) → **How Ordering & Delivery Work** (3 simple numbered steps) → **Trust Notes** (Real Photos, Verified Local Wholesale Seller, Pay on Delivery or bKash/Nagad). | Header/Hero primary browse or search action; product cards stay neutral white so photos lead. |
| 2 | **`/category/[slug]`** | Breadcrumb + Category H1 + result count → Filter trigger (mobile drawer) / left rail (desktop): Price range + In-stock toggle; Sort select (Newest, Price Low→High, High→Low) → Product Grid → Load-more / Pagination. | None in grid (keeps page calm; optional Marigold in filter drawer apply or product view). |
| 3 | **`/search?q=`** | Search bar pre-filled + instant suggestions dropdown → Matching product grid → Empty state with helpful message + clickable popular Category Chips. | Search submit button or category recovery. |
| 4 | **`/product/[slug]`** | Breadcrumb → Swipe/Zoom Image Gallery → Name (H1), Bold Price (`Tk ...`), Compare-at price (if sale), Stock Badge → Variant Picker (Size/Color chips) → MOQ / Bulk Note (if set) → Quantity Stepper → **Add to Cart** (or **Notify Me** if Out of Stock) → Short Description → Specs Table (`1px` rows) → Delivery, Return & Appliance Warranty Note → Related Products grid. | **Add to Cart** (inline on desktop, sticky bottom bar on mobile). |
| 5 | **`/cart` & Cart Drawer** | Line items (thumb, name, variant, unit price, stepper, remove) → Subtotal + Delivery charge estimate → Checkout button. Survives reload (`localStorage`) & re-validates live stock/price. | **Proceed to Checkout**. |
| 6 | **`/checkout`** | Single-page, zero-login layout. Left/Top form: Full Name, BD Mobile (`01XXXXXXXXX`, 11-digit real-time check), Area selector, Full Delivery Address, Payment Method radio cards (`Cash on Delivery`, `bKash`, `Nagad` — selecting bKash/Nagad expands payment number with Copy button, instructions & **Transaction ID** input), Order Note. Right/Bottom: Compact Order Summary (items + delivery + total). Form draft auto-saved in `localStorage`. | **Place Order**. |
| 7 | **`/order-confirmation/[code]`** | Clear Order Number (`ART-2026-XXXX`), Order Summary, "What Happens Next" (Owner confirms stock → ships after 8 PM market close), **Message Owner on WhatsApp** button pre-filled with order number & items, plus link to Order Lookup. | **Send Order on WhatsApp** (or secondary Green outline if primary action already completed). |
| 8 | **`/order-lookup`** | Clean centered card: Order Number + Phone Number inputs → Displays live status timeline (`New` → `Confirmed` → `Shipped` → `Delivered` / `Cancelled`) + item summary. | **Check Status**. |
| 9 | **`/help` & `/policies/*` + `404`** | Clean long-form readable typography (`max-w-[68ch]`) covering Delivery, Returns & Breakage, Payment Methods, Appliance Warranty, Contact; friendly `404`/`500` with search box & category links. | None (calm utility reading). |
| 10 | **`/admin/*`** | Minimal flat operational UI using exact same design tokens: `/admin/login`, `/admin/products` (table/cards with instant **Stock Toggle**, hide/show toggle, search, Add/Edit Product form with multi-image upload, variant/MOQ/warranty fields), `/admin/orders` (filter by status/date, inline status dropdown, payment TrxID verification badge, **Daily Export** CSV + copyable WhatsApp seller summary). | **Save Product** / **Add Product**. |

---

### 2.5 Frontend Folder Structure (Next.js App Router)

```text
apps/web/
├── src/
│   ├── app/
│   │   ├── (storefront)/
│   │   │   ├── layout.tsx              # Header, Footer, CartDrawer, ToastProvider, FB Pixel
│   │   │   ├── page.tsx                # Home (ISR)
│   │   │   ├── category/[slug]/page.tsx
│   │   │   ├── search/page.tsx
│   │   │   ├── product/[slug]/page.tsx # SSR/ISR + JSON-LD Product Schema
│   │   │   ├── cart/page.tsx
│   │   │   ├── checkout/page.tsx
│   │   │   ├── order-confirmation/[code]/page.tsx
│   │   │   ├── order-lookup/page.tsx
│   │   │   └── help/page.tsx           # + /policies/[slug]
│   │   ├── (admin)/
│   │   │   └── admin/
│   │   │       ├── login/page.tsx
│   │   │       ├── products/page.tsx
│   │   │       ├── products/[id]/page.tsx
│   │   │       └── orders/page.tsx
│   │   ├── sitemap.ts                  # Dynamic XML sitemap
│   │   ├── robots.ts                   # Disallow /admin, /cart, /checkout
│   │   ├── not-found.tsx
│   │   └── error.tsx
│   ├── components/
│   │   ├── ui/                         # Button, Input, Badge, Drawer, Stepper, Skeleton
│   │   ├── storefront/                 # Header, ProductCard, Gallery, StickyBar, CartDrawer
│   │   └── admin/                      # ProductForm, ImageUploader, OrderTable
│   ├── stores/
│   │   ├── cartStore.ts                # localStorage persisted cart + totals
│   │   └── checkoutDraftStore.ts       # Survives flaky 4G drops
│   ├── lib/
│   │   ├── api.ts                      # Typed fetch client + error handling
│   │   ├── format.ts                   # formatTk(450) -> "Tk 450"
│   │   ├── validation.ts               # Shared Zod schemas (BD phone, checkout)
│   │   └── analytics.ts                # Facebook Pixel + Web Analytics event wrappers
│   └── styles/
│       └── globals.css                 # Design tokens & Tailwind config
```

---

### 2.6 Frontend Performance, SEO, Accessibility & Analytics Plan

- **Performance (`LCP < 2.5s` on 4G Mid-Range Android):**
  - Default to **React Server Components (RSC)** — ship JS only for interactive islands (Search autocomplete, Gallery, Stepper, Cart Drawer, Checkout form).
  - Serve all product images via `next/image` with WebP/AVIF, fixed aspect ratios (`aspect-square`), `priority` strictly on the LCP image (first hero/PDP image), and `loading="lazy"` below the fold.
  - Use ISR (`revalidate = 60` + on-demand revalidation webhook when admin updates a product/stock) so category and product pages render almost instantaneously from edge cache.
  - Keep total initial gzipped JS under `< 110 KB`.
- **SEO Engine:**
  - Clean semantic slugs: `/category/mugs`, `/product/ceramic-mug`.
  - Per-page dynamic `<title>`, `<meta description>`, canonical URL, and OpenGraph (`og:image`, `og:title`) tags for Facebook Ads & WhatsApp previews.
  - JSON-LD `Product` structured data (`priceCurrency: "BDT"`, `availability`, `image`, `sku`) + `BreadcrumbList`.
  - Dynamic `/sitemap.xml` pulling all active categories and products; `/robots.txt` blocking `/admin`, `/cart`, `/checkout`, `/order-confirmation`, `/order-lookup`.
- **Accessibility (WCAG 2.1 AA):**
  - Verified contrast ratios across all token pairs (`ink-900` on `marigold-400` ~9.6:1; `white` on `green-600` ~7.9:1; `slate-600` on `porcelain-100` ~5.5:1; `brick-600` on `white` ~5.8:1).
  - Full keyboard operability, visible focus rings, explicit `<label htmlFor>`, descriptive `alt` text enforced in Admin product uploader.
- **Analytics & Conversion Tracking:**
  - Load Facebook Pixel & Web Analytics via `next/script` (`strategy="afterInteractive"`) so LCP is never blocked.
  - Standardized event triggers: `ViewContent` (PDP mount), `AddToCart` (stepper/add click), `InitiateCheckout` (checkout mount), `Purchase` (order confirmation, guarded by order code so page refresh never double-fires!).

---

## 3. PART 2: Backend API, Database & Media Architecture

### 3.1 PostgreSQL Data Model (Prisma Schema)

Designed to cover every product field in Section 10 while cleanly resolving the gaps we identified (variant pricing/stock, featured/hidden flags, restock alerts, search synonyms, and idempotent orders).

```mermaid
erDiagram
    CATEGORY ||--o{ PRODUCT : contains
    PRODUCT ||--o{ PRODUCT_IMAGE : has
    PRODUCT ||--o{ PRODUCT_VARIANT : has
    PRODUCT ||--o{ RESTOCK_ALERT : tracks
    ORDER ||--|{ ORDER_ITEM : includes
    PRODUCT ||--o{ ORDER_ITEM : referenced_in

    CATEGORY {
        uuid id PK
        string slug UK
        string name
        string imageUrl
        int sortOrder
        boolean isActive
    }
    PRODUCT {
        uuid id PK
        string slug UK
        string name
        uuid categoryId FK
        string sellerName
        int priceTk
        int compareAtPriceTk
        string shortDescription
        jsonb specs
        string stockStatus
        int minOrderQty
        string bulkPriceNote
        string warrantyNote
        string searchKeywords
        boolean isFeatured
        boolean isActive
        datetime createdAt
    }
    PRODUCT_VARIANT {
        uuid id PK
        uuid productId FK
        string label
        string type
        int priceOverrideTk
        string stockStatus
    }
    PRODUCT_IMAGE {
        uuid id PK
        uuid productId FK
        string url
        string altText
        int sortOrder
    }
    ORDER {
        uuid id PK
        string orderNumber UK
        string idempotencyKey UK
        string customerName
        string phone
        string area
        string deliveryAddress
        string paymentMethod
        string transactionId
        string orderNote
        int subtotalTk
        int deliveryFeeTk
        int totalTk
        string status
        datetime createdAt
    }
    ORDER_ITEM {
        uuid id PK
        uuid orderId FK
        uuid productId FK
        string productNameSnapshot
        string variantLabelSnapshot
        int unitPriceTk
        int quantity
    }
    RESTOCK_ALERT {
        uuid id PK
        uuid productId FK
        string phone
        datetime createdAt
    }
```

### 3.2 REST API Contract (`apps/api` — Node.js + Express + Zod)

#### Public Storefront Endpoints
| Method & Endpoint | Purpose & Key Behavior |
|---|---|
| `GET /api/categories` | Active categories ordered by `sortOrder` with product counts. |
| `GET /api/products` | Supports `?category=&minPrice=&maxPrice=&inStock=true&sort=newest\|price_asc\|price_desc&featured=true&page=&limit=`. |
| `GET /api/products/:slug` | Full PDP payload (images, specs, variants, related products in same category). |
| `GET /api/search?q=&suggest=true` | PostgreSQL `pg_trgm` trigram similarity + prefix match across `name`, `category.name`, and `searchKeywords` (typo-tolerant + Banglish phonetic support). |
| `POST /api/cart/validate` | Accepts cart item IDs + quantities; returns live prices, stock status, MOQ checks, and delivery fee estimate before checkout. |
| `POST /api/orders` | Validates BD phone (`^01[3-9]\d{8}$`), address, payment (`COD` / `BKASH` / `NAGAD` + required `transactionId`), enforces `idempotencyKey` (prevents 4G double-orders), saves snapshot prices in DB transaction, triggers owner notification, returns `orderNumber` + pre-built WhatsApp link. |
| `POST /api/orders/lookup` | Securely verifies **both** `orderNumber` + `phone` (rate-limited; prevents ID-enumeration PII leaks) and returns order status & summary. |
| `POST /api/restock-alerts` | Records phone number (with BD validation) for out-of-stock notify requests (FR-07). |

#### Protected Admin Endpoints (`/api/admin/*`)
- **Auth:** `POST /api/admin/login`, `POST /api/admin/logout`, `GET /api/admin/me` (bcrypt password hash, `httpOnly`, `Secure`, `SameSite=Lax` JWT cookie, strict login rate limiting).
- **Products & Stock:** `GET /api/admin/products`, `POST /api/admin/products`, `PUT /api/admin/products/:id`, `PATCH /api/admin/products/:id/stock` (instant 1-tap stock toggle), `PATCH /api/admin/products/:id/visibility`, `POST /api/admin/uploads` (accepts raw image → `Sharp` crops/resizes to 1:1 WebP/AVIF + strips EXIF → uploads to Cloudflare R2 → returns CDN URL).
- **Categories:** `POST / PUT /api/admin/categories` (manage the ~20 categories without developer involvement).
- **Orders & Export:** `GET /api/admin/orders?status=&date=`, `PATCH /api/admin/orders/:id/status` (updates `new → confirmed → shipped → delivered | cancelled` + triggers Next.js on-demand cache revalidation if needed), `GET /api/admin/orders/export?date=YYYY-MM-DD` (downloads CSV + provides WhatsApp-formatted daily dispatch summary for 8 PM market close).

### 3.3 End-to-End Order & Notification Flow

```mermaid
sequenceDiagram
    participant S as Shopper (Mobile Web)
    participant API as Backend API
    participant DB as PostgreSQL
    participant O as Owner (Admin + WhatsApp)

    S->>API: POST /api/cart/validate (live price & stock)
    API-->>S: Validated totals + delivery charge
    S->>API: POST /api/orders (with Idempotency-Key)
    API->>DB: Save Order & Item Snapshots
    API-->>O: Server Alert (WhatsApp API / Telegram / Email)
    API-->>S: 201 Created (orderNumber + wa.me link)
    S->>O: Optional 1-tap WhatsApp confirmation message
    O->>API: PATCH /api/admin/orders/:id/status (confirmed -> shipped -> delivered)
    S->>API: POST /api/orders/lookup (orderNumber + phone)
    API-->>S: Live updated order status
```

---

## 4. PART 3: Beginning-to-Production Execution Roadmap

### Phase 0 — Foundation & Decision Lock (Days 1–2)
- Lock the 6 open business decisions from Section 12 (see checklist below).
- Initialize monorepo (`apps/web`, `apps/api`, `packages/shared` for Zod schemas & TypeScript types).
- Configure ESLint, Prettier, TypeScript strict mode, and GitHub Actions CI (typecheck + lint + build).

### Phase 1 — Frontend Design System & Web UI Shell First (Days 3–8)
- Build exact CSS tokens (`porcelain-100`, `green-600`, `marigold-400`, `brick-600`, etc.) and `Bricolage Grotesque` + `Figtree` font setup.
- Implement all core UI primitives (`Button`, `Input`, `Stepper`, `Badge`, `Drawer`, `Toast`, `Skeleton`, `ProductCard`, `ProductGallery`).
- Build **all 9 customer-facing pages** using realistic fixture data (crockery, mugs, kitchen tools, appliances, water heaters) so every screen can be reviewed on a real **360px Android viewport** early.
- Audit every view against Section 7.1 (zero shadows/gradients, 80/15/5 visual balance, max 1 Marigold CTA per view, `>= 44px` touch targets).

### Phase 2 — Backend API, Database & Media Pipeline (Days 9–14)
- Provision PostgreSQL + Prisma schema + seed script (~20 categories + initial test products).
- Enable `pg_trgm` extension and tune typo-tolerant search query (`GET /api/search`).
- Build Express REST API with Zod validation, secure admin cookie auth, rate limiting, and idempotent order creation.
- Build `Sharp` → Cloudflare R2 image upload pipeline with automatic WebP conversion and consistent aspect ratio handling.

### Phase 3 — Storefront Live Integration (Days 15–18)
- Replace fixture data with live SSR/ISR API integration and on-demand cache revalidation.
- Wire `cartStore` + `checkoutDraftStore` (`localStorage`) with live `/api/cart/validate` stock/price re-checks.
- Integrate Checkout (BD phone validation, bKash/Nagad copy-number + TrxID flow, 4G retry safety), Order Confirmation (`wa.me` pre-filled link), Order Lookup, and Out-of-Stock Notify flow.

### Phase 4 — Minimal Admin Portal (Days 19–22)
- Build `/admin/login`, product list with instant stock/hide toggles, product create/edit form with drag-and-drop multi-image uploader, variant/MOQ/warranty fields, and category manager.
- Build `/admin/orders` with status workflow, TrxID display, and **Daily Export** (CSV + 8 PM seller WhatsApp summary).

### Phase 5 — SEO, Analytics, Performance & QA Hardening (Days 23–26)
- Implement dynamic `sitemap.xml`, `robots.txt`, JSON-LD `Product` schema, and OpenGraph tags.
- Wire Facebook Pixel (`ViewContent`, `AddToCart`, `Purchase`) + Web Analytics and verify firing with Meta Pixel Helper on a real test order.
- Run Lighthouse & WebPageTest under **Simulated Slow 4G / Mid-range Android Moto G Power** throttling; optimize until `LCP < 2.5s`, `CLS < 0.05`, and WCAG 2.1 AA checks pass across all MVP pages.
- Cross-browser test on Chrome (Android & Desktop), Safari (iOS), Edge, and Samsung Internet.

### Phase 6 — Production Launch & Verification (Days 27–28)
- Deploy to production over HTTPS with Cloudflare CDN, automated daily PostgreSQL backups, error tracking (Sentry), and uptime monitoring.
- Upload & verify **at least 30 launch products** with finished real photography on `#F3F5F4` placeholders.
- Complete full **Section 13 Definition of Done** sign-off:
  - [ ] First-time mobile shopper finds a product and places an order in `< 3 minutes` unassisted.
  - [ ] Owner adds/edits products, toggles stock, updates order statuses, and exports daily orders from Admin.
  - [ ] All MVP pages pass WCAG 2.1 AA and `< 2.5s LCP` on mid-range Android 4G.
  - [ ] Facebook Pixel & analytics events fire accurately on a test order.
  - [ ] 30+ products with finished photos live.
  - [ ] Every screen passes Section 7.1 aesthetic audit (minimal, flat, brand palette only, single Marigold CTA per view).

---

## 5. Decisions Needed Before Phase 1 Coding Starts

Before we scaffold the project and start building the Frontend Web Part Design, please confirm your preference on these open items:

1. **Delivery Charge Logic:** Flat fee (e.g., `Tk 70` Inside Dhaka / `Tk 130` Outside Dhaka) or fixed single rate for MVP?
2. **bKash / Nagad Details:** Will shoppers see a Merchant/Personal number on Checkout to send money and paste TrxID, and should we also ask for the sender's last 4 digits / number?
3. **Out-of-Stock "Notify" Option (FR-07):** Should clicking "Notify me" capture the shopper's phone number in our DB (`POST /api/restock-alerts`) or open a pre-filled WhatsApp message to the owner?
4. **Backend Architecture Choice:** Do you prefer **separate `Next.js` (web) + `Node/Express` (API)** as proposed in Section 10, or keeping everything unified inside **Next.js (App Router + Route Handlers + Prisma)** for faster initial deployment and single-server hosting?
5. **Working Name & Policy Copy:** Proceed with **Aarot** and clean placeholder policy wording (Delivery, Breakage/Returns, Appliance Warranty) until final brand/legal text is ready?
