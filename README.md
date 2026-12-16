# Get Me A Chai

A crowdfunding app where supporters buy a creator a virtual chai. Creators sign in, get a public page
at `/{username}`, and receive payments through their own Razorpay test account.

**Live demo: [getmeachai-seven.vercel.app](https://getmeachai-seven.vercel.app)** (Razorpay test mode, no real money moves)

![Next.js](https://img.shields.io/badge/Next.js_16-000?logo=nextdotjs)
![React](https://img.shields.io/badge/React_19-149eca?logo=react&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47a248?logo=mongodb&logoColor=white)
![NextAuth](https://img.shields.io/badge/NextAuth.js_v4-6b21a8)
![Razorpay](https://img.shields.io/badge/Razorpay-test_mode-0c2451?logo=razorpay)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06b6d4?logo=tailwindcss&logoColor=white)

## Features

- Sign in with Google or GitHub. A unique username is created on first sign-in.
- Public creator pages with profile and cover pictures, top payments and the total raised.
- Razorpay Checkout, with each payment's signature verified on the server.
- A dashboard for profile details and Razorpay test keys.

## How a payment works

```mermaid
sequenceDiagram
    participant S as Supporter
    participant A as Next.js server
    participant R as Razorpay
    participant D as MongoDB
    S->>A: createOrder(username, form)
    A->>D: Load creator, decrypt secret
    A->>R: Create order
    A->>D: Save payment as pending
    A-->>S: Order ID and public key ID
    S->>R: Pay in Razorpay Checkout
    R->>A: POST /api/razorpay with signature
    A->>A: Verify the signature with the creator's secret
    A->>D: Mark payment as done
    A-->>S: Redirect to the creator page
```

## Security

- Server actions are public endpoints, so each one that touches account data looks the user up from the
  session. Nothing the browser sends decides whose account is edited.
- Razorpay secrets are encrypted with AES-256-GCM before they reach the database, are left out of queries
  by default, and are never sent to the browser.
- Only `rzp_test_` keys are accepted.
- Unique indexes on email, username (ignoring case) and order ID stop duplicates under concurrent requests.

## Run locally

You need Node.js 20.9+ and a MongoDB database, local or [Atlas](https://www.mongodb.com/atlas).

```bash
git clone https://github.com/DevGami/projects.git
cd projects/02-fullstack-apps/getmeachai
npm install
cp .env.local.example .env.local   # then fill it in
npm run dev
```

| Variable | Purpose |
|---|---|
| `MONGO_URI` | MongoDB connection string |
| `NEXTAUTH_URL` | App address, `http://localhost:3000` locally |
| `NEXTAUTH_SECRET` | Signs sessions. `openssl rand -base64 32` |
| `ENCRYPTION_KEY` | Encrypts Razorpay secrets. `openssl rand -base64 32` |
| `GITHUB_ID`, `GITHUB_SECRET` | [GitHub OAuth app](https://github.com/settings/developers), callback `/api/auth/callback/github` |
| `GOOGLE_ID`, `GOOGLE_SECRET` | [Google OAuth client](https://console.cloud.google.com), callback `/api/auth/callback/google` |

To take test payments, create test keys in the [Razorpay dashboard](https://dashboard.razorpay.com) and save
them in the app's dashboard. Razorpay lists [test cards](https://razorpay.com/docs/payments/payments/test-card-details/).

## Checks

```bash
npm test        # validation and encryption
npm run lint
npm run build
```

## Project structure

```
actions/       Server actions: create order, read and update own profile
app/           Pages, NextAuth route and the payment callback
components/    Dashboard, creator page, navbar
lib/           Auth options, encryption, validation, database queries
models/        User and Payment schemas
test/          Unit tests
```
