import * as echarts from "echarts";
import { type Config, type Profile, type ChartType } from "../schemas/config";
import { chartLabels, chartOption } from "../charts/options";
import { diagramSVG, escapeXML } from "../diagrams/native";
import { visibleNodes } from "./visibility";
export type ExportOptions = {
  width: number;
  height: number;
  background: "light" | "dark" | "transparent";
  author: boolean;
  subtitle: boolean;
  date: boolean;
  weight: boolean;
  status: boolean;
  legend: boolean;
  footer: boolean;
  watermark: boolean;
};
export const defaultExport: ExportOptions = {
  width: 1920,
  height: 1080,
  background: "light",
  author: true,
  subtitle: true,
  date: true,
  weight: false,
  status: false,
  legend: true,
  footer: true,
  watermark: false,
};
export function renderSVG(
  c: Config,
  p: Profile,
  kind: ChartType | "full",
  o: ExportOptions,
) {
  const dark = o.background === "dark",
    ink = dark ? "#e3e8f1" : "#253248",
    width = o.width,
    height = o.height;
  const top =
      95 + (o.status ? 26 : 0) + (o.subtitle ? 24 : 0) + (o.author ? 22 : 0),
    bottom = o.footer || o.date ? 40 : 12;
  const bodyHeight = Math.max(120, height - top - bottom);
  let inner = "";
  if (["architecture", "swimlane", "full"].includes(kind))
    inner = diagramSVG(
      c,
      p,
      kind,
      width - 32,
      bodyHeight,
      dark,
      o.weight,
      o.status,
    );
  else {
    const chart = echarts.init(null, undefined, {
      renderer: "svg",
      ssr: true,
      width: width - 32,
      height: bodyHeight,
    });
    try {
      const option = chartOption(
        c,
        { ...p, weighting: o.weight ? "weight" : p.weighting },
        kind as ChartType,
        dark,
      );
      if (!o.legend) option.legend = { show: false };
      chart.setOption(option);
      inner = chart.renderToSVGString();
    } finally {
      chart.dispose();
    }
  }
  const title = kind === "full" ? p.title : chartLabels[kind as ChartType];
  let y = 42;
  let heading =
    '<text x="24" y="' +
    y +
    '" fill="' +
    ink +
    '" font-size="' +
    Math.min(30, ((width - 48) / title.length) * 1.6) +
    '" font-weight="bold">' +
    escapeXML(title) +
    "</text>";
  if (o.subtitle) {
    y += 26;
    heading +=
      '<text x="24" y="' +
      y +
      '" fill="' +
      ink +
      '" font-size="16">' +
      escapeXML(p.subtitle) +
      "</text>";
  }
  if (o.author) {
    y += 23;
    heading +=
      '<text x="24" y="' +
      y +
      '" fill="' +
      ink +
      '" font-size="15">' +
      escapeXML(c.author) +
      "</text>";
  }
  if (o.status) {
    const summary = ["experience", "design", "research", "validation"]
      .map(
        (s) =>
          s +
          " " +
          visibleNodes(
            c,
            p,
            kind === "full" ? undefined : (kind as ChartType),
          ).filter((t) => t.status === s).length,
      )
      .join(" / ");
    heading +=
      '<text x="24" y="' +
      (top - 12) +
      '" fill="' +
      ink +
      '" font-size="13">Status · ' +
      escapeXML(summary) +
      "</text>";
  }
  const caption =
    (o.footer
      ? visibleNodes(c, p, kind === "full" ? undefined : (kind as ChartType))
          .length +
        " selected technologies · " +
        (p.weighting === "count" ? "Node count" : "Display weight") +
        " · Research scope, scores only when entered. "
      : "") + (o.date ? c.date : "");
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    width +
    '" height="' +
    height +
    '" viewBox="0 0 ' +
    width +
    " " +
    height +
    '"><title>' +
    escapeXML(title) +
    '</title><rect width="100%" height="100%" fill="' +
    (o.background === "transparent" ? "none" : dark ? "#111924" : "#fff") +
    '"/><g font-family="Times New Roman, serif">' +
    heading +
    '<svg x="16" y="' +
    top +
    '" width="' +
    (width - 32) +
    '" height="' +
    bodyHeight +
    '">' +
    inner +
    '</svg><text x="24" y="' +
    (height - 16) +
    '" font-size="' +
    Math.min(13, ((width - 48) / Math.max(caption.length, 1)) * 1.6) +
    '" fill="' +
    ink +
    '">' +
    escapeXML(caption) +
    "</text>" +
    (o.watermark
      ? '<text x="' +
        (width - 24) +
        '" y="24" text-anchor="end" fill="' +
        ink +
        '" opacity=".45" font-size="12">AI Infrastructure Landscape</text>'
      : "") +
    "</g></svg>"
  );
}
export function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function downloadJSON(config: unknown, name: string) {
  downloadBlob(
    new Blob([JSON.stringify(config, null, 2)], { type: "application/json" }),
    name,
  );
}
export async function exportImage(
  svg: string,
  format: "svg" | "png" | "webp",
  name: string,
  width: number,
  height: number,
) {
  if (format === "svg") {
    downloadBlob(new Blob([svg], { type: "image/svg+xml" }), name + ".svg");
    return;
  }
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw Error("Canvas is unavailable");
    context.drawImage(image, 0, 0);
    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(Error("Image export failed"))),
        "image/" + format,
        1,
      ),
    );
    downloadBlob(blob, name + "." + format);
  } finally {
    URL.revokeObjectURL(url);
  }
}
