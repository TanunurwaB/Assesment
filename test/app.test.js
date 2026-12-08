const test = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const { createApp } = require("../src/app");

function createRepository(overrides = {}) {
  return {
    async health() {},
    async getCustomer(id) { return id === 1 ? { id: 1, name: "Tadiwa" } : null; },
    async getRecipient(id, customerId) { return id === 1 && customerId === 1 ? { id: 1, name: "Rudo" } : null; },
    async createTransfer(customerId, recipientId, amount, fee, total) {
      return { id: 1, customerId, recipientId, amount, fee, total, status: "PENDING", createdAt: "2026-12-08T10:00:00Z" };
    },
    async getTransfer(id) { return id === 1 ? { id: 1, customerId: 1, recipientId: 1, amount: "100.00", fee: "3.00", total: "103.00", status: "PENDING", createdAt: "2026-12-08T10:00:00Z" } : null; },
    async cancelTransfer(id) { return id === 1 ? { id: 1, customerId: 1, recipientId: 1, amount: "100.00", fee: "3.00", total: "103.00", status: "CANCELLED", createdAt: "2026-12-08T10:00:00Z" } : null; },
    async getCustomerTransfers() { return []; },
    ...overrides
  };
}

test("POST /transfers creates a pending transfer", async () => {
  const app = createApp(createRepository());
  const response = await request(app)
    .post("/transfers")
    .send({ customerId: 1, recipientId: 1, amount: 100 });

  assert.equal(response.status, 201);
  assert.equal(response.body.status, "PENDING");
  assert.equal(response.body.fee, "3.00");
  assert.equal(response.body.total, "103.00");
});

test("POST /transfers rejects an amount outside the allowed range", async () => {
  const app = createApp(createRepository());
  const response = await request(app)
    .post("/transfers")
    .send({ customerId: 1, recipientId: 1, amount: 1001 });

  assert.equal(response.status, 400);
  assert.match(response.body.message, /between USD 10 and USD 1000/);
});

test("GET /transfers/:id returns 404 for an unknown transfer", async () => {
  const app = createApp(createRepository());
  const response = await request(app).get("/transfers/99");
  assert.equal(response.status, 404);
});
