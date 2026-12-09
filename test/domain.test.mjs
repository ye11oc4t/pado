import test from "node:test";
import assert from "node:assert/strict";
import { calculateSettlement, previewVote } from "../src/domain.mjs";

test("settlement preview applies the delay tiers", () => {
  assert.equal(calculateSettlement({ delayDays: 2, amountUsdc: 100 }).payoutRate, 0);
  assert.equal(calculateSettlement({ delayDays: 9, amountUsdc: 100 }).payoutUsdc, 35);
  assert.equal(calculateSettlement({ delayDays: 14, amountUsdc: 100 }).payoutUsdc, 100);
});

test("settlement preview rejects invalid input", () => {
  assert.throws(() => calculateSettlement({ delayDays: -1 }), RangeError);
  assert.throws(() => calculateSettlement({ delayDays: 3, amountUsdc: 0 }), RangeError);
});

test("vote preview preserves weighted totals", () => {
  const result = previewVote({ yes: 74, no: 26, choice: "yes", weight: 2 });
  assert.equal(result.yes, 76);
  assert.equal(result.no, 26);
  assert.equal(result.yesPercent + result.noPercent, 100);
});
