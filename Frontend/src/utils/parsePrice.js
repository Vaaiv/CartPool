// Turns typed dollars into whole cents, like "2.50" -> 250.
// Empty means 0. Returns null if the text is not a valid price.
export function parsePrice(text) {
  const price = text.trim()

  if (price === '') {
    return 0
  }

  // Up to 4 digits, then maybe a dot and 1 or 2 more digits.
  if (!/^\d{1,4}(\.\d{1,2})?$/.test(price)) {
    return null
  }

  // Math.round fixes tiny decimal errors, like 1.15 * 100 = 114.99999999999999.
  return Math.round(Number(price) * 100)
}
