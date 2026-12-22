import type { Draw, Entry } from "../src/core/draw.ts";
import { compile, search } from "../src/core/filter.ts";
import { count, money, prizeLabel, t } from "../src/core/i18n.ts";
import type { MessageKey } from "../src/core/messages.ts";
import { CATEGORIES, PEDREA_COUNT, TOP_COUNT } from "../src/core/prizes.ts";
import { type RawFeed, toDraw } from "../src/sources/rtve.ts";

const REFRESH_MS = 30_000;
const FEED_TIMEOUT_MS = 15_000;
const PAGE_SIZE = 100;
const FEED_PAGE = "feed.html";

const element = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const form = element<HTMLFormElement>("filters");
const statusLine = element("status");
const summary = element("summary");
const results = element<HTMLOListElement>("results");
const more = element<HTMLButtonElement>("more");

let draw: Draw | null = null;
let entries: Entry[] = [];

const create = (tag: string, className: string, ...children: (Node | string)[]) => {
  const node = document.createElement(tag);
  node.className = className;
  node.append(...children);
  return node;
};

const row = (entry: Entry) => {
  const item = create(
    "li",
    "entry",
    create("span", "number", entry.number),
    create("span", "prizes", entry.prizes.map(prizeLabel).join(" + ")),
    create("span", "amount", money(entry.total)),
  );
  item.dataset.kind = entry.prizes[0]!.kind;
  return item;
};

const showMore = () => {
  results.append(...entries.slice(results.children.length, results.children.length + PAGE_SIZE).map(row));
  more.hidden = results.children.length >= entries.length;
};

const summarize = (current: Draw) =>
  entries.length
    ? t(entries.length === 1 ? "web.resultsOne" : "web.results", { count: count(entries.length) })
    : current.isEmpty
      ? ""
      : t(current.isComplete ? "result.none" : "result.nonePartial");

const render = () => {
  if (!draw) return;
  const data = new FormData(form);
  const pattern = String(data.get("pattern")).trim();
  const valid = !pattern || compile(pattern) !== null;
  entries = valid
    ? search(draw, {
        pattern,
        categories: CATEGORIES.filter((category) => data.getAll("category").includes(category)),
        min: Number(data.get("min")),
        derived: data.has("derived"),
      }).sort((a, b) => b.total - a.total)
    : [];
  results.replaceChildren();
  showMore();
  summary.textContent = valid ? summarize(draw) : t("error.pattern", { value: pattern });
};

const renderStatus = (current: Draw) => {
  const key: MessageKey = current.isEmpty ? "status.empty" : current.isComplete ? "status.complete" : "status.partial";
  const progress = t(key, {
    top: current.topCount,
    topTotal: TOP_COUNT,
    pedrea: count(current.pedreaCount),
    pedreaTotal: count(PEDREA_COUNT),
  });
  statusLine.textContent = current.updatedAt ? `${progress} · ${t("web.updated", { time: current.updatedAt.slice(11, 16) })}` : progress;
};

// el iframe tiene origen opaco, así que se identifica por su ventana
const loadFeed = () =>
  new Promise<RawFeed | null>((resolve) => {
    const frame = document.createElement("iframe");
    const finish = (feed: RawFeed | null) => {
      clearTimeout(timer);
      removeEventListener("message", receive);
      frame.remove();
      resolve(feed);
    };
    const receive = ({ source, data }: MessageEvent<RawFeed | null>) => {
      if (source === frame.contentWindow) finish(data);
    };
    const timer = setTimeout(finish, FEED_TIMEOUT_MS, null);
    addEventListener("message", receive);
    frame.hidden = true;
    frame.setAttribute("sandbox", "allow-scripts");
    frame.src = FEED_PAGE;
    document.body.append(frame);
  });

const refresh = async () => {
  const feed = document.hidden && draw ? null : await loadFeed();
  if (feed) {
    const next = toDraw(feed);
    const changed = next.updatedAt !== draw?.updatedAt;
    draw = next;
    renderStatus(draw);
    if (changed) render();
  } else if (!draw) {
    statusLine.textContent = t("web.loadError");
  }
  if (!draw?.isComplete) setTimeout(refresh, REFRESH_MS);
};

document.querySelectorAll<HTMLElement>("[data-i18n]").forEach((node) => {
  node.textContent = t(node.dataset.i18n as MessageKey);
});
element("categories").append(
  ...CATEGORIES.map((category) => {
    const input = document.createElement("input");
    Object.assign(input, { type: "checkbox", name: "category", value: category });
    return create("label", "chip", input, t(`kind.${category}`));
  }),
);
form.addEventListener("input", render);
form.addEventListener("submit", (event) => event.preventDefault());
more.addEventListener("click", showMore);
refresh();
