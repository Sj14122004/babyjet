# BabyJet

Baby supplies from a local shop, day or night. Parents send a request; the shop confirms stock and price, then delivers.

| Folder | What it is |
| --- | --- |
| [`nightpod-frontend`](nightpod-frontend) | Expo app for Android, iOS and the web |
| [`nightpod-backend`](nightpod-backend) | Express + MongoDB API |

Website: https://babyjet.cv

## Run it locally

```bash
# API (needs MongoDB)
cd nightpod-backend
npm install
cp .env.example .env     # then set JWT_SECRET
npm start

# App, in a second terminal
cd nightpod-frontend
npm install
cp .env.example .env     # then set EXPO_PUBLIC_API_URL
npx expo start
```

`node src/seed.js` in the backend adds sample products and two demo accounts. It **deletes existing products first**,
so never run it against a live database.

## The website and its content

The web version opens on a public site: home, about, services and products, blog, careers, contact, clients, reviews,
FAQs, privacy and terms. The phone app opens on the shop; the same pages are linked from Account.

Everything on those pages is edited in the app, under **Admin → Website**. No code change or new deploy is needed.

| Role | Can do |
| --- | --- |
| `parent` | Shop and track their own requests |
| `editor` | Edit website pages, lists and pictures. Cannot see orders, messages or job applications |
| `admin` | Everything, including prices, messages, CVs and team access |

To add an editor, ask them to create an account, then choose their role under **Website → Team access**.

```bash
cd nightpod-backend
node src/seed-content.js   # first services, FAQs and articles. Skips a list that already has entries
node src/seed-photos.js    # pictures for products and articles that have none
node src/seed-video.js     # the website video. Run it again after changing nightpod-frontend/public/video
npm test                   # needs a local MongoDB; uses its own temporary database
```

- The fields of every page and list are defined once, in `nightpod-backend/src/cms/schema.js`. The admin forms are built from it.
- Pictures (JPG, PNG, WebP) and CVs (PDF) are limited to 3 MB and stored in MongoDB. CVs are private.
- The product and page pictures in this repository are generated illustrations, not photos of the real packs.

## Deploy

Both folders are separate Vercel projects, each with its own root directory. The backend needs `MONGODB_URI`,
`MONGODB_DB_NAME`, `JWT_SECRET` and `JWT_EXPIRES_IN` set in Vercel. Never commit a `.env` file.
