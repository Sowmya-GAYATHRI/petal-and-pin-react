# Petal & Pin project checklist

## Included in this frontend-only package
- [x] Original Petal & Pin source references retained.
- [x] React 18 + Vite + React Router project structure.
- [x] Existing blush/pink visual identity, typography, storefront sections and responsive styling preserved.
- [x] Home, Shop, New Arrivals, Product Details, Cart, Wishlist, Account, Admin Login, Admin Dashboard, Orders, Order Details, Checkout and Order Success routes.
- [x] Existing navigation, footer, mobile menu, search, cart/wishlist counters and route transitions.
- [x] 250 catalogue products across 10 categories, 25 per category, 30 New Arrivals.
- [x] 250 unique product IDs and 250 unique product image paths.
- [x] Search, category filters, colour/material filters, price/rating/stock filters, sorting and Load More.
- [x] Customer registration/login/logout with confirmation validation, password visibility and browser-persisted session.
- [x] Separate developer-configured demo Admin login and route gating.
- [x] Customer-specific cart and wishlist persistence.
- [x] Product catalogue persistence and admin product CRUD.
- [x] Admin multi-image upload, IndexedDB Blob storage, image preview, primary image selection and image removal.
- [x] Admin customer list, customer order history, account enable/disable and order status management.
- [x] Dashboard statistics, recent orders and best-selling product calculations.
- [x] Demo checkout, stock deduction, order history, tracking and eligible cancellation with stock restoration.
- [x] Reset demo data control.
- [x] Route transitions, product hover effects, toast notifications and reduced-motion support.
- [x] No backend folder, API server, database server or backend dependencies.
- [x] `npm run check:all` validation scripts.

## Verification performed
- [x] Catalogue: 250 products, 250 unique IDs, 250 unique names, 10 categories with 25 each, 30 New Arrivals.
- [x] Product images: 250 unique local paths, 250 unique file hashes, no missing files, no duplicate image files.
- [x] Project check: required fields, local image assets, application routes and relative imports.
- [x] Frontend-only check: localStorage/IndexedDB implementation, demo role controls and no backend dependencies.
- [x] JS/JSX syntax parse: all source files parsed without syntax diagnostics.
- [ ] `npm install` and `npm run build` — npm dependency installation timed out in this environment; run locally.
- [ ] Full browser QA on desktop/tablet/mobile — run locally after installing dependencies.

## Image notes
The existing bundled catalogue photos are 512 × 512 square images. Automated checks found 250 unique image files and no perceptually similar pairs at the configured threshold. This confirms file uniqueness and basic image integrity, not exact human merchandising accuracy for every product title.

## Important limitations
This is a frontend-only portfolio demonstration, not production authentication or commerce infrastructure. Customer accounts, products, carts, wishlists and orders are browser-local. The demo Admin credentials and role checks are included in frontend JavaScript and can be inspected or modified. Do not use real customer information or real passwords. Payment, shipping, email and cross-device synchronization are simulated/not included.
