# Petal & Pin ♡

**Little details, lovely feelings.**

Petal & Pin is a React-based e-commerce storefront for minimal jewellery and fashion accessories. This project is built with React, Vite, React Router, and browser storage.

> **Project type:** Frontend-only demonstration  
> **Deployment:** Vercel (static frontend)  
> **Node.js:** 20 or later

## Features

### Customer
- Register, sign in, and sign out
- Browse products, search, filter by category, and sort
- View product details and image galleries
- Manage cart and wishlist
- Complete a demo checkout
- View order history and eligible order details
- Manage profile and delivery information

### Admin
- Separate admin sign-in page at `/admin-login`
- Dashboard overview for products, customers, orders, and demo sales
- Add, edit, and delete products
- Manage product availability, stock, categories, and product details
- Upload and manage multiple product images
- View customers and their order history
- Update demo order statuses

### Catalogue
- 250 products across 10 categories
- Unique local product image paths in the supplied catalogue

## Tech Stack

- React 18
- Vite 6
- React Router
- Context API
- JavaScript
- CSS
- `localStorage` for demo account/session and store data
- IndexedDB for uploaded product image files

## Run Locally

### 1. Requirements

Install:
- Node.js 20+
- npm

### 2. Download and open the project

Open the `petal-and-pin-react` project folder in VS Code or a terminal.

### 3. Install dependencies

```bash
npm install
```

### 4. Start the development server

```bash
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

### 5. Run project checks

```bash
npm run check:all
```

### 6. Create a production build

```bash
npm run build
```

The production files are generated in the `dist/` directory.

To preview the production build locally:

```bash
npm run preview
```

## Deploy to Vercel

This is a Vite frontend project and can be deployed to Vercel as a static site. No backend environment variables are required for the current demo.

### Option A: Deploy using GitHub (recommended)

1. Extract the project ZIP.
2. Create a GitHub repository and upload/push the project files.
3. Sign in to [Vercel](https://vercel.com/).
4. Select **Add New → Project**.
5. Import your GitHub repository.
6. Configure the project:

   | Setting | Value |
   |---|---|
   | Framework Preset | Vite |
   | Root Directory | `petal-and-pin-react` if the project is inside that subfolder; otherwise `.` |
   | Build Command | `npm run build` |
   | Output Directory | `dist` |
   | Install Command | `npm install` |

7. Select **Deploy**.
8. When deployment finishes, open the Vercel URL to test the website.

If you place the contents of `petal-and-pin-react` directly at the root of your GitHub repository, set **Root Directory** to `.`.

### Option B: Deploy using the Vercel CLI

Install the Vercel CLI and deploy from the project directory:

```bash
npm install -g vercel
vercel
```

Follow the prompts. For a production deployment, run:

```bash
vercel --prod
```

### React Router refresh support

The project includes a `vercel.json` rewrite so routes such as `/account`, `/shop`, and `/admin-login` resolve through the React application when opened directly or refreshed.

If your project does not already contain `vercel.json`, create it in the project root with:

```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

Commit and redeploy after adding or changing this file.

## Demo Sign-in

- Customer: register through the account page at `/account`.
- Admin: open `/admin-login`.
- The demo admin login details are provided in `DEMO_ADMIN_CREDENTIALS.md` in the project.

Do not use the demo credentials as real production credentials.

## Important Demo and Security Limitations

This project is intentionally frontend-only. It does **not** include a backend, API server, or database server.

- Demo users, sessions, carts, wishlists, product metadata, and orders are stored in the browser's `localStorage`.
- Admin-uploaded product images are stored in the browser's IndexedDB.
- Browser-stored data belongs to that browser profile and website origin. It is not automatically shared between devices or browsers.
- Clearing browser site data can remove locally stored demo data and uploaded images.
- The demo admin credentials and role checks are part of the frontend code and can be inspected or modified by visitors.
- Client-side password hashing is not a substitute for secure server-side authentication.
- This demo does not provide real payment processing, email notifications, shipping integration, or shared inventory management.

**Do not use this frontend-only demo to process real customer accounts, passwords, payments, or orders.** Before launching a real online store, add a backend with server-side authentication and authorization, secure password hashing, a database, validation, and a payment provider.

## Project Structure

```text
petal-and-pin-react/
├── public/
│   └── assets/                 # Storefront and product images
├── scripts/                    # Project and catalogue validation scripts
├── src/
│   ├── components/              # Reusable UI components
│   ├── config/                  # Demo configuration
│   ├── context/                 # Global store and demo authentication state
│   ├── data/                    # Product catalogue
│   ├── pages/                   # Store, account, and admin pages
│   ├── styles/                  # Application styles
│   ├── utils/                   # Browser storage and image helpers
│   ├── App.jsx
│   └── main.jsx
├── DEMO_ADMIN_CREDENTIALS.md
├── package.json
├── vercel.json
└── vite.config.js
```

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build the production frontend |
| `npm run preview` | Preview the production build locally |
| `npm run check:data` | Validate the product catalogue |
| `npm run check:project` | Check project structure and routes |
| `npm run check:images` | Check product image uniqueness |
| `npm run check:frontend` | Check frontend-only demo configuration |
| `npm run check:all` | Run all project checks |

---

Made with ♡ for **Petal & Pin**.
