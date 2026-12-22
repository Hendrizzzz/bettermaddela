/** Record text can carry spaced em dashes; the interface sets them as commas. */
export function plainDashes(value: string) {
  return value.replace(/ — /g, ", ");
}
