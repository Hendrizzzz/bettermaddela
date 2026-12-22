/** Whole numbers that keep the proportions and always add up to `total`. */
export function outOf(values: number[], total = 100) {
  const sum = values.reduce((all, value) => all + value, 0);
  const exact = values.map((value) => (value / sum) * total);
  const whole = exact.map(Math.floor);
  const left = total - whole.reduce((all, value) => all + value, 0);
  exact
    .map((value, index) => ({ index, rest: value - whole[index] }))
    .sort((a, b) => b.rest - a.rest)
    .slice(0, left)
    .forEach(({ index }) => { whole[index] += 1; });
  return whole;
}
