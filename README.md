# Mona Lisa Luxe

Mona Lisa Luxe is a React 19 and Vite marketplace interface for discovering beauty, fashion and handmade products from independent campus retailers.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Run locally

```bash
npm install
npm run dev
```

## Validate and build

```bash
npm run lint
npm run build
npm run preview
```

The production site is generated in `dist/`.

## Static hosting

The repository includes deployment configuration for Netlify (`netlify.toml`) and Vercel (`vercel.json`). Connect the repository to either provider, use `npm run build` as the build command and `dist` as the output directory. The rewrite configuration serves the app entry point for direct navigation and refreshes.

## Current functionality

- Beauty-focused Discover hero artwork and a new Mona Lisa Luxe brand mark/favicon.
- Responsive marketplace homepage, product catalogue, category and location filters, and product search.
- Product detail gallery, seller shop pages and WhatsApp contact links when a seller has a phone number.
- Customer and retailer registration, login, and role-specific dashboard access within the browser prototype.
- Customer booking history with request status, unit count, requested pickup date/time and total.
- Seller order management with customer details, requested units and pickup time, plus approve/reject actions.
- Customer in-app notification when a seller approves or rejects a booking.
- Seller in-app notifications for new orders and administrator product approval/rejection decisions.
- Administrator in-app notifications for new seller applications, product submissions and customer orders.
- Seller product image upload (up to 2MB), preview and submission for approval; approved images are displayed in the marketplace.
- Glass-effect mobile dashboard sidebar with sliding active state, hover feedback, tooltips, expandable catalogue submenu and a light/dark appearance switch.
- Refined light theme and persistent theme preference.

## Important production limitations

This is a deployable **front-end demonstration**, not yet a production commerce service. Accounts, passwords, products, bookings, orders and in-app notifications are stored in browser `localStorage`; data is not shared between browsers or devices. Uploaded product images are stored as browser data URLs. Passwords are not hashed, authorization is enforced only in client-side code, and there is no server-side database, push/email notification service or payment processing. A user can inspect or modify browser storage. Demo accounts are seeded only in Vite development mode.

Before using this for real customers, connect a secure backend and database, implement server-side authentication and authorization with properly hashed passwords, validate product and order operations on the server, move image storage to a file/object storage service, add reliable notifications, and integrate a payment provider. Do not collect real customer credentials or payments with this prototype.
