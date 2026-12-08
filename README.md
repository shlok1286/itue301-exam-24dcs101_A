# SWIFTPARCEL – COURIER BOOKING & TRACKING SYSTEM

### ITUE301 – Advanced Web Development Frameworks (AWDF)
**CSPIT, CHARUSAT | Practical Examination – Set A**

---

## Student Details

| Particular | Details |
|---|---|
| Enrollment Number | **24DCS101** |
| Student | **Shlok Piprodiya** |
| Course | ITUE301 – Advanced Web Development Frameworks |
| Examination | Practical Examination – Set A |
| Project Title | SwiftParcel – Courier Booking & Tracking System |
| Technology Stack | React (Vite), Node.js, Express.js, MongoDB |

**Performed and implemented by: 24DCS101**

---

## 1. Project Overview

SwiftParcel is a courier booking and tracking application developed as part of the ITUE301 Advanced Web Development Frameworks practical examination (Set A).

The application provides a platform for customers to register, authenticate, book courier parcels, and track their delivery status. It also includes role-based access for delivery agents.

The project demonstrates frontend development, RESTful API integration, authentication, database management, middleware, caching, event-driven programming, and application scalability.

### Technology Stack

- **Frontend:** React.js, Vite, React Router, Context API, Fetch API, CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB with Mongoose
- **Authentication:** JSON Web Tokens (JWT)
- **Password Security:** bcrypt
- **Caching:** node-cache
- **Event Handling:** Node.js EventEmitter

---

## 2. MongoDB Configuration

Ensure MongoDB Community Server is installed and running locally, or configure a MongoDB Atlas cluster.

Default database connection:

```env
MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
JWT_SECRET=replace_with_a_secure_secret
PORT=5000
```

Create the backend environment file by copying `.env.example` to `backend/.env` and configuring the required variables.

**Security Note:** The `.env` file contains sensitive credentials and must never be committed to GitHub. The project `.gitignore` excludes environment files and dependencies.

---

## 3. Database Seeding

The database seed script initializes the application with four predefined hubs and three demonstration user accounts.

Run the following commands from the project root:

```bash
cd backend
npm install
npm run seed
```

The seed operation uses upsert functionality to avoid deleting existing customer and parcel records.

### Predefined Hubs

| Hub Name | City | Operational Status |
|---|---|---|
| CHARUSAT Changa Hub | Anand | Operational |
| Ahmedabad Central Hub | Ahmedabad | Operational |
| Vadodara Express Hub | Vadodara | Operational |
| Surat Maintenance Hub | Surat | Non-operational |

### Demo User Credentials

These accounts are provided for local development and practical examination testing.

| Role | Email | Password |
|---|---|---|
| Customer | customer@swiftparcel.com | Customer@1234 |
| Agent | agent@swiftparcel.com | Agent@1234 |
| Admin | admin@swiftparcel.com | Admin@1234 |

---

## 4. Agent Account Configuration

The registration endpoint:

```http
POST /api/v1/auth/register
```

automatically assigns the `customer` role to newly registered users.

To promote an existing user to an agent, update the user's role directly in MongoDB:

```javascript
db.customers.updateOne(
  { email: "agent@example.com" },
  { $set: { role: "agent" } }
)
```

Alternatively, update the role through MongoDB Compass.

---

## 5. Backend Execution

Navigate to the backend directory:

```bash
cd backend
npm install
npm start
```

The backend server runs on port `5000` by default.

**Base API URL:**

```text
http://localhost:5000/api/v1
```

### Agent Parcel Endpoint

```http
GET /api/v1/parcels
```

This agent-protected endpoint retrieves parcels sorted by newest-first, allowing authorized agents to manage parcel delivery statuses.

---

## 6. Frontend Execution

The frontend is developed using React and Vite, with React Router for navigation, Context API for authentication state management, and Fetch API for backend communication.

### Environment Configuration

Create `frontend/.env` using the provided example:

```env
VITE_API_URL=http://localhost:5000
```

### Installation and Execution

```bash
cd frontend
npm install
npm run dev
```

