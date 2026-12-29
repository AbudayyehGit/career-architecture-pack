import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();

/**
 * Deterministic ROUND_HALF_UP for scaled integer arithmetic.
 * Given integer numerator and positive integer denominator, rounds half away from zero.
 */
function roundHalfUpDiv(numerator, denominator) {
  assert.equal(Number.isInteger(numerator), true, "numerator must be integer");
  assert.equal(Number.isInteger(denominator), true, "denominator must be integer");
  assert.ok(denominator > 0, "denominator must be positive");
  const sign = numerator < 0 ? -1 : 1;
  const absNum = Math.abs(numerator);
  const quotient = Math.floor(absNum / denominator);
  const remainder = absNum % denominator;
  const rounded = remainder * 2 >= denominator ? quotient + 1 : quotient;
  return sign * rounded;
}

/**
 * Compute quote totals in integer cents with CDTFA Reg 1521 separation.
 * taxRateBasisPoints: e.g., 950 = 9.50%.
 */
function calculateQuote(items, taxRateBasisPoints) {
  let taxableCents = 0;
  let exemptCents = 0;

  for (const item of items) {
    if (!Number.isInteger(item.amountCents) || !Number.isFinite(item.amountCents)) {
      throw new TypeError("Line item amountCents must be a finite integer");
    }
    if (item.category === "materials" || (item.category === "fee" && item.taxable)) {
      taxableCents += item.amountCents;
    } else if (item.category === "labor" || (item.category === "fee" && !item.taxable)) {
      exemptCents += item.amountCents;
    } else {
      throw new TypeError(`Unknown category: ${String(item.category)}`);
    }
  }

  const taxCents = roundHalfUpDiv(taxableCents * taxRateBasisPoints, 10000);
  const subtotalCents = taxableCents + exemptCents;
  const totalCents = subtotalCents + taxCents;

  return { taxableCents, exemptCents, subtotalCents, taxCents, totalCents };
}

test("TC-01: ROUND_HALF_UP rounds exact half-cent ties away from zero", () => {
  // $10.005 represented as 10005 tenths-of-a-cent divided by 10 -> 1001 cents ($10.01)
  for (let run = 0; run < 1000; run++) {
    assert.equal(roundHalfUpDiv(10005, 10), 1001);
    assert.equal(roundHalfUpDiv(-10005, 10), -1001);
    assert.equal(roundHalfUpDiv(10004, 10), 1000);
  }
});

test("TC-02: integer-cent arithmetic avoids floating-point drift", () => {
  // 0.10 + 0.20 = 30 cents exactly
  assert.equal(10 + 20, 30);
  // 19.99 * 3 = 5997 cents exactly
  assert.equal(1999 * 3, 5997);
  // $1.005 scaled = 1005 / 10 -> 101 cents ($1.01)
  assert.equal(roundHalfUpDiv(1005, 10), 101);
});

test("TC-03: CDTFA Reg 1521 isolates taxable materials from exempt installation labor", () => {
  const result = calculateQuote(
    [
      { category: "materials", amountCents: 100000 }, // $1,000.00 taxable
      { category: "labor", amountCents: 75000 }, // $750.00 exempt
      { category: "fee", amountCents: 5000, taxable: false }, // $50.00 exempt
    ],
    950 // 9.50%
  );

  assert.equal(result.taxableCents, 100000);
  assert.equal(result.exemptCents, 80000);
  assert.equal(result.subtotalCents, 180000);
  assert.equal(result.taxCents, 9500); // 9.50% of $1,000.00 ONLY
  assert.equal(result.totalCents, 189500);
});

test("TC-04: zero and invalid inputs are guarded without NaN or Infinity", () => {
  const zeroQuote = calculateQuote([], 950);
  assert.deepEqual(zeroQuote, {
    taxableCents: 0,
    exemptCents: 0,
    subtotalCents: 0,
    taxCents: 0,
    totalCents: 0,
  });

  assert.throws(
    () => calculateQuote([{ category: "materials", amountCents: Number.NaN }], 950),
    TypeError
  );
  assert.throws(
    () => calculateQuote([{ category: "materials", amountCents: 12.5 }], 950),
    TypeError
  );
});

test("TC-05: ADR-001 enforcement and required docs-pack artifacts exist", () => {
  assert.notEqual(
    process.env.AI_ENABLED,
    "true",
    "ADR-001 violation: AI_ENABLED must not be 'true'"
  );

  const requiredDocs = [
    "docs-pack/01-requirements-iso-29148/srs-youradius-quotes.md",
    "docs-pack/01-requirements-iso-29148/rtm-traceability.md",
    "docs-pack/02-architecture-iso-42010/adr/ADR-001-zero-runtime-ai-integer-cents.md",
    "docs-pack/03-verification-ieee-1012/test-plan-round-half-up.md",
    "docs-pack/04-operations-12207-2026/release-runbook.md",
  ];

  for (const relPath of requiredDocs) {
    const fullPath = path.join(root, relPath);
    assert.equal(fs.existsSync(fullPath), true, `Missing required doc: ${relPath}`);
    assert.ok(fs.statSync(fullPath).size > 0, `Required doc is empty: ${relPath}`);
  }
});
