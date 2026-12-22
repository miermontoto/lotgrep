// importes en euros por décimo, programa oficial 2026
export const DRAWN = {
  gordo: { amount: 400_000, count: 1 },
  segundo: { amount: 125_000, count: 1 },
  tercero: { amount: 50_000, count: 1 },
  cuarto: { amount: 20_000, count: 2 },
  quinto: { amount: 6_000, count: 8 },
  pedrea: { amount: 100, count: 1_794 },
} as const;

export type Category = keyof typeof DRAWN;
export const CATEGORIES = Object.keys(DRAWN) as Category[];
export const TOP_CATEGORIES = CATEGORIES.filter((category) => category !== "pedrea");

interface DerivedRule {
  readonly neighbour?: number;
  readonly hundred?: number;
  readonly ending?: number;
  readonly refund?: number;
}

export const DERIVED: Partial<Record<Category, DerivedRule>> = {
  gordo: { neighbour: 2_000, hundred: 100, ending: 100, refund: 20 },
  segundo: { neighbour: 1_250, hundred: 100, ending: 100 },
  tercero: { neighbour: 960, hundred: 100, ending: 100 },
  cuarto: { hundred: 100 },
};

export const DIGITS = 5;
export const TOTAL_NUMBERS = 10 ** DIGITS;

const sumCounts = (categories: readonly Category[]) =>
  categories.reduce((total, category) => total + DRAWN[category].count, 0);

export const TOP_COUNT = sumCounts(TOP_CATEGORIES);
export const PEDREA_COUNT = DRAWN.pedrea.count;
