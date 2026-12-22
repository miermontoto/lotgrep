import { Draw } from "../core/draw.ts";

export const FEED_BASE = "https://navidad.europapress.es/rtve/loteria-navidad";
const EMPTY_DATE = "0001-01-01";
const QUINTOS_START = 5;

export interface RawFeed {
  readonly primeros: readonly unknown[];
  readonly pedrea: readonly unknown[];
  readonly updatedAt: string;
}

const numbers = (values: readonly unknown[]) => values.filter((value) => value != null && value !== "").map(Number);

export const toDraw = ({ primeros, pedrea, updatedAt }: RawFeed): Draw =>
  new Draw(
    {
      gordo: numbers(primeros.slice(0, 1)),
      segundo: numbers(primeros.slice(1, 2)),
      tercero: numbers(primeros.slice(2, 3)),
      cuarto: numbers(primeros.slice(3, QUINTOS_START)),
      quinto: numbers(primeros.slice(QUINTOS_START)),
      pedrea: numbers(pedrea),
    },
    updatedAt.startsWith(EMPTY_DATE) ? null : updatedAt,
  );

// null si el script no declara la lista
export const parseList = (script: string, name: string): (string | null)[] | null => {
  const body = script.match(new RegExp(`var ${name}\\s*=\\s*\\[([^\\]]*)\\]`))?.[1];
  return body === undefined ? null : (body.match(/\d+|null/g) ?? []).map((value) => (value === "null" ? null : value));
};

const parseDate = (script: string) => script.match(/Actualizacion\s*=\s*"([^"]+)"/)?.[1] ?? EMPTY_DATE;

export const parseFeed = (primerosJs: string, pedreaJs: string): Draw | null => {
  const [primeros, pedrea] = [parseList(primerosJs, "primeros"), parseList(pedreaJs, "pedrea")];
  const updatedAt = [parseDate(primerosJs), parseDate(pedreaJs)].sort().at(-1)!;
  return primeros && pedrea && toDraw({ primeros, pedrea, updatedAt });
};
