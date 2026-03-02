# Bitespeed Identity Reconciliation Service

A Node.js + TypeScript backend service that identifies and tracks customer identity across multiple purchases using different contact information.

## Features

- Links contacts by shared email or phone number
- Handles merging of two separate contact clusters when they turn out to be the same person
- Automatically promotes the oldest contact to "primary" and demotes newer ones to "secondary"
- Creates new secondary contacts when new information is provided

## Tech Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: SQLite (via Prisma ORM) — easily switchable to PostgreSQL or MySQL
- **ORM**: Prisma

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and update the values:

```bash
cp .env.example .env
```

By default it uses SQLite. To use PostgreSQL or MySQL, update `DATABASE_URL` in `.env` and change the `provider` in `prisma/schema.prisma`.

### 3. Initialize the database

```bash
npx prisma db push
```

Or with migrations:

```bash
npx prisma migrate dev --name init
```

### 4. Generate Prisma client

```bash
npx prisma generate
```

### 5. Run the server

**Development:**
```bash
npm run dev
```

**Production:**
```bash
npm run build
npm start
```

The server starts on `http://localhost:3000` by default.

---

## API

### `POST /identify`

Identifies a customer based on their email and/or phone number.

**Request Body:**
```json
{
  "email": "string (optional)",
  "phoneNumber": "string or number (optional)"
}
```
> At least one of `email` or `phoneNumber` must be provided.

**Response (200 OK):**
```json
{
  "contact": {
    "primaryContactId": 1,
    "emails": ["lorraine@hillvalley.edu", "mcfly@hillvalley.edu"],
    "phoneNumbers": ["123456"],
    "secondaryContactIds": [23]
  }
}
```

---

## Logic Overview

### Case 1: No existing contacts
Creates a new `primary` contact and returns it with empty `secondaryContactIds`.

### Case 2: Exact match found (no new info)
Returns the consolidated contact cluster without creating anything new.

### Case 3: Partial match with new info
Creates a new `secondary` contact linked to the primary, pointing to the oldest matched contact.

### Case 4: Two separate clusters get linked
When an incoming request matches contacts from two different clusters (e.g., same phone as one, same email as another), the newer primary is demoted to secondary and all its children are re-linked to the older primary.

---

## Example Scenarios

### Scenario 1 — New customer

**Request:**
```json
{ "email": "doc@hillvalley.edu", "phoneNumber": "555000" }
```

**Response:**
```json
{
  "contact": {
    "primaryContactId": 1,
    "emails": ["doc@hillvalley.edu"],
    "phoneNumbers": ["555000"],
    "secondaryContactIds": []
  }
}
```

---

### Scenario 2 — Same phone, new email

**Request:**
```json
{ "email": "emmett@hillvalley.edu", "phoneNumber": "555000" }
```

**Response:**
```json
{
  "contact": {
    "primaryContactId": 1,
    "emails": ["doc@hillvalley.edu", "emmett@hillvalley.edu"],
    "phoneNumbers": ["555000"],
    "secondaryContactIds": [2]
  }
}
```

---

### Scenario 3 — Two clusters merge

If contact cluster A has `george@hillvalley.edu` and cluster B has phone `717171`, and the request comes in with both, cluster B's primary is demoted and linked to cluster A's primary (the oldest).
