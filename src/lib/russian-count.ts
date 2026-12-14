export type RussianForms = readonly [one: string, few: string, many: string];

export function russianCount(count: number, forms: RussianForms) {
  const absolute = Math.abs(Math.trunc(count));
  const lastTwo = absolute % 100;
  const lastOne = absolute % 10;
  const word = lastTwo >= 11 && lastTwo <= 14
    ? forms[2]
    : lastOne === 1
      ? forms[0]
      : lastOne >= 2 && lastOne <= 4
        ? forms[1]
        : forms[2];
  return `${count} ${word}`;
}
