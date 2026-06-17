# QUESTLOG
### *Your Gaming Life, Forever.*

QUESTLOG is a premium, high-performance web application designed for gamers to track, catalog, and immortalize their gaming histories, tournament milestones, and core emotional memories. Built using Next.js 16 (Turbopack), Prisma, and PostgreSQL, the platform merges cyberpunk aesthetics with modern data architecture.

---

## Core Features

- **Dynamic Gaming Library:** Log titles, manage status updates (PLAYING, COMPLETED, BACKLOG), and permanently record precise hourly playthrough metrics.
- **Chronological Timeline:** An interactive historical timeline that aggregates, pairs, and renders memories dynamically grouped by fiscal calendar years.
- **Esports Museum & Hub:** Dedicated portal for competitive tracking. Manage favorite professional rosters, custom player cards, and log detailed match scrapbooks featuring Base64 visual gallery snapshots.
- **Data Diagnostics & Control:** Real-time client storage tracking (monitoring localStorage limits against data payload thresholds) alongside a transaction-safe single-click data wipe.

---

## Tech Stack & Architecture

- **Framework:** Next.js 16 (App Router + Turbopack Node ESM execution)
- **Security:** Multi-layered security framework:
  - *Next.js Edge Proxy Router (`proxy.js`):* Implements server-side request interception, blocking unauthorized UI bypass attempts.
  - *NextAuth (JWT Token Caching):* Eliminates continuous authentication database waterfalls by securely persisting structural profile state inside signed client cookies.
  - *HTTP Security Headers:* Pre-configured with rigid headers (`X-Frame-Options: DENY`, `Strict-Transport-Security`) blocking MIME-sniffing and clickjacking vectors.
- **Database & ORM:** Prisma ORM connecting to a Serverless PostgreSQL pool with transactional query grouping.
- **State & Animation:** Fluid, highly responsive interface layers managed using Framer Motion.

---

## Performance Optimization

- **On-Demand Cache Revalidation:** Replaces sluggish dynamic execution with static-speed response caches. The system utilizes explicit programmatic invalidation (`revalidatePath`) to deliver sub-300ms read times, triggering refreshes only on explicit structural data mutations.
- **Concurrent Queries:** Multi-call API routes are executed in parallel using asynchronous promises, reducing data fetch wait times by up to 90%.

---

## Local Installation & Setup

**1. Clone the repository:**

```bash
git clone https://github.com/YOUR_USERNAME/questlog.git
cd questlog
```

**2. Install dependencies:**

```bash
npm install
```

**3. Configure environment variables:**

Create a `.env` file in the root directory and populate it with the following keys:

```env
# Database Configuration (Neon Connection Pooler)
DATABASE_URL="postgresql://YOUR_USERNAME:YOUR_PASSWORD@ep-your-db-pooler.region.aws.neon.tech/neondb?sslmode=require&pgbouncer=true"

# Authentication Configuration
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secure-nextauth-jwt-string-key"

# OAuth Credentials (Optional Providers)
GOOGLE_CLIENT_ID="your-google-oauth-id"
GOOGLE_CLIENT_SECRET="your-google-oauth-secret"
DISCORD_CLIENT_ID="your-discord-oauth-id"
DISCORD_CLIENT_SECRET="your-discord-oauth-secret"
```

**4. Synchronize database schemas:**

Apply the current Prisma models directly to your database instance:

```bash
npx prisma db push
```

**5. Launch the development server:**

```bash
npm run dev
```

---

## License

Distributed under the MIT License. See [`LICENSE`](LICENSE) for more information.