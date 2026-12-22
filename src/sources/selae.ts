import { Draw, type Winners } from "../core/draw.ts";
import { CATEGORIES, DRAWN } from "../core/prizes.ts";

const DRAW_DATE = "20261222";
const DRAW_ID = "1332409102";
const CENTS = 100;

const BASE = "https://www.loteriasyapuestas.es/servicios";
export const SELAE_URLS = {
  draw: `${BASE}/buscadorSorteos?game_id=LNAC&celebrados=true&fechaInicioInclusiva=${DRAW_DATE}&fechaFinInclusiva=${DRAW_DATE}`,
  list: `${BASE}/premioDecimoWeb?idsorteo=${DRAW_ID}`,
} as const;

interface Winner {
  readonly decimo: string;
  readonly prize?: number;
}

export interface SelaeDraw {
  readonly id_sorteo: string;
  readonly fecha_sorteo: string;
  readonly primerPremio?: Winner | null;
  readonly segundoPremio?: Winner | null;
  readonly tercerosPremios?: readonly Winner[] | null;
  readonly cuartosPremios?: readonly Winner[] | null;
  readonly quintosPremios?: readonly Winner[] | null;
}

export interface SelaeList {
  readonly compruebe: readonly Winner[];
}

// sin resultados el servicio responde con un código de error como cadena
const isList = (list: SelaeList | string): list is SelaeList => typeof list === "object" && Array.isArray(list?.compruebe);

const numbers = (...winners: (Winner | null | undefined)[]) => winners.flatMap((winner) => (winner?.decimo ? [Number(winner.decimo)] : []));

const EMPTY = Object.fromEntries(CATEGORIES.map((category) => [category, []])) as unknown as Winners;

// la lista solo trae el total por décimo: la pedrea es lo que no explican los premios mayores
export const toDraw = (draws: readonly SelaeDraw[] | string, list: SelaeList | string): Draw => {
  const draw = Array.isArray(draws) ? (draws as readonly SelaeDraw[]).find(({ id_sorteo }) => id_sorteo === DRAW_ID) : undefined;
  const top: Winners = {
    ...EMPTY,
    gordo: numbers(draw?.primerPremio),
    segundo: numbers(draw?.segundoPremio),
    tercero: numbers(...(draw?.tercerosPremios ?? [])),
    cuarto: numbers(...(draw?.cuartosPremios ?? [])),
    quinto: numbers(...(draw?.quintosPremios ?? [])),
  };
  const partial = new Draw(top);
  const drawn = new Set(Object.values(top).flat());
  const pedrea = (isList(list) ? list.compruebe : [])
    .map(({ decimo, prize = 0 }) => ({ number: Number(decimo), rest: prize / CENTS - partial.entry(Number(decimo)).total }))
    .filter(({ number, rest }) => rest === DRAWN.pedrea.amount && !drawn.has(number))
    .map(({ number }) => number);
  return new Draw({ ...top, pedrea });
};
