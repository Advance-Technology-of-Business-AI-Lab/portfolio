import { parseConfig, type Config } from "../schemas/config";
const key = "ai-infra-landscape.draft.v1";
export function loadDraft() {
  const raw = localStorage.getItem(key);
  return raw ? parseConfig(JSON.parse(raw)) : null;
}
export function saveDraft(config: Config) {
  localStorage.setItem(key, JSON.stringify(parseConfig(config)));
}
export function clearDraft() {
  localStorage.removeItem(key);
}
