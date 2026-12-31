# Choosing a Database — Why Supabase (Kinematic)

| Factor | What it means | Why Supabase fits | Alternatives (weaker here) |
|---|---|---|---|
| **Data shape** | Is your data structured with relationships, or loose documents? | Kinematic's data is structured (user → workouts → reps), and Supabase is PostgreSQL, built for exactly that | MongoDB, Firebase Firestore: document stores, so relationships and joins are clumsy |
| **Consistency** | Must data always be exactly correct? | Postgres has full ACID transactions, so no half-saved workouts | Firestore, DynamoDB: more limited transactions, built more for speed than strictness |
| **Queries and reports** | Can you easily ask complex questions (weekly totals, progress)? | Full SQL: joins, grouping, aggregations | Firestore: weak querying, no joins. Redis: almost no querying |
| **Scale** | Can it grow with your users? | Free tier for early users, and Postgres scales to millions of rows | SQLite: single file, not built for many users at once |
| **Location / speed** | Can it sit near your users? | Mumbai region available | Some smaller services (PocketBase on cheap hosting) may have no India region |
| **Security** | Built-in login and per-user data protection | Built-in auth + row-level security in the database itself | Plain MySQL / Postgres on a VPS: you build auth and access rules yourself |
| **Operations** | Who handles backups, uptime, HA? | Fully managed: Supabase runs it | Self-hosted Postgres / MySQL: you do backups, HA, upgrades (Patroni-level work) |
| **Cost** | Free to start, cheap to grow, no surprises? | Free tier, flat paid plans, no per-read charges | Firestore: charges per read, so a busy app can get expensive fast |
| **Developer experience** | How fast can you build with it? | You know Postgres, and there's a good JS/TypeScript SDK and dashboard | Raw AWS RDS: more setup, no auth, more wiring |
| **Lock-in** | Can you leave easily if needed? | It's standard PostgreSQL, so you can export and move anywhere | Firebase, DynamoDB: proprietary formats, so moving out is painful |
| **Extra features** | Does it give things you'd otherwise build? | Auth, file storage, realtime and auto APIs in one place | Neon, PlanetScale: great databases, but no built-in login |

**Closest overall rival:** Firebase. It's easy and has built-in auth too, but it loses on structured data, querying, per-read cost and lock-in. That's why Supabase wins for Kinematic.

**In one line:** structured data + managed PostgreSQL + built-in login + no lock-in + free to start.
