import { type Config, type Profile, type ChartType } from "../schemas/config";
export function visibleNodes(c: Config, p: Profile, chart?: ChartType) {
  const categories = new Set(
    c.categories
      .filter((x) => x.visible && p.categories.includes(x.id))
      .map((x) => x.id),
  );
  const selected = new Set(p.selected);
  return c.technologies.filter(
    (t) =>
      t.visible &&
      categories.has(t.category) &&
      selected.has(t.id) &&
      (!chart || t.display[chart]),
  );
}
export function visibleLinks(c: Config, p: Profile, chart?: ChartType) {
  const ids = new Set(visibleNodes(c, p, chart).map((t) => t.id));
  return c.links.filter((l) => ids.has(l.source) && ids.has(l.target));
}
export function publicConfig(c: Config): Config {
  const profiles = c.profiles.filter((p) => p.published);
  if (!profiles.length)
    throw Error("Select at least one profile for publication.");
  const allowed = new Set(
    profiles.flatMap((p) => visibleNodes(c, p).map((t) => t.id)),
  );
  const technologies = c.technologies
    .filter((t) => allowed.has(t.id))
    .map(({ privateNotes: _, ...t }) => t);
  const categories = c.categories.filter(
    (cat) => cat.visible && technologies.some((t) => t.category === cat.id),
  );
  const categoryIds = new Set(categories.map((cat) => cat.id));
  return {
    ...c,
    technologies,
    categories,
    profiles: profiles.map((p) => ({
      ...p,
      selected: p.selected.filter((id) => allowed.has(id)),
      categories: p.categories.filter((id) => categoryIds.has(id)),
      weights: Object.fromEntries(
        Object.entries(p.weights).filter(([id]) => allowed.has(id)),
      ),
    })),
    links: c.links.filter(
      (l) => allowed.has(l.source) && allowed.has(l.target),
    ),
    problems: c.problems.filter(
      (p) => p.visible && p.technologies.every((id) => allowed.has(id)),
    ),
  };
}
