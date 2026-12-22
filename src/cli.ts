#!/usr/bin/env bun
import { parseArgs } from "node:util";
import type { Draw } from "./core/draw.ts";
import { compile, search } from "./core/filter.ts";
import { count, entryLabel, money, t } from "./core/i18n.ts";
import type { MessageKey } from "./core/messages.ts";
import { CATEGORIES, PEDREA_COUNT, TOP_COUNT } from "./core/prizes.ts";
import { SOURCE_NAMES, SOURCES } from "./sources/index.ts";

const EXIT = { found: 0, none: 1, error: 2 } as const;
const LIST = ", ";

const fail = (key: MessageKey, params?: Record<string, string>): never => {
  console.error(`lotgrep: ${t(key, params)}`);
  process.exit(EXIT.error);
};

const readArgs = () => {
  try {
    return parseArgs({
      args: process.argv.slice(2),
      allowPositionals: true,
      options: {
        categoria: { type: "string", short: "c", multiple: true, default: [] },
        min: { type: "string", short: "m", default: "0" },
        derivados: { type: "boolean", short: "d", default: false },
        fuente: { type: "string", short: "f", default: "rtve" },
        json: { type: "boolean", default: false },
        help: { type: "boolean", short: "h", default: false },
      },
    });
  } catch {
    return fail("error.arguments");
  }
};

const oneOf = <T extends string>(options: readonly T[], value: string, error: MessageKey): T =>
  options.find((option) => option === value) ?? fail(error, { value, options: options.join(LIST) });

const status = (draw: Draw) =>
  t(draw.isEmpty ? "status.empty" : draw.isComplete ? "status.complete" : "status.partial", {
    top: draw.topCount,
    topTotal: TOP_COUNT,
    pedrea: count(draw.pedreaCount),
    pedreaTotal: count(PEDREA_COUNT),
  });

const { values, positionals } = readArgs();
if (values.help) {
  console.log(t("cli.help", { categories: CATEGORIES.join(LIST), sources: SOURCE_NAMES.join(LIST) }));
  process.exit(EXIT.found);
}
if (positionals.length > 1) fail("error.arguments");

const [pattern] = positionals;
if (pattern !== undefined && !compile(pattern)) fail("error.pattern", { value: pattern });
const min = Number(values.min);
if (!(min >= 0)) fail("error.min", { value: values.min });
const categories = values.categoria.flatMap((list) => list.split(",")).map((value) => oneOf(CATEGORIES, value.trim(), "error.category"));
const source = oneOf(SOURCE_NAMES, values.fuente, "error.source");

const draw =
  (await SOURCES[source]().catch((error: Error) => fail("error.fetch", { source, reason: error.message }))) ??
  fail("error.fetch", { source, reason: t("error.format") });

const entries = search(draw, { pattern, categories, min, derived: values.derivados });

if (values.json) {
  console.log(JSON.stringify({ source, updatedAt: draw.updatedAt, complete: draw.isComplete, entries }));
} else {
  console.error(status(draw));
  if (entries.length) {
    const amounts = entries.map(({ total }) => money(total));
    const width = Math.max(...amounts.map(({ length }) => length));
    console.log(entries.map((entry, index) => `${entry.number}  ${amounts[index]!.padStart(width)}  ${entryLabel(entry)}`).join("\n"));
  } else if (!draw.isEmpty) {
    console.error(t(draw.isComplete ? "result.none" : "result.nonePartial"));
  }
}
process.exitCode = entries.length ? EXIT.found : EXIT.none;
