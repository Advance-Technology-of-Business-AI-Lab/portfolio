import { localize } from "./utils/i18n";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  type Config,
  type ChartType,
  type Technology,
  parseConfig,
  statuses,
  statusLabels,
  dimensionNames,
} from "./schemas/config";
import { Chart } from "./components/Chart";
import { Editor } from "./editor/Editor";
import { ExportPanel } from "./editor/ExportPanel";
import { chartLabels } from "./charts/options";
import { visibleNodes, visibleLinks, publicConfig } from "./utils/visibility";
import { loadDraft, saveDraft, clearDraft } from "./utils/storage";
import { verifyKey } from "./utils/edit-mode";
import { downloadJSON } from "./utils/export";
const translate = {
  en: {
    title: "AI Infrastructure Engineering Landscape",
    profile: "Presentation profile",
    search: "Find a technology",
    all: "All domains",
    research: "Research notes",
    index: "Technology registry",
    tools: "Tools",
    references: "References",
    settings: "Settings",
    about: "A personal technical research map",
    scope:
      "This registry documents research scope. Statuses describe explicitly entered experience. Unscored dimensions remain unassigned.",
    concept:
      "Conceptual progression, independent of personal work history. Relationships express technical associations.",
    problem: "Troubleshooting knowledge",
    problemNote:
      "Static investigation guides. Inclusion does not assert personal production incident experience.",
  },
  zh: {
    title: "AI 基础设施工程技术地图",
    profile: "展示主题",
    search: "搜索技术",
    all: "全部领域",
    research: "研究笔记",
    index: "技术注册表",
    tools: "排查工具",
    references: "官方参考",
    settings: "设置",
    about: "个人技术研究主页",
    scope:
      "本注册表记录技术研究范围。能力状态由作者明确录入，未评分的维度保持空值。",
    concept: "概念学习路线，不代表个人履历时间。连线表示技术关联。",
    problem: "问题定位知识库",
    problemNote: "静态排查指南。收录案例不代表作者具有对应的现网故障处理经历。",
  },
};
function hashId() {
  return decodeURIComponent(location.hash.split("/")[2] || "full");
}
export default function App() {
  const [published, setPublished] = useState<Config | null>(null),
    [draft, setDraft] = useState<Config | null>(null);
  const [editing, setEditing] = useState(false),
    [preview, setPreview] = useState(false),
    [settings, setSettings] = useState(false);
  const [profileId, setProfileId] = useState(hashId),
    [chart, setChart] = useState<ChartType>("treemap"),
    [category, setCategory] = useState(""),
    [search, setSearch] = useState("");
  const [detail, setDetail] = useState<Technology | null>(null),
    [error, setError] = useState(""),
    [notice, setNotice] = useState("");
  const [lang, setLang] = useState<"en" | "zh">(() =>
    localStorage.getItem("landscape.language") === "zh" ? "zh" : "en",
  );
  const [theme, setTheme] = useState(
    () => localStorage.getItem("landscape.theme") || "light",
  );
  const fileInput = useRef<HTMLInputElement>(null);
  const text = translate[lang];
  useEffect(() => {
    fetch(import.meta.env.BASE_URL + "data/public-profile.json")
      .then((r) => {
        if (!r.ok) throw Error("Cannot load published configuration.");
        return r.json();
      })
      .then((c) => setPublished(parseConfig(c)))
      .catch((e) => setError(String(e)));
  }, []);
  useEffect(() => {
    const handler = () => {
      setProfileId(hashId());
      setCategory("");
      setSearch("");
      setDetail(null);
    };
    window.addEventListener("hashchange", handler);
    return () => window.removeEventListener("hashchange", handler);
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    localStorage.setItem("landscape.language", lang);
  }, [lang]);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("landscape.theme", theme);
  }, [theme]);
  useEffect(() => {
    if (editing && draft) {
      try {
        saveDraft(draft);
      } catch (e) {
        setError("Draft not saved: " + String(e));
      }
    }
  }, [draft, editing]);
  const config = (editing ? draft : preview ? draft : published) || published;
  const profile = config?.profiles.find(
    (p) => p.id === profileId && (editing || !preview || p.published),
  );
  useEffect(() => {
    if (profile) {
      setChart(profile.defaultChart);
      setTheme(profile.style);
    }
  }, [profile?.id]);
  const selectedChart = profile?.charts.includes(chart)
    ? chart
    : profile?.defaultChart || "treemap";
  const filteredProfile = profile
    ? {
        ...profile,
        categories: category
          ? profile.categories.filter((c) => c === category)
          : profile.categories,
        selected: search
          ? profile.selected.filter((id) =>
              config!.technologies.some(
                (t) =>
                  t.id === id &&
                  (t.name + " " + t.description)
                    .toLowerCase()
                    .includes(search.toLowerCase()),
              ),
            )
          : profile.selected,
      }
    : null;
  const nodes =
    config && filteredProfile ? visibleNodes(config, filteredProfile, selectedChart) : [];
  const selectNode = useCallback(
    (id: string) => {
      if (!config || !filteredProfile) return;
      const allowed = visibleNodes(config, filteredProfile, selectedChart);
      const node = allowed.find((t) => t.id === id || t.name === id);
      if (node) setDetail(node);
      else if (config.categories.some((c) => c.id === id)) setCategory(id);
    },
    [config, filteredProfile, selectedChart],
  );
  async function unlock(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!published) return;
    try {
      const key = new FormData(e.currentTarget).get("key") as string;
      if (!(await verifyKey(key, published.editKeyDigest))) {
        setError("Edit key did not match the published digest.");
        return;
      }
      let restored: Config | null = null;
      try {
        restored = loadDraft();
      } catch {
        setError("Stored draft is invalid. Published configuration restored.");
      }
      setDraft(restored || structuredClone(published));
      setEditing(true);
      setPreview(false);
      setSettings(false);
      setNotice(restored ? "Local Draft restored." : "Local Draft created.");
    } catch (e) {
      setError(String(e));
    }
  }
  function changeProfile(id: string) {
    location.hash = "/profile/" + id;
    setProfileId(id);
    setDetail(null);
  }
  async function importFile(file: File) {
    try {
      if (file.size > 8_000_000) throw Error("Configuration exceeds 8 MB.");
      const next = parseConfig(JSON.parse(await file.text()));
      setDraft(next);
      changeProfile(next.profiles[0].id);
      setError("");
      setNotice("Imported into Local Draft.");
    } catch (e) {
      setError("Import rejected: " + String(e));
    }
  }
  if (!config)
    return (
      <main className="shell">
        <h1>{text.title}</h1>
        <p role="status">{error || "Loading published configuration…"}</p>
      </main>
    );
  return localize(
    <div
      className={profile?.sizing || "comfortable"}
      style={{ "--accent": profile?.color } as React.CSSProperties}
    >
      <header className="site-header">
        <a href="#/profile/full" className="wordmark">
          V / Research
        </a>
        <nav>
          <a href="../">Portfolio</a>
          <button onClick={() => setLang(lang === "en" ? "zh" : "en")}>
            {lang === "en" ? "中文" : "English"}
          </button>
          <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
            {theme === "dark" ? "Light" : "Dark"}
          </button>
          <button onClick={() => setSettings(true)}>{text.settings}</button>
        </nav>
      </header>
      <main className="shell">
        <section className="intro">
          <p className="eyebrow">{text.about}</p>
          <h1>{text.title}</h1>
          <p className="subtitle">
            {profile?.subtitle ||
              "From Distributed Systems to Heterogeneous Computing"}
          </p>
          <p className="author">{config.author}</p>
          <p className="scope">{text.scope}</p>
        </section>
        <div className={"config-state " + (editing ? "draft" : "")}>
          <strong>
            {editing
              ? "Local Draft"
              : preview
                ? "Public Preview"
                : "Published Configuration"}
          </strong>
          <span>
            {editing
              ? "Changes save in this browser. Export and commit to publish."
              : preview
                ? "Previewing the public export of your local draft."
                : config.date + " · Static, versioned research registry"}
          </span>
          {preview && (
            <button
              onClick={() => {
                setDraft(loadDraft());
                setEditing(true);
                setPreview(false);
              }}
            >
              Return to editor
            </button>
          )}
        </div>
        {error && (
          <div className="alert" role="alert">
            {error}
            <button onClick={() => setError("")}>Dismiss</button>
          </div>
        )}
        {notice && (
          <p className="notice" role="status">
            {notice}
          </p>
        )}
        {editing && draft && (
          <>
            <div className="actions editor-actions">
              <button
                onClick={() => {
                  try {
                    saveDraft(draft);
                    setNotice("Local Draft saved in this browser.");
                  } catch (e) {
                    setError(String(e));
                  }
                }}
              >
                Save Local Draft
              </button>
              <button
                onClick={() => {
                  try {
                    const clean = publicConfig(draft);
                    setDraft(clean);
                    setEditing(false);
                    setPreview(true);
                    saveDraft(draft);
                    changeProfile(clean.profiles[0].id);
                  } catch (e) {
                    setError(String(e));
                  }
                }}
              >
                Preview Public View
              </button>
              <button onClick={() => fileInput.current?.click()}>
                Import Configuration
              </button>
              <input
                ref={fileInput}
                type="file"
                accept=".json,application/json"
                hidden
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void importFile(f);
                  e.target.value = "";
                }}
              />
              <button
                onClick={() => {
                  try {
                    downloadJSON(parseConfig(draft), "landscape.private.json");
                  } catch (e) {
                    setError(String(e));
                  }
                }}
              >
                Export Full Configuration
              </button>
              <button
                onClick={() => {
                  try {
                    downloadJSON(
                      publicConfig(parseConfig(draft)),
                      "public-profile.json",
                    );
                  } catch (e) {
                    setError(String(e));
                  }
                }}
              >
                Export Public Configuration
              </button>
              <button
                onClick={() => {
                  if (
                    confirm(
                      "Restore the published configuration and replace this browser draft?",
                    )
                  ) {
                    clearDraft();
                    setDraft(structuredClone(published!));
                    changeProfile(published!.profiles[0].id);
                  }
                }}
              >
                Reset Configuration
              </button>
              <button
                onClick={() => {
                  clearDraft();
                  setEditing(false);
                  setDraft(null);
                  setNotice("Local draft cleared.");
                }}
              >
                Clear Local Draft
              </button>
              <button
                onClick={() => {
                  setEditing(false);
                  setDraft(null);
                  setPreview(false);
                  changeProfile(published!.profiles[0].id);
                }}
              >
                Exit edit mode
              </button>
            </div>
            {profile && (
              <Editor
                language={lang}
                config={draft}
                profile={profile}
                onChange={setDraft}
                onProfile={changeProfile}
              />
            )}
          </>
        )}
        <section
          className="landscape"
          aria-label="Interactive technical landscape"
        >
          <div className="toolbar">
            <label>
              {text.profile}
              <select
                value={profileId}
                onChange={(e) => changeProfile(e.target.value)}
              >
                {config.profiles
                  .filter((p) => editing || p.published)
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
              </select>
            </label>
            <label>
              Domain
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setDetail(null);
                }}
              >
                <option value="">{text.all}</option>
                {config.categories
                  .filter(
                    (c) => c.visible && profile?.categories.includes(c.id),
                  )
                  .map((c) => (
                    <option key={c.id}>{c.id}</option>
                  ))}
              </select>
            </label>
            <label>
              {text.search}
              <input
                value={search}
                placeholder="vLLM, CANN, Agent…"
                onChange={(e) => {
                  setSearch(e.target.value);
                  setDetail(null);
                }}
              />
            </label>
          </div>
          {!profile || !filteredProfile ? (
            <p>
              This profile is unavailable.{" "}
              <a href="#/profile/full">Open the published landscape</a>
            </p>
          ) : (
            <>
              <div className="section-title">
                <h2>{profile.title}</h2>
                <span>
                  {nodes.length} technologies ·{" "}
                  {new Set(nodes.map((t) => t.category)).size} domains ·{" "}
                  {profile.weighting === "count"
                    ? "Node count"
                    : "Display weight"}
                </span>
              </div>
              <nav className="chart-tabs" aria-label="Visualization">
                {profile.charts.map((c) => (
                  <button
                    key={c}
                    className={selectedChart === c ? "active" : ""}
                    onClick={() => {
                      setChart(c);
                      setDetail(null);
                    }}
                  >
                    {chartLabels[c]}
                  </button>
                ))}
              </nav>
              <div className="chart-frame">
                <Chart
                  config={config}
                  profile={filteredProfile}
                  kind={selectedChart}
                  dark={theme === "dark"}
                  onSelect={selectNode}
                />
              </div>
              <p className="chart-note">
                {["timeline", "sankey", "network"].includes(selectedChart)
                  ? text.concept
                  : selectedChart === "radar"
                    ? "Means of explicitly entered 0–5 self-assessments. Unassigned dimensions are omitted."
                    : selectedChart === "heatmap"
                      ? "Rows are technologies, columns are self-assessed dimensions. Gray cells are unassigned."
                      : "Click a technology for details. Counts and display weights describe the selected registry, independent of production experience."}
              </p>
              <ExportPanel
                language={lang}
                key={profile.id + selectedChart}
                config={config}
                profile={filteredProfile}
                chart={selectedChart}
                onError={setError}
              />
              <section className="registry">
                <h2>{text.index}</h2>
                <div className="registry-grid">
                  {config.categories
                    .filter((cat) => nodes.some((t) => t.category === cat.id))
                    .map((cat) => (
                      <section key={cat.id}>
                        <h3>
                          {cat.id}
                          <span>
                            {nodes.filter((t) => t.category === cat.id).length}
                          </span>
                        </h3>
                        <div className="technology-chips">
                          {nodes
                            .filter((t) => t.category === cat.id)
                            .map((t) => (
                              <button key={t.id} onClick={() => setDetail(t)}>
                                {t.name}
                              </button>
                            ))}
                        </div>
                      </section>
                    ))}
                </div>
              </section>
              <section className="problems">
                <h2>{text.problem}</h2>
                <p>{text.problemNote}</p>
                <div className="problem-grid">
                  {config.problems
                    .filter(
                      (p) =>
                        p.visible &&
                        p.technologies.length > 0 &&
                        p.technologies.every((id) =>
                          nodes.some((t) => t.id === id),
                        ),
                    )
                    .map((p) => (
                      <details key={p.id}>
                        <summary>{p.title}</summary>
                        <p>{p.cause}</p>
                        <p>
                          <strong>{text.tools}</strong> · {p.tools}
                        </p>
                        <div className="technology-chips">
                          {p.technologies.map((id) => (
                            <button
                              key={id}
                              onClick={() =>
                                setDetail(nodes.find((t) => t.id === id)!)
                              }
                            >
                              {nodes.find((t) => t.id === id)!.name}
                            </button>
                          ))}
                        </div>
                        <p>
                          {p.references.map((url, i) => (
                            <a
                              href={url}
                              key={url}
                              target="_blank"
                              rel="noreferrer"
                            >
                              {text.references} {i + 1}{" "}
                            </a>
                          ))}
                        </p>
                      </details>
                    ))}
                </div>
              </section>
            </>
          )}
        </section>
        <section className="downloads">
          <h2>README-ready diagrams</h2>
          <p>
            Generated from the published registry at build time. Interactive
            exports above use your current selection.
          </p>
          <div className="actions">
            {[
              "ai-infra-landscape.svg",
              "ai-infra-landscape.png",
              "technology-distribution.svg",
              "technology-evolution.svg",
              "cuda-cann-landscape.svg",
              "inference-engine-landscape.svg",
              "capability-matrix.svg",
              "wearable-ai-landscape.svg",
            ].map((name) => (
              <a
                download
                href={import.meta.env.BASE_URL + "exports/" + name}
                key={name}
              >
                {name}
              </a>
            ))}
          </div>
        </section>
      </main>
      <footer className="shell">
        Phase I · Static, Configurable, Visual and Deployable · {config.author}
      </footer>
      {settings && (
        <div className="modal-backdrop" onClick={() => setSettings(false)}>
          <section
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label="Edit mode settings"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="close"
              onClick={() => setSettings(false)}
              aria-label="Close settings"
            >
              ×
            </button>
            <h2>Edit mode</h2>
            <p>
              Enter the published Edit Key to manage a local draft. This
              browser-side gate prevents casual edits and can be bypassed with
              browser tools. GitHub permissions govern published files.
            </p>
            <form onSubmit={unlock}>
              <label>
                Edit Key
                <input
                  autoFocus
                  type="password"
                  name="key"
                  required
                  autoComplete="off"
                />
              </label>
              <button>Enter edit mode</button>
            </form>
            <p>
              Default setup key is documented in the project README. Use the
              editor to set your own digest, then export and commit the public
              configuration.
            </p>
          </section>
        </div>
      )}
      {detail && (
        <div className="modal-backdrop" onClick={() => setDetail(null)}>
          <section
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label={detail.name + " details"}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="close"
              autoFocus
              aria-label="Close technology details"
              onClick={() => setDetail(null)}
            >
              ×
            </button>
            <p className="eyebrow">{detail.category}</p>
            <h2>{detail.name}</h2>
            <p>{detail.description}</p>
            <p className="status">
              {statusLabels[statuses.indexOf(detail.status)]}
            </p>
            <p>
              Display weight · {profile?.weights[detail.id] ?? detail.weight}
            </p>
            <dl className="dimension-list">
              {dimensionNames.map((d) => (
                <div key={d}>
                  <dt>{d}</dt>
                  <dd>
                    {detail.dimensions[d] === null
                      ? "Unassigned"
                      : detail.dimensions[d] + " / 5"}
                  </dd>
                </div>
              ))}
            </dl>
            <h3>Related technologies</h3>
            <div className="technology-chips">
              {config &&
                filteredProfile &&
                visibleLinks(config, filteredProfile, selectedChart)
                  .filter(
                    (l) => l.source === detail.id || l.target === detail.id,
                  )
                  .map((l, i) => {
                    const t = nodes.find(
                      (n) =>
                        n.id === (l.source === detail.id ? l.target : l.source),
                    );
                    return t ? (
                      <button key={i} onClick={() => setDetail(t)}>
                        {t.name}
                      </button>
                    ) : null;
                  })}
            </div>
            <h3>{text.references}</h3>
            {detail.references.map((url, i) => (
              <p key={url}>
                <a href={url} target="_blank" rel="noreferrer">
                  Primary documentation {i + 1}
                </a>
              </p>
            ))}
          </section>
        </div>
      )}
      <EscapeClose
        close={() => {
          setDetail(null);
          setSettings(false);
        }}
      />
    </div>,
    lang,
  );
}
function EscapeClose({ close }: { close: () => void }) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [close]);
  return null;
}
