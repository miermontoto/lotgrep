import type { Draw } from "../core/draw.ts";
import { FEED_BASE, parseFeed } from "./rtve.ts";
import { SELAE_URLS, toDraw } from "./selae.ts";

const TIMEOUT_MS = 20_000;

const get = async (url: string): Promise<Response> => {
  const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response;
};

// null si la respuesta no tiene el formato esperado
export const SOURCES = {
  rtve: async (): Promise<Draw | null> => {
    const [primeros, pedrea] = await Promise.all(["primeros", "pedrea"].map(async (name) => (await get(`${FEED_BASE}/${name}.js`)).text()));
    return parseFeed(primeros!, pedrea!);
  },
  selae: async (): Promise<Draw | null> => {
    const [draws, list] = await Promise.all([SELAE_URLS.draw, SELAE_URLS.list].map(async (url) => (await get(url)).json()));
    return toDraw(draws, list);
  },
} as const;

export type SourceName = keyof typeof SOURCES;
export const SOURCE_NAMES = Object.keys(SOURCES) as SourceName[];
