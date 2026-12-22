import { describe, expect, test } from "bun:test";
import { Draw } from "../src/core/draw.ts";
import { WINNERS } from "./fixture.ts";

const PRIZES_PER_SERIES = 15_304;
const EUROS_PER_SERIES = 14_000_000;
const TICKETS = 10;
const draw = new Draw(WINNERS);

describe("Draw", () => {
  test("reparte lo que marca el programa oficial", () => {
    const entries = draw.entries(true);
    expect(entries.reduce((sum, { prizes }) => sum + prizes.length, 0)).toBe(PRIZES_PER_SERIES);
    expect(entries.reduce((sum, { total }) => sum + total, 0) * TICKETS).toBe(EUROS_PER_SERIES);
    expect(draw.isComplete).toBe(true);
  });

  test("acumula los premios derivados", () => {
    expect(draw.entry(12345).total).toBe(400_000);
    expect(draw.entry(12346).prizes.map(({ kind }) => kind)).toEqual(["aproximacion", "centena"]);
    expect(draw.entry(99945).total).toBe(120);
    expect(draw.entry(99995).total).toBe(20);
  });

  test("las aproximaciones dan la vuelta en los extremos", () => {
    const empty = { gordo: [], segundo: [], tercero: [], cuarto: [], quinto: [], pedrea: [] };
    const neighbours = (gordo: number) =>
      new Draw({ ...empty, gordo: [gordo] })
        .entries(true)
        .filter(({ prizes }) => prizes.some(({ kind }) => kind === "aproximacion"))
        .map(({ number }) => number);
    expect(neighbours(0)).toEqual(["00001", "99999"]);
    expect(neighbours(99_999)).toEqual(["00000", "99998"]);
  });
});
