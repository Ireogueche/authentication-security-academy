# Probe Shop API

Cloudflare Pages Functions for the Probe Shop storefront and administrator area.

## Runtime configuration

Bind the Cloudflare D1 database to the Pages project using the binding name `DB`. The API expects the application tables for customers, products, carts, orders, order items, customer sessions, administrators, administrator sessions, reviews, and login attempts.

The administrator setup endpoint also requires the Pages secret `ADMIN_SETUP_KEY`. It is used only to create the initial administrator account. Setup closes after an administrator already exists. Do not commit this secret or expose it in client-side code.

All API routes are same-origin with the Probe Shop frontend. Customer and administrator sessions use separate `HttpOnly`, `Secure`, `SameSite=Lax` cookies. These cookie attributes reduce client-side access and cross-site request exposure; they do not replace server-side authorisation checks.

## Customer routes

| Route | Purpose |
|---|---|
| `POST /api/auth/register` | Register a customer account |
| `POST /api/auth/login` | Authenticate a customer |
| `POST /api/auth/logout` | End the current customer session |
| `GET /api/auth/me` | Return the current customer session |
| `GET /api/health` | Check API and database availability |
| `GET /api/products` | List storefront products |
| `GET /api/cart` | Retrieve the signed-in customer's cart |
| `PUT /api/cart` | Update the signed-in customer's cart |
| `POST /api/checkout` | Place an order for the signed-in customer |
| `GET /api/orders` | Retrieve order information |
| `GET /api/reviews` | List published reviews |
| `POST /api/reviews` | Submit a review as the signed-in customer |

Checkout is enforced server-side and requires an authenticated customer. Customer login applies a five-failure threshold within a 120-second observation window; the check-and-record sequence intentionally remains non-atomic for the race-condition exercise. The application uses demonstration payment options only; it does not process real payments.

## Administrator routes

| Route | Purpose |
|---|---|
| `POST /api/admin/setup` | Create the initial administrator account |
| `POST /api/admin/login` | Authenticate an administrator |
| `POST /api/admin/logout` | End the administrator session |
| `GET /api/admin/me` | Check the current administrator session |
| `GET /api/admin/products` | List catalogue products |
| `POST /api/admin/products` | Create a catalogue product |
| `PUT /api/admin/products` | Update a catalogue product |
| `DELETE /api/admin/products` | Delete a catalogue product |
| `/api/admin/orders` | View and manage orders |
| `/api/admin/customers` | View customer records |
| `/api/admin/reviews` | Moderate customer reviews |

Administrator routes require a valid administrator session, except the initial setup route, which requires `ADMIN_SETUP_KEY`.

## Assessment scope

Probe Shop is a deliberately vulnerable educational application. Selected behaviours are intentionally retained for the Academy's documented exercises, including username enumeration, order IDOR, disclosure of customer email addresses through the public reviews response, and a race condition in login-attempt tracking.

Use synthetic accounts and data. Do not deploy this application as a production store or use it to process real customer information or payments. Test only this lab or systems for which you have explicit authorisation.
