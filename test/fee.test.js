const test = require("node:test");
const assert = require("node:assert/strict");
const { calculateFee } = require("../src/fee");

test("calculates the minimum and percentage fees", () => {
  const cases = [
    [10, "2.00"],
    [50, "2.00"],
    [66.67, "2.00"],
    [100, "3.00"],
    [1000, "30.00"]
  ];

  for (const [amount, expected] of cases) {
    assert.equal(calculateFee(amount), expected);
  }
});
