import {
  type Config,
  type Profile,
  type ChartType,
  statusLabels,
  statuses,
  type Technology,
} from "../schemas/config";
import { visibleNodes } from "../utils/visibility";
import { palette } from "../charts/options";
export const escapeXML = (v: unknown) =>
  String(v).replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&apos;",
      })[c]!,
  );
export function diagramSVG(
  c: Config,
  p: Profile,
  kind: ChartType | "full",
  width: number,
  height: number,
  dark = false,
  showWeight = false,
  showStatus = false,
) {
  const nodes = visibleNodes(c, p, kind === "full" ? undefined : kind),
    ink = dark ? "#e3e8f1" : "#253248",
    line = dark ? "#405069" : "#cdd5e1";
  let body = "";
  const text = (
    x: number,
    y: number,
    value: string,
    size: number,
    extra = "",
  ) =>
    '<text x="' +
    x +
    '" y="' +
    y +
    '" fill="' +
    ink +
    '" font-size="' +
    size +
    '" ' +
    extra +
    ">" +
    escapeXML(value) +
    "</text>";
  function card(
    title: string,
    entries: Technology[],
    x: number,
    y: number,
    w: number,
    h: number,
    color: string,
  ) {
    let content =
      '<rect x="' +
      x +
      '" y="' +
      y +
      '" width="' +
      w +
      '" height="' +
      h +
      '" rx="5" fill="' +
      (dark ? "#1b2534" : "#f8fafc") +
      '" stroke="' +
      line +
      '"/><rect x="' +
      x +
      '" y="' +
      y +
      '" width="4" height="' +
      h +
      '" fill="' +
      color +
      '"/>';
    content += text(
      x + 12,
      y + 24,
      title,
      Math.min(17, ((w - 24) / title.length) * 1.6),
      'font-weight="bold"',
    );
    const cols = w > 700 ? 4 : w > 420 ? 3 : 1,
      rows = Math.ceil(entries.length / cols),
      rowHeight = (h - 42) / Math.max(1, rows);
    entries.forEach((t, i) => {
      const label =
        t.name +
        (showWeight ? " · " + (p.weights[t.id] ?? t.weight) : "") +
        (showStatus ? " · " + statusLabels[statuses.indexOf(t.status)] : "");
      content += text(
        x + 12 + ((i % cols) * (w - 24)) / cols,
        y + 45 + Math.floor(i / cols) * rowHeight,
        label,
        Math.max(
          7,
          Math.min(
            16,
            rowHeight * 0.8,
            (((w - 24) / cols - 10) / label.length) * 1.6,
          ),
        ),
        'data-tech="' + t.id + '"',
      );
    });
    if (!entries.length)
      content += text(x + 12, y + 48, "No selected technologies", 12);
    return content;
  }
  if (kind === "swimlane") {
    const left = nodes.filter((t) => t.category === "NVIDIA CUDA");
    const right = nodes.filter((t) => t.category === "Huawei Ascend CANN");
    const shared = nodes.filter(
      (t) => !["NVIDIA CUDA", "Huawei Ascend CANN"].includes(t.category),
    );
    const w = (width - 54) / 2;
    body +=
      text(18, 25, "NVIDIA CUDA", 22, 'font-weight="bold"') +
      text(w + 36, 25, "Huawei Ascend CANN", 22, 'font-weight="bold"');
    const names = [
      [
        "Runtime & framework",
        ["CUDA Runtime", "CUDA C++"],
        ["CANN", "torch_npu", "AscendCL"],
      ],
      [
        "Operators & kernels",
        ["cuBLAS", "cuDNN", "CUTLASS", "Triton"],
        ["ACLNN", "Ascend C", "Triton Ascend"],
      ],
      [
        "Compilation & graph",
        ["NVCC", "PTX", "CUDA Graph"],
        ["BiSheng Compiler", "GE", "ACL Graph"],
      ],
      [
        "Compute & memory",
        ["SM", "Warp", "Tensor Core", "Shared Memory", "HBM"],
        [
          "AI Core",
          "Cube",
          "Vector",
          "UB",
          "Tiling",
          "DataCopy",
          "Double Buffer",
        ],
      ],
    ] as const;
    const sharedHeight = Math.max(140, height * 0.24);
    const rowHeight = (height - sharedHeight - 105) / 4;
    names.forEach(([title, l, r], i) => {
      body += card(
        title,
        left.filter((t) => (l as readonly string[]).includes(t.name)),
        18,
        45 + i * (rowHeight + 10),
        w,
        rowHeight,
        palette[0],
      );
      body += card(
        title,
        right.filter((t) => (r as readonly string[]).includes(t.name)),
        36 + w,
        45 + i * (rowHeight + 10),
        w,
        rowHeight,
        palette[1],
      );
    });
    body += card(
      "Shared inference, communication & profiling",
      shared,
      18,
      height - sharedHeight - 18,
      width - 36,
      sharedHeight,
      palette[2],
    );
  } else if (kind === "architecture") {
    const stages = [6, 3, 2, 4, 1, 0, 5].filter((stage) =>
      nodes.some((t) => t.stage === stage),
    );
    const labels = [
      "Engineering foundation",
      "Cloud-native & media",
      "Model, routing & gateway",
      "Agent runtime & post-training",
      "Serving & distributed inference",
      "Heterogeneous compute & profiling",
      "Vertical intelligence",
    ];
    const rowHeight =
      (height - 18 * (stages.length + 1)) / Math.max(1, stages.length);
    stages.forEach((stage, i) => {
      const y = 18 + i * (rowHeight + 18);
      if (i)
        body +=
          '<path d="M ' +
          width / 2 +
          " " +
          (y - 18) +
          ' v 18" stroke="' +
          line +
          '" stroke-width="2"/>';
      body += card(
        labels[stage],
        nodes.filter((t) => t.stage === stage),
        18,
        y,
        width - 36,
        rowHeight,
        palette[stage % palette.length],
      );
    });
  } else {
    const categories = c.categories.filter((cat) =>
        nodes.some((t) => t.category === cat.id),
      ),
      cols = 3,
      rows = Math.max(1, Math.ceil(categories.length / cols));
    const gap = 18,
      w = (width - gap * (cols + 1)) / cols,
      h = (height - gap * (rows + 1)) / rows;
    categories.forEach((cat, i) => {
      body += card(
        cat.id,
        nodes.filter((t) => t.category === cat.id),
        gap + (i % cols) * (w + gap),
        gap + Math.floor(i / cols) * (h + gap),
        w,
        h,
        palette[i % palette.length],
      );
    });
  }
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    width +
    '" height="' +
    height +
    '" viewBox="0 0 ' +
    width +
    " " +
    height +
    '">' +
    body +
    "</svg>"
  );
}
