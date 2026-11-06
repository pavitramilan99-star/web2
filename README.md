# Pavitra Milan

Pavitra Milan is a matrimonial platform with a React web client and an Express API. The app includes account access, profile creation and browsing, interests, matches, reporting, and profile settings.

## Stack

- **Client:** React, Vite, React Router, Axios, Firebase Authentication
- **API:** Node.js, Express, Firebase Admin token verification
- **Database:** PostgreSQL with Prisma
- **Image storage:** Cloudinary

## Project layout

```text
client/   React application
server/   Express API and Prisma schema
```

## Prerequisites

- Node.js and npm
- A PostgreSQL database
- A Firebase project with Phone enabled in Authentication
- Firebase web app configuration and a Firebase Admin service account
- Cloudinary credentials for image storage

## Configuration

Copy the example environment files and fill in your own values:

```powershell
Copy-Item client/.env.example client/.env
Copy-Item server/.env.example server/.env
```

Set the database URLs, Firebase Admin service account values, and Cloudinary credentials in `server/.env`. Set the Firebase web app values and API origin in `client/.env`. Keep real `.env` files private; they are ignored by Git. In Firebase Console, enable Phone under Authentication > Sign-in method, allow your destination country in the SMS region policy, and configure the app's authorized domain. Web phone sign-in uses reCAPTCHA. If Firebase blocks phone sign-in on localhost, use an authorized hosted domain for real SMS, or the [Firebase Auth Emulator](https://firebase.google.com/docs/emulator-suite/connect_auth) for local flow testing. To use the emulator, set `VITE_FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099` in `client/.env` and `FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099` in `server/.env`; emulator codes are printed in its terminal. See the [Firebase phone auth setup](https://firebase.google.com/docs/auth/web/phone-auth).

For users migrating from an existing database, sign in with a Firebase account whose verified phone number matches the existing user's phone in E.164 format. The API links that Firebase UID to the existing local user record; profile and match data remain attached to it. Existing Clerk accounts are not imported into Firebase automatically. Phone-only accounts do not have an email until one is separately collected.

## Run locally

In one terminal, install and start the API:

```powershell
cd server
npm install
npx prisma generate
npx prisma db push
npm run dev
```

In another terminal, install and start the client:

```powershell
cd client
npm install
npm run dev
```

The client runs at `http://localhost:5173` and the API at `http://localhost:5000` by default. The API health endpoint is `http://localhost:5000/api/health`.

## Available commands

### Client (`client/`)

- `npm run dev` — start the Vite development server
- `npm run build` — build the production client
- `npm run lint` — run ESLint
- `npm run preview` — preview a production build

### API (`server/`)

- `npm run dev` — start the API with nodemon
- `npm start` — start the API
- `npm run db:generate` — generate the Prisma client
- `npm run db:push` — apply the Prisma schema to the configured database
- `npm run db:studio` — open Prisma Studio
- `npm run seed` — load the sample data

