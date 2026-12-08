const express = require("express");
const { calculateFee } = require("./fee");

function isPositiveInteger(value) {
  return Number.isInteger(Number(value)) && Number(value) > 0;
}

function money(value) {
  return Number(value).toFixed(2);
}

function normalizeTransfer(row) {
  if (!row) return row;
  return {
    ...row,
    amount: money(row.amount),
    fee: money(row.fee),
    total: money(row.total)
  };
}

function createApp(repository) {
  const app = express();
  app.use(express.json());

  app.get("/health", async (_req, res) => {
    try {
      await repository.health();
      res.json({ status: "ok" });
    } catch (_error) {
      res.status(503).json({ status: "error", message: "Database unavailable" });
    }
  });

  app.post("/transfers", async (req, res) => {
    const { customerId, recipientId, amount } = req.body || {};
    if (!isPositiveInteger(customerId)) {
      return res.status(400).json({ message: "customerId must be a positive integer" });
    }
    if (!isPositiveInteger(recipientId)) {
      return res.status(400).json({ message: "recipientId must be a positive integer" });
    }

    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount < 10 || numericAmount > 1000) {
      return res.status(400).json({ message: "Amount must be between USD 10 and USD 1000" });
    }

    try {
      const customer = await repository.getCustomer(Number(customerId));
      if (!customer) {
        return res.status(400).json({ message: "Customer does not exist" });
      }
      const recipient = await repository.getRecipient(Number(recipientId), Number(customerId));
      if (!recipient) {
        return res.status(400).json({ message: "Recipient does not belong to this customer" });
      }

      const fee = calculateFee(numericAmount);
      const total = (numericAmount + Number(fee)).toFixed(2);
      const transfer = await repository.createTransfer(
        Number(customerId),
        Number(recipientId),
        numericAmount.toFixed(2),
        fee,
        total
      );
      res.status(201).json(normalizeTransfer(transfer));
    } catch (error) {
      res.status(500).json({ message: "Could not create transfer" });
    }
  });

  app.get("/transfers/:id", async (req, res) => {
    if (!isPositiveInteger(req.params.id)) {
      return res.status(404).json({ message: "Transfer not found" });
    }
    const transfer = await repository.getTransfer(Number(req.params.id));
    if (!transfer) return res.status(404).json({ message: "Transfer not found" });
    res.json(normalizeTransfer(transfer));
  });

  app.patch("/transfers/:id/cancel", async (req, res) => {
    if (!isPositiveInteger(req.params.id)) {
      return res.status(404).json({ message: "Transfer not found" });
    }
    const transfer = await repository.getTransfer(Number(req.params.id));
    if (!transfer) return res.status(404).json({ message: "Transfer not found" });
    if (transfer.status !== "PENDING") {
      return res.status(409).json({ message: "Transfer is not PENDING" });
    }
    const cancelled = await repository.cancelTransfer(Number(req.params.id));
    res.json(normalizeTransfer(cancelled));
  });

  app.get("/customers/:id/transfers", async (req, res) => {
    if (!isPositiveInteger(req.params.id)) {
      return res.status(404).json({ message: "Customer not found" });
    }
    const status = req.query.status;
    const allowed = ["PENDING", "PAID", "FAILED", "CANCELLED"];
    if (status !== undefined && !allowed.includes(status)) {
      return res.status(400).json({ message: "Invalid status filter" });
    }
    const customer = await repository.getCustomer(Number(req.params.id));
    if (!customer) return res.status(404).json({ message: "Customer not found" });
    const transfers = await repository.getCustomerTransfers(Number(req.params.id), status);
    res.json(transfers.map(normalizeTransfer));
  });

  return app;
}

module.exports = { createApp };
