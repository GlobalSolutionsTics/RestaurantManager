export function canEditReviewPrice(dish?: { isUniquePrice?: boolean }) {
  return dish?.isUniquePrice === false;
}

export function isValidReviewPrice(price: number) {
  return Number.isFinite(price) && price >= 0;
}
