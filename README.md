# BabyJet

Baby supplies from a local shop, day or night. Parents send a request; the shop confirms stock and price, then delivers.

| Folder | What it is |
| --- | --- |
| [`nightpod-frontend`](nightpod-frontend) | Expo app for Android, iOS and the web |
| [`nightpod-backend`](nightpod-backend) | Express + MongoDB API |

Website: https://nightpod-frontend.vercel.app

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

## Deploy

Both folders are separate Vercel projects, each with its own root directory. The backend needs `MONGODB_URI`,
`MONGODB_DB_NAME`, `JWT_SECRET` and `JWT_EXPIRES_IN` set in Vercel. Never commit a `.env` file.
