# Petal & Pin ♡ — Frontend-Only E-commerce Demo

Petal & Pin is a React storefront for jewellery and fashion accessories. This project uses **frontend-only demo authentication and browser storage**. It does not require a backend, API server or database server.

## Run in VS Code

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`).

Create a production build:

```bash
npm run build
```

Run the project checks:

```bash
npm run check:all
```

## Demo sign-in

- Customer: create an account from `/account` and sign in.
- Administrator: open `/admin-login`.

The demo administrator credentials are documented in `DEMO_ADMIN_CREDENTIALS.md` for local development. They are also configured in `src/config/demoAuth.js` so they can be changed in one place.

**Security warning:** this is a portfolio/demo implementation, not secure authentication. The admin credentials and frontend role checks are shipped to the browser and can be inspected or modified by a user. Customer passwords are SHA-256 digests in localStorage, but client-side hashing does not make this production-grade authentication. Do not use real customer data or real passwords. Use a trusted backend and server-side authorization for a live store.

## Included functionality

### Customer experience
- Customer registration with name, email, password and confirmation.
- Duplicate email prevention, validation and password visibility controls.
- Sign in, persistent browser demo session and logout.
- Per-customer cart and wishlist storage.
- Product browsing, product details, search, category filtering and sorting.
- Demo checkout, stock deduction, order confirmation and order history.
- Profile details and delivery address.
- Eligible order cancellation restores stock.

### Administrator experience
- Separate `/admin-login` route; no Admin link in the normal storefront navigation.
- Overview statistics: products, customers, orders and sales.
- Recent orders and best-selling products based on demo order history.
- Add, edit, delete and availability controls for products.
- Product details, category, price, description, stock, new-arrival and bestseller flags.
- Multi-image product galleries, image preview, primary image selection and image removal.
- Product photos stored as Blob records in IndexedDB; product records and metadata stored in localStorage.
- Customer list, customer account enable/disable and customer order history.
- Demo order status management.
- Reset demo data control.

### Browser storage
- `localStorage`: demo users, active demo session, product metadata, cart, wishlist and orders.
- `IndexedDB`: uploaded product image blobs. This avoids placing large image data in localStorage.
- Existing 250-product catalogue and 250 unique local product images are retained.
- Uploaded photos remain in the same browser and origin. Clearing browser site data or using another browser/device will remove or hide demo data.

## Project structure

```text
petal-and-pin-react/
├── public/
│   └── assets/                 # Original storefront and product imagery
├── scripts/                    # Catalogue, image and frontend checks
├── src/
│   ├── components/              # Storefront UI and SmartImage
│   ├── config/
│   │   └── demoAuth.js          # Demo admin credentials (developer config)
│   ├── context/
│   │   └── StoreContext.jsx     # Browser-persisted store state and demo roles
│   ├── data/
│   │   └── products.json        # Original 250-product catalogue
│   ├── pages/                   # Customer and admin pages
│   ├── utils/
│   │   ├── imageStore.js        # IndexedDB product image storage
│   │   └── storage.js           # localStorage helpers
│   ├── App.jsx
│   └── main.jsx
├── DEMO_ADMIN_CREDENTIALS.md
├── package.json
└── vite.config.js
```

## Important limitations

- This is a frontend-only demo. Browser storage is local to the current browser profile and origin.
- Role checks, demo admin credentials and customer account records are not protected from someone who can inspect or modify browser code/storage.
- There is no real payment gateway, email, shipping provider, server inventory locking or multi-device synchronization.
- Use a backend with server-side authentication, authorization, password hashing, validation and a real database before accepting real customers or payments.
