import { z } from "zod";
export const chartTypes = [
  "pie",
  "donut",
  "radar",
  "bar",
  "stacked",
  "treemap",
  "sunburst",
  "heatmap",
  "sankey",
  "timeline",
  "network",
  "architecture",
  "swimlane",
] as const;
export type ChartType = (typeof chartTypes)[number];
export const dimensionNames = [
  "theory",
  "architecture",
  "implementation",
  "troubleshooting",
  "optimization",
] as const;
export const statuses = [
  "experience",
  "design",
  "research",
  "validation",
] as const;
export const statusLabels = [
  "Engineering Experience",
  "Architecture & Design",
  "Research & Learning",
  "Hands-on Validation Required",
];
const identifier = z
  .string()
  .regex(/^[a-z0-9][a-z0-9-]*$/)
  .max(120);
const reference = z
  .string()
  .url()
  .refine((v) => /^https?:\/\//.test(v), "Use an HTTP or HTTPS reference");
const scores = z.object(
  Object.fromEntries(
    dimensionNames.map((key) => [key, z.number().min(0).max(5).nullable()]),
  ) as Record<(typeof dimensionNames)[number], z.ZodNullable<z.ZodNumber>>,
);
const technology = z.object({
  id: identifier,
  name: z.string().min(1).max(160),
  category: z.string().min(1).max(160),
  subcategory: z.string().max(160),
  description: z.string().max(4000),
  visible: z.boolean(),
  weight: z.number().min(0).max(1000),
  status: z.enum(statuses),
  dimensions: scores,
  display: z.record(z.enum(chartTypes), z.boolean()),
  references: z.array(reference).max(30),
  stage: z.number().int().min(0).max(12),
  privateNotes: z.string().max(10000).optional(),
});
const profile = z.object({
  id: identifier,
  title: z.string().min(1).max(200),
  subtitle: z.string().max(300),
  published: z.boolean(),
  categories: z.array(z.string()),
  selected: z.array(identifier),
  weights: z.record(z.string(), z.number().min(0).max(1000)),
  charts: z.array(z.enum(chartTypes)).min(1).max(13),
  defaultChart: z.enum(chartTypes),
  width: z.number().int().min(320).max(7680),
  height: z.number().int().min(240).max(4320),
  style: z.enum(["light", "dark"]),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  sizing: z.enum(["compact", "comfortable"]),
  weighting: z.enum(["count", "weight"]),
});
export const configSchema = z
  .object({
    version: z.literal(1),
    author: z.string().min(1).max(200),
    date: z.string().max(30),
    editKeyDigest: z.string().regex(/^[a-f0-9]{64}$/),
    categories: z
      .array(z.object({ id: z.string().min(1), visible: z.boolean() }))
      .max(100),
    technologies: z.array(technology).max(2000),
    profiles: z.array(profile).min(1).max(50),
    links: z
      .array(z.object({ source: identifier, target: identifier }))
      .max(5000),
    problems: z
      .array(
        z.object({
          id: identifier,
          title: z.string(),
          visible: z.boolean(),
          technologies: z.array(identifier),
          cause: z.string(),
          tools: z.string(),
          references: z.array(reference),
        }),
      )
      .max(200),
  })
  .superRefine((c, ctx) => {
    const ids = new Set(c.technologies.map((t) => t.id));
    if (ids.size !== c.technologies.length)
      ctx.addIssue({ code: "custom", message: "Duplicate technology IDs" });
    if (new Set(c.categories.map((t) => t.id)).size !== c.categories.length)
      ctx.addIssue({ code: "custom", message: "Duplicate categories" });
    if (new Set(c.profiles.map((t) => t.id)).size !== c.profiles.length)
      ctx.addIssue({ code: "custom", message: "Duplicate profile IDs" });
    for (const t of c.technologies)
      if (!c.categories.some((cat) => cat.id === t.category))
        ctx.addIssue({
          code: "custom",
          message: "Unknown category " + t.category,
        });
    for (const p of c.profiles) {
      if (!p.charts.includes(p.defaultChart))
        ctx.addIssue({
          code: "custom",
          message: "Default chart must be enabled",
        });
      if (
        p.selected.some((id) => !ids.has(id)) ||
        Object.keys(p.weights).some((id) => !ids.has(id))
      )
        ctx.addIssue({ code: "custom", message: "Unknown profile technology" });
      if (p.categories.some((id) => !c.categories.some((cat) => cat.id === id)))
        ctx.addIssue({ code: "custom", message: "Unknown profile category" });
    }
    for (const l of c.links)
      if (!ids.has(l.source) || !ids.has(l.target) || l.source === l.target)
        ctx.addIssue({ code: "custom", message: "Invalid dependency" });
    for (const p of c.problems)
      if (p.technologies.some((id) => !ids.has(id)))
        ctx.addIssue({
          code: "custom",
          message: "Unknown troubleshooting technology",
        });
  });
export type Config = z.infer<typeof configSchema>;
export type Technology = z.infer<typeof technology>;
export type Profile = z.infer<typeof profile>;
export function parseConfig(input: unknown): Config {
  if (
    input &&
    typeof input === "object" &&
    (("version" in input && input.version === 0) ||
      ("schemaVersion" in input && input.schemaVersion === 0))
  ) {
    // Version 0 used the identical fields with schemaVersion instead of version.
    input = { ...input, version: 1 };
  }
  const config = configSchema.parse(input);
  // Upgrade the previous default branding when restoring existing browser drafts.
  for (const profile of config.profiles) {
    if (profile.id === "full" && profile.title === "Full Technical Landscape") {
      profile.title = "Full Capability Atlas";
    }
    if (profile.subtitle === "From Distributed Systems to Heterogeneous Computing") {
      profile.subtitle = "Engineering · System Design · Technical Research";
    }
  }
  return config;
}