Vite starts the frontend development server, normally at:

```text
http://localhost:5173
```

### Production Build

To generate and verify the optimized production build:

```bash
npm run build
```

The production build uses React lazy loading and Suspense to load the Agent Panel separately from the main JavaScript bundle.

---

## 7. Richardson Maturity Model

**Achieved Level: Level 2 – HTTP Verbs and Resource-Based URIs**

The SwiftParcel REST API follows Level 2 of the Richardson Maturity Model.

The application uses resource-oriented endpoints and appropriate HTTP methods:

| HTTP Method | Purpose |
|---|---|
| GET | Retrieve resources |
| POST | Create new resources |
| PATCH | Partially update existing resources |

The API also uses semantic HTTP status codes, including:

`200`, `201`, `400`, `401`, `403`, `404`, `409`, and `500`.

The application does not achieve Level 3 because its responses do not provide HATEOAS hypermedia links to guide clients through available state transitions.

---

## 8. Cache Timing Benchmark

**API Tested:** `GET /api/v1/hubs`

The caching implementation uses `node-cache` to reduce repeated database queries.

Three cache MISS requests and three cache HIT requests should be measured using Postman. The `X-Cache` response header identifies the cache status.

### Performance Measurement Table

| Request | Cache MISS (ms) | Cache HIT (ms) |
|---|---:|---:|
| Request 1 | Pending measurement | Pending measurement |
| Request 2 | Pending measurement | Pending measurement |
| Request 3 | Pending measurement | Pending measurement |
| **Average** | **Pending measurement** | **Pending measurement** |

**Performance Interpretation:**

Cache HIT requests are expected to be faster than cache MISS requests because cached responses are served from in-memory storage instead of repeatedly querying MongoDB.

The actual performance improvement must be established using measured response times rather than assumed values.

---

## 9. Scaling Analysis

When three backend instances operate behind a load balancer, in-process caching introduces cache consistency problems.

Each instance maintains its own isolated `node-cache` memory. Consequently, invalidating the `hubs:all` cache on one instance does not automatically invalidate cached data on the other instances.

Similarly, an in-process EventEmitter only communicates with listeners within the same Node.js process. This limits distributed event handling and introduces the risk of losing pending notifications if an instance crashes or restarts.

### Proposed Solutions

| Existing Limitation | Proposed Solution |
|---|---|
| Instance-specific cache storage | Redis distributed caching |
| Inconsistent cache invalidation | Centralized cache invalidation |
| Process-local event communication | RabbitMQ, BullMQ or Apache Kafka |
| Loss of pending asynchronous tasks | Durable message queues |

Adopting Redis and a distributed message broker would improve consistency, reliability, and scalability across multiple backend instances.

---

## 10. Frontend Code Splitting and Bundle Analysis

The frontend uses `React.lazy()` and `Suspense` to implement lazy loading for the Agent Panel.

This separates the Agent Panel code from the main JavaScript bundle and loads it only when the corresponding route is accessed.

### Main JavaScript Bundle Size Comparison

| Build Configuration | Main JS Bundle Size (kB) |
|---|---:|
| Before Lazy Loading | To be measured |
| After Lazy Loading | To be measured |

**Measurement Note:** Record the actual compressed or uncompressed JavaScript asset sizes consistently for both builds. Use the same measurement method for a valid comparison.

---

## 11. Conclusion

The SwiftParcel Courier Booking & Tracking System was developed and implemented as part of the ITUE301 Advanced Web Development Frameworks practical examination (Set A).

The project demonstrates the integration of a React-based frontend with a Node.js and Express backend, supported by MongoDB for persistent data storage.

The implementation covers authentication, role-based authorization, RESTful API development, database operations, caching, event-driven programming, frontend routing, and lazy loading.

Through this practical implementation, the concepts of modern web application development, REST architecture, performance optimization, and distributed system scalability are demonstrated.

---

**Project Performed and Submitted By**

**Enrollment Number: 24DCS101**

CSPIT, CHARUSAT

**ITUE301 – Advanced Web Development Frameworks | Practical Examination – Set A**
