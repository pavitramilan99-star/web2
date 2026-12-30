# Pavitra Milan

Pavitra Milan is a matrimonial platform with a React web client and an Express API. The app includes account access, profile creation and browsing, interests, matches, reporting, and profile settings.

## Stack

- **Client:** React, Vite, React Router, Axios
- **API:** Node.js, Express, 2Factor.in SMS OTP and revocable server sessions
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
- A 2Factor.in account with SMS OTP API access
- Cloudinary credentials for image storage

## Configuration

Copy the example environment files and fill in your own values:

```powershell
Copy-Item client/.env.example client/.env
Copy-Item server/.env.example server/.env
```

Set the Supabase PostgreSQL URLs, Cloudinary credentials, and `TWOFACTOR_API_KEY` in `server/.env`. Set the API origin in `client/.env`. The server uses 2Factor's SMS `AUTOGEN` and `VERIFY` endpoints; 2Factor generates and verifies the short-lived OTP, while the app stores the provider session ID and issues its own revocable application session after verification. OTP requests expire after five minutes, allow five verification attempts, and are rate limited per number. Keep real `.env` files private; they are ignored by Git.

Existing user accounts and their profiles remain attached to the same database records. Sign in using the verified phone number already on the account, in E.164 format. Phone-only accounts do not have an email until one is separately collected.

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

## Deploy on Vercel

Import this GitHub repository into Vercel twice, creating one project for each application. Use Node.js 22 for both.

| Setting | API project | Web project |
| --- | --- | --- |
| Root Directory | `server` | `client` |
| Framework Preset | Express | Vite |
| Install Command | `npm ci` | `npm ci` |
| Build Command | Default | `npm run build` |
| Output Directory | Default | `dist` |

Deploy the API first. Set these environment variables in its Vercel project settings using your existing service values.

- `DATABASE_URL` and `DIRECT_URL` for PostgreSQL
- `TWOFACTOR_API_KEY` for SMS
- `SUPABASE_URL` and `SUPABASE_SECRET_KEY` for profile photo storage
- `NODE_ENV` to `production`
- `CLIENT_URL` to the web project's full HTTPS origin once it is available

The server's install step generates the Prisma client. Apply the required database schema to your database separately before using the deployed app. Do not put database or service credentials in the web project.

In the web project, set `VITE_API_URL` to the deployed API's HTTPS origin without `/api`, then deploy. Update `CLIENT_URL` in the API project to the web origin and redeploy the API. Visit `/api/health` on the API origin to confirm it is running. The web project includes a rewrite for React Router routes.

Set variables for each Vercel environment you use. Preview deployments need their own web origin included in the API's comma-separated `CLIENT_URL` if they use that API.

