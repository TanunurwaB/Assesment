function calculateFee(amount) {
  const cents = Math.round(Number(amount) * 100);
  if (!Number.isFinite(cents)) {
    throw new TypeError("Amount must be a valid number");
  }
  const feeCents = Math.max(Math.round((cents * 3) / 100), 200);
  return (feeCents / 100).toFixed(2);
}

module.exports = { calculateFee };
