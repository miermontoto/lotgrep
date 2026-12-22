import { describe, expect, test } from "bun:test";
import { Draw } from "../src/core/draw.ts";
import { parseFeed } from "../src/sources/rtve.ts";
import { toDraw } from "../src/sources/selae.ts";
import { WINNERS } from "./fixture.ts";

const date = (name: string, value: string) => `var ${name}Actualizacion = "${value}"`;

describe("rtve", () => {
  test("antes del sorteo no hay resultados", () => {
    const empty = "0001-01-01T00:00:00";
    const draw = parseFeed(`var primeros = [null,\nnull];\n${date("primeros", empty)}`, `var pedrea = [null];\n${date("pedrea", empty)};`)!;
    expect(draw.isEmpty).toBe(true);
    expect(draw.updatedAt).toBeNull();
  });

  test("interpreta resultados parciales por posición", () => {
    const draw = parseFeed(
      `var primeros = [null,70048,null,null,"00508",null,null,23112];\n${date("primeros", "2026-12-22T10:00:00")}`,
      `var pedrea = [00042,119];\n${date("pedrea", "2026-12-22T10:05:00")};`,
    )!;
    expect(draw.winners).toEqual({ gordo: [], segundo: [70048], tercero: [], cuarto: [508], quinto: [23112], pedrea: [42, 119] });
    expect(draw.updatedAt).toBe("2026-12-22T10:05:00");
  });

  test("detecta un formato desconocido", () => expect(parseFeed("<html>", "<html>")).toBeNull());
});

describe("selae", () => {
  const winner = (number: number) => ({ decimo: String(number).padStart(6, "0") });
  const draws = [
    {
      id_sorteo: "1332409102",
      fecha_sorteo: "2026-12-22 09:00:00",
      primerPremio: winner(WINNERS.gordo[0]!),
      segundoPremio: winner(WINNERS.segundo[0]!),
      tercerosPremios: WINNERS.tercero.map(winner),
      cuartosPremios: WINNERS.cuarto.map(winner),
      quintosPremios: WINNERS.quinto.map(winner),
    },
  ];

  test("recupera la pedrea a partir de los totales", () => {
    const expected = new Draw(WINNERS);
    const compruebe = expected.entries(true).map(({ number, total }) => ({ decimo: `0${number}`, prize: total * 100 }));
    const draw = toDraw(draws, { compruebe });
    expect(draw.entries(true)).toEqual(expected.entries(true));
  });

  test("un premio mayor con importe de más no pasa a ser pedrea", () => {
    const draw = toDraw(draws, { compruebe: [{ ...winner(WINNERS.segundo[0]!), prize: 12_510_000 }] });
    expect(draw.winners.pedrea).toEqual([]);
  });

  test("sin datos devuelve un sorteo vacío", () => expect(toDraw([], "E019").isEmpty).toBe(true));
});
