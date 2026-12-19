<div align="center">

# Trimly

**Modern Salon, Barbershop & Wellness Booking Platform**

Browse local hair salons, barbershops, nail studios, and recovery spas with upfront pricing, date-based scheduling, role-based dashboards, and secure Stripe Checkout verification.

[![Live Demo](https://img.shields.io/badge/Live_App-trimly--salon.vercel.app-0a0a0a?style=for-the-badge&logo=vercel&logoColor=white)](https://trimly-salon.vercel.app/)
[![API Server](https://img.shields.io/badge/API_Server-trimly--server--one.vercel.app-18181b?style=for-the-badge&logo=express&logoColor=white)](https://trimly-server-one.vercel.app/)
[![Client Repo](https://img.shields.io/badge/Client-GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/delusionalSpringTail/trimly-salon)
[![Server Repo](https://img.shields.io/badge/Server-GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/delusionalSpringTail/trimly-server)

<br />

![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Better Auth](https://img.shields.io/badge/Better_Auth-JWT_%2B_OAuth-111111?style=flat-square)
![Express](https://img.shields.io/badge/Express.js-000000?style=flat-square&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-635BFF?style=flat-square&logo=stripe&logoColor=white)

</div>

---

## Preview

### Home Page

![Trimly Home Page](https://i.ibb.co.com/XfJ89S6Y/homepage.png)

<table>
  <tr>
    <td width="50%" align="center">
      <strong>Services Catalog</strong><br /><br />
      <img src="https://i.ibb.co.com/N5vQrZn/image.png" alt="Trimly Services Page" width="100%" />
    </td>
    <td width="50%" align="center">
      <strong>Admin Dashboard</strong><br /><br />
      <img src="https://i.ibb.co.com/NddMTtS6/image.png" alt="Trimly Admin Dashboard" width="100%" />
    </td>
  </tr>
</table>

---

## Key Features

### Customer Experience

- **Responsive Landing Page** — Dedicated `Hero`, `How It Works`, live `Featured Services`, `Categories` (with live active service counts), `Reviews`, interactive `FAQ` accordion, and dark `Footer` sections.
- **Service Discovery & Filtering** — Browse active salon, barber, skincare, nail, and wellness treatments by category, area, search query, and price sort.
- **Service Details & Booking** — View durations, upfront pricing, security deposit notes, studio amenities, instant-book flags, and pick a preferred appointment date.
- **Secure Stripe Checkout** — Pay confirmed appointments online through Stripe Checkout with server-side session verification, idempotent payment logging, and instant status updates.
- **User Dashboard** — Track booking statuses (`pending`, `confirmed`, `canceled`), payment status (`unpaid`, `paid`), and cancel pending appointments directly from the dashboard.

### Role-Based Dashboards (`admin`, `staff`, `user`)

- **Admin Overview** — Consolidated view of users, bookings, services, and verified transactions.
- **Service Management** — Create, edit, publish/draft/deactivate, and delete services with image hosting via ImgBB.
- **Appointments Management** — View all customer bookings and manage appointment and payment statuses.
- **Transactions & User Management** — Inspect Stripe payment records and manage/remove user accounts (clearing linked Better Auth sessions and accounts).
- **Staff Dashboard** — Dedicated role-gated dashboard section for staff workflows.

### Authentication & Security

- **Better Auth Integration** — Email/password login and Google OAuth backed by MongoDB with JWT cookie caching (`strategy: "jwt"`) and the `jwt()` plugin.
- **Cross-Service JWT Verification** — Frontend requests short-lived JWTs from `/api/auth/token`; the Express backend verifies Bearer tokens against `${CLIENT_URL}/api/auth/jwks` using `jose` (`createRemoteJWKSet` + `jwtVerify`).
- **Live Role & Account Validation** — Every protected backend request checks MongoDB for the user's current existence and authoritative role, immediately revoking access for deleted/blocked users.
- **Strict Authorization Rules** — Prevents ID spoofing by reading `req.user.id` / `req.user.email` strictly from verified tokens instead of trusting client request bodies or query parameters.
- **Next.js 16 Architecture** — Uses `proxy.ts` as the request boundary, direct server-side `auth.api.getSession()` calls with `unstable_rethrow()`, `globalThis`-cached MongoDB pooling for serverless stability, and `<Suspense>` streaming boundaries.

---

## Tech Stack

| Layer                 | Technologies                                                            |
| :-------------------- | :---------------------------------------------------------------------- |
| **Frontend**          | Next.js 16 (App Router), React, TypeScript, Tailwind CSS                |
| **UI & Styling**      | shadcn/ui, Lucide React, Google Fonts (`Cormorant Garamond` & `Roboto`) |
| **Authentication**    | Better Auth (Email/Password, Google OAuth, MongoDB Adapter, JWT Plugin) |
| **Backend API**       | Node.js, Express.js, `jose` (JWKS/JWT verification), `cors`, `dotenv`   |
| **Database**          | MongoDB (native `mongodb` driver — `trimly` database)                   |
| **Payments**          | Stripe Checkout & Stripe Node SDK                                       |
| **Media Uploads**     | ImgBB API                                                               |
| **Tooling & Hosting** | ESLint, Vercel (client & server deployments)                            |

---

## Architecture & Auth Flow

```mermaid
flowchart LR
    U[Browser / Client] -->|Session Cookie| N[Next.js 16 App<br/>trimly-salon]
    N -->|Better Auth<br/>/api/auth/token| T[Signed JWT]
    T -->|Authorization: Bearer JWT| E[Express API<br/>trimly-server]
    E -->|Fetch Public Keys<br/>/api/auth/jwks| N
    E -->|verifyToken + verifyRole| M[(MongoDB<br/>trimly)]
    N -->|Create Checkout Session| S[Stripe Checkout]
    E -->|Verify Payment Session| S
```

---

## API Overview (`trimly-server`)

Base URL (production): `https://trimly-server-one.vercel.app`

| Method   | Endpoint                    | Access                    | Description                                                      |
| :------- | :-------------------------- | :------------------------ | :--------------------------------------------------------------- |
| `GET`    | `/`                         | Public                    | API health check                                                 |
| `GET`    | `/services`                 | Public                    | List/filter/search/sort services                                 |
| `GET`    | `/services/:id`             | Public                    | Get single service details                                       |
| `POST`   | `/services`                 | `admin`                   | Create a new service                                             |
| `PATCH`  | `/services/:id`             | `admin`                   | Update an existing service                                       |
| `DELETE` | `/services/:id`             | `admin`                   | Delete a service                                                 |
| `POST`   | `/bookings`                 | Authenticated             | Create a booking bound to `req.user`                             |
| `GET`    | `/bookings`                 | Authenticated             | Own bookings (`user`), all bookings (`staff` / `admin`)          |
| `GET`    | `/bookings/:id`             | Owner / `staff` / `admin` | Fetch a single booking                                           |
| `PATCH`  | `/bookings/:id`             | Owner / `staff` / `admin` | Cancel pending booking (`user`), update status (`staff`/`admin`) |
| `POST`   | `/payments/checkout-verify` | Authenticated             | Verify Stripe session & mark booking paid (idempotent)           |
| `GET`    | `/payments`                 | Authenticated             | Own payments (`user`), all transactions (`admin`)                |
| `GET`    | `/users`                    | `admin`                   | List all registered users                                        |
| `DELETE` | `/users/:id`                | `admin`                   | Remove/block user and purge linked sessions & accounts           |

---

## Project Structure (`trimly-salon`)

```text
trimly-salon/
├── public/                 # Static assets
├── src/
│   ├── app/
│   │   ├── (auth)/         # Login & registration pages
│   │   ├── (dashboard)/    # Role-based dashboards (admin, staff, user)
│   │   ├── (features)/     # Services catalog & service detail pages
│   │   ├── api/            # Better Auth handlers & Stripe checkout session route
│   │   ├── checkout/       # Checkout & payment success/verification pages
│   │   ├── favicon.ico
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx        # Landing page composition
│   ├── components/         # Home page sections & shared UI components
│   ├── lib/                # auth.ts, session.ts, server-token.ts, action.ts, utils
│   └── proxy.ts            # Next.js 16 request proxy boundary
├── AGENTS.md
├── README.md
├── components.json         # shadcn/ui configuration
├── eslint.config.mjs
├── next.config.ts
├── package-lock.json
├── package.json
└── tsconfig.json
```

---

## Environment Variables

### Client (`trimly-salon` — `.env.local`)

```env
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000

BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_SECRET=your_better_auth_secret

MONGODB_URI=your_mongodb_connection_string

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

NEXT_PUBLIC_IMGBB_API_URL=[https://api.imgbb.com/1/upload](https://api.imgbb.com/1/upload)
NEXT_PUBLIC_IMGBB_API_KEY=your_imgbb_api_key
```

> In production, set `NEXT_PUBLIC_API_BASE_URL=https://trimly-server-one.vercel.app` and `BETTER_AUTH_URL=https://trimly-salon.vercel.app`.

### Server (`trimly-server` — `.env`)

```env
MONGODB_URI=your_mongodb_connection_string
STRIPE_SECRET_KEY=sk_test_...
CLIENT_URL=http://localhost:3000
PORT=8000
```

> Set `CLIENT_URL=https://trimly-salon.vercel.app` (no trailing slash) in production so `jose` can fetch `${CLIENT_URL}/api/auth/jwks`.

---

## Getting Started (Local Development)

Make sure you have **Node.js (v18+)**, a **MongoDB** database, a **Stripe** test account, **Google OAuth** credentials, and an **ImgBB** API key.

### 1. Run the Client (`trimly-salon`)

```bash
git clone [https://github.com/delusionalSpringTail/trimly-salon.git](https://github.com/delusionalSpringTail/trimly-salon.git)
cd trimly-salon
npm install
# Add your .env.local variables (see above)
npm run dev
```

The frontend runs at `http://localhost:3000`.

### 2. Run the Server (`trimly-server`)

```bash
git clone https://github.com/delusionalSpringTail/trimly-server.git
cd trimly-server
npm install
# Add your .env variables (see above)
npm run dev
```

The Express API runs at `http://localhost:8000` (check `package.json` in `trimly-server` if your start script uses `node server.js` or `npm start`).

---

## Repositories & Links

- **Live Frontend:** [trimly-salon.vercel.app](https://trimly-salon.vercel.app/)
- **Live Backend API:** [trimly-server-one.vercel.app](https://trimly-server-one.vercel.app/)
- **Client Repository:** [github.com/delusionalSpringTail/trimly-salon](https://github.com/delusionalSpringTail/trimly-salon)
- **Server Repository:** [github.com/delusionalSpringTail/trimly-server](https://github.com/delusionalSpringTail/trimly-server)

---

## Author

Built by **[@delusionalSpringTail](https://github.com/delusionalSpringTail)** - Iqbal Hasan

## License

This project is open for learning and portfolio reference.
