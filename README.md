# Pastebin Lite

A minimal Pastebin-like web application built with Next.js and Upstash Redis.

Users can create text pastes and share a link to view them.
Each paste can optionally expire based on time (TTL) or number of views.

---

## Features

* Create a text paste
* Get a shareable URL
* View the paste via browser
* Optional expiration:

  * Time-based (TTL)
  * View-count limit
* Deterministic time support for automated testing
* Serverless-ready persistence using Redis

---

## Tech Stack

* **Next.js** (App Router, JavaScript)
* **Upstash Redis** (serverless persistence)
* **Vercel** (deployment)

---

## API Endpoints

### Health Check

```
GET /api/healthz
```

Returns:

```json
{ "ok": true }
```

---

### Create Paste

```
POST /api/pastes
```

Request body:

```json
{
  "content": "Hello world",
  "ttl_seconds": 60,
  "max_views": 5
}
```

Response:

```json
{
  "id": "abc123",
  "url": "https://your-domain.com/p/abc123"
}
```

---

### Fetch Paste (API)

```
GET /api/pastes/:id
```

Response:

```json
{
  "content": "Hello world",
  "remaining_views": 4,
  "expires_at": "2026-01-01T00:00:00.000Z"
}
```

---

### View Paste (HTML)

```
GET /p/:id
```

Returns the paste content as HTML.

---

## Running the Project Locally

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd <repo-folder>
```

### 2. Install dependencies

```bash
npm install
```

### 3. Create environment file

Create a file named:

```
.env.local
```

Add your Upstash Redis credentials:

```env
UPSTASH_REDIS_REST_URL=your_redis_url
UPSTASH_REDIS_REST_TOKEN=your_redis_token
```

(Optional for test mode)

```env
TEST_MODE=1
```

### 4. Start the development server

```bash
npm run dev
```

Open in browser:

```
http://localhost:3000
```

---

## Persistence Layer

This project uses **Upstash Redis** as the persistence layer.

Reasons:

* Serverless-friendly
* Fast key-value storage
* Survives across requests
* No manual database setup required on deployment

Each paste is stored as:

```
paste:<id>
```

Example:

```
paste:abc123
```

Stored data structure:

```json
{
  "content": "text",
  "remaining_views": 5,
  "expires_at": 1735689600000
}
```

---

## Important Design Decisions

### 1. Redis for persistence

Chosen for:

* Simplicity
* Serverless compatibility
* Fast read/write

### 2. Expiration logic

A paste becomes unavailable when:

* TTL expires, OR
* View count reaches zero

Whichever happens first.

### 3. Deterministic time for testing

If:

```
TEST_MODE=1
```

And request includes:

```
x-test-now-ms: <timestamp>
```

Then expiry logic uses this timestamp instead of system time.

---

## Deployment

Recommended deployment:

* **Vercel**

Steps:

1. Push repository to GitHub
2. Import project in Vercel
3. Add environment variables:

   * `UPSTASH_REDIS_REST_URL`
   * `UPSTASH_REDIS_REST_TOKEN`
4. Deploy

---

## Author

Ajay Rathnam
