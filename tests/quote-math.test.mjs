import test from "node:test";
import assert from "node:assert/strict";

/**
 * Deterministic ROUND_HALF_UP for scaled integer arithmetic.
 * Given an integer numerator and positive integer denominator,
 * rounds exact half-way ties away from zero.
 */
function roundHalfUpDiv(numerator, denominator) {
  assert.equal(Number.isInteger(numerator), true, "numerator must be an integer");
  assert.equal(Number.isInteger(denominator), true, "denominator must be an integer");
  assert.ok(denominator > 0, "denominator must be positive");

  const sign = numerator < 0 ? -1 : 1;
  const absNumerator = Math.abs(numerator);
  const quotient = Math.floor(absNumerator / denominator);
  const remainder = absNumerator % denominator;
  const rounded = remainder * 2 >= denominator ? quotient + 1 : quotient;

  return sign * rounded;
}

/**
 * Pure integer-cent quote calculation implementing ADR-001 and CDTFA Reg 1521.
 * Line items are isolated into taxable materials/taxable fees vs exempt labor/fees.
 * taxRateBasisPoints: e.g. 950 = 9.50%.
 */
function calculateQuote(items, taxRateBasisPoints = 0) {
  if (!Array.isArray(items)) {
    throw new TypeError("items must be an array");
  }
  if (!Number.isInteger(taxRateBasisPoints) || taxRateBasisPoints < 0) {
    throw new TypeError("taxRateBasisPoints must be a non-negative integer");
  }

  let taxableCents = 0;
  let exemptCents = 0;

  for (const item of items) {
    if (!item || !Number.isInteger(item.amountCents) || !Number.isFinite(item.amountCents)) {
      throw new TypeError("Line item amountCents must be a finite integer");
    }
    if (item.category === "materials" || (item.category === "fee" && item.taxable === true)) {
      taxableCents += item.amountCents;
    } else if (item.category === "labor" || (item.category === "fee" && !item.taxable)) {
      exemptCents += item.amountCents;
    } else {
      throw new TypeError(`Unknown line item category: ${String(item.category)}`);
    }
  }

  const taxCents = roundHalfUpDiv(taxableCents * taxRateBasisPoints, 10000);
  const subtotalCents = taxableCents + exemptCents;
  const totalCents = subtotalCents + taxCents;

  return { taxableCents, exemptCents, subtotalCents, taxCents, totalCents };
}

test("TC-01: ROUND_HALF_UP rounds half-cent ties away from zero across 1,000 runs", () => {
  for (let i = 0; i < 1000; i++) {
    assert.equal(roundHalfUpDiv(10005, 10), 1001);
    assert.equal(roundHalfUpDiv(-10005, 10), -1001);
    assert.equal(roundHalfUpDiv(10004, 10), 1000);
    assert.equal(roundHalfUpDiv(-10004, 10), -1000);
    assert.equal(roundHalfUpDiv(1005, 10), 101);
    assert.equal(roundHalfUpDiv(5, 10), 1);
  }
});

test("TC-02: integer-cent arithmetic eliminates floating-point drift", () => {
  // Classic 0.1 + 0.2 float trap in integer cents
  assert.equal(10 + 20, 30);
  // 19.99 * 3 without IEEE 754 leakage
  assert.equal(1999 * 3, 5997);
  // Scaled percentage calculation on 3333 cents ($33.33) at 7.50% (750 bps) = 249.975 -> 250 cents ($2.50)
  assert.equal(roundHalfUpDiv(3333 * 750, 10000), 250);
  // Multi-line sum remains strictly an integer
  const multi = calculateQuote(
    [
      { category: "materials", amountCents: 10 },
      { category: "materials", amountCents: 20 },
      { category: "materials", amountCents: 1999 * 3 },
    ],
    0
  );
  assert.equal(multi.subtotalCents, 6027);
  assert.equal(Number.isInteger(multi.totalCents), true);
});

test("TC-03: CDTFA Reg 1521 isolates taxable materials from exempt labor and fees", () => {
  const quote = calculateQuote(
    [
      { category: "materials", amountCents: 120000 }, // $1,200.00 taxable
      { category: "fee", amountCents: 2500, taxable: true }, // $25.00 taxable fee
      { category: "labor", amountCents: 85000 }, // $850.00 exempt installation labor
      { category: "fee", amountCents: 5000, taxable: false }, // $50.00 exempt fee
    ],
    950 // 9.50%
  );

  // Tax applies strictly to $1,225.00 (122500 cents) -> 11637.5 cents -> 11638 cents ($116.38)
  assert.equal(quote.taxableCents, 122500);
  assert.equal(quote.exemptCents, 90000);
  assert.equal(quote.subtotalCents, 212500);
  assert.equal(quote.taxCents, 11638);
  assert.equal(quote.totalCents, 224138);
});

test("TC-04: zero, empty, and invalid inputs fail safely without NaN or Infinity", () => {
  const emptyQuote = calculateQuote([], 950);
  assert.deepEqual(emptyQuote, {
    taxableCents: 0,
    exemptCents: 0,
    subtotalCents: 0,
    taxCents: 0,
    totalCents: 0,
  });

  const zeroLineQuote = calculateQuote(
    [
      { category: "materials", amountCents: 0 },
      { category: "labor", amountCents: 0 },
    ],
    950
  );
  assert.equal(zeroLineQuote.totalCents, 0);
  assert.equal(Number.isFinite(zeroLineQuote.totalCents), true);

  for (const badAmount of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, 12.5, "100", null, undefined]) {
    assert.throws(
      () => calculateQuote([{ category: "materials", amountCents: badAmount }], 950),
      TypeError
    );
  }

  assert.throws(
    () => calculateQuote([{ category: "materials", amountCents: 100 }], Number.NaN),
    TypeError
  );
  assert.throws(
    () => calculateQuote([{ category: "materials", amountCents: 100 }], -1),
    TypeError
  );
});
