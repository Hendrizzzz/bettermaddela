const KEEP = new Set(["II", "III", "IV", "MA."]);

/** Sources print names in capitals or surname first. Show them the way people say them; the record stays as printed. */
export function plainName(value: string) {
  const [last, first] = value.split(/,\s*/);
  const name = first ? `${last.replace(/\s+(JR|SR)\.?$/i, "")} ` : value;
  const suffix = first && last.match(/\s+((?:JR|SR)\.?)$/i)?.[1];
  const ordered = first ? `${first} ${name.trim()}${suffix ? ` ${suffix}` : ""}` : value;
  if (ordered !== ordered.toUpperCase()) return ordered;
  return ordered.replace(/[\p{L}.']+/gu, (word) =>
    KEEP.has(word) && word !== "MA." ? word : word.charAt(0) + word.slice(1).toLowerCase());
}
