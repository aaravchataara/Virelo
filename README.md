# Virelo V10 — B2B Packaging Studio

## Requirements
Node.js 22.13 or newer (node:sqlite). Install dependencies in the project folder.

## Local development (Termux or desktop)
```
npm install
npm run build
npm run dev -- --host 0.0.0.0
```
Open http://localhost:5173. The API starts alongside Vite.

## Production
```
npm install
npm run build
npm start
```
The production Node server serves the built storefront and API on PORT (default 3000).
Use a Node host with persistent writable storage. Set VIRELO_DATA_DIR to a persistent directory for the SQLite database. Without it, the database is stored in server/data. Static-only hosting will not run the API. Use a hosting provider that supports Node and persistent disks; configure your domain and HTTPS through the provider. The Vite development server is not the production server.

## Features
- Existing V9 storefront, 3D explorer, cart, WhatsApp, profile and local enquiry history
- /studio: 3D label preview, local logo upload, colour and size, local saved designs, bulk estimate, RFQ, WhatsApp follow-up
- /catalogue: printable product catalogue
- Print / Save as PDF uses the browser print dialog, not a generated PDF file
- RFQs saved to SQLite; logo images and designs stay in browser storage, not on the server
- Pricing tiers are illustrative; enter supplier-confirmed unit and setup costs
- Existing sustainability calculator estimates plastic mass using user inputs

## Before launch
- Confirm all products, sample prices, stock, sizes, minimum quantities, discount tiers and supplier arrangements.
- Confirm WhatsApp destination in src/data/products.ts (currently 917011403027).
- Replace prototype policy pages in src/pages/Pages.tsx with actual business policies.
- Verify food safety, allergens, temperature limits and packaging material claims with suppliers.
- Local account and saved designs are browser-only, not cloud accounts. RFQ logos must be shared separately.
- Back up the SQLite database and test persistence on the hosting service.
- Test the production build and complete an end-to-end enquiry on the deployed domain.
- This release does not include online payments or a business admin dashboard.

## Existing data
The ZIP does not contain your V8/V9 database. To retain it, stop the old server and copy server/data/virelo.sqlite to the new server/data folder before starting, or use VIRELO_DATA_DIR pointing to the existing data directory. Keep a backup first. Browser-local history is tied to the website origin.
