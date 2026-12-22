import { describe, expect, test } from "bun:test";
import { Draw } from "../src/core/draw.ts";
import { compile, search } from "../src/core/filter.ts";
import { WINNERS } from "./fixture.ts";

const draw = new Draw(WINNERS);
const matches = (pattern: string, number: string) => compile(pattern)!.test(number);

describe("compile", () => {
  test.each([
    ["234", "12345", true],
    ["^12", "12345", true],
    ["^23", "12345", false],
    ["45$", "12345", true],
    ["12??5", "12345", true],
    ["1*5", "12345", true],
    ["2*5", "12345", false],
    ["^1*4$", "12345", false],
  ])("%s sobre %s: %p", (pattern, number, expected) => expect(matches(pattern, number)).toBe(expected));

  test.each(["abc", "1^2", "", "12.45", "(1)"])("rechaza %p", (pattern) => expect(compile(pattern)).toBeNull());
});

describe("search", () => {
  test("un número exacto siempre incluye los derivados", () => {
    expect(search(draw, { pattern: "12346" })).toHaveLength(1);
    expect(search(draw, { pattern: "00001" })).toHaveLength(0);
  });

  test("filtra por categoría e importe", () => {
    expect(search(draw, { categories: ["cuarto"] }).map(({ number }) => number)).toEqual(["25508", "78477"]);
    expect(search(draw, { min: 50_000 }).map(({ number }) => number)).toEqual(["12345", "70048", "90693"]);
  });

  test("los derivados son opcionales", () => {
    expect(search(draw, { pattern: "^123" }).length).toBeLessThan(search(draw, { pattern: "^123", derived: true }).length);
  });
});
