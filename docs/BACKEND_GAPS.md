# Backend gaps

The app was built against the real backend code (`ricoz/backend`, read route by route). It supports exactly
this: `POST /auth/register|login|logout`, `GET /auth/me`; `GET /products`, `GET /products/:id`,
`GET /products/admin/all`, admin `POST|PUT|DELETE /products`; `POST /orders`, `GET /orders/mine`,
`GET /orders`, `GET /orders/:id`, `PATCH /orders/:id/cancel`, admin `PATCH /orders/:id/status`.

The original brief asks for more. Nothing below was invented: each item is either built on real endpoints,
or the UI says it is unavailable.

| Brief item | State | What is needed |
| --- | --- | --- |
| **Razorpay online payment** | Not possible yet | Backend payment endpoints (below). The app shows "Online payment isn't available in the app yet." |
| Cash on delivery, payment status, record cash payment | Not possible | `payment` fields on orders |
| Refund requests and processing | Not possible | Refund endpoints |
| Delivery staff role, assignment, pickup, out for delivery, failed delivery | Not possible | `delivery` role and endpoints. Admin can mark DISPATCHED and DELIVERED today |
| Forgot / reset password | Not possible | Reset endpoints. The screen explains and offers "Call support" |
| Edit profile | Not possible | `PATCH /auth/me` |
| Order feedback | Not possible | Feedback endpoint |
| Cancellation *requests* after confirmation | Not possible | Today a parent can cancel only while PENDING; the app says to call the shop afterwards |
| Delivery fee and discounts | Not in backend | `totalAmount` is just the sum of items; the app shows only that |
| Address book | Device-only | Optional `/addresses` endpoints |
| Product images | Not in backend | Products use an emoji; image upload endpoints if wanted |
| Remote push notifications | Not possible | Device-token endpoint + sender. The app uses local alerts while open |
| Dashboard / report endpoints | Derived in app | The app counts from `GET /orders` and `GET /products/admin/all` |

## Recommended small change that makes sessions sturdier

`POST /auth/login` and `/auth/register` could also return `token` in the JSON body, and `protect` could accept
`Authorization: Bearer <token>`. The app works without this (it reads the cookie header), but a bearer token
removes the dependency on how each phone handles `Set-Cookie`.

## What the Razorpay integration needs (proposed contract, not existing)

Razorpay cannot be completed from the app alone: the order amount and the signature check must happen on the
server with the Razorpay key secret.

1. `POST /orders/:id/payment` (parent, order must be CONFIRMED) creates a Razorpay order from the order's
   `totalAmount` and returns `{ razorpayOrderId, amount, currency, keyId }`.
2. `POST /orders/:id/payment/verify` receives `razorpay_payment_id`, `razorpay_order_id`, `razorpay_signature`,
   verifies the HMAC with the key secret, and marks the order paid.
3. A Razorpay webhook (`payment.captured`, `payment.failed`, `refund.processed`) is the source of truth.
4. `payment: { status, method, razorpayPaymentId, paidAt }` on the order, and a refund route for admins.

Then the app adds `react-native-razorpay` with its Expo config plugin (this needs an EAS/development build; it
does not run in Expo Go), opens Checkout with the returned ids, posts the result to step 2, and shows "Paid"
only after the server confirms. It should reuse the same Razorpay order for retries and disable the Pay button
while a payment is open.
