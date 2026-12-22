const TITLES = new Set(["mr", "mrs", "ms", "miss", "mx", "dr", "prof", "eng", "rev", "hon", "sir", "dame"]);

/**
 * Capitalises a word only when it was typed entirely in lowercase, so
 * "amina" becomes "Amina", "mary-jane" "Mary-Jane" and "o'brien" "O'Brien",
 * while a word with any capital the visitor typed ("McKenzie", "DeShawn",
 * "AMINA") is left exactly as is.
 * Only the greeting uses this; internal emails show the name as typed.
 */
function capitaliseIfAllLowercase(word: string): string {
  if (word !== word.toLocaleLowerCase() || word === word.toLocaleUpperCase()) return word;
  return word.replace(/(^|[-'’])(\p{L})/gu, (_, separator: string, letter: string) => separator + letter.toLocaleUpperCase());
}

/**
 * The name to greet a visitor by: their first name, or "Dr Otieno" style when
 * they began with a title. Falls back to an empty string, for a neutral
 * greeting, when nothing usable is left.
 */
export function greetingName(fullName: string): string {
  const words = fullName.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";

  const first = words[0];
  if (words.length > 1 && TITLES.has(first.replace(/\.$/, "").toLocaleLowerCase())) {
    return `${capitaliseIfAllLowercase(first)} ${capitaliseIfAllLowercase(words[words.length - 1])}`;
  }
  return capitaliseIfAllLowercase(first);
}

/** "Hello Amina," or "Hello," when there's no usable name. */
export function greetingLine(fullName: string): string {
  const name = greetingName(fullName);
  return name ? `Hello ${name},` : "Hello,";
}
