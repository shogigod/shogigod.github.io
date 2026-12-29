// Permalink query encoding.

/**
 * Query-string value encoding for permalinks: spaces become "+"
 * (application/x-www-form-urlencoded), never "%20". A literal "+"
 * in the value (promotion) percent-encodes to "%2B", so the two
 * never collide.
 */
export function encodeQueryValue(value: string): string {
  return encodeURIComponent(value).replaceAll("%20", "+");
}
