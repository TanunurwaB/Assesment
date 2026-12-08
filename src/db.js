const { Pool } = require("pg");

function createPool() {
  return new Pool({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 5432),
    database: process.env.DB_NAME || "wiremit",
    user: process.env.DB_USER || "wiremit",
    password: process.env.DB_PASSWORD || "wiremit"
  });
}

function createRepository(pool) {
  return {
    async health() {
      await pool.query("SELECT 1");
    },
    async getCustomer(id) {
      const result = await pool.query("SELECT id, name FROM customers WHERE id = $1", [id]);
      return result.rows[0] || null;
    },
    async getRecipient(id, customerId) {
      const result = await pool.query(
        "SELECT id, name FROM recipients WHERE id = $1 AND customer_id = $2",
        [id, customerId]
      );
      return result.rows[0] || null;
    },
    async createTransfer(customerId, recipientId, amount, fee, total) {
      const result = await pool.query(
        `INSERT INTO transfers
         (customer_id, recipient_id, amount, fee, total, status)
         VALUES ($1, $2, $3, $4, $5, 'PENDING')
         RETURNING id, customer_id AS "customerId", recipient_id AS "recipientId",
                   amount, fee, total, status, created_at AS "createdAt"`,
        [customerId, recipientId, amount, fee, total]
      );
      return result.rows[0];
    },
    async getTransfer(id) {
      const result = await pool.query(
        `SELECT id, customer_id AS "customerId", recipient_id AS "recipientId",
                amount, fee, total, status, created_at AS "createdAt"
         FROM transfers WHERE id = $1`,
        [id]
      );
      return result.rows[0] || null;
    },
    async cancelTransfer(id) {
      const result = await pool.query(
        `UPDATE transfers SET status = 'CANCELLED'
         WHERE id = $1 AND status = 'PENDING'
         RETURNING id, customer_id AS "customerId", recipient_id AS "recipientId",
                   amount, fee, total, status, created_at AS "createdAt"`,
        [id]
      );
      return result.rows[0] || null;
    },
    async getCustomerTransfers(customerId, status) {
      const params = [customerId];
      let statusClause = "";
      if (status) {
        params.push(status);
        statusClause = " AND status = $2";
      }
      const result = await pool.query(
        `SELECT id, customer_id AS "customerId", recipient_id AS "recipientId",
                amount, fee, total, status, created_at AS "createdAt"
         FROM transfers
         WHERE customer_id = $1${statusClause}
         ORDER BY created_at DESC, id DESC`,
        params
      );
      return result.rows;
    }
  };
}

module.exports = { createPool, createRepository };
