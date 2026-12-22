import { CATEGORIES, type Category, DERIVED, DIGITS, DRAWN, PEDREA_COUNT, TOP_CATEGORIES, TOP_COUNT, TOTAL_NUMBERS } from "./prizes.ts";

export type PrizeKind = Category | "aproximacion" | "centena" | "terminacion" | "reintegro";

export interface Prize {
  readonly kind: PrizeKind;
  readonly from?: Category;
  readonly amount: number;
}

export interface Entry {
  readonly number: string;
  readonly prizes: readonly Prize[];
  readonly total: number;
}

export type Winners = Readonly<Record<Category, readonly number[]>>;

const HUNDRED = 100;
const TEN = 10;

export const format = (number: number) => String(number).padStart(DIGITS, "0");

const sameHundred = (a: number, b: number) => Math.floor(a / HUNDRED) === Math.floor(b / HUNDRED);

// el bombo es circular: el anterior al 00000 es el 99999
const areNeighbours = (a: number, b: number) => [1, TOTAL_NUMBERS - 1].includes(Math.abs(a - b));

const derivedPrizes = (number: number, winner: number, from: Category): Prize[] => {
  const rule = DERIVED[from];
  if (!rule || number === winner) return [];
  const candidates: [PrizeKind, number | undefined, boolean][] = [
    ["aproximacion", rule.neighbour, areNeighbours(number, winner)],
    ["centena", rule.hundred, sameHundred(number, winner)],
    ["terminacion", rule.ending, number % HUNDRED === winner % HUNDRED],
    ["reintegro", rule.refund, number % TEN === winner % TEN],
  ];
  return candidates.flatMap(([kind, amount, matches]) => (amount && matches ? [{ kind, from, amount }] : []));
};

export class Draw {
  readonly #drawn: ReadonlyMap<number, Category>;
  #all: readonly Entry[] | undefined;

  constructor(
    readonly winners: Winners,
    readonly updatedAt: string | null = null,
  ) {
    this.#drawn = new Map(CATEGORIES.flatMap((category) => winners[category].map((number) => [number, category] as const)));
  }

  get topCount(): number {
    return TOP_CATEGORIES.reduce((total, category) => total + this.winners[category].length, 0);
  }

  get pedreaCount(): number {
    return this.winners.pedrea.length;
  }

  get isEmpty(): boolean {
    return this.#drawn.size === 0;
  }

  get isComplete(): boolean {
    return this.topCount === TOP_COUNT && this.pedreaCount === PEDREA_COUNT;
  }

  entry(number: number): Entry {
    const category = this.#drawn.get(number);
    const prizes: Prize[] = [
      ...(category ? [{ kind: category, amount: DRAWN[category].amount }] : []),
      ...TOP_CATEGORIES.flatMap((from) => this.winners[from].flatMap((winner) => derivedPrizes(number, winner, from))),
    ];
    return { number: format(number), prizes, total: prizes.reduce((sum, { amount }) => sum + amount, 0) };
  }

  // sin derivados solo recorre los números que han salido del bombo
  entries(withDerived: boolean): readonly Entry[] {
    if (!withDerived) return this.#winning([...this.#drawn.keys()].sort((a, b) => a - b));
    this.#all ??= this.#winning(Array.from({ length: TOTAL_NUMBERS }, (_, number) => number));
    return this.#all;
  }

  #winning(numbers: readonly number[]): Entry[] {
    return numbers.map((number) => this.entry(number)).filter(({ total }) => total > 0);
  }
}
