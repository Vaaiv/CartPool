// True for text like "12". Up to 9 digits, so it always fits in the database column.
export function isGroupId(text) {
  return typeof text === 'string' && /^\d{1,9}$/.test(text)
}
