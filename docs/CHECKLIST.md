# Status checklist

Legend: **Done** = built and checked here. **Not run on a device** = built, but this sandbox has no phone or
emulator. **Blocked** = needs a backend change (see `BACKEND_GAPS.md`).

## Verified in this environment
- TypeScript strict check: passes.
- Lint (`expo lint`, React Compiler rules on): passes.
- 44 automated tests pass: cart rules, order rules and transitions, validation, money, session cookie parsing,
  address handling, alert diffing, admin report maths, and the HTTP client against a stub server that behaves
  like the real backend (login cookie to Cookie header, 401 handling, network errors, hidden 500 details).
- Production JavaScript bundle builds for **both Android and iOS**.
- `expo-doctor`: 18 of 20 checks pass; the other 2 need internet access to Expo's servers, which the sandbox lacks.

## Not verified yet (please do these)
- Running on a real phone or emulator, and every screen with a human eye.
- Against the live backend: the tests use a stub that copies its code, not the running server.
- Whether your phone exposes the `Set-Cookie` header (the cookie-store fallback covers it, but test login once).
- Local order alerts firing on a device, and permission prompts.
- Store builds (`eas build`) and signing.

## Features
| Area | Item | State |
| --- | --- | --- |
| Auth | Welcome, register, login, secure logout, session restore, expired-session handling | Done |
| Auth | Forgot/reset password, edit profile | Blocked (screens explain) |
| Parent | Home, search, categories, featured, availability, emergency notice with Call 112 | Done |
| Parent | Product list/details, quantity, add to cart, cart, remove, estimate | Done |
| Parent | Addresses (add, edit, delete, default, select) | Done (device-only) |
| Parent | Checkout, delivery or pickup, duplicate-submit lock | Done |
| Parent | Current/previous requests, details, timeline, cancel while pending | Done |
| Parent | Payment, refunds, feedback, cancellation requests after confirmation | Blocked |
| Parent | Notifications feed (from real status history), local alerts, call shop/support | Done (not run on a device) |
| Admin | Dashboard counts, request list and filters, details, customer info, live stock check | Done |
| Admin | Confirm, reject with reason, prepare, record dispatch, mark delivered, cancel and restock | Done |
| Admin | Inventory: search, filter, add, edit, stock, enable/disable | Done |
| Admin | Operational reports (derived), call customer | Done |
| Admin | Payment status, record cash payment, refunds | Blocked |
| Delivery | Role-guarded area with an honest "not available" screen | Done |
| Delivery | Assignments, pickup, out for delivery, complete, failed delivery | Blocked |
| Shared | Light/dark/system theme, offline banner, loading/error/empty states, accessible 48 px targets | Done |
| Shared | Deep links (`nightpod://parent/order/<id>`), notification tap opens the order | Done (not run on a device) |
| Payments | Razorpay | Blocked (contract in `BACKEND_GAPS.md`) |
| Images | Photo picking | Not built: the backend has no image support |
