import { localize } from "../utils/i18n";
import { useState } from "react";
import {
  type Config,
  type Profile,
  chartTypes,
  dimensionNames,
  statuses,
  statusLabels,
  type Technology,
} from "../schemas/config";
import { chartLabels } from "../charts/options";
export function Editor({
  language = "en",
  config,
  profile,
  onChange,
  onProfile,
}: {
  language?: string;
  config: Config;
  profile: Profile;
  onChange: (c: Config) => void;
  onProfile: (id: string) => void;
}) {
  const [tab, setTab] = useState("Pages"),
    [selected, setSelected] = useState(config.technologies[0]?.id || ""),
    [search, setSearch] = useState(""),
    [message, setMessage] = useState("");
  const patch = (change: Partial<Config>) => onChange({ ...config, ...change });
  const updateProfile = (change: Partial<Profile>) =>
    patch({
      profiles: config.profiles.map((p) =>
        p.id === profile.id ? { ...p, ...change } : p,
      ),
    });
  const node = config.technologies.find((t) => t.id === selected);
  const updateNode = (change: Partial<Technology>) =>
    patch({
      technologies: config.technologies.map((t) =>
        t.id === selected ? { ...t, ...change } : t,
      ),
    });
  const toggle = (items: string[], id: string) =>
    items.includes(id) ? items.filter((x) => x !== id) : [...items, id];
  const move = (i: number, d: number) => {
    const charts = [...profile.charts];
    if (i + d < 0 || i + d >= charts.length) return;
    [charts[i], charts[i + d]] = [charts[i + d], charts[i]];
    updateProfile({ charts });
  };
  function addNode() {
    const id = "technology-" + crypto.randomUUID();
    const category = profile.categories[0] || config.categories[0].id;
    const technology: Technology = {
      id,
      name: "New technology",
      description: "",
      category,
      subcategory: "General",
      visible: true,
      weight: 1,
      status: "research",
      stage: 0,
      dimensions: {
        theory: null,
        architecture: null,
        implementation: null,
        troubleshooting: null,
        optimization: null,
      },
      display: Object.fromEntries(
        chartTypes.map((c) => [c, true]),
      ) as Technology["display"],
      references: [],
    };
    patch({
      technologies: [...config.technologies, technology],
      profiles: config.profiles.map((p) =>
        p.id === profile.id ? { ...p, selected: [...p.selected, id] } : p,
      ),
    });
    setSelected(id);
    setTab("Technology");
  }
  function deleteNode() {
    if (!node || !confirm("Delete " + node.name + " from the local draft?"))
      return;
    patch({
      technologies: config.technologies.filter((t) => t.id !== node.id),
      profiles: config.profiles.map((p) => ({
        ...p,
        selected: p.selected.filter((id) => id !== node.id),
        weights: Object.fromEntries(
          Object.entries(p.weights).filter(([id]) => id !== node.id),
        ),
      })),
      links: config.links.filter(
        (l) => l.source !== node.id && l.target !== node.id,
      ),
      problems: config.problems.map((p) => ({
        ...p,
        technologies: p.technologies.filter((id) => id !== node.id),
      })),
    });
    setSelected("");
  }
  return localize(
    <section className="editor" aria-label="Configuration editor">
      <div className="editor-head">
        <h2>Configuration editor</h2>
        <span>Local Draft · automatic save</span>
      </div>
      <nav className="tabs">
        {[
          "Pages",
          "Selection",
          "Technology",
          "Presentation",
          "Relationships",
        ].map((label) => (
          <button
            className={tab === label ? "active" : ""}
            key={label}
            onClick={() => setTab(label)}
          >
            {label}
          </button>
        ))}
      </nav>

      {tab === "Pages" && (
        <div className="page-manager">
          <p>
            {language === "zh"
              ? "勾选访客可以浏览的主题和图表页面。点击主题名称可调整该主题的内容、权重与排版。"
              : "Choose which profiles and visualization pages visitors can browse. Select a profile to edit its content, weights and layout."}
          </p>
          {config.profiles.map((page) => (
            <section className="managed-page" key={page.id}>
              <div className="managed-page-heading">
                <label>
                  <input
                    type="checkbox"
                    checked={page.published}
                    disabled={
                      page.published &&
                      config.profiles.filter((p) => p.published).length === 1
                    }
                    onChange={() =>
                      patch({
                        profiles: config.profiles.map((p) =>
                          p.id === page.id
                            ? { ...p, published: !p.published }
                            : p,
                        ),
                      })
                    }
                  />
                  {language === "zh" ? "对访客展示" : "Visible to visitors"}
                </label>
                <button
                  className={page.id === profile.id ? "active" : ""}
                  onClick={() => onProfile(page.id)}
                >
                  {page.title}
                </button>
              </div>
              <div className="checks">
                {chartTypes.map((kind) => (
                  <label key={kind}>
                    <input
                      type="checkbox"
                      checked={page.charts.includes(kind)}
                      disabled={
                        page.charts.length === 1 && page.charts.includes(kind)
                      }
                      onChange={() => {
                        const charts = toggle(
                          page.charts,
                          kind,
                        ) as Profile["charts"];
                        patch({
                          profiles: config.profiles.map((p) =>
                            p.id === page.id
                              ? {
                                  ...p,
                                  charts,
                                  defaultChart: charts.includes(p.defaultChart)
                                    ? p.defaultChart
                                    : charts[0],
                                }
                              : p,
                          ),
                        });
                      }}
                    />
                    {chartLabels[kind]}
                  </label>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
      {tab === "Selection" && (
        <>
          <p>
            Category visibility applies to all profiles. Profile checkboxes
            choose the content for this presentation.
          </p>
          <div className="editor-grid">
            {config.categories.map((cat) => (
              <fieldset key={cat.id}>
                <legend>{cat.id}</legend>
                <label>
                  <input
                    type="checkbox"
                    checked={cat.visible}
                    onChange={() =>
                      patch({
                        categories: config.categories.map((x) =>
                          x.id === cat.id ? { ...x, visible: !x.visible } : x,
                        ),
                      })
                    }
                  />{" "}
                  Globally visible
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={profile.categories.includes(cat.id)}
                    onChange={() =>
                      updateProfile({
                        categories: toggle(profile.categories, cat.id),
                      })
                    }
                  />{" "}
                  Include category in profile
                </label>
                <div className="node-checks">
                  {config.technologies
                    .filter((t) => t.category === cat.id)
                    .map((t) => (
                      <label key={t.id}>
                        <input
                          type="checkbox"
                          checked={profile.selected.includes(t.id)}
                          onChange={() =>
                            updateProfile({
                              selected: toggle(profile.selected, t.id),
                            })
                          }
                        />
                        {t.name}
                      </label>
                    ))}
                </div>
              </fieldset>
            ))}
          </div>
        </>
      )}
      {tab === "Technology" && (
        <div className="technology-editor">
          <aside>
            <button onClick={addNode}>Add technology</button>
            <input
              aria-label="Find technology to edit"
              placeholder="Find technology"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <div className="node-list">
              {config.technologies
                .filter((t) =>
                  t.name.toLowerCase().includes(search.toLowerCase()),
                )
                .map((t) => (
                  <button
                    key={t.id}
                    className={selected === t.id ? "active" : ""}
                    onClick={() => setSelected(t.id)}
                  >
                    {t.name}
                  </button>
                ))}
            </div>
          </aside>
          {node && (
            <div className="form-grid">
              <label>
                Name
                <input
                  value={node.name}
                  onChange={(e) => updateNode({ name: e.target.value })}
                />
              </label>
              <label>
                Category
                <select
                  value={node.category}
                  onChange={(e) => updateNode({ category: e.target.value })}
                >
                  {config.categories.map((c) => (
                    <option key={c.id}>{c.id}</option>
                  ))}
                </select>
              </label>
              <label>
                Subcategory
                <input
                  value={node.subcategory}
                  onChange={(e) => updateNode({ subcategory: e.target.value })}
                />
              </label>
              <label>
                Display weight (0–1,000)
                <input
                  type="number"
                  min="0"
                  max="1000"
                  value={node.weight}
                  onChange={(e) =>
                    updateNode({
                      weight: Math.max(0, Math.min(1000, +e.target.value)),
                    })
                  }
                />
              </label>
              <label>
                Profile weight override
                <input
                  type="number"
                  min="0"
                  max="1000"
                  placeholder="Use node weight"
                  value={profile.weights[node.id] ?? ""}
                  onChange={(e) => {
                    const weights = { ...profile.weights };
                    if (e.target.value === "") delete weights[node.id];
                    else
                      weights[node.id] = Math.max(
                        0,
                        Math.min(1000, +e.target.value),
                      );
                    updateProfile({ weights });
                  }}
                />
              </label>
              <label>
                Status
                <select
                  value={node.status}
                  onChange={(e) =>
                    updateNode({
                      status: e.target.value as Technology["status"],
                    })
                  }
                >
                  {statuses.map((s, i) => (
                    <option value={s} key={s}>
                      {statusLabels[i]}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Conceptual stage (0–6)
                <input
                  type="number"
                  min="0"
                  max="6"
                  value={node.stage}
                  onChange={(e) =>
                    updateNode({
                      stage: Math.max(0, Math.min(6, +e.target.value)),
                    })
                  }
                />
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={node.visible}
                  onChange={() => updateNode({ visible: !node.visible })}
                />{" "}
                Globally visible node
              </label>
              <label className="wide">
                Description
                <textarea
                  value={node.description}
                  onChange={(e) => updateNode({ description: e.target.value })}
                />
              </label>
              <fieldset className="wide">
                <legend>
                  Explicit self-assessment · 0 to 5 · blank means unscored
                </legend>
                <div className="scores">
                  {dimensionNames.map((d) => (
                    <label key={d}>
                      {d}
                      <input
                        type="number"
                        min="0"
                        max="5"
                        step=".1"
                        value={node.dimensions[d] ?? ""}
                        onChange={(e) =>
                          updateNode({
                            dimensions: {
                              ...node.dimensions,
                              [d]:
                                e.target.value === ""
                                  ? null
                                  : Math.max(0, Math.min(5, +e.target.value)),
                            },
                          })
                        }
                      />
                    </label>
                  ))}
                </div>
              </fieldset>
              <fieldset className="wide">
                <legend>Appear in these charts</legend>
                <div className="checks">
                  {chartTypes.map((c) => (
                    <label key={c}>
                      <input
                        type="checkbox"
                        checked={node.display[c]}
                        onChange={() =>
                          updateNode({
                            display: { ...node.display, [c]: !node.display[c] },
                          })
                        }
                      />
                      {c}
                    </label>
                  ))}
                </div>
              </fieldset>
              <label className="wide">
                References · HTTP(S), one per line
                <textarea
                  defaultValue={node.references.join("\n")}
                  key={node.id}
                  onBlur={(e) => {
                    const refs = e.target.value
                      .split("\n")
                      .map((x) => x.trim())
                      .filter(Boolean);
                    if (refs.every((x) => /^https?:\/\/[^ ]+$/.test(x))) {
                      updateNode({ references: refs });
                      setMessage("References saved.");
                    } else setMessage("References must be valid HTTP(S) URLs.");
                  }}
                />
              </label>
              <label className="wide">
                Private local notes · excluded from public export
                <textarea
                  value={node.privateNotes || ""}
                  onChange={(e) => updateNode({ privateNotes: e.target.value })}
                />
              </label>
              <button className="danger" onClick={deleteNode}>
                Delete technology
              </button>
            </div>
          )}
        </div>
      )}
      {tab === "Presentation" && (
        <>
          <div className="form-grid">
            <label>
              Title
              <input
                value={profile.title}
                onChange={(e) => updateProfile({ title: e.target.value })}
              />
            </label>
            <label>
              Subtitle
              <input
                value={profile.subtitle}
                onChange={(e) => updateProfile({ subtitle: e.target.value })}
              />
            </label>
            <label>
              Author
              <input
                value={config.author}
                onChange={(e) => patch({ author: e.target.value })}
              />
            </label>
            <label>
              Version date
              <input
                type="date"
                value={config.date}
                onChange={(e) => patch({ date: e.target.value })}
              />
            </label>
            <label>
              Statistics
              <select
                value={profile.weighting}
                onChange={(e) =>
                  updateProfile({
                    weighting: e.target.value as Profile["weighting"],
                  })
                }
              >
                <option value="count">Visible node count</option>
                <option value="weight">Display weight</option>
              </select>
            </label>
            <label>
              Accent
              <input
                type="color"
                value={profile.color}
                onChange={(e) => updateProfile({ color: e.target.value })}
              />
            </label>
            <label>
              Style
              <select
                value={profile.style}
                onChange={(e) =>
                  updateProfile({ style: e.target.value as Profile["style"] })
                }
              >
                <option>light</option>
                <option>dark</option>
              </select>
            </label>
            <label>
              Density
              <select
                value={profile.sizing}
                onChange={(e) =>
                  updateProfile({ sizing: e.target.value as Profile["sizing"] })
                }
              >
                <option>comfortable</option>
                <option>compact</option>
              </select>
            </label>
            <label>
              Export width
              <input
                type="number"
                min="320"
                max="7680"
                value={profile.width}
                onChange={(e) =>
                  updateProfile({
                    width: Math.max(320, Math.min(7680, +e.target.value)),
                  })
                }
              />
            </label>
            <label>
              Export height
              <input
                type="number"
                min="240"
                max="4320"
                value={profile.height}
                onChange={(e) =>
                  updateProfile({
                    height: Math.max(240, Math.min(4320, +e.target.value)),
                  })
                }
              />
            </label>
            <label>
              <input
                type="checkbox"
                checked={profile.published}
                onChange={() =>
                  updateProfile({ published: !profile.published })
                }
              />{" "}
              Include profile in public export
            </label>
            <label>
              Default chart
              <select
                value={profile.defaultChart}
                onChange={(e) =>
                  updateProfile({
                    defaultChart: e.target.value as Profile["defaultChart"],
                  })
                }
              >
                {profile.charts.map((c) => (
                  <option key={c} value={c}>
                    {chartLabels[c]}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <h3>Chart order and availability</h3>
          <div className="chart-order">
            {chartTypes.map((c) => (
              <label key={c}>
                <input
                  type="checkbox"
                  checked={profile.charts.includes(c)}
                  disabled={
                    profile.charts.length === 1 && profile.charts.includes(c)
                  }
                  onChange={() => {
                    const charts = toggle(
                      profile.charts,
                      c,
                    ) as Profile["charts"];
                    updateProfile({
                      charts,
                      defaultChart: charts.includes(profile.defaultChart)
                        ? profile.defaultChart
                        : charts[0],
                    });
                  }}
                />
                {chartLabels[c]}
              </label>
            ))}
          </div>
          <ol>
            {profile.charts.map((c, i) => (
              <li key={c}>
                {chartLabels[c]}{" "}
                <button
                  aria-label={"Move " + c + " earlier"}
                  disabled={i === 0}
                  onClick={() => move(i, -1)}
                >
                  Up
                </button>{" "}
                <button
                  disabled={i === profile.charts.length - 1}
                  onClick={() => move(i, 1)}
                >
                  Down
                </button>
              </li>
            ))}
          </ol>
          <button
            onClick={() => {
              const id = "custom-" + crypto.randomUUID();
              patch({
                profiles: [
                  ...config.profiles,
                  { ...profile, id, title: "Custom Profile", published: false },
                ],
              });
              onProfile(id);
            }}
          >
            Create custom profile from current
          </button>
        </>
      )}
      {tab === "Relationships" && (
        <>
          <p>
            Links represent curated conceptual relationships. Sankey displays
            forward registry links to keep its graph acyclic. Network supports
            cycles.
          </p>
          <button
            onClick={() => {
              if (config.technologies.length > 1)
                patch({
                  links: [
                    ...config.links,
                    {
                      source: config.technologies[0].id,
                      target: config.technologies[1].id,
                    },
                  ],
                });
            }}
          >
            Add relationship
          </button>
          {config.links.map((l, i) => (
            <div className="relation-row" key={i}>
              {(["source", "target"] as const).map((side) => (
                <select
                  aria-label={side + " " + i}
                  key={side}
                  value={l[side]}
                  onChange={(e) =>
                    patch({
                      links: config.links.map((x, n) =>
                        n === i ? { ...x, [side]: e.target.value } : x,
                      ),
                    })
                  }
                >
                  {config.technologies
                    .filter(
                      (t) =>
                        t.id !== l[side === "source" ? "target" : "source"],
                    )
                    .map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                </select>
              ))}
              <button
                onClick={() =>
                  patch({ links: config.links.filter((_, n) => n !== i) })
                }
              >
                Remove
              </button>
            </div>
          ))}
        </>
      )}
      <p role="status">{message}</p>
    </section>,
    language,
  );
}
