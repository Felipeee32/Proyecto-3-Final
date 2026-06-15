import test from "node:test";
import assert from "node:assert/strict";
import { calculateTotal, dateRangesOverlap, validateDateRange } from "../src/services/reservationRules.js";

test("fecha de salida debe ser posterior a entrada", () => {
  assert.equal(validateDateRange("2026-07-01", "2026-07-03"), 2);
  assert.throws(() => validateDateRange("2026-07-03", "2026-07-03"), /salida debe ser posterior/);
});

test("detecta solapamiento de rangos", () => {
  assert.equal(dateRangesOverlap("2026-07-01", "2026-07-05", "2026-07-04", "2026-07-07"), true);
  assert.equal(dateRangesOverlap("2026-07-01", "2026-07-05", "2026-07-05", "2026-07-07"), false);
});

test("calcula temporada alta y extras por noche", () => {
  const result = calculateTotal({
    basePrice: 100000,
    checkIn: "2026-07-01",
    checkOut: "2026-07-03",
    extras: ["breakfast", "parking"]
  });

  assert.equal(result.nights, 2);
  assert.equal(result.season, "alta");
  assert.equal(result.totalPrice, 280000);
});
