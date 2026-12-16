# BabyJet mobile app

React Native + Expo (SDK 58) + TypeScript app for Android and iOS. It talks to the **existing BabyJet
backend** (`ricoz/backend`) and does not replace or change it. English only, light and dark themes.

Three role areas, chosen from the account's role after sign-in:

| Role | Area | Status |
| --- | --- | --- |
| `parent` | Browse, cart, addresses, send request, track, cancel while pending | Working against the backend |
| `admin` | Dashboard, confirm/reject/prepare/dispatch/deliver, inventory, reports | Working against the backend |
| `editor` | Website pages, lists and pictures | Working against the backend |
| `delivery` | Delivery tools | Guarded area only. The backend has no delivery role yet (see `docs/BACKEND_GAPS.md`) |

## Run it

Requirements: Node 20+, the backend running (`cd backend && npm run seed && npm run dev`).

```bash
npm install                 # .npmrc enables legacy-peer-deps (needed by a few Expo peer ranges)
cp .env.example .env        # set EXPO_PUBLIC_API_URL (see below)
npx expo start              # scan the QR code with Expo Go, or press a / i for an emulator
```

`EXPO_PUBLIC_API_URL` must include `/api`:

| Where the app runs | Value |
| --- | --- |
| Android emulator | `http://10.0.2.2:5000/api` |
| iOS simulator | `http://localhost:5000/api` |
| Real phone, same Wi-Fi | `http://<your-computer-LAN-IP>:5000/api` |
| Release build | `https://<deployed-backend>/api` (HTTPS is enforced; the app refuses to start otherwise) |

Optional `EXPO_PUBLIC_SHOP_PHONE` / `EXPO_PUBLIC_SUPPORT_PHONE` turn on the "Call shop" / "Call support" buttons.
Everything prefixed `EXPO_PUBLIC_` ships inside the app, so never put a secret in it.

Demo logins are created by the backend seed script. Change those passwords before using a public server.

## Check it

```bash
npm run check        # typecheck + all tests
npx expo lint
npx expo export --platform android --platform ios   # proves both platforms bundle
```

## Website (Vercel)

`vercel.json` builds the web version and forwards `/api/*` to the deployed backend, so the sign-in cookie
stays on one site. If the backend moves, change the `destination` there. Set `EXPO_PUBLIC_SHOP_PHONE` and
`EXPO_PUBLIC_SUPPORT_PHONE` in the Vercel project to show the call buttons.

## Build for stores

```bash
npx eas-cli login
npx eas-cli build --profile preview --platform android      # installable APK for testing
npx eas-cli build --profile production --platform all
```

Before the first build: replace `https://YOUR-BACKEND-URL/api` in `eas.json`, and change the app ids
`com.nightpod.mobile` in `app.json` if you want your own. Store signing and listings are done in your
Apple and Google accounts.

## How it is organised

```
src/app/            Expo Router routes: (site)/ public website, auth/, parent/, admin/, delivery/ (each guarded by role)
src/components/     ui/ primitives, site/ public pages, cms/ website editor, order/ and product components
src/context/        Auth, Cart, Addresses, Preferences (theme, alerts)
src/api/            fetch client + secure session storage
src/services/       one file per backend resource (auth, products, orders)
src/lib/            pure logic (cart, order rules, money, reports) - unit tested
src/schemas/        Zod validation, mirroring the backend's limits
src/notifications/  local order alerts
docs/               BACKEND_GAPS.md, CHECKLIST.md
```

## Design decisions (plain language)

- **Session.** The backend hands the login token over only as an `httpOnly` cookie, never in the response
  body. The app reads it from the `Set-Cookie` header, keeps it in the phone's secure storage, and sends it
  back as the `token` cookie the backend expects. If a device does not expose that header, the app falls back
  to the phone's own cookie store. Both paths are covered in `src/api/client.test.ts`.
- **Addresses** are saved on the phone only (the backend has no address book). The chosen one is sent as the
  request's delivery address text.
- **Alerts** are local notifications raised while the app is open (it re-checks every 45 s). True push
  notifications need a backend feature that does not exist yet.
- **Nothing is faked.** Where the backend cannot do something (payments, refunds, delivery staff, password
  reset, feedback), the screen says so plainly instead of pretending.
- **Duplicate submits.** The send button is locked instantly, and the request is sent once. The backend has no
  idempotency key, so this protection lives in the app.
