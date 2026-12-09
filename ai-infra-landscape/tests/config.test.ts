import { test } from "node:test";
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { parseConfig } from "../src/schemas/config";
import {
  visibleNodes,
  visibleLinks,
  publicConfig,
} from "../src/utils/visibility";
import { renderSVG, defaultExport } from "../src/utils/export";
const seed = () =>
  parseConfig(
    JSON.parse(readFileSync("public/data/public-profile.json", "utf8")),
  );
test("all supplied domains and nodes have meaningful unscored defaults", () => {
  const c = seed();
  assert.equal(c.categories.length, 13);
  assert.equal(c.technologies.length, 172);
  assert(
    c.technologies.every(
      (t) =>
        t.status === "research" &&
        t.weight === 1 &&
        Object.values(t.dimensions).every((d) => d === null),
    ),
  );
});
test("hidden nodes and private notes never enter public search, edges or SVG", () => {
  const c = seed(),
    p = c.profiles[0];
  const hidden = c.technologies.find((t) => t.name === "vLLM")!;
  hidden.visible = false;
  c.technologies[0].privateNotes = "CONFIDENTIAL_SENTINEL";
  const clean = publicConfig(c);
  assert(!JSON.stringify(clean).includes("CONFIDENTIAL_SENTINEL"));
  assert(!clean.technologies.some((t) => t.id === hidden.id));
  assert(!visibleNodes(c, p).some((t) => t.id === hidden.id));
  assert(
    !visibleLinks(c, p).some(
      (l) => l.source === hidden.id || l.target === hidden.id,
    ),
  );
  assert(
    !renderSVG(clean, clean.profiles[0], "full", defaultExport).includes(
      'data-tech="' + hidden.id + '"',
    ),
  );
  assert.doesNotThrow(() => parseConfig(clean));
});
test("category, profile and per-chart visibility compose", () => {
  const c = seed(),
    p = c.profiles[0],
    t = c.technologies[0];
  t.display.pie = false;
  assert(!visibleNodes(c, p, "pie").some((n) => n.id === t.id));
  assert(visibleNodes(c, p, "bar").some((n) => n.id === t.id));
  c.categories.find((x) => x.id === t.category)!.visible = false;
  assert(!visibleNodes(c, p).some((n) => n.category === t.category));
  p.published = false;
  assert(!publicConfig(c).profiles.some((x) => x.id === p.id));
});
test("schema rejects corrupt references, scores, duplicates and dangling dependencies", () => {
  for (const mutate of [
    (c: any) => (c.technologies[0].references = ["javascript:alert(1)"]),
    (c: any) => (c.technologies[0].dimensions.theory = 8),
    (c: any) => c.technologies.push(c.technologies[0]),
    (c: any) => c.links.push({ source: "missing", target: "java" }),
  ]) {
    const c = seed();
    mutate(c);
    assert.throws(() => parseConfig(c));
  }
  const c = { ...seed(), version: 0 };
  assert.equal(parseConfig(c).version, 1);
  assert.throws(() => parseConfig({ ...c, version: 99 }));
});
test("only entered self-assessments feed radar", () => {
  const c = seed(),
    p = c.profiles[0];
  const svg = renderSVG(c, p, "radar", defaultExport);
  assert(svg.includes("No self-assessment entered"));
});
