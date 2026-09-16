/** Strips anything that isn't a letter or space, and capitalizes the first
 *  letter of each word — applied as users type into name fields (first/last
 *  name, parent/guardian name) on both the website and the mobile app. */
export function sanitizeName(text: string): string {
  return text
    .replace(/[^a-zA-Z\s]/g, '')
    .replace(/\s+/g, ' ')
    .replace(/\b[a-z]/g, (c) => c.toUpperCase());
}
