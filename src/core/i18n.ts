import type { Entry, Prize } from "./draw.ts";
import { es, type MessageKey } from "./messages.ts";

const LOCALE = "es-ES";
const euros = new Intl.NumberFormat(LOCALE, { style: "currency", currency: "EUR", maximumFractionDigits: 0, useGrouping: "always" });
const integers = new Intl.NumberFormat(LOCALE, { useGrouping: "always" });

export const t = (key: MessageKey, params: Readonly<Record<string, string | number>> = {}): string =>
  es[key].replace(/\{(\w+)\}/g, (_, name: string) => String(params[name] ?? ""));

export const money = (amount: number) => euros.format(amount);
export const count = (amount: number) => integers.format(amount);

export const prizeLabel = ({ kind, from }: Prize) =>
  from ? t("prize.derived", { kind: t(`kind.${kind}`), from: t(`from.${from}`) }) : t(`kind.${kind}`);

export const entryLabel = ({ prizes }: Entry) => prizes.map(prizeLabel).join(" + ");
