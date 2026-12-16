# Get Me A Chai

A page where people who like your work can buy you a chai, ₹10 a glass. Creators log in, get a public page
at `/{username}`, and receive payments through their own Razorpay test account.

**Live demo: [getmeachai-seven.vercel.app](https://getmeachai-seven.vercel.app)** (Razorpay test mode, no real money moves)

![A creator's page: a painted signboard, a carrier of chai glasses for choosing the amount, and the list of supporters](docs/screenshot.png)

![Next.js](https://img.shields.io/badge/Next.js_16-000?logo=nextdotjs)
![React](https://img.shields.io/badge/React_19-149eca?logo=react&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47a248?logo=mongodb&logoColor=white)
![NextAuth](https://img.shields.io/badge/NextAuth.js_v4-00594f)
![Razorpay](https://img.shields.io/badge/Razorpay-test_mode-0c2451?logo=razorpay)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06b6d4?logo=tailwindcss&logoColor=white)

## Features

- Log in with Google or GitHub. A unique username is created the first time.
- Supporters choose an amount by tapping glasses in a wire carrier. Any whole amount from ₹1 to ₹1,00,000 can
  be typed too, and the glasses fill to match: ₹35 is three and a half.
- Each creator page has a painted signboard with their name, picture and cover, and a running tab with the ten
  largest payments and the total raised.
- Razorpay Checkout, with each payment's signature verified on the server.
- A dashboard for profile details and Razorpay test keys, with a live preview of the signboard.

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

## Design

The site is a roadside chai stall: enamel-paint teal, yellow and pink, with lettering that has a painted block
shade. The closed shutter is the 404 page. Every drawing is inline SVG in `components/art/`, so the pages
load no image files of their own. The colours are variables at the top of `app/globals.css`.

Type: [Shrikhand](https://fonts.google.com/specimen/Shrikhand), based on hand-painted signs in Gujarat, with
[Yatra One](https://fonts.google.com/specimen/Yatra+One) for names in Devanagari and
[Mukta](https://fonts.google.com/specimen/Mukta) for reading.

The glass picker is a group of radio buttons, so it works with arrow keys and screen readers. Animations are
switched off for people who ask for reduced motion.

## Run locally

You need Node.js 20.19+ (or 22.13+) and a MongoDB database, local or [Atlas](https://www.mongodb.com/atlas).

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
components/    Signboard, glass picker, payment form, supporters' tab, dashboard, navbar
  art/         SVG drawings: kettle, glasses, carrier, shutter
docs/          README screenshot
lib/           Auth options, encryption, validation, database queries
models/        User and Payment schemas
test/          Unit tests
```
