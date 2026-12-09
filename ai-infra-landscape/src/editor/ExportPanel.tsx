import { localize } from "../utils/i18n";
import { useState } from "react";
import { type Config, type Profile, type ChartType } from "../schemas/config";
import {
  defaultExport,
  renderSVG,
  exportImage,
  type ExportOptions,
} from "../utils/export";
import { chartLabels } from "../charts/options";
export function ExportPanel({
  language = "en",
  config,
  profile,
  chart,
  onError,
}: {
  language?: string;
  config: Config;
  profile: Profile;
  chart: ChartType;
  onError: (s: string) => void;
}) {
  const [options, setOptions] = useState<ExportOptions>({
    ...defaultExport,
    width: profile.width,
    height: profile.height,
    background: profile.style,
  });
  const [kind, setKind] = useState<ChartType | "full">(chart),
    [busy, setBusy] = useState(false);
  const patch = (change: Partial<ExportOptions>) =>
    setOptions({ ...options, ...change });
  async function run(format: "svg" | "png" | "webp") {
    setBusy(true);
    try {
      await exportImage(
        renderSVG(config, profile, kind, options),
        format,
        "personal-capability-" + kind,
        options.width,
        options.height,
      );
    } catch (e) {
      onError(String(e));
    } finally {
      setBusy(false);
    }
  }
  return localize(
    <details className="export-panel">
      <summary>Export images · SVG / PNG / WebP</summary>
      <div className="form-grid">
        <label>
          Content
          <select
            value={kind}
            onChange={(e) => setKind(e.target.value as typeof kind)}
          >
            <option value="full">Complete selected technology map</option>
            {profile.charts.map((c) => (
              <option value={c} key={c}>
                {chartLabels[c]}
              </option>
            ))}
          </select>
        </label>
        <label>
          Size
          <select
            defaultValue="profile"
            onChange={(e) => {
              if (e.target.value !== "profile") {
                const [width, height] = e.target.value.split("x").map(Number);
                patch({ width, height });
              } else patch({ width: profile.width, height: profile.height });
            }}
          >
            <option value="profile">Profile / custom dimensions</option>
            <option value="1600x900">GitHub README banner · 1600 × 900</option>
            <option value="1920x1080">1920 × 1080</option>
            <option value="2560x1440">2560 × 1440</option>
            <option value="3840x2160">3840 × 2160</option>
          </select>
        </label>
        <label>
          Width
          <input
            type="number"
            min={320}
            max={7680}
            value={options.width}
            onChange={(e) =>
              patch({ width: Math.max(320, Math.min(7680, +e.target.value)) })
            }
          />
        </label>
        <label>
          Height
          <input
            type="number"
            min={240}
            max={4320}
            value={options.height}
            onChange={(e) =>
              patch({ height: Math.max(240, Math.min(4320, +e.target.value)) })
            }
          />
        </label>
        <label>
          Background
          <select
            value={options.background}
            onChange={(e) =>
              patch({
                background: e.target.value as ExportOptions["background"],
              })
            }
          >
            <option>light</option>
            <option>dark</option>
            <option>transparent</option>
          </select>
        </label>
      </div>
      <div className="checks">
        {(
          [
            "author",
            "subtitle",
            "date",
            "weight",
            "status",
            "legend",
            "footer",
            "watermark",
          ] as const
        ).map((key) => (
          <label key={key}>
            <input
              type="checkbox"
              checked={options[key]}
              onChange={() => patch({ [key]: !options[key] })}
            />
            {key}
          </label>
        ))}
      </div>
      <p>
        Scores are explicit self-assessments. Display weights express emphasis.
        For a large matrix, increase image height or narrow the selected
        profile.
      </p>
      <div className="actions">
        {(["svg", "png", "webp"] as const).map((f) => (
          <button disabled={busy} key={f} onClick={() => run(f)}>
            Export {f.toUpperCase()}
          </button>
        ))}
      </div>
    </details>,
    language,
  );
}
