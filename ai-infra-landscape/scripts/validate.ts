import { readFileSync } from "node:fs";
import { parseConfig } from "../src/schemas/config";
import { publicConfig } from "../src/utils/visibility";
const raw = JSON.parse(readFileSync("public/data/public-profile.json", "utf8"));
const config = parseConfig(raw);
if (JSON.stringify(config) !== JSON.stringify(publicConfig(config)))
  throw Error(
    "Public input contains unpublished, hidden or private data. Export public configuration first.",
  );
console.log(
  "Public schema and visibility verified: " +
    config.technologies.length +
    " nodes.",
);
