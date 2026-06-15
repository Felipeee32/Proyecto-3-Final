import { HttpError } from "../utils/httpError.js";

export const EXTRA_PRICES = {
  breakfast: 12000,
  parking: 8000,
  spa: 18000,
  late_checkout: 15000
};

export function toDateOnly(value) {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) {
    throw new HttpError(422, "Fecha invalida", "VALIDATION_DATE");
  }
  return date;
}

export function diffNights(checkIn, checkOut) {
  const start = toDateOnly(checkIn);
  const end = toDateOnly(checkOut);
  const diff = end.getTime() - start.getTime();
  return Math.round(diff / 86400000);
}

export function validateDateRange(checkIn, checkOut) {
  const nights = diffNights(checkIn, checkOut);
  if (nights < 1) {
    throw new HttpError(422, "La fecha de salida debe ser posterior a la fecha de entrada", "INVALID_DATE_RANGE");
  }
  return nights;
}

export function dateRangesOverlap(aStart, aEnd, bStart, bEnd) {
  return toDateOnly(aStart) < toDateOnly(bEnd) && toDateOnly(aEnd) > toDateOnly(bStart);
}

export function isHighSeason(checkIn) {
  const month = toDateOnly(checkIn).getUTCMonth() + 1;
  return [1, 2, 7, 12].includes(month);
}

export function normalizeExtras(extras = []) {
  if (!Array.isArray(extras)) {
    return [];
  }

  return [...new Set(extras)].filter((extra) => Object.hasOwn(EXTRA_PRICES, extra));
}

export function calculateTotal({ basePrice, checkIn, checkOut, extras = [] }) {
  const nights = validateDateRange(checkIn, checkOut);
  const cleanExtras = normalizeExtras(extras);
  const seasonMultiplier = isHighSeason(checkIn) ? 1.2 : 1;
  const roomTotal = Math.round(Number(basePrice) * nights * seasonMultiplier);
  const extrasTotal = cleanExtras.reduce((sum, extra) => sum + EXTRA_PRICES[extra] * nights, 0);

  return {
    nights,
    season: isHighSeason(checkIn) ? "alta" : "normal",
    extras: cleanExtras,
    totalPrice: roomTotal + extrasTotal
  };
}
