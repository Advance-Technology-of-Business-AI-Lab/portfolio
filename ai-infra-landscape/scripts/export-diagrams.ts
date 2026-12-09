import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { Resvg } from "@resvg/resvg-js";
import { parseConfig, type ChartType } from "../src/schemas/config";
import { defaultExport, renderSVG } from "../src/utils/export";
const c = parseConfig(
  JSON.parse(readFileSync("public/data/public-profile.json", "utf8")),
);
const out = "dist/exports";
mkdirSync(out, { recursive: true });
const entries: [string, string, ChartType | "full"][] = [
  ["ai-infra-landscape", "full", "full"],
  ["technology-distribution", "full", "pie"],
  ["technology-evolution", "full", "timeline"],
  ["cuda-cann-landscape", "cuda-cann", "swimlane"],
  ["inference-engine-landscape", "inference", "architecture"],
  ["capability-matrix", "full", "heatmap"],
  ["wearable-ai-landscape", "wearable", "architecture"],
];
for (const [name, id, kind] of entries) {
  const profile = c.profiles.find((p) => p.id === id);
  if (!profile) continue;
  const svg = renderSVG(c, profile, kind, {
    ...defaultExport,
    width: profile.width,
    height:
      kind === "heatmap"
        ? Math.max(profile.height, c.technologies.length * 21 + 220)
        : profile.height,
  });
  writeFileSync(out + "/" + name + ".svg", svg);
  if (name === "ai-infra-landscape")
    writeFileSync(
      out + "/" + name + ".png",
      new Resvg(svg, { font: { loadSystemFonts: true } }).render().asPng(),
    );
}
console.log("Public standalone SVG and PNG exports generated.");
