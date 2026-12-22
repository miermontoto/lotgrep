import type { Winners } from "../src/core/draw.ts";
import { PEDREA_COUNT } from "../src/core/prizes.ts";

const TOP = {
  gordo: [12345],
  segundo: [70048],
  tercero: [90693],
  cuarto: [25508, 78477],
  quinto: [23112, 25412, 18669, 41716, 60649, 61366, 77715, 94273],
};
const drawn = new Set(Object.values(TOP).flat());

// sorteo ficticio completo
export const WINNERS: Winners = {
  ...TOP,
  pedrea: Array.from({ length: 100_000 }, (_, index) => (index * 37) % 100_000)
    .filter((number) => !drawn.has(number))
    .slice(0, PEDREA_COUNT),
};
