import type { Draw, Entry } from "./draw.ts";
import { type Category, DIGITS } from "./prizes.ts";

export interface Filter {
  readonly pattern?: string;
  readonly categories?: readonly Category[];
  readonly min?: number;
  readonly derived?: boolean;
}

const PATTERN = /^\^?[\d?*]+\$?$/;
const EXACT = new RegExp(`^\\d{${DIGITS}}$`);

export const isExact = (pattern: string) => EXACT.test(pattern);

// null si el patrón no es válido; un comodín * ancla el patrón al número entero
export const compile = (pattern: string): RegExp | null => {
  if (!PATTERN.test(pattern)) return null;
  const body = pattern.replaceAll("?", "\\d").replaceAll("*", "\\d*");
  return new RegExp(pattern.includes("*") ? `^${body.replace(/^\^|\$$/g, "")}$` : body);
};

export const search = (draw: Draw, { pattern = "", categories = [], min = 0, derived = false }: Filter): Entry[] => {
  const regex = pattern ? compile(pattern) : null;
  const candidates = isExact(pattern) ? [draw.entry(Number(pattern))] : draw.entries(derived);
  return candidates.filter(
    ({ number, prizes, total }) =>
      total > 0 &&
      total >= min &&
      (!regex || regex.test(number)) &&
      (!categories.length || prizes.some(({ kind }) => categories.some((category) => category === kind))),
  );
};
