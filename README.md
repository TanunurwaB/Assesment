# Wiremit Transfers Service

A small REST API and PostgreSQL database for creating and viewing customer transfers.

## Focus

I focused on a simple, clear backend: validated API endpoints, PostgreSQL constraints, exact two-decimal fee calculations, Docker startup, and automated tests.

## Start with Docker

```powershell
docker compose up --build
```

Copy `.env.example` to `.env` first if you want to override the example values. The API starts at `http://localhost:3000`, and Docker loads `schema.sql` on a first-time database volume.

## Run tests

```powershell
npm ci
npm test
```

## Example requests

```powershell
Invoke-RestMethod http://localhost:3000/health
Invoke-RestMethod -Method Post -Uri http://localhost:3000/transfers -ContentType 'application/json' -Body '{"customerId":1,"recipientId":1,"amount":100}'
Invoke-RestMethod -Method Patch -Uri http://localhost:3000/transfers/1/cancel
Invoke-RestMethod http://localhost:3000/customers/1/transfers
```

The SQL queries are in `queries.sql`.

## Assumptions

- Fees are rounded to two decimal places using integer cents.
- The Docker database volume is recreated if a completely fresh schema is needed.
- Docker is the recommended run method; PostgreSQL may also be used directly if environment variables are set.

## What I would improve next

Add database-backed integration tests, request logging and tracing, authentication, migrations, idempotency for transfer creation, and pagination for transfer lists.
