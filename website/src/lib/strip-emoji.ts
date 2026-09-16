/** Removes emoji (including multi-codepoint sequences: ZWJ-joined, flag pairs,
 *  keycaps, variation-selector glyphs) from user-typed text — applied to
 *  email, password, and school-name fields as users type. Plain punctuation,
 *  digits, and non-Latin scripts are left alone; only emoji are stripped. */
const EMOJI_PATTERN =
  /\p{Extended_Pictographic}(?:‍\p{Extended_Pictographic})*|[\u{1F1E6}-\u{1F1FF}]{2}|[0-9#*]️?⃣|️/gu;

export function stripEmojis(text: string): string {
  return text.replace(EMOJI_PATTERN, '');
}
