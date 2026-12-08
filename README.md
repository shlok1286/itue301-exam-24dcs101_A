# SwiftParcel – Courier Booking & Tracking System

CSPIT, CHARUSAT — ITUE301 AWDF Practical Exam (Set A)

## MongoDB Setup

1. Ensure MongoDB Community Server is running locally (default URI: `mongodb://127.0.0.1:27017/swiftparcel`) or create a MongoDB Atlas cluster and copy its connection string.
2. Copy `.env.example` to `backend/.env` and fill in `MONGO_URI`, `JWT_SECRET`, and `PORT`:
   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
   JWT_SECRET=replace_with_a_secure_secret
   PORT=5000
   ```
   > Never commit `.env` to version control; `.gitignore` already excludes `.env` and `backend/.env`.

## Seeding Hubs & Demo Users

From the `backend` directory, run the idempotent seed script to upsert the 4 hubs (with `Surat Maintenance Hub` set to `isOperational: false`) and the 3 demo accounts:

```bash
cd backend
npm run seed
```

## Demo Credentials

> **Note:** These demo credentials are for local demo and exam use only.

| Role | Email | Password |
| --- | --- | --- |
| `customer` | `customer@swiftparcel.com` | `Customer@1234` |
| `agent` | `agent@swiftparcel.com` | `Agent@1234` |
| `admin` | `admin@swiftparcel.com` | `Admin@1234` |

## Creating an Agent Account

Registration (`POST /api/v1/auth/register`) always assigns `role: 'customer'`. To promote a user to an agent, register the user first and then update their `role` directly in MongoDB:

```js
// In mongosh (connected to the swiftparcel database)
db.customers.updateOne(
  { email: "agent@example.com" },
  { $set: { role: "agent" } }
)
```

You can also edit the `role` field from `"customer"` to `"agent"` directly in MongoDB Compass.

## Backend Run Steps

```bash
cd backend
npm install
npm start
```

The server listens on `PORT` from `backend/.env` (default `5000`) under the `/api/v1` base path.

- `GET /api/v1/parcels` (agent-only): lists all parcels sorted newest-first so agents can update delivery statuses.

## Richardson Maturity Model Level

**Level 2 (HTTP Verbs & Status Codes over Resource URIs)**

The API exposes distinct noun-based resource URIs (`/api/v1/hubs`, `/api/v1/parcels`, `/api/v1/parcels/:id/cancel`) and uses standard HTTP methods (`GET`, `POST`, `PATCH`) with semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because responses do not include HATEOAS hypermedia links to drive state transitions.

## Cache Timing Benchmark (`GET /api/v1/hubs`)

Measure 3 cache `MISS` requests (first request or immediately after `PATCH /api/v1/hubs/:id` invalidates the cache) and 3 cache `HIT` requests in Postman, checking the `X-Cache` response header:

| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| 1 | | |
| 2 | | |
| 3 | | |
| **Average** | | |

**Interpretation:** Cache `HIT` responses are significantly faster than `MISS` responses because serving pre-serialized hub data directly from in-memory `node-cache` avoids MongoDB network round-trips, query parsing, and disk/collection reads.

## Scaling Analysis

When 3 backend instances sit behind a load balancer, in-process `node-cache` breaks cache consistency because each instance keeps its own isolated memory—invalidating `'hubs:all'` via `PATCH /api/v1/hubs/:id` on instance 1 leaves stale data on instances 2 and 3 until their 60s TTL expires. Similarly, an in-process `EventEmitter` only fires listeners inside the instance that handled `POST /api/v1/parcels`, so asynchronous tasks cannot be distributed across workers and any pending 2-second notification is lost if that instance restarts or crashes. Following stateless service design, shared mutable state and side-effect coordination must be externalized: replace `node-cache` with a centralized distributed cache such as **Redis**, and replace the in-process `EventEmitter` with a durable message queue/broker such as **RabbitMQ**, **BullMQ (Redis)**, or **Apache Kafka**.


## Frontend Run Steps

1. Copy `frontend/.env.example` to `frontend/.env`:
   ```env
   VITE_API_URL=http://localhost:5000
   ```
2. Install dependencies and start the Vite development server:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
3. To create a production build and verify code splitting (separate `AgentPanel` chunk):
   ```bash
   npm run build
   ```

## Main JS Bundle Size

| Build State | Main JS Bundle Size (kB) |
| --- | --- |
| Before lazy loading | |
| After lazy loading | |
